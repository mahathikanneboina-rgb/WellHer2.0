"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  HeartHandshake,
  HelpCircle,
  Lightbulb,
  Moon,
  RotateCcw,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { BrainNutritionSection } from "@/components/mentalwellbeing/life-stage/BrainNutritionSection";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import {
  BRAIN_REGIONS,
  type BrainRegionKey,
  type LifeStageDefinition,
} from "@/lib/mentalwellbeing/lifeStageData";

const LifeStageBrainScene = dynamic(
  () =>
    import(
      "@/components/mentalwellbeing/life-stage/LifeStageBrainScene"
    ).then((mod) => mod.LifeStageBrainScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-[448px] rounded-3xl border border-white/80 bg-white/65 backdrop-blur-lg animate-pulse flex items-center justify-center text-xs text-[#7E6484]">
        Loading interactive 3D brain experience...
      </div>
    ),
  }
);

interface LifeStageDetailClientProps {
  stage: LifeStageDefinition;
}

export function LifeStageDetailClient({ stage }: LifeStageDetailClientProps) {
  const [selectedRegion, setSelectedRegion] =
    useState<BrainRegionKey>("prefrontal-cortex");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-item]", {
        y: 16,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });

      const sections = gsap.utils.toArray<HTMLElement>("[data-scroll-reveal]");
      sections.forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, [stage.slug]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = stage.quiz.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div ref={pageRef} className="space-y-8">
      {/* Full-Bleed Hero with Layered Glass */}
      <section className="relative -mx-4 sm:-mx-6 lg:-mx-8 -mt-6 sm:-mt-8 overflow-hidden border-b border-[#F0D6E4] bg-gradient-to-br from-[#FCEAF3] via-[#FFF9FC] to-[#EFE5FA] px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-[#F7C9E0]/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 right-1/4 h-72 w-72 rounded-full bg-[#DEC4F4]/50 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/mentalwellbeing/life-stage"
              className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-[#643A78] hover:bg-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Life-Stage Guide
            </Link>

            <Link
              href="/mentalwellbeing"
              className="rounded-full border border-white/80 bg-white/70 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-[#5A3463] hover:bg-white transition-colors"
            >
              Back to Hub
            </Link>
          </div>

          <div className="rounded-3xl border border-white/80 bg-white/60 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_48px_-20px_rgba(130,48,98,0.2)] space-y-4">
            <div data-hero-item className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#E4D1EE] bg-white/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#643E80]">
                {stage.cardTitle} &middot; {stage.ageBadge}
              </span>
              <span className="rounded-full border border-[#F0CFE0] bg-[#FDF1F7] px-3 py-1 text-xs font-semibold text-[#9C4974]">
                Recommended Sleep: {stage.sleepHoursRecommended}
              </span>
            </div>

            <h1
              data-hero-item
              className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#3E2245] leading-[1.1]"
            >
              {stage.pageTitle}
            </h1>

            <p
              data-hero-item
              className="text-sm sm:text-base text-[#614768] max-w-2xl leading-relaxed"
            >
              {stage.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 360° Procedural 3D Brain */}
      <div data-scroll-reveal>
        <LifeStageBrainScene
          stage={stage}
          selectedRegion={selectedRegion}
          onSelectRegion={setSelectedRegion}
        />
      </div>

      {/* 1. Explore Your Brain (Clickable Regions) */}
      <section
        data-scroll-reveal
        aria-label="Explore Your Brain"
        className="rounded-3xl border border-white/75 bg-white/70 backdrop-blur-xl p-6 sm:p-8 shadow-[0_14px_34px_-20px_rgba(75,42,82,0.18)] space-y-6"
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0]">
            Interactive Anatomy
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245] flex items-center gap-2">
            <Brain className="h-6 w-6 text-[#9E6BB8]" />
            1. Explore Your Brain
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BRAIN_REGIONS.map((region) => {
            const active = region.key === selectedRegion;
            return (
              <button
                key={region.key}
                type="button"
                onClick={() => setSelectedRegion(region.key)}
                className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                  active
                    ? "border-[#9E6BB8] bg-white ring-2 ring-[#E4CEF0] shadow-sm"
                    : "border-white/80 bg-white/75 hover:bg-white"
                }`}
              >
                <p className="text-sm font-semibold text-[#3E2245] flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: region.color }}
                  />
                  {region.name}
                </p>
                <p className="mt-2 text-xs text-[#664B6C] leading-relaxed">
                  {stage.regionRelevance[region.key]}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Nutrition for Your Brain */}
      <div data-scroll-reveal>
        <BrainNutritionSection
          stageTitle={stage.cardTitle}
          foods={stage.foods}
          medicalGuidanceNote={stage.medicalGuidanceNote}
        />
      </div>

      {/* 3. How Your Brain Works */}
      <section data-scroll-reveal className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0]">
            Stage Neuroscience
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245]">
            3. How Your Brain Works During {stage.cardTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <article className="rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 shadow-[0_10px_26px_-18px_rgba(75,42,82,0.16)] space-y-3">
            <h3 className="font-display text-xl font-semibold text-[#3E2245] flex items-center gap-2">
              <Brain className="h-5 w-5 text-[#9E6BB8]" />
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
              <Moon className="h-5 w-5 text-[#8768AD]" />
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
              <HeartHandshake className="h-5 w-5 text-[#C45D8B]" />
              Emotional Wellbeing
            </h3>
            <p className="text-sm text-[#5E4564] leading-relaxed">
              {stage.emotionalWellbeingNote}
            </p>
          </article>
        </div>
      </section>

      {/* 4. Daily Brain-Supportive Habits */}
      <section
        data-scroll-reveal
        className="rounded-3xl border border-white/80 bg-gradient-to-br from-[#FBF5FE]/90 to-[#FDF1F7]/90 backdrop-blur-xl p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0]">
            Everyday Routines
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245] flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-[#B463A0]" />
            4. Daily Brain-Supportive Habits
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
              <ArrowRight className="h-4 w-4 shrink-0 text-[#7A448C] group-hover:translate-x-0.5 transition-transform" />
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Did You Know? & 6. Knowledge Check Quiz */}
      <div data-scroll-reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#3E2245] flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-[#C7854B]" />
            5. Did You Know?
          </h2>
          <ul className="space-y-3 text-sm text-[#5E4564] leading-relaxed">
            {stage.didYouKnow.map((fact) => (
              <li
                key={fact}
                className="rounded-2xl border border-[#F2E2EC] bg-white/90 p-4 text-xs"
              >
                {fact}
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold text-[#3E2245] flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#9E6BB8]" />
              6. Knowledge Check
            </h2>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A448C] hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Quiz
              </button>
            )}
          </div>

          <div className="space-y-4">
            {stage.quiz.map((q, qIdx) => {
              const chosen = answers[qIdx];
              const isAnswered = chosen !== undefined;
              return (
                <div
                  key={q.question}
                  className="rounded-2xl border border-[#EFE0EA] bg-white/90 p-4 space-y-3"
                >
                  <p className="text-xs font-semibold text-[#3E2245]">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => {
                      const isChosen = chosen === oIdx;
                      const isCorrect = oIdx === q.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                          }
                          className={`w-full text-left rounded-xl border px-3 py-2 text-xs transition cursor-pointer ${
                            !isAnswered
                              ? "border-[#E6D0E0] bg-white text-[#5E3868] hover:bg-[#FCEFF5]"
                              : isCorrect
                                ? "border-[#B8DEC5] bg-[#EFF8F2] text-[#2B5E40] font-semibold"
                                : isChosen
                                  ? "border-[#F0C1D0] bg-[#FDF0F4] text-[#912D4E]"
                                  : "border-[#EFE0EA] bg-white text-[#84698B]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p className="text-[11px] text-[#5E4564] flex items-start gap-1.5 pt-1">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#528A68]" />
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {answeredCount === stage.quiz.length && (
            <p className="rounded-2xl bg-[#F5EAF9] border border-[#E2CEF0] px-4 py-2 text-xs font-semibold text-[#5B316E]">
              Score: {correctCount} / {stage.quiz.length} — nice job exploring{" "}
              {stage.cardTitle}!
            </p>
          )}
        </section>
      </div>

      {/* Professional Support Guidance */}
      <section
        data-scroll-reveal
        className="rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-4">
          <span className="h-10 w-10 shrink-0 rounded-2xl bg-[#F5EAF9] border border-[#E4D1EE] flex items-center justify-center text-[#8C55A4]">
            <Stethoscope className="h-5 w-5" />
          </span>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[#3E2245]">
              Professional Support &amp; Guidance
            </h2>
            <p className="text-xs text-[#614768] leading-relaxed">
              This guide is educational. If you have persistent sleep, mood, or
              memory concerns, speak with a qualified healthcare professional.
            </p>
          </div>
        </div>

        <Link
          href="/mentalwellbeing/resources"
          className="shrink-0 self-start sm:self-center rounded-full border border-[#DFC7E2] bg-[#FAF2FA] px-4 py-2 text-xs font-semibold text-[#643A78] hover:bg-[#F3E2F4]"
        >
          View Resources &amp; Helplines
        </Link>
      </section>

      <SafetyBanner compact />
    </div>
  );
}
