"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AnatomyMotionStage } from "./AnatomyMotionStage";
import { getIllustrativeHormoneLevels } from "./HormoneLearningHubStage";
import {
  SCENE_1_BEATS,
  STUDIO_SCENE_OUTLINES,
  STUDIO_UI_COPY,
} from "./animatedLessonData";
import {
  NARRATION_LANGUAGES,
  useVoiceNarration,
  type NarrationLanguage,
} from "./narration";

const SCENE_DURATION_MS = 24000;

const CHART_W = 460;
const CHART_H = 148;
const PAD_X = 14;
const PAD_TOP = 14;
const PAD_BOTTOM = 24;
const USABLE_W = CHART_W - PAD_X * 2;
const USABLE_H = CHART_H - PAD_TOP - PAD_BOTTOM;

function buildPath(
  key: "estrogen" | "progesterone" | "fsh" | "lh"
): string {
  const samples = 80;
  const parts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const val = getIllustrativeHormoneLevels(t)[key];
    const x = PAD_X + t * USABLE_W;
    const y = PAD_TOP + (1 - val) * USABLE_H;
    parts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return parts.join(" ");
}

export function AnimatedLearningStudio({
  defaultLanguage = "en",
}: {
  defaultLanguage?: NarrationLanguage;
}) {
  const [started, setStarted] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const lastFrameRef = useRef<number | null>(null);
  const lastSpokenBeatRef = useRef<string | null>(null);

  const narration = useVoiceNarration(defaultLanguage);
  const { syncLanguageSilently, stop: stopNarration, play: playNarration } = narration;
  const lang = narration.selectedLanguage;
  const copy = STUDIO_UI_COPY[lang];
  const beats = SCENE_1_BEATS[lang];

  // Keep synced with top Explore language selector when en/te/hi is chosen.
  useEffect(() => {
    syncLanguageSilently(defaultLanguage);
    stopNarration();
    lastSpokenBeatRef.current = null;
  }, [defaultLanguage, syncLanguageSilently, stopNarration]);

  // Respect prefers-reduced-motion automatically.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const currentBeat = useMemo(() => {
    return (
      beats.find(
        (b) => progressPct >= b.startPct && progressPct <= b.endPct
      ) ?? beats[beats.length - 1]
    );
  }, [beats, progressPct]);

  // Drive smooth in-page Scene 1 animation with requestAnimationFrame.
  useEffect(() => {
    if (!started || sceneIndex !== 0 || !isPlaying || reducedMotion) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(80, now - lastFrameRef.current);
      lastFrameRef.current = now;
      setProgressPct((prev) => {
        const next = prev + (dt / SCENE_DURATION_MS) * 100;
        if (next >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return next;
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [started, sceneIndex, isPlaying, reducedMotion]);

  // Synchronize narration whenever the story beat advances (if unmuted & playing).
  useEffect(() => {
    if (!started || sceneIndex !== 0 || !isPlaying || isMuted) return;
    if (lastSpokenBeatRef.current === currentBeat.id) return;
    if (narration.availability[lang] !== "available") return;

    lastSpokenBeatRef.current = currentBeat.id;
    playNarration(
      [{ id: currentBeat.id, label: currentBeat.label, text: currentBeat.narration }],
      lang
    );
  }, [
    started,
    sceneIndex,
    isPlaying,
    isMuted,
    currentBeat,
    lang,
    narration.availability,
    playNarration,
  ]);

  const handleStartStudio = () => {
    setStarted(true);
    setSceneIndex(0);
    setProgressPct(0);
    lastSpokenBeatRef.current = null;
    setIsPlaying(!reducedMotion);
  };

  const handlePlayPause = () => {
    if (progressPct >= 100) {
      setProgressPct(0);
      lastSpokenBeatRef.current = null;
      setIsPlaying(!reducedMotion);
      return;
    }
    setIsPlaying((prev) => {
      const next = !prev;
      if (!next) stopNarration();
      return next;
    });
  };

  const handleReplay = useCallback(() => {
    stopNarration();
    lastSpokenBeatRef.current = null;
    setSceneIndex(0);
    setProgressPct(0);
    setIsPlaying(!reducedMotion);
  }, [reducedMotion, stopNarration]);

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) stopNarration();
      else lastSpokenBeatRef.current = null;
      return next;
    });
  };

  const handleLanguageSwitch = (nextLang: NarrationLanguage) => {
    stopNarration();
    lastSpokenBeatRef.current = null;
    narration.setSelectedLanguage(nextLang);
  };

  const curvePaths = useMemo(
    () => ({
      estrogen: buildPath("estrogen"),
      progesterone: buildPath("progesterone"),
      fsh: buildPath("fsh"),
      lh: buildPath("lh"),
    }),
    []
  );

  const cycleProgress = progressPct / 100;
  const activeScene = STUDIO_SCENE_OUTLINES[sceneIndex] ?? STUDIO_SCENE_OUTLINES[0];
  const revealWidth = Math.max(2, (progressPct / 100) * USABLE_W);
  const markerX = PAD_X + (progressPct / 100) * USABLE_W;

  // Entry Screen (Shown before Start Learning is clicked)
  if (!started) {
    return (
      <section
        id="animated-learning-studio"
        aria-labelledby="studio-entry-title"
        className="overflow-hidden rounded-[2rem] border border-[#E5D9CF] bg-gradient-to-br from-[#F9ECEA] via-[#F6E6E7] to-[#F2DCE1] shadow-[0_18px_46px_-22px_rgba(73,54,47,0.2)]"
      >
        <div className="grid grid-cols-1 items-center gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
          {/* Left Intro & Start Learning CTA */}
          <div className="space-y-4 lg:col-span-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFDFC]/92 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#AD7561]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.eyebrow}
            </span>

            <h2
              id="studio-entry-title"
              className="font-display text-3xl font-semibold leading-[1.1] tracking-tight text-[#49362F] sm:text-4xl"
            >
              {copy.entryTitle}
            </h2>

            <p className="max-w-xl text-sm leading-relaxed text-[#6E5C53] sm:text-[15px]">
              {copy.entrySubtitle}
            </p>

            {/* 5-Scene Roadmap Preview */}
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#89776D]">
                {copy.whatYouDiscover}
              </p>
              <ol className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {STUDIO_SCENE_OUTLINES.map((scene) => (
                  <li
                    key={scene.id}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                      scene.implemented
                        ? "border-[#AD7561]/60 bg-[#FFFDFC] font-semibold text-[#49362F]"
                        : "border-[#E5D9CF] bg-[#FFFDFC]/65 text-[#89776D]"
                    }`}
                  >
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        scene.implemented
                          ? "bg-[#AD7561] text-[#FFFCF9]"
                          : "bg-[#F7E6E7] text-[#89776D]"
                      }`}
                    >
                      {scene.order}
                    </span>
                    <span className="truncate">{scene.titles[lang]}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleStartStudio}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[#49362F] px-7 py-3 text-sm font-semibold text-[#FFFCF9] shadow-[0_14px_26px_-12px_rgba(73,54,47,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#AD7561] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561] focus-visible:ring-offset-2"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                {copy.startLearning}
              </button>

              <div
                role="group"
                aria-label="Lesson language"
                className="inline-flex items-center gap-1 rounded-full border border-[#E5D9CF] bg-[#FFFDFC] p-1"
              >
                {NARRATION_LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    aria-pressed={lang === item.code}
                    onClick={() => handleLanguageSwitch(item.code)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      lang === item.code
                        ? "bg-[#AD7561] text-[#FFFCF9]"
                        : "text-[#89776D] hover:text-[#49362F]"
                    }`}
                  >
                    {item.nativeName}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Premium Medical Illustration Preview */}
          <div className="relative flex flex-col gap-2 lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.6rem] border border-[#E5D9CF] bg-[#F2DCE1] shadow-[0_18px_40px_-20px_rgba(73,54,47,0.28)]">
              <Image
                src="/femtech/medical/uterus-ovaries-3d.jpg"
                alt="3D medical illustration of the uterus, fallopian tubes, and ovaries styled in warm Pearl and Terracotta tones"
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover object-center [filter:sepia(0.26)_saturate(0.76)_contrast(1.0)_brightness(1.05)]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#49362F]/35 via-transparent to-transparent" />
              <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-full border border-[#E5D9CF] bg-[#FFFDFC]/92 px-3 py-1 text-[11px] font-semibold text-[#49362F]">
                {copy.sampleBadge}
              </span>
            </div>
            <p className="text-right text-[10.5px] text-[#89776D]">
              3D Anatomy:{" "}
              <a
                href="https://commons.wikimedia.org/wiki/File:3D_Medical_Animation_Uterus.jpg"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-semibold text-[#AD7561] underline underline-offset-2"
              >
                Scientific Animations (CC BY-SA 4.0)
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Active In-Page Animated Studio Player
  return (
    <section
      id="animated-learning-studio"
      aria-labelledby="studio-active-title"
      className="space-y-5 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFDFC] p-5 shadow-[0_18px_46px_-22px_rgba(73,54,47,0.2)] sm:p-7"
    >
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5D9CF] pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopNarration();
              setIsPlaying(false);
              setStarted(false);
            }}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5D9CF] bg-[#FAF4F2] px-3.5 py-1.5 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#F7E6E7]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#AD7561]" aria-hidden="true" />
            {copy.backToIntro}
          </button>
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
              Scene {activeScene.order} / {STUDIO_SCENE_OUTLINES.length}
              {activeScene.implemented ? " · Live Animation" : " · Pending Approval"}
            </p>
            <h2
              id="studio-active-title"
              className="font-display text-xl font-semibold text-[#49362F] sm:text-2xl"
            >
              {activeScene.titles[lang]}
            </h2>
          </div>
        </div>

        {/* Language Switcher + Mute Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Lesson narration language"
            className="inline-flex items-center gap-1 rounded-full border border-[#E5D9CF] bg-[#FAF4F2] p-1"
          >
            {NARRATION_LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                aria-pressed={lang === item.code}
                onClick={() => handleLanguageSwitch(item.code)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  lang === item.code
                    ? "bg-[#49362F] text-[#FFFCF9]"
                    : "text-[#89776D] hover:text-[#49362F]"
                }`}
              >
                {item.nativeName}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-pressed={isMuted}
            aria-label={isMuted ? copy.unmute : copy.mute}
            onClick={handleToggleMute}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
              isMuted
                ? "border-[#E5D9CF] bg-[#F7E6E7] text-[#89776D]"
                : "border-[#AD7561] bg-[#F7DFE3]/65 text-[#49362F]"
            }`}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#AD7561]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Main Animated Scene Stage */}
      {sceneIndex === 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
            {/* Left: 3D Uterus & Ovaries with Progressive Callouts & Symbolic Signaling */}
            <div className="relative flex flex-col justify-between gap-2 rounded-3xl border border-[#E5D9CF] bg-[#F7E6E7]/65 p-3.5 lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#E5D9CF] bg-[#F2DCE1] lg:aspect-auto lg:min-h-[300px] lg:flex-1">
                <Image
                  src="/femtech/medical/uterus-ovaries-3d.jpg"
                  alt="3D medical render of uterus, fallopian tubes, and ovaries with progressive animated callouts"
                  fill
                  unoptimized
                  priority
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-cover object-center transition-all duration-700 [filter:sepia(0.28)_saturate(0.76)_brightness(1.04)]"
                  style={{
                    opacity: Math.min(1, 0.45 + (progressPct / 25) * 0.55),
                    transform: `scale(${1.04 - Math.min(0.04, (progressPct / 100) * 0.04)})`,
                  }}
                />

                {/* Progressive Animated Anatomical Callouts & Symbolic Signals */}
                <svg
                  viewBox="0 0 100 62"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {/* Beat 1+: Anatomy rings gradually illuminating */}
                  {progressPct >= 4 && (
                    <g opacity={Math.min(1, (progressPct - 4) / 14)}>
                      <circle cx="50" cy="24" r="5.5" fill="none" stroke="#FFFCF9" strokeWidth="0.9" strokeDasharray="1.8 1.4" />
                      <circle cx="24" cy="22" r="4.2" fill="none" stroke="#AD7561" strokeWidth="1" />
                      <circle cx="76" cy="22" r="4.2" fill="none" stroke="#AD7561" strokeWidth="1" />
                    </g>
                  )}

                  {/* Beat 2 (25–55%): Symbolic Brain -> Ovary FSH/LH waves */}
                  {progressPct >= 25 && progressPct < 60 && (
                    <g>
                      <path d="M 50 3 Q 32 5 24 22" fill="none" stroke="#49362F" strokeWidth="0.95" strokeDasharray="2 1.6" />
                      <path d="M 50 3 Q 68 5 76 22" fill="none" stroke="#49362F" strokeWidth="0.95" strokeDasharray="2 1.6" />
                      {!reducedMotion && isPlaying && (
                        <>
                          <circle r="1.4" fill="#FFFCF9" stroke="#AD7561" strokeWidth="0.55">
                            <animateMotion dur="2s" repeatCount="indefinite" path="M 50 3 Q 32 5 24 22" />
                          </circle>
                          <circle r="1.4" fill="#FFFCF9" stroke="#AD7561" strokeWidth="0.55">
                            <animateMotion dur="2s" repeatCount="indefinite" path="M 50 3 Q 68 5 76 22" />
                          </circle>
                        </>
                      )}
                    </g>
                  )}

                  {/* Beat 3–4 (50–100%): Symbolic Ovary -> Uterine lining glow */}
                  {progressPct >= 50 && (
                    <g>
                      <path d="M 24 22 Q 36 28 48 25" fill="none" stroke="#AD7561" strokeWidth="1.05" strokeDasharray="2 1.5" />
                      <path d="M 76 22 Q 64 28 52 25" fill="none" stroke="#AD7561" strokeWidth="1.05" strokeDasharray="2 1.5" />
                      <ellipse cx="50" cy="25" rx="6.8" ry="4.5" fill="#AD7561" fillOpacity="0.28" />
                      {!reducedMotion && isPlaying && (
                        <circle r="1.35" fill="#FFFCF9" stroke="#49362F" strokeWidth="0.5">
                          <animateMotion dur="2.1s" repeatCount="indefinite" path="M 24 22 Q 36 28 48 25" />
                        </circle>
                      )}
                    </g>
                  )}
                </svg>

                <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-[#E5D9CF] bg-[#FFFDFC]/92 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#49362F]">
                  {currentBeat.label}
                </span>
              </div>
              <p className="flex items-start gap-1.5 px-1 text-[10.5px] leading-relaxed text-[#89776D]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#AD7561]" aria-hidden="true" />
                <span>{copy.symbolicNote}</span>
              </p>
            </div>

            {/* Right: Live Ovarian & Lining Motion + Self-Drawing 4-Hormone Curves */}
            <div className="flex flex-col gap-3.5 lg:col-span-7">
              <AnatomyMotionStage
                progress={cycleProgress}
                mode="paired"
                focusTarget={
                  progressPct < 25
                    ? "none"
                    : progressPct < 55
                      ? "follicle"
                      : progressPct < 75
                        ? "ovary"
                        : "corpus-luteum"
                }
                ariaLabel="Animated cross-section showing ovarian follicle growth, ovulation release, corpus luteum formation, and uterine lining changes"
              />

              {/* Self-Drawing Animated 4-Hormone Curve */}
              <div className="space-y-1.5 rounded-2xl border border-[#E5D9CF] bg-[#FAF4F2] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-semibold">
                  <span className="uppercase tracking-[0.12em] text-[#49362F]">
                    Illustrative Hormone Curves
                  </span>
                  <div className="flex flex-wrap items-center gap-3 text-[#6E5C53]">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#AD7561]" />
                      Estrogen
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#5C4352]" />
                      Progesterone
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#C89B96]" />
                      FSH
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#49362F]" />
                      LH
                    </span>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 ${CHART_W} ${CHART_H}`}
                  className="h-32 w-full overflow-visible sm:h-36"
                  aria-hidden="true"
                >
                  <defs>
                    <clipPath id="studioCurveReveal">
                      <rect
                        x={PAD_X}
                        y={0}
                        width={revealWidth}
                        height={CHART_H}
                      />
                    </clipPath>
                  </defs>

                  <line
                    x1={PAD_X}
                    y1={PAD_TOP + USABLE_H}
                    x2={CHART_W - PAD_X}
                    y2={PAD_TOP + USABLE_H}
                    stroke="#D8C8BA"
                    strokeWidth="1.2"
                  />

                  {/* Faint full preview curves */}
                  <g opacity="0.16">
                    <path d={curvePaths.estrogen} fill="none" stroke="#AD7561" strokeWidth="1.6" />
                    <path d={curvePaths.progesterone} fill="none" stroke="#5C4352" strokeWidth="1.6" strokeDasharray="5 4" />
                    <path d={curvePaths.fsh} fill="none" stroke="#C89B96" strokeWidth="1.5" />
                    <path d={curvePaths.lh} fill="none" stroke="#49362F" strokeWidth="1.5" />
                  </g>

                  {/* Actively drawn curves revealed smoothly with progress */}
                  <g clipPath="url(#studioCurveReveal)">
                    <path d={curvePaths.estrogen} fill="none" stroke="#AD7561" strokeWidth="2.8" strokeLinecap="round" />
                    <path d={curvePaths.progesterone} fill="none" stroke="#5C4352" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="5 4" />
                    <path d={curvePaths.fsh} fill="none" stroke="#C89B96" strokeWidth="2.3" strokeLinecap="round" />
                    <path d={curvePaths.lh} fill="none" stroke="#49362F" strokeWidth="2.4" strokeLinecap="round" />
                  </g>

                  <line
                    x1={markerX}
                    y1={PAD_TOP - 4}
                    x2={markerX}
                    y2={PAD_TOP + USABLE_H + 3}
                    stroke="#49362F"
                    strokeWidth="1.4"
                    strokeDasharray="3 2"
                  />
                  <text x={PAD_X + USABLE_W * 0.09} y={CHART_H - 6} textAnchor="middle" fontSize="9.5" fill="#89776D">Menstrual</text>
                  <text x={PAD_X + USABLE_W * 0.32} y={CHART_H - 6} textAnchor="middle" fontSize="9.5" fill="#89776D">Follicular</text>
                  <text x={PAD_X + USABLE_W * 0.51} y={CHART_H - 6} textAnchor="middle" fontSize="9.5" fill="#89776D">Ovulation</text>
                  <text x={PAD_X + USABLE_W * 0.78} y={CHART_H - 6} textAnchor="middle" fontSize="9.5" fill="#89776D">Luteal</text>
                </svg>
                <p className="text-[10.5px] text-[#89776D]">
                  {copy.illustrativeNote}
                </p>
              </div>
            </div>
          </div>

          {/* Synchronized Subtitle Box */}
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-[#E5D9CF] bg-gradient-to-r from-[#F9ECEA]/60 via-[#FFFDFC] to-[#F6E4E6]/65 px-5 py-3.5"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
              {copy.subtitlesLabel} · {currentBeat.label}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#49362F] sm:text-[15px]">
              {currentBeat.subtitle}
            </p>
            {reducedMotion && (
              <p className="mt-1.5 text-[11px] text-[#89776D]">
                {copy.reducedMotionNote}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-3xl border border-[#E5D9CF] bg-[#FAF4F2] p-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
            Scene {activeScene.order} · Architecture Ready
          </p>
          <h3 className="font-display text-2xl font-semibold text-[#49362F]">
            {activeScene.titles[lang]}
          </h3>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#6E5C53]">
            {activeScene.summaries[lang]}
          </p>
          <p className="mx-auto max-w-xl rounded-2xl border border-[#E5D9CF] bg-[#FFFDFC] px-4 py-2.5 text-xs text-[#89776D]">
            {copy.scenePreviewNote}
          </p>
          <button
            type="button"
            onClick={() => setSceneIndex(0)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-[#49362F] px-5 py-2 text-xs font-semibold text-[#FFFCF9] hover:bg-[#AD7561]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return to Scene 1 Live Sample
          </button>
        </div>
      )}

      {/* Playback Controls & Progress Bar */}
      <div className="space-y-3 border-t border-[#E5D9CF] pt-4">
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progressPct)}
            onChange={(event) => {
              stopNarration();
              setIsPlaying(false);
              lastSpokenBeatRef.current = null;
              setProgressPct(Number(event.target.value));
            }}
            aria-label="Lesson scene progress"
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#E5D9CF] accent-[#AD7561]"
          />
          <span className="w-11 shrink-0 text-right text-xs font-semibold tabular-nums text-[#49362F]">
            {Math.round(progressPct)}%
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {sceneIndex === 0 && (
              <>
                <button
                  type="button"
                  disabled={reducedMotion}
                  onClick={handlePlayPause}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#AD7561] px-5 py-2 text-xs font-semibold text-[#FFFCF9] transition-colors hover:bg-[#49362F] disabled:opacity-50"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.pause}
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      {progressPct > 0 && progressPct < 100
                        ? copy.resume
                        : copy.play}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5D9CF] bg-[#FAF4F2] px-4 py-2 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#F7E6E7]"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#AD7561]" aria-hidden="true" />
                  {copy.replay}
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={sceneIndex === 0}
              onClick={() => {
                stopNarration();
                setIsPlaying(false);
                setSceneIndex((prev) => Math.max(0, prev - 1));
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-full border border-[#E5D9CF] bg-[#FFFDFC] px-3.5 py-2 text-xs font-semibold text-[#49362F] hover:bg-[#F7E6E7] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              {copy.prev}
            </button>
            <button
              type="button"
              disabled={sceneIndex >= STUDIO_SCENE_OUTLINES.length - 1}
              onClick={() => {
                stopNarration();
                setIsPlaying(false);
                setSceneIndex((prev) =>
                  Math.min(STUDIO_SCENE_OUTLINES.length - 1, prev + 1)
                );
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-full bg-[#49362F] px-4 py-2 text-xs font-semibold text-[#FFFCF9] hover:bg-[#AD7561] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copy.next}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-[#89776D]">
        Audio narration uses your browser&apos;s built-in voice (when installed for{" "}
        {lang === "te" ? "Telugu" : lang === "hi" ? "Hindi" : "English"});
        subtitles always stay synchronized locally. Zero YouTube or external video embeds.
      </p>
    </section>
  );
}
