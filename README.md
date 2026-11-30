# Bolo — say it in your language, send it in theirs

**Bolo writes your message in their language. You speak naturally in yours; Bolo knows who you're talking to and gets it ready to send on WhatsApp.**

Many Indian parents think and speak in one language, but the people in their life need another: the school teacher needs English, the Tamil son-in-law needs Tamil, the Bengali neighbour needs Bengali. Today they call their son or daughter over to write the message. With Bolo they say it themselves, in their own words, and send it. Over time Bolo turns the messages they send into small lessons, so they need help less.

Bolo is a **web app** (works in Chrome or Edge on a phone or computer, and installs to the Android home screen). A desktop app and a phone keyboard are future versions.

## Run

```
docker compose up
```

Open **http://localhost:3000 in Chrome** (or Edge). The microphone only works on `localhost` or `https://`.

Without Docker: `node server.js` (Node 22, no `npm install`, no dependencies). It reads `.env` too.

## Keys: three ways

1. **Server key(s)** (the live link, or your own machine): copy `.env.example` to `.env` and set `GEMINI_API_KEY`, or set it as an environment variable on the host. You can give **2–3 keys separated by commas** (`GEMINI_API_KEY=key1,key2,key3`): when one runs out of quota, Bolo moves to the next by itself. Visitors never see a key screen.
2. **Her own key in the app:** with no server key, Bolo opens on a calm "Bolo needs a Gemini key to translate" card. Paste a key (free at aistudio.google.com) and press Save. It is stored only in that browser, sent only to Bolo's own server in an `X-Gemini-Key` header, and never logged. It can be changed or removed in Settings.
3. **Or try a sample:** the same card has "Or try a sample". Sample mode is clearly labelled and every screen works: sample people (Karthik, Ms. Rao, Ayesha, Bela), sample sent messages, a sample message card when you speak, and one ready-made lesson each in Tamil, English and Urdu. "Add key" in the banner leaves Sample mode.

Without any key, the interface, language choice, People, live transcript and "Hey Bolo" still work. With a server key (the live link), visitors never see the key screen or key settings.

## What it does

- **Bolo (home) is a composer.** Language bar *I speak → They read* (13 languages: English, Hindi, Bengali, Telugu, Marathi, Tamil, Urdu, Gujarati, Kannada, Malayalam, Odia, Punjabi, Arabic). People chips (favourites first, then recent). Speak: your words appear live, the translation appears underneath and updates as you talk. When you stop, a message card shows the message, *For Bela · Tamil*, **Send on WhatsApp** and **Copy**; *Details* shows how to say it in your own script, the meaning back in your language, the tone used, and Hear it. After sending, the composer clears at once: speak → send → speak → send. A *Sent today* list sits underneath; tap one to reopen or resend.
- **Who it is for:** if she names someone else and their language ("message my sabziwala, he only speaks English…"), Bolo writes in that language and switches *They read*, even if another person was selected.
- **People:** name, relationship, language, tone (casual / respectful / formal), optional WhatsApp number (`https://wa.me/<number>?text=…`, or `https://wa.me/?text=…` to pick the chat), favourite star, and the messages sent to them.
- **Learn:** after every 5 messages Bolo writes in one language (sent or not), or on "make a lesson", Bolo makes a lesson from *her own messages*. Lessons start with **words** (6–8 single words); after she has learned 12 words in a language they move on to **short sentences**. Nothing already taught is repeated. Each phrase: **Listen**, **Say it** (browser speech recognition, compared on the device: ✓ or "almost, listen again"), **Recall** (Bolo says the meaning; she says it in the other language). A phrase is learned after 2 correct tries and comes back for review after 1, 3 and 7 days. No Gemini call while practising, so no waiting.
- **The whole interface follows "I speak".** Hindi, Urdu, Telugu and Tamil are fully translated; Bengali, Marathi, Kannada, Malayalam, Gujarati and Arabic have the main screens translated; anything missing falls back to English. Urdu and Arabic switch to right-to-left. Every script has a proper Noto font.

## Hands-free

- **Hold Space** to talk on a computer (release to stop).
- **"Hey Bolo" / "Bolo"** wakes it (the pill at the top shows standby; tap to pause). A chime plays, Bolo listens, and stops by itself when you go quiet.
- **Voice commands in any language:** "Karthik ko bolo hum Sunday aayenge"; "Text my neighbour Bela, she speaks Tamil, that her clothes flew into my balcony" (Bolo asks "Save Bela as your neighbour, Tamil?" and then writes it in Tamil); "Add Anita, she speaks Marathi"; "I'll speak in Urdu"; "Make Priya a favourite"; "Change Karthik's tone to formal"; "Say it again"; "Send it" (+ "yes"); "Make a lesson"; "Turn off Hey Bolo".
- **Bolo answers out loud** in her language and asks before sending or deleting.
- **Honest limits:** browsers usually block opening WhatsApp without a tap, so after "send it" + "yes" Bolo may ask her to tap *Send on WhatsApp*. Hands-free only listens while Bolo's tab is open (Settings explains this); if a message is ready while Bolo is in a background tab, a browser notification brings it forward. A system-wide hotkey or keyboard is a future version.
- Voice features need **Chrome or Edge**; Bolo shows a warning in other browsers or when the page isn't on localhost/https.

## Reliability and limits

- **Hears your real voice:** live translation (the preview while you speak) uses the browser transcript, for speed. The final message and voice commands send the recording plus that transcript as a hint, because Chrome's live text often mishears names and mixed languages, and Gemini listening to the audio gets them right.
- **Models:** `GEMINI_MODEL` if set, else `gemini-3.5-flash`; if a model is unavailable or busy, Bolo tries `gemini-3.5-flash-lite` (and skips a failing model for 5 minutes). 15 s timeout (Google sometimes hangs; moving on is faster), retry after 1.5 s, then a calm "Bolo is busy" with a Try again button. Never a raw error.
- **Rate limits (per IP, per minute):** compose 20, live translation 40 (the app sends at most one every 1.5 s), commands 30, lessons 5 → "Slow down a little, try in a minute." `DAILY_LIMIT` (default 500) caps calls per day on the server's own key.

## Where things are stored

Everything Bolo remembers lives **in her browser** (localStorage), on that device only: her language, her people, **every message Bolo writes** (marked *Sent*, *Copied* or *Not sent*; the Bolo screen shows today's, "Show all" shows the rest, and each person shows their own), her lessons and progress, and her own key if she pasted one. A different browser or phone starts fresh; "Clear my data" or clearing the site data deletes it. The server keeps nothing: it passes each request to Gemini and forgets it. The last 500 messages are kept.

## Privacy

Her words go to Google Gemini only to write the message, translate live, understand a command, or make a lesson. Live text and "Hey Bolo" use the browser's speech service (in Chrome, Google's). Nothing is stored on Bolo's server, and keys are never logged. People, messages, lessons and her own key stay in her browser; Settings → "Clear my data" removes them.

## Files

`server.js` (Node built-ins only: static files, `/api/status`, `/api/compose`, `/api/translate-live`, `/api/command`, `/api/lesson`, keys, retries, rate limits) · `public/index.html`, `styles.css`, `app.js`, `samples.js`, `manifest.json`, `sw.js`, `icon.svg` · `DESIGN.md` (design system, deck and video style).

## Built with

The idea, prompts, build briefs and code instructions were dictated with **Wispr Flow** (voice dictation, Hinglish mode where useful), and the code was written with **Claude**.
