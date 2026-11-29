# Bolo — say it in your language, send it in theirs

Many Indian parents think and speak in one language, but the people in their life need another: the school teacher needs English, the Tamil son-in-law needs Tamil, a Bengali friend needs Bengali. Today they call their son or daughter over to write the message for them. **Bolo** lets them say it in their own language, get the right line in the other person's language (with the right respect for that relationship), learn to say it themselves, and send it on WhatsApp. Over time they need help less.

Voice tools usually clean away the pauses and stumbles. Bolo keeps them: the places where you hesitate are the words you need to practise.

## Run

```
docker compose up
```

Then open **http://localhost:3000 in Chrome** (or Edge). The mic only works on `localhost` or HTTPS; a bare IP over http will not get mic access.

Without Docker: `node server.js` (Node 22, no `npm install`, no dependencies).

## No key needed to start (Sample mode)

With no `.env` and no key, the app still starts and shows its main screen with the banner *"Gemini key not set — showing a sample."* In Sample mode:

- The mic, live grey transcript and on-device pause detection run for real.
- Compose and Practise return fixed sample results (Telugu → English for the teacher, Hindi → Tamil for the son-in-law), each labelled **Sample**.
- Hear it, Copy, Send on WhatsApp and the Practice list all work.
- If there is no mic at all, the sample is shown anyway.

## Use your own voice

1. Copy `.env.example` to `.env`.
2. Put a free Gemini API key from Google AI Studio in `GEMINI_API_KEY`.
3. Optional: set `GEMINI_MODEL` (blank = `gemini-4-hydrogen`, the model used in Google's audio-input docs).
4. Restart: `docker compose up`.

## Languages

- **You speak:** Telugu (default), Hindi, Urdu, English. UI labels are in English with Hindi or Telugu underneath.
- **Messages to:** English, Hindi, Telugu, Tamil, Urdu, Bengali, Kannada, Malayalam, Marathi.
- **Respect levels per contact:** formal, respectful, casual.

| Feature | Needs a key? |
|---|---|
| Contacts, settings, Practice list | No |
| Mic, live transcript, pause detection ("stuck before: …") | No (live text needs Chrome/Edge) |
| Hear it (slow) | No (uses the device's voices; if a language voice is missing, Bolo says so) |
| Send on WhatsApp, Copy | No |
| Your own words → message (Compose) | Yes (Sample without) |
| Word-by-word check of your try (Practise) | Yes (Sample without) |

## What runs where

**On the device (browser):** recording; 16 kHz mono WAV encoding (our own encoder); pause detection (RMS energy per 50 ms frame, a pause is ≥ 1.2 s of quiet after speech starts, mapped to the next word heard); live transcript (Web Speech API); text-to-speech at rate 0.8; contacts and Practice list in `localStorage`; WhatsApp links (`https://wa.me/<number>?text=…`).

**On the server (`server.js`, Node built-ins only):** serves the page and two JSON APIs, `/api/compose` and `/api/practice`, which send the audio to Google Gemini with a prompt and check the JSON answer. `/api/status` says whether a key is set. Recordings are capped at 30 s, bodies over 5 MB are rejected, Gemini calls time out after 20 s with a friendly message.

**Privacy:** audio is sent only to Gemini, for that one request. Nothing is stored on the server. Contacts and the Practice list stay in your browser; Settings → "Clear my data" deletes them.

## Built with

The idea, prompts, build brief and code instructions were dictated with **Wispr Flow** (voice dictation, Hinglish mode where useful) and the code was written with **Claude**.
