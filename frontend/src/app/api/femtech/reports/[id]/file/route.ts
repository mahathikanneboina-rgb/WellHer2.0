import { Types } from "mongoose";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { sanitizeFileName } from "@/lib/femtech-reports";
import { connectToDatabase } from "@/lib/mongodb";
import FemtechHealthReport from "@/models/femtechHealthReport";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/femtech/reports/[id]/file
 * Securely streams the original PDF/PNG/JPG strictly to its authenticated owner.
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
    })
      .select("+fileData mimeType originalFileName")
      .lean();

    if (!doc || !doc.fileData) {
      return jsonError("Health report file not found.", 404);
    }

    const bytes = new Uint8Array(doc.fileData);
    const safeName = sanitizeFileName(doc.originalFileName || "report");

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": `inline; filename="${safeName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store, max-age=0",
      },
    });
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/reports] FILE GET failed: ${name}`);
    return jsonError("Unable to open this report file right now.", 500);
  }
}
