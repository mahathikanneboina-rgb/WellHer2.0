"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  Flower2,
  Languages,
  Sparkles,
} from "lucide-react";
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
  badgeLabel,
}: {
  stage: FemtechLifeStage;
  sizes: string;
  badgeLabel?: string;
}) {
  return (
    <>
      <Image
        src={stage.image}
        alt={stage.imageAlt}
        fill
        unoptimized
        sizes={sizes}
        className="object-cover object-top [filter:sepia(0.3)_saturate(0.76)_contrast(0.98)_brightness(1.03)] transition-transform duration-700 group-hover:scale-[1.035]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#E9D9CC]/15"
      />
      {badgeLabel && (
        <span className="pointer-events-none absolute left-[3%] top-[3%] z-10 inline-flex min-w-[52%] items-center justify-center rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/95 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#49362F] shadow-xs">
          {badgeLabel}
        </span>
      )}
    </>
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
    <label className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-3.5 text-sm text-[#49362F] shadow-xs">
      <Languages
        className="h-4 w-4 shrink-0 text-[#AD7561]"
        aria-hidden="true"
      />
      {!compact && (
        <span className="sr-only sm:not-sr-only">{locale.languageLabel}</span>
      )}
      <select
        aria-label={locale.languageLabel}
        value={language}
        onChange={(event) => onChange(event.target.value as LifeStagesLanguage)}
        className="max-w-28 cursor-pointer border-0 bg-transparent py-1.5 text-xs sm:text-sm font-semibold text-[#49362F] outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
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
    <section
      aria-labelledby="femtech-stage-preview"
      className="space-y-5 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9]/80 p-5 shadow-[0_8px_24px_-16px_rgba(73,54,47,0.12)] sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
            <Flower2 className="h-3.5 w-3.5" aria-hidden="true" />
            {locale.journeyEyebrow}
          </p>
          <h2
            id="femtech-stage-preview"
            className="font-display text-2xl font-semibold text-[#49362F] sm:text-3xl"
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
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-4 py-2 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#EEE7DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
          >
            {locale.viewJourney}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* All 7 Life Stage cards visible together in one desktop row without horizontal scrolling */}
      <div className="grid auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {stages.map((stage) => (
          <Link
            key={stage.id}
            href={`/femtech/life-stages/${stage.id}`}
            className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[1.35rem] border border-[#E5D9CF] bg-[#FFFCF9] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#AD7561] hover:shadow-[0_14px_26px_-14px_rgba(73,54,47,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#EEE7DF]">
              <StageImage
                stage={stage}
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 23vw, 180px"
                badgeLabel={`Stage ${stage.number}`}
              />
            </div>
            <div className="flex flex-1 flex-col justify-between gap-1.5 bg-[#EEE7DF]/55 p-3">
              <div className="min-w-0">
                <h3 className="font-display text-sm font-semibold leading-snug text-[#49362F] transition-colors group-hover:text-[#AD7561]">
                  {stage.title}
                </h3>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#89776D]">
                  {stage.chapter}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#AD7561]">
                {locale.exploreMore}
                <ArrowRight
                  className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </Link>
        ))}
      </div>
      <p className="text-xs leading-relaxed text-[#89776D]">
        {locale.choiceNote}
      </p>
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
    <article className="group overflow-hidden rounded-[1.8rem] border border-[#E5D9CF] bg-[#FFFCF9] shadow-[0_10px_26px_-16px_rgba(73,54,47,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#AD7561] hover:shadow-[0_18px_36px_-18px_rgba(73,54,47,0.22)]">
      <div
        className={`grid grid-cols-1 items-center gap-4 p-4 sm:p-5 md:grid-cols-[210px_minmax(0,1fr)] ${
          reverse ? "md:grid-cols-[minmax(0,1fr)_210px]" : ""
        }`}
      >
        <div
          className={`flex items-center justify-center rounded-[1.35rem] border border-[#E5D9CF] bg-[#EEE7DF] p-3 ${
            reverse ? "md:order-2" : ""
          }`}
        >
          <div className="relative aspect-[11/12] w-full max-w-[184px] overflow-hidden rounded-xl border border-[#E5D9CF] bg-[#E9D9CC]">
            <StageImage
              stage={stage}
              sizes="184px"
              badgeLabel={`Stage ${stage.number}`}
            />
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#49362F]/45 to-transparent" />
            <span className="absolute bottom-2 left-3 text-[10px] font-medium text-[#FFFCF9]">
              CyclHer · {stage.number}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 p-1 sm:p-2">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#E5D9CF] bg-[#EBD2BF]/65 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#49362F]">
                {locale.stageNumber} {stage.number}
              </span>
              <span className="text-xs font-medium text-[#89776D]">
                {stage.chapter}
              </span>
            </div>
            <h3 className="font-display text-xl font-semibold leading-tight text-[#49362F] sm:text-2xl">
              {stage.title}
            </h3>
            <p className="text-sm leading-relaxed text-[#89776D]">
              {stage.introduction}
            </p>
          </div>
          <Link
            href={`/femtech/life-stages/${stage.id}`}
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[#AD7561] px-5 py-2.5 text-xs font-semibold text-[#FFFCF9] shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[#49362F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561] focus-visible:ring-offset-2"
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
        className="relative isolate overflow-hidden rounded-[2rem] border border-[#E5D9CF] bg-gradient-to-br from-[#FFFCF9] via-[#EEE7DF]/75 to-[#E9D9CC] shadow-[0_14px_36px_-18px_rgba(73,54,47,0.18)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 -z-10 h-80 w-80 rounded-full bg-[#EBD2BF]/45 blur-3xl"
        />
        <div className="p-5 sm:p-8 lg:p-10">
          <div className="max-w-4xl space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/95 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#49362F]">
              <Sparkles
                className="h-3.5 w-3.5 text-[#AD7561]"
                aria-hidden="true"
              />
              CyclHer · {locale.journeyEyebrow}
            </p>
            <div className="space-y-3">
              <h1
                id="life-stages-title"
                className="max-w-3xl font-display text-3xl font-semibold leading-[1.08] tracking-tight text-[#49362F] sm:text-5xl"
              >
                {locale.title}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[#89776D] sm:text-base">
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
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/90 px-4 py-2 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#EEE7DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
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
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AD7561]">
            {locale.journeyEyebrow}
          </p>
          <h2
            id="journey-heading"
            className="font-display text-2xl font-semibold text-[#49362F] sm:text-3xl"
          >
            {locale.journeyTitle}
          </h2>
          <p className="text-sm leading-relaxed text-[#89776D]">
            {locale.journeyDescription}
          </p>
        </div>

        <ol className="relative space-y-5 before:absolute before:bottom-8 before:left-[1.35rem] before:top-8 before:w-px before:bg-gradient-to-b before:from-[#E5D9CF] before:via-[#AD7561] before:to-[#EBD2BF] md:space-y-7 md:before:left-1/2">
          {stages.map((stage, index) => {
            const reverse = index % 2 === 1;
            return (
              <li
                key={stage.id}
                className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_3.5rem_minmax(0,1fr)] md:gap-4"
              >
                <div className="relative z-10 col-start-1 row-start-1 flex justify-center pt-5 md:col-start-2 md:pt-8">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border-[5px] border-[#F7F4F0] bg-[#AD7561] text-[10px] font-bold tabular-nums text-[#FFFCF9] shadow-xs ring-1 ring-[#E5D9CF] sm:h-11 sm:w-11">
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

      <aside className="flex flex-col gap-3 rounded-[1.7rem] border border-[#E5D9CF] bg-gradient-to-r from-[#EEE7DF] to-[#FFFCF9] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#E5D9CF] bg-[#FFFCF9] text-[#AD7561]">
            <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[#49362F]">
              {locale.possibleNext}
            </h2>
            <p className="max-w-3xl text-xs leading-relaxed text-[#89776D]">
              {locale.choiceNote}
            </p>
          </div>
        </div>
        <Link
          href="/femtech/hormones#explore-cycle"
          className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start rounded-full border border-[#E5D9CF] bg-[#FFFCF9] px-4 py-2 text-xs font-semibold text-[#49362F] transition-colors hover:bg-[#EBD2BF]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561] sm:self-auto"
        >
          {locale.stages["reproductive-years"].title}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </aside>

      <p className="rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF] px-4 py-3 text-xs leading-relaxed text-[#89776D]">
        {locale.educationNote}
      </p>
    </div>
  );
}
