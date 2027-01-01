"use client";

import { useEffect, useRef, useState } from "react";
import {
  Brain,
  Compass,
  Play,
  RotateCcw,
  Tag,
} from "lucide-react";
import {
  BRAIN_REGIONS,
  LIFE_STAGE_VIDEO_CHAPTERS,
  YOUTUBE_BRAIN_VIDEO_ID,
  type BrainRegionKey,
  type LifeStageDefinition,
} from "@/lib/mentalwellbeing/lifeStageData";
import { BrainScene } from "@/components/mentalwellbeing/life-stage/BrainScene";
import {
  BrainInformationPanel,
  type BrainInfoTab,
} from "@/components/mentalwellbeing/life-stage/BrainInformationPanel";

interface LifeStageBrainSceneProps {
  stage: LifeStageDefinition;
  selectedRegion: BrainRegionKey;
  onSelectRegion: (key: BrainRegionKey) => void;
}

interface YouTubePlayerInstance {
  getCurrentTime?: () => number;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  playVideo?: () => void;
  pauseVideo?: () => void;
  destroy?: () => void;
}

interface YouTubeNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (event: { target: YouTubePlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YouTubePlayerInstance }) => void;
      };
    }
  ) => YouTubePlayerInstance;
}

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function StageYouTubePlayer({
  stageTitle,
  chapterTitle,
  timeLabel,
  startSeconds,
  endSeconds,
  onSwitchToBrain,
}: {
  stageTitle: string;
  chapterTitle: string;
  timeLabel: string;
  startSeconds: number;
  endSeconds: number;
  onSwitchToBrain: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayerInstance | null>(null);
  const [segmentEnded, setSegmentEnded] = useState(false);

  useEffect(() => {
    let intervalId: number | null = null;
    let isCancelled = false;

    const mountPlayer = () => {
      if (isCancelled || !containerRef.current || !window.YT?.Player) return;

      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
        playerRef.current = null;
      }

      const mountNode = document.createElement("div");
      mountNode.className = "h-full w-full";
      containerRef.current.innerHTML = "";
      containerRef.current.appendChild(mountNode);

      const player = new window.YT.Player(mountNode, {
        videoId: YOUTUBE_BRAIN_VIDEO_ID,
        playerVars: {
          start: startSeconds,
          end: endSeconds,
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
        },
        events: {
          onReady: (e) => {
            setSegmentEnded(false);
            e.target.seekTo?.(startSeconds, true);
            e.target.playVideo?.();
          },
          onStateChange: (e) => {
            if (e.data === 0) {
              e.target.pauseVideo?.();
              setSegmentEnded(true);
            }
          },
        },
      });

      playerRef.current = player;

      intervalId = window.setInterval(() => {
        const current = player.getCurrentTime?.();
        if (typeof current === "number" && current >= endSeconds) {
          player.pauseVideo?.();
          setSegmentEnded(true);
        }
      }, 250);
    };

    if (window.YT?.Player) {
      mountPlayer();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        mountPlayer();
      };
      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      isCancelled = true;
      if (intervalId !== null) window.clearInterval(intervalId);
      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [startSeconds, endSeconds]);

  const handleReplay = () => {
    setSegmentEnded(false);
    playerRef.current?.seekTo?.(startSeconds, true);
    playerRef.current?.playVideo?.();
  };

  return (
    <div className="relative h-full min-h-[384px] sm:min-h-[460px] w-full bg-[#24132B]">
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />

      {segmentEnded && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#2B1733]/85 backdrop-blur-md p-6 text-center space-y-4">
          <span className="rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F9D6E7]">
            {stageTitle} Segment Complete &middot; {timeLabel}
          </span>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-white max-w-md">
            {chapterTitle}
          </h3>
          <p className="text-xs text-[#E7D4EC] max-w-sm">
            The video paused automatically at the end of the {stageTitle}{" "}
            brain development segment.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-4 py-2 text-xs font-semibold text-white shadow-md hover:opacity-95 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay {stageTitle} Segment
            </button>
            <button
              type="button"
              onClick={onSwitchToBrain}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer"
            >
              <Brain className="h-3.5 w-3.5" aria-hidden="true" />
              Explore Interactive 3D Brain
            </button>
          </div>
        </div>
      )}

      {!segmentEnded && (
        <div className="pointer-events-auto absolute left-4 bottom-4 flex flex-wrap items-center gap-2 rounded-full border border-white/75 bg-white/90 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-medium text-[#3E2245] shadow-md">
          <span>
            {stageTitle} &middot; Stops at{" "}
            {timeLabel.split("–")[1]?.trim() ?? timeLabel}
          </span>
          <button
            type="button"
            onClick={onSwitchToBrain}
            className="rounded-full bg-[#9E6BB8] px-2.5 py-0.5 text-[10px] font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            Interactive 3D Brain
          </button>
        </div>
      )}
    </div>
  );
}

export function LifeStageBrainScene({
  stage,
  selectedRegion,
  onSelectRegion,
}: LifeStageBrainSceneProps) {
  const [viewMode, setViewMode] = useState<"brain" | "video">("brain");
  const [sideTab, setSideTab] = useState<BrainInfoTab>("brain");
  const [autoRotate, setAutoRotate] = useState(true);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [isTouring, setIsTouring] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [videoNonce, setVideoNonce] = useState(0);
  const [reduceMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  const stageVideo = LIFE_STAGE_VIDEO_CHAPTERS[stage.slug];

  useEffect(() => {
    if (!isTouring || viewMode !== "brain") return;

    const timer = window.setInterval(() => {
      const idx = BRAIN_REGIONS.findIndex((r) => r.key === selectedRegion);
      const next = BRAIN_REGIONS[(idx + 1) % BRAIN_REGIONS.length];
      onSelectRegion(next.key);
      setSideTab("brain");
    }, 3200);

    return () => window.clearInterval(timer);
  }, [isTouring, viewMode, selectedRegion, onSelectRegion]);

  const handleSelectBrainPart = (key: BrainRegionKey) => {
    setIsTouring(false);
    onSelectRegion(key);
    setSideTab("brain");
  };

  const handleResetView = () => {
    setIsTouring(false);
    setShowAllLabels(false);
    setAutoRotate(true);
    setResetSignal((n) => n + 1);
  };

  return (
    <section
      aria-label="Interactive 3D Brain Explorer"
      className="rounded-3xl border border-white/75 bg-white/70 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_48px_-20px_rgba(130,48,98,0.22)] space-y-6"
    >
      {/* Top Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#F0D8E5] pb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0] flex items-center gap-2">
            <Brain className="h-3.5 w-3.5" aria-hidden="true" />
            {stage.cardTitle} &middot; 10-Region 3D Brain Explorer
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245]">
            {viewMode === "brain"
              ? "Click Any Brain Region to Explore Its Role"
              : stageVideo.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {viewMode === "video" && (
            <button
              type="button"
              onClick={() => setViewMode("brain")}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
            >
              <Brain className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive 3D Brain
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setIsTouring(false);
              if (viewMode === "video") {
                setVideoNonce((n) => n + 1);
              } else {
                setViewMode("video");
              }
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              viewMode === "video"
                ? "bg-[#3E2245] text-white shadow-sm"
                : "bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] text-white shadow-sm hover:opacity-95"
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {viewMode === "video"
              ? `Replay Video (${stageVideo.timeLabel})`
              : `3D Brain Video (${stageVideo.timeLabel})`}
          </button>
        </div>
      </div>

      {/* Main 3D Brain Viewport + Information Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="relative flex-1 min-h-[384px] sm:min-h-[460px] rounded-3xl border border-white/80 bg-gradient-to-br from-[#FDF2F7] via-[#FFF9FC] to-[#F4ECF9] overflow-hidden shadow-inner">
          {viewMode === "video" ? (
            <StageYouTubePlayer
              key={`${stage.slug}-${videoNonce}`}
              stageTitle={stage.cardTitle}
              chapterTitle={stageVideo.title}
              timeLabel={stageVideo.timeLabel}
              startSeconds={stageVideo.startSeconds}
              endSeconds={stageVideo.endSeconds}
              onSwitchToBrain={() => setViewMode("brain")}
            />
          ) : (
            <BrainScene
              selectedRegion={selectedRegion}
              onSelectRegion={handleSelectBrainPart}
              autoRotate={autoRotate}
              showAllLabels={showAllLabels}
              resetSignal={resetSignal}
              reduceMotion={reduceMotion}
              stageTitle={stage.cardTitle}
            />
          )}

          {viewMode !== "video" && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-3xl shadow-[inset_0_0_48px_rgba(246,225,238,0.65)]"
              />
              <div className="pointer-events-none absolute left-4 bottom-4 rounded-full border border-white/80 bg-white/80 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-medium text-[#64426D] shadow-xs">
                Click any brain part · Drag 360° · Scroll to zoom
              </div>
            </>
          )}
          </div>

          {viewMode === "brain" && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsTouring((prev) => !prev);
                  setShowAllLabels(true);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  isTouring
                    ? "bg-[#9E6BB8] text-white shadow-sm"
                    : "border border-[#E2CCE0] bg-white/90 text-[#5E3868] hover:bg-[#FCEFF5]"
                }`}
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                {isTouring ? "Stop Tour" : "Explore All"}
              </button>

              <button
                type="button"
                onClick={() => setShowAllLabels((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  showAllLabels
                    ? "bg-[#F5EAF9] border border-[#9E6BB8] text-[#4E2866]"
                    : "border border-[#E2CCE0] bg-white/90 text-[#5E3868] hover:bg-[#FCEFF5]"
                }`}
              >
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                {showAllLabels ? "Hide Labels" : "All Labels"}
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2CCE0] bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {autoRotate ? "Pause 360°" : "Resume 360°"}
              </button>

              <button
                type="button"
                onClick={handleResetView}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2CCE0] bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] cursor-pointer"
              >
                Reset View
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <BrainInformationPanel
            stage={stage}
            selectedRegion={selectedRegion}
            onSelectRegion={handleSelectBrainPart}
            activeTab={sideTab}
            onChangeTab={setSideTab}
          />
        </div>
      </div>
    </section>
  );
}
