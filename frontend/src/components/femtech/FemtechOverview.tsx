import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookHeart,
  BookOpen,
  CalendarDays,
  Flower2,
  HeartHandshake,
  LineChart,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FemtechLifeStagesPreview } from "./FemtechLifeStagesWorkspace";

const HERO_MEDALLIONS = [
  {
    href: "/femtech/calendar",
    label: "Cycle Health",
    kind: "cycle",
    xlPos: "xl:left-[12%] xl:top-[11%]",
  },
  {
    href: "/femtech/hormones#explore-cycle",
    label: "Reproductive Wellness",
    kind: "reproductive",
    xlPos: "xl:left-1/2 xl:top-[2.5%] xl:-translate-x-1/2",
  },
  {
    href: "/femtech/hormones#explore-hormones",
    label: "Hormone Awareness",
    kind: "hormone",
    xlPos: "xl:right-[12%] xl:top-[11%]",
  },
  {
    href: "/femtech/life-stages",
    label: "Life Stages",
    kind: "stages",
    xlPos: "xl:left-[2%] xl:top-[42%]",
  },
  {
    href: "/femtech/insights",
    label: "Monthly Insights",
    kind: "insights",
    xlPos: "xl:right-[2%] xl:top-[42%]",
  },
] as const;

function HeroMedallionArtwork({
  kind,
}: {
  kind: (typeof HERO_MEDALLIONS)[number]["kind"];
}) {
  if (kind === "cycle") {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="#F7F4F0" />
        <rect x="9" y="11" width="22" height="19" rx="5" fill="#FFFCF9" stroke="#AD7561" strokeWidth="1.5" />
        <line x1="9" y1="17" x2="31" y2="17" stroke="#E5D9CF" strokeWidth="1.2" />
        <line x1="15" y1="8.5" x2="15" y2="12.5" stroke="#49362F" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="25" y1="8.5" x2="25" y2="12.5" stroke="#49362F" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="15" cy="22" r="2" fill="#AD7561" />
        <circle cx="20" cy="22" r="2" fill="#EBD2BF" />
        <circle cx="25" cy="22" r="2" fill="#49362F" />
        <circle cx="20" cy="26.5" r="2" fill="#AD7561" />
      </svg>
    );
  }

  if (kind === "reproductive") {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="#EBD2BF" fillOpacity="0.65" />
        <path
          d="M14.5 16C16 13.5 18 13 20 13C22 13 24 13.5 25.5 16C26.5 18 25 21 22.5 23.5C21.5 24.5 21 26.5 21 28.5C21 29.5 20.5 30 20 30C19.5 30 19 29.5 19 28.5C19 26.5 18.5 24.5 17.5 23.5C15 21 13.5 18 14.5 16Z"
          fill="#AD7561"
          fillOpacity="0.48"
          stroke="#49362F"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M14.5 16C11.5 14 9 14.5 8 16.5" stroke="#AD7561" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M25.5 16C28.5 14 31 14.5 32 16.5" stroke="#AD7561" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="8.5" cy="17.5" r="2" fill="#FFFCF9" stroke="#AD7561" strokeWidth="1.2" />
        <circle cx="31.5" cy="17.5" r="2" fill="#FFFCF9" stroke="#AD7561" strokeWidth="1.2" />
      </svg>
    );
  }

  if (kind === "hormone") {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="#EEE7DF" />
        <path d="M8 25C12 24 15 17 19 14C21.5 12 24 18 26.5 20.5C29 22.5 31 18 33 19" stroke="#AD7561" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M8 27C14 27 19 26 23 23.5C26.5 21 29 15 33 17" stroke="#49362F" strokeOpacity="0.65" strokeWidth="1.6" strokeDasharray="3 3" strokeLinecap="round" fill="none" />
        <circle cx="19" cy="14" r="2.6" fill="#FFFCF9" stroke="#AD7561" strokeWidth="1.5" />
      </svg>
    );
  }

  if (kind === "stages") {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="#F7F4F0" />
        <path d="M20 30V14" stroke="#49362F" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M20 22C14.5 21.5 12 18 12.5 14C16.5 14.5 19.5 17.5 20 22Z" fill="#EBD2BF" stroke="#AD7561" strokeWidth="1.3" />
        <path d="M20 19C25.5 18.5 28 15 27.5 11C23.5 11.5 20.5 14.5 20 19Z" fill="#AD7561" fillOpacity="0.45" stroke="#49362F" strokeWidth="1.3" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#E9D9CC" fillOpacity="0.7" />
      <rect x="10" y="21" width="4.5" height="9" rx="2.2" fill="#EBD2BF" stroke="#AD7561" strokeWidth="1" />
      <rect x="17.5" y="15" width="4.5" height="15" rx="2.2" fill="#AD7561" />
      <rect x="25" y="11" width="4.5" height="19" rx="2.2" fill="#49362F" />
    </svg>
  );
}

const HERO_TRUST_BADGES = [
  { label: "Private & Secure", icon: ShieldCheck },
  { label: "Your WellHer Account", icon: HeartHandshake },
  { label: "Independent Module", icon: Lock },
] as const;

const FEATURE_SPACES = [
  {
    href: "/femtech/calendar",
    title: "Cycle Calendar",
    description:
      "Keep period dates organized in your private cycle calendar.",
    label: "Open Calendar",
    icon: CalendarDays,
    image: "/femtech/spaces/cycle-calendar.svg",
    imageAlt:
      "Minimalist cream desk calendar with warm champagne and terracotta highlights",
    unoptimized: true,
  },
  {
    href: "/femtech/symptoms",
    title: "Symptom Journal",
    description:
      "Record daily experiences and personal notes for your own reference.",
    label: "Start Journaling",
    icon: BookHeart,
    image: "/femtech/spaces/symptom-journal.svg",
    imageAlt:
      "Open cream linen wellness journal with a terracotta ribbon and pen",
    unoptimized: true,
  },
  {
    href: "/femtech/hormones",
    title: "Hormone Awareness",
    description:
      "Learn how cycle phases and hormone signals are generally connected.",
    label: "Learn More",
    icon: Activity,
    image: "/femtech/medical/uterus-ovaries-3d.jpg",
    imageAlt:
      "3D medical illustration of the uterus, fallopian tubes, and ovaries styled in warm Pearl and Terracotta tones",
    imageClass:
      "[filter:sepia(0.28)_saturate(0.76)_contrast(0.99)_brightness(1.05)]",
    unoptimized: true,
  },
  {
    href: "/femtech/insights",
    title: "Monthly Insights",
    description:
      "Review simple summaries of information you have chosen to record.",
    label: "View Insights",
    icon: LineChart,
    image: "/femtech/spaces/monthly-insights-editorial.jpg",
    imageAlt:
      "Serene woman seated peacefully in a sunlit cream-linen room representing calm personal cycle reflection",
    imageClass: "",
    unoptimized: true,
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
    <div className="space-y-10 pb-8 sm:space-y-12">
      {/* Rich Editorial FemTech Hero Banner */}
      <section
        aria-labelledby="cyclher-welcome-title"
        className="relative overflow-hidden rounded-[2rem] border border-[#E5D9CF] bg-gradient-to-br from-[#FFFCF9] via-[#F7F4F0] to-[#E9D9CC] shadow-[0_18px_48px_-24px_rgba(73,54,47,0.22)]"
      >
        {/* Soft luminous ambient depth glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-12 h-64 w-64 rounded-full bg-[#FFFCF9]/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 right-1/3 h-56 w-56 rounded-full bg-[#EBD2BF]/55 blur-3xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-2">
          {/* Left Hero Copy, Headline, Trust Strip & CTAs */}
          <div className="relative z-20 space-y-5 px-6 pt-7 pb-3 sm:px-9 sm:pt-9 lg:col-span-5 lg:py-11 lg:pl-10 lg:pr-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/95 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#49362F] shadow-xs">
              <Flower2
                className="h-3.5 w-3.5 text-[#AD7561]"
                aria-hidden="true"
              />
              WellHer &middot; FemTech
            </div>

            <div className="space-y-2.5">
              <h1
                id="cyclher-welcome-title"
                className="font-display text-3xl font-semibold leading-[1.08] tracking-tight text-[#49362F] sm:text-4xl lg:text-[2.65rem] xl:text-[2.95rem]"
              >
                Your Body. Your Journey.
              </h1>
              <p className="font-display text-lg font-medium italic text-[#AD7561] sm:text-xl">
                Understand &middot; Care &middot; Thrive
              </p>
              <p className="max-w-md text-sm leading-relaxed text-[#49362F]/80 sm:text-[15px]">
                Your dedicated space for menstrual health, hormonal awareness,
                symptom patterns, and every stage of womanhood.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/femtech/hormones#explore-cycle"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#AD7561] px-6 py-2.5 text-sm font-semibold text-[#FFFCF9] shadow-[0_12px_24px_-12px_rgba(73,54,47,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#49362F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#49362F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F4F0]"
              >
                Explore FemTech
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/femtech/calendar"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/95 px-5 py-2.5 text-sm font-semibold text-[#49362F] transition-colors hover:bg-[#EEE7DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
              >
                Open Cycle Calendar
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {HERO_TRUST_BADGES.map((badge) => {
                const Icon = badge.icon;
                return (
                  <span
                    key={badge.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D9CF] bg-[#FFFCF9]/90 px-3 py-1 text-[11px] font-medium text-[#49362F] shadow-xs"
                  >
                    <Icon
                      className="h-3.5 w-3.5 text-[#AD7561]"
                      aria-hidden="true"
                    />
                    {badge.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Right Expansive Editorial Scenic Visual + Floating Circular Medallions */}
          <div className="relative flex flex-col justify-center pb-5 sm:pb-6 lg:col-span-7 lg:min-h-[470px] lg:pb-0">
            <div className="relative aspect-[14/9] w-full overflow-hidden lg:h-full lg:min-h-[470px] lg:aspect-auto">
              <Image
                src="/femtech/hero-femtech-scene.svg"
                alt="Editorial Pearl and Terracotta illustration featuring a serene woman bathed in warm morning light beside a translucent FemTech cycle and hormone balance display, botanical florals, and wellness accents"
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 100vw, 760px"
                className="object-contain object-center"
              />
            </div>

            {/* 5 Floating Circular Illustrations (orbiting on xl+ desktop, clean row on smaller viewports) */}
            <nav
              aria-label="FemTech core pillars"
              className="relative z-20 mt-3 flex flex-wrap items-center justify-center gap-2.5 px-4 sm:px-6 xl:pointer-events-none xl:static xl:mt-0 xl:block xl:px-0"
            >
              {HERO_MEDALLIONS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group pointer-events-auto flex items-center gap-2.5 rounded-full border border-[#FFFCF9] bg-[#FFFCF9]/92 px-3.5 py-2 shadow-[0_14px_28px_-14px_rgba(73,54,47,0.24)] ring-1 ring-[#E5D9CF] backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:ring-[#AD7561] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561] xl:absolute xl:h-[98px] xl:w-[98px] xl:flex-col xl:justify-center xl:gap-1 xl:p-2 xl:text-center ${item.xlPos}`}
                >
                  <HeroMedallionArtwork kind={item.kind} />
                  <span className="text-[11px] font-semibold leading-tight text-[#49362F] xl:text-[10px]">
                    {item.label}
                  </span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </section>

      {/* Your Spaces — 4 Signature Editorial Cards */}
      <section aria-labelledby="cyclher-spaces-title" className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#AD7561]">
              Your Spaces
            </p>
            <h2
              id="cyclher-spaces-title"
              className="mt-1 font-display text-2xl font-semibold text-[#49362F] sm:text-3xl"
            >
              Track what matters. Learn what helps.
            </h2>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#89776D] sm:text-right">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-[#AD7561]"
              aria-hidden="true"
            />
            <span>Your personal records stay secure and private.</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {FEATURE_SPACES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.href}
                href={feature.href}
                className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#E5D9CF] bg-[#FFFCF9] shadow-[0_8px_24px_-14px_rgba(73,54,47,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-[#AD7561] hover:shadow-[0_20px_38px_-18px_rgba(73,54,47,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E5D9CF] bg-[#EEE7DF]">
                  <Image
                    src={feature.image}
                    alt={feature.imageAlt}
                    fill
                    unoptimized={feature.unoptimized}
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className={`object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
                      "imageClass" in feature ? feature.imageClass : ""
                    }`}
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5D9CF] bg-[#EEE7DF] text-[#AD7561]">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-semibold leading-snug text-[#49362F] transition-colors group-hover:text-[#AD7561]">
                        {feature.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#89776D]">
                        {feature.description}
                      </p>
                    </div>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 border-t border-[#E5D9CF] pt-3 text-xs font-semibold text-[#49362F] transition-colors group-hover:text-[#AD7561]">
                    {feature.label}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <p className="text-right text-[11px] text-[#89776D]">
          Hormone Awareness 3D anatomy:{" "}
          <a
            href="https://commons.wikimedia.org/wiki/File:3D_Medical_Animation_Uterus.jpg"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#5C4352] underline decoration-[#C89B96] underline-offset-2 hover:text-[#49362F]"
          >
            Scientific Animations (CC BY-SA 4.0)
          </a>
        </p>
      </section>

      {/* A Little Discovery — Quick Educational Entry Points */}
      <section
        aria-labelledby="cyclher-discovery-title"
        className="overflow-hidden rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] shadow-[0_10px_28px_-16px_rgba(73,54,47,0.14)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-3 bg-gradient-to-br from-[#49362F] to-[#AD7561] p-6 text-[#FFFCF9] sm:p-8 lg:col-span-4">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#FFFCF9]/25 bg-[#FFFCF9]/10">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#EBD2BF]">
              A little discovery
            </p>
            <h2
              id="cyclher-discovery-title"
              className="font-display text-2xl font-semibold leading-tight sm:text-3xl"
            >
              Knowledge that meets you where you are.
            </h2>
            <p className="text-sm leading-relaxed text-[#FFFCF9]/85">
              Short, clear lessons make room for curiosity without turning
              personal health into a score.
            </p>
          </div>
          <div className="grid grid-cols-1 divide-y divide-[#E5D9CF] lg:col-span-8 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {DISCOVERY_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex min-h-36 flex-col justify-between gap-5 p-5 transition-colors hover:bg-[#EEE7DF]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#AD7561] sm:p-6"
                >
                  <div className="space-y-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5D9CF] bg-[#EEE7DF] text-[#AD7561]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#AD7561]">
                        {item.label}
                      </p>
                      <h3 className="font-display text-base font-semibold leading-snug text-[#49362F]">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#49362F] transition-colors group-hover:text-[#AD7561]">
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

      {/* All 7 Life Stages Row */}
      <FemtechLifeStagesPreview />

      <p className="rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF] px-5 py-3.5 text-xs leading-relaxed text-[#89776D]">
        <strong className="text-[#49362F]">Remember:</strong> CyclHer offers
        general education and personal tracking tools. It does not measure
        hormone levels, diagnose conditions, or replace advice from a qualified
        healthcare professional.
      </p>
    </div>
  );
}
