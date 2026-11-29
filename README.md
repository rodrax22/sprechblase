# Sprechblase 💬

**Read German comics and webtoons with an AI tutor at your side.**

Select a speech bubble and Sprechblase shows you the German text (with proper capitalization), an English translation and a short learning tip. Everything runs on **your own server**: no cloud services, no accounts, no data sent to third parties.

🇪🇸 [Leer en español](README.es.md)

## Features

- ✂️ Select any speech bubble with your mouse, or press `Alt+Shift+W`
- 🇩🇪 German text with correct capitalization (comics are usually ALL CAPS)
- 🇬🇧 English translation
- 💡 A short tip about the most useful word or expression
- ⭐ Save phrases to your personal vocabulary, with the original panel
- 💾 Export and import your vocabulary
- 🌍 Interface in English and Spanish

## How it works

~~~
Firefox extension ──► Your server ──► EasyOCR (reads the text, CPU)
                                  └─► Ollama + Gemma 3 4B (translates, GPU)
~~~

## Requirements

- A computer or home server with **Docker** and **Docker Compose**
- An **NVIDIA GPU with at least 4 GB of VRAM**, plus the [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html)
- About 8 GB of free disk space
- **Firefox**

> No NVIDIA GPU? It can run on CPU only: delete the `deploy:` section of the `ollama` service in `servidor/docker-compose.yml`. Translations will be much slower.

## Installation

### 1. Start the server

~~~bash
git clone https://github.com/rodrax22/sprechblase.git
cd sprechblase/servidor
docker compose up -d
~~~

The first start downloads the AI model (about 3 GB). Follow the progress with:

~~~bash
docker logs -f sprechblase
~~~

When you see `Model gemma3:4b ready` (or `downloaded`), the server is ready on port **8765**.

### 2. Install the extension

Install Sprechblase from Firefox Add-ons *(link coming soon)*.

### 3. Connect them

Open the Sprechblase sidebar → **⚙️ Settings** → enter your server address, for example `http://192.168.1.50:8765` → **Test connection** → **Save**.

## Usage

1. Open a German comic or webtoon in Firefox.
2. Click **✂️ Select text** in the sidebar (or press `Alt+Shift+W`).
3. Draw a rectangle around a speech bubble.
4. Read the translation and tip. Click **⭐ Save** to keep it.

## Customization

- **Prompt:** edit `servidor/prompt.txt`. Changes apply immediately, no restart needed.
- **Model:** change `MODELO` in `servidor/docker-compose.yml` to any Ollama model.

## Privacy

The extension only sends the image of the speech bubble you select, and only to the server address you configure. Your vocabulary is stored locally in Firefox.

## Project structure

- `extension/`: the Firefox extension (Manifest V3)
- `servidor/`: the server (Python, FastAPI, EasyOCR, Ollama) with Docker

## Credits

- [EasyOCR](https://github.com/JaidedAI/EasyOCR) for text recognition
- [Ollama](https://ollama.com) for running the model
- [Gemma 3](https://ai.google.dev/gemma) by Google, under the Gemma Terms of Use

Sprechblase is an independent project and is not affiliated with WEBTOON, Naver or any comic publisher.

## Support

If Sprechblase helps you learn German, you can support the project here: https://paypal.me/rodrax22 ☕

## License

[MIT](LICENSE)
