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
  LayoutDashboard,
  LineChart,
  Menu,
  ShieldQuestion,
  Sparkles,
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
            className={`group flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
              active
                ? "border-berry-border bg-berry-soft text-berry-dark shadow-xs"
                : "border-transparent text-ink-muted hover:border-line hover:bg-cream-soft/80 hover:text-ink"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 transition-colors ${
                active ? "text-berry" : "text-ink-soft group-hover:text-berry"
              }`}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1">{item.label}</span>
            {active && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-berry"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-cream">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6 lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-3xl border border-berry-border bg-surface p-4 shadow-card">
              <div className="mb-3 flex items-center gap-3 border-b border-line px-2 pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-berry-border bg-berry-soft text-berry">
                  <Flower2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-base font-semibold text-berry-dark">
                    CyclHer
                  </p>
                  <p className="text-[11px] font-medium text-ink-soft">
                    Your FemTech space
                  </p>
                </div>
              </div>
              {renderNavigation()}
            </div>

            <div className="rounded-3xl border border-sage-border bg-gradient-to-br from-sage-soft/80 to-surface p-4 shadow-card">
              <div className="mb-2 flex items-center gap-2 text-sage-dark">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <p className="text-xs font-semibold">Your body, your pace</p>
              </div>
              <p className="text-xs leading-relaxed text-ink-muted">
                Learn, track, and revisit your health information with care and
                curiosity.
              </p>
              <Link
                href="/femtech/hormones#explore-cycle"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-berry-dark hover:text-berry"
              >
                Begin exploring
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-16 z-30 mb-5 rounded-2xl border border-berry-border bg-cream/95 px-4 py-3 shadow-xs backdrop-blur lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/femtech"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-w-0 items-center gap-2.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-berry-border bg-berry-soft text-berry">
                  <Flower2 className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-display text-sm font-semibold text-berry-dark">
                    CyclHer
                  </span>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-soft">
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
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface text-berry-dark transition-colors hover:bg-berry-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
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
                className="mt-3 border-t border-line pt-3"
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
