import type { CyclePeriodEntry } from "@/types/femtech";

export type { CyclePeriodEntry };

export interface CalendarDayCell {
  iso: string;
  day: number;
  year: number;
  monthIndex: number;
  inCurrentMonth: boolean;
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MAX_PERIOD_DAYS = 31;

/**
 * Formats year, 0-based monthIndex, and 1-based day into `YYYY-MM-DD`.
 */
export function toIsoDate(
  year: number,
  monthIndex: number,
  day: number
): string {
  const mm = String(monthIndex + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

/**
 * Parses and validates a strict calendar `YYYY-MM-DD` string.
 * Rejects impossible dates such as `2026-02-30`.
 */
export function parseIsoDate(
  iso: string
): { year: number; monthIndex: number; day: number } | null {
  if (!ISO_DATE_REGEX.test(iso)) return null;

  const [yearStr, monthStr, dayStr] = iso.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const day = Number(dayStr);

  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
    return null;
  }

  const check = new Date(year, monthIndex, day);
  if (
    check.getFullYear() !== year ||
    check.getMonth() !== monthIndex ||
    check.getDate() !== day
  ) {
    return null;
  }

  return { year, monthIndex, day };
}

/**
 * Returns today's local date as `YYYY-MM-DD`.
 * Call only on the client so server prerendering remains deterministic.
 */
export function getLocalTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Formats a month and year heading such as "December 2026".
 */
export function formatMonthYear(year: number, monthIndex: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, monthIndex, 1));
}

/**
 * Formats `YYYY-MM-DD` for display (e.g. "Dec 27, 2026").
 */
export function formatReadableDate(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return iso;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(parsed.year, parsed.monthIndex, parsed.day));
}

/**
 * Returns inclusive day count between two `YYYY-MM-DD` dates.
 */
export function getDaysInclusive(startIso: string, endIso: string): number {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end) return 0;

  const startUtc = Date.UTC(start.year, start.monthIndex, start.day);
  const endUtc = Date.UTC(end.year, end.monthIndex, end.day);
  return Math.floor((endUtc - startUtc) / (24 * 60 * 60 * 1000)) + 1;
}

/**
 * Builds a complete Sunday-to-Saturday monthly calendar grid (5 or 6 weeks).
 */
export function buildMonthGrid(
  year: number,
  monthIndex: number
): CalendarDayCell[] {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = Math.ceil((firstDayOfWeek + daysInMonth) / 7) * 7;

  const cells: CalendarDayCell[] = [];

  for (let i = 0; i < totalCells; i += 1) {
    const dayOffset = i - firstDayOfWeek + 1;
    const cellDate = new Date(year, monthIndex, dayOffset);
    const cellYear = cellDate.getFullYear();
    const cellMonth = cellDate.getMonth();
    const cellDay = cellDate.getDate();

    cells.push({
      iso: toIsoDate(cellYear, cellMonth, cellDay),
      day: cellDay,
      year: cellYear,
      monthIndex: cellMonth,
      inCurrentMonth: cellYear === year && cellMonth === monthIndex,
    });
  }

  return cells;
}

/**
 * Shifts a `(year, monthIndex)` pair by +1 or -1 month.
 */
export function shiftMonth(
  year: number,
  monthIndex: number,
  delta: number
): { year: number; monthIndex: number } {
  const shifted = new Date(year, monthIndex + delta, 1);
  return {
    year: shifted.getFullYear(),
    monthIndex: shifted.getMonth(),
  };
}

/**
 * Checks whether two inclusive `YYYY-MM-DD` date ranges overlap.
 */
export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

/**
 * Validates period start and end dates before saving in local state.
 */
export function validatePeriodDates(
  startDate: string,
  endDate: string,
  existingEntries: CyclePeriodEntry[],
  editingId?: string | null
): string | null {
  if (!startDate) {
    return "Please select a period start date.";
  }

  if (!parseIsoDate(startDate)) {
    return "Please enter a valid period start date.";
  }

  if (!endDate) {
    return "Please select a period end date.";
  }

  if (!parseIsoDate(endDate)) {
    return "Please enter a valid period end date.";
  }

  if (endDate < startDate) {
    return "Period end date cannot be earlier than the start date.";
  }

  const lengthDays = getDaysInclusive(startDate, endDate);
  if (lengthDays > MAX_PERIOD_DAYS) {
    return `A single period entry cannot exceed ${MAX_PERIOD_DAYS} days. Please review your dates.`;
  }

  const hasOverlap = existingEntries.some(
    (entry) =>
      entry.id !== editingId &&
      rangesOverlap(startDate, endDate, entry.startDate, entry.endDate)
  );

  if (hasOverlap) {
    return "These dates overlap with a period entry you already saved. Edit or remove the existing entry first.";
  }

  return null;
}
