import { z } from "zod";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MAX_PERIOD_DAYS = 31;

export function isValidIsoCalendarDate(iso: string): boolean {
  if (!ISO_DATE_REGEX.test(iso)) return false;

  const [yearStr, monthStr, dayStr] = iso.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const day = Number(dayStr);

  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
    return false;
  }

  const check = new Date(year, monthIndex, day);
  return (
    check.getFullYear() === year &&
    check.getMonth() === monthIndex &&
    check.getDate() === day
  );
}

export function getInclusiveDaySpan(startIso: string, endIso: string): number {
  const [sy, sm, sd] = startIso.split("-").map(Number);
  const [ey, em, ed] = endIso.split("-").map(Number);
  const startUtc = Date.UTC(sy, sm - 1, sd);
  const endUtc = Date.UTC(ey, em - 1, ed);
  return Math.floor((endUtc - startUtc) / (24 * 60 * 60 * 1000)) + 1;
}

const calendarDateString = z
  .string()
  .trim()
  .refine(isValidIsoCalendarDate, {
    message: "Please provide a valid calendar date in YYYY-MM-DD format.",
  });

export const cycleRecordInputSchema = z
  .object({
    startDate: calendarDateString,
    endDate: calendarDateString,
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "Period end date cannot be earlier than the start date.",
    path: ["endDate"],
  })
  .refine(
    (data) => getInclusiveDaySpan(data.startDate, data.endDate) <= MAX_PERIOD_DAYS,
    {
      message: `A single period entry cannot exceed ${MAX_PERIOD_DAYS} days.`,
      path: ["endDate"],
    }
  );

export type CycleRecordInput = z.infer<typeof cycleRecordInputSchema>;
