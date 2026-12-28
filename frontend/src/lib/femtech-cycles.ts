import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import FemtechCycleRecord, {
  type IFemtechCycleRecord,
} from "@/models/femtechCycleRecord";
import type { CyclePeriodEntry } from "@/types/femtech";

type SerializableCycleDoc = Pick<
  IFemtechCycleRecord,
  "startDate" | "endDate" | "createdAt" | "updatedAt"
> & {
  _id: { toString(): string };
};

/**
 * Serializes a cycle record for client consumption without exposing userId.
 */
export function serializeCycleRecord(
  doc: SerializableCycleDoc
): CyclePeriodEntry {
  return {
    id: doc._id.toString(),
    startDate: doc.startDate,
    endDate: doc.endDate,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : undefined,
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : undefined,
  };
}

/**
 * Lists all cycle records belonging strictly to the authenticated userId.
 */
export async function listUserCycleRecords(
  userId: string
): Promise<CyclePeriodEntry[]> {
  if (!Types.ObjectId.isValid(userId)) {
    return [];
  }

  await connectToDatabase();

  const docs = await FemtechCycleRecord.find({
    userId: new Types.ObjectId(userId),
  })
    .sort({ startDate: -1, createdAt: -1 })
    .lean();

  return docs.map(serializeCycleRecord);
}

/**
 * Checks if a user already has a saved cycle record overlapping [startDate, endDate].
 */
export async function hasOverlappingCycleRecord(
  userId: string,
  startDate: string,
  endDate: string,
  excludeRecordId?: string
): Promise<boolean> {
  if (!Types.ObjectId.isValid(userId)) {
    return false;
  }

  await connectToDatabase();

  const query: {
    userId: Types.ObjectId;
    startDate: { $lte: string };
    endDate: { $gte: string };
    _id?: { $ne: Types.ObjectId };
  } = {
    userId: new Types.ObjectId(userId),
    startDate: { $lte: endDate },
    endDate: { $gte: startDate },
  };

  if (excludeRecordId && Types.ObjectId.isValid(excludeRecordId)) {
    query._id = { $ne: new Types.ObjectId(excludeRecordId) };
  }

  const existing = await FemtechCycleRecord.findOne(query)
    .select("_id")
    .lean();

  return Boolean(existing);
}
