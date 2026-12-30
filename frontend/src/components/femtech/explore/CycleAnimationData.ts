import type { NarrationLanguage } from "./narration";

export type AnimationSceneId =
  | "intro"
  | "menstrual"
  | "follicular"
  | "ovulation"
  | "luteal";

export interface SceneBeat {
  id: string;
  start: number; // 0..1
  end: number; // 0..1
  heading: string;
  subtitle: string;
  narration: string;
}

export interface AnimationSceneMeta {
  id: AnimationSceneId;
  order: number;
  durationMs: number;
  titles: Record<NarrationLanguage, string>;
  shortLabels: Record<NarrationLanguage, string>;
  beats: Record<NarrationLanguage, readonly [SceneBeat, SceneBeat, SceneBeat]>;
}

export const ANIMATION_SCENES: readonly AnimationSceneMeta[] = [
  {
    id: "intro",
    order: 1,
    durationMs: 16000,
    titles: {
      en: "Introduction to the Female Reproductive System",
      te: "స్త్రీ ప్రత్యుత్పత్తి వ్యవస్థ పరిచయం",
      hi: "महिला प्रजनन प्रणाली का परिचय",
    },
    shortLabels: {
      en: "Anatomy",
      te: "పరిచయం",
      hi: "परिचय",
    },
    beats: {
      en: [
        {
          id: "intro-1",
          start: 0,
          end: 0.36,
          heading: "The uterus, tubes & ovaries",
          subtitle:
            "Every cycle involves the uterus, two fallopian tubes, two ovaries, and the cervix working together.",
          narration:
            "Every menstrual cycle brings together the uterus, two fallopian tubes, two ovaries, and the cervix in one coordinated rhythm.",
        },
        {
          id: "intro-2",
          start: 0.36,
          end: 0.7,
          heading: "Inside the uterus",
          subtitle:
            "The inner uterine lining, called the endometrium, naturally thickens and resets during each cycle.",
          narration:
            "Inside the uterus sits a soft living layer called the endometrium. It naturally builds up and resets with every cycle.",
        },
        {
          id: "intro-3",
          start: 0.7,
          end: 1,
          heading: "Brain-to-body signals",
          subtitle:
            "Tiny invisible chemical messengers called hormones gently coordinate the ovaries and uterus.",
          narration:
            "Tiny chemical messengers called hormones travel between the brain, ovaries, and uterus to guide each phase gently.",
        },
      ],
      te: [
        {
          id: "intro-1",
          start: 0,
          end: 0.36,
          heading: "గర్భాశయం, ట్యూబ్స్ & అండాశయాలు",
          subtitle:
            "ప్రతి చక్రంలో గర్భాశయం, రెండు ఫలోపియన్ ట్యూబ్స్, రెండు అండాశయాలు మరియు గర్భాశయ ముఖద్వారం కలిసి పనిచేస్తాయి.",
          narration:
            "ప్రతి నెలసరి చక్రంలో గర్భాశయం, రెండు ఫలోపియన్ ట్యూబ్స్, రెండు అండాశయాలు మరియు గర్భాశయ ముఖద్వారం కలిసి పనిచేస్తాయి.",
        },
        {
          id: "intro-2",
          start: 0.36,
          end: 0.7,
          heading: "గర్భాశయం లోపలి పొర",
          subtitle:
            "ఎండోమెట్రియం అనే మృదువైన లోపలి పొర ప్రతి చక్రంలో సహజంగా మందంగా మారి మళ్లీ ప్రారంభమవుతుంది.",
          narration:
            "గర్భాశయం లోపల ఎండోమెట్రియం అనే మృదువైన పొర ఉంటుంది. ఇది ప్రతి చక్రంలో సహజంగా పెరిగి మళ్లీ పునరుద్ధరించబడుతుంది.",
        },
        {
          id: "intro-3",
          start: 0.7,
          end: 1,
          heading: "మెదడు నుండి శరీర సంకేతాలు",
          subtitle:
            "హార్మోన్లు అనే సూక్ష్మ రసాయన సందేశవాహకాలు అండాశయాలు మరియు గర్భాశయాన్ని సున్నితంగా నడిపిస్తాయి.",
          narration:
            "హార్మోన్లు అనే సూక్ష్మ రసాయన సంకేతాలు మెదడు, అండాశయాలు మరియు గర్భాశయం మధ్య సమన్వయం చేస్తాయి.",
        },
      ],
      hi: [
        {
          id: "intro-1",
          start: 0,
          end: 0.36,
          heading: "गर्भाशय, ट्यूब और अंडाशय",
          subtitle:
            "हर चक्र में गर्भाशय, दो फैलोपियन ट्यूब, दो अंडाशय और गर्भाशय ग्रीवा (सर्विक्स) मिलकर काम करते हैं।",
          narration:
            "हर मासिक चक्र में गर्भाशय, दो फैलोपियन ट्यूब, दो अंडाशय और सर्विक्स एक साथ तालमेल से काम करते हैं।",
        },
        {
          id: "intro-2",
          start: 0.36,
          end: 0.7,
          heading: "गर्भाशय की अंदरूनी परत",
          subtitle:
            "एंडोमेट्रियम नाम की कोमल परत हर चक्र में स्वाभाविक रूप से मोटी होती है और फिर नई शुरुआत करती है।",
          narration:
            "गर्भाशय के भीतर एंडोमेट्रियम नाम की एक नरम परत होती है, जो हर चक्र में धीरे-धीरे बनती और बदलती है।",
        },
        {
          id: "intro-3",
          start: 0.7,
          end: 1,
          heading: "मस्तिष्क से शरीर तक संकेत",
          subtitle:
            "हार्मोन नाम के सूक्ष्म संदेशवाहक अंडाशय और गर्भाशय को हर चरण में मार्गदर्शन देते हैं।",
          narration:
            "हार्मोन नाम के सूक्ष्म रासायनिक संदेशवाहक मस्तिष्क, अंडाशय और गर्भाशय को जोड़ते हैं।",
        },
      ],
    },
  },
  {
    id: "menstrual",
    order: 2,
    durationMs: 15000,
    titles: {
      en: "Menstrual Phase — Lining Reset",
      te: "నెలసరి దశ — పొర పునరుద్ధరణ",
      hi: "माहवारी चरण — परत की नई शुरुआत",
    },
    shortLabels: {
      en: "Menstrual",
      te: "నెలసరి",
      hi: "माहवारी",
    },
    beats: {
      en: [
        {
          id: "menstrual-1",
          start: 0,
          end: 0.34,
          heading: "Hormones ease to baseline",
          subtitle:
            "When pregnancy does not occur, estrogen and progesterone gently fall, signaling the start of a period.",
          narration:
            "When pregnancy does not occur, estrogen and progesterone levels fall, signaling the uterus that it is time to begin a new cycle.",
        },
        {
          id: "menstrual-2",
          start: 0.34,
          end: 0.72,
          heading: "The lining sheds gently",
          subtitle:
            "The soft outer layer of the uterine lining detaches and exits gradually through the cervix.",
          narration:
            "The thickened outer layer of the uterine lining gently separates and flows out through the cervical canal as menstrual bleeding.",
        },
        {
          id: "menstrual-3",
          start: 0.72,
          end: 1,
          heading: "Ready to rebuild",
          subtitle:
            "The deeper anchor layer stays intact so a fresh lining can begin growing again in the next phase.",
          narration:
            "Beneath it, the base layer stays safe and healthy, ready to rebuild a fresh lining as FSH begins nudging new follicles.",
        },
      ],
      te: [
        {
          id: "menstrual-1",
          start: 0,
          end: 0.34,
          heading: "హార్మోన్లు తగ్గుముఖం",
          subtitle:
            "గర్భధారణ జరగకపోతే ఈస్ట్రోజెన్ మరియు ప్రొజెస్టెరాన్ స్థాయిలు తగ్గి నెలసరి ప్రారంభాన్ని సూచిస్తాయి.",
          narration:
            "గర్భధారణ జరగకపోతే ఈస్ట్రోజెన్ మరియు ప్రొజెస్టెరాన్ స్థాయిలు మెల్లగా తగ్గి కొత్త చక్రం మొదలవడానికి సంకేతం ఇస్తాయి.",
        },
        {
          id: "menstrual-2",
          start: 0.34,
          end: 0.72,
          heading: "పొర సున్నితంగా తొలగడం",
          subtitle:
            "గర్భాశయం లోపలి మందమైన పొర విడిపోయి గర్భాశయ ముఖద్వారం ద్వారా బయటకు వస్తుంది.",
          narration:
            "మందంగా ఉన్న లోపలి పొర సున్నితంగా విడిపోయి గర్భాశయ ముఖద్వారం ద్వారా బయటకు వెళుతుంది.",
        },
        {
          id: "menstrual-3",
          start: 0.72,
          end: 1,
          heading: "మళ్లీ నిర్మించడానికి సిద్ధం",
          subtitle:
            "అడుగున ఉన్న ఆధార పొర సురక్షితంగా ఉండి తర్వాతి దశలో కొత్త పొర పెరగడానికి తోడ్పడుతుంది.",
          narration:
            "అడుగున ఉన్న ఆధార పొర అలాగే ఉండి, తర్వాతి దశలో కొత్త పొర మళ్లీ పెరగడానికి సిద్ధమవుతుంది.",
        },
      ],
      hi: [
        {
          id: "menstrual-1",
          start: 0,
          end: 0.34,
          heading: "हार्मोन शांत स्तर पर आते हैं",
          subtitle:
            "गर्भावस्था न होने पर एस्ट्रोजन और प्रोजेस्टेरोन धीरे-धीरे कम होकर माहवारी का संकेत देते हैं।",
          narration:
            "गर्भावस्था न होने पर एस्ट्रोजन और प्रोजेस्टेरोन घटने लगते हैं और नए चक्र की शुरुआत का संकेत देते हैं।",
        },
        {
          id: "menstrual-2",
          start: 0.34,
          end: 0.72,
          heading: "परत धीरे-धीरे बाहर निकलती है",
          subtitle:
            "गर्भाशय की मोटी ऊपरी परत अलग होकर सर्विक्स के रास्ते धीरे-धीरे बाहर निकलती है।",
          narration:
            "गर्भाशय की कोमल ऊपरी परत धीरे-धीरे अलग होती है और सर्विक्स के रास्ते माहवारी के रूप में बाहर आती है।",
        },
        {
          id: "menstrual-3",
          start: 0.72,
          end: 1,
          heading: "दोबारा बनने की तैयारी",
          subtitle:
            "नीचे की आधार परत सुरक्षित रहती है ताकि अगले चरण में नई परत बन सके।",
          narration:
            "इसके नीचे की आधार परत सुरक्षित रहती है, और अगले चरण में नई परत बनने के लिए तैयार हो जाती है।",
        },
      ],
    },
  },
  {
    id: "follicular",
    order: 3,
    durationMs: 16000,
    titles: {
      en: "Follicular Phase — Follicle Growth",
      te: "ఫాలికులర్ దశ — ఫాలికిల్ పెరుగుదల",
      hi: "फॉलिक्युलर चरण — फॉलिकल का विकास",
    },
    shortLabels: {
      en: "Follicular",
      te: "ఫాలికులర్",
      hi: "फॉलिक्युलर",
    },
    beats: {
      en: [
        {
          id: "follicular-1",
          start: 0,
          end: 0.34,
          heading: "FSH awakens tiny follicles",
          subtitle:
            "A steady signal of FSH travels to the ovary, encouraging small fluid-filled follicles to start growing.",
          narration:
            "Now FSH rises slightly and encourages several tiny sacs in the ovary, called follicles, to begin developing.",
        },
        {
          id: "follicular-2",
          start: 0.34,
          end: 0.7,
          heading: "One dominant follicle matures",
          subtitle:
            "Usually one follicle expands faster than the rest, filling with fluid around a developing egg.",
          narration:
            "Usually one follicle becomes dominant and expands as clear fluid collects inside around the maturing egg.",
        },
        {
          id: "follicular-3",
          start: 0.7,
          end: 1,
          heading: "Estrogen rebuilds the lining",
          subtitle:
            "The growing follicle releases estrogen, smoothly thickening the uterine lining with fresh blood vessels.",
          narration:
            "As this follicle grows, it releases more estrogen, telling the uterine lining to rebuild thick and nourished.",
        },
      ],
      te: [
        {
          id: "follicular-1",
          start: 0,
          end: 0.34,
          heading: "FSH ఫాలికిల్స్‌ను ప్రేరేపిస్తుంది",
          subtitle:
            "మెదడు నుండి వచ్చే FSH సంకేతం అండాశయంలోని చిన్న ఫాలికిల్స్ పెరగడానికి సహాయపడుతుంది.",
          narration:
            "ఇప్పుడు FSH మెల్లగా పెరిగి అండాశయంలోని చిన్న ద్రవపు తిత్తులు అంటే ఫాలికిల్స్ పెరగడాన్ని ప్రేరేపిస్తుంది.",
        },
        {
          id: "follicular-2",
          start: 0.34,
          end: 0.7,
          heading: "ఒక ప్రధాన ఫాలికిల్ ఎదుగుదల",
          subtitle:
            "సాధారణంగా ఒక ఫాలికిల్ మిగిలిన వాటి కంటే వేగంగా పెరిగి లోపలి అండాన్ని సిద్ధం చేస్తుంది.",
          narration:
            "సాధారణంగా ఒక ఫాలికిల్ ప్రధానంగా మారి ద్రవంతో నిండుతూ అండాన్ని పరిపక్వం చేస్తుంది.",
        },
        {
          id: "follicular-3",
          start: 0.7,
          end: 1,
          heading: "ఈస్ట్రోజెన్ పొరను మందం చేస్తుంది",
          subtitle:
            "పెరిగే ఫాలికిల్ విడుదల చేసే ఈస్ట్రోజెన్ గర్భాశయ పొరను మళ్లీ నిర్మిస్తుంది.",
          narration:
            "ఈ ఫాలికిల్ విడుదల చేసే ఈస్ట్రోజెన్ గర్భాశయ లోపలి పొరను మళ్లీ మందంగా నిర్మిస్తుంది.",
        },
      ],
      hi: [
        {
          id: "follicular-1",
          start: 0,
          end: 0.34,
          heading: "FSH छोटे फॉलिकल को जगाता है",
          subtitle:
            "FSH संकेत अंडाशय तक पहुँचकर छोटे तरल से भरे फॉलिकल को बढ़ने की शुरुआत कराता है।",
          narration:
            "अब FSH धीरे-धीरे बढ़ता है और अंडाशय में कई छोटे फॉलिकल को बढ़ने के लिए प्रेरित करता है।",
        },
        {
          id: "follicular-2",
          start: 0.34,
          end: 0.7,
          heading: "एक प्रमुख फॉलिकल बड़ा होता है",
          subtitle:
            "आमतौर पर एक फॉलिकल तेज़ी से बढ़कर अंदर के अंडे को परिपक्व करता है।",
          narration:
            "आमतौर पर एक फॉलिकल सबसे आगे बढ़ता है और अंदर तरल भरने से आकार में बड़ा हो जाता है।",
        },
        {
          id: "follicular-3",
          start: 0.7,
          end: 1,
          heading: "एस्ट्रोजन परत को फिर से बनाता है",
          subtitle:
            "बढ़ता फॉलिकल एस्ट्रोजन छोड़ता है, जिससे गर्भाशय की परत मोटी और पोषित होती है।",
          narration:
            "यह बढ़ता फॉलिकल एस्ट्रोजन छोड़ता है जो गर्भाशय की परत को फिर से मोटा और तैयार करता है।",
        },
      ],
    },
  },
  {
    id: "ovulation",
    order: 4,
    durationMs: 14000,
    titles: {
      en: "Ovulation — Egg Release",
      te: "అండోత్సర్గం — అండం విడుదల",
      hi: "ओव्यूलेशन — अंडे का जारी होना",
    },
    shortLabels: {
      en: "Ovulation",
      te: "అండోత్సర్గం",
      hi: "ओव्यूलेशन",
    },
    beats: {
      en: [
        {
          id: "ovulation-1",
          start: 0,
          end: 0.33,
          heading: "A sharp LH surge",
          subtitle:
            "High estrogen cues the brain to release a sudden, brief wave of luteinizing hormone (LH).",
          narration:
            "Rising estrogen triggers a short, sharp surge of LH from the brain, signaling the start of ovulation.",
        },
        {
          id: "ovulation-2",
          start: 0.33,
          end: 0.68,
          heading: "The follicle gently opens",
          subtitle:
            "The outer wall of the mature follicle softens and releases the egg in a small burst of fluid.",
          narration:
            "The mature follicle opens gently at the surface of the ovary, releasing the egg into a soft cloud of fluid.",
        },
        {
          id: "ovulation-3",
          start: 0.68,
          end: 1,
          heading: "Swept into the fallopian tube",
          subtitle:
            "Finger-like fimbriae wave gently to guide the released egg smoothly into the fallopian tube.",
          narration:
            "The delicate finger-like ends of the fallopian tube wave gently to guide the egg safely inside.",
        },
      ],
      te: [
        {
          id: "ovulation-1",
          start: 0,
          end: 0.33,
          heading: "LH ఒక్కసారిగా పెరుగుతుంది",
          subtitle:
            "పెరిగిన ఈస్ట్రోజెన్ మెదడు నుండి స్వల్ప LH పెరుగుదలకు సంకేతం ఇస్తుంది.",
          narration:
            "పెరిగిన ఈస్ట్రోజెన్ మెదడు నుండి LH హార్మోన్ ఒక్కసారిగా పెరిగేలా చేస్తుంది.",
        },
        {
          id: "ovulation-2",
          start: 0.33,
          end: 0.68,
          heading: "ఫాలికిల్ మెల్లగా తెరుచుకుంటుంది",
          subtitle:
            "పరిపక్వ ఫాలికిల్ గోడ మృదువుగా తెరుచుకొని అండాన్ని విడుదల చేస్తుంది.",
          narration:
            "పరిపక్వ ఫాలికిల్ ఉపరితలం సున్నితంగా తెరుచుకుని అండాన్ని బయటకు విడుదల చేస్తుంది.",
        },
        {
          id: "ovulation-3",
          start: 0.68,
          end: 1,
          heading: "ఫలోపియన్ ట్యూబ్‌లోకి ప్రయాణం",
          subtitle:
            "ఫలోపియన్ ట్యూబ్ అంచులు సున్నితంగా కదులుతూ అండాన్ని లోపలికి నడిపిస్తాయి.",
          narration:
            "ట్యూబ్ చివరల మృదువైన ఫింబ్రియే కదులుతూ అండాన్ని లోపలికి తీసుకుంటాయి.",
        },
      ],
      hi: [
        {
          id: "ovulation-1",
          start: 0,
          end: 0.33,
          heading: "LH की तेज़ उछाल",
          subtitle:
            "ऊँचा एस्ट्रोजन मस्तिष्क को LH हार्मोन की संक्षिप्त उछाल छोड़ने का संकेत देता है।",
          narration:
            "बढ़ता एस्ट्रोजन मस्तिष्क से LH हार्मोन की एक छोटी और तेज़ लहर भेजता है।",
        },
        {
          id: "ovulation-2",
          start: 0.33,
          end: 0.68,
          heading: "फॉलिकल धीरे से खुलता है",
          subtitle:
            "परिपक्व फॉलिकल की दीवार नरम होकर अंडे को तरल की छोटी बूँद के साथ बाहर छोड़ती है।",
          narration:
            "परिपक्व फॉलिकल अंडाशय की सतह पर धीरे से खुलता है और अंडा बाहर आता है।",
        },
        {
          id: "ovulation-3",
          start: 0.68,
          end: 1,
          heading: "फैलोपियन ट्यूब में प्रवेश",
          subtitle:
            "ट्यूब के कोमल सिरे हल्के से हिलते हुए अंडे को सुरक्षित भीतर ले जाते हैं।",
          narration:
            "फैलोपियन ट्यूब के कोमल सिरे धीरे से हिलकर अंडे को भीतर की ओर मार्गदर्शन देते हैं।",
        },
      ],
    },
  },
  {
    id: "luteal",
    order: 5,
    durationMs: 16000,
    titles: {
      en: "Luteal Phase — Corpus Luteum & Progesterone",
      te: "ల్యూటియల్ దశ — కార్పస్ ల్యూటియం & ప్రొజెస్టెరాన్",
      hi: "ल्यूटियल चरण — कॉर्पस ल्यूटियम और प्रोजेस्टेरोन",
    },
    shortLabels: {
      en: "Luteal",
      te: "ల్యూటియల్",
      hi: "ल्यूटियल",
    },
    beats: {
      en: [
        {
          id: "luteal-1",
          start: 0,
          end: 0.34,
          heading: "Corpus luteum forms",
          subtitle:
            "After ovulation, the empty follicle folds inward and forms a golden gland called the corpus luteum.",
          narration:
            "After releasing the egg, the empty follicle folds inward and transforms into a temporary gland called the corpus luteum.",
        },
        {
          id: "luteal-2",
          start: 0.34,
          end: 0.7,
          heading: "Progesterone steadies the lining",
          subtitle:
            "The corpus luteum releases progesterone, keeping the uterine lining plush, warm, and well-supplied.",
          narration:
            "The corpus luteum releases progesterone, which helps keep the thickened uterine lining stable and rich with blood vessels.",
        },
        {
          id: "luteal-3",
          start: 0.7,
          end: 1,
          heading: "Gentle winding down",
          subtitle:
            "If pregnancy does not happen, the corpus luteum fades and hormone levels ease down to start the cycle anew.",
          narration:
            "If pregnancy does not occur, the corpus luteum gradually recedes. Progesterone and estrogen fall, preparing for the next period.",
        },
      ],
      te: [
        {
          id: "luteal-1",
          start: 0,
          end: 0.34,
          heading: "కార్పస్ ల్యూటియం ఏర్పడుతుంది",
          subtitle:
            "అండం విడుదల తర్వాత ఖాళీ ఫాలికిల్ లోపలికి మడిచి కార్పస్ ల్యూటియంగా మారుతుంది.",
          narration:
            "అండం విడుదలైన తర్వాత ఖాళీ ఫాలికిల్ బంగారు రంగు కార్పస్ ల్యూటియం గ్రంథిగా మారుతుంది.",
        },
        {
          id: "luteal-2",
          start: 0.34,
          end: 0.7,
          heading: "ప్రొజెస్టెరాన్ పొరను నిలబెడుతుంది",
          subtitle:
            "కార్పస్ ల్యూటియం విడుదల చేసే ప్రొజెస్టెరాన్ గర్భాశయ పొరను మృదువుగా, నిలకడగా ఉంచుతుంది.",
          narration:
            "ప్రొజెస్టెరాన్ విడుదల కావడం వల్ల గర్భాశయ పొర స్థిరంగా, రక్తనాళాలతో పోషితమై ఉంటుంది.",
        },
        {
          id: "luteal-3",
          start: 0.7,
          end: 1,
          heading: "తర్వాతి చక్రానికి సన్నాహం",
          subtitle:
            "గర్భధారణ జరగకపోతే కార్పస్ ల్యూటియం చిన్నదై హార్మోన్లు తగ్గి తర్వాతి నెలసరి మొదలవుతుంది.",
          narration:
            "గర్భధారణ జరగకపోతే కార్పస్ ల్యూటియం నెమ్మదిగా తగ్గి హార్మోన్లు సాధారణ స్థాయికి వస్తాయి.",
        },
      ],
      hi: [
        {
          id: "luteal-1",
          start: 0,
          end: 0.34,
          heading: "कॉर्पस ल्यूटियम बनता है",
          subtitle:
            "अंडा निकलने के बाद खाली फॉलिकल अंदर की ओर मुड़कर कॉर्पस ल्यूटियम नाम की ग्रंथि बन जाता है।",
          narration:
            "अंडा जारी होने के बाद खाली फॉलिकल सुनहरे कॉर्पस ल्यूटियम में बदल जाता है।",
        },
        {
          id: "luteal-2",
          start: 0.34,
          end: 0.7,
          heading: "प्रोजेस्टेरोन परत को स्थिर रखता है",
          subtitle:
            "कॉर्पस ल्यूटियम प्रोजेस्टेरोन छोड़ता है ताकि गर्भाशय की परत मोटी और स्थिर बनी रहे।",
          narration:
            "प्रोजेस्टेरोन गर्भाशय की परत को कोमल, स्थिर और रक्त वाहिकाओं से भरपूर बनाए रखता है।",
        },
        {
          id: "luteal-3",
          start: 0.7,
          end: 1,
          heading: "चक्र का शांत समापन",
          subtitle:
            "गर्भावस्था न होने पर कॉर्पस ल्यूटियम धीरे-धीरे घटता है और अगला चक्र शुरू होने की तैयारी होती है।",
          narration:
            "यदि गर्भावस्था नहीं होती, तो कॉर्पस ल्यूटियम धीरे-धीरे सिकुड़ता है और हार्मोन नीचे आकर अगली माहवारी शुरू करते हैं।",
        },
      ],
    },
  },
];

export const THEATER_COPY: Record<
  NarrationLanguage,
  {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    startButton: string;
    play: string;
    pause: string;
    resume: string;
    replay: string;
    prev: string;
    next: string;
    mute: string;
    unmute: string;
    disclaimer: string;
    symbolicNote: string;
    voiceUnavailableNote: string;
    browserUnsupportedNote: string;
  }
> = {
  en: {
    eyebrow: "Interactive Animated Lesson · 5 Scenes",
    heroTitle: "Watch how the menstrual cycle works.",
    heroSubtitle:
      "One smooth, locally animated medical walkthrough—real moving anatomy, follicle growth, egg release, lining changes, and illustrative hormone curves with audio & subtitles.",
    startButton: "Start Learning",
    play: "Play",
    pause: "Pause",
    resume: "Resume",
    replay: "Replay",
    prev: "Previous",
    next: "Next",
    mute: "Mute",
    unmute: "Unmute",
    disclaimer:
      "Educational illustration only — adult cycles vary (often ~21–35 days), and ovulation does not always occur on Day 14.",
    symbolicNote:
      "Glowing dots symbolize invisible hormone messengers traveling between organs.",
    voiceUnavailableNote:
      "Subtitles only — no English voice pack is available in this browser.",
    browserUnsupportedNote:
      "Subtitles only — browser voice playback is not supported here.",
  },
  te: {
    eyebrow: "ఇంటరాక్టివ్ యానిమేటెడ్ పాఠం · 5 దృశ్యాలు",
    heroTitle: "నెలసరి చక్రం ఎలా పనిచేస్తుందో చూడండి.",
    heroSubtitle:
      "నిజమైన కదిలే శరీర నిర్మాణం, ఫాలికిల్ పెరుగుదల, అండం విడుదల, గర్భాశయ పొర మార్పులు మరియు హార్మోన్ వక్రరేఖలు — ఆడియో మరియు సబ్‌టైటిల్స్‌తో.",
    startButton: "నేర్చుకోవడం ప్రారంభించండి",
    play: "ప్లే",
    pause: "ఆపండి",
    resume: "కొనసాగించండి",
    replay: "మళ్లీ చూడండి",
    prev: "మునుపటి",
    next: "తర్వాతి",
    mute: "మ్యూట్",
    unmute: "ఆడియో ఆన్",
    disclaimer:
      "విద్యాపరమైన ఉదాహరణ మాత్రమే — ఆరోగ్యకరమైన చక్రాలు 21–35 రోజుల మధ్య మారుతాయి, అందరికీ 14వ రోజునే అండోత్సర్గం జరగదు.",
    symbolicNote:
      "ప్రకాశించే చుక్కలు కంటికి కనిపించని హార్మోన్ సంకేతాలకు ప్రతీకలు మాత్రమే.",
    voiceUnavailableNote:
      "సబ్‌టైటిల్స్ మాత్రమే — ఈ బ్రౌజర్‌లో తెలుగు వాయిస్ ప్యాక్ లేదు.",
    browserUnsupportedNote:
      "సబ్‌టైటిల్స్ మాత్రమే — ఈ బ్రౌజర్‌లో వాయిస్ సపోర్ట్ లేదు.",
  },
  hi: {
    eyebrow: "इंटरैक्टिव एनिमेटेड पाठ · 5 दृश्य",
    heroTitle: "मासिक चक्र कैसे काम करता है — लाइव देखें।",
    heroSubtitle:
      "वास्तविक चलते हुए शारीरिक अंग, फॉलिकल विकास, अंडा जारी होना, गर्भाशय परत में बदलाव और हार्मोन वक्र — ऑडियो और सबटाइटल के साथ।",
    startButton: "सीखना शुरू करें",
    play: "चलाएँ",
    pause: "रोकें",
    resume: "जारी रखें",
    replay: "फिर से देखें",
    prev: "पिछला",
    next: "अगला",
    mute: "म्यूट",
    unmute: "ऑडियो चालू",
    disclaimer:
      "केवल शैक्षिक उदाहरण — स्वस्थ चक्र 21–35 दिनों के बीच बदल सकते हैं और ओव्यूलेशन हमेशा 14वें दिन नहीं होता।",
    symbolicNote:
      "चमकते बिंदु अदृश्य हार्मोन संदेशवाहकों का प्रतीकात्मक रूप हैं।",
    voiceUnavailableNote:
      "केवल सबटाइटल — इस ब्राउज़र में हिन्दी वॉइस पैक उपलब्ध नहीं है।",
    browserUnsupportedNote:
      "केवल सबटाइटल — इस ब्राउज़र में वॉइस प्लेबैक उपलब्ध नहीं है।",
  },
};

export interface CanvasLabels {
  uterus: string;
  fallopianTube: string;
  ovary: string;
  uterineLining: string;
  cervix: string;
  maturingFollicle: string;
  corpusLuteum: string;
  liningTitle: string;
  shedding: string;
  resting: string;
  estrogenLining: string;
  rebuilding: string;
  progesteroneLining: string;
  supported: string;
  easingDown: string;
  lhSurge: string;
  eggReleased: string;
  enteringTube: string;
  hormoneCurveTitle: string;
  estrogen: string;
  progesterone: string;
  fsh: string;
  lh: string;
}

export const CANVAS_LABELS: Record<NarrationLanguage, CanvasLabels> = {
  en: {
    uterus: "Uterus",
    fallopianTube: "Fallopian Tube",
    ovary: "Ovary",
    uterineLining: "Uterine Lining",
    cervix: "Cervix",
    maturingFollicle: "Maturing Follicle",
    corpusLuteum: "Corpus Luteum",
    liningTitle: "UTERINE LINING",
    shedding: "Shedding",
    resting: "Resting",
    estrogenLining: "ESTROGEN · LINING",
    rebuilding: "Rebuilding",
    progesteroneLining: "PROGESTERONE · LINING",
    supported: "Supported",
    easingDown: "Easing down",
    lhSurge: "LH Surge Triggering",
    eggReleased: "Egg Released",
    enteringTube: "Entering Tube",
    hormoneCurveTitle: "Illustrative Hormones",
    estrogen: "Estrogen",
    progesterone: "Progesterone",
    fsh: "FSH",
    lh: "LH",
  },
  te: {
    uterus: "గర్భాశయం",
    fallopianTube: "ఫలోపియన్ ట్యూబ్",
    ovary: "అండాశయం",
    uterineLining: "గర్భాశయ పొర",
    cervix: "ముఖద్వారం",
    maturingFollicle: "పెరిగే ఫాలికిల్",
    corpusLuteum: "కార్పస్ ల్యూటియం",
    liningTitle: "గర్భాశయ పొర",
    shedding: "తొలగుతోంది",
    resting: "విశ్రాంతి",
    estrogenLining: "ఈస్ట్రోజెన్ · పొర",
    rebuilding: "మళ్లీ పెరుగుతోంది",
    progesteroneLining: "ప్రొజెస్టెరాన్ · పొర",
    supported: "స్థిరంగా ఉంది",
    easingDown: "తగ్గుతోంది",
    lhSurge: "LH పెరుగుదల",
    eggReleased: "అండం విడుదల",
    enteringTube: "ట్యూబ్‌లోకి",
    hormoneCurveTitle: "ఉదాహరణ హార్మోన్లు",
    estrogen: "ఈస్ట్రోజెన్",
    progesterone: "ప్రొజెస్టెరాన్",
    fsh: "FSH",
    lh: "LH",
  },
  hi: {
    uterus: "गर्भाशय",
    fallopianTube: "फैलोपियन ट्यूब",
    ovary: "अंडाशय",
    uterineLining: "गर्भाशय परत",
    cervix: "सर्विक्स",
    maturingFollicle: "बढ़ता फॉलिकल",
    corpusLuteum: "कॉर्पस ल्यूटियम",
    liningTitle: "गर्भाशय परत",
    shedding: "बाहर निकल रही",
    resting: "विश्राम",
    estrogenLining: "एस्ट्रोजन · परत",
    rebuilding: "फिर बन रही",
    progesteroneLining: "प्रोजेस्टेरोन · परत",
    supported: "स्थिर",
    easingDown: "कम हो रही",
    lhSurge: "LH उछाल सक्रिय",
    eggReleased: "अंडा जारी",
    enteringTube: "ट्यूब में प्रवेश",
    hormoneCurveTitle: "सांकेतिक हार्मोन",
    estrogen: "एस्ट्रोजन",
    progesterone: "प्रोजेस्टेरोन",
    fsh: "FSH",
    lh: "LH",
  },
};
