import { listUserCycleRecords } from "@/lib/femtech-cycles";
import { listUserSymptomEntries } from "@/lib/femtech-symptoms";
import { getInclusiveDaySpan } from "@/lib/validations/femtech";
import {
  SYMPTOM_CATEGORIES,
  SYMPTOM_SEVERITIES,
  type CyclePeriodEntry,
  type InsightsCycleInMonth,
  type InsightsCycleInterval,
  type InsightsMonthComparison,
  type InsightsMonthlyTrendPoint,
  type InsightsSeverityStat,
  type InsightsSymptomDelta,
  type InsightsSymptomFrequencyItem,
  type MonthlyInsightsData,
  type SymptomCategory,
  type SymptomJournalEntry,
} from "@/types/femtech";

const MIN_VALID_CYCLE_INTERVAL_DAYS = 15;
const MAX_VALID_CYCLE_INTERVAL_DAYS = 90;
const TREND_MONTH_COUNT = 6;
const MAX_CYCLE_HISTORY_ITEMS = 8;

export function shiftYearMonth(yearMonth: string, deltaMonths: number): string {
  const [yearStr, monthStr] = yearMonth.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const shifted = new Date(year, monthIndex + deltaMonths, 1);
  const nextYear = shifted.getFullYear();
  const nextMonth = String(shifted.getMonth() + 1).padStart(2, "0");
  return `${nextYear}-${nextMonth}`;
}

export function getMonthDateBounds(yearMonth: string): {
  monthStart: string;
  monthEnd: string;
} {
  const [yearStr, monthStr] = yearMonth.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  return {
    monthStart: `${yearMonth}-01`,
    monthEnd: `${yearMonth}-${String(daysInMonth).padStart(2, "0")}`,
  };
}

export function getCurrentYearMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function diffDaysIso(startIso: string, endIso: string): number {
  const [sy, sm, sd] = startIso.split("-").map(Number);
  const [ey, em, ed] = endIso.split("-").map(Number);
  const startUtc = Date.UTC(sy, sm - 1, sd);
  const endUtc = Date.UTC(ey, em - 1, ed);
  return Math.round((endUtc - startUtc) / (24 * 60 * 60 * 1000));
}

function roundToOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

function buildCycleSummary(
  cycleRecords: CyclePeriodEntry[],
  month: string
): MonthlyInsightsData["cycleSummary"] {
  const { monthStart, monthEnd } = getMonthDateBounds(month);

  // Ascending chronological order for computing consecutive start-to-start cycle lengths.
  const ascending = [...cycleRecords].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );

  const periodsInMonth: InsightsCycleInMonth[] = ascending
    .filter(
      (record) => record.startDate <= monthEnd && record.endDate >= monthStart
    )
    .map((record) => ({
      id: record.id,
      startDate: record.startDate,
      endDate: record.endDate,
      periodDurationDays: getInclusiveDaySpan(record.startDate, record.endDate),
      startsInSelectedMonth:
        record.startDate >= monthStart && record.startDate <= monthEnd,
    }))
    .reverse();

  const averagePeriodDurationInMonthDays =
    periodsInMonth.length > 0
      ? roundToOneDecimal(
          periodsInMonth.reduce(
            (sum, item) => sum + item.periodDurationDays,
            0
          ) / periodsInMonth.length
        )
      : null;

  const allIntervals: InsightsCycleInterval[] = [];
  const validIntervals: number[] = [];
  let excludedGapCountOverall = 0;

  for (let i = 0; i < ascending.length; i += 1) {
    const current = ascending[i];
    const next = ascending[i + 1];
    const periodDurationDays = getInclusiveDaySpan(
      current.startDate,
      current.endDate
    );

    if (!next) {
      allIntervals.push({
        id: current.id,
        fromStartDate: current.startDate,
        toStartDate: current.endDate,
        periodDurationDays,
        cycleLengthDays: null,
        includedInAverage: false,
        touchesSelectedMonth:
          current.startDate <= monthEnd && current.endDate >= monthStart,
      });
      continue;
    }

    const cycleLengthDays = diffDaysIso(current.startDate, next.startDate);
    const includedInAverage =
      cycleLengthDays >= MIN_VALID_CYCLE_INTERVAL_DAYS &&
      cycleLengthDays <= MAX_VALID_CYCLE_INTERVAL_DAYS;

    if (includedInAverage) {
      validIntervals.push(cycleLengthDays);
    } else {
      excludedGapCountOverall += 1;
    }

    const touchesSelectedMonth =
      (current.startDate <= monthEnd && current.endDate >= monthStart) ||
      (next.startDate >= monthStart && next.startDate <= monthEnd);

    allIntervals.push({
      id: current.id,
      fromStartDate: current.startDate,
      toStartDate: next.startDate,
      periodDurationDays,
      cycleLengthDays,
      includedInAverage,
      touchesSelectedMonth,
    });
  }

  // Recorded cycle lengths connected to the selected month (cycle starting or completing in month).
  const recordedCycleLengthsInMonth = allIntervals
    .filter(
      (item) =>
        item.cycleLengthDays !== null &&
        item.includedInAverage &&
        (item.fromStartDate.startsWith(`${month}-`) ||
          item.toStartDate.startsWith(`${month}-`))
    )
    .map((item) => item.cycleLengthDays as number);

  const averageCycleLengthDays =
    validIntervals.length > 0
      ? roundToOneDecimal(
          validIntervals.reduce((sum, len) => sum + len, 0) /
            validIntervals.length
        )
      : null;

  const cycleHistory = [...allIntervals]
    .reverse()
    .slice(0, MAX_CYCLE_HISTORY_ITEMS);

  return {
    periodsInMonth,
    recordedCyclesInMonth: periodsInMonth.length,
    totalRecordedCycles: cycleRecords.length,
    averagePeriodDurationInMonthDays,
    recordedCycleLengthsInMonth,
    validIntervalCountOverall: validIntervals.length,
    excludedGapCountOverall,
    averageCycleLengthDays,
    cycleHistory,
  };
}

function countSymptomsByCategory(
  entries: SymptomJournalEntry[]
): Map<SymptomCategory, number> {
  const counts = new Map<SymptomCategory, number>();
  for (const category of SYMPTOM_CATEGORIES) {
    counts.set(category, 0);
  }
  for (const entry of entries) {
    for (const symptom of entry.symptoms) {
      counts.set(symptom, (counts.get(symptom) ?? 0) + 1);
    }
  }
  return counts;
}

function buildSymptomSummary(
  symptomEntries: SymptomJournalEntry[],
  month: string,
  previousMonth: string
): MonthlyInsightsData["symptomSummary"] {
  const { monthStart, monthEnd } = getMonthDateBounds(month);
  const { monthStart: prevStart, monthEnd: prevEnd } =
    getMonthDateBounds(previousMonth);

  const currentEntries = symptomEntries.filter(
    (entry) => entry.date >= monthStart && entry.date <= monthEnd
  );
  const previousEntries = symptomEntries.filter(
    (entry) => entry.date >= prevStart && entry.date <= prevEnd
  );

  const totalEntriesInMonth = currentEntries.length;
  const totalSymptomTagsInMonth = currentEntries.reduce(
    (sum, entry) => sum + entry.symptoms.length,
    0
  );

  const currentCounts = countSymptomsByCategory(currentEntries);
  const previousCounts = countSymptomsByCategory(previousEntries);

  const frequencyBySymptom: InsightsSymptomFrequencyItem[] = SYMPTOM_CATEGORIES
    .map((symptom) => {
      const count = currentCounts.get(symptom) ?? 0;
      const percentageOfEntries =
        totalEntriesInMonth > 0
          ? Math.round((count / totalEntriesInMonth) * 100)
          : 0;
      return { symptom, count, percentageOfEntries };
    })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || a.symptom.localeCompare(b.symptom));

  const maxFrequency = frequencyBySymptom[0]?.count ?? 0;
  const mostFrequentSymptoms =
    maxFrequency > 0
      ? frequencyBySymptom.filter((item) => item.count === maxFrequency)
      : [];

  const severityDistribution: InsightsSeverityStat[] = SYMPTOM_SEVERITIES.map(
    (severity) => {
      const count = currentEntries.filter(
        (entry) => entry.severity === severity
      ).length;
      const percentage =
        totalEntriesInMonth > 0
          ? Math.round((count / totalEntriesInMonth) * 100)
          : 0;
      return { severity, count, percentage };
    }
  );

  // 6-month trend ending at the selected month.
  const monthlyTrend: InsightsMonthlyTrendPoint[] = [];
  for (let offset = -(TREND_MONTH_COUNT - 1); offset <= 0; offset += 1) {
    const targetMonth = shiftYearMonth(month, offset);
    const bounds = getMonthDateBounds(targetMonth);
    const monthEntries = symptomEntries.filter(
      (entry) =>
        entry.date >= bounds.monthStart && entry.date <= bounds.monthEnd
    );
    const symptomTagCount = monthEntries.reduce(
      (sum, entry) => sum + entry.symptoms.length,
      0
    );

    monthlyTrend.push({
      month: targetMonth,
      entryCount: monthEntries.length,
      symptomTagCount,
      isSelectedMonth: targetMonth === month,
    });
  }

  const hasEnoughComparisonData =
    currentEntries.length > 0 && previousEntries.length > 0;

  const categoryChanges: InsightsSymptomDelta[] = hasEnoughComparisonData
    ? SYMPTOM_CATEGORIES.map((symptom) => {
        const currentCount = currentCounts.get(symptom) ?? 0;
        const previousCount = previousCounts.get(symptom) ?? 0;
        return {
          symptom,
          currentCount,
          previousCount,
          delta: currentCount - previousCount,
        };
      })
        .filter((item) => item.currentCount > 0 || item.previousCount > 0)
        .sort(
          (a, b) =>
            Math.abs(b.delta) - Math.abs(a.delta) ||
            b.currentCount - a.currentCount ||
            a.symptom.localeCompare(b.symptom)
        )
    : [];

  const monthComparison: InsightsMonthComparison = {
    previousMonth,
    hasEnoughData: hasEnoughComparisonData,
    currentEntryCount: currentEntries.length,
    previousEntryCount: previousEntries.length,
    entryCountDelta: currentEntries.length - previousEntries.length,
    categoryChanges,
  };

  return {
    totalEntriesInMonth,
    totalSymptomTagsInMonth,
    mostFrequentSymptoms,
    frequencyBySymptom,
    severityDistribution,
    monthlyTrend,
    monthComparison,
  };
}

/**
 * Pure aggregator for Monthly Insights built strictly from recorded cycle and symptom entries.
 */
export function buildMonthlyInsights(
  cycleRecords: CyclePeriodEntry[],
  symptomEntries: SymptomJournalEntry[],
  month: string
): MonthlyInsightsData {
  const previousMonth = shiftYearMonth(month, -1);
  const nextMonth = shiftYearMonth(month, 1);

  return {
    month,
    previousMonth,
    nextMonth,
    cycleSummary: buildCycleSummary(cycleRecords, month),
    symptomSummary: buildSymptomSummary(symptomEntries, month, previousMonth),
  };
}

/**
 * Loads authenticated user's cycle & symptom records from MongoDB and computes Monthly Insights.
 */
export async function getUserMonthlyInsights(
  userId: string,
  month: string
): Promise<MonthlyInsightsData> {
  const [cycleRecords, symptomEntries] = await Promise.all([
    listUserCycleRecords(userId),
    listUserSymptomEntries(userId),
  ]);

  return buildMonthlyInsights(cycleRecords, symptomEntries, month);
}
