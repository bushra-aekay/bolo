// Sample mode (no Gemini key): people, sent messages, results and lessons so every screen can be explored.
// Sample text is written for a Hindi speaker (say-it-like-this in Devanagari, meanings in Hindi).
(function () {
  const now = Date.now(), min = 60000;
  window.SAMPLES = {
    people: [
      { id: 's1', name: 'Karthik', relationship: 'son-in-law', lang: 'Tamil', respect: 'respectful', phone: '', favourite: true, lastUsed: now - 20 * min },
      { id: 's2', name: 'Ms. Rao', relationship: 'teacher', lang: 'English', respect: 'formal', phone: '', favourite: true, lastUsed: now - 90 * min },
      { id: 's3', name: 'Ayesha', relationship: 'friend', lang: 'Urdu', respect: 'casual', phone: '', favourite: false, lastUsed: now - 200 * min },
      { id: 's4', name: 'Bela', relationship: 'neighbour', lang: 'Tamil', respect: 'respectful', phone: '', favourite: false, lastUsed: now - 45 * min },
    ],
    results: {
      Tamil: {
        youSaid: 'बेटा, रविवार को खाने पर घर आ जाना, सब तुम्हारा इंतज़ार करेंगे।',
        line: 'மாப்பிள்ளை, ஞாயிற்றுக்கிழமை மதிய உணவுக்கு வீட்டுக்கு வாருங்கள். எல்லோரும் உங்களுக்காக காத்திருப்போம்.',
        sayItLikeThis: 'माप्पिल्लै, न्यायिट्रुक्किलमै मदिय उणवुक्कु वीट्टुक्कु वारुंगल. एल्लोरुम उंगलुक्काग कात्तिरुप्पोम.',
        meaningBack: 'दामाद जी, रविवार को दोपहर के खाने पर घर आइए। हम सब आपका इंतज़ार करेंगे।',
        respectNote: 'दामाद के लिए आदर वाला रूप: "वारुंगल" (आइए)।',
      },
      English: {
        youSaid: 'मैडम, आरव कल घर में फ़ंक्शन की वजह से स्कूल नहीं आ पाया, माफ़ कीजिए।',
        line: "Good morning Ma'am, Aarav could not come to school yesterday because of a family function. Sorry for his absence.",
        sayItLikeThis: 'गुड मॉर्निंग मैम, आरव कुड नॉट कम टु स्कूल यस्टरडे बिकॉज़ ऑफ़ अ फ़ैमिली फ़ंक्शन. सॉरी फ़ॉर हिज़ ऐब्सेंस.',
        meaningBack: 'नमस्ते मैडम, घर में फ़ंक्शन की वजह से आरव कल स्कूल नहीं आ सका। उसकी गैरहाज़िरी के लिए माफ़ी।',
        respectNote: 'टीचर के लिए औपचारिक: "Ma\'am", "Sorry for his absence"।',
      },
      Urdu: {
        youSaid: 'आयशा, कल शाम चाय पर आ जाओ, मैंने तुम्हारे लिए समोसे बनाए हैं।',
        line: 'عائشہ، کل شام چائے پر آ جاؤ، میں نے تمہارے لیے سموسے بنائے ہیں۔',
        sayItLikeThis: 'आयशा, कल शाम चाय पर आ जाओ, मैंने तुम्हारे लिए समोसे बनाए हैं।',
        meaningBack: 'आयशा, कल शाम चाय पर आ जाओ, मैंने तुम्हारे लिए समोसे बनाए हैं।',
        respectNote: 'सहेली के लिए अपनापन वाला "तुम"।',
      },
    },
    sent: [
      { id: 'm1', personId: 's1', personName: 'Karthik', lang: 'Tamil', text: 'மாப்பிள்ளை, ஞாயிற்றுக்கிழமை மதிய உணவுக்கு வீட்டுக்கு வாருங்கள்.', at: now - 20 * min },
      { id: 'm2', personId: 's4', personName: 'Bela', lang: 'Tamil', text: 'பேலா, உங்கள் துணிகள் என் பால்கனியில் விழுந்தன. இன்று மதியம் வந்து எடுத்துக்கொள்ளுங்கள்.', at: now - 45 * min },
      { id: 'm3', personId: 's2', personName: 'Ms. Rao', lang: 'English', text: "Good morning Ma'am, Aarav will be late today because of a doctor's visit.", at: now - 90 * min },
    ],
    lessons: {
      Tamil: [{ id: 'l1', lang: 'Tamil', title: 'परिवार से बातचीत', createdAt: now - 86400000, phrases: [
        { text: 'வணக்கம்', say: 'वणक्कम', meaning: 'नमस्ते' },
        { text: 'நன்றி', say: 'नन्ड्रि', meaning: 'धन्यवाद' },
        { text: 'வீட்டுக்கு வாருங்கள்', say: 'वीट्टुक्कु वारुंगल', meaning: 'घर आइए' },
        { text: 'மதிய உணவு', say: 'मदिय उणवु', meaning: 'दोपहर का खाना' },
        { text: 'ஞாயிற்றுக்கிழமை', say: 'न्यायिट्रुक्किलमै', meaning: 'रविवार' },
        { text: 'காத்திருப்போம்', say: 'कात्तिरुप्पोम', meaning: 'हम इंतज़ार करेंगे' },
      ] }],
      English: [{ id: 'l2', lang: 'English', title: 'स्कूल के लिए अंग्रेज़ी', createdAt: now - 2 * 86400000, phrases: [
        { text: 'Good morning', say: 'गुड मॉर्निंग', meaning: 'सुप्रभात' },
        { text: 'Thank you', say: 'थैंक यू', meaning: 'धन्यवाद' },
        { text: 'See you tomorrow', say: 'सी यू टुमॉरो', meaning: 'कल मिलते हैं' },
        { text: 'He could not come', say: 'ही कुड नॉट कम', meaning: 'वह नहीं आ सका' },
        { text: 'Sorry for his absence', say: 'सॉरी फ़ॉर हिज़ ऐब्सेंस', meaning: 'उसकी गैरहाज़िरी के लिए माफ़ी' },
      ] }],
      Urdu: [{ id: 'l3', lang: 'Urdu', title: 'सहेली से उर्दू में', createdAt: now - 3 * 86400000, phrases: [
        { text: 'شکریہ', say: 'शुक्रिया', meaning: 'धन्यवाद' },
        { text: 'آ جاؤ', say: 'आ जाओ', meaning: 'आ जाओ' },
        { text: 'کل شام', say: 'कल शाम', meaning: 'कल शाम' },
        { text: 'چائے پر', say: 'चाय पर', meaning: 'चाय पर' },
        { text: 'خدا حافظ', say: 'ख़ुदा हाफ़िज़', meaning: 'अलविदा' },
      ] }],
    },
  };
})();
