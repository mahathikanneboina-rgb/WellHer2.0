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
                ? "border-[#E5D9CF] bg-[#EBD2BF]/65 font-semibold text-[#49362F] shadow-xs"
                : "border-transparent font-medium text-[#89776D] hover:border-[#E5D9CF] hover:bg-[#EEE7DF]/70 hover:text-[#49362F]"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 transition-colors ${
                active
                  ? "text-[#AD7561]"
                  : "text-[#89776D] group-hover:text-[#AD7561]"
              }`}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1">{item.label}</span>
            {active && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#AD7561]"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F4F0] text-[#49362F]">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6 lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] p-4 shadow-[0_12px_32px_-16px_rgba(73,54,47,0.14)]">
              <div className="mb-3 flex items-center gap-3 border-b border-[#E5D9CF] px-2 pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF] text-[#AD7561]">
                  <Flower2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-base font-semibold text-[#49362F]">
                    CyclHer
                  </p>
                  <p className="text-[11px] font-medium text-[#89776D]">
                    Your FemTech space
                  </p>
                </div>
              </div>
              {renderNavigation()}
            </div>

            {/* Warm Pearl & Terracotta Sidebar Accent Card */}
            <div className="relative overflow-hidden rounded-3xl border border-[#E5D9CF] bg-gradient-to-br from-[#EEE7DF] via-[#E9D9CC]/85 to-[#EBD2BF]/75 p-5 shadow-[0_12px_30px_-16px_rgba(73,54,47,0.14)]">
              <svg
                viewBox="0 0 120 90"
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -right-2 h-24 w-28 opacity-45"
              >
                <path
                  d="M25 88C45 64 72 52 118 52V90H25V88Z"
                  fill="#AD7561"
                  fillOpacity="0.22"
                />
                <path
                  d="M78 86C79 62 86 42 102 22"
                  stroke="#AD7561"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M84 54C71 50 64 40 67 30C78 33 84 42 84 54Z"
                  fill="#EBD2BF"
                  stroke="#AD7561"
                  strokeWidth="1.4"
                />
                <path
                  d="M91 40C102 38 110 29 109 19C98 21 91 29 91 40Z"
                  fill="#FFFCF9"
                  stroke="#AD7561"
                  strokeWidth="1.4"
                />
              </svg>

              <div className="relative z-10 space-y-2.5">
                <div className="flex items-center gap-2 text-[#AD7561]">
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#89776D]">
                    Your health, our priority
                  </p>
                </div>
                <p className="font-display text-lg font-semibold leading-snug text-[#49362F]">
                  Your body, your pace.
                </p>
                <p className="text-xs leading-relaxed text-[#89776D]">
                  Learn, track, and revisit your health information with calm
                  clarity.
                </p>
                <Link
                  href="/femtech/hormones#explore-cycle"
                  className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#AD7561] transition-colors hover:text-[#49362F]"
                >
                  Begin exploring
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-16 z-30 mb-5 rounded-2xl border border-[#E5D9CF] bg-[#F7F4F0]/95 px-4 py-3 shadow-xs backdrop-blur lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/femtech"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-w-0 items-center gap-2.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E5D9CF] bg-[#EEE7DF] text-[#AD7561]">
                  <Flower2 className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-display text-sm font-semibold text-[#49362F]">
                    CyclHer
                  </span>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-[#89776D]">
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
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5D9CF] bg-[#FFFCF9] text-[#49362F] transition-colors hover:bg-[#EEE7DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AD7561]"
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
