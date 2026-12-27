import { Types } from "mongoose";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import {
  getCurrentYearMonth,
  getUserMonthlyInsights,
} from "@/lib/femtech-insights";
import { yearMonthSchema } from "@/lib/validations/femtech";

/**
 * GET /api/femtech/insights?month=YYYY-MM
 * Aggregates monthly cycle and symptom summaries strictly for the authenticated userId.
 */
export async function GET(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  if (!Types.ObjectId.isValid(authResult.userId)) {
    return jsonError("Invalid user session.", 401);
  }

  try {
    const { searchParams } = new URL(request.url);

    if (searchParams.has("userId")) {
      return jsonError("Client-supplied userId is not permitted.", 400);
    }

    const rawMonth = searchParams.get("month");
    let targetMonth = getCurrentYearMonth();

    if (rawMonth !== null) {
      const parsed = yearMonthSchema.safeParse(rawMonth);
      if (!parsed.success) {
        const firstIssue =
          parsed.error.issues[0]?.message ??
          "Please provide a valid month in YYYY-MM format.";
        return jsonError(firstIssue, 400);
      }
      targetMonth = parsed.data;
    }

    const insights = await getUserMonthlyInsights(
      authResult.userId,
      targetMonth
    );

    return jsonSuccess(insights, "Monthly insights loaded successfully");
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/insights] GET failed: ${name}`);
    return jsonError("Unable to load monthly insights right now.", 500);
  }
}
