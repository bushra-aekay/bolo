// Fixed sample results used when no Gemini key is set (Sample mode).
window.SAMPLES = {
  // Telugu -> English, school teacher (formal)
  teacher: {
    compose: {
      youSaid: 'నమస్తే మేడం, మా అబ్బాయి నిన్న ఇంట్లో ఫంక్షన్ వల్ల స్కూల్‌కి రాలేదు. క్షమించండి.',
      line: "Good morning Ma'am, my son could not come to school yesterday because of a family function. Sorry for his absence.",
      sayItLikeThis: 'గుడ్ మార్నింగ్ మామ్, మై సన్ కుడ్ నాట్ కమ్ టు స్కూల్ యెస్టర్‌డే బికాజ్ ఆఫ్ ఎ ఫ్యామిలీ ఫంక్షన్. సారీ ఫర్ హిజ్ ఆబ్సెన్స్.',
      meaningBack: 'శుభోదయం మేడం, ఇంట్లో ఫంక్షన్ వల్ల మా అబ్బాయి నిన్న స్కూల్‌కి రాలేకపోయాడు. గైర్హాజరుకు క్షమించండి.',
      respectNote: 'టీచర్ కాబట్టి మర్యాదగా, ఫార్మల్‌గా రాశాము ("Ma\'am", "Sorry").',
      contactGuess: 'Ms. Rao',
    },
    practice: {
      heard: "Good morning Ma'am, my son could not come to school yesterday because of a family... function. Sorry for his absent.",
      missed: [], unclear: ['function', 'absence'],
      tip: '"Absence" ని రెండు భాగాలుగా చెప్పండి: ఆబ్-సెన్స్. నెమ్మదిగా చెప్తే చాలు.',
      practiseNext: ['absence', 'family function'],
    },
  },
  // Hindi -> Tamil, son-in-law (respectful)
  soninlaw: {
    compose: {
      youSaid: 'बेटा, रविवार को खाने पर घर आ जाना, सब तुम्हारा इंतज़ार करेंगे।',
      line: 'மாப்பிள்ளை, ஞாயிற்றுக்கிழமை சாப்பிட வீட்டுக்கு வாருங்கள். எல்லோரும் உங்களுக்காக காத்திருப்போம்.',
      sayItLikeThis: 'माप्पिल्लै, न्यायिट्रुक्किलमै साप्पिड वीट्टुक्कु वारुंगल. एल्लोरुम उंगलुक्काग कात्तिरुप्पोम.',
      meaningBack: 'दामाद जी, रविवार को खाने के लिए घर आइए। हम सब आपका इंतज़ार करेंगे।',
      respectNote: 'दामाद के लिए "वारुंगल" (आइए) और "उंगलुक्काग" (आपके लिए) — आदर वाला रूप चुना।',
      contactGuess: 'Karthik',
    },
    practice: {
      heard: 'மாப்பிள்ளை, ஞாயிற்றுக்கிழமை... சாப்பிட வீட்டுக்கு வாருங்கள். எல்லோரும் உங்களுக்காக.',
      missed: ['காத்திருப்போம்.'], unclear: ['ஞாயிற்றுக்கிழமை'],
      tip: '"कात्तिरुप्पोम" को तीन हिस्सों में धीरे बोलिए: कात्-तिरुप्-पोम। बहुत अच्छा चल रहा है!',
      practiseNext: ['காத்திருப்போம்', 'ஞாயிற்றுக்கிழமை'],
    },
  },
};
