"use client";

import { useState } from "react";
import { Clock, ExternalLink, Play, RotateCcw, Video } from "lucide-react";
import {
  LIFE_STAGES,
  LIFE_STAGE_VIDEO_CHAPTERS,
  YOUTUBE_BRAIN_VIDEO_ID,
  type LifeStageDefinition,
  type LifeStageSlug,
} from "@/lib/mentalwellbeing/lifeStageData";

interface LifeStageVideoGuideProps {
  stage: LifeStageDefinition;
}

export function LifeStageVideoGuide({ stage }: LifeStageVideoGuideProps) {
  const [activeSlug, setActiveSlug] = useState<LifeStageSlug | "full">(
    stage.slug
  );
  const [replayNonce, setReplayNonce] = useState(0);

  const stageChapter =
    activeSlug === "full"
      ? null
      : (LIFE_STAGE_VIDEO_CHAPTERS[activeSlug] ??
        LIFE_STAGE_VIDEO_CHAPTERS[stage.slug]);

  const startSeconds = stageChapter ? stageChapter.startSeconds : 0;
  const endParam = stageChapter ? `&end=${stageChapter.endSeconds}` : "";
  const embedUrl = `https://www.youtube.com/embed/${YOUTUBE_BRAIN_VIDEO_ID}?start=${startSeconds}${endParam}&rel=0&modestbranding=1&playsinline=1`;
  const watchUrl = `https://www.youtube.com/watch?v=${YOUTUBE_BRAIN_VIDEO_ID}&t=${startSeconds}s`;

  return (
    <section
      aria-label="Life-Stage 3D Brain Animation Video Guide"
      className="rounded-3xl border border-white/75 bg-white/70 backdrop-blur-xl p-6 sm:p-8 shadow-[0_14px_34px_-20px_rgba(75,42,82,0.18)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F0D8E5] pb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0] flex items-center gap-2">
            <Video className="h-3.5 w-3.5" aria-hidden="true" />
            Animated Brain Video Guide &middot; Stage-Matched Segment
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245]">
            {stageChapter
              ? stageChapter.title
              : "Full Brain Animation: How the Brain Works"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2CCE0] bg-white/85 px-4 py-2 text-xs font-semibold text-[#5E3868] hover:bg-[#FCEFF5] transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Segment
          </button>

          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open on YouTube
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Responsive 16:9 YouTube Embed */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-white/85 bg-[#2A1730] shadow-md">
            <iframe
              key={`${activeSlug}-${replayNonce}`}
              src={embedUrl}
              title={
                stageChapter
                  ? stageChapter.title
                  : "Human Nervous System - How the Brain Works"
              }
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EAD6E5] bg-white/85 px-4 py-3 text-xs text-[#5E4564]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#3E2245]">
              <Clock className="h-3.5 w-3.5 text-[#9E6BB8]" />
              {stageChapter ? `Segment: ${stageChapter.timeLabel}` : "Full Video: 00:00 – End"}
            </span>
            <span>
              {stageChapter
                ? stageChapter.summary
                : "Watch the complete animated walkthrough of brain anatomy and neural pathways."}
            </span>
          </div>
        </div>

        {/* Stage Chapter Selector */}
        <div className="lg:col-span-5 rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#7E528E]">
              Stage Video Chapters
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveSlug("full");
                setReplayNonce((n) => n + 1);
              }}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                activeSlug === "full"
                  ? "bg-[#9E6BB8] text-white"
                  : "border border-[#E4D1EE] bg-white text-[#5E3868] hover:bg-[#FCEFF5]"
              }`}
            >
              Full Video
            </button>
          </div>

          <div className="space-y-2">
            {LIFE_STAGES.map((item) => {
              const chapter = LIFE_STAGE_VIDEO_CHAPTERS[item.slug];
              const isSelected = activeSlug === item.slug;
              const isCurrentStage = item.slug === stage.slug;

              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => {
                    setActiveSlug(item.slug);
                    setReplayNonce((n) => n + 1);
                  }}
                  className={`w-full rounded-2xl border px-3.5 py-2.5 text-left transition cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? "border-[#9E6BB8] bg-[#F5EAF9] shadow-xs"
                      : "border-[#EFE0EA] bg-white/90 hover:bg-[#FCEFF5]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#3E2245]">
                        {item.cardTitle}
                      </span>
                      {isCurrentStage && (
                        <span className="rounded-full bg-[#FCE3EE] px-2 py-0.5 text-[10px] font-semibold text-[#9C4974]">
                          Current Stage
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#6E5673] truncate mt-0.5">
                      {chapter.title}
                    </p>
                  </div>

                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#643A78] border border-[#E7D5EE]">
                    <Play className="h-2.5 w-2.5 fill-current" />
                    {chapter.timeLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
