import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Flower2,
  LineChart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FemtechLifeStagesPreview } from "./FemtechLifeStagesWorkspace";

const SPACE_CARDS = [
  {
    number: "01",
    href: "/femtech/calendar",
    title: "Cycle Calendar",
    description:
      "Keep period dates organized in your private cycle calendar.",
    cta: "Open calendar",
    icon: CalendarDays,
    image: "/femtech/spaces/cycle-calendar.svg",
    imageAlt: "Minimalist desk calendar highlighting cycle tracking dates",
    imageClass:
      "[filter:hue-rotate(-26deg)_saturate(0.95)_brightness(1.03)]",
    unoptimized: true,
  },
  {
    number: "02",
    href: "/femtech/symptoms",
    title: "Symptom Journal",
    description:
      "Record daily experiences and personal notes for your own reference.",
    cta: "Open journal",
    icon: CheckSquare,
    image: "/femtech/spaces/symptom-journal.svg",
    imageAlt: "Open wellness journal for recording daily experiences",
    imageClass:
      "[filter:hue-rotate(-24deg)_saturate(0.92)_brightness(1.03)]",
    unoptimized: true,
  },
  {
    number: "03",
    href: "/femtech/hormones",
    title: "Hormone Awareness",
    description:
      "Learn how cycle phases and hormone signals are generally connected.",
    cta: "Meet your hormones",
    icon: Activity,
    image: "/femtech/medical/uterus-ovaries-3d.jpg",
    imageAlt:
      "3D medical illustration of the uterus, fallopian tubes, and ovaries styled in soft plum and lilac tones",
    imageClass:
      "[filter:sepia(0.18)_hue-rotate(280deg)_saturate(0.75)_brightness(1.04)]",
    unoptimized: true,
  },
  {
    number: "04",
    href: "/femtech/insights",
    title: "Monthly Insights",
    description:
      "Review calm visual summaries of the cycle and symptom notes you save.",
    cta: "View insights",
    icon: LineChart,
    image: "/femtech/spaces/monthly-insights-editorial.jpg",
    imageAlt:
      "Calm woman reflecting peacefully representing personal monthly wellness insights",
    imageClass:
      "[filter:sepia(0.08)_hue-rotate(285deg)_saturate(0.85)_brightness(1.02)]",
    unoptimized: true,
  },
  {
    number: "05",
    href: "/femtech/hormones#explore-cycle",
    title: "Explore & Learn",
    description:
      "Interactive cycle phases, audio narration, myth checks, and a quick quiz.",
    cta: "Start exploring",
    icon: BookOpen,
    image: "/femtech/medical/endometrium-cycle-ong2026.jpg",
    imageAlt:
      "Scientific illustration of endometrial lining changes across menstrual cycle phases",
    imageClass: "bg-[#FFFDFE] object-contain p-1",
    unoptimized: true,
  },
  {
    number: "06",
    href: "/femtech/life-stages",
    title: "Life Stages",
    description:
      "Supportive, age-aware health education from childhood through menopause.",
    cta: "Explore stages",
    icon: Flower2,
    image: "/femtech/life-stages/reproductive-years.jpg",
    imageAlt: "Portrait representing the WellHer seven life stages guide",
    imageClass:
      "object-top [filter:sepia(0.08)_hue-rotate(285deg)_saturate(0.85)_brightness(1.02)]",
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
    <div className="space-y-9 pb-8 sm:space-y-11">
      {/* Calm Side-by-Side FemTech Hero Banner matching Mental Wellbeing layout */}
      <section
        aria-labelledby="femtech-hero-title"
        className="overflow-hidden rounded-[2rem] border border-[#E7D3E6] bg-gradient-to-br from-[#FAF2F9] via-[#F4E7F5] to-[#ECDDF0] p-6 shadow-[0_16px_40px_-22px_rgba(76,30,68,0.2)] sm:p-8 lg:p-10"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.95fr)] lg:gap-10">
          {/* Left Content */}
          <div className="space-y-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E7D3E6] bg-[#FFFDFE]/92 px-3.5 py-1.5 text-xs font-medium text-[#6B5368] shadow-xs">
              <Sparkles
                className="h-3.5 w-3.5 text-[#8A4A7B]"
                aria-hidden="true"
              />
              Welcome to CyclHer
            </span>

            <div className="space-y-2">
              <h1
                id="femtech-hero-title"
                className="flex items-center gap-3 font-display text-4xl font-semibold tracking-tight text-[#4C1E44] sm:text-5xl"
              >
                <span>FemTech</span>
                <span aria-hidden="true" className="text-3xl sm:text-4xl">
                  🌸
                </span>
              </h1>
              <p className="font-display text-lg font-semibold text-[#5C3156] sm:text-xl">
                Your body. Your understanding.
              </p>
            </div>

            <p className="max-w-xl text-sm leading-relaxed text-[#6B5368] sm:text-[15px]">
              Explore your menstrual health, hormonal balance, daily symptoms,
              and every stage of womanhood with calm clarity and private
              personal tracking.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {["Track", "Understand", "Care"].map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center rounded-full border border-[#E5CFE3] bg-[#FFFDFE]/88 px-3.5 py-1 text-xs font-medium text-[#6B5368]"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Right Framed Asana & Cycle Wellness Illustration (cropped cleanly without side text or bottom button) */}
          <div className="relative aspect-[6/5] w-full max-w-[440px] justify-self-center overflow-hidden rounded-[1.5rem] border border-[#E9D4E7] bg-[#FBF2F8] shadow-[0_14px_32px_-16px_rgba(76,30,68,0.22)] lg:justify-self-end">
            <Image
              src="/femtech/femtech-hero-banner.jpg"
              alt="Woman in a calm yoga posture beside a My Cycle display and Cycle Tracker, Reproductive Health, Hormone Insights, Menstrual Wellness, and Wellness & Care symbols"
              fill
              unoptimized
              priority
              sizes="(max-width: 1024px) 100vw, 440px"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* YOUR SPACES — Numbered 3×2 Editorial Card Grid Matching Reference */}
      <section aria-labelledby="cyclher-spaces-title" className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A4A7B]">
              Your Spaces
            </p>
            <h2
              id="cyclher-spaces-title"
              className="mt-1 font-display text-2xl font-semibold text-[#4C1E44] sm:text-3xl"
            >
              Track what matters. Learn what helps.
            </h2>
          </div>
          <p className="inline-flex items-center gap-2 text-xs font-medium text-[#6B5368] sm:text-right">
            <span className="hidden h-px w-8 bg-[#DFC5DC] sm:inline-block" aria-hidden="true" />
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-[#6B2D5C]"
              aria-hidden="true"
            />
            <span>Your personal records stay separate from general educational content.</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {SPACE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group relative flex min-h-[188px] overflow-hidden rounded-[1.5rem] border border-[#E7D3E6] bg-[#FFFDFE] shadow-[0_10px_26px_-16px_rgba(76,30,68,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B87EA8] hover:shadow-[0_20px_38px_-18px_rgba(76,30,68,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B2D5C]"
              >
                {/* Left Content */}
                <div className="relative z-10 flex w-[58%] flex-col justify-between p-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#ECD2E6] bg-[#F6E1F0] text-[#5D2452]">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-[#8A6D86]">
                        {card.number}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-semibold leading-snug text-[#4C1E44] transition-colors group-hover:text-[#6B2D5C]">
                        {card.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#6B5368]">
                        {card.description}
                      </p>
                    </div>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#56234C] transition-colors group-hover:text-[#8D497C]">
                    {card.cta}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>

                {/* Right Blended Visual Panel */}
                <div className="relative w-[42%] overflow-hidden bg-[#F7EAF4]">
                  <Image
                    src={card.image}
                    alt={card.imageAlt}
                    fill
                    unoptimized={card.unoptimized}
                    sizes="(max-width: 768px) 45vw, (max-width: 1280px) 25vw, 18vw"
                    className={`object-cover transition-transform duration-700 group-hover:scale-105 ${card.imageClass}`}
                  />
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#FFFDFE] to-transparent" />
                </div>
              </Link>
            );
          })}
        </div>

        <p className="text-right text-[11px] text-[#7A5E77]">
          Hormone Awareness 3D anatomy:{" "}
          <a
            href="https://commons.wikimedia.org/wiki/File:3D_Medical_Animation_Uterus.jpg"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#56234C] underline decoration-[#C996BC] underline-offset-2 hover:text-[#4C1E44]"
          >
            Scientific Animations (CC BY-SA 4.0)
          </a>{" "}
          · Cellular lining view:{" "}
          <a
            href="https://commons.wikimedia.org/wiki/File:Uterus_across_menstrual_cycle_stages_illustration_-_Ong_et_al_2026_-_Figure_6.jpg"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#56234C] underline decoration-[#C996BC] underline-offset-2 hover:text-[#4C1E44]"
          >
            Ong et al., 2026 (CC BY 4.0)
          </a>
        </p>
      </section>

      {/* A Little Discovery — Quick Educational Entry Points */}
      <section
        aria-labelledby="cyclher-discovery-title"
        className="overflow-hidden rounded-[2rem] border border-[#E7D3E6] bg-[#FFFDFE] shadow-[0_12px_30px_-18px_rgba(76,30,68,0.16)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-3 bg-gradient-to-br from-[#56234C] via-[#6B2D5C] to-[#9B5486] p-6 text-white sm:p-8 lg:col-span-4">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/25 bg-white/10">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F4D3EA]">
              A little discovery
            </p>
            <h2
              id="cyclher-discovery-title"
              className="font-display text-2xl font-semibold leading-tight sm:text-3xl"
            >
              Knowledge that meets you where you are.
            </h2>
            <p className="text-sm leading-relaxed text-white/85">
              Short, clear lessons make room for curiosity without turning
              personal health into a score.
            </p>
          </div>
          <div className="grid grid-cols-1 divide-y divide-[#EFE0EE] lg:col-span-8 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {DISCOVERY_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex min-h-36 flex-col justify-between gap-5 p-5 transition-colors hover:bg-[#FAF0F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#6B2D5C] sm:p-6"
                >
                  <div className="space-y-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ECD2E6] bg-[#F6E1F0] text-[#6B2D5C]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8D497C]">
                        {item.label}
                      </p>
                      <h3 className="font-display text-base font-semibold leading-snug text-[#4C1E44]">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#56234C] transition-colors group-hover:text-[#8D497C]">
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

      <p className="rounded-2xl border border-[#E7D3E6] bg-[#F6EBF4] px-5 py-3.5 text-xs leading-relaxed text-[#6B5368]">
        <strong className="text-[#4C1E44]">Remember:</strong> CyclHer offers
        general education and personal tracking tools. It does not measure
        hormone levels, diagnose conditions, or replace advice from a qualified
        healthcare professional.
      </p>
    </div>
  );
}
