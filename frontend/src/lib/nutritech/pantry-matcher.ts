import type { LifeStage, MealType } from "@/types/nutrition";
import { LIFE_STAGE_PORTION_MULTIPLIER } from "@/lib/nutritech/meal-visuals";

export interface PantryIngredientSpec {
  name: string;
  baseQty: number;
  unit: string;
  baseGrams?: number;
  accent: "sage" | "berry" | "peach" | "lavender" | "sky";
  iconKey:
    | "grain"
    | "legume"
    | "leaf"
    | "fruit"
    | "dairy"
    | "egg"
    | "nut"
    | "veggie"
    | "spice";
}

export interface PantryMealRecipe {
  id: string;
  title: string;
  mealType: MealType;
  description: string;
  image: string;
  matchTags: string[];
  keywords: string[];
  baseBowls: number;
  unitSingular: string;
  unitPlural: string;
  baseFinalGrams: number;
  baseCalories: number;
  ingredients: PantryIngredientSpec[];
}

export interface ScaledPantryMeal {
  recipe: PantryMealRecipe;
  matchedCount: number;
  matchedTerms: string[];
  bowlsNumeric: number;
  servingLabel: string;
  gramsEstimate: number;
  caloriesEstimate: number;
  stageNote: string;
  scaledIngredients: Array<
    PantryIngredientSpec & {
      scaledQtyLabel: string;
    }
  >;
}

function roundClean(value: number): number {
  if (value >= 25) return Math.round(value / 5) * 5;
  if (value >= 5) return Math.round(value);
  return Math.round(value * 4) / 4;
}

function formatQty(value: number): string {
  const rounded = roundClean(value);
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(2).replace(/0$/, "").replace(/\.0$/, "");
}

export const PANTRY_RECIPES: PantryMealRecipe[] = [
  {
    id: "moong-khichdi",
    title: "One-Pot Moong Dal Khichdi",
    mealType: "dinner",
    description:
      "Warm, soothing yellow moong dal and rice cooked gently with cumin and mixed veggies.",
    image: "/images/indian-food-khichdi.jpg",
    matchTags: ["Dal / Lentils", "Rice"],
    keywords: ["dal", "lentil", "moong", "rice", "khichdi", "carrot", "cumin", "ghee"],
    baseBowls: 1,
    unitSingular: "bowl",
    unitPlural: "bowls",
    baseFinalGrams: 260,
    baseCalories: 360,
    ingredients: [
      { name: "Moong dal", baseQty: 40, unit: "g", accent: "sage", iconKey: "legume" },
      { name: "Rice", baseQty: 45, unit: "g", accent: "peach", iconKey: "grain" },
      { name: "Mixed veggies", baseQty: 60, unit: "g", accent: "sage", iconKey: "veggie" },
      { name: "Ghee / oil", baseQty: 1, unit: "tsp", accent: "peach", iconKey: "spice" },
    ],
  },
  {
    id: "palak-dal",
    title: "Iron-Friendly Palak Dal",
    mealType: "lunch",
    description:
      "Protein-rich lentils simmered with fresh spinach and finished with lemon juice for iron absorption.",
    image: "/images/indian-food-palak-dal-editorial.jpg",
    matchTags: ["Dal / Lentils", "Leafy greens"],
    keywords: ["dal", "lentil", "spinach", "palak", "greens", "leafy", "lemon", "garlic"],
    baseBowls: 1,
    unitSingular: "katori",
    unitPlural: "katoris",
    baseFinalGrams: 240,
    baseCalories: 320,
    ingredients: [
      { name: "Yellow dal", baseQty: 50, unit: "g", accent: "peach", iconKey: "legume" },
      { name: "Spinach / greens", baseQty: 75, unit: "g", accent: "sage", iconKey: "leaf" },
      { name: "Tomato / onion", baseQty: 50, unit: "g", accent: "berry", iconKey: "veggie" },
      { name: "Lemon juice", baseQty: 1, unit: "tbsp", accent: "sky", iconKey: "fruit" },
    ],
  },
  {
    id: "banana-oats",
    title: "Warm Banana Oats Porridge",
    mealType: "breakfast",
    description:
      "Creamy rolled oats simmered warm and topped with ripe banana slices and a pinch of cinnamon.",
    image: "/images/meal-oats-banana.jpg",
    matchTags: ["Oats", "Banana / Fruit"],
    keywords: ["oats", "oat", "banana", "fruit", "milk", "cinnamon", "seeds"],
    baseBowls: 1,
    unitSingular: "bowl",
    unitPlural: "bowls",
    baseFinalGrams: 250,
    baseCalories: 310,
    ingredients: [
      { name: "Rolled oats", baseQty: 40, unit: "g", accent: "peach", iconKey: "grain" },
      { name: "Milk / water", baseQty: 200, unit: "ml", accent: "sky", iconKey: "dairy" },
      { name: "Ripe banana", baseQty: 1, unit: "medium", accent: "peach", iconKey: "fruit" },
      { name: "Seeds / nuts", baseQty: 1, unit: "tbsp", accent: "sage", iconKey: "nut" },
    ],
  },
  {
    id: "lemon-poha",
    title: "Quick Lemon Vegetable Poha",
    mealType: "breakfast",
    description:
      "Light flattened rice tossed with peas, onion, turmeric, coriander, and fresh lemon.",
    image: "/images/indian-food-poha-editorial.jpg",
    matchTags: ["Poha"],
    keywords: ["poha", "flattened rice", "peas", "onion", "lemon", "peanut", "turmeric"],
    baseBowls: 1,
    unitSingular: "bowl",
    unitPlural: "bowls",
    baseFinalGrams: 220,
    baseCalories: 265,
    ingredients: [
      { name: "Thick poha", baseQty: 50, unit: "g", accent: "peach", iconKey: "grain" },
      { name: "Onion & peas", baseQty: 60, unit: "g", accent: "sage", iconKey: "veggie" },
      { name: "Peanuts", baseQty: 1, unit: "tbsp", accent: "berry", iconKey: "nut" },
      { name: "Lemon wedge", baseQty: 1, unit: "half", accent: "sky", iconKey: "fruit" },
    ],
  },
  {
    id: "egg-roti-wrap",
    title: "Whole-Wheat Egg Veggie Wrap",
    mealType: "breakfast",
    description:
      "Fluffy spiced omelette wrapped inside a warm whole-wheat roti with crisp veggies.",
    image: "/images/indian-food-jowar-bhakri.jpg",
    matchTags: ["Eggs", "Whole-wheat flour"],
    keywords: ["egg", "eggs", "wheat", "roti", "atta", "wrap", "onion", "tomato"],
    baseBowls: 1,
    unitSingular: "wrap",
    unitPlural: "wraps",
    baseFinalGrams: 210,
    baseCalories: 335,
    ingredients: [
      { name: "Eggs", baseQty: 2, unit: "whole", accent: "peach", iconKey: "egg" },
      { name: "Whole-wheat roti", baseQty: 1, unit: "large", accent: "sage", iconKey: "grain" },
      { name: "Chopped veggies", baseQty: 50, unit: "g", accent: "sage", iconKey: "veggie" },
      { name: "Oil / ghee", baseQty: 1, unit: "tsp", accent: "lavender", iconKey: "spice" },
    ],
  },
  {
    id: "paneer-bhurji-roti",
    title: "Paneer / Tofu Bhurji & Soft Rotis",
    mealType: "lunch",
    description:
      "Lightly spiced crumbled paneer or tofu tossed with onion and tomato beside warm rotis.",
    image: "/images/indian-food-jowar-bhakri.jpg",
    matchTags: ["Paneer / Tofu", "Whole-wheat flour"],
    keywords: ["paneer", "tofu", "roti", "wheat", "bhurji", "tomato", "capsicum"],
    baseBowls: 1,
    unitSingular: "plate",
    unitPlural: "plates",
    baseFinalGrams: 270,
    baseCalories: 430,
    ingredients: [
      { name: "Paneer / tofu", baseQty: 80, unit: "g", accent: "sky", iconKey: "dairy" },
      { name: "Whole-wheat roti", baseQty: 2, unit: "small", accent: "peach", iconKey: "grain" },
      { name: "Onion & tomato", baseQty: 75, unit: "g", accent: "berry", iconKey: "veggie" },
      { name: "Mild spices", baseQty: 1, unit: "tsp", accent: "sage", iconKey: "spice" },
    ],
  },
  {
    id: "chickpea-greens-salad",
    title: "Chickpea & Greens Lemon Bowl",
    mealType: "lunch",
    description:
      "Protein-packed boiled chickpeas or rajma tossed with leafy greens and bright lemon dressing.",
    image: "/images/lifestyle-salad.jpg",
    matchTags: ["Chickpeas / Rajma", "Leafy greens"],
    keywords: ["chickpea", "chana", "rajma", "greens", "leafy", "spinach", "salad", "cucumber", "lemon"],
    baseBowls: 1,
    unitSingular: "bowl",
    unitPlural: "bowls",
    baseFinalGrams: 260,
    baseCalories: 350,
    ingredients: [
      { name: "Boiled chana/rajma", baseQty: 100, unit: "g", accent: "peach", iconKey: "legume" },
      { name: "Leafy greens", baseQty: 60, unit: "g", accent: "sage", iconKey: "leaf" },
      { name: "Cucumber & tomato", baseQty: 75, unit: "g", accent: "berry", iconKey: "veggie" },
      { name: "Lemon + oil", baseQty: 1, unit: "tbsp", accent: "sky", iconKey: "spice" },
    ],
  },
  {
    id: "curd-fruit-bowl",
    title: "Cooling Curd & Fruit Bowl",
    mealType: "snack",
    description:
      "Creamy homemade curd or yogurt layered with fresh sliced seasonal fruit.",
    image: "/images/hero-breakfast.jpg",
    matchTags: ["Curd / Yogurt", "Banana / Fruit"],
    keywords: ["curd", "yogurt", "dahi", "banana", "fruit", "berry", "apple", "mango"],
    baseBowls: 1,
    unitSingular: "bowl",
    unitPlural: "bowls",
    baseFinalGrams: 200,
    baseCalories: 195,
    ingredients: [
      { name: "Plain curd / yogurt", baseQty: 120, unit: "g", accent: "sky", iconKey: "dairy" },
      { name: "Fresh fruit", baseQty: 80, unit: "g", accent: "berry", iconKey: "fruit" },
      { name: "Roasted seeds", baseQty: 1, unit: "tsp", accent: "sage", iconKey: "nut" },
    ],
  },
  {
    id: "banana-nut-snack",
    title: "Roasted Chana, Fruit & Nuts Plate",
    mealType: "snack",
    description:
      "Steady-energy afternoon snack pairing fresh fruit with crunchy roasted chana or nuts.",
    image: "/images/meal-roasted-chana-fruit.jpg",
    matchTags: ["Peanuts / Almonds", "Banana / Fruit"],
    keywords: ["peanut", "almond", "nut", "chana", "banana", "fruit", "apple", "guava"],
    baseBowls: 1,
    unitSingular: "serving",
    unitPlural: "servings",
    baseFinalGrams: 150,
    baseCalories: 210,
    ingredients: [
      { name: "Fruit (apple/banana)", baseQty: 1, unit: "medium", accent: "berry", iconKey: "fruit" },
      { name: "Nuts / chana", baseQty: 30, unit: "g", accent: "peach", iconKey: "nut" },
    ],
  },
];

function matchTermsForRecipe(
  recipe: PantryMealRecipe,
  selected: string[]
): string[] {
  const matched: string[] = [];
  for (const item of selected) {
    const low = item.toLowerCase();
    const isDirectTag = recipe.matchTags.some((t) => t.toLowerCase() === low);
    const isKeywordHit = recipe.keywords.some(
      (kw) => low.includes(kw) || kw.includes(low)
    );
    if (isDirectTag || isKeywordHit) {
      matched.push(item);
    }
  }
  return matched;
}

export function getSuggestedPantryMeals(
  selectedPantry: string[],
  lifeStage: LifeStage
): ScaledPantryMeal[] {
  if (selectedPantry.length === 0) return [];

  const stageMeta = LIFE_STAGE_PORTION_MULTIPLIER[lifeStage];
  const factor = stageMeta.factor;

  const scored: ScaledPantryMeal[] = PANTRY_RECIPES.map((recipe) => {
    const matchedTerms = matchTermsForRecipe(recipe, selectedPantry);
    const bowlsNumeric = Math.max(0.5, roundClean(recipe.baseBowls * factor));
    const unitWord = bowlsNumeric <= 1 ? recipe.unitSingular : recipe.unitPlural;
    const gramsEstimate = Math.max(50, Math.round((recipe.baseFinalGrams * factor) / 5) * 5);
    const caloriesEstimate = Math.round(recipe.baseCalories * factor);

    return {
      recipe,
      matchedCount: matchedTerms.length,
      matchedTerms,
      bowlsNumeric,
      servingLabel: `${formatQty(bowlsNumeric)} ${unitWord} (≈ ${gramsEstimate} g)`,
      gramsEstimate,
      caloriesEstimate,
      stageNote: stageMeta.stageNote,
      scaledIngredients: recipe.ingredients.map((ing) => ({
        ...ing,
        scaledQtyLabel: `${formatQty(ing.baseQty * factor)} ${ing.unit}`,
      })),
    };
  })
    .filter((entry) =>
      selectedPantry.length === 1 ? entry.matchedCount >= 1 : entry.matchedCount >= 1
    )
    .sort((a, b) => b.matchedCount - a.matchedCount);

  if (scored.length > 0) return scored.slice(0, 6);

  // Friendly dynamic recipe card if user selected only custom/unmatched items
  const bowlsNumeric = Math.max(0.5, roundClean(factor));
  const gramsEstimate = Math.round((220 * factor) / 5) * 5;
  const customIngredients: PantryIngredientSpec[] = selectedPantry
    .slice(0, 4)
    .map((name, idx) => ({
      name,
      baseQty: idx === 0 ? 80 : 50,
      unit: "g",
      accent: (["sage", "peach", "berry", "sky"] as const)[idx % 4],
      iconKey: "veggie",
    }));

  const dynamicRecipe: PantryMealRecipe = {
    id: `custom-${selectedPantry.join("-").toLowerCase().slice(0, 24)}`,
    title: `Warm ${selectedPantry.slice(0, 2).join(" & ")} Bowl`,
    mealType: "lunch",
    description:
      "A flexible home-style bowl combining your selected pantry items with mild spices and hydration.",
    image: "/images/bloom-hero-bowl.jpg",
    matchTags: selectedPantry.slice(0, 3),
    keywords: [],
    baseBowls: 1,
    unitSingular: "bowl",
    unitPlural: "bowls",
    baseFinalGrams: 220,
    baseCalories: 290,
    ingredients: customIngredients,
  };

  return [
    {
      recipe: dynamicRecipe,
      matchedCount: selectedPantry.length,
      matchedTerms: selectedPantry.slice(0, 4),
      bowlsNumeric,
      servingLabel: `${formatQty(bowlsNumeric)} ${bowlsNumeric <= 1 ? "bowl" : "bowls"} (≈ ${gramsEstimate} g)`,
      gramsEstimate,
      caloriesEstimate: Math.round(290 * factor),
      stageNote: stageMeta.stageNote,
      scaledIngredients: customIngredients.map((ing) => ({
        ...ing,
        scaledQtyLabel: `${formatQty(ing.baseQty * factor)} ${ing.unit}`,
      })),
    },
  ];
}
