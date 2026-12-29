"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ExternalLink,
  Info,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import type {
  ExploreHormoneTopicId,
  ExplorePhaseTopicId,
} from "@/types/femtech";
import {
  AnatomyMotionStage,
  getPhaseFromProgress,
} from "./AnatomyMotionStage";

export interface HormoneSeriesLevel {
  estrogen: number;
  progesterone: number;
  fsh: number;
  lh: number;
}

/**
 * Smooth illustrative relative hormone curves (normalized 0..1).
 * Not universal clinical measurements — individual hormone rhythms vary.
 */
export function getIllustrativeHormoneLevels(
  progress: number
): HormoneSeriesLevel {
  const p = ((progress % 1) + 1) % 1;
  const g = (center: number, width: number, amp: number) =>
    amp * Math.exp(-Math.pow((p - center) / width, 2));

  const estrogen = Math.min(
    1,
    0.16 + g(0.45, 0.11, 0.8) + g(0.76, 0.15, 0.42)
  );
  const progesterone = Math.min(1, 0.1 + g(0.74, 0.15, 0.86));
  const fsh = Math.min(
    1,
    0.2 + g(0.16, 0.12, 0.34) + g(0.5, 0.045, 0.46)
  );
  const lh = Math.min(1, 0.14 + g(0.495, 0.036, 0.84));

  return { estrogen, progesterone, fsh, lh };
}

function getRelativeStateLabel(level: number): string {
  if (level >= 0.78) return "Peak";
  if (level >= 0.48) return "Elevated";
  if (level >= 0.28) return "Moderate";
  return "Baseline";
}

const HORMONE_META: Record<
  ExploreHormoneTopicId,
  {
    key: keyof HormoneSeriesLevel;
    color: string;
    shortLabel: string;
    dash?: string;
    anatomyTarget: "ovary" | "lining" | "follicle" | "corpus-luteum";
    signalNote: string;
    originRegion: string;
  }
> = {
  "hormone:estrogen": {
    key: "estrogen",
    color: "#AD7561",
    shortLabel: "E2",
    anatomyTarget: "lining",
    signalNote: "Produced mainly by growing follicles; signals the uterine lining to thicken.",
    originRegion: "Developing follicle → Uterine lining",
  },
  "hormone:progesterone": {
    key: "progesterone",
    color: "#5C4352",
    shortLabel: "P4",
    dash: "6 4",
    anatomyTarget: "corpus-luteum",
    signalNote: "Released by the corpus luteum after ovulation to stabilize the uterine lining.",
    originRegion: "Corpus luteum → Uterine lining",
  },
  "hormone:fsh": {
    key: "fsh",
    color: "#C89B96",
    shortLabel: "FSH",
    anatomyTarget: "follicle",
    signalNote: "Brain signal encouraging ovarian follicles to grow and mature early in the cycle.",
    originRegion: "Pituitary (brain) → Ovarian follicles",
  },
  "hormone:lh": {
    key: "lh",
    color: "#49362F",
    shortLabel: "LH",
    anatomyTarget: "ovary",
    signalNote: "A brief sharp surge triggers release of an egg (ovulation) from the mature follicle.",
    originRegion: "Pituitary (brain) → Mature ovary follicle",
  },
};

const PHASE_ANCHOR_PROGRESS: Record<ExplorePhaseTopicId, number> = {
  "phase:menstrual": 0.08,
  "phase:follicular": 0.32,
  "phase:ovulation": 0.5,
  "phase:luteal": 0.74,
};

const ORDERED_HORMONE_IDS: readonly ExploreHormoneTopicId[] = [
  "hormone:estrogen",
  "hormone:progesterone",
  "hormone:fsh",
  "hormone:lh",
];

function buildCurvePath(
  key: keyof HormoneSeriesLevel,
  w: number,
  h: number,
  padX: number,
  padTop: number,
  padBottom: number
): string {
  const usableW = w - padX * 2;
  const usableH = h - padTop - padBottom;
  const samples = 96;
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const val = getIllustrativeHormoneLevels(t)[key];
    const x = padX + t * usableW;
    const y = padTop + (1 - val) * usableH;
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

export function HormoneLearningHubStage({
  activeHormoneId,
  onSelectHormone,
  hormoneLabels,
  phaseNames,
  activePhaseId,
  onPhaseChange,
}: {
  activeHormoneId: ExploreHormoneTopicId;
  onSelectHormone: (id: ExploreHormoneTopicId) => void;
  hormoneLabels: Record<ExploreHormoneTopicId, string>;
  phaseNames: [string, string, string, string];
  activePhaseId: ExplorePhaseTopicId;
  onPhaseChange?: (phaseId: ExplorePhaseTopicId) => void;
}) {
  const [progress, setProgress] = useState<number>(
    PHASE_ANCHOR_PROGRESS[activePhaseId] ?? 0.34
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const lastFrameRef = useRef<number | null>(null);

  // Respect user's prefers-reduced-motion setting automatically.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setIsPlaying(false);
      } else {
        setIsPlaying(true);
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Gentle requestAnimationFrame loop sweeping the illustrative timeline marker.
  useEffect(() => {
    if (!isPlaying || reducedMotion) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const CYCLE_DURATION_MS = 18000;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(80, now - lastFrameRef.current);
      lastFrameRef.current = now;
      setProgress((prev) => (prev + dt / CYCLE_DURATION_MS) % 1);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [isPlaying, reducedMotion]);

  const currentPhaseId = getPhaseFromProgress(progress);
  const phaseIndexMap: Record<ExplorePhaseTopicId, number> = {
    "phase:menstrual": 0,
    "phase:follicular": 1,
    "phase:ovulation": 2,
    "phase:luteal": 3,
  };
  const currentPhaseName = phaseNames[phaseIndexMap[currentPhaseId]];
  const levels = getIllustrativeHormoneLevels(progress);
  const activeMeta = HORMONE_META[activeHormoneId];

  const chartW = 480;
  const chartH = 212;
  const padX = 16;
  const padTop = 18;
  const padBottom = 34;
  const usableW = chartW - padX * 2;
  const usableH = chartH - padTop - padBottom;
  const markerX = padX + progress * usableW;

  const curvePaths = useMemo(
    () => ({
      estrogen: buildCurvePath("estrogen", chartW, chartH, padX, padTop, padBottom),
      progesterone: buildCurvePath(
        "progesterone",
        chartW,
        chartH,
        padX,
        padTop,
        padBottom
      ),
      fsh: buildCurvePath("fsh", chartW, chartH, padX, padTop, padBottom),
      lh: buildCurvePath("lh", chartW, chartH, padX, padTop, padBottom),
    }),
    []
  );

  const handleJumpPhase = (phaseId: ExplorePhaseTopicId) => {
    setProgress(PHASE_ANCHOR_PROGRESS[phaseId]);
    onPhaseChange?.(phaseId);
  };

  return (
    <div className="space-y-6 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] p-4 shadow-[0_18px_42px_-20px_rgba(73,54,47,0.2)] sm:p-6 lg:p-7">
      {/* Top interactive bar: timeline status + Play/Pause/Static controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5D9CF] pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5C4352] px-3 py-1 text-xs font-semibold text-[#FFFCF9]">
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            {currentPhaseName}
          </span>
          <span className="text-xs font-medium text-[#89776D]">
            {activeMeta.originRegion}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={reducedMotion}
            onClick={() => setIsPlaying((prev) => !prev)}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#AD7561] bg-[#AD7561] px-4 py-1.5 text-xs font-semibold text-[#FFFCF9] transition-colors hover:bg-[#49362F] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4352]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {reducedMotion ? "Static (Reduced Motion)" : "Animate Cycle"}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setProgress(PHASE_ANCHOR_PROGRESS["phase:menstrual"]);
            }}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5D9CF] bg-[#F7F4F0] px-3.5 py-1.5 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#EEE7DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#AD7561]" aria-hidden="true" />
            Static View
          </button>
        </div>
      </div>

      {/* Flagship Side-by-Side Stage: Real 3D Uterus & Ovaries + Animated Hormone Timeline */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Photorealistic 3D Medical Render with Symbolic Signaling Overlay */}
        <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[#E5D9CF] bg-[#EEE7DF]/65 p-3.5 sm:p-4 lg:col-span-5">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#E5D9CF] bg-[#D9CFC6] shadow-xs lg:aspect-auto lg:min-h-[270px] lg:flex-1">
            <Image
              src="/femtech/medical/uterus-ovaries-3d.jpg"
              alt="3D medical illustration of the human uterus, fundus, fallopian tubes, ovaries, cervix, and cervical canal"
              fill
              unoptimized
              priority
              sizes="(max-width: 1024px) 100vw, 460px"
              className="object-cover object-center [filter:sepia(0.28)_saturate(0.76)_contrast(0.99)_brightness(1.04)]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#49362F]/35 via-transparent to-[#E9D9CC]/15" />

            {/* Symbolic hormone signaling overlay (explicitly labelled) */}
            <svg
              viewBox="0 0 100 62"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {/* Brain → Ovary signaling arcs (FSH / LH) */}
              {(activeHormoneId === "hormone:fsh" ||
                activeHormoneId === "hormone:lh") && (
                <>
                  <path
                    d="M 50 4 Q 31 6 24 22"
                    fill="none"
                    stroke={activeMeta.color}
                    strokeWidth="0.9"
                    strokeDasharray="2 1.8"
                    opacity="0.9"
                  />
                  <path
                    d="M 50 4 Q 69 6 76 22"
                    fill="none"
                    stroke={activeMeta.color}
                    strokeWidth="0.9"
                    strokeDasharray="2 1.8"
                    opacity="0.9"
                  />
                  <circle
                    cx={24}
                    cy={22}
                    r={2.8 + (levels[activeMeta.key] * 2.2)}
                    fill={activeMeta.color}
                    fillOpacity="0.28"
                  />
                  <circle
                    cx={76}
                    cy={22}
                    r={2.8 + (levels[activeMeta.key] * 2.2)}
                    fill={activeMeta.color}
                    fillOpacity="0.28"
                  />
                  {!reducedMotion && isPlaying && (
                    <circle r="1.2" fill="#FFFCF9" stroke={activeMeta.color} strokeWidth="0.55">
                      <animateMotion dur="2.2s" repeatCount="indefinite" path="M 50 4 Q 31 6 24 22" />
                    </circle>
                  )}
                </>
              )}

              {/* Ovary → Uterine lining signaling arcs (Estrogen / Progesterone) */}
              {(activeHormoneId === "hormone:estrogen" ||
                activeHormoneId === "hormone:progesterone") && (
                <>
                  <path
                    d="M 24 22 Q 36 30 48 25"
                    fill="none"
                    stroke={activeMeta.color}
                    strokeWidth="1"
                    strokeDasharray="2.2 1.6"
                    opacity="0.92"
                  />
                  <path
                    d="M 76 22 Q 64 30 52 25"
                    fill="none"
                    stroke={activeMeta.color}
                    strokeWidth="1"
                    strokeDasharray="2.2 1.6"
                    opacity="0.92"
                  />
                  <ellipse
                    cx="50"
                    cy="25"
                    rx={5.5 + levels[activeMeta.key] * 2.8}
                    ry={3.8 + levels[activeMeta.key] * 1.9}
                    fill={activeMeta.color}
                    fillOpacity="0.24"
                  />
                  {!reducedMotion && isPlaying && (
                    <circle r="1.2" fill="#FFFCF9" stroke={activeMeta.color} strokeWidth="0.55">
                      <animateMotion dur="2.4s" repeatCount="indefinite" path="M 24 22 Q 36 30 48 25" />
                    </circle>
                  )}
                </>
              )}
            </svg>

            <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/92 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#49362F] shadow-xs">
              3D Anatomy · Uterus &amp; Ovaries
            </span>
          </div>

          <div className="space-y-1.5 rounded-2xl border border-[#E5D9CF] bg-[#FFFCF9]/92 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#89776D]">
            <p className="flex items-start gap-1.5 text-[#49362F]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#AD7561]" aria-hidden="true" />
              <span>
                <strong>Symbolic overlay:</strong> Hormones are microscopic chemical
                messengers and are not directly visible. Pulses illustrate general
                signaling pathways.
              </span>
            </p>
            <p>
              3D model credit:{" "}
              <a
                href="https://commons.wikimedia.org/wiki/File:3D_Medical_Animation_Uterus.jpg"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-semibold text-[#5C4352] underline decoration-[#C89B96] underline-offset-2 hover:text-[#49362F]"
              >
                Scientific Animations (CC BY-SA 4.0)
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </p>
          </div>
        </div>

        {/* Right: Animated 4-Hormone Timeline Graph + Interactive Scrubber */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E5D9CF] bg-[#F7F4F0]/90 p-4 sm:p-5 lg:col-span-7">
          {/* Interactive hormone focus selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select hormone curve">
              {ORDERED_HORMONE_IDS.map((id) => {
                const meta = HORMONE_META[id];
                const isActive = activeHormoneId === id;
                const levelLabel = getRelativeStateLabel(levels[meta.key]);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelectHormone(id)}
                    className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4352] ${
                      isActive
                        ? "border-[#49362F] bg-[#49362F] text-[#FFFCF9] shadow-xs"
                        : "border-[#E5D9CF] bg-[#FFFCF9] text-[#49362F] hover:border-[#AD7561]/55 hover:bg-[#EEE7DF]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full border border-[#FFFCF9]/70"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span>{hormoneLabels[id]}</span>
                    {isActive && (
                      <span className="ml-0.5 rounded-full bg-[#FFFCF9]/15 px-1.5 py-0.5 text-[10px]">
                        {levelLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated SVG Hormone Chart */}
          <div className="rounded-2xl border border-[#E5D9CF] bg-[#FFFCF9] p-3 sm:p-4">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="h-48 w-full overflow-visible sm:h-56"
              role="img"
              aria-label="Illustrative chart comparing relative changes in estrogen, progesterone, FSH, and LH across menstrual cycle phases"
            >
              {/* Soft phase columns */}
              {[
                { x: padX, w: usableW * 0.18, fill: "#E9D9CC", op: 0.45 },
                { x: padX + usableW * 0.18, w: usableW * 0.28, fill: "#FFFCF9", op: 0.6 },
                { x: padX + usableW * 0.46, w: usableW * 0.1, fill: "#EBD2BF", op: 0.65 },
                { x: padX + usableW * 0.56, w: usableW * 0.44, fill: "#EEE7DF", op: 0.55 },
              ].map((band, idx) => (
                <rect
                  key={idx}
                  x={band.x}
                  y={padTop - 4}
                  width={band.w}
                  height={usableH + 8}
                  rx="6"
                  fill={band.fill}
                  fillOpacity={band.op}
                />
              ))}

              {/* Subtle horizontal reference gridlines (unlabelled relative levels) */}
              {[0.25, 0.5, 0.75, 1].map((gLine) => {
                const gy = padTop + (1 - gLine) * usableH;
                return (
                  <line
                    key={gLine}
                    x1={padX}
                    y1={gy}
                    x2={chartW - padX}
                    y2={gy}
                    stroke="#E5D9CF"
                    strokeWidth="0.9"
                    strokeDasharray="3 4"
                  />
                );
              })}

              {/* Baseline */}
              <line
                x1={padX}
                y1={padTop + usableH}
                x2={chartW - padX}
                y2={padTop + usableH}
                stroke="#C8B9AC"
                strokeWidth="1.4"
              />

              {/* Hormone Curves */}
              {ORDERED_HORMONE_IDS.map((id) => {
                const meta = HORMONE_META[id];
                const isActive = activeHormoneId === id;
                const val = levels[meta.key];
                const dotY = padTop + (1 - val) * usableH;
                return (
                  <g
                    key={id}
                    opacity={isActive ? 1 : 0.3}
                    className="transition-opacity duration-300"
                  >
                    <path
                      d={curvePaths[meta.key]}
                      fill="none"
                      stroke={meta.color}
                      strokeWidth={isActive ? 3.5 : 1.9}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={meta.dash}
                    />
                    <circle
                      cx={markerX}
                      cy={dotY}
                      r={isActive ? 8.5 : 0}
                      fill={meta.color}
                      fillOpacity="0.2"
                    />
                    <circle
                      cx={markerX}
                      cy={dotY}
                      r={isActive ? 4.8 : 2.8}
                      fill={meta.color}
                      stroke="#FFFCF9"
                      strokeWidth="1.4"
                    />
                  </g>
                );
              })}

              {/* Live Vertical Cycle Timeline Marker */}
              <line
                x1={markerX}
                y1={padTop - 8}
                x2={markerX}
                y2={padTop + usableH + 4}
                stroke="#5C4352"
                strokeWidth="1.6"
                strokeDasharray="3 2"
              />
              <circle
                cx={markerX}
                cy={padTop - 8}
                r="4"
                fill="#5C4352"
                stroke="#FFFCF9"
                strokeWidth="1.2"
              />

              {/* Phase axis labels */}
              {[
                { label: phaseNames[0].split(" ")[0], p: 0.09 },
                { label: phaseNames[1].split(" ")[0], p: 0.32 },
                { label: phaseNames[2].split(" ")[0], p: 0.51 },
                { label: phaseNames[3].split(" ")[0], p: 0.78 },
              ].map((tick, idx) => (
                <text
                  key={tick.label}
                  x={padX + tick.p * usableW}
                  y={chartH - 10}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={phaseIndexMap[currentPhaseId] === idx ? "700" : "500"}
                  fill={phaseIndexMap[currentPhaseId] === idx ? "#5C4352" : "#89776D"}
                >
                  {tick.label}
                </text>
              ))}
            </svg>
          </div>

          {/* Interactive Timeline Scrubber + Quick Phase Jumps */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <label
                htmlFor="hormone-cycle-scrubber"
                className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#49362F]"
              >
                Timeline
              </label>
              <input
                id="hormone-cycle-scrubber"
                type="range"
                min={0}
                max={1000}
                value={Math.round(progress * 1000)}
                onChange={(event) => {
                  setIsPlaying(false);
                  const next = Number(event.target.value) / 1000;
                  setProgress(next);
                  onPhaseChange?.(getPhaseFromProgress(next));
                }}
                aria-label="Explore illustrative menstrual cycle timeline"
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#E5D9CF] accent-[#AD7561]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  "phase:menstrual",
                  "phase:follicular",
                  "phase:ovulation",
                  "phase:luteal",
                ] as const
              ).map((phaseId, idx) => {
                const active = currentPhaseId === phaseId;
                return (
                  <button
                    key={phaseId}
                    type="button"
                    onClick={() => handleJumpPhase(phaseId)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? "border-[#5C4352] bg-[#EBD2BF]/75 text-[#49362F]"
                        : "border-[#E5D9CF] bg-[#FFFCF9] text-[#89776D] hover:bg-[#EEE7DF] hover:text-[#49362F]"
                    }`}
                  >
                    {phaseNames[idx]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected hormone takeaway + medical disclaimer */}
          <div className="space-y-1 rounded-2xl border border-[#E5D9CF] bg-[#E9D9CC]/45 px-4 py-3 text-xs leading-relaxed text-[#49362F]">
            <p>
              <strong>{hormoneLabels[activeHormoneId]}:</strong>{" "}
              {activeMeta.signalNote}
            </p>
            <p className="text-[11px] text-[#89776D]">
              Illustrative relative patterns only — cycles naturally vary
              (commonly ~21–35 days in adults) and ovulation does not always
              occur on Day 14.
            </p>
          </div>
        </div>
      </div>

      {/* Synchronized Volumetric Ovarian Follicle & Uterine Lining Cross-Sections */}
      <div className="space-y-2.5 border-t border-[#E5D9CF] pt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C4352]">
            Synchronized Inside-the-Body View · Follicle Development &amp; Uterine Lining
          </p>
          <span className="text-[11px] text-[#89776D]">
            Moves with the hormone timeline above
          </span>
        </div>

        <AnatomyMotionStage
          progress={progress}
          mode="paired"
          focusTarget={activeMeta.anatomyTarget}
          ariaLabel="Synchronized animated cross-section showing ovarian follicle growth, ovulation, corpus luteum formation, and uterine endometrial lining changes"
        />
      </div>
    </div>
  );
}
