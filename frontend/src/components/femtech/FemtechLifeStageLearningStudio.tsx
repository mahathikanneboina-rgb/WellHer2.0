"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  CircleHelp,
  Compass,
  ExternalLink,
  Film,
  HeartHandshake,
  Lightbulb,
  Play,
  Sparkles,
  Stethoscope,
  Video,
  Volume2,
} from "lucide-react";
import {
  LIFE_STAGE_ORDER,
  LIFE_STAGES_LOCALES,
  type FemtechLifeStage,
  type LifeStageId,
  type LifeStageSection,
  type LifeStagesLanguage,
  type LifeStagesLocale,
} from "./lifeStagesData";
import {
  NARRATION_UI_COPY,
  useVoiceNarration,
  type NarrationSegment,
} from "./explore/narration";
import { NarrationBar } from "./explore/NarrationBar";

type LearningTab = "learn" | "watch" | "explore";
type SectionKey = keyof FemtechLifeStage["sections"];
type StageSections = ReadonlyArray<{
  key: SectionKey;
  data: LifeStageSection;
}>;

interface LearningVideo {
  videoId: string;
  title: string;
  publisher: string;
  description: string;
  sourceUrl: string;
  player: "youtube" | "vimeo";
  vimeoHash?: string;
  relatedStages: LifeStageId[];
}

interface LearningCopy {
  learn: string;
  watch: string;
  explore: string;
  progressTitle: string;
  topicsExplored: string;
  topicsRemaining: string;
  completedChapters: string;
  stageProgress: string;
  storedLocally: string;
  storageUnavailable: string;
  markComplete: string;
  markIncomplete: string;
  learnDescription: string;
  watchDescription: string;
  exploreDescription: string;
  videoPlayer: string;
  openVideo: string;
  noVideoTitle: string;
  noVideoDescription: string;
  trustedResource: string;
  captionsNote: string;
  transcriptNotes: string;
  transcriptDisclaimer: string;
  relatedTopics: string;
  relatedVideos: string;
  backToWatch: string;
  closePlayer: string;
  openSource: string;
  faqs: string;
  mythFact: string;
  myth: string;
  fact: string;
  revealFact: string;
  hideFact: string;
  chapterMap: string;
  chapterPreview: string;
  openChapter: string;
  stagePrefix: string;
  questions: [string, string, string];
  captionLanguage: string;
}

const SECTION_KEYS: SectionKey[] = [
  "whatHappens",
  "bodyChanges",
  "wellbeing",
  "healthAwareness",
  "helpfulGuidance",
  "professionalCare",
];

const SECTION_ICONS = [
  BookOpen,
  Sparkles,
  HeartHandshake,
  Stethoscope,
  Lightbulb,
  CircleHelp,
];

const COPY: Record<LifeStagesLanguage, LearningCopy> = {
  en: {
    learn: "Learn",
    watch: "Watch",
    explore: "Explore",
    progressTitle: "Your learning progress",
    topicsExplored: "Topics explored",
    topicsRemaining: "Topics remaining",
    completedChapters: "Chapters completed",
    stageProgress: "This chapter",
    storedLocally:
      "Educational progress is saved on this device and is separate from medical tracking.",
    storageUnavailable:
      "Progress could not be saved in this browser. You can continue learning, but it may not persist after you leave.",
    markComplete: "Mark topic complete",
    markIncomplete: "Mark topic incomplete",
    learnDescription:
      "Clear, practical information for this stage. Open each topic at your own pace.",
    watchDescription:
      "Videos are optional and always start paused. Captions and transcript tools depend on the publisher.",
    exploreDescription:
      "Explore common questions, check a myth against the learning guide, or browse related chapters.",
    videoPlayer: "WellHer Visual Learning Studio",
    openVideo: "Open video player",
    noVideoTitle: "No verified video for this chapter yet",
    noVideoDescription:
      "We do not have a confirmed stage-specific video to play here. Use the trusted learning source below or explore a related video.",
    trustedResource: "Open a trusted learning source",
    captionsNote:
      "Use the caption settings in the player when captions are provided. Language availability varies by video.",
    transcriptNotes: "Transcript and reading companion",
    transcriptDisclaimer:
      "A publisher transcript is not available in this app for this video. These stage-guide notes are an accessible companion, not a verbatim transcript. Use the player or source page for publisher-provided captions or transcript, when available.",
    relatedTopics: "Related topics",
    relatedVideos: "Related videos",
    backToWatch: "Back to Watch",
    closePlayer: "Close player",
    openSource: "Open publisher video",
    faqs: "Frequently asked questions",
    mythFact: "Myth versus fact",
    myth: "Common assumption",
    fact: "What the guide says",
    revealFact: "Reveal the fact",
    hideFact: "Hide the fact",
    chapterMap: "Interactive life-stage map",
    chapterPreview: "Select a chapter to preview its learning focus.",
    openChapter: "Open this chapter",
    stagePrefix: "Stage",
    questions: [
      "What changes may be common in this stage?",
      "What may help day to day?",
      "When might professional guidance be useful?",
    ],
    captionLanguage: "Preferred captions",
  },
  te: {
    learn: "నేర్చుకోండి",
    watch: "చూడండి",
    explore: "అన్వేషించండి",
    progressTitle: "మీ అభ్యాస పురోగతి",
    topicsExplored: "చూసిన అంశాలు",
    topicsRemaining: "మిగిలిన అంశాలు",
    completedChapters: "పూర్తైన అధ్యాయాలు",
    stageProgress: "ఈ అధ్యాయం",
    storedLocally:
      "అభ్యాస పురోగతి ఈ పరికరంలో మాత్రమే సేవ్ అవుతుంది; ఇది వైద్య ట్రాకింగ్‌కు వేరు.",
    storageUnavailable:
      "ఈ బ్రౌజర్‌లో పురోగతిని సేవ్ చేయలేకపోయాం. నేర్చుకోవడం కొనసాగించవచ్చు, కానీ పేజీ విడిచిన తర్వాత ఇది నిలవకపోవచ్చు.",
    markComplete: "అంశాన్ని పూర్తిగా గుర్తించండి",
    markIncomplete: "పూర్తి గుర్తును తీసివేయండి",
    learnDescription:
      "ఈ దశకు సంబంధించిన స్పష్టమైన, ఉపయోగకరమైన సమాచారం. మీకు అనుకూలంగా ఒక్కో అంశాన్ని చదవండి.",
    watchDescription:
      "వీడియోలు ఐచ్ఛికం; అవి స్వయంచాలకంగా ప్రారంభం కావు. క్యాప్షన్లు, ట్రాన్స్‌క్రిప్ట్‌లు ప్రచురణకర్త అందించినప్పుడు మాత్రమే ఉంటాయి.",
    exploreDescription:
      "సాధారణ ప్రశ్నలను అన్వేషించండి, మార్గదర్శకంతో అపోహను పరిశీలించండి లేదా సంబంధిత అధ్యాయాలను చూడండి.",
    videoPlayer: "WellHer దృశ్య అభ్యాస స్టూడియో",
    openVideo: "వీడియో ప్లేయర్ తెరవండి",
    noVideoTitle: "ఈ అధ్యాయానికి ధృవీకరించిన వీడియో ఇంకా లేదు",
    noVideoDescription:
      "ఇక్కడ ప్లే చేయడానికి దశకు సంబంధించిన ధృవీకరించిన వీడియో లేదు. క్రింది నమ్మదగిన వనరును చదవండి లేదా సంబంధిత వీడియో చూడండి.",
    trustedResource: "నమ్మదగిన అభ్యాస వనరును తెరవండి",
    captionsNote:
      "ప్లేయర్‌లో క్యాప్షన్లు అందుబాటులో ఉంటే వాటి సెట్టింగ్‌లను ఉపయోగించండి. భాషల లభ్యత వీడియోను బట్టి మారుతుంది.",
    transcriptNotes: "ట్రాన్స్‌క్రిప్ట్ మరియు చదవడానికి తోడ్పాటు",
    transcriptDisclaimer:
      "ఈ వీడియోకు ప్రచురణకర్త ట్రాన్స్‌క్రిప్ట్‌ను ఈ యాప్‌లో అందించలేదు. ఇక్కడి దశ మార్గదర్శక గమనికలు సులభంగా చదవడానికి తోడ్పాటు మాత్రమే; అవి పదేపదే ట్రాన్స్‌క్రిప్ట్ కావు. అందుబాటులో ఉంటే ప్రచురణకర్త క్యాప్షన్లు లేదా ట్రాన్స్‌క్రిప్ట్ కోసం ప్లేయర్ లేదా మూల పేజీని చూడండి.",
    relatedTopics: "సంబంధిత అంశాలు",
    relatedVideos: "సంబంధిత వీడియోలు",
    backToWatch: "వీడియోలకు తిరిగి వెళ్లండి",
    closePlayer: "ప్లేయర్ మూసివేయండి",
    openSource: "ప్రచురణకర్త వీడియో తెరవండి",
    faqs: "తరచుగా అడిగే ప్రశ్నలు",
    mythFact: "అపోహ మరియు వాస్తవం",
    myth: "సాధారణ అపోహ",
    fact: "మార్గదర్శకంలో ఉన్న సమాచారం",
    revealFact: "వాస్తవాన్ని చూడండి",
    hideFact: "వాస్తవాన్ని దాచండి",
    chapterMap: "ఇంటరాక్టివ్ జీవిత దశల మ్యాప్",
    chapterPreview: "అభ్యాస అంశాన్ని చూడటానికి ఒక అధ్యాయాన్ని ఎంచుకోండి.",
    openChapter: "ఈ అధ్యాయాన్ని తెరవండి",
    stagePrefix: "దశ",
    questions: [
      "ఈ దశలో సాధారణంగా ఏ మార్పులు ఉండవచ్చు?",
      "రోజువారీగా ఏవి సహాయపడవచ్చు?",
      "ఎప్పుడు నిపుణుల మార్గదర్శకం ఉపయోగపడుతుంది?",
    ],
    captionLanguage: "క్యాప్షన్ భాష ప్రాధాన్యత",
  },
  hi: {
    learn: "सीखें",
    watch: "देखें",
    explore: "जानें",
    progressTitle: "आपकी सीखने की प्रगति",
    topicsExplored: "देखे गए विषय",
    topicsRemaining: "बाकी विषय",
    completedChapters: "पूरे किए अध्याय",
    stageProgress: "यह अध्याय",
    storedLocally:
      "सीखने की प्रगति इसी डिवाइस पर सेव होती है और मेडिकल ट्रैकिंग से अलग है।",
    storageUnavailable:
      "इस ब्राउज़र में प्रगति सेव नहीं हो सकी। आप सीखना जारी रख सकते हैं, लेकिन पेज छोड़ने के बाद यह सुरक्षित नहीं रहेगी।",
    markComplete: "विषय पूरा हुआ चिह्नित करें",
    markIncomplete: "पूरा होने का चिह्न हटाएँ",
    learnDescription:
      "इस चरण के लिए सरल और उपयोगी जानकारी। हर विषय अपनी सुविधा से पढ़ें।",
    watchDescription:
      "वीडियो वैकल्पिक हैं और अपने-आप शुरू नहीं होते। कैप्शन और ट्रांसक्रिप्ट उपलब्धता प्रकाशक पर निर्भर करती है।",
    exploreDescription:
      "आम सवालों के जवाब जानें, मार्गदर्शिका से किसी मिथक की जाँच करें या संबंधित अध्याय देखें।",
    videoPlayer: "WellHer विज़ुअल लर्निंग स्टूडियो",
    openVideo: "वीडियो प्लेयर खोलें",
    noVideoTitle: "इस अध्याय के लिए अभी सत्यापित वीडियो नहीं है",
    noVideoDescription:
      "यहाँ चलाने के लिए इस चरण का सत्यापित वीडियो उपलब्ध नहीं है। नीचे दिया भरोसेमंद स्रोत पढ़ें या संबंधित वीडियो देखें।",
    trustedResource: "भरोसेमंद सीखने का स्रोत खोलें",
    captionsNote:
      "वीडियो में कैप्शन हों तो प्लेयर की सेटिंग से चुनें। भाषा की उपलब्धता हर वीडियो में अलग हो सकती है।",
    transcriptNotes: "ट्रांसक्रिप्ट और पढ़ने में मदद",
    transcriptDisclaimer:
      "इस वीडियो का प्रकाशक-प्रदत्त ट्रांसक्रिप्ट ऐप में उपलब्ध नहीं है। ये चरण-मार्गदर्शिका के नोट्स पढ़ने में मदद के लिए हैं, शब्दशः ट्रांसक्रिप्ट नहीं। उपलब्ध कैप्शन या ट्रांसक्रिप्ट के लिए प्लेयर या स्रोत पेज देखें।",
    relatedTopics: "संबंधित विषय",
    relatedVideos: "संबंधित वीडियो",
    backToWatch: "वीडियो पर वापस जाएँ",
    closePlayer: "प्लेयर बंद करें",
    openSource: "प्रकाशक का वीडियो खोलें",
    faqs: "अक्सर पूछे जाने वाले सवाल",
    mythFact: "मिथक बनाम तथ्य",
    myth: "आम धारणा",
    fact: "मार्गदर्शिका में दी जानकारी",
    revealFact: "तथ्य देखें",
    hideFact: "तथ्य छिपाएँ",
    chapterMap: "इंटरैक्टिव जीवन-चरण मानचित्र",
    chapterPreview: "सीखने का विषय देखने के लिए कोई अध्याय चुनें।",
    openChapter: "यह अध्याय खोलें",
    stagePrefix: "चरण",
    questions: [
      "इस चरण में कौन-से बदलाव आम हो सकते हैं?",
      "रोज़मर्रा में क्या मदद कर सकता है?",
      "पेशेवर सलाह कब उपयोगी हो सकती है?",
    ],
    captionLanguage: "पसंदीदा कैप्शन भाषा",
  },
};

const VIDEOS: Partial<Record<LifeStageId, LearningVideo>> = {
  puberty: {
    videoId: "q3xK-39dXcI",
    title:
      "Confused. Scared. Uncomfortable. Here’s how you can help your child understand menstruation.",
    publisher: "UNICEF",
    description:
      "A UNICEF video about supporting a child as they learn about menstruation.",
    sourceUrl: "https://www.youtube.com/watch?v=q3xK-39dXcI",
    player: "youtube",
    relatedStages: ["young-adulthood", "childhood"],
  },
  "young-adulthood": {
    videoId: "ayzN5f3qN8g",
    title: "How menstruation works",
    publisher: "TED-Ed",
    description:
      "An animated introduction to menstruation and the menstrual cycle.",
    sourceUrl: "https://www.youtube.com/watch?v=ayzN5f3qN8g",
    player: "youtube",
    relatedStages: ["puberty", "reproductive-years"],
  },
  "reproductive-years": {
    videoId: "7HlHGLr1hTA",
    title: "The menstrual cycle",
    publisher: "Osmosis from Elsevier",
    description:
      "A medical-education overview of the menstrual cycle.",
    sourceUrl: "https://www.youtube.com/watch?v=7HlHGLr1hTA",
    player: "youtube",
    relatedStages: ["young-adulthood", "pregnancy"],
  },
  pregnancy: {
    videoId: "kkRZikkwM3g",
    title: "What to Expect in Labor",
    publisher: "Global Health Media Project",
    description:
      "A general introduction to labor and ways people around the birthing person can offer support.",
    sourceUrl: "https://globalhealthmedia.org/video/what-to-expect-in-labor/",
    player: "youtube",
    relatedStages: ["postpartum", "reproductive-years"],
  },
  postpartum: {
    videoId: "471202532",
    title: "What to Expect After Birth",
    publisher: "Global Health Media Project",
    description:
      "A video about the first hours after birth, including care for the parent and baby.",
    sourceUrl:
      "https://globalhealthmedia.org/video/what-to-expect-after-birth/",
    player: "vimeo",
    vimeoHash: "d44de75a20",
    relatedStages: ["pregnancy", "menopause"],
  },
  menopause: {
    videoId: "uol9wrUZwHM",
    title: "Menopause Myths",
    publisher: "NHS 24",
    description:
      "NHS 24 addresses common myths about menopause.",
    sourceUrl: "https://www.youtube.com/watch?v=uol9wrUZwHM",
    player: "youtube",
    relatedStages: ["reproductive-years", "postpartum"],
  },
};

const RELATED_STAGES: Record<LifeStageId, LifeStageId[]> = {
  childhood: ["puberty", "young-adulthood"],
  puberty: ["childhood", "young-adulthood"],
  "young-adulthood": ["puberty", "reproductive-years"],
  "reproductive-years": ["young-adulthood", "pregnancy"],
  pregnancy: ["reproductive-years", "postpartum"],
  postpartum: ["pregnancy", "menopause"],
  menopause: ["reproductive-years", "postpartum"],
};

const MYTHS: Record<LifeStagesLanguage, Record<LifeStageId, string>> = {
  en: {
    childhood: "Children are too young to learn about body boundaries.",
    puberty: "Everyone gets their first period at the same age.",
    "young-adulthood": "Every menstrual cycle is exactly 28 days.",
    "reproductive-years":
      "A calendar can confirm ovulation or diagnose a health concern.",
    pregnancy: "Every pregnancy follows the same timeline and symptoms.",
    postpartum: "Recovery follows one fixed timeline and body shape.",
    menopause: "Menopause starts at the same age for everyone.",
  },
  te: {
    childhood: "శరీర హద్దుల గురించి తెలుసుకోవడానికి పిల్లలు ఇంకా చిన్నవారు.",
    puberty: "అందరికీ ఒకే వయసులో మొదటి నెలసరి వస్తుంది.",
    "young-adulthood": "ప్రతి నెలసరి చక్రం ఖచ్చితంగా 28 రోజులే ఉంటుంది.",
    "reproductive-years":
      "క్యాలెండర్ అండోత్సర్గాన్ని నిర్ధారించగలదు లేదా ఆరోగ్య సమస్యను గుర్తించగలదు.",
    pregnancy: "ప్రతి గర్భధారణలో ఒకే కాలక్రమం, లక్షణాలు ఉంటాయి.",
    postpartum: "ప్రసవానంతర కోలుకోవడం ఒకే కాలక్రమం, శరీర ఆకారాన్ని అనుసరిస్తుంది.",
    menopause: "అందరికీ ఒకే వయసులో మెనోపాజ్ మొదలవుతుంది.",
  },
  hi: {
    childhood: "बच्चे शरीर की सीमाएँ सीखने के लिए बहुत छोटे होते हैं।",
    puberty: "सबको पहली माहवारी एक ही उम्र में आती है।",
    "young-adulthood": "हर मासिक चक्र ठीक 28 दिनों का होता है।",
    "reproductive-years":
      "कैलेंडर ओव्यूलेशन की पुष्टि या स्वास्थ्य समस्या का निदान कर सकता है।",
    pregnancy: "हर गर्भावस्था का समय और लक्षण एक जैसे होते हैं।",
    postpartum: "प्रसव के बाद रिकवरी का समय और शरीर का आकार सबका एक जैसा होता है।",
    menopause: "मेनोपॉज़ सबको एक ही उम्र में शुरू होता है।",
  },
};

const FACT_SOURCE: Record<
  LifeStageId,
  { section: SectionKey; point: number }
> = {
  childhood: { section: "helpfulGuidance", point: 0 },
  puberty: { section: "whatHappens", point: 2 },
  "young-adulthood": { section: "whatHappens", point: 2 },
  "reproductive-years": { section: "whatHappens", point: 2 },
  pregnancy: { section: "bodyChanges", point: 2 },
  postpartum: { section: "bodyChanges", point: 2 },
  menopause: { section: "whatHappens", point: 2 },
};

const STORAGE_KEY = "cyclher_life_stage_learning_progress_v1";
const STORAGE_UNAVAILABLE = "__life_stage_progress_unavailable__";

type ProgressByStage = Partial<Record<LifeStageId, SectionKey[]>>;

const progressListeners = new Set<() => void>();

function notifyProgressListeners() {
  progressListeners.forEach((listener) => listener());
}

function subscribeToProgress(listener: () => void) {
  progressListeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      notifyProgressListeners();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    progressListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getProgressSnapshot() {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return STORAGE_UNAVAILABLE;
  }
}

function getServerProgressSnapshot() {
  return "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseProgress(saved: string): ProgressByStage {
  if (!saved) return {};
  const parsed: unknown = JSON.parse(saved);
  if (!isRecord(parsed)) {
    throw new Error("Saved life-stage progress has an invalid format.");
  }

  const validKeys = new Set<string>(SECTION_KEYS);
  const progress: ProgressByStage = {};
  for (const stageId of LIFE_STAGE_ORDER) {
    const savedTopics = parsed[stageId];
    if (!Array.isArray(savedTopics)) continue;
    progress[stageId] = [
      ...new Set(
        savedTopics.filter(
          (topic): topic is SectionKey =>
            typeof topic === "string" && validKeys.has(topic)
        )
      ),
    ];
  }
  return progress;
}

function getEmbedUrl(video: LearningVideo, language: LifeStagesLanguage) {
  if (video.player === "youtube") {
    const params = new URLSearchParams({
      autoplay: "0",
      cc_load_policy: "1",
      cc_lang_pref: language,
      controls: "1",
      hl: language,
      playsinline: "1",
      rel: "0",
    });
    return `https://www.youtube-nocookie.com/embed/${video.videoId}?${params.toString()}`;
  }

  const params = new URLSearchParams({
    autoplay: "0",
    dnt: "1",
    app_id: "122963",
  });
  if (video.vimeoHash) params.set("h", video.vimeoHash);
  return `https://player.vimeo.com/video/${video.videoId}?${params.toString()}`;
}

export function FemtechLifeStageLearningStudio({
  stage,
  locale,
  language,
  sections,
}: {
  stage: FemtechLifeStage;
  locale: LifeStagesLocale;
  language: LifeStagesLanguage;
  sections: StageSections;
}) {
  const copy = COPY[language];
  const [activeTab, setActiveTab] = useState<LearningTab>("learn");
  const [writeError, setWriteError] = useState<string | null>(null);
  const [factVisible, setFactVisible] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState<LifeStageId>(stage.id);
  const [activeVideo, setActiveVideo] = useState<LearningVideo | null>(null);
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({
    whatHappens: true,
    bodyChanges: true,
  });
  const dialogRef = useRef<HTMLDialogElement>(null);
  const narration = useVoiceNarration(language);
  const { syncLanguageSilently, stop: stopNarration } = narration;
  const narrationCopy = NARRATION_UI_COPY[narration.selectedLanguage];

  useEffect(() => {
    syncLanguageSilently(language);
    stopNarration();
  }, [language, syncLanguageSilently, stopNarration]);
  const progressSnapshot = useSyncExternalStore(
    subscribeToProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );
  const [completed, readError] = useMemo<[ProgressByStage, string | null]>(() => {
    if (progressSnapshot === STORAGE_UNAVAILABLE) {
      return [{}, copy.storageUnavailable];
    }
    try {
      return [parseProgress(progressSnapshot), null];
    } catch (error) {
      console.error("Unable to read FemTech learning progress.", error);
      return [{}, copy.storageUnavailable];
    }
  }, [copy.storageUnavailable, progressSnapshot]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeVideo && !dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [activeVideo]);

  const currentCompleted = completed[stage.id] ?? [];
  const topicsExplored = LIFE_STAGE_ORDER.reduce(
    (total, stageId) => total + (completed[stageId]?.length ?? 0),
    0
  );
  const totalTopics = LIFE_STAGE_ORDER.length * SECTION_KEYS.length;
  const topicsRemaining = totalTopics - topicsExplored;
  const completedChapters = LIFE_STAGE_ORDER.filter((stageId) =>
    SECTION_KEYS.every((key) => completed[stageId]?.includes(key))
  ).length;
  const progressPercent = Math.round((topicsExplored / totalTopics) * 100);
  const video = VIDEOS[stage.id];
  const relatedVideos = (video?.relatedStages ?? RELATED_STAGES[stage.id])
    .map((stageId) => VIDEOS[stageId])
    .filter((related): related is LearningVideo => Boolean(related));
  const factSource = FACT_SOURCE[stage.id];
  const fact = stage.sections[factSource.section].points[factSource.point];
  const chapterPreview = LIFE_STAGES_LOCALES[language].stages[selectedChapter];

  const allLearnSegments = useMemo<NarrationSegment[]>(
    () =>
      sections.map(({ key, data }) => ({
        id: `ls-topic-${key}`,
        label: data.title,
        text: `${data.title}. ${data.points.join(". ")}`,
      })),
    [sections]
  );

  const mythNarrationSegments = useMemo<NarrationSegment[]>(() => {
    const items: NarrationSegment[] = [
      {
        id: `ls-myth-${stage.id}`,
        label: copy.myth,
        text: `${copy.myth}: ${MYTHS[language][stage.id]}`,
      },
    ];
    if (factVisible) {
      items.push({
        id: `ls-fact-${stage.id}`,
        label: copy.fact,
        text: `${copy.fact}: ${fact}`,
      });
    }
    return items;
  }, [copy.fact, copy.myth, fact, factVisible, language, stage.id]);

  const toggleTopicExpanded = (key: SectionKey) => {
    setExpandedTopics((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const toggleCompleted = (key: SectionKey) => {
    const stageTopics = new Set(completed[stage.id] ?? []);
    if (stageTopics.has(key)) {
      stageTopics.delete(key);
    } else {
      stageTopics.add(key);
    }
    const nextProgress: ProgressByStage = {
      ...completed,
      [stage.id]: [...stageTopics],
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProgress));
      setWriteError(null);
      notifyProgressListeners();
    } catch (error) {
      console.error("Unable to save FemTech learning progress.", error);
      setWriteError(copy.storageUnavailable);
    }
  };

  const selectTabByKeyboard = (
    event: KeyboardEvent<HTMLButtonElement>,
    tab: LearningTab
  ) => {
    const tabs: LearningTab[] = ["learn", "watch", "explore"];
    const currentIndex = tabs.indexOf(tab);
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    setActiveTab(nextTab);
    event.currentTarget.parentElement
      ?.querySelector<HTMLButtonElement>(`[data-learning-tab="${nextTab}"]`)
      ?.focus();
  };

  const openVideo = (selectedVideo: LearningVideo) => {
    setActiveVideo(selectedVideo);
  };

  const openLearnTab = () => {
    setActiveTab("learn");
  };

  const renderVideoCard = (item: LearningVideo) => (
    <button
      key={item.videoId}
      type="button"
      onClick={() => openVideo(item)}
      className="group flex min-h-44 w-full min-w-0 flex-col rounded-[1.4rem] border border-[#E7D3E6] bg-[#FFFDFE] p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#8A4A7B]/55 hover:shadow-[0_12px_28px_-16px_rgba(76,30,68,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] sm:p-5"
    >
      <span className="flex items-center justify-between gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7D3E6] bg-[#F6E1F0] text-[#8A4A7B]">
          <Video className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#F4D9EA]/65 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4C1E44]">
          <Play className="h-3 w-3 text-[#8A4A7B]" aria-hidden="true" />
          {copy.openVideo}
        </span>
      </span>
      <span className="mt-4 flex-1 space-y-1">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A4A7B]">
          {item.publisher}
        </span>
        <span className="block font-display text-base font-semibold leading-snug text-[#4C1E44]">
          {item.title}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-[#6B5368]">
          {item.description}
        </span>
      </span>
    </button>
  );

  const tabItems = [
    { key: "learn" as const, label: copy.learn, icon: BookOpen },
    { key: "watch" as const, label: copy.watch, icon: Film },
    { key: "explore" as const, label: copy.explore, icon: Compass },
  ];

  return (
    <section
      id="stage-learning"
      aria-labelledby={`learning-heading-${stage.id}`}
      className="scroll-mt-24 space-y-5"
    >
      <div className="max-w-3xl space-y-2">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8A4A7B]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {locale.introduction}
        </p>
        <h2
          id={`learning-heading-${stage.id}`}
          className="font-display text-2xl font-semibold text-[#4C1E44] sm:text-3xl"
        >
          {stage.title}
        </h2>
        <p className="text-sm leading-relaxed text-[#6B5368]">
          {copy.learnDescription}
        </p>
      </div>

      <section
        aria-labelledby={`learning-progress-title-${stage.id}`}
        className="space-y-4 rounded-[1.6rem] border border-[#E7D3E6] bg-gradient-to-br from-[#F6E1F0]/85 to-[#FFFDFE] p-4 shadow-xs sm:p-5"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <h3
            id={`learning-progress-title-${stage.id}`}
            className="font-display text-lg font-semibold text-[#4C1E44]"
          >
            {copy.progressTitle}
          </h3>
          <span className="text-xs font-semibold text-[#8A4A7B]">
            {copy.stageProgress}: {currentCompleted.length}/{sections.length}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={copy.progressTitle}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
          className="h-2.5 overflow-hidden rounded-full border border-[#E7D3E6] bg-[#FFFDFE]"
        >
          <div
            className="h-full rounded-full bg-[#8A4A7B] transition-[width] duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E7D3E6] bg-[#FFFDFE] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B5368]">
              {copy.topicsExplored}
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-[#4C1E44]">
              {topicsExplored}
            </p>
          </div>
          <div className="rounded-xl border border-[#E7D3E6] bg-[#FFFDFE] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B5368]">
              {copy.topicsRemaining}
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-[#4C1E44]">
              {topicsRemaining}
            </p>
          </div>
          <div className="rounded-xl border border-[#E7D3E6] bg-[#FFFDFE] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B5368]">
              {copy.completedChapters}
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-[#4C1E44]">
              {completedChapters}/{LIFE_STAGE_ORDER.length}
            </p>
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-[#6B5368]">
          {copy.storedLocally}
        </p>
        {(writeError ?? readError) && (
          <p role="status" className="text-xs font-medium text-[#4C1E44]">
            {writeError ?? readError}
          </p>
        )}
      </section>

      <div
        role="tablist"
        aria-label={`${stage.title} learning sections`}
        className="grid grid-cols-3 gap-2 rounded-2xl border border-[#E7D3E6] bg-[#F6E1F0] p-1.5"
      >
        {tabItems.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            id={`learning-tab-${stage.id}-${key}`}
            type="button"
            role="tab"
            aria-selected={activeTab === key}
            aria-controls={`learning-panel-${stage.id}`}
            tabIndex={activeTab === key ? 0 : -1}
            data-learning-tab={key}
            onClick={() => setActiveTab(key)}
            onKeyDown={(event) => selectTabByKeyboard(event, key)}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] sm:gap-2 sm:text-sm ${
              activeTab === key
                ? "bg-[#FFFDFE] text-[#4C1E44] shadow-xs"
                : "text-[#6B5368] hover:bg-[#FFFDFE]/70 hover:text-[#4C1E44]"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0 text-[#8A4A7B]" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div
        id={`learning-panel-${stage.id}`}
        role="tabpanel"
        aria-labelledby={`learning-tab-${stage.id}-${activeTab}`}
        tabIndex={0}
        className="min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
      >
        {activeTab === "learn" && (
          <div className="space-y-4">
            <NarrationBar
              segments={allLearnSegments}
              language={narration.selectedLanguage}
              onLanguageChange={(nextLang) => narration.setSelectedLanguage(nextLang)}
              status={narration.status}
              availability={narration.availability}
              voiceName={narration.voiceNames[narration.selectedLanguage]}
              activeSegmentLabel={narration.activeSegmentLabel}
              onPlay={narration.play}
              onPause={narration.pause}
              onResume={narration.resume}
              onStop={narration.stop}
              onReadAlong={narration.startReadAlong}
              compact
            />

            <div className="grid gap-3 md:grid-cols-2">
              {sections.map(({ key, data }, index) => {
                const Icon = SECTION_ICONS[index];
                const isComplete = currentCompleted.includes(key);
                const isNarrating = narration.activeSegmentId === `ls-topic-${key}`;
                const isExpanded = Boolean(expandedTopics[key]) || isNarrating;
                const topicSegments: NarrationSegment[] = [
                  {
                    id: `ls-topic-${key}`,
                    label: data.title,
                    text: `${data.title}. ${data.points.join(". ")}`,
                  },
                ];

                return (
                  <article
                    key={key}
                    id={`learning-topic-${stage.id}-${key}`}
                    className={`flex h-full flex-col rounded-[1.5rem] border p-4 shadow-xs transition-all duration-300 sm:p-5 ${
                      isNarrating
                        ? "border-[#5C3156] bg-[#F4D9EA]/35 shadow-[0_14px_30px_-16px_rgba(92,67,82,0.28)] ring-2 ring-[#5C3156]/25"
                        : isComplete
                          ? "border-[#8A4A7B]/60 bg-[#FFFDFE]"
                          : "border-[#E7D3E6] bg-[#FFFDFE] hover:border-[#8A4A7B]/45"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => toggleTopicExpanded(key)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3156]"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E7D3E6] bg-[#F6E1F0] text-[#8A4A7B]">
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <h3 className="font-display text-base font-semibold leading-snug text-[#4C1E44]">
                          {data.title}
                        </h3>
                      </span>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E7D3E6] bg-[#FAF2F9] text-[#5C3156]">
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                    </button>

                    {isExpanded ? (
                      <ul className="mt-4 flex-1 space-y-3 animate-pop-in">
                        {data.points.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[#6B5368]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8A4A7B]"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#6B5368]">
                        {data.points[0]}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-2 pt-2">
                      <button
                        type="button"
                        aria-pressed={isComplete}
                        onClick={() => toggleCompleted(key)}
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] ${
                          isComplete
                            ? "border-[#8A4A7B]/40 bg-[#F4D9EA]/65 text-[#4C1E44] hover:bg-[#F6E1F0]"
                            : "border-[#E7D3E6] bg-[#FAF2F9] text-[#4C1E44] hover:bg-[#F6E1F0]"
                        }`}
                      >
                        {isComplete ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#8A4A7B]" aria-hidden="true" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-[#6B5368]" aria-hidden="true" />
                        )}
                        {isComplete ? copy.markIncomplete : copy.markComplete}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setExpandedTopics((prev) => ({ ...prev, [key]: true }));
                          narration.play(topicSegments, narration.selectedLanguage);
                        }}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#C996BC]/60 bg-[#FFFDFE] px-3 py-1.5 text-xs font-semibold text-[#5C3156] transition-colors hover:bg-[#F4D9EA]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3156]"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-[#8A4A7B]" aria-hidden="true" />
                        <span>{narrationCopy.listen}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "watch" && (
          <section aria-labelledby={`watch-heading-${stage.id}`} className="space-y-5">
            <div className="max-w-3xl space-y-1">
              <h3
                id={`watch-heading-${stage.id}`}
                className="font-display text-xl font-semibold text-[#4C1E44]"
              >
                {copy.videoPlayer}
              </h3>
              <p className="text-sm leading-relaxed text-[#6B5368]">
                {copy.watchDescription}
              </p>
              <p className="text-xs leading-relaxed text-[#6B5368]">
                {copy.captionsNote}
              </p>
            </div>

            {video ? (
              <div className="grid gap-3 md:grid-cols-2">
                {renderVideoCard(video)}
                <aside className="flex flex-col justify-center rounded-[1.4rem] border border-[#E7D3E6] bg-gradient-to-br from-[#F6E1F0]/80 to-[#FFFDFE] p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7D3E6] bg-[#FFFDFE] text-[#8A4A7B]">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#8A4A7B]">
                    {copy.captionLanguage}:{" "}
                    {language === "te"
                      ? "తెలుగు"
                      : language === "hi"
                        ? "हिन्दी"
                        : "English"}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#6B5368]">
                    {copy.captionsNote}
                  </p>
                </aside>
              </div>
            ) : (
              <aside
                role="status"
                className="flex flex-col gap-4 rounded-[1.5rem] border border-[#E7D3E6] bg-gradient-to-br from-[#F2E0EF]/60 via-[#FFFDFE] to-[#F6E1F0]/65 p-5 sm:flex-row sm:items-center sm:p-6"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E7D3E6] bg-[#FFFDFE] text-[#8A4A7B]">
                  <Film className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="flex-1 space-y-1">
                  <h3 className="font-display text-lg font-semibold text-[#4C1E44]">
                    {copy.noVideoTitle}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#6B5368]">
                    {copy.noVideoDescription}
                  </p>
                </div>
                {stage.references[0] && (
                  <a
                    href={stage.references[0].href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-[#E7D3E6] bg-[#FFFDFE] px-4 py-2 text-xs font-semibold text-[#4C1E44] transition-colors hover:bg-[#F6E1F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] sm:self-center"
                  >
                    {copy.trustedResource}
                    <ExternalLink className="h-3.5 w-3.5 text-[#8A4A7B]" aria-hidden="true" />
                  </a>
                )}
              </aside>
            )}

            {relatedVideos.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A4A7B]">
                  {copy.relatedVideos}
                </h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  {relatedVideos.map(renderVideoCard)}
                </div>
              </div>
            )}
          </section>
        )}

        {activeTab === "explore" && (
          <div className="space-y-6">
            <section aria-labelledby={`explore-topics-${stage.id}`} className="space-y-3">
              <div className="space-y-1">
                <h3
                  id={`explore-topics-${stage.id}`}
                  className="font-display text-xl font-semibold text-[#4C1E44]"
                >
                  {copy.relatedTopics}
                </h3>
                <p className="text-sm leading-relaxed text-[#6B5368]">
                  {copy.exploreDescription}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sections.map(({ key, data }, index) => {
                  const Icon = SECTION_ICONS[index];
                  return (
                    <article
                      key={key}
                      className="flex h-full flex-col rounded-[1.4rem] border border-[#E7D3E6] bg-[#FFFDFE] p-4 shadow-xs"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E7D3E6] bg-[#F6E1F0] text-[#8A4A7B]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h4 className="mt-3 font-display text-base font-semibold text-[#4C1E44]">
                        {data.title}
                      </h4>
                      <p className="mt-1 flex-1 text-xs leading-relaxed text-[#6B5368]">
                        {data.points[0]}
                      </p>
                      <button
                        type="button"
                        onClick={openLearnTab}
                        className="mt-3 inline-flex min-h-9 w-fit items-center gap-1.5 rounded-full bg-[#FAF2F9] px-3 py-1.5 text-xs font-semibold text-[#4C1E44] transition-colors hover:bg-[#F4D9EA]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
                      >
                        {copy.learn}
                        <ArrowRight className="h-3.5 w-3.5 text-[#8A4A7B]" aria-hidden="true" />
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>

            <section
              aria-labelledby={`myth-fact-${stage.id}`}
              className="rounded-[1.5rem] border border-[#E7D3E6] bg-gradient-to-br from-[#F2E0EF]/65 to-[#FFFDFE] p-5 sm:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E7D3E6] bg-[#FFFDFE] text-[#8A4A7B]">
                  <Lightbulb className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 space-y-3">
                  <h3
                    id={`myth-fact-${stage.id}`}
                    className="font-display text-xl font-semibold text-[#4C1E44]"
                  >
                    {copy.mythFact}
                  </h3>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A4A7B]">
                    {copy.myth}
                  </p>
                  <p
                    className={`rounded-xl p-2 text-sm leading-relaxed text-[#6B5368] transition-colors ${
                      narration.activeSegmentId === `ls-myth-${stage.id}`
                        ? "bg-[#F4D9EA]/55 text-[#4C1E44]"
                        : ""
                    }`}
                  >
                    {MYTHS[language][stage.id]}
                  </p>
                  <button
                    type="button"
                    aria-expanded={factVisible}
                    onClick={() => setFactVisible((visible) => !visible)}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-[#8A4A7B] px-4 py-2 text-xs font-semibold text-[#FFFDFE] transition-colors hover:bg-[#4C1E44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] focus-visible:ring-offset-2"
                  >
                    {factVisible ? copy.hideFact : copy.revealFact}
                  </button>
                  {factVisible && (
                    <div
                      className={`space-y-1 rounded-xl border p-4 transition-colors ${
                        narration.activeSegmentId === `ls-fact-${stage.id}`
                          ? "border-[#5C3156] bg-[#F4D9EA]/65"
                          : "border-[#E7D3E6] bg-[#F6E1F0]/80"
                      }`}
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C3156]">
                        {copy.fact}
                      </p>
                      <p className="text-sm leading-relaxed text-[#4C1E44]">
                        {fact}
                      </p>
                    </div>
                  )}
                  <NarrationBar
                    segments={mythNarrationSegments}
                    language={narration.selectedLanguage}
                    onLanguageChange={(nextLang) => narration.setSelectedLanguage(nextLang)}
                    status={narration.status}
                    availability={narration.availability}
                    voiceName={narration.voiceNames[narration.selectedLanguage]}
                    activeSegmentLabel={narration.activeSegmentLabel}
                    onPlay={narration.play}
                    onPause={narration.pause}
                    onResume={narration.resume}
                    onStop={narration.stop}
                    onReadAlong={narration.startReadAlong}
                    compact
                  />
                </div>
              </div>
            </section>

            <section
              aria-labelledby={`faq-title-${stage.id}`}
              className="space-y-3"
            >
              <h3
                id={`faq-title-${stage.id}`}
                className="font-display text-xl font-semibold text-[#4C1E44]"
              >
                {copy.faqs}
              </h3>
              <div className="grid gap-3 lg:grid-cols-3">
                {copy.questions.map((question, index) => {
                  const answers = [
                    stage.sections.bodyChanges.points[0],
                    stage.sections.helpfulGuidance.points[0],
                    stage.sections.professionalCare.points[0],
                  ];
                  return (
                    <details
                      key={question}
                      className="group rounded-[1.3rem] border border-[#E7D3E6] bg-[#FFFDFE] p-4 shadow-xs open:border-[#8A4A7B]/55"
                    >
                      <summary className="cursor-pointer list-none font-semibold leading-relaxed text-[#4C1E44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] [&::-webkit-details-marker]:hidden">
                        {question}
                      </summary>
                      <p className="mt-3 border-t border-[#E7D3E6] pt-3 text-sm leading-relaxed text-[#6B5368]">
                        {answers[index]}
                      </p>
                    </details>
                  );
                })}
              </div>
            </section>

            <section
              aria-labelledby={`chapter-map-title-${stage.id}`}
              className="space-y-4 rounded-[1.5rem] border border-[#E7D3E6] bg-gradient-to-br from-[#F6E1F0]/75 to-[#FFFDFE] p-5 sm:p-6"
            >
              <div className="space-y-1">
                <h3
                  id={`chapter-map-title-${stage.id}`}
                  className="font-display text-xl font-semibold text-[#4C1E44]"
                >
                  {copy.chapterMap}
                </h3>
                <p className="text-sm leading-relaxed text-[#6B5368]">
                  {copy.chapterPreview}
                </p>
              </div>
              <div
                role="group"
                aria-label={copy.chapterMap}
                className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7"
              >
                {LIFE_STAGE_ORDER.map((stageId) => {
                  const chapter = locale.stages[stageId];
                  const selected = selectedChapter === stageId;
                  return (
                    <button
                      key={stageId}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedChapter(stageId)}
                      className={`flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] ${
                        selected
                          ? "border-[#8A4A7B] bg-[#8A4A7B] text-[#FFFDFE] shadow-xs"
                          : "border-[#E7D3E6] bg-[#FFFDFE] text-[#4C1E44] hover:border-[#8A4A7B]/50 hover:bg-[#F6E1F0]"
                      }`}
                    >
                      <span className="text-[10px] font-bold tabular-nums">
                        {copy.stagePrefix} {chapter.number}
                      </span>
                      <span className="line-clamp-2 text-[10px] font-medium leading-tight">
                        {chapter.title}
                      </span>
                    </button>
                  );
                })}
              </div>
              <article
                aria-live="polite"
                className="flex flex-col gap-3 rounded-xl border border-[#E7D3E6] bg-[#FFFDFE] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A4A7B]">
                    {copy.stagePrefix} {chapterPreview.number}
                  </p>
                  <h4 className="font-display text-base font-semibold text-[#4C1E44]">
                    {chapterPreview.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-[#6B5368]">
                    {chapterPreview.introduction}
                  </p>
                </div>
                <Link
                  href={`/femtech/life-stages/${selectedChapter}`}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-[#E7D3E6] bg-[#F4D9EA]/65 px-4 py-2 text-xs font-semibold text-[#4C1E44] transition-colors hover:bg-[#F2E0EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] sm:self-center"
                >
                  {copy.openChapter}
                  <ArrowRight className="h-3.5 w-3.5 text-[#8A4A7B]" aria-hidden="true" />
                </Link>
              </article>
            </section>
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby={`video-title-${stage.id}`}
        onClose={() => setActiveVideo(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setActiveVideo(null);
        }}
        className="m-auto max-h-[92vh] w-[min(96vw,64rem)] max-w-none overflow-y-auto rounded-[1.5rem] border border-[#E7D3E6] bg-[#FFFDFE] p-0 text-[#4C1E44] shadow-[0_24px_60px_-20px_rgba(76,30,68,0.35)] backdrop:bg-[#4C1E44]/65"
      >
        {activeVideo && (
          <div className="space-y-4 p-4 sm:p-6">
            <header className="flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A4A7B]">
                  {copy.videoPlayer} · {activeVideo.publisher}
                </p>
                <h3
                  id={`video-title-${stage.id}`}
                  className="font-display text-xl font-semibold leading-snug text-[#4C1E44] sm:text-2xl"
                >
                  {activeVideo.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#6B5368]">
                  {activeVideo.description}
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setActiveVideo(null)}
                className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFE] px-3.5 py-2 text-xs font-semibold text-[#4C1E44] transition-colors hover:bg-[#F6E1F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
              >
                <ArrowLeft className="h-4 w-4 text-[#8A4A7B]" aria-hidden="true" />
                <span className="hidden sm:inline">{copy.backToWatch}</span>
                <span className="sr-only sm:hidden">{copy.closePlayer}</span>
              </button>
            </header>

            <div className="aspect-video overflow-hidden rounded-xl border border-[#E7D3E6] bg-[#4C1E44]">
              <iframe
                key={activeVideo.videoId}
                src={getEmbedUrl(activeVideo, language)}
                title={`${activeVideo.title} — ${stage.title}`}
                className="h-full w-full"
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <p className="text-xs leading-relaxed text-[#6B5368]">
              {copy.captionsNote}
            </p>

            <details className="rounded-xl border border-[#E7D3E6] bg-[#F6E1F0]/60 p-4">
              <summary className="cursor-pointer font-semibold text-[#4C1E44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] [&::-webkit-details-marker]:hidden">
                {copy.transcriptNotes}
              </summary>
              <p className="mt-3 text-xs leading-relaxed text-[#6B5368]">
                {copy.transcriptDisclaimer}
              </p>
              <ul className="mt-3 space-y-2">
                {[
                  stage.sections.whatHappens.points[0],
                  stage.sections.bodyChanges.points[0],
                  stage.sections.helpfulGuidance.points[0],
                ].map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 text-sm leading-relaxed text-[#6B5368]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8A4A7B]"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </details>

            <section aria-labelledby={`video-related-${stage.id}`} className="space-y-2">
              <h4
                id={`video-related-${stage.id}`}
                className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4C1E44]"
              >
                {copy.relatedTopics}
              </h4>
              <div className="flex flex-wrap gap-2">
                {sections.slice(0, 3).map(({ key, data }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setActiveVideo(null);
                      setActiveTab("learn");
                    }}
                    className="inline-flex min-h-9 items-center rounded-full border border-[#E7D3E6] bg-[#F6E1F0]/75 px-3 py-1.5 text-xs font-medium text-[#4C1E44] transition-colors hover:bg-[#F4D9EA]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
                  >
                    {data.title}
                  </button>
                ))}
              </div>
            </section>

            <a
              href={activeVideo.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFE] px-4 py-2 text-xs font-semibold text-[#4C1E44] transition-colors hover:bg-[#F6E1F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
            >
              {copy.openSource}
              <ExternalLink className="h-3.5 w-3.5 text-[#8A4A7B]" aria-hidden="true" />
            </a>
          </div>
        )}
      </dialog>
    </section>
  );
}
