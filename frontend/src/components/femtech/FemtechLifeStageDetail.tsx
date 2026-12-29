"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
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

export function FemtechLifeStageDetail({
  stageId,
}: {
  stageId: LifeStageId;
}) {
  const { language, locale, setLanguage } = useLifeStagesLocale();
  const stage = locale.stages[stageId];
  const [activeTrimester, setActiveTrimester] = useState(0);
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
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-berry-dark transition-colors hover:bg-berry-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {locale.backToJourney}
        </Link>
        <label className="inline-flex min-h-10 items-center gap-2 rounded-full border border-berry-border bg-surface px-3.5 text-xs font-semibold text-berry-dark">
          <span className="sr-only">{locale.languageLabel}</span>
          <select
            aria-label={locale.languageLabel}
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as typeof language)
            }
            className="max-w-32 cursor-pointer border-0 bg-transparent py-2 outline-none focus-visible:ring-2 focus-visible:ring-berry"
          >
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
            <option value="hi">हिन्दी</option>
          </select>
        </label>
      </div>

      <header className="overflow-hidden rounded-[2rem] border border-berry-border bg-surface shadow-soft">
        <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(330px,0.95fr)]">
          <div className="flex flex-col justify-center gap-5 p-5 sm:p-8 lg:p-10">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-berry-border bg-berry-soft/70 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.13em] text-berry-dark">
              <span>{locale.stageNumber} {stage.number}</span>
              <span aria-hidden="true">·</span>
              <span>{stage.chapter}</span>
            </p>
            <div className="space-y-3">
              <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
                {stage.title}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                {stage.introduction}
              </p>
            </div>
            <a
              href="#stage-learning"
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-berry px-5 py-2.5 text-xs font-semibold text-white shadow-card transition-colors hover:bg-berry-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry focus-visible:ring-offset-2"
            >
              {locale.openStage}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <div className="relative min-h-[280px] bg-cream-soft sm:min-h-[380px] lg:min-h-[480px]">
            <Image
              src={stage.image}
              alt={stage.imageAlt}
              fill
              unoptimized
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-5 text-xs font-medium text-white">
              CyclHer · {stage.number}
            </span>
          </div>
        </div>
      </header>

      {stage.pregnancyTimeline && (
        <section
          aria-labelledby="pregnancy-timeline-title"
          className="space-y-5 rounded-[1.8rem] border border-sage-border bg-gradient-to-br from-sage-soft/55 to-surface p-5 shadow-card sm:p-7"
        >
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-dark">
              {locale.stageNumber} {stage.number}
            </p>
            <h2
              id="pregnancy-timeline-title"
              className="font-display text-2xl font-semibold text-ink sm:text-3xl"
            >
              {locale.pregnancyTimeline}
            </h2>
            <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
              {locale.trimesterDescription}
            </p>
          </div>
          <div
            role="tablist"
            aria-label={locale.pregnancyTimeline}
            className="grid grid-cols-1 gap-2 sm:grid-cols-3"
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
                className={`flex min-h-14 flex-col items-start justify-center rounded-2xl border px-4 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry ${
                  activeTrimester === index
                    ? "border-berry bg-berry text-white shadow-card"
                    : "border-line bg-surface text-ink hover:border-berry-border hover:bg-berry-soft/45"
                }`}
              >
                <span className="text-sm font-semibold">{trimester.title}</span>
                <span
                  className={`text-xs ${
                    activeTrimester === index ? "text-white/80" : "text-ink-soft"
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
            className="grid gap-4 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 sm:p-5"
          >
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-berry-dark">
                {stage.pregnancyTimeline[activeTrimester].title} ·{" "}
                {stage.pregnancyTimeline[activeTrimester].weeks}
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                {stage.pregnancyTimeline[activeTrimester].development}
              </p>
            </div>
            <div className="rounded-xl border border-sage-border bg-sage-soft/55 p-4">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-sage-dark">
                {locale.sections.bodyChanges}
              </p>
              <p className="text-sm leading-relaxed text-ink-muted">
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
        className="flex flex-col gap-4 rounded-[1.6rem] border border-berry-border bg-berry-soft/45 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-berry-border bg-surface text-berry-dark">
            <Stethoscope className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2
              id="life-stage-sources"
              className="text-sm font-semibold text-ink"
            >
              {locale.sources}
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-ink-muted">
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
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-berry-dark transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
              >
                <span>{reference.label}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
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
            className="group flex min-h-20 items-center gap-3 rounded-[1.5rem] border border-line bg-surface p-4 transition-all hover:border-berry-border hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-berry" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
                {locale.previousStage}
              </span>
              <span className="block truncate font-display text-sm font-semibold text-ink">
                {locale.stages[previousId].title}
              </span>
            </span>
          </Link>
        ) : (
          <Link
            href="/femtech/life-stages"
            className="group flex min-h-20 items-center gap-3 rounded-[1.5rem] border border-line bg-surface p-4 transition-all hover:border-berry-border hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-berry" aria-hidden="true" />
            <span className="font-display text-sm font-semibold text-ink">
              {locale.backToJourney}
            </span>
          </Link>
        )}
        {nextId ? (
          <Link
            href={`/femtech/life-stages/${nextId}`}
            className="group flex min-h-20 items-center justify-end gap-3 rounded-[1.5rem] border border-berry-border bg-gradient-to-br from-berry-soft/65 to-surface p-4 text-right transition-all hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
          >
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
                {locale.possibleNext}
              </span>
              <span className="block truncate font-display text-sm font-semibold text-ink">
                {locale.stages[nextId].title}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-berry" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href="/femtech/life-stages"
            className="group flex min-h-20 items-center justify-end gap-3 rounded-[1.5rem] border border-berry-border bg-gradient-to-br from-berry-soft/65 to-surface p-4 text-right transition-all hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
          >
            <span className="font-display text-sm font-semibold text-ink">
              {locale.backToJourney}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-berry" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
