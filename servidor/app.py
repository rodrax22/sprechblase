import base64
import io
import json
import os
import time

import easyocr
import httpx
import numpy as np
from fastapi import FastAPI
from PIL import Image
from pydantic import BaseModel

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

# Permitir peticiones desde extensiones de Firefox
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"moz-extension://.*",
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://host.docker.internal:11434")
MODELO = os.getenv("MODELO", "gemma3:4b")

# Se carga una sola vez al arrancar
lector = easyocr.Reader(["de"], gpu=False)

INSTRUCCIONES = """You help a learner read German webtoons.
You receive German text extracted by OCR from a speech bubble.
It may be in ALL CAPS and may contain small OCR mistakes.
Return JSON with:
- "aleman": the same German text with normal capitalization (nouns capitalized, others lowercase) and obvious OCR mistakes fixed. Do not change the wording.
- "ingles": a natural English translation.
- "tip": ONE short learning tip in English (max 15 words) about the most useful word or expression. Only state things you are sure about."""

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


class Peticion(BaseModel):
    imagen: str  # la imagen como "data URL" (lo que genera el canvas)


def decodificar(data_url: str) -> np.ndarray:
    b64 = data_url.split(",", 1)[1] if "," in data_url else data_url
    imagen = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
    return np.array(imagen)


def leer_texto(imagen: np.ndarray) -> str:
    lineas = lector.readtext(imagen, detail=0, paragraph=True)
    return " ".join(lineas).strip()


def traducir_texto(texto: str) -> dict:
    respuesta = httpx.post(
        f"{OLLAMA_URL}/api/chat",
        json={
            "model": MODELO,
            "stream": False,
            "format": ESQUEMA,
            "keep_alive": "30m",
            "options": {"num_ctx": 2048, "temperature": 0.2},
            "messages": [
                {"role": "system", "content": open("prompt.txt", encoding="utf-8").read()},
                {"role": "user", "content": texto},
            ],
        },
        timeout=120,
    )
    respuesta.raise_for_status()
    return json.loads(respuesta.json()["message"]["content"])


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
        return {"error": "No encontré texto en la imagen."}

    resultado = traducir_texto(texto)
    return {
        "ocr": texto,
        **resultado,
        "segundos_ocr": round(t_ocr, 2),
        "segundos_total": round(time.time() - inicio, 2),
    }
