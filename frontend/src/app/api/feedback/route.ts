import mongoose from "mongoose";
import { requireAuthSession } from "@/lib/auth-session";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import {
  connectToDatabase,
  DatabaseConfigurationError,
} from "@/lib/mongodb";
import Feedback from "@/models/Feedback";

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limitParam = Number(searchParams.get("limit") || "6");
    const limit = Number.isFinite(limitParam)
      ? Math.min(12, Math.max(1, Math.floor(limitParam)))
      : 6;

    const feedback = await Feedback.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("displayName rating comment createdAt")
      .lean();

    return jsonSuccess(
      {
        reviews: feedback.map((item) => ({
          id: item._id.toString(),
          displayName: item.displayName,
          rating: item.rating,
          comment: item.comment,
          createdAt: item.createdAt,
        })),
      },
      "Reviews loaded"
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    return jsonError("Unable to load reviews.", 500);
  }
}

export async function POST(request: Request) {
  const authResult = await requireAuthSession();
  if (!authResult.authenticated) return authResult.response;

  try {
    const body = await request.json().catch(() => null);
    const rating = Number(body?.rating);
    const comment =
      typeof body?.comment === "string" ? body.comment.trim() : "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return jsonError("Choose a rating from 1 to 5 stars.", 400);
    }
    if (comment.length < 3) {
      return jsonError("Please add a short comment.", 400);
    }
    if (comment.length > 600) {
      return jsonError("Your comment must be 600 characters or fewer.", 400);
    }

    await connectToDatabase();

    const displayName =
      typeof authResult.session.user?.name === "string"
        ? authResult.session.user.name.trim().slice(0, 60)
        : "WellHer Member";

    const saved = await Feedback.findOneAndUpdate(
      { userId: new mongoose.Types.ObjectId(authResult.userId) },
      {
        $set: {
          displayName: displayName || "WellHer Member",
          rating,
          comment,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return jsonSuccess(
      {
        id: saved._id.toString(),
        displayName: saved.displayName,
        rating: saved.rating,
        comment: saved.comment,
        createdAt: saved.createdAt,
      },
      "Thank you for sharing your WellHer feedback."
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigurationError) {
      return jsonError(error.message, 503);
    }
    return jsonError("Unable to save your feedback.", 500);
  }
}
