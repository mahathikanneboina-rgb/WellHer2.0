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
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-4 py-2 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#EEE7DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
        >
          <ArrowLeft className="h-4 w-4 text-[#AD7561]" aria-hidden="true" />
          {locale.backToJourney}
        </Link>
        <label className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-3.5 text-xs font-semibold text-[#49362F]">
          <span className="sr-only">{locale.languageLabel}</span>
          <select
            aria-label={locale.languageLabel}
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as typeof language)
            }
            className="max-w-32 cursor-pointer border-0 bg-transparent py-2 text-[#49362F] outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
          >
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
            <option value="hi">हिन्दी</option>
          </select>
        </label>
      </div>

      <header className="relative overflow-hidden rounded-[2rem] border border-[#E5D9CF] bg-[#E9D9CC] shadow-[0_14px_34px_-18px_rgba(73,54,47,0.16)]">
        <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
          <div className="flex flex-col justify-center gap-5 p-6 sm:p-8 lg:p-11">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/90 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.13em] text-[#49362F]">
              <span>{locale.stageNumber} {stage.number}</span>
              <span aria-hidden="true" className="text-[#AD7561]">·</span>
              <span className="text-[#89776D]">{stage.chapter}</span>
            </p>
            <div
              className={`space-y-3 rounded-2xl transition-colors ${
                heroNarration.activeSegmentId === `stage-hero-${stage.id}`
                  ? "bg-[#FFFCF9]/55 p-3 ring-1 ring-[#5C4352]/30"
                  : ""
              }`}
            >
              <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-[#49362F] sm:text-5xl">
                {stage.title}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[#49362F]/85 sm:text-base">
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
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[#AD7561] px-6 py-2.5 text-xs font-semibold text-[#FFFCF9] shadow-sm transition-colors hover:bg-[#49362F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E9D9CC]"
            >
              {locale.openStage}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <div className="flex items-center justify-center border-t border-[#E5D9CF] bg-[#EEE7DF]/75 p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
            <div className="relative aspect-[11/12] w-full max-w-[240px] overflow-hidden rounded-[1.5rem] border border-[#E5D9CF] bg-[#E9D9CC] shadow-[0_14px_30px_-16px_rgba(73,54,47,0.22)] sm:max-w-[260px]">
              <Image
                src={stage.image}
                alt={stage.imageAlt}
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 260px, 260px"
                className="object-cover object-top [filter:sepia(0.3)_saturate(0.76)_contrast(0.98)_brightness(1.03)]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#49362F]/35 via-[#E9D9CC]/15 to-transparent" />
              <span className="pointer-events-none absolute left-[3%] top-[3%] inline-flex min-w-[54%] items-center justify-center whitespace-nowrap rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#49362F] shadow-xs">
                {locale.stageNumber} {stage.number}
              </span>
              <span className="pointer-events-none absolute bottom-3 left-3.5 rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/90 px-2.5 py-0.5 text-[11px] font-medium text-[#49362F]">
                CyclHer · {stage.number}
              </span>
            </div>
          </div>
        </div>
      </header>

      {stage.pregnancyTimeline && (
        <section
          aria-labelledby="pregnancy-timeline-title"
          className="space-y-5 rounded-[1.8rem] border border-[#E5D9CF] bg-[#FFFCF9] p-5 shadow-[0_8px_24px_-14px_rgba(73,54,47,0.12)] sm:p-7"
        >
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#AD7561]">
              {locale.stageNumber} {stage.number}
            </p>
            <h2
              id="pregnancy-timeline-title"
              className="font-display text-2xl font-semibold text-[#49362F] sm:text-3xl"
            >
              {locale.pregnancyTimeline}
            </h2>
            <p className="text-xs leading-relaxed text-[#89776D] sm:text-sm">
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
                className={`flex min-h-14 flex-col items-start justify-center rounded-2xl border px-4 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561] ${
                  activeTrimester === index
                    ? "border-[#AD7561] bg-[#AD7561] text-[#FFFCF9] shadow-sm"
                    : "border-[#E5D9CF] bg-[#F7F4F0] text-[#49362F] hover:border-[#AD7561]/50 hover:bg-[#EEE7DF]"
                }`}
              >
                <span className="text-sm font-semibold">{trimester.title}</span>
                <span
                  className={`text-xs ${
                    activeTrimester === index ? "text-[#FFFCF9]/85" : "text-[#89776D]"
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
            className="grid gap-4 rounded-2xl border border-[#E5D9CF] bg-[#F7F4F0] p-4 sm:grid-cols-2 sm:p-5"
          >
            <div className="space-y-2 rounded-xl border border-[#E5D9CF] bg-[#FFFCF9] p-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#AD7561]">
                {stage.pregnancyTimeline[activeTrimester].title} ·{" "}
                {stage.pregnancyTimeline[activeTrimester].weeks}
              </h3>
              <p className="text-sm leading-relaxed text-[#89776D]">
                {stage.pregnancyTimeline[activeTrimester].development}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5D9CF] bg-[#EEE7DF]/75 p-4">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#49362F]">
                {locale.sections.bodyChanges}
              </p>
              <p className="text-sm leading-relaxed text-[#89776D]">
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
        className="flex flex-col gap-4 rounded-[1.6rem] border border-[#E5D9CF] bg-[#EEE7DF]/80 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5D9CF] bg-[#FFFCF9] text-[#AD7561]">
            <Stethoscope className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2
              id="life-stage-sources"
              className="text-sm font-semibold text-[#49362F]"
            >
              {locale.sources}
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-[#89776D]">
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
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-3.5 py-2 text-xs font-semibold text-[#49362F] transition-colors hover:border-[#AD7561]/50 hover:bg-[#EBD2BF]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
              >
                <span>{reference.label}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#AD7561]" aria-hidden="true" />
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
            className="group flex min-h-20 items-center gap-3 rounded-[1.5rem] border border-[#E5D9CF] bg-[#FFFCF9] p-4 transition-all hover:border-[#AD7561]/50 hover:bg-[#EEE7DF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#AD7561]" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#89776D]">
                {locale.previousStage}
              </span>
              <span className="block truncate font-display text-sm font-semibold text-[#49362F]">
                {locale.stages[previousId].title}
              </span>
            </span>
          </Link>
        ) : (
          <Link
            href="/femtech/life-stages"
            className="group flex min-h-20 items-center gap-3 rounded-[1.5rem] border border-[#E5D9CF] bg-[#FFFCF9] p-4 transition-all hover:border-[#AD7561]/50 hover:bg-[#EEE7DF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#AD7561]" aria-hidden="true" />
            <span className="font-display text-sm font-semibold text-[#49362F]">
              {locale.backToJourney}
            </span>
          </Link>
        )}
        {nextId ? (
          <Link
            href={`/femtech/life-stages/${nextId}`}
            className="group flex min-h-20 items-center justify-end gap-3 rounded-[1.5rem] border border-[#E5D9CF] bg-gradient-to-br from-[#E9D9CC]/70 to-[#FFFCF9] p-4 text-right transition-all hover:border-[#AD7561]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
          >
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#89776D]">
                {locale.possibleNext}
              </span>
              <span className="block truncate font-display text-sm font-semibold text-[#49362F]">
                {locale.stages[nextId].title}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#AD7561]" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href="/femtech/life-stages"
            className="group flex min-h-20 items-center justify-end gap-3 rounded-[1.5rem] border border-[#E5D9CF] bg-gradient-to-br from-[#E9D9CC]/70 to-[#FFFCF9] p-4 text-right transition-all hover:border-[#AD7561]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
          >
            <span className="font-display text-sm font-semibold text-[#49362F]">
              {locale.backToJourney}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#AD7561]" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
