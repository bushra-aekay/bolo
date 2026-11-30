# Bolo — say it in your language, send it in theirs

Many Indian parents think and speak in one language, but the people in their life need another: the school teacher needs English, the Tamil son-in-law needs Tamil, a Bengali friend needs Bengali. Today they call their son or daughter over to write the message for them. **Bolo** lets them say it in their own language, get the right line in the other person's language (with the right respect for that relationship), learn to say it themselves, and send it on WhatsApp. Over time they need help less.

Voice tools usually clean away the pauses and stumbles. Bolo keeps them: the places where you hesitate are the words you need to practise.

## Run

```
docker compose up
```

Then open **http://localhost:3000 in Chrome** (or Edge). The mic only works on `localhost` or HTTPS; a bare IP over http will not get mic access.

Without Docker: `node server.js` (Node 22, no `npm install`, no dependencies). It reads `.env` too.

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
3. Optional: set `GEMINI_MODEL` (blank = `gemini-3.5-flash-lite`: answered in 1–3 s in our tests). If Google says that model is busy, Bolo retries once with `GEMINI_FALLBACK_MODEL` (blank = `gemini-4-hydrogen`).
4. Restart: `docker compose up`.

## How it works

- **Language bar:** *I speak* → *They read*, both free choices from Hindi, Telugu, Urdu, Tamil, Bengali, Kannada, Malayalam, Marathi, English, with a swap button. UI labels are in English with Hindi or Telugu underneath when that's your language.
- **People:** the people you usually text: name, relationship, their language, tone (casual / respectful / formal), optional WhatsApp number. Tapping one sets *They read* and the tone. Picking a person is optional. The list starts empty; add people by voice or tap. Favourites (★) come first.
- **Live text + live translation:** while you speak, your words appear in your language (browser speech recognition, auto-restarted when Chrome ends a session), and the translation updates underneath (`POST /api/translate-live`, text only, at most one call every 1.5 s). **Live translation needs the Gemini key.**
- **Final card:** when you stop, the full recording goes to Gemini (`/api/compose`) for the polished line, "Say it like this" in your own script, the meaning back, and a tone note.
- **Recording length:** up to 3 minutes (a gentle note at 2:45).

## Run the whole app by voice

Once Bolo is open (and the mic was allowed once with a tap), it waits in **standby** — the pill at the top says *Listening for "Bolo"* and pauses it with one tap.

- **Wake it:** say **"Bolo"** / **"Hey Bolo"** (browser speech recognition in your language, auto-restarted), or **clap twice** (on-device: two short, sharp loudness spikes 250–700 ms apart; talking is sustained sound and is ignored). A soft two-note chime plays and the ring glows; Bolo then takes a command or a message and stops by itself after 2.5 s of quiet.
- **Commands in any language** (`POST /api/command`, Gemini works out the intent): compose a message ("Karthik ko bolo hum Sunday aayenge"), add / rename / edit / favourite / remove a person, set my language or theirs, "say it again", "let me practise", "send it", "show my practice list", "help", "stop listening" / "Bolo, so jao". Numbers said aloud become digits and Bolo reads them back before saving.
- **Bolo answers out loud** in your language (and in an `aria-live` region for screen readers). Removing a person and sending ask first: "Send this to Karthik?" — answer "haan" / "yes" / "avunu" or "nahi" / "no" / "vaddu".
- **It never hears itself:** standby pauses while Bolo is speaking.
- **Send by voice:** "send it" + "yes" tries to open WhatsApp. Browsers usually block opening another app without a tap, so if it doesn't open within 1.5 s Bolo pulses the big green button and says "Tap the green button to open WhatsApp."
- **Without a key** a small on-device parser still handles: wake word, double clap, yes/no, send, cancel, practise, say again, favourite <name>, add <name>. Anything else: "That needs a Gemini key."
- **Honest limits:** standby only runs while Bolo is open in a tab; browsers need one tap before audio (the clap detector and chime) can start; Bolo can't listen from inside other apps.

**Browser check:** live text, "Hey Bolo" and voice commands need Google Chrome or Microsoft Edge. In any other browser (Firefox, Safari, Brave, Opera, Samsung Internet…), or if speech recognition keeps failing, Bolo shows a warning with the link to open in Chrome. It also warns if the page isn't on localhost or https (the mic is blocked there).

**Privacy:** standby listening only runs while Bolo is open. It uses the browser's speech service (in Chrome, Google's), and Bolo stores nothing. The pause button at the top stops it any time.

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
