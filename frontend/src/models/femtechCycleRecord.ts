import mongoose, { Schema, type HydratedDocument, type Model, type Types } from "mongoose";

export interface IFemtechCycleRecord {
  userId: Types.ObjectId;
  startDate: string;
  endDate: string;
  createdAt: Date;
  updatedAt: Date;
}

export type FemtechCycleRecordDocument = HydratedDocument<IFemtechCycleRecord>;

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const femtechCycleRecordSchema = new Schema<IFemtechCycleRecord>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Authenticated user is required"],
      index: true,
    },
    startDate: {
      type: String,
      required: [true, "Period start date is required"],
      trim: true,
      match: [ISO_DATE_PATTERN, "Start date must use YYYY-MM-DD format"],
    },
    endDate: {
      type: String,
      required: [true, "Period end date is required"],
      trim: true,
      match: [ISO_DATE_PATTERN, "End date must use YYYY-MM-DD format"],
    },
  },
  {
    timestamps: true,
    collection: "femtech_cycle_records",
  }
);

femtechCycleRecordSchema.index({ userId: 1, startDate: -1 });
femtechCycleRecordSchema.index(
  { userId: 1, startDate: 1, endDate: 1 },
  { unique: true }
);

const FemtechCycleRecord: Model<IFemtechCycleRecord> =
  (mongoose.models.FemtechCycleRecord as
    | Model<IFemtechCycleRecord>
    | undefined) ??
  mongoose.model<IFemtechCycleRecord>(
    "FemtechCycleRecord",
    femtechCycleRecordSchema
  );

export default FemtechCycleRecord;
