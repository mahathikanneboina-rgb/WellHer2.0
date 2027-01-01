"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Brain, HeartHandshake, Moon, Sparkles } from "lucide-react";
import type {
  LifeStageDefinition,
  LifeStageSlug,
} from "@/lib/mentalwellbeing/lifeStageData";

const STAGE_CHARACTER_ART: Record<
  LifeStageSlug,
  { src: string; badge: string }
> = {
  childhood: {
    src: "/images/lifestage-childhood.png",
    badge: "Playful Curiosity & Early Foundations",
  },
  adolescence: {
    src: "/images/lifestage-adolescence.png",
    badge: "Identity, Study Focus & Growth",
  },
  "young-adulthood": {
    src: "/images/lifestage-adulthood.png",
    badge: "Executive Clarity & Daily Balance",
  },
  "pregnancy-postpartum": {
    src: "/images/lifestage-pregnancy.png",
    badge: "Maternal Adaptation & Gentle Rest",
  },
  breastfeeding: {
    src: "/images/lifestage-breastfeeding.png",
    badge: "Nurturing Care & Rhythm Support",
  },
  "midlife-adulthood": {
    src: "/images/lifestage-adulthood.png",
    badge: "Cognitive Resilience & Renewal",
  },
  "menopause-older": {
    src: "/images/lifestage-older.png",
    badge: "Wisdom, Lifelong Learning & Calm",
  },
};

interface LifeStageBrainContentProps {
  stage: LifeStageDefinition;
}

export function LifeStageBrainContent({ stage }: LifeStageBrainContentProps) {
  const character = STAGE_CHARACTER_ART[stage.slug];

  return (
    <div className="space-y-8">
      {/* Stage Character + Cognitive, Sleep & Emotional Overview */}
      <section className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0]">
            Stage Neuroscience
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245]">
            How Your Brain Works During {stage.cardTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <article className="lg:col-span-4 rounded-3xl border border-white/80 bg-gradient-to-br from-[#FDF1F7] to-[#F4ECFA] p-6 shadow-[0_10px_26px_-18px_rgba(75,42,82,0.16)] flex flex-col items-center text-center justify-between space-y-4">
            <div className="relative h-40 w-40 rounded-3xl border border-white bg-white/85 p-3 shadow-xs overflow-hidden">
              <Image
                src={character.src}
                alt={stage.characterLabel}
                fill
                sizes="160px"
                className="object-contain p-2"
              />
            </div>
            <div className="space-y-1">
              <span className="inline-block rounded-full bg-white/90 border border-[#EAD6E5] px-3 py-0.5 text-[11px] font-semibold text-[#8A4A78]">
                {stage.ageBadge}
              </span>
              <h3 className="font-display text-lg font-semibold text-[#3E2245]">
                {stage.characterLabel}
              </h3>
              <p className="text-xs text-[#614768]">{character.badge}</p>
            </div>
          </article>

          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            <article className="rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 shadow-[0_10px_26px_-18px_rgba(75,42,82,0.16)] space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#3E2245] flex items-center gap-2">
                <Brain className="h-5 w-5 text-[#9E6BB8]" aria-hidden="true" />
                Brain &amp; Cognitive Context
              </h3>
              <p className="text-sm text-[#5E4564] leading-relaxed">
                {stage.developmentSummary}
              </p>
              <p className="text-xs text-[#84698B] italic">
                {stage.individualVariationNote}
              </p>
            </article>

            <article className="rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 shadow-[0_10px_26px_-18px_rgba(75,42,82,0.16)] space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#3E2245] flex items-center gap-2">
                <Moon className="h-5 w-5 text-[#8768AD]" aria-hidden="true" />
                Sleep, Learning &amp; Memory
              </h3>
              <p className="text-xs font-semibold text-[#6D4180] bg-[#F5EAF9] inline-block px-3 py-1 rounded-full">
                {stage.sleepHoursRecommended}
              </p>
              <p className="text-sm text-[#5E4564] leading-relaxed">
                {stage.sleepAndMemoryNote}
              </p>
            </article>

            <article className="rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 shadow-[0_10px_26px_-18px_rgba(75,42,82,0.16)] space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#3E2245] flex items-center gap-2">
                <HeartHandshake
                  className="h-5 w-5 text-[#C45D8B]"
                  aria-hidden="true"
                />
                Emotional Wellbeing
              </h3>
              <p className="text-sm text-[#5E4564] leading-relaxed">
                {stage.emotionalWellbeingNote}
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Daily Brain-Supportive Habits */}
      <section className="rounded-3xl border border-white/80 bg-gradient-to-br from-[#FBF5FE]/90 to-[#FDF1F7]/90 backdrop-blur-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0]">
            Everyday Routines
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245] flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-[#B463A0]" aria-hidden="true" />
            Daily Brain-Supportive Habits
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {stage.dailyHabits.map((habit) => (
            <div
              key={habit.pillar}
              className="rounded-2xl border border-white/85 bg-white/85 backdrop-blur-md p-4 space-y-2 shadow-xs"
            >
              <span className="inline-block rounded-full bg-[#F5EAF9] px-3 py-0.5 text-[11px] font-semibold text-[#6D4180]">
                {habit.pillar}
              </span>
              <p className="text-xs text-[#5E4564] leading-relaxed">
                {habit.tip}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stage.activities.map((act) => (
            <Link
              key={act.title}
              href={act.href}
              className="group rounded-3xl border border-white/85 bg-white/85 p-4 flex items-center justify-between gap-4 hover:bg-white transition-all"
            >
              <div>
                <span className="text-[11px] font-semibold text-[#8A549E]">
                  {act.tag}
                </span>
                <h3 className="text-sm font-semibold text-[#3E2245]">
                  {act.title}
                </h3>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-[#7A448C] group-hover:translate-x-0.5 transition-transform"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
