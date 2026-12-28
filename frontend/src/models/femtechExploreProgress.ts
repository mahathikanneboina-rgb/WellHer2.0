import mongoose, {
  Schema,
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";
import {
  EXPLORE_LANGUAGE_CODES,
  EXPLORE_TOPIC_IDS,
  type ExploreLanguageCode,
  type ExploreTopicId,
} from "@/types/femtech";

export interface IFemtechExploreProgress {
  userId: Types.ObjectId;
  preferredLanguage: ExploreLanguageCode;
  savedTopicIds: ExploreTopicId[];
  recentTopicIds: ExploreTopicId[];
  continueTopicId: ExploreTopicId | null;
  createdAt: Date;
  updatedAt: Date;
}

export type FemtechExploreProgressDocument =
  HydratedDocument<IFemtechExploreProgress>;

const femtechExploreProgressSchema = new Schema<IFemtechExploreProgress>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Authenticated user is required"],
      unique: true,
      index: true,
    },
    preferredLanguage: {
      type: String,
      enum: {
        values: [...EXPLORE_LANGUAGE_CODES],
        message: "Unsupported language code",
      },
      default: "en",
    },
    savedTopicIds: {
      type: [String],
      enum: {
        values: [...EXPLORE_TOPIC_IDS],
        message: "Invalid saved topic ID",
      },
      default: [],
    },
    recentTopicIds: {
      type: [String],
      enum: {
        values: [...EXPLORE_TOPIC_IDS],
        message: "Invalid recent topic ID",
      },
      default: [],
    },
    continueTopicId: {
      type: String,
      enum: {
        values: [...EXPLORE_TOPIC_IDS],
        message: "Invalid continue topic ID",
      },
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "femtech_explore_progress",
  }
);

const FemtechExploreProgress: Model<IFemtechExploreProgress> =
  (mongoose.models.FemtechExploreProgress as
    | Model<IFemtechExploreProgress>
    | undefined) ??
  mongoose.model<IFemtechExploreProgress>(
    "FemtechExploreProgress",
    femtechExploreProgressSchema
  );

export default FemtechExploreProgress;
