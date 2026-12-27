export interface CyclePeriodEntry {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  createdAt?: string;
  updatedAt?: string;
}

export interface CycleRecordPayload {
  startDate: string;
  endDate: string;
}

export interface CycleRecordsListData {
  records: CyclePeriodEntry[];
}

export interface CycleRecordItemData {
  record: CyclePeriodEntry;
}

export interface CycleRecordDeleteData {
  id: string;
  deleted: boolean;
}

export const SYMPTOM_CATEGORIES = [
  "Cramps",
  "Headache",
  "Fatigue",
  "Bloating",
  "Mood changes",
  "Acne",
  "Back pain",
  "Breast tenderness",
  "Nausea",
  "Other",
] as const;

export type SymptomCategory = (typeof SYMPTOM_CATEGORIES)[number];

export const SYMPTOM_SEVERITIES = ["Mild", "Moderate", "Severe"] as const;

export type SymptomSeverity = (typeof SYMPTOM_SEVERITIES)[number];

export const MAX_SYMPTOM_NOTES_LENGTH = 500;

export interface SymptomJournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  symptoms: SymptomCategory[];
  severity: SymptomSeverity;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SymptomJournalPayload {
  date: string;
  symptoms: SymptomCategory[];
  severity: SymptomSeverity;
  notes?: string;
}

export interface SymptomEntriesListData {
  entries: SymptomJournalEntry[];
}

export interface SymptomEntryItemData {
  entry: SymptomJournalEntry;
}

export interface SymptomEntryDeleteData {
  id: string;
  deleted: boolean;
}
