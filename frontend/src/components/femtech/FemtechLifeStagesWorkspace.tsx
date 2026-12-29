"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowLeft, ArrowRight, Flower2, Languages, Sparkles } from "lucide-react";
import {
  LIFE_STAGES_LANGUAGE_CODES,
  LIFE_STAGE_ORDER,
  LIFE_STAGES_LOCALES,
  type FemtechLifeStage,
  type LifeStagesLanguage,
  type LifeStagesLocale,
} from "./lifeStagesData";
import { useLifeStagesLocale } from "./lifeStagesLanguage";

function StageImage({
  stage,
  sizes,
}: {
  stage: FemtechLifeStage;
  sizes: string;
}) {
  return (
    <Image
      src={stage.image}
      alt={stage.imageAlt}
      fill
      unoptimized
      sizes={sizes}
      className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.035]"
    />
  );
}

function LanguageSelect({
  locale,
  language,
  onChange,
  compact = false,
}: {
  locale: LifeStagesLocale;
  language: LifeStagesLanguage;
  onChange: (language: LifeStagesLanguage) => void;
  compact?: boolean;
}) {
  return (
    <label className="inline-flex min-h-11 items-center gap-2 rounded-full border border-berry-border bg-surface px-3.5 text-sm text-berry-dark shadow-xs">
      <Languages className="h-4 w-4 shrink-0 text-berry" aria-hidden="true" />
      {!compact && <span className="sr-only sm:not-sr-only">{locale.languageLabel}</span>}
      <select
        aria-label={locale.languageLabel}
        value={language}
        onChange={(event) => onChange(event.target.value as LifeStagesLanguage)}
        className="max-w-28 cursor-pointer border-0 bg-transparent py-2 text-sm font-semibold text-berry-dark outline-none focus-visible:ring-2 focus-visible:ring-berry"
      >
        {LIFE_STAGES_LANGUAGE_CODES.map((code) => (
          <option key={code} value={code}>
            {LIFE_STAGES_LOCALES[code].languageName}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FemtechLifeStagesPreview() {
  const { language, locale, setLanguage } = useLifeStagesLocale();
  const stages = LIFE_STAGE_ORDER.map((id) => locale.stages[id]);

  return (
    <section aria-labelledby="femtech-stage-preview" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-berry">
            <Flower2 className="h-3.5 w-3.5" aria-hidden="true" />
            {locale.journeyEyebrow}
          </p>
          <h2
            id="femtech-stage-preview"
            className="font-display text-2xl font-semibold text-ink sm:text-3xl"
          >
            {locale.journeyTitle}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSelect
            locale={locale}
            language={language}
            onChange={setLanguage}
            compact
          />
          <Link
            href="/femtech/life-stages"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-berry-border bg-surface px-4 py-2 text-xs font-semibold text-berry-dark transition-colors hover:bg-berry-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
          >
            {locale.viewJourney}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stages.map((stage) => (
          <Link
            key={stage.id}
            href={`/femtech/life-stages/${stage.id}`}
            className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[1.6rem] border border-line bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-berry-border hover:shadow-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-cream-soft">
              <StageImage stage={stage} sizes="(max-width: 640px) 72vw, 280px" />
            </div>
            <div className="flex flex-1 items-start justify-between gap-3 p-4">
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold leading-snug text-ink">
                  {stage.title}
                </h3>
                <p className="mt-1 text-xs text-ink-soft">{stage.chapter}</p>
              </div>
              <ArrowRight
                className="mt-1 h-4 w-4 shrink-0 text-berry transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
          </Link>
        ))}
      </div>
      <p className="text-xs leading-relaxed text-ink-muted">{locale.choiceNote}</p>
    </section>
  );
}

function JourneyCard({
  stage,
  locale,
  reverse,
}: {
  stage: FemtechLifeStage;
  locale: LifeStagesLocale;
  reverse: boolean;
}) {
  return (
    <article className="group overflow-hidden rounded-[1.8rem] border border-line bg-surface shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-berry-border hover:shadow-hover">
      <div
        className={`grid grid-cols-1 md:min-h-[250px] md:grid-cols-[0.92fr_1.08fr] ${
          reverse ? "md:grid-cols-[1.08fr_0.92fr]" : ""
        }`}
      >
        <div
          className={`relative min-h-56 overflow-hidden bg-cream-soft md:min-h-full ${
            reverse ? "md:order-2" : ""
          }`}
        >
          <StageImage stage={stage} sizes="(max-width: 768px) 100vw, 45vw" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/35 to-transparent" />
          <span className="absolute bottom-3 left-4 text-[10px] font-medium text-white/95">
            CyclHer · {stage.number}
          </span>
        </div>
        <div className="flex flex-col justify-between gap-5 p-5 sm:p-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-berry-border bg-berry-soft px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-berry-dark">
                {locale.stageNumber} {stage.number}
              </span>
              <span className="text-xs font-medium text-ink-soft">
                {stage.chapter}
              </span>
            </div>
            <h3 className="font-display text-xl font-semibold leading-tight text-ink sm:text-2xl">
              {stage.title}
            </h3>
            <p className="text-sm leading-relaxed text-ink-muted">
              {stage.introduction}
            </p>
          </div>
          <Link
            href={`/femtech/life-stages/${stage.id}`}
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-berry px-4.5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-berry-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry focus-visible:ring-offset-2"
          >
            {locale.exploreMore}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function FemtechLifeStagesWorkspace() {
  const { language, locale, setLanguage } = useLifeStagesLocale();
  const stages = LIFE_STAGE_ORDER.map((id) => locale.stages[id]);

  return (
    <div className="space-y-10 pb-8 sm:space-y-14">
      <section
        aria-labelledby="life-stages-title"
        className="relative isolate overflow-hidden rounded-[2rem] border border-berry-border bg-gradient-to-br from-surface via-cream-soft/75 to-berry-soft/70 shadow-soft"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 -z-10 h-80 w-80 rounded-full bg-white/70 blur-3xl"
        />
        <div className="p-5 sm:p-8 lg:p-10">
          <div className="max-w-4xl space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-berry-border bg-surface/90 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-berry-dark">
              <Sparkles className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
              CyclHer · {locale.journeyEyebrow}
            </p>
            <div className="space-y-3">
              <h1
                id="life-stages-title"
                className="max-w-3xl font-display text-3xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl"
              >
                {locale.title}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                {locale.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <LanguageSelect
                locale={locale}
                language={language}
                onChange={setLanguage}
              />
              <Link
                href="/femtech"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-surface/80 px-4 py-2.5 text-xs font-semibold text-berry-dark transition-colors hover:bg-berry-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {locale.backToOverview}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="journey-heading" className="space-y-6">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
            {locale.journeyEyebrow}
          </p>
          <h2
            id="journey-heading"
            className="font-display text-2xl font-semibold text-ink sm:text-3xl"
          >
            {locale.journeyTitle}
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            {locale.journeyDescription}
          </p>
        </div>

        <ol className="relative space-y-5 before:absolute before:bottom-8 before:left-[1.35rem] before:top-8 before:w-px before:bg-gradient-to-b before:from-berry/20 before:via-berry/70 before:to-sage/45 md:space-y-7 md:before:left-1/2">
          {stages.map((stage, index) => {
            const reverse = index % 2 === 1;
            return (
              <li
                key={stage.id}
                className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_3.5rem_minmax(0,1fr)] md:gap-4"
              >
                <div className="relative z-10 col-start-1 row-start-1 flex justify-center pt-5 md:col-start-2 md:pt-8">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border-[5px] border-cream bg-berry text-[10px] font-bold tabular-nums text-white shadow-card ring-1 ring-berry/25 sm:h-11 sm:w-11">
                    {stage.number}
                  </span>
                </div>
                <div
                  className={`col-start-2 row-start-1 min-w-0 ${
                    reverse
                      ? "md:col-start-3 md:col-end-4"
                      : "md:col-start-1 md:col-end-2"
                  }`}
                >
                  <JourneyCard
                    stage={stage}
                    locale={locale}
                    reverse={reverse}
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="hidden md:col-span-1 md:row-start-1 md:block"
                />
              </li>
            );
          })}
        </ol>
      </section>

      <aside className="flex flex-col gap-3 rounded-[1.7rem] border border-sage-border bg-gradient-to-r from-sage-soft/70 to-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-sage-border bg-surface text-sage-dark">
            <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-ink">
              {locale.possibleNext}
            </h2>
            <p className="max-w-3xl text-xs leading-relaxed text-ink-muted">
              {locale.choiceNote}
            </p>
          </div>
        </div>
        <Link
          href="/femtech/hormones#explore-cycle"
          className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start rounded-full border border-sage-border bg-surface px-4 py-2 text-xs font-semibold text-berry-dark transition-colors hover:bg-berry-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry sm:self-auto"
        >
          {locale.stages["reproductive-years"].title}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </aside>

      <p className="rounded-2xl border border-berry-border bg-berry-soft/45 px-4 py-3 text-xs leading-relaxed text-ink-muted">
        {locale.educationNote}
      </p>
    </div>
  );
}
