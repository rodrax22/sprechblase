# Sprechblase 💬

**Lee cómics y webtoons en alemán con un tutor de IA al lado.**

Selecciona un globo de texto y Sprechblase te muestra el texto en alemán (con las mayúsculas correctas), su traducción al inglés y un breve tip para aprender. Todo corre en **tu propio servidor**: sin servicios en la nube, sin cuentas y sin enviar datos a terceros.

🇬🇧 [Read in English](README.md)

## Funciones

- ✂️ Selecciona cualquier globo de texto con el mouse, o presiona `Alt+Shift+W`
- 🇩🇪 Texto en alemán con las mayúsculas correctas (los cómics suelen estar en MAYÚSCULAS)
- 🇬🇧 Traducción al inglés
- 💡 Un tip breve sobre la palabra o expresión más útil
- ⭐ Guarda frases en tu vocabulario personal, con la viñeta original
- 💾 Exporta e importa tu vocabulario
- 🌍 Interfaz en inglés y español

## Cómo funciona

~~~
Extensión de Firefox ──► Tu servidor ──► EasyOCR (lee el texto, CPU)
                                     └─► Ollama + Gemma 3 4B (traduce, GPU)
~~~

## Requisitos

- Un computador o servidor casero con **Docker** y **Docker Compose**
- Una **GPU NVIDIA con al menos 4 GB de VRAM**, y el [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html)
- Unos 8 GB libres en disco
- **Firefox**

> ¿Sin GPU NVIDIA? Puede correr solo en CPU: borra la sección `deploy:` del servicio `ollama` en `servidor/docker-compose.yml`. Las traducciones serán mucho más lentas.

## Instalación

### 1. Arrancar el servidor

~~~bash
git clone https://github.com/rodrax22/sprechblase.git
cd sprechblase/servidor
docker compose up -d
~~~

El primer arranque descarga el modelo de IA (unos 3 GB). Puedes ver el progreso con:

~~~bash
docker logs -f sprechblase
~~~

Cuando aparezca `Model gemma3:4b ready` (o `downloaded`), el servidor está listo en el puerto **8765**.

### 2. Instalar la extensión

Instala Sprechblase desde Firefox Add-ons *(enlace próximamente)*.

### 3. Conectarlos

Abre el panel lateral de Sprechblase → **⚙️ Configuración** → escribe la dirección de tu servidor, por ejemplo `http://192.168.1.50:8765` → **Probar conexión** → **Guardar**.

## Uso

1. Abre un cómic o webtoon en alemán en Firefox.
2. Haz clic en **✂️ Seleccionar texto** en el panel (o presiona `Alt+Shift+W`).
3. Dibuja un rectángulo alrededor de un globo de texto.
4. Lee la traducción y el tip. Haz clic en **⭐ Guardar** para conservarlo.

## Personalización

- **Prompt:** edita `servidor/prompt.txt`. Los cambios se aplican al instante, sin reiniciar.
- **Modelo:** cambia `MODELO` en `servidor/docker-compose.yml` por cualquier modelo de Ollama.

## Privacidad

La extensión solo envía la imagen del globo que seleccionas, y solo a la dirección de servidor que tú configures. Tu vocabulario se guarda localmente en Firefox.

## Estructura del proyecto

- `extension/`: la extensión de Firefox (Manifest V3)
- `servidor/`: el servidor (Python, FastAPI, EasyOCR, Ollama) con Docker

## Créditos

- [EasyOCR](https://github.com/JaidedAI/EasyOCR) para reconocer el texto
- [Ollama](https://ollama.com) para correr el modelo
- [Gemma 3](https://ai.google.dev/gemma) de Google, bajo los Términos de Uso de Gemma

Sprechblase es un proyecto independiente y no está afiliado a WEBTOON, Naver ni a ninguna editorial de cómics.

## Apoyar el proyecto

Si Sprechblase te ayuda a aprender alemán, puedes apoyar el proyecto aquí: https://paypal.me/TU-NOMBRE ☕

## Licencia

[MIT](LICENSE)
