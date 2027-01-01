import { Types } from "mongoose";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import {
  isReportAiConfigured,
  serializeReportDetail,
} from "@/lib/femtech-reports";
import { connectToDatabase } from "@/lib/mongodb";
import FemtechHealthReport from "@/models/femtechHealthReport";
import type {
  HealthReportDeleteData,
  HealthReportDetailData,
} from "@/types/femtech";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/femtech/reports/[id]
 * Returns a single health report detail strictly if owned by the authenticated user.
 */
export async function GET(_request: Request, context: RouteContext) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  if (!Types.ObjectId.isValid(authResult.userId)) {
    return jsonError("Invalid user session.", 401);
  }

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return jsonError("Invalid report identifier.", 400);
  }

  try {
    await connectToDatabase();

    const doc = await FemtechHealthReport.findOne({
      _id: new Types.ObjectId(id),
      userId: new Types.ObjectId(authResult.userId),
    }).lean();

    if (!doc) {
      return jsonError("Health report not found.", 404);
    }

    const data: HealthReportDetailData = {
      report: serializeReportDetail(doc),
      aiConfigured: isReportAiConfigured(),
    };

    return jsonSuccess(data, "Health report loaded successfully");
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/reports] GET detail failed: ${name}`);
    return jsonError("Unable to load health report details right now.", 500);
  }
}

/**
 * DELETE /api/femtech/reports/[id]
 * Permanently deletes a report strictly if owned by the authenticated user.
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
    return jsonError("Invalid report identifier.", 400);
  }

  try {
    await connectToDatabase();

    const deleted = await FemtechHealthReport.findOneAndDelete({
      _id: new Types.ObjectId(id),
      userId: new Types.ObjectId(authResult.userId),
    })
      .select("_id")
      .lean();

    if (!deleted) {
      return jsonError("Health report not found.", 404);
    }

    const data: HealthReportDeleteData = {
      id: deleted._id.toString(),
      deleted: true,
    };

    return jsonSuccess(data, "Health report deleted permanently");
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/reports] DELETE failed: ${name}`);
    return jsonError("Unable to delete health report right now.", 500);
  }
}
