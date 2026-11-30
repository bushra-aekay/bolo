// Bolo client: language bar, people, live transcript + live translation, recording + WAV encoder,
// pause detection, hold-Space, voice commands, TTS, WhatsApp, practice list, PWA.
'use strict';
const APP_NAME = 'Bolo';

// ---------- Languages + UI dictionary ----------
const LANGS = { Hindi: 'hi-IN', Telugu: 'te-IN', Urdu: 'ur-IN', Tamil: 'ta-IN', Bengali: 'bn-IN', Kannada: 'kn-IN', Malayalam: 'ml-IN', Marathi: 'mr-IN', English: 'en-IN' };
const NATIVE = { Hindi: 'हिन्दी', Telugu: 'తెలుగు', Urdu: 'اردو', Tamil: 'தமிழ்', Bengali: 'বাংলা', Kannada: 'ಕನ್ನಡ', Malayalam: 'മലയാളം', Marathi: 'मराठी', English: 'English' };
const MAX_SECONDS = 180, WARN_SECONDS = 165;
// [English, Hindi, Telugu]: labels show English with the user's language underneath.
const D = {
  iSpeak: ['I speak', 'मैं बोलती हूँ', 'నేను మాట్లాడేది'],
  theyRead: ['They read', 'वे पढ़ते हैं', 'వారు చదివేది'],
  sayIt: ['Say it in your language.', 'अपनी भाषा में बोलिए।', 'మీ భాషలో చెప్పండి.'],
  sayItSub: ['Pick a person, or just choose the languages and speak.', 'किसी को चुनिए, या बस भाषा चुनकर बोलिए।', 'ఒకరిని ఎంచుకోండి, లేదా భాష ఎంచుకుని మాట్లాడండి.'],
  tapSpeak: ['Tap to speak', 'दबाकर बोलिए', 'నొక్కి మాట్లాడండి'],
  listening: ['Listening… tap when you’re done', 'सुन रहे हैं… पूरा होने पर दबाइए', 'వింటున్నాం… అయిపోయాక నొక్కండి'],
  tapSay: ['Tap and say the line', 'दबाकर लाइन बोलिए', 'నొక్కి వాక్యం చెప్పండి'],
  working: ['Writing your message…', 'आपका संदेश लिख रहे हैं…', 'మీ సందేశం రాస్తున్నాం…'],
  checking: ['Listening to your try…', 'आपकी कोशिश सुन रहे हैं…', 'మీ ప్రయత్నం వింటున్నాం…'],
  youSaid: ['You said', 'आपने कहा', 'మీరు చెప్పింది'],
  sayLike: ['Say it like this', 'ऐसे बोलिए', 'ఇలా చెప్పండి'],
  meaning: ['What it means', 'इसका मतलब', 'దీని అర్థం'],
  hear: ['Hear it', 'सुनिए', 'వినండి'],
  practise: ['Practise', 'अभ्यास', 'సాధన'],
  copy: ['Copy', 'कॉपी', 'కాపీ'],
  copied: ['Copied. Paste it anywhere.', 'कॉपी हो गया।', 'కాపీ అయింది.'],
  back: ['Back', 'वापस', 'వెనక్కి'],
  sayThis: ['Say this line', 'यह लाइन बोलिए', 'ఈ వాక్యం చెప్పండి'],
  good: ['said well', 'अच्छा', 'బాగుంది'],
  unclear: ['unclear', 'साफ़ नहीं', 'స్పష్టంగా లేదు'],
  missed: ['missed', 'छूटा', 'వదిలేశారు'],
  tip: ['A small tip', 'एक सुझाव', 'ఒక సూచన'],
  myPractice: ['Your practice', 'आपका अभ्यास', 'మీ సాధన'],
  people: ['People', 'लोग', 'వ్యక్తులు'],
  peopleSub: ['People you usually text, and how you speak to them.', 'जिन्हें आप अक्सर लिखती हैं।', 'మీరు తరచుగా మెసేజ్ చేసేవారు.'],
  practiceTab: ['Practice', 'अभ्यास', 'సాధన'],
  speakTab: ['Speak', 'बोलिए', 'మాట్లాడండి'],
  addPerson: ['Add a person', 'व्यक्ति जोड़िए', 'వ్యక్తిని చేర్చండి'],
  editPerson: ['Edit person', 'बदलिए', 'మార్చండి'],
  name: ['Name', 'नाम', 'పేరు'],
  relation: ['Relationship', 'रिश्ता', 'సంబంధం'],
  theirLang: ['Their language', 'उनकी भाषा', 'వారి భాష'],
  tone: ['Tone', 'लहजा', 'తీరు'],
  phone: ['WhatsApp number, with country code (optional)', 'व्हाट्सऐप नंबर (ज़रूरी नहीं)', 'వాట్సాప్ నంబర్ (ఐచ్ఛికం)'],
  save: ['Save', 'सेव', 'సేవ్'],
  cancel: ['Cancel', 'रद्द', 'రద్దు'],
  settings: ['Settings', 'सेटिंग्स', 'సెట్టింగ్స్'],
  myLang: ['The language I speak', 'मेरी भाषा', 'నా భాష'],
  status: ['How Bolo is running', 'स्थिति', 'స్థితి'],
  installNote: ['Tip: in Chrome on Android, use “Add to Home screen” to open Bolo like an app.', 'Chrome में “होम स्क्रीन पर जोड़ें” से ऐप की तरह खोलें।', 'Chrome లో “హోమ్ స్క్రీన్‌కు జోడించు” తో యాప్‌లా తెరవండి.'],
  clearData: ['Clear my data', 'मेरा डेटा मिटाइए', 'నా డేటా తొలగించండి'],
  edit: ['Edit', 'बदलें', 'మార్చు'],
  del: ['Delete', 'हटाएँ', 'తొలగించు'],
  example: ['example', 'उदाहरण', 'ఉదాహరణ'],
  emptyList: ['Nothing here yet. Practise a line, and the words that feel hard will wait for you here.', 'अभी कुछ नहीं। कोई लाइन अभ्यास कीजिए, मुश्किल शब्द यहाँ आएँगे।', 'ఇంకా ఏమీ లేదు. ఒక వాక్యం సాధన చేయండి, కష్టమైన పదాలు ఇక్కడ ఉంటాయి.'],
  easier: ['Getting easier', 'आसान हो रहा है', 'సులభమవుతోంది'],
  stuck: ['stuck before', 'यहाँ रुकीं', 'ఇక్కడ ఆగారు'],
  paused: ['paused', 'रुकीं', 'ఆగారు'],
  noVoice: ["Voice for {lang} isn't on this device — read the 'Say it like this' line", "इस फ़ोन में {lang} की आवाज़ नहीं है — 'ऐसे बोलिए' वाली लाइन पढ़िए", "ఈ ఫోన్‌లో {lang} గొంతు లేదు — 'ఇలా చెప్పండి' వాక్యం చదవండి"],
  noHear: ["We didn't catch that. Hold the phone a little closer and try again.", 'सुनाई नहीं दिया। फ़ोन पास रखकर फिर बोलिए।', 'వినిపించలేదు. ఫోన్ దగ్గరగా పెట్టి మళ్ళీ చెప్పండి.'],
  noMic: ['Bolo needs the microphone. Open http://localhost:3000 in Chrome and allow the mic.', 'माइक की अनुमति दीजिए (Chrome में खोलिए)।', 'మైక్ అనుమతి ఇవ్వండి (Chrome లో తెరవండి).'],
  noMicSample: ['No microphone here, so here is a sample.', 'माइक नहीं है, इसलिए एक नमूना दिखा रहे हैं।', 'మైక్ లేదు, అందుకే ఒక నమూనా చూపిస్తున్నాం.'],
  added: ['Saved to your practice:', 'अभ्यास में जोड़ा:', 'సాధనలో చేర్చాం:'],
  allGood: ['Every word was clear. Well done!', 'हर शब्द साफ़ था। शाबाश!', 'ప్రతి పదం స్పష్టంగా ఉంది. శభాష్!'],
  sampleNote: ['Sample — add a Gemini key to use your own words', 'नमूना — अपने शब्दों के लिए Gemini key जोड़िए', 'నమూనా — మీ మాటల కోసం Gemini key చేర్చండి'],
  trNeedsKey: ['Translation needs a Gemini key — showing a sample after you stop.', 'अनुवाद के लिए Gemini key चाहिए — रुकने पर नमूना दिखेगा।', 'అనువాదానికి Gemini key కావాలి — ఆపాక నమూనా చూపిస్తాం.'],
  noLiveText: ["Live text isn't available for {lang} in this browser. Keep speaking; you'll see the result when you stop.", 'इस ब्राउज़र में {lang} का लाइव टेक्स्ट नहीं है। बोलते रहिए, रुकने पर नतीजा दिखेगा।', 'ఈ బ్రౌజర్‌లో {lang} లైవ్ టెక్స్ట్ లేదు. మాట్లాడుతూ ఉండండి, ఆపాక ఫలితం చూస్తారు.'],
  nearLimit: ['Almost 3 minutes. Finish your thought and tap to stop.', 'लगभग 3 मिनट हो गए। बात पूरी करके रोकिए।', 'దాదాపు 3 నిమిషాలు. మాట పూర్తి చేసి ఆపండి.'],
  // v3: hands-free
  thingsToSay: ['Things you can say', 'आप ये कह सकती हैं', 'మీరు ఇలా చెప్పవచ్చు'],
  listeningFor: ['Listening for “Bolo”', '“बोलो” सुन रहे हैं', '“బోలో” కోసం వింటున్నాం'],
  standbyPaused: ['Hands-free off', 'हैंड्स-फ़्री बंद', 'హ్యాండ్స్-ఫ్రీ ఆఫ్'],
  awake: ['Listening…', 'सुन रहे हैं…', 'వింటున్నాం…'],
  privacyNote: ['Hands-free listening only runs while Bolo is open. It uses your browser’s speech service (in Chrome, Google’s); Bolo stores nothing. Tap the pill at the top to pause it any time.', 'हैंड्स-फ़्री सिर्फ़ तब सुनता है जब बोलो खुला हो। कुछ भी सेव नहीं होता।', 'బోలో తెరిచి ఉన్నప్పుడే వింటుంది. ఏదీ సేవ్ చేయదు.'],
  doneAdd: ['{name} added as {rel}, {lang}.', '{name} जोड़ दिए — {rel}, {lang}।', '{name} చేర్చాం — {rel}, {lang}.'],
  doneDelete: ['{name} removed.', '{name} हटा दिए।', '{name}ని తొలగించాం.'],
  doneFav: ['{name} is now a favourite.', '{name} अब पसंदीदा हैं।', '{name} ఇప్పుడు ఇష్టమైనవారు.'],
  doneUnfav: ['{name} is no longer a favourite.', '{name} अब पसंदीदा नहीं हैं।', '{name} ఇక ఇష్టమైనవారు కాదు.'],
  doneEdit: ['Done. {name} updated.', 'हो गया। {name} बदल दिए।', 'అయింది. {name} మార్చాం.'],
  doneLang: ['Okay, {lang}.', 'ठीक है, {lang}।', 'సరే, {lang}.'],
  doneCancel: ['Okay, cancelled.', 'ठीक है, रद्द किया।', 'సరే, రద్దు చేశాం.'],
  opening: ['Opening WhatsApp.', 'व्हाट्सऐप खोल रहे हैं।', 'వాట్సాప్ తెరుస్తున్నాం.'],
  tapGreen: ['Tap the green button to open WhatsApp.', 'व्हाट्सऐप खोलने के लिए हरा बटन दबाइए।', 'వాట్సాప్ తెరవడానికి ఆకుపచ్చ బటన్ నొక్కండి.'],
  noPerson: ['I couldn’t find {name} in your people.', 'आपके लोगों में {name} नहीं मिले।', 'మీ వ్యక్తుల్లో {name} లేరు.'],
  noMessage: ['There’s no message yet. Say “Hey Bolo” and tell me the message.', 'अभी कोई संदेश नहीं है। “हे बोलो” कहकर संदेश बोलिए।', 'ఇంకా సందేశం లేదు. “హే బోలో” అని సందేశం చెప్పండి.'],
  needsKey: ['That needs a Gemini key.', 'इसके लिए Gemini key चाहिए।', 'దీనికి Gemini key కావాలి.'],
  whoFor: ['Who is this for?', 'यह किसके लिए है?', 'ఇది ఎవరికి?'],
  tryAgain: ['Sorry, I didn’t get that. Please say it simply.', 'माफ़ कीजिए, समझ नहीं आया। आसान शब्दों में बोलिए।', 'క్షమించండి, అర్థం కాలేదు. సులభంగా చెప్పండి.'],
  confirmSend: ['Send this to {name}? Say yes or no.', '{name} को भेजें? हाँ या ना बोलिए।', '{name}కి పంపాలా? అవును లేదా వద్దు చెప్పండి.'],
  confirmDelete: ['Remove {name}? Say yes or no.', '{name} को हटाएँ? हाँ या ना बोलिए।', '{name}ని తొలగించాలా? అవును లేదా వద్దు చెప్పండి.'],
  confirmAdd: ['Add {name}, number {num}? Say yes or no.', '{name} जोड़ें, नंबर {num}? हाँ या ना बोलिए।', '{name}ని చేర్చాలా, నంబర్ {num}? అవును లేదా వద్దు చెప్పండి.'],
  standbyOff: ['Okay, I’ll stop listening. Tap the pill at the top to wake me.', 'ठीक है, अब नहीं सुनूँगी। ऊपर बटन दबाकर जगाइए।', 'సరే, ఇక వినను. పైన బటన్ నొక్కి లేపండి.'],
  helpSay: ['You can say: tell Karthik a message, add a person, say it again, send it, or show my practice list.', 'आप कह सकती हैं: कार्तिक को संदेश बोलो, किसी को जोड़ो, फिर से सुनाओ, भेज दो, या अभ्यास सूची दिखाओ।', 'మీరు చెప్పవచ్చు: కార్తీక్‌కి సందేశం చెప్పు, ఒకరిని చేర్చు, మళ్ళీ వినిపించు, పంపించు, లేదా సాధన జాబితా చూపించు.'],
  micNeedsTap: ['Tap once to let Bolo use the microphone, then just say “Hey Bolo”.', 'एक बार दबाइए ताकि बोलो माइक इस्तेमाल कर सके।', 'బోలో మైక్ వాడేందుకు ఒకసారి నొక్కండి.'],
};
const HELP = [
  ['“Hey Bolo” — or clap twice', '“हे बोलो” — या दो बार ताली', '“హే బోలో” — లేదా రెండుసార్లు చప్పట్లు'],
  ['“Tell Karthik we’ll come on Sunday”', '“कार्तिक को बोलो हम संडे आएँगे”', '“కార్తీక్‌కి చెప్పు మేము ఆదివారం వస్తాం”'],
  ['“Add Priya, my daughter, Hindi, casual”', '“प्रिया को जोड़ो, बेटी, हिंदी”', '“ప్రియను చేర్చు, కూతురు, హిందీ”'],
  ['“Say it again”', '“फिर से सुनाओ”', '“మళ్ళీ వినిపించు”'],
  ['“Send it” — then “yes”', '“भेज दो” — फिर “हाँ”', '“పంపించు” — తర్వాత “అవును”'],
  ['“Show my practice list”', '“मेरी अभ्यास सूची दिखाओ”', '“నా సాధన జాబితా చూపించు”'],
];
const IDX = { Hindi: 1, Telugu: 2 };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function T(key, vars = {}) {
  const row = D[key] || [key], fill = (s) => s && s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return { en: fill(row[0]), sub: IDX[state.userLang] ? fill(row[IDX[state.userLang]]) : '' };
}
function L(key, vars) { const t = T(key, vars); return esc(t.en) + (t.sub ? `<span class="sub">${esc(t.sub)}</span>` : ''); }
const $ = (id) => document.getElementById(id);

// ---------- Storage + state ----------
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('bolo.' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bolo.' + k, JSON.stringify(v)); } catch { /* storage blocked: keep in memory */ } },
};
const SEED = []; // no placeholder people: she adds her own (by voice or tap)
const state = {
  userLang: store.get('userLang', null), toLang: store.get('toLang', 'English'), tone: store.get('tone', 'respectful'),
  people: store.get('people', null) || SEED.map((p) => ({ ...p })), practice: store.get('practice', {}), selected: store.get('selected', null),
  keySet: false, model: '', current: null, target: null, screen: 'speak',
};
if (state.userLang && !LANGS[state.userLang]) state.userLang = null;
function save() { ['userLang', 'toLang', 'tone', 'people', 'practice', 'selected'].forEach((k) => store.set(k, state[k])); }
const personById = (id) => state.people.find((p) => p.id === id);
const selectedPerson = () => personById(state.selected) || null;
function selectPerson(p) {
  state.selected = p ? p.id : null;
  if (p) { state.toLang = p.lang; state.tone = p.respect; }
  save(); renderLangbar(); renderChips();
}

// ---------- Screens ----------
function show(name) {
  if (Rec.active) { Rec.cancel(); Mic.voice = false; Standby.release(); }
  state.screen = name;
  document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== 'screen-' + name; });
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.go === name || (name === 'practise' && b.dataset.go === 'practice')));
  ({ speak: renderSpeak, people: renderPeople, practice: renderList, settings: renderSettings, practise: renderPractise })[name]?.();
  window.scrollTo(0, 0);
}
function renderLabels() {
  $('appName').textContent = APP_NAME;
  document.querySelectorAll('[data-t]').forEach((el) => { el.innerHTML = L(el.dataset.t); });
  $('micLabel').innerHTML = idleMicLabel();
  renderHelp(); renderStandby();
}
const isDesktop = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
function idleMicLabel() { return esc(T('tapSpeak').en) + (isDesktop() ? ' · or hold <kbd>Space</kbd>' : '') + (T('tapSpeak').sub ? `<span class="sub">${esc(T('tapSpeak').sub)}</span>` : ''); }
function setMsg(el, html, ok = false) { el.hidden = !html; el.innerHTML = html || ''; el.classList.toggle('ok', ok); }
const langOptions = (sel) => Object.keys(LANGS).map((l) => `<option value="${l}" ${l === sel ? 'selected' : ''}>${l}</option>`).join('');
const AV_COLORS = ['#F3E1C7', '#DCE8E6', '#EBDCE2', '#E0E4EF', '#E9E3D0', '#E4DDF0'];
const avatar = (name) => { let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return `<span class="avatar" style="background:${AV_COLORS[h % AV_COLORS.length]}">${esc((name.replace(/^(ms|mr|mrs|dr)\.?\s+/i, '')[0] || '?').toUpperCase())}</span>`; };

function renderLangbar() { $('fromLang').innerHTML = langOptions(state.userLang); $('toLang').innerHTML = langOptions(state.toLang); }
const sortedPeople = () => [...state.people].sort((a, b) => (b.favourite ? 1 : 0) - (a.favourite ? 1 : 0)); // favourites first
function renderChips() {
  $('chips').innerHTML = sortedPeople().map((p) => `<button class="chip ${p.id === state.selected ? 'on' : ''}" data-chip="${esc(p.id)}">${avatar(p.name)}${esc(p.name)}${p.favourite ? '<span class="star" aria-label="favourite">★</span>' : ''}</button>`).join('') +
    `<button class="chip add" data-add>+ Add</button>`;
}
function renderSpeak() {
  renderLangbar(); renderChips();
  const showingResult = !!state.current && !$('result').hidden;
  $('idle').hidden = showingResult || !$('live').hidden;
  $('micLabel').innerHTML = idleMicLabel(); $('mic').disabled = false; $('mic').classList.remove('rec');
}
function resetStage() {
  if (!(Mic.voice && state.current)) $('result').hidden = true; // a voice command like "send it" keeps the card in view
  $('idle').hidden = true; $('live').hidden = false; $('live').textContent = '…';
  $('liveTr').hidden = true; $('liveTr').textContent = ''; $('pausesLive').innerHTML = ''; Live.reset();
  const note = !SR ? L('noLiveText', { lang: state.userLang }) : !state.keySet ? L('trNeedsKey') : '';
  setMsg($('liveNote'), note); $('liveNote').classList.remove('ok');
}

// ---------- Pause detection (on device) ----------
// RMS per 50 ms frame; a pause = energy below threshold for >= 1.2 s after speech has started.
function PauseDetector(rate) {
  const frameLen = Math.round(rate * 0.05), MIN_SILENT = 24;
  let sum = 0, n = 0, frame = 0, noise = 0, floor = 0, spoke = false, silent = 0;
  const pauses = [];
  function onFrame(rms) {
    if (frame < 6) { noise += rms; if (frame === 5) floor = noise / 6; }
    const thr = Math.max(0.012, floor * 3);
    if (rms > thr && frame >= 6) {
      if (spoke && silent >= MIN_SILENT) pauses.push({ start: +((frame - silent) * 0.05).toFixed(2), end: +(frame * 0.05).toFixed(2), seconds: +(silent * 0.05).toFixed(1) });
      spoke = true; silent = 0;
    } else if (spoke) silent++;
    frame++;
  }
  return {
    pauses, get spoke() { return spoke; }, get silentSec() { return silent * 0.05; },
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

// ---------- Recorder: mic + level + live transcript + pauses ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const join = (a, b) => (a + ' ' + b).trim();
const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const Rec = {
  active: false, s: null,
  async start(lang, ui) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1);
    const s = this.s = { stream, ctx, src, proc, ui, chunks: [], det: PauseDetector(ctx.sampleRate), t0: performance.now(), words: [], wordTimes: [], base: '', rec: null, shown: 0, warned: false };
    proc.onaudioprocess = (e) => {
      const d = new Float32Array(e.inputBuffer.getChannelData(0)); s.chunks.push(d); s.det.push(d);
      let sq = 0; for (let i = 0; i < d.length; i += 4) sq += d[i] * d[i];
      ui.onLevel(Math.min(1, Math.sqrt(sq / (d.length / 4)) * 9));
      if (s.det.pauses.length > s.shown) { s.shown = s.det.pauses.length; renderPauses(ui.pauses, s.det.pauses); }
      // Hands-free: stop by itself after 2.5 s of quiet, or give up if she says nothing for 7 s.
      if (ui.autoStop && this.active) {
        if (s.det.spoke && s.det.silentSec >= 2.5) ui.onLimit();
        else if (!s.det.spoke && (performance.now() - s.t0) / 1000 > 7) ui.onIdle();
      }
    };
    src.connect(proc); proc.connect(ctx.destination);
    this.active = true;
    if (SR) this.startRecognition(lang);
    s.timer = setInterval(() => {
      const t = (performance.now() - s.t0) / 1000;
      ui.info.textContent = `● ${fmt(t)}`;
      if (t >= WARN_SECONDS && !s.warned) { s.warned = true; ui.onNear(); }
      if (t >= MAX_SECONDS) ui.onLimit();
    }, 250);
  },
  // Chrome ends recognition sessions on its own; restart while still recording and keep earlier text in `base`.
  startRecognition(lang) {
    const s = this.s, r = new SR();
    r.lang = lang; r.continuous = true; r.interimResults = true;
    let sessionText = '', sessionFinal = '';
    r.onresult = (e) => {
      let all = '', fin = '';
      for (const x of e.results) { all += x[0].transcript + ' '; if (x.isFinal) fin += x[0].transcript + ' '; }
      sessionText = all.trim(); sessionFinal = fin.trim();
      const full = join(s.base, sessionText), now = (performance.now() - s.t0) / 1000;
      s.words = full.split(/\s+/).filter(Boolean);
      s.words.forEach((_, i) => { if (s.wordTimes[i] == null) s.wordTimes[i] = now; });
      s.ui.onText(full, join(s.base, sessionFinal), !!(e.results[e.resultIndex] && e.results[e.resultIndex].isFinal));
    };
    r.onerror = (e) => { if (['language-not-supported', 'not-allowed', 'service-not-allowed'].includes(e.error)) { s.srDead = true; s.ui.onSrError(e.error); } };
    r.onend = () => {
      s.base = join(s.base, sessionText); sessionText = ''; sessionFinal = '';
      if (this.active && s.rec === r && !s.srDead) { try { r.start(); } catch { /* already started */ } } else s.recEnded?.();
    };
    s.rec = r; try { r.start(); } catch { /* ignore */ }
  },
  teardown() {
    const s = this.s; this.active = false; clearInterval(s.timer); s.ui.onLevel(0);
    s.proc.onaudioprocess = null; s.src.disconnect(); s.proc.disconnect();
    s.stream.getTracks().forEach((t) => t.stop()); s.ctx.close().catch(() => {});
  },
  cancel() { if (!this.s) return; this.teardown(); try { this.s.rec?.abort(); } catch { /* ignore */ } this.s = null; },
  async stop() {
    const s = this.s; this.teardown();
    if (s.rec) { await new Promise((res) => { s.recEnded = res; try { s.rec.stop(); } catch { res(); } setTimeout(res, 900); }); }
    const total = s.chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(total);
    let o = 0; for (const c of s.chunks) { all.set(c, o); o += c.length; }
    const pauses = s.det.pauses.map((p) => { const i = s.wordTimes.findIndex((t) => t > p.end - 0.1); return { ...p, beforeWord: i >= 0 ? s.words[i] : '' }; });
    this.s = null;
    return { audio: toBase64(encodeWav(downsample(all, s.ctx.sampleRate))), seconds: total / s.ctx.sampleRate, spoke: s.det.spoke, pauses, transcript: s.words.join(' ') };
  },
};
function renderPauses(el, pauses) {
  el.innerHTML = pauses.map((p) => `<span class="pause">${p.beforeWord ? `${esc(T('stuck').en)}: <b>${esc(p.beforeWord)}</b>` : `${esc(T('paused').en)} ${p.seconds}s`}</span>`).join('');
}

// ---------- Live translation (text only, throttled to one call per 1.5 s) ----------
const Live = {
  seq: 0, last: 0, timer: null, pending: '',
  request(text) {
    if (!state.keySet || !text) return;
    this.pending = text; if (this.timer) return;
    this.timer = setTimeout(() => this.fire(), Math.max(0, 1500 - (Date.now() - this.last)));
  },
  async fire() {
    this.timer = null; this.last = Date.now();
    const my = ++this.seq, text = this.pending;
    try {
      const r = await api('/api/translate-live', { text, fromLang: state.userLang, toLang: state.toLang, tone: state.tone });
      if (my === this.seq && Rec.active) { $('liveTr').hidden = false; $('liveTr').textContent = r.translation; }
    } catch { /* live translation is best-effort; the final card still comes from /api/compose */ }
  },
  reset() { clearTimeout(this.timer); this.timer = null; this.seq++; this.pending = ''; },
};

// ---------- Mic control (speak + practise) ----------
const Mic = { busy: false, wantStop: false, mode: null };
const CFG = {
  speak: { btn: 'mic', ring: 'ring', label: 'micLabel', info: 'recInfo', pauses: 'pausesLive', msg: 'speakMsg', working: 'working',
    lang: () => state.userLang, idle: idleMicLabel, onStart: resetStage,
    onText: (full, fin, newFinal) => { $('live').textContent = full || '…'; if (newFinal) Live.request(fin); },
    onSrError: () => setMsg($('liveNote'), L('noLiveText', { lang: state.userLang })),
    onAudio: (r) => compose(r), onNoMic: () => compose(null) },
  practise: { btn: 'prMic', ring: 'prRing', label: 'prMicLabel', info: 'prRecInfo', pauses: 'prPauses', msg: 'prMsg', working: 'checking',
    lang: () => state.target.lang, idle: () => L('tapSay'), onStart: () => { $('prResult').hidden = true; $('prLive').hidden = !SR; $('prLive').textContent = '…'; },
    onText: (full) => { $('prLive').textContent = full || '…'; }, onSrError: () => { $('prLive').hidden = true; },
    onAudio: (r) => practise(r), onNoMic: () => practise(null) },
};
async function micStart(mode, opts = {}) {
  if (Rec.active || Mic.busy) return;
  const c = CFG[mode], el = (k) => $(c[k]);
  Mic.busy = true; Mic.mode = mode; Mic.voice = !!opts.voice;
  setMsg(el('msg'), ''); el('pauses').innerHTML = ''; c.onStart();
  Standby.hold(); await new Promise((r) => setTimeout(r, 150)); // let the standby recognizer let go of the mic
  try {
    await Rec.start(LANGS[c.lang()] || 'en-IN', {
      info: el('info'), pauses: el('pauses'), onText: c.onText, onSrError: c.onSrError, autoStop: Mic.voice,
      onLevel: (v) => el('ring').style.setProperty('--level', v.toFixed(2)),
      onNear: () => setMsg(el('msg'), L('nearLimit'), true), onLimit: () => micStop(mode), onIdle: () => micAbandon(mode),
    });
    el('btn').classList.add('rec'); el('label').innerHTML = L(Mic.voice ? 'awake' : 'listening');
    if (Mic.voice) $(c.ring).parentElement.classList.add('awake');
  } catch {
    const wasVoice = Mic.voice;
    Mic.busy = false; Mic.wantStop = false; Mic.voice = false; Standby.release();
    if (mode === 'speak') { $('live').hidden = true; $('liveNote').hidden = true; if (!state.current || $('result').hidden) $('idle').hidden = false; }
    if (!state.keySet && !wasVoice) { setMsg(el('msg'), L('noMicSample'), true); return c.onNoMic(); }
    return setMsg(el('msg'), L('noMic'));
  }
  Mic.busy = false;
  if (Mic.wantStop) { Mic.wantStop = false; micStop(mode); }
}
async function micStop(mode) {
  if (Mic.busy) { Mic.wantStop = true; return; }
  if (!Rec.active) return;
  const c = CFG[mode], el = (k) => $(c[k]), voice = Mic.voice;
  el('btn').classList.remove('rec'); el('btn').disabled = true; el('info').textContent = ''; setMsg(el('msg'), '');
  $(c.ring).parentElement.classList.remove('awake');
  Live.reset();
  const r = await Rec.stop();
  try {
    if (!r.spoke || r.seconds < 0.8) { if (mode === 'speak' && voice) restoreIdle(); return setMsg(el('msg'), L('noHear')); }
    renderPauses(el('pauses'), r.pauses);
    el('label').innerHTML = L(c.working);
    await (voice && mode === 'speak' ? handleVoice(r) : c.onAudio(r));
  } finally { el('btn').disabled = false; el('label').innerHTML = c.idle(); Mic.voice = false; Standby.release(); }
}
// Woken but she said nothing: quietly go back to standby.
function micAbandon(mode) {
  if (!Rec.active) return;
  const c = CFG[mode];
  Rec.cancel(); Live.reset(); Mic.voice = false;
  $(c.btn).classList.remove('rec'); $(c.ring).parentElement.classList.remove('awake'); $(c.info).textContent = ''; $(c.label).innerHTML = c.idle();
  if (mode === 'speak') restoreIdle();
  Standby.release();
}
function restoreIdle() { $('live').hidden = true; $('liveTr').hidden = true; $('liveNote').hidden = true; if (!state.current || $('result').hidden) $('idle').hidden = false; }
const micToggle = (mode) => (Rec.active || Mic.busy ? micStop(mode) : micStart(mode));

async function api(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({ error: 'Bolo could not read the answer. Please try again.' }));
  if (!r.ok || data.error) throw new Error(data.error || 'Please try again in a moment.');
  return data;
}
const sampleFor = (lang) => (lang === 'Tamil' ? SAMPLES.soninlaw : SAMPLES.teacher);
const simple = (s) => String(s || '').toLowerCase().replace(/^(ms|mr|mrs|dr)\.?\s+/, '').replace(/[^\p{L}\p{N} ]/gu, '').trim();
function matchPerson(name) {
  const g = simple(name); if (g.length < 2) return null;
  return state.people.find((p) => simple(p.name) === g) || state.people.find((p) => { const n = simple(p.name); return n.length > 2 && (n.includes(g) || g.includes(n)); }) || null;
}

// ---------- Compose (final card from the full audio) ----------
async function compose(rec) {
  const before = selectedPerson();
  try {
    let res, sample = false, commanded = false;
    if (!state.keySet) { res = sampleFor(state.toLang).compose; sample = true; }
    else {
      res = await api('/api/compose', {
        audio: rec.audio, userLang: state.userLang, toLang: state.toLang, tone: state.tone,
        contact: before ? { name: before.name, relationship: before.relationship } : null,
        people: state.people.map((p) => ({ name: p.name, relationship: p.relationship, lang: p.lang, respect: p.respect })),
      });
      const g = matchPerson(res.contactGuess);
      if (g && res.contactGuess && (!before || g.id !== before.id)) { selectPerson(g); commanded = true; }
    }
    state.current = { res, person: selectedPerson(), toLang: state.toLang, sample, commanded, pauses: rec ? rec.pauses : [] };
    renderResult();
  } catch (e) { setMsg($('speakMsg'), esc(e.message)); $('idle').hidden = false; $('live').hidden = true; $('liveTr').hidden = true; $('liveNote').hidden = true; }
}
function renderResult() {
  const { res, person, toLang, sample, pauses } = state.current;
  $('idle').hidden = true; $('live').hidden = true; $('liveTr').hidden = true; $('liveNote').hidden = true;
  $('resSample').hidden = !sample; if (sample) $('resSample').innerHTML = L('sampleNote');
  $('resTo').textContent = person ? `Here’s how to say it to ${person.name}.` : `Here’s how to say it in ${toLang}.`;
  $('resLine').textContent = res.line; $('resSay').textContent = res.sayItLikeThis;
  $('resMeaning').textContent = res.meaningBack; $('resNote').textContent = res.respectNote || '';
  $('resYouSaid').textContent = res.messageOnly || res.youSaid;
  renderPauses($('resPauses'), pauses || []);
  const num = ((person && person.phone) || '').replace(/\D/g, '');
  $('waBtn').href = `https://wa.me/${num}?text=${encodeURIComponent(res.line)}`;
  $('waLabel').textContent = person ? `Send to ${person.name} on WhatsApp` : 'Send on WhatsApp';
  setMsg($('ttsMsg'), '');
  $('result').hidden = false;
  $('result').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

// ---------- Hear it (TTS) ----------
let voices = [];
const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
function voiceFor(lang) {
  const loc = (LANGS[lang] || 'en-IN').toLowerCase(), code = loc.split('-')[0], n = (v) => v.lang.replace('_', '-').toLowerCase();
  return voices.find((v) => n(v) === loc) || voices.find((v) => n(v).split('-')[0] === code);
}
async function speak(text, lang, msgEl) {
  if (!voices.length) { loadVoices(); if (!voices.length) await new Promise((r) => setTimeout(r, 400)); loadVoices(); }
  const v = window.speechSynthesis && voiceFor(lang);
  if (!v) { setMsg(msgEl, L('noVoice', { lang })); return false; }
  setMsg(msgEl, ''); talk(text, v, 0.8);
  return true;
}
// Every utterance pauses standby listening so Bolo never hears (and wakes) itself.
function talk(text, voice, rate = 0.95, onEnd) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = rate;
  let done = false; const finish = () => { if (done) return; done = true; clearTimeout(guard); Standby.release(); onEnd && onEnd(); };
  const guard = setTimeout(finish, 2500 + text.length * 120); // some engines never fire onend
  u.onend = finish; u.onerror = finish;
  Standby.hold(); speechSynthesis.speak(u);
}

// ---------- Practise ----------
const norm = (w) => String(w).toLowerCase().replace(/[.,!?।॥"'“”‘’():;…\-–—،۔]/g, '').trim();
function startPractise(target) { state.target = target; show('practise'); }
function renderPractise() {
  const t = state.target; if (!t) return show('speak');
  $('prLine').textContent = t.line; $('prSay').textContent = t.say || ''; $('prSay').hidden = !t.say;
  $('prResult').hidden = true; $('prLive').hidden = true; $('prPauses').innerHTML = ''; $('prRecInfo').textContent = '';
  setMsg($('prMsg'), ''); $('prMicLabel').innerHTML = L('tapSay'); $('prMic').disabled = false; $('prMic').classList.remove('rec');
}
function samplePractice(t) {
  const sp = sampleFor(t.lang).practice, miss = new Set(sp.missed.map(norm)), unc = new Set(sp.unclear.map(norm));
  const words = t.line.split(/\s+/).filter(Boolean).map((w) => ({ w, status: t.fromList ? 'ok' : miss.has(norm(w)) ? 'missed' : unc.has(norm(w)) ? 'unclear' : 'ok' }));
  return { heard: t.fromList ? t.line : sp.heard, words, tip: t.fromList ? '' : sp.tip, practiseNext: t.fromList ? [] : sp.practiseNext };
}
async function practise(rec) {
  const t = state.target, pauses = rec ? rec.pauses : [];
  try {
    let res, sample = false;
    if (!state.keySet) { res = samplePractice(t); sample = true; }
    else res = await api('/api/practice', { audio: rec.audio, expected: t.line, targetLang: t.lang, userLang: state.userLang, pauses: pauses.filter((p) => p.beforeWord).map((p) => ({ beforeWord: p.beforeWord, seconds: p.seconds })) });
    // Merge on-device pauses: a word she paused before counts as a struggle.
    const paused = new Set(pauses.map((p) => norm(p.beforeWord)).filter(Boolean));
    res.words.forEach((x) => { if (x.status === 'ok' && paused.has(norm(x.w))) { x.status = 'unclear'; x.paused = true; } });
    const added = updatePractice(t, res);
    $('prResult').hidden = false; $('prSample').hidden = !sample; $('prLive').hidden = true;
    $('prWords').innerHTML = res.words.map((x) => `<span class="word ${x.status}" dir="auto">${x.status === 'ok' ? '✓' : x.status === 'unclear' ? '~' : '✗'} ${esc(x.w)}${x.paused ? ' ⏸' : ''}</span>`).join('');
    $('prTip').innerHTML = res.tip ? esc(res.tip) : L('allGood');
    $('prAdded').innerHTML = added.length ? `${L('added')} <b>${added.map(esc).join(', ')}</b>` : '';
  } catch (e) { setMsg($('prMsg'), esc(e.message)); }
}
function updatePractice(t, res) {
  const book = state.practice[t.lang] || (state.practice[t.lang] = {}), now = Date.now(), added = [], struggled = new Map();
  res.words.forEach((x) => { if (x.status !== 'ok' && norm(x.w)) struggled.set(norm(x.w), x.w.replace(/[.,!?।]+$/, '')); });
  (res.practiseNext || []).forEach((p) => { const n = norm(p); if (n && !struggled.has(n)) struggled.set(n, p); });
  if (t.fromList) { // practising one saved phrase: the whole phrase is ok or not
    const e = book[norm(t.line)];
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
  setMsg($('listMsg'), '');
  if (!langs.length) { $('listBody').innerHTML = `<p class="empty">${L('emptyList')}</p>`; return; }
  $('listBody').innerHTML = langs.map((lang) => `<h3 class="group-h">${esc(lang)}</h3>` + Object.entries(state.practice[lang]).sort((a, b) => b[1].last - a[1].last).map(([key, e]) => `
    <div class="row"><div class="grow"><b class="say" dir="auto">${esc(e.text)}</b>
      <div class="meta">Tried ${e.tries} time${e.tries === 1 ? '' : 's'} · last ${esc(new Date(e.last).toLocaleDateString())}</div>
      ${easier(e) ? `<div class="easier">${L('easier')}</div>` : ''}</div>
      <div class="row-actions"><button class="btn small" data-hear="${esc(key)}" data-lang="${esc(lang)}" aria-label="Hear it"><svg class="i"><use href="#i-speaker"/></svg></button>
      <button class="btn small" data-prac="${esc(key)}" data-lang="${esc(lang)}"><svg class="i"><use href="#i-mic"/></svg>${esc(T('practise').en)}</button></div></div>`).join('')).join('');
}

// ---------- People ----------
function renderPeople() {
  $('peopleList').innerHTML = sortedPeople().map((p) => `<div class="row">${avatar(p.name)}<div class="grow"><b>${esc(p.name)}</b>${p.favourite ? '<span class="star" aria-label="favourite"> ★</span>' : ''}${p.example ? `<span class="badge">${esc(T('example').en)}</span>` : ''}
    <div class="meta">${esc(p.relationship)} · ${esc(p.lang)} · ${esc(p.respect)}${p.phone ? ' · +' + esc(p.phone) : ''}</div></div>
    <div class="row-actions"><button class="btn small" data-fav="${esc(p.id)}" aria-label="${p.favourite ? 'Remove from favourites' : 'Make favourite'}">${p.favourite ? '★' : '☆'}</button><button class="btn small" data-edit="${esc(p.id)}">${esc(T('edit').en)}</button>
    <button class="btn small" data-del="${esc(p.id)}">${esc(T('del').en)}</button></div></div>`).join('') || `<p class="empty">No one yet. Add the people you text most.</p>`;
}
function openSheet(p) {
  $('pId').value = p ? p.id : ''; $('pName').value = p ? p.name : ''; $('pRel').value = p ? p.relationship : '';
  $('pLang').innerHTML = langOptions(p ? p.lang : state.toLang); $('pTone').value = p ? p.respect : 'respectful'; $('pPhone').value = p ? p.phone : '';
  $('formTitle').innerHTML = L(p ? 'editPerson' : 'addPerson');
  $('personSheet').hidden = false; $('pName').focus();
}

// ---------- Settings + welcome ----------
function renderSettings() {
  $('setLang').innerHTML = langOptions(state.userLang);
  $('stKey').textContent = state.keySet ? 'Gemini key is set — your own words, live translation and practice checks are on.' : 'Gemini key not set — Sample mode. Add GEMINI_API_KEY to use your own voice.';
  $('stModel').textContent = `Model: ${state.model || '—'}`;
  loadVoices();
  $('stDevice').textContent = `This browser: live text ${SR ? 'available' : 'not available (use Chrome or Edge)'} · ${voices.length} speaking voice${voices.length === 1 ? '' : 's'}.`;
}
function showWelcome() {
  $('welcomeLangs').innerHTML = Object.keys(LANGS).map((l) => `<button class="lang-btn" data-welcome="${l}"><b>${NATIVE[l]}</b><span>${l}</span></button>`).join('');
  $('welcome').hidden = false;
}
function setUserLang(l) {
  state.userLang = l;
  if (state.toLang === l && !state.selected) state.toLang = l === 'English' ? 'Hindi' : 'English';
  save(); renderLabels(); renderLangbar();
  Standby.stopSR(); Standby.startSR(); // listen for "Bolo" in the new language
}

// ---------- Hands-free: double clap (on device) ----------
// Two sharp, short loudness spikes 250–700 ms apart. Speech is sustained, so it is rejected.
function ClapDetector(rate) {
  const block = Math.round(rate * 0.01); // 10 ms blocks
  let sum = 0, n = 0, peak = 0, t = 0, bg = 0.01, prev = 0.01, inSpike = false, start = 0, top = 0, last = -10;
  function onBlock(rms, pk) {
    t += 0.01; let fired = false;
    if (!inSpike) {
      if (rms > Math.max(0.05, bg * 6) && pk > 0.25 && rms > prev * 3) { inSpike = true; start = t; top = rms; }
      else bg = bg * 0.98 + rms * 0.02;
    } else {
      top = Math.max(top, rms);
      const dur = t - start;
      if (rms < top * 0.2) {
        inSpike = false;
        if (dur <= 0.12) { const gap = start - last; if (gap >= 0.25 && gap <= 0.7) { fired = true; last = -10; } else last = start; }
      } else if (dur > 0.2) { inSpike = false; last = -10; } // sustained sound: talking, not clapping
    }
    prev = Math.max(rms, 0.002); return fired;
  }
  return {
    push(buf) {
      let fired = false;
      for (let i = 0; i < buf.length; i++) {
        const x = buf[i], a = Math.abs(x); sum += x * x; if (a > peak) peak = a;
        if (++n === block) { if (onBlock(Math.sqrt(sum / n), peak)) fired = true; sum = 0; n = 0; peak = 0; }
      }
      return fired;
    },
  };
}
let chimeCtx = null;
function chime() {
  try {
    chimeCtx = chimeCtx || new (window.AudioContext || window.webkitAudioContext)(); chimeCtx.resume();
    const now = chimeCtx.currentTime;
    [[660, 0], [880, 0.14]].forEach(([f, d]) => {
      const o = chimeCtx.createOscillator(), g = chimeCtx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + d); g.gain.exponentialRampToValueAtTime(0.16, now + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.22);
      o.connect(g).connect(chimeCtx.destination); o.start(now + d); o.stop(now + d + 0.25);
    });
  } catch { /* no audio output: the screen still says Listening… */ }
}

// ---------- Hands-free: standby listening for "Bolo" ----------
D.tapToEnable = ['Tap to turn on hands-free', 'हैंड्स-फ़्री चालू करने के लिए दबाइए', 'హ్యాండ్స్-ఫ్రీ ఆన్ చేయడానికి నొక్కండి'];
const WAKE_WORDS = new Set(['bolo', 'bollo', 'bolu', 'बोलो', 'బోలో', 'போலோ', 'بولو', 'বোলো', 'ಬೋಲೋ', 'ബോലോ']);
const Standby = {
  on: store.get('standby', true), held: 0, sr: null, ctx: null, stream: null, starts: [], unsupported: false, needsTap: false,
  async enable() {
    this.on = true; store.set('standby', true); this.unsupported = false; this.starts = [];
    await this.ensureAudio(); this.startSR(); renderStandby();
  },
  disable() { this.on = false; store.set('standby', false); this.stopSR(); this.stopAudio(); renderStandby(); },
  async ensureAudio() {
    if (this.stream) { this.ctx.resume().catch(() => {}); return true; }
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch { this.needsTap = true; renderStandby(); return false; }
    this.needsTap = false;
    const ctx = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.src = ctx.createMediaStreamSource(this.stream); this.proc = ctx.createScriptProcessor(2048, 1, 1);
    const det = ClapDetector(ctx.sampleRate);
    this.proc.onaudioprocess = (e) => { if (!this.on || this.held || Rec.active || Mic.busy) return; if (det.push(e.inputBuffer.getChannelData(0))) this.wake('clap'); };
    this.src.connect(this.proc); this.proc.connect(ctx.destination); ctx.resume().catch(() => {});
    return true;
  },
  stopAudio() {
    if (!this.stream) return;
    this.proc.onaudioprocess = null; this.src.disconnect(); this.proc.disconnect();
    this.stream.getTracks().forEach((t) => t.stop()); this.ctx.close().catch(() => {}); this.stream = this.ctx = null;
  },
  startSR() {
    if (!SR || !this.on || this.held || Rec.active || Mic.busy || this.sr || this.unsupported || this.needsTap || !state.userLang) return;
    const r = new SR(), t0 = Date.now();
    r.lang = LANGS[state.userLang] || 'en-IN'; r.continuous = true; r.interimResults = true;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const words = e.results[i][0].transcript.toLowerCase().split(/[\s,.!?।؟"“”]+/);
        if (words.some((w) => WAKE_WORDS.has(w))) return this.wake('word');
      }
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { this.needsTap = true; renderStandby(); }
      else if (e.error === 'language-not-supported') { this.unsupported = true; renderStandby(); }
    };
    r.onend = () => { // Chrome ends sessions on its own: restart, unless it keeps failing at once (unsupported browser)
      if (this.sr !== r) return;
      this.sr = null;
      this.starts = this.starts.filter((x) => Date.now() - x < 10000);
      if (Date.now() - t0 < 1500) this.starts.push(Date.now());
      if (this.starts.length >= 5) { this.unsupported = true; renderStandby(); showBrowserWarn(true); return; }
      setTimeout(() => this.startSR(), 250);
    };
    this.sr = r; try { r.start(); } catch { this.sr = null; }
  },
  stopSR() { const r = this.sr; this.sr = null; if (r) { try { r.abort(); } catch { /* ignore */ } } },
  hold() { this.held++; this.stopSR(); renderStandby(); },
  release() { this.held = Math.max(0, this.held - 1); if (!this.held) { renderStandby(); setTimeout(() => this.startSR(), 300); } },
  wake() {
    if (!this.on || this.held || Rec.active || Mic.busy || !$('welcome').hidden || !$('personSheet').hidden) return;
    this.hold();
    if (state.screen !== 'speak') show('speak');
    chime();
    setTimeout(() => { this.release(); micStart('speak', { voice: true }); }, 380); // start after the chime so it isn't recorded
  },
};
function renderStandby() {
  const b = $('standbyBtn'), live = !!SR && Standby.on && !Standby.needsTap && !Standby.unsupported;
  b.classList.toggle('on', live); b.classList.toggle('awake', live && Standby.held > 0); b.setAttribute('aria-pressed', String(live));
  $('standbyText').innerHTML = !SR || Standby.unsupported ? 'Hands-free not available here' : Standby.on && Standby.needsTap ? L('tapToEnable') : Standby.on ? L('listeningFor') : L('standbyPaused');
}

// ---------- Hands-free: Bolo speaks back ----------
function reply(text, { lang, listen = false, then } = {}) {
  const box = $('boloSays'); box.hidden = !text; box.textContent = text || '';
  loadVoices();
  const v = text && window.speechSynthesis && voiceFor(lang || state.userLang);
  const after = () => { if (then) then(); if (listen) listenAgain(); };
  if (v) talk(text, v, 0.95, after);
  else if (listen || then) { Standby.hold(); setTimeout(() => { Standby.release(); after(); }, 1400); } // no voice on device: text only
}
function replyKey(key, vars, opts = {}) { const t = T(key, vars); reply(t.sub || t.en, { ...opts, lang: t.sub ? state.userLang : 'English' }); }
function listenAgain(mode = 'speak') { chime(); setTimeout(() => micStart(mode, { voice: true }), 380); }

// ---------- Hands-free: commands ----------
const REL_WORDS = ['son-in-law', 'son in law', 'daughter-in-law', 'daughter in law', 'teacher', 'friend', 'daughter', 'son', 'neighbour', 'neighbor', 'sister', 'brother', 'mother', 'father', 'doctor'];
const LANG_WORDS = { 'तमिल': 'Tamil', 'हिंदी': 'Hindi', 'हिन्दी': 'Hindi', 'तेलुगु': 'Telugu', 'उर्दू': 'Urdu', 'बंगाली': 'Bengali', 'कन्नड़': 'Kannada', 'मलयालम': 'Malayalam', 'मराठी': 'Marathi', 'अंग्रेज़ी': 'English', 'इंग्लिश': 'English',
  'తమిళం': 'Tamil', 'హిందీ': 'Hindi', 'తెలుగు': 'Telugu', 'ఉర్దూ': 'Urdu', 'ఇంగ్లీష్': 'English', 'కన్నడ': 'Kannada', 'మలయాళం': 'Malayalam', 'బెంగాలీ': 'Bengali', 'మరాఠీ': 'Marathi' };
const findPersonIn = (t) => state.people.find((p) => { const n = simple(p.name).split(' ')[0]; return n && t.includes(' ' + n + ' '); });
// Small on-device parser: used without a key (Sample mode), and for quick yes/no/cancel with a key.
function localIntent(text) {
  const t = ' ' + text.toLowerCase().replace(/[.,!?।؟"“”]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', has = (re) => re.test(t);
  if (has(/ (stop listening|so jao|सो जाओ|సో జావో|నిద్రపో) /)) return { intent: 'standby_off' };
  if (state.pending) {
    if (has(/ (yes|yeah|haan|han|haa|ha|ji|haanji|avunu|avnu|sare|ok|okay|हाँ|हां|हा|जी|हाँजी|అవును|సరే|ఓకే|ஆமா|ஆம்|சரி|ہاں|جی|হ্যাঁ|ಹೌದು|അതെ|होय) /)) return { intent: 'confirm_yes' };
    if (has(/ (no|nahi|nahin|nako|vaddu|नहीं|नही|ना|నో|వద్దు|కాదు|இல்லை|வேண்டாம்|نہیں|না|ಬೇಡ|വേണ്ട|नको) /)) return { intent: 'confirm_no' };
  }
  if (has(/ (cancel|chhodo|chodo|छोड़ो|छोडो|रद्द|వదిలేయ్|వదిలేయి|రద్దు) /)) return { intent: 'cancel' };
  if (has(/ (help|what can i say|madad|मदद|సహాయం|உதவி|مدد) /)) return { intent: 'help' };
  if (has(/ (favou?rite|pasandida|पसंदीदा|ఇష్టమైన|ఫేవరెట్|फेवरेट) /)) {
    const p = findPersonIn(t); if (!p) return null;
    return { intent: has(/ (not|remove|un|nahi|हटाओ) /) ? 'unfavourite' : 'favourite', params: { person: p.name } };
  }
  if (has(/ (send|bhej|bhejo|भेज|भेजो|పంపు|పంపించు|அனுப்பு|بھیج|بھیجو|পাঠাও|ಕಳುಹಿಸು|पाठव) /)) return { intent: 'send', needsConfirm: true };
  if (has(/ (practi[cs]e|abhyas|अभ्यास|సాధన|பயிற்சி|مشق) /) && !has(/ (list|सूची|జాబితా) /)) return { intent: 'practise' };
  if (has(/ (again|repeat|phir se|phirse|dobara|फिर|दोबारा|మళ్ళీ|మళ్లీ|மீண்டும்|دوبارہ|پھر) /)) return { intent: 'hear_again' };
  if (has(/ (practice list|अभ्यास सूची|సాధన జాబితా) /)) return { intent: 'go_to', params: { screen: 'practice' } };
  if (has(/ (people|लोग|వ్యక్తులు) /)) return { intent: 'go_to', params: { screen: 'people' } };
  if (has(/ (settings|सेटिंग|సెట్టింగ్స్) /)) return { intent: 'go_to', params: { screen: 'settings' } };
  const m = t.match(/ (?:add|jodo|जोड़ो|जोडो|చేర్చు) ([^\s]+)/) || t.match(/ ([^\s]+) (?:को )?(?:जोड़ो|जोडो|jodo|ని చేర్చు)/);
  if (m) {
    const name = m[1].replace(/^\p{Ll}/u, (c) => c.toUpperCase());
    const lang = Object.keys(LANGS).find((l) => t.includes(' ' + l.toLowerCase() + ' ')) || Object.entries(LANG_WORDS).find(([w]) => t.includes(w))?.[1];
    return { intent: 'add_person', params: { name, relationship: REL_WORDS.find((r) => t.includes(' ' + r + ' ')) || '', lang: lang || '', tone: ['formal', 'respectful', 'casual'].find((x) => t.includes(' ' + x + ' ')) || '', number: (t.match(/\d[\d ]{6,}\d/) || [''])[0].replace(/\D/g, '') } };
  }
  return null;
}
const pendingText = () => (state.pending ? `${state.pending.intent.replace('_', ' ')} ${state.pending.params?.person || state.pending.params?.name || ''}`.trim() : '');
async function handleVoice(r) {
  const text = (r.transcript || '').trim();
  if (!text) { if (state.keySet) return compose(r); return replyKey('needsKey'); } // no live text in this browser: treat it as a message
  let cmd = state.pending || !state.keySet || text.split(/\s+/).length <= 4 ? localIntent(text) : null;
  if (!cmd && state.keySet) {
    try {
      cmd = await api('/api/command', { text, userLang: state.userLang, screen: state.screen, pending: pendingText(),
        people: state.people.map((p) => ({ name: p.name, relationship: p.relationship, lang: p.lang, tone: p.respect, favourite: !!p.favourite })) });
    } catch (e) { return reply(e.message); }
  }
  if (!cmd) return replyKey('needsKey');
  if (cmd.intent === 'compose') {
    const p = cmd.params && cmd.params.person && matchPerson(cmd.params.person);
    if (p) selectPerson(p);
    else if (!selectedPerson() && !state.toLang) return replyKey('whoFor', {}, { listen: true });
    await compose(r);
    if (state.current && !$('result').hidden) reply(cmd.say || '');
    return;
  }
  return runIntent(cmd);
}
function refreshPeople() { renderChips(); if (state.screen === 'people') renderPeople(); }
function runIntent(cmd, confirmed = false) {
  const p = cmd.params || {}, who = p.person ? matchPerson(p.person) : null;
  // Use Gemini's reply unless it came back in Latin letters for a non-English speaker (her voice would read it badly).
  const latinOnly = (s) => /^[\x20-\x7E’‘“”]+$/.test(s || '');
  const done = (key, vars) => (!confirmed && cmd.say && !(state.userLang !== 'English' && latinOnly(cmd.say)) ? reply(cmd.say) : replyKey(key, vars));
  const ask = (key, vars) => { state.pending = cmd; replyKey(key, vars, { listen: true }); };
  const noPerson = () => replyKey('noPerson', { name: p.person || p.name || '' });
  switch (cmd.intent) {
    case 'standby_off': replyKey('standbyOff'); return Standby.disable();
    case 'confirm_yes': { const pend = state.pending; state.pending = null; return pend ? runIntent(pend, true) : replyKey('tryAgain'); }
    case 'confirm_no': case 'cancel': state.pending = null; return replyKey('doneCancel');
    case 'help': show('speak'); return replyKey('helpSay');
    case 'go_to': show(['speak', 'people', 'practice', 'settings'].includes(p.screen) ? p.screen : 'speak'); return reply(cmd.say || '');
    case 'hear_again': return state.current ? speak(state.current.res.line, state.current.toLang, $('ttsMsg')) : replyKey('noMessage');
    case 'practise': {
      if (!state.current) return replyKey('noMessage');
      const c = state.current; startPractise({ line: c.res.line, say: c.res.sayItLikeThis, lang: c.toLang });
      return reply(cmd.say || '', { then: () => listenAgain('practise') });
    }
    case 'send': {
      if (!state.current) return replyKey('noMessage');
      if (!confirmed) return ask('confirmSend', { name: state.current.person ? state.current.person.name : state.current.toLang });
      return openWhatsApp();
    }
    case 'delete_person': {
      if (!who) return noPerson();
      if (!confirmed) return ask('confirmDelete', { name: who.name });
      state.people = state.people.filter((x) => x !== who); if (state.selected === who.id) state.selected = null;
      save(); refreshPeople(); return replyKey('doneDelete', { name: who.name });
    }
    case 'add_person': {
      const name = (p.name || '').trim(); if (!name) return replyKey('tryAgain');
      const np = { id: 'p' + Date.now(), name, relationship: p.relationship || 'friend', lang: LANGS[p.lang] ? p.lang : state.toLang,
        respect: ['casual', 'respectful', 'formal'].includes((p.tone || '').toLowerCase()) ? p.tone.toLowerCase() : 'respectful', phone: (p.number || '').replace(/\D/g, ''), favourite: false, example: false };
      if (np.phone && !confirmed) return ask('confirmAdd', { name, num: np.phone.split('').join(' ') }); // read the number back first
      const same = state.people.find((x) => simple(x.name) === simple(name));
      if (same) Object.assign(same, { ...np, id: same.id, favourite: same.favourite }); else state.people.push(np);
      save(); refreshPeople(); return replyKey('doneAdd', { name, rel: np.relationship, lang: np.lang }); // exact details, so she can hear what was saved
    }
    case 'rename_person': if (!who || !p.newName) return noPerson(); who.name = p.newName; save(); refreshPeople(); return done('doneEdit', { name: who.name });
    case 'edit_person': {
      if (!who) return noPerson();
      const f = (p.field || '').toLowerCase(), v = (p.value || '').trim();
      if (f === 'name' && v) who.name = v;
      else if (f === 'relationship' && v) who.relationship = v;
      else if ((f === 'lang' || f === 'language') && LANGS[v]) who.lang = v;
      else if ((f === 'tone' || f === 'respect') && ['casual', 'respectful', 'formal'].includes(v.toLowerCase())) who.respect = v.toLowerCase();
      else if ((f === 'number' || f === 'phone') && v) who.phone = v.replace(/\D/g, '');
      else return replyKey('tryAgain');
      if (state.selected === who.id) selectPerson(who);
      save(); refreshPeople(); return done('doneEdit', { name: who.name });
    }
    case 'favourite': case 'unfavourite':
      if (!who) return noPerson();
      who.favourite = cmd.intent === 'favourite'; save(); refreshPeople(); return done(who.favourite ? 'doneFav' : 'doneUnfav', { name: who.name });
    case 'set_my_language': if (!LANGS[p.lang]) return replyKey('tryAgain'); setUserLang(p.lang); return done('doneLang', { lang: p.lang });
    case 'set_their_language':
      if (!LANGS[p.lang]) return replyKey('tryAgain');
      state.toLang = p.lang; if (selectedPerson() && selectedPerson().lang !== p.lang) state.selected = null;
      save(); renderLangbar(); renderChips(); return done('doneLang', { lang: p.lang });
    default: return cmd.say ? reply(cmd.say) : replyKey(state.keySet ? 'tryAgain' : 'needsKey');
  }
}
// Browsers usually block opening another app without a tap, so fall back to a big green button.
function openWhatsApp() {
  replyKey('opening');
  let win = null;
  try { win = window.open($('waBtn').href, '_blank'); if (win) win.opener = null; } catch { /* blocked */ }
  setTimeout(() => {
    if (!win || win.closed) { $('waBtn').classList.add('pulse'); $('waBtn').scrollIntoView({ block: 'center' }); $('waBtn').focus(); replyKey('tapGreen'); }
  }, 1500);
}
function renderHelp() {
  const i = IDX[state.userLang];
  $('helpList').innerHTML = HELP.map((r) => `<li>${esc(r[0])}${i ? `<span class="sub">${esc(r[i])}</span>` : ''}</li>`).join('');
}

// ---------- Browser check: voice features need Chrome or Edge ----------
function browserInfo() {
  const ua = navigator.userAgent, brands = ((navigator.userAgentData && navigator.userAgentData.brands) || []).map((b) => b.brand).join(' ');
  const name = navigator.brave ? 'Brave' : /Firefox\//.test(ua) ? 'Firefox' : /OPR\/|Opera/.test(ua + brands) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /Edg\//.test(ua) || /Microsoft Edge/.test(brands) ? 'Edge' : /Google Chrome/.test(brands) || (/Chrome\//.test(ua) && !/Electron|Chromium/.test(ua + brands)) ? 'Chrome'
      : /Safari\//.test(ua) && !/Chrome\//.test(ua) ? 'Safari' : 'this browser';
  return { name, ok: (name === 'Chrome' || name === 'Edge') && !!SR };
}
function showBrowserWarn(srFailed = false) {
  const b = browserInfo(); let msg = '';
  if (!window.isSecureContext) msg = `The microphone only works on http://localhost:3000 or an https:// address. Open Bolo from there.`;
  else if (!b.ok || srFailed) msg = `Bolo’s voice features (live text, “Hey Bolo”, voice commands) work in Google Chrome or Microsoft Edge. You’re using ${b.name}, so they may not work here. Open ${location.origin} in Chrome or Edge.`;
  try { if (!msg || sessionStorage.getItem('bolo.warnClosed') === msg) return; } catch { /* ignore */ }
  $('browserWarnText').textContent = msg; $('browserWarn').hidden = false;
}

// ---------- Wiring ----------
function init() {
  renderLabels();
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

  document.body.addEventListener('click', (e) => {
    const t = e.target;
    const go = t.closest('[data-go]'); if (go) return show(go.dataset.go);
    const chip = t.closest('[data-chip]');
    if (chip) { const p = personById(chip.dataset.chip); return selectPerson(state.selected === p.id ? null : p); }
    if (t.closest('[data-add]')) return openSheet(null);
    const wl = t.closest('[data-welcome]'); if (wl) { setUserLang(wl.dataset.welcome); $('welcome').hidden = true; renderSpeak(); if (Standby.on) Standby.enable(); return; }
    const fav = t.closest('[data-fav]'); if (fav) { const p = personById(fav.dataset.fav); p.favourite = !p.favourite; save(); return refreshPeople(); }
    const ed = t.closest('[data-edit]'); if (ed) return openSheet(personById(ed.dataset.edit));
    const del = t.closest('[data-del]');
    if (del) {
      const p = personById(del.dataset.del);
      if (p && confirm(`Remove ${p.name} from your people?`)) { state.people = state.people.filter((x) => x !== p); if (state.selected === p.id) state.selected = null; save(); renderPeople(); }
      return;
    }
    const hear = t.closest('[data-hear]'); if (hear) return speak(state.practice[hear.dataset.lang][hear.dataset.hear].text, hear.dataset.lang, $('listMsg'));
    const prac = t.closest('[data-prac]');
    if (prac) { const e2 = state.practice[prac.dataset.lang][prac.dataset.prac]; return startPractise({ line: e2.text, say: '', lang: prac.dataset.lang, fromList: true }); }
  });

  $('fromLang').addEventListener('change', (e) => setUserLang(e.target.value));
  $('toLang').addEventListener('change', (e) => { state.toLang = e.target.value; const p = selectedPerson(); if (p && p.lang !== state.toLang) state.selected = null; save(); renderChips(); });
  $('swapBtn').addEventListener('click', () => { [state.userLang, state.toLang] = [state.toLang, state.userLang]; state.selected = null; save(); renderLabels(); renderLangbar(); renderChips(); });
  $('setLang').addEventListener('change', (e) => { setUserLang(e.target.value); renderSettings(); });

  $('mic').addEventListener('click', () => micToggle('speak'));
  $('prMic').addEventListener('click', () => micToggle('practise'));
  // Hold Space to talk (when no text field is focused); release to stop.
  const typing = (el) => el && (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || el.isContentEditable);
  let spaceHeld = false;
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || typing(e.target) || !$('personSheet').hidden || !$('welcome').hidden) return;
    const mode = state.screen === 'speak' ? 'speak' : state.screen === 'practise' ? 'practise' : null; if (!mode) return;
    e.preventDefault();
    if (e.repeat || spaceHeld || Rec.active || Mic.busy || $(CFG[mode].btn).disabled) return;
    spaceHeld = true; micStart(mode);
  });
  document.addEventListener('keyup', (e) => {
    if (e.code !== 'Space' || !spaceHeld) return;
    e.preventDefault(); spaceHeld = false; micStop(Mic.mode);
  });

  $('hearBtn').addEventListener('click', () => speak(state.current.res.line, state.current.toLang, $('ttsMsg')));
  $('practiseBtn').addEventListener('click', () => { const c = state.current; startPractise({ line: c.res.line, say: c.res.sayItLikeThis, lang: c.toLang }); });
  $('copyBtn').addEventListener('click', async () => {
    const text = state.current.res.line;
    try { await navigator.clipboard.writeText(text); } catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    setMsg($('ttsMsg'), L('copied'), true);
  });
  $('prHear').addEventListener('click', () => speak(state.target.line, state.target.lang, $('prMsg')));
  $('prBack').addEventListener('click', () => show(state.target && state.target.fromList ? 'practice' : 'speak'));

  $('personForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const old = personById($('pId').value);
    const p = { id: old ? old.id : 'p' + Date.now(), name: $('pName').value.trim(), relationship: $('pRel').value.trim(), lang: $('pLang').value, respect: $('pTone').value, phone: $('pPhone').value.replace(/\D/g, ''), example: false };
    if (!p.name || !p.relationship) return;
    if (old) Object.assign(old, p); else state.people.push(p);
    save(); $('personSheet').hidden = true;
    if (state.screen === 'speak') selectPerson(old || p); else renderPeople();
  });
  $('pCancel').addEventListener('click', () => { $('personSheet').hidden = true; });
  $('personSheet').addEventListener('click', (e) => { if (e.target === $('personSheet')) $('personSheet').hidden = true; });
  $('clearData').addEventListener('click', () => {
    if (!confirm('Remove your people, practice list and language from this browser?')) return;
    try { Object.keys(localStorage).filter((k) => k.startsWith('bolo.')).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
    Object.assign(state, { userLang: null, toLang: 'English', tone: 'respectful', people: SEED.map((p) => ({ ...p })), practice: {}, selected: null, current: null, target: null });
    renderLabels(); renderSettings(); setMsg($('clearMsg'), 'Cleared. Bolo is fresh again.', true); showWelcome();
  });

  fetch('/api/status').then((r) => r.json()).then((s) => {
    state.keySet = !!s.keySet; state.model = s.model || '';
    $('banner').hidden = state.keySet;
    $('banner').textContent = 'Gemini key not set — showing a sample. Add GEMINI_API_KEY to use your own voice.';
    if (state.screen === 'settings') renderSettings();
  }).catch(() => { $('banner').hidden = false; $('banner').textContent = 'Bolo’s server isn’t reachable, so you’ll see samples.'; });

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  // Hands-free standby: pill toggles it; the first tap anywhere unlocks audio (browsers need one gesture).
  $('standbyBtn').addEventListener('click', () => { if (Standby.on && !Standby.needsTap && !Standby.unsupported) Standby.disable(); else Standby.enable(); });
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#standbyBtn')) return;
    if (Standby.ctx) Standby.ctx.resume().catch(() => {});
    if (Standby.on && Standby.needsTap && state.userLang) Standby.enable();
  });
  $('browserWarnClose').addEventListener('click', () => { try { sessionStorage.setItem('bolo.warnClosed', $('browserWarnText').textContent); } catch { /* ignore */ } $('browserWarn').hidden = true; });
  showBrowserWarn();
  renderStandby();
  if (state.userLang && Standby.on) {
    const go = () => Standby.enable();
    if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'microphone' }).then((p) => (p.state === 'granted' ? go() : (Standby.needsTap = true, renderStandby()))).catch(go);
    else { Standby.needsTap = true; renderStandby(); }
  }

  show('speak');
  if (!state.userLang) showWelcome();
}
// Exposed for quick checks in the browser console.
window.Bolo = { PauseDetector, encodeWav, downsample, matchPerson, state };
init();
