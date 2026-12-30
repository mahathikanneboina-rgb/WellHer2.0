import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import DailyNutrition from "@/models/DailyNutrition";
import {
  getDailyTrackerBundle,
  getPreviewTrackerBundle,
  getUserTimezone,
  toObjectId,
} from "@/lib/nutritech/summary";
import { getDateKeyInTimezone } from "@/lib/nutritech/dates";
import { buildWeeklyReport } from "@/lib/nutriher/weekly-report";
import { NutriHerShell } from "@/components/nutriher/NutriHerShell";
import {
  WeeklyReportClient,
  type CalendarDayCell,
} from "@/components/nutriher/WeeklyReportClient";

export const metadata: Metadata = {
  title: "Weekly Nutrition Intelligence Report | NutriHer",
};

function buildLast30DateKeys(todayKey: string): string[] {
  const [y, m, d] = todayKey.split("-").map(Number);
  const base = Date.UTC(y, m - 1, d);
  const keys: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const dt = new Date(base - i * 86_400_000);
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    keys.push(`${yy}-${mm}-${dd}`);
  }
  return keys;
}

async function Content() {
  const session = await auth();
  const userId = session?.user?.id;
  let bundle = getPreviewTrackerBundle();
  let todayKey = bundle.date;
  const docMap = new Map<
    string,
    { calories: number; waterMl: number; entryCount: number }
  >();

  if (userId) {
    await connectToDatabase();
    const [loadedBundle, timezone] = await Promise.all([
      getDailyTrackerBundle(userId),
      getUserTimezone(userId),
    ]);
    bundle = loadedBundle;
    todayKey = getDateKeyInTimezone(timezone);
    const dateKeys = buildLast30DateKeys(todayKey);

    const docs = await DailyNutrition.find({
      userId: toObjectId(userId),
      date: { $gte: dateKeys[0], $lte: todayKey },
    })
      .select("date calories waterMl entryCount")
      .lean();

    for (const doc of docs) {
      docMap.set(doc.date, {
        calories: doc.calories ?? 0,
        waterMl: doc.waterMl ?? 0,
        entryCount: doc.entryCount ?? 0,
      });
    }
  }

  const dateKeys = buildLast30DateKeys(todayKey);
  const calendarDays: CalendarDayCell[] = dateKeys.map((date) => {
    const row = docMap.get(date);
    const calories = row?.calories ?? 0;
    const waterMl = row?.waterMl ?? 0;
    const entryCount = row?.entryCount ?? 0;
    const target = bundle.targets.dailyCalorieTarget;

    let status: CalendarDayCell["status"] = "empty";
    if (entryCount > 0 || waterMl > 0) {
      status =
        calories >= target * 0.65 && calories <= target * 1.25
          ? "balanced"
          : "light";
    }

    return {
      date,
      dayNum: date.slice(8),
      monthShort: new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
        month: "short",
      }),
      calories,
      waterMl,
      entryCount,
      status,
    };
  });

  const report = buildWeeklyReport(
    bundle.recentDays,
    bundle.targets,
    bundle.streak
  );

  return (
    <NutriHerShell isPreview={!userId}>
      <WeeklyReportClient
        report={report}
        calendarDays={calendarDays}
        isPreview={!userId}
      />
    </NutriHerShell>
  );
}

export default function WeeklyReportPage() {
  return (
    <Suspense fallback={<div className="p-10 animate-pulse">Loading...</div>}>
      <Content />
    </Suspense>
  );
}
