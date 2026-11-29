// Bolo client: screens, contacts, recording + WAV encoder, pause detection, speech recognition, TTS, WhatsApp.
'use strict';
const APP_NAME = 'Bolo';

// ---------- Languages + UI dictionary ----------
const LANGS = { English: 'en-IN', Hindi: 'hi-IN', Telugu: 'te-IN', Tamil: 'ta-IN', Urdu: 'ur-IN', Bengali: 'bn-IN', Kannada: 'kn-IN', Malayalam: 'ml-IN', Marathi: 'mr-IN' };
const USER_LANGS = ['Hindi', 'Telugu', 'Urdu', 'English'];
const SUB_CODE = { Hindi: 'hi', Telugu: 'te' };
const D = {
  tagline: ['Say it in your language. Send it in theirs.', 'अपनी भाषा में बोलिए, उनकी भाषा में भेजिए।', 'మీ భాషలో చెప్పండి, వారి భాషలో పంపండి.'],
  whoTalk: ['Who are you talking to?', 'आप किससे बात कर रहे हैं?', 'మీరు ఎవరితో మాట్లాడుతున్నారు?'],
  tapSpeak: ['Tap and speak', 'दबाइए और बोलिए', 'నొక్కి మాట్లాడండి'],
  tapStop: ['Tap to stop', 'रोकने के लिए दबाइए', 'ఆపడానికి నొక్కండి'],
  tapSay: ['Tap and say it', 'दबाइए और बोलकर देखिए', 'నొక్కి చెప్పి చూడండి'],
  working: ['Making your message…', 'आपका संदेश बन रहा है…', 'మీ సందేశం తయారవుతోంది…'],
  checking: ['Checking…', 'जाँच रहे हैं…', 'చూస్తున్నాం…'],
  youSaid: ['You said', 'आपने कहा', 'మీరు చెప్పింది'],
  sayLike: ['Say it like this', 'ऐसे बोलिए', 'ఇలా చెప్పండి'],
  meaning: ['What it means', 'इसका मतलब', 'దీని అర్థం'],
  hear: ['Hear it (slow)', 'धीरे सुनिए', 'నెమ్మదిగా వినండి'],
  practise: ['Practise', 'अभ्यास कीजिए', 'సాధన చేయండి'],
  sendWa: ['Send on WhatsApp', 'व्हाट्सऐप पर भेजिए', 'వాట్సాప్‌లో పంపండి'],
  copy: ['Copy', 'कॉपी', 'కాపీ'],
  copied: ['Copied!', 'कॉपी हो गया!', 'కాపీ అయింది!'],
  back: ['Back', 'वापस', 'వెనక్కి'],
  sayThis: ['Say this line', 'यह लाइन बोलिए', 'ఈ వాక్యం చెప్పండి'],
  good: ['said well', 'अच्छा बोला', 'బాగా చెప్పారు'],
  unclear: ['unclear', 'साफ़ नहीं', 'స్పష్టంగా లేదు'],
  missed: ['missed', 'छूट गया', 'వదిలేశారు'],
  tip: ['Tip', 'सुझाव', 'సూచన'],
  myPractice: ['My practice list', 'मेरी अभ्यास सूची', 'నా సాధన జాబితా'],
  practiceList: ['Practice', 'अभ्यास', 'సాధన'],
  contacts: ['Contacts', 'संपर्क', 'పరిచయాలు'],
  addContact: ['Add a person', 'व्यक्ति जोड़िए', 'వ్యక్తిని చేర్చండి'],
  editContact: ['Edit person', 'व्यक्ति बदलिए', 'వ్యక్తిని మార్చండి'],
  name: ['Name', 'नाम', 'పేరు'],
  relation: ['Relationship', 'रिश्ता', 'సంబంధం'],
  theirLang: ['Their language', 'उनकी भाषा', 'వారి భాష'],
  respect: ['Respect level', 'आदर का स्तर', 'గౌరవ స్థాయి'],
  phone: ['WhatsApp number (optional)', 'व्हाट्सऐप नंबर (ज़रूरी नहीं)', 'వాట్సాప్ నంబర్ (ఐచ్ఛికం)'],
  save: ['Save', 'सेव कीजिए', 'సేవ్ చేయండి'],
  clear: ['Clear form', 'फ़ॉर्म साफ़ करें', 'ఫారం ఖాళీ చేయి'],
  settings: ['Settings', 'सेटिंग्स', 'సెట్టింగ్స్'],
  myLang: ['My language', 'मेरी भाषा', 'నా భాష'],
  status: ['Status', 'स्थिति', 'స్థితి'],
  clearData: ['Clear my data', 'मेरा डेटा मिटाइए', 'నా డేటా తొలగించండి'],
  home: ['Home', 'होम', 'హోమ్'],
  edit: ['Edit', 'बदलें', 'మార్చు'],
  del: ['Delete', 'हटाएँ', 'తొలగించు'],
  pickFirst: ['First tap the person you are talking to.', 'पहले उस व्यक्ति को चुनिए जिससे बात करनी है।', 'ముందు మీరు మాట్లాడే వ్యక్తిని ఎంచుకోండి.'],
  emptyList: ['Nothing here yet. Practise a line — the words you find hard will appear here.', 'अभी कुछ नहीं। कोई लाइन अभ्यास कीजिए, मुश्किल शब्द यहाँ आएँगे।', 'ఇంకా ఏమీ లేదు. ఒక వాక్యం సాధన చేయండి, కష్టమైన పదాలు ఇక్కడ వస్తాయి.'],
  easier: ['Getting easier', 'आसान हो रहा है', 'సులభమవుతోంది'],
  stuck: ['stuck before', 'यहाँ रुकीं', 'ఇక్కడ ఆగారు'],
  paused: ['paused', 'रुकीं', 'ఆగారు'],
  noVoice: ["Voice for {lang} isn't on this device — read the 'Say it like this' line", "इस फ़ोन में {lang} की आवाज़ नहीं है — 'ऐसे बोलिए' वाली लाइन पढ़िए", "ఈ ఫోన్‌లో {lang} గొంతు లేదు — 'ఇలా చెప్పండి' వాక్యం చదవండి"],
  noHear: ["I didn't hear anything. Please try again, a little closer.", 'कुछ सुनाई नहीं दिया। थोड़ा पास से फिर बोलिए।', 'ఏమీ వినిపించలేదు. కొంచెం దగ్గరగా మళ్ళీ చెప్పండి.'],
  noMic: ['Microphone not available. Open http://localhost:3000 in Chrome and allow the mic.', 'माइक नहीं मिला। Chrome में खोलिए और माइक की अनुमति दीजिए।', 'మైక్ దొరకలేదు. Chrome లో తెరిచి మైక్ అనుమతి ఇవ్వండి.'],
  noMicSample: ['No microphone — showing the sample anyway.', 'माइक नहीं मिला — फिर भी सैंपल दिखा रहे हैं।', 'మైక్ లేదు — అయినా సాంపిల్ చూపిస్తున్నాం.'],
  added: ['Added to your Practice list:', 'अभ्यास सूची में जोड़ा:', 'సాధన జాబితాలో చేర్చాం:'],
  allGood: ['Every word was clear. Well done!', 'हर शब्द साफ़ था। शाबाश!', 'ప్రతి పదం స్పష్టంగా ఉంది. శభాష్!'],
  sampleNote: ['Sample result — add a Gemini key to use your own words.', 'यह सैंपल है — अपने शब्दों के लिए Gemini key जोड़िए।', 'ఇది సాంపిల్ — మీ మాటల కోసం Gemini key చేర్చండి.'],
};
const IDX = { Hindi: 1, Telugu: 2 };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function T(key, vars = {}) {
  const row = D[key] || [key];
  const fill = (s) => s && s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return { en: fill(row[0]), sub: IDX[state.userLang] ? fill(row[IDX[state.userLang]]) : '' };
}
function L(key, vars) { const t = T(key, vars); return esc(t.en) + (t.sub ? `<span class="sub">${esc(t.sub)}</span>` : ''); }
const $ = (id) => document.getElementById(id);

// ---------- Storage ----------
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('bolo.' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bolo.' + k, JSON.stringify(v)); } catch { /* storage blocked: keep in memory */ } },
};
const SEED = [
  { id: 'c1', name: 'Ms. Rao', relationship: 'school teacher', lang: 'English', respect: 'formal', phone: '' },
  { id: 'c2', name: 'Karthik', relationship: 'son-in-law', lang: 'Tamil', respect: 'respectful', phone: '' },
  { id: 'c3', name: 'Priya', relationship: 'daughter', lang: 'Hindi', respect: 'casual', phone: '' },
];
const state = {
  userLang: store.get('userLang', 'Telugu'),
  contacts: store.get('contacts', null) || SEED.slice(),
  practice: store.get('practice', {}),
  selected: store.get('selected', null),
  keySet: false, model: '', current: null, target: null, screen: 'home',
};
const save = () => { store.set('contacts', state.contacts); store.set('practice', state.practice); store.set('selected', state.selected); store.set('userLang', state.userLang); };

// ---------- Screens ----------
function show(name) {
  if (Rec.active) Rec.cancel();
  state.screen = name;
  document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== 'screen-' + name; });
  document.querySelectorAll('.nav button').forEach((b) => b.classList.toggle('on', b.dataset.go === name));
  ({ home: renderHome, list: renderList, contacts: renderContacts, settings: renderSettings, practise: renderPractise })[name]?.();
  window.scrollTo(0, 0);
}
function renderLabels() {
  $('appName').textContent = APP_NAME;
  document.querySelectorAll('[data-t]').forEach((el) => { el.innerHTML = L(el.dataset.t); });
}
function setMsg(el, html, ok = false) { el.hidden = !html; el.innerHTML = html || ''; el.classList.toggle('ok', ok); }
const contactById = (id) => state.contacts.find((c) => c.id === id);

function renderHome() {
  $('chips').innerHTML = state.contacts.map((c) => `<button class="chip ${c.id === state.selected ? 'on' : ''}" data-id="${esc(c.id)}">${esc(c.name)}<small>${esc(c.relationship)} · ${esc(c.lang)}</small></button>`).join('');
  $('micLabel').innerHTML = L('tapSpeak'); $('micBtn').disabled = false; $('micBtn').classList.remove('rec');
  $('recInfo').textContent = ''; $('live').hidden = true; $('pausesHome').innerHTML = '';
}

// ---------- Pause detection (on device) ----------
// RMS per 50 ms frame; a pause = energy below threshold for >= 1.2 s after speech has started.
function PauseDetector(rate) {
  const frameLen = Math.round(rate * 0.05), MIN_SILENT = 24; // 24 x 50 ms = 1.2 s
  let sum = 0, n = 0, frame = 0, noise = 0, floor = 0, spoke = false, silent = 0, peak = 0;
  const pauses = [];
  function onFrame(rms) {
    if (frame < 6) { noise += rms; if (frame === 5) floor = noise / 6; }
    const thr = Math.max(0.012, floor * 3);
    if (rms > thr && frame >= 6) {
      if (spoke && silent >= MIN_SILENT) pauses.push({ start: +((frame - silent) * 0.05).toFixed(2), end: +(frame * 0.05).toFixed(2), seconds: +(silent * 0.05).toFixed(1) });
      spoke = true; silent = 0;
    } else if (spoke) silent++;
    peak = Math.max(peak, rms); frame++;
  }
  return {
    pauses,
    get spoke() { return spoke; }, get peak() { return peak; },
    push(buf) { for (let i = 0; i < buf.length; i++) { sum += buf[i] * buf[i]; if (++n === frameLen) { onFrame(Math.sqrt(sum / n)); sum = 0; n = 0; } } },
  };
}

// ---------- WAV encoder (16 kHz mono PCM) ----------
function downsample(buf, rate, to = 16000) {
  if (rate === to) return buf;
  const ratio = rate / to, len = Math.floor(buf.length / ratio), out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const s = Math.floor(i * ratio), e = Math.min(buf.length, Math.floor((i + 1) * ratio));
    let acc = 0; for (let j = s; j < e; j++) acc += buf[j];
    out[i] = acc / Math.max(1, e - s);
  }
  return out;
}
function encodeWav(f32, rate = 16000) {
  const b = new ArrayBuffer(44 + f32.length * 2), v = new DataView(b);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + f32.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, f32.length * 2, true);
  for (let i = 0; i < f32.length; i++) { const s = Math.max(-1, Math.min(1, f32[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  return new Uint8Array(b);
}
function toBase64(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }

// ---------- Recorder: mic + live transcript + pauses ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const MAX_SECONDS = 30;
const Rec = {
  active: false, s: null,
  async start(lang, ui) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1);
    const s = this.s = { stream, ctx, src, proc, ui, chunks: [], det: PauseDetector(ctx.sampleRate), t0: performance.now(), words: [], wordTimes: [], base: '', rec: null, shown: 0 };
    proc.onaudioprocess = (e) => {
      const d = new Float32Array(e.inputBuffer.getChannelData(0)); s.chunks.push(d); s.det.push(d);
      if (s.det.pauses.length > s.shown) { s.shown = s.det.pauses.length; renderPauses(ui.pauses, s.det.pauses); }
    };
    src.connect(proc); proc.connect(ctx.destination);
    this.active = true;
    if (SR) this.startRecognition(lang);
    s.timer = setInterval(() => {
      const t = (performance.now() - s.t0) / 1000;
      ui.info.textContent = `● ${Math.floor(t)}s / ${MAX_SECONDS}s`;
      if (t >= MAX_SECONDS) ui.onLimit();
    }, 250);
  },
  startRecognition(lang) {
    const s = this.s, r = new SR();
    r.lang = lang; r.continuous = true; r.interimResults = true;
    s.ui.live.hidden = false; s.ui.live.textContent = '…';
    let sessionText = '';
    r.onresult = (e) => {
      sessionText = Array.from(e.results).map((x) => x[0].transcript).join(' ');
      const full = (s.base + ' ' + sessionText).trim(), now = (performance.now() - s.t0) / 1000;
      s.words = full.split(/\s+/).filter(Boolean);
      s.words.forEach((_, i) => { if (s.wordTimes[i] == null) s.wordTimes[i] = now; });
      s.ui.live.textContent = full;
    };
    r.onerror = () => {};
    r.onend = () => { s.base = (s.base + ' ' + sessionText).trim(); sessionText = ''; if (this.active && s.rec === r) { try { r.start(); } catch { /* ignore */ } } else s.recEnded?.(); };
    s.rec = r; try { r.start(); } catch { /* ignore */ }
  },
  teardown() {
    const s = this.s; this.active = false; clearInterval(s.timer);
    s.proc.onaudioprocess = null; s.src.disconnect(); s.proc.disconnect();
    s.stream.getTracks().forEach((t) => t.stop()); s.ctx.close().catch(() => {});
  },
  cancel() { if (!this.s) return; this.teardown(); try { this.s.rec?.abort(); } catch { /* ignore */ } this.s = null; },
  async stop() {
    const s = this.s; this.teardown();
    if (s.rec) { await new Promise((res) => { s.recEnded = res; try { s.rec.stop(); } catch { res(); } setTimeout(res, 900); }); }
    const total = s.chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(total);
    let o = 0; for (const c of s.chunks) { all.set(c, o); o += c.length; }
    const pauses = s.det.pauses.map((p) => {
      const i = s.wordTimes.findIndex((t) => t > p.end - 0.1);
      return { ...p, beforeWord: i >= 0 ? s.words[i] : '' };
    });
    this.s = null;
    return { audio: toBase64(encodeWav(downsample(all, s.ctx.sampleRate))), seconds: total / s.ctx.sampleRate, spoke: s.det.spoke, pauses, transcript: s.words.join(' ') };
  },
};
function renderPauses(el, pauses) {
  el.innerHTML = pauses.map((p) => `<span class="pause">⏸ ${p.beforeWord ? `${esc(T('stuck').en)}: <b>${esc(p.beforeWord)}</b>` : `${esc(T('paused').en)} ${p.seconds}s`}</span>`).join('');
}

// Shared mic button behaviour for home + practise.
async function micToggle(cfg) {
  const { btn, label, info, live, pauses, msg, lang, idleKey, onAudio, onNoMic } = cfg;
  if (Rec.active) { stopIt(); return; }
  setMsg(msg, ''); pauses.innerHTML = ''; live.hidden = true;
  async function stopIt() {
    if (!Rec.active) return;
    btn.classList.remove('rec'); btn.disabled = true; info.textContent = '';
    const r = await Rec.stop();
    if (!r.spoke || r.seconds < 0.8) { btn.disabled = false; label.innerHTML = L(idleKey); return setMsg(msg, L('noHear')); }
    renderPauses(pauses, r.pauses);
    await onAudio(r);
    btn.disabled = false; label.innerHTML = L(idleKey);
  }
  try {
    await Rec.start(LANGS[lang] || 'en-IN', { info, live, pauses, onLimit: stopIt });
    btn.classList.add('rec'); label.innerHTML = L('tapStop');
  } catch {
    if (!state.keySet && onNoMic) { setMsg(msg, L('noMicSample'), true); return onNoMic(); }
    setMsg(msg, L('noMic'));
  }
}

async function api(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({ error: 'The server sent a bad answer.' }));
  if (!r.ok || data.error) throw new Error(data.error || 'Something went wrong.');
  return data;
}
const sampleFor = (lang) => (lang === 'Tamil' ? SAMPLES.soninlaw : SAMPLES.teacher);

// ---------- Compose ----------
async function compose(rec, contact) {
  $('micLabel').innerHTML = L('working'); $('micBtn').disabled = true;
  try {
    let res, sample = false;
    if (!state.keySet) { res = sampleFor(contact.lang).compose; sample = true; }
    else res = await api('/api/compose', { audio: rec.audio, userLang: state.userLang, contact: { name: contact.name, relationship: contact.relationship, lang: contact.lang, respect: contact.respect } });
    state.current = { res, contact, sample, pauses: rec ? rec.pauses : [] };
    show('result'); renderResult();
  } catch (e) { setMsg($('homeMsg'), esc(e.message)); }
}
function renderResult() {
  const { res, contact, sample, pauses } = state.current;
  $('resSample').hidden = !sample; if (sample) $('resSample').innerHTML = L('sampleNote');
  $('resTo').textContent = `To ${contact.name} (${contact.relationship}) · ${contact.lang} · ${contact.respect}`;
  $('resLineH').textContent = `In ${contact.lang}`;
  $('resYouSaid').textContent = res.youSaid; $('resLine').textContent = res.line;
  $('resSay').textContent = res.sayItLikeThis; $('resMeaning').textContent = res.meaningBack;
  $('resNote').textContent = res.respectNote || '';
  renderPauses($('resPauses'), pauses || []);
  const num = (contact.phone || '').replace(/\D/g, '');
  $('waBtn').href = `https://wa.me/${num}?text=${encodeURIComponent(res.line)}`;
  setMsg($('ttsMsg'), '');
}

// ---------- Hear it (TTS) ----------
let voices = [];
const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
function voiceFor(lang) {
  const loc = (LANGS[lang] || 'en-IN').toLowerCase(), code = loc.split('-')[0];
  const norm = (v) => v.lang.replace('_', '-').toLowerCase();
  return voices.find((v) => norm(v) === loc) || voices.find((v) => norm(v).split('-')[0] === code);
}
async function speak(text, lang, msgEl) {
  if (!voices.length) { loadVoices(); if (!voices.length) await new Promise((r) => setTimeout(r, 400)); loadVoices(); }
  const v = window.speechSynthesis && voiceFor(lang);
  if (!v) return setMsg(msgEl, L('noVoice', { lang }));
  setMsg(msgEl, '');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.8;
  speechSynthesis.speak(u);
}

// ---------- Practise ----------
const norm = (w) => String(w).toLowerCase().replace(/[.,!?।॥"'“”‘’():;…\-–—]/g, '').trim();
function startPractise(target) { state.target = target; show('practise'); }
function renderPractise() {
  const t = state.target; if (!t) return show('home');
  $('prLine').textContent = t.line; $('prSay').textContent = t.say || '';
  $('prResult').hidden = true; $('prLive').hidden = true; $('prPauses').innerHTML = ''; $('prRecInfo').textContent = '';
  setMsg($('prMsg'), ''); $('prMicLabel').innerHTML = L('tapSay');
}
function samplePractice(t) {
  const sp = sampleFor(t.lang).practice, miss = new Set(sp.missed.map(norm)), unc = new Set(sp.unclear.map(norm));
  const words = t.line.split(/\s+/).filter(Boolean).map((w) => ({ w, status: t.fromList ? 'ok' : miss.has(norm(w)) ? 'missed' : unc.has(norm(w)) ? 'unclear' : 'ok' }));
  return { heard: t.fromList ? t.line : sp.heard, words, tip: t.fromList ? '' : sp.tip, practiseNext: t.fromList ? [] : sp.practiseNext };
}
async function practise(rec) {
  const t = state.target; $('prMicLabel').innerHTML = L('checking'); $('prMic').disabled = true;
  const pauses = rec ? rec.pauses : [];
  try {
    let res, sample = false;
    if (!state.keySet) { res = samplePractice(t); sample = true; }
    else res = await api('/api/practice', { audio: rec.audio, expected: t.line, targetLang: t.lang, userLang: state.userLang, pauses: pauses.filter((p) => p.beforeWord).map((p) => ({ beforeWord: p.beforeWord, seconds: p.seconds })) });
    // Merge on-device pauses: a word she paused before counts as a struggle.
    const paused = new Set(pauses.map((p) => norm(p.beforeWord)).filter(Boolean));
    res.words.forEach((x) => { if (x.status === 'ok' && paused.has(norm(x.w))) { x.status = 'unclear'; x.paused = true; } });
    const added = updatePractice(t, res);
    $('prResult').hidden = false; $('prSample').hidden = !sample;
    $('prWords').innerHTML = res.words.map((x) => `<span class="word ${x.status}">${x.status === 'ok' ? '✓' : x.status === 'unclear' ? '~' : '✗'} ${esc(x.w)}${x.paused ? ' ⏸' : ''}</span>`).join('');
    $('prTip').innerHTML = res.tip ? esc(res.tip) : L('allGood');
    $('prAdded').innerHTML = added.length ? `${L('added')} <b>${added.map(esc).join(', ')}</b>` : '';
  } catch (e) { setMsg($('prMsg'), esc(e.message)); }
  $('prMic').disabled = false; $('prMicLabel').innerHTML = L('tapSay');
}
function updatePractice(t, res) {
  const book = state.practice[t.lang] || (state.practice[t.lang] = {}), now = Date.now(), added = [];
  const struggled = new Map();
  res.words.forEach((x) => { if (x.status !== 'ok' && norm(x.w)) struggled.set(norm(x.w), x.w.replace(/[.,!?।]+$/, '')); });
  (res.practiseNext || []).forEach((p) => { const n = norm(p); if (n && !struggled.has(n)) struggled.set(n, p); });
  if (t.fromList) { // practising one saved phrase: whole phrase is ok or not
    const key = norm(t.line), e = book[key];
    if (e) { e.tries++; e.last = now; e.hist.push(res.words.every((x) => x.status === 'ok') ? 'ok' : 'miss'); }
  } else {
    const lineN = ' ' + t.line.split(/\s+/).map(norm).join(' ') + ' ';
    struggled.forEach((shown, key) => {
      const e = book[key] || (book[key] = { text: shown, tries: 0, last: 0, hist: [] });
      if (!e.tries) added.push(shown);
      e.tries++; e.last = now; e.hist.push('miss');
    });
    Object.entries(book).forEach(([key, e]) => { if (!struggled.has(key) && lineN.includes(' ' + key + ' ')) { e.tries++; e.last = now; e.hist.push('ok'); } });
  }
  Object.values(book).forEach((e) => { e.hist = e.hist.slice(-10); });
  save(); return added;
}
const easier = (e) => e.hist.length >= 2 && e.hist.slice(-2).every((h) => h === 'ok');

// ---------- Practice list ----------
function renderList() {
  const langs = Object.keys(state.practice).filter((l) => Object.keys(state.practice[l]).length);
  if (!langs.length) { $('listBody').innerHTML = `<p class="card">${L('emptyList')}</p>`; return; }
  $('listBody').innerHTML = langs.map((lang) => {
    const items = Object.entries(state.practice[lang]).sort((a, b) => b[1].last - a[1].last);
    return `<h3>${esc(lang)}</h3>` + items.map(([key, e]) => `<div class="row"><div class="grow"><b class="big">${esc(e.text)}</b>
      <div class="meta">Tried ${e.tries} time${e.tries === 1 ? '' : 's'} · last ${esc(new Date(e.last).toLocaleDateString())}</div>
      ${easier(e) ? `<div class="easier">🌱 ${L('easier')}</div>` : ''}</div>
      <button class="btn mini" data-hear="${esc(key)}" data-lang="${esc(lang)}">🔊</button>
      <button class="btn mini" data-prac="${esc(key)}" data-lang="${esc(lang)}">🎤 ${esc(T('practise').en)}</button></div>`).join('');
  }).join('') + '<p id="listMsg" class="msg" hidden></p>';
}

// ---------- Contacts ----------
function renderContacts() {
  $('contactList').innerHTML = state.contacts.map((c) => `<div class="row"><div class="grow"><b>${esc(c.name)}</b>
    <div class="meta">${esc(c.relationship)} · ${esc(c.lang)} · ${esc(c.respect)}${c.phone ? ' · +' + esc(c.phone) : ''}</div></div>
    <button class="btn mini" data-edit="${esc(c.id)}">✏️ ${esc(T('edit').en)}</button>
    <button class="btn mini" data-del="${esc(c.id)}">🗑 ${esc(T('del').en)}</button></div>`).join('');
}
function fillForm(c) {
  $('cId').value = c ? c.id : ''; $('cName').value = c ? c.name : ''; $('cRel').value = c ? c.relationship : '';
  $('cLang').value = c ? c.lang : 'English'; $('cRespect').value = c ? c.respect : 'respectful'; $('cPhone').value = c ? c.phone : '';
  $('formTitle').innerHTML = L(c ? 'editContact' : 'addContact');
}

// ---------- Settings ----------
function renderSettings() {
  $('userLang').value = state.userLang;
  $('stKey').textContent = state.keySet ? '✅ Gemini key is set' : '⚠️ Gemini key not set — Sample mode';
  $('stModel').textContent = `Model: ${state.model || '—'}`;
  $('stLangs').textContent = `You speak: ${USER_LANGS.join(', ')}. Messages in: ${Object.keys(LANGS).join(', ')}.`;
  loadVoices();
  $('stDevice').textContent = `This device: live text ${SR ? 'available' : 'not available (use Chrome)'} · ${voices.length} speaking voice(s).`;
}

// ---------- Wiring ----------
function init() {
  const langOpts = (list) => list.map((l) => `<option>${l}</option>`).join('');
  $('cLang').innerHTML = langOpts(Object.keys(LANGS)); $('userLang').innerHTML = langOpts(USER_LANGS);
  renderLabels();
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

  document.body.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]'); if (go) return show(go.dataset.go);
    const chip = e.target.closest('.chip');
    if (chip) { state.selected = chip.dataset.id; save(); setMsg($('homeMsg'), ''); return renderHome(); }
    const ed = e.target.closest('[data-edit]'); if (ed) { fillForm(contactById(ed.dataset.edit)); return $('cName').focus(); }
    const del = e.target.closest('[data-del]');
    if (del) {
      const c = contactById(del.dataset.del);
      if (c && confirm(`Delete ${c.name}?`)) { state.contacts = state.contacts.filter((x) => x !== c); if (state.selected === c.id) state.selected = null; save(); renderContacts(); }
      return;
    }
    const hear = e.target.closest('[data-hear]');
    if (hear) return speak(state.practice[hear.dataset.lang][hear.dataset.hear].text, hear.dataset.lang, $('listMsg'));
    const prac = e.target.closest('[data-prac]');
    if (prac) { const e2 = state.practice[prac.dataset.lang][prac.dataset.prac]; return startPractise({ line: e2.text, say: '', lang: prac.dataset.lang, fromList: true }); }
  });

  $('micBtn').addEventListener('click', () => {
    const contact = contactById(state.selected);
    if (!contact && !Rec.active) return setMsg($('homeMsg'), L('pickFirst'));
    micToggle({ btn: $('micBtn'), label: $('micLabel'), info: $('recInfo'), live: $('live'), pauses: $('pausesHome'), msg: $('homeMsg'), lang: state.userLang, idleKey: 'tapSpeak',
      onAudio: (r) => compose(r, contact), onNoMic: () => compose(null, contact) });
  });
  $('hearBtn').addEventListener('click', () => speak(state.current.res.line, state.current.contact.lang, $('ttsMsg')));
  $('practiseBtn').addEventListener('click', () => { const { res, contact } = state.current; startPractise({ line: res.line, say: res.sayItLikeThis, lang: contact.lang }); });
  $('copyBtn').addEventListener('click', async () => {
    const text = state.current.res.line;
    try { await navigator.clipboard.writeText(text); } catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    setMsg($('ttsMsg'), L('copied'), true);
  });
  $('prHear').addEventListener('click', () => speak(state.target.line, state.target.lang, $('prMsg')));
  $('prMic').addEventListener('click', () => micToggle({ btn: $('prMic'), label: $('prMicLabel'), info: $('prRecInfo'), live: $('prLive'), pauses: $('prPauses'), msg: $('prMsg'),
    lang: state.target.lang, idleKey: 'tapSay', onAudio: practise, onNoMic: () => practise(null) }));
  $('prBack').addEventListener('click', () => (state.target && state.target.fromList ? show('list') : state.current ? (show('result'), renderResult()) : show('home')));

  $('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const c = { id: $('cId').value || 'c' + Date.now(), name: $('cName').value.trim(), relationship: $('cRel').value.trim(), lang: $('cLang').value, respect: $('cRespect').value, phone: $('cPhone').value.replace(/\D/g, '') };
    if (!c.name || !c.relationship) return;
    const i = state.contacts.findIndex((x) => x.id === c.id);
    if (i >= 0) state.contacts[i] = c; else state.contacts.push(c);
    save(); fillForm(null); renderContacts();
  });
  $('cCancel').addEventListener('click', () => fillForm(null));
  $('userLang').addEventListener('change', (e) => { state.userLang = e.target.value; save(); renderLabels(); renderSettings(); });
  $('clearData').addEventListener('click', () => {
    if (!confirm('Delete your contacts and practice list from this browser?')) return;
    try { Object.keys(localStorage).filter((k) => k.startsWith('bolo.')).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
    Object.assign(state, { userLang: 'Telugu', contacts: SEED.slice(), practice: {}, selected: null, current: null, target: null });
    renderLabels(); renderSettings(); setMsg($('clearMsg'), '✅ Cleared.', true);
  });

  fetch('/api/status').then((r) => r.json()).then((s) => {
    state.keySet = !!s.keySet; state.model = s.model || '';
    const b = $('banner'); b.hidden = state.keySet;
    b.textContent = 'Gemini key not set — showing a sample. Add GEMINI_API_KEY to use your own voice.';
    if (state.screen === 'settings') renderSettings();
  }).catch(() => { $('banner').hidden = false; $('banner').textContent = 'Server not reachable — showing samples.'; });

  fillForm(null); show('home');
}
// Exposed for quick checks in the browser console.
window.Bolo = { PauseDetector, encodeWav, downsample, state };
init();
