import type { LifeStage, MealType } from "@/types/nutrition";

export const LIFE_STAGE_PORTION_MULTIPLIER: Record<
  LifeStage,
  { factor: number; stageNote: string }
> = {
  Childhood: {
    factor: 0.7,
    stageNote: "Smaller growing-child portion (guardian-guided)",
  },
  Adolescence: {
    factor: 1.05,
    stageNote: "Energy-supporting teen growth portion",
  },
  Adulthood: {
    factor: 1.0,
    stageNote: "Balanced standard adult portion",
  },
  Pregnancy: {
    factor: 1.15,
    stageNote: "Steady nourishing portion (follow OB-GYN guidance)",
  },
  Breastfeeding: {
    factor: 1.2,
    stageNote: "Fuller energy-supporting portion + extra fluids",
  },
  "Older adulthood": {
    factor: 0.9,
    stageNote: "Comfortable, easy-to-digest portion",
  },
};

const MEAL_IMAGE_MAP: Record<string, string> = {
  "Steamed Idli with Vegetable Sambar": "/images/indian-food-idli.jpg",
  "Vegetable Poha with Lemon": "/images/indian-food-poha-editorial.jpg",
  "Moong Dal Chilla & Mint Chutney": "/images/indian-food-pesarattu.jpg",
  "Rolled Oats Porridge with Banana & Seeds": "/images/meal-oats-banana.jpg",
  "Whole-Wheat Avocado & Tomato Toast": "/images/lifestyle-salad.jpg",
  "Boiled Eggs & Vegetable Upma": "/images/indian-food-poha-editorial.jpg",
  "Palak Dal, Steamed Rice & Cucumber Salad": "/images/indian-food-palak-dal-editorial.jpg",
  "Rajma Masala & Millet/Rice Bowl": "/images/indian-food-rajma.jpg",
  "Paneer Bhurji, 2 Rotis & Plain Curd": "/images/indian-food-jowar-bhakri.jpg",
  "Mediterranean Chickpea Veggie Bowl": "/images/lifestyle-salad.jpg",
  "Grilled Chicken & Brown Rice Plate": "/images/indian-food-cholar-dal.jpg",
  "Warm Vegetable Moong Khichdi": "/images/indian-food-khichdi.jpg",
  "Dal Tadka, Seasonal Sabzi & 2 Rotis": "/images/indian-food-palak-dal-editorial.jpg",
  "Lentil & Carrot Soup with Whole-Grain Toast": "/images/indian-food-cholar-dal.jpg",
  "Tofu & Mixed Vegetable Stir-Fry with Rice": "/images/lifestyle-salad.jpg",
  "Egg Curry with Steamed Rice & Greens": "/images/indian-food-cholar-dal.jpg",
  "Roasted Chana & Fresh Seasonal Fruit": "/images/meal-roasted-chana-fruit.jpg",
  "Plain Curd / Greek Yogurt with Berries": "/images/hero-breakfast.jpg",
  "Banana & Soaked Almonds": "/images/hero-breakfast.jpg",
  "Spiced Buttermilk & Puffed Rice Chaat": "/images/indian-food-sattu.jpg",
};

export function getMealImage(title: string): string {
  if (MEAL_IMAGE_MAP[title]) return MEAL_IMAGE_MAP[title];
  const lower = title.toLowerCase();
  if (lower.includes("idli")) return "/images/indian-food-idli.jpg";
  if (lower.includes("poha") || lower.includes("upma"))
    return "/images/indian-food-poha-editorial.jpg";
  if (lower.includes("chilla") || lower.includes("pesarattu") || lower.includes("dosa"))
    return "/images/indian-food-pesarattu.jpg";
  if (lower.includes("palak") || lower.includes("dal"))
    return "/images/indian-food-palak-dal-editorial.jpg";
  if (lower.includes("rajma") || lower.includes("bean"))
    return "/images/indian-food-rajma.jpg";
  if (lower.includes("khichdi")) return "/images/indian-food-khichdi.jpg";
  if (lower.includes("chana") || lower.includes("chickpea"))
    return "/images/meal-roasted-chana-fruit.jpg";
  if (lower.includes("roti") || lower.includes("paneer") || lower.includes("bhakri"))
    return "/images/indian-food-jowar-bhakri.jpg";
  if (lower.includes("oat") || lower.includes("porridge"))
    return "/images/meal-oats-banana.jpg";
  if (lower.includes("yogurt") || lower.includes("curd") || lower.includes("berr"))
    return "/images/hero-breakfast.jpg";
  if (lower.includes("salad") || lower.includes("bowl") || lower.includes("avocado"))
    return "/images/lifestyle-salad.jpg";
  if (lower.includes("buttermilk") || lower.includes("sattu") || lower.includes("chaas"))
    return "/images/indian-food-sattu.jpg";
  return "/images/bloom-hero-bowl.jpg";
}

const SPECIFIC_PORTIONS: Record<string, Record<LifeStage, string>> = {
  "Steamed Idli with Vegetable Sambar": {
    Childhood: "1–2 small idlis + ½ katori sambar",
    Adolescence: "3 soft idlis + 1 katori sambar",
    Adulthood: "2–3 soft idlis + 1 katori sambar",
    Pregnancy: "3 soft idlis + 1¼ katori sambar",
    Breastfeeding: "3–4 soft idlis + 1¼ katori sambar",
    "Older adulthood": "2 soft idlis + 1 katori warm sambar",
  },
  "Palak Dal, Steamed Rice & Cucumber Salad": {
    Childhood: "¾ katori dal + ½ katori rice + small salad",
    Adolescence: "1¼ katori dal + 1 katori rice + ½ plate salad",
    Adulthood: "1 katori dal + 1 katori rice + ½ plate salad",
    Pregnancy: "1½ katori dal + 1 katori rice + lemon salad",
    Breastfeeding: "1½ katori dal + 1¼ katori rice + ½ plate salad",
    "Older adulthood": "1 katori soft dal + ¾ katori rice + soft salad",
  },
  "Roasted Chana & Fresh Seasonal Fruit": {
    Childhood: "2 tbsp roasted chana + ½ small fruit",
    Adolescence: "1 small handful chana + 1 medium fruit",
    Adulthood: "1 handful (30 g) chana + 1 medium fruit",
    Pregnancy: "1 handful (35 g) chana + 1 citrus/apple",
    Breastfeeding: "1½ handfuls (40 g) chana + 1 medium fruit",
    "Older adulthood": "2–3 tbsp chana + 1 soft ripe fruit",
  },
  "Warm Vegetable Moong Khichdi": {
    Childhood: "¾ katori soft khichdi + 1 tsp ghee",
    Adolescence: "1½ katori khichdi + small curd side",
    Adulthood: "1¼ katori khichdi + ½ katori veggies",
    Pregnancy: "1½ katori khichdi + 1 tsp ghee",
    Breastfeeding: "1½–2 katori khichdi + 1 tsp ghee",
    "Older adulthood": "1 katori soft warm khichdi",
  },
  "Vegetable Poha with Lemon": {
    Childhood: "¾ katori poha",
    Adolescence: "1½ katori poha + lemon",
    Adulthood: "1¼ katori poha + lemon",
    Pregnancy: "1½ katori poha + lemon & peanuts",
    Breastfeeding: "1½–2 katori poha + lemon",
    "Older adulthood": "1 katori soft poha + lemon",
  },
  "Moong Dal Chilla & Mint Chutney": {
    Childhood: "1 small chilla + 1 tbsp chutney",
    Adolescence: "2–3 medium chillas + 2 tbsp chutney",
    Adulthood: "2 medium chillas + 2 tbsp chutney",
    Pregnancy: "2–3 medium chillas + mint chutney",
    Breastfeeding: "3 medium chillas + mint chutney",
    "Older adulthood": "1–2 soft chillas + mild chutney",
  },
  "Rolled Oats Porridge with Banana & Seeds": {
    Childhood: "¾ small bowl oats + ½ banana",
    Adolescence: "1 full bowl oats + 1 banana + 1 tbsp seeds",
    Adulthood: "1 bowl oats + ½–1 banana + 1 tbsp seeds",
    Pregnancy: "1 bowl fortified oats + 1 banana + seeds",
    Breastfeeding: "1 generous bowl oats + 1 banana + seeds",
    "Older adulthood": "¾–1 soft warm bowl oats + ½ banana",
  },
  "Rajma Masala & Millet/Rice Bowl": {
    Childhood: "¾ katori rajma + ½ katori rice",
    Adolescence: "1¼ katori rajma + 1 katori rice",
    Adulthood: "1 katori rajma + 1 katori rice/millet",
    Pregnancy: "1¼ katori rajma + 1 katori rice + salad",
    Breastfeeding: "1½ katori rajma + 1 katori rice/millet",
    "Older adulthood": "¾–1 katori soft rajma + ¾ katori rice",
  },
  "Paneer Bhurji, 2 Rotis & Plain Curd": {
    Childhood: "½ katori paneer + 1 roti + ½ katori curd",
    Adolescence: "¾ katori paneer + 2–3 rotis + 1 katori curd",
    Adulthood: "¾ katori paneer + 2 rotis + ½ katori curd",
    Pregnancy: "1 katori paneer + 2 rotis + 1 katori curd",
    Breastfeeding: "1 katori paneer + 2–3 rotis + 1 katori curd",
    "Older adulthood": "½–¾ katori paneer + 1–2 soft rotis + curd",
  },
  "Dal Tadka, Seasonal Sabzi & 2 Rotis": {
    Childhood: "½ katori dal + ½ katori sabzi + 1 roti",
    Adolescence: "1 katori dal + 1 katori sabzi + 2–3 rotis",
    Adulthood: "1 katori dal + ¾ katori sabzi + 2 rotis",
    Pregnancy: "1¼ katori dal + 1 katori sabzi + 2 rotis",
    Breastfeeding: "1¼ katori dal + 1 katori sabzi + 2–3 rotis",
    "Older adulthood": "1 katori dal + ¾ katori soft sabzi + 1–2 rotis",
  },
};

function getGenericPortion(mealType: MealType, lifeStage: LifeStage): string {
  if (mealType === "snack") {
    if (lifeStage === "Childhood") return "½ small bowl / light snack";
    if (lifeStage === "Breastfeeding") return "1 generous bowl / handful";
    if (lifeStage === "Pregnancy") return "1 nourishing small bowl";
    if (lifeStage === "Older adulthood") return "1 light comfortable portion";
    return "1 small bowl / handful";
  }
  if (lifeStage === "Childhood") return "¾ small child-sized plate";
  if (lifeStage === "Adolescence") return "1 full balanced plate";
  if (lifeStage === "Pregnancy") return "1 nourishing plate + fluids";
  if (lifeStage === "Breastfeeding") return "1 generous plate + extra fluids";
  if (lifeStage === "Older adulthood") return "¾–1 soft balanced plate";
  return "1 balanced standard plate";
}

export function getLifeStagePortion(
  mealType: MealType,
  title: string,
  lifeStage: LifeStage
): {
  portionText: string;
  servingLabel: string;
  scaleFactor: number;
  stageNote: string;
} {
  const meta = LIFE_STAGE_PORTION_MULTIPLIER[lifeStage];
  const portionText =
    SPECIFIC_PORTIONS[title]?.[lifeStage] ??
    getGenericPortion(mealType, lifeStage);

  return {
    portionText,
    servingLabel: portionText.slice(0, 58),
    scaleFactor: meta.factor,
    stageNote: meta.stageNote,
  };
}
