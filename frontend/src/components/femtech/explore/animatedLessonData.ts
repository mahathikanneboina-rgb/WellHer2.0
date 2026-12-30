import type { NarrationLanguage } from "./narration";

export type StudioSceneId =
  | "overview"
  | "menstrual"
  | "follicular"
  | "ovulation"
  | "luteal";

export interface LessonBeat {
  id: string;
  startPct: number;
  endPct: number;
  label: string;
  subtitle: string;
  narration: string;
}

export interface StudioSceneOutline {
  id: StudioSceneId;
  order: number;
  implemented: boolean;
  titles: Record<NarrationLanguage, string>;
  summaries: Record<NarrationLanguage, string>;
}

export const STUDIO_SCENE_OUTLINES: readonly StudioSceneOutline[] = [
  {
    id: "overview",
    order: 1,
    implemented: true,
    titles: {
      en: "Understanding the Menstrual Cycle",
      te: "నెలసరి చక్రాన్ని అర్థం చేసుకోవడం",
      hi: "मासिक चक्र को समझना",
    },
    summaries: {
      en: "Meet the uterus, ovaries, lining, and the hormone signals linking them into one repeating rhythm.",
      te: "గర్భాశయం, అండాశయాలు, గర్భాశయ పొర మరియు వాటిని కలిపే హార్మోన్ సంకేతాలను తెలుసుకోండి.",
      hi: "गर्भाशय, अंडाशय, अंदरूनी परत और उन्हें जोड़ने वाले हार्मोन संकेतों को समझें।",
    },
  },
  {
    id: "menstrual",
    order: 2,
    implemented: false,
    titles: {
      en: "Menstrual Phase",
      te: "నెలసరి దశ",
      hi: "माहवारी चरण",
    },
    summaries: {
      en: "How the thickened uterine lining gently sheds and marks the beginning of a new cycle.",
      te: "మందమైన గర్భాశయ పొర సున్నితంగా తొలగి కొత్త చక్రం ఎలా మొదలవుతుందో చూడండి.",
      hi: "मोटी परत धीरे-धीरे कैसे बाहर निकलती है और नए चक्र की शुरुआत करती है।",
    },
  },
  {
    id: "follicular",
    order: 3,
    implemented: false,
    titles: {
      en: "Follicular Phase",
      te: "ఫాలికులర్ దశ",
      hi: "फॉलिक्युलर चरण",
    },
    summaries: {
      en: "How FSH nurtures growing follicles while rising estrogen rebuilds the uterine lining.",
      te: "FSH ఫాలికిల్స్ పెరుగుదలకు మరియు పెరిగే ఈస్ట్రోజెన్ గర్భాశయ పొర పునర్నిర్మాణానికి ఎలా సహాయపడతాయో తెలుసుకోండి.",
      hi: "FSH फॉलिकल के विकास में और बढ़ता एस्ट्रोजन परत को दोबारा बनाने में कैसे मदद करता है।",
    },
  },
  {
    id: "ovulation",
    order: 4,
    implemented: false,
    titles: {
      en: "Ovulation",
      te: "అండోత్సర్గం",
      hi: "ओव्यूलेशन",
    },
    summaries: {
      en: "How a brief surge of LH signals a mature follicle to release an egg toward the fallopian tube.",
      te: "LH స్వల్ప పెరుగుదల పరిపక్వ అండం విడుదల కావడానికి ఎలా సంకేతం ఇస్తుందో చూడండి.",
      hi: "LH की संक्षिप्त उछाल परिपक्व फॉलिकल से अंडा जारी करने का संकेत कैसे देती है।",
    },
  },
  {
    id: "luteal",
    order: 5,
    implemented: false,
    titles: {
      en: "Luteal Phase",
      te: "ల్యూటియల్ దశ",
      hi: "ल्यूटियल चरण",
    },
    summaries: {
      en: "How the corpus luteum releases progesterone to keep the lining steady before the next reset.",
      te: "తర్వాతి చక్రానికి ముందు ప్రొజెస్టెరాన్ గర్భాశయ పొరను ఎలా నిలకడగా ఉంచుతుందో తెలుసుకోండి.",
      hi: "अगली शुरुआत से पहले प्रोजेस्टेरोन गर्भाशय की परत को कैसे स्थिर रखता है।",
    },
  },
];

export const SCENE_1_BEATS: Record<NarrationLanguage, readonly LessonBeat[]> = {
  en: [
    {
      id: "beat-anatomy",
      startPct: 0,
      endPct: 25,
      label: "Step 1 · Meet the Anatomy",
      subtitle:
        "Every menstrual cycle involves a calm conversation between the brain, the ovaries, the fallopian tubes, and the soft lining inside the uterus.",
      narration:
        "Every menstrual cycle is a calm monthly conversation between your brain, your ovaries, your fallopian tubes, and the soft lining inside your uterus.",
    },
    {
      id: "beat-signals",
      startPct: 25,
      endPct: 50,
      label: "Step 2 · Signals Begin",
      subtitle:
        "Early in the cycle, brain signals called FSH and LH encourage tiny sacs in an ovary—called follicles—to start maturing.",
      narration:
        "Early in the cycle, chemical messengers from the brain called FSH and LH signal the ovaries. Inside one ovary, a tiny fluid-filled sac called a follicle begins to grow.",
    },
    {
      id: "beat-lining",
      startPct: 50,
      endPct: 75,
      label: "Step 3 · Release & Rebuilding",
      subtitle:
        "As estrogen rises, the uterine lining thickens. A brief LH surge triggers egg release (ovulation), guiding the cycle into its second half.",
      narration:
        "As the follicle grows, estrogen gently rises and tells the uterine lining to rebuild. Then a brief surge of LH triggers ovulation, releasing an egg near the fallopian tube.",
    },
    {
      id: "beat-rhythm",
      startPct: 75,
      endPct: 100,
      label: "Step 4 · One Repeating Rhythm",
      subtitle:
        "After ovulation, progesterone supports the lining. When pregnancy does not occur, hormone levels ease down and the next period begins.",
      narration:
        "After ovulation, the follicle transforms into the corpus luteum and releases progesterone to steady the lining. When pregnancy does not occur, hormone levels gently fall and a new cycle begins. Remember, every body has its own natural timing.",
    },
  ],
  te: [
    {
      id: "beat-anatomy",
      startPct: 0,
      endPct: 25,
      label: "దశ 1 · శరీర భాగాల పరిచయం",
      subtitle:
        "ప్రతి నెలసరి చక్రం మెదడు, అండాశయాలు, ఫలోపియన్ ట్యూబ్స్ మరియు గర్భాశయ లోపలి పొర మధ్య జరిగే సహజ సంభాషణ.",
      narration:
        "ప్రతి నెలసరి చక్రం మీ మెదడు, అండాశయాలు, ఫలోపియన్ ట్యూబ్స్ మరియు గర్భాశయం లోపలి మృదువైన పొర మధ్య జరిగే ప్రశాంతమైన సహజ సంభాషణ.",
    },
    {
      id: "beat-signals",
      startPct: 25,
      endPct: 50,
      label: "దశ 2 · సంకేతాల ప్రారంభం",
      subtitle:
        "చక్రం ప్రారంభంలో మెదడు నుండి వచ్చే FSH, LH సంకేతాలు అండాశయంలోని ఫాలికిల్స్ పెరగడానికి సహాయపడతాయి.",
      narration:
        "చక్రం ప్రారంభంలో మెదడు నుండి వచ్చే FSH మరియు LH అనే సంకేతాలు అండాశయాలకు చేరుతాయి. అప్పుడు అండాశయంలోని ఒక చిన్న ద్రవపు తిత్తి అంటే ఫాలికిల్ పెరగడం మొదలవుతుంది.",
    },
    {
      id: "beat-lining",
      startPct: 50,
      endPct: 75,
      label: "దశ 3 · అండం విడుదల & పొర నిర్మాణం",
      subtitle:
        "ఈస్ట్రోజెన్ పెరుగుతూ గర్భాశయ పొరను మందం చేస్తుంది. స్వల్ప LH పెరుగుదల అండం విడుదలకు (అండోత్సర్గం) సంకేతం ఇస్తుంది.",
      narration:
        "ఫాలికిల్ పెరుగుతున్న కొద్దీ ఈస్ట్రోజెన్ పెరిగి, గర్భాశయ పొరను మళ్లీ నిర్మించమని సూచిస్తుంది. ఆపై LH ఒక్కసారిగా పెరిగి అండోత్సర్గాన్ని ప్రేరేపిస్తుంది.",
    },
    {
      id: "beat-rhythm",
      startPct: 75,
      endPct: 100,
      label: "దశ 4 · పునరావృత లయ",
      subtitle:
        "అండోత్సర్గం తర్వాత ప్రొజెస్టెరాన్ గర్భాశయ పొరను నిలకడగా ఉంచుతుంది. గర్భధారణ జరగకపోతే హార్మోన్లు తగ్గి తర్వాతి నెలసరి మొదలవుతుంది.",
      narration:
        "అండోత్సర్గం తర్వాత ఫాలికిల్ కార్పస్ ల్యూటియంగా మారి ప్రొజెస్టెరాన్‌ను విడుదల చేస్తుంది. గర్భధారణ జరగకపోతే హార్మోన్ స్థాయిలు మెల్లగా తగ్గి కొత్త చక్రం ప్రారంభమవుతుంది.",
    },
  ],
  hi: [
    {
      id: "beat-anatomy",
      startPct: 0,
      endPct: 25,
      label: "चरण 1 · शरीर के अंगों से परिचय",
      subtitle:
        "हर मासिक चक्र मस्तिष्क, अंडाशय, फैलोपियन ट्यूब और गर्भाशय की नरम परत के बीच का शांत संवाद है।",
      narration:
        "हर मासिक चक्र आपके मस्तिष्क, अंडाशय, फैलोपियन ट्यूब और गर्भाशय की कोमल अंदरूनी परत के बीच होने वाला एक शांत प्राकृतिक संवाद है।",
    },
    {
      id: "beat-signals",
      startPct: 25,
      endPct: 50,
      label: "चरण 2 · संकेतों की शुरुआत",
      subtitle:
        "चक्र की शुरुआत में मस्तिष्क से आने वाले FSH और LH संकेत अंडाशय में फॉलिकल को बढ़ने का संकेत देते हैं।",
      narration:
        "चक्र की शुरुआत में मस्तिष्क से FSH और LH नाम के रासायनिक संदेश अंडाशय तक पहुँचते हैं। इसके बाद एक छोटी थैली यानी फॉलिकल धीरे-धीरे बढ़ने लगती है।",
    },
    {
      id: "beat-lining",
      startPct: 50,
      endPct: 75,
      label: "चरण 3 · अंडा जारी होना और परत बनना",
      subtitle:
        "बढ़ता एस्ट्रोजन गर्भाशय की परत को मोटा करता है, और LH की संक्षिप्त उछाल ओव्यूलेशन को प्रेरित करती है।",
      narration:
        "जैसे-जैसे फॉलिकल बढ़ता है, एस्ट्रोजन ऊपर जाता है और गर्भाशय की परत को फिर से बनने का संदेश देता है। फिर LH की एक संक्षिप्त उछाल ओव्यूलेशन शुरू करती है।",
    },
    {
      id: "beat-rhythm",
      startPct: 75,
      endPct: 100,
      label: "चरण 4 · एक दोहराती हुई लय",
      subtitle:
        "ओव्यूलेशन के बाद प्रोजेस्टेरोन परत को स्थिर रखता है। गर्भावस्था न होने पर हार्मोन घटते हैं और नया चक्र शुरू होता है।",
      narration:
        "ओव्यूलेशन के बाद बचा हुआ फॉलिकल कॉर्पस ल्यूटियम बनकर प्रोजेस्टेरोन छोड़ता है ताकि परत स्थिर रहे। गर्भावस्था न होने पर हार्मोन धीरे-धीरे कम होते हैं और नई माहवारी के साथ अगला चक्र शुरू होता है।",
    },
  ],
};

export const STUDIO_UI_COPY: Record<
  NarrationLanguage,
  {
    eyebrow: string;
    entryTitle: string;
    entrySubtitle: string;
    startLearning: string;
    whatYouDiscover: string;
    sampleBadge: string;
    play: string;
    pause: string;
    resume: string;
    replay: string;
    prev: string;
    next: string;
    mute: string;
    unmute: string;
    backToIntro: string;
    subtitlesLabel: string;
    symbolicNote: string;
    illustrativeNote: string;
    scenePreviewNote: string;
    reducedMotionNote: string;
  }
> = {
  en: {
    eyebrow: "Animated Learning Studio · Zero External Video",
    entryTitle: "See how your cycle actually works—right inside WellHer.",
    entrySubtitle:
      "A calm, locally animated medical lesson linking real reproductive anatomy, moving ovarian & lining visuals, hormone curves, and plain-language audio with subtitles.",
    startLearning: "Start Learning",
    whatYouDiscover: "5 animated scenes inside this studio",
    sampleBadge: "Live Sample · Scene 1",
    play: "Play",
    pause: "Pause",
    resume: "Resume",
    replay: "Replay",
    prev: "Previous",
    next: "Next scene",
    mute: "Mute audio",
    unmute: "Unmute audio",
    backToIntro: "Overview",
    subtitlesLabel: "Subtitles",
    symbolicNote:
      "Symbolic signaling overlay — hormones are microscopic chemical messengers and are not directly visible.",
    illustrativeNote:
      "Illustrative cycle only — healthy adult cycles commonly vary (~21–35 days), and ovulation does not always occur on Day 14.",
    scenePreviewNote:
      "Scene 1 is your live working sample. Scenes 2–5 will be built with the exact same animation quality once you review and approve this experience.",
    reducedMotionNote:
      "Reduced motion is enabled on your device. Use the timeline scrubber or step buttons to explore frame by frame.",
  },
  te: {
    eyebrow: "యానిమేటెడ్ లెర్నింగ్ స్టూడియో · బాహ్య వీడియోలు లేవు",
    entryTitle: "మీ నెలసరి చక్రం ఎలా పనిచేస్తుందో WellHer లోనే చూడండి.",
    entrySubtitle:
      "నిజమైన వైద్య శరీర నిర్మాణం, కదిలే అండాశయ-గర్భాశయ దృశ్యాలు, హార్మోన్ గ్రాఫ్ మరియు సులభమైన ఆడియో-సబ్‌టైటిల్స్‌తో కూడిన ఇన్-పేజ్ పాఠం.",
    startLearning: "నేర్చుకోవడం ప్రారంభించండి",
    whatYouDiscover: "ఈ స్టూడియోలో 5 యానిమేటెడ్ దృశ్యాలు",
    sampleBadge: "లైవ్ నమూనా · దృశ్యం 1",
    play: "ప్లే",
    pause: "ఆపండి",
    resume: "కొనసాగించండి",
    replay: "మళ్లీ చూడండి",
    prev: "మునుపటి",
    next: "తర్వాతి దృశ్యం",
    mute: "ఆడియో మ్యూట్",
    unmute: "ఆడియో ఆన్",
    backToIntro: "పరిచయం",
    subtitlesLabel: "సబ్‌టైటిల్స్",
    symbolicNote:
      "ప్రతీకాత్మక సంకేతాలు — హార్మోన్లు కంటికి కనిపించని రసాయన సందేశవాహకాలు.",
    illustrativeNote:
      "ఉదాహరణ చక్రం మాత్రమే — ఆరోగ్యకరమైన చక్రాలు సాధారణంగా 21–35 రోజుల మధ్య మారుతాయి, అందరికీ 14వ రోజునే అండోత్సర్గం జరగదు.",
    scenePreviewNote:
      "దృశ్యం 1 మీ లైవ్ నమూనా. మీరు ఆమోదించిన తర్వాత దృశ్యాలు 2–5 కూడా ఇదే నాణ్యతతో రూపొందిస్తాం.",
    reducedMotionNote:
      "మీ పరికరంలో తక్కువ మోషన్ సెట్టింగ్ ఆన్‌లో ఉంది. టైమ్‌లైన్‌ను మీరే కదిపి చూడవచ్చు.",
  },
  hi: {
    eyebrow: "एनिमेटेड लर्निंग स्टूडियो · कोई बाहरी वीडियो नहीं",
    entryTitle: "अपना मासिक चक्र कैसे काम करता है — सीधे WellHer में देखें।",
    entrySubtitle:
      "वास्तविक शरीर रचना, चलते हुए अंडाशय व गर्भाशय परत दृश्य, हार्मोन ग्राफ और सरल भाषा के ऑडियो व सबटाइटल के साथ इन-पेज पाठ।",
    startLearning: "सीखना शुरू करें",
    whatYouDiscover: "इस स्टूडियो में 5 एनिमेटेड दृश्य",
    sampleBadge: "लाइव नमूना · दृश्य 1",
    play: "चलाएँ",
    pause: "रोकें",
    resume: "जारी रखें",
    replay: "फिर से चलाएँ",
    prev: "पिछला",
    next: "अगला दृश्य",
    mute: "ऑडियो बंद",
    unmute: "ऑडियो चालू",
    backToIntro: "परिचय",
    subtitlesLabel: "सबटाइटल",
    symbolicNote:
      "प्रतीकात्मक संकेत — हार्मोन सूक्ष्म रासायनिक संदेशवाहक होते हैं और सीधे दिखाई नहीं देते।",
    illustrativeNote:
      "केवल उदाहरण चक्र — स्वस्थ चक्र आमतौर पर 21–35 दिनों के बीच बदलते हैं और ओव्यूलेशन हमेशा 14वें दिन नहीं होता।",
    scenePreviewNote:
      "दृश्य 1 आपका लाइव नमूना है। आपकी मंज़ूरी के बाद दृश्य 2–5 भी इसी गुणवत्ता में बनाए जाएँगे।",
    reducedMotionNote:
      "आपके डिवाइस पर कम मोशन सेटिंग चालू है। कृपया टाइमलाइन स्लाइडर से एक-एक चरण देखें।",
  },
};
