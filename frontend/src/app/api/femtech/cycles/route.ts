import { Types } from "mongoose";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import {
  hasOverlappingCycleRecord,
  listUserCycleRecords,
  serializeCycleRecord,
} from "@/lib/femtech-cycles";
import { connectToDatabase } from "@/lib/mongodb";
import { cycleRecordInputSchema } from "@/lib/validations/femtech";
import FemtechCycleRecord from "@/models/femtechCycleRecord";
import type {
  CycleRecordItemData,
  CycleRecordsListData,
} from "@/types/femtech";

/**
 * GET /api/femtech/cycles
 * Returns all cycle records belonging to the authenticated user.
 */
export async function GET() {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  try {
    const records = await listUserCycleRecords(authResult.userId);
    const data: CycleRecordsListData = { records };
    return jsonSuccess(data, "Cycle records loaded successfully");
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/cycles] GET failed: ${name}`);
    return jsonError("Unable to load cycle records right now.", 500);
  }
}

/**
 * POST /api/femtech/cycles
 * Creates a new cycle record scoped strictly to the authenticated server userId.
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

    await connectToDatabase();

    const overlapping = await hasOverlappingCycleRecord(
      authResult.userId,
      startDate,
      endDate
    );

    if (overlapping) {
      return jsonError(
        "These dates overlap with an existing saved period record. Please edit or remove the existing entry first.",
        409
      );
    }

    const created = await FemtechCycleRecord.create({
      userId: new Types.ObjectId(authResult.userId),
      startDate,
      endDate,
    });

    const data: CycleRecordItemData = {
      record: serializeCycleRecord(created),
    };

    return jsonSuccess(data, "Period dates saved successfully", 201);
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
    console.error(`[femtech/cycles] POST failed: ${name}`);
    return jsonError("Unable to save period dates right now.", 500);
  }
}
