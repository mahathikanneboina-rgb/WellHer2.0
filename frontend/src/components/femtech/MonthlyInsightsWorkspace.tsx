"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Loader2,
  Minus,
  NotebookPen,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { ApiResponse } from "@/types/api";
import type {
  InsightsSeverityStat,
  MonthlyInsightsData,
  SymptomSeverity,
} from "@/types/femtech";
import {
  formatMonthYear,
  formatReadableDate,
  getLocalTodayIso,
} from "./cycleCalendarUtils";

const EMPTY_SUBSCRIBE = () => () => {};

function shiftYearMonth(yearMonth: string, delta: number): string {
  const [y, m] = yearMonth.split("-").map(Number);
  const shifted = new Date(y, m - 1 + delta, 1);
  return `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(
    2,
    "0"
  )}`;
}

function formatYearMonthLong(yearMonth: string): string {
  const [y, m] = yearMonth.split("-").map(Number);
  if (!y || !m) return yearMonth;
  return formatMonthYear(y, m - 1);
}

function formatYearMonthShort(yearMonth: string): string {
  const [y, m] = yearMonth.split("-").map(Number);
  if (!y || !m) return yearMonth;
  return new Intl.DateTimeFormat("en-US", { month: "short" }).format(
    new Date(y, m - 1, 1)
  );
}

const SEVERITY_COLORS: Record<
  SymptomSeverity,
  { stroke: string; dot: string; pill: string }
> = {
  Mild: {
    stroke: "#F4D9EA",
    dot: "bg-[#F7DFE3] border border-[#8A4A7B]/40",
    pill: "border-[#E7D3E6] bg-[#F7E6E7] text-[#4C1E44]",
  },
  Moderate: {
    stroke: "#8A4A7B",
    dot: "bg-[#8A4A7B]",
    pill: "border-[#8A4A7B]/40 bg-[#F7DFE3]/75 text-[#4C1E44]",
  },
  Severe: {
    stroke: "#4C1E44",
    dot: "bg-[#4C1E44]",
    pill: "border-[#4C1E44] bg-[#4C1E44] text-[#FFFDFE]",
  },
};

function buildSeverityArcs(
  distribution: InsightsSeverityStat[],
  total: number,
  circumference: number
) {
  return distribution.reduce<{
    offsetFraction: number;
    arcs: Array<
      InsightsSeverityStat & { dashLength: number; dashOffset: number }
    >;
  }>(
    (acc, item) => {
      const fraction = total > 0 ? item.count / total : 0;
      const dashLength = fraction * circumference;
      const dashOffset = -acc.offsetFraction * circumference;
      return {
        offsetFraction: acc.offsetFraction + fraction,
        arcs: [...acc.arcs, { ...item, dashLength, dashOffset }],
      };
    },
    { offsetFraction: 0, arcs: [] }
  ).arcs;
}

export function MonthlyInsightsWorkspace() {
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );

  const currentMonthIso = isClient ? getLocalTodayIso().slice(0, 7) : "";
  const [monthOverride, setMonthOverride] = useState<string | null>(null);
  const selectedMonth = monthOverride ?? currentMonthIso;

  const [insights, setInsights] = useState<MonthlyInsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (!selectedMonth) return;

    let cancelled = false;

    fetch(`/api/femtech/insights?month=${encodeURIComponent(selectedMonth)}`, {
      cache: "no-store",
    })
      .then(async (response) => {
        const body = (await response
          .json()
          .catch(() => null)) as ApiResponse<MonthlyInsightsData> | null;
        if (cancelled) return;

        if (!response.ok || !body?.success) {
          setErrorMessage(
            body?.message ||
              "Unable to load monthly insights right now. Please try again."
          );
          setLoading(false);
          return;
        }

        setInsights(body.data);
        setErrorMessage(null);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setErrorMessage(
          "Network error while loading your monthly insights."
        );
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedMonth, reloadNonce]);

  const handleSelectMonth = (nextMonth: string) => {
    setLoading(true);
    setErrorMessage(null);
    setMonthOverride(nextMonth);
  };

  const handleRefresh = () => {
    setLoading(true);
    setErrorMessage(null);
    setReloadNonce((prev) => prev + 1);
  };

  if (!isClient) {
    return (
      <div className="space-y-6 pb-8">
        <div className="h-10 w-40 rounded-full bg-[#F6E4E6] animate-pulse" />
        <div className="h-24 w-2/3 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] animate-pulse" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-28 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] animate-pulse" />
          <div className="h-28 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] animate-pulse" />
          <div className="h-28 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] animate-pulse" />
          <div className="h-28 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] animate-pulse" />
        </div>
      </div>
    );
  }

  const isViewingCurrentMonth = selectedMonth === currentMonthIso;
  const selectedMonthLabel = formatYearMonthLong(selectedMonth);
  const previousMonthLabel = formatYearMonthLong(
    shiftYearMonth(selectedMonth, -1)
  );

  const cycleSummary = insights?.cycleSummary;
  const symptomSummary = insights?.symptomSummary;

  const maxSymptomFreq =
    symptomSummary?.frequencyBySymptom[0]?.count ?? 0;
  const maxTrendEntries = Math.max(
    1,
    ...(symptomSummary?.monthlyTrend.map((point) => point.entryCount) ?? [0])
  );

  const totalSeverityEntries = symptomSummary?.totalEntriesInMonth ?? 0;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const severityArcs = buildSeverityArcs(
    symptomSummary?.severityDistribution ?? [],
    totalSeverityEntries,
    circumference
  );

  const topSymptomsText =
    symptomSummary && symptomSummary.mostFrequentSymptoms.length > 0
      ? symptomSummary.mostFrequentSymptoms
          .map((item) => item.symptom)
          .join(", ")
      : "No logs this month";

  const topSymptomCount =
    symptomSummary?.mostFrequentSymptoms[0]?.count ?? 0;

  return (
    <div className="space-y-8 pb-8">
      {/* Top Breadcrumbs & Header */}
      <section className="space-y-4 animate-fade-up">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/femtech"
            className="inline-flex items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold tracking-wide text-[#4C1E44] shadow-xs transition-colors hover:bg-[#F7E6E7]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#8A4A7B]" />
            Back to CyclHer
          </Link>

          <Link
            href="/femtech/calendar"
            className="inline-flex items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold tracking-wide text-[#6B5368] shadow-xs transition-colors hover:border-[#8A4A7B]/50 hover:text-[#4C1E44]"
          >
            Cycle Calendar
          </Link>

          <Link
            href="/femtech/symptoms"
            className="inline-flex items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold tracking-wide text-[#6B5368] shadow-xs transition-colors hover:border-[#8A4A7B]/50 hover:text-[#4C1E44]"
          >
            Symptom Journal
          </Link>

          <Link
            href="/femtech/hormones"
            className="inline-flex items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold tracking-wide text-[#6B5368] shadow-xs transition-colors hover:border-[#8A4A7B]/50 hover:text-[#4C1E44]"
          >
            Cycle & Hormone Explorer
            <ArrowRight className="h-3.5 w-3.5 text-[#8A4A7B]" />
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-[#E7D3E6] bg-gradient-to-r from-[#F9ECEA] via-[#F6E6E7] to-[#F2DCE1] p-6 shadow-[0_14px_34px_-18px_rgba(76,30,68,0.16)] lg:flex-row lg:items-end sm:p-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A4A7B] sm:text-sm">
              WELLHER / FEMTECH / MONTHLY INSIGHTS
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#4C1E44] sm:text-5xl">
              Monthly <span className="italic text-[#8A4A7B]">Insights</span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#4C1E44]/85 sm:text-base">
              Review summaries and visual reports generated strictly from your
              saved Cycle Calendar and Symptom Journal entries.
            </p>
          </div>

          {/* Month Navigation Controls */}
          <div className="flex flex-wrap items-center gap-2 self-start rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC]/95 p-2 shadow-xs lg:self-auto">
            <button
              type="button"
              onClick={() =>
                handleSelectMonth(shiftYearMonth(selectedMonth, -1))
              }
              aria-label="Previous month"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E7D3E6] bg-[#FAF4F2] text-[#4C1E44] transition-colors hover:bg-[#F7E6E7]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="min-w-[140px] px-2 text-center sm:px-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8A4A7B]">
                Selected Month
              </p>
              <p className="font-display text-base font-semibold text-[#4C1E44] sm:text-lg">
                {selectedMonthLabel}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                handleSelectMonth(shiftYearMonth(selectedMonth, 1))
              }
              aria-label="Next month"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E7D3E6] bg-[#FAF4F2] text-[#4C1E44] transition-colors hover:bg-[#F7E6E7]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => handleSelectMonth(currentMonthIso)}
              disabled={isViewingCurrentMonth}
              className={`min-h-[38px] rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                isViewingCurrentMonth
                  ? "cursor-default border-[#E7D3E6] bg-[#F7E6E7] text-[#4C1E44]"
                  : "cursor-pointer border-[#E7D3E6] bg-[#FFFDFC] text-[#4C1E44] hover:border-[#8A4A7B] hover:bg-[#8A4A7B] hover:text-[#FFFDFE]"
              }`}
            >
              Current Month
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              aria-label="Refresh monthly insights"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E7D3E6] bg-[#FAF4F2] text-[#6B5368] transition-colors hover:border-[#8A4A7B]/50 hover:text-[#4C1E44] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#8A4A7B]/40 bg-[#F6E4E6] p-5 text-sm text-[#4C1E44]"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-4 py-1.5 text-xs font-semibold text-[#4C1E44] hover:bg-[#F7E6E7]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#8A4A7B]" />
            Retry
          </button>
        </div>
      )}

      {/* Top Summary KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 animate-fade-up-delay-1">
        <div className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(76,30,68,0.2)] space-y-2 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A4A7B]">
              Recorded Cycles
            </span>
            <CalendarHeart className="h-4 w-4 text-[#8A4A7B]" />
          </div>
          <p className="font-display text-3xl font-bold tabular-nums text-[#4C1E44]">
            {loading ? "—" : cycleSummary?.recordedCyclesInMonth ?? 0}
          </p>
          <p className="text-xs text-[#6B5368]">
            In {selectedMonthLabel} (
            {cycleSummary?.totalRecordedCycles ?? 0} total recorded)
          </p>
        </div>

        <div className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(76,30,68,0.2)] space-y-2 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A4A7B]">
              Avg Cycle Length
            </span>
            <BarChart3 className="h-4 w-4 text-[#8A4A7B]" />
          </div>
          <p className="font-display text-3xl font-bold tabular-nums text-[#4C1E44]">
            {loading
              ? "—"
              : cycleSummary?.averageCycleLengthDays !== null &&
                cycleSummary?.averageCycleLengthDays !== undefined
              ? `${cycleSummary.averageCycleLengthDays} d`
              : "Needs data"}
          </p>
          <p className="text-xs text-[#6B5368]">
            {cycleSummary && cycleSummary.validIntervalCountOverall > 0
              ? `Computed average from ${cycleSummary.validIntervalCountOverall} recorded interval${
                  cycleSummary.validIntervalCountOverall === 1 ? "" : "s"
                }`
              : "Requires 2+ consecutive recorded starts (15–90 days apart)"}
          </p>
        </div>

        <div className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(76,30,68,0.2)] space-y-2 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A4A7B]">
              Symptom Logs
            </span>
            <ClipboardList className="h-4 w-4 text-[#8A4A7B]" />
          </div>
          <p className="font-display text-3xl font-bold tabular-nums text-[#4C1E44]">
            {loading ? "—" : symptomSummary?.totalEntriesInMonth ?? 0}
          </p>
          <p className="text-xs text-[#6B5368]">
            {symptomSummary?.totalSymptomTagsInMonth ?? 0} symptom tag
            {(symptomSummary?.totalSymptomTagsInMonth ?? 0) === 1
              ? ""
              : "s"}{" "}
            recorded in {selectedMonthLabel}
          </p>
        </div>

        <div className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(76,30,68,0.2)] space-y-2 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B5368]">
              Top Symptom
            </span>
            <NotebookPen className="h-4 w-4 text-[#8A4A7B]" />
          </div>
          <p className="line-clamp-2 font-display text-xl font-bold leading-snug text-[#4C1E44]">
            {loading ? "—" : topSymptomsText}
          </p>
          <p className="text-xs text-[#6B5368]">
            {topSymptomCount > 0
              ? `Recorded on ${topSymptomCount} day${
                  topSymptomCount === 1 ? "" : "s"
                } this month`
              : "Log entries to see top symptoms"}
          </p>
        </div>
      </section>

      {loading && !insights ? (
        <div className="flex items-center justify-center gap-3 rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] p-12 text-sm text-[#6B5368] shadow-xs">
          <Loader2 className="h-5 w-5 animate-spin text-[#8A4A7B]" />
          <span>Loading insights for {selectedMonthLabel}...</span>
        </div>
      ) : (
        <>
          {/* Row 1: Monthly Symptom Frequency Chart + Severity Distribution Chart */}
          <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Monthly Symptom Frequency Chart */}
            <div className="space-y-6 rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] p-6 shadow-xs sm:p-7 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E7D3E6] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A4A7B]">
                    Symptom Frequency
                  </p>
                  <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#4C1E44]">
                    Recorded symptoms in {selectedMonthLabel}
                  </h2>
                </div>
                <span className="rounded-full border border-[#E7D3E6] bg-[#F7E6E7] px-3 py-1 text-xs font-semibold text-[#4C1E44]">
                  {symptomSummary?.totalEntriesInMonth ?? 0} day
                  {(symptomSummary?.totalEntriesInMonth ?? 0) === 1
                    ? ""
                    : "s"}{" "}
                  logged
                </span>
              </div>

              {!symptomSummary ||
              symptomSummary.frequencyBySymptom.length === 0 ? (
                <div className="space-y-3 rounded-2xl border border-dashed border-[#E7D3E6] bg-[#FAF4F2] p-6 text-center">
                  <p className="text-sm font-semibold text-[#4C1E44]">
                    No symptoms recorded in {selectedMonthLabel}
                  </p>
                  <p className="mx-auto max-w-md text-xs leading-relaxed text-[#6B5368]">
                    Once you save entries in the Symptom Journal for this
                    month, your frequency chart will appear here based solely
                    on what you logged.
                  </p>
                  <Link
                    href="/femtech/symptoms"
                    className="inline-flex items-center gap-2 rounded-full bg-[#8A4A7B] px-5 py-2.5 text-xs font-semibold text-[#FFFDFE] transition-colors hover:bg-[#4C1E44]"
                  >
                    <NotebookPen className="h-3.5 w-3.5" />
                    Log Symptoms in Journal
                  </Link>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {symptomSummary.frequencyBySymptom.map((item) => {
                    const barWidth =
                      maxSymptomFreq > 0
                        ? Math.max(10, Math.round((item.count / maxSymptomFreq) * 100))
                        : 0;

                    return (
                      <div key={item.symptom} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-[#4C1E44]">
                            {item.symptom}
                          </span>
                          <span className="tabular-nums text-[#6B5368]">
                            {item.count} day{item.count === 1 ? "" : "s"} (
                            {item.percentageOfEntries}%)
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full border border-[#E7D3E6] bg-[#F7E6E7]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#8A4A7B] to-[#4C1E44] transition-all duration-500"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 6-Month Symptom Logging Frequency Bar Chart */}
              {symptomSummary && (
                <div className="space-y-4 border-t border-[#E7D3E6] pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#4C1E44]">
                        6-Month Logging Frequency
                      </p>
                      <p className="text-xs text-[#6B5368]">
                        Days logged per month (click a bar to view that month)
                      </p>
                    </div>
                  </div>

                  <div className="grid h-36 grid-cols-6 items-end gap-2 px-1 pt-4 sm:gap-3">
                    {symptomSummary.monthlyTrend.map((point) => {
                      const heightPct =
                        point.entryCount > 0
                          ? Math.max(
                              18,
                              Math.round(
                                (point.entryCount / maxTrendEntries) * 100
                              )
                            )
                          : 8;

                      return (
                        <button
                          key={point.month}
                          type="button"
                          onClick={() => handleSelectMonth(point.month)}
                          aria-label={`View ${formatYearMonthLong(
                            point.month
                          )}: ${point.entryCount} entries`}
                          className="group flex h-full cursor-pointer flex-col items-center justify-end gap-1.5"
                        >
                          <span
                            className={`text-[11px] font-semibold tabular-nums ${
                              point.isSelectedMonth
                                ? "text-[#8A4A7B]"
                                : "text-[#6B5368] group-hover:text-[#4C1E44]"
                            }`}
                          >
                            {point.entryCount}
                          </span>
                          <div
                            className={`w-full max-w-[34px] rounded-t-xl transition-all duration-300 ${
                              point.entryCount === 0
                                ? "bg-[#F7E6E7]"
                                : point.isSelectedMonth
                                ? "bg-gradient-to-t from-[#8A4A7B] to-[#4C1E44] shadow-sm"
                                : "border border-[#E7D3E6] bg-[#F7DFE3] group-hover:bg-[#8A4A7B]/70"
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                          <span
                            className={`text-[11px] font-medium ${
                              point.isSelectedMonth
                                ? "font-bold text-[#4C1E44]"
                                : "text-[#6B5368]"
                            }`}
                          >
                            {formatYearMonthShort(point.month)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Severity Distribution Chart */}
            <div className="space-y-6 rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] p-6 shadow-xs sm:p-7 lg:col-span-5">
              <div className="border-b border-[#E7D3E6] pb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A4A7B]">
                  Severity Breakdown
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#4C1E44]">
                  Severity Distribution
                </h2>
              </div>

              {totalSeverityEntries === 0 ? (
                <div className="space-y-4 rounded-2xl border border-dashed border-[#E7D3E6] bg-[#FAF4F2] p-6 text-center">
                  <div className="mx-auto flex h-28 w-28 flex-col items-center justify-center rounded-full border-8 border-[#F6E1F0] bg-[#FFFDFC]">
                    <span className="font-display text-xl font-bold text-[#6B5368]">
                      0
                    </span>
                    <span className="text-[11px] text-[#6B5368]">entries</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#6B5368]">
                    Log symptom entries in {selectedMonthLabel} to view how
                    many days were recorded as Mild, Moderate, or Severe.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Donut Ring */}
                  <div className="flex justify-center">
                    <div className="relative flex h-44 w-44 items-center justify-center">
                      <svg
                        viewBox="0 0 112 112"
                        className="h-full w-full -rotate-90"
                        aria-label="Severity distribution chart"
                      >
                        <circle
                          cx="56"
                          cy="56"
                          r={radius}
                          fill="none"
                          stroke="#E7D3E6"
                          strokeWidth="14"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r={radius}
                          fill="none"
                          stroke="#FAF2F9"
                          strokeWidth="11"
                        />
                        {severityArcs.map((arc) =>
                          arc.dashLength > 0 ? (
                            <circle
                              key={arc.severity}
                              cx="56"
                              cy="56"
                              r={radius}
                              fill="none"
                              stroke={SEVERITY_COLORS[arc.severity].stroke}
                              strokeWidth="12"
                              strokeDasharray={`${arc.dashLength} ${circumference}`}
                              strokeDashoffset={arc.dashOffset}
                              className="transition-all duration-700"
                            />
                          ) : null
                        )}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="font-display text-3xl font-bold tabular-nums text-[#4C1E44]">
                          {totalSeverityEntries}
                        </span>
                        <span className="text-xs text-[#6B5368]">
                          {totalSeverityEntries === 1 ? "entry" : "entries"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Legend & Exact Counts */}
                  <div className="space-y-2.5">
                    {symptomSummary?.severityDistribution.map((stat) => (
                      <div
                        key={stat.severity}
                        className="flex items-center justify-between rounded-2xl border border-[#E7D3E6] bg-[#FAF4F2] px-4 py-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-3 w-3 rounded-full ${
                              SEVERITY_COLORS[stat.severity].dot
                            }`}
                          />
                          <span className="text-sm font-semibold text-[#4C1E44]">
                            {stat.severity}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium tabular-nums text-[#6B5368]">
                            {stat.count} day{stat.count === 1 ? "" : "s"}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                              SEVERITY_COLORS[stat.severity].pill
                            }`}
                          >
                            {stat.percentage}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Row 2: Monthly Cycle Summary + Month-over-Month Symptom Comparison */}
          <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Recorded Period Dates in Selected Month */}
            <div className="space-y-5 rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] p-6 shadow-xs sm:p-7 lg:col-span-6">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E7D3E6] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A4A7B]">
                    Cycle Summary
                  </p>
                  <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#4C1E44]">
                    Period dates in {selectedMonthLabel}
                  </h2>
                </div>
                {cycleSummary?.averagePeriodDurationInMonthDays !== null &&
                  cycleSummary?.averagePeriodDurationInMonthDays !==
                    undefined && (
                    <span className="rounded-full border border-[#E7D3E6] bg-[#F7E6E7] px-3 py-1 text-xs font-semibold text-[#4C1E44]">
                      Avg period:{" "}
                      {cycleSummary.averagePeriodDurationInMonthDays} days
                    </span>
                  )}
              </div>

              {!cycleSummary || cycleSummary.periodsInMonth.length === 0 ? (
                <div className="space-y-3 rounded-2xl border border-dashed border-[#E7D3E6] bg-[#FAF4F2] p-6 text-center">
                  <p className="text-sm font-semibold text-[#4C1E44]">
                    No period dates recorded for {selectedMonthLabel}
                  </p>
                  <p className="text-xs leading-relaxed text-[#6B5368]">
                    Add period start and end dates in the Cycle Calendar to
                    see your monthly cycle records and intervals here.
                  </p>
                  <Link
                    href="/femtech/calendar"
                    className="inline-flex items-center gap-2 rounded-full bg-[#8A4A7B] px-5 py-2.5 text-xs font-semibold text-[#FFFDFE] transition-colors hover:bg-[#4C1E44]"
                  >
                    <CalendarHeart className="h-3.5 w-3.5" />
                    Open Cycle Calendar
                  </Link>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <ul className="space-y-3">
                    {cycleSummary.periodsInMonth.map((period) => (
                      <li
                        key={period.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7D3E6] bg-[#F6E4E6]/45 p-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#4C1E44]">
                            {formatReadableDate(period.startDate)} –{" "}
                            {formatReadableDate(period.endDate)}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6B5368]">
                            Recorded period duration:{" "}
                            <strong className="text-[#4C1E44]">
                              {period.periodDurationDays} day
                              {period.periodDurationDays === 1 ? "" : "s"}
                            </strong>
                          </p>
                        </div>
                        <span className="rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-3 py-1 text-[11px] font-semibold text-[#4C1E44]">
                          {period.startsInSelectedMonth
                            ? "Started this month"
                            : "Continued from prior month"}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {cycleSummary.recordedCycleLengthsInMonth.length > 0 && (
                    <div className="space-y-1 rounded-2xl border border-[#E7D3E6] bg-[#F7E6E7] p-4 text-xs text-[#4C1E44] sm:text-sm">
                      <p className="font-semibold text-[#8A4A7B]">
                        Recorded cycle length(s) connected to{" "}
                        {selectedMonthLabel}:
                      </p>
                      <p>
                        {cycleSummary.recordedCycleLengthsInMonth
                          .map((len) => `${len} days`)
                          .join(", ")}{" "}
                        (measured between consecutive recorded start dates)
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Month-over-Month Symptom Changes */}
            <div className="space-y-5 rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] p-6 shadow-xs sm:p-7 lg:col-span-6">
              <div className="border-b border-[#E7D3E6] pb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A4A7B]">
                  Month-to-Month Comparison
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#4C1E44]">
                  {selectedMonthLabel} vs. {previousMonthLabel}
                </h2>
              </div>

              {!symptomSummary ||
              !symptomSummary.monthComparison.hasEnoughData ? (
                <div className="space-y-2 rounded-2xl border border-dashed border-[#E7D3E6] bg-[#FAF4F2] p-6 text-center">
                  <p className="text-sm font-semibold text-[#4C1E44]">
                    Not enough data for a monthly comparison yet
                  </p>
                  <p className="text-xs leading-relaxed text-[#6B5368]">
                    {symptomSummary?.monthComparison.currentEntryCount === 0 &&
                    symptomSummary?.monthComparison.previousEntryCount === 0
                      ? `Record symptoms in both ${previousMonthLabel} and ${selectedMonthLabel} to compare logged days.`
                      : symptomSummary?.monthComparison.currentEntryCount === 0
                      ? `You logged ${symptomSummary?.monthComparison.previousEntryCount} day(s) in ${previousMonthLabel}, but none yet in ${selectedMonthLabel}.`
                      : `You logged ${symptomSummary?.monthComparison.currentEntryCount} day(s) in ${selectedMonthLabel}, with no entries recorded in ${previousMonthLabel}.`}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7D3E6] bg-[#F7E6E7]/70 p-4">
                    <div>
                      <p className="text-xs font-medium text-[#6B5368]">
                        Total logged days comparison
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#4C1E44]">
                        {symptomSummary.monthComparison.currentEntryCount}{" "}
                        day(s) in {selectedMonthLabel} vs.{" "}
                        {symptomSummary.monthComparison.previousEntryCount}{" "}
                        day(s) in {previousMonthLabel}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-3 py-1 text-xs font-semibold tabular-nums text-[#4C1E44]">
                      {symptomSummary.monthComparison.entryCountDelta > 0 ? (
                        <>
                          <TrendingUp className="h-3.5 w-3.5 text-[#8A4A7B]" />+
                          {symptomSummary.monthComparison.entryCountDelta}
                        </>
                      ) : symptomSummary.monthComparison.entryCountDelta < 0 ? (
                        <>
                          <TrendingDown className="h-3.5 w-3.5 text-[#8A4A7B]" />
                          {symptomSummary.monthComparison.entryCountDelta}
                        </>
                      ) : (
                        <>
                          <Minus className="h-3.5 w-3.5 text-[#6B5368]" />
                          No change
                        </>
                      )}
                    </span>
                  </div>

                  <ul className="space-y-2.5">
                    {symptomSummary.monthComparison.categoryChanges.map(
                      (change) => (
                        <li
                          key={change.symptom}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E7D3E6] bg-[#FAF4F2]/75 px-4 py-2.5 text-xs sm:text-sm"
                        >
                          <span className="font-semibold text-[#4C1E44]">
                            {change.symptom}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="tabular-nums text-[#6B5368]">
                              {change.previousCount} → {change.currentCount}{" "}
                              day{change.currentCount === 1 ? "" : "s"}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                                change.delta > 0
                                  ? "border-[#8A4A7B]/40 bg-[#F7DFE3]/75 text-[#4C1E44]"
                                  : change.delta < 0
                                  ? "border-[#E7D3E6] bg-[#F7E6E7] text-[#4C1E44]"
                                  : "border-[#E7D3E6] bg-[#FFFDFC] text-[#6B5368]"
                              }`}
                            >
                              {change.delta > 0
                                ? `+${change.delta}`
                                : change.delta === 0
                                ? "Same"
                                : change.delta}
                            </span>
                          </div>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}
            </div>
          </section>

          {/* Row 3: Cycle History Visualization */}
          <section className="space-y-6 rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7D3E6] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A4A7B]">
                  Cycle History Visualization
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#4C1E44]">
                  Recorded cycle timeline &amp; lengths
                </h2>
                <p className="mt-1 text-xs text-[#6B5368] sm:text-sm">
                  Shows recorded period duration (rose bars) and exact days
                  between consecutive recorded period start dates.
                </p>
              </div>

              {cycleSummary &&
                cycleSummary.averageCycleLengthDays !== null && (
                  <div className="rounded-2xl border border-[#E7D3E6] bg-[#F7E6E7] px-4 py-2 text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A4A7B]">
                      Computed Average (Recorded)
                    </p>
                    <p className="font-display text-xl font-bold text-[#4C1E44]">
                      {cycleSummary.averageCycleLengthDays} days
                    </p>
                  </div>
                )}
            </div>

            {!cycleSummary || cycleSummary.cycleHistory.length === 0 ? (
              <div className="space-y-3 rounded-2xl border border-dashed border-[#E7D3E6] bg-[#FAF4F2] p-6 text-center">
                <p className="text-sm font-semibold text-[#4C1E44]">
                  No cycle history recorded yet
                </p>
                <p className="mx-auto max-w-md text-xs leading-relaxed text-[#6B5368]">
                  Start recording period dates in your Cycle Calendar to build
                  a personal cycle history timeline.
                </p>
                <Link
                  href="/femtech/calendar"
                  className="inline-flex items-center gap-2 rounded-full bg-[#8A4A7B] px-5 py-2.5 text-xs font-semibold text-[#FFFDFE] transition-colors hover:bg-[#4C1E44]"
                >
                  <CalendarHeart className="h-3.5 w-3.5" />
                  Go to Cycle Calendar
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {cycleSummary.cycleHistory.map((item) => {
                  const maxDisplayDays = 45;
                  const periodWidthPct = Math.min(
                    100,
                    Math.max(10, Math.round((item.periodDurationDays / 12) * 100))
                  );
                  const cycleWidthPct =
                    item.cycleLengthDays !== null
                      ? Math.min(
                          100,
                          Math.max(
                            16,
                            Math.round(
                              (item.cycleLengthDays / maxDisplayDays) * 100
                            )
                          )
                        )
                      : 0;

                  return (
                    <div
                      key={item.id}
                      className={`space-y-3 rounded-2xl border p-4 transition-colors sm:p-5 ${
                        item.touchesSelectedMonth
                          ? "border-[#8A4A7B] bg-[#F6E4E6]/45"
                          : "border-[#E7D3E6] bg-[#FAF4F2]/75"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#4C1E44]">
                            Started {formatReadableDate(item.fromStartDate)}
                            {item.touchesSelectedMonth && (
                              <span className="ml-2 rounded-full bg-[#8A4A7B] px-2.5 py-0.5 align-middle text-[10px] font-semibold text-[#FFFDFE]">
                                {selectedMonthLabel}
                              </span>
                            )}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6B5368]">
                            Recorded period:{" "}
                            <strong className="text-[#4C1E44]">
                              {item.periodDurationDays} day
                              {item.periodDurationDays === 1 ? "" : "s"}
                            </strong>
                            {item.cycleLengthDays !== null
                              ? ` · ${item.cycleLengthDays} days until next recorded start (${formatReadableDate(
                                  item.toStartDate
                                )})`
                              : ` · Ended ${formatReadableDate(
                                  item.toStartDate
                                )} (latest recorded period)`}
                          </p>
                        </div>

                        {item.cycleLengthDays !== null && (
                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-semibold tabular-nums ${
                              item.includedInAverage
                                ? "border-[#E7D3E6] bg-[#F7E6E7] text-[#4C1E44]"
                                : "border-[#E7D3E6] bg-[#FFFDFC] text-[#6B5368]"
                            }`}
                          >
                            {item.cycleLengthDays} day interval
                            {!item.includedInAverage && " (gap > 90d excluded)"}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-3 text-[11px] text-[#6B5368]">
                          <span className="w-28 shrink-0">Period length</span>
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-[#E7D3E6] bg-[#FFFDFC]">
                            <div
                              className="h-full rounded-full bg-[#8A4A7B]"
                              style={{ width: `${periodWidthPct}%` }}
                            />
                          </div>
                          <span className="w-14 text-right font-semibold tabular-nums text-[#4C1E44]">
                            {item.periodDurationDays} d
                          </span>
                        </div>

                        {item.cycleLengthDays !== null && (
                          <div className="flex items-center gap-3 text-[11px] text-[#6B5368]">
                            <span className="w-28 shrink-0">
                              Cycle interval
                            </span>
                            <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-[#E7D3E6] bg-[#FFFDFC]">
                              <div
                                className={`h-full rounded-full ${
                                  item.includedInAverage
                                    ? "bg-[#4C1E44]"
                                    : "bg-[#6B5368]"
                                }`}
                                style={{ width: `${cycleWidthPct}%` }}
                              />
                            </div>
                            <span className="w-14 text-right font-semibold tabular-nums text-[#4C1E44]">
                              {item.cycleLengthDays} d
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {cycleSummary.totalRecordedCycles === 1 && (
                  <p className="rounded-2xl border border-[#E7D3E6] bg-[#F7E6E7]/65 p-4 text-xs leading-relaxed text-[#6B5368]">
                    You currently have <strong className="text-[#4C1E44]">1</strong> recorded period in
                    your Cycle Calendar. Cycle length and average cycle length
                    appear once you record at least <strong className="text-[#4C1E44]">2</strong>{" "}
                    consecutive period start dates within 15–90 days.
                  </p>
                )}

                {cycleSummary.excludedGapCountOverall > 0 && (
                  <p className="rounded-2xl border border-[#E7D3E6] bg-[#F7E6E7]/65 p-4 text-xs leading-relaxed text-[#6B5368]">
                    Note: {cycleSummary.excludedGapCountOverall} interval(s)
                    outside 15–90 days (for example, unlogged months between
                    entries) are shown for transparency and excluded from the
                    computed average cycle length.
                  </p>
                )}
              </div>
            )}
          </section>
        </>
      )}

      {/* Accuracy & Medical Boundaries Notice */}
      <section className="rounded-2xl border border-[#E7D3E6] bg-[#F5ECEA] p-5 sm:p-6">
        <p className="text-xs leading-6 text-[#4C1E44] sm:text-sm">
          <strong>Report Accuracy &amp; Medical Notice:</strong> Monthly
          Insights displays counts and simple averages calculated strictly
          from the dates and symptoms you recorded—missing months or dates are
          never estimated or filled in. CyclHer does not measure hormone
          levels, predict ovulation or fertile windows, or diagnose medical
          conditions.
        </p>
      </section>
    </div>
  );
}
