"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, Stethoscope } from "lucide-react";
import { BrainNutritionSection } from "@/components/mentalwellbeing/life-stage/BrainNutritionSection";
import { LifeStageTimeline } from "@/components/mentalwellbeing/life-stage/LifeStageTimeline";
import { LifeStageBrainContent } from "@/components/mentalwellbeing/life-stage/LifeStageBrainContent";
import { BrainScienceCards } from "@/components/mentalwellbeing/life-stage/BrainScienceCards";
import { BrainQuiz } from "@/components/mentalwellbeing/life-stage/BrainQuiz";
import { SafetyBanner } from "@/components/mentalwellbeing/SafetyBanner";
import type {
  BrainRegionKey,
  LifeStageDefinition,
} from "@/lib/mentalwellbeing/lifeStageData";

const LifeStageBrainScene = dynamic(
  () =>
    import(
      "@/components/mentalwellbeing/life-stage/LifeStageBrainScene"
    ).then((mod) => mod.LifeStageBrainScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] rounded-3xl border border-white/80 bg-white/65 backdrop-blur-lg animate-pulse flex items-center justify-center text-xs text-[#7E6484]">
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
    useState<BrainRegionKey>("frontal-lobe");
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
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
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

      {/* 1. Interactive 360° 10-Region 3D Brain Explorer */}
      <div data-scroll-reveal>
        <LifeStageBrainScene
          stage={stage}
          selectedRegion={selectedRegion}
          onSelectRegion={setSelectedRegion}
        />
      </div>

      {/* 2. Interactive 6-Stage Brain Development Timeline */}
      <div data-scroll-reveal>
        <LifeStageTimeline initialSlug={stage.slug} />
      </div>

      {/* 3. Stage Character, Brain Development & Daily Habits */}
      <div data-scroll-reveal>
        <LifeStageBrainContent stage={stage} />
      </div>

      {/* 4. Brain Nutrition */}
      <div data-scroll-reveal>
        <BrainNutritionSection
          stageTitle={stage.cardTitle}
          foods={stage.foods}
          medicalGuidanceNote={stage.medicalGuidanceNote}
        />
      </div>

      {/* 5. Did You Know? Brain Science Learning Cards */}
      <div data-scroll-reveal>
        <BrainScienceCards />
      </div>

      {/* 6. Interactive Knowledge Quiz */}
      <div data-scroll-reveal>
        <BrainQuiz stageTitle={stage.cardTitle} questions={stage.quiz} />
      </div>

      {/* Educational Disclaimer & Professional Support Guidance */}
      <section
        data-scroll-reveal
        className="rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-4">
          <span className="h-10 w-10 shrink-0 rounded-2xl bg-[#F5EAF9] border border-[#E4D1EE] flex items-center justify-center text-[#8C55A4]">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[#3E2245]">
              Educational Information &amp; Professional Support
            </h2>
            <p className="text-xs text-[#614768] leading-relaxed">
              This interactive brain explorer is for general wellness education
              only and is not a medical diagnosis or treatment tool. If you have
              persistent sleep, mood, or memory concerns, please consult a
              qualified healthcare professional.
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
