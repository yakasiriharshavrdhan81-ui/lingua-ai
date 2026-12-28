# LinguaAI – Break Language Barriers

A modern, full-stack Next.js (App Router) + TypeScript AI language translation platform combining a responsive glassmorphism web app, mobile-first PWA experience, real neural translation APIs, and live voice features.

## Highlights

- **Premium Responsive UI & Mobile App Experience**:
  - Glassmorphism design with blue, purple, and cyan gradients, dotted world map, glowing AI orb, smooth animations, and custom empty-state illustrations.
  - Full Light & Dark mode with persistent theme preference.
  - Mobile-first layout with a floating bottom navigation bar, raised central microphone FAB, and PWA `manifest.json` + vector app icon (`/icon.svg`).
- **Complete Website Sections**:
  - Home (Hero), Translate (Text Studio & Voice Conversation), Features, 36+ Supported Languages (searchable & filterable by All / Popular / Indian), How It Works, Translation History & Favourites, About Us, Contact Us, FAQ accordion, and Footer.
- **Real Translation Backend (`/api/translate`)**:
  - Integrates **Google Cloud Translation API v2** (primary) and **Microsoft Azure Translator** (fallback) exclusively via server-side environment variables — API keys are never exposed to the browser.
  - Validates payloads with `zod`, handles timeouts and rate limits, and returns clear `503` setup guidance when unconfigured (no fake or hardcoded translations).
- **12+ Built-In Features**:
  - Auto-detect source language, instant swap, live voice input (Web Speech Recognition), natural text-to-speech playback (`0.8x` / `1.0x` / `1.2x`), one-click copy with toast notifications, TXT export, device share sheet, character counter, recent languages quick-select, local history & favourites with confirmation modal before clearing, and keyboard shortcuts (`Ctrl+Enter`, `Ctrl+Shift+S`, `Ctrl+Shift+C`, `Ctrl+Shift+M`, `Ctrl+K`, `Esc`).
- **Optional AI Smart Studio (`/api/ai-assist`)**:
  - Supports OpenAI, Google Gemini, or OpenRouter for tone adaptation, grammar correction, alternative translations, explanations, simplification, transliteration, and vocabulary cards.

## Supported Languages (36+)

Includes English, Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Urdu, Spanish, French, German, Chinese (Simplified & Traditional), Japanese, Korean, Arabic, Portuguese, Russian, Italian, Dutch, Turkish, Indonesian, Vietnamese, Thai, Polish, Ukrainian, Greek, Hebrew, Swedish, Norwegian, Czech, Romanian, and Swahili.

## Quick Setup

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Add your real translation API key in `.env.local`:
   ```env
   # Choose Google Cloud Translation API v2:
   GOOGLE_TRANSLATE_API_KEY=your_google_cloud_translate_key

   # Or Microsoft Azure Translator:
   # AZURE_TRANSLATOR_KEY=your_azure_translator_key
   # AZURE_TRANSLATOR_REGION=global

   # Optional AI Smart Studio (set any one):
   # OPENAI_API_KEY=your_openai_key
   # GEMINI_API_KEY=your_gemini_key
   # OPENROUTER_API_KEY=your_openrouter_key
   ```
3. Install dependencies and start the server:
   ```bash
   npm install
   npm run build
   npm run start
   ```
4. Open `http://localhost:3000`.
