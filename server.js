// Bolo server: static files + JSON APIs that call Google Gemini. Node 22, no dependencies.
const http = require('http');
const fs = require('fs');
const path = require('path');

const APP_NAME = 'Bolo';
// `node server.js` reads .env too (Docker Compose passes it in already). Missing .env is fine.
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch { /* no .env: Sample mode */ }
const PORT = Number(process.env.PORT) || 3000;
const RAW_KEY = (process.env.GEMINI_API_KEY || '').trim();
const KEY = RAW_KEY === 'your-gemini-key-here' ? '' : RAW_KEY; // the .env.example placeholder counts as "not set"
// Default from the Gemini audio-understanding docs (checked Nov 2026). Override with GEMINI_MODEL.
const MODEL = (process.env.GEMINI_MODEL || '').trim() || 'gemini-4-hydrogen';
// 3 minutes of 16 kHz mono 16-bit WAV is ~5.8 MB, ~7.7 MB as base64; 10 MB leaves room for JSON.
const MAX_BODY = 10 * 1024 * 1024;
const GEMINI_TIMEOUT_MS = 20000;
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
function composePrompt(userLang, c, people) {
  const who = c.name ? `${c.name}, their ${c.relationship}, who reads ${c.lang}` : `someone who reads ${c.lang}`;
  const list = people.length ? `Saved people: ${people.map((p) => `${p.name} (${p.relationship}, reads ${p.lang}, ${p.respect})`).join('; ')}. ` +
    `If she starts by naming one of these people as who the message is for (e.g. "Message Karthik that…", "Karthik ko bolo…", "Ms. Rao ki cheppu…"), ` +
    `write the message for that person in THEIR language and tone instead, and set contactGuess to their name exactly as listed. Otherwise contactGuess is empty. ` : 'contactGuess is empty. ';
  return `You help a parent who speaks ${userLang} send a message to ${who}. ` +
    `Listen to the audio. Write the message she wants to send as a short, natural ${c.lang} message at a ${c.respect} level suitable for an Indian family. ` +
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

function practicePrompt(expected, targetLang, userLang, pauses) {
  const p = pauses.length ? ` On the device she paused before: ${pauses.map((x) => `"${x.beforeWord}" (${x.seconds}s)`).join(', ')}.` : '';
  return `Transcribe exactly what the speaker said, including mistakes, hesitations and repeats. Do not correct. ` +
    `Compare to the expected line word by word. Be kind and brief. The speaker's accent is fine; judge only whether each word is recognisable. Return only the JSON fields.\n` +
    `Expected ${targetLang} line: "${expected}".${p}\n` +
    `Fields: heard = verbatim transcript. words = one entry per word of the expected line, in order, with status ok, unclear or missed. ` +
    `tip = one gentle tip in ${userLang}, max 20 words. practiseNext = words or short phrases from the expected line she should practise.`;
}

const INTENTS = ['compose', 'add_person', 'rename_person', 'edit_person', 'favourite', 'unfavourite', 'delete_person', 'set_my_language', 'set_their_language',
  'hear_again', 'practise', 'send', 'go_to', 'confirm_yes', 'confirm_no', 'cancel', 'help', 'unknown'];
const LANG_NAMES = ['Hindi', 'Telugu', 'Urdu', 'Tamil', 'Bengali', 'Kannada', 'Malayalam', 'Marathi', 'English'];
const PARAM_KEYS = ['person', 'message', 'name', 'relationship', 'lang', 'tone', 'number', 'newName', 'field', 'value', 'screen'];

function commandPrompt(b, people) {
  const list = people.length ? people.map((p) => `${p.name} (${p.relationship}, ${p.lang}, ${p.tone}${p.favourite ? ', favourite' : ''})`).join('; ') : 'none yet';
  return `You control the Bolo app for a user who speaks ${b.userLang}. Map what they said to exactly one intent from the list. ` +
    `Match people only against the given names (allow nicknames and spelling differences). Reply in ${b.userLang}, max 12 words, warm and simple. Return JSON only.\n` +
    `Intents and params:\n` +
    `compose {person?, message} — she wants to send a message (e.g. "Tell Karthik we'll come Sunday", "Karthik ko bolo…").\n` +
    `add_person {name, relationship, lang, tone, number?}; rename_person {person, newName}; edit_person {person, field, value} (field one of name, relationship, lang, tone, number);\n` +
    `favourite {person}; unfavourite {person}; delete_person {person} (needsConfirm true); set_my_language {lang}; set_their_language {lang};\n` +
    `hear_again {}; practise {}; send {} (needsConfirm true); go_to {screen} (speak, people, practice or settings);\n` +
    `confirm_yes {} (haan, yes, avunu, ji, sare…); confirm_no {} (nahi, no, vaddu…); cancel {} (cancel, chhodo); help {}; unknown {} (say asks her to try again simply).\n` +
    `lang values must be one of: ${LANG_NAMES.join(', ')}. tone one of casual, respectful, formal. ` +
    `Numbers said aloud in any language (e.g. "nine eight four…", Hindi or Telugu number words) become digits only, keep a country code if said. ` +
    `For needsConfirm intents, "say" is the yes/no question (e.g. "Send this to Karthik?").\n` +
    `Saved people: ${list}. Current screen: ${b.screen}. ` +
    (b.pending ? `Bolo just asked her a yes/no question about: ${b.pending}. Yes-like answers are confirm_yes, no-like answers confirm_no.\n` : '\n') +
    `She said: """${b.text}"""`;
}

const S = { type: 'STRING' };
const COMMAND_SCHEMA = {
  type: 'OBJECT',
  properties: { intent: { type: 'STRING', enum: INTENTS }, params: { type: 'OBJECT', properties: Object.fromEntries(PARAM_KEYS.map((k) => [k, S])) }, say: S, needsConfirm: { type: 'BOOLEAN' } },
  required: ['intent', 'say'],
};
function checkCommand(o) {
  if (!o || typeof o !== 'object') return null;
  const intent = INTENTS.includes(o.intent) ? o.intent : 'unknown';
  const params = {}; const p = o.params && typeof o.params === 'object' ? o.params : {};
  PARAM_KEYS.forEach((k) => { if (typeof p[k] === 'string' && p[k].trim()) params[k] = p[k].trim().slice(0, k === 'message' ? 2000 : 80); });
  if (params.number) params.number = params.number.replace(/\D/g, '');
  return { intent, params, say: str(o.say, 300), needsConfirm: intent === 'delete_person' || intent === 'send' || o.needsConfirm === true };
}
const COMPOSE_SCHEMA = { type: 'OBJECT', properties: { youSaid: S, messageOnly: S, line: S, sayItLikeThis: S, meaningBack: S, respectNote: S, contactGuess: S }, required: ['youSaid', 'line', 'sayItLikeThis', 'meaningBack'] };
const TRANSLATE_SCHEMA = { type: 'OBJECT', properties: { translation: S }, required: ['translation'] };
const PRACTICE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    heard: S,
    words: { type: 'ARRAY', items: { type: 'OBJECT', properties: { w: S, status: { type: 'STRING', enum: ['ok', 'unclear', 'missed'] } }, required: ['w', 'status'] } },
    tip: S, practiseNext: { type: 'ARRAY', items: S },
  },
  required: ['heard', 'words', 'tip'],
};

// ---------- Gemini ----------
async function callGemini(prompt, audioB64, schema, timeoutMs = GEMINI_TIMEOUT_MS) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`;
  const parts = audioB64 ? [{ inline_data: { mime_type: 'audio/wav', data: audioB64 } }, { text: prompt }] : [{ text: prompt }];
  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.3 },
  };
  let r;
  try {
    r = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    const timeout = e.name === 'TimeoutError' || e.name === 'AbortError';
    throw Object.assign(new Error(timeout ? 'Gemini took too long to answer. Please try again.' : 'Could not reach Gemini. Check the internet connection.'), { status: 504 });
  }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error('Gemini error', r.status, data.error && data.error.message);
    const msg = r.status === 429 ? 'Gemini is busy or the free limit is used up. Please wait a minute.' : (r.status === 400 || r.status === 403) ? 'Gemini rejected the request. Check the key and model name in Settings.' : 'Gemini had a problem. Please try again.';
    throw Object.assign(new Error(msg), { status: 502 });
  }
  const text = (((data.candidates || [])[0] || {}).content || {}).parts?.map((p) => p.text || '').join('') || '';
  try { return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')); }
  catch { throw Object.assign(new Error('Gemini sent an answer we could not read. Please try again.'), { status: 502 }); }
}

function checkCompose(o) {
  if (!o || typeof o !== 'object' || !str(o.line) || !str(o.youSaid)) return null;
  return { youSaid: str(o.youSaid, 4000), messageOnly: str(o.messageOnly, 4000), line: str(o.line, 1000), sayItLikeThis: str(o.sayItLikeThis, 1000), meaningBack: str(o.meaningBack, 1000), respectNote: str(o.respectNote), contactGuess: str(o.contactGuess, 80) };
}

function checkPractice(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.words)) return null;
  const words = o.words.filter((x) => x && typeof x.w === 'string').map((x) => ({ w: x.w.slice(0, 60), status: ['ok', 'unclear', 'missed'].includes(x.status) ? x.status : 'unclear' }));
  if (!words.length) return null;
  return { heard: str(o.heard, 1000), words, tip: str(o.tip, 300), practiseNext: Array.isArray(o.practiseNext) ? o.practiseNext.filter((x) => typeof x === 'string').slice(0, 8) : [] };
}

// ---------- Routes ----------
async function handleApi(req, res) {
  const route = req.url.split('?')[0];
  if (route === '/api/status' && req.method === 'GET') return sendJson(res, 200, { keySet: !!KEY, model: MODEL, app: APP_NAME });
  if (req.method !== 'POST' || !['/api/compose', '/api/practice', '/api/translate-live', '/api/command'].includes(route)) return sendJson(res, 404, { error: 'Not found' });
  if (!KEY) return sendJson(res, 503, { error: 'Gemini key not set. Add GEMINI_API_KEY to use your own voice.' });
  try {
    const b = await readJsonBody(req);
    if (route === '/api/translate-live') {
      const text = str(b.text, 4000).trim();
      if (!text) return sendJson(res, 400, { error: 'Nothing to translate yet.' });
      const o = await callGemini(translatePrompt(text, str(b.fromLang, 30) || 'Hindi', str(b.toLang, 30) || 'English', str(b.tone, 30) || 'respectful'), null, TRANSLATE_SCHEMA, 10000);
      return o && str(o.translation) ? sendJson(res, 200, { translation: str(o.translation, 4000) }) : sendJson(res, 502, { error: 'Live translation will appear in a moment.' });
    }
    if (route === '/api/command') {
      const text = str(b.text, 2000).trim();
      if (!text) return sendJson(res, 400, { error: 'Please say that again.' });
      const people = (Array.isArray(b.people) ? b.people : []).slice(0, 50).map((p) => ({ name: str(p && p.name, 60), relationship: str(p && p.relationship, 60), lang: str(p && p.lang, 30), tone: str(p && p.tone, 30), favourite: !!(p && p.favourite) })).filter((p) => p.name);
      const out = checkCommand(await callGemini(commandPrompt({ text, userLang: str(b.userLang, 30) || 'Hindi', screen: str(b.screen, 20) || 'speak', pending: str(b.pending, 200) }, people), null, COMMAND_SCHEMA, 10000));
      return out ? sendJson(res, 200, out) : sendJson(res, 502, { error: 'Please say that again, simply.' });
    }
    const audio = str(b.audio, MAX_BODY);
    if (!audio) return sendJson(res, 400, { error: 'No recording received. Please try again.' });
    if (route === '/api/compose') {
      const c = b.contact || {};
      const contact = { name: str(c.name, 60), relationship: str(c.relationship, 60) || 'contact', lang: str(b.toLang, 30) || str(c.lang, 30) || 'English', respect: str(b.tone, 30) || str(c.respect, 30) || 'respectful' };
      const people = (Array.isArray(b.people) ? b.people : []).slice(0, 30).map((p) => ({ name: str(p && p.name, 60), relationship: str(p && p.relationship, 60), lang: str(p && p.lang, 30), respect: str(p && p.respect, 30) })).filter((p) => p.name && p.lang);
      const out = checkCompose(await callGemini(composePrompt(str(b.userLang, 30) || 'Hindi', contact, people), audio, COMPOSE_SCHEMA));
      return out ? sendJson(res, 200, out) : sendJson(res, 502, { error: 'Could not understand that recording. Please speak a little longer and try again.' });
    }
    const pauses = (Array.isArray(b.pauses) ? b.pauses : []).slice(0, 10).map((p) => ({ beforeWord: str(p && p.beforeWord, 40), seconds: Number(p && p.seconds) || 0 })).filter((p) => p.beforeWord);
    const out = checkPractice(await callGemini(practicePrompt(str(b.expected, 1000), str(b.targetLang, 30), str(b.userLang, 30), pauses), audio, PRACTICE_SCHEMA));
    return out ? sendJson(res, 200, out) : sendJson(res, 502, { error: 'Could not check that try. Please say the line again.' });
  } catch (e) {
    return sendJson(res, e.status || 500, { error: e.status ? e.message : 'Something went wrong. Please try again.' });
  }
}

http.createServer((req, res) => {
  if (req.url.startsWith('/api/')) return handleApi(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveStatic(req, res);
}).listen(PORT, () => console.log(`${APP_NAME} running on http://localhost:${PORT} (Gemini key ${KEY ? 'set' : 'not set'}, model ${MODEL})`));
