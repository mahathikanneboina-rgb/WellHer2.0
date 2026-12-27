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
    stroke: "#45a379",
    dot: "bg-sage",
    pill: "border-sage-border bg-sage-soft text-sage-dark",
  },
  Moderate: {
    stroke: "#c45c92",
    dot: "bg-berry",
    pill: "border-berry-border bg-berry-soft text-berry-dark",
  },
  Severe: {
    stroke: "#32123b",
    dot: "bg-ink",
    pill: "border-ink bg-ink text-white",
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
      <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="h-10 w-40 rounded-full bg-berry-soft animate-pulse" />
          <div className="h-24 w-2/3 rounded-3xl bg-surface border border-line animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="h-28 rounded-3xl bg-surface border border-berry-border animate-pulse" />
            <div className="h-28 rounded-3xl bg-surface border border-berry-border animate-pulse" />
            <div className="h-28 rounded-3xl bg-surface border border-berry-border animate-pulse" />
            <div className="h-28 rounded-3xl bg-surface border border-berry-border animate-pulse" />
          </div>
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
    <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 sm:py-10 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Top Breadcrumbs & Header */}
        <section className="space-y-4 animate-fade-up">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/femtech"
              className="inline-flex items-center gap-2 rounded-full border border-berry-border bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-berry-dark shadow-xs hover:bg-berry-soft transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to CyclHer
            </Link>

            <Link
              href="/femtech/calendar"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-ink-muted shadow-xs hover:border-berry-border hover:text-berry-dark transition-colors"
            >
              Cycle Calendar
            </Link>

            <Link
              href="/femtech/symptoms"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-ink-muted shadow-xs hover:border-berry-border hover:text-berry-dark transition-colors"
            >
              Symptom Journal
            </Link>

            <Link
              href="/femtech/hormones"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-ink-muted shadow-xs hover:border-berry-border hover:text-berry-dark transition-colors"
            >
              Hormone Awareness
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-berry">
                WELLHER / FEMTECH / MONTHLY INSIGHTS
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
                Monthly <span className="text-berry">Insights</span>
              </h1>
              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-ink-muted">
                Review summaries and visual reports generated strictly from your
                saved Cycle Calendar and Symptom Journal entries.
              </p>
            </div>

            {/* Month Navigation Controls */}
            <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-berry-border bg-surface p-2 shadow-card self-start lg:self-auto">
              <button
                type="button"
                onClick={() =>
                  handleSelectMonth(shiftYearMonth(selectedMonth, -1))
                }
                aria-label="Previous month"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-berry-border bg-cream text-ink hover:bg-berry-soft hover:text-berry-dark transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="px-2 sm:px-3 min-w-[140px] text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-berry">
                  Selected Month
                </p>
                <p className="font-display text-base sm:text-lg font-semibold text-ink">
                  {selectedMonthLabel}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleSelectMonth(shiftYearMonth(selectedMonth, 1))
                }
                aria-label="Next month"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-berry-border bg-cream text-ink hover:bg-berry-soft hover:text-berry-dark transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => handleSelectMonth(currentMonthIso)}
                disabled={isViewingCurrentMonth}
                className={`min-h-[38px] rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  isViewingCurrentMonth
                    ? "border-sage-border bg-sage-soft text-sage-dark cursor-default"
                    : "border-sage-border bg-surface text-sage-dark hover:bg-sage hover:text-white cursor-pointer"
                }`}
              >
                Current Month
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                aria-label="Refresh monthly insights"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-strong bg-cream text-ink-muted hover:border-berry-border hover:text-berry-dark disabled:opacity-60 transition-colors cursor-pointer"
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
            className="rounded-3xl border border-blush-border bg-blush-soft p-5 flex flex-wrap items-center justify-between gap-3 text-sm text-blush-dark"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 rounded-full border border-blush-border bg-surface px-4 py-1.5 text-xs font-semibold text-blush-dark hover:bg-blush-soft cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Top Summary KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-up-delay-1">
          <div className="rounded-3xl border border-berry-border bg-surface p-5 shadow-card card-lift space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-berry">
                Recorded Cycles
              </span>
              <CalendarHeart className="h-4 w-4 text-berry" />
            </div>
            <p className="font-display text-3xl font-bold text-ink tabular-nums">
              {loading ? "—" : cycleSummary?.recordedCyclesInMonth ?? 0}
            </p>
            <p className="text-xs text-ink-muted">
              In {selectedMonthLabel} (
              {cycleSummary?.totalRecordedCycles ?? 0} total recorded)
            </p>
          </div>

          <div className="rounded-3xl border border-sage-border bg-surface p-5 shadow-card card-lift space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-sage-dark">
                Avg Cycle Length
              </span>
              <BarChart3 className="h-4 w-4 text-sage-dark" />
            </div>
            <p className="font-display text-3xl font-bold text-ink tabular-nums">
              {loading
                ? "—"
                : cycleSummary?.averageCycleLengthDays !== null &&
                  cycleSummary?.averageCycleLengthDays !== undefined
                ? `${cycleSummary.averageCycleLengthDays} d`
                : "Needs data"}
            </p>
            <p className="text-xs text-ink-muted">
              {cycleSummary && cycleSummary.validIntervalCountOverall > 0
                ? `Computed average from ${cycleSummary.validIntervalCountOverall} recorded interval${
                    cycleSummary.validIntervalCountOverall === 1 ? "" : "s"
                  }`
                : "Requires 2+ consecutive recorded starts (15–90 days apart)"}
            </p>
          </div>

          <div className="rounded-3xl border border-berry-border bg-surface p-5 shadow-card card-lift space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-berry">
                Symptom Logs
              </span>
              <ClipboardList className="h-4 w-4 text-berry" />
            </div>
            <p className="font-display text-3xl font-bold text-ink tabular-nums">
              {loading ? "—" : symptomSummary?.totalEntriesInMonth ?? 0}
            </p>
            <p className="text-xs text-ink-muted">
              {symptomSummary?.totalSymptomTagsInMonth ?? 0} symptom tag
              {(symptomSummary?.totalSymptomTagsInMonth ?? 0) === 1
                ? ""
                : "s"}{" "}
              recorded in {selectedMonthLabel}
            </p>
          </div>

          <div className="rounded-3xl border border-line-strong bg-surface p-5 shadow-card card-lift space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Top Symptom
              </span>
              <NotebookPen className="h-4 w-4 text-ink-muted" />
            </div>
            <p className="font-display text-xl font-bold text-ink leading-snug line-clamp-2">
              {loading ? "—" : topSymptomsText}
            </p>
            <p className="text-xs text-ink-muted">
              {topSymptomCount > 0
                ? `Recorded on ${topSymptomCount} day${
                    topSymptomCount === 1 ? "" : "s"
                  } this month`
                : "Log entries to see top symptoms"}
            </p>
          </div>
        </section>

        {loading && !insights ? (
          <div className="rounded-[2rem] border border-berry-border bg-surface p-12 flex items-center justify-center gap-3 text-sm text-ink-muted shadow-card">
            <Loader2 className="h-5 w-5 animate-spin text-berry" />
            <span>Loading insights for {selectedMonthLabel}...</span>
          </div>
        ) : (
          <>
            {/* Row 1: Monthly Symptom Frequency Chart + Severity Distribution Chart */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Monthly Symptom Frequency Chart */}
              <div className="lg:col-span-7 rounded-[2rem] border border-berry-border bg-surface p-6 sm:p-7 shadow-card space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-line">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                      Symptom Frequency
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                      Recorded symptoms in {selectedMonthLabel}
                    </h2>
                  </div>
                  <span className="rounded-full bg-berry-soft border border-berry-border px-3 py-1 text-xs font-semibold text-berry-dark">
                    {symptomSummary?.totalEntriesInMonth ?? 0} day
                    {(symptomSummary?.totalEntriesInMonth ?? 0) === 1
                      ? ""
                      : "s"}{" "}
                    logged
                  </span>
                </div>

                {!symptomSummary ||
                symptomSummary.frequencyBySymptom.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-berry-border bg-cream/60 p-6 text-center space-y-3">
                    <p className="text-sm font-semibold text-ink">
                      No symptoms recorded in {selectedMonthLabel}
                    </p>
                    <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
                      Once you save entries in the Symptom Journal for this
                      month, your frequency chart will appear here based solely
                      on what you logged.
                    </p>
                    <Link
                      href="/femtech/symptoms"
                      className="inline-flex items-center gap-2 rounded-full bg-berry px-5 py-2.5 text-xs font-semibold text-white hover:bg-berry-dark transition-colors"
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
                            <span className="font-semibold text-ink">
                              {item.symptom}
                            </span>
                            <span className="text-ink-muted tabular-nums">
                              {item.count} day{item.count === 1 ? "" : "s"} (
                              {item.percentageOfEntries}%)
                            </span>
                          </div>
                          <div className="h-3 w-full rounded-full bg-cream-soft overflow-hidden border border-line">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-berry to-ink transition-all duration-500"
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
                  <div className="pt-5 border-t border-line space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                          6-Month Logging Frequency
                        </p>
                        <p className="text-xs text-ink-soft">
                          Days logged per month (click a bar to view that month)
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-36 pt-4 px-1">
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
                            className="group flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer"
                          >
                            <span
                              className={`text-[11px] font-semibold tabular-nums ${
                                point.isSelectedMonth
                                  ? "text-berry-dark"
                                  : "text-ink-soft group-hover:text-ink"
                              }`}
                            >
                              {point.entryCount}
                            </span>
                            <div
                              className={`w-full max-w-[34px] rounded-t-xl transition-all duration-300 ${
                                point.entryCount === 0
                                  ? "bg-line/70"
                                  : point.isSelectedMonth
                                  ? "bg-gradient-to-t from-berry to-berry-dark shadow-sm"
                                  : "bg-berry-soft border border-berry-border group-hover:bg-berry/60"
                              }`}
                              style={{ height: `${heightPct}%` }}
                            />
                            <span
                              className={`text-[11px] font-medium ${
                                point.isSelectedMonth
                                  ? "font-bold text-berry-dark"
                                  : "text-ink-soft"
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
              <div className="lg:col-span-5 rounded-[2rem] border border-berry-border bg-surface p-6 sm:p-7 shadow-card space-y-6">
                <div className="pb-4 border-b border-line">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                    Severity Breakdown
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                    Severity Distribution
                  </h2>
                </div>

                {totalSeverityEntries === 0 ? (
                  <div className="rounded-2xl border border-dashed border-berry-border bg-cream/60 p-6 text-center space-y-4">
                    <div className="mx-auto h-28 w-28 rounded-full border-8 border-line bg-surface flex flex-col items-center justify-center">
                      <span className="font-display text-xl font-bold text-ink-soft">
                        0
                      </span>
                      <span className="text-[11px] text-ink-soft">entries</span>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      Log symptom entries in {selectedMonthLabel} to view how
                      many days were recorded as Mild, Moderate, or Severe.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Donut Ring */}
                    <div className="flex justify-center">
                      <div className="relative h-44 w-44 flex items-center justify-center">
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
                            stroke="#f0dde8"
                            strokeWidth="12"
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
                          <span className="font-display text-3xl font-bold text-ink tabular-nums">
                            {totalSeverityEntries}
                          </span>
                          <span className="text-xs text-ink-muted">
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
                          className="flex items-center justify-between rounded-2xl border border-line bg-cream/55 px-4 py-3"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`h-3 w-3 rounded-full ${
                                SEVERITY_COLORS[stat.severity].dot
                              }`}
                            />
                            <span className="text-sm font-semibold text-ink">
                              {stat.severity}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-ink-muted tabular-nums">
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
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Recorded Period Dates in Selected Month */}
              <div className="lg:col-span-6 rounded-[2rem] border border-berry-border bg-surface p-6 sm:p-7 shadow-card space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-line">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                      Cycle Summary
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                      Period dates in {selectedMonthLabel}
                    </h2>
                  </div>
                  {cycleSummary?.averagePeriodDurationInMonthDays !== null &&
                    cycleSummary?.averagePeriodDurationInMonthDays !==
                      undefined && (
                      <span className="rounded-full border border-sage-border bg-sage-soft px-3 py-1 text-xs font-semibold text-sage-dark">
                        Avg period:{" "}
                        {cycleSummary.averagePeriodDurationInMonthDays} days
                      </span>
                    )}
                </div>

                {!cycleSummary || cycleSummary.periodsInMonth.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-berry-border bg-cream/60 p-6 text-center space-y-3">
                    <p className="text-sm font-semibold text-ink">
                      No period dates recorded for {selectedMonthLabel}
                    </p>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      Add period start and end dates in the Cycle Calendar to
                      see your monthly cycle records and intervals here.
                    </p>
                    <Link
                      href="/femtech/calendar"
                      className="inline-flex items-center gap-2 rounded-full bg-berry px-5 py-2.5 text-xs font-semibold text-white hover:bg-berry-dark transition-colors"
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
                          className="rounded-2xl border border-berry-border bg-berry-soft/45 p-4 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              {formatReadableDate(period.startDate)} –{" "}
                              {formatReadableDate(period.endDate)}
                            </p>
                            <p className="text-xs text-ink-muted mt-0.5">
                              Recorded period duration:{" "}
                              <strong>
                                {period.periodDurationDays} day
                                {period.periodDurationDays === 1 ? "" : "s"}
                              </strong>
                            </p>
                          </div>
                          <span className="rounded-full border border-berry-border bg-surface px-3 py-1 text-[11px] font-semibold text-berry-dark">
                            {period.startsInSelectedMonth
                              ? "Started this month"
                              : "Continued from prior month"}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {cycleSummary.recordedCycleLengthsInMonth.length > 0 && (
                      <div className="rounded-2xl border border-sage-border bg-sage-soft/55 p-4 text-xs sm:text-sm text-ink space-y-1">
                        <p className="font-semibold text-sage-dark">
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
              <div className="lg:col-span-6 rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-5">
                <div className="pb-4 border-b border-line">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                    Month-to-Month Comparison
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                    {selectedMonthLabel} vs. {previousMonthLabel}
                  </h2>
                </div>

                {!symptomSummary ||
                !symptomSummary.monthComparison.hasEnoughData ? (
                  <div className="rounded-2xl border border-dashed border-line-strong bg-cream/60 p-6 text-center space-y-2">
                    <p className="text-sm font-semibold text-ink">
                      Not enough data for a monthly comparison yet
                    </p>
                    <p className="text-xs text-ink-muted leading-relaxed">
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
                    <div className="rounded-2xl border border-berry-border bg-cream-soft/75 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-ink-soft">
                          Total logged days comparison
                        </p>
                        <p className="text-sm font-semibold text-ink mt-0.5">
                          {symptomSummary.monthComparison.currentEntryCount}{" "}
                          day(s) in {selectedMonthLabel} vs.{" "}
                          {symptomSummary.monthComparison.previousEntryCount}{" "}
                          day(s) in {previousMonthLabel}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-berry-border bg-surface px-3 py-1 text-xs font-semibold text-berry-dark tabular-nums">
                        {symptomSummary.monthComparison.entryCountDelta > 0 ? (
                          <>
                            <TrendingUp className="h-3.5 w-3.5" />+
                            {symptomSummary.monthComparison.entryCountDelta}
                          </>
                        ) : symptomSummary.monthComparison.entryCountDelta < 0 ? (
                          <>
                            <TrendingDown className="h-3.5 w-3.5" />
                            {symptomSummary.monthComparison.entryCountDelta}
                          </>
                        ) : (
                          <>
                            <Minus className="h-3.5 w-3.5" />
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
                            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-cream/45 px-4 py-2.5 text-xs sm:text-sm"
                          >
                            <span className="font-semibold text-ink">
                              {change.symptom}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="text-ink-muted tabular-nums">
                                {change.previousCount} → {change.currentCount}{" "}
                                day{change.currentCount === 1 ? "" : "s"}
                              </span>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                                  change.delta > 0
                                    ? "border-berry-border bg-berry-soft text-berry-dark"
                                    : change.delta < 0
                                    ? "border-sage-border bg-sage-soft text-sage-dark"
                                    : "border-line-strong bg-surface text-ink-soft"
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
            <section className="rounded-[2rem] border border-berry-border bg-surface p-6 sm:p-8 shadow-card space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-line">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                    Cycle History Visualization
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                    Recorded cycle timeline &amp; lengths
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-muted mt-1">
                    Shows recorded period duration (berry bars) and exact days
                    between consecutive recorded period start dates.
                  </p>
                </div>

                {cycleSummary &&
                  cycleSummary.averageCycleLengthDays !== null && (
                    <div className="rounded-2xl border border-sage-border bg-sage-soft px-4 py-2 text-right">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-sage-dark">
                        Computed Average (Recorded)
                      </p>
                      <p className="font-display text-xl font-bold text-ink">
                        {cycleSummary.averageCycleLengthDays} days
                      </p>
                    </div>
                  )}
              </div>

              {!cycleSummary || cycleSummary.cycleHistory.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-berry-border bg-cream/60 p-6 text-center space-y-3">
                  <p className="text-sm font-semibold text-ink">
                    No cycle history recorded yet
                  </p>
                  <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
                    Start recording period dates in your Cycle Calendar to build
                    a personal cycle history timeline.
                  </p>
                  <Link
                    href="/femtech/calendar"
                    className="inline-flex items-center gap-2 rounded-full bg-berry px-5 py-2.5 text-xs font-semibold text-white hover:bg-berry-dark transition-colors"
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
                        className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition-colors ${
                          item.touchesSelectedMonth
                            ? "border-berry bg-berry-soft/45"
                            : "border-line bg-cream/45"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              Started {formatReadableDate(item.fromStartDate)}
                              {item.touchesSelectedMonth && (
                                <span className="ml-2 rounded-full bg-berry px-2.5 py-0.5 text-[10px] font-semibold text-white align-middle">
                                  {selectedMonthLabel}
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-ink-muted mt-0.5">
                              Recorded period:{" "}
                              <strong>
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
                                  ? "border-sage-border bg-sage-soft text-sage-dark"
                                  : "border-line-strong bg-surface text-ink-muted"
                              }`}
                            >
                              {item.cycleLengthDays} day interval
                              {!item.includedInAverage && " (gap > 90d excluded)"}
                            </span>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-3 text-[11px] text-ink-muted">
                            <span className="w-28 shrink-0">Period length</span>
                            <div className="flex-1 h-2.5 rounded-full bg-surface border border-line overflow-hidden">
                              <div
                                className="h-full rounded-full bg-berry"
                                style={{ width: `${periodWidthPct}%` }}
                              />
                            </div>
                            <span className="w-14 text-right font-semibold text-ink tabular-nums">
                              {item.periodDurationDays} d
                            </span>
                          </div>

                          {item.cycleLengthDays !== null && (
                            <div className="flex items-center gap-3 text-[11px] text-ink-muted">
                              <span className="w-28 shrink-0">
                                Cycle interval
                              </span>
                              <div className="flex-1 h-2.5 rounded-full bg-surface border border-line overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    item.includedInAverage
                                      ? "bg-sage"
                                      : "bg-ink-soft"
                                  }`}
                                  style={{ width: `${cycleWidthPct}%` }}
                                />
                              </div>
                              <span className="w-14 text-right font-semibold text-ink tabular-nums">
                                {item.cycleLengthDays} d
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {cycleSummary.totalRecordedCycles === 1 && (
                    <p className="rounded-2xl border border-line bg-cream-soft/75 p-4 text-xs text-ink-muted leading-relaxed">
                      You currently have <strong>1</strong> recorded period in
                      your Cycle Calendar. Cycle length and average cycle length
                      appear once you record at least <strong>2</strong>{" "}
                      consecutive period start dates within 15–90 days.
                    </p>
                  )}

                  {cycleSummary.excludedGapCountOverall > 0 && (
                    <p className="rounded-2xl border border-line bg-cream-soft/75 p-4 text-xs text-ink-muted leading-relaxed">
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
        <section className="rounded-2xl border border-berry-border bg-berry-soft p-5 sm:p-6">
          <p className="text-xs sm:text-sm leading-6 text-ink">
            <strong>Report Accuracy &amp; Medical Notice:</strong> Monthly
            Insights displays counts and simple averages calculated strictly
            from the dates and symptoms you recorded—missing months or dates are
            never estimated or filled in. CyclHer does not measure hormone
            levels, predict ovulation or fertile windows, or diagnose medical
            conditions.
          </p>
        </section>
      </div>
    </div>
  );
}
