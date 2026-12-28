import { z } from "zod";
import {
  EXPLORE_LANGUAGE_CODES,
  EXPLORE_TOPIC_IDS,
  MAX_SYMPTOM_NOTES_LENGTH,
  SYMPTOM_CATEGORIES,
  SYMPTOM_SEVERITIES,
} from "@/types/femtech";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const YEAR_MONTH_REGEX = /^\d{4}-\d{2}$/;
const MAX_PERIOD_DAYS = 31;

export function isValidYearMonth(monthStr: string): boolean {
  if (!YEAR_MONTH_REGEX.test(monthStr)) return false;

  const [yearStr, monthNumStr] = monthStr.split("-");
  const year = Number(yearStr);
  const monthNum = Number(monthNumStr);

  return year >= 1900 && year <= 2100 && monthNum >= 1 && monthNum <= 12;
}

export const yearMonthSchema = z
  .string({ message: "Month must be a string." })
  .trim()
  .refine(isValidYearMonth, {
    message: "Please provide a valid month in YYYY-MM format.",
  });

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
    check.getMonth() !== undefined &&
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
  .string({ message: "Please provide a valid date." })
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

export const symptomEntryInputSchema = z.object({
  date: calendarDateString,
  symptoms: z
    .array(
      z.enum(SYMPTOM_CATEGORIES, {
        message: "One or more selected symptoms are invalid.",
      }),
      { message: "Please select at least one symptom." }
    )
    .transform((items) => Array.from(new Set(items)))
    .refine((items) => items.length >= 1, {
      message: "Please select at least one symptom.",
    }),
  severity: z.enum(SYMPTOM_SEVERITIES, {
    message: "Please choose a severity level (Mild, Moderate, or Severe).",
  }),
  notes: z
    .string()
    .trim()
    .max(
      MAX_SYMPTOM_NOTES_LENGTH,
      `Notes cannot exceed ${MAX_SYMPTOM_NOTES_LENGTH} characters.`
    )
    .optional()
    .default(""),
});

export const exploreLanguageSchema = z.enum(EXPLORE_LANGUAGE_CODES, {
  message: "Unsupported language selection.",
});

export const exploreTopicIdSchema = z.enum(EXPLORE_TOPIC_IDS, {
  message: "Invalid educational topic identifier.",
});

export const exploreProgressUpdateSchema = z
  .object({
    preferredLanguage: exploreLanguageSchema.optional(),
    recordTopicId: exploreTopicIdSchema.optional(),
    toggleSaveTopicId: exploreTopicIdSchema.optional(),
    clearRecent: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.preferredLanguage !== undefined ||
      data.recordTopicId !== undefined ||
      data.toggleSaveTopicId !== undefined ||
      data.clearRecent === true,
    {
      message: "Please provide at least one learning space update field.",
    }
  );

export type CycleRecordInput = z.infer<typeof cycleRecordInputSchema>;
export type SymptomEntryInput = z.infer<typeof symptomEntryInputSchema>;
export type ExploreProgressUpdateInput = z.infer<
  typeof exploreProgressUpdateSchema
>;
