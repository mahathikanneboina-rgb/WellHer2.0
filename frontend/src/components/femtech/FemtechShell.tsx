"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  Activity,
  ArrowUpRight,
  BookHeart,
  BookOpen,
  CalendarDays,
  Flower2,
  Heart,
  LayoutDashboard,
  LineChart,
  Menu,
  ShieldQuestion,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/femtech", label: "Overview", icon: LayoutDashboard },
  { href: "/femtech/calendar", label: "Cycle Calendar", icon: CalendarDays },
  { href: "/femtech/symptoms", label: "Symptom Journal", icon: BookHeart },
  {
    href: "/femtech/hormones",
    label: "Hormone Awareness",
    icon: Activity,
    activeHashes: ["", "#explore-hormones"],
  },
  { href: "/femtech/insights", label: "Monthly Insights", icon: LineChart },
  {
    href: "/femtech/hormones#explore-cycle",
    label: "Explore & Learn",
    icon: BookOpen,
    activeHashes: ["#explore-cycle"],
  },
  {
    href: "/femtech/life-stages",
    label: "Life Stages",
    icon: Flower2,
  },
  {
    href: "/femtech/hormones#explore-myths",
    label: "Myth vs Fact",
    icon: ShieldQuestion,
    activeHashes: ["#explore-myths"],
  },
] as const;

function subscribeToHashChange(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function getLocationHash() {
  return window.location.hash;
}

function getServerHash() {
  return "";
}

function isNavItemActive(
  href: string,
  activeHashes: readonly string[] | undefined,
  pathname: string,
  currentHash: string
) {
  const route = href.split("#")[0];

  if (activeHashes) {
    return pathname === route && activeHashes.includes(currentHash);
  }

  if (route === "/femtech") {
    return pathname === route;
  }

  const routeMatches = pathname === route || pathname.startsWith(`${route}/`);
  if (!routeMatches) return false;

  const routeHasSectionLinks = NAV_ITEMS.some(
    (item) => item.href.startsWith(`${route}#`)
  );
  return !routeHasSectionLinks || !currentHash;
}

interface FemtechShellProps {
  children: ReactNode;
}

export function FemtechShell({ children }: FemtechShellProps) {
  const pathname = usePathname();
  const currentHash = useSyncExternalStore(
    subscribeToHashChange,
    getLocationHash,
    getServerHash
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [mobileMenuOpen]);

  const renderNavigation = (onNavigate?: () => void) => (
    <nav aria-label="CyclHer navigation" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isNavItemActive(
          item.href,
          "activeHashes" in item ? item.activeHashes : undefined,
          pathname,
          currentHash
        );

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-sm transition-all duration-200 ${
              active
                ? "border-[#ECCFE2] bg-[#F4D9EA] font-semibold text-[#56234C] shadow-xs"
                : "border-transparent font-medium text-[#6B5368] hover:border-[#E5D2E4] hover:bg-[#F7ECF4] hover:text-[#4C1E44]"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 transition-colors ${
                active
                  ? "text-[#6B2D5C]"
                  : "text-[#7A5E77] group-hover:text-[#6B2D5C]"
              }`}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1">{item.label}</span>
            {active && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#6B2D5C]"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-x-clip bg-gradient-to-br from-[#FBF4F9] via-[#F4EBF4] to-[#EDE2F0] text-[#49362F]">
      {/* Soft Light-Purple Decorative Background & Reference Symbols (FemTech Only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Ambient light-purple & blush radial glows */}
        <div className="absolute -left-24 top-16 h-[420px] w-[420px] rounded-full bg-[#E8D0E6]/45 blur-3xl" />
        <div className="absolute -right-20 top-0 h-[380px] w-[460px] rounded-full bg-[#DFC3DE]/40 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-[340px] w-[520px] rounded-full bg-[#EAD6EC]/45 blur-3xl" />

        {/* Top-right flowing mauve-purple silk wave */}
        <svg
          viewBox="0 0 420 220"
          className="absolute right-0 top-12 h-44 w-72 opacity-55 sm:h-52 sm:w-96"
          fill="none"
        >
          <defs>
            <linearGradient id="ftTopWaveA" x1="0" y1="0" x2="420" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E9CEE3" stopOpacity="0.1" />
              <stop offset="55%" stopColor="#C998BC" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#8E567E" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="ftTopWaveB" x1="60" y1="0" x2="420" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F2DFEE" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#B882A8" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path
            d="M420 0H185C232 34 268 78 308 104C348 130 385 118 420 132V0Z"
            fill="url(#ftTopWaveA)"
          />
          <path
            d="M420 0H265C298 46 330 82 372 96C394 103 408 100 420 94V0Z"
            fill="url(#ftTopWaveB)"
          />
          <path
            d="M210 18C262 66 322 108 420 112"
            stroke="#9B638A"
            strokeOpacity="0.32"
            strokeWidth="1.4"
          />
        </svg>

        {/* Bottom-left woman silhouette profile, silk wave & open heart motif */}
        <svg
          viewBox="0 0 360 320"
          className="absolute bottom-0 left-0 h-56 w-64 opacity-70 sm:h-72 sm:w-80 lg:h-80 lg:w-[340px]"
          fill="none"
        >
          <defs>
            <linearGradient id="ftSilkWave" x1="0" y1="180" x2="360" y2="320" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D7B2CF" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#E9CEE3" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F3E6F2" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="ftHairGrad" x1="15" y1="115" x2="150" y2="310" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#84496E" stopOpacity="0.72" />
              <stop offset="52%" stopColor="#B87FA3" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#E3C4DA" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id="ftSkinGrad" x1="90" y1="130" x2="165" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F7EBF4" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#E8D1E3" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Soft bottom silk ribbon */}
          <path
            d="M0 245C56 218 118 228 176 262C232 294 292 278 360 250V320H0V245Z"
            fill="url(#ftSilkWave)"
          />
          <path
            d="M0 276C72 252 138 264 202 296C252 318 308 310 360 296V320H0V276Z"
            fill="#C998BC"
            fillOpacity="0.22"
          />

          {/* Flowing hair sweep */}
          <path
            d="M0 258C18 226 30 184 54 150C74 122 104 106 128 112C146 116 154 134 150 156C136 146 118 148 106 164C92 182 96 208 114 232C122 242 128 258 124 278C92 288 46 296 0 298V258Z"
            fill="url(#ftHairGrad)"
          />

          {/* Serene woman side-profile face & neck */}
          <path
            d="M112 162C122 146 138 140 148 148C156 155 158 168 156 178C162 186 165 192 160 198C156 202 152 204 153 208C154 212 152 217 148 222C144 226 138 232 136 244C135 256 140 276 148 296L96 306C106 278 108 252 104 228C99 198 102 178 112 162Z"
            fill="url(#ftSkinGrad)"
          />
          <path
            d="M148 148C156 155 158 168 156 178C162 186 165 192 160 198C156 202 152 204 153 208C154 212 152 217 148 222C144 226 138 232 136 244C135 256 140 276 148 296"
            stroke="#84496E"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Closed serene eyelash curve */}
          <path
            d="M138 179C143 182 147 182 151 179"
            stroke="#84496E"
            strokeOpacity="0.42"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Fine hair flow lines */}
          <path
            d="M108 128C72 136 46 172 28 220"
            stroke="#FBF4F9"
            strokeOpacity="0.42"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M120 138C86 152 62 188 46 236"
            stroke="#FBF4F9"
            strokeOpacity="0.3"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Delicate floating outline heart beside profile */}
          <path
            d="M206 208C206 208 188 196 188 184C188 177.5 193 173 199 173C202.5 173 205 175 206 177.5C207 175 209.5 173 213 173C219 173 224 177.5 224 184C224 196 206 208 206 208Z"
            stroke="#9B5E86"
            strokeOpacity="0.52"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Subtle mid-right floating lilac circle rings */}
        <svg
          viewBox="0 0 180 180"
          className="absolute bottom-24 right-8 h-36 w-36 opacity-35"
          fill="none"
        >
          <circle cx="90" cy="90" r="68" stroke="#A8749A" strokeWidth="1.2" />
          <circle cx="90" cy="90" r="46" stroke="#C79CBD" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="90" cy="90" r="18" fill="#E3C8DE" fillOpacity="0.45" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6 lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-3xl border border-[#E7D3E6] bg-[#FFFDFE]/95 p-4 shadow-[0_14px_34px_-18px_rgba(76,30,68,0.16)] backdrop-blur-xs">
              <div className="mb-3 flex items-center gap-3 border-b border-[#EFE0EE] px-2 pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E7CFE4] bg-[#F6E1F0] text-[#6B2D5C]">
                  <Flower2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-base font-semibold text-[#4C1E44]">
                    CyclHer
                  </p>
                  <p className="text-[11px] font-medium text-[#7A5E77]">
                    Your FemTech space
                  </p>
                </div>
              </div>
              {renderNavigation()}
            </div>

            {/* Soft Light-Purple Sidebar Accent Card matching Reference */}
            <div className="relative overflow-hidden rounded-3xl border border-[#E9D1E6] bg-gradient-to-br from-[#FDF1F8] via-[#F6E3F1] to-[#EED5EA] p-5 shadow-[0_12px_30px_-16px_rgba(107,45,92,0.16)]">
              <svg
                viewBox="0 0 120 90"
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -right-2 h-24 w-28 opacity-45"
              >
                <path
                  d="M25 88C45 64 72 52 118 52V90H25V88Z"
                  fill="#B87AA4"
                  fillOpacity="0.28"
                />
                <path
                  d="M78 86C79 62 86 42 102 22"
                  stroke="#7D416E"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M84 54C71 50 64 40 67 30C78 33 84 42 84 54Z"
                  fill="#F3DCEB"
                  stroke="#9C5B8B"
                  strokeWidth="1.4"
                />
                <path
                  d="M91 40C102 38 110 29 109 19C98 21 91 29 91 40Z"
                  fill="#FFFDFE"
                  stroke="#9C5B8B"
                  strokeWidth="1.4"
                />
              </svg>

              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2 text-[#6B2D5C]">
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  <p className="text-xs font-semibold text-[#56234C]">
                    Your body, your pace.
                  </p>
                </div>
                <p className="text-xs leading-relaxed text-[#6B5368]">
                  Learn, track, and revisit your health information with care
                  and curiosity.
                </p>
                <Link
                  href="/femtech/hormones#explore-cycle"
                  className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#56234C] transition-colors hover:text-[#6B2D5C]"
                >
                  Begin exploring
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#8D497C]" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-16 z-30 mb-5 rounded-2xl border border-[#E6D6E4] bg-[#F7EFF7]/95 px-4 py-3 shadow-xs backdrop-blur lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/femtech"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-w-0 items-center gap-2.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E7CFE4] bg-[#F6E1F0] text-[#6B2D5C]">
                  <Flower2 className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-display text-sm font-semibold text-[#4C1E44]">
                    CyclHer
                  </span>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-[#7A5E77]">
                    FemTech
                  </span>
                </span>
              </Link>
              <button
                ref={mobileMenuButtonRef}
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label={
                  mobileMenuOpen ? "Close CyclHer menu" : "Open CyclHer menu"
                }
                aria-expanded={mobileMenuOpen}
                aria-controls="femtech-mobile-navigation"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7D3E6] bg-[#FFFDFE] text-[#4C1E44] transition-colors hover:bg-[#F4D9EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B2D5C]"
              >
                {mobileMenuOpen ? (
                  <X className="h-4.5 w-4.5" aria-hidden="true" />
                ) : (
                  <Menu className="h-4.5 w-4.5" aria-hidden="true" />
                )}
              </button>
            </div>
            {mobileMenuOpen && (
              <div
                id="femtech-mobile-navigation"
                className="mt-3 border-t border-[#E5D9CF] pt-3"
              >
                {renderNavigation(() => setMobileMenuOpen(false))}
              </div>
            )}
          </header>

          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
