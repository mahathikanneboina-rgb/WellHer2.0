import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import type { ExploreProgressUpdateInput } from "@/lib/validations/femtech";
import FemtechExploreProgress, {
  type IFemtechExploreProgress,
} from "@/models/femtechExploreProgress";
import type {
  ExploreLearningProgress,
  ExploreTopicId,
} from "@/types/femtech";

const MAX_RECENT_TOPICS = 8;

type SerializableExploreDoc = Pick<
  IFemtechExploreProgress,
  | "preferredLanguage"
  | "savedTopicIds"
  | "recentTopicIds"
  | "continueTopicId"
  | "updatedAt"
> & {
  _id?: { toString(): string };
};

export function createDefaultExploreProgress(): ExploreLearningProgress {
  return {
    preferredLanguage: "en",
    savedTopicIds: [],
    recentTopicIds: [],
    continueTopicId: null,
  };
}

/**
 * Serializes learning progress without exposing userId.
 */
export function serializeExploreProgress(
  doc: SerializableExploreDoc | null
): ExploreLearningProgress {
  if (!doc) {
    return createDefaultExploreProgress();
  }

  return {
    preferredLanguage: doc.preferredLanguage ?? "en",
    savedTopicIds: Array.isArray(doc.savedTopicIds)
      ? [...doc.savedTopicIds]
      : [],
    recentTopicIds: Array.isArray(doc.recentTopicIds)
      ? [...doc.recentTopicIds]
      : [],
    continueTopicId: doc.continueTopicId ?? null,
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : undefined,
  };
}

/**
 * Retrieves learning progress strictly for the authenticated userId.
 */
export async function getUserExploreProgress(
  userId: string
): Promise<ExploreLearningProgress> {
  if (!Types.ObjectId.isValid(userId)) {
    return createDefaultExploreProgress();
  }

  await connectToDatabase();

  const doc = await FemtechExploreProgress.findOne({
    userId: new Types.ObjectId(userId),
  }).lean();

  return serializeExploreProgress(doc);
}

/**
 * Updates learning progress strictly for the authenticated userId.
 */
export async function updateUserExploreProgress(
  userId: string,
  input: ExploreProgressUpdateInput
): Promise<ExploreLearningProgress> {
  if (!Types.ObjectId.isValid(userId)) {
    return createDefaultExploreProgress();
  }

  await connectToDatabase();

  const userObjectId = new Types.ObjectId(userId);
  const existing = await FemtechExploreProgress.findOne({
    userId: userObjectId,
  }).lean();

  let preferredLanguage = existing?.preferredLanguage ?? "en";
  let savedTopicIds: ExploreTopicId[] = existing?.savedTopicIds
    ? [...existing.savedTopicIds]
    : [];
  let recentTopicIds: ExploreTopicId[] = existing?.recentTopicIds
    ? [...existing.recentTopicIds]
    : [];
  let continueTopicId: ExploreTopicId | null =
    existing?.continueTopicId ?? null;

  if (input.preferredLanguage) {
    preferredLanguage = input.preferredLanguage;
  }

  if (input.clearRecent) {
    recentTopicIds = [];
    continueTopicId = null;
  }

  if (input.recordTopicId) {
    recentTopicIds = [
      input.recordTopicId,
      ...recentTopicIds.filter((id) => id !== input.recordTopicId),
    ].slice(0, MAX_RECENT_TOPICS);
    continueTopicId = input.recordTopicId;
  }

  if (input.toggleSaveTopicId) {
    const targetId = input.toggleSaveTopicId;
    if (savedTopicIds.includes(targetId)) {
      savedTopicIds = savedTopicIds.filter((id) => id !== targetId);
    } else {
      savedTopicIds = [targetId, ...savedTopicIds];
    }
  }

  const updated = await FemtechExploreProgress.findOneAndUpdate(
    { userId: userObjectId },
    {
      $set: {
        preferredLanguage,
        savedTopicIds,
        recentTopicIds,
        continueTopicId,
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  ).lean();

  return serializeExploreProgress(updated);
}
