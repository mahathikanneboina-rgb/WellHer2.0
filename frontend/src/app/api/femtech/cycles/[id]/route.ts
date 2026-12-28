import { Types } from "mongoose";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import {
  hasOverlappingCycleRecord,
  serializeCycleRecord,
} from "@/lib/femtech-cycles";
import { connectToDatabase } from "@/lib/mongodb";
import { cycleRecordInputSchema } from "@/lib/validations/femtech";
import FemtechCycleRecord from "@/models/femtechCycleRecord";
import type {
  CycleRecordDeleteData,
  CycleRecordItemData,
} from "@/types/femtech";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/femtech/cycles/[id]
 * Updates an existing cycle record only if owned by the authenticated user.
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
    return jsonError("Invalid cycle record identifier.", 400);
  }

  try {
    const rawBody = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!rawBody || typeof rawBody !== "object") {
      return jsonError("Invalid JSON request body.", 400);
    }

    if ("userId" in rawBody) {
      return jsonError("Client-supplied userId is not permitted.", 400);
    }

    const parsed = cycleRecordInputSchema.safeParse({
      startDate: rawBody.startDate,
      endDate: rawBody.endDate,
    });

    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Invalid period date input.";
      return jsonError(firstIssue, 400);
    }

    const { startDate, endDate } = parsed.data;
    const ownerFilter = {
      _id: new Types.ObjectId(id),
      userId: new Types.ObjectId(authResult.userId),
    };

    await connectToDatabase();

    // Verify record exists and belongs to the authenticated user before overlap check.
    const existing = await FemtechCycleRecord.findOne(ownerFilter)
      .select("_id")
      .lean();

    if (!existing) {
      return jsonError("Cycle record not found.", 404);
    }

    const overlapping = await hasOverlappingCycleRecord(
      authResult.userId,
      startDate,
      endDate,
      id
    );

    if (overlapping) {
      return jsonError(
        "These dates overlap with an existing saved period record. Please choose different dates.",
        409
      );
    }

    const updated = await FemtechCycleRecord.findOneAndUpdate(
      ownerFilter,
      { $set: { startDate, endDate } },
      { returnDocument: "after", runValidators: true }
    ).lean();

    if (!updated) {
      return jsonError("Cycle record not found.", 404);
    }

    const data: CycleRecordItemData = {
      record: serializeCycleRecord(updated),
    };

    return jsonSuccess(data, "Period dates updated successfully");
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return jsonError(
        "A period record with these exact dates already exists.",
        409
      );
    }

    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/cycles] PATCH failed: ${name}`);
    return jsonError("Unable to update period dates right now.", 500);
  }
}

export const PUT = PATCH;

/**
 * DELETE /api/femtech/cycles/[id]
 * Removes an existing cycle record only if owned by the authenticated user.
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
    return jsonError("Invalid cycle record identifier.", 400);
  }

  try {
    await connectToDatabase();

    const deleted = await FemtechCycleRecord.findOneAndDelete({
      _id: new Types.ObjectId(id),
      userId: new Types.ObjectId(authResult.userId),
    }).lean();

    if (!deleted) {
      return jsonError("Cycle record not found.", 404);
    }

    const data: CycleRecordDeleteData = {
      id: deleted._id.toString(),
      deleted: true,
    };

    return jsonSuccess(data, "Period record removed successfully");
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/cycles] DELETE failed: ${name}`);
    return jsonError("Unable to remove period record right now.", 500);
  }
}
