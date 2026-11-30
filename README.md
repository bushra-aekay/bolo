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

With no `.env` and no key, the app still starts and shows the Speak screen with the banner *"Gemini key not set — showing a sample."* On first launch it asks which language you speak (nothing is assumed). In Sample mode:

- The mic, live transcript, voice-level ring and on-device pause detection run for real.
- The live translation line says *"Translation needs a Gemini key — showing a sample after you stop."*
- Compose and Practise return fixed sample results (Telugu → English for the teacher, Hindi → Tamil for the son-in-law), each labelled **Sample**.
- Hear it, Copy, Send on WhatsApp and the Practice list all work.
- If there is no mic at all, the sample is shown anyway.

## Use your own voice

1. Copy `.env.example` to `.env`.
2. Put a free Gemini API key from Google AI Studio in `GEMINI_API_KEY`.
3. Optional: set `GEMINI_MODEL` (blank = `gemini-4-hydrogen`, the model used in Google's audio-input docs).
4. Restart: `docker compose up`.

## How it works

- **Language bar:** *I speak* → *They read*, both free choices from Hindi, Telugu, Urdu, Tamil, Bengali, Kannada, Malayalam, Marathi, English, with a swap button. UI labels are in English with Hindi or Telugu underneath when that's your language.
- **People:** the people you usually text: name, relationship, their language, tone (casual / respectful / formal), optional WhatsApp number. Tapping one sets *They read* and the tone. Picking a person is optional. Three example people (Ms. Rao, Karthik, Priya) can be deleted.
- **Live text + live translation:** while you speak, your words appear in your language (browser speech recognition, auto-restarted when Chrome ends a session), and the translation updates underneath (`POST /api/translate-live`, text only, at most one call every 1.5 s). **Live translation needs the Gemini key.**
- **Final card:** when you stop, the full recording goes to Gemini (`/api/compose`) for the polished line, "Say it like this" in your own script, the meaning back, and a tone note.
- **Recording length:** up to 3 minutes (a gentle note at 2:45).

## Hands-free touches (honest limits)

- **Hold Space to talk** (when no text box is focused), release to stop, like a dictation hotkey. A true system-wide hotkey or overlay isn't possible from a web page.
- **Voice commands:** start with the person's name, e.g. "Message Karthik that we'll come on Sunday", "Karthik ko bolo hum Sunday aayenge", "Ms. Rao ki cheppu …". Gemini returns `contactGuess` and `messageOnly`; Bolo switches to that saved person, their language and tone, and drops the command words. Then one big button: **Send to Karthik on WhatsApp**. It's always a tap (browsers block opening apps without one, and she should see the message first); Bolo never auto-sends.
- **Install it (PWA):** `manifest.json` + a small service worker that caches the app shell. In Chrome on Android, "Add to Home screen" opens Bolo like an app.

| Feature | Needs a key? |
|---|---|
| People, settings, Practice list, Hold Space | No |
| Mic, live transcript, pause detection ("stuck before: …") | No (live text needs Chrome/Edge) |
| Live translation while you speak | Yes |
| Voice commands ("Karthik ko bolo…") | Yes (parsed by Gemini) |
| Hear it (slow) | No (uses the device's voices; if a language voice is missing, Bolo says so) |
| Send on WhatsApp, Copy | No |
| Your own words → message (Compose) | Yes (Sample without) |
| Word-by-word check of your try (Practise) | Yes (Sample without) |

## What runs where

**On the device (browser):** recording; 16 kHz mono WAV encoding (our own encoder); pause detection (RMS energy per 50 ms frame, a pause is ≥ 1.2 s of quiet after speech starts, mapped to the next word heard); the mic ring that moves with your voice level; live transcript (Web Speech API); text-to-speech at rate 0.8; people, language choice and Practice list in `localStorage`; WhatsApp links (`https://wa.me/<number>?text=…`, or `https://wa.me/?text=…` to pick the chat).

**On the server (`server.js`, Node built-ins only):** serves the page and three JSON APIs: `/api/translate-live` (text only), `/api/compose` and `/api/practice` (audio), which call Google Gemini and check the JSON answer. `/api/status` says whether a key is set. Recordings are capped at 3 minutes, bodies over 10 MB are rejected, Gemini calls time out (20 s, or 10 s for live translation) with a friendly message.

**Privacy:** audio and live text are sent only to Gemini, for that one request. Nothing is stored on the server. People and the Practice list stay in your browser; Settings → "Clear my data" deletes them.

## Built with

The idea, prompts, build brief and code instructions were dictated with **Wispr Flow** (voice dictation, Hinglish mode where useful) and the code was written with **Claude**.
