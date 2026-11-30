// Bolo: you speak naturally in your language; Bolo writes the message in theirs and gets it ready for WhatsApp.
// Plain JS, no libraries. Sections: languages + UI dictionary, state, composer (recording, live text, live translation),
// message card + sent list, people, Learn, settings + keys, hands-free (wake word, voice commands).
'use strict';

// ---------- Languages ----------
const LANGS = {
  English: { code: 'en', sr: 'en-IN', native: 'English' }, Hindi: { code: 'hi', sr: 'hi-IN', native: 'हिन्दी' },
  Bengali: { code: 'bn', sr: 'bn-IN', native: 'বাংলা' }, Telugu: { code: 'te', sr: 'te-IN', native: 'తెలుగు' },
  Marathi: { code: 'mr', sr: 'mr-IN', native: 'मराठी' }, Tamil: { code: 'ta', sr: 'ta-IN', native: 'தமிழ்' },
  Urdu: { code: 'ur', sr: 'ur-IN', native: 'اردو' }, Gujarati: { code: 'gu', sr: 'gu-IN', native: 'ગુજરાતી' },
  Kannada: { code: 'kn', sr: 'kn-IN', native: 'ಕನ್ನಡ' }, Malayalam: { code: 'ml', sr: 'ml-IN', native: 'മലയാളം' },
  Odia: { code: 'or', sr: 'or-IN', native: 'ଓଡ଼ିଆ' }, Punjabi: { code: 'pa', sr: 'pa-IN', native: 'ਪੰਜਾਬੀ' },
  Arabic: { code: 'ar', sr: 'ar-SA', native: 'العربية' },
};
const RTL = new Set(['Urdu', 'Arabic']);
const TONES = ['casual', 'respectful', 'formal'];

// ---------- Interface strings: English base; other languages fall back to English per string ----------
const EN = {
  people: 'People', learn: 'Learn', settings: 'Settings', iSpeak: 'I speak', theyRead: 'They read', swap: 'Swap languages', speak: 'Speak',
  sayIt: 'Say it in your language.', sayItSub: 'Pick a person, or just choose the languages and speak.', tapSpeak: 'Tap to speak',
  listening: 'Listening…', writing: 'Writing your message…', forPerson: 'For {name} · {lang}', forLang: 'In {lang}', ready: 'Ready for {name}.',
  send: 'Send on WhatsApp', copy: 'Copy', copied: 'Copied.', details: 'Details', hideDetails: 'Hide details', sayLike: 'Say it like this',
  meaning: 'What it means', tone: 'Tone', hear: 'Hear it', sentToday: 'Sent today', nothingSent: 'Nothing sent yet today.', sentTo: 'Sent to {name}.',
  noVoice: "Voice for {lang} isn't on this device. Read the 'say it like this' line.",
  noLive: "Live voice isn't available for {lang} in this browser. Keep speaking — the message comes when you stop.",
  noHear: "Let's try that once more.", noMic: 'Bolo needs the microphone. Please allow it in your browser.',
  busy: 'Bolo is busy, trying again…', busyFail: 'Bolo is busy right now.', retry: 'Try again', slowDown: 'Slow down a little, try in a minute.',
  keyBad: "That key didn't work. Please check it.", needKeyTitle: 'Bolo needs a Gemini key to translate.', pasteKey: 'Paste your Gemini key',
  save: 'Save', getKey: 'Get a free key at aistudio.google.com', keyPrivacy: "Your key stays in this browser. It's sent only to Bolo's own server and never logged.",
  trySample: 'Or try a sample', sampleBanner: 'Sample mode: add a Gemini key in Settings to use your own voice.', addKey: 'Add key', sample: 'Sample',
  needKeyShort: 'Add a Gemini key to translate, or try a sample.', addPerson: 'Add a person', editPerson: 'Edit person', name: 'Name',
  relation: 'Relationship', theirLang: 'Their language', phone: 'WhatsApp number (optional)', favourite: 'Favourite', delete: 'Delete', cancel: 'Cancel',
  noPeople: 'No one yet. Add the people you text most.', messages: 'Messages', casual: 'Casual', respectful: 'Respectful', formal: 'Formal',
  learnSub: 'Lessons made from your own messages.', learnEmpty: 'Send a few messages. After every 5 in a language, Bolo makes a lesson from them.',
  makeLesson: 'Make a {lang} lesson', making: 'Making your lesson…', lessonReady: 'A new lesson is ready in Learn.', listen: 'Listen', sayItStep: 'Say it',
  recall: 'Recall', tapSay: 'Tap and say it', good: 'Well said!', almost: 'Almost — listen again.', again: "Let's try that once more.", learned: 'Learned',
  next: 'Next', back: 'Back', of: '{a} of {b}', learnedOf: '{a} of {b} learned', toReview: '{n} to review', recallPrompt: 'How do you say this in {lang}?',
  wakeWord: 'Listen for “Hey Bolo”', bgNote: 'Hey Bolo works while this tab is open and in front. Keep Bolo open in a window beside your work.',
  myKey: 'Use my own Gemini key', keySaved: 'Your key is saved in this browser.', serverKey: "Bolo's server has a key, so you don't need one.",
  noKeyYet: 'No key yet.', removeKey: 'Remove key', keyOk: 'Key saved. Bolo is ready.', checking: 'Checking…', clearData: 'Clear my data', cleared: 'Cleared.',
  about: 'About & privacy', aboutText: 'Bolo writes your message in their language. You speak naturally in yours; Bolo knows who you are talking to and gets it ready to send on WhatsApp.',
  privacyText: 'Your words go to Google Gemini only to write the message. Live text and “Hey Bolo” use your browser’s speech service (in Chrome, Google’s). Bolo stores nothing on its server; your people and messages stay in this browser.',
  installNote: 'Tip: in Chrome on Android, “Add to Home screen” opens Bolo like an app.', listeningFor: 'Listening for “Bolo”', handsOff: 'Hands-free off',
  tapToEnable: 'Tap for hands-free', welcome: 'Which language do you speak?',
  doneAdd: '{name} added: {rel}, {lang}.', doneDelete: '{name} removed.', doneFav: '{name} is now a favourite.', doneUnfav: '{name} is no longer a favourite.',
  doneEdit: '{name} updated.', doneLang: 'Okay, {lang}.', doneCancel: 'Okay, cancelled.', opening: 'Opening WhatsApp.', tapSend: 'Tap “Send on WhatsApp” to open it.',
  noPerson: "I couldn't find {name} in your people.", noMessage: "There's no message yet. Tell me the message first.",
  tryAgain: "Sorry, I didn't get that. Please say it simply.", confirmSend: 'Send this to {name}? Say yes or no.', confirmDelete: 'Remove {name}? Say yes or no.',
  confirmAdd: 'Add {name}, number {num}? Say yes or no.', confirmNew: 'Save {name} as your {rel}, {lang}? Say yes or no.',
  wakeOff: 'Okay, “Hey Bolo” is off. Turn it on in Settings.', helpSay: 'Say “Hey Bolo”, then: tell Karthik a message, add a person, send it, say it again, or make a lesson.',
  needsKeyVoice: 'That needs a Gemini key.',
};
const I18N = {
  Hindi: { people: 'लोग', learn: 'सीखें', settings: 'सेटिंग्स', iSpeak: 'मैं बोलती हूँ', theyRead: 'वे पढ़ते हैं', swap: 'भाषाएँ बदलें', speak: 'बोलें', sayIt: 'अपनी भाषा में बोलिए।', sayItSub: 'किसी को चुनिए, या बस भाषाएँ चुनकर बोलिए।', tapSpeak: 'बोलने के लिए दबाइए', listening: 'सुन रहे हैं…', writing: 'आपका संदेश लिख रहे हैं…', forPerson: '{name} के लिए · {lang}', forLang: '{lang} में', ready: '{name} के लिए तैयार।', send: 'व्हाट्सऐप पर भेजें', copy: 'कॉपी', copied: 'कॉपी हो गया।', details: 'विवरण', hideDetails: 'विवरण छिपाएँ', sayLike: 'ऐसे बोलिए', meaning: 'इसका मतलब', tone: 'लहजा', hear: 'सुनिए', sentToday: 'आज भेजे गए', nothingSent: 'आज अभी कुछ नहीं भेजा।', sentTo: '{name} को भेजा।', noVoice: 'इस फ़ोन में {lang} की आवाज़ नहीं है। "ऐसे बोलिए" वाली लाइन पढ़िए।', noLive: 'इस ब्राउज़र में {lang} की लाइव आवाज़ नहीं है। बोलते रहिए — रुकने पर संदेश आएगा।', noHear: 'चलिए, एक बार फिर कोशिश करें।', noMic: 'बोलो को माइक चाहिए। ब्राउज़र में अनुमति दीजिए।', busy: 'बोलो व्यस्त है, फिर कोशिश कर रहे हैं…', busyFail: 'बोलो अभी व्यस्त है।', retry: 'फिर कोशिश करें', slowDown: 'थोड़ा धीरे, एक मिनट बाद कोशिश करें।', keyBad: 'यह key काम नहीं की। कृपया जाँचिए।', needKeyTitle: 'अनुवाद के लिए बोलो को Gemini key चाहिए।', pasteKey: 'अपनी Gemini key यहाँ डालें', save: 'सेव करें', getKey: 'aistudio.google.com पर मुफ़्त key लें', keyPrivacy: 'आपकी key इसी ब्राउज़र में रहती है। यह सिर्फ़ बोलो के सर्वर को जाती है और कहीं लिखी नहीं जाती।', trySample: 'या एक नमूना देखें', sampleBanner: 'नमूना मोड: अपनी आवाज़ के लिए सेटिंग्स में Gemini key जोड़ें।', addKey: 'Key जोड़ें', sample: 'नमूना', needKeyShort: 'अनुवाद के लिए Gemini key जोड़ें, या नमूना देखें।', addPerson: 'व्यक्ति जोड़ें', editPerson: 'व्यक्ति बदलें', name: 'नाम', relation: 'रिश्ता', theirLang: 'उनकी भाषा', phone: 'व्हाट्सऐप नंबर (ज़रूरी नहीं)', favourite: 'पसंदीदा', delete: 'हटाएँ', cancel: 'रद्द करें', noPeople: 'अभी कोई नहीं। जिन्हें आप सबसे ज़्यादा लिखती हैं, उन्हें जोड़िए।', messages: 'संदेश', casual: 'आम', respectful: 'आदर से', formal: 'औपचारिक', learnSub: 'आपके अपने संदेशों से बने पाठ।', learnEmpty: 'कुछ संदेश भेजिए। हर भाषा में 5 संदेशों के बाद बोलो उनसे एक पाठ बनाएगा।', makeLesson: '{lang} का पाठ बनाएँ', making: 'आपका पाठ बन रहा है…', lessonReady: 'सीखें में नया पाठ तैयार है।', listen: 'सुनें', sayItStep: 'बोलें', recall: 'याद करें', tapSay: 'दबाकर बोलिए', good: 'बहुत अच्छा!', almost: 'लगभग — फिर से सुनिए।', again: 'चलिए, एक बार फिर।', learned: 'सीख लिया', next: 'अगला', back: 'वापस', of: '{b} में से {a}', learnedOf: '{b} में से {a} सीखे', toReview: '{n} दोहराने हैं', recallPrompt: 'इसे {lang} में कैसे कहेंगे?', wakeWord: '“हे बोलो” सुनें', bgNote: '“हे बोलो” तभी काम करता है जब यह टैब खुला और सामने हो। बोलो को अपने काम के बगल में अलग विंडो में खुला रखें।', myKey: 'अपनी Gemini key इस्तेमाल करें', keySaved: 'आपकी key इस ब्राउज़र में सेव है।', serverKey: 'बोलो के सर्वर पर key है, आपको ज़रूरत नहीं।', noKeyYet: 'अभी कोई key नहीं।', removeKey: 'Key हटाएँ', keyOk: 'Key सेव हो गई। बोलो तैयार है।', checking: 'जाँच रहे हैं…', clearData: 'मेरा डेटा मिटाएँ', cleared: 'मिटा दिया।', about: 'जानकारी और गोपनीयता', aboutText: 'बोलो आपका संदेश उनकी भाषा में लिखता है। आप अपनी भाषा में बोलिए; बोलो जानता है आप किससे बात कर रही हैं और संदेश व्हाट्सऐप के लिए तैयार करता है।', privacyText: 'आपके शब्द सिर्फ़ संदेश लिखने के लिए Google Gemini को जाते हैं। लाइव टेक्स्ट और “हे बोलो” आपके ब्राउज़र की आवाज़ सेवा इस्तेमाल करते हैं (Chrome में Google की)। बोलो अपने सर्वर पर कुछ नहीं रखता; लोग और संदेश इसी ब्राउज़र में रहते हैं।', installNote: 'Android पर Chrome में “होम स्क्रीन पर जोड़ें” से बोलो ऐप की तरह खुलता है।', listeningFor: '“बोलो” सुन रहे हैं', handsOff: 'हैंड्स-फ़्री बंद', tapToEnable: 'हैंड्स-फ़्री के लिए दबाएँ', welcome: 'आप कौन सी भाषा बोलती हैं?', doneAdd: '{name} जोड़ दिए: {rel}, {lang}।', doneDelete: '{name} हटा दिए।', doneFav: '{name} अब पसंदीदा हैं।', doneUnfav: '{name} अब पसंदीदा नहीं हैं।', doneEdit: '{name} बदल दिए।', doneLang: 'ठीक है, {lang}।', doneCancel: 'ठीक है, रद्द किया।', opening: 'व्हाट्सऐप खोल रहे हैं।', tapSend: '“व्हाट्सऐप पर भेजें” बटन दबाइए।', noPerson: 'आपके लोगों में {name} नहीं मिले।', noMessage: 'अभी कोई संदेश नहीं है। पहले संदेश बोलिए।', tryAgain: 'माफ़ कीजिए, समझ नहीं आया। आसान शब्दों में बोलिए।', confirmSend: '{name} को भेजें? हाँ या ना बोलिए।', confirmDelete: '{name} को हटाएँ? हाँ या ना बोलिए।', confirmAdd: '{name} जोड़ें, नंबर {num}? हाँ या ना बोलिए।', confirmNew: '{name} को आपके {rel} के रूप में सेव करें, {lang}? हाँ या ना बोलिए।', wakeOff: 'ठीक है, “हे बोलो” बंद। सेटिंग्स में फिर चालू करें।', helpSay: '“हे बोलो” कहिए, फिर: कार्तिक को संदेश बोलो, किसी को जोड़ो, भेज दो, फिर से सुनाओ, या पाठ बनाओ।', needsKeyVoice: 'इसके लिए Gemini key चाहिए।' },
  Urdu: { people: 'لوگ', learn: 'سیکھیں', settings: 'ترتیبات', iSpeak: 'میں بولتی ہوں', theyRead: 'وہ پڑھتے ہیں', swap: 'زبانیں بدلیں', speak: 'بولیں', sayIt: 'اپنی زبان میں بولیے۔', sayItSub: 'کسی کو چنیے، یا بس زبانیں چن کر بولیے۔', tapSpeak: 'بولنے کے لیے دبائیں', listening: 'سن رہے ہیں…', writing: 'آپ کا پیغام لکھ رہے ہیں…', forPerson: '{name} کے لیے · {lang}', forLang: '{lang} میں', ready: '{name} کے لیے تیار۔', send: 'واٹس ایپ پر بھیجیں', copy: 'کاپی', copied: 'کاپی ہو گیا۔', details: 'تفصیل', hideDetails: 'تفصیل چھپائیں', sayLike: 'ایسے بولیے', meaning: 'اس کا مطلب', tone: 'لہجہ', hear: 'سنیے', sentToday: 'آج بھیجے گئے', nothingSent: 'آج ابھی کچھ نہیں بھیجا۔', sentTo: '{name} کو بھیج دیا۔', noVoice: 'اس فون میں {lang} کی آواز نہیں ہے۔ "ایسے بولیے" والی لائن پڑھیے۔', noLive: 'اس براؤزر میں {lang} کی لائیو آواز نہیں ہے۔ بولتے رہیے — رکنے پر پیغام آئے گا۔', noHear: 'چلیے، ایک بار پھر کوشش کریں۔', noMic: 'بولو کو مائیک چاہیے۔ براؤزر میں اجازت دیجیے۔', busy: 'بولو مصروف ہے، دوبارہ کوشش کر رہے ہیں…', busyFail: 'بولو ابھی مصروف ہے۔', retry: 'دوبارہ کوشش کریں', slowDown: 'ذرا آہستہ، ایک منٹ بعد کوشش کریں۔', keyBad: 'یہ key کام نہیں کی۔ براہ کرم جانچیے۔', needKeyTitle: 'ترجمے کے لیے بولو کو Gemini key چاہیے۔', pasteKey: 'اپنی Gemini key یہاں ڈالیں', save: 'محفوظ کریں', getKey: 'aistudio.google.com سے مفت key لیں', keyPrivacy: 'آپ کی key اسی براؤزر میں رہتی ہے۔ یہ صرف بولو کے سرور کو جاتی ہے اور کہیں لکھی نہیں جاتی۔', trySample: 'یا ایک نمونہ دیکھیں', sampleBanner: 'نمونہ موڈ: اپنی آواز کے لیے ترتیبات میں Gemini key شامل کریں۔', addKey: 'Key شامل کریں', sample: 'نمونہ', needKeyShort: 'ترجمے کے لیے Gemini key شامل کریں، یا نمونہ دیکھیں۔', addPerson: 'کسی کو شامل کریں', editPerson: 'تبدیل کریں', name: 'نام', relation: 'رشتہ', theirLang: 'ان کی زبان', phone: 'واٹس ایپ نمبر (ضروری نہیں)', favourite: 'پسندیدہ', delete: 'ہٹائیں', cancel: 'منسوخ', noPeople: 'ابھی کوئی نہیں۔ جنہیں آپ سب سے زیادہ لکھتی ہیں، انہیں شامل کیجیے۔', messages: 'پیغامات', casual: 'عام', respectful: 'احترام سے', formal: 'رسمی', learnSub: 'آپ کے اپنے پیغامات سے بنے سبق۔', learnEmpty: 'کچھ پیغامات بھیجیے۔ ہر زبان میں 5 پیغامات کے بعد بولو ان سے ایک سبق بنائے گا۔', makeLesson: '{lang} کا سبق بنائیں', making: 'آپ کا سبق بن رہا ہے…', lessonReady: 'سیکھیں میں نیا سبق تیار ہے۔', listen: 'سنیں', sayItStep: 'بولیں', recall: 'یاد کریں', tapSay: 'دبا کر بولیے', good: 'بہت خوب!', almost: 'تقریباً — پھر سے سنیے۔', again: 'چلیے، ایک بار پھر۔', learned: 'سیکھ لیا', next: 'اگلا', back: 'واپس', of: '{b} میں سے {a}', learnedOf: '{b} میں سے {a} سیکھے', toReview: '{n} دہرانے ہیں', recallPrompt: 'اسے {lang} میں کیسے کہیں گے؟', wakeWord: '“ہے بولو” سنیں', bgNote: '“ہے بولو” تب ہی کام کرتا ہے جب یہ ٹیب کھلا اور سامنے ہو۔ بولو کو اپنے کام کے ساتھ الگ ونڈو میں کھلا رکھیں۔', myKey: 'اپنی Gemini key استعمال کریں', keySaved: 'آپ کی key اس براؤزر میں محفوظ ہے۔', serverKey: 'بولو کے سرور پر key موجود ہے، آپ کو ضرورت نہیں۔', noKeyYet: 'ابھی کوئی key نہیں۔', removeKey: 'Key ہٹائیں', keyOk: 'Key محفوظ ہو گئی۔ بولو تیار ہے۔', checking: 'جانچ رہے ہیں…', clearData: 'میرا ڈیٹا مٹائیں', cleared: 'مٹا دیا۔', about: 'معلومات اور رازداری', aboutText: 'بولو آپ کا پیغام ان کی زبان میں لکھتا ہے۔ آپ اپنی زبان میں بولیے؛ بولو جانتا ہے آپ کس سے بات کر رہی ہیں اور پیغام واٹس ایپ کے لیے تیار کرتا ہے۔', privacyText: 'آپ کے الفاظ صرف پیغام لکھنے کے لیے Google Gemini کو جاتے ہیں۔ بولو اپنے سرور پر کچھ نہیں رکھتا؛ لوگ اور پیغامات اسی براؤزر میں رہتے ہیں۔', installNote: 'Android پر Chrome میں “ہوم اسکرین پر شامل کریں” سے بولو ایپ کی طرح کھلتا ہے۔', listeningFor: '“بولو” سن رہے ہیں', handsOff: 'ہینڈز فری بند', tapToEnable: 'ہینڈز فری کے لیے دبائیں', welcome: 'آپ کون سی زبان بولتی ہیں؟', doneAdd: '{name} شامل ہو گئے: {rel}، {lang}۔', doneDelete: '{name} ہٹا دیے۔', doneFav: '{name} اب پسندیدہ ہیں۔', doneUnfav: '{name} اب پسندیدہ نہیں ہیں۔', doneEdit: '{name} تبدیل ہو گئے۔', doneLang: 'ٹھیک ہے، {lang}۔', doneCancel: 'ٹھیک ہے، منسوخ۔', opening: 'واٹس ایپ کھول رہے ہیں۔', tapSend: '“واٹس ایپ پر بھیجیں” بٹن دبائیں۔', noPerson: 'آپ کے لوگوں میں {name} نہیں ملے۔', noMessage: 'ابھی کوئی پیغام نہیں ہے۔ پہلے پیغام بولیے۔', tryAgain: 'معاف کیجیے، سمجھ نہیں آیا۔ آسان الفاظ میں بولیے۔', confirmSend: '{name} کو بھیجیں؟ ہاں یا نہیں بولیے۔', confirmDelete: '{name} کو ہٹائیں؟ ہاں یا نہیں بولیے۔', confirmAdd: '{name} کو شامل کریں، نمبر {num}؟ ہاں یا نہیں بولیے۔', confirmNew: '{name} کو آپ کے {rel} کے طور پر محفوظ کریں، {lang}؟ ہاں یا نہیں بولیے۔', wakeOff: 'ٹھیک ہے، “ہے بولو” بند۔ ترتیبات میں دوبارہ چالو کریں۔', helpSay: '“ہے بولو” کہیے، پھر: کارتک کو پیغام بولو، کسی کو شامل کرو، بھیج دو، یا سبق بناؤ۔', needsKeyVoice: 'اس کے لیے Gemini key چاہیے۔' },
  Telugu: { people: 'వ్యక్తులు', learn: 'నేర్చుకోండి', settings: 'సెట్టింగ్స్', iSpeak: 'నేను మాట్లాడేది', theyRead: 'వారు చదివేది', swap: 'భాషలు మార్చు', speak: 'మాట్లాడండి', sayIt: 'మీ భాషలో చెప్పండి.', sayItSub: 'ఒకరిని ఎంచుకోండి, లేదా భాషలు ఎంచుకుని మాట్లాడండి.', tapSpeak: 'మాట్లాడటానికి నొక్కండి', listening: 'వింటున్నాం…', writing: 'మీ సందేశం రాస్తున్నాం…', forPerson: '{name} కోసం · {lang}', forLang: '{lang}లో', ready: '{name} కోసం సిద్ధం.', send: 'వాట్సాప్‌లో పంపండి', copy: 'కాపీ', copied: 'కాపీ అయింది.', details: 'వివరాలు', hideDetails: 'వివరాలు దాచు', sayLike: 'ఇలా చెప్పండి', meaning: 'దీని అర్థం', tone: 'తీరు', hear: 'వినండి', sentToday: 'ఈరోజు పంపినవి', nothingSent: 'ఈరోజు ఇంకా ఏమీ పంపలేదు.', sentTo: '{name}కి పంపాం.', noVoice: 'ఈ ఫోన్‌లో {lang} గొంతు లేదు. "ఇలా చెప్పండి" వాక్యం చదవండి.', noLive: 'ఈ బ్రౌజర్‌లో {lang} లైవ్ వాయిస్ లేదు. మాట్లాడుతూ ఉండండి — ఆపాక సందేశం వస్తుంది.', noHear: 'మరోసారి ప్రయత్నిద్దాం.', noMic: 'బోలోకి మైక్ కావాలి. బ్రౌజర్‌లో అనుమతి ఇవ్వండి.', busy: 'బోలో బిజీగా ఉంది, మళ్ళీ ప్రయత్నిస్తున్నాం…', busyFail: 'బోలో ఇప్పుడు బిజీగా ఉంది.', retry: 'మళ్ళీ ప్రయత్నించండి', slowDown: 'కొంచెం నెమ్మదిగా, ఒక నిమిషం తర్వాత ప్రయత్నించండి.', keyBad: 'ఈ key పని చేయలేదు. దయచేసి చూడండి.', needKeyTitle: 'అనువదించడానికి బోలోకి Gemini key కావాలి.', pasteKey: 'మీ Gemini key ఇక్కడ పెట్టండి', save: 'సేవ్ చేయండి', getKey: 'aistudio.google.com లో ఉచిత key పొందండి', keyPrivacy: 'మీ key ఈ బ్రౌజర్‌లోనే ఉంటుంది. ఇది బోలో సర్వర్‌కి మాత్రమే వెళ్తుంది, ఎక్కడా రాయబడదు.', trySample: 'లేదా నమూనా చూడండి', sampleBanner: 'నమూనా మోడ్: మీ గొంతు కోసం సెట్టింగ్స్‌లో Gemini key చేర్చండి.', addKey: 'Key చేర్చండి', sample: 'నమూనా', needKeyShort: 'అనువాదానికి Gemini key చేర్చండి, లేదా నమూనా చూడండి.', addPerson: 'వ్యక్తిని చేర్చండి', editPerson: 'వ్యక్తిని మార్చండి', name: 'పేరు', relation: 'సంబంధం', theirLang: 'వారి భాష', phone: 'వాట్సాప్ నంబర్ (ఐచ్ఛికం)', favourite: 'ఇష్టమైనవారు', delete: 'తొలగించు', cancel: 'రద్దు', noPeople: 'ఇంకా ఎవరూ లేరు. మీరు ఎక్కువగా మెసేజ్ చేసేవారిని చేర్చండి.', messages: 'సందేశాలు', casual: 'సాధారణం', respectful: 'గౌరవంగా', formal: 'అధికారికం', learnSub: 'మీ సొంత సందేశాల నుంచి పాఠాలు.', learnEmpty: 'కొన్ని సందేశాలు పంపండి. ఒక భాషలో ప్రతి 5 సందేశాల తర్వాత బోలో పాఠం తయారు చేస్తుంది.', makeLesson: '{lang} పాఠం చేయండి', making: 'మీ పాఠం తయారవుతోంది…', lessonReady: 'నేర్చుకోండి లో కొత్త పాఠం సిద్ధం.', listen: 'వినండి', sayItStep: 'చెప్పండి', recall: 'గుర్తు చేసుకోండి', tapSay: 'నొక్కి చెప్పండి', good: 'చాలా బాగుంది!', almost: 'దాదాపు — మళ్ళీ వినండి.', again: 'మరోసారి ప్రయత్నిద్దాం.', learned: 'నేర్చుకున్నారు', next: 'తర్వాత', back: 'వెనక్కి', of: '{b}లో {a}', learnedOf: '{b}లో {a} నేర్చుకున్నారు', toReview: '{n} మళ్ళీ చూడాలి', recallPrompt: 'దీన్ని {lang}లో ఎలా చెబుతారు?', wakeWord: '“హే బోలో” వినండి', bgNote: '“హే బోలో” ఈ ట్యాబ్ తెరిచి, ముందు ఉన్నప్పుడే పనిచేస్తుంది. బోలోను మీ పని పక్కన వేరే విండోలో తెరిచి ఉంచండి.', myKey: 'నా సొంత Gemini key వాడండి', keySaved: 'మీ key ఈ బ్రౌజర్‌లో సేవ్ అయింది.', serverKey: 'బోలో సర్వర్‌లో key ఉంది, మీకు అవసరం లేదు.', noKeyYet: 'ఇంకా key లేదు.', removeKey: 'Key తీసేయండి', keyOk: 'Key సేవ్ అయింది. బోలో సిద్ధం.', checking: 'చూస్తున్నాం…', clearData: 'నా డేటా తొలగించండి', cleared: 'తొలగించాం.', about: 'గురించి & గోప్యత', aboutText: 'బోలో మీ సందేశాన్ని వారి భాషలో రాస్తుంది. మీరు మీ భాషలో మాట్లాడండి; మీరు ఎవరితో మాట్లాడుతున్నారో బోలోకి తెలుసు, వాట్సాప్‌లో పంపడానికి సిద్ధం చేస్తుంది.', privacyText: 'మీ మాటలు సందేశం రాయడానికి మాత్రమే Google Gemini కి వెళ్తాయి. బోలో తన సర్వర్‌లో ఏదీ ఉంచదు; వ్యక్తులు, సందేశాలు ఈ బ్రౌజర్‌లోనే ఉంటాయి.', installNote: 'Android Chrome లో “హోమ్ స్క్రీన్‌కు జోడించు” తో బోలో యాప్‌లా తెరుచుకుంటుంది.', listeningFor: '“బోలో” కోసం వింటున్నాం', handsOff: 'హ్యాండ్స్-ఫ్రీ ఆఫ్', tapToEnable: 'హ్యాండ్స్-ఫ్రీ కోసం నొక్కండి', welcome: 'మీరు ఏ భాష మాట్లాడతారు?', doneAdd: '{name}ని చేర్చాం: {rel}, {lang}.', doneDelete: '{name}ని తొలగించాం.', doneFav: '{name} ఇప్పుడు ఇష్టమైనవారు.', doneUnfav: '{name} ఇక ఇష్టమైనవారు కాదు.', doneEdit: '{name} మార్చాం.', doneLang: 'సరే, {lang}.', doneCancel: 'సరే, రద్దు చేశాం.', opening: 'వాట్సాప్ తెరుస్తున్నాం.', tapSend: '“వాట్సాప్‌లో పంపండి” బటన్ నొక్కండి.', noPerson: 'మీ వ్యక్తుల్లో {name} లేరు.', noMessage: 'ఇంకా సందేశం లేదు. ముందు సందేశం చెప్పండి.', tryAgain: 'క్షమించండి, అర్థం కాలేదు. సులభంగా చెప్పండి.', confirmSend: '{name}కి పంపాలా? అవును లేదా వద్దు చెప్పండి.', confirmDelete: '{name}ని తొలగించాలా? అవును లేదా వద్దు చెప్పండి.', confirmAdd: '{name}ని చేర్చాలా, నంబర్ {num}? అవును లేదా వద్దు చెప్పండి.', confirmNew: '{name}ని మీ {rel}గా సేవ్ చేయాలా, {lang}? అవును లేదా వద్దు చెప్పండి.', wakeOff: 'సరే, “హే బోలో” ఆఫ్. సెట్టింగ్స్‌లో మళ్ళీ ఆన్ చేయండి.', helpSay: '“హే బోలో” అనండి, తర్వాత: కార్తీక్‌కి సందేశం చెప్పు, ఒకరిని చేర్చు, పంపించు, లేదా పాఠం చేయి.', needsKeyVoice: 'దీనికి Gemini key కావాలి.' },
  Tamil: { people: 'நபர்கள்', learn: 'கற்க', settings: 'அமைப்புகள்', iSpeak: 'நான் பேசுவது', theyRead: 'அவர்கள் படிப்பது', swap: 'மொழிகளை மாற்று', speak: 'பேசுங்கள்', sayIt: 'உங்கள் மொழியில் சொல்லுங்கள்.', sayItSub: 'ஒருவரைத் தேர்ந்தெடுங்கள், அல்லது மொழிகளைத் தேர்ந்து பேசுங்கள்.', tapSpeak: 'பேச அழுத்துங்கள்', listening: 'கேட்கிறோம்…', writing: 'உங்கள் செய்தியை எழுதுகிறோம்…', forPerson: '{name}க்கு · {lang}', forLang: '{lang}இல்', ready: '{name}க்கு தயார்.', send: 'வாட்ஸ்அப்பில் அனுப்பு', copy: 'நகலெடு', copied: 'நகலெடுக்கப்பட்டது.', details: 'விவரங்கள்', hideDetails: 'விவரங்களை மறை', sayLike: 'இப்படிச் சொல்லுங்கள்', meaning: 'இதன் பொருள்', tone: 'தொனி', hear: 'கேளுங்கள்', sentToday: 'இன்று அனுப்பியவை', nothingSent: 'இன்று இன்னும் எதுவும் அனுப்பவில்லை.', sentTo: '{name}க்கு அனுப்பப்பட்டது.', noVoice: 'இந்தச் சாதனத்தில் {lang} குரல் இல்லை. "இப்படிச் சொல்லுங்கள்" வரியைப் படியுங்கள்.', noLive: 'இந்த உலாவியில் {lang} நேரடி குரல் இல்லை. பேசிக்கொண்டே இருங்கள் — நிறுத்தியதும் செய்தி வரும்.', noHear: 'இன்னொரு முறை முயற்சிப்போம்.', noMic: 'போலோவுக்கு மைக் தேவை. உலாவியில் அனுமதி தாருங்கள்.', busy: 'போலோ பிஸியாக உள்ளது, மீண்டும் முயல்கிறோம்…', busyFail: 'போலோ இப்போது பிஸியாக உள்ளது.', retry: 'மீண்டும் முயலவும்', slowDown: 'கொஞ்சம் மெதுவாக, ஒரு நிமிடம் கழித்து முயலுங்கள்.', keyBad: 'இந்த key வேலை செய்யவில்லை. சரிபாருங்கள்.', needKeyTitle: 'மொழிபெயர்க்க போலோவுக்கு Gemini key தேவை.', pasteKey: 'உங்கள் Gemini key-ஐ இங்கே ஒட்டுங்கள்', save: 'சேமி', getKey: 'aistudio.google.com இல் இலவச key பெறுங்கள்', keyPrivacy: 'உங்கள் key இந்த உலாவியிலேயே இருக்கும். போலோ சர்வருக்கு மட்டுமே செல்லும், எங்கும் பதிவாகாது.', trySample: 'அல்லது மாதிரியைப் பாருங்கள்', sampleBanner: 'மாதிரி பயன்முறை: உங்கள் குரலுக்கு அமைப்புகளில் Gemini key சேர்க்கவும்.', addKey: 'Key சேர்', sample: 'மாதிரி', needKeyShort: 'மொழிபெயர்க்க Gemini key சேர்க்கவும், அல்லது மாதிரியைப் பாருங்கள்.', addPerson: 'நபரைச் சேர்', editPerson: 'நபரைத் திருத்து', name: 'பெயர்', relation: 'உறவு', theirLang: 'அவர்களின் மொழி', phone: 'வாட்ஸ்அப் எண் (விருப்பம்)', favourite: 'பிடித்தவர்', delete: 'நீக்கு', cancel: 'ரத்து', noPeople: 'இன்னும் யாரும் இல்லை. அடிக்கடி செய்தி அனுப்புபவர்களைச் சேர்க்கவும்.', messages: 'செய்திகள்', casual: 'சாதாரணம்', respectful: 'மரியாதையாக', formal: 'முறையாக', learnSub: 'உங்கள் சொந்த செய்திகளிலிருந்து பாடங்கள்.', learnEmpty: 'சில செய்திகளை அனுப்புங்கள். ஒரு மொழியில் ஒவ்வொரு 5 செய்திகளுக்கும் போலோ ஒரு பாடம் செய்யும்.', makeLesson: '{lang} பாடம் செய்', making: 'உங்கள் பாடம் தயாராகிறது…', lessonReady: 'கற்க பகுதியில் புதிய பாடம் தயார்.', listen: 'கேள்', sayItStep: 'சொல்', recall: 'நினைவுகூர்', tapSay: 'அழுத்தி சொல்லுங்கள்', good: 'அருமை!', almost: 'கிட்டத்தட்ட — மீண்டும் கேளுங்கள்.', again: 'இன்னொரு முறை முயற்சிப்போம்.', learned: 'கற்றது', next: 'அடுத்து', back: 'பின்', of: '{b}இல் {a}', learnedOf: '{b}இல் {a} கற்றது', toReview: '{n} மீண்டும் பார்க்க', recallPrompt: 'இதை {lang}இல் எப்படிச் சொல்வீர்கள்?', wakeWord: '“ஹே போலோ” கேள்', bgNote: '“ஹே போலோ” இந்தத் தாவல் திறந்து முன்னால் இருக்கும்போது மட்டுமே வேலை செய்யும். போலோவை தனி சாளரத்தில் திறந்து வையுங்கள்.', myKey: 'என் சொந்த Gemini key பயன்படுத்து', keySaved: 'உங்கள் key இந்த உலாவியில் சேமிக்கப்பட்டது.', serverKey: 'போலோ சர்வரில் key உள்ளது, உங்களுக்குத் தேவையில்லை.', noKeyYet: 'இன்னும் key இல்லை.', removeKey: 'Key நீக்கு', keyOk: 'Key சேமிக்கப்பட்டது. போலோ தயார்.', checking: 'சரிபார்க்கிறோம்…', clearData: 'என் தரவை அழி', cleared: 'அழிக்கப்பட்டது.', about: 'பற்றி & தனியுரிமை', aboutText: 'போலோ உங்கள் செய்தியை அவர்களின் மொழியில் எழுதுகிறது. நீங்கள் உங்கள் மொழியில் பேசுங்கள்; யாரிடம் பேசுகிறீர்கள் என்று போலோவுக்குத் தெரியும், வாட்ஸ்அப்பில் அனுப்பத் தயார் செய்யும்.', privacyText: 'உங்கள் வார்த்தைகள் செய்தி எழுத மட்டுமே Google Gemini க்குச் செல்லும். போலோ தன் சர்வரில் எதையும் வைப்பதில்லை; நபர்களும் செய்திகளும் இந்த உலாவியிலேயே இருக்கும்.', installNote: 'Android Chrome இல் “முகப்புத் திரையில் சேர்” மூலம் போலோ செயலி போல திறக்கும்.', listeningFor: '“போலோ” கேட்கிறோம்', handsOff: 'கைகளில்லா முறை நிறுத்தம்', tapToEnable: 'கைகளில்லா முறைக்கு அழுத்தவும்', welcome: 'நீங்கள் எந்த மொழி பேசுகிறீர்கள்?', doneAdd: '{name} சேர்க்கப்பட்டார்: {rel}, {lang}.', doneDelete: '{name} நீக்கப்பட்டார்.', doneFav: '{name} இப்போது பிடித்தவர்.', doneUnfav: '{name} இனி பிடித்தவர் இல்லை.', doneEdit: '{name} மாற்றப்பட்டது.', doneLang: 'சரி, {lang}.', doneCancel: 'சரி, ரத்து செய்யப்பட்டது.', opening: 'வாட்ஸ்அப் திறக்கிறோம்.', tapSend: '“வாட்ஸ்அப்பில் அனுப்பு” பொத்தானை அழுத்துங்கள்.', noPerson: 'உங்கள் நபர்களில் {name} இல்லை.', noMessage: 'இன்னும் செய்தி இல்லை. முதலில் செய்தியைச் சொல்லுங்கள்.', tryAgain: 'மன்னிக்கவும், புரியவில்லை. எளிமையாகச் சொல்லுங்கள்.', confirmSend: '{name}க்கு அனுப்பவா? ஆம் அல்லது இல்லை சொல்லுங்கள்.', confirmDelete: '{name}ஐ நீக்கவா? ஆம் அல்லது இல்லை சொல்லுங்கள்.', confirmAdd: '{name}ஐச் சேர்க்கவா, எண் {num}? ஆம் அல்லது இல்லை சொல்லுங்கள்.', confirmNew: '{name}ஐ உங்கள் {rel} ஆகச் சேமிக்கவா, {lang}? ஆம் அல்லது இல்லை சொல்லுங்கள்.', wakeOff: 'சரி, “ஹே போலோ” நிறுத்தப்பட்டது. அமைப்புகளில் மீண்டும் இயக்கலாம்.', helpSay: '“ஹே போலோ” சொல்லுங்கள், பிறகு: கார்த்திக்கிடம் செய்தி சொல், நபரைச் சேர், அனுப்பு, அல்லது பாடம் செய்.', needsKeyVoice: 'இதற்கு Gemini key தேவை.' },
  Bengali: { people: 'মানুষ', learn: 'শিখুন', settings: 'সেটিংস', iSpeak: 'আমি বলি', theyRead: 'তাঁরা পড়েন', sayIt: 'আপনার ভাষায় বলুন।', sayItSub: 'কাউকে বেছে নিন, বা শুধু ভাষা বেছে বলুন।', tapSpeak: 'বলতে চাপুন', listening: 'শুনছি…', writing: 'আপনার বার্তা লিখছি…', forPerson: '{name}-এর জন্য · {lang}', forLang: '{lang}-এ', send: 'হোয়াটসঅ্যাপে পাঠান', copy: 'কপি', copied: 'কপি হয়েছে।', details: 'বিস্তারিত', hideDetails: 'বিস্তারিত লুকান', sayLike: 'এভাবে বলুন', meaning: 'এর মানে', tone: 'সুর', hear: 'শুনুন', sentToday: 'আজ পাঠানো', retry: 'আবার চেষ্টা করুন', busy: 'বোলো ব্যস্ত, আবার চেষ্টা করছি…', needKeyTitle: 'অনুবাদের জন্য বোলোর একটি Gemini key দরকার।', pasteKey: 'আপনার Gemini key এখানে দিন', save: 'সেভ করুন', trySample: 'অথবা একটি নমুনা দেখুন', sampleBanner: 'নমুনা মোড: নিজের কণ্ঠের জন্য সেটিংসে Gemini key যোগ করুন।', addKey: 'Key যোগ করুন', sample: 'নমুনা', addPerson: 'কাউকে যোগ করুন', name: 'নাম', relation: 'সম্পর্ক', theirLang: 'তাঁদের ভাষা', favourite: 'প্রিয়', delete: 'মুছুন', cancel: 'বাতিল', listen: 'শুনুন', sayItStep: 'বলুন', recall: 'মনে করুন', good: 'খুব ভালো!', almost: 'প্রায় — আবার শুনুন।', next: 'পরের', back: 'ফিরে যান', welcome: 'আপনি কোন ভাষায় কথা বলেন?', listeningFor: '“বোলো” শুনছি', clearData: 'আমার ডেটা মুছুন', learnSub: 'আপনার নিজের বার্তা থেকে পাঠ।', noPeople: 'এখনও কেউ নেই। যাদের বেশি লেখেন, তাদের যোগ করুন।' },
  Marathi: { people: 'लोक', learn: 'शिका', settings: 'सेटिंग्ज', iSpeak: 'मी बोलते', theyRead: 'ते वाचतात', sayIt: 'तुमच्या भाषेत बोला.', sayItSub: 'कोणाला तरी निवडा, किंवा फक्त भाषा निवडून बोला.', tapSpeak: 'बोलण्यासाठी दाबा', listening: 'ऐकत आहोत…', writing: 'तुमचा संदेश लिहित आहोत…', forPerson: '{name} साठी · {lang}', forLang: '{lang} मध्ये', send: 'व्हॉट्सअॅपवर पाठवा', copy: 'कॉपी', copied: 'कॉपी झाले.', details: 'तपशील', hideDetails: 'तपशील लपवा', sayLike: 'असे बोला', meaning: 'याचा अर्थ', tone: 'सूर', hear: 'ऐका', sentToday: 'आज पाठवलेले', retry: 'पुन्हा प्रयत्न करा', busy: 'बोलो व्यस्त आहे, पुन्हा प्रयत्न करत आहोत…', needKeyTitle: 'भाषांतरासाठी बोलोला Gemini key हवी.', pasteKey: 'तुमची Gemini key इथे टाका', save: 'सेव्ह करा', trySample: 'किंवा नमुना पाहा', sampleBanner: 'नमुना मोड: स्वतःच्या आवाजासाठी सेटिंग्जमध्ये Gemini key जोडा.', addKey: 'Key जोडा', sample: 'नमुना', addPerson: 'व्यक्ती जोडा', name: 'नाव', relation: 'नाते', theirLang: 'त्यांची भाषा', favourite: 'आवडते', delete: 'काढा', cancel: 'रद्द', listen: 'ऐका', sayItStep: 'बोला', recall: 'आठवा', good: 'छान!', almost: 'जवळजवळ — पुन्हा ऐका.', next: 'पुढे', back: 'मागे', welcome: 'तुम्ही कोणती भाषा बोलता?', listeningFor: '“बोलो” ऐकत आहोत', clearData: 'माझा डेटा पुसा', learnSub: 'तुमच्या स्वतःच्या संदेशांमधून धडे.', noPeople: 'अजून कोणी नाही. ज्यांना तुम्ही जास्त लिहिता, त्यांना जोडा.' },
  Kannada: { people: 'ಜನರು', learn: 'ಕಲಿಯಿರಿ', settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು', iSpeak: 'ನಾನು ಮಾತನಾಡುವುದು', theyRead: 'ಅವರು ಓದುವುದು', sayIt: 'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಹೇಳಿ.', sayItSub: 'ಒಬ್ಬರನ್ನು ಆರಿಸಿ, ಅಥವಾ ಭಾಷೆಗಳನ್ನು ಆರಿಸಿ ಮಾತನಾಡಿ.', tapSpeak: 'ಮಾತನಾಡಲು ಒತ್ತಿ', listening: 'ಕೇಳುತ್ತಿದ್ದೇವೆ…', writing: 'ನಿಮ್ಮ ಸಂದೇಶ ಬರೆಯುತ್ತಿದ್ದೇವೆ…', forPerson: '{name} ಅವರಿಗೆ · {lang}', forLang: '{lang}ನಲ್ಲಿ', send: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳುಹಿಸಿ', copy: 'ನಕಲಿಸಿ', copied: 'ನಕಲಿಸಲಾಗಿದೆ.', details: 'ವಿವರಗಳು', hideDetails: 'ವಿವರ ಮರೆಮಾಡಿ', sayLike: 'ಹೀಗೆ ಹೇಳಿ', meaning: 'ಇದರ ಅರ್ಥ', tone: 'ಧಾಟಿ', hear: 'ಕೇಳಿ', sentToday: 'ಇಂದು ಕಳುಹಿಸಿದವು', retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ', busy: 'ಬೋಲೋ ಬ್ಯುಸಿ ಇದೆ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುತ್ತಿದ್ದೇವೆ…', needKeyTitle: 'ಅನುವಾದಿಸಲು ಬೋಲೋಗೆ Gemini key ಬೇಕು.', pasteKey: 'ನಿಮ್ಮ Gemini key ಇಲ್ಲಿ ಹಾಕಿ', save: 'ಉಳಿಸಿ', trySample: 'ಅಥವಾ ಮಾದರಿ ನೋಡಿ', sampleBanner: 'ಮಾದರಿ ಮೋಡ್: ನಿಮ್ಮ ಧ್ವನಿಗಾಗಿ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ Gemini key ಸೇರಿಸಿ.', addKey: 'Key ಸೇರಿಸಿ', sample: 'ಮಾದರಿ', addPerson: 'ವ್ಯಕ್ತಿಯನ್ನು ಸೇರಿಸಿ', name: 'ಹೆಸರು', relation: 'ಸಂಬಂಧ', theirLang: 'ಅವರ ಭಾಷೆ', favourite: 'ಮೆಚ್ಚಿನವರು', delete: 'ಅಳಿಸಿ', cancel: 'ರದ್ದು', listen: 'ಕೇಳಿ', sayItStep: 'ಹೇಳಿ', recall: 'ನೆನಪಿಸಿ', good: 'ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!', almost: 'ಬಹುತೇಕ — ಮತ್ತೆ ಕೇಳಿ.', next: 'ಮುಂದೆ', back: 'ಹಿಂದೆ', welcome: 'ನೀವು ಯಾವ ಭಾಷೆ ಮಾತನಾಡುತ್ತೀರಿ?', listeningFor: '“ಬೋಲೋ” ಕೇಳುತ್ತಿದ್ದೇವೆ', clearData: 'ನನ್ನ ಡೇಟಾ ಅಳಿಸಿ', learnSub: 'ನಿಮ್ಮ ಸ್ವಂತ ಸಂದೇಶಗಳಿಂದ ಪಾಠಗಳು.', noPeople: 'ಇನ್ನೂ ಯಾರೂ ಇಲ್ಲ. ನೀವು ಹೆಚ್ಚು ಸಂದೇಶ ಕಳುಹಿಸುವವರನ್ನು ಸೇರಿಸಿ.' },
  Malayalam: { people: 'ആളുകൾ', learn: 'പഠിക്കാം', settings: 'ക്രമീകരണങ്ങൾ', iSpeak: 'ഞാൻ സംസാരിക്കുന്നത്', theyRead: 'അവർ വായിക്കുന്നത്', sayIt: 'നിങ്ങളുടെ ഭാഷയിൽ പറയൂ.', sayItSub: 'ഒരാളെ തിരഞ്ഞെടുക്കൂ, അല്ലെങ്കിൽ ഭാഷകൾ തിരഞ്ഞെടുത്ത് സംസാരിക്കൂ.', tapSpeak: 'സംസാരിക്കാൻ അമർത്തൂ', listening: 'കേൾക്കുന്നു…', writing: 'നിങ്ങളുടെ സന്ദേശം എഴുതുന്നു…', forPerson: '{name}ക്ക് · {lang}', forLang: '{lang}ൽ', send: 'വാട്ട്‌സ്ആപ്പിൽ അയയ്ക്കൂ', copy: 'പകർത്തൂ', copied: 'പകർത്തി.', details: 'വിശദാംശങ്ങൾ', hideDetails: 'വിശദാംശങ്ങൾ മറയ്ക്കൂ', sayLike: 'ഇങ്ങനെ പറയൂ', meaning: 'ഇതിന്റെ അർത്ഥം', tone: 'ശൈലി', hear: 'കേൾക്കൂ', sentToday: 'ഇന്ന് അയച്ചവ', retry: 'വീണ്ടും ശ്രമിക്കൂ', busy: 'ബോലോ തിരക്കിലാണ്, വീണ്ടും ശ്രമിക്കുന്നു…', needKeyTitle: 'വിവർത്തനത്തിന് ബോലോയ്ക്ക് Gemini key വേണം.', pasteKey: 'നിങ്ങളുടെ Gemini key ഇവിടെ ചേർക്കൂ', save: 'സേവ് ചെയ്യൂ', trySample: 'അല്ലെങ്കിൽ ഒരു മാതൃക കാണൂ', sampleBanner: 'മാതൃക മോഡ്: സ്വന്തം ശബ്ദത്തിന് ക്രമീകരണങ്ങളിൽ Gemini key ചേർക്കൂ.', addKey: 'Key ചേർക്കൂ', sample: 'മാതൃക', addPerson: 'ആളെ ചേർക്കൂ', name: 'പേര്', relation: 'ബന്ധം', theirLang: 'അവരുടെ ഭാഷ', favourite: 'പ്രിയപ്പെട്ടവർ', delete: 'നീക്കം ചെയ്യൂ', cancel: 'റദ്ദാക്കൂ', listen: 'കേൾക്കൂ', sayItStep: 'പറയൂ', recall: 'ഓർക്കൂ', good: 'വളരെ നല്ലത്!', almost: 'ഏകദേശം — വീണ്ടും കേൾക്കൂ.', next: 'അടുത്തത്', back: 'തിരികെ', welcome: 'നിങ്ങൾ ഏത് ഭാഷ സംസാരിക്കുന്നു?', listeningFor: '“ബോലോ” കേൾക്കുന്നു', clearData: 'എന്റെ ഡാറ്റ മായ്ക്കൂ', learnSub: 'നിങ്ങളുടെ സ്വന്തം സന്ദേശങ്ങളിൽ നിന്നുള്ള പാഠങ്ങൾ.', noPeople: 'ഇതുവരെ ആരുമില്ല. കൂടുതൽ സന്ദേശം അയയ്ക്കുന്നവരെ ചേർക്കൂ.' },
  Gujarati: { people: 'લોકો', learn: 'શીખો', settings: 'સેટિંગ્સ', iSpeak: 'હું બોલું છું', theyRead: 'તેઓ વાંચે છે', sayIt: 'તમારી ભાષામાં બોલો.', sayItSub: 'કોઈને પસંદ કરો, અથવા ફક્ત ભાષાઓ પસંદ કરીને બોલો.', tapSpeak: 'બોલવા માટે દબાવો', listening: 'સાંભળી રહ્યા છીએ…', writing: 'તમારો સંદેશ લખી રહ્યા છીએ…', forPerson: '{name} માટે · {lang}', forLang: '{lang}માં', send: 'વોટ્સએપ પર મોકલો', copy: 'કૉપિ', copied: 'કૉપિ થઈ ગયું.', details: 'વિગતો', hideDetails: 'વિગતો છુપાવો', sayLike: 'આ રીતે બોલો', meaning: 'તેનો અર્થ', tone: 'લહેકો', hear: 'સાંભળો', sentToday: 'આજે મોકલેલા', retry: 'ફરી પ્રયાસ કરો', busy: 'બોલો વ્યસ્ત છે, ફરી પ્રયાસ કરી રહ્યા છીએ…', needKeyTitle: 'અનુવાદ માટે બોલોને Gemini key જોઈએ.', pasteKey: 'તમારી Gemini key અહીં મૂકો', save: 'સેવ કરો', trySample: 'અથવા નમૂનો જુઓ', sampleBanner: 'નમૂના મોડ: તમારા અવાજ માટે સેટિંગ્સમાં Gemini key ઉમેરો.', addKey: 'Key ઉમેરો', sample: 'નમૂનો', addPerson: 'વ્યક્તિ ઉમેરો', name: 'નામ', relation: 'સંબંધ', theirLang: 'તેમની ભાષા', favourite: 'મનપસંદ', delete: 'કાઢી નાખો', cancel: 'રદ કરો', listen: 'સાંભળો', sayItStep: 'બોલો', recall: 'યાદ કરો', good: 'ખૂબ સરસ!', almost: 'લગભગ — ફરી સાંભળો.', next: 'આગળ', back: 'પાછા', welcome: 'તમે કઈ ભાષા બોલો છો?', listeningFor: '“બોલો” સાંભળી રહ્યા છીએ', clearData: 'મારો ડેટા કાઢી નાખો', learnSub: 'તમારા પોતાના સંદેશાઓમાંથી પાઠ.', noPeople: 'હજુ કોઈ નથી. જેમને તમે વધુ લખો છો તેમને ઉમેરો.' },
  Arabic: { people: 'الأشخاص', learn: 'تعلّم', settings: 'الإعدادات', iSpeak: 'أنا أتكلم', theyRead: 'هم يقرؤون', sayIt: 'قُلها بلغتك.', sayItSub: 'اختر شخصًا، أو اختر اللغتين وتكلّم.', tapSpeak: 'اضغط للتحدث', listening: 'نستمع…', writing: 'نكتب رسالتك…', forPerson: 'إلى {name} · {lang}', forLang: 'باللغة {lang}', send: 'أرسل عبر واتساب', copy: 'نسخ', copied: 'تم النسخ.', details: 'التفاصيل', hideDetails: 'إخفاء التفاصيل', sayLike: 'قُلها هكذا', meaning: 'المعنى', tone: 'النبرة', hear: 'استمع', sentToday: 'أُرسلت اليوم', retry: 'حاول مرة أخرى', busy: 'بولو مشغول، نحاول مرة أخرى…', needKeyTitle: 'يحتاج بولو إلى مفتاح Gemini للترجمة.', pasteKey: 'الصق مفتاح Gemini الخاص بك', save: 'حفظ', trySample: 'أو جرّب نموذجًا', sampleBanner: 'وضع النموذج: أضف مفتاح Gemini في الإعدادات لاستخدام صوتك.', addKey: 'أضف مفتاحًا', sample: 'نموذج', addPerson: 'أضف شخصًا', name: 'الاسم', relation: 'صلة القرابة', theirLang: 'لغتهم', favourite: 'مفضّل', delete: 'حذف', cancel: 'إلغاء', listen: 'استمع', sayItStep: 'قُلها', recall: 'تذكّر', good: 'أحسنت!', almost: 'قريب جدًا — استمع مرة أخرى.', next: 'التالي', back: 'رجوع', welcome: 'ما اللغة التي تتكلمها؟', listeningFor: 'نستمع لكلمة “بولو”', clearData: 'امسح بياناتي', learnSub: 'دروس من رسائلك أنت.', noPeople: 'لا أحد بعد. أضف الأشخاص الذين تراسلهم أكثر.' },
};
// Message log strings (every card is saved: sent, copied or not sent).
Object.assign(EN, { cantListen: "This browser can't listen here. Open Bolo in Chrome or Edge to practise speaking.", noHearLearn: "We didn't catch that. Tap the mic and say it once more.", noVoiceCard: 'This device has no {lang} voice. Read the highlighted “Say it like this” line instead — it is written in your own script.', keyNotSet: 'Gemini key not set. Add your key above, or try a sample.', kindWords: 'Words', kindSentences: 'Sentences', wordsFirst: 'Lessons start with words. After you learn 12 words in a language, they move on to short sentences.', today: 'Your messages today', allMessages: 'All your messages', showAll: 'Show all', showToday: 'Show today', nothingToday: 'Nothing yet today.', st_sent: 'Sent', st_copied: 'Copied', st_draft: 'Not sent' });
Object.assign(I18N.Hindi, { cantListen: 'यह ब्राउज़र यहाँ सुन नहीं सकता। बोलकर अभ्यास के लिए बोलो को Chrome या Edge में खोलें।', noHearLearn: 'कुछ सुनाई नहीं दिया। माइक दबाकर एक बार फिर बोलिए।', noVoiceCard: 'इस डिवाइस में {lang} की आवाज़ नहीं है। ऊपर चमकती “ऐसे बोलिए” वाली लाइन पढ़िए — वह आपकी अपनी लिपि में है।', keyNotSet: 'Gemini key सेट नहीं है। ऊपर अपनी key डालें, या नमूना देखें।', kindWords: 'शब्द', kindSentences: 'वाक्य', wordsFirst: 'पाठ शब्दों से शुरू होते हैं। किसी भाषा के 12 शब्द सीखने के बाद छोटे वाक्य आते हैं।', today: 'आज के संदेश', allMessages: 'आपके सारे संदेश', showAll: 'सब दिखाएँ', showToday: 'आज के दिखाएँ', nothingToday: 'आज अभी कुछ नहीं।', st_sent: 'भेजा', st_copied: 'कॉपी किया', st_draft: 'नहीं भेजा' });
Object.assign(I18N.Urdu, { cantListen: 'یہ براؤزر یہاں سن نہیں سکتا۔ بول کر مشق کے لیے بولو کو Chrome یا Edge میں کھولیں۔', noHearLearn: 'کچھ سنائی نہیں دیا۔ مائیک دبا کر ایک بار پھر بولیے۔', noVoiceCard: 'اس ڈیوائس میں {lang} کی آواز نہیں ہے۔ اوپر نمایاں “ایسے بولیے” والی لائن پڑھیے — وہ آپ کی اپنی لکھائی میں ہے۔', keyNotSet: 'Gemini key سیٹ نہیں ہے۔ اوپر اپنی key ڈالیں، یا نمونہ دیکھیں۔', kindWords: 'الفاظ', kindSentences: 'جملے', wordsFirst: 'سبق الفاظ سے شروع ہوتے ہیں۔ کسی زبان کے 12 الفاظ سیکھنے کے بعد چھوٹے جملے آتے ہیں۔', today: 'آج کے پیغامات', allMessages: 'آپ کے سارے پیغامات', showAll: 'سب دکھائیں', showToday: 'آج کے دکھائیں', nothingToday: 'آج ابھی کچھ نہیں۔', st_sent: 'بھیجا', st_copied: 'کاپی کیا', st_draft: 'نہیں بھیجا' });
Object.assign(I18N.Telugu, { cantListen: 'ఈ బ్రౌజర్ ఇక్కడ వినలేదు. మాట్లాడి సాధన చేయడానికి బోలోను Chrome లేదా Edge లో తెరవండి.', noHearLearn: 'ఏమీ వినిపించలేదు. మైక్ నొక్కి మళ్ళీ చెప్పండి.', noVoiceCard: 'ఈ పరికరంలో {lang} గొంతు లేదు. పైన హైలైట్ చేసిన “ఇలా చెప్పండి” వాక్యం చదవండి — అది మీ లిపిలోనే ఉంది.', keyNotSet: 'Gemini key సెట్ కాలేదు. పైన మీ key పెట్టండి, లేదా నమూనా చూడండి.', kindWords: 'పదాలు', kindSentences: 'వాక్యాలు', wordsFirst: 'పాఠాలు పదాలతో మొదలవుతాయి. ఒక భాషలో 12 పదాలు నేర్చుకున్నాక చిన్న వాక్యాలు వస్తాయి.', today: 'ఈరోజు సందేశాలు', allMessages: 'మీ అన్ని సందేశాలు', showAll: 'అన్నీ చూపించు', showToday: 'ఈరోజువి చూపించు', nothingToday: 'ఈరోజు ఇంకా ఏమీ లేదు.', st_sent: 'పంపారు', st_copied: 'కాపీ చేశారు', st_draft: 'పంపలేదు' });
Object.assign(I18N.Tamil, { cantListen: 'இந்த உலாவியால் இங்கே கேட்க முடியாது. பேசிப் பயிற்சி செய்ய போலோவை Chrome அல்லது Edge இல் திறக்கவும்.', noHearLearn: 'எதுவும் கேட்கவில்லை. மைக்கை அழுத்தி மீண்டும் சொல்லுங்கள்.', noVoiceCard: 'இந்தச் சாதனத்தில் {lang} குரல் இல்லை. மேலே ஒளிரும் “இப்படிச் சொல்லுங்கள்” வரியைப் படியுங்கள் — அது உங்கள் எழுத்திலேயே உள்ளது.', keyNotSet: 'Gemini key அமைக்கப்படவில்லை. மேலே உங்கள் key-ஐச் சேர்க்கவும், அல்லது மாதிரியைப் பாருங்கள்.', kindWords: 'சொற்கள்', kindSentences: 'வாக்கியங்கள்', wordsFirst: 'பாடங்கள் சொற்களில் தொடங்கும். ஒரு மொழியில் 12 சொற்கள் கற்ற பிறகு சிறிய வாக்கியங்கள் வரும்.', today: 'இன்றைய செய்திகள்', allMessages: 'உங்கள் எல்லா செய்திகளும்', showAll: 'எல்லாம் காட்டு', showToday: 'இன்றையவை காட்டு', nothingToday: 'இன்று இன்னும் எதுவும் இல்லை.', st_sent: 'அனுப்பியது', st_copied: 'நகலெடுத்தது', st_draft: 'அனுப்பவில்லை' });
function t(key, vars = {}) {
  const s = (I18N[state.userLang] && I18N[state.userLang][key]) || EN[key] || key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}
// For spoken replies: her language if we have that string, else English (so the right voice reads it).
const tl = (key, vars) => ({ text: t(key, vars), lang: I18N[state.userLang] && I18N[state.userLang][key] ? state.userLang : 'English' });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (id) => document.getElementById(id);
const code = (lang) => (LANGS[lang] || LANGS.English).code;

// ---------- State ----------
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('bolo.' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bolo.' + k, JSON.stringify(v)); } catch { /* storage blocked: keep in memory */ } },
};
const clone = (o) => JSON.parse(JSON.stringify(o));
const state = {
  userLang: store.get('userLang', null), toLang: store.get('toLang', 'English'),
  real: { people: store.get('people', []), sent: store.get('sent', []), lessons: store.get('lessons', {}), counters: store.get('counters', {}) },
  sample: store.get('sampleMode', false), sampleData: null, userKey: store.get('geminiKey', ''), serverKey: false, statusLoaded: false,
  selected: null, current: null, screen: 'bolo', lesson: null, pending: null, retryFn: null,
};
if (state.userLang && !LANGS[state.userLang]) state.userLang = null;
if (!LANGS[state.toLang]) state.toLang = 'English';
state.real.people.forEach((p) => { if (!TONES.includes(p.respect)) p.respect = 'respectful'; });
function sampleSeed() { const s = clone(SAMPLES); return { people: s.people, sent: s.sent, lessons: s.lessons, counters: {} }; }
if (state.sample) state.sampleData = sampleSeed();
const data = () => (state.sample ? state.sampleData : state.real);
function save() {
  store.set('userLang', state.userLang); store.set('toLang', state.toLang); store.set('sampleMode', state.sample);
  ['people', 'sent', 'lessons', 'counters'].forEach((k) => store.set(k, state.real[k]));
}
const hasKey = () => state.serverKey || !!state.userKey;
const needKey = () => state.statusLoaded && !hasKey() && !state.sample;
const personById = (id) => data().people.find((p) => p.id === id);
const selectedPerson = () => personById(state.selected) || null;
const tone = () => (selectedPerson() ? selectedPerson().respect : 'respectful');
const sortedPeople = () => [...data().people].sort((a, b) => (b.favourite ? 1 : 0) - (a.favourite ? 1 : 0) || (b.lastUsed || 0) - (a.lastUsed || 0));
const simple = (s) => String(s || '').toLowerCase().replace(/^(ms|mr|mrs|dr|miss)\.?\s+/, '').replace(/[^\p{L}\p{N} ]/gu, '').trim();
function matchPerson(name) {
  const g = simple(name); if (g.length < 2) return null;
  return data().people.find((p) => simple(p.name) === g) || data().people.find((p) => { const n = simple(p.name); return n.length > 2 && (n.includes(g) || g.includes(n)); }) || null;
}
function selectPerson(p) {
  state.selected = p ? p.id : null;
  if (p) state.toLang = p.lang;
  save(); renderLangbar(); renderChips();
}

// ---------- Screens + labels ----------
function show(name) {
  if (Rec.active) { Rec.cancel(); Mic.voice = false; Standby.release(); }
  state.screen = name;
  document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== 'screen-' + name; });
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.go === name || (name === 'lesson' && b.dataset.go === 'learn')));
  ({ bolo: renderBolo, people: renderPeople, learn: renderLearn, lesson: renderLesson, settings: renderSettings })[name]?.();
  window.scrollTo(0, 0);
}
const isDesktop = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
function applyLang() {
  const l = state.userLang || 'English';
  document.documentElement.lang = code(l);
  document.documentElement.dir = RTL.has(l) ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll('[data-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.aria)));
  $('micLabel').innerHTML = esc(t('tapSpeak')) + (isDesktop() ? ' · <kbd>Space</kbd>' : '');
  $('pTone').innerHTML = TONES.map((x) => `<option value="${x}">${esc(t(x))}</option>`).join('');
  renderStandby();
}
function setMsg(el, text, ok = false) { el.hidden = !text; el.textContent = text || ''; el.classList.toggle('ok', ok); }
const langOptions = (sel) => Object.keys(LANGS).map((l) => `<option value="${l}" ${l === sel ? 'selected' : ''}>${l}</option>`).join('');
const AV = ['#F3E1C7', '#DCE8E6', '#EBDCE2', '#E0E4EF', '#E9E3D0', '#E4DDF0'];
const avatar = (name) => { let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return `<span class="avatar" style="background:${AV[h % AV.length]}">${esc((name.replace(/^(ms|mr|mrs|dr|miss)\.?\s+/i, '')[0] || '?').toUpperCase())}</span>`; };
const star = '<svg class="star" aria-hidden="true"><use href="#i-star"/></svg>';
function renderLangbar() { $('fromLang').innerHTML = langOptions(state.userLang); $('toLang').innerHTML = langOptions(state.toLang); }
function renderChips() {
  $('chips').innerHTML = sortedPeople().map((p) => `<button class="chip ${p.id === state.selected ? 'on' : ''}" data-chip="${esc(p.id)}" aria-pressed="${p.id === state.selected}">${avatar(p.name)}${esc(p.name)}${p.favourite ? star : ''}</button>`).join('') +
    `<button class="chip add" data-add aria-label="${esc(t('addPerson'))}">+</button>`;
}
function renderBolo() {
  renderLangbar(); renderChips(); renderSent();
  $('keyCard').hidden = !needKey();
  $('sampleBanner').hidden = !state.sample;
  const showing = !!state.current && !$('result').hidden;
  $('idle').hidden = showing || !$('live').hidden;
  $('mic').disabled = false; $('mic').classList.remove('rec');
}

// ---------- Silence detection (to stop by itself after she finishes, hands-free) ----------
function SilenceDetector(rate) {
  const frameLen = Math.round(rate * 0.05);
  let sum = 0, n = 0, frame = 0, noise = 0, floor = 0, spoke = false, silent = 0;
  function onFrame(rms) {
    if (frame < 6) { noise += rms; if (frame === 5) floor = noise / 6; }
    if (rms > Math.max(0.012, floor * 3) && frame >= 6) { spoke = true; silent = 0; } else if (spoke) silent++;
    frame++;
  }
  return {
    get spoke() { return spoke; }, get silentSec() { return silent * 0.05; },
    push(buf) { for (let i = 0; i < buf.length; i++) { sum += buf[i] * buf[i]; if (++n === frameLen) { onFrame(Math.sqrt(sum / n)); sum = 0; n = 0; } } },
  };
}

// ---------- WAV encoder (16 kHz mono PCM), used only when there is no usable transcript ----------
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

// ---------- Recorder: mic + voice-level ring + live transcript (auto-restarted) ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const MAX_SECONDS = 180;
const join = (a, b) => (a + ' ' + b).trim();
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const Rec = {
  active: false, s: null,
  async start(lang, ui) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1);
    const s = this.s = { stream, ctx, src, proc, ui, chunks: [], det: SilenceDetector(ctx.sampleRate), t0: performance.now(), base: '', words: '', rec: null };
    proc.onaudioprocess = (e) => {
      const d = new Float32Array(e.inputBuffer.getChannelData(0)); s.chunks.push(d); s.det.push(d);
      let sq = 0; for (let i = 0; i < d.length; i += 4) sq += d[i] * d[i];
      ui.onLevel(Math.min(1, Math.sqrt(sq / (d.length / 4)) * 9));
      if (ui.autoStop && this.active) {
        if (s.det.spoke && s.det.silentSec >= 2.5) ui.onLimit();
        else if (!s.det.spoke && (performance.now() - s.t0) / 1000 > 7) ui.onIdle();
      }
    };
    src.connect(proc); proc.connect(ctx.destination);
    this.active = true;
    if (SR) this.startRecognition(lang);
    s.timer = setInterval(() => { const sec = (performance.now() - s.t0) / 1000; ui.info.textContent = `● ${fmt(sec)}`; if (sec >= MAX_SECONDS) ui.onLimit(); }, 250);
  },
  // Chrome ends recognition sessions on its own: restart while still recording and keep the earlier text.
  startRecognition(lang) {
    const s = this.s, r = new SR();
    r.lang = lang; r.continuous = true; r.interimResults = true;
    let sessionText = '';
    r.onresult = (e) => {
      let all = '', fin = '';
      for (const x of e.results) { all += x[0].transcript + ' '; if (x.isFinal) fin += x[0].transcript + ' '; }
      sessionText = all.trim(); s.words = join(s.base, sessionText);
      s.ui.onText(s.words, join(s.base, fin.trim()), !!(e.results[e.resultIndex] && e.results[e.resultIndex].isFinal));
    };
    r.onerror = (e) => { if (['language-not-supported', 'not-allowed', 'service-not-allowed'].includes(e.error)) { s.srDead = true; s.ui.onSrError(e.error); } };
    r.onend = () => { s.base = join(s.base, sessionText); sessionText = ''; if (this.active && s.rec === r && !s.srDead) { try { r.start(); } catch { /* already running */ } } else s.recEnded?.(); };
    s.rec = r; try { r.start(); } catch { /* ignore */ }
  },
  teardown() {
    const s = this.s; this.active = false; clearInterval(s.timer); s.ui.onLevel(0);
    s.proc.onaudioprocess = null; s.src.disconnect(); s.proc.disconnect();
    s.stream.getTracks().forEach((x) => x.stop()); s.ctx.close().catch(() => {});
  },
  cancel() { if (!this.s) return; this.teardown(); try { this.s.rec?.abort(); } catch { /* ignore */ } this.s = null; },
  async stop() {
    const s = this.s; this.teardown();
    if (s.rec) await new Promise((res) => { s.recEnded = res; try { s.rec.stop(); } catch { res(); } setTimeout(res, 900); });
    const total = s.chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(total);
    let o = 0; for (const c of s.chunks) { all.set(c, o); o += c.length; }
    this.s = null;
    return { audio: () => toBase64(encodeWav(downsample(all, s.ctx.sampleRate))), seconds: total / s.ctx.sampleRate, spoke: s.det.spoke, transcript: s.words.trim() };
  },
};

// ---------- Live translation (text only, at most one call per 1.5 s) ----------
const Live = {
  seq: 0, last: 0, timer: null, pending: '',
  request(text) {
    if (!hasKey() || state.sample || !text) return;
    this.pending = text; if (this.timer) return;
    this.timer = setTimeout(() => this.fire(), Math.max(0, 1500 - (Date.now() - this.last)));
  },
  async fire() {
    this.timer = null; this.last = Date.now();
    const my = ++this.seq;
    try {
      const r = await api('/api/translate-live', { text: this.pending, fromLang: state.userLang, toLang: state.toLang, tone: tone() });
      if (my === this.seq && Rec.active) { $('liveTr').hidden = false; $('liveTr').textContent = r.translation; $('liveTr').lang = code(state.toLang); }
    } catch { /* best effort: the final card still comes from /api/compose */ }
  },
  reset() { clearTimeout(this.timer); this.timer = null; this.seq++; this.pending = ''; },
};

// ---------- Mic (composer) ----------
const Mic = { busy: false, wantStop: false, voice: false };
function startStage() {
  if (!(Mic.voice && state.current)) { $('result').hidden = true; }
  $('idle').hidden = true; $('live').hidden = false; $('live').textContent = '…'; $('live').lang = code(state.userLang);
  $('liveTr').hidden = true; $('liveTr').textContent = ''; Live.reset(); setBusy(null);
  setMsg($('liveNote'), SR ? '' : t('noLive', { lang: state.userLang }));
}
function restoreIdle() { $('live').hidden = true; $('liveTr').hidden = true; $('liveNote').hidden = true; if (!state.current || $('result').hidden) $('idle').hidden = false; }
function showKeyNotSet() {
  $('keyCard').hidden = false; setBusy(t('keyNotSet'));
  $('keyCard').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
async function micStart(opts = {}) {
  if (Rec.active || Mic.busy || state.screen !== 'bolo') return;
  if (needKey() && !opts.voice) return showKeyNotSet(); // "key not set", instead of recording something we can't translate
  Mic.busy = true; Mic.voice = !!opts.voice;
  startStage();
  Standby.hold(); await new Promise((r) => setTimeout(r, 150)); // let the standby recognizer let go of the mic
  try {
    await Rec.start(LANGS[state.userLang || 'English'].sr, {
      info: $('recInfo'), autoStop: Mic.voice,
      onText: (full, fin, newFinal) => { $('live').textContent = full || '…'; if (newFinal) Live.request(fin); },
      onSrError: () => setMsg($('liveNote'), t('noLive', { lang: state.userLang })),
      onLevel: (v) => $('ring').style.setProperty('--level', v.toFixed(2)),
      onLimit: () => micStop(), onIdle: () => micAbandon(),
    });
    $('mic').classList.add('rec'); $('micLabel').textContent = t('listening');
    if (Mic.voice) $('ring').parentElement.classList.add('awake');
  } catch {
    const wasVoice = Mic.voice;
    Mic.busy = false; Mic.wantStop = false; Mic.voice = false; Standby.release(); restoreIdle();
    if (state.sample && !wasVoice) return composeFrom(null); // no mic: still show the sample
    return say(t('noMic'));
  }
  Mic.busy = false;
  if (Mic.wantStop) { Mic.wantStop = false; micStop(); }
}
async function micStop() {
  if (Mic.busy) { Mic.wantStop = true; return; }
  if (!Rec.active) return;
  const voice = Mic.voice;
  $('mic').classList.remove('rec'); $('mic').disabled = true; $('recInfo').textContent = ''; $('ring').parentElement.classList.remove('awake');
  Live.reset();
  const r = await Rec.stop();
  try {
    if (!r.spoke || r.seconds < 0.8) { restoreIdle(); return say(t('noHear')); }
    $('micLabel').textContent = t('writing');
    await (voice ? handleVoice(r) : composeFrom(r));
  } finally { $('mic').disabled = false; applyMicLabel(); Mic.voice = false; Standby.release(); }
}
function micAbandon() {
  if (!Rec.active) return;
  Rec.cancel(); Live.reset(); Mic.voice = false;
  $('mic').classList.remove('rec'); $('ring').parentElement.classList.remove('awake'); $('recInfo').textContent = ''; applyMicLabel();
  restoreIdle(); Standby.release();
}
const applyMicLabel = () => { $('micLabel').innerHTML = esc(t('tapSpeak')) + (isDesktop() ? ' · <kbd>Space</kbd>' : ''); };

// ---------- Server calls ----------
async function api(path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.userKey) headers['X-Gemini-Key'] = state.userKey; // her own key: kept in this browser, sent only to Bolo's server
  const r = await fetch(path, { method: 'POST', headers, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({ code: 'busy' }));
  if (!r.ok || d.error) throw Object.assign(new Error(d.error || 'busy'), { code: d.code || 'busy' });
  return d;
}
const errText = (e) => ({ rate: t('slowDown'), key: t('keyBad'), nokey: t('needKeyShort'), daily: e.message }[e.code] || t('busyFail'));
function setBusy(text, retryFn) {
  $('busyBox').hidden = !text; $('busyText').textContent = text || '';
  state.retryFn = retryFn || null; $('retryBtn').hidden = !retryFn;
}

// ---------- Compose: text first, audio only if there is no usable transcript ----------
const usable = (s) => (s || '').replace(/\s+/g, ' ').trim().length >= 4;
function sampleResult() { const r = SAMPLES.results[state.toLang] || SAMPLES.results.English; return { ...r, sampleLang: SAMPLES.results[state.toLang] ? state.toLang : 'English' }; }
async function composeFrom(rec, text) {
  const words = text || (rec && rec.transcript) || '';
  if (state.sample) { const res = sampleResult(); return showResult(res, res.sampleLang, true); }
  if (!hasKey()) { restoreIdle(); return showKeyNotSet(); }
  const p = selectedPerson();
  const body = { userLang: state.userLang, toLang: state.toLang, tone: tone(), contact: p ? { name: p.name, relationship: p.relationship } : null,
    people: data().people.map((x) => ({ name: x.name, relationship: x.relationship, lang: x.lang, respect: x.respect })) };
  // Send the recording (Gemini hears names and mixed languages well) plus the live transcript as a hint.
  if (usable(words)) body.text = words;
  if (rec) body.audio = rec.audio();
  if (!body.text && !body.audio) return say(t('noHear'));
  const slow = setTimeout(() => { $('micLabel').textContent = t('busy'); }, 8000); // calm note while the server retries
  try {
    const res = await api('/api/compose', body);
    const g = res.contactGuess && matchPerson(res.contactGuess);
    if (g && (!p || g.id !== p.id)) selectPerson(g);
    // She named someone else and their language ("my sabziwala, he only speaks English"): follow her, not the selected person.
    if (res.lineLang && LANGS[res.lineLang] && res.lineLang !== state.toLang) {
      if (!g || g.lang !== res.lineLang) state.selected = null;
      state.toLang = res.lineLang; save(); renderLangbar(); renderChips();
    }
    state.recipient = selectedPerson() ? '' : res.recipient || '';
    showResult(res, state.toLang, false);
  } catch (e) {
    restoreIdle(); setBusy(errText(e), e.code === 'key' || e.code === 'daily' ? null : () => { setBusy(null); $('live').hidden = false; composeFrom(rec, words).catch(() => {}); });
  } finally { clearTimeout(slow); }
}
// Every card Bolo writes goes into her message log at once (status "draft" = not sent), whether or not she sends it.
function showResult(res, toLang, sample) {
  const p = selectedPerson(), d = data();
  const entry = { id: 'm' + Date.now(), personId: p ? p.id : null, personName: p ? p.name : state.recipient || '', lang: toLang, text: res.line, say: res.sayItLikeThis || '',
    meaning: res.meaningBack || '', note: res.respectNote || '', youSaid: res.messageOnly || res.youSaid || '', status: 'draft', at: Date.now() };
  d.sent.push(entry); if (d.sent.length > 500) d.sent.splice(0, d.sent.length - 500);
  d.counters[toLang] = (d.counters[toLang] || 0) + 1; // every message she writes counts towards a lesson, sent or not
  if (d.counters[toLang] >= 5 && hasKey() && !state.sample) { d.counters[toLang] = 0; makeLesson(toLang, true); }
  save();
  state.current = { res, person: p, toLang, sample, msgId: entry.id, recipient: p ? '' : state.recipient || '' };
  state.recipient = '';
  renderResult(); renderSent();
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') { // Bolo is in a background tab
    try { const n = new Notification('Bolo', { body: res.line, tag: 'bolo' }); n.onclick = () => { window.focus(); n.close(); }; } catch { /* ignore */ }
  }
}
// WhatsApp needs the country code: a 10-digit number saved without it gets 91 (India); a leading 0 is dropped.
function waNumber(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = '91' + d;
  return d;
}
function renderResult() {
  const { res, person, toLang, sample, recipient } = state.current;
  $('idle').hidden = true; $('live').hidden = true; $('liveTr').hidden = true; $('liveNote').hidden = true; setBusy(null);
  $('resSample').hidden = !sample;
  $('resFor').textContent = person || recipient ? t('forPerson', { name: person ? person.name : recipient, lang: toLang }) : t('forLang', { lang: toLang });
  $('resLine').textContent = res.line; $('resLine').lang = code(toLang);
  $('resSay').textContent = res.sayItLikeThis || ''; $('resSay').lang = code(state.userLang); $('resSay').parentElement.hidden = !(res.sayItLikeThis || '').trim();
  $('resMeaning').textContent = res.meaningBack || ''; $('resMeaning').lang = code(state.userLang);
  $('resNote').textContent = res.respectNote || '';
  $('details').hidden = true; $('detailsBtn').textContent = t('details'); $('detailsBtn').setAttribute('aria-expanded', 'false');
  const num = waNumber(person && person.phone);
  $('waBtn').href = `https://wa.me/${num}?text=${encodeURIComponent(res.line)}`; $('waBtn').classList.remove('pulse');
  setMsg($('resMsg'), '');
  $('result').hidden = false;
  $('result').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
// Sent or copied: update its log entry, count it towards a lesson (once), and after sending clear the composer.
const used = (m) => m.status !== 'draft'; // old/sample entries have no status: they were sent
function markUsed(status) {
  const c = state.current; if (!c) return;
  const d = data(), p = c.person && personById(c.person.id), m = d.sent.find((x) => x.id === c.msgId);
  if (m && (status === 'sent' || m.status !== 'sent')) { m.status = status; m.at = Date.now(); }
  if (p) p.lastUsed = Date.now();
  save();
  if (status !== 'sent') { renderSent(); return; }
  state.current = null; $('result').hidden = true; restoreIdle(); renderSent(); renderChips();
  say(t('sentTo', { name: p ? p.name : c.toLang }), { silent: true });
}
const markSent = () => markUsed('sent');
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
function renderSent() {
  const all = data().sent.slice().sort((a, b) => b.at - a.at);
  const list = state.showAll ? all.slice(0, 200) : all.filter((m) => sameDay(m.at, Date.now())).slice(0, 20);
  $('sentH').textContent = t(state.showAll ? 'allMessages' : 'today');
  $('sentToggle').textContent = t(state.showAll ? 'showToday' : 'showAll'); $('sentToggle').hidden = !all.length;
  const when = (at) => (state.showAll && !sameDay(at, Date.now()) ? new Date(at).toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' : '') + new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  $('sentList').innerHTML = list.length ? list.map((m) => { const st = m.status || 'sent'; return `<li><button data-sent="${esc(m.id)}"><span class="who">${esc(m.personName || m.lang)}</span>
    <span class="first" dir="auto" lang="${code(m.lang)}">${esc(m.text)}</span><span class="status ${st}">${esc(t('st_' + st))}</span><span class="time">${esc(when(m.at))}</span></button></li>`; }).join('')
    : `<li class="soft-note">${esc(t('nothingToday'))}</li>`;
}
function reopenSent(id) {
  const m = data().sent.find((x) => x.id === id); if (!m) return;
  const p = m.personId && personById(m.personId);
  state.selected = p ? p.id : state.selected; state.toLang = m.lang; renderLangbar(); renderChips();
  state.current = { res: { line: m.text, sayItLikeThis: m.say || '', meaningBack: m.meaning || '', respectNote: m.note || '' }, person: p || null, toLang: m.lang, sample: state.sample, msgId: m.id };
  renderResult();
}

// ---------- Hear it (TTS) ----------
let voices = [];
const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
function voiceFor(lang) {
  const L = LANGS[lang] || LANGS.English, loc = L.sr.toLowerCase(), n = (v) => v.lang.replace('_', '-').toLowerCase();
  return voices.find((v) => n(v) === loc) || voices.find((v) => n(v).split('-')[0] === L.code);
}
async function speakIn(text, lang, rate = 0.8) {
  if (!voices.length) { loadVoices(); if (!voices.length) await new Promise((r) => setTimeout(r, 400)); loadVoices(); }
  const v = window.speechSynthesis && voiceFor(lang);
  if (!v) return false;
  talk(text, v, rate); return true;
}
// Every utterance pauses standby listening so Bolo never hears (and wakes) itself.
function talk(text, voice, rate = 0.95, onEnd) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = rate;
  let done = false; const finish = () => { if (done) return; done = true; clearTimeout(guard); Standby.release(); onEnd && onEnd(); };
  const guard = setTimeout(finish, 2500 + text.length * 120);
  u.onend = finish; u.onerror = finish;
  Standby.hold(); speechSynthesis.speak(u);
}
// Bolo's reply: shown in the aria-live strip, spoken aloud when a voice exists (silent: shown only).
function say(text, { lang, listen = false, then, silent = false } = {}) {
  const box = $('boloSays'); box.hidden = !text; box.textContent = text || ''; box.lang = code(lang || state.userLang);
  loadVoices();
  const v = !silent && text && window.speechSynthesis && voiceFor(lang || state.userLang);
  const after = () => { if (then) then(); if (listen) listenAgain(); };
  if (v) talk(text, v, 0.95, after);
  else if (listen || then) { Standby.hold(); setTimeout(() => { Standby.release(); after(); }, 1400); }
}
const sayKey = (key, vars, opts = {}) => { const x = tl(key, vars); say(x.text, { ...opts, lang: x.lang }); };
function listenAgain() { chime(); setTimeout(() => micStart({ voice: true }), 380); }

// ---------- People ----------
function renderPeople() {
  const list = sortedPeople();
  $('peopleList').innerHTML = list.length ? list.map((p) => `<button class="row" data-person="${esc(p.id)}">${avatar(p.name)}<span class="grow"><b>${esc(p.name)}</b>${p.favourite ? ' ' + star : ''}
    <span class="meta" style="display:block">${esc(p.relationship)} · ${esc(p.lang)} · ${esc(t(p.respect))}${p.phone ? ' · +' + esc(p.phone) : ''}</span></span></button>`).join('')
    : `<p class="empty">${esc(t('noPeople'))}</p>`;
}
function openSheet(p, preset = {}) {
  $('pId').value = p ? p.id : ''; $('pName').value = p ? p.name : preset.name || ''; $('pRel').value = p ? p.relationship : preset.relationship || '';
  $('pLang').innerHTML = langOptions(p ? p.lang : preset.lang || state.toLang); $('pTone').value = p ? p.respect : 'respectful';
  $('pPhone').value = p ? p.phone || '' : ''; $('pFav').checked = !!(p && p.favourite);
  $('formTitle').textContent = t(p ? 'editPerson' : 'addPerson'); $('pDelete').hidden = !p;
  const hist = p ? data().sent.filter((m) => m.personId === p.id).sort((a, b) => b.at - a.at).slice(0, 10) : [];
  $('pHistory').innerHTML = hist.length ? `<p class="label">${esc(t('messages'))}</p><ul>${hist.map((m) => `<li dir="auto" lang="${code(m.lang)}">${esc(m.text)}<br><span class="status ${m.status || 'sent'}">${esc(t('st_' + (m.status || 'sent')))}</span> <span class="soft-note">${esc(new Date(m.at).toLocaleString())}</span></li>`).join('')}</ul>` : '';
  $('personSheet').hidden = false; $('pName').focus();
}
function addPerson(np) {
  const d = data(), same = d.people.find((x) => simple(x.name) === simple(np.name));
  if (same) { Object.assign(same, { ...np, id: same.id, favourite: same.favourite || np.favourite }); return same; }
  const p = { id: 'p' + Date.now() + Math.floor(Math.random() * 1000), phone: '', favourite: false, lastUsed: Date.now(), ...np };
  d.people.push(p); return p;
}
function refreshPeople() { renderChips(); if (state.screen === 'people') renderPeople(); }

// ---------- Learn ----------
const DAY = 86400000, REVIEW = [1, 3, 7]; // days until review after each successful stage
const isLearned = (ph) => (ph.correct || 0) >= 2;
const isDue = (ph) => isLearned(ph) && ph.due && ph.due <= Date.now();
function allLessons() { return Object.values(data().lessons).flat().sort((a, b) => b.createdAt - a.createdAt); }
function ringSvg(done, total) {
  const r = 22, c = 2 * Math.PI * r, off = c * (1 - (total ? done / total : 0));
  return `<svg class="ring-svg" viewBox="0 0 56 56" aria-hidden="true"><circle class="bg" cx="28" cy="28" r="${r}" fill="none" stroke-width="6"/><circle class="fg" cx="28" cy="28" r="${r}" fill="none" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg>`;
}
function renderLearn() {
  const lessons = allLessons();
  $('lessonList').innerHTML = lessons.length ? lessons.map((l) => {
    const done = l.phrases.filter(isLearned).length, due = l.phrases.filter(isDue).length;
    return `<button class="card lesson-card" data-lesson="${esc(l.id)}">${ringSvg(done, l.phrases.length)}<span><span class="t" dir="auto">${esc(l.title)}</span>
      <span class="meta" style="display:block">${esc(l.lang)} · ${esc(t(l.kind === 'sentences' ? 'kindSentences' : 'kindWords'))} · ${esc(t('learnedOf', { a: done, b: l.phrases.length }))}</span>${due ? `<span class="due">${esc(t('toReview', { n: due }))}</span>` : ''}</span></button>`;
  }).join('') + `<p class="soft-note">${esc(t('wordsFirst'))}</p>` : `<p class="empty">${esc(t('learnEmpty'))}</p>`;
  const langs = [...new Set(data().sent.map((m) => m.lang))].filter((l) => data().sent.filter((m) => m.lang === l).length >= 3);
  $('makeLessons').innerHTML = hasKey() && !state.sample ? langs.map((l) => `<button class="btn" data-make="${esc(l)}">${esc(t('makeLesson', { lang: l }))}</button>`).join('') : '';
}
async function makeLesson(lang, auto = false) {
  const messages = data().sent.filter((m) => m.lang === lang).slice(-20).map((m) => m.text);
  const prior = data().lessons[lang] || [];
  const wordsLearned = prior.filter((l) => l.kind !== 'sentences').flatMap((l) => l.phrases).filter(isLearned).length;
  const kind = wordsLearned >= 12 ? 'sentences' : 'words', known = prior.flatMap((l) => l.phrases.map((x) => x.text));
  if (!messages.length) return sayKey('noMessage');
  if (!auto) setMsg($('learnMsg'), t('making'), true);
  try {
    const r = await api('/api/lesson', { lang, userLang: state.userLang, messages, kind, known });
    const d = data(); (d.lessons[lang] = d.lessons[lang] || []).push({ id: 'l' + Date.now(), lang, kind, title: r.title, createdAt: Date.now(),
      phrases: r.phrases.map((p) => ({ text: p.text, say: p.sayItLikeThis, meaning: p.meaning, correct: 0, stage: 0, due: 0 })) });
    save(); setMsg($('learnMsg'), ''); sayKey('lessonReady', {}, { silent: auto && Mic.voice });
    if (state.screen === 'learn') renderLearn();
  } catch (e) { setMsg($('learnMsg'), errText(e)); }
}
function openLesson(id) {
  const l = allLessons().find((x) => x.id === id); if (!l) return;
  const first = l.phrases.findIndex((p) => isDue(p) || !isLearned(p));
  state.lesson = { id, idx: Math.max(0, first), step: 'listen', answered: false };
  show('lesson');
}
const curLesson = () => state.lesson && allLessons().find((x) => x.id === state.lesson.id);
function renderLesson() {
  const l = curLesson(); if (!l) return show('learn');
  const ph = l.phrases[state.lesson.idx], step = state.lesson.step, hide = step === 'recall' && !state.lesson.answered;
  $('lsTitle').textContent = l.title; $('lsCount').textContent = t('of', { a: state.lesson.idx + 1, b: l.phrases.length }) + (isLearned(ph) ? ' · ' + t('learned') : '');
  document.querySelectorAll('.step').forEach((b) => { b.classList.toggle('on', b.dataset.step === step); b.setAttribute('aria-selected', String(b.dataset.step === step)); });
  $('lsPrompt').textContent = step === 'recall' ? t('recallPrompt', { lang: l.lang }) : '';
  $('lsText').textContent = hide ? '' : ph.text; $('lsText').lang = code(l.lang);
  $('lsSay').textContent = hide ? '' : ph.say || ''; $('lsSay').lang = code(state.userLang);
  $('lsMeaning').textContent = ph.meaning || ''; $('lsMeaning').lang = code(state.userLang);
  $('lsHeard').textContent = ''; $('lsFeedback').textContent = ''; $('lsFeedback').className = 'feedback';
  $('lsMicLabel').textContent = t(step === 'recall' ? 'recall' : 'sayItStep');
}
const normText = (s) => String(s || '').normalize('NFC').toLowerCase().replace(/[\p{P}\p{S}]/gu, '').replace(/\s+/g, ' ').trim();
function similarity(a, b) {
  a = normText(a); b = normText(b);
  if (!a || !b) return 0; if (a === b || a.includes(b)) return 1;
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[m][n] / Math.max(m, n);
}
// One short listen in the phrase's own language: browser speech recognition only, no Gemini call, no waiting.
function listenOnce(lang) {
  return new Promise((resolve) => {
    if (!SR) return resolve(null);
    Standby.hold();
    setTimeout(() => {
      const r = new SR(); let best = '', done = false, failed = '';
      // resolve: the words heard; '' = heard nothing; null = this browser can't listen (e.g. Brave blocks the speech service)
      const end = () => { if (done) return; done = true; Standby.release(); resolve(failed ? null : best); };
      r.lang = LANGS[lang].sr; r.interimResults = true; r.continuous = false;
      r.onresult = (e) => { best = Array.from(e.results).map((x) => x[0].transcript).join(' '); $('lsHeard').textContent = best; };
      r.onerror = (e) => { if (!['no-speech', 'aborted'].includes(e.error)) failed = e.error; }; r.onend = end;
      try { r.start(); } catch { end(); }
      setTimeout(() => { try { r.stop(); } catch { end(); } }, 8000);
    }, 150);
  });
}
async function lessonTry() {
  const l = curLesson(), ls = state.lesson, ph = l.phrases[ls.idx];
  if (ls.step === 'listen') { ls.step = 'say'; renderLesson(); }
  $('lsMic').disabled = true; $('lsMicLabel').textContent = t('listening');
  const heard = await listenOnce(l.lang);
  $('lsMic').disabled = false; $('lsMicLabel').textContent = t(ls.step === 'recall' ? 'recall' : 'sayItStep');
  const fb = $('lsFeedback');
  if (heard === null) { fb.textContent = t('cantListen'); fb.className = 'feedback almost'; return; }
  if (!heard.trim()) { fb.textContent = t('noHearLearn'); fb.className = 'feedback almost'; return; } // silence is not a wrong answer
  const score = similarity(heard, ph.text);
  if (score >= 0.8) {
    fb.textContent = t('good'); fb.className = 'feedback good';
    const wasLearned = isLearned(ph);
    ph.correct = (ph.correct || 0) + 1;
    if (!wasLearned && isLearned(ph)) { ph.stage = 1; ph.due = Date.now() + REVIEW[0] * DAY; }
    else if (wasLearned && ph.due && ph.due <= Date.now()) { ph.stage = (ph.stage || 1) + 1; ph.due = ph.stage <= REVIEW.length ? Date.now() + REVIEW[ph.stage - 1] * DAY : 0; }
    save();
    if (ls.step === 'recall') { ls.answered = true; $('lsText').textContent = ph.text; $('lsSay').textContent = ph.say || ''; }
    else setTimeout(() => { if (state.lesson === ls && ls.step === 'say') { ls.step = 'recall'; ls.answered = false; renderLesson(); speakMeaning(ph); } }, 1200);
  } else { fb.textContent = t(score >= 0.55 ? 'almost' : 'again'); fb.className = 'feedback ' + (score >= 0.55 ? 'almost' : 'again'); }
}
// Recall: Bolo says the meaning in her language; she answers in the target language.
function speakMeaning(ph) { if (ph.meaning) speakIn(ph.meaning, state.userLang, 0.9); }
async function lessonListen() {
  const l = curLesson(), ph = l.phrases[state.lesson.idx];
  if (!(await speakIn(ph.text, l.lang, 0.8))) { $('lsFeedback').textContent = t('noVoice', { lang: l.lang }); $('lsFeedback').className = 'feedback almost'; }
}
function lessonNext() {
  const l = curLesson(); if (!l) return;
  if (state.lesson.idx + 1 >= l.phrases.length) { show('learn'); return; }
  state.lesson = { ...state.lesson, idx: state.lesson.idx + 1, step: 'listen', answered: false }; renderLesson();
}

// ---------- Settings + keys ----------
function renderSettings() {
  $('setLang').innerHTML = langOptions(state.userLang);
  $('wakeToggle').setAttribute('aria-checked', String(Standby.on));
  $('keySettings').hidden = state.serverKey; // live link: the server has the key, so visitors never see key settings
  $('keyStatus').textContent = state.serverKey ? t('serverKey') : state.userKey ? t('keySaved') : t('noKeyYet');
  $('setKeyRemove').hidden = !state.userKey; $('setKey').value = '';
  $('stModel').textContent = state.model ? `Gemini: ${state.model}` : '';
}
async function saveKey(raw, msgEl) {
  const k = String(raw || '').trim();
  if (!/^[A-Za-z0-9_\-.]{20,200}$/.test(k)) return setMsg(msgEl, t('keyBad'));
  setMsg(msgEl, t('checking'), true);
  try {
    const r = await fetch('/api/translate-live', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Gemini-Key': k }, body: JSON.stringify({ text: 'hello', fromLang: 'English', toLang: 'Hindi' }) });
    const d = await r.json().catch(() => ({}));
    if (d.code === 'key') return setMsg(msgEl, t('keyBad'));
  } catch { /* offline or busy: save anyway, it is checked on first use */ }
  state.userKey = k; store.set('geminiKey', k); state.sample = false; save();
  setMsg(msgEl, t('keyOk'), true); $('keyCard').hidden = true; $('sampleBanner').hidden = true; setBusy(null);
  if (state.screen === 'bolo') renderBolo(); if (state.screen === 'settings') renderSettings();
}
function enterSample() { setBusy(null); state.sample = true; state.sampleData = sampleSeed(); state.selected = null; state.current = null; save(); $('result').hidden = true; renderBolo(); }
function leaveSample() { state.sample = false; state.sampleData = null; state.selected = null; state.current = null; save(); $('result').hidden = true; show('bolo'); if (needKey()) $('keyInput').focus(); }

// ---------- Hands-free: the wake chime ----------
let chimeCtx = null;
function chime() {
  try {
    chimeCtx = chimeCtx || new (window.AudioContext || window.webkitAudioContext)(); chimeCtx.resume();
    const now = chimeCtx.currentTime;
    [[660, 0], [880, 0.14]].forEach(([f, d]) => {
      const o = chimeCtx.createOscillator(), g = chimeCtx.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + d); g.gain.exponentialRampToValueAtTime(0.16, now + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.22);
      o.connect(g).connect(chimeCtx.destination); o.start(now + d); o.stop(now + d + 0.25);
    });
  } catch { /* no audio output: the screen still says Listening… */ }
}

// ---------- Hands-free: standby listening for "Bolo" ----------
const WAKE_WORDS = new Set(['bolo', 'bollo', 'bolu', 'बोलो', 'బోలో', 'போலோ', 'بولو', 'বোলো', 'ಬೋಲೋ', 'ബോലോ', 'બોલો', 'ਬੋਲੋ', 'ବୋଲୋ']);
const Standby = {
  on: store.get('standby', true), held: 0, sr: null, starts: [], unsupported: false, needsTap: false,
  enable() { this.on = true; store.set('standby', true); this.unsupported = false; this.needsTap = false; this.starts = []; this.startSR(); renderStandby(); },
  disable() { this.on = false; store.set('standby', false); this.stopSR(); renderStandby(); },
  startSR() {
    if (!SR || !this.on || this.held || Rec.active || Mic.busy || this.sr || this.unsupported || this.needsTap || !state.userLang) return;
    const r = new SR(), t0 = Date.now();
    r.lang = LANGS[state.userLang].sr; r.continuous = true; r.interimResults = true;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i][0].transcript.toLowerCase().split(/[\s,.!?।؟"“”]+/).some((w) => WAKE_WORDS.has(w))) return this.wake();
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
    if (state.screen !== 'bolo') show('bolo');
    chime();
    setTimeout(() => { this.release(); micStart({ voice: true }); }, 380); // start after the chime so it isn't recorded
  },
};
function renderStandby() {
  const b = $('standbyBtn'), live = !!SR && Standby.on && !Standby.needsTap && !Standby.unsupported;
  b.classList.toggle('on', live); b.classList.toggle('awake', live && Standby.held > 0); b.setAttribute('aria-pressed', String(live));
  $('standbyText').textContent = !SR || Standby.unsupported ? '—' : Standby.on && Standby.needsTap ? t('tapToEnable') : Standby.on ? t('listeningFor') : t('handsOff');
}

// ---------- Hands-free: commands ----------
const REL_WORDS = ['son-in-law', 'son in law', 'daughter-in-law', 'daughter in law', 'teacher', 'friend', 'daughter', 'son', 'neighbour', 'neighbor', 'sister', 'brother', 'mother', 'father'];
const findPersonIn = (tx) => data().people.find((p) => { const n = simple(p.name).split(' ')[0]; return n && tx.includes(' ' + n + ' '); });
// Small on-device parser: quick yes/no/cancel with a key; and the whole voice flow without one.
function localIntent(text) {
  const tx = ' ' + text.toLowerCase().replace(/[.,!?।؟"“”]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', has = (re) => re.test(tx);
  if (has(/ (stop listening|so jao|सो जाओ|turn off hey bolo|నిద్రపో) /)) return { intent: 'wake_off' };
  if (state.pending) {
    if (has(/ (yes|yeah|haan|han|haa|ha|ji|haanji|avunu|avnu|sare|ok|okay|हाँ|हां|हा|जी|हाँजी|అవును|సరే|ఓకే|ஆமா|ஆம்|சரி|ہاں|جی|হ্যাঁ|ಹೌದು|അതെ|होय|نعم|હા|ਹਾਂ) /)) return { intent: 'confirm_yes' };
    if (has(/ (no|nahi|nahin|nako|vaddu|नहीं|नही|ना|నో|వద్దు|కాదు|இல்லை|வேண்டாம்|نہیں|না|ಬೇಡ|വേണ്ട|नको|لا|ના|ਨਹੀਂ) /)) return { intent: 'confirm_no' };
  }
  if (has(/ (cancel|chhodo|chodo|छोड़ो|छोडो|रद्द|వదిలేయ్|రద్దు) /)) return { intent: 'cancel' };
  if (has(/ (help|what can i say|madad|मदद|సహాయం|உதவி|مدد) /)) return { intent: 'help' };
  if (has(/ (lesson|paath|पाठ|పాఠం|பாடம்|سبق) /)) return { intent: 'make_lesson' };
  if (has(/ (favou?rite|pasandida|पसंदीदा|ఇష్టమైన|फेवरेट) /)) { const p = findPersonIn(tx); if (p) return { intent: has(/ (not|remove|un|nahi|हटाओ) /) ? 'unfavourite' : 'favourite', params: { person: p.name } }; }
  if (has(/ (send|bhej|bhejo|भेज|भेजो|పంపు|పంపించు|அனுப்பு|بھیج|بھیجو|পাঠাও|ಕಳುಹಿಸು|पाठव) /)) return { intent: 'send', needsConfirm: true };
  if (has(/ (again|repeat|phir se|phirse|dobara|फिर|दोबारा|మళ్ళీ|మళ్లీ|மீண்டும்|دوبارہ|پھر) /)) return { intent: 'hear_again' };
  if (has(/ (learn|सीखें|నేర్చుకో|கற்க|سیکھ) /)) return { intent: 'go_to', params: { screen: 'learn' } };
  if (has(/ (people|लोग|వ్యక్తులు) /)) return { intent: 'go_to', params: { screen: 'people' } };
  if (has(/ (settings|सेटिंग|సెట్టింగ్స్) /)) return { intent: 'go_to', params: { screen: 'settings' } };
  const m = tx.match(/ (?:add|jodo|जोड़ो|जोडो|చేర్చు) ([^\s]+)/) || tx.match(/ ([^\s]+) (?:को )?(?:जोड़ो|जोडो|jodo)/);
  if (m) {
    const name = m[1].replace(/^\p{Ll}/u, (c) => c.toUpperCase());
    const lang = Object.keys(LANGS).find((l) => tx.includes(' ' + l.toLowerCase() + ' '));
    return { intent: 'add_person', params: { name, relationship: REL_WORDS.find((r) => tx.includes(' ' + r + ' ')) || '', lang: lang || '', tone: TONES.find((x) => tx.includes(' ' + x + ' ')) || '' } };
  }
  return null;
}
const pendingText = () => (state.pending ? `${state.pending.intent.replace('_', ' ')} ${state.pending.params?.person || state.pending.params?.name || ''}`.trim() : '');
async function handleVoice(r) {
  const text = (r.transcript || '').trim();
  let cmd = text && (state.pending || !hasKey() || state.sample || text.split(/\s+/).length <= 4) ? localIntent(text) : null;
  if (!cmd && hasKey() && !state.sample) {
    try {
      const body = { userLang: state.userLang, screen: state.screen, pending: pendingText(), people: data().people.map((p) => ({ name: p.name, relationship: p.relationship, lang: p.lang, tone: p.respect, favourite: !!p.favourite })) };
      if (usable(text)) body.text = text;
      body.audio = r.audio(); // Gemini listens to the recording; the transcript is only a hint
      cmd = await api('/api/command', body);
    } catch (e) { return say(errText(e)); }
  }
  if (!cmd) { if (state.sample) return composeFrom(r); return sayKey(hasKey() ? 'tryAgain' : 'needsKeyVoice'); }
  if (cmd.intent === 'compose') {
    const p = cmd.params || {}, who = p.person ? matchPerson(p.person) : null;
    if (!who && p.person && p.isNew) { // someone new: ask before saving them
      const np = { name: p.person, relationship: p.relationship || 'friend', lang: LANGS[p.lang] ? p.lang : state.toLang, respect: 'respectful' };
      state.pending = { intent: 'save_new', params: np, message: p.message || text, rec: r };
      return sayKey('confirmNew', { name: np.name, rel: np.relationship, lang: np.lang }, { listen: true });
    }
    if (who) selectPerson(who);
    if (LANGS[p.lang] && p.lang !== state.toLang) { if (!who) state.selected = null; state.toLang = p.lang; save(); renderLangbar(); renderChips(); } // she said which language they read
    await composeFrom(r, p.message || text);
    if (state.current && !$('result').hidden) sayKey('ready', { name: state.current.person ? state.current.person.name : state.toLang }, { silent: false });
    return;
  }
  return runIntent(cmd);
}
function runIntent(cmd, confirmed = false) {
  const p = cmd.params || {}, who = p.person ? matchPerson(p.person) : null;
  const latinOnly = (s) => /^[\x20-\x7E’‘“”]+$/.test(s || '');
  const done = (key, vars) => (!confirmed && cmd.say && !(state.userLang !== 'English' && latinOnly(cmd.say)) ? say(cmd.say) : sayKey(key, vars));
  const ask = (key, vars) => { state.pending = cmd; sayKey(key, vars, { listen: true }); };
  const noPerson = () => sayKey('noPerson', { name: p.person || p.name || '' });
  switch (cmd.intent) {
    case 'wake_off': sayKey('wakeOff'); return Standby.disable();
    case 'confirm_yes': { const pend = state.pending; state.pending = null; return pend ? runIntent(pend, true) : sayKey('tryAgain'); }
    case 'confirm_no': case 'cancel': {
      const pend = state.pending; state.pending = null;
      if (pend && pend.intent === 'save_new' && cmd.intent === 'confirm_no') { state.selected = null; state.toLang = pend.params.lang; renderLangbar(); renderChips(); return composeFrom(pend.rec, pend.message); } // don't save, still write it
      return sayKey('doneCancel');
    }
    case 'save_new': { const np = addPerson(p); save(); selectPerson(np); refreshPeople(); return composeFrom(cmd.rec, cmd.message).then(() => { if (state.current) sayKey('ready', { name: np.name }); }); }
    case 'help': show('bolo'); return sayKey('helpSay');
    case 'go_to': { const s = { speak: 'bolo', bolo: 'bolo', people: 'people', learn: 'learn', practice: 'learn', settings: 'settings' }[p.screen] || 'bolo'; show(s); return cmd.say ? say(cmd.say) : undefined; }
    case 'hear_again': return state.current ? speakIn(state.current.res.line, state.current.toLang).then((ok) => { if (!ok) say(t('noVoice', { lang: state.current.toLang })); }) : sayKey('noMessage');
    case 'make_lesson': { const lang = LANGS[p.lang] ? p.lang : (state.current ? state.current.toLang : state.toLang); if (!hasKey() || state.sample) return sayKey('needsKeyVoice'); show('learn'); return makeLesson(lang); }
    case 'send': {
      if (!state.current) return sayKey('noMessage');
      if (!confirmed) return ask('confirmSend', { name: state.current.person ? state.current.person.name : state.current.toLang });
      return openWhatsApp();
    }
    case 'delete_person': {
      if (!who) return noPerson();
      if (!confirmed) return ask('confirmDelete', { name: who.name });
      data().people = data().people.filter((x) => x !== who); if (state.selected === who.id) state.selected = null;
      save(); refreshPeople(); return sayKey('doneDelete', { name: who.name });
    }
    case 'add_person': {
      const name = (p.name || '').trim(); if (!name) return sayKey('tryAgain');
      const np = { name, relationship: p.relationship || 'friend', lang: LANGS[p.lang] ? p.lang : state.toLang, respect: TONES.includes((p.tone || '').toLowerCase()) ? p.tone.toLowerCase() : 'respectful', phone: (p.number || '').replace(/\D/g, '') };
      if (np.phone && !confirmed) return ask('confirmAdd', { name, num: np.phone.split('').join(' ') }); // read the number back first
      addPerson(np); save(); refreshPeople(); return sayKey('doneAdd', { name, rel: np.relationship, lang: np.lang });
    }
    case 'rename_person': if (!who || !p.newName) return noPerson(); who.name = p.newName; save(); refreshPeople(); return done('doneEdit', { name: who.name });
    case 'edit_person': {
      if (!who) return noPerson();
      const f = (p.field || '').toLowerCase(), v = (p.value || '').trim();
      if (f === 'name' && v) who.name = v;
      else if (f === 'relationship' && v) who.relationship = v;
      else if ((f === 'lang' || f === 'language') && LANGS[v]) who.lang = v;
      else if ((f === 'tone' || f === 'respect') && TONES.includes(v.toLowerCase())) who.respect = v.toLowerCase();
      else if ((f === 'number' || f === 'phone') && v) who.phone = v.replace(/\D/g, '');
      else return sayKey('tryAgain');
      if (state.selected === who.id) selectPerson(who);
      save(); refreshPeople(); return done('doneEdit', { name: who.name });
    }
    case 'favourite': case 'unfavourite':
      if (!who) return noPerson();
      who.favourite = cmd.intent === 'favourite'; save(); refreshPeople(); return done(who.favourite ? 'doneFav' : 'doneUnfav', { name: who.name });
    case 'set_my_language': if (!LANGS[p.lang]) return sayKey('tryAgain'); setUserLang(p.lang); return sayKey('doneLang', { lang: p.lang });
    case 'set_their_language':
      if (!LANGS[p.lang]) return sayKey('tryAgain');
      state.toLang = p.lang; if (selectedPerson() && selectedPerson().lang !== p.lang) state.selected = null;
      save(); renderLangbar(); renderChips(); return done('doneLang', { lang: p.lang });
    default: return cmd.say && !(state.userLang !== 'English' && latinOnly(cmd.say)) ? say(cmd.say) : sayKey('tryAgain');
  }
}
// Browsers usually block opening another app without a tap, so fall back to the big Send button.
function openWhatsApp() {
  sayKey('opening', {}, { silent: true });
  let win = null;
  try { win = window.open($('waBtn').href, '_blank'); if (win) win.opener = null; } catch { /* blocked */ }
  if (win) { markSent(); return; }
  setTimeout(() => { $('waBtn').classList.add('pulse'); $('waBtn').scrollIntoView({ block: 'center' }); $('waBtn').focus(); sayKey('tapSend'); }, 300);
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
  if (!window.isSecureContext) msg = 'The microphone only works on http://localhost:3000 or an https:// address. Open Bolo from there.';
  else if (!b.ok || srFailed) msg = `Bolo’s voice features (live text, “Hey Bolo”, voice commands) work in Google Chrome or Microsoft Edge. You’re using ${b.name}, so they may not work here. Open ${location.origin} in Chrome or Edge.`;
  try { if (!msg || sessionStorage.getItem('bolo.warnClosed') === msg) return; } catch { /* ignore */ }
  $('browserWarnText').textContent = msg; $('browserWarn').hidden = false;
}

// ---------- Welcome + language ----------
function showWelcome() {
  $('welcomeLangs').innerHTML = Object.keys(LANGS).map((l) => `<button class="lang-btn" data-welcome="${l}" lang="${code(l)}" dir="auto"><b>${LANGS[l].native}</b><span>${l}</span></button>`).join('');
  $('welcome').hidden = false;
}
function setUserLang(l) {
  state.userLang = l;
  if (state.toLang === l && !state.selected) state.toLang = l === 'English' ? 'Hindi' : 'English';
  save(); applyLang(); renderLangbar(); $('boloSays').hidden = true;
  if (state.screen === 'settings') renderSettings(); if (state.screen === 'bolo') renderSent();
  Standby.stopSR(); Standby.startSR(); // listen for "Bolo" in the new language
}
function askNotify() { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch { /* ignore */ } }

// ---------- Wiring ----------
function init() {
  const splash = $('splash'); let seen = false;
  try { seen = sessionStorage.getItem('bolo.splash') === '1'; sessionStorage.setItem('bolo.splash', '1'); } catch { /* ignore */ }
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) splash.remove();
  else setTimeout(() => { splash.classList.add('out'); setTimeout(() => splash.remove(), 450); }, 1100);
  applyLang();
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

  document.body.addEventListener('click', (e) => {
    const x = e.target;
    const go = x.closest('[data-go]'); if (go) return show(go.dataset.go);
    const chip = x.closest('[data-chip]'); if (chip) { const p = personById(chip.dataset.chip); return selectPerson(state.selected === p.id ? null : p); }
    if (x.closest('[data-add]')) return openSheet(null);
    const per = x.closest('[data-person]'); if (per) return openSheet(personById(per.dataset.person));
    const wl = x.closest('[data-welcome]'); if (wl) { setUserLang(wl.dataset.welcome); $('welcome').hidden = true; show('bolo'); if (Standby.on) { Standby.enable(); askNotify(); } return; }
    const sent = x.closest('[data-sent]'); if (sent) return reopenSent(sent.dataset.sent);
    const les = x.closest('[data-lesson]'); if (les) return openLesson(les.dataset.lesson);
    const mk = x.closest('[data-make]'); if (mk) return makeLesson(mk.dataset.make);
    const st = x.closest('[data-step]'); if (st && state.lesson) { state.lesson.step = st.dataset.step; state.lesson.answered = false; renderLesson(); if (st.dataset.step === 'recall') speakMeaning(curLesson().phrases[state.lesson.idx]); return; }
  });

  $('fromLang').addEventListener('change', (e) => setUserLang(e.target.value));
  $('toLang').addEventListener('change', (e) => { state.toLang = e.target.value; const p = selectedPerson(); if (p && p.lang !== state.toLang) state.selected = null; save(); renderChips(); });
  $('swapBtn').addEventListener('click', () => { const from = state.userLang; state.selected = null; setUserLang(state.toLang); state.toLang = from; save(); renderLangbar(); renderChips(); });
  $('mic').addEventListener('click', () => (Rec.active || Mic.busy ? micStop() : micStart()));
  // Hold Space to talk (when no text field is focused); release to stop.
  const typing = (el) => el && (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || el.isContentEditable);
  let spaceHeld = false;
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || typing(e.target) || !$('personSheet').hidden || !$('welcome').hidden || state.screen !== 'bolo') return;
    e.preventDefault();
    if (e.repeat || spaceHeld || Rec.active || Mic.busy || $('mic').disabled) return;
    spaceHeld = true; micStart();
  });
  document.addEventListener('keyup', (e) => { if (e.code === 'Space' && spaceHeld) { e.preventDefault(); spaceHeld = false; micStop(); } });

  $('waBtn').addEventListener('click', () => setTimeout(markSent, 0)); // the link opens WhatsApp; then the composer clears
  $('copyBtn').addEventListener('click', async () => {
    const text = state.current.res.line;
    try { await navigator.clipboard.writeText(text); } catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    setMsg($('resMsg'), t('copied'), true); markUsed('copied');
  });
  $('sentToggle').addEventListener('click', () => { state.showAll = !state.showAll; renderSent(); });
  $('detailsBtn').addEventListener('click', () => { const open = $('details').hidden; $('details').hidden = !open; $('detailsBtn').textContent = t(open ? 'hideDetails' : 'details'); $('detailsBtn').setAttribute('aria-expanded', String(open)); });
  // No voice for that language on this device: point at the pronunciation line (in her own script) and highlight it.
  $('hearBtn').addEventListener('click', async () => {
    const c = state.current; if (await speakIn(c.res.line, c.toLang)) return;
    const field = $('resSay').parentElement, has = !!(c.res.sayItLikeThis || '').trim();
    setMsg($('resMsg'), has ? t('noVoiceCard', { lang: c.toLang }) : t('noVoice', { lang: c.toLang }).split('.')[0] + '.');
    if (has) { field.classList.remove('flash'); void field.offsetWidth; field.classList.add('flash'); field.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  });
  $('retryBtn').addEventListener('click', () => { const f = state.retryFn; setBusy(null); if (f) f(); });

  $('keySave').addEventListener('click', () => saveKey($('keyInput').value, $('keyMsg')));
  $('trySample').addEventListener('click', enterSample);
  $('leaveSample').addEventListener('click', leaveSample);
  $('setKeySave').addEventListener('click', () => saveKey($('setKey').value, $('setKeyMsg')));
  $('setKeyRemove').addEventListener('click', () => { state.userKey = ''; store.set('geminiKey', ''); renderSettings(); setMsg($('setKeyMsg'), ''); });
  $('setLang').addEventListener('change', (e) => setUserLang(e.target.value));
  $('wakeToggle').addEventListener('click', () => { if (Standby.on) Standby.disable(); else { Standby.enable(); askNotify(); } renderSettings(); });

  $('lsListen').addEventListener('click', lessonListen);
  $('lsMic').addEventListener('click', lessonTry);
  $('lsNext').addEventListener('click', lessonNext);

  $('personForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const old = personById($('pId').value);
    const np = { name: $('pName').value.trim(), relationship: $('pRel').value.trim(), lang: $('pLang').value, respect: $('pTone').value, phone: $('pPhone').value.replace(/\D/g, ''), favourite: $('pFav').checked };
    if (!np.name || !np.relationship) return;
    const p = old ? Object.assign(old, np) : addPerson(np);
    save(); $('personSheet').hidden = true;
    if (state.screen === 'bolo') selectPerson(p); else refreshPeople();
  });
  $('pDelete').addEventListener('click', () => {
    const p = personById($('pId').value);
    if (p && confirm(`${t('delete')}: ${p.name}?`)) { data().people = data().people.filter((x) => x !== p); if (state.selected === p.id) state.selected = null; save(); $('personSheet').hidden = true; refreshPeople(); }
  });
  $('pCancel').addEventListener('click', () => { $('personSheet').hidden = true; });
  $('personSheet').addEventListener('click', (e) => { if (e.target === $('personSheet')) $('personSheet').hidden = true; });
  $('clearData').addEventListener('click', () => {
    if (!confirm(t('clearData') + '?')) return;
    try { Object.keys(localStorage).filter((k) => k.startsWith('bolo.')).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
    Object.assign(state, { userLang: null, toLang: 'English', real: { people: [], sent: [], lessons: {}, counters: {} }, sample: false, sampleData: null, userKey: '', selected: null, current: null });
    applyLang(); setMsg($('clearMsg'), t('cleared'), true); showWelcome();
  });

  // Hands-free standby: the pill toggles it; if the browser wanted a tap first, the first tap anywhere starts it.
  $('standbyBtn').addEventListener('click', () => { if (Standby.on && !Standby.needsTap && !Standby.unsupported) Standby.disable(); else { Standby.enable(); askNotify(); } });
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#standbyBtn')) return;
    if (Standby.on && Standby.needsTap && state.userLang) Standby.enable();
  });
  $('browserWarnClose').addEventListener('click', () => { try { sessionStorage.setItem('bolo.warnClosed', $('browserWarnText').textContent); } catch { /* ignore */ } $('browserWarn').hidden = true; });
  showBrowserWarn();
  if (state.userLang && Standby.on) {
    const go = () => Standby.enable();
    if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'microphone' }).then((p) => (p.state === 'granted' ? go() : (Standby.needsTap = true, renderStandby()))).catch(go);
    else { Standby.needsTap = true; renderStandby(); }
  }

  fetch('/api/status').then((r) => r.json()).then((s) => {
    state.serverKey = !!s.keySet; state.model = s.model || '';
    if (state.serverKey && state.sample) { state.sample = false; state.sampleData = null; save(); } // live link: never sample
  }).catch(() => {}).finally(() => { state.statusLoaded = true; if (state.screen === 'bolo') renderBolo(); if (state.screen === 'settings') renderSettings(); });

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  show('bolo');
  if (!state.userLang) showWelcome();
}
// Exposed for quick checks in the browser console.
window.Bolo = { state, encodeWav, downsample, similarity, matchPerson, localIntent, handleVoice, runIntent, composeFrom, markSent, makeLesson };
init();
