"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarHeart,
  HeartHandshake,
  NotebookPen,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import {
  COMMON_CONCERNS,
  CYCLE_PHASES,
  HORMONAL_BALANCE_EXPLANATION,
  KEY_HORMONES,
  WHEN_TO_SEEK_CARE,
  type CyclePhaseId,
} from "./hormoneAwarenessData";

export function HormoneAwarenessWorkspace() {
  const [selectedPhaseId, setSelectedPhaseId] =
    useState<CyclePhaseId>("menstrual");
  const [showAllPhases, setShowAllPhases] = useState(false);

  const selectedPhase =
    CYCLE_PHASES.find((phase) => phase.id === selectedPhaseId) ??
    CYCLE_PHASES[0];

  const phasesToDisplay = showAllPhases ? CYCLE_PHASES : [selectedPhase];

  return (
    <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 sm:py-10 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Top Navigation & Header */}
        <section className="space-y-4 animate-fade-up">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/femtech"
              className="inline-flex items-center gap-2 rounded-full border border-berry-border bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-berry-dark shadow-xs hover:bg-berry-soft transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to CyclHer
            </Link>

            <Link
              href="/femtech/calendar"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-ink-muted shadow-xs hover:border-berry-border hover:text-berry-dark transition-colors"
            >
              Cycle Calendar
            </Link>

            <Link
              href="/femtech/symptoms"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-ink-muted shadow-xs hover:border-berry-border hover:text-berry-dark transition-colors"
            >
              Symptom Journal
            </Link>

            <Link
              href="/femtech/insights"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold tracking-wide text-ink-muted shadow-xs hover:border-berry-border hover:text-berry-dark transition-colors"
            >
              Monthly Insights
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-berry">
                WELLHER / FEMTECH / HORMONE AWARENESS
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
                Hormone <span className="text-berry">Awareness</span>
              </h1>
              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-ink-muted">
                Learn how the four menstrual cycle phases work, what key
                hormones do in simple terms, and when it makes sense to talk
                with a healthcare professional.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start lg:self-auto rounded-full border border-sage-border bg-sage-soft px-4 py-2 text-xs font-semibold text-sage-dark">
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>Educational Guide · Plain Language</span>
            </div>
          </div>
        </section>

        {/* Section 1: Interactive Menstrual Cycle Phases */}
        <section className="space-y-6 animate-fade-up-delay-1">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                Part 01 · The Cycle Rhythm
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-1">
                The four menstrual cycle phases
              </h2>
              <p className="text-sm text-ink-muted mt-1 max-w-2xl">
                Every body is unique—phase lengths and experiences vary naturally.
                Select a phase below to explore what typically happens.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAllPhases((prev) => !prev)}
              className="self-start sm:self-auto rounded-full border border-berry-border bg-surface px-4 py-2 text-xs font-semibold text-berry-dark hover:bg-berry-soft transition-colors cursor-pointer"
            >
              {showAllPhases ? "Focus on one phase" : "View all 4 phases"}
            </button>
          </div>

          {/* Phase Selector Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CYCLE_PHASES.map((phase) => {
              const isSelected = phase.id === selectedPhaseId && !showAllPhases;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => {
                    setSelectedPhaseId(phase.id);
                    setShowAllPhases(false);
                  }}
                  aria-pressed={isSelected}
                  className={`text-left rounded-3xl border p-5 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "border-berry bg-surface shadow-hover -translate-y-1 ring-2 ring-berry/20"
                      : "border-berry-border bg-surface/85 hover:bg-surface hover:-translate-y-0.5 hover:shadow-card"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${phase.badgeClass}`}
                    >
                      {phase.order}
                    </span>
                    <span className="text-[11px] font-medium text-ink-soft">
                      {isSelected ? "Viewing" : "Explore →"}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-ink mt-3">
                    {phase.name}
                  </h3>
                  <p className="text-xs font-medium text-berry-dark mt-1">
                    {phase.typicalWindow}
                  </p>
                  <p className="text-xs leading-relaxed text-ink-muted mt-2">
                    {phase.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detailed Phase Card(s) */}
          <div className="space-y-5">
            {phasesToDisplay.map((phase) => (
              <article
                key={phase.id}
                className="rounded-[2rem] border border-berry-border bg-surface p-6 sm:p-8 shadow-card space-y-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-line">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${phase.badgeClass}`}
                      >
                        {phase.order}
                      </span>
                      <span className="rounded-full border border-line-strong bg-cream px-3 py-1 text-xs font-medium text-ink-muted">
                        {phase.typicalWindow}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-3">
                      {phase.name}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className={`rounded-2xl border p-5 space-y-2 ${phase.toneClass}`}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-berry-dark">
                      What happens during this phase
                    </p>
                    <p className="text-sm leading-relaxed text-ink">
                      {phase.whatHappens}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-line bg-cream/60 p-5 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-berry-dark">
                      General hormonal changes
                    </p>
                    <p className="text-sm leading-relaxed text-ink">
                      {phase.hormonalChanges}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-line bg-surface-muted p-5 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink">
                      Common experiences
                    </p>
                    <ul className="space-y-2">
                      {phase.commonExperiences.map((exp) => (
                        <li
                          key={exp}
                          className="flex items-start gap-2.5 text-sm text-ink-muted leading-relaxed"
                        >
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-berry shrink-0" />
                          <span>{exp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-sage-border bg-sage-soft/55 p-5 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-sage-dark">
                      General wellness suggestions
                    </p>
                    <ul className="space-y-2">
                      {phase.wellnessSuggestions.map((tip) => (
                        <li
                          key={tip}
                          className="flex items-start gap-2.5 text-sm text-ink leading-relaxed"
                        >
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-sage-dark shrink-0" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 2: Key Cycle Hormones */}
        <section className="space-y-6 animate-fade-up-delay-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
              Part 02 · Chemical Messengers
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-1">
              Key hormones in the menstrual cycle
            </h2>
            <p className="text-sm text-ink-muted mt-1 max-w-2xl">
              Hormones are natural chemical messengers that rise and fall across
              the month. Here is a simple guide to the four main cycle hormones.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {KEY_HORMONES.map((hormone) => (
              <article
                key={hormone.id}
                className={`rounded-[2rem] border p-6 sm:p-7 shadow-card card-lift space-y-4 ${hormone.toneClass}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-berry-dark">
                      {hormone.roleTitle}
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-ink mt-1">
                      {hormone.name}
                    </h3>
                  </div>
                  <span className="inline-flex h-11 min-w-[44px] items-center justify-center rounded-2xl border border-berry-border bg-surface px-3 text-sm font-bold text-berry-dark">
                    {hormone.shortName}
                  </span>
                </div>

                <p className="text-xs font-medium text-ink-soft">
                  Made by: <span className="text-ink">{hormone.producedBy}</span>
                </p>

                <p className="text-sm leading-relaxed text-ink">
                  {hormone.plainSummary}
                </p>

                <div className="rounded-2xl border border-line bg-surface/90 p-4 space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-berry-dark">
                    General pattern across a cycle
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-ink-muted">
                    {hormone.cyclePattern}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 3: Hormonal Balance, Common Topics & When to Speak to a Clinician */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Hormonal Balance & Common Topics */}
          <div className="lg:col-span-7 rounded-[2rem] border border-berry-border bg-surface p-6 sm:p-8 shadow-card space-y-6">
            <div className="flex items-start gap-3">
              <div className="h-11 w-11 rounded-2xl bg-berry-soft border border-berry-border flex items-center justify-center text-berry-dark shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
                  Part 03 · Understanding Balance
                </p>
                <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                  {HORMONAL_BALANCE_EXPLANATION.heading}
                </h2>
              </div>
            </div>

            <div className="space-y-3">
              {HORMONAL_BALANCE_EXPLANATION.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-sm leading-relaxed text-ink-muted"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="pt-4 border-t border-line space-y-4">
              <h3 className="font-display text-xl font-semibold text-ink">
                Common hormonal health topics
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {COMMON_CONCERNS.map((topic) => (
                  <div
                    key={topic.title}
                    className="rounded-2xl border border-line bg-cream/60 p-4 space-y-1.5"
                  >
                    <h4 className="text-sm font-semibold text-ink">
                      {topic.title}
                    </h4>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {topic.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* When to Speak With a Healthcare Professional */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-[2rem] border border-sage-border bg-surface p-6 sm:p-8 shadow-card space-y-5">
              <div className="flex items-start gap-3">
                <div className="h-11 w-11 rounded-2xl bg-sage-soft border border-sage-border flex items-center justify-center text-sage-dark shrink-0">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sage-dark">
                    Part 04 · Seeking Support
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-ink mt-0.5">
                    When to talk to a healthcare professional
                  </h2>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-ink-muted">
                Tracking dates and symptoms helps you bring clear notes to an
                appointment. Consider booking a visit with a doctor, nurse, or
                gynecologist if you notice:
              </p>

              <ul className="space-y-3">
                {WHEN_TO_SEEK_CARE.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-sage-border/70 bg-sage-soft/50 p-3.5 text-xs sm:text-sm leading-relaxed text-ink"
                  >
                    <HeartHandshake className="h-4 w-4 text-sage-dark shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Links to Tracking Tools */}
            <div className="rounded-[2rem] border border-berry-border bg-gradient-to-br from-berry-soft via-surface to-cream-soft p-6 shadow-card space-y-4">
              <h3 className="font-display text-xl font-semibold text-ink">
                Keep personal notes at your own pace
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                Use CyclHer&apos;s tools to log dates and daily experiences—then
                review your own recorded patterns in Monthly Insights.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/femtech/calendar"
                  className="inline-flex items-center gap-2 rounded-full bg-berry px-4 py-2.5 text-xs font-semibold text-white hover:bg-berry-dark transition-colors"
                >
                  <CalendarHeart className="h-3.5 w-3.5" />
                  Open Cycle Calendar
                </Link>
                <Link
                  href="/femtech/symptoms"
                  className="inline-flex items-center gap-2 rounded-full border border-berry-border bg-surface px-4 py-2.5 text-xs font-semibold text-berry-dark hover:bg-berry-soft transition-colors"
                >
                  <NotebookPen className="h-3.5 w-3.5" />
                  Log in Symptom Journal
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Educational Medical Safety Disclaimer */}
        <section className="rounded-2xl border border-berry-border bg-berry-soft p-5 sm:p-6">
          <p className="text-xs sm:text-sm leading-6 text-ink">
            <strong>Educational Notice:</strong> Hormone Awareness shares
            general reproductive health education only. CyclHer does not measure
            your personal hormone levels, confirm ovulation or fertility timing,
            or diagnose hormonal or medical conditions. Always consult a
            qualified healthcare professional for personal medical advice.
          </p>
        </section>
      </div>
    </div>
  );
}
