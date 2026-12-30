"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Stethoscope,
} from "lucide-react";
import {
  LIFE_STAGE_ORDER,
  type LifeStageId,
} from "./lifeStagesData";
import { useLifeStagesLocale } from "./lifeStagesLanguage";
import { FemtechLifeStageLearningStudio } from "./FemtechLifeStageLearningStudio";
import {
  useVoiceNarration,
  type NarrationSegment,
} from "./explore/narration";
import { NarrationBar } from "./explore/NarrationBar";

export function FemtechLifeStageDetail({
  stageId,
}: {
  stageId: LifeStageId;
}) {
  const { language, locale, setLanguage } = useLifeStagesLocale();
  const stage = locale.stages[stageId];
  const [activeTrimester, setActiveTrimester] = useState(0);
  const heroNarration = useVoiceNarration(language);
  const { syncLanguageSilently, stop: stopHeroNarration } = heroNarration;

  useEffect(() => {
    syncLanguageSilently(language);
    stopHeroNarration();
  }, [language, syncLanguageSilently, stopHeroNarration]);

  const heroSegments = useMemo<NarrationSegment[]>(
    () => [
      {
        id: `stage-hero-${stage.id}`,
        label: stage.title,
        text: `${stage.title}. ${stage.chapter}. ${stage.introduction}`,
      },
    ],
    [stage.chapter, stage.id, stage.introduction, stage.title]
  );
  const stageIndex = LIFE_STAGE_ORDER.indexOf(stageId);
  const previousId = LIFE_STAGE_ORDER[stageIndex - 1];
  const nextId = LIFE_STAGE_ORDER[stageIndex + 1];
  const sections = [
    { key: "whatHappens", data: stage.sections.whatHappens },
    { key: "bodyChanges", data: stage.sections.bodyChanges },
    { key: "wellbeing", data: stage.sections.wellbeing },
    { key: "healthAwareness", data: stage.sections.healthAwareness },
    { key: "helpfulGuidance", data: stage.sections.helpfulGuidance },
    { key: "professionalCare", data: stage.sections.professionalCare },
  ] as const;

  return (
    <div className="space-y-8 pb-8 sm:space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/femtech/life-stages"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFE] px-4 py-2 text-xs font-semibold text-[#4C1E44] transition-colors hover:bg-[#F6E1F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
        >
          <ArrowLeft className="h-4 w-4 text-[#8A4A7B]" aria-hidden="true" />
          {locale.backToJourney}
        </Link>
        <label className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFE] px-3.5 text-xs font-semibold text-[#4C1E44]">
          <span className="sr-only">{locale.languageLabel}</span>
          <select
            aria-label={locale.languageLabel}
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as typeof language)
            }
            className="max-w-32 cursor-pointer border-0 bg-transparent py-2 text-[#4C1E44] outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
          >
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
            <option value="hi">हिन्दी</option>
          </select>
        </label>
      </div>

      <header className="relative overflow-hidden rounded-[2rem] border border-[#E7D3E6] bg-[#F2E0EF] shadow-[0_14px_34px_-18px_rgba(76,30,68,0.16)]">
        <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
          <div className="flex flex-col justify-center gap-5 p-6 sm:p-8 lg:p-11">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFE]/90 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.13em] text-[#4C1E44]">
              <span>{locale.stageNumber} {stage.number}</span>
              <span aria-hidden="true" className="text-[#8A4A7B]">·</span>
              <span className="text-[#6B5368]">{stage.chapter}</span>
            </p>
            <div
              className={`space-y-3 rounded-2xl transition-colors ${
                heroNarration.activeSegmentId === `stage-hero-${stage.id}`
                  ? "bg-[#FFFDFE]/55 p-3 ring-1 ring-[#5C3156]/30"
                  : ""
              }`}
            >
              <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-[#4C1E44] sm:text-5xl">
                {stage.title}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[#4C1E44]/85 sm:text-base">
                {stage.introduction}
              </p>
            </div>
            <NarrationBar
              segments={heroSegments}
              language={heroNarration.selectedLanguage}
              onLanguageChange={(nextLang) => {
                heroNarration.setSelectedLanguage(nextLang);
                setLanguage(nextLang);
              }}
              status={heroNarration.status}
              availability={heroNarration.availability}
              voiceName={heroNarration.voiceNames[heroNarration.selectedLanguage]}
              activeSegmentLabel={heroNarration.activeSegmentLabel}
              onPlay={heroNarration.play}
              onPause={heroNarration.pause}
              onResume={heroNarration.resume}
              onStop={heroNarration.stop}
              onReadAlong={heroNarration.startReadAlong}
              compact
            />
            <a
              href="#stage-learning"
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[#8A4A7B] px-6 py-2.5 text-xs font-semibold text-[#FFFDFE] shadow-sm transition-colors hover:bg-[#4C1E44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2E0EF]"
            >
              {locale.openStage}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <div className="flex items-center justify-center border-t border-[#EDE0DE] bg-[#FBF0F4] p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
            <div className="relative aspect-[11/12] w-full max-w-[240px] overflow-hidden rounded-[1.5rem] border border-[#EDE0DE] bg-[#FFFDFC] shadow-[0_14px_30px_-16px_rgba(61,24,51,0.18)] sm:max-w-[260px]">
              <Image
                src={stage.image}
                alt={stage.imageAlt}
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 260px, 260px"
                className={
                  stage.image.endsWith(".svg")
                    ? "object-contain p-4"
                    : "object-cover object-top"
                }
              />
              <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center justify-center whitespace-nowrap rounded-full border border-[#EDE0DE] bg-[#FFFDFC]/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#3D1833] shadow-xs">
                {locale.stageNumber} {stage.number}
              </span>
            </div>
          </div>
        </div>
      </header>

      {stage.id === "reproductive-years" && (
        <section
          aria-labelledby="combined-young-adulthood-title"
          className="space-y-4 rounded-[1.8rem] border border-[#EDE0DE] bg-[#FFFDFC] p-5 shadow-[0_8px_24px_-16px_rgba(61,24,51,0.12)] sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F3F5E]">
                Included in this chapter · {locale.stages["young-adulthood"].chapter}
              </p>
              <h2
                id="combined-young-adulthood-title"
                className="font-display text-2xl font-semibold text-[#3D1833]"
              >
                {locale.stages["young-adulthood"].title}
              </h2>
            </div>
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5E4752]">
            {locale.stages["young-adulthood"].introduction}
          </p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="space-y-2 rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] p-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F3F5E]">
                {locale.stages["young-adulthood"].sections.whatHappens.title}
              </h3>
              <ul className="space-y-2">
                {locale.stages["young-adulthood"].sections.whatHappens.points.map(
                  (point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs leading-relaxed text-[#3D1833] sm:text-sm"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8F3F5E]"
                      />
                      <span>{point}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
            <div className="space-y-2 rounded-2xl border border-[#D8E1D3] bg-[#EFF4EC] p-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#456B45]">
                {locale.stages["young-adulthood"].sections.helpfulGuidance.title}
              </h3>
              <ul className="space-y-2">
                {locale.stages[
                  "young-adulthood"
                ].sections.helpfulGuidance.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#2F3B2F] sm:text-sm"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#456B45]"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {stage.pregnancyTimeline && (
        <section
          aria-labelledby="pregnancy-timeline-title"
          className="space-y-5 rounded-[1.8rem] border border-[#E7D3E6] bg-[#FFFDFE] p-5 shadow-[0_8px_24px_-14px_rgba(76,30,68,0.12)] sm:p-7"
        >
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A4A7B]">
              {locale.stageNumber} {stage.number}
            </p>
            <h2
              id="pregnancy-timeline-title"
              className="font-display text-2xl font-semibold text-[#4C1E44] sm:text-3xl"
            >
              {locale.pregnancyTimeline}
            </h2>
            <p className="text-xs leading-relaxed text-[#6B5368] sm:text-sm">
              {locale.trimesterDescription}
            </p>
          </div>
          <div
            role="tablist"
            aria-label={locale.pregnancyTimeline}
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
          >
            {stage.pregnancyTimeline.map((trimester, index) => (
              <button
                key={trimester.title}
                type="button"
                role="tab"
                id={`trimester-tab-${index + 1}`}
                aria-selected={activeTrimester === index}
                aria-controls="trimester-panel"
                onClick={() => setActiveTrimester(index)}
                className={`flex min-h-14 flex-col items-start justify-center rounded-2xl border px-4 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B] ${
                  activeTrimester === index
                    ? "border-[#8A4A7B] bg-[#8A4A7B] text-[#FFFDFE] shadow-sm"
                    : "border-[#E7D3E6] bg-[#FAF2F9] text-[#4C1E44] hover:border-[#8A4A7B]/50 hover:bg-[#F6E1F0]"
                }`}
              >
                <span className="text-sm font-semibold">{trimester.title}</span>
                <span
                  className={`text-xs ${
                    activeTrimester === index ? "text-[#FFFDFE]/85" : "text-[#6B5368]"
                  }`}
                >
                  {trimester.weeks}
                </span>
              </button>
            ))}
          </div>
          <article
            role="tabpanel"
            id="trimester-panel"
            aria-labelledby={`trimester-tab-${activeTrimester + 1}`}
            tabIndex={0}
            className="grid gap-4 rounded-2xl border border-[#E7D3E6] bg-[#FAF2F9] p-4 sm:grid-cols-2 sm:p-5"
          >
            <div className="space-y-2 rounded-xl border border-[#E7D3E6] bg-[#FFFDFE] p-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A4A7B]">
                {stage.pregnancyTimeline[activeTrimester].title} ·{" "}
                {stage.pregnancyTimeline[activeTrimester].weeks}
              </h3>
              <p className="text-sm leading-relaxed text-[#6B5368]">
                {stage.pregnancyTimeline[activeTrimester].development}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7D3E6] bg-[#F6E1F0]/75 p-4">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4C1E44]">
                {locale.sections.bodyChanges}
              </p>
              <p className="text-sm leading-relaxed text-[#6B5368]">
                {stage.pregnancyTimeline[activeTrimester].body}
              </p>
            </div>
          </article>
        </section>
      )}

      <FemtechLifeStageLearningStudio
        key={stage.id}
        stage={stage}
        locale={locale}
        language={language}
        sections={sections}
      />

      <section
        aria-labelledby="life-stage-sources"
        className="flex flex-col gap-4 rounded-[1.6rem] border border-[#E7D3E6] bg-[#F6E1F0]/80 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E7D3E6] bg-[#FFFDFE] text-[#8A4A7B]">
            <Stethoscope className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2
              id="life-stage-sources"
              className="text-sm font-semibold text-[#4C1E44]"
            >
              {locale.sources}
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-[#6B5368]">
              {locale.educationNote}
            </p>
          </div>
        </div>
        <ul className="flex flex-col gap-2 sm:min-w-64">
          {stage.references.map((reference) => (
            <li key={reference.href}>
              <a
                href={reference.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFE] px-3.5 py-2 text-xs font-semibold text-[#4C1E44] transition-colors hover:border-[#8A4A7B]/50 hover:bg-[#F4D9EA]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
              >
                <span>{reference.label}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#8A4A7B]" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <nav
        aria-label={locale.possibleNext}
        className="grid gap-3 sm:grid-cols-2"
      >
        {previousId ? (
          <Link
            href={`/femtech/life-stages/${previousId}`}
            className="group flex min-h-20 items-center gap-3 rounded-[1.5rem] border border-[#E7D3E6] bg-[#FFFDFE] p-4 transition-all hover:border-[#8A4A7B]/50 hover:bg-[#F6E1F0]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#8A4A7B]" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6B5368]">
                {locale.previousStage}
              </span>
              <span className="block truncate font-display text-sm font-semibold text-[#4C1E44]">
                {locale.stages[previousId].title}
              </span>
            </span>
          </Link>
        ) : (
          <Link
            href="/femtech/life-stages"
            className="group flex min-h-20 items-center gap-3 rounded-[1.5rem] border border-[#E7D3E6] bg-[#FFFDFE] p-4 transition-all hover:border-[#8A4A7B]/50 hover:bg-[#F6E1F0]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#8A4A7B]" aria-hidden="true" />
            <span className="font-display text-sm font-semibold text-[#4C1E44]">
              {locale.backToJourney}
            </span>
          </Link>
        )}
        {nextId ? (
          <Link
            href={`/femtech/life-stages/${nextId}`}
            className="group flex min-h-20 items-center justify-end gap-3 rounded-[1.5rem] border border-[#E7D3E6] bg-gradient-to-br from-[#F2E0EF]/70 to-[#FFFDFE] p-4 text-right transition-all hover:border-[#8A4A7B]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
          >
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6B5368]">
                {locale.possibleNext}
              </span>
              <span className="block truncate font-display text-sm font-semibold text-[#4C1E44]">
                {locale.stages[nextId].title}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#8A4A7B]" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href="/femtech/life-stages"
            className="group flex min-h-20 items-center justify-end gap-3 rounded-[1.5rem] border border-[#E7D3E6] bg-gradient-to-br from-[#F2E0EF]/70 to-[#FFFDFE] p-4 text-right transition-all hover:border-[#8A4A7B]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
          >
            <span className="font-display text-sm font-semibold text-[#4C1E44]">
              {locale.backToJourney}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#8A4A7B]" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
