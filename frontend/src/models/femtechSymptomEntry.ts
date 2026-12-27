import mongoose, {
  Schema,
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";
import {
  MAX_SYMPTOM_NOTES_LENGTH,
  SYMPTOM_CATEGORIES,
  SYMPTOM_SEVERITIES,
  type SymptomCategory,
  type SymptomSeverity,
} from "@/types/femtech";

export interface IFemtechSymptomEntry {
  userId: Types.ObjectId;
  date: string;
  symptoms: SymptomCategory[];
  severity: SymptomSeverity;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export type FemtechSymptomEntryDocument =
  HydratedDocument<IFemtechSymptomEntry>;

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const femtechSymptomEntrySchema = new Schema<IFemtechSymptomEntry>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Authenticated user is required"],
      index: true,
    },
    date: {
      type: String,
      required: [true, "Entry date is required"],
      trim: true,
      match: [ISO_DATE_PATTERN, "Date must use YYYY-MM-DD format"],
    },
    symptoms: {
      type: [String],
      required: [true, "At least one symptom is required"],
      enum: {
        values: [...SYMPTOM_CATEGORIES],
        message: "Unsupported symptom category",
      },
      validate: {
        validator: (items: string[]) =>
          Array.isArray(items) && items.length >= 1,
        message: "Please select at least one symptom",
      },
    },
    severity: {
      type: String,
      required: [true, "Severity is required"],
      enum: {
        values: [...SYMPTOM_SEVERITIES],
        message: "Severity must be Mild, Moderate, or Severe",
      },
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: [
        MAX_SYMPTOM_NOTES_LENGTH,
        `Notes cannot exceed ${MAX_SYMPTOM_NOTES_LENGTH} characters`,
      ],
    },
  },
  {
    timestamps: true,
    collection: "femtech_symptom_entries",
  }
);

femtechSymptomEntrySchema.index({ userId: 1, date: -1, createdAt: -1 });
femtechSymptomEntrySchema.index({ userId: 1, date: 1 }, { unique: true });

const FemtechSymptomEntry: Model<IFemtechSymptomEntry> =
  (mongoose.models.FemtechSymptomEntry as
    | Model<IFemtechSymptomEntry>
    | undefined) ??
  mongoose.model<IFemtechSymptomEntry>(
    "FemtechSymptomEntry",
    femtechSymptomEntrySchema
  );

export default FemtechSymptomEntry;
