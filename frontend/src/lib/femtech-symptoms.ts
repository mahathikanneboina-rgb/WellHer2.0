import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import FemtechSymptomEntry, {
  type IFemtechSymptomEntry,
} from "@/models/femtechSymptomEntry";
import type { SymptomJournalEntry } from "@/types/femtech";

type SerializableSymptomDoc = Pick<
  IFemtechSymptomEntry,
  "date" | "symptoms" | "severity" | "notes" | "createdAt" | "updatedAt"
> & {
  _id: { toString(): string };
};

/**
 * Serializes a symptom journal entry for client consumption without exposing userId.
 */
export function serializeSymptomEntry(
  doc: SerializableSymptomDoc
): SymptomJournalEntry {
  return {
    id: doc._id.toString(),
    date: doc.date,
    symptoms: [...doc.symptoms],
    severity: doc.severity,
    notes: doc.notes ?? "",
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : undefined,
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : undefined,
  };
}

/**
 * Lists all symptom journal entries belonging strictly to the authenticated userId.
 */
export async function listUserSymptomEntries(
  userId: string
): Promise<SymptomJournalEntry[]> {
  if (!Types.ObjectId.isValid(userId)) {
    return [];
  }

  await connectToDatabase();

  const docs = await FemtechSymptomEntry.find({
    userId: new Types.ObjectId(userId),
  })
    .sort({ date: -1, createdAt: -1 })
    .lean();

  return docs.map(serializeSymptomEntry);
}

/**
 * Checks whether the user already has a symptom entry recorded for the given date.
 */
export async function hasSymptomEntryForDate(
  userId: string,
  date: string,
  excludeEntryId?: string
): Promise<boolean> {
  if (!Types.ObjectId.isValid(userId)) {
    return false;
  }

  await connectToDatabase();

  const query: {
    userId: Types.ObjectId;
    date: string;
    _id?: { $ne: Types.ObjectId };
  } = {
    userId: new Types.ObjectId(userId),
    date,
  };

  if (excludeEntryId && Types.ObjectId.isValid(excludeEntryId)) {
    query._id = { $ne: new Types.ObjectId(excludeEntryId) };
  }

  const existing = await FemtechSymptomEntry.findOne(query)
    .select("_id")
    .lean();

  return Boolean(existing);
}
