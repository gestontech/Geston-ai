# GESTON — WhatsApp AI Assistant

Starter project for a WhatsApp assistant that can:
- respond to incoming text messages using Gemini or Groq and automatically reply in the user's language;
- receive WhatsApp webhook events;
- reply with WhatsApp Cloud API;
- search Wikimedia Commons for image requests and send an image;
- download voice-note media and transcribe it with Groq Whisper (when configured).

## Requirements
- Node.js 18+
- A Meta developer app with WhatsApp product and webhook setup
- Gemini API key or Groq API key

## Install
```bash
npm install
cp .env.example .env
```
Fill `.env` with credentials. Never share your API keys or commit `.env`.

## Run locally
```bash
npm start
```
The webhook endpoint is `/webhook`.
For Meta webhook verification, configure:
- Callback URL: `https://YOUR_PUBLIC_HOST/webhook`
- Verify token: the value of `VERIFY_TOKEN`
- Subscribe to `messages`

Local testing requires a public HTTPS tunnel or deployment platform.

## API connection
The code uses the WhatsApp Cloud API Graph endpoint and the API version configured in `.env`.
Meta may change supported versions; check your WhatsApp API Setup page before deploying.

## AI provider
Set `AI_PROVIDER=gemini` or `AI_PROVIDER=groq`.
Gemini uses the Google Generative Language API.
Groq uses its OpenAI-compatible chat completions endpoint.

## Voice
Incoming audio is downloaded from WhatsApp and transcribed through Groq's transcription endpoint if `GROQ_API_KEY` is configured.
Voice replies are not enabled in this starter: a TTS provider must be selected and integrated, and free quotas may be limited.

## Images
Image search uses Wikimedia Commons' public API. It can return images with licensing or usage requirements. The bot should include source/credit when appropriate and avoid claiming an image is generated.

## Important
- WhatsApp Cloud API requires Meta configuration and user/business eligibility.
- The WhatsApp test number should be used first.
- Do not migrate your personal WhatsApp number until you understand the migration/Coexistence options and their impact.
- This is a starter, not a production-ready service. Add rate limits, logging without private content, consent, abuse protection, retries, and persistent memory before public launch.
