import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { dateKeySchema, mealTypeSchema } from "@/lib/validations/nutritech";
import FoodItem from "@/models/FoodItem";
import FoodLog from "@/models/FoodLog";
import { scaleNutrientSnapshot } from "@/lib/nutritech/calculations";
import { getDateKeyInTimezone } from "@/lib/nutritech/dates";
import {
  getUserTimezone,
  recalculateDailyNutrition,
  recalculateUserStreak,
  serializeFoodLog,
  toObjectId,
} from "@/lib/nutritech/summary";
import type { NutrientSnapshot } from "@/types/nutrition";

const quickLogSchema = z.object({
  date: dateKeySchema.optional(),
  mealType: mealTypeSchema,
  title: z.string().trim().min(2, "Meal name is required").max(100),
  servingLabel: z.string().trim().min(1, "Portion is required").max(60),
  servingGrams: z.number().min(10).max(2000).optional().default(250),
  calories: z.number().min(0).max(5000),
  proteinG: z.number().min(0).max(300).optional(),
  carbsG: z.number().min(0).max(600).optional(),
  fatG: z.number().min(0).max(300).optional(),
  fiberG: z.number().min(0).max(150).optional().default(5),
  quantity: z.number().min(0.1).max(10).optional().default(1),
  notes: z.string().trim().max(240).optional().default(""),
});

export async function POST(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    const rawBody = await request.json();
    const parsed = quickLogSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Please check your meal details.";
      return jsonError(firstIssue, 400);
    }

    await connectToDatabase();
    const uid = toObjectId(authCheck.userId);
    const timezone = await getUserTimezone(authCheck.userId);
    const targetDate = parsed.data.date ?? getDateKeyInTimezone(timezone);

    const {
      mealType,
      title,
      servingLabel,
      servingGrams,
      calories,
      quantity,
      notes,
      fiberG,
    } = parsed.data;

    // Gentle macro approximations when only calories are supplied from a meal template
    const proteinG =
      parsed.data.proteinG ?? Math.round((calories * 0.18) / 4);
    const carbsG = parsed.data.carbsG ?? Math.round((calories * 0.55) / 4);
    const fatG = parsed.data.fatG ?? Math.round((calories * 0.27) / 9);

    const normalizedName = title.toLowerCase();
    let foodDoc = await FoodItem.findOne({
      createdByUserId: uid,
      normalizedName,
    });

    if (!foodDoc) {
      foodDoc = await FoodItem.create({
        name: title,
        normalizedName,
        aliases: [],
        category: mealType === "snack" ? "Snack" : "Prepared Meal",
        cuisineTag: "Both",
        servingLabel,
        servingGrams,
        calories: Math.round(calories),
        proteinG,
        carbsG,
        fatG,
        fiberG,
        sugarG: 0,
        sodiumMg: 0,
        ironMg: 0,
        calciumMg: 0,
        source: "WellHer Meal Planner estimate",
        isVerified: false,
        isStarter: false,
        createdByUserId: uid,
      });
    }

    const perServingSnapshot: NutrientSnapshot = {
      calories: Math.round(calories),
      proteinG,
      carbsG,
      fatG,
      fiberG,
      sugarG: 0,
      sodiumMg: 0,
      ironMg: 0,
      calciumMg: 0,
    };

    const nutrientSnapshot = scaleNutrientSnapshot(perServingSnapshot, quantity);

    const createdLog = await FoodLog.create({
      userId: uid,
      date: targetDate,
      mealType,
      foodItemId: foodDoc._id,
      foodName: title,
      quantity,
      servingLabel,
      servingGrams: Math.round(servingGrams * quantity),
      nutrientSnapshot,
      perServingSnapshot,
      notes,
      loggedAt: new Date(),
    });

    const summary = await recalculateDailyNutrition(authCheck.userId, targetDate);
    const streak = await recalculateUserStreak(authCheck.userId, timezone);

    return jsonSuccess(
      {
        log: serializeFoodLog(createdLog),
        date: targetDate,
        summary,
        streak,
      },
      "Added to your Food Diary",
      201
    );
  } catch (error) {
    console.error("POST /api/nutritech/diary/quick-log error:", error);
    return jsonError("Unable to add this meal to your diary right now.", 500);
  }
}
