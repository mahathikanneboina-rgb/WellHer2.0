"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Brain, Heart, Info, Moon, Sparkles } from "lucide-react";
import {
  LIFE_STAGES,
  type LifeStageDefinition,
  type LifeStageSlug,
} from "@/lib/mentalwellbeing/lifeStageData";

interface LifeStageTimelineProps {
  initialSlug: LifeStageSlug;
}

export function LifeStageTimeline({ initialSlug }: LifeStageTimelineProps) {
  const [activeSlug, setActiveSlug] = useState<LifeStageSlug>(initialSlug);

  const activeStage: LifeStageDefinition =
    LIFE_STAGES.find((s) => s.slug === activeSlug) ?? LIFE_STAGES[0];

  return (
    <section
      aria-label="Brain development timeline across life stages"
      className="rounded-3xl border border-white/80 bg-white/75 backdrop-blur-xl p-6 sm:p-8 shadow-[0_14px_34px_-20px_rgba(75,42,82,0.18)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0]">
            Across the Lifespan
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245]">
            Brain Development Timeline
          </h2>
        </div>

        <p className="text-xs text-[#6E5673] flex items-center gap-1.5 max-w-md">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#9E6BB8]" aria-hidden="true" />
          Brain development varies between individuals and is a continuous,
          non-rigid process—not a strict age-based checklist.
        </p>
      </div>

      {/* Horizontal Scrollable 6-Stage Timeline */}
      <div
        role="tablist"
        aria-label="Select a life stage on the timeline"
        className="flex gap-2 overflow-x-auto pb-2"
      >
        {LIFE_STAGES.map((stage, idx) => {
          const isActive = stage.slug === activeStage.slug;
          return (
            <button
              key={stage.slug}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveSlug(stage.slug)}
              className={`shrink-0 rounded-2xl border px-4 py-3 text-left transition cursor-pointer min-w-[164px] ${
                isActive
                  ? "border-[#9E6BB8] bg-gradient-to-br from-[#F9ECF4] to-[#F1E6FA] shadow-sm"
                  : "border-[#EAD6E5] bg-white/85 hover:bg-[#FCEFF5]"
              }`}
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9A68B0]">
                Stage {idx + 1} &middot; {stage.ageBadge}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#3E2245]">
                {stage.cardTitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Timeline Stage Content */}
      <div
        key={activeStage.slug}
        className="rounded-2xl border border-[#EAD6E5] bg-white/90 p-5 sm:p-6 space-y-5 transition-opacity duration-300"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F2E2EC] pb-4">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#3E2245]">
              {activeStage.cardTitle}{" "}
              <span className="text-sm font-normal text-[#7A5E81]">
                ({activeStage.ageBadge})
              </span>
            </h3>
            <p className="text-xs text-[#614768] mt-0.5">
              {activeStage.shortDescription}
            </p>
          </div>
          <Link
            href={`/mentalwellbeing/life-stage/${activeStage.slug}`}
            className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-95"
          >
            Open Full {activeStage.cardTitle} Guide
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#FDF5F9] border border-[#F2DCE8] p-4 space-y-1.5">
            <p className="text-xs font-semibold text-[#3E2245] flex items-center gap-1.5">
              <Brain className="h-4 w-4 text-[#C26791]" aria-hidden="true" />
              Development Highlights
            </p>
            <p className="text-xs text-[#5E4564] leading-relaxed">
              {activeStage.developmentSummary}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8F3FC] border border-[#E7D8F2] p-4 space-y-1.5">
            <p className="text-xs font-semibold text-[#3E2245] flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#8D5EA8]" aria-hidden="true" />
              Learning &amp; Memory
            </p>
            <p className="text-xs text-[#5E4564] leading-relaxed">
              {activeStage.focusAndMemoryTips[0]}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FDF6F0] border border-[#F0DEC9] p-4 space-y-1.5">
            <p className="text-xs font-semibold text-[#3E2245] flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-[#C67A50]" aria-hidden="true" />
              Emotional Development
            </p>
            <p className="text-xs text-[#5E4564] leading-relaxed">
              {activeStage.emotionalWellbeingNote}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F2F7F4] border border-[#D4E4DA] p-4 space-y-1.5">
            <p className="text-xs font-semibold text-[#3E2245] flex items-center gap-1.5">
              <Moon className="h-4 w-4 text-[#528568]" aria-hidden="true" />
              Sleep &amp; Lifestyle
            </p>
            <p className="text-[11px] font-semibold text-[#427056]">
              {activeStage.sleepHoursRecommended}
            </p>
            <p className="text-xs text-[#5E4564] leading-relaxed">
              {activeStage.sleepAndMemoryNote}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {activeStage.didYouKnow.map((fact) => (
            <span
              key={fact}
              className="rounded-full border border-[#EAD6E5] bg-[#FAF4F9] px-3 py-1 text-[11px] text-[#5E4564]"
            >
              {fact}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
