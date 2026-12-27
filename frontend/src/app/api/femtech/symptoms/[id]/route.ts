import { Types } from "mongoose";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import {
  hasSymptomEntryForDate,
  serializeSymptomEntry,
} from "@/lib/femtech-symptoms";
import { connectToDatabase } from "@/lib/mongodb";
import { symptomEntryInputSchema } from "@/lib/validations/femtech";
import FemtechSymptomEntry from "@/models/femtechSymptomEntry";
import type {
  SymptomEntryDeleteData,
  SymptomEntryItemData,
} from "@/types/femtech";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/femtech/symptoms/[id]
 * Updates an existing symptom journal entry only if owned by the authenticated user.
 */
export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  if (!Types.ObjectId.isValid(authResult.userId)) {
    return jsonError("Invalid user session.", 401);
  }

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return jsonError("Invalid symptom entry identifier.", 400);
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
    const ownerFilter = {
      _id: new Types.ObjectId(id),
      userId: new Types.ObjectId(authResult.userId),
    };

    await connectToDatabase();

    // Verify ownership before checking for duplicate date conflicts.
    const existing = await FemtechSymptomEntry.findOne(ownerFilter)
      .select("_id")
      .lean();

    if (!existing) {
      return jsonError("Symptom entry not found.", 404);
    }

    const duplicate = await hasSymptomEntryForDate(
      authResult.userId,
      date,
      id
    );
    if (duplicate) {
      return jsonError(
        "Another symptom journal entry already exists for this date. Please choose a different date.",
        409
      );
    }

    const updated = await FemtechSymptomEntry.findOneAndUpdate(
      ownerFilter,
      { $set: { date, symptoms, severity, notes } },
      { returnDocument: "after", runValidators: true }
    ).lean();

    if (!updated) {
      return jsonError("Symptom entry not found.", 404);
    }

    const data: SymptomEntryItemData = {
      entry: serializeSymptomEntry(updated),
    };

    return jsonSuccess(data, "Symptom entry updated successfully");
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
    console.error(`[femtech/symptoms] PATCH failed: ${name}`);
    return jsonError("Unable to update symptom entry right now.", 500);
  }
}

export const PUT = PATCH;

/**
 * DELETE /api/femtech/symptoms/[id]
 * Removes an existing symptom journal entry only if owned by the authenticated user.
 */
export async function DELETE(_request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  if (!Types.ObjectId.isValid(authResult.userId)) {
    return jsonError("Invalid user session.", 401);
  }

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return jsonError("Invalid symptom entry identifier.", 400);
  }

  try {
    await connectToDatabase();

    const deleted = await FemtechSymptomEntry.findOneAndDelete({
      _id: new Types.ObjectId(id),
      userId: new Types.ObjectId(authResult.userId),
    }).lean();

    if (!deleted) {
      return jsonError("Symptom entry not found.", 404);
    }

    const data: SymptomEntryDeleteData = {
      id: deleted._id.toString(),
      deleted: true,
    };

    return jsonSuccess(data, "Symptom entry deleted successfully");
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/symptoms] DELETE failed: ${name}`);
    return jsonError("Unable to delete symptom entry right now.", 500);
  }
}
