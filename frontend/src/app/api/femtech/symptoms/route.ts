import { Types } from "mongoose";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import {
  hasSymptomEntryForDate,
  listUserSymptomEntries,
  serializeSymptomEntry,
} from "@/lib/femtech-symptoms";
import { connectToDatabase } from "@/lib/mongodb";
import { symptomEntryInputSchema } from "@/lib/validations/femtech";
import FemtechSymptomEntry from "@/models/femtechSymptomEntry";
import type {
  SymptomEntriesListData,
  SymptomEntryItemData,
} from "@/types/femtech";

/**
 * GET /api/femtech/symptoms
 * Returns all symptom journal entries belonging to the authenticated user.
 */
export async function GET() {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    const entries = await listUserSymptomEntries(authResult.userId);
    const data: SymptomEntriesListData = { entries };
    return jsonSuccess(data, "Symptom entries loaded successfully");
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/symptoms] GET failed: ${name}`);
    return jsonError("Unable to load symptom entries right now.", 500);
  }
}

/**
 * POST /api/femtech/symptoms
 * Creates a new symptom journal entry scoped strictly to the authenticated server userId.
 */
export async function POST(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  if (!Types.ObjectId.isValid(authResult.userId)) {
    return jsonError("Invalid user session.", 401);
  }

  try {
    const rawBody = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return jsonError("Invalid JSON request body.", 400);
    }

    if ("userId" in rawBody) {
      return jsonError("Client-supplied userId is not permitted.", 400);
    }

    const parsed = symptomEntryInputSchema.safeParse({
      date: rawBody.date,
      symptoms: rawBody.symptoms,
      severity: rawBody.severity,
      notes: rawBody.notes,
    });

    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Invalid symptom entry input.";
      return jsonError(firstIssue, 400);
    }

    const { date, symptoms, severity, notes } = parsed.data;

    await connectToDatabase();

    const duplicate = await hasSymptomEntryForDate(authResult.userId, date);
    if (duplicate) {
      return jsonError(
        "A symptom journal entry already exists for this date. Please edit your existing entry instead.",
        409
      );
    }

    const created = await FemtechSymptomEntry.create({
      userId: new Types.ObjectId(authResult.userId),
      date,
      symptoms,
      severity,
      notes,
    });

    const data: SymptomEntryItemData = {
      entry: serializeSymptomEntry(created),
    };

    return jsonSuccess(data, "Symptom entry saved successfully", 201);
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return jsonError(
        "A symptom journal entry already exists for this date.",
        409
      );
    }

    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/symptoms] POST failed: ${name}`);
    return jsonError("Unable to save symptom entry right now.", 500);
  }
}
