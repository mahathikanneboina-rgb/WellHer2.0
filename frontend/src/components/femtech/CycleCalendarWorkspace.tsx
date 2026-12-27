"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import {
  ArrowLeft,
  CalendarDays,
  CalendarHeart,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { ApiResponse } from "@/types/api";
import type {
  CyclePeriodEntry,
  CycleRecordDeleteData,
  CycleRecordItemData,
  CycleRecordsListData,
} from "@/types/femtech";
import {
  buildMonthGrid,
  formatMonthYear,
  formatReadableDate,
  getDaysInclusive,
  getLocalTodayIso,
  parseIsoDate,
  shiftMonth,
  validatePeriodDates,
} from "./cycleCalendarUtils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const EMPTY_SUBSCRIBE = () => () => {};

type DaySavedRole = "none" | "single" | "start" | "middle" | "end";
type DayDraftRole = "none" | "single" | "start" | "middle" | "end";

function getRangeRole(
  iso: string,
  startIso: string,
  endIso: string
): "none" | "single" | "start" | "middle" | "end" {
  if (!startIso) return "none";
  if (!endIso || endIso < startIso) {
    return iso === startIso ? "single" : "none";
  }
  if (startIso === endIso) {
    return iso === startIso ? "single" : "none";
  }
  if (iso === startIso) return "start";
  if (iso === endIso) return "end";
  if (iso > startIso && iso < endIso) return "middle";
  return "none";
}

function getSavedRoleForDate(
  iso: string,
  entries: CyclePeriodEntry[],
  editingId: string | null
): { role: DaySavedRole; entry: CyclePeriodEntry | null } {
  for (const entry of entries) {
    if (entry.id === editingId) continue;
    const role = getRangeRole(iso, entry.startDate, entry.endDate);
    if (role !== "none") {
      return { role, entry };
    }
  }
  return { role: "none", entry: null };
}

function sortRecordsNewestFirst(
  records: CyclePeriodEntry[]
): CyclePeriodEntry[] {
  return [...records].sort((a, b) => b.startDate.localeCompare(a.startDate));
}

export function CycleCalendarWorkspace() {
  // Hydration-safe client mount check for Next.js 16 cacheComponents.
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );

  const todayIso = isClient ? getLocalTodayIso() : "";
  const todayParts = todayIso ? parseIsoDate(todayIso) : null;

  const [viewOverride, setViewOverride] = useState<{
    year: number;
    monthIndex: number;
  } | null>(null);

  const activeYear = viewOverride?.year ?? todayParts?.year ?? 2026;
  const activeMonthIndex =
    viewOverride?.monthIndex ?? todayParts?.monthIndex ?? 0;

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savedEntries, setSavedEntries] = useState<CyclePeriodEntry[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load the authenticated user's persisted records when the calendar opens.
  useEffect(() => {
    let cancelled = false;

    fetch("/api/femtech/cycles", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response
          .json()
          .catch(() => null)) as ApiResponse<CycleRecordsListData> | null;
        if (cancelled) return;

        if (!response.ok || !body?.success) {
          setLoadError(
            body?.message ||
              "Unable to load your saved period records. Please try again."
          );
          setLoadingRecords(false);
          return;
        }

        setSavedEntries(sortRecordsNewestFirst(body.data.records));
        setLoadError(null);
        setLoadingRecords(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError(
          "Network error while loading your saved period records."
        );
        setLoadingRecords(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleReloadRecords = async () => {
    setLoadingRecords(true);
    setLoadError(null);

    try {
      const response = await fetch("/api/femtech/cycles", {
        cache: "no-store",
      });
      const body = (await response
        .json()
        .catch(() => null)) as ApiResponse<CycleRecordsListData> | null;

      if (!response.ok || !body?.success) {
        setLoadError(
          body?.message ||
            "Unable to load your saved period records. Please try again."
        );
        setLoadingRecords(false);
        return;
      }

      setSavedEntries(sortRecordsNewestFirst(body.data.records));
      setLoadingRecords(false);
    } catch {
      setLoadError("Network error while loading your saved period records.");
      setLoadingRecords(false);
    }
  };

  const gridCells = buildMonthGrid(activeYear, activeMonthIndex);
  const monthLabel = formatMonthYear(activeYear, activeMonthIndex);

  const isCurrentMonthShown =
    Boolean(todayParts) &&
    activeYear === todayParts?.year &&
    activeMonthIndex === todayParts?.monthIndex;

  const selectedLength =
    startDate && endDate && endDate >= startDate
      ? getDaysInclusive(startDate, endDate)
      : startDate
      ? 1
      : 0;

  const handlePreviousMonth = () => {
    setViewOverride(shiftMonth(activeYear, activeMonthIndex, -1));
  };

  const handleNextMonth = () => {
    setViewOverride(shiftMonth(activeYear, activeMonthIndex, 1));
  };

  const handleJumpToday = () => {
    if (!todayParts) return;
    setViewOverride({
      year: todayParts.year,
      monthIndex: todayParts.monthIndex,
    });
  };

  const handleDayClick = (iso: string, inCurrentMonth: boolean) => {
    if (submitting) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!inCurrentMonth) {
      const parsed = parseIsoDate(iso);
      if (parsed) {
        setViewOverride({ year: parsed.year, monthIndex: parsed.monthIndex });
      }
    }

    // If clicking a saved record when not mid-selection, load it for viewing/updating.
    const savedMatch = getSavedRoleForDate(iso, savedEntries, editingId);
    if (savedMatch.entry && (!startDate || (startDate && endDate))) {
      setEditingId(savedMatch.entry.id);
      setStartDate(savedMatch.entry.startDate);
      setEndDate(savedMatch.entry.endDate);
      return;
    }

    // Two-step range picking: Start Date -> End Date.
    if (!startDate || (startDate && endDate)) {
      setStartDate(iso);
      setEndDate("");
      return;
    }

    if (iso < startDate) {
      setStartDate(iso);
      return;
    }

    setEndDate(iso);
  };

  const handleClearSelection = () => {
    if (submitting) return;
    setStartDate("");
    setEndDate("");
    setEditingId(null);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const validationError = validatePeriodDates(
      startDate,
      endDate,
      savedEntries,
      editingId
    );
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setSubmitting(true);

    try {
      if (editingId) {
        const response = await fetch(`/api/femtech/cycles/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ startDate, endDate }),
        });

        const body = (await response
          .json()
          .catch(() => null)) as ApiResponse<CycleRecordItemData> | null;

        if (!response.ok || !body?.success) {
          setErrorMessage(
            body?.message || "Unable to update period dates. Please try again."
          );
          setSubmitting(false);
          return;
        }

        const updatedRecord = body.data.record;
        setSavedEntries((prev) =>
          sortRecordsNewestFirst(
            prev.map((item) =>
              item.id === editingId ? updatedRecord : item
            )
          )
        );
        setSuccessMessage(
          `Updated period record: ${formatReadableDate(updatedRecord.startDate)} – ${formatReadableDate(updatedRecord.endDate)}.`
        );
        setEditingId(null);
        setStartDate("");
        setEndDate("");
        setSubmitting(false);
        return;
      }

      const response = await fetch("/api/femtech/cycles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startDate, endDate }),
      });

      const body = (await response
        .json()
        .catch(() => null)) as ApiResponse<CycleRecordItemData> | null;

      if (!response.ok || !body?.success) {
        setErrorMessage(
          body?.message || "Unable to save period dates. Please try again."
        );
        setSubmitting(false);
        return;
      }

      const createdRecord = body.data.record;
      setSavedEntries((prev) =>
        sortRecordsNewestFirst([createdRecord, ...prev])
      );
      setSuccessMessage(
        `Saved period dates: ${formatReadableDate(createdRecord.startDate)} – ${formatReadableDate(createdRecord.endDate)}.`
      );
      setStartDate("");
      setEndDate("");
      setSubmitting(false);
    } catch {
      setErrorMessage("Network error while saving. Please try again.");
      setSubmitting(false);
    }
  };

  const handleEditEntry = (entry: CyclePeriodEntry) => {
    if (submitting || deletingId === entry.id) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setEditingId(entry.id);
    setStartDate(entry.startDate);
    setEndDate(entry.endDate);

    const parsed = parseIsoDate(entry.startDate);
    if (parsed) {
      setViewOverride({ year: parsed.year, monthIndex: parsed.monthIndex });
    }
  };

  const handleJumpToEntry = (entry: CyclePeriodEntry) => {
    const parsed = parseIsoDate(entry.startDate);
    if (parsed) {
      setViewOverride({ year: parsed.year, monthIndex: parsed.monthIndex });
    }
  };

  const handleDeleteEntry = async (id: string) => {
    if (submitting || deletingId) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setDeletingId(id);

    try {
      const response = await fetch(`/api/femtech/cycles/${id}`, {
        method: "DELETE",
      });

      const body = (await response
        .json()
        .catch(() => null)) as ApiResponse<CycleRecordDeleteData> | null;

      if (!response.ok || !body?.success) {
        setErrorMessage(
          body?.message || "Unable to remove period record. Please try again."
        );
        setDeletingId(null);
        return;
      }

      setSavedEntries((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setStartDate("");
        setEndDate("");
      }
      setSuccessMessage("Period record deleted from your account.");
      setDeletingId(null);
    } catch {
      setErrorMessage("Network error while deleting record. Please try again.");
      setDeletingId(null);
    }
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="h-10 w-40 rounded-full bg-berry-soft animate-pulse" />
          <div className="h-20 w-2/3 rounded-3xl bg-surface border border-line animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 h-[520px] rounded-[2rem] bg-surface border border-berry-border animate-pulse" />
            <div className="lg:col-span-5 h-[520px] rounded-[2rem] bg-surface border border-berry-border animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 sm:py-10 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Top Breadcrumb & Page Heading */}
        <section className="space-y-4 animate-fade-up">
          <Link
            href="/femtech"
            className="inline-flex items-center gap-2 rounded-full border border-berry-border bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-berry-dark shadow-xs hover:bg-berry-soft transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to CyclHer
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-berry">
                WELLHER / FEMTECH / CYCLE CALENDAR
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
                Cycle <span className="text-berry">Calendar</span>
              </h1>
              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-ink-muted">
                Track your menstrual dates across months. Tap days directly on
                the calendar or pick dates in the panel to save, update, and
                review your private period history.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-sage-border bg-sage-soft px-4 py-2 text-xs font-semibold text-sage-dark">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Today: {formatReadableDate(todayIso)}</span>
            </div>
          </div>
        </section>

        {/* Quick Status Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-up-delay-1">
          <div className="rounded-3xl border border-berry-border bg-surface p-5 shadow-card card-lift flex items-center gap-4">
            <div className="h-11 w-11 rounded-2xl bg-berry-soft border border-berry-border flex items-center justify-center text-berry-dark shrink-0">
              <CalendarHeart className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-soft">
                Viewing Month
              </p>
              <p className="font-display text-lg font-semibold text-ink truncate">
                {monthLabel}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-sage-border bg-surface p-5 shadow-card card-lift flex items-center gap-4">
            <div className="h-11 w-11 rounded-2xl bg-sage-soft border border-sage-border flex items-center justify-center text-sage-dark shrink-0">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-soft">
                Current Selection
              </p>
              <p className="text-sm font-semibold text-ink truncate">
                {startDate
                  ? endDate
                    ? `${formatReadableDate(startDate)} → ${formatReadableDate(endDate)}`
                    : `Starts ${formatReadableDate(startDate)}`
                  : "No dates selected"}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-line-strong bg-surface p-5 shadow-card card-lift flex items-center gap-4">
            <div className="h-11 w-11 rounded-2xl bg-cream-soft border border-berry-border flex items-center justify-center text-ink shrink-0 font-display text-lg font-bold">
              {loadingRecords ? (
                <Loader2 className="h-5 w-5 animate-spin text-berry" />
              ) : (
                savedEntries.length
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-soft">
                Saved Cycles
              </p>
              <p className="text-sm font-semibold text-ink truncate">
                {loadingRecords
                  ? "Loading your records..."
                  : savedEntries.length === 0
                  ? "Ready to log your first entry"
                  : `${savedEntries.length} saved to your account`}
              </p>
            </div>
          </div>
        </section>

        {/* Main Workspace: Monthly Calendar + Recording Panel */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Monthly Calendar Card */}
          <div className="lg:col-span-7 rounded-[2rem] border border-berry-border bg-surface p-5 sm:p-7 shadow-card animate-fade-up-delay-1 space-y-6">
            {/* Month Header + Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                  Monthly View
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-0.5">
                  {monthLabel}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePreviousMonth}
                  aria-label="Previous month"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-berry-border bg-cream text-ink hover:bg-berry-soft hover:text-berry-dark transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={handleJumpToday}
                  disabled={isCurrentMonthShown}
                  className={`min-h-[40px] rounded-full border px-4 text-xs font-semibold transition-colors ${
                    isCurrentMonthShown
                      ? "border-sage-border bg-sage-soft text-sage-dark cursor-default"
                      : "border-sage-border bg-surface text-sage-dark hover:bg-sage hover:text-white cursor-pointer"
                  }`}
                >
                  Today
                </button>

                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-berry-border bg-cream text-ink hover:bg-berry-soft hover:text-berry-dark transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Weekday Labels */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="py-1 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-ink-soft"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div
              role="grid"
              aria-label={`Calendar for ${monthLabel}`}
              className="grid grid-cols-7 gap-1.5 sm:gap-2"
            >
              {gridCells.map((cell) => {
                const isToday = cell.iso === todayIso;
                const saved = getSavedRoleForDate(
                  cell.iso,
                  savedEntries,
                  editingId
                );
                const draftRole: DayDraftRole = getRangeRole(
                  cell.iso,
                  startDate,
                  endDate
                );

                const isDraftCap =
                  draftRole === "single" ||
                  draftRole === "start" ||
                  draftRole === "end";
                const isDraftMid = draftRole === "middle";

                const isSavedCap =
                  saved.role === "single" ||
                  saved.role === "start" ||
                  saved.role === "end";
                const isSavedMid = saved.role === "middle";

                let cellTone =
                  "border-line bg-cream/40 text-ink hover:bg-berry-soft/60 hover:border-berry-border";

                if (!cell.inCurrentMonth) {
                  cellTone =
                    "border-transparent bg-transparent text-ink-soft/50 hover:bg-cream-soft/50 hover:text-ink-muted";
                }

                if (isSavedMid) {
                  cellTone =
                    "border-berry-border bg-berry-soft text-berry-dark font-semibold";
                }

                if (isSavedCap) {
                  cellTone =
                    "border-berry bg-berry text-white font-semibold shadow-sm";
                }

                if (isDraftMid) {
                  cellTone =
                    "border-dashed border-berry bg-cream-soft text-ink font-semibold";
                }

                if (isDraftCap) {
                  cellTone =
                    "border-ink bg-ink text-white font-semibold shadow-sm";
                }

                const todayRing = isToday
                  ? "ring-2 ring-sage ring-offset-2 ring-offset-surface"
                  : "";

                const statusLabel = [
                  formatReadableDate(cell.iso),
                  isToday ? "Today" : "",
                  isDraftCap || isDraftMid ? "Selected" : "",
                  isSavedCap || isSavedMid ? "Recorded period" : "",
                ]
                  .filter(Boolean)
                  .join(" - ");

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={submitting}
                    onClick={() =>
                      handleDayClick(cell.iso, cell.inCurrentMonth)
                    }
                    aria-label={statusLabel}
                    aria-pressed={draftRole !== "none"}
                    className={`relative flex min-h-[46px] sm:min-h-[56px] flex-col items-center justify-center rounded-2xl border text-sm transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry disabled:opacity-60 cursor-pointer ${cellTone} ${todayRing}`}
                  >
                    <span className="tabular-nums leading-none">
                      {cell.day}
                    </span>

                    {isToday && (
                      <span
                        aria-hidden="true"
                        className="mt-1 h-1.5 w-1.5 rounded-full bg-sage"
                      />
                    )}
                    {!isToday && (isSavedCap || isDraftCap) && (
                      <span
                        aria-hidden="true"
                        className="mt-1 h-1 w-3 rounded-full bg-white/85"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Calendar Legend */}
            <div className="pt-4 border-t border-line flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-ink-muted">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-sage bg-sage-soft inline-block" />
                <span>Today</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full bg-ink inline-block" />
                <span>Selected Start / End</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full bg-berry inline-block" />
                <span>Saved Period Start / End</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full bg-berry-soft border border-berry-border inline-block" />
                <span>Saved Period Days</span>
              </div>
            </div>
          </div>

          {/* Right Column: Period Recording Form & Saved Records */}
          <div className="lg:col-span-5 space-y-6">
            {/* Period Recording Card */}
            <div className="rounded-[2rem] border border-berry-border bg-surface p-5 sm:p-7 shadow-card animate-fade-up-delay-2 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                    {editingId ? "Update Entry" : "Record Period"}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                    {editingId ? "Edit Period Dates" : "Log Period Dates"}
                  </h2>
                </div>
                {(startDate || endDate || editingId) && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleClearSelection}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-cream px-3 py-1.5 text-xs font-medium text-ink-muted hover:bg-berry-soft hover:text-berry-dark disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {editingId ? "Cancel" : "Reset"}
                  </button>
                )}
              </div>

              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                {!startDate
                  ? "Step 1: Click a start date on the calendar or choose one below."
                  : !endDate
                  ? "Step 2: Now click an end date on the calendar (or choose below)."
                  : "Dates selected! Review your range below and save to your account."}
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-2xl border border-blush-border bg-blush-soft px-4 py-3 text-sm text-blush-dark animate-pop-in"
                >
                  {errorMessage}
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="rounded-2xl border border-sage-border bg-sage-soft px-4 py-3 text-sm text-sage-dark flex items-start gap-2.5 animate-pop-in"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{successMessage}</span>
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="period-start-date"
                      className="block text-sm font-medium text-ink"
                    >
                      Period start date
                    </label>
                    <input
                      id="period-start-date"
                      type="date"
                      disabled={submitting}
                      value={startDate}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setSuccessMessage(null);
                        setStartDate(e.target.value);
                      }}
                      className="w-full rounded-2xl border border-line-strong bg-cream/60 px-3.5 py-2.5 text-sm text-ink focus:border-berry focus:bg-surface focus:outline-none focus:ring-2 focus:ring-berry/20 disabled:opacity-60"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="period-end-date"
                      className="block text-sm font-medium text-ink"
                    >
                      Period end date
                    </label>
                    <input
                      id="period-end-date"
                      type="date"
                      disabled={submitting}
                      value={endDate}
                      min={startDate || undefined}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setSuccessMessage(null);
                        setEndDate(e.target.value);
                      }}
                      className="w-full rounded-2xl border border-line-strong bg-cream/60 px-3.5 py-2.5 text-sm text-ink focus:border-berry focus:bg-surface focus:outline-none focus:ring-2 focus:ring-berry/20 disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Live Selected Dates Summary */}
                <div className="rounded-2xl border border-berry-border bg-cream-soft/75 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-berry-dark">
                      Selected Range
                    </span>
                    {selectedLength > 0 && (
                      <span className="rounded-full bg-sage-soft border border-sage-border px-2.5 py-0.5 text-xs font-semibold text-sage-dark">
                        {selectedLength}{" "}
                        {selectedLength === 1 ? "day" : "days"}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-[11px] text-ink-soft">Start</p>
                      <p className="font-semibold text-ink">
                        {startDate
                          ? formatReadableDate(startDate)
                          : "Not chosen"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-ink-soft">End</p>
                      <p className="font-semibold text-ink">
                        {endDate ? formatReadableDate(endDate) : "Not chosen"}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-gradient-to-r from-berry to-berry-dark px-6 py-3 text-sm font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CalendarHeart className="h-4 w-4" />
                  )}
                  {submitting
                    ? editingId
                      ? "Updating..."
                      : "Saving..."
                    : editingId
                    ? "Update Period Dates"
                    : "Save Period Dates"}
                </button>
              </form>
            </div>

            {/* Recorded Entries Card */}
            <div className="rounded-[2rem] border border-line bg-surface p-5 sm:p-7 shadow-card space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                    Saved Dates
                  </p>
                  <h2 className="font-display text-xl font-semibold text-ink mt-0.5">
                    Recorded Period Entries
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReloadRecords}
                    disabled={loadingRecords}
                    aria-label="Refresh saved records"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-cream text-ink-muted hover:border-berry-border hover:text-berry-dark disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${
                        loadingRecords ? "animate-spin" : ""
                      }`}
                    />
                  </button>
                  <span className="rounded-full bg-berry-soft border border-berry-border px-3 py-1 text-xs font-semibold text-berry-dark">
                    {savedEntries.length}{" "}
                    {savedEntries.length === 1 ? "entry" : "entries"}
                  </span>
                </div>
              </div>

              {loadingRecords ? (
                <div className="rounded-2xl border border-berry-border bg-cream/60 p-6 flex items-center justify-center gap-3 text-sm text-ink-muted">
                  <Loader2 className="h-4 w-4 animate-spin text-berry" />
                  <span>Loading your saved period records...</span>
                </div>
              ) : loadError ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-blush-border bg-blush-soft p-4 space-y-3 text-sm text-blush-dark"
                >
                  <p>{loadError}</p>
                  <button
                    type="button"
                    onClick={handleReloadRecords}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blush-border bg-surface px-4 py-1.5 text-xs font-semibold text-blush-dark hover:bg-blush-soft transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Try again
                  </button>
                </div>
              ) : savedEntries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-berry-border bg-cream/60 p-5 text-center space-y-1.5">
                  <p className="text-sm font-medium text-ink">
                    No period dates saved yet
                  </p>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Select a start and end date above and click{" "}
                    <strong className="text-berry-dark">
                      Save Period Dates
                    </strong>{" "}
                    to save them to your private account.
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {savedEntries.map((entry) => {
                    const duration = getDaysInclusive(
                      entry.startDate,
                      entry.endDate
                    );
                    const isEditing = editingId === entry.id;
                    const isDeleting = deletingId === entry.id;

                    return (
                      <li
                        key={entry.id}
                        className={`rounded-2xl border p-4 transition-colors ${
                          isEditing
                            ? "border-berry bg-berry-soft/60"
                            : "border-line bg-cream/50 hover:border-berry-border"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              {formatReadableDate(entry.startDate)} –{" "}
                              {formatReadableDate(entry.endDate)}
                            </p>
                            <p className="text-xs text-ink-muted mt-0.5">
                              {duration} {duration === 1 ? "day" : "days"}{" "}
                              recorded
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleJumpToEntry(entry)}
                              disabled={isDeleting}
                              className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-berry-border hover:text-berry-dark disabled:opacity-60 transition-colors cursor-pointer"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditEntry(entry)}
                              disabled={submitting || isDeleting}
                              aria-label={`Edit period ${entry.startDate} to ${entry.endDate}`}
                              className="inline-flex items-center gap-1 rounded-full border border-sage-border bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage-dark hover:bg-sage hover:text-white disabled:opacity-60 transition-colors cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEntry(entry.id)}
                              disabled={submitting || Boolean(deletingId)}
                              aria-label={`Remove period ${entry.startDate} to ${entry.endDate}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-soft hover:border-blush-border hover:bg-blush-soft hover:text-blush-dark disabled:opacity-60 transition-colors cursor-pointer"
                            >
                              {isDeleting ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Educational & Privacy Notice */}
        <section className="rounded-2xl border border-berry-border bg-berry-soft p-5 sm:p-6">
          <p className="text-xs sm:text-sm leading-6 text-ink">
            <strong>Remember:</strong> CyclHer is an educational and personal
            tracking space—it does not replace professional medical advice. Your
            saved dates are private and accessible only when signed in to your
            WellHer account.
          </p>
        </section>
      </div>
    </div>
  );
}
