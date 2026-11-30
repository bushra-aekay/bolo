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
