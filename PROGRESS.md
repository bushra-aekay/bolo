# Bolo build progress

- Step 1 done: scaffold (server.js, Docker files, .env.example, .gitignore, .dockerignore, README). Default model `gemini-4-hydrogen` (Gemini audio docs REST example, checked 30 Nov 2026). Next: step 2 check.
- Steps 3–8 written in one pass (UI shell, recording + WAV + pauses, compose, practise, practice list, README). Next: step 2 + step 9 tests.
- Step 9 done (local, no Docker on this PC): /api/status keySet:false; sample flow Karthik → result → Hear it (no-voice fallback shown) → Practise → list updates → wa.me link; "Getting easier" after 2 ok tries; synthetic 2 s pause detected, 0.8 s ignored; WAV 16 kHz header OK; phone width 375px no overflow; contacts add/edit; fake key → friendly error; >5 MB → 413; no Google API key pattern in repo.
- NOT yet tested: `docker compose up --build` (Docker not installed here); real mic + real Gemini key (Telugu→English, Hindi→Tamil); real 2 s pause mapped to "stuck before: <word>" with live speech.
- Step 10 done: 840 lines own code; committed locally. Next: the owner tests with key + Docker, then pushes.
- Note: nice-to-haves (contactGuess auto-pick, "softer/more formal") not built; server still returns contactGuess.

## Changes v2 (30 Nov 2026)
- Part A done: index.html + styles.css rewritten (ivory/ink/marigold palette, Fraunces + DM Sans + Noto script fonts, 480px column, desktop card, 3 tabs with SVG icons, gear for Settings, sheets, reduced-motion).
- Parts B–D done: app.js rewritten whole, not edited — every element id changed with the new HTML, so targeted edits weren't workable. Recorder/WAV/pause/practice logic kept as-is. Welcome sheet (no default language), language bar + swap, People (example seeds, add/edit/delete sheet, relationship suggestions), 3-min cap with 2:45 note, recognition auto-restart, live translation (throttled 1.5 s), hold Space, voice commands (contactGuess + messageOnly), "Send to <name> on WhatsApp", mic ring follows RMS.
- Server: /api/translate-live (text-only), compose takes toLang/tone/people and returns messageOnly; body limit raised 5 → 10 MB because 3 min of WAV is ~7.7 MB base64.
- PWA: manifest.json, sw.js (network-first shell cache), icon.svg (extra file, needed for the manifest icon).
- Part E tested in the browser pane (no mic there, no key): welcome sheet on first launch; Karthik → Tamil + respectful; hold Space starts/stops (falls to sample with no mic); sample card + "Send to Karthik on WhatsApp"; voice command via stubbed Gemini reply auto-selects Karthik, switches to Tamil, shows messageOnly; practise → list; people add/delete; 390px no overflow; desktop card; Urdu/Telugu/Tamil/Devanagari fonts load; /api/translate-live error paths.
- NOT tested here: real mic (60+ s, Chrome session restarts, live text), real key (live translation, real command parsing), service worker (the pane refuses SW scripts; sw.js serves 200), `docker compose up --build` (no Docker on this PC).

## Changes v3: run the whole app by voice (30 Nov 2026)
- Server: /api/command (intent + params + say + needsConfirm; delete/send always confirm; numbers to digits); `node server.js` now loads .env (process.loadEnvFile); the .env.example placeholder counts as "key not set".
- Client (targeted edits): Standby (wake word in user's locale with auto-restart + 5-fast-fail cutoff; double-clap ClapDetector on a raw mic stream; chime; standby pauses while Bolo talks); voice mode auto-stops after 2.5 s quiet / gives up after 7 s; handleVoice → local parser (yes/no/short/no-key) or /api/command → runIntent (all intents, confirm flow, number read-back); spoken replies via TTS + aria-live; "Things you can say" card; favourites first with ★; send-by-voice tries window.open then pulses the green button (window.open not location.href, so Bolo's tab isn't navigated away on desktop).
- the owner's asks: removed the 3 placeholder people (list starts empty); kept Sample-mode samples because the hackathon needs the app to work with no key. Added a browser check: warns outside Chrome/Edge, when speech recognition keeps failing, or when not on localhost/https.
- Tested in browser pane: clap detector (double fires; single, too-far-apart, talking don't); no-key voice run (add Karthik → favourite → sample card → say it again → send → haan → popup blocked → green button + spoken prompt; unknown → "needs a Gemini key"); stubbed-Gemini run (remove Karthik → asks → nahi cancels; add Priya with spoken number → read back → हाँ → saved); wake ignored while Bolo is talking; 390px no overflow.
- NOT tested: real mic (wake word, real claps), real Gemini key (.env still has the placeholder), service worker, Docker.

## Real-key test (30 Nov 2026, afternoon)
- Key confirmed in .env (not printed, git-ignored). gemini-4-hydrogen: key accepted but repeated 503 "high demand" and 15–20 s replies. gemini-3.6-flash: timed out every call. gemini-3.5-flash-lite: every call 1–3 s.
- Default model is now gemini-3.5-flash-lite, with automatic fallback to gemini-4-hydrogen on 429/500/503 (GEMINI_FALLBACK_MODEL). Deck must name both.
- Real results: compose from a spoken WAV ("Tell Karthik we will come home for lunch on Sunday") → Tamil line, contactGuess Karthik, command words stripped; practise marks the 4 missing words "missed" with a Hindi tip; live translation Telugu → Tamil; /api/command intents for Hindi, English, Telugu.
- Server fixes after the test: details the model put in "value" are moved to lang/number/message; spoken digits (English/Hindi/Telugu words, Devanagari/Telugu numerals) are turned into a number if the model misses it; language detected from the sentence if missing; "Karthik's language is Telugu" → edit_person; person names returned in the saved spelling; replies in the user's own script. Client: Latin-letter replies for non-English users fall back to Bolo's own Hindi/Telugu text; "added" always reads back exact details.
- In-app voice run with real key (typed transcripts, no mic in the pane): add Karthik with spoken number → read back → हाँ → saved; favourite; add Ms. Rao; remove → asks → नहीं cancels; change Karthik's language; open practice list.
- Still not tested: real mic in Chrome (wake word, claps, live text), Docker.
