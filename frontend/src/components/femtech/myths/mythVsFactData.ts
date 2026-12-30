import type { NarrationLanguage } from "../explore/narration";

export type MythTopicId =
  | "cycle-duration"
  | "menstrual-fluid"
  | "cramps-pain"
  | "irregular-periods"
  | "exercise"
  | "pms-symptoms"
  | "hygiene-products"
  | "hormones-health";

export interface MythLocalizedContent {
  topicTitle: string;
  myth: string;
  factHeadline: string;
  whyMythIsWrong: string;
  explanation: string;
  whyItMatters: string;
  didYouKnow: string;
  whenToConsult: string;
  narrationMyth: string;
  narrationFact: string;
}

export interface MythTopicItem {
  id: MythTopicId;
  order: number;
  sourceLabel: string;
  content: Record<NarrationLanguage, MythLocalizedContent>;
}

export interface QuizLocalizedContent {
  question: string;
  options: readonly [string, string, string, string];
  explanation: string;
}

export interface QuizQuestionItem {
  id: string;
  correctIndex: 0 | 1 | 2 | 3;
  topicId: MythTopicId;
  content: Record<NarrationLanguage, QuizLocalizedContent>;
}

export interface MythPageUiCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  exploredLabel: (count: number, total: number) => string;
  jumpToQuiz: string;
  mythBadge: string;
  factBadge: string;
  revealButton: string;
  hideButton: string;
  whyItMattersTitle: string;
  whyMythIsWrongTitle: string;
  didYouKnowTitle: string;
  whenToConsultTitle: string;
  sourcePrefix: string;
  prevTopic: string;
  nextTopic: string;
  allExploredBanner: string;
  startQuizButton: string;
  resetProgress: string;
  listenMyth: string;
  listenFact: string;
  pause: string;
  resume: string;
  stop: string;
  subtitleLabel: string;
  voiceUnavailableNote: string;
  quizEyebrow: string;
  quizTitle: string;
  quizSubtitle: string;
  questionCounter: (current: number, total: number) => string;
  correctLabel: string;
  incorrectLabel: string;
  correctAnswerPrefix: string;
  nextQuestion: string;
  seeScore: string;
  scoreHeading: (score: number, total: number) => string;
  scoreSummaryTitle: string;
  scoreMessageHigh: string;
  scoreMessageMid: string;
  scoreMessageLow: string;
  retakeQuiz: string;
  reviewCards: string;
  disclaimerTitle: string;
  disclaimerBody: string;
}

export const MYTH_PAGE_UI: Record<NarrationLanguage, MythPageUiCopy> = {
  en: {
    eyebrow: "Interactive Health Guide · 8 Topics",
    title: "Myth vs Fact",
    subtitle:
      "Flip each card to separate widely heard misconceptions from clear, medically reliable reproductive health facts.",
    exploredLabel: (count, total) => `${count} of ${total} explored`,
    jumpToQuiz: "Take 5-Question Quiz",
    mythBadge: "Common Myth",
    factBadge: "Evidence-Based Fact",
    revealButton: "Reveal Fact",
    hideButton: "Show Myth",
    whyItMattersTitle: "Why It Matters",
    whyMythIsWrongTitle: "Why This Myth Is Incorrect",
    didYouKnowTitle: "Did You Know?",
    whenToConsultTitle: "When to Ask a Doctor",
    sourcePrefix: "Educational reference:",
    prevTopic: "Previous Topic",
    nextTopic: "Next Topic",
    allExploredBanner:
      "You explored all 8 topics! Ready to check what you learned with a quick 5-question quiz?",
    startQuizButton: "Start Quiz",
    resetProgress: "Reset progress",
    listenMyth: "Listen to Myth",
    listenFact: "Listen to Fact",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    subtitleLabel: "Now reading",
    voiceUnavailableNote:
      "No voice pack installed in this browser for this language. Readable subtitles remain available.",
    quizEyebrow: "Knowledge Challenge · 5 Questions",
    quizTitle: "Check Your Understanding",
    quizSubtitle:
      "Answer five quick multiple-choice questions with instant explanations to reinforce what you explored.",
    questionCounter: (current, total) => `Question ${current} of ${total}`,
    correctLabel: "Correct!",
    incorrectLabel: "Not quite — learn the accurate answer below:",
    correctAnswerPrefix: "Correct answer:",
    nextQuestion: "Next Question",
    seeScore: "See Final Score",
    scoreHeading: (score, total) => `You scored ${score} / ${total}`,
    scoreSummaryTitle: "Question Breakdown",
    scoreMessageHigh:
      "Wonderful work! You have a strong, accurate grasp of menstrual and hormonal health basics.",
    scoreMessageMid:
      "Nice progress! Reviewing a couple of cards above will make every concept crystal clear.",
    scoreMessageLow:
      "Great start! Learning accurate body facts takes time — flip through the cards and try again whenever you like.",
    retakeQuiz: "Retake Quiz",
    reviewCards: "Review Cards",
    disclaimerTitle: "Educational Responsibility Notice",
    disclaimerBody:
      "These cards provide general reproductive health education based on reputable guidance (WHO, ACOG, NHS, MedlinePlus, Mayo Clinic). They do not diagnose conditions or replace advice from a qualified healthcare professional.",
  },
  te: {
    eyebrow: "ఇంటరాక్టివ్ ఆరోగ్య మార్గదర్శి · 8 అంశాలు",
    title: "అపోహ vs వాస్తవం",
    subtitle:
      "సాధారణంగా వినిపించే అపోహలను సరైన, వైద్యపరంగా నమ్మదగిన పునరుత్పత్తి ఆరోగ్య వాస్తవాల నుండి వేరు చేయడానికి ప్రతి కార్డును తిప్పండి.",
    exploredLabel: (count, total) => `${total} లో ${count} చూశారు`,
    jumpToQuiz: "5 ప్రశ్నల క్విజ్ రాయండి",
    mythBadge: "సాధారణ అపోహ",
    factBadge: "శాస్త్రీయ వాస్తవం",
    revealButton: "వాస్తవం చూడండి",
    hideButton: "అపోహ చూడండి",
    whyItMattersTitle: "ఇది ఎందుకు ముఖ్యం",
    whyMythIsWrongTitle: "ఈ అపోహ ఎందుకు తప్పు",
    didYouKnowTitle: "మీకు తెలుసా?",
    whenToConsultTitle: "వైద్యుడిని ఎప్పుడు సంప్రదించాలి",
    sourcePrefix: "విద్యా మూలం:",
    prevTopic: "మునుపటి అంశం",
    nextTopic: "తర్వాతి అంశం",
    allExploredBanner:
      "మీరు అన్ని 8 అంశాలను పూర్తి చేశారు! చిన్న 5 ప్రశ్నల క్విజ్‌తో మీ అవగాహనను పరీక్షించుకుందామా?",
    startQuizButton: "క్విజ్ ప్రారంభించండి",
    resetProgress: "పురోగతి రీసెట్",
    listenMyth: "అపోహ వినండి",
    listenFact: "వాస్తవం వినండి",
    pause: "ఆపండి",
    resume: "కొనసాగించండి",
    stop: "ముగించండి",
    subtitleLabel: "ఇప్పుడు చదువుతున్నది",
    voiceUnavailableNote:
      "ఈ బ్రౌజర్‌లో తెలుగు వాయిస్ ప్యాక్ లేదు. సబ్‌టైటిల్స్ చదువుకోవచ్చు.",
    quizEyebrow: "నాలెడ్జ్ ఛాలెంజ్ · 5 ప్రశ్నలు",
    quizTitle: "మీ అవగాహనను పరీక్షించుకోండి",
    quizSubtitle:
      "తక్షణ వివరణలతో ఐదు సులభమైన ప్రశ్నలకు సమాధానం ఇవ్వండి.",
    questionCounter: (current, total) => `ప్రశ్న ${current} / ${total}`,
    correctLabel: "సరైన సమాధానం!",
    incorrectLabel: "మంచి ప్రయత్నం — సరైన సమాధానం ఇక్కడ ఉంది:",
    correctAnswerPrefix: "సరైన సమాధానం:",
    nextQuestion: "తర్వాతి ప్రశ్న",
    seeScore: "చివరి స్కోర్ చూడండి",
    scoreHeading: (score, total) => `మీ స్కోర్ ${score} / ${total}`,
    scoreSummaryTitle: "ప్రశ్నల వివరణ",
    scoreMessageHigh:
      "అద్భుతం! నెలసరి మరియు హార్మోన్ ఆరోగ్యంపై మీకు స్పష్టమైన అవగాహన ఉంది.",
    scoreMessageMid:
      "మంచి పురోగతి! పై కార్డులను మరోసారి చూస్తే అన్ని విషయాలు ఇంకా స్పష్టమవుతాయి.",
    scoreMessageLow:
      "మంచి ప్రారంభం! సరైన ఆరోగ్య విషయాలను తెలుసుకోవడానికి కార్డులను మళ్లీ చదివి ప్రయత్నించండి.",
    retakeQuiz: "మళ్లీ క్విజ్ రాయండి",
    reviewCards: "కార్డులు చూడండి",
    disclaimerTitle: "విద్యాపరమైన బాధ్యత గమనిక",
    disclaimerBody:
      "ఈ సమాచారం సాధారణ ఆరోగ్య అవగాహన కోసం మాత్రమే (WHO, ACOG, NHS, MedlinePlus, Mayo Clinic). ఇది రోగ నిర్ధారణ కాదు మరియు వైద్యుల సలహాకు ప్రత్యామ్నాయం కాదు.",
  },
  hi: {
    eyebrow: "इंटरैक्टिव स्वास्थ्य मार्गदर्शिका · 8 विषय",
    title: "मिथक बनाम तथ्य",
    subtitle:
      "प्रचलित गलतफहमियों को स्पष्ट और विश्वसनीय प्रजनन स्वास्थ्य तथ्यों से अलग करने के लिए प्रत्येक कार्ड को पलटें।",
    exploredLabel: (count, total) => `${total} में से ${count} देखे गए`,
    jumpToQuiz: "5 प्रश्नों की क्विज़ लें",
    mythBadge: "आम मिथक",
    factBadge: "प्रमाणित तथ्य",
    revealButton: "तथ्य जानें",
    hideButton: "मिथक देखें",
    whyItMattersTitle: "यह क्यों ज़रूरी है",
    whyMythIsWrongTitle: "यह मिथक गलत क्यों है",
    didYouKnowTitle: "क्या आप जानते हैं?",
    whenToConsultTitle: "डॉक्टर से कब पूछें",
    sourcePrefix: "शैक्षिक संदर्भ:",
    prevTopic: "पिछला विषय",
    nextTopic: "अगला विषय",
    allExploredBanner:
      "आपने सभी 8 विषय देख लिए हैं! क्या आप 5 प्रश्नों की छोटी क्विज़ से अपनी समझ जाँचने के लिए तैयार हैं?",
    startQuizButton: "क्विज़ शुरू करें",
    resetProgress: "प्रगति रीसेट करें",
    listenMyth: "मिथक सुनें",
    listenFact: "तथ्य सुनें",
    pause: "रोकें",
    resume: "जारी रखें",
    stop: "बंद करें",
    subtitleLabel: "अभी पढ़ा जा रहा है",
    voiceUnavailableNote:
      "इस ब्राउज़र में हिन्दी वॉइस पैक उपलब्ध नहीं है। सबटाइटल पढ़े जा सकते हैं।",
    quizEyebrow: "नॉलेज चैलेंज · 5 प्रश्न",
    quizTitle: "अपनी समझ जाँचें",
    quizSubtitle:
      "त्वरित व्याख्या के साथ पाँच बहुविकल्पीय प्रश्नों के उत्तर दें।",
    questionCounter: (current, total) => `प्रश्न ${current} / ${total}`,
    correctLabel: "सही उत्तर!",
    incorrectLabel: "अच्छा प्रयास — सही उत्तर यहाँ देखें:",
    correctAnswerPrefix: "सही उत्तर:",
    nextQuestion: "अगला प्रश्न",
    seeScore: "अंतिम स्कोर देखें",
    scoreHeading: (score, total) => `आपका स्कोर ${score} / ${total}`,
    scoreSummaryTitle: "प्रश्नों का सारांश",
    scoreMessageHigh:
      "शानदार! आपको मासिक और हार्मोन स्वास्थ्य की बहुत अच्छी और सटीक जानकारी है।",
    scoreMessageMid:
      "अच्छी प्रगति! ऊपर के कुछ कार्ड दोबारा देखने से हर बात और साफ़ हो जाएगी।",
    scoreMessageLow:
      "अच्छी शुरुआत! सही जानकारी सीखने में समय लगता है — कार्ड फिर से पढ़ें और दोबारा प्रयास करें।",
    retakeQuiz: "क्विज़ दोबारा दें",
    reviewCards: "कार्ड देखें",
    disclaimerTitle: "शैक्षिक जिम्मेदारी सूचना",
    disclaimerBody:
      "यह सामग्री केवल सामान्य प्रजनन स्वास्थ्य शिक्षा के लिए है (WHO, ACOG, NHS, MedlinePlus, Mayo Clinic)। यह किसी बीमारी का निदान नहीं करती और डॉक्टर की सलाह का विकल्प नहीं है।",
  },
};

export const MYTH_TOPICS: readonly MythTopicItem[] = [
  {
    id: "cycle-duration",
    order: 1,
    sourceLabel: "ACOG & NHS",
    content: {
      en: {
        topicTitle: "Menstrual Cycle Duration",
        myth: "Every healthy menstrual cycle is exactly 28 days, and ovulation always happens on Day 14.",
        factHeadline: "Healthy cycles naturally fall across a wide range.",
        whyMythIsWrong:
          "28 days is simply a textbook average, not a biological rule. Hormone timing varies naturally across people and even across months for the same person.",
        explanation:
          "For most adults, a typical cycle lasts between 21 and 35 days—and can vary by a few days from month to month. During the first years after puberty, cycles may be even wider as the body settles into a rhythm. Ovulation timing shifts with each cycle too.",
        whyItMatters:
          "Expecting a rigid 28-day calendar causes unnecessary worry and makes people assume a completely healthy body is 'wrong.'",
        didYouKnow:
          "Only around 10–15% of menstrual cycles are strictly 28 days long; slight variation between months is completely normal.",
        whenToConsult:
          "Speak with a doctor if cycles are regularly shorter than 21 days, longer than 35 days in adulthood, or suddenly stop.",
        narrationMyth:
          "Common myth: Every healthy menstrual cycle is exactly 28 days, and ovulation always happens on Day 14.",
        narrationFact:
          "Fact: Healthy cycles naturally fall across a wide range. For most adults, a typical cycle lasts between 21 and 35 days, and can vary from month to month. Ovulation timing shifts with each cycle too. Why it matters: Expecting a rigid 28-day calendar causes unnecessary worry. Did you know? Only about 10 to 15 percent of cycles are strictly 28 days long.",
      },
      te: {
        topicTitle: "నెలసరి చక్రం వ్యవధి",
        myth: "ప్రతి ఆరోగ్యకరమైన నెలసరి చక్రం ఖచ్చితంగా 28 రోజులు ఉంటుంది మరియు అండోత్సర్గం ఎల్లప్పుడూ 14వ రోజునే జరుగుతుంది.",
        factHeadline: "ఆరోగ్యకరమైన చక్రాలు సహజంగా వేర్వేరు రోజులు ఉంటాయి.",
        whyMythIsWrong:
          "28 రోజులు అనేది పుస్తకాలలో చెప్పే సగటు మాత్రమే, ప్రతి ఒక్కరికీ వర్తించే ఖచ్చితమైన నియమం కాదు. హార్మోన్ల సమయం సహజంగా మారుతుంది.",
        explanation:
          "పెద్దవారిలో సాధారణ నెలసరి చక్రం 21 నుండి 35 రోజుల మధ్య ఉంటుంది. నెలనెలా కొన్ని రోజులు ముందుకు లేదా వెనక్కి రావడం సహజం. యుక్తవయస్సు మొదటి సంవత్సరాలలో ఇంకాస్త మార్పు ఉండవచ్చు. అండోత్సర్గం రోజు కూడా చక్రం ప్రకారం మారుతుంది.",
        whyItMatters:
          "ప్రతిసారీ ఖచ్చితంగా 28 రోజులే ఉండాలని అనుకోవడం వల్ల ఆరోగ్యంగా ఉన్నప్పటికీ అనవసర ఆందోళన కలుగుతుంది.",
        didYouKnow:
          "కేవలం 10 నుండి 15 శాతం చక్రాలు మాత్రమే సరిగ్గా 28 రోజులు ఉంటాయి.",
        whenToConsult:
          "పెద్దవారిలో చక్రం తరచుగా 21 రోజుల కంటే తక్కువగా లేదా 35 రోజుల కంటే ఎక్కువగా ఉంటే వైద్యుడిని సంప్రదించండి.",
        narrationMyth:
          "అపోహ: ప్రతి ఆరోగ్యకరమైన నెలసరి చక్రం ఖచ్చితంగా 28 రోజులు ఉంటుంది మరియు అండోత్సర్గం 14వ రోజునే జరుగుతుంది.",
        narrationFact:
          "వాస్తవం: పెద్దవారిలో సాధారణ చక్రం 21 నుండి 35 రోజుల మధ్య ఉంటుంది. నెలనెలా కొన్ని రోజులు మారడం సహజం. కేవలం 10 నుండి 15 శాతం చక్రాలు మాత్రమే సరిగ్గా 28 రోజులు ఉంటాయి.",
      },
      hi: {
        topicTitle: "मासिक चक्र की अवधि",
        myth: "हर स्वस्थ मासिक चक्र बिल्कुल 28 दिन का होता है और ओव्यूलेशन हमेशा 14वें दिन होता है।",
        factHeadline: "स्वस्थ चक्रों की लंबाई अलग-अलग हो सकती है।",
        whyMythIsWrong:
          "28 दिन केवल एक औसत संख्या है, कोई अनिवार्य नियम नहीं। हर व्यक्ति और हर महीने में हार्मोन का समय स्वाभाविक रूप से थोड़ा बदलता है।",
        explanation:
          "अधिकांश वयस्कों में सामान्य चक्र 21 से 35 दिनों के बीच होता है और महीने-दर-महीने थोड़ा बदल सकता है। किशोरावस्था के शुरुआती वर्षों में यह अंतर और बड़ा हो सकता है। ओव्यूलेशन का दिन भी हर व्यक्ति और हर चक्र में बदलता है।",
        whyItMatters:
          "28 दिन के सख्त नियम की उम्मीद करने से बिल्कुल स्वस्थ शरीर के बारे में भी अनावश्यक चिंता होती है।",
        didYouKnow:
          "सिर्फ 10 से 15 प्रतिशत मासिक चक्र ही ठीक 28 दिनों के होते हैं।",
        whenToConsult:
          "यदि चक्र बार-बार 21 दिन से कम या 35 दिन से अधिक का हो, या अचानक बंद हो जाए, तो डॉक्टर से मिलें।",
        narrationMyth:
          "मिथक: हर स्वस्थ मासिक चक्र बिल्कुल 28 दिन का होता है और ओव्यूलेशन हमेशा 14वें दिन होता है।",
        narrationFact:
          "तथ्य: अधिकांश वयस्कों में सामान्य चक्र 21 से 35 दिनों का होता है और थोड़ा बदल सकता है। केवल 10 से 15 प्रतिशत चक्र ही ठीक 28 दिन के होते हैं।",
      },
    },
  },
  {
    id: "menstrual-fluid",
    order: 2,
    sourceLabel: "WHO & MedlinePlus",
    content: {
      en: {
        topicTitle: "Menstrual Blood & Fluid",
        myth: "Menstrual blood is dirty, impure, or toxic blood the body needs to flush out.",
        factHeadline: "Menstrual fluid is normal, healthy biological tissue.",
        whyMythIsWrong:
          "Menstrual blood circulates through the exact same healthy blood vessels as the rest of your body and contains zero toxins or waste poisons.",
        explanation:
          "Menstrual fluid is made of ordinary blood, shed uterine lining (endometrium), natural cervical mucus, and healthy vaginal secretions. It contains no toxins or 'impure' substances—it is simply the body refreshing its uterine lining.",
        whyItMatters:
          "Stigma around 'impurity' harms confidence and can prevent people from resting, eating well, or asking doctors for care.",
        didYouKnow:
          "An entire period usually releases only about 30 to 80 milliliters (roughly 2 to 5 tablespoons) of fluid in total.",
        whenToConsult:
          "Check with a clinician if you soak a pad or tampon every hour for several hours, pass very large clots, or notice a strong unusual odor.",
        narrationMyth:
          "Common myth: Menstrual blood is dirty, impure, or toxic blood the body needs to flush out.",
        narrationFact:
          "Fact: Menstrual fluid is clean, healthy tissue made of ordinary blood, shed uterine lining, and natural secretions. It contains no toxins. Why it matters: Stigma harms confidence and stops people from getting care. Did you know? Most periods release only about 2 to 5 tablespoons of fluid in total.",
      },
      te: {
        topicTitle: "నెలసరి రక్తం & ద్రవం",
        myth: "నెలసరి రక్తం మురికిది, అశుద్ధమైనది లేదా శరీరం బయటకు పంపే విష రక్తం.",
        factHeadline: "నెలసరి ద్రవం పూర్తిగా ఆరోగ్యకరమైన సహజ కణజాలం.",
        whyMythIsWrong:
          "ఇది శరీరమంతటా ప్రవహించే అదే సాధారణ ఆరోగ్యకరమైన రక్తం; ఇందులో ఎలాంటి విషపూరిత లేదా అశుద్ధ పదార్థాలు ఉండవు.",
        explanation:
          "నెలసరి ద్రవంలో సాధారణ రక్తం, విడిపోయిన గర్భాశయ లోపలి పొర, సహజ శ్లేష్మం మరియు సాధారణ స్రావాలు ఉంటాయి. ఇందులో ఎలాంటి విష పదార్థాలు లేదా మలినాలు ఉండవు. ఇది శరీరం తన పొరను పునరుద్ధరించుకునే సహజ ప్రక్రియ.",
        whyItMatters:
          "అశుద్ధత అనే అపోహ ఆత్మవిశ్వాసాన్ని దెబ్బతీస్తుంది మరియు అవసరమైనప్పుడు వైద్య సహాయం పొందకుండా అడ్డుకుంటుంది.",
        didYouKnow:
          "మొత్తం నెలసరి సమయంలో సాధారణంగా సుమారు 30 నుండి 80 మిల్లీలీటర్ల (2 నుండి 5 టేబుల్‌స్పూన్ల) ద్రవం మాత్రమే బయటకు వస్తుంది.",
        whenToConsult:
          "వరుసగా కొన్ని గంటలపాటు ప్రతి గంటకు ఒక ప్యాడ్ పూర్తిగా తడిస్తే లేదా పెద్ద గడ్డలు పడితే వైద్యుడిని సంప్రదించండి.",
        narrationMyth:
          "అపోహ: నెలసరి రక్తం మురికిది లేదా శరీరం బయటకు పంపే విష రక్తం.",
        narrationFact:
          "వాస్తవం: నెలసరి ద్రవంలో సాధారణ రక్తం, గర్భాశయ పొర మరియు సహజ స్రావాలు మాత్రమే ఉంటాయి. ఇందులో విష పదార్థాలు లేవు. సాధారణంగా మొత్తం నెలసరిలో 2 నుండి 5 టేబుల్‌స్పూన్ల ద్రవం మాత్రమే విడుదల అవుతుంది.",
      },
      hi: {
        topicTitle: "माहवारी का रक्त और तरल",
        myth: "माहवारी का रक्त गंदा, अशुद्ध या शरीर से निकलने वाला ज़हरीला खून होता है।",
        factHeadline: "माहवारी का तरल सामान्य और स्वस्थ शारीरिक ऊतक है।",
        whyMythIsWrong:
          "यह वही सामान्य रक्त है जो पूरे शरीर में बहता है; इसमें कोई भी ज़हरीला या अशुद्ध पदार्थ नहीं होता।",
        explanation:
          "माहवारी के तरल में सामान्य रक्त, गर्भाशय की झड़ी हुई परत (एंडोमेट्रियम) और प्राकृतिक स्राव होते हैं। इसमें कोई विषाक्त या अशुद्ध पदार्थ नहीं होता—यह शरीर की स्वाभाविक नवीनीकरण प्रक्रिया है।",
        whyItMatters:
          "अशुद्धता से जुड़ा संकोच आत्मविश्वास घटाता है और ज़रूरत पड़ने पर डॉक्टर से बात करने से रोकता है।",
        didYouKnow:
          "पूरी माहवारी के दौरान आमतौर पर केवल 30 से 80 मिलीलीटर (लगभग 2 से 5 बड़े चम्मच) तरल निकलता है।",
        whenToConsult:
          "यदि लगातार कुछ घंटों तक हर घंटे पैड पूरी तरह भर जाए या बहुत बड़े थक्के आएँ, तो डॉक्टर से सलाह लें।",
        narrationMyth:
          "मिथक: माहवारी का रक्त गंदा या अशुद्ध होता है।",
        narrationFact:
          "तथ्य: माहवारी के तरल में सामान्य रक्त, गर्भाशय की परत और प्राकृतिक स्राव होते हैं। इसमें कोई गंदगी या ज़हर नहीं होता। पूरी माहवारी में आमतौर पर 2 से 5 बड़े चम्मच तरल निकलता है।",
      },
    },
  },
  {
    id: "cramps-pain",
    order: 3,
    sourceLabel: "ACOG & Mayo Clinic",
    content: {
      en: {
        topicTitle: "Period Cramps & Pain",
        myth: "Severe, life-disrupting period pain is normal and something you simply have to endure.",
        factHeadline: "Mild cramps are common, but severe pain deserves care.",
        whyMythIsWrong:
          "Normal uterine contractions cause mild discomfort, not debilitating pain. Intense pain can signal underlying, treatable health conditions.",
        explanation:
          "Mild to moderate cramps happen when natural chemicals called prostaglandins help the uterus gently contract. However, pain so strong that it makes you miss school, work, or daily routines is not something you should have to ignore.",
        whyItMatters:
          "Dismissing severe pain can delay helpful treatments or evaluation for conditions like endometriosis or fibroids.",
        didYouKnow:
          "Gentle warmth (like a heating pad or warm bath) relaxes uterine muscles and can soothe everyday cramps alongside rest.",
        whenToConsult:
          "See a healthcare professional if pain stops daily activities, keeps getting worse, or does not improve with standard comfort measures.",
        narrationMyth:
          "Common myth: Severe, life-disrupting period pain is normal and something you simply have to endure.",
        narrationFact:
          "Fact: Mild to moderate cramps are common, caused by natural contractions of the uterus. However, severe pain that disrupts school, work, or daily life deserves medical care and should not be ignored. Gentle warmth and rest can help ease everyday cramps.",
      },
      te: {
        topicTitle: "నెలసరి నొప్పి & తిమ్మిర్లు",
        myth: "రోజువారీ పనులను ఆపేంత తీవ్రమైన నెలసరి నొప్పి సాధారణమే, దాన్ని భరించక తప్పదు.",
        factHeadline: "తేలికపాటి నొప్పి సహజం, కానీ తీవ్రమైన నొప్పికి వైద్య సలహా అవసరం.",
        whyMythIsWrong:
          "సాధారణ గర్భాశయ సంకోచాలు తేలికపాటి అసౌకర్యాన్నే కలిగిస్తాయి. రోజువారీ పనులను ఆపేంత తీవ్ర నొప్పి చికిత్స చేయగల ఆరోగ్య సమస్యకు సంకేతం కావచ్చు.",
        explanation:
          "గర్భాశయం సున్నితంగా సంకోచించడంలో సహాయపడే ప్రోస్టాగ్లాండిన్స్ వల్ల తేలికపాటి నొప్పి రావడం సహజం. కానీ పాఠశాల, ఉద్యోగం లేదా రోజువారీ పనులు చేయలేనంత తీవ్రమైన నొప్పిని నిర్లక్ష్యం చేయాల్సిన అవసరం లేదు.",
        whyItMatters:
          "తీవ్రమైన నొప్పిని సాధారణంగా భావిస్తే ఎండోమెట్రియోసిస్ లేదా ఫైబ్రాయిడ్స్ వంటి సమస్యల నిర్ధారణ ఆలస్యం కావచ్చు.",
        didYouKnow:
          "గోరువెచ్చని నీటి సంచి (హీటింగ్ ప్యాడ్) గర్భాశయ కండరాలను విశ్రాంతి పరిచి నొప్పిని తగ్గించగలదు.",
        whenToConsult:
          "నొప్పి రోజువారీ జీవితానికి ఆటంకం కలిగిస్తే లేదా ప్రతి నెల ఎక్కువవుతుంటే వైద్యుడిని సంప్రదించండి.",
        narrationMyth:
          "అపోహ: తీవ్రమైన నెలసరి నొప్పి సాధారణమే మరియు దాన్ని భరించక తప్పదు.",
        narrationFact:
          "వాస్తవం: తేలికపాటి నొప్పి సహజం. కానీ రోజువారీ పనులకు ఆటంకం కలిగించే తీవ్రమైన నొప్పిని నిర్లక్ష్యం చేయకూడదు. వైద్యుడి సలహాతో సరైన ఉపశమనం పొందవచ్చు.",
      },
      hi: {
        topicTitle: "पीरियड क्रैम्प्स और दर्द",
        myth: "रोज़मर्रा के काम रोकने वाला तेज़ माहवारी दर्द सामान्य है और इसे चुपचाप सहना पड़ता है।",
        factHeadline: "हल्का दर्द आम है, पर तेज़ दर्द की जाँच ज़रूरी है।",
        whyMythIsWrong:
          "गर्भाशय के सामान्य संकुचन से हल्की असुविधा होती है, असहनीय दर्द नहीं। बहुत तेज़ दर्द किसी उपचार योग्य स्वास्थ्य समस्या का संकेत हो सकता है।",
        explanation:
          "प्रोस्टाग्लैंडिन नामक प्राकृतिक रसायन गर्भाशय को धीरे से सिकोड़ने में मदद करते हैं, जिससे हल्का या मध्यम दर्द हो सकता है। लेकिन इतना तेज़ दर्द जो पढ़ाई, काम या नींद बिगाड़े, उसे अनदेखा नहीं करना चाहिए।",
        whyItMatters:
          "तेज़ दर्द को नज़रअंदाज़ करने से एंडोमेट्रियोसिस या फाइब्रॉइड जैसी स्थितियों की पहचान और राहत में देरी हो सकती है।",
        didYouKnow:
          "हल्की गर्माहट (जैसे हीटिंग पैड या गुनगुना स्नान) मांसपेशियों को आराम देकर रोज़मर्रा के क्रैम्प्स में राहत देती है।",
        whenToConsult:
          "यदि दर्द रोज़ के काम रोक दे, समय के साथ बढ़े, या आराम से ठीक न हो, तो डॉक्टर से परामर्श लें।",
        narrationMyth:
          "मिथक: बहुत तेज़ माहवारी दर्द सामान्य है और इसे सहना पड़ता है।",
        narrationFact:
          "तथ्य: हल्का दर्द आम है, लेकिन रोज़मर्रा के जीवन को रोकने वाला तेज़ दर्द अनदेखा नहीं करना चाहिए। डॉक्टर से सही मदद ली जा सकती है।",
      },
    },
  },
  {
    id: "irregular-periods",
    order: 4,
    sourceLabel: "NHS & Mayo Clinic",
    content: {
      en: {
        topicTitle: "Irregular Periods & Hormones",
        myth: "If a period arrives early or late even once, it automatically means you have a hormone disorder.",
        factHeadline: "Occasional shifts are common and often temporary.",
        whyMythIsWrong:
          "A single early or late cycle cannot diagnose a hormone condition—the brain-ovary axis naturally responds to short-term stress, sleep, travel, or illness.",
        explanation:
          "Your brain-to-ovary signaling is sensitive to everyday life. A stressful week, poor sleep, travel across time zones, viral illness, or sudden shifts in nutrition or exercise can gently delay or shift ovulation and period timing once in a while.",
        whyItMatters:
          "One unusual month does not equal a diagnosis. Tracking patterns over several months gives far clearer information for you and a clinician.",
        didYouKnow:
          "A single stressful exam week or long flight can push ovulation back by several days, shifting your period date too.",
        whenToConsult:
          "Speak with a doctor if periods remain unpredictable for several cycles in a row, stop for 3+ months, or come with concerning symptoms.",
        narrationMyth:
          "Common myth: If a period arrives early or late even once, it automatically means you have a hormone disorder.",
        narrationFact:
          "Fact: Occasional shifts are common and often temporary. Stress, sleep changes, travel, illness, or intense exercise can nudge a period earlier or later once in a while. Tracking patterns over several months is much more helpful than judging a single cycle.",
      },
      te: {
        topicTitle: "అనియమిత నెలసరి & హార్మోన్లు",
        myth: "నెలసరి ఒక్కసారి త్వరగా లేదా ఆలస్యంగా వచ్చినా ఖచ్చితంగా హార్మోన్ల లోపం ఉన్నట్టే.",
        factHeadline: "అప్పుడప్పుడు తేదీ మారడం సాధారణం మరియు తాత్కాలికం.",
        whyMythIsWrong:
          "ఒక్కసారి తేదీ మారినంత మాత్రాన హార్మోన్ సమస్య ఉన్నట్లు నిర్ధారించలేం. తాత్కాలిక ఒత్తిడి లేదా అనారోగ్యం వల్ల శరీరం సహజంగా స్పందిస్తుంది.",
        explanation:
          "ఒత్తిడి, నిద్ర తక్కువ కావడం, ప్రయాణాలు, జ్వరం లేదా ఆహార/వ్యాయామ మార్పులు అప్పుడప్పుడు అండోత్సర్గాన్ని మరియు నెలసరి తేదీని కొంచెం మార్చగలవు.",
        whyItMatters:
          "ఒక్క నెల మార్పుతో రోగ నిర్ధారణ చేయలేం. కొన్ని నెలల పాటు ట్రాక్ చేయడం వల్ల స్పష్టమైన చిత్రం తెలుస్తుంది.",
        didYouKnow:
          "ఒత్తిడితో కూడిన పరీక్షల వారం లేదా సుదీర్ఘ ప్రయాణం అండోత్సర్గాన్ని కొన్ని రోజులు వాయిదా వేయగలదు.",
        whenToConsult:
          "వరుసగా కొన్ని నెలలు అనియమితంగా ఉన్నా లేదా 3 నెలలకు పైగా రాకపోయినా వైద్యుడిని సంప్రదించండి.",
        narrationMyth:
          "అపోహ: నెలసరి ఒక్కసారి ఆలస్యంగా వచ్చినా హార్మోన్ల సమస్య ఉన్నట్టే.",
        narrationFact:
          "వాస్తవం: ఒత్తిడి, ప్రయాణం, నిద్ర మార్పులు లేదా అనారోగ్యం వల్ల అప్పుడప్పుడు తేదీ మారడం సాధారణం. కొన్ని నెలల పాటు ట్రాక్ చేస్తే అసలు నమూనా స్పష్టమవుతుంది.",
      },
      hi: {
        topicTitle: "अनियमित पीरियड्स और हार्मोन",
        myth: "अगर एक बार भी पीरियड जल्दी या देर से आए, तो इसका मतलब पक्का हार्मोनल बीमारी है।",
        factHeadline: "कभी-कभार तारीख़ बदलना सामान्य और अस्थायी होता है।",
        whyMythIsWrong:
          "केवल एक बार तारीख़ आगे-पीछे होने से कोई हार्मोनल बीमारी तय नहीं होती; शरीर अल्पकालिक तनाव, नींद या बीमारी पर स्वाभाविक रूप से प्रतिक्रिया करता है।",
        explanation:
          "मस्तिष्क और अंडाशय के बीच का संकेत तनाव, नींद की कमी, लंबी यात्रा, बीमारी या खान-पान और व्यायाम में अचानक बदलाव से प्रभावित हो सकता है। इसलिए कभी-कभी तारीख़ आगे-पीछे होना आम है।",
        whyItMatters:
          "एक अलग महीने से किसी बीमारी की पुष्टि नहीं होती। कई महीनों के पैटर्न को नोट करना अधिक सटीक जानकारी देता है।",
        didYouKnow:
          "तनाव भरा एक सप्ताह या लंबी यात्रा भी ओव्यूलेशन को कुछ दिन पीछे कर सकती है।",
        whenToConsult:
          "यदि लगातार कई चक्र अनियमित रहें या तीन महीने तक पीरियड न आए, तो डॉक्टर से सलाह लें।",
        narrationMyth:
          "मिथक: एक बार भी पीरियड देर से आने का मतलब हार्मोनल विकार है।",
        narrationFact:
          "तथ्य: तनाव, नींद, यात्रा या बीमारी के कारण कभी-कभार तारीख़ बदलना आम और अस्थायी होता है। कई महीनों का ट्रैक रखना बेहतर समझ देता है।",
      },
    },
  },
  {
    id: "exercise",
    order: 5,
    sourceLabel: "WHO & ACOG",
    content: {
      en: {
        topicTitle: "Exercise During Menstruation",
        myth: "You must avoid all exercise and physical activity while on your period.",
        factHeadline: "Comfortable movement is safe—and often helpful.",
        whyMythIsWrong:
          "This idea comes from outdated cultural taboos rather than medicine. Light-to-moderate movement does not harm the uterus or worsen normal bleeding.",
        explanation:
          "There is no medical reason to avoid movement during menstruation. Walking, gentle yoga, stretching, swimming, or your usual workout can boost circulation and release mood-supporting endorphins. If you feel tired, lighter rest days are equally healthy.",
        whyItMatters:
          "Listening to your own energy lets you stay comfortable and active without unnecessary restrictions.",
        didYouKnow:
          "Regular gentle aerobic exercise may actually reduce the intensity of menstrual cramps over time.",
        whenToConsult:
          "Check with a clinician if you feel dizzy, unusually short of breath, or faint during routine movement.",
        narrationMyth:
          "Common myth: You must avoid all exercise and physical activity while on your period.",
        narrationFact:
          "Fact: Comfortable movement is safe and often helpful during your period. Walking, stretching, yoga, or your usual exercise can support circulation and mood. Rest is completely fine too—just listen to your body's energy.",
      },
      te: {
        topicTitle: "నెలసరి సమయంలో వ్యాయామం",
        myth: "నెలసరి సమయంలో ఎలాంటి వ్యాయామం లేదా శారీరక కదలిక చేయకూడదు.",
        factHeadline: "సౌకర్యవంతమైన వ్యాయామం సురక్షితమే కాదు, సహాయపడుతుంది కూడా.",
        whyMythIsWrong:
          "ఈ నమ్మకం వైద్య ఆధారాల వల్ల కాదు, పాత అపోహల వల్ల వచ్చింది. తేలికపాటి వ్యాయామం గర్భాశయానికి ఎలాంటి హాని చేయదు.",
        explanation:
          "నెలసరి సమయంలో నడక, యోగా, స్ట్రెచింగ్ లేదా మీకు సౌకర్యంగా ఉండే సాధారణ వ్యాయామం చేయడం రక్త ప్రసరణను మెరుగుపరుస్తుంది మరియు మనస్సును ఉల్లాసంగా ఉంచుతుంది. అలసటగా అనిపిస్తే విశ్రాంతి తీసుకోవడం కూడా మంచిదే.",
        whyItMatters:
          "మీ శరీరం చెప్పేదాన్ని వినడం వల్ల అనవసర పరిమితులు లేకుండా హాయిగా ఉండగలుగుతారు.",
        didYouKnow:
          "రోజూ తేలికపాటి వ్యాయామం చేయడం వల్ల కాలక్రమేణా నెలసరి నొప్పి తీవ్రత తగ్గే అవకాశం ఉంటుంది.",
        whenToConsult:
          "సాధారణ కదలికల్లో తలతిరగడం లేదా శ్వాస ఇబ్బందిగా ఉంటే వైద్యుడిని సంప్రదించండి.",
        narrationMyth:
          "అపోహ: నెలసరి సమయంలో ఎలాంటి వ్యాయామం చేయకూడదు.",
        narrationFact:
          "వాస్తవం: నడక, యోగా లేదా స్ట్రెచింగ్ వంటి సౌకర్యవంతమైన కదలికలు సురక్షితంగా ఉంటాయి మరియు నొప్పిని తగ్గించడంలో సహాయపడగలవు. అలసట ఉంటే విశ్రాంతి తీసుకోండి.",
      },
      hi: {
        topicTitle: "माहवारी के दौरान व्यायाम",
        myth: "पीरियड्स के दौरान सभी तरह का व्यायाम और शारीरिक गतिविधि बंद कर देनी चाहिए।",
        factHeadline: "सुविधाजनक हल्का व्यायाम सुरक्षित और फ़ायदेमंद होता है।",
        whyMythIsWrong:
          "यह धारणा चिकित्सा विज्ञान के बजाय पुरानी सामाजिक बातों से आई है। हल्की-मध्यम गतिविधि गर्भाशय को कोई नुकसान नहीं पहुँचाती।",
        explanation:
          "माहवारी के समय टहलना, स्ट्रेचिंग, योग या अपनी सामान्य सुविधाजनक कसरत करना बिल्कुल सुरक्षित है। यह रक्त संचार बेहतर करता है और मूड को सहारा देता है। थकान होने पर आराम चुनना भी उतना ही सही है।",
        whyItMatters:
          "अपनी ऊर्जा के अनुसार चलने से बिना अनावश्यक रोक-टोक के शरीर आरामदायक रहता है।",
        didYouKnow:
          "नियमित हल्का व्यायाम समय के साथ पीरियड क्रैम्प्स की तीव्रता को कम करने में मदद कर सकता है।",
        whenToConsult:
          "यदि सामान्य गतिविधि के दौरान चक्कर आएँ या असामान्य साँस फूले, तो डॉक्टर से मिलें।",
        narrationMyth:
          "मिथक: पीरियड्स के दौरान बिल्कुल व्यायाम नहीं करना चाहिए।",
        narrationFact:
          "तथ्य: टहलना, योग, स्ट्रेचिंग या हल्की कसरत बिल्कुल सुरक्षित है और मूड व आराम में मदद कर सकती है। थकान लगे तो आराम करना भी सही है।",
      },
    },
  },
  {
    id: "pms-symptoms",
    order: 6,
    sourceLabel: "ACOG & NHS",
    content: {
      en: {
        topicTitle: "PMS & Its Symptoms",
        myth: "PMS is just an exaggeration or something 'all in your head.'",
        factHeadline: "PMS reflects real biological brain-and-body shifts.",
        whyMythIsWrong:
          "Research clearly documents measurable hormonal fluctuations interacting with neurotransmitters like serotonin—PMS is physiological, not imaginary.",
        explanation:
          "Premenstrual syndrome (PMS) occurs in the luteal phase as estrogen and progesterone rise and then decline. These shifts interact with brain messengers like serotonin, causing real experiences such as bloating, fatigue, tenderness, headaches, or mood changes.",
        whyItMatters:
          "Recognizing PMS as real allows supportive self-care—sleep, hydration, gentle movement—and medical support when symptoms feel heavy.",
        didYouKnow:
          "A more intense condition called PMDD affects a smaller group of people and can be effectively supported with professional care.",
        whenToConsult:
          "Reach out to a clinician if premenstrual mood changes feel overwhelming, disrupt relationships, or keep you from daily life.",
        narrationMyth:
          "Common myth: PMS is just an exaggeration or something all in your head.",
        narrationFact:
          "Fact: PMS is real and linked to natural hormonal changes interacting with brain chemistry during the luteal phase. It can cause physical and emotional shifts like bloating, fatigue, and mood changes. If symptoms feel overwhelming, supportive medical care is available.",
      },
      te: {
        topicTitle: "PMS & దాని లక్షణాలు",
        myth: "PMS అనేది నిజమైనది కాదు, కేవలం మనసులో ఊహించుకోవడం మాత్రమే.",
        factHeadline: "PMS అనేది నిజమైన శారీరక మరియు హార్మోన్ మార్పుల ఫలితం.",
        whyMythIsWrong:
          "హార్మోన్ మార్పులు మరియు సెరోటోనిన్ వంటి మెదడు రసాయనాల మధ్య సంబంధాన్ని వైద్య పరిశోధనలు స్పష్టంగా నిర్ధారించాయి. ఇది ఊహ కాదు, నిజమైన జీవశాస్త్ర ప్రక్రియ.",
        explanation:
          "ల్యూటియల్ దశలో ఈస్ట్రోజెన్ మరియు ప్రొజెస్టెరాన్ స్థాయిలు మారుతున్నప్పుడు అవి సెరోటోనిన్ వంటి మెదడు రసాయనాలతో కలిసి పనిచేస్తాయి. అందుకే ఉబ్బరం, అలసట, తలనొప్పి లేదా మానసిక మార్పులు సహజంగా కనిపిస్తాయి.",
        whyItMatters:
          "PMS నిజమైనదని గుర్తిస్తే మంచి నిద్ర, నీరు తాగడం, విశ్రాంతి మరియు అవసరమైతే వైద్య సహాయం తీసుకోవడం సులభమవుతుంది.",
        didYouKnow:
          "కొందరిలో తీవ్రమైన లక్షణాలు ఉండే PMDD అనే పరిస్థితిని వైద్యుల సహాయంతో సమర్థవంతంగా నిర్వహించవచ్చు.",
        whenToConsult:
          "నెలసరికి ముందు మానసిక మార్పులు తీవ్రంగా ఉండి దైనందిన జీవితానికి ఆటంకం కలిగిస్తే వైద్యుడిని సంప్రదించండి.",
        narrationMyth:
          "అపోహ: PMS కేవలం మనసులో ఊహించుకోవడం మాత్రమే.",
        narrationFact:
          "వాస్తవం: PMS నిజమైన శారీరక మరియు హార్మోన్ మార్పుల వల్ల కలుగుతుంది. ఉబ్బరం, అలసట మరియు మూడ్ మార్పులు సహజంగా రావచ్చు. తీవ్రంగా అనిపిస్తే వైద్య సహాయం అందుబాటులో ఉంది.",
      },
      hi: {
        topicTitle: "PMS और इसके लक्षण",
        myth: "PMS सिर्फ़ बढ़ा-चढ़ाकर बताई गई बात है या सिर्फ़ दिमाग का वहम है।",
        factHeadline: "PMS वास्तविक हार्मोनल और शारीरिक बदलावों से जुड़ा है।",
        whyMythIsWrong:
          "वैज्ञानिक शोध स्पष्ट रूप से बताते हैं कि हार्मोन के बदलाव सेरोटोनिन जैसे मस्तिष्क रसायनों को प्रभावित करते हैं—इसलिए PMS पूरी तरह वास्तविक है।",
        explanation:
          "ल्यूटियल चरण में एस्ट्रोजन और प्रोजेस्टेरोन के उतार-चढ़ाव सेरोटोनिन जैसे मस्तिष्क संदेशवाहकों को प्रभावित करते हैं। इससे सूजन, थकान, संवेदनशीलता या मूड में वास्तविक बदलाव हो सकते हैं।",
        whyItMatters:
          "PMS को वास्तविक समझने से अच्छी नींद, आराम, संतुलित देखभाल और ज़रूरत होने पर सही उपचार मिलना आसान होता है।",
        didYouKnow:
          "अधिक गंभीर रूप (PMDD) कम लोगों में होता है, पर डॉक्टर की मदद से इसे अच्छी तरह संभाला जा सकता है।",
        whenToConsult:
          "यदि पीरियड से पहले मूड में बदलाव बहुत भारी लगें या रोज़मर्रा के जीवन को प्रभावित करें, तो डॉक्टर से बात करें।",
        narrationMyth:
          "मिथक: PMS सिर्फ़ एक वहम या अतिरंजना है।",
        narrationFact:
          "तथ्य: PMS वास्तविक हार्मोनल और मस्तिष्क रसायन के बदलावों से जुड़ा है। इससे थकान, सूजन और मूड में बदलाव हो सकते हैं। लक्षण भारी लगें तो चिकित्सकीय मदद उपलब्ध है।",
      },
    },
  },
  {
    id: "hygiene-products",
    order: 7,
    sourceLabel: "WHO & NHS",
    content: {
      en: {
        topicTitle: "Hygiene & Product Choices",
        myth: "Only one product type is safe, and internal options like cups or tampons are unsafe to use.",
        factHeadline: "Multiple menstrual products are safe when used cleanly.",
        whyMythIsWrong:
          "Properly used internal products do not harm reproductive health or fertility; safety depends on hygiene and timely changing, not choosing only pads.",
        explanation:
          "Pads, tampons, menstrual cups, discs, period underwear, and properly washed reusable cloth pads are all safe choices. What matters most for comfort and health is clean hands, regular changing or emptying, and choosing what fits your lifestyle.",
        whyItMatters:
          "Informed product choice promotes comfort, skin health, affordability, and sustainability without fear or myths.",
        didYouKnow:
          "Change disposable pads every 4–6 hours, tampons every 4–8 hours, and rinse/empty menstrual cups according to their guide (typically up to 8–12 hours).",
        whenToConsult:
          "Remove an internal product immediately and seek urgent medical care if you develop sudden high fever, rash, dizziness, or flu-like illness.",
        narrationMyth:
          "Common myth: Only one product type is safe, and internal options like cups or tampons are unsafe to use.",
        narrationFact:
          "Fact: Pads, tampons, menstrual cups, period underwear, and clean cloth pads are all safe when used properly. Clean hands and changing products on time matter most for healthy menstrual care.",
      },
      te: {
        topicTitle: "పరిశుభ్రత & ఉత్పత్తుల ఎంపిక",
        myth: "ఒకే ఒక రకమైన ఉత్పత్తి మాత్రమే సురక్షితం, కప్పులు లేదా ట్యాంపన్లు సురక్షితం కాదు.",
        factHeadline: "సరిగ్గా వాడితే అనేక నెలసరి ఉత్పత్తులు సురక్షితమే.",
        whyMythIsWrong:
          "కప్పులు లేదా ట్యాంపన్లను సరిగ్గా వాడితే పునరుత్పత్తి ఆరోగ్యానికి ఎలాంటి హాని ఉండదు. భద్రత అనేది శుభ్రత మరియు సమయానికి మార్చుకోవడంపై ఆధారపడి ఉంటుంది.",
        explanation:
          "ప్యాడ్‌లు, ట్యాంపన్లు, మెన్స్ట్రువల్ కప్పులు, పీరియడ్ అండర్‌వేర్ మరియు శుభ్రంగా ఉతికిన గుడ్డ ప్యాడ్‌లు అన్నీ సురక్షితమైన ఎంపికలే. శుభ్రమైన చేతులు మరియు సమయానికి మార్చుకోవడం అన్నింటికంటే ముఖ్యం.",
        whyItMatters:
          "సరైన అవగాహన ఉంటే భయం లేకుండా మీకు సౌకర్యంగా, ఆరోగ్యంగా ఉండే ఎంపిక చేసుకోవచ్చు.",
        didYouKnow:
          "సాధారణంగా ప్యాడ్‌లను 4–6 గంటలకు ఒకసారి, ట్యాంపన్లను 4–8 గంటలకు ఒకసారి మార్చుకోవాలి.",
        whenToConsult:
          "హఠాత్తుగా తీవ్ర జ్వరం, దద్దుర్లు లేదా తలతిరగడం కనిపిస్తే వెంటనే వైద్య సహాయం పొందండి.",
        narrationMyth:
          "అపోహ: ఒకే ఒక రకమైన ఉత్పత్తి మాత్రమే సురక్షితం.",
        narrationFact:
          "వాస్తవం: ప్యాడ్‌లు, ట్యాంపన్లు, మెన్స్ట్రువల్ కప్పులు మరియు శుభ్రమైన గుడ్డ ప్యాడ్‌లు అన్నీ సరిగ్గా వాడితే సురక్షితమే. సమయానికి మార్చుకోవడం మరియు శుభ్రత ముఖ్యం.",
      },
      hi: {
        topicTitle: "स्वच्छता और उत्पादों का चुनाव",
        myth: "केवल एक ही तरह का उत्पाद सुरक्षित है, और कप या टैम्पोन जैसे विकल्प सुरक्षित नहीं हैं।",
        factHeadline: "सही तरीक़े से उपयोग किए गए कई विकल्प सुरक्षित हैं।",
        whyMythIsWrong:
          "सही तरीक़े से उपयोग करने पर कप या टैम्पोन प्रजनन स्वास्थ्य को नुकसान नहीं पहुँचाते। सुरक्षा स्वच्छता और समय पर बदलने पर निर्भर करती है।",
        explanation:
          "पैड, टैम्पोन, मेंस्ट्रुअल कप, पीरियड अंडरवियर और अच्छी तरह धोकर सुखाए गए कपड़े के पैड—सभी सुरक्षित विकल्प हैं। सबसे ज़्यादा मायने रखता है साफ़ हाथ, समय पर बदलना और आपकी अपनी सुविधा।",
        whyItMatters:
          "सही जानकारी से बिना डर के आरामदायक, सुरक्षित और किफ़ायती विकल्प चुनना आसान होता है।",
        didYouKnow:
          "आमतौर पर पैड हर 4–6 घंटे में और टैम्पोन हर 4–8 घंटे में बदलना चाहिए; कप को निर्देशानुसार समय पर ख़ाली करके धोएँ।",
        whenToConsult:
          "यदि अचानक तेज़ बुखार, चकत्ते या चक्कर आएँ, तो तुरंत उत्पाद हटाकर डॉक्टर से संपर्क करें।",
        narrationMyth:
          "मिथक: केवल एक ही तरह का उत्पाद सुरक्षित होता है।",
        narrationFact:
          "तथ्य: पैड, टैम्पोन, मेंस्ट्रुअल कप, पीरियड अंडरवियर और साफ़ कपड़े के पैड सभी सही उपयोग के साथ सुरक्षित हैं। साफ़ हाथ और समय पर बदलना सबसे ज़रूरी है।",
      },
    },
  },
  {
    id: "hormones-health",
    order: 8,
    sourceLabel: "Endocrine Society & MedlinePlus",
    content: {
      en: {
        topicTitle: "Hormones & Whole-Body Health",
        myth: "Estrogen and progesterone only matter for periods and pregnancy.",
        factHeadline: "Reproductive hormones support health across the whole body.",
        whyMythIsWrong:
          "Estrogen and progesterone receptors exist in bone, brain, heart, and skin tissues—so their effects reach far beyond the uterus.",
        explanation:
          "Estrogen and progesterone do far more than regulate cycles. They help support strong bones, cardiovascular function, brain focus, sleep quality, skin elasticity, temperature regulation, and metabolic balance throughout every stage of life.",
        whyItMatters:
          "Understanding hormones as whole-body messengers encourages lifelong care—from nutrition and movement to sleep and checkups.",
        didYouKnow:
          "Bone-building cells respond directly to estrogen, which is why bone care matters both during younger years and after menopause.",
        whenToConsult:
          "Speak with a doctor if persistent fatigue, unexplained weight shifts, sleep trouble, or major cycle changes affect your wellbeing.",
        narrationMyth:
          "Common myth: Estrogen and progesterone only matter for periods and pregnancy.",
        narrationFact:
          "Fact: Reproductive hormones support health across the entire body, including strong bones, heart health, brain focus, sleep, skin, and metabolic balance at every stage of life.",
      },
      te: {
        topicTitle: "హార్మోన్లు & సంపూర్ణ ఆరోగ్యం",
        myth: "ఈస్ట్రోజెన్ మరియు ప్రొజెస్టెరాన్ కేవలం నెలసరి మరియు గర్భధారణకు మాత్రమే పనిచేస్తాయి.",
        factHeadline: "పునరుత్పత్తి హార్మోన్లు శరీరమంతటా ఆరోగ్యాన్ని బలపరుస్తాయి.",
        whyMythIsWrong:
          "ఈస్ట్రోజెన్ మరియు ప్రొజెస్టెరాన్ రిసెప్టర్లు ఎముకలు, మెదడు, గుండె మరియు చర్మ కణజాలాలలో కూడా ఉంటాయి; వీటి ప్రభావం గర్భాశయానికే పరిమితం కాదు.",
        explanation:
          "ఈస్ట్రోజెన్ మరియు ప్రొజెస్టెరాన్ ఎముకల బలం, గుండె ఆరోగ్యం, మెదడు పనితీరు, నిద్ర నాణ్యత, చర్మం మరియు శరీర శక్తి సమతుల్యతకు ప్రతి దశలో సహాయపడతాయి.",
        whyItMatters:
          "హార్మోన్లు సంపూర్ణ ఆరోగ్యంలో భాగమని తెలిస్తే ఆహారం, వ్యాయామం మరియు నిద్రపై మంచి శ్రద్ధ పెట్టగలుగుతాం.",
        didYouKnow:
          "ఎముకల నిర్మాణ కణాలు ఈస్ట్రోజెన్‌కు నేరుగా స్పందిస్తాయి, అందుకే జీవితాంతం ఎముకల సంరక్షణ ముఖ్యం.",
        whenToConsult:
          "దీర్ఘకాలిక అలసట, నిద్ర సమస్యలు లేదా నెలసరిలో పెద్ద మార్పులు ఉంటే వైద్యుడిని సంప్రదించండి.",
        narrationMyth:
          "అపోహ: ఈస్ట్రోజెన్ మరియు ప్రొజెస్టెరాన్ కేవలం నెలసరికే పరిమితం.",
        narrationFact:
          "వాస్తవం: ఈ హార్మోన్లు ఎముకల బలం, గుండె, మెదడు, నిద్ర మరియు శరీరమంతటి ఆరోగ్యానికి తోడ్పడతాయి.",
      },
      hi: {
        topicTitle: "हार्मोन और संपूर्ण शरीर स्वास्थ्य",
        myth: "एस्ट्रोजन और प्रोजेस्टेरोन केवल पीरियड्स और गर्भावस्था के लिए होते हैं।",
        factHeadline: "प्रजनन हार्मोन पूरे शरीर के स्वास्थ्य में भूमिका निभाते हैं।",
        whyMythIsWrong:
          "एस्ट्रोजन और प्रोजेस्टेरोन के रिसेप्टर हड्डियों, मस्तिष्क, हृदय और त्वचा तक फैले होते हैं—इनका असर केवल गर्भाशय तक सीमित नहीं होता।",
        explanation:
          "एस्ट्रोजन और प्रोजेस्टेरोन केवल चक्र ही नहीं संभालते—ये हड्डियों की मज़बूती, हृदय स्वास्थ्य, एकाग्रता, नींद की गुणवत्ता, त्वचा और मेटाबोलिक संतुलन में जीवन भर योगदान देते हैं।",
        whyItMatters:
          "हार्मोन को संपूर्ण स्वास्थ्य के रूप में समझने से पोषण, नींद और नियमित देखभाल का महत्व साफ़ होता है।",
        didYouKnow:
          "हड्डियों को मज़बूत बनाने वाली कोशिकाएँ सीधे एस्ट्रोजन से जुड़कर काम करती हैं।",
        whenToConsult:
          "यदि लगातार थकान, नींद में परेशानी या बड़े चक्र बदलाव महसूस हों, तो डॉक्टर से सलाह लें।",
        narrationMyth:
          "मिथक: एस्ट्रोजन और प्रोजेस्टेरोन सिर्फ़ पीरियड्स के लिए होते हैं।",
        narrationFact:
          "तथ्य: ये हार्मोन हड्डियों की मज़बूती, हृदय, मस्तिष्क, नींद, त्वचा और पूरे शरीर के संतुलन में योगदान देते हैं।",
      },
    },
  },
];

export const MYTH_QUIZ_QUESTIONS: readonly QuizQuestionItem[] = [
  {
    id: "q-cycle-range",
    topicId: "cycle-duration",
    correctIndex: 1,
    content: {
      en: {
        question: "What is the typical menstrual cycle length range for most healthy adults?",
        options: [
          "Strictly 28 days every month",
          "21 to 35 days (varying slightly)",
          "10 to 14 days",
          "Exactly 30 days",
        ],
        explanation:
          "Most healthy adult cycles fall between 21 and 35 days, and natural variation from month to month is completely normal.",
      },
      te: {
        question: "ఆరోగ్యకరమైన పెద్దవారిలో సాధారణ నెలసరి చక్రం ఎంతకాలం ఉంటుంది?",
        options: [
          "ప్రతి నెల సరిగ్గా 28 రోజులు",
          "21 నుండి 35 రోజులు (కొద్దిగా మారుతూ)",
          "10 నుండి 14 రోజులు",
          "ఖచ్చితంగా 30 రోజులు",
        ],
        explanation:
          "పెద్దవారిలో చాలా వరకు ఆరోగ్యకరమైన చక్రాలు 21 నుండి 35 రోజుల మధ్య ఉంటాయి.",
      },
      hi: {
        question: "अधिकांश स्वस्थ वयस्कों में सामान्य मासिक चक्र की लंबाई कितनी होती है?",
        options: [
          "हर महीने ठीक 28 दिन",
          "21 से 35 दिन (थोड़ा बदलता हुआ)",
          "10 से 14 दिन",
          "ठीक 30 दिन",
        ],
        explanation:
          "अधिकांश स्वस्थ वयस्क चक्र 21 से 35 दिनों के बीच होते हैं और थोड़ी-बहुत तब्दीली सामान्य है।",
      },
    },
  },
  {
    id: "q-fluid",
    topicId: "menstrual-fluid",
    correctIndex: 2,
    content: {
      en: {
        question: "What is menstrual fluid actually made of?",
        options: [
          "Toxins the body could not digest",
          "Impure blood stored in the stomach",
          "Ordinary blood, shed uterine lining, and natural secretions",
          "Only excess water from exercise",
        ],
        explanation:
          "Menstrual fluid is healthy, natural tissue made of regular blood, shed endometrium (uterine lining), and normal secretions.",
      },
      te: {
        question: "నెలసరి ద్రవంలో వాస్తవానికి ఏమి ఉంటుంది?",
        options: [
          "జీర్ణం కాని విష పదార్థాలు",
          "కడుపులో నిల్వ ఉన్న మురికి రక్తం",
          "సాధారణ రక్తం, గర్భాశయ పొర మరియు సహజ స్రావాలు",
          "వ్యాయామం వల్ల వచ్చే నీరు మాత్రమే",
        ],
        explanation:
          "నెలసరి ద్రవం సాధారణ రక్తం, విడిపోయిన గర్భాశయ పొర మరియు సహజ స్రావాలతో కూడిన శుభ్రమైన కణజాలం.",
      },
      hi: {
        question: "माहवारी के तरल में वास्तव में क्या होता है?",
        options: [
          "शरीर के ज़हरीले अपशिष्ट",
          "पेट में जमा गंदा खून",
          "सामान्य रक्त, गर्भाशय की परत और प्राकृतिक स्राव",
          "केवल अतिरिक्त पानी",
        ],
        explanation:
          "माहवारी का तरल सामान्य रक्त, झड़ी हुई गर्भाशय परत (एंडोमेट्रियम) और प्राकृतिक स्राव से बना होता है।",
      },
    },
  },
  {
    id: "q-cramps",
    topicId: "cramps-pain",
    correctIndex: 0,
    content: {
      en: {
        question: "When should you speak with a healthcare professional about period pain?",
        options: [
          "When pain disrupts daily activities or keeps worsening over time",
          "Never—all period pain must simply be endured",
          "Only after skipping 10 periods",
          "Only if cramps happen in winter",
        ],
        explanation:
          "Mild cramps are common, but severe or worsening pain that interferes with school, work, or daily life deserves medical evaluation.",
      },
      te: {
        question: "నెలసరి నొప్పి గురించి వైద్యుడిని ఎప్పుడు సంప్రదించాలి?",
        options: [
          "నొప్పి రోజువారీ పనులకు ఆటంకం కలిగిస్తున్నప్పుడు లేదా ఎక్కువవుతున్నప్పుడు",
          "ఎప్పుడూ కాదు — ప్రతి నొప్పిని భరించాల్సిందే",
          "10 నెలలు ఆగిపోయిన తర్వాతే",
          "చలికాలంలో నొప్పి వస్తే మాత్రమే",
        ],
        explanation:
          "రోజువారీ జీవితానికి ఆటంకం కలిగించే లేదా పెరుగుతున్న నొప్పిని వైద్యులచే పరిశీలించుకోవడం మంచిది.",
      },
      hi: {
        question: "माहवारी के दर्द के बारे में डॉक्टर से कब सलाह लेनी चाहिए?",
        options: [
          "जब दर्द रोज़ के काम रोके या समय के साथ बढ़े",
          "कभी नहीं — हर दर्द सहना पड़ता है",
          "केवल 10 महीने बाद",
          "केवल सर्दियों में दर्द होने पर",
        ],
        explanation:
          "हल्का दर्द सामान्य हो सकता है, पर रोज़मर्रा के काम रोकने वाला या बढ़ता दर्द जाँच के योग्य है।",
      },
    },
  },
  {
    id: "q-exercise",
    topicId: "exercise",
    correctIndex: 1,
    content: {
      en: {
        question: "Which statement about exercise during your period is accurate?",
        options: [
          "All physical movement is unsafe during menstruation",
          "Comfortable gentle or moderate movement is safe and may help ease cramps",
          "Only intense heavy lifting is allowed",
          "Walking slows down the menstrual cycle",
        ],
        explanation:
          "Light to moderate activity like walking, stretching, or yoga is safe during periods, supports circulation, and can boost mood.",
      },
      te: {
        question: "నెలసరి సమయంలో వ్యాయామం గురించి సరైన వాక్యం ఏది?",
        options: [
          "నెలసరి సమయంలో ఎలాంటి కదలిక సురక్షితం కాదు",
          "సౌకర్యవంతమైన తేలికపాటి వ్యాయామం సురక్షితమే మరియు నొప్పిని తగ్గించగలదు",
          "కేవలం బరువులు ఎత్తడమే మంచిది",
          "నడవడం వల్ల చక్రం ఆగిపోతుంది",
        ],
        explanation:
          "నడక, స్ట్రెచింగ్, యోగా వంటి తేలికపాటి కదలికలు సురక్షితంగా ఉండి మనస్సును ఉల్లాసంగా ఉంచుతాయి.",
      },
      hi: {
        question: "पीरियड्स के दौरान व्यायाम के बारे में कौन-सा कथन सही है?",
        options: [
          "हर तरह की शारीरिक गतिविधि असुरक्षित है",
          "आरामदायक हल्का या मध्यम व्यायाम सुरक्षित है और क्रैम्प्स में मदद कर सकता है",
          "केवल बहुत भारी कसरत ही करनी चाहिए",
          "टहलने से चक्र रुक जाता है",
        ],
        explanation:
          "टहलना, स्ट्रेचिंग या योग जैसी सुविधाजनक गतिविधि सुरक्षित है और आराम व मूड में मदद करती है।",
      },
    },
  },
  {
    id: "q-hormones",
    topicId: "hormones-health",
    correctIndex: 3,
    content: {
      en: {
        question: "Besides menstrual cycles, what else do estrogen and progesterone help support?",
        options: [
          "Nothing else in the body",
          "Only hair color",
          "Only digestion during periods",
          "Bone strength, brain focus, sleep, heart health, and overall balance",
        ],
        explanation:
          "Reproductive hormones act as whole-body messengers influencing bones, heart health, mood, sleep, skin, and metabolism.",
      },
      te: {
        question: "నెలసరితో పాటు ఈస్ట్రోజెన్ మరియు ప్రొజెస్టెరాన్ ఇంకా దేనికి సహాయపడతాయి?",
        options: [
          "ఇంకేమీ కాదు",
          "జుట్టు రంగుకు మాత్రమే",
          "నెలసరి సమయంలో జీర్ణక్రియకు మాత్రమే",
          "ఎముకల బలం, మెదడు పనితీరు, నిద్ర, గుండె ఆరోగ్యం మరియు సంపూర్ణ సమతుల్యత",
        ],
        explanation:
          "ఈ హార్మోన్లు ఎముకలు, గుండె, నిద్ర, చర్మం మరియు మెదడు ఆరోగ్యంలో కీలక పాత్ర పోషిస్తాయి.",
      },
      hi: {
        question: "मासिक चक्र के अलावा एस्ट्रोजन और प्रोजेस्टेरोन और किसमें मदद करते हैं?",
        options: [
          "शरीर में किसी और चीज़ में नहीं",
          "केवल बालों के रंग में",
          "केवल पाचन में",
          "हड्डियों की मज़बूती, मस्तिष्क, नींद, हृदय स्वास्थ्य और संपूर्ण संतुलन",
        ],
        explanation:
          "प्रजनन हार्मोन पूरे शरीर में हड्डियों, हृदय, नींद, त्वचा और एकाग्रता को सहारा देते हैं।",
      },
    },
  },
];
