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
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CalendarHeart,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  ExternalLink,
  Globe2,
  HeartHandshake,
  History,
  Loader2,
  NotebookPen,
  Sparkles,
  Stethoscope,
  Trash2,
} from "lucide-react";
import type { ApiResponse } from "@/types/api";
import {
  EXPLORE_LANGUAGE_CODES,
  EXPLORE_LANGUAGES,
  type ExploreHormoneTopicId,
  type ExploreLanguageCode,
  type ExploreLearningProgress,
  type ExploreMythTopicId,
  type ExplorePhaseTopicId,
  type ExploreProgressData,
  type ExploreTopicId,
} from "@/types/femtech";
import {
  EXPLORE_LANGUAGE_STORAGE_KEY,
  EXPLORE_LOCALES,
  resolveExploreTopicSummary,
} from "./explore/exploreCatalog";
import {
  CycleRhythmWave,
  HormoneSparkline,
  PhaseIllustration,
} from "./explore/ExploreVisuals";

const LANGUAGE_CHANGE_EVENT = "cyclher-explore-language-change";
const MOUNT_SUBSCRIBE = () => () => {};
let inMemoryLanguage: ExploreLanguageCode | null = null;

function subscribeLanguagePreference(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LANGUAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, callback);
  };
}

function readStoredLanguage(): ExploreLanguageCode {
  if (inMemoryLanguage) return inMemoryLanguage;

  try {
    const raw = window.localStorage.getItem(EXPLORE_LANGUAGE_STORAGE_KEY);
    if (
      raw &&
      (EXPLORE_LANGUAGE_CODES as readonly string[]).includes(raw)
    ) {
      inMemoryLanguage = raw as ExploreLanguageCode;
      return inMemoryLanguage;
    }
  } catch (error) {
    console.error("Unable to read the CyclHer Explore language.", error);
  }
  return "en";
}

function writeStoredLanguage(code: ExploreLanguageCode) {
  inMemoryLanguage = code;
  try {
    window.localStorage.setItem(EXPLORE_LANGUAGE_STORAGE_KEY, code);
  } catch (error) {
    console.error("Unable to save the CyclHer Explore language.", error);
  }
  window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
}

export function HormoneAwarenessWorkspace() {
  const isClient = useSyncExternalStore(
    MOUNT_SUBSCRIBE,
    () => true,
    () => false
  );

  const selectedLanguage = useSyncExternalStore(
    subscribeLanguagePreference,
    readStoredLanguage,
    () => "en" as ExploreLanguageCode
  );

  const locale = EXPLORE_LOCALES[selectedLanguage];

  const [activePhaseId, setActivePhaseId] =
    useState<ExplorePhaseTopicId>("phase:menstrual");
  const [activeHormoneId, setActiveHormoneId] =
    useState<ExploreHormoneTopicId>("hormone:estrogen");
  const [revealedMyths, setRevealedMyths] = useState<
    Record<ExploreMythTopicId, boolean>
  >({
    "myth:irregular-cycles": false,
    "myth:day-14-ovulation": false,
    "myth:severe-pain-normal": false,
    "myth:static-hormones": false,
    "myth:period-pregnancy": false,
    "myth:app-measures-hormones": false,
  });
  const [factIndex, setFactIndex] = useState(0);

  const [progress, setProgress] = useState<ExploreLearningProgress>({
    preferredLanguage: "en",
    savedTopicIds: [],
    recentTopicIds: [],
    continueTopicId: null,
  });
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [progressError, setProgressError] = useState<string | null>(null);

  // Load user's private learning space from MongoDB on mount.
  useEffect(() => {
    let cancelled = false;

    fetch("/api/femtech/explore", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response
          .json()
          .catch(() => null)) as ApiResponse<ExploreProgressData> | null;
        if (cancelled) return;

        if (!response.ok || !body?.success) {
          setProgressError(
            body?.message || "Unable to load your saved learning space."
          );
          setLoadingProgress(false);
          return;
        }

        const serverProgress = body.data.progress;
        setProgress(serverProgress);
        setProgressError(null);
        setLoadingProgress(false);

        // Adopt server language only if the device has not saved a local preference yet.
        try {
          const hasLocalPreference = Boolean(
            window.localStorage.getItem(EXPLORE_LANGUAGE_STORAGE_KEY)
          );
          if (
            !hasLocalPreference &&
            serverProgress.preferredLanguage &&
            serverProgress.preferredLanguage !== "en"
          ) {
            writeStoredLanguage(serverProgress.preferredLanguage);
          }
        } catch {
          // Ignore storage read errors.
        }
      })
      .catch(() => {
        if (cancelled) return;
        setProgressError("Unable to sync your saved learning space.");
        setLoadingProgress(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const syncProgressUpdate = async (payload: {
    preferredLanguage?: ExploreLanguageCode;
    recordTopicId?: ExploreTopicId;
    toggleSaveTopicId?: ExploreTopicId;
    clearRecent?: boolean;
  }) => {
    setProgressError(null);

    try {
      const response = await fetch("/api/femtech/explore", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response
        .json()
        .catch(() => null)) as ApiResponse<ExploreProgressData> | null;

      if (!response.ok || !body?.success) {
        setProgressError(body?.message || locale.learningSpace.syncError);
        return;
      }

      setProgress(body.data.progress);
    } catch {
      setProgressError(locale.learningSpace.syncError);
    }
  };

  const handleSelectLanguage = (code: ExploreLanguageCode) => {
    writeStoredLanguage(code);
    void syncProgressUpdate({ preferredLanguage: code });
  };

  const recordTopicVisit = (topicId: ExploreTopicId) => {
    setProgress((prev) => ({
      ...prev,
      recentTopicIds: [
        topicId,
        ...prev.recentTopicIds.filter((id) => id !== topicId),
      ].slice(0, 8),
      continueTopicId: topicId,
    }));
    void syncProgressUpdate({ recordTopicId: topicId });
  };

  const handleToggleSaveTopic = (topicId: ExploreTopicId) => {
    setProgress((prev) => {
      const exists = prev.savedTopicIds.includes(topicId);
      return {
        ...prev,
        savedTopicIds: exists
          ? prev.savedTopicIds.filter((id) => id !== topicId)
          : [topicId, ...prev.savedTopicIds],
      };
    });
    void syncProgressUpdate({ toggleSaveTopicId: topicId });
  };

  const handleClearRecent = () => {
    setProgress((prev) => ({
      ...prev,
      recentTopicIds: [],
      continueTopicId: null,
    }));
    void syncProgressUpdate({ clearRecent: true });
  };

  const handleSelectPhase = (phaseId: ExplorePhaseTopicId) => {
    setActivePhaseId(phaseId);
    recordTopicVisit(phaseId);
  };

  const handleSelectHormone = (hormoneId: ExploreHormoneTopicId) => {
    setActiveHormoneId(hormoneId);
    recordTopicVisit(hormoneId);
  };

  const handleToggleMyth = (mythId: ExploreMythTopicId) => {
    const willReveal = !revealedMyths[mythId];
    setRevealedMyths((prev) => ({
      ...prev,
      [mythId]: willReveal,
    }));
    if (willReveal) {
      recordTopicVisit(mythId);
    }
  };

  const handleNextFact = () => {
    const nextIdx = (factIndex + 1) % locale.facts.length;
    setFactIndex(nextIdx);
    const nextFact = locale.facts[nextIdx];
    if (nextFact) {
      recordTopicVisit(nextFact.id);
    }
  };

  const handleJumpToTopic = (topicId: ExploreTopicId) => {
    let targetSectionId = "explore-cycle";

    if (topicId.startsWith("phase:")) {
      setActivePhaseId(topicId as ExplorePhaseTopicId);
      targetSectionId = "explore-cycle";
    } else if (topicId.startsWith("hormone:")) {
      setActiveHormoneId(topicId as ExploreHormoneTopicId);
      targetSectionId = "explore-hormones";
    } else if (topicId.startsWith("myth:")) {
      const mythId = topicId as ExploreMythTopicId;
      setRevealedMyths((prev) => ({ ...prev, [mythId]: true }));
      targetSectionId = "explore-myths";
    } else if (topicId.startsWith("fact:")) {
      const idx = locale.facts.findIndex((item) => item.id === topicId);
      if (idx >= 0) {
        setFactIndex(idx);
      }
      targetSectionId = "explore-facts";
    }

    const sectionEl = document.getElementById(targetSectionId);
    sectionEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="h-10 w-44 rounded-full bg-berry-soft animate-pulse" />
          <div className="h-28 w-2/3 rounded-3xl bg-surface border border-line animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="h-40 rounded-3xl bg-surface border border-berry-border animate-pulse" />
            <div className="h-40 rounded-3xl bg-surface border border-berry-border animate-pulse" />
            <div className="h-40 rounded-3xl bg-surface border border-berry-border animate-pulse" />
            <div className="h-40 rounded-3xl bg-surface border border-berry-border animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const activePhase =
    locale.phases.find((phase) => phase.id === activePhaseId) ??
    locale.phases[0];
  const currentFact = locale.facts[factIndex] ?? locale.facts[0];
  const continueSummary = progress.continueTopicId
    ? resolveExploreTopicSummary(progress.continueTopicId, locale)
    : null;

  const recentSummaries = progress.recentTopicIds
    .map((id) => resolveExploreTopicSummary(id, locale))
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const savedSummaries = progress.savedTopicIds
    .map((id) => resolveExploreTopicSummary(id, locale))
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 sm:py-10 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-12">
        {/* Top Navigation + Editorial Hero + Language Selector */}
        <section className="space-y-6 animate-fade-up">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/femtech"
              className="inline-flex items-center gap-2 rounded-full border border-berry-border bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-berry-dark shadow-xs hover:bg-berry-soft transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {locale.nav.backToCyclher}
            </Link>

            <Link
              href="/femtech/calendar"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-ink-muted shadow-xs hover:border-berry-border hover:text-berry-dark transition-colors"
            >
              {locale.nav.calendarLink}
            </Link>

            <Link
              href="/femtech/symptoms"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-ink-muted shadow-xs hover:border-berry-border hover:text-berry-dark transition-colors"
            >
              {locale.nav.journalLink}
            </Link>

            <Link
              href="/femtech/insights"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-ink-muted shadow-xs hover:border-berry-border hover:text-berry-dark transition-colors"
            >
              {locale.nav.insightsLink}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] border border-berry-border bg-gradient-to-br from-surface via-cream-soft/75 to-berry-soft/65 p-6 sm:p-9 shadow-soft space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-berry">
                  {locale.hero.eyebrow}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
                  {locale.hero.titleStart}{" "}
                  <span className="text-berry">
                    {locale.hero.titleHighlight}
                  </span>
                </h1>
                <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                  {locale.hero.subtitle}
                </p>
              </div>

              <div className="inline-flex items-center gap-2 self-start rounded-full border border-sage-border bg-sage-soft px-4 py-2 text-xs font-semibold text-sage-dark shrink-0">
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>{locale.hero.educationalBadge}</span>
              </div>
            </div>

            {/* E. Learn in Your Language */}
            <div className="rounded-3xl border border-berry-border bg-surface/95 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-berry-dark">
                  <Globe2 className="h-4 w-4 text-berry" />
                  <span>{locale.hero.languageLabel}</span>
                </div>
                <span className="text-xs text-ink-soft">
                  {locale.hero.languageSavedHint}
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label={locale.hero.languageLabel}
                className="flex flex-wrap gap-2"
              >
                {EXPLORE_LANGUAGES.map((lang) => {
                  const active = selectedLanguage === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                        active
                          ? "border-berry bg-berry text-white shadow-sm"
                          : "border-line-strong bg-cream/60 text-ink hover:border-berry-border hover:bg-berry-soft/60"
                      }`}
                    >
                      <span>{lang.nativeName}</span>
                      {lang.code !== "en" && (
                        <span
                          className={`text-[10px] font-medium ${
                            active ? "text-ink-muted" : "text-ink-soft"
                          }`}
                        >
                          {lang.englishName}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* F. Your Learning Space */}
        <section
          id="explore-learning-space"
          className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-5 animate-fade-up-delay-1"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-line">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                {locale.learningSpace.eyebrow}
              </p>
              <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                {locale.learningSpace.title}
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted mt-1">
                {locale.learningSpace.subtitle}
              </p>
            </div>
            {loadingProgress && (
              <span className="inline-flex items-center gap-2 rounded-full bg-cream-soft px-3 py-1 text-xs text-ink-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-berry" />
                {locale.learningSpace.syncLoading}
              </span>
            )}
          </div>

          {progressError && (
            <p
              role="alert"
              className="rounded-2xl border border-blush-border bg-blush-soft px-4 py-2.5 text-xs text-blush-dark"
            >
              {progressError}
            </p>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Continue Learning */}
            <div className="lg:col-span-4 rounded-2xl border border-sage-border bg-sage-soft/55 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sage-dark">
                  <Compass className="h-3.5 w-3.5" />
                  {locale.learningSpace.continueLabel}
                </span>
                {continueSummary ? (
                  <>
                    <p className="text-[11px] font-semibold text-berry-dark">
                      {continueSummary.kindLabel}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-ink">
                      {continueSummary.title}
                    </h3>
                    <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                      {continueSummary.subtitle}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {locale.learningSpace.continueEmpty}
                  </p>
                )}
              </div>
              {continueSummary && (
                <button
                  type="button"
                  onClick={() => handleJumpToTopic(continueSummary.id)}
                  className="inline-flex items-center justify-center gap-1.5 self-start rounded-full bg-sage px-4 py-2 text-xs font-semibold text-white hover:bg-sage-dark transition-colors cursor-pointer"
                >
                  {locale.learningSpace.continueCta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Recently Explored */}
            <div className="lg:col-span-4 rounded-2xl border border-line bg-cream/60 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <History className="h-3.5 w-3.5 text-berry" />
                  {locale.learningSpace.recentLabel}
                </span>
                {recentSummaries.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearRecent}
                    className="text-[11px] font-medium text-ink-soft hover:text-berry-dark cursor-pointer"
                  >
                    {locale.learningSpace.clearRecent}
                  </button>
                )}
              </div>

              {recentSummaries.length === 0 ? (
                <p className="text-xs text-ink-muted leading-relaxed">
                  {locale.learningSpace.recentEmpty}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {recentSummaries.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => handleJumpToTopic(topic.id)}
                      className="rounded-full border border-berry-border bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-berry hover:bg-berry-soft/60 transition-colors cursor-pointer text-left"
                    >
                      {topic.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Saved Educational Cards */}
            <div className="lg:col-span-4 rounded-2xl border border-berry-border bg-berry-soft/45 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-berry-dark">
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  {locale.learningSpace.savedLabel}
                </span>
                <span className="rounded-full bg-surface border border-berry-border px-2.5 py-0.5 text-[11px] font-semibold text-berry-dark">
                  {savedSummaries.length}
                </span>
              </div>

              {savedSummaries.length === 0 ? (
                <p className="text-xs text-ink-muted leading-relaxed">
                  {locale.learningSpace.savedEmpty}
                </p>
              ) : (
                <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {savedSummaries.map((topic) => (
                    <li
                      key={topic.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-berry-border bg-surface px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleJumpToTopic(topic.id)}
                        className="min-w-0 text-left cursor-pointer"
                      >
                        <span className="block text-[10px] font-semibold text-berry-dark">
                          {topic.kindLabel}
                        </span>
                        <span className="block text-xs font-semibold text-ink truncate">
                          {topic.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleSaveTopic(topic.id)}
                        aria-label={`${locale.learningSpace.removeSaved} ${topic.title}`}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-blush-soft hover:text-blush-dark transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* A. Explore Your Cycle */}
        <section id="explore-cycle" className="space-y-6 animate-fade-up-delay-1">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
              {locale.cycleSection.eyebrow}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              {locale.cycleSection.title}
            </h2>
            <p className="text-sm text-ink-muted max-w-2xl">
              {locale.cycleSection.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {locale.phases.map((phase) => {
              const isSelected = phase.id === activePhase.id;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => handleSelectPhase(phase.id)}
                  aria-pressed={isSelected}
                  className={`text-left rounded-3xl border p-5 transition-all duration-300 cursor-pointer flex flex-col justify-between gap-4 ${
                    isSelected
                      ? "border-berry bg-surface shadow-hover -translate-y-1 ring-2 ring-berry/20"
                      : "border-berry-border bg-surface/90 hover:bg-surface hover:-translate-y-0.5 hover:shadow-card"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <PhaseIllustration
                        phaseId={phase.id}
                        active={isSelected}
                      />
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          isSelected
                            ? "border-berry bg-berry text-white"
                            : "border-berry-border bg-berry-soft text-berry-dark"
                        }`}
                      >
                        {isSelected
                          ? locale.cycleSection.activeTag
                          : phase.orderLabel}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-xl font-semibold text-ink">
                        {phase.name}
                      </h3>
                      <p className="text-xs font-medium text-berry-dark mt-0.5">
                        {phase.windowLabel}
                      </p>
                    </div>

                    <p className="text-xs leading-relaxed text-ink-muted">
                      {phase.hookLine}
                    </p>
                  </div>

                  <span className="text-[11px] font-semibold text-berry-dark">
                    {locale.cycleSection.selectPrompt} →
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Phase Detail Stage */}
          <article
            key={`${selectedLanguage}-${activePhase.id}`}
            className="rounded-[2rem] border border-berry-border bg-surface p-6 sm:p-8 shadow-card space-y-6 animate-pop-in"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-line">
              <div className="flex items-center gap-4">
                <PhaseIllustration phaseId={activePhase.id} active />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-berry px-3 py-1 text-xs font-semibold text-white">
                      {activePhase.orderLabel}
                    </span>
                    <span className="rounded-full border border-line-strong bg-cream px-3 py-1 text-xs font-medium text-ink-muted">
                      {activePhase.windowLabel}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-2">
                    {activePhase.name}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleToggleSaveTopic(activePhase.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  progress.savedTopicIds.includes(activePhase.id)
                    ? "border-sage-border bg-sage-soft text-sage-dark"
                    : "border-berry-border bg-cream text-berry-dark hover:bg-berry-soft"
                }`}
              >
                {progress.savedTopicIds.includes(activePhase.id) ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    {locale.learningSpace.savedButton}
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" />
                    {locale.learningSpace.saveButton}
                  </>
                )}
              </button>
            </div>

            {/* Illustrative Rhythm Wave */}
            <div className="space-y-2">
              <CycleRhythmWave
                activePhaseId={activePhase.id}
                phaseNames={[
                  locale.phases[0].name,
                  locale.phases[1].name,
                  locale.phases[2].name,
                  locale.phases[3].name,
                ]}
              />
              <p className="text-[11px] text-ink-soft">
                {locale.cycleSection.waveCaption}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-berry-border bg-berry-soft/45 p-5 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-berry-dark">
                  {locale.cycleSection.whatHappensHeading}
                </p>
                <p className="text-sm leading-relaxed text-ink">
                  {activePhase.whatHappens}
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-cream/65 p-5 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-berry-dark">
                  {locale.cycleSection.hormoneShiftHeading}
                </p>
                <p className="text-sm leading-relaxed text-ink">
                  {activePhase.hormoneShift}
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-surface-muted p-5 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink">
                  {locale.cycleSection.experiencesHeading}
                </p>
                <ul className="space-y-2">
                  {activePhase.experiences.map((exp) => (
                    <li
                      key={exp}
                      className="flex items-start gap-2.5 text-sm text-ink-muted"
                    >
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-berry shrink-0" />
                      <span>{exp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-sage-border bg-sage-soft/55 p-5 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-sage-dark">
                  {locale.cycleSection.gentleCareHeading}
                </p>
                <ul className="space-y-2">
                  {activePhase.gentleCare.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-2.5 text-sm text-ink"
                    >
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-sage-dark shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="rounded-2xl border border-line bg-cream-soft/75 px-4 py-3 text-xs sm:text-sm text-ink-muted">
              {activePhase.educationalNote}
            </p>
          </article>
        </section>

        {/* B. Meet Your Hormones */}
        <section id="explore-hormones" className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
              {locale.hormoneSection.eyebrow}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              {locale.hormoneSection.title}
            </h2>
            <p className="text-sm text-ink-muted max-w-2xl">
              {locale.hormoneSection.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {locale.hormones.map((hormone) => {
              const isSelected = activeHormoneId === hormone.id;
              const isSaved = progress.savedTopicIds.includes(hormone.id);

              return (
                <article
                  key={hormone.id}
                  className={`rounded-[2rem] border p-6 sm:p-7 transition-all duration-300 space-y-4 ${
                    isSelected
                      ? "border-berry bg-surface shadow-hover ring-2 ring-berry/15"
                      : "border-berry-border bg-surface/95 shadow-card hover:-translate-y-0.5 hover:shadow-hover"
                  }`}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectHormone(hormone.id)}
                    onKeyDown={(event) => {
                      if (
                        !event.repeat &&
                        (event.key === "Enter" || event.key === " ")
                      ) {
                        event.preventDefault();
                        handleSelectHormone(hormone.id);
                      }
                    }}
                    aria-pressed={isSelected}
                    className="block w-full space-y-4 rounded-2xl text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry focus-visible:ring-offset-4 focus-visible:ring-offset-surface"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block rounded-full border border-berry-border bg-berry-soft px-3 py-0.5 text-[11px] font-semibold text-berry-dark">
                          {hormone.roleTag}
                        </span>
                        <h3 className="font-display text-2xl font-semibold text-ink mt-2">
                          {hormone.name}
                        </h3>
                        <p className="text-xs text-ink-soft mt-0.5">
                          {locale.hormoneSection.originLabel}:{" "}
                          <span className="text-ink font-medium">
                            {hormone.origin}
                          </span>
                        </p>
                      </div>

                      <span className="inline-flex h-11 min-w-[46px] items-center justify-center rounded-2xl border border-berry-border bg-cream-soft px-3 text-sm font-bold text-ink shrink-0">
                        {hormone.symbol}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-berry-dark">
                      {hormone.storyHeadline}
                    </p>

                    <div className="rounded-2xl border border-line bg-cream/65 p-3.5 space-y-1.5">
                      <HormoneSparkline hormoneId={hormone.id} />
                      <p className="text-[11px] font-medium text-ink-muted">
                        {locale.hormoneSection.rhythmLabel}: {hormone.rhythmNote}
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-ink-muted">
                      {hormone.visualStory}
                    </p>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleToggleSaveTopic(hormone.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        isSaved
                          ? "border-sage-border bg-sage-soft text-sage-dark"
                          : "border-line-strong bg-cream text-ink-muted hover:border-berry-border hover:text-berry-dark"
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          {locale.learningSpace.savedButton}
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" />
                          {locale.learningSpace.saveButton}
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* C. Myth vs Fact */}
        <section id="explore-myths" className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
              {locale.mythSection.eyebrow}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              {locale.mythSection.title}
            </h2>
            <p className="text-sm text-ink-muted max-w-2xl">
              {locale.mythSection.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {locale.myths.map((card) => {
              const revealed = Boolean(revealedMyths[card.id]);
              const isSaved = progress.savedTopicIds.includes(card.id);

              return (
                <article
                  key={card.id}
                  className={`rounded-[2rem] border p-6 shadow-card flex flex-col justify-between gap-5 transition-all duration-300 ${
                    revealed
                      ? "border-sage-border bg-surface"
                      : "border-berry-border bg-surface"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                          revealed
                            ? "border-sage-border bg-sage-soft text-sage-dark"
                            : "border-berry-border bg-berry-soft text-berry-dark"
                        }`}
                      >
                        {revealed
                          ? locale.mythSection.factBadge
                          : locale.mythSection.mythBadge}
                      </span>
                      <span className="text-[11px] font-medium text-ink-soft">
                        {card.topicTag}
                      </span>
                    </div>

                    {!revealed ? (
                      <p className="font-display text-lg font-semibold leading-snug text-ink">
                        “{card.myth}”
                      </p>
                    ) : (
                      <div className="space-y-3 animate-pop-in">
                        <p className="text-sm font-medium leading-relaxed text-ink">
                          {card.fact}
                        </p>
                        <p className="rounded-2xl border border-sage-border bg-sage-soft/55 px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
                          {card.whyItMatters}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-line">
                    <button
                      type="button"
                      onClick={() => handleToggleMyth(card.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        revealed
                          ? "border-line-strong bg-cream text-ink hover:bg-berry-soft"
                          : "border-berry bg-berry text-white hover:bg-berry-dark"
                      }`}
                    >
                      {revealed ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          {locale.mythSection.hideButton}
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          {locale.mythSection.revealButton}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleSaveTopic(card.id)}
                      aria-label={`${locale.learningSpace.saveButton} ${card.topicTag}`}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                        isSaved
                          ? "border-sage-border bg-sage-soft text-sage-dark"
                          : "border-line-strong bg-cream text-ink-soft hover:border-berry-border hover:text-berry-dark"
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* D. Did You Know? (One Featured Fact at a Time) */}
        <section id="explore-facts" className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
              {locale.didYouKnowSection.eyebrow}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              {locale.didYouKnowSection.title}
            </h2>
            <p className="text-sm text-ink-muted max-w-2xl">
              {locale.didYouKnowSection.subtitle}
            </p>
          </div>

          <div
            key={`${selectedLanguage}-${currentFact.id}`}
            className="rounded-[2rem] border border-berry-border bg-gradient-to-br from-berry-soft/65 via-surface to-sage-soft/45 p-6 sm:p-9 shadow-soft space-y-6 animate-pop-in"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-berry px-3.5 py-1 text-xs font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                  {currentFact.category}
                </span>
                <span className="text-xs font-semibold text-ink-muted tabular-nums">
                  {locale.didYouKnowSection.factCounterLabel} {factIndex + 1} /{" "}
                  {locale.facts.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleToggleSaveTopic(currentFact.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  progress.savedTopicIds.includes(currentFact.id)
                    ? "border-sage-border bg-sage-soft text-sage-dark"
                    : "border-berry-border bg-surface text-berry-dark hover:bg-berry-soft"
                }`}
              >
                {progress.savedTopicIds.includes(currentFact.id) ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    {locale.learningSpace.savedButton}
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" />
                    {locale.learningSpace.saveButton}
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3 max-w-3xl">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink leading-snug">
                {currentFact.headline}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                {currentFact.detail}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2">
                {locale.facts.map((fact, idx) => (
                  <button
                    key={fact.id}
                    type="button"
                    onClick={() => {
                      setFactIndex(idx);
                      recordTopicVisit(fact.id);
                    }}
                    aria-label={`${locale.didYouKnowSection.factCounterLabel} ${
                      idx + 1
                    }`}
                    className={`h-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                      idx === factIndex
                        ? "w-7 bg-berry"
                        : "w-2.5 bg-berry-border hover:bg-berry/60"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleNextFact}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-berry-dark transition-colors cursor-pointer"
              >
                {locale.didYouKnowSection.exploreMoreButton}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* E. Hormonal Balance & When to Speak With a Healthcare Professional */}
        <section id="explore-care" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 rounded-[2rem] border border-berry-border bg-surface p-6 sm:p-8 shadow-card space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
              {locale.careSection.eyebrow}
            </p>
            <h2 className="font-display text-2xl font-semibold text-ink">
              {locale.careSection.balanceTitle}
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              {locale.careSection.balanceSummary}
            </p>
            <ul className="space-y-2.5 pt-2">
              {locale.careSection.balancePoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm text-ink"
                >
                  <CheckCircle2 className="h-4 w-4 text-sage-dark shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 rounded-[2rem] border border-sage-border bg-surface p-6 sm:p-8 shadow-card space-y-5">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-2xl bg-sage-soft border border-sage-border flex items-center justify-center text-sage-dark shrink-0">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  {locale.careSection.seekCareTitle}
                </h2>
                <p className="text-xs sm:text-sm text-ink-muted mt-1">
                  {locale.careSection.seekCareSubtitle}
                </p>
              </div>
            </div>

            <ul className="space-y-2.5">
              {locale.careSection.seekCarePoints.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-2xl border border-sage-border/70 bg-sage-soft/50 p-3 text-xs sm:text-sm text-ink leading-relaxed"
                >
                  <HeartHandshake className="h-4 w-4 text-sage-dark shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/femtech/calendar"
                className="inline-flex items-center gap-2 rounded-full bg-berry px-4 py-2.5 text-xs font-semibold text-white hover:bg-berry-dark transition-colors"
              >
                <CalendarHeart className="h-3.5 w-3.5" />
                {locale.careSection.calendarCta}
              </Link>
              <Link
                href="/femtech/symptoms"
                className="inline-flex items-center gap-2 rounded-full border border-berry-border bg-cream px-4 py-2.5 text-xs font-semibold text-berry-dark hover:bg-berry-soft transition-colors"
              >
                <NotebookPen className="h-3.5 w-3.5" />
                {locale.careSection.journalCta}
              </Link>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7 shadow-card space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-ink">
              {locale.references.title}
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              {locale.references.description}
            </p>
          </div>
          <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {[
              {
                label: locale.references.womensHealth,
                href: "https://www.womenshealth.gov/menstrual-cycle/your-menstrual-cycle",
              },
              {
                label: locale.references.nhs,
                href: "https://www.nhs.uk/conditions/periods/",
              },
              {
                label: locale.references.clevelandClinic,
                href: "https://my.clevelandclinic.org/health/articles/10132-menstrual-cycle",
              },
            ].map((reference) => (
              <li key={reference.href}>
                <a
                  href={reference.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-cream px-4 py-2.5 text-xs font-semibold text-berry-dark transition-colors hover:border-berry-border hover:bg-berry-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
                >
                  {reference.label}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Medical Responsibility & Privacy Footer */}
        <section className="rounded-2xl border border-berry-border bg-berry-soft p-5 sm:p-6 space-y-2">
          <p className="text-xs sm:text-sm leading-6 text-ink">
            <strong>{locale.disclaimer.title}:</strong> {locale.disclaimer.body}
          </p>
          <p className="text-xs text-ink-muted">{locale.disclaimer.notePrivacy}</p>
        </section>
      </div>
    </div>
  );
}
