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
    activeClass: "border-sage bg-sage-soft text-sage-dark shadow-xs",
    badgeClass: "border-sage-border bg-sage-soft text-sage-dark",
  },
  {
    value: "Moderate",
    hint: "Affects comfort or focus",
    activeClass: "border-berry bg-berry-soft text-berry-dark shadow-xs",
    badgeClass: "border-berry-border bg-berry-soft text-berry-dark",
  },
  {
    value: "Severe",
    hint: "Intense, disrupts daily routine",
    activeClass: "border-ink bg-ink text-white shadow-xs",
    badgeClass: "border-ink bg-ink text-white",
  },
];

function getSeverityBadgeClass(severity: SymptomSeverity): string {
  return (
    SEVERITY_OPTIONS.find((opt) => opt.value === severity)?.badgeClass ??
    "border-berry-border bg-berry-soft text-berry-dark"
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
      <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="h-10 w-40 rounded-full bg-berry-soft animate-pulse" />
          <div className="h-20 w-2/3 rounded-3xl bg-surface border border-line animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 h-[560px] rounded-[2rem] bg-surface border border-berry-border animate-pulse" />
            <div className="lg:col-span-5 h-[560px] rounded-[2rem] bg-surface border border-berry-border animate-pulse" />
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
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-berry">
                WELLHER / FEMTECH / SYMPTOM JOURNAL
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
                Symptom <span className="text-berry">Journal</span>
              </h1>
              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-ink-muted">
                Record your daily physical and emotional experiences, rate
                overall intensity, and keep personal notes securely in your
                private WellHer account.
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
              <CalendarDays className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-soft">Selected Date</p>
              <p className="font-display text-lg font-semibold text-ink truncate">
                {activeDate ? formatReadableDate(activeDate) : "Choose date"}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-sage-border bg-surface p-5 shadow-card card-lift flex items-center gap-4">
            <div className="h-11 w-11 rounded-2xl bg-sage-soft border border-sage-border flex items-center justify-center text-sage-dark shrink-0 font-display text-lg font-bold">
              {loadingEntries ? (
                <Loader2 className="h-5 w-5 animate-spin text-sage-dark" />
              ) : (
                savedEntries.length
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-soft">
                Saved Entries
              </p>
              <p className="text-sm font-semibold text-ink truncate">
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

          <div className="rounded-3xl border border-line-strong bg-surface p-5 shadow-card card-lift flex items-center gap-4">
            <div className="h-11 w-11 rounded-2xl bg-cream-soft border border-berry-border flex items-center justify-center text-ink shrink-0">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-soft">Latest Log</p>
              <p className="text-sm font-semibold text-ink truncate">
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
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Symptom Entry Form */}
          <div className="lg:col-span-7 rounded-[2rem] border border-berry-border bg-surface p-5 sm:p-7 shadow-card animate-fade-up-delay-1 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-line">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                  {editingId ? "Update Entry" : "New Entry"}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-0.5">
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
                  className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-cream px-3.5 py-2 text-xs font-medium text-ink-muted hover:bg-berry-soft hover:text-berry-dark disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {editingId ? "Cancel Edit" : "Reset"}
                </button>
              )}
            </div>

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

            <form onSubmit={handleSave} className="space-y-6" noValidate>
              {/* 1. Selected Date */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="symptom-entry-date"
                    className="block text-sm font-semibold text-ink"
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
                      className="rounded-full border border-sage-border bg-sage-soft px-3 py-1 text-xs font-semibold text-sage-dark hover:bg-sage hover:text-white transition-colors cursor-pointer"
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
                  className="w-full sm:max-w-xs rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-sm text-ink focus:border-berry focus:bg-surface focus:outline-none focus:ring-2 focus:ring-berry/20 disabled:opacity-60"
                />

                {existingEntryForActiveDate && (
                  <div className="rounded-2xl border border-berry-border bg-berry-soft/75 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-berry-dark">
                    <span>
                      You already logged symptoms for{" "}
                      <strong>{formatReadableDate(activeDate)}</strong>.
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleEditEntry(existingEntryForActiveDate)
                      }
                      className="rounded-full bg-berry px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-berry-dark transition-colors cursor-pointer"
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
                    <p className="text-sm font-semibold text-ink">
                      2. Select symptoms experienced
                    </p>
                    <p className="text-xs text-ink-soft">
                      Choose all categories that apply for this day.
                    </p>
                  </div>
                  <span className="rounded-full bg-berry-soft border border-berry-border px-3 py-1 text-xs font-semibold text-berry-dark">
                    {selectedSymptoms.length} selected
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Symptom categories"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                >
                  {SYMPTOM_CATEGORIES.map((category) => {
                    const checked = selectedSymptoms.includes(category);
                    return (
                      <label
                        key={category}
                        className={`group flex items-start gap-3 rounded-2xl border p-3.5 transition-all duration-200 cursor-pointer ${
                          checked
                            ? "border-berry bg-berry-soft/85 text-ink shadow-xs"
                            : "border-line bg-cream/45 text-ink hover:border-berry-border hover:bg-berry-soft/40"
                        } ${submitting ? "opacity-60 pointer-events-none" : ""}`}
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
                              ? "border-berry bg-berry text-white"
                              : "border-line-strong bg-surface text-transparent group-hover:border-berry"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-ink">
                            {category}
                          </span>
                          <span className="block text-xs text-ink-muted mt-0.5 leading-snug">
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
                  <p className="text-sm font-semibold text-ink">
                    3. Overall severity
                  </p>
                  <p className="text-xs text-ink-soft">
                    Select how mild, moderate, or severe your day felt overall.
                  </p>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Symptom severity"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  {SEVERITY_OPTIONS.map((option) => {
                    const isSelected = severity === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`rounded-2xl border p-3.5 transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? option.activeClass
                            : "border-line bg-cream/45 text-ink hover:border-berry-border hover:bg-berry-soft/40"
                        } ${submitting ? "opacity-60 pointer-events-none" : ""}`}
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
                          className={`block text-xs mt-1 ${
                            isSelected && option.value === "Severe"
                              ? "text-white/80"
                              : "text-ink-muted"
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
                    className="block text-sm font-semibold text-ink"
                  >
                    4. Personal notes{" "}
                    <span className="font-normal text-ink-soft">
                      (optional)
                    </span>
                  </label>
                  <span
                    className={`text-xs tabular-nums ${
                      notes.length >= MAX_SYMPTOM_NOTES_LENGTH
                        ? "font-semibold text-berry-dark"
                        : "text-ink-soft"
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
                  className="w-full rounded-2xl border border-line-strong bg-cream/60 px-4 py-3 text-sm text-ink placeholder:text-ink-soft focus:border-berry focus:bg-surface focus:outline-none focus:ring-2 focus:ring-berry/20 disabled:opacity-60 resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-gradient-to-r from-berry to-berry-dark px-6 py-3 text-sm font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 cursor-pointer"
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
          <div className="lg:col-span-5 rounded-[2rem] border border-line bg-surface p-5 sm:p-7 shadow-card animate-fade-up-delay-2 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-line">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                  History
                </p>
                <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                  Previous Entries
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReloadEntries}
                  disabled={loadingEntries}
                  aria-label="Refresh symptom history"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-cream text-ink-muted hover:border-berry-border hover:text-berry-dark disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      loadingEntries ? "animate-spin" : ""
                    }`}
                  />
                </button>
                <span className="rounded-full bg-berry-soft border border-berry-border px-3 py-1 text-xs font-semibold text-berry-dark">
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
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "border-berry bg-berry text-white"
                          : "border-line-strong bg-cream/60 text-ink-muted hover:border-berry-border hover:text-berry-dark"
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            )}

            {loadingEntries ? (
              <div className="rounded-2xl border border-berry-border bg-cream/60 p-6 flex items-center justify-center gap-3 text-sm text-ink-muted">
                <Loader2 className="h-4 w-4 animate-spin text-berry" />
                <span>Loading your symptom history...</span>
              </div>
            ) : loadError ? (
              <div
                role="alert"
                className="rounded-2xl border border-blush-border bg-blush-soft p-4 space-y-3 text-sm text-blush-dark"
              >
                <p>{loadError}</p>
                <button
                  type="button"
                  onClick={handleReloadEntries}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blush-border bg-surface px-4 py-1.5 text-xs font-semibold text-blush-dark hover:bg-blush-soft transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Try again
                </button>
              </div>
            ) : savedEntries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-berry-border bg-cream/60 p-6 text-center space-y-1.5">
                <p className="text-sm font-medium text-ink">
                  No symptom entries saved yet
                </p>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Choose a date, select any symptoms and severity on the left,
                  and click{" "}
                  <strong className="text-berry-dark">
                    Save Symptom Entry
                  </strong>{" "}
                  to build your private journal.
                </p>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line-strong bg-cream/60 p-5 text-center space-y-2">
                <p className="text-sm font-medium text-ink">
                  No {severityFilter.toLowerCase()} entries found
                </p>
                <button
                  type="button"
                  onClick={() => setSeverityFilter("All")}
                  className="rounded-full border border-berry-border bg-surface px-3.5 py-1 text-xs font-semibold text-berry-dark hover:bg-berry-soft cursor-pointer"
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
                      className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                        isEditing
                          ? "border-berry bg-berry-soft/60"
                          : "border-line bg-cream/45 hover:border-berry-border"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-ink">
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
                            className="inline-flex items-center gap-1 rounded-full border border-sage-border bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage-dark hover:bg-sage hover:text-white disabled:opacity-60 transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(entry.id)}
                            disabled={submitting || Boolean(deletingId)}
                            aria-label={`Delete symptom entry for ${entry.date}`}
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

                      <div className="flex flex-wrap gap-1.5">
                        {entry.symptoms.map((symptom) => (
                          <span
                            key={symptom}
                            className="rounded-full border border-berry-border bg-surface px-2.5 py-1 text-xs font-medium text-ink"
                          >
                            {symptom}
                          </span>
                        ))}
                      </div>

                      {entry.notes && (
                        <p className="rounded-xl bg-surface/90 border border-line px-3 py-2 text-xs leading-relaxed text-ink-muted break-words">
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
        <section className="rounded-2xl border border-berry-border bg-berry-soft p-5 sm:p-6">
          <p className="text-xs sm:text-sm leading-6 text-ink">
            <strong>Remember:</strong> CyclHer is a personal symptom-recording
            and educational space—it does not diagnose conditions, identify
            hormonal disorders, or replace professional medical advice. If you
            have persistent or concerning symptoms, please consult a qualified
            healthcare professional.
          </p>
        </section>
      </div>
    </div>
  );
}
