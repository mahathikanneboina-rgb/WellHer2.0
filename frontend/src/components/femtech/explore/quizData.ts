import type { NarrationLanguage } from "./narration";

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizLocale {
  eyebrow: string;
  title: string;
  subtitle: string;
  questionPrefix: string;
  progressLabel: string;
  scoreLabel: string;
  correctBadge: string;
  reviewBadge: string;
  nextButton: string;
  finishButton: string;
  restartButton: string;
  completeEyebrow: string;
  completeTitle: string;
  completeBody: (score: number, total: number) => string;
  disclaimer: string;
  listenQuestion: string;
  questions: [
    QuizQuestion,
    QuizQuestion,
    QuizQuestion,
    QuizQuestion,
    QuizQuestion,
  ];
}

export const KNOWLEDGE_QUIZ_LOCALES: Record<NarrationLanguage, QuizLocale> = {
  en: {
    eyebrow: "Knowledge Challenge",
    title: "Check your cycle curiosity",
    subtitle:
      "Five gentle, science-informed questions to reinforce what you explored—with instant explanations and audio support.",
    questionPrefix: "Question",
    progressLabel: "Progress",
    scoreLabel: "Score",
    correctBadge: "Spot on",
    reviewBadge: "Good to know",
    nextButton: "Next question",
    finishButton: "See summary",
    restartButton: "Try again",
    completeEyebrow: "Challenge complete",
    completeTitle: "Every question builds calm body literacy.",
    completeBody: (score, total) =>
      `You answered ${score} out of ${total} questions accurately. Remember, general health facts are starting points—your personal experience is unique.`,
    disclaimer:
      "Educational quiz only. It does not assess personal health, hormone levels, or medical conditions.",
    listenQuestion: "Listen to question",
    questions: [
      {
        id: "quiz-cycle-length",
        question: "Is every healthy menstrual cycle exactly 28 days long?",
        options: [
          "Yes, anything else is always abnormal",
          "No, natural adult cycles commonly range between 21 and 35 days",
          "Yes, every person ovulates on Day 14",
          "Only teenagers have cycles longer than 28 days",
        ],
        correctIndex: 1,
        explanation:
          "28 days is only a textbook average. Healthy cycles naturally vary from person to person and even slightly from month to month.",
      },
      {
        id: "quiz-lh-surge",
        question: "Which hormone rises sharply to signal ovulation?",
        options: [
          "Progesterone",
          "Luteinizing Hormone (LH)",
          "Iron",
          "Melatonin",
        ],
        correctIndex: 1,
        explanation:
          "A brief surge of Luteinizing Hormone (LH) from the brain signals an ovary to release an egg during the ovulation phase.",
      },
      {
        id: "quiz-progesterone",
        question: "Which hormone typically becomes dominant during the luteal phase?",
        options: [
          "Follicle-Stimulating Hormone (FSH)",
          "Progesterone",
          "Adrenaline",
          "Insulin",
        ],
        correctIndex: 1,
        explanation:
          "After ovulation, progesterone rises to help support and stabilize the uterine lining. When pregnancy does not occur, progesterone falls before the next period.",
      },
      {
        id: "quiz-severe-pain",
        question:
          "What should you consider if period pain regularly disrupts school, work, or daily rest?",
        options: [
          "Ignore it because all period pain is identical",
          "Stop drinking water during the period",
          "Consider speaking with a qualified healthcare professional",
          "Assume a calendar app can diagnose the cause",
        ],
        correctIndex: 2,
        explanation:
          "Mild cramps can be common, but persistent pain that interrupts daily life deserves supportive evaluation from a healthcare professional.",
      },
      {
        id: "quiz-apps-hormones",
        question: "Can a tracking app or quiz measure your actual hormone levels?",
        options: [
          "Yes, by counting calendar days alone",
          "Yes, by reading symptom notes",
          "No, only clinical lab testing interpreted by a clinician measures hormone levels",
          "Yes, if you log for three months straight",
        ],
        correctIndex: 2,
        explanation:
          "Calendars and symptom journals help organize patterns for your own awareness and doctor visits, but they never measure real blood hormone levels.",
      },
    ],
  },
  te: {
    eyebrow: "నాలెడ్జ్ ఛాలెంజ్",
    title: "మీ అవగాహనను పరీక్షించుకోండి",
    subtitle:
      "మీరు నేర్చుకున్న విషయాలను గుర్తు చేసుకోవడానికి ఐదు సులభమైన, విజ్ఞాన ఆధారిత ప్రశ్నలు — తక్షణ వివరణ మరియు ఆడియో సహాయంతో.",
    questionPrefix: "ప్రశ్న",
    progressLabel: "పురోగతి",
    scoreLabel: "స్కోరు",
    correctBadge: "సరైన సమాధానం",
    reviewBadge: "తెలుసుకోవడం మంచిది",
    nextButton: "తర్వాతి ప్రశ్న",
    finishButton: "ఫలితాన్ని చూడండి",
    restartButton: "మళ్లీ ప్రయత్నించండి",
    completeEyebrow: "ఛాలెంజ్ పూర్తయింది",
    completeTitle: "ప్రతి ప్రశ్న మీ శరీర అవగాహనను పెంచుతుంది.",
    completeBody: (score, total) =>
      `మీరు ${total} లో ${score} ప్రశ్నలకు సరైన సమాధానం ఇచ్చారు. సాధారణ ఆరోగ్య సమాచారం ప్రారంభం మాత్రమే — ప్రతి ఒక్కరి అనుభవం ప్రత్యేకంగా ఉంటుంది.`,
    disclaimer:
      "ఇది విద్యాపరమైన క్విజ్ మాత్రమే. వ్యక్తిగత ఆరోగ్యం, హార్మోన్ స్థాయిలు లేదా వైద్య పరిస్థితులను అంచనా వేయదు.",
    listenQuestion: "ప్రశ్నను వినండి",
    questions: [
      {
        id: "quiz-cycle-length",
        question: "ఆరోగ్యకరమైన ప్రతి నెలసరి చక్రం ఖచ్చితంగా 28 రోజులే ఉంటుందా?",
        options: [
          "అవును, ఏ తేడా ఉన్నా అసాధారణం",
          "కాదు, సహజమైన పెద్దల చక్రాలు సాధారణంగా 21 నుండి 35 రోజుల మధ్య ఉంటాయి",
          "అవును, అందరిలో 14వ రోజునే అండోత్సర్గం జరుగుతుంది",
          "టీనేజర్లలో మాత్రమే 28 రోజుల కంటే ఎక్కువ ఉంటుంది",
        ],
        correctIndex: 1,
        explanation:
          "28 రోజులు అనేది సగటు మాత్రమే. ఆరోగ్యకరమైన చక్రాలు వ్యక్తిని బట్టి మరియు నెలనెలకు స్వల్పంగా మారుతుంటాయి.",
      },
      {
        id: "quiz-lh-surge",
        question: "అండోత్సర్గానికి (Ovulation) సంకేతంగా ఏ హార్మోన్ ఒక్కసారిగా పెరుగుతుంది?",
        options: [
          "ప్రొజెస్టెరాన్",
          "ల్యూటినైజింగ్ హార్మోన్ (LH)",
          "ఐరన్",
          "మెలటోనిన్",
        ],
        correctIndex: 1,
        explanation:
          "మెదడు నుండి విడుదలయ్యే LH హార్మోన్ స్వల్పంగా పెరిగి, అండాశయం నుండి అండం విడుదల కావడానికి సంకేతం ఇస్తుంది.",
      },
      {
        id: "quiz-progesterone",
        question: "ల్యూటియల్ దశలో ఏ హార్మోన్ ప్రధానంగా పెరుగుతుంది?",
        options: [
          "ఫాలికిల్-స్టిమ్యులేటింగ్ హార్మోన్ (FSH)",
          "ప్రొజెస్టెరాన్",
          "అడ్రినాలిన్",
          "ఇన్సులిన్",
        ],
        correctIndex: 1,
        explanation:
          "అండోత్సర్గం తర్వాత గర్భాశయ పొరను నిలకడగా ఉంచడానికి ప్రొజెస్టెరాన్ పెరుగుతుంది. గర్భధారణ జరగకపోతే తర్వాతి నెలసరి ముందు అది తగ్గుతుంది.",
      },
      {
        id: "quiz-severe-pain",
        question:
          "నెలసరి నొప్పి చదువు, ఉద్యోగం లేదా రోజువారీ విశ్రాంతిని తరచుగా ఆటంకపరుస్తుంటే ఏం చేయాలి?",
        options: [
          "అందరి నొప్పి ఒకటే అని పట్టించుకోకపోవడం",
          "నెలసరి సమయంలో నీరు తాగడం ఆపడం",
          "అర్హులైన ఆరోగ్య నిపుణులతో మాట్లాడటం పరిగణించడం",
          "క్యాలెండర్ యాప్ కారణాన్ని నిర్ధారిస్తుందని నమ్మడం",
        ],
        correctIndex: 2,
        explanation:
          "తేలికపాటి నొప్పి సాధారణం కావచ్చు, కానీ రోజువారీ జీవితానికి ఆటంకం కలిగించే తీవ్ర నొప్పిని వైద్య నిపుణులతో పరీక్షించుకోవడం మంచిది.",
      },
      {
        id: "quiz-apps-hormones",
        question: "ట్రాకింగ్ యాప్ లేదా క్విజ్ మీ నిజమైన హార్మోన్ స్థాయిలను కొలవగలదా?",
        options: [
          "అవును, క్యాలెండర్ రోజులు లెక్కించడం ద్వారా",
          "అవును, లక్షణాల నోట్స్ చదవడం ద్వారా",
          "కాదు, వైద్యుని పర్యవేక్షణలోని ల్యాబ్ పరీక్షలు మాత్రమే కొలవగలవు",
          "అవును, మూడు నెలలు వరుసగా నమోదు చేస్తే",
        ],
        correctIndex: 2,
        explanation:
          "క్యాలెండర్లు, లక్షణాల నోట్స్ మీ అవగాహనకు మరియు డాక్టర్ సంప్రదింపులకు సహాయపడతాయి; కానీ రక్తంలోని హార్మోన్ స్థాయిలను కొలవలేవు.",
      },
    ],
  },
  hi: {
    eyebrow: "नॉलेज चैलेंज",
    title: "अपनी जानकारी जाँचें",
    subtitle:
      "आपने जो सीखा उसे दोहराने के लिए पाँच सरल, विज्ञान-आधारित प्रश्न — तुरंत स्पष्टीकरण और ऑडियो सहायता के साथ।",
    questionPrefix: "प्रश्न",
    progressLabel: "प्रगति",
    scoreLabel: "स्कोर",
    correctBadge: "बिल्कुल सही",
    reviewBadge: "जानने योग्य",
    nextButton: "अगला प्रश्न",
    finishButton: "परिणाम देखें",
    restartButton: "फिर से प्रयास करें",
    completeEyebrow: "चैलेंज पूरा हुआ",
    completeTitle: "हर सवाल शरीर की शांत समझ बढ़ाता है।",
    completeBody: (score, total) =>
      `आपने ${total} में से ${score} प्रश्नों के सही उत्तर दिए। सामान्य स्वास्थ्य जानकारी एक शुरुआत है — हर व्यक्ति का अनुभव अलग होता है।`,
    disclaimer:
      "यह केवल शैक्षिक क्विज़ है। यह व्यक्तिगत स्वास्थ्य, हार्मोन स्तर या किसी बीमारी का आकलन नहीं करता।",
    listenQuestion: "प्रश्न सुनें",
    questions: [
      {
        id: "quiz-cycle-length",
        question: "क्या हर स्वस्थ मासिक चक्र ठीक 28 दिनों का होता है?",
        options: [
          "हाँ, इससे अलग कुछ भी हमेशा असामान्य है",
          "नहीं, वयस्कों के सामान्य चक्र आमतौर पर 21 से 35 दिनों के बीच होते हैं",
          "हाँ, हर किसी में ओव्यूलेशन 14वें दिन होता है",
          "केवल किशोरियों के चक्र 28 दिनों से लंबे होते हैं",
        ],
        correctIndex: 1,
        explanation:
          "28 दिन केवल एक औसत है। स्वस्थ चक्र व्यक्ति के अनुसार और हर महीने थोड़ा बदल सकते हैं।",
      },
      {
        id: "quiz-lh-surge",
        question: "ओव्यूलेशन का संकेत देने के लिए कौन-सा हार्मोन तेज़ी से बढ़ता है?",
        options: [
          "प्रोजेस्टेरोन",
          "ल्यूटिनाइजिंग हार्मोन (LH)",
          "आयरन",
          "मेलाटोनिन",
        ],
        correctIndex: 1,
        explanation:
          "मस्तिष्क से निकलने वाले LH हार्मोन की संक्षिप्त उछाल अंडाशय को अंडा जारी करने का संकेत देती है।",
      },
      {
        id: "quiz-progesterone",
        question: "ल्यूटियल चरण में कौन-सा हार्मोन मुख्य रूप से बढ़ता है?",
        options: [
          "फॉलिकल-स्टिमुलेटिंग हार्मोन (FSH)",
          "प्रोजेस्टेरोन",
          "एड्रेनालिन",
          "इंसुलिन",
        ],
        correctIndex: 1,
        explanation:
          "ओव्यूलेशन के बाद प्रोजेस्टेरोन गर्भाशय की परत को स्थिर रखने में मदद करता है। गर्भावस्था न होने पर अगली माहवारी से पहले यह घटता है।",
      },
      {
        id: "quiz-severe-pain",
        question:
          "यदि माहवारी का दर्द लगातार पढ़ाई, काम या आराम में बाधा डाले, तो क्या करना चाहिए?",
        options: [
          "इसे नज़रअंदाज़ करें क्योंकि सबका दर्द एक जैसा होता है",
          "माहवारी के दौरान पानी पीना बंद कर दें",
          "योग्य स्वास्थ्य विशेषज्ञ से बात करने पर विचार करें",
          "मान लें कि कैलेंडर ऐप कारण का पता लगा लेगा",
        ],
        correctIndex: 2,
        explanation:
          "हल्की ऐंठन आम हो सकती है, लेकिन रोज़मर्रा के जीवन को प्रभावित करने वाला दर्द डॉक्टर से दिखाने योग्य होता है।",
      },
      {
        id: "quiz-apps-hormones",
        question: "क्या कोई ट्रैकिंग ऐप या क्विज़ आपके वास्तविक हार्मोन स्तर माप सकता है?",
        options: [
          "हाँ, केवल दिन गिनकर",
          "हाँ, लक्षणों के नोट्स पढ़कर",
          "नहीं, केवल डॉक्टर की सलाह से की गई लैब जाँच ही हार्मोन स्तर मापती है",
          "हाँ, तीन महीने लगातार दर्ज करने पर",
        ],
        correctIndex: 2,
        explanation:
          "कैलेंडर और लक्षण डायरी आपके पैटर्न समझने और डॉक्टर से चर्चा में मदद करते हैं, लेकिन ये रक्त के हार्मोन स्तर नहीं माप सकते।",
      },
    ],
  },
};
