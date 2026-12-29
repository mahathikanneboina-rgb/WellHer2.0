import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookHeart,
  BookOpen,
  CalendarDays,
  Flower2,
  LineChart,
  Sparkles,
} from "lucide-react";
import { FemtechLifeStagesPreview } from "./FemtechLifeStagesWorkspace";

const FEATURE_SPACES = [
  {
    href: "/femtech/calendar",
    title: "Cycle Calendar",
    description:
      "Keep period dates organized in your private cycle calendar.",
    label: "Open calendar",
    icon: CalendarDays,
    tone: "border-berry-border bg-berry-soft/55 text-berry",
  },
  {
    href: "/femtech/symptoms",
    title: "Symptom Journal",
    description:
      "Record daily experiences and personal notes for your own reference.",
    label: "Open journal",
    icon: BookHeart,
    tone: "border-sage-border bg-sage-soft/60 text-sage-dark",
  },
  {
    href: "/femtech/hormones",
    title: "Hormone Awareness",
    description:
      "Learn how cycle phases and hormone signals are generally connected.",
    label: "Meet your hormones",
    icon: Activity,
    tone: "border-line-strong bg-cream-soft text-berry-dark",
  },
  {
    href: "/femtech/insights",
    title: "Monthly Insights",
    description:
      "Review simple summaries of information you have chosen to record.",
    label: "View insights",
    icon: LineChart,
    tone: "border-berry-border bg-surface-muted text-berry-dark",
  },
  {
    href: "/femtech/hormones#explore-cycle",
    title: "Explore & Learn",
    description:
      "Discover cycle phases, myths, and short, medically responsible facts.",
    label: "Start exploring",
    icon: BookOpen,
    tone: "border-sage-border bg-sage-soft/55 text-sage-dark",
  },
  {
    href: "/femtech/life-stages",
    title: "Life Stages",
    description:
      "Find approachable education for different chapters of reproductive health.",
    label: "Explore life stages",
    icon: Flower2,
    tone: "border-line-strong bg-cream-soft text-berry-dark",
  },
] as const;

const DISCOVERY_LINKS = [
  {
    href: "/femtech/hormones#explore-cycle",
    label: "01 · THE CYCLE",
    title: "Four phases, one changing rhythm",
    icon: Activity,
  },
  {
    href: "/femtech/hormones#explore-hormones",
    label: "02 · THE MESSENGERS",
    title: "Meet the hormones behind the pattern",
    icon: Sparkles,
  },
  {
    href: "/femtech/hormones#explore-myths",
    label: "03 · CLEARING THE AIR",
    title: "Myth vs fact, without the noise",
    icon: BookOpen,
  },
] as const;

export function FemtechOverview() {
  return (
    <div className="space-y-10 sm:space-y-12">
      <section
        aria-labelledby="cyclher-welcome-title"
        className="relative isolate overflow-hidden rounded-[2rem] border border-berry-border bg-gradient-to-br from-surface via-cream-soft/75 to-berry-soft/65 shadow-soft"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-white/70 blur-3xl"
        />
        <div className="grid grid-cols-1 items-center gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:gap-8 lg:p-10">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-berry-border bg-surface/90 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-berry-dark">
              <Flower2 className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
              WELLHER / FEMTECH / CYCLHER
            </div>
            <div className="space-y-3">
              <h1
                id="cyclher-welcome-title"
                className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl"
              >
                Your body.
                <br />
                <span className="text-berry">Your understanding.</span>
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
                Welcome to CyclHer: a thoughtful space to learn about menstrual
                and reproductive health, keep personal records, and explore at
                your own pace.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/femtech/calendar"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-berry px-5 py-2.5 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:bg-berry-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry focus-visible:ring-offset-2"
              >
                Open Cycle Calendar
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/femtech/hormones#explore-cycle"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-berry-border bg-surface/90 px-5 py-2.5 text-sm font-semibold text-berry-dark transition-colors hover:bg-berry-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
              >
                Explore cycle health
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-ink-soft">
              <span>Learn</span>
              <span aria-hidden="true" className="text-berry">
                ·
              </span>
              <span>Notice</span>
              <span aria-hidden="true" className="text-berry">
                ·
              </span>
              <span>Ask for support</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-[4/3] w-full max-w-[500px] overflow-hidden rounded-[1.65rem] border border-white/80 bg-cream shadow-hover">
              <Image
                src="/images/module-femtech.jpg"
                alt="A calm journal, tea, and flowers in a soft cream and berry palette"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 500px"
                className="object-cover"
              />
              <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-white/70 bg-surface/90 p-3.5 shadow-card backdrop-blur sm:inset-x-4 sm:bottom-4 sm:p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-berry">
                  A gentle reminder
                </p>
                <p className="mt-1 font-display text-base font-semibold text-berry-dark sm:text-lg">
                  No two bodies follow exactly the same story.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="cyclher-spaces-title" className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-berry">
              Your spaces
            </p>
            <h2
              id="cyclher-spaces-title"
              className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl"
            >
              Track what matters. Learn what helps.
            </h2>
          </div>
          <p className="max-w-lg text-xs leading-relaxed text-ink-muted sm:text-right sm:text-sm">
            Your personal records stay separate from general educational
            content.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {FEATURE_SPACES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.href}
                href={feature.href}
                className="group flex min-h-52 flex-col rounded-[1.65rem] border border-line bg-surface p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-berry-border hover:shadow-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border ${feature.tone}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-ink-soft">
                    0{index + 1}
                  </span>
                </div>
                <div className="mt-4 flex-1 space-y-1.5">
                  <h3 className="font-display text-lg font-semibold text-ink transition-colors group-hover:text-berry-dark">
                    {feature.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {feature.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 border-t border-line pt-3 text-xs font-semibold text-berry-dark">
                  {feature.label}
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="cyclher-discovery-title"
        className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-card"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-3 bg-gradient-to-br from-berry-dark to-ink p-6 text-white sm:p-8 lg:col-span-4">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75">
              A little discovery
            </p>
            <h2
              id="cyclher-discovery-title"
              className="font-display text-2xl font-semibold leading-tight sm:text-3xl"
            >
              Knowledge that meets you where you are.
            </h2>
            <p className="text-sm leading-relaxed text-white/80">
              Short, clear lessons make room for curiosity without turning
              personal health into a score.
            </p>
          </div>
          <div className="grid grid-cols-1 divide-y divide-line lg:col-span-8 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {DISCOVERY_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex min-h-36 flex-col justify-between gap-5 p-5 transition-colors hover:bg-cream/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-berry sm:p-6"
                >
                  <div className="space-y-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-berry-border bg-berry-soft text-berry">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-berry-dark">
                        {item.label}
                      </p>
                      <h3 className="font-display text-base font-semibold leading-snug text-ink">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-berry-dark">
                    Discover
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <FemtechLifeStagesPreview />

      <p className="rounded-2xl border border-berry-border bg-berry-soft/55 px-4 py-3 text-xs leading-relaxed text-ink-muted">
        CyclHer offers general education and personal tracking tools. It does
        not measure hormone levels, diagnose conditions, or replace advice from
        a qualified healthcare professional.
      </p>
    </div>
  );
}
