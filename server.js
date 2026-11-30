// Bolo server: static files + JSON APIs that call Google Gemini. Node 22, no dependencies.
const http = require('http');
const fs = require('fs');
const path = require('path');

const APP_NAME = 'Bolo';
// `node server.js` reads .env too (Docker Compose passes it in already). Missing .env is fine.
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch { /* no .env: Sample mode */ }
const PORT = Number(process.env.PORT) || 3000;
// One or more server keys, comma-separated: GEMINI_API_KEY=key1,key2,key3. When one runs out of quota, the next is used.
// (The .env.example placeholder counts as "not set".)
const KEYS = [...new Set(`${process.env.GEMINI_API_KEY || ''},${process.env.GEMINI_API_KEYS || ''}`.split(',').map((k) => k.trim()).filter((k) => k && k !== 'your-gemini-key-here'))];
const KEY = KEYS[0] || '';
// Model chain: GEMINI_MODEL if set, else gemini-3.5-flash; if a model is unavailable, gemini-3.5-flash-lite.
const MODELS = [...new Set([(process.env.GEMINI_MODEL || '').trim() || 'gemini-3.5-flash', 'gemini-3.5-flash-lite'])];
// 3 minutes of 16 kHz mono 16-bit WAV is ~5.8 MB, ~7.7 MB as base64; 10 MB leaves room for JSON.
const MAX_BODY = 10 * 1024 * 1024;
const GEMINI_TIMEOUT_MS = 15000; // Google sometimes hangs; moving on after 15 s (then retrying) is faster than waiting 30 s
const DAILY_LIMIT = Number(process.env.DAILY_LIMIT) || 500; // calls per day on the server's own key
const RATE = { '/api/compose': 20, '/api/translate-live': 40, '/api/command': 30, '/api/lesson': 5 }; // per IP per minute
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
};

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, urlPath));
  if (!file.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('That recording is too big. Please keep it under 3 minutes.'), { status: 413 })); req.removeAllListeners('data'); req.resume(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(Object.assign(new Error('Bad request.'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

const str = (v, max = 400) => (typeof v === 'string' ? v.slice(0, max) : '');

// ---------- Prompts ----------
function composePrompt(userLang, c, people, text, hasAudio) {
  const who = c.name ? `${c.name}, their ${c.relationship}, who reads ${c.lang}` : `someone who reads ${c.lang}`;
  const list = people.length ? `Saved people: ${people.map((p) => `${p.name} (${p.relationship}, reads ${p.lang}, ${p.respect})`).join('; ')}. ` +
    `If she starts by naming one of these people as who the message is for (e.g. "Message Karthik that…", "Karthik ko bolo…", "Ms. Rao ki cheppu…"), ` +
    `write the message for that person in THEIR language and tone instead, and set contactGuess to their name exactly as listed. Otherwise contactGuess is empty. ` : 'contactGuess is empty. ';
  // The recording is the truth; the browser transcript is only a hint (it often mishears names and mixed-language words).
  const source = hasAudio
    ? `Listen to the audio: that is exactly what she said (any language or mix of languages).${text ? ` A rough live speech-to-text draft follows; it often mishears names and words, so always trust the audio over it: """${text}""".` : ''} `
    : `Her words, from live speech-to-text (may contain recognition mistakes, rambling or repeats): """${text}""". `;
  return `You help a parent who speaks ${userLang} send a message. The person selected in the app is ${who}, but that is only a default. ` +
    `FIRST decide who the message is really for: if her words address or name someone else (another name, or a role such as sabziwala, maid, neighbour, teacher, driver), ` +
    `the message is for THAT person, not ${c.name || 'the selected person'}. If she also says which language they read or speak ("he only speaks English"), the message must be written in that language. ` +
    `${source}Write the message she wants to send as a short, natural, clean ${c.lang} message at a ${c.respect} level suitable for an Indian family. ` +
    `Fix every grammar, spelling and word-order mistake (her speech may be broken or mixed); the final message must be fully correct, natural ${c.lang}. ` +
    `If she says the message is for someone else and says which language they read (e.g. "message my sabziwala, he only speaks English, that…"), ` +
    `write the line in THAT language instead, without those command words, set lineLang to that language and recipient to who it is for (e.g. "sabziwala"). ` +
    `Otherwise lineLang = ${c.lang} and recipient is empty. ` +
    `Keep her meaning; do not add facts. Transliterate the message into ${userLang} script so she can read it aloud. ${list}Return only the JSON fields.\n` +
    `Fields: youSaid = her words exactly, in ${userLang} script. messageOnly = her message without the command words that name the person (same as youSaid if there are none). ` +
    `line = the message in the recipient's language and its own script, without the command words. ` +
    `sayItLikeThis = the same line written phonetically in ${userLang} script. meaningBack = what the line means, in ${userLang}. ` +
    `respectNote = one short note in ${userLang} on the tone you chose. contactGuess = as above.`;
}

function translatePrompt(text, fromLang, toLang, tone) {
  return `Translate this ${fromLang} speech (live, possibly unfinished) into a natural ${toLang} message at a ${tone} tone suitable for an Indian family. ` +
    `Translate only what is there; do not add facts or finish sentences. Use ${toLang} script. Return JSON {"translation": "..."}.\nSpeech: """${text}"""`;
}

// Words first; once she has learned enough words, lessons move on to short sentences. Already-taught items are skipped.
function lessonPrompt(lang, userLang, messages, kind, known) {
  const pick = kind === 'sentences'
    ? `Pick 5 or 6 short, complete, useful sentences (4 to 10 words) she can reuse, taken or lightly adapted from these messages, ordered from easy to hard.`
    : `Pick 6 to 8 single useful WORDS from these messages (a two-word fixed expression like a greeting is fine, nothing longer): people, family, food, time, days, everyday verbs. Order from easy to hard.`;
  return `These are ${lang} messages a ${userLang}-speaking parent wrote to family and friends:\n${messages.map((m, i) => `${i + 1}. ${m}`).join('\n')}\n` +
    `Make one short lesson so she can learn to say them herself. ${pick} ` +
    (known.length ? `Do not repeat anything she has already been taught: ${known.join(', ')}. ` : '') +
    `title = a warm lesson title in ${userLang}, max 5 words. ` +
    `For each phrase: text = the chunk in ${lang} script exactly as in the messages; sayItLikeThis = how to pronounce it, written in ${userLang} script; meaning = what it means, in ${userLang}. Return JSON only.`;
}

const INTENTS = ['compose', 'add_person', 'rename_person', 'edit_person', 'favourite', 'unfavourite', 'delete_person', 'set_my_language', 'set_their_language',
  'hear_again', 'send', 'go_to', 'make_lesson', 'wake_off', 'confirm_yes', 'confirm_no', 'cancel', 'help', 'unknown'];
const LANG_NAMES = ['English', 'Hindi', 'Bengali', 'Telugu', 'Marathi', 'Tamil', 'Urdu', 'Gujarati', 'Kannada', 'Malayalam', 'Odia', 'Punjabi', 'Arabic'];
const PARAM_KEYS = ['person', 'message', 'name', 'relationship', 'lang', 'tone', 'number', 'newName', 'field', 'value', 'screen'];

function commandPrompt(b, people) {
  const list = people.length ? people.map((p) => `${p.name} (${p.relationship}, ${p.lang}, ${p.tone}${p.favourite ? ', favourite' : ''})`).join('; ') : 'none yet';
  return `You control the Bolo app for a user who speaks ${b.userLang}. Map what they said to exactly one intent from the list. ` +
    `Match people only against the given names (allow nicknames and spelling differences). Reply in ${b.userLang}, max 12 words, warm and simple. Return JSON only.\n` +
    `Write "say" in ${b.userLang}'s own script (e.g. Devanagari for Hindi, Telugu script for Telugu), never in Latin letters unless the language is English. ` +
    `"say" states what was done as a statement; only needsConfirm intents ask a question.\n` +
    `Intents and params:\n` +
    `compose {person?, message, relationship?, lang?} — she wants to send a message (e.g. "Tell Karthik we'll come Sunday", "Karthik ko bolo…"). ` +
    `If she names someone who is NOT in the saved list and describes them ("text my neighbour Bela, she speaks Tamil, that…"), put the name in person, and fill relationship and lang. ` +
    `message = only what she wants to say, without the command words.\n` +
    `add_person {name, relationship, lang, tone, number?}; rename_person {person, newName}; edit_person {person, field, value} (field one of name, relationship, lang, tone, number);\n` +
    `favourite {person}; unfavourite {person}; delete_person {person} (needsConfirm true); set_my_language {lang} ("I'll speak in Urdu"); set_their_language {lang};\n` +
    `hear_again {}; send {} (needsConfirm true); go_to {screen} (bolo, people, learn or settings); make_lesson {lang?} ("make a lesson"); wake_off {} ("turn off Hey Bolo", "stop listening");\n` +
    `confirm_yes {} (haan, yes, avunu, ji, sare…); confirm_no {} (nahi, no, vaddu…); cancel {} (cancel, chhodo); help {}; unknown {} (say asks her to try again simply).\n` +
    `lang values must be one of: ${LANG_NAMES.join(', ')}. tone one of casual, respectful, formal. ` +
    `Numbers said aloud in any language (e.g. "nine eight four…", Hindi or Telugu number words) become digits only, keep a country code if said. ` +
    `For needsConfirm intents, "say" is the yes/no question (e.g. "Send this to Karthik?").\n` +
    `Put every detail in its own param: for add_person fill name, relationship, lang, tone and number separately; for compose put her message in "message". ` +
    `Use "field" and "value" only for edit_person. The "person" param must be copied exactly as spelled in the saved people list (Latin letters if listed that way), even if she said it in another script.\n` +
    `Saved people: ${list}. Current screen: ${b.screen}. ` +
    (b.pending ? `Bolo just asked her a yes/no question about: ${b.pending}. Yes-like answers are confirm_yes, no-like answers confirm_no.\n` : '\n') +
    (b.hasAudio ? `Listen to the audio for what she said (any language or mix of languages). Trust the audio over this rough live transcript, which often mishears names: """${b.text || ''}"""` : `She said: """${b.text}"""`);
}

const S = { type: 'STRING' };
const COMMAND_SCHEMA = {
  type: 'OBJECT',
  properties: { intent: { type: 'STRING', enum: INTENTS }, params: { type: 'OBJECT', properties: Object.fromEntries(PARAM_KEYS.map((k) => [k, S])) }, say: S, needsConfirm: { type: 'BOOLEAN' } },
  required: ['intent', 'say'],
};
// Spoken digits (English, Hindi, Telugu) -> "9876543210", used if the model leaves the number out.
const DIGIT_WORDS = {};
[['zero oh shunya sunya शून्य सुन्ना సున్నా', 0], ['one ek एक ఒకటి', 1], ['two do दो రెండు', 2], ['three teen तीन మూడు', 3], ['four char chaar चार నాలుగు', 4],
  ['five paanch panch पांच पाँच ఐదు', 5], ['six chhe che chah छह छः ఆరు', 6], ['seven saat सात ఏడు', 7], ['eight aath आठ ఎనిమిది', 8], ['nine nau नौ తొమ్మిది', 9]]
  .forEach(([ws, d]) => ws.split(' ').forEach((w) => { DIGIT_WORDS[w] = String(d); }));
function spokenNumber(text) {
  const native = (c) => { const n = c.charCodeAt(0); return n >= 0x966 && n <= 0x96f ? String(n - 0x966) : n >= 0xc66 && n <= 0xc6f ? String(n - 0xc66) : c; };
  let best = '', run = '';
  for (const tok of text.toLowerCase().replace(/[०-९౦-౯]/g, native).split(/[\s,.-]+/)) {
    if (/^\+?\d+$/.test(tok)) run += tok.replace('+', ''); else if (DIGIT_WORDS[tok] !== undefined) run += DIGIT_WORDS[tok];
    else { if (run.length > best.length) best = run; run = ''; }
  }
  if (run.length > best.length) best = run;
  return best.length >= 7 ? best : '';
}
// Language named in the sentence (English, Hindi or Telugu words), used if the model leaves it out.
const LANG_TEXT = { Hindi: ['hindi', 'हिंदी', 'हिन्दी', 'హిందీ', 'ہندی'], Telugu: ['telugu', 'तेलुगु', 'తెలుగు'], Urdu: ['urdu', 'उर्दू', 'ఉర్దూ', 'اردو'], Tamil: ['tamil', 'तमिल', 'తమిళం', 'తమిళ', 'தமிழ்'],
  Bengali: ['bengali', 'bangla', 'बंगाली', 'బెంగాలీ', 'বাংলা'], Kannada: ['kannada', 'कन्नड़', 'కన్నడ', 'ಕನ್ನಡ'], Malayalam: ['malayalam', 'मलयालम', 'మలయాళం', 'മലയാളം'], Marathi: ['marathi', 'मराठी', 'మరాఠీ'],
  Gujarati: ['gujarati', 'गुजराती', 'ગુજરાતી'], Odia: ['odia', 'oriya', 'ओड़िया', 'ଓଡ଼ିଆ'], Punjabi: ['punjabi', 'पंजाबी', 'ਪੰਜਾਬੀ'], Arabic: ['arabic', 'अरबी', 'عربی', 'العربية'],
  English: ['english', 'अंग्रेज़ी', 'अंग्रेजी', 'इंग्लिश', 'ఇంగ్లీష్', 'انگریزی'] };
const langInText = (text) => { const t = text.toLowerCase(); return Object.keys(LANG_TEXT).find((l) => LANG_TEXT[l].some((w) => t.includes(w))) || ''; };
function fixCommand(out, text) {
  const p = out.params;
  // "Karthik's language is Telugu" is an edit of Karthik, not the "They read" setting.
  if ((out.intent === 'set_their_language') && p.person) { out.intent = 'edit_person'; p.field = 'lang'; p.value = p.lang || langInText(text); delete p.lang; }
  if (out.intent === 'edit_person' && /lang/i.test(p.field || '') && !LANG_NAMES.includes(p.value)) p.value = langInText(text) || p.value;
  if ((out.intent === 'add_person' || out.intent === 'set_my_language' || out.intent === 'set_their_language') && !LANG_NAMES.includes(p.lang)) { const l = langInText(text); if (l) p.lang = l; }
  if ((out.intent === 'add_person' || (out.intent === 'edit_person' && /number|phone/i.test(p.field || ''))) && !p.number && !(p.value && /\d{7}/.test(p.value))) {
    const num = spokenNumber(text);
    if (num) { if (out.intent === 'add_person') p.number = num; else p.value = num; }
  }
  return out;
}
function checkCommand(o) {
  if (!o || typeof o !== 'object') return null;
  const intent = INTENTS.includes(o.intent) ? o.intent : 'unknown';
  const params = {}; const p = o.params && typeof o.params === 'object' ? o.params : {};
  PARAM_KEYS.forEach((k) => { if (typeof p[k] === 'string' && p[k].trim()) params[k] = p[k].trim().slice(0, k === 'message' ? 2000 : 80); });
  // Smaller models sometimes put a detail in "value": move it where it belongs.
  if (intent !== 'edit_person' && params.value) {
    const v = params.value, lang = LANG_NAMES.find((l) => l.toLowerCase() === v.toLowerCase());
    if (lang && !params.lang) params.lang = lang;
    else if (/^[\d\s+-]{7,}$/.test(v) && !params.number) params.number = v;
    else if (intent === 'compose' && !params.message) params.message = v;
    delete params.value;
  }
  if (params.number) params.number = params.number.replace(/\D/g, '');
  return { intent, params, say: str(o.say, 300), needsConfirm: intent === 'delete_person' || intent === 'send' || o.needsConfirm === true };
}
const COMPOSE_SCHEMA = { type: 'OBJECT', properties: { youSaid: S, messageOnly: S, line: S, lineLang: S, recipient: S, sayItLikeThis: S, meaningBack: S, respectNote: S, contactGuess: S }, required: ['youSaid', 'line', 'sayItLikeThis', 'meaningBack'] };
const TRANSLATE_SCHEMA = { type: 'OBJECT', properties: { translation: S }, required: ['translation'] };
const LESSON_SCHEMA = {
  type: 'OBJECT',
  properties: { title: S, phrases: { type: 'ARRAY', items: { type: 'OBJECT', properties: { text: S, sayItLikeThis: S, meaning: S }, required: ['text', 'sayItLikeThis', 'meaning'] } } },
  required: ['title', 'phrases'],
};

// ---------- Gemini ----------
// Every (model, key) pair is a candidate, in order: preferred model with each key, then the fallback model with each key.
// - "You exceeded your current quota" (429): that key is skipped for that model for an hour, and the next key is tried at once.
// - Per-minute limit (429): that key+model is skipped for a minute.
// - Timeout / 5xx / model missing: the model is skipped (for all keys) for 5 minutes; we wait 1.5 s before the next try.
// - A key Google rejects: skipped for an hour if there are other keys.
// Up to 4 tries per request (2 for live translation, which is only a preview). Keys are never logged; only their position.
const downUntil = {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function callGemini(keys, prompt, audioB64, schema, { timeoutMs = GEMINI_TIMEOUT_MS, retry = true } = {}) {
  const now = Date.now(), all = [];
  for (const model of MODELS) keys.forEach((key, k) => all.push({ model, key, id: `${model}#${k}`, n: k + 1 }));
  const keyOk = all.filter((c) => !(downUntil[c.id] > now)); // a bad key or used-up quota stays skipped
  const healthy = keyOk.filter((c) => !(downUntil[c.model] > now)); // a slow model is skipped while others work
  let plan = (healthy.length ? healthy : keyOk.length ? keyOk : all).slice(0, retry ? 4 : 2);
  if (retry && plan.length === 1) plan = [plan[0], plan[0]];
  let last;
  for (let i = 0; i < plan.length; i++) {
    const c = plan[i];
    try { return await callModel(c.model, c.key, prompt, audioB64, schema, timeoutMs); }
    catch (e) {
      last = e;
      if (!e.busy && !(e.code === 'key' && keys.length > 1)) throw e;
      if (e.code === 'quota' || e.code === 'key') downUntil[c.id] = Date.now() + 60 * 60 * 1000;
      else if (e.code === 'rate') downUntil[c.id] = Date.now() + 60 * 1000;
      else if (all.length > 1) downUntil[c.model] = Date.now() + 5 * 60 * 1000;
      console.error(`Gemini ${c.model} with key ${c.n} unavailable (${e.code})`);
      if (i < plan.length - 1 && ['timeout', 'busy', 'network'].includes(e.code)) await sleep(1500);
    }
  }
  throw Object.assign(last, { code: last.code === 'key' ? 'key' : 'busy', status: last.code === 'key' ? 401 : 503 });
}
async function callModel(model, key, prompt, audioB64, schema, timeoutMs) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const parts = audioB64 ? [{ inline_data: { mime_type: 'audio/wav', data: audioB64 } }, { text: prompt }] : [{ text: prompt }];
  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.3 },
  };
  let r;
  try {
    r = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, // the key is never logged
      body: JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    const timeout = e.name === 'TimeoutError' || e.name === 'AbortError';
    throw Object.assign(new Error('Bolo is busy right now.'), { status: 503, code: timeout ? 'timeout' : 'network', busy: true });
  }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error('Gemini error', model, r.status, ((data.error && data.error.message) || '').slice(0, 120));
    const keyProblem = r.status === 401 || r.status === 403 || (r.status === 400 && /api key/i.test((data.error && data.error.message) || ''));
    if (keyProblem) throw Object.assign(new Error("That Gemini key didn't work."), { status: 401, code: 'key' });
    const code = r.status === 429 ? (/quota/i.test((data.error && data.error.message) || '') ? 'quota' : 'rate') : 'busy';
    throw Object.assign(new Error('Bolo is busy right now.'), { status: 503, code, busy: r.status === 429 || r.status === 404 || r.status >= 500 });
  }
  const text = (((data.candidates || [])[0] || {}).content || {}).parts?.map((p) => p.text || '').join('') || '';
  try { return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')); }
  catch { throw Object.assign(new Error('Bolo is busy right now.'), { status: 503, code: 'busy', busy: true }); }
}

// ---------- Keys and limits ----------
const cleanKey = (v) => { const k = String(v || '').trim(); return /^[A-Za-z0-9_\-.]{20,200}$/.test(k) ? k : ''; };
const hits = new Map(); // ip|route -> timestamps in the last minute
function rateOk(ip, route) {
  const k = ip + '|' + route, now = Date.now(), list = (hits.get(k) || []).filter((t) => now - t < 60000);
  if (list.length >= RATE[route]) { hits.set(k, list); return false; }
  list.push(now); hits.set(k, list);
  if (hits.size > 5000) for (const [kk, v] of hits) if (!v.some((t) => now - t < 60000)) hits.delete(kk);
  return true;
}
let day = '', dayCount = 0;
function dailyOk() { const d = new Date().toISOString().slice(0, 10); if (d !== day) { day = d; dayCount = 0; } return ++dayCount <= DAILY_LIMIT; }
const clientIp = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '?';

function checkCompose(o) {
  if (!o || typeof o !== 'object' || !str(o.line) || !str(o.youSaid)) return null;
  return { youSaid: str(o.youSaid, 4000), messageOnly: str(o.messageOnly, 4000), line: str(o.line, 1000), sayItLikeThis: str(o.sayItLikeThis, 1000), meaningBack: str(o.meaningBack, 1000), respectNote: str(o.respectNote), contactGuess: str(o.contactGuess, 80), lineLang: LANG_NAMES.includes(o.lineLang) ? o.lineLang : '', recipient: str(o.recipient, 60) };
}

function checkLesson(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.phrases)) return null;
  const phrases = o.phrases.filter((p) => p && str(p.text)).slice(0, 8).map((p) => ({ text: str(p.text, 200), sayItLikeThis: str(p.sayItLikeThis, 300), meaning: str(p.meaning, 300) }));
  return phrases.length >= 3 ? { title: str(o.title, 80) || 'Lesson', phrases } : null;
}
const peopleIn = (b) => (Array.isArray(b.people) ? b.people : []).slice(0, 50)
  .map((p) => ({ name: str(p && p.name, 60), relationship: str(p && p.relationship, 60), lang: str(p && p.lang, 30), respect: str(p && (p.respect || p.tone), 30), tone: str(p && (p.tone || p.respect), 30), favourite: !!(p && p.favourite) }))
  .filter((p) => p.name);

// ---------- Routes ----------
async function handleApi(req, res) {
  const route = req.url.split('?')[0];
  if (route === '/api/status' && req.method === 'GET') return sendJson(res, 200, { keySet: !!KEY, model: MODELS[0], app: APP_NAME });
  if (req.method !== 'POST' || !RATE[route]) return sendJson(res, 404, { error: 'Not found' });
  const userKey = cleanKey(req.headers["x-gemini-key"]), keys = userKey ? [userKey] : KEYS; // her own key (from Settings) wins; never logged
  if (!keys.length) return sendJson(res, 503, { error: 'Bolo needs a Gemini key to translate.', code: 'nokey' });
  if (!rateOk(clientIp(req), route)) return sendJson(res, 429, { error: 'Slow down a little, try in a minute.', code: 'rate' });
  if (!userKey && !dailyOk()) return sendJson(res, 429, { error: 'Bolo has helped a lot of people today. Please try again tomorrow.', code: 'daily' });
  try {
    const b = await readJsonBody(req);
    if (route === '/api/translate-live') {
      const text = str(b.text, 4000).trim();
      if (!text) return sendJson(res, 400, { error: 'Nothing to translate yet.' });
      const o = await callGemini(keys, translatePrompt(text, str(b.fromLang, 30) || 'Hindi', str(b.toLang, 30) || 'English', str(b.tone, 30) || 'respectful'), null, TRANSLATE_SCHEMA, { timeoutMs: 10000, retry: false });
      return o && str(o.translation) ? sendJson(res, 200, { translation: str(o.translation, 4000) }) : sendJson(res, 503, { error: 'Bolo is busy right now.', code: 'busy' });
    }
    // Audio is what she actually said; the browser transcript rides along as a hint (it often gets names wrong).
    const text = str(b.text, 4000).trim(), audio = str(b.audio, MAX_BODY);
    if (route === '/api/lesson') {
      const messages = (Array.isArray(b.messages) ? b.messages : []).filter((m) => typeof m === 'string' && m.trim()).slice(-20).map((m) => m.slice(0, 500));
      if (messages.length < 1) return sendJson(res, 400, { error: 'Send a few messages first.' });
      const known = (Array.isArray(b.known) ? b.known : []).filter((k) => typeof k === 'string').slice(-80).map((k) => k.slice(0, 80));
      const out = checkLesson(await callGemini(keys, lessonPrompt(str(b.lang, 30) || 'English', str(b.userLang, 30) || 'Hindi', messages, b.kind === 'sentences' ? 'sentences' : 'words', known), null, LESSON_SCHEMA));
      return out ? sendJson(res, 200, out) : sendJson(res, 503, { error: 'Bolo is busy right now.', code: 'busy' });
    }
    if (!text && !audio) return sendJson(res, 400, { error: 'Please say that again.' });
    if (route === '/api/command') {
      const people = peopleIn(b);
      const out = checkCommand(await callGemini(keys, commandPrompt({ text, hasAudio: !!audio, userLang: str(b.userLang, 30) || 'Hindi', screen: str(b.screen, 20) || 'bolo', pending: str(b.pending, 200) }, people), audio || null, COMMAND_SCHEMA));
      if (!out) return sendJson(res, 503, { error: 'Bolo is busy right now.', code: 'busy' });
      fixCommand(out, text);
      if (out.intent === 'compose' && out.params.person) { // someone not in her list yet? the app offers to save them
        const n = out.params.person.toLowerCase();
        out.params.isNew = !people.some((p) => p.name.toLowerCase() === n);
        if (out.params.isNew && !LANG_NAMES.includes(out.params.lang)) out.params.lang = langInText(text) || '';
      }
      return sendJson(res, 200, out);
    }
    // /api/compose
    const c = b.contact || {};
    const contact = { name: str(c.name, 60), relationship: str(c.relationship, 60) || 'contact', lang: str(b.toLang, 30) || str(c.lang, 30) || 'English', respect: str(b.tone, 30) || str(c.respect, 30) || 'respectful' };
    const userLang = str(b.userLang, 30) || 'Hindi';
    let out = checkCompose(await callGemini(keys, composePrompt(userLang, contact, peopleIn(b).filter((p) => p.lang), text, !!audio), audio || null, COMPOSE_SCHEMA));
    // Safety net: she said it's for someone else AND named their language, but the model kept the selected person's language.
    // (She named a language next to a "speaks / reads / understands" word, e.g. "he only speaks English", "वो तेलुगु बोलती है".)
    const said = text && /(speak|read|understand|know|bolt|बोल|पढ़|समझ|మాట్లాడ|చదువ|పేసు|பேசு|படி|بولت|پڑھ|سمجھ)/i.test(text) ? langInText(text) : '';
    if (out && said && said !== contact.lang && out.lineLang !== said && (out.recipient || '').toLowerCase() !== contact.name.toLowerCase()) {
      const who = out.recipient || 'them';
      const forThem = { name: who, relationship: who, lang: said, respect: contact.respect };
      const again = checkCompose(await callGemini(keys, composePrompt(userLang, forThem, [], text, !!audio), audio || null, COMPOSE_SCHEMA).catch(() => null));
      if (again) out = { ...again, lineLang: said, recipient: out.recipient || again.recipient || '' };
    }
    return out ? sendJson(res, 200, out) : sendJson(res, 503, { error: 'Bolo is busy right now.', code: 'busy' });
  } catch (e) {
    return sendJson(res, e.status || 500, { error: e.status ? e.message : 'Bolo is busy right now.', code: e.code || 'busy' });
  }
}

http.createServer((req, res) => {
  if (req.url.startsWith('/api/')) return handleApi(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveStatic(req, res);
}).listen(PORT, () => console.log(`${APP_NAME} running on http://localhost:${PORT} (Gemini keys: ${KEYS.length}, models ${MODELS.join(' → ')})`));
