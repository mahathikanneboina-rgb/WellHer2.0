"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Menu, X, User, LogOut, Search, Bell } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import {
  MENTAL_WELLBEING_SEARCH_ITEMS,
  REMINDER_SUGGESTIONS,
} from "@/lib/mentalwellbeing/constants";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/nutritech", label: "NutriTech" },
  { href: "/femtech", label: "FemTech" },
  { href: "/mentalwellbeing", label: "Mental Wellbeing" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const searchResults = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    if (!query) return MENTAL_WELLBEING_SEARCH_ITEMS.slice(0, 5);
    return MENTAL_WELLBEING_SEARCH_ITEMS.filter((item) =>
      `${item.title} ${item.summary} ${item.category}`
        .toLowerCase()
        .includes(query)
    ).slice(0, 6);
  }, [globalSearch]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const user = session?.user;
  const isLoading = status === "loading";

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-cream/90 backdrop-blur-lg border-b border-line shadow-[0_2px_20px_-10px_rgba(130,48,98,0.12)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 min-h-[64px] sm:min-h-[68px] flex items-center justify-between gap-3 py-2">
        <div className="shrink-0">
          <BrandLogo />
        </div>

        {/* Desktop navigation (shown from lg/1024px+ to prevent tablet wrapping) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 rounded-full bg-surface/85 border border-line p-1 shadow-xs"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 xl:px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-berry to-berry-dark text-white shadow-sm"
                    : "text-ink-muted hover:text-ink hover:bg-berry-soft/70"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div
          ref={searchRef}
          className="relative hidden xl:block w-[280px] 2xl:w-[320px]"
        >
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7EA0]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={globalSearch}
            onFocus={() => setSearchOpen(true)}
            onChange={(event) => {
              setGlobalSearch(event.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search WellHer wellness..."
            aria-label="Search WellHer wellness"
            className="w-full rounded-full border border-[#EBD5E2] bg-white py-2 pl-10 pr-4 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#CC88B0] focus:outline-none focus:ring-2 focus:ring-[#EBC8DA]/60 transition"
          />
          {searchOpen && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-[#ECD6E2] bg-white p-2 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-50 max-h-80 overflow-y-auto">
              {searchResults.length === 0 ? (
                <p className="px-3 py-4 text-xs text-center text-[#7E6684]">
                  No matching WellHer topics found.
                </p>
              ) : (
                searchResults.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      setGlobalSearch("");
                      setSearchOpen(false);
                    }}
                    className="block rounded-xl px-3 py-2.5 hover:bg-[#FCEFF5] transition-colors"
                  >
                    <p className="text-sm font-medium text-[#3E2245]">{item.title}</p>
                    <p className="mt-0.5 text-xs text-[#796080]">{item.summary}</p>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>

        {/* Desktop auth actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 min-w-[168px] justify-end">
          <div ref={notificationsRef} className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen((open) => !open)}
              aria-label="View wellness notifications"
              aria-expanded={notificationsOpen}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-muted hover:bg-berry-soft transition-colors cursor-pointer"
            >
              <Bell className="h-4.5 w-4.5" aria-hidden="true" />
              <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#D96D9A] px-1 text-[10px] font-semibold text-white">
                {REMINDER_SUGGESTIONS.length}
              </span>
            </button>
            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line-strong bg-white p-3 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-50 space-y-2">
                <div className="flex items-center justify-between px-1 pb-1.5 border-b border-[#F3E2EC]">
                  <p className="text-xs font-semibold text-ink">Gentle Reminders</p>
                  <span className="text-[11px] text-ink-muted">Suggested</span>
                </div>
                {REMINDER_SUGGESTIONS.map((reminder) => (
                  <Link
                    key={reminder.id}
                    href={reminder.href}
                    onClick={() => setNotificationsOpen(false)}
                    className="block rounded-xl px-2.5 py-2 hover:bg-berry-soft transition-colors"
                  >
                    <p className="text-xs font-semibold text-ink">{reminder.title}</p>
                    <p className="text-[11px] text-ink-muted">{reminder.cadence}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
          {isLoading ? (
            <div
              aria-hidden="true"
              className="h-9 w-28 rounded-full bg-berry-soft animate-pulse"
            />
          ) : user ? (
            <>
              <Link
                href="/complete-profile"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap text-ink bg-surface border border-line-strong hover:bg-berry-soft transition-colors"
              >
                <User className="h-4 w-4 text-berry shrink-0" />
                <span className="max-w-[110px] truncate">
                  {user.name || "Profile"}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap text-berry-dark hover:bg-berry-soft transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap text-ink hover:bg-berry-soft/80 transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap text-white bg-gradient-to-r from-berry to-berry-dark hover:opacity-95 shadow-card transition-all duration-200 hover:-translate-y-0.5"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Tablet & Mobile compact quick action + menu toggle */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          {!isLoading && !user && (
            <Link
              href="/signup"
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap text-white bg-gradient-to-r from-berry to-berry-dark shadow-xs"
            >
              Sign up
            </Link>
          )}
          <button
            type="button"
            className="inline-flex items-center justify-center h-11 w-11 rounded-full border border-line-strong bg-surface text-ink hover:bg-berry-soft transition-colors cursor-pointer"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-line bg-cream/98 backdrop-blur-lg px-4 sm:px-6 pt-3 pb-5 max-h-[calc(100dvh-68px)] overflow-y-auto shadow-soft animate-fade-up"
        >
          <div className="mx-auto max-w-2xl space-y-1.5">
            <div className="relative mb-3">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7EA0]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(event) => setGlobalSearch(event.target.value)}
                placeholder="Search WellHer wellness..."
                aria-label="Search WellHer wellness"
                className="w-full rounded-full border border-[#EBD5E2] bg-white py-2.5 pl-10 pr-4 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#CC88B0] focus:outline-none focus:ring-2 focus:ring-[#EBC8DA]/60"
              />
              {globalSearch.trim() && (
                <div className="mt-2 rounded-2xl border border-[#ECD6E2] bg-white p-2">
                  {searchResults.slice(0, 5).map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => {
                        setGlobalSearch("");
                        setMobileOpen(false);
                      }}
                      className="block rounded-xl px-3 py-2.5 hover:bg-[#FCEFF5]"
                    >
                      <p className="text-sm font-medium text-[#3E2245]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[#796080]">{item.summary}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-gradient-to-r from-berry to-berry-dark text-white"
                      : "text-ink-muted hover:bg-berry-soft/80 hover:text-ink"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-3 mt-2 border-t border-line flex flex-col gap-2">
              {user ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Link
                    href="/complete-profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium bg-surface border border-line-strong text-ink"
                  >
                    <User className="h-4 w-4 text-berry" />
                    <span className="truncate">
                      Profile ({user.name || "Account"})
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium bg-berry-soft text-berry-dark cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium border border-line-strong bg-surface text-ink"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-berry to-berry-dark text-white"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
