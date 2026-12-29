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
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Loader2,
  NotebookPen,
  Pencil,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { ApiResponse } from "@/types/api";
import {
  MAX_SYMPTOM_NOTES_LENGTH,
  SYMPTOM_CATEGORIES,
  SYMPTOM_SEVERITIES,
  type SymptomCategory,
  type SymptomEntriesListData,
  type SymptomEntryDeleteData,
  type SymptomEntryItemData,
  type SymptomJournalEntry,
  type SymptomSeverity,
} from "@/types/femtech";
import {
  formatReadableDate,
  getLocalTodayIso,
  parseIsoDate,
} from "./cycleCalendarUtils";

const EMPTY_SUBSCRIBE = () => () => {};

const SYMPTOM_DESCRIPTIONS: Record<SymptomCategory, string> = {
  Cramps: "Lower abdominal or pelvic aching",
  Headache: "Head tension, pressure, or throbbing",
  Fatigue: "Low energy or feeling drained",
  Bloating: "Abdominal fullness or swelling",
  "Mood changes": "Shifts in mood or emotional sensitivity",
  Acne: "Skin blemishes or breakouts",
  "Back pain": "Lower back soreness or stiffness",
  "Breast tenderness": "Chest soreness or sensitivity",
  Nausea: "Queasiness or unsettled stomach",
  Other: "Another physical or daily experience",
};

const SEVERITY_OPTIONS: Array<{
  value: SymptomSeverity;
  hint: string;
  activeClass: string;
  badgeClass: string;
}> = [
  {
    value: "Mild",
    hint: "Noticeable, easy to manage",
    activeClass: "border-[#E5D9CF] bg-[#EEE7DF] text-[#49362F] shadow-xs",
    badgeClass: "border-[#E5D9CF] bg-[#EEE7DF] text-[#49362F]",
  },
  {
    value: "Moderate",
    hint: "Affects comfort or focus",
    activeClass: "border-[#AD7561] bg-[#EBD2BF]/80 text-[#49362F] shadow-xs",
    badgeClass: "border-[#AD7561]/40 bg-[#EBD2BF]/75 text-[#49362F]",
  },
  {
    value: "Severe",
    hint: "Intense, disrupts daily routine",
    activeClass: "border-[#49362F] bg-[#49362F] text-[#FFFCF9] shadow-xs",
    badgeClass: "border-[#49362F] bg-[#49362F] text-[#FFFCF9]",
  },
];

function getSeverityBadgeClass(severity: SymptomSeverity): string {
  return (
    SEVERITY_OPTIONS.find((opt) => opt.value === severity)?.badgeClass ??
    "border-[#AD7561]/40 bg-[#EBD2BF]/75 text-[#49362F]"
  );
}

function sortEntriesNewestFirst(
  entries: SymptomJournalEntry[]
): SymptomJournalEntry[] {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date));
}

export function SymptomJournalWorkspace() {
  // Hydration-safe client mount check for Next.js 16 cacheComponents.
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );

  const todayIso = isClient ? getLocalTodayIso() : "";

  const [dateOverride, setDateOverride] = useState<string | null>(null);
  const activeDate = dateOverride ?? todayIso;

  const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomCategory[]>(
    []
  );
  const [severity, setSeverity] = useState<SymptomSeverity | "">("");
  const [notes, setNotes] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [savedEntries, setSavedEntries] = useState<SymptomJournalEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = useState<
    "All" | SymptomSeverity
  >("All");

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/femtech/symptoms", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response
          .json()
          .catch(() => null)) as ApiResponse<SymptomEntriesListData> | null;
        if (cancelled) return;

        if (!response.ok || !body?.success) {
          setLoadError(
            body?.message ||
              "Unable to load your symptom history. Please try again."
          );
          setLoadingEntries(false);
          return;
        }

        setSavedEntries(sortEntriesNewestFirst(body.data.entries));
        setLoadError(null);
        setLoadingEntries(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError("Network error while loading your symptom history.");
        setLoadingEntries(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleReloadEntries = async () => {
    setLoadingEntries(true);
    setLoadError(null);

    try {
      const response = await fetch("/api/femtech/symptoms", {
        cache: "no-store",
      });
      const body = (await response
        .json()
        .catch(() => null)) as ApiResponse<SymptomEntriesListData> | null;

      if (!response.ok || !body?.success) {
        setLoadError(
          body?.message ||
            "Unable to load your symptom history. Please try again."
        );
        setLoadingEntries(false);
        return;
      }

      setSavedEntries(sortEntriesNewestFirst(body.data.entries));
      setLoadingEntries(false);
    } catch {
      setLoadError("Network error while loading your symptom history.");
      setLoadingEntries(false);
    }
  };

  const existingEntryForActiveDate = savedEntries.find(
    (entry) => entry.date === activeDate && entry.id !== editingId
  );

  const filteredEntries =
    severityFilter === "All"
      ? savedEntries
      : savedEntries.filter((entry) => entry.severity === severityFilter);

  const latestEntry = savedEntries[0] ?? null;

  const handleToggleSymptom = (symptom: SymptomCategory) => {
    if (submitting) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    setSelectedSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((item) => item !== symptom)
        : [...prev, symptom]
    );
  };

  const handleResetForm = () => {
    if (submitting) return;
    setDateOverride(null);
    setSelectedSymptoms([]);
    setSeverity("");
    setNotes("");
    setEditingId(null);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleEditEntry = (entry: SymptomJournalEntry) => {
    if (submitting || deletingId === entry.id) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setEditingId(entry.id);
    setDateOverride(entry.date);
    setSelectedSymptoms([...entry.symptoms]);
    setSeverity(entry.severity);
    setNotes(entry.notes ?? "");
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    if (!activeDate || !parseIsoDate(activeDate)) {
      setErrorMessage("Please select a valid calendar date.");
      return;
    }

    if (selectedSymptoms.length === 0) {
      setErrorMessage("Please select at least one symptom.");
      return;
    }

    if (!severity) {
      setErrorMessage(
        "Please select a severity level (Mild, Moderate, or Severe)."
      );
      return;
    }

    const trimmedNotes = notes.trim();
    if (trimmedNotes.length > MAX_SYMPTOM_NOTES_LENGTH) {
      setErrorMessage(
        `Notes cannot exceed ${MAX_SYMPTOM_NOTES_LENGTH} characters.`
      );
      return;
    }

    if (existingEntryForActiveDate) {
      setErrorMessage(
        `You already have a symptom entry for ${formatReadableDate(activeDate)}. Use "Edit existing entry" to update it instead of creating a duplicate.`
      );
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        date: activeDate,
        symptoms: selectedSymptoms,
        severity,
        notes: trimmedNotes,
      };

      if (editingId) {
        const response = await fetch(`/api/femtech/symptoms/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const body = (await response
          .json()
          .catch(() => null)) as ApiResponse<SymptomEntryItemData> | null;

        if (!response.ok || !body?.success) {
          setErrorMessage(
            body?.message ||
              "Unable to update symptom entry. Please try again."
          );
          setSubmitting(false);
          return;
        }

        const updatedEntry = body.data.entry;
        setSavedEntries((prev) =>
          sortEntriesNewestFirst(
            prev.map((item) => (item.id === editingId ? updatedEntry : item))
          )
        );
        setSuccessMessage(
          `Updated symptom entry for ${formatReadableDate(updatedEntry.date)}.`
        );
        setEditingId(null);
        setDateOverride(null);
        setSelectedSymptoms([]);
        setSeverity("");
        setNotes("");
        setSubmitting(false);
        return;
      }

      const response = await fetch("/api/femtech/symptoms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response
        .json()
        .catch(() => null)) as ApiResponse<SymptomEntryItemData> | null;

      if (!response.ok || !body?.success) {
        setErrorMessage(
          body?.message || "Unable to save symptom entry. Please try again."
        );
        setSubmitting(false);
        return;
      }

      const createdEntry = body.data.entry;
      setSavedEntries((prev) =>
        sortEntriesNewestFirst([createdEntry, ...prev])
      );
      setSuccessMessage(
        `Saved symptom entry for ${formatReadableDate(createdEntry.date)}.`
      );
      setDateOverride(null);
      setSelectedSymptoms([]);
      setSeverity("");
      setNotes("");
      setSubmitting(false);
    } catch {
      setErrorMessage("Network error while saving. Please try again.");
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    if (submitting || deletingId) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setDeletingId(id);

    try {
      const response = await fetch(`/api/femtech/symptoms/${id}`, {
        method: "DELETE",
      });

      const body = (await response
        .json()
        .catch(() => null)) as ApiResponse<SymptomEntryDeleteData> | null;

      if (!response.ok || !body?.success) {
        setErrorMessage(
          body?.message || "Unable to delete symptom entry. Please try again."
        );
        setDeletingId(null);
        return;
      }

      setSavedEntries((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setDateOverride(null);
        setSelectedSymptoms([]);
        setSeverity("");
        setNotes("");
      }
      setSuccessMessage("Symptom entry deleted from your journal.");
      setDeletingId(null);
    } catch {
      setErrorMessage("Network error while deleting entry. Please try again.");
      setDeletingId(null);
    }
  };

  if (!isClient) {
    return (
      <div className="space-y-6 pb-8">
        <div className="h-10 w-40 rounded-full bg-[#E9D9CC] animate-pulse" />
        <div className="h-24 w-2/3 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-[560px] rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse lg:col-span-7" />
          <div className="h-[560px] rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse lg:col-span-5" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Top Breadcrumb & Page Heading */}
      <section className="space-y-4 animate-fade-up">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/femtech"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-4 py-2 text-xs font-semibold tracking-wide text-[#49362F] shadow-xs transition-colors hover:bg-[#EEE7DF]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#AD7561]" />
            Back to CyclHer
          </Link>

          <Link
            href="/femtech/calendar"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-4 py-2 text-xs font-semibold tracking-wide text-[#89776D] shadow-xs transition-colors hover:border-[#AD7561]/50 hover:text-[#49362F]"
          >
            Cycle Calendar
            <ArrowRight className="h-3.5 w-3.5 text-[#AD7561]" />
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-[#E5D9CF] bg-[#E9D9CC] p-6 shadow-[0_14px_34px_-18px_rgba(73,54,47,0.16)] md:flex-row md:items-end sm:p-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#AD7561] sm:text-sm">
              WELLHER / FEMTECH / SYMPTOM JOURNAL
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#49362F] sm:text-5xl">
              Symptom <span className="italic text-[#AD7561]">Journal</span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#49362F]/85 sm:text-base">
              Record your daily physical and emotional experiences, rate
              overall intensity, and keep personal notes securely in your
              private WellHer account.
            </p>
          </div>

          <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/90 px-4 py-2 text-xs font-semibold text-[#49362F] md:self-auto">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#AD7561]" />
            <span>Today: {formatReadableDate(todayIso)}</span>
          </div>
        </div>
      </section>

      {/* Quick Status Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3 animate-fade-up-delay-1">
        <div className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(73,54,47,0.2)] flex items-center gap-4 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] p-5 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF] text-[#AD7561]">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#89776D]">Selected Date</p>
            <p className="truncate font-display text-lg font-semibold text-[#49362F]">
              {activeDate ? formatReadableDate(activeDate) : "Choose date"}
            </p>
          </div>
        </div>

        <div className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(73,54,47,0.2)] flex items-center gap-4 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] p-5 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E5D9CF] bg-[#EBD2BF]/65 font-display text-lg font-bold text-[#49362F]">
            {loadingEntries ? (
              <Loader2 className="h-5 w-5 animate-spin text-[#AD7561]" />
            ) : (
              savedEntries.length
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#89776D]">
              Saved Entries
            </p>
            <p className="truncate text-sm font-semibold text-[#49362F]">
              {loadingEntries
                ? "Loading history..."
                : savedEntries.length === 0
                ? "No entries recorded yet"
                : `${savedEntries.length} ${
                    savedEntries.length === 1 ? "day" : "days"
                  } logged`}
            </p>
          </div>
        </div>

        <div className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(73,54,47,0.2)] flex items-center gap-4 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] p-5 shadow-xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF] text-[#49362F]">
            <ClipboardList className="h-5 w-5 text-[#AD7561]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#89776D]">Latest Log</p>
            <p className="truncate text-sm font-semibold text-[#49362F]">
              {latestEntry
                ? `${formatReadableDate(latestEntry.date)} · ${
                    latestEntry.severity
                  }`
                : "Ready for your first log"}
            </p>
          </div>
        </div>
      </section>

      {/* Main Workspace: Entry Form + Symptom History */}
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column: Symptom Entry Form */}
        <div className="space-y-6 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] p-5 shadow-[0_10px_28px_-16px_rgba(73,54,47,0.14)] animate-fade-up-delay-1 sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5D9CF] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
                {editingId ? "Update Entry" : "New Entry"}
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#49362F] sm:text-3xl">
                {editingId ? "Edit Symptom Entry" : "Log Daily Symptoms"}
              </h2>
            </div>

            {(editingId ||
              selectedSymptoms.length > 0 ||
              severity ||
              notes ||
              dateOverride !== null) && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleResetForm}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5D9CF] bg-[#F7F4F0] px-3.5 py-2 text-xs font-medium text-[#89776D] transition-colors hover:bg-[#EEE7DF] hover:text-[#49362F] disabled:opacity-60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {editingId ? "Cancel Edit" : "Reset"}
              </button>
            )}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl border border-[#AD7561]/40 bg-[#E9D9CC] px-4 py-3 text-sm text-[#49362F] animate-pop-in"
            >
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF] px-4 py-3 text-sm text-[#49362F] animate-pop-in"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#AD7561]" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-6" noValidate>
            {/* 1. Selected Date */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="symptom-entry-date"
                  className="block text-sm font-semibold text-[#49362F]"
                >
                  1. Entry date
                </label>
                {activeDate !== todayIso && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setErrorMessage(null);
                      setSuccessMessage(null);
                      setDateOverride(todayIso);
                    }}
                    className="cursor-pointer rounded-full border border-[#E5D9CF] bg-[#EEE7DF] px-3 py-1 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#AD7561] hover:text-[#FFFCF9]"
                  >
                    Use Today
                  </button>
                )}
              </div>

              <input
                id="symptom-entry-date"
                type="date"
                disabled={submitting}
                value={activeDate}
                onChange={(e) => {
                  setErrorMessage(null);
                  setSuccessMessage(null);
                  setDateOverride(e.target.value);
                }}
                className="w-full rounded-2xl border border-[#E5D9CF] bg-[#F7F4F0] px-4 py-3 text-sm text-[#49362F] focus:border-[#AD7561] focus:bg-[#FFFCF9] focus:outline-none focus:ring-2 focus:ring-[#AD7561]/20 disabled:opacity-60 sm:max-w-xs"
              />

              {existingEntryForActiveDate && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5D9CF] bg-[#E9D9CC]/70 px-4 py-3 text-xs text-[#49362F]">
                  <span>
                    You already logged symptoms for{" "}
                    <strong>{formatReadableDate(activeDate)}</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleEditEntry(existingEntryForActiveDate)
                    }
                    className="cursor-pointer rounded-full bg-[#AD7561] px-3.5 py-1.5 text-xs font-semibold text-[#FFFCF9] transition-colors hover:bg-[#49362F]"
                  >
                    Edit existing entry
                  </button>
                </div>
              )}
            </div>

            {/* 2. Symptom Categories */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#49362F]">
                    2. Select symptoms experienced
                  </p>
                  <p className="text-xs text-[#89776D]">
                    Choose all categories that apply for this day.
                  </p>
                </div>
                <span className="rounded-full border border-[#E5D9CF] bg-[#EEE7DF] px-3 py-1 text-xs font-semibold text-[#49362F]">
                  {selectedSymptoms.length} selected
                </span>
              </div>

              <div
                role="group"
                aria-label="Symptom categories"
                className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
              >
                {SYMPTOM_CATEGORIES.map((category) => {
                  const checked = selectedSymptoms.includes(category);
                  return (
                    <label
                      key={category}
                      className={`group flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-all duration-200 ${
                        checked
                          ? "border-[#AD7561] bg-[#EBD2BF]/55 text-[#49362F] shadow-xs"
                          : "border-[#E5D9CF] bg-[#F7F4F0]/75 text-[#49362F] hover:border-[#AD7561]/50 hover:bg-[#EEE7DF]"
                      } ${submitting ? "pointer-events-none opacity-60" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={submitting}
                        onChange={() => handleToggleSymptom(category)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          checked
                            ? "border-[#AD7561] bg-[#AD7561] text-[#FFFCF9]"
                            : "border-[#E5D9CF] bg-[#FFFCF9] text-transparent group-hover:border-[#AD7561]"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold leading-tight text-[#49362F]">
                          {category}
                        </span>
                        <span className="mt-0.5 block text-xs leading-snug text-[#89776D]">
                          {SYMPTOM_DESCRIPTIONS[category]}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 3. Severity Selector */}
            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-[#49362F]">
                  3. Overall severity
                </p>
                <p className="text-xs text-[#89776D]">
                  Select how mild, moderate, or severe your day felt overall.
                </p>
              </div>

              <div
                role="radiogroup"
                aria-label="Symptom severity"
                className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {SEVERITY_OPTIONS.map((option) => {
                  const isSelected = severity === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`cursor-pointer rounded-2xl border p-3.5 transition-all duration-200 ${
                        isSelected
                          ? option.activeClass
                          : "border-[#E5D9CF] bg-[#F7F4F0]/75 text-[#49362F] hover:border-[#AD7561]/50 hover:bg-[#EEE7DF]"
                      } ${submitting ? "pointer-events-none opacity-60" : ""}`}
                    >
                      <input
                        type="radio"
                        name="symptom-severity"
                        value={option.value}
                        checked={isSelected}
                        disabled={submitting}
                        onChange={() => {
                          setErrorMessage(null);
                          setSuccessMessage(null);
                          setSeverity(option.value);
                        }}
                        className="sr-only"
                      />
                      <span className="block text-sm font-semibold">
                        {option.value}
                      </span>
                      <span
                        className={`mt-1 block text-xs ${
                          isSelected && option.value === "Severe"
                            ? "text-[#FFFCF9]/85"
                            : "text-[#89776D]"
                        }`}
                      >
                        {option.hint}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 4. Optional Personal Notes */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="symptom-notes"
                  className="block text-sm font-semibold text-[#49362F]"
                >
                  4. Personal notes{" "}
                  <span className="font-normal text-[#89776D]">
                    (optional)
                  </span>
                </label>
                <span
                  className={`text-xs tabular-nums ${
                    notes.length >= MAX_SYMPTOM_NOTES_LENGTH
                      ? "font-semibold text-[#AD7561]"
                      : "text-[#89776D]"
                  }`}
                >
                  {notes.length} / {MAX_SYMPTOM_NOTES_LENGTH}
                </span>
              </div>

              <textarea
                id="symptom-notes"
                rows={3}
                maxLength={MAX_SYMPTOM_NOTES_LENGTH}
                disabled={submitting}
                value={notes}
                onChange={(e) => {
                  setErrorMessage(null);
                  setSuccessMessage(null);
                  setNotes(e.target.value);
                }}
                placeholder="Add optional context such as sleep quality, hydration, rest, or timing..."
                className="w-full resize-y rounded-2xl border border-[#E5D9CF] bg-[#F7F4F0] px-4 py-3 text-sm text-[#49362F] placeholder:text-[#89776D] focus:border-[#AD7561] focus:bg-[#FFFCF9] focus:outline-none focus:ring-2 focus:ring-[#AD7561]/20 disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#AD7561] px-6 py-3 text-sm font-semibold text-[#FFFCF9] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#49362F] disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <NotebookPen className="h-4 w-4" />
              )}
              {submitting
                ? editingId
                  ? "Updating entry..."
                  : "Saving entry..."
                : editingId
                ? "Update Symptom Entry"
                : "Save Symptom Entry"}
            </button>
          </form>
        </div>

        {/* Right Column: Symptom History */}
        <div className="space-y-5 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] p-5 shadow-xs animate-fade-up-delay-2 sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#E5D9CF] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
                History
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#49362F]">
                Previous Entries
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReloadEntries}
                disabled={loadingEntries}
                aria-label="Refresh symptom history"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E5D9CF] bg-[#F7F4F0] text-[#89776D] transition-colors hover:border-[#AD7561]/50 hover:text-[#49362F] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    loadingEntries ? "animate-spin" : ""
                  }`}
                />
              </button>
              <span className="rounded-full border border-[#E5D9CF] bg-[#EEE7DF] px-3 py-1 text-xs font-semibold text-[#49362F]">
                {savedEntries.length}{" "}
                {savedEntries.length === 1 ? "entry" : "entries"}
              </span>
            </div>
          </div>

          {/* Severity Filter Pills */}
          {savedEntries.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(["All", ...SYMPTOM_SEVERITIES] as const).map((level) => {
                const active = severityFilter === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSeverityFilter(level)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[#AD7561] bg-[#AD7561] text-[#FFFCF9]"
                        : "border-[#E5D9CF] bg-[#F7F4F0] text-[#89776D] hover:border-[#AD7561]/50 hover:text-[#49362F]"
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          )}

          {loadingEntries ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#E5D9CF] bg-[#F7F4F0] p-6 text-sm text-[#89776D]">
              <Loader2 className="h-4 w-4 animate-spin text-[#AD7561]" />
              <span>Loading your symptom history...</span>
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="space-y-3 rounded-2xl border border-[#AD7561]/40 bg-[#E9D9CC] p-4 text-sm text-[#49362F]"
            >
              <p>{loadError}</p>
              <button
                type="button"
                onClick={handleReloadEntries}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-4 py-1.5 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#EEE7DF]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#AD7561]" />
                Try again
              </button>
            </div>
          ) : savedEntries.length === 0 ? (
            <div className="space-y-1.5 rounded-2xl border border-dashed border-[#E5D9CF] bg-[#F7F4F0] p-6 text-center">
              <p className="text-sm font-medium text-[#49362F]">
                No symptom entries saved yet
              </p>
              <p className="text-xs leading-relaxed text-[#89776D]">
                Choose a date, select any symptoms and severity on the left,
                and click{" "}
                <strong className="text-[#49362F]">
                  Save Symptom Entry
                </strong>{" "}
                to build your private journal.
              </p>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="space-y-2 rounded-2xl border border-dashed border-[#E5D9CF] bg-[#F7F4F0] p-5 text-center">
              <p className="text-sm font-medium text-[#49362F]">
                No {severityFilter.toLowerCase()} entries found
              </p>
              <button
                type="button"
                onClick={() => setSeverityFilter("All")}
                className="cursor-pointer rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-3.5 py-1 text-xs font-semibold text-[#49362F] hover:bg-[#EEE7DF]"
              >
                Show all entries
              </button>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {filteredEntries.map((entry) => {
                const isEditing = editingId === entry.id;
                const isDeleting = deletingId === entry.id;

                return (
                  <li
                    key={entry.id}
                    className={`space-y-3 rounded-2xl border p-4 transition-colors ${
                      isEditing
                        ? "border-[#AD7561] bg-[#E9D9CC]/60"
                        : "border-[#E5D9CF] bg-[#F7F4F0]/75 hover:border-[#AD7561]/50"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#49362F]">
                          {formatReadableDate(entry.date)}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getSeverityBadgeClass(
                            entry.severity
                          )}`}
                        >
                          {entry.severity}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditEntry(entry)}
                          disabled={submitting || isDeleting}
                          aria-label={`Edit symptom entry for ${entry.date}`}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E5D9CF] bg-[#EBD2BF]/65 px-3 py-1.5 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#AD7561] hover:text-[#FFFCF9] disabled:opacity-60"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          disabled={submitting || Boolean(deletingId)}
                          aria-label={`Delete symptom entry for ${entry.date}`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E5D9CF] bg-[#FFFCF9] text-[#89776D] transition-colors hover:border-[#AD7561] hover:bg-[#E9D9CC] hover:text-[#49362F] disabled:opacity-60"
                        >
                          {isDeleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {entry.symptoms.map((symptom) => (
                        <span
                          key={symptom}
                          className="rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-2.5 py-1 text-xs font-medium text-[#49362F]"
                        >
                          {symptom}
                        </span>
                      ))}
                    </div>

                    {entry.notes && (
                      <p className="break-words rounded-xl border border-[#E5D9CF] bg-[#FFFCF9] px-3 py-2 text-xs leading-relaxed text-[#89776D]">
                        {entry.notes}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Medical Safety Disclaimer */}
      <section className="rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF] p-5 sm:p-6">
        <p className="text-xs leading-6 text-[#49362F] sm:text-sm">
          <strong>Remember:</strong> CyclHer is a personal symptom-recording
          and educational space—it does not diagnose conditions, identify
          hormonal disorders, or replace professional medical advice. If you
          have persistent or concerning symptoms, please consult a qualified
          healthcare professional.
        </p>
      </section>
    </div>
  );
}
