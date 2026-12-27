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

export interface InsightsCycleInMonth {
  id: string;
  startDate: string;
  endDate: string;
  periodDurationDays: number;
  startsInSelectedMonth: boolean;
}

export interface InsightsCycleInterval {
  id: string;
  fromStartDate: string;
  toStartDate: string;
  periodDurationDays: number;
  cycleLengthDays: number | null;
  includedInAverage: boolean;
  touchesSelectedMonth: boolean;
}

export interface InsightsSymptomFrequencyItem {
  symptom: SymptomCategory;
  count: number;
  percentageOfEntries: number;
}

export interface InsightsSeverityStat {
  severity: SymptomSeverity;
  count: number;
  percentage: number;
}

export interface InsightsMonthlyTrendPoint {
  month: string; // YYYY-MM
  entryCount: number;
  symptomTagCount: number;
  isSelectedMonth: boolean;
}

export interface InsightsSymptomDelta {
  symptom: SymptomCategory;
  currentCount: number;
  previousCount: number;
  delta: number;
}

export interface InsightsMonthComparison {
  previousMonth: string; // YYYY-MM
  hasEnoughData: boolean;
  currentEntryCount: number;
  previousEntryCount: number;
  entryCountDelta: number;
  categoryChanges: InsightsSymptomDelta[];
}

export interface MonthlyInsightsData {
  month: string; // YYYY-MM
  previousMonth: string; // YYYY-MM
  nextMonth: string; // YYYY-MM
  cycleSummary: {
    periodsInMonth: InsightsCycleInMonth[];
    recordedCyclesInMonth: number;
    totalRecordedCycles: number;
    averagePeriodDurationInMonthDays: number | null;
    recordedCycleLengthsInMonth: number[];
    validIntervalCountOverall: number;
    excludedGapCountOverall: number;
    averageCycleLengthDays: number | null;
    cycleHistory: InsightsCycleInterval[];
  };
  symptomSummary: {
    totalEntriesInMonth: number;
    totalSymptomTagsInMonth: number;
    mostFrequentSymptoms: InsightsSymptomFrequencyItem[];
    frequencyBySymptom: InsightsSymptomFrequencyItem[];
    severityDistribution: InsightsSeverityStat[];
    monthlyTrend: InsightsMonthlyTrendPoint[];
    monthComparison: InsightsMonthComparison;
  };
}
