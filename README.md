# SwarMitra

**Swar = Voice · Mitra = Friend**  
*"Speak your problem. We'll write it right."*

SwarMitra is a voice-first civic assistance web application built for citizens across India—especially in Telangana, Andhra Pradesh, and Tamil Nadu—to convert everyday civic, banking, scholarship, pension, insurance, and administrative problems spoken in native languages into clear next-step guidance, multi-turn voice follow-up support, and properly structured formal letters in their selected language.

---

## Problem Statement

Millions of citizens—first-generation college students, farmers, pensioners, small shopkeepers, and daily-wage workers—understand their problems clearly in their native language, yet struggle to navigate formal English correspondence required by banks, scholarship portals, pension departments, government offices, and RTI authorities. SwarMitra bridges that communication gap with a simple, voice-first, accessible workflow.

---

## Features

- **Voice-First 5-Step Guided Workflow**:
  1. **Home & Language Selection**: Accessible language cards, 3-step explanation, and session privacy notice.
  2. **Voice Recording**: Real browser speech recognition (`SpeechRecognition` / `webkitSpeechRecognition`) configured to the selected locale, live interim transcripts, retry/clear controls, and full keyboard text fallback.
  3. **Transcript Confirmation**: Editable transcript, automatic non-mutating highlighting of dates, amounts, reference/application numbers, and names, plus `SpeechSynthesis` Read Aloud with Play, Pause, and Stop.
  4. **AI Issue Guidance & Multi-Turn Voice Chat (`POST /api/guide`, `POST /api/chat`, `POST /api/tts`)**: Categorizes the confirmed issue, identifies relevant authorities, suggests next steps, documents, office talking points, cautious timeline guidance, escalation options, verified official top-level portal links where applicable, and supports continuous multi-turn voice/text follow-up Q&A with neural Gemini Text-to-Speech (`audio/wav`) and Auto-voice playback.
  5. **Formal Letter Generation, Voice Editing, Export & Sharing (`POST /api/draft`, `POST /api/edit`)**:
     - Generates clear, formal letters in your **selected language** (Telugu, Hindi, Tamil, or English) using **only** user-supplied facts.
     - Marks unknown details explicitly as `[Blank]` and lists them under **Missing Information Helper**.
     - Supports voice or keyboard collection of missing fields with read-back confirmation before updating the letter.
     - Supports voice and text editing commands (e.g., *"Make it shorter"*, *"Make it more formal"*, *"Add application number 4521"*, *"Change the amount to 5000"*, *"Remove the last paragraph"*, *"Undo"*, *"Read the letter"*), requiring explicit confirmation before factual/numeric modifications.
     - Provides **Undo** history, manual editing, copy to clipboard, **Word (`.doc`)**, **PDF**, and **`.txt`** downloads, plus **WhatsApp** and **Gmail** share URL preparation.
- **No Database / No Authentication**: Session state stays in browser memory; complaints are never stored in a database or logged on the server.

---

## Supported Languages

| Language | Script / Display | Speech Locale |
| --- | --- | --- |
| Telugu | తెలుగు – Telugu | `te-IN` |
| Hindi | हिन्दी – Hindi | `hi-IN` |
| Tamil | தமிழ் – Tamil | `ta-IN` |
| English (India) | English | `en-IN` |

*Note: UI controls, instructions, voice guidance, follow-up chat, and formal letters all support your selected language.*

---

## Technology Stack

- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide React
- **Backend**: Next.js Route Handlers (`POST /api/guide`, `POST /api/chat`, `POST /api/draft`, `POST /api/edit`, `POST /api/tts`, `GET /api/health`)
- **AI Integration**: Official Google Gen AI SDK (`@google/genai`) with Zod schema validation and Gemini neural TTS (`audio/wav`)
- **Speech**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) + Gemini neural TTS (`POST /api/tts`) with browser `SpeechSynthesis` fallback
- **Testing**: Vitest
- **Containerization**: Docker (`node:22-alpine` standalone build) & Docker Compose

---

## Application Workflow

1. Select your preferred language (**Telugu**, **Hindi**, **Tamil**, or **English**) and tap **Get Started**.
2. Tap the microphone button and speak naturally (or type using the keyboard fallback), then tap **Review My Problem**.
3. Review highlighted dates, amounts, IDs, and names, listen via **Read Aloud**, edit if needed, check the confirmation box, and tap **Confirm and Continue**.
4. Review your **Issue Guidance**, listen via **Listen to Guidance**, and tap **Generate My Letter**.
5. Fill any `[Blank]` fields via voice or keyboard, refine the letter via voice commands or manual editing, and **Copy**, **Download Word (.doc) / PDF / .txt**, or **Share on WhatsApp / Gmail**.

---

## Prerequisites

For local development without Docker:
- **Node.js**: `>= 22.0.0` (required by `@google/genai`)
- **npm**: `>= 10`
- A **Google Gemini API key**

For containerized execution:
- **Docker** and **Docker Compose** (v2)

---

## Environment Variables

Create a `.env` file in the project root (based on `.env.example`) or pass these environment variables at runtime:

| Variable | Description | Example |
| --- | --- | --- |
| `LLM_API_KEY` | Server-side Google Gemini API key | `AIza...` |
| `LLM_MODEL` | Supported Gemini model identifier | `gemini-2.5-flash` |

See `.env.example`:

```env
LLM_API_KEY=your_gemini_api_key
LLM_MODEL=your_supported_gemini_model
```

> **Security**: `LLM_API_KEY` is read strictly on the server inside Next.js Route Handlers and is never exposed to client-side code. Never commit `.env` or real keys.

If `LLM_API_KEY` or `LLM_MODEL` is missing or left as a placeholder, SwarMitra will still start and render the UI cleanly, displaying a clear configuration error whenever an AI-powered endpoint is called.

---

## How to Obtain and Configure the Gemini API Key

1. Sign in to [Google AI Studio](https://aistudio.google.com/).
2. Generate an API key from **Get API key**.
3. Choose a supported Gemini model (for example `gemini-2.5-flash`).
4. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
5. Update `.env` with your real `LLM_API_KEY` and `LLM_MODEL`.

---

## Local Development Instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` from `.env.example`.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

Useful scripts:
- `npm run lint` — Run ESLint
- `npm test` — Run unit and API validation tests with Vitest
- `npm run build` — Create production build
- `npm run start` — Start production build locally

---

## Docker Installation & Startup Instructions

### Install Docker
- **Windows / macOS**: Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Engine and Docker Compose).
- **Linux**: Install Docker Engine and the `docker compose` plugin via your distribution's package manager or Docker's official repository.

### Build and Start with Docker Compose

1. Create `.env` from `.env.example` and add your `LLM_API_KEY` and `LLM_MODEL` (or export them in your shell before running Compose).
2. Build and start the container:
   ```bash
   docker compose up
   ```
   *(Or `docker compose up --build` to force a fresh image rebuild.)*
3. Access SwarMitra in your browser at:
   **[http://localhost:3000](http://localhost:3000)**
4. Stop the application:
   ```bash
   docker compose down
   ```

---

## Browser and Microphone Requirements

- **Recommended browsers**: Google Chrome or Microsoft Edge (desktop or Android) offer the widest Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) and Indian-language speech support.
- **Microphone permissions**: Speech recognition requires microphone permission and a secure context (`https://` in production or `http://localhost` locally).
- **Language voice packs**: Text-to-speech (`SpeechSynthesis`) depends on voices installed in your operating system and browser. If a Telugu, Hindi, or Tamil system voice is not installed on your device, SwarMitra warns you and keeps all text readable on screen.
- **Keyboard fallback**: Every voice step—problem entry, missing field entry, and letter editing—includes a full keyboard text input fallback.

---

## Troubleshooting

- **AI features say "AI service is not configured"**:
  Ensure `.env` exists in the project root (or environment variables are passed to Docker) with valid `LLM_API_KEY` and `LLM_MODEL` values (not placeholder text).
- **Microphone button is disabled or says permission denied**:
  Check the lock/microphone icon in your browser address bar, allow microphone access, and reload. Note that accessing the app over a plain HTTP LAN IP (not `localhost` or `https://`) causes browsers to block microphone access.
- **Browser says Speech Recognition is unsupported**:
  Switch to Chrome or Edge, or use the built-in keyboard text input on the recording screen.
- **No sound when tapping "Read Aloud"**:
  Check device volume and verify that your OS/browser has TTS voices installed for the selected language.

---

## Privacy Considerations

- **No persistent complaint storage**: SwarMitra has no database and no user login. Session data resides only in React client memory and clears when you refresh or start a new complaint.
- **No sensitive server logging**: API routes do not log complaint transcripts, personal facts, or generated letters.
- **Third-party AI processing**: When you request Issue Guidance, Letter Drafting, or AI Letter Editing, your confirmed text and selected language are transmitted over HTTPS to the configured Google Gemini API service (`@google/genai`). Please avoid entering unnecessary sensitive credentials (such as ATM PINs, CVVs, or passwords).

---

## Application Limitations

- Web Speech API accuracy and regional language availability vary across browsers, operating systems, and ambient noise conditions.
- AI guidance provides general civic workflow help and may not reflect sudden local circular or office-specific policy changes.
- SwarMitra does **not** automatically file complaints, submit RTI applications, or send messages to banks or government departments.
- WhatsApp sharing opens a pre-filled `wa.me` draft link for you to review and send manually; very long letters may need to be copied and pasted into WhatsApp if truncated by URL limits.

---

## Disclaimer

> SwarMitra helps you prepare formal letters and understand general next steps. It does not provide legal advice or submit applications on your behalf. Please verify official requirements before submitting your letter.
