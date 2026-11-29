"""Vuelve a traducir los globos de un vocabulario exportado y compara.

Uso: python3 probar_prompt.py http://IP-DEL-SERVIDOR:8765 pruebas/vocabulario.json
"""
import json
import sys
import time
import urllib.request
from pathlib import Path

if len(sys.argv) < 3:
    print("Uso: python3 probar_prompt.py http://IP-DEL-SERVIDOR:8765 archivo.json")
    sys.exit(1)

servidor = sys.argv[1].rstrip("/")
archivo = Path(sys.argv[2])
datos = json.loads(archivo.read_text(encoding="utf-8"))
vocabulario = datos["vocabulario"]

print(f"Probando {len(vocabulario)} globos contra {servidor}...")
tiempos = []

for numero, item in enumerate(vocabulario, start=1):
    cuerpo = json.dumps({"imagen": item["imagen"]}).encode()
    peticion = urllib.request.Request(
        f"{servidor}/traducir",
        data=cuerpo,
        headers={"Content-Type": "application/json"},
    )

    try:
        with urllib.request.urlopen(peticion, timeout=120) as respuesta:
            nuevo = json.load(respuesta)
    except Exception as error:
        print(f"\n━━━ Globo {numero} ━━━")
        print(f"❌ Falló: {error}")
        continue

    print(f"\n━━━ Globo {numero} ({nuevo.get('segundos_total', '?')} s) ━━━")
    if "error" in nuevo:
        print("⚠️ ", nuevo["error"])
        continue

    tiempos.append(nuevo["segundos_total"])
    print(f"OCR:        {nuevo['ocr']}")
    print(f"Alemán:     {nuevo['aleman']}")
    print(f"English:    {nuevo['ingles']}")
    if nuevo["ingles"] != item["ingles"]:
        print(f"  (antes:   {item['ingles']})")
    print(f"Tip:        {nuevo['tip']}")
    if nuevo["tip"] != item["tip"]:
        print(f"  (antes:   {item['tip']})")

if tiempos:
    print(f"\n⏱️  Promedio: {sum(tiempos) / len(tiempos):.2f} s por globo")