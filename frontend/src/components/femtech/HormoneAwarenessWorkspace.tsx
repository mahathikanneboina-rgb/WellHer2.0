"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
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
import { useRouter } from "next/navigation";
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
import { AnatomyMotionStage } from "./explore/AnatomyMotionStage";
import { HormoneLearningHubStage } from "./explore/HormoneLearningHubStage";
import {
  toNarrationLanguage,
  useVoiceNarration,
  type NarrationSegment,
} from "./explore/narration";
import { NarrationBar } from "./explore/NarrationBar";
import { KnowledgeChallenge } from "./explore/KnowledgeChallenge";
import { AnimatedLearningStudio } from "./explore/AnimatedLearningStudio";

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

const PHASE_CARD_PROGRESS: Record<ExplorePhaseTopicId, number> = {
  "phase:menstrual": 0.08,
  "phase:follicular": 0.34,
  "phase:ovulation": 0.5,
  "phase:luteal": 0.74,
};

const PHASE_WINDOWS: Record<ExplorePhaseTopicId, [number, number]> = {
  "phase:menstrual": [0.0, 0.18],
  "phase:follicular": [0.18, 0.46],
  "phase:ovulation": [0.46, 0.56],
  "phase:luteal": [0.56, 0.94],
};

function PhaseDetailAnatomyPanel({
  phaseId,
  phaseName,
}: {
  phaseId: ExplorePhaseTopicId;
  phaseName: string;
}) {
  const [viewMode, setViewMode] = useState<"animated" | "cellular">("animated");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [phaseProgress, setPhaseProgress] = useState<number>(
    PHASE_CARD_PROGRESS[phaseId]
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReducedMotion(mq.matches);
      setIsPlaying(!mq.matches);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!isPlaying || reducedMotion || viewMode !== "animated") return;
    const [start, end] = PHASE_WINDOWS[phaseId];
    const span = Math.max(0.08, end - start);
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(80, now - last);
      last = now;
      setPhaseProgress((prev) => {
        const next = prev + (dt / 6500) * span;
        return next > end ? start : next;
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, reducedMotion, viewMode, phaseId]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Anatomy visual mode"
          className="inline-flex rounded-full border border-[#EDE0DE] bg-[#FAF4F2] p-1"
        >
          <button
            type="button"
            aria-pressed={viewMode === "animated"}
            onClick={() => setViewMode("animated")}
            className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
              viewMode === "animated"
                ? "bg-[#4A1D3D] text-[#FFFDFC]"
                : "text-[#6E5960] hover:text-[#3D1833]"
            }`}
          >
            Ovarian &amp; Lining Motion
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "cellular"}
            onClick={() => setViewMode("cellular")}
            className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
              viewMode === "cellular"
                ? "bg-[#4A1D3D] text-[#FFFDFC]"
                : "text-[#6E5960] hover:text-[#3D1833]"
            }`}
          >
            Cellular Lining View
          </button>
        </div>

        {viewMode === "animated" && (
          <button
            type="button"
            disabled={reducedMotion}
            onClick={() => setIsPlaying((prev) => !prev)}
            className="cursor-pointer rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3 py-1 text-[11px] font-semibold text-[#3D1833] transition-colors hover:bg-[#F7E6E7] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {reducedMotion
              ? "Static (Reduced Motion)"
              : isPlaying
                ? "Pause"
                : "Play"}
          </button>
        )}
      </div>

      {viewMode === "animated" ? (
        <AnatomyMotionStage
          progress={phaseProgress}
          mode="paired"
          ariaLabel={`${phaseName} animated ovarian and endometrial lining cross-section`}
        />
      ) : (
        <div className="space-y-2 rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-2.5">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#EDE0DE] bg-[#FFFDFC]">
            <Image
              src="/femtech/medical/endometrium-cycle-ong2026.jpg"
              alt="Peer-reviewed cellular illustration showing proliferative, secretory, and menstrual phases of the uterine endometrial lining"
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 480px"
              className="object-contain bg-[#FFFDFC] p-1 [filter:saturate(0.9)]"
            />
          </div>
          <p className="px-1 text-[10.5px] leading-relaxed text-[#6E5960]">
            Peer-reviewed endometrial lining cross-section (Proliferative,
            Secretory, Menstrual). Credit:{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Uterus_across_menstrual_cycle_stages_illustration_-_Ong_et_al_2026_-_Figure_6.jpg"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#4A1D3D] underline decoration-[#D7B9BE] underline-offset-2"
            >
              Ong et al., 2026 / L. S. E. Kim (CC BY 4.0)
            </a>
          </p>
        </div>
      )}
    </div>
  );
}

interface HormoneAwarenessWorkspaceProps {
  mode?: "explorer" | "myths";
}

export function HormoneAwarenessWorkspace({
  mode = "explorer",
}: HormoneAwarenessWorkspaceProps) {
  const router = useRouter();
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
  const initialMythId =
    typeof window === "undefined" ? "" : window.location.hash.slice(1);
  const initialMythIndex = locale.myths.findIndex(
    (myth) => myth.id === initialMythId
  );

  const [activePhaseId, setActivePhaseId] =
    useState<ExplorePhaseTopicId>("phase:menstrual");
  const [activeHormoneId, setActiveHormoneId] =
    useState<ExploreHormoneTopicId>("hormone:estrogen");
  const [revealedMyths, setRevealedMyths] = useState<
    Record<ExploreMythTopicId, boolean>
  >(() => {
    const initial: Record<ExploreMythTopicId, boolean> = {
      "myth:irregular-cycles": false,
      "myth:day-14-ovulation": false,
      "myth:severe-pain-normal": false,
      "myth:static-hormones": false,
      "myth:period-pregnancy": false,
      "myth:app-measures-hormones": false,
    };
    const initialMyth = locale.myths[initialMythIndex];
    if (initialMyth) initial[initialMyth.id] = true;
    return initial;
  });
  const [factIndex, setFactIndex] = useState(0);
  const [mythIndex, setMythIndex] = useState(
    initialMythIndex >= 0 ? initialMythIndex : 0
  );
  const [expandedHormoneId, setExpandedHormoneId] =
    useState<ExploreHormoneTopicId | null>("hormone:estrogen");

  const narration = useVoiceNarration(toNarrationLanguage(selectedLanguage));
  const { syncLanguageSilently, stop: stopNarration } = narration;

  useEffect(() => {
    syncLanguageSilently(toNarrationLanguage(selectedLanguage));
    stopNarration();
  }, [selectedLanguage, syncLanguageSilently, stopNarration]);

  useEffect(() => {
    if (
      mode === "explorer" &&
      window.location.hash === "#explore-myths"
    ) {
      router.replace("/femtech/myths", { scroll: false });
    }
  }, [mode, router]);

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

  const handleSelectPhase = (phaseId: ExplorePhaseTopicId, shouldScroll = false) => {
    setActivePhaseId(phaseId);
    stopNarration();
    recordTopicVisit(phaseId);
    if (shouldScroll) {
      document
        .getElementById("explore-phase-detail")
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const handleSelectHormone = (hormoneId: ExploreHormoneTopicId) => {
    setActiveHormoneId(hormoneId);
    setExpandedHormoneId((prev) => (prev === hormoneId ? null : hormoneId));
    stopNarration();
    recordTopicVisit(hormoneId);
  };

  const handleToggleMyth = (mythId: ExploreMythTopicId) => {
    const willReveal = !revealedMyths[mythId];
    setRevealedMyths((prev) => ({
      ...prev,
      [mythId]: willReveal,
    }));
    stopNarration();
    if (willReveal) {
      recordTopicVisit(mythId);
    }
  };

  const handleStepMyth = (delta: number) => {
    stopNarration();
    setMythIndex(
      (prev) => (prev + delta + locale.myths.length) % locale.myths.length
    );
  };

  const handleNextFact = () => {
    stopNarration();
    const nextIdx = (factIndex + 1) % locale.facts.length;
    setFactIndex(nextIdx);
    const nextFact = locale.facts[nextIdx];
    if (nextFact) {
      recordTopicVisit(nextFact.id);
    }
  };

  const handleJumpToTopic = (topicId: ExploreTopicId) => {
    stopNarration();
    let targetSectionId = "explore-cycle";

    if (topicId.startsWith("phase:")) {
      setActivePhaseId(topicId as ExplorePhaseTopicId);
      targetSectionId = "explore-cycle";
    } else if (topicId.startsWith("hormone:")) {
      const hormoneId = topicId as ExploreHormoneTopicId;
      setActiveHormoneId(hormoneId);
      setExpandedHormoneId(hormoneId);
      targetSectionId = "explore-hormones";
    } else if (topicId.startsWith("myth:")) {
      const mythId = topicId as ExploreMythTopicId;
      const mythIndex = locale.myths.findIndex((myth) => myth.id === mythId);
      if (mythIndex >= 0) setMythIndex(mythIndex);
      setRevealedMyths((previous) => ({
        ...previous,
        [mythId]: true,
      }));
      router.push(`/femtech/myths#${mythId}`, { scroll: false });
      return;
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

  const activePhaseForNarration =
    locale.phases.find((phase) => phase.id === activePhaseId) ??
    locale.phases[0];
  const currentMythForNarration = locale.myths[mythIndex] ?? locale.myths[0];
  const currentFactForNarration = locale.facts[factIndex] ?? locale.facts[0];

  const phaseNarrationSegments = useMemo<NarrationSegment[]>(
    () => [
      {
        id: "phase-what-happens",
        label: locale.cycleSection.whatHappensHeading,
        text: `${activePhaseForNarration.name}. ${locale.cycleSection.whatHappensHeading}: ${activePhaseForNarration.whatHappens}`,
      },
      {
        id: "phase-hormone-shift",
        label: locale.cycleSection.hormoneShiftHeading,
        text: `${locale.cycleSection.hormoneShiftHeading}: ${activePhaseForNarration.hormoneShift}`,
      },
      {
        id: "phase-experiences",
        label: locale.cycleSection.experiencesHeading,
        text: `${locale.cycleSection.experiencesHeading}: ${activePhaseForNarration.experiences.join(". ")}`,
      },
      {
        id: "phase-gentle-care",
        label: locale.cycleSection.gentleCareHeading,
        text: `${locale.cycleSection.gentleCareHeading}: ${activePhaseForNarration.gentleCare.join(". ")}`,
      },
    ],
    [activePhaseForNarration, locale.cycleSection]
  );

  const mythNarrationSegments = useMemo<NarrationSegment[]>(() => {
    const isRevealed = Boolean(revealedMyths[currentMythForNarration.id]);
    const list: NarrationSegment[] = [
      {
        id: `myth-statement-${currentMythForNarration.id}`,
        label: locale.mythSection.mythBadge,
        text: `${locale.mythSection.mythBadge}: ${currentMythForNarration.myth}`,
      },
    ];
    if (isRevealed) {
      list.push({
        id: `myth-fact-${currentMythForNarration.id}`,
        label: locale.mythSection.factBadge,
        text: `${locale.mythSection.factBadge}: ${currentMythForNarration.fact}. ${currentMythForNarration.whyItMatters}`,
      });
    }
    return list;
  }, [currentMythForNarration, locale.mythSection, revealedMyths]);

  const factNarrationSegments = useMemo<NarrationSegment[]>(
    () => [
      {
        id: `fact-spotlight-${currentFactForNarration.id}`,
        label: currentFactForNarration.category,
        text: `${currentFactForNarration.headline}. ${currentFactForNarration.detail}`,
      },
    ],
    [currentFactForNarration]
  );

  const hormoneLabels = useMemo(
    () =>
      locale.hormones.reduce(
        (acc, item) => {
          acc[item.id] = item.name;
          return acc;
        },
        {} as Record<ExploreHormoneTopicId, string>
      ),
    [locale.hormones]
  );

  if (!isClient) {
    return (
      <div className="space-y-6 pb-8">
        <div className="h-10 w-44 rounded-full bg-[#F6E4E6] animate-pulse" />
        <div className="h-28 w-2/3 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-40 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
          <div className="h-40 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
          <div className="h-40 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
          <div className="h-40 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse" />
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
            className="inline-flex items-center gap-2 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold tracking-wide text-[#3D1833] shadow-xs transition-colors hover:bg-[#F7E6E7]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#8F3F5E]" />
            {locale.nav.backToCyclher}
          </Link>

          <Link
            href="/femtech/calendar"
            className="inline-flex items-center gap-2 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold tracking-wide text-[#6E5960] shadow-xs transition-colors hover:border-[#8F3F5E]/50 hover:text-[#3D1833]"
          >
            {locale.nav.calendarLink}
          </Link>

          <Link
            href="/femtech/symptoms"
            className="inline-flex items-center gap-2 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold tracking-wide text-[#6E5960] shadow-xs transition-colors hover:border-[#8F3F5E]/50 hover:text-[#3D1833]"
          >
            {locale.nav.journalLink}
          </Link>

          <Link
            href="/femtech/insights"
            className="inline-flex items-center gap-2 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold tracking-wide text-[#6E5960] shadow-xs transition-colors hover:border-[#8F3F5E]/50 hover:text-[#3D1833]"
          >
            {locale.nav.insightsLink}
            <ArrowRight className="h-3.5 w-3.5 text-[#8F3F5E]" />
          </Link>

          <Link
            href={mode === "myths" ? "/femtech/hormones" : "/femtech/myths"}
            className="inline-flex items-center gap-2 rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-4 py-2 text-xs font-semibold tracking-wide text-[#6E5960] shadow-xs transition-colors hover:border-[#8F3F5E]/50 hover:text-[#3D1833]"
          >
            {mode === "myths" ? "Cycle & Hormone Explorer" : "Myth vs Fact"}
          </Link>
        </div>

        <div className="relative space-y-6 overflow-hidden rounded-[2rem] border border-[#EDE0DE] bg-gradient-to-r from-[#F9ECEA] via-[#F6E6E7] to-[#F2DCE1] p-6 shadow-[0_14px_34px_-18px_rgba(76,30,68,0.16)] sm:p-9">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8F3F5E] sm:text-sm">
                {mode === "myths"
                  ? locale.mythSection.eyebrow
                  : "WELLHER / FEMTECH / CYCLE & HORMONE EXPLORER"}
              </p>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-[#3D1833] sm:text-5xl">
                {mode === "myths" ? (
                  "Myth vs Fact"
                ) : (
                  <>
                    Cycle &amp; Hormone{" "}
                    <span className="italic text-[#8F3F5E]">Explorer</span>
                  </>
                )}
              </h1>
              <p className="text-sm leading-relaxed text-[#3D1833]/85 sm:text-base">
                {mode === "myths"
                  ? locale.mythSection.subtitle
                  : locale.hero.subtitle}
              </p>
            </div>

            <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#EDE0DE] bg-[#FFFDFC]/90 px-4 py-2 text-xs font-semibold text-[#3D1833]">
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#8F3F5E]" />
              <span>
                {mode === "myths"
                  ? "Evidence-informed, non-diagnostic"
                  : locale.hero.educationalBadge}
              </span>
            </div>
          </div>

          {/* E. Learn in Your Language */}
          <div className="space-y-3 rounded-3xl border border-[#EDE0DE] bg-[#FFFDFC]/95 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3D1833]">
                <Globe2 className="h-4 w-4 text-[#8F3F5E]" />
                <span>{locale.hero.languageLabel}</span>
              </div>
              <span className="text-xs text-[#6E5960]">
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
                        ? "border-[#8F3F5E] bg-[#8F3F5E] text-[#FFFDFC] shadow-sm"
                        : "border-[#EDE0DE] bg-[#FAF4F2] text-[#3D1833] hover:border-[#8F3F5E]/50 hover:bg-[#F7E6E7]"
                    }`}
                  >
                    <span>{lang.nativeName}</span>
                    {lang.code !== "en" && (
                      <span
                        className={`text-[10px] font-medium ${
                          active ? "text-[#FFFDFC]/85" : "text-[#6E5960]"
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

      {mode === "explorer" && (
        <>
      {/* Animated Learning Studio — Live In-Page Sample Scene 1 (Zero External Video) */}
      <AnimatedLearningStudio
        defaultLanguage={toNarrationLanguage(selectedLanguage)}
      />

      {/* F. Your Learning Space */}
      <section
        id="explore-learning-space"
        className="space-y-5 rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] p-6 shadow-[0_10px_28px_-16px_rgba(76,30,68,0.14)] animate-fade-up-delay-1 sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EDE0DE] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
              {locale.learningSpace.eyebrow}
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#3D1833]">
              {locale.learningSpace.title}
            </h2>
            <p className="mt-1 text-xs text-[#6E5960] sm:text-sm">
              {locale.learningSpace.subtitle}
            </p>
          </div>
          {loadingProgress && (
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F7E6E7] px-3 py-1 text-xs text-[#3D1833]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#8F3F5E]" />
              {locale.learningSpace.syncLoading}
            </span>
          )}
        </div>

        {progressError && (
          <p
            role="alert"
            className="rounded-2xl border border-[#8F3F5E]/40 bg-[#F7DFE3]/65 px-4 py-2.5 text-xs text-[#3D1833]"
          >
            {progressError}
          </p>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Continue Learning */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EDE0DE] bg-[#F7E6E7]/70 p-5 lg:col-span-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8F3F5E]">
                <Compass className="h-3.5 w-3.5" />
                {locale.learningSpace.continueLabel}
              </span>
              {continueSummary ? (
                <>
                  <p className="text-[11px] font-semibold text-[#8F3F5E]">
                    {continueSummary.kindLabel}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#3D1833]">
                    {continueSummary.title}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[#6E5960]">
                    {continueSummary.subtitle}
                  </p>
                </>
              ) : (
                <p className="text-xs leading-relaxed text-[#6E5960]">
                  {locale.learningSpace.continueEmpty}
                </p>
              )}
            </div>
            {continueSummary && (
              <button
                type="button"
                onClick={() => handleJumpToTopic(continueSummary.id)}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 self-start rounded-full bg-[#8F3F5E] px-4 py-2 text-xs font-semibold text-[#FFFDFC] transition-colors hover:bg-[#3D1833]"
              >
                {locale.learningSpace.continueCta}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Recently Explored */}
          <div className="space-y-3 rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-5 lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6E5960]">
                <History className="h-3.5 w-3.5 text-[#8F3F5E]" />
                {locale.learningSpace.recentLabel}
              </span>
              {recentSummaries.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearRecent}
                  className="cursor-pointer text-[11px] font-medium text-[#6E5960] hover:text-[#3D1833]"
                >
                  {locale.learningSpace.clearRecent}
                </button>
              )}
            </div>

            {recentSummaries.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#6E5960]">
                {locale.learningSpace.recentEmpty}
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {recentSummaries.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleJumpToTopic(topic.id)}
                    className="cursor-pointer rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-3 py-1.5 text-left text-xs font-medium text-[#3D1833] transition-colors hover:border-[#8F3F5E] hover:bg-[#F7E6E7]"
                  >
                    {topic.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Saved Educational Cards */}
          <div className="space-y-3 rounded-2xl border border-[#EDE0DE] bg-[#F6E4E6]/45 p-5 lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#3D1833]">
                <BookmarkCheck className="h-3.5 w-3.5 text-[#8F3F5E]" />
                {locale.learningSpace.savedLabel}
              </span>
              <span className="rounded-full border border-[#EDE0DE] bg-[#FFFDFC] px-2.5 py-0.5 text-[11px] font-semibold text-[#3D1833]">
                {savedSummaries.length}
              </span>
            </div>

            {savedSummaries.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#6E5960]">
                {locale.learningSpace.savedEmpty}
              </p>
            ) : (
              <ul className="max-h-40 space-y-2 overflow-y-auto pr-1">
                {savedSummaries.map((topic) => (
                  <li
                    key={topic.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#EDE0DE] bg-[#FFFDFC] px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => handleJumpToTopic(topic.id)}
                      className="min-w-0 cursor-pointer text-left"
                    >
                      <span className="block text-[10px] font-semibold text-[#8F3F5E]">
                        {topic.kindLabel}
                      </span>
                      <span className="block truncate text-xs font-semibold text-[#3D1833]">
                        {topic.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSaveTopic(topic.id)}
                      aria-label={`${locale.learningSpace.removeSaved} ${topic.title}`}
                      className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6E5960] transition-colors hover:bg-[#F7E6E7] hover:text-[#3D1833]"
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
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
            {locale.cycleSection.eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#3D1833] sm:text-3xl">
            {locale.cycleSection.title}
          </h2>
          <p className="max-w-2xl text-sm text-[#6E5960]">
            {locale.cycleSection.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {locale.phases.map((phase) => {
            const isSelected = phase.id === activePhase.id;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => handleSelectPhase(phase.id, true)}
                aria-pressed={isSelected}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-[1.8rem] border text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D] ${
                  isSelected
                    ? "border-[#4A1D3D] bg-[#FFFDFC] shadow-[0_18px_36px_-18px_rgba(76,30,68,0.28)] ring-2 ring-[#D7B9BE]/55 -translate-y-1"
                    : "border-[#EDE0DE] bg-[#FFFDFC]/95 hover:-translate-y-1 hover:border-[#8F3F5E]/60 hover:shadow-[0_14px_28px_-18px_rgba(76,30,68,0.22)]"
                }`}
              >
                <div className="relative overflow-hidden border-b border-[#EDE0DE] bg-[#F7ECF4] p-2">
                  <AnatomyMotionStage
                    progress={PHASE_CARD_PROGRESS[phase.id]}
                    mode="ovary"
                    compact
                    showLabels={false}
                    ariaLabel={`${phase.name} ovarian follicle and tissue illustration`}
                  />
                  <span
                    className={`pointer-events-none absolute left-4 top-4 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${
                      isSelected
                        ? "border-[#4A1D3D] bg-[#4A1D3D] text-[#FFFDFC]"
                        : "border-[#EDE0DE] bg-[#FFFDFC]/95 text-[#3D1833]"
                    }`}
                  >
                    {isSelected
                      ? locale.cycleSection.activeTag
                      : phase.orderLabel}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F3F5E]">
                      {phase.windowLabel}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#3D1833]">
                      {phase.name}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#6E5960]">
                      {phase.hookLine}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A1D3D]">
                    {locale.cycleSection.selectPrompt}
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 text-[#8F3F5E]" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Phase Detail Stage */}
        <article
          id="explore-phase-detail"
          key={`${selectedLanguage}-${activePhase.id}`}
          className="scroll-mt-24 space-y-6 rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] p-6 shadow-[0_14px_34px_-18px_rgba(76,30,68,0.16)] animate-pop-in sm:p-8"
        >
          <div className="grid grid-cols-1 gap-6 border-b border-[#EDE0DE] pb-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <PhaseDetailAnatomyPanel
                key={activePhase.id}
                phaseId={activePhase.id}
                phaseName={activePhase.name}
              />
            </div>

            <div className="space-y-4 lg:col-span-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <PhaseIllustration phaseId={activePhase.id} active />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#4A1D3D] px-3 py-1 text-xs font-semibold text-[#FFFDFC]">
                        {activePhase.orderLabel}
                      </span>
                      <span className="rounded-full border border-[#EDE0DE] bg-[#FAF4F2] px-3 py-1 text-xs font-medium text-[#6E5960]">
                        {activePhase.windowLabel}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#3D1833] sm:text-3xl">
                      {activePhase.name}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleSaveTopic(activePhase.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    progress.savedTopicIds.includes(activePhase.id)
                      ? "border-[#4A1D3D]/45 bg-[#F7DFE3]/70 text-[#3D1833]"
                      : "border-[#EDE0DE] bg-[#FAF4F2] text-[#3D1833] hover:bg-[#F7E6E7]"
                  }`}
                >
                  {progress.savedTopicIds.includes(activePhase.id) ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5 text-[#4A1D3D]" />
                      {locale.learningSpace.savedButton}
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5 text-[#8F3F5E]" />
                      {locale.learningSpace.saveButton}
                    </>
                  )}
                </button>
              </div>

              <p className="text-sm leading-relaxed text-[#6E5960]">
                {activePhase.hookLine}
              </p>

              <NarrationBar
                segments={phaseNarrationSegments}
                language={narration.selectedLanguage}
                onLanguageChange={(lang) => narration.setSelectedLanguage(lang)}
                status={narration.status}
                availability={narration.availability}
                voiceName={narration.voiceNames[narration.selectedLanguage]}
                activeSegmentLabel={narration.activeSegmentLabel}
                onPlay={narration.play}
                onPause={narration.pause}
                onResume={narration.resume}
                onStop={narration.stop}
                onReadAlong={narration.startReadAlong}
              />
            </div>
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
            <p className="text-[11px] text-[#6E5960]">
              {locale.cycleSection.waveCaption}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div
              className={`space-y-2 rounded-2xl border p-5 transition-all duration-300 ${
                narration.activeSegmentId === "phase-what-happens"
                  ? "border-[#4A1D3D] bg-[#F7DFE3]/65 shadow-sm ring-2 ring-[#4A1D3D]/20"
                  : "border-[#EDE0DE] bg-[#F6E4E6]/45"
              }`}
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#3D1833]">
                {locale.cycleSection.whatHappensHeading}
              </p>
              <p className="text-sm leading-relaxed text-[#3D1833]">
                {activePhase.whatHappens}
              </p>
            </div>

            <div
              className={`space-y-2 rounded-2xl border p-5 transition-all duration-300 ${
                narration.activeSegmentId === "phase-hormone-shift"
                  ? "border-[#4A1D3D] bg-[#F7DFE3]/65 shadow-sm ring-2 ring-[#4A1D3D]/20"
                  : "border-[#EDE0DE] bg-[#FAF4F2]"
              }`}
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8F3F5E]">
                {locale.cycleSection.hormoneShiftHeading}
              </p>
              <p className="text-sm leading-relaxed text-[#3D1833]">
                {activePhase.hormoneShift}
              </p>
            </div>

            <div
              className={`space-y-3 rounded-2xl border p-5 transition-all duration-300 ${
                narration.activeSegmentId === "phase-experiences"
                  ? "border-[#4A1D3D] bg-[#F7DFE3]/65 shadow-sm ring-2 ring-[#4A1D3D]/20"
                  : "border-[#EDE0DE] bg-[#F7E6E7]/65"
              }`}
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#3D1833]">
                {locale.cycleSection.experiencesHeading}
              </p>
              <ul className="space-y-2">
                {activePhase.experiences.map((exp) => (
                  <li
                    key={exp}
                    className="flex items-start gap-2.5 text-sm text-[#6E5960]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8F3F5E]" />
                    <span>{exp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={`space-y-3 rounded-2xl border p-5 transition-all duration-300 ${
                narration.activeSegmentId === "phase-gentle-care"
                  ? "border-[#4A1D3D] bg-[#F7DFE3]/65 shadow-sm ring-2 ring-[#4A1D3D]/20"
                  : "border-[#EDE0DE] bg-[#F7DFE3]/40"
              }`}
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#3D1833]">
                {locale.cycleSection.gentleCareHeading}
              </p>
              <ul className="space-y-2">
                {activePhase.gentleCare.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-sm text-[#3D1833]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4A1D3D]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] px-4 py-3 text-xs text-[#6E5960] sm:text-sm">
            {activePhase.educationalNote}
          </p>
        </article>
      </section>

      {/* B. Hormone Learning Hub */}
      <section id="explore-hormones" className="space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A1D3D]">
            {locale.hormoneSection.eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#3D1833] sm:text-3xl">
            {locale.hormoneSection.title}
          </h2>
          <p className="max-w-2xl text-sm text-[#6E5960]">
            {locale.hormoneSection.subtitle}
          </p>
        </div>

        <HormoneLearningHubStage
          activeHormoneId={activeHormoneId}
          activePhaseId={activePhaseId}
          onPhaseChange={(phaseId) => setActivePhaseId(phaseId)}
          onSelectHormone={(id) => {
            setActiveHormoneId(id);
            setExpandedHormoneId(id);
            recordTopicVisit(id);
          }}
          hormoneLabels={hormoneLabels}
          phaseNames={[
            locale.phases[0].name,
            locale.phases[1].name,
            locale.phases[2].name,
            locale.phases[3].name,
          ]}
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {locale.hormones.map((hormone) => {
            const isSelected = activeHormoneId === hormone.id;
            const isExpanded = expandedHormoneId === hormone.id;
            const isSaved = progress.savedTopicIds.includes(hormone.id);
            const isNarratingThis =
              narration.activeSegmentId === `hormone-card-${hormone.id}`;
            const hormoneSegments: NarrationSegment[] = [
              {
                id: `hormone-card-${hormone.id}`,
                label: hormone.name,
                text: `${hormone.name}. ${hormone.storyHeadline}. ${hormone.visualStory} ${locale.hormoneSection.rhythmLabel}: ${hormone.rhythmNote}`,
              },
            ];

            return (
              <article
                key={hormone.id}
                className={`space-y-4 rounded-[2rem] border p-6 transition-all duration-300 sm:p-7 ${
                  isNarratingThis
                    ? "border-[#4A1D3D] bg-[#F7DFE3]/30 shadow-[0_16px_34px_-16px_rgba(92,67,82,0.28)] ring-2 ring-[#4A1D3D]/25"
                    : isSelected
                      ? "border-[#8F3F5E] bg-[#FFFDFC] shadow-[0_14px_30px_-16px_rgba(76,30,68,0.2)] ring-2 ring-[#D7B9BE]/35"
                      : "border-[#EDE0DE] bg-[#FFFDFC] shadow-xs hover:-translate-y-0.5 hover:border-[#8F3F5E]/50"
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
                  aria-expanded={isExpanded}
                  className="block w-full cursor-pointer space-y-4 rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1D3D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFDFC]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full border border-[#D7B9BE]/55 bg-[#F7DFE3]/60 px-3 py-0.5 text-[11px] font-semibold text-[#4A1D3D]">
                        {hormone.roleTag}
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-semibold text-[#3D1833]">
                        {hormone.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#6E5960]">
                        {locale.hormoneSection.originLabel}:{" "}
                        <span className="font-medium text-[#3D1833]">
                          {hormone.origin}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-11 min-w-[46px] shrink-0 items-center justify-center rounded-2xl border border-[#EDE0DE] bg-[#F7E6E7] px-3 text-sm font-bold text-[#3D1833]">
                        {hormone.symbol}
                      </span>
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EDE0DE] bg-[#FAF4F2] text-[#4A1D3D]">
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-[#8F3F5E]">
                    {hormone.storyHeadline}
                  </p>

                  <div className="space-y-1.5 rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-3.5">
                    <HormoneSparkline hormoneId={hormone.id} />
                    <p className="text-[11px] font-medium text-[#6E5960]">
                      {locale.hormoneSection.rhythmLabel}: {hormone.rhythmNote}
                    </p>
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-y-3 border-t border-[#EDE0DE] pt-4 animate-pop-in">
                    <p className="text-sm leading-relaxed text-[#3D1833]/85">
                      {hormone.visualStory}
                    </p>
                    <NarrationBar
                      segments={hormoneSegments}
                      language={narration.selectedLanguage}
                      onLanguageChange={(lang) => narration.setSelectedLanguage(lang)}
                      status={narration.status}
                      availability={narration.availability}
                      voiceName={narration.voiceNames[narration.selectedLanguage]}
                      activeSegmentLabel={narration.activeSegmentLabel}
                      onPlay={narration.play}
                      onPause={narration.pause}
                      onResume={narration.resume}
                      onStop={narration.stop}
                      onReadAlong={narration.startReadAlong}
                      compact
                    />
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleSaveTopic(hormone.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isSaved
                        ? "border-[#4A1D3D]/45 bg-[#F7DFE3]/70 text-[#3D1833]"
                        : "border-[#EDE0DE] bg-[#FAF4F2] text-[#6E5960] hover:border-[#8F3F5E]/50 hover:text-[#3D1833]"
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5 text-[#4A1D3D]" />
                        {locale.learningSpace.savedButton}
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5 text-[#8F3F5E]" />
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

        </>
      )}

      {mode === "myths" && (
      <section id="explore-myths" className="space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
            {locale.mythSection.eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#3D1833] sm:text-3xl">
            {locale.mythSection.title}
          </h2>
          <p className="max-w-2xl text-sm text-[#6E5960]">
            {locale.mythSection.subtitle}
          </p>
        </div>

        {(() => {
          const card = locale.myths[mythIndex] ?? locale.myths[0];
          const revealed = Boolean(revealedMyths[card.id]);
          const isSaved = progress.savedTopicIds.includes(card.id);
          const mythHighlighted =
            narration.activeSegmentId === `myth-statement-${card.id}`;
          const factHighlighted =
            narration.activeSegmentId === `myth-fact-${card.id}`;

          return (
            <div className="overflow-hidden rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] shadow-[0_14px_34px_-18px_rgba(76,30,68,0.16)]">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="flex flex-col justify-between gap-4 border-b border-[#EDE0DE] bg-gradient-to-br from-[#F9ECEA] via-[#F6E6E7]/75 to-[#F7DFE3]/65 p-5 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] shadow-xs">
                    <Image
                      src="/femtech/explore/myth-vs-fact.svg"
                      alt={locale.mythSection.title}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 420px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold tabular-nums text-[#4A1D3D]">
                      {mythIndex + 1} / {locale.myths.length} · {card.topicTag}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStepMyth(-1)}
                        aria-label="Previous myth"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] text-[#3D1833] transition-colors hover:bg-[#F7E6E7]"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepMyth(1)}
                        aria-label="Next myth"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#EDE0DE] bg-[#FFFDFC] text-[#3D1833] transition-colors hover:bg-[#F7E6E7]"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                <article
                  key={`${selectedLanguage}-${card.id}`}
                  className="flex flex-col justify-between gap-5 p-6 animate-pop-in sm:p-8 lg:col-span-7"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                          revealed
                            ? "border-[#4A1D3D]/40 bg-[#4A1D3D] text-[#FFFDFC]"
                            : "border-[#D7B9BE]/60 bg-[#F7DFE3]/70 text-[#3D1833]"
                        }`}
                      >
                        {revealed
                          ? locale.mythSection.factBadge
                          : locale.mythSection.mythBadge}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleToggleSaveTopic(card.id)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          isSaved
                            ? "border-[#4A1D3D]/45 bg-[#F7DFE3]/70 text-[#3D1833]"
                            : "border-[#EDE0DE] bg-[#FAF4F2] text-[#6E5960] hover:border-[#8F3F5E]/50 hover:text-[#3D1833]"
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <BookmarkCheck className="h-3.5 w-3.5 text-[#4A1D3D]" />
                            {locale.learningSpace.savedButton}
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-3.5 w-3.5 text-[#8F3F5E]" />
                            {locale.learningSpace.saveButton}
                          </>
                        )}
                      </button>
                    </div>

                    <div
                      className={`rounded-2xl border p-4 transition-colors ${
                        mythHighlighted
                          ? "border-[#4A1D3D] bg-[#F7DFE3]/55"
                          : "border-[#EDE0DE] bg-[#FAF4F2]"
                      }`}
                    >
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8F3F5E]">
                        {locale.mythSection.mythBadge}
                      </p>
                      <p className="font-display text-xl font-semibold leading-snug text-[#3D1833] sm:text-2xl">
                        “{card.myth}”
                      </p>
                    </div>

                    {revealed && (
                      <div
                        className={`space-y-2.5 rounded-2xl border p-4 animate-pop-in transition-colors ${
                          factHighlighted
                            ? "border-[#4A1D3D] bg-[#F7DFE3]/65"
                            : "border-[#D7B9BE]/60 bg-[#F7E6E7]/75"
                        }`}
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A1D3D]">
                          {locale.mythSection.factBadge}
                        </p>
                        <p className="text-sm font-medium leading-relaxed text-[#3D1833] sm:text-base">
                          {card.fact}
                        </p>
                        <p className="rounded-xl border border-[#EDE0DE] bg-[#FFFDFC]/90 px-3.5 py-2.5 text-xs leading-relaxed text-[#6E5960]">
                          {card.whyItMatters}
                        </p>
                      </div>
                    )}

                    <NarrationBar
                      segments={mythNarrationSegments}
                      language={narration.selectedLanguage}
                      onLanguageChange={(lang) => narration.setSelectedLanguage(lang)}
                      status={narration.status}
                      availability={narration.availability}
                      voiceName={narration.voiceNames[narration.selectedLanguage]}
                      activeSegmentLabel={narration.activeSegmentLabel}
                      onPlay={narration.play}
                      onPause={narration.pause}
                      onResume={narration.resume}
                      onStop={narration.stop}
                      onReadAlong={narration.startReadAlong}
                      compact
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE0DE] pt-4">
                    <div className="flex items-center gap-1.5">
                      {locale.myths.map((m, idx) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            stopNarration();
                            setMythIndex(idx);
                          }}
                          aria-label={`${locale.mythSection.mythBadge} ${idx + 1}`}
                          className={`h-2.5 cursor-pointer rounded-full transition-all ${
                            idx === mythIndex
                              ? "w-7 bg-[#8F3F5E]"
                              : "w-2.5 bg-[#EDE0DE] hover:bg-[#D7B9BE]"
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleMyth(card.id)}
                      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                        revealed
                          ? "border-[#EDE0DE] bg-[#FAF4F2] text-[#3D1833] hover:bg-[#F7E6E7]"
                          : "border-[#8F3F5E] bg-[#8F3F5E] text-[#FFFDFC] hover:bg-[#3D1833]"
                      }`}
                    >
                      {revealed ? (
                        <>
                          <EyeOff className="h-4 w-4" />
                          {locale.mythSection.hideButton}
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4" />
                          {locale.mythSection.revealButton}
                        </>
                      )}
                    </button>
                  </div>
                </article>
              </div>
            </div>
          );
        })()}
      </section>
      )}

      {mode === "explorer" && (
        <>
      {/* D. Did You Know? (One Featured Fact at a Time) */}
      <section id="explore-facts" className="space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
            {locale.didYouKnowSection.eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#3D1833] sm:text-3xl">
            {locale.didYouKnowSection.title}
          </h2>
          <p className="max-w-2xl text-sm text-[#6E5960]">
            {locale.didYouKnowSection.subtitle}
          </p>
        </div>

        <div
          key={`${selectedLanguage}-${currentFact.id}`}
          className="space-y-6 rounded-[2rem] border border-[#EDE0DE] bg-gradient-to-br from-[#F9ECEA]/85 via-[#FFFDFC] to-[#F2DCE1]/80 p-6 shadow-[0_14px_34px_-18px_rgba(76,30,68,0.16)] animate-pop-in sm:p-9"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8F3F5E] px-3.5 py-1 text-xs font-semibold text-[#FFFDFC]">
                <Sparkles className="h-3.5 w-3.5" />
                {currentFact.category}
              </span>
              <span className="text-xs font-semibold tabular-nums text-[#6E5960]">
                {locale.didYouKnowSection.factCounterLabel} {factIndex + 1} /{" "}
                {locale.facts.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleToggleSaveTopic(currentFact.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                progress.savedTopicIds.includes(currentFact.id)
                  ? "border-[#8F3F5E] bg-[#F7DFE3]/70 text-[#3D1833]"
                  : "border-[#EDE0DE] bg-[#FFFDFC] text-[#3D1833] hover:bg-[#F7E6E7]"
              }`}
            >
              {progress.savedTopicIds.includes(currentFact.id) ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#8F3F5E]" />
                  {locale.learningSpace.savedButton}
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5 text-[#8F3F5E]" />
                  {locale.learningSpace.saveButton}
                </>
              )}
            </button>
          </div>

          <div
            className={`max-w-3xl space-y-3 rounded-2xl p-2 transition-colors ${
              narration.activeSegmentId === `fact-spotlight-${currentFact.id}`
                ? "bg-[#F7DFE3]/55 ring-1 ring-[#4A1D3D]/30"
                : ""
            }`}
          >
            <h3 className="font-display text-2xl font-semibold leading-snug text-[#3D1833] sm:text-3xl">
              {currentFact.headline}
            </h3>
            <p className="text-sm leading-relaxed text-[#6E5960] sm:text-base">
              {currentFact.detail}
            </p>
          </div>

          <NarrationBar
            segments={factNarrationSegments}
            language={narration.selectedLanguage}
            onLanguageChange={(lang) => narration.setSelectedLanguage(lang)}
            status={narration.status}
            availability={narration.availability}
            voiceName={narration.voiceNames[narration.selectedLanguage]}
            activeSegmentLabel={narration.activeSegmentLabel}
            onPlay={narration.play}
            onPause={narration.pause}
            onResume={narration.resume}
            onStop={narration.stop}
            onReadAlong={narration.startReadAlong}
            compact
          />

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
                      ? "w-7 bg-[#8F3F5E]"
                      : "w-2.5 bg-[#EDE0DE] hover:bg-[#8F3F5E]/60"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNextFact}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#3D1833] px-6 py-3 text-xs font-semibold text-[#FFFDFC] transition-colors hover:bg-[#8F3F5E] sm:text-sm"
            >
              {locale.didYouKnowSection.exploreMoreButton}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* E. Knowledge Challenge */}
      <KnowledgeChallenge defaultLanguage={toNarrationLanguage(selectedLanguage)} />

      {/* F. Hormonal Balance & When to Speak With a Healthcare Professional */}
      <section id="explore-care" className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] p-6 shadow-xs sm:p-8 lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
            {locale.careSection.eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#3D1833]">
            {locale.careSection.balanceTitle}
          </h2>
          <p className="text-sm leading-relaxed text-[#6E5960]">
            {locale.careSection.balanceSummary}
          </p>
          <ul className="space-y-2.5 pt-2">
            {locale.careSection.balancePoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-sm text-[#3D1833]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8F3F5E]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-5 rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] p-6 shadow-xs sm:p-8 lg:col-span-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#EDE0DE] bg-[#F7E6E7] text-[#8F3F5E]">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#3D1833]">
                {locale.careSection.seekCareTitle}
              </h2>
              <p className="mt-1 text-xs text-[#6E5960] sm:text-sm">
                {locale.careSection.seekCareSubtitle}
              </p>
            </div>
          </div>

          <ul className="space-y-2.5">
            {locale.careSection.seekCarePoints.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-3 text-xs leading-relaxed text-[#3D1833] sm:text-sm"
              >
                <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[#8F3F5E]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              href="/femtech/calendar"
              className="inline-flex items-center gap-2 rounded-full bg-[#8F3F5E] px-4 py-2.5 text-xs font-semibold text-[#FFFDFC] transition-colors hover:bg-[#3D1833]"
            >
              <CalendarHeart className="h-3.5 w-3.5" />
              {locale.careSection.calendarCta}
            </Link>
            <Link
              href="/femtech/symptoms"
              className="inline-flex items-center gap-2 rounded-full border border-[#EDE0DE] bg-[#FAF4F2] px-4 py-2.5 text-xs font-semibold text-[#3D1833] transition-colors hover:bg-[#F7E6E7]"
            >
              <NotebookPen className="h-3.5 w-3.5 text-[#8F3F5E]" />
              {locale.careSection.journalCta}
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] p-6 shadow-xs sm:p-7">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-[#3D1833]">
            {locale.references.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#6E5960]">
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
                className="inline-flex items-center gap-2 rounded-full border border-[#EDE0DE] bg-[#FAF4F2] px-4 py-2.5 text-xs font-semibold text-[#3D1833] transition-colors hover:border-[#8F3F5E]/50 hover:bg-[#F7E6E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F3F5E]"
              >
                {reference.label}
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#8F3F5E]" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
        </>
      )}

      {/* Medical Responsibility & Privacy Footer */}
      <section className="space-y-2 rounded-2xl border border-[#EDE0DE] bg-[#F5ECEA] p-5 sm:p-6">
        <p className="text-xs leading-6 text-[#3D1833] sm:text-sm">
          <strong>{locale.disclaimer.title}:</strong> {locale.disclaimer.body}
        </p>
        <p className="text-xs text-[#6E5960]">{locale.disclaimer.notePrivacy}</p>
      </section>
    </div>
  );
}
