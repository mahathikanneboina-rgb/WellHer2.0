import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/mongodb";
import DailyNutrition from "@/models/DailyNutrition";
import EmailVerificationToken from "@/models/EmailVerificationToken";
import Feedback from "@/models/Feedback";
import FemtechCycleRecord from "@/models/femtechCycleRecord";
import FemtechExploreProgress from "@/models/femtechExploreProgress";
import FemtechSymptomEntry from "@/models/femtechSymptomEntry";
import FoodItem from "@/models/FoodItem";
import FoodLog from "@/models/FoodLog";
import MealAssistantSession from "@/models/MealAssistantSession";
import MealPlan from "@/models/MealPlan";
import MentalWellbeingCheckIn from "@/models/mentalWellbeingCheckIn";
import MentalWellbeingJournal from "@/models/mentalWellbeingJournal";
import MentalWellbeingPractice from "@/models/mentalWellbeingPractice";
import MentalWellbeingSleep from "@/models/mentalWellbeingSleep";
import MentalWellbeingStress from "@/models/mentalWellbeingStress";
import MoodNutritionLog from "@/models/MoodNutritionLog";
import NutritionProfile from "@/models/NutritionProfile";
import NutritionStreak from "@/models/NutritionStreak";
import PasswordResetToken from "@/models/PasswordResetToken";
import User from "@/models/User";

/**
 * DELETE /api/users/account
 * Privacy & full cascade data deletion for the authenticated user across
 * Auth, NutriTech/NutriHer, FemTech, and Mental Wellbeing.
 */
export async function DELETE() {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    await connectToDatabase();
    const uid = new mongoose.Types.ObjectId(authResult.userId);

    await Promise.all([
      // Auth & shared account records
      EmailVerificationToken.deleteMany({ userId: uid }),
      PasswordResetToken.deleteMany({ userId: uid }),
      Feedback.deleteMany({ userId: uid }),

      // NutriTech & NutriHer records (never touch starter catalog foods)
      NutritionProfile.deleteMany({ userId: uid }),
      FoodLog.deleteMany({ userId: uid }),
      DailyNutrition.deleteMany({ userId: uid }),
      MealPlan.deleteMany({ userId: uid }),
      NutritionStreak.deleteMany({ userId: uid }),
      MealAssistantSession.deleteMany({ userId: uid }),
      MoodNutritionLog.deleteMany({ userId: uid }),
      FoodItem.deleteMany({ createdByUserId: uid, isStarter: false }),

      // FemTech records
      FemtechCycleRecord.deleteMany({ userId: uid }),
      FemtechExploreProgress.deleteMany({ userId: uid }),
      FemtechSymptomEntry.deleteMany({ userId: uid }),

      // Mental Wellbeing records
      MentalWellbeingCheckIn.deleteMany({ userId: uid }),
      MentalWellbeingJournal.deleteMany({ userId: uid }),
      MentalWellbeingPractice.deleteMany({ userId: uid }),
      MentalWellbeingSleep.deleteMany({ userId: uid }),
      MentalWellbeingStress.deleteMany({ userId: uid }),
    ]);

    const deleted = await User.findByIdAndDelete(uid);

    if (!deleted) {
      return jsonError("Account not found.", 404);
    }

    return jsonSuccess(
      { deleted: true },
      "Your WellHer account and all associated wellness data have been deleted."
    );
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[users/account] DELETE failed: ${name}`);
    return jsonError("Unable to delete account right now.", 500);
  }
}
