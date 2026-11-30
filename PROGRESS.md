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

## Changes v4 (30 Nov 2026, evening)
- Part 1: DESIGN.md written; index.html + styles.css rewritten (ivory/paper/ink/marigold, Fraunces + DM Sans + Noto for 11 scripts incl. Naskh Arabic + Nastaliq Urdu, logical CSS for RTL, 3 tabs Bolo · People · Learn + gear, fixed mic dock with fade).
- app.js rewritten whole (not edited): v4 removed Practise and pause detection, and added interface i18n, Learn, sent history, key screen, RTL — nearly every function changed. Recorder, WAV encoder, clap detector and standby carried over.
- Removed: per-message Practise, /api/practice, pause/"stuck before" detection. Kept a silence detector only to auto-stop hands-free recording.
- Interface strings: ~110 keys. Hindi, Urdu, Telugu, Tamil fully translated; Bengali, Marathi, Kannada, Malayalam, Gujarati, Arabic have ~50 main-screen strings; the rest fall back to English per string. Odia and Punjabi use English UI.
- Server: X-Gemini-Key (her own key, never logged) then GEMINI_API_KEY; model chain GEMINI_MODEL or gemini-3.5-flash → gemini-3.5-flash-lite, 30 s timeout, retry after 1.5 s, failing model skipped 5 min; rate limits per IP/min (compose 20, translate 40, command 30, lesson 5) + DAILY_LIMIT (server key only); /api/lesson; compose and command take text first, audio only without a transcript; command returns isNew for unknown people.
- WhatsApp by voice: the button stays marigold (one main action, per DESIGN.md), so Bolo says "Tap Send on WhatsApp" instead of "the green button".
- Tested (browser pane, no mic; transcripts fed in): no-key → key screen in Hindi → "Or try a sample" → sample people, sent list, sample card, Details, 5 sends in a row clear the composer; Learn (Say it ✓ → Recall hides text → learned after 2 → review in 1 day; "almost"/"again"); Urdu + Arabic RTL; all 11 script fonts load; with server key the key screen never shows; real key: "text my neighbour Bela, she speaks Tamil…" → asks to save → yes → Tamil card (2–4 s per step); "add Anita, she speaks Marathi"; "I'll speak in Urdu" switches language and RTL; 5 Tamil sends → lesson auto-made (5.5 s); busy → calm message + Try again; rate limit → "Slow down a little"; bad pasted key → "That key didn't work", not saved; server log never contains keys.
- Model timing with the owner's key today: gemini-3.5-flash 8–33 s (timeouts, "high demand"); gemini-3.5-flash-lite 1–4 s, but also briefly 503 "high demand" once. Recommend GEMINI_MODEL=gemini-3.5-flash-lite for the demo.
- Background-tab "Hey Bolo": NOT testable here (the pane blocks the mic). Settings shows the honest note ("works while this tab is open and in front"); a notification fires if a message is ready while hidden. the owner to test in Chrome: start Bolo, switch to another tab, say "Hey Bolo …", note whether it wakes.
- NOT tested here: real mic (live text, wake word, claps, Say it), pasting a valid key (not allowed to type a real key), Docker.

## Changes after v4 (30 Nov 2026)
- Removed double-clap wake (ClapDetector, the extra mic stream, all "clap" wording). Wake is "Hey Bolo" / "Bolo" only.
- Settings hides the "Use my own Gemini key" card when the server has a key (live link). Key screen + key settings only appear when the server has no key (judges running it locally without .env).

## Accuracy fix (30 Nov 2026)
- v4 "text first" sent only Chrome's live transcript to Gemini, so misheard names/places stayed wrong (the owner noticed English and unusual names got worse). Compose and commands now send the recording + transcript as a hint; the prompt says trust the audio. Live translation preview stays text-only.
- Test: spoken "Tell Ishaanvi we will reach Visakhapatnam on Thursday evening" with a garbled hint ("is shanvi… visa capital"): text-only wrote "वीज़ा कैपिटल"; audio+text wrote "विशाखापत्तनम" and the command picked Ishaanvi. Cost: ~2–5 s instead of ~1.5 s per card.
- Deviation from v4 Part 6 "text first", on purpose: accuracy over speed for the final message.

## Quota + message log (30 Nov 2026)
- the owner hit "You exceeded your current quota" (429) on gemini-3.5-flash plus timeouts. Server now takes several keys: GEMINI_API_KEY=key1,key2,key3 (or GEMINI_API_KEYS). Candidates = each model x each key. Quota 429 -> that key+model skipped 1 h, next key at once; per-minute 429 -> 1 min; bad key -> skipped 1 h (if other keys); timeout/5xx -> model skipped 5 min. Up to 4 tries (2 for live translation). Log shows key position only, never the key.
- Tested with a fake key + her real key: long new-person command (Bela, neighbour, English) ok in 3.6-7 s; after the first request, calls go straight to the working key+model (1.6 s).
- Every card is now logged when written (status draft), updated to copied/sent. Bolo screen: "Your messages today" with status labels + Show all. People history shows status. Lessons and the 5-message counter use sent/copied messages only.
- Storage answer for the owner: all in the browser (localStorage), per device; server stores nothing.

## Feedback round (30 Nov 2026)
- Lessons: words first (6-8 single words), then sentences once 12 words are learned in that language; known items passed so nothing repeats. Lesson cards show Words/Sentences.
- Every written message (not just sent) counts towards the 5-message lesson trigger and the Make-a-lesson button.
- Grammar: compose prompt now says fix every grammar/spelling/word-order mistake.
- Recipient language: compose prompt decides who it is for first; returns lineLang + recipient; app follows it (unselects the person, switches They read, card says For sabziwala · English). Server safety net: if she named a language next to speaks/reads/बोल/పడ… and the model ignored it, rewrite once in that language. Tested: sabziwala->English, maid->Telugu (x2), Karthik stays Tamil, a message that merely mentions Hindi stays Tamil. Voice path also follows the language in the command.
- Gemini timeout 30 s -> 15 s (deviation from v4: Google calls sometimes hang; retrying sooner is faster).

## Polish round (30 Nov 2026, night)
- No key + not in sample: tapping the mic (or Space) now shows "Gemini key not set. Add your key above, or try a sample." right above the mic and scrolls to the key box (no recording). Voice-woken commands still work locally.
- New logo: speaking-profile mark (ink + marigold sound lines) in header, welcome, splash, app icon; wordmark in Inter Tight ExtraBold (Helvetica-style). Coolvetica is not a web font.
- Splash: ivory screen + logo fade-in ~1 s, once per browser session; skipped with reduced motion.
- Compact desktop layout (mouse or >=1000px wide): 16px base, 620px column, smaller controls and mic; phones unchanged. Removed the empty gap above the message card.
- Language is asked only on first launch (saved in the browser), changeable any time.

## After GitHub test (30 Nov 2026)
- Hear it with no voice for the language: clearer message pointing at the "Say it like this" line in Details, which is highlighted and scrolled into view; the line is hidden when empty.
- WhatsApp: numbers saved without country code get 91 (10 digits); a leading 0 is dropped; +91 numbers unchanged; no number opens the WhatsApp chat picker.
- Learn mic: speech-recognition errors (e.g. Brave blocks the Google speech service -> "network") now show "This browser can't listen here, use Chrome or Edge"; silence shows "We didn't catch that"; only a real attempt gets "Let's try that once more". Hear it voices depend on the browser: Edge has Microsoft online voices (incl. Tamil); Chrome/Brave on Windows usually only local English voices.
