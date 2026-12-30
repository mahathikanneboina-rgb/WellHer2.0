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
      <div className="space-y-6 pb-8">
        <div className="h-10 w-40 rounded-full bg-[#F6E4E6] animate-pulse" />
        <div className="h-24 w-2/3 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] animate-pulse" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-[520px] rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] animate-pulse lg:col-span-7" />
          <div className="h-[520px] rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] animate-pulse lg:col-span-5" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Top Breadcrumb & Page Heading */}
      <section className="space-y-4 animate-fade-up">
        <Link
          href="/femtech"
          className="inline-flex items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold tracking-wide text-[#4C1E44] shadow-xs transition-colors hover:bg-[#F7E6E7]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#8A4A7B]" />
          Back to CyclHer
        </Link>

        <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-[#E7D3E6] bg-gradient-to-r from-[#F9ECEA] via-[#F6E6E7] to-[#F2DCE1] p-6 shadow-[0_14px_34px_-18px_rgba(76,30,68,0.16)] md:flex-row md:items-end sm:p-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A4A7B] sm:text-sm">
              WELLHER / FEMTECH / CYCLE CALENDAR
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#4C1E44] sm:text-5xl">
              Cycle <span className="italic text-[#8A4A7B]">Calendar</span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#4C1E44]/85 sm:text-base">
              Track your menstrual dates across months. Tap days directly on
              the calendar or pick dates in the panel to save, update, and
              review your private period history.
            </p>
          </div>

          <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#E7D3E6] bg-[#FFFDFC]/90 px-4 py-2 text-xs font-semibold text-[#4C1E44] md:self-auto">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8A4A7B]" />
            <span>Today: {formatReadableDate(todayIso)}</span>
          </div>
        </div>
      </section>

      {/* Quick Status Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3 animate-fade-up-delay-1">
        <div className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(76,30,68,0.2)] flex items-center gap-4 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] p-5 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E7D3E6] bg-[#F7E6E7] text-[#8A4A7B]">
            <CalendarHeart className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#6B5368]">
              Viewing Month
            </p>
            <p className="truncate font-display text-lg font-semibold text-[#4C1E44]">
              {monthLabel}
            </p>
          </div>
        </div>

        <div className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(76,30,68,0.2)] flex items-center gap-4 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] p-5 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E7D3E6] bg-[#F7DFE3]/65 text-[#4C1E44]">
            <CalendarDays className="h-5 w-5 text-[#8A4A7B]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#6B5368]">
              Current Selection
            </p>
            <p className="truncate text-sm font-semibold text-[#4C1E44]">
              {startDate
                ? endDate
                  ? `${formatReadableDate(startDate)} → ${formatReadableDate(endDate)}`
                  : `Starts ${formatReadableDate(startDate)}`
                : "No dates selected"}
            </p>
          </div>
        </div>

        <div className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(76,30,68,0.2)] flex items-center gap-4 rounded-3xl border border-[#E7D3E6] bg-[#FFFDFC] p-5 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E7D3E6] bg-[#F7E6E7] font-display text-lg font-bold text-[#4C1E44]">
            {loadingRecords ? (
              <Loader2 className="h-5 w-5 animate-spin text-[#8A4A7B]" />
            ) : (
              savedEntries.length
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#6B5368]">
              Saved Cycles
            </p>
            <p className="truncate text-sm font-semibold text-[#4C1E44]">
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
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Monthly Calendar Card */}
        <div className="space-y-6 rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] p-5 shadow-[0_10px_28px_-16px_rgba(76,30,68,0.14)] animate-fade-up-delay-1 sm:p-7 lg:col-span-7">
          {/* Month Header + Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7D3E6] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A4A7B]">
                Monthly View
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#4C1E44] sm:text-3xl">
                {monthLabel}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePreviousMonth}
                aria-label="Previous month"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E7D3E6] bg-[#FAF4F2] text-[#4C1E44] transition-colors hover:bg-[#F7E6E7]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={handleJumpToday}
                disabled={isCurrentMonthShown}
                className={`min-h-[40px] rounded-full border px-4 text-xs font-semibold transition-colors ${
                  isCurrentMonthShown
                    ? "cursor-default border-[#E7D3E6] bg-[#F7E6E7] text-[#4C1E44]"
                    : "cursor-pointer border-[#E7D3E6] bg-[#FFFDFC] text-[#4C1E44] hover:border-[#8A4A7B] hover:bg-[#8A4A7B] hover:text-[#FFFDFE]"
                }`}
              >
                Today
              </button>

              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E7D3E6] bg-[#FAF4F2] text-[#4C1E44] transition-colors hover:bg-[#F7E6E7]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1.5 text-center sm:gap-2">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-1 text-[11px] font-semibold uppercase tracking-wider text-[#6B5368] sm:text-xs"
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
                "border-[#E7D3E6] bg-[#FAF4F2]/75 text-[#4C1E44] hover:border-[#8A4A7B]/55 hover:bg-[#F7E6E7]";

              if (!cell.inCurrentMonth) {
                cellTone =
                  "border-transparent bg-transparent text-[#6B5368]/50 hover:bg-[#F7E6E7]/50 hover:text-[#6B5368]";
              }

              if (isSavedMid) {
                cellTone =
                  "border-[#E7D3E6] bg-[#F7DFE3]/80 text-[#4C1E44] font-semibold";
              }

              if (isSavedCap) {
                cellTone =
                  "border-[#8A4A7B] bg-[#8A4A7B] text-[#FFFDFE] font-semibold shadow-sm";
              }

              if (isDraftMid) {
                cellTone =
                  "border-dashed border-[#8A4A7B] bg-[#F7E6E7] text-[#4C1E44] font-semibold";
              }

              if (isDraftCap) {
                cellTone =
                  "border-[#4C1E44] bg-[#4C1E44] text-[#FFFDFE] font-semibold shadow-sm";
              }

              const todayRing = isToday
                ? "ring-2 ring-[#8A4A7B] ring-offset-2 ring-offset-[#FFFDFE]"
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
                  className={`relative flex min-h-[46px] cursor-pointer flex-col items-center justify-center rounded-2xl border text-sm transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] disabled:opacity-60 sm:min-h-[56px] ${cellTone} ${todayRing}`}
                >
                  <span className="leading-none tabular-nums">
                    {cell.day}
                  </span>

                  {isToday && (
                    <span
                      aria-hidden="true"
                      className={`mt-1 h-1.5 w-1.5 rounded-full ${
                        isSavedCap || isDraftCap ? "bg-[#FFFDFC]" : "bg-[#8A4A7B]"
                      }`}
                    />
                  )}
                  {!isToday && (isSavedCap || isDraftCap) && (
                    <span
                      aria-hidden="true"
                      className="mt-1 h-1 w-3 rounded-full bg-[#FFFDFC]/85"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-[#E7D3E6] pt-4 text-xs text-[#6B5368]">
            <div className="flex items-center gap-2">
              <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-[#8A4A7B] bg-[#FFFDFC]" />
              <span>Today</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#4C1E44]" />
              <span>Selected Start / End</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#8A4A7B]" />
              <span>Saved Period Start / End</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3.5 w-3.5 rounded-full border border-[#E7D3E6] bg-[#F7DFE3]" />
              <span>Saved Period Days</span>
            </div>
          </div>
        </div>

        {/* Right Column: Period Recording Form & Saved Records */}
        <div className="space-y-6 lg:col-span-5">
          {/* Period Recording Card */}
          <div className="space-y-5 rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] p-5 shadow-[0_10px_28px_-16px_rgba(76,30,68,0.14)] animate-fade-up-delay-2 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A4A7B]">
                  {editingId ? "Update Entry" : "Record Period"}
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#4C1E44]">
                  {editingId ? "Edit Period Dates" : "Log Period Dates"}
                </h2>
              </div>
              {(startDate || endDate || editingId) && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleClearSelection}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E7D3E6] bg-[#FAF4F2] px-3 py-1.5 text-xs font-medium text-[#6B5368] transition-colors hover:bg-[#F7E6E7] hover:text-[#4C1E44] disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {editingId ? "Cancel" : "Reset"}
                </button>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[#6B5368] sm:text-sm">
              {!startDate
                ? "Step 1: Click a start date on the calendar or choose one below."
                : !endDate
                ? "Step 2: Now click an end date on the calendar (or choose below)."
                : "Dates selected! Review your range below and save to your account."}
            </p>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-2xl border border-[#8A4A7B]/40 bg-[#F6E4E6] px-4 py-3 text-sm text-[#4C1E44] animate-pop-in"
              >
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-2xl border border-[#E7D3E6] bg-[#F7E6E7] px-4 py-3 text-sm text-[#4C1E44] animate-pop-in"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8A4A7B]" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="period-start-date"
                    className="block text-sm font-medium text-[#4C1E44]"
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
                    className="w-full rounded-2xl border border-[#E7D3E6] bg-[#FAF4F2] px-3.5 py-2.5 text-sm text-[#4C1E44] focus:border-[#8A4A7B] focus:bg-[#FFFDFC] focus:outline-none focus:ring-2 focus:ring-[#8A4A7B]/20 disabled:opacity-60"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="period-end-date"
                    className="block text-sm font-medium text-[#4C1E44]"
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
                    className="w-full rounded-2xl border border-[#E7D3E6] bg-[#FAF4F2] px-3.5 py-2.5 text-sm text-[#4C1E44] focus:border-[#8A4A7B] focus:bg-[#FFFDFC] focus:outline-none focus:ring-2 focus:ring-[#8A4A7B]/20 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Live Selected Dates Summary */}
              <div className="space-y-2 rounded-2xl border border-[#E7D3E6] bg-[#F7E6E7]/65 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#4C1E44]">
                    Selected Range
                  </span>
                  {selectedLength > 0 && (
                    <span className="rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-2.5 py-0.5 text-xs font-semibold text-[#8A4A7B]">
                      {selectedLength}{" "}
                      {selectedLength === 1 ? "day" : "days"}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-[11px] text-[#6B5368]">Start</p>
                    <p className="font-semibold text-[#4C1E44]">
                      {startDate
                        ? formatReadableDate(startDate)
                        : "Not chosen"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6B5368]">End</p>
                    <p className="font-semibold text-[#4C1E44]">
                      {endDate ? formatReadableDate(endDate) : "Not chosen"}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#8A4A7B] px-6 py-3 text-sm font-semibold text-[#FFFDFE] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4C1E44] disabled:opacity-60 disabled:hover:translate-y-0"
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
          <div className="space-y-4 rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFC] p-5 shadow-xs sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A4A7B]">
                  Saved Dates
                </p>
                <h2 className="mt-0.5 font-display text-xl font-semibold text-[#4C1E44]">
                  Recorded Period Entries
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReloadRecords}
                  disabled={loadingRecords}
                  aria-label="Refresh saved records"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E7D3E6] bg-[#FAF4F2] text-[#6B5368] transition-colors hover:border-[#8A4A7B]/50 hover:text-[#4C1E44] disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      loadingRecords ? "animate-spin" : ""
                    }`}
                  />
                </button>
                <span className="rounded-full border border-[#E7D3E6] bg-[#F7E6E7] px-3 py-1 text-xs font-semibold text-[#4C1E44]">
                  {savedEntries.length}{" "}
                  {savedEntries.length === 1 ? "entry" : "entries"}
                </span>
              </div>
            </div>

            {loadingRecords ? (
              <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#E7D3E6] bg-[#FAF4F2] p-6 text-sm text-[#6B5368]">
                <Loader2 className="h-4 w-4 animate-spin text-[#8A4A7B]" />
                <span>Loading your saved period records...</span>
              </div>
            ) : loadError ? (
              <div
                role="alert"
                className="space-y-3 rounded-2xl border border-[#8A4A7B]/40 bg-[#F6E4E6] p-4 text-sm text-[#4C1E44]"
              >
                <p>{loadError}</p>
                <button
                  type="button"
                  onClick={handleReloadRecords}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-4 py-1.5 text-xs font-semibold text-[#4C1E44] transition-colors hover:bg-[#F7E6E7]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#8A4A7B]" />
                  Try again
                </button>
              </div>
            ) : savedEntries.length === 0 ? (
              <div className="space-y-1.5 rounded-2xl border border-dashed border-[#E7D3E6] bg-[#FAF4F2] p-5 text-center">
                <p className="text-sm font-medium text-[#4C1E44]">
                  No period dates saved yet
                </p>
                <p className="text-xs leading-relaxed text-[#6B5368]">
                  Select a start and end date above and click{" "}
                  <strong className="text-[#4C1E44]">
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
                          ? "border-[#8A4A7B] bg-[#F6E4E6]/60"
                          : "border-[#E7D3E6] bg-[#FAF4F2]/75 hover:border-[#8A4A7B]/50"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#4C1E44]">
                            {formatReadableDate(entry.startDate)} –{" "}
                            {formatReadableDate(entry.endDate)}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6B5368]">
                            {duration} {duration === 1 ? "day" : "days"}{" "}
                            recorded
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleJumpToEntry(entry)}
                            disabled={isDeleting}
                            className="cursor-pointer rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-3 py-1.5 text-xs font-medium text-[#6B5368] transition-colors hover:border-[#8A4A7B]/50 hover:text-[#4C1E44] disabled:opacity-60"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditEntry(entry)}
                            disabled={submitting || isDeleting}
                            aria-label={`Edit period ${entry.startDate} to ${entry.endDate}`}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E7D3E6] bg-[#F7DFE3]/65 px-3 py-1.5 text-xs font-semibold text-[#4C1E44] transition-colors hover:bg-[#8A4A7B] hover:text-[#FFFDFE] disabled:opacity-60"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(entry.id)}
                            disabled={submitting || Boolean(deletingId)}
                            aria-label={`Remove period ${entry.startDate} to ${entry.endDate}`}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E7D3E6] bg-[#FFFDFC] text-[#6B5368] transition-colors hover:border-[#8A4A7B] hover:bg-[#F6E4E6] hover:text-[#4C1E44] disabled:opacity-60"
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
      <section className="rounded-2xl border border-[#E7D3E6] bg-[#F5ECEA] p-5 sm:p-6">
        <p className="text-xs leading-6 text-[#4C1E44] sm:text-sm">
          <strong>Remember:</strong> CyclHer is an educational and personal
          tracking space—it does not replace professional medical advice. Your
          saved dates are private and accessible only when signed in to your
          WellHer account.
        </p>
      </section>
    </div>
  );
}
