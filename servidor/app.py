import base64
import io
import json
import os
import re
import threading
import time
from pathlib import Path

import easyocr
import httpx
import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from pydantic import BaseModel

# --- Configuración ---
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://host.docker.internal:11434")
MODELO = os.getenv("MODELO", "gemma3:4b")
RUTA_PROMPT = Path(__file__).parent / "prompt.txt"

# La forma exacta que debe tener la respuesta de Gemma
ESQUEMA = {
    "type": "object",
    "properties": {
        "aleman": {"type": "string"},
        "ingles": {"type": "string"},
        "tip": {"type": "string"},
    },
    "required": ["aleman", "ingles", "tip"],
}

# --- Aplicación ---
app = FastAPI()

# Permitir peticiones desde extensiones de Firefox
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"moz-extension://.*",
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)

# Se carga una sola vez al arrancar
lector = easyocr.Reader(["de"], gpu=False)


def asegurar_modelo():
    # Descarga el modelo en Ollama si todavía no está (útil en la primera instalación)
    for _ in range(30):
        try:
            modelos = httpx.get(f"{OLLAMA_URL}/api/tags", timeout=10).json().get("models", [])
            if any(m.get("name") == MODELO for m in modelos):
                print(f"Model {MODELO} ready")
                return
            print(f"Downloading {MODELO}... (this can take a few minutes)")
            httpx.post(f"{OLLAMA_URL}/api/pull", json={"model": MODELO, "stream": False}, timeout=None)
            print(f"Model {MODELO} downloaded")
            return
        except httpx.HTTPError:
            time.sleep(5)  # Ollama todavía está arrancando
    print("Could not connect to Ollama")


# Se ejecuta en segundo plano, para que el servidor arranque sin esperar la descarga
threading.Thread(target=asegurar_modelo, daemon=True).start()


class Peticion(BaseModel):
    imagen: str  # la imagen como "data URL" (lo que genera el canvas)


class ModeloNoListo(Exception):
    """El modelo todavía no está descargado en Ollama."""


def leer_prompt() -> str:
    # Se lee en cada petición, así los cambios en prompt.txt aplican al instante
    return RUTA_PROMPT.read_text(encoding="utf-8")


def decodificar(data_url: str) -> np.ndarray:
    b64 = data_url.split(",", 1)[1] if "," in data_url else data_url
    imagen = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
    return np.array(imagen)


def leer_texto(imagen: np.ndarray) -> str:
    lineas = lector.readtext(imagen, detail=0, paragraph=True)
    return " ".join(lineas).strip()


def mayuscula_inicial(texto: str) -> str:
    # Mayúscula al inicio del texto y después de . ! ? (pero no después de "...")
    patron = r"(^\s*|(?:(?<!\.)\.|[!?])\s+)([a-zäöü])"
    return re.sub(patron, lambda m: m.group(1) + m.group(2).upper(), texto)


def traducir_texto(texto: str) -> dict | None:
    # Hasta 2 intentos: si el modelo devuelve un JSON roto, se reintenta una vez
    for _ in range(2):
        respuesta = httpx.post(
            f"{OLLAMA_URL}/api/chat",
            json={
                "model": MODELO,
                "stream": False,
                "format": ESQUEMA,
                "keep_alive": "30m",
                "options": {"num_ctx": 2048, "num_predict": 300, "temperature": 0.2},
                "messages": [
                    {"role": "system", "content": leer_prompt()},
                    {"role": "user", "content": texto.lower()},
                ],
            },
            timeout=120,
        )
        if respuesta.status_code == 404:
            raise ModeloNoListo()
        respuesta.raise_for_status()
        contenido = respuesta.json()["message"]["content"]
        try:
            return json.loads(contenido)
        except json.JSONDecodeError:
            continue
    return None


@app.post("/ocr")
def ocr(peticion: Peticion):
    inicio = time.time()
    texto = leer_texto(decodificar(peticion.imagen))
    return {"texto": texto, "segundos": round(time.time() - inicio, 2)}


@app.post("/traducir")
def traducir(peticion: Peticion):
    inicio = time.time()
    texto = leer_texto(decodificar(peticion.imagen))
    t_ocr = time.time() - inicio

    if not texto:
        return {"error": "No text found in the image."}

    try:
        resultado = traducir_texto(texto)
    except ModeloNoListo:
        return {"error": f"The AI model ({MODELO}) is still downloading. Please wait a few minutes."}

    if resultado is None:
        return {"error": "The model did not return a valid response. Please try again.", "ocr": texto}

    resultado["aleman"] = mayuscula_inicial(resultado.get("aleman", ""))
    resultado["ingles"] = mayuscula_inicial(resultado.get("ingles", ""))

    return {
        "ocr": texto,
        **resultado,
        "segundos_ocr": round(t_ocr, 2),
        "segundos_total": round(time.time() - inicio, 2),
    }