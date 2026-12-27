import mongoose, { Schema, type Model, type HydratedDocument } from "mongoose";

export interface IFeedback {
  userId: mongoose.Types.ObjectId;
  displayName: string;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

export type FeedbackDocument = HydratedDocument<IFeedback>;

const feedbackSchema = new Schema<IFeedback>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 600,
    },
  },
  {
    timestamps: true,
    collection: "feedback",
  }
);

feedbackSchema.index({ userId: 1 }, { unique: true });
feedbackSchema.index({ createdAt: -1 });

const Feedback: Model<IFeedback> =
  (mongoose.models.Feedback as Model<IFeedback> | undefined) ??
  mongoose.model<IFeedback>("Feedback", feedbackSchema);

export default Feedback;
