export type CyclePhaseId =
  | "menstrual"
  | "follicular"
  | "ovulation"
  | "luteal";

export interface CyclePhaseGuide {
  id: CyclePhaseId;
  order: string;
  name: string;
  typicalWindow: string;
  summary: string;
  whatHappens: string;
  hormonalChanges: string;
  commonExperiences: string[];
  wellnessSuggestions: string[];
  toneClass: string;
  badgeClass: string;
}

export interface HormoneGuideItem {
  id: string;
  name: string;
  shortName: string;
  roleTitle: string;
  producedBy: string;
  plainSummary: string;
  cyclePattern: string;
  toneClass: string;
}

export interface HealthTopicGuide {
  title: string;
  description: string;
}

export const CYCLE_PHASES: CyclePhaseGuide[] = [
  {
    id: "menstrual",
    order: "Phase 01",
    name: "Menstrual Phase",
    typicalWindow: "Days 1–5 (varies widely)",
    summary:
      "The start of a cycle when the uterus sheds its lining, seen as menstrual bleeding.",
    whatHappens:
      "When pregnancy does not occur, the uterus gently sheds the soft lining it built up during the previous cycle. Day 1 of bleeding marks the beginning of a new menstrual cycle.",
    hormonalChanges:
      "Estrogen and progesterone are at their lowest levels at the start of this phase, which signals the lining to shed. Toward the end of bleeding, FSH slowly begins to rise again.",
    commonExperiences: [
      "Menstrual bleeding ranging from light to heavier days",
      "Mild to moderate lower abdominal cramps or lower back ache",
      "Lower energy, tiredness, or wanting quieter rest time",
      "Gradual easing of pre-period bloating as bleeding progresses",
    ],
    wellnessSuggestions: [
      "Prioritize extra rest and gentle pacing when energy feels low",
      "Stay hydrated with warm water or caffeine-free herbal teas",
      "Try gentle stretching, slow walking, or a warm heating pad for comfort",
      "Include iron-rich and nourishing meals that feel easy to digest",
    ],
    toneClass: "border-berry-border bg-berry-soft/60",
    badgeClass: "border-berry bg-berry text-white",
  },
  {
    id: "follicular",
    order: "Phase 02",
    name: "Follicular Phase",
    typicalWindow: "Starts Day 1 through mid-cycle",
    summary:
      "The body prepares an egg inside the ovaries and begins rebuilding the uterine lining.",
    whatHappens:
      "Overlapping with the menstrual phase at the start and continuing after bleeding stops, small fluid-filled sacs called follicles grow in the ovaries. Usually one follicle becomes the main one, while the uterine lining thickens again.",
    hormonalChanges:
      "Follicle-stimulating hormone (FSH) prompts follicles to grow. As those follicles mature, estrogen rises steadily, helping rebuild and thicken the lining of the uterus.",
    commonExperiences: [
      "Steadier or rising daytime energy after bleeding ends",
      "Clearer focus and lighter mood for many people",
      "Skin may start feeling calmer as hormone levels shift upward",
      "Cervical fluid may gradually become clearer or more noticeable",
    ],
    wellnessSuggestions: [
      "Enjoy balanced meals with protein, fiber, and healthy fats",
      "Use steady energy days for enjoyable movement like brisk walks or strength work",
      "Keep consistent sleep routines to support natural energy rhythms",
      "Note daily observations in your Symptom Journal if helpful",
    ],
    toneClass: "border-sage-border bg-sage-soft/60",
    badgeClass: "border-sage bg-sage text-white",
  },
  {
    id: "ovulation",
    order: "Phase 03",
    name: "Ovulation",
    typicalWindow: "Around mid-cycle (varies per person)",
    summary:
      "A mature egg is released from an ovary. Exact timing differs from person to person and cycle to cycle.",
    whatHappens:
      "When a follicle finishes maturing, the ovary releases an egg into the fallopian tube. Because cycle lengths naturally vary, ovulation does not happen on the exact same day for everyone or even every month.",
    hormonalChanges:
      "Estrogen reaches a peak, which triggers a brief, sharp surge in luteinizing hormone (LH) alongside a smaller rise in FSH. This LH surge prompts the egg to be released.",
    commonExperiences: [
      "A brief one-sided twinge or mild lower pelvic sensation for some people",
      "Clear, stretchy cervical fluid around mid-cycle",
      "Higher energy or social motivation for some, though many feel no distinct change",
      "Mild breast sensitivity or slight bloating around the shift",
    ],
    wellnessSuggestions: [
      "Stay well-hydrated and eat regular, balanced meals",
      "Avoid relying on calendar dates alone as proof of ovulation—only clinical tracking confirms it",
      "Listen to your comfort level during movement and daily routines",
      "Log any noticeable physical sensations without assuming anything diagnostic",
    ],
    toneClass: "border-berry-border bg-cream-soft",
    badgeClass: "border-ink bg-ink text-white",
  },
  {
    id: "luteal",
    order: "Phase 04",
    name: "Luteal Phase",
    typicalWindow: "After ovulation until the next period",
    summary:
      "The body prepares and cushions the uterine lining after ovulation before either pregnancy or the next cycle begins.",
    whatHappens:
      "The empty follicle turns into a temporary structure called the corpus luteum, which helps maintain a supportive uterine lining. If pregnancy does not happen, the corpus luteum winds down and the next menstrual phase begins.",
    hormonalChanges:
      "Progesterone rises and becomes the main hormone during the first half of this phase, alongside a gentler secondary rise in estrogen. Late in the phase, both progesterone and estrogen fall if no pregnancy occurs.",
    commonExperiences: [
      "Breast tenderness, fullness, or mild fluid retention/bloating",
      "Changes in mood, irritability, or feeling more emotionally sensitive",
      "Fatigue, food cravings, headaches, or pre-period skin breakouts",
      "A calmer or slower pace needed in the days leading up to bleeding",
    ],
    wellnessSuggestions: [
      "Focus on steady blood-sugar meals with complex carbs, protein, and hydration",
      "Give yourself grace with lower-intensity movement like yoga or walking",
      "Protect wind-down time and regular sleep to ease fatigue or mood shifts",
      "Review recurring patterns calmly in Monthly Insights over multiple months",
    ],
    toneClass: "border-line-strong bg-surface",
    badgeClass: "border-berry-border bg-berry-soft text-berry-dark",
  },
];

export const KEY_HORMONES: HormoneGuideItem[] = [
  {
    id: "estrogen",
    name: "Estrogen",
    shortName: "E2",
    roleTitle: "Rebuilding & Signaling Hormone",
    producedBy: "Primarily the ovaries",
    plainSummary:
      "Estrogen helps rebuild the soft lining inside the uterus after a period and supports bone, skin, mood, and brain health across the cycle.",
    cyclePattern:
      "Lowest during early menstrual days, rises steadily through the follicular phase, peaks just before ovulation, and rises slightly again in the luteal phase.",
    toneClass: "border-berry-border bg-berry-soft/45",
  },
  {
    id: "progesterone",
    name: "Progesterone",
    shortName: "P4",
    roleTitle: "Stabilizing & Cushioning Hormone",
    producedBy: "Ovaries (corpus luteum after ovulation)",
    plainSummary:
      "Progesterone prepares and stabilizes the uterine lining after an egg is released. Its rise and later drop are often linked with pre-period feelings like breast soreness or fatigue.",
    cyclePattern:
      "Remains low during menstruation and the follicular phase, rises noticeably after ovulation during the luteal phase, and drops before the next period starts.",
    toneClass: "border-sage-border bg-sage-soft/45",
  },
  {
    id: "fsh",
    name: "Follicle-Stimulating Hormone",
    shortName: "FSH",
    roleTitle: "Follicle Growth Messenger",
    producedBy: "Pituitary gland (at the base of the brain)",
    plainSummary:
      "FSH carries messages from the brain to the ovaries telling small follicles to begin growing at the start of each cycle.",
    cyclePattern:
      "Rises gently late in the period and early follicular phase to wake up follicles, dips as one follicle leads, and has a smaller rise around ovulation.",
    toneClass: "border-berry-border bg-cream-soft/80",
  },
  {
    id: "lh",
    name: "Luteinizing Hormone",
    shortName: "LH",
    roleTitle: "Ovulation Trigger Messenger",
    producedBy: "Pituitary gland (at the base of the brain)",
    plainSummary:
      "LH works alongside FSH and delivers the main signal that triggers a mature egg to be released from the ovary.",
    cyclePattern:
      "Stays low for most of the cycle, then rises in a sharp, short surge mid-cycle right before ovulation occurs.",
    toneClass: "border-line-strong bg-surface",
  },
];

export const HORMONAL_BALANCE_EXPLANATION = {
  heading: "What does 'hormonal balance' actually mean?",
  paragraphs: [
    "Hormonal balance does not mean your hormones stay frozen at one constant number every day. In a healthy menstrual cycle, estrogen, progesterone, FSH, and LH are meant to rise and fall in a coordinated rhythm.",
    "Balance simply means that communication between your brain (pituitary gland) and your ovaries runs smoothly enough for your body's natural pattern—even if your cycle looks slightly different from someone else's.",
    "Everyday factors such as sleep quality, intense stress, illness, travel, changes in nutrition or exercise, starting or stopping hormonal contraception, and normal life stages (like teen years or perimenopause) can temporarily shift this rhythm.",
  ],
};

export const COMMON_CONCERNS: HealthTopicGuide[] = [
  {
    title: "Irregular or skipped periods",
    description:
      "Cycles can occasionally arrive early or late due to stress, travel, or nutrition changes. Consistently unpredictable or missing cycles are worth discussing with a clinician.",
  },
  {
    title: "Heavy bleeding or severe cramps",
    description:
      "Mild discomfort can be common, but bleeding that disrupts daily life or pain that standard rest does not relieve deserves medical evaluation—not just pushing through it.",
  },
  {
    title: "Ongoing pre-period mood or energy shifts",
    description:
      "Noticeable mood swings, anxiety, sleep trouble, or deep fatigue before periods are real physical experiences that healthcare professionals can help evaluate and support.",
  },
  {
    title: "General hormonal conditions",
    description:
      "Conditions such as PCOS, thyroid changes, fibroids, or endometriosis are common topics in women's health. Only lab tests, imaging, and a qualified clinician can diagnose them.",
  },
];

export const WHEN_TO_SEEK_CARE: string[] = [
  "Your periods stop for three months or more (and pregnancy is not expected).",
  "Your bleeding soaks through a pad or tampon every 1 to 2 hours for several hours, or lasts longer than 7 to 8 days.",
  "Cycle pain is severe enough to keep you from school, work, or daily activities.",
  "Your cycle pattern suddenly becomes very irregular after previously being steady.",
  "You experience bleeding between periods, or symptoms feel overwhelming physically or emotionally.",
];
