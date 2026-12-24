# Security & Privacy

ScenePrint is a static, local-first web application with **no backend server, no user accounts, and no telemetry**.

## What stays on your computer

- Article text, blueprint JSON, attached images, microphone recordings, uploaded audio files, and exported MP4 videos remain inside your browser session.
- Style DNA color extraction (`src/style-dna.js`), blueprint healing (`src/schema-healer.js`), audio mastering (`src/voice-and-sfx.js`), and WebCodecs MP4 encoding (`src/mp4-exporter.js`) all execute locally.

## Optional external connections

- **Fonts:** `index.html` loads web fonts from `fonts.googleapis.com` / `fonts.gstatic.com`.
- **Optional HD AI Voice:** Clicking **Bake HD Voice** downloads `kokoro-js` and model weights from jsDelivr / Hugging Face directly into your browser cache.
- **Optional Local Ollama:** Only connects to `127.0.0.1:11434` when you open the **Local Ollama** tab and trigger generation. Start Ollama with `OLLAMA_ORIGINS=https://rawbench.github.io` rather than `*`.
- **External AI chats:** Anything you copy and paste into ChatGPT, Gemini, or Claude is handled under that provider's privacy policy.

## Reporting a vulnerability

Please open a private security advisory on GitHub (**Security → Report a vulnerability**) rather than filing a public issue with exploit details.
