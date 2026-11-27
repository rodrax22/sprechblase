# Webtoon Helper 🇩🇪

Extensión de Firefox para leer webtoons en alemán: seleccionas un globo de texto
y te muestra el texto, su traducción al inglés y un tip breve para aprender.

Todo corre en un servidor propio, sin servicios en la nube.

## Cómo funciona

~~~
Firefox (extensión) ──► Servidor (FastAPI) ──► EasyOCR (CPU) ──► Ollama + Gemma 3 (GPU)
~~~

1. Seleccionas un globo de texto con el mouse.
2. La extensión recorta la imagen y la envía al servidor.
3. EasyOCR lee el texto en alemán.
4. Gemma 3 corrige mayúsculas, traduce y da un tip.
5. El panel lateral muestra el resultado (~3 segundos).

## Estructura

- `extension/`: la extensión de Firefox (Manifest V3).
- `servidor/`: el servidor en Python con Docker.

## Uso

**Servidor** (requiere Docker y Ollama con `gemma3:4b`):

~~~bash
cd servidor
docker compose up -d --build
~~~

**Extensión:** en Firefox, `about:debugging` → "Este Firefox" →
"Cargar complemento temporal…" → `extension/manifest.json`.
