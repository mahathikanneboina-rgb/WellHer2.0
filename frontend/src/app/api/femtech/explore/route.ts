import { Types } from "mongoose";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import {
  getUserExploreProgress,
  updateUserExploreProgress,
} from "@/lib/femtech-explore";
import { exploreProgressUpdateSchema } from "@/lib/validations/femtech";
import type { ExploreProgressData } from "@/types/femtech";

/**
 * GET /api/femtech/explore
 * Returns saved cards, recently explored topics, and language preference for the authenticated user.
 */
export async function GET() {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) {
    return authResult.response;
  }

  if (!Types.ObjectId.isValid(authResult.userId)) {
    return jsonError("Invalid user session.", 401);
  }

  try {
    const progress = await getUserExploreProgress(authResult.userId);
    const data: ExploreProgressData = { progress };
    return jsonSuccess(data, "Learning space loaded successfully");
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/explore] GET failed: ${name}`);
    return jsonError("Unable to load your learning space right now.", 500);
  }
}

/**
 * PATCH /api/femtech/explore
 * Persists user-specific learning space updates strictly under the authenticated userId.
 */
export async function PATCH(request: Request) {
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

    const parsed = exploreProgressUpdateSchema.safeParse({
      preferredLanguage: rawBody.preferredLanguage,
      recordTopicId: rawBody.recordTopicId,
      toggleSaveTopicId: rawBody.toggleSaveTopicId,
      clearRecent: rawBody.clearRecent,
    });

    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ??
        "Invalid learning space update input.";
      return jsonError(firstIssue, 400);
    }

    const progress = await updateUserExploreProgress(
      authResult.userId,
      parsed.data
    );
    const data: ExploreProgressData = { progress };
    return jsonSuccess(data, "Learning space updated successfully");
  } catch (error: unknown) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[femtech/explore] PATCH failed: ${name}`);
    return jsonError("Unable to update your learning space right now.", 500);
  }
}

export const PUT = PATCH;
