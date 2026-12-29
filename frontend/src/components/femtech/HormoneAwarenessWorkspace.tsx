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
      <div className="space-y-6 pb-8">
        <div className="h-10 w-44 rounded-full bg-[#E9D9CC] animate-pulse" />
        <div className="h-28 w-2/3 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-40 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
          <div className="h-40 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
          <div className="h-40 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
          <div className="h-40 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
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
    <div className="space-y-10 pb-8">
      {/* Top Navigation + Editorial Hero + Language Selector */}
      <section className="space-y-6 animate-fade-up">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/femtech"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-4 py-2 text-xs font-semibold tracking-wide text-[#49362F] shadow-xs transition-colors hover:bg-[#EEE7DF]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#AD7561]" />
            {locale.nav.backToCyclher}
          </Link>

          <Link
            href="/femtech/calendar"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-4 py-2 text-xs font-semibold tracking-wide text-[#89776D] shadow-xs transition-colors hover:border-[#AD7561]/50 hover:text-[#49362F]"
          >
            {locale.nav.calendarLink}
          </Link>

          <Link
            href="/femtech/symptoms"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-4 py-2 text-xs font-semibold tracking-wide text-[#89776D] shadow-xs transition-colors hover:border-[#AD7561]/50 hover:text-[#49362F]"
          >
            {locale.nav.journalLink}
          </Link>

          <Link
            href="/femtech/insights"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-4 py-2 text-xs font-semibold tracking-wide text-[#89776D] shadow-xs transition-colors hover:border-[#AD7561]/50 hover:text-[#49362F]"
          >
            {locale.nav.insightsLink}
            <ArrowRight className="h-3.5 w-3.5 text-[#AD7561]" />
          </Link>
        </div>

        <div className="relative space-y-6 overflow-hidden rounded-[2rem] border border-[#E5D9CF] bg-[#E9D9CC] p-6 shadow-[0_14px_34px_-18px_rgba(73,54,47,0.16)] sm:p-9">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#AD7561] sm:text-sm">
                {locale.hero.eyebrow}
              </p>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-[#49362F] sm:text-5xl">
                {locale.hero.titleStart}{" "}
                <span className="italic text-[#AD7561]">
                  {locale.hero.titleHighlight}
                </span>
              </h1>
              <p className="text-sm leading-relaxed text-[#49362F]/85 sm:text-base">
                {locale.hero.subtitle}
              </p>
            </div>

            <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/90 px-4 py-2 text-xs font-semibold text-[#49362F]">
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#AD7561]" />
              <span>{locale.hero.educationalBadge}</span>
            </div>
          </div>

          {/* E. Learn in Your Language */}
          <div className="space-y-3 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9]/95 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#49362F]">
                <Globe2 className="h-4 w-4 text-[#AD7561]" />
                <span>{locale.hero.languageLabel}</span>
              </div>
              <span className="text-xs text-[#89776D]">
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
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                      active
                        ? "border-[#AD7561] bg-[#AD7561] text-[#FFFCF9] shadow-sm"
                        : "border-[#E5D9CF] bg-[#F7F4F0] text-[#49362F] hover:border-[#AD7561]/50 hover:bg-[#EEE7DF]"
                    }`}
                  >
                    <span>{lang.nativeName}</span>
                    {lang.code !== "en" && (
                      <span
                        className={`text-[10px] font-medium ${
                          active ? "text-[#FFFCF9]/85" : "text-[#89776D]"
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
        className="space-y-5 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] p-6 shadow-[0_10px_28px_-16px_rgba(73,54,47,0.14)] animate-fade-up-delay-1 sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5D9CF] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
              {locale.learningSpace.eyebrow}
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#49362F]">
              {locale.learningSpace.title}
            </h2>
            <p className="mt-1 text-xs text-[#89776D] sm:text-sm">
              {locale.learningSpace.subtitle}
            </p>
          </div>
          {loadingProgress && (
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EEE7DF] px-3 py-1 text-xs text-[#49362F]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#AD7561]" />
              {locale.learningSpace.syncLoading}
            </span>
          )}
        </div>

        {progressError && (
          <p
            role="alert"
            className="rounded-2xl border border-[#AD7561]/40 bg-[#EBD2BF]/65 px-4 py-2.5 text-xs text-[#49362F]"
          >
            {progressError}
          </p>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Continue Learning */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF]/70 p-5 lg:col-span-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#AD7561]">
                <Compass className="h-3.5 w-3.5" />
                {locale.learningSpace.continueLabel}
              </span>
              {continueSummary ? (
                <>
                  <p className="text-[11px] font-semibold text-[#AD7561]">
                    {continueSummary.kindLabel}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#49362F]">
                    {continueSummary.title}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[#89776D]">
                    {continueSummary.subtitle}
                  </p>
                </>
              ) : (
                <p className="text-xs leading-relaxed text-[#89776D]">
                  {locale.learningSpace.continueEmpty}
                </p>
              )}
            </div>
            {continueSummary && (
              <button
                type="button"
                onClick={() => handleJumpToTopic(continueSummary.id)}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 self-start rounded-full bg-[#AD7561] px-4 py-2 text-xs font-semibold text-[#FFFCF9] transition-colors hover:bg-[#49362F]"
              >
                {locale.learningSpace.continueCta}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Recently Explored */}
          <div className="space-y-3 rounded-2xl border border-[#E5D9CF] bg-[#F7F4F0] p-5 lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#89776D]">
                <History className="h-3.5 w-3.5 text-[#AD7561]" />
                {locale.learningSpace.recentLabel}
              </span>
              {recentSummaries.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearRecent}
                  className="cursor-pointer text-[11px] font-medium text-[#89776D] hover:text-[#49362F]"
                >
                  {locale.learningSpace.clearRecent}
                </button>
              )}
            </div>

            {recentSummaries.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#89776D]">
                {locale.learningSpace.recentEmpty}
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {recentSummaries.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleJumpToTopic(topic.id)}
                    className="cursor-pointer rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-3 py-1.5 text-left text-xs font-medium text-[#49362F] transition-colors hover:border-[#AD7561] hover:bg-[#EEE7DF]"
                  >
                    {topic.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Saved Educational Cards */}
          <div className="space-y-3 rounded-2xl border border-[#E5D9CF] bg-[#E9D9CC]/45 p-5 lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#49362F]">
                <BookmarkCheck className="h-3.5 w-3.5 text-[#AD7561]" />
                {locale.learningSpace.savedLabel}
              </span>
              <span className="rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-2.5 py-0.5 text-[11px] font-semibold text-[#49362F]">
                {savedSummaries.length}
              </span>
            </div>

            {savedSummaries.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#89776D]">
                {locale.learningSpace.savedEmpty}
              </p>
            ) : (
              <ul className="max-h-40 space-y-2 overflow-y-auto pr-1">
                {savedSummaries.map((topic) => (
                  <li
                    key={topic.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E5D9CF] bg-[#FFFCF9] px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => handleJumpToTopic(topic.id)}
                      className="min-w-0 cursor-pointer text-left"
                    >
                      <span className="block text-[10px] font-semibold text-[#AD7561]">
                        {topic.kindLabel}
                      </span>
                      <span className="block truncate text-xs font-semibold text-[#49362F]">
                        {topic.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSaveTopic(topic.id)}
                      aria-label={`${locale.learningSpace.removeSaved} ${topic.title}`}
                      className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#89776D] transition-colors hover:bg-[#EEE7DF] hover:text-[#49362F]"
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
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
            {locale.cycleSection.eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#49362F] sm:text-3xl">
            {locale.cycleSection.title}
          </h2>
          <p className="max-w-2xl text-sm text-[#89776D]">
            {locale.cycleSection.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {locale.phases.map((phase) => {
            const isSelected = phase.id === activePhase.id;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => handleSelectPhase(phase.id)}
                aria-pressed={isSelected}
                className={`flex cursor-pointer flex-col justify-between gap-4 rounded-3xl border p-5 text-left transition-all duration-300 ${
                  isSelected
                    ? "border-[#AD7561] bg-[#FFFCF9] shadow-[0_14px_30px_-16px_rgba(73,54,47,0.22)] ring-2 ring-[#AD7561]/25 -translate-y-1"
                    : "border-[#E5D9CF] bg-[#FFFCF9]/95 hover:-translate-y-0.5 hover:border-[#AD7561]/45 hover:bg-[#FFFCF9]"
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
                          ? "border-[#AD7561] bg-[#AD7561] text-[#FFFCF9]"
                          : "border-[#E5D9CF] bg-[#EEE7DF] text-[#49362F]"
                      }`}
                    >
                      {isSelected
                        ? locale.cycleSection.activeTag
                        : phase.orderLabel}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#49362F]">
                      {phase.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[#AD7561]">
                      {phase.windowLabel}
                    </p>
                  </div>

                  <p className="text-xs leading-relaxed text-[#89776D]">
                    {phase.hookLine}
                  </p>
                </div>

                <span className="text-[11px] font-semibold text-[#AD7561]">
                  {locale.cycleSection.selectPrompt} →
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Phase Detail Stage */}
        <article
          key={`${selectedLanguage}-${activePhase.id}`}
          className="space-y-6 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] p-6 shadow-[0_10px_28px_-16px_rgba(73,54,47,0.14)] animate-pop-in sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5D9CF] pb-4">
            <div className="flex items-center gap-4">
              <PhaseIllustration phaseId={activePhase.id} active />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#AD7561] px-3 py-1 text-xs font-semibold text-[#FFFCF9]">
                    {activePhase.orderLabel}
                  </span>
                  <span className="rounded-full border border-[#E5D9CF] bg-[#F7F4F0] px-3 py-1 text-xs font-medium text-[#89776D]">
                    {activePhase.windowLabel}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#49362F] sm:text-3xl">
                  {activePhase.name}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleToggleSaveTopic(activePhase.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                progress.savedTopicIds.includes(activePhase.id)
                  ? "border-[#AD7561] bg-[#EBD2BF]/70 text-[#49362F]"
                  : "border-[#E5D9CF] bg-[#F7F4F0] text-[#49362F] hover:bg-[#EEE7DF]"
              }`}
            >
              {progress.savedTopicIds.includes(activePhase.id) ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#AD7561]" />
                  {locale.learningSpace.savedButton}
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5 text-[#AD7561]" />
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
            <p className="text-[11px] text-[#89776D]">
              {locale.cycleSection.waveCaption}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-2 rounded-2xl border border-[#E5D9CF] bg-[#E9D9CC]/45 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#49362F]">
                {locale.cycleSection.whatHappensHeading}
              </p>
              <p className="text-sm leading-relaxed text-[#49362F]">
                {activePhase.whatHappens}
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-[#E5D9CF] bg-[#F7F4F0] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#AD7561]">
                {locale.cycleSection.hormoneShiftHeading}
              </p>
              <p className="text-sm leading-relaxed text-[#49362F]">
                {activePhase.hormoneShift}
              </p>
            </div>

            <div className="space-y-3 rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF]/65 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#49362F]">
                {locale.cycleSection.experiencesHeading}
              </p>
              <ul className="space-y-2">
                {activePhase.experiences.map((exp) => (
                  <li
                    key={exp}
                    className="flex items-start gap-2.5 text-sm text-[#89776D]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#AD7561]" />
                    <span>{exp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 rounded-2xl border border-[#E5D9CF] bg-[#EBD2BF]/40 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#49362F]">
                {locale.cycleSection.gentleCareHeading}
              </p>
              <ul className="space-y-2">
                {activePhase.gentleCare.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-sm text-[#49362F]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#AD7561]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="rounded-2xl border border-[#E5D9CF] bg-[#F7F4F0] px-4 py-3 text-xs text-[#89776D] sm:text-sm">
            {activePhase.educationalNote}
          </p>
        </article>
      </section>

      {/* B. Meet Your Hormones */}
      <section id="explore-hormones" className="space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
            {locale.hormoneSection.eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#49362F] sm:text-3xl">
            {locale.hormoneSection.title}
          </h2>
          <p className="max-w-2xl text-sm text-[#89776D]">
            {locale.hormoneSection.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {locale.hormones.map((hormone) => {
            const isSelected = activeHormoneId === hormone.id;
            const isSaved = progress.savedTopicIds.includes(hormone.id);

            return (
              <article
                key={hormone.id}
                className={`space-y-4 rounded-[2rem] border p-6 transition-all duration-300 sm:p-7 ${
                  isSelected
                    ? "border-[#AD7561] bg-[#FFFCF9] shadow-[0_14px_30px_-16px_rgba(73,54,47,0.2)] ring-2 ring-[#AD7561]/20"
                    : "border-[#E5D9CF] bg-[#FFFCF9] shadow-xs hover:-translate-y-0.5 hover:border-[#AD7561]/50"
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
                  className="block w-full cursor-pointer space-y-4 rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFCF9]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full border border-[#E5D9CF] bg-[#EBD2BF]/65 px-3 py-0.5 text-[11px] font-semibold text-[#49362F]">
                        {hormone.roleTag}
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-semibold text-[#49362F]">
                        {hormone.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#89776D]">
                        {locale.hormoneSection.originLabel}:{" "}
                        <span className="font-medium text-[#49362F]">
                          {hormone.origin}
                        </span>
                      </p>
                    </div>

                    <span className="inline-flex h-11 min-w-[46px] shrink-0 items-center justify-center rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF] px-3 text-sm font-bold text-[#49362F]">
                      {hormone.symbol}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-[#AD7561]">
                    {hormone.storyHeadline}
                  </p>

                  <div className="space-y-1.5 rounded-2xl border border-[#E5D9CF] bg-[#F7F4F0] p-3.5">
                    <HormoneSparkline hormoneId={hormone.id} />
                    <p className="text-[11px] font-medium text-[#89776D]">
                      {locale.hormoneSection.rhythmLabel}: {hormone.rhythmNote}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-[#89776D]">
                    {hormone.visualStory}
                  </p>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => handleToggleSaveTopic(hormone.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isSaved
                        ? "border-[#AD7561] bg-[#EBD2BF]/70 text-[#49362F]"
                        : "border-[#E5D9CF] bg-[#F7F4F0] text-[#89776D] hover:border-[#AD7561]/50 hover:text-[#49362F]"
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5 text-[#AD7561]" />
                        {locale.learningSpace.savedButton}
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5 text-[#AD7561]" />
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
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
            {locale.mythSection.eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#49362F] sm:text-3xl">
            {locale.mythSection.title}
          </h2>
          <p className="max-w-2xl text-sm text-[#89776D]">
            {locale.mythSection.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {locale.myths.map((card) => {
            const revealed = Boolean(revealedMyths[card.id]);
            const isSaved = progress.savedTopicIds.includes(card.id);

            return (
              <article
                key={card.id}
                className={`flex flex-col justify-between gap-5 rounded-[2rem] border bg-[#FFFCF9] p-6 shadow-xs transition-all duration-300 ${
                  revealed ? "border-[#AD7561]/60" : "border-[#E5D9CF]"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                        revealed
                          ? "border-[#AD7561]/40 bg-[#EBD2BF]/75 text-[#49362F]"
                          : "border-[#E5D9CF] bg-[#EEE7DF] text-[#49362F]"
                      }`}
                    >
                      {revealed
                        ? locale.mythSection.factBadge
                        : locale.mythSection.mythBadge}
                    </span>
                    <span className="text-[11px] font-medium text-[#89776D]">
                      {card.topicTag}
                    </span>
                  </div>

                  {!revealed ? (
                    <p className="font-display text-lg font-semibold leading-snug text-[#49362F]">
                      “{card.myth}”
                    </p>
                  ) : (
                    <div className="space-y-3 animate-pop-in">
                      <p className="text-sm font-medium leading-relaxed text-[#49362F]">
                        {card.fact}
                      </p>
                      <p className="rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF]/65 px-3.5 py-2.5 text-xs leading-relaxed text-[#89776D]">
                        {card.whyItMatters}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#E5D9CF] pt-3">
                  <button
                    type="button"
                    onClick={() => handleToggleMyth(card.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                      revealed
                        ? "border-[#E5D9CF] bg-[#F7F4F0] text-[#49362F] hover:bg-[#EEE7DF]"
                        : "border-[#AD7561] bg-[#AD7561] text-[#FFFCF9] hover:bg-[#49362F]"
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
                    className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                      isSaved
                        ? "border-[#AD7561] bg-[#EBD2BF]/75 text-[#49362F]"
                        : "border-[#E5D9CF] bg-[#F7F4F0] text-[#89776D] hover:border-[#AD7561]/50 hover:text-[#49362F]"
                    }`}
                  >
                    {isSaved ? (
                      <BookmarkCheck className="h-3.5 w-3.5 text-[#AD7561]" />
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
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
            {locale.didYouKnowSection.eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#49362F] sm:text-3xl">
            {locale.didYouKnowSection.title}
          </h2>
          <p className="max-w-2xl text-sm text-[#89776D]">
            {locale.didYouKnowSection.subtitle}
          </p>
        </div>

        <div
          key={`${selectedLanguage}-${currentFact.id}`}
          className="space-y-6 rounded-[2rem] border border-[#E5D9CF] bg-gradient-to-br from-[#E9D9CC]/85 via-[#FFFCF9] to-[#EEE7DF]/80 p-6 shadow-[0_14px_34px_-18px_rgba(73,54,47,0.16)] animate-pop-in sm:p-9"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#AD7561] px-3.5 py-1 text-xs font-semibold text-[#FFFCF9]">
                <Sparkles className="h-3.5 w-3.5" />
                {currentFact.category}
              </span>
              <span className="text-xs font-semibold tabular-nums text-[#89776D]">
                {locale.didYouKnowSection.factCounterLabel} {factIndex + 1} /{" "}
                {locale.facts.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleToggleSaveTopic(currentFact.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                progress.savedTopicIds.includes(currentFact.id)
                  ? "border-[#AD7561] bg-[#EBD2BF]/70 text-[#49362F]"
                  : "border-[#E5D9CF] bg-[#FFFCF9] text-[#49362F] hover:bg-[#EEE7DF]"
              }`}
            >
              {progress.savedTopicIds.includes(currentFact.id) ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#AD7561]" />
                  {locale.learningSpace.savedButton}
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5 text-[#AD7561]" />
                  {locale.learningSpace.saveButton}
                </>
              )}
            </button>
          </div>

          <div className="max-w-3xl space-y-3">
            <h3 className="font-display text-2xl font-semibold leading-snug text-[#49362F] sm:text-3xl">
              {currentFact.headline}
            </h3>
            <p className="text-sm leading-relaxed text-[#89776D] sm:text-base">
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
                  className={`h-2.5 cursor-pointer rounded-full transition-all duration-200 ${
                    idx === factIndex
                      ? "w-7 bg-[#AD7561]"
                      : "w-2.5 bg-[#E5D9CF] hover:bg-[#AD7561]/60"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNextFact}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#49362F] px-6 py-3 text-xs font-semibold text-[#FFFCF9] transition-colors hover:bg-[#AD7561] sm:text-sm"
            >
              {locale.didYouKnowSection.exploreMoreButton}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* E. Hormonal Balance & When to Speak With a Healthcare Professional */}
      <section id="explore-care" className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] p-6 shadow-xs sm:p-8 lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
            {locale.careSection.eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#49362F]">
            {locale.careSection.balanceTitle}
          </h2>
          <p className="text-sm leading-relaxed text-[#89776D]">
            {locale.careSection.balanceSummary}
          </p>
          <ul className="space-y-2.5 pt-2">
            {locale.careSection.balancePoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-sm text-[#49362F]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#AD7561]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-5 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] p-6 shadow-xs sm:p-8 lg:col-span-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF] text-[#AD7561]">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#49362F]">
                {locale.careSection.seekCareTitle}
              </h2>
              <p className="mt-1 text-xs text-[#89776D] sm:text-sm">
                {locale.careSection.seekCareSubtitle}
              </p>
            </div>
          </div>

          <ul className="space-y-2.5">
            {locale.careSection.seekCarePoints.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-2xl border border-[#E5D9CF] bg-[#F7F4F0] p-3 text-xs leading-relaxed text-[#49362F] sm:text-sm"
              >
                <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[#AD7561]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              href="/femtech/calendar"
              className="inline-flex items-center gap-2 rounded-full bg-[#AD7561] px-4 py-2.5 text-xs font-semibold text-[#FFFCF9] transition-colors hover:bg-[#49362F]"
            >
              <CalendarHeart className="h-3.5 w-3.5" />
              {locale.careSection.calendarCta}
            </Link>
            <Link
              href="/femtech/symptoms"
              className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#F7F4F0] px-4 py-2.5 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#EEE7DF]"
            >
              <NotebookPen className="h-3.5 w-3.5 text-[#AD7561]" />
              {locale.careSection.journalCta}
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] p-6 shadow-xs sm:p-7">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-[#49362F]">
            {locale.references.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#89776D]">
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
                className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#F7F4F0] px-4 py-2.5 text-xs font-semibold text-[#49362F] transition-colors hover:border-[#AD7561]/50 hover:bg-[#EEE7DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
              >
                {reference.label}
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#AD7561]" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* Medical Responsibility & Privacy Footer */}
      <section className="space-y-2 rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF] p-5 sm:p-6">
        <p className="text-xs leading-6 text-[#49362F] sm:text-sm">
          <strong>{locale.disclaimer.title}:</strong> {locale.disclaimer.body}
        </p>
        <p className="text-xs text-[#89776D]">{locale.disclaimer.notePrivacy}</p>
      </section>
    </div>
  );
}
