"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  BarChart3,
  Bell,
  BookHeart,
  BookOpen,
  Brain,
  ChevronDown,
  Flower2,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquareHeart,
  Moon,
  Search,
  SmilePlus,
  Sparkles,
  User,
  Wind,
  X,
} from "lucide-react";
import {
  MENTAL_WELLBEING_SEARCH_ITEMS,
  REMINDER_SUGGESTIONS,
} from "@/lib/mentalwellbeing/constants";

interface MentalWellbeingShellProps {
  children: ReactNode;
  userName?: string;
  userEmail?: string;
}

const SIDEBAR_ITEMS = [
  { href: "/mentalwellbeing", label: "Overview", icon: LayoutGrid, exact: true },
  {
    href: "/mentalwellbeing/check-in",
    label: "HERMind Check-In",
    icon: SmilePlus,
    exact: false,
  },
  {
    href: "/mentalwellbeing/practices",
    label: "Mindful Moments",
    icon: Flower2,
    exact: false,
  },
  {
    href: "/mentalwellbeing/life-stage",
    label: "Life-Stage Guide",
    icon: Brain,
    exact: false,
  },
  {
    href: "/mentalwellbeing/sleep",
    label: "Sleep Tracker",
    icon: Moon,
    exact: false,
  },
  {
    href: "/mentalwellbeing/stress",
    label: "Stress Monitor",
    icon: Wind,
    exact: false,
  },
  {
    href: "/mentalwellbeing/insights",
    label: "Wellness Insights",
    icon: BarChart3,
    exact: false,
  },
  {
    href: "/mentalwellbeing/journal",
    label: "Private Journal",
    icon: BookHeart,
    exact: false,
  },
  {
    href: "/mentalwellbeing/assistant",
    label: "AI Assistant",
    icon: MessageSquareHeart,
    exact: false,
  },
  {
    href: "/mentalwellbeing/resources",
    label: "Resources & Safety",
    icon: BookOpen,
    exact: false,
  },
] as const;

export function MentalWellbeingShell({
  children,
  userName,
  userEmail,
}: MentalWellbeingShellProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const remindersRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const displayName =
    userName?.trim() || session?.user?.name?.trim() || "Member";
  const displayEmail = userEmail?.trim() || session?.user?.email?.trim() || "";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MENTAL_WELLBEING_SEARCH_ITEMS.slice(0, 5);
    return MENTAL_WELLBEING_SEARCH_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchWrapRef.current && !searchWrapRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (remindersRef.current && !remindersRef.current.contains(target)) {
        setRemindersOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setRemindersOpen(false);
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSignOut = async () => {
    setProfileMenuOpen(false);
    await signOut({ callbackUrl: "/" });
  };

  const renderSidebarNav = (onNavigate?: () => void) => (
    <nav aria-label="Mental Wellbeing navigation" className="space-y-1">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all ${
              isActive
                ? "bg-[#FCEAF3] border border-[#F0C8DC] text-[#A24174] shadow-xs"
                : "border border-transparent text-[#5A3F61] hover:bg-[#FDF4F8] hover:text-[#3E2245]"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${
                isActive ? "text-[#C45C92]" : "text-[#8B638F]"
              }`}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full bg-gradient-to-br from-[#FDF0F6] via-[#FFF9F7] to-[#F5EEFA]">
      <div className="mx-auto max-w-[1440px] flex flex-col lg:flex-row gap-6 lg:px-6 lg:py-6">
        {/* Desktop Left Sidebar — Mental Wellbeing features only */}
        <aside className="hidden lg:block lg:w-64 shrink-0">
          <div className="sticky top-24 rounded-3xl border border-[#F0D8E4] bg-white p-4 shadow-[0_6px_24px_-12px_rgba(130,48,98,0.14)] space-y-4">
            <div className="px-3 pb-3 border-b border-[#F3E2EC]">
              <p className="text-sm font-semibold text-[#A24174]">
                Mental Wellbeing
              </p>
              <p className="text-xs text-[#8B6D8E] mt-0.5">
                Gentle emotional &amp; mind care
              </p>
            </div>

            {renderSidebarNav()}

            <div className="rounded-2xl border border-[#EFD6E3] bg-gradient-to-br from-[#FBE8F1] to-[#F4EAF9] p-3.5 text-center space-y-1">
              <span className="mx-auto h-7 w-7 rounded-full bg-white/85 border border-[#EBD2E0] flex items-center justify-center text-[#C46690]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold text-[#4B2A52]">
                Your Mind, Our Priority
              </p>
              <p className="text-[11px] text-[#7A5E81] leading-relaxed">
                Private, gentle tracking built for your own pace.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Workspace Area */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Bar */}
          <header className="sticky top-16 z-30 border-b border-[#F0D8E4] bg-[#FFF8FB]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="flex items-center justify-between gap-3">
              {/* Mobile menu button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label="Toggle Mental Wellbeing menu"
                aria-expanded={mobileMenuOpen}
                className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EBD4E1] bg-white text-[#4B2A52] hover:bg-[#FCECF3] transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>

              {/* Search field */}
              <div ref={searchWrapRef} className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7EA0]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search for mental wellness tips, yoga, sleep..."
                  aria-label="Search mental wellness information"
                  className="w-full rounded-full border border-[#EBD5E2] bg-white py-2 pl-10 pr-4 text-sm text-[#3E2245] placeholder:text-[#9D85A2] focus:border-[#CC88B0] focus:outline-none focus:ring-2 focus:ring-[#EBC8DA]/60 transition"
                />

                {searchOpen && (
                  <div
                    role="listbox"
                    aria-label="Mental wellness search results"
                    className="absolute left-0 right-0 mt-2 rounded-2xl border border-[#ECD6E2] bg-white p-2 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-40 max-h-80 overflow-y-auto"
                  >
                    {searchResults.length === 0 ? (
                      <p className="px-3 py-4 text-xs text-center text-[#7E6684]">
                        No matching Mental Wellbeing topics found.
                      </p>
                    ) : (
                      searchResults.map((item) => (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="block rounded-xl px-3 py-2.5 hover:bg-[#FCEFF5] transition-colors"
                        >
                          <p className="text-sm font-medium text-[#3E2245]">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#796080] mt-0.5">
                            {item.summary}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Right controls: reminders bell + profile dropdown */}
              <div className="flex items-center gap-2.5 shrink-0">
                <div ref={remindersRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setRemindersOpen((open) => !open);
                      setProfileMenuOpen(false);
                    }}
                    aria-label="View wellness reminders"
                    aria-expanded={remindersOpen}
                    className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EBD5E2] bg-white text-[#5A3463] hover:bg-[#FCEEF4] transition-colors cursor-pointer"
                  >
                    <Bell className="h-4.5 w-4.5" aria-hidden="true" />
                    <span
                      aria-hidden="true"
                      className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#D96D9A] px-1 text-[10px] font-semibold text-white"
                    >
                      {REMINDER_SUGGESTIONS.length}
                    </span>
                  </button>

                  {remindersOpen && (
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#ECD6E2] bg-white p-3 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-40 space-y-2">
                      <div className="flex items-center justify-between px-1 pb-1.5 border-b border-[#F3E2EC]">
                        <p className="text-xs font-semibold text-[#3E2245]">
                          Gentle Reminders
                        </p>
                        <span className="text-[11px] text-[#8A6D90]">
                          Suggested
                        </span>
                      </div>
                      {REMINDER_SUGGESTIONS.map((reminder) => (
                        <Link
                          key={reminder.id}
                          href={reminder.href}
                          onClick={() => setRemindersOpen(false)}
                          className="block rounded-xl px-2.5 py-2 hover:bg-[#FCEFF5] transition-colors"
                        >
                          <p className="text-xs font-semibold text-[#3E2245]">
                            {reminder.title}
                          </p>
                          <p className="text-[11px] text-[#7E6484]">
                            {reminder.cadence}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div ref={profileRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen((open) => !open);
                      setRemindersOpen(false);
                    }}
                    aria-expanded={profileMenuOpen}
                    aria-label="Open profile menu"
                    className="inline-flex items-center gap-2 rounded-full border border-[#EBD5E2] bg-white py-1 pl-1 pr-3 hover:bg-[#FCEEF4] transition-colors cursor-pointer"
                  >
                    <span className="h-8 w-8 rounded-full bg-gradient-to-br from-[#F4B9D2] to-[#C8A4DD] text-xs font-semibold text-white flex items-center justify-center">
                      {initials || "W"}
                    </span>
                    <span className="hidden sm:inline max-w-[110px] truncate text-sm font-medium text-[#3E2245]">
                      {displayName}
                    </span>
                    <ChevronDown
                      className="h-3.5 w-3.5 text-[#8A6D90]"
                      aria-hidden="true"
                    />
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#ECD6E2] bg-white p-2 shadow-[0_18px_36px_-16px_rgba(75,42,82,0.22)] z-40">
                      <div className="px-3 py-2 border-b border-[#F3E2EC] mb-1">
                        <p className="text-sm font-semibold text-[#3E2245] truncate">
                          {displayName}
                        </p>
                        {displayEmail && (
                          <p className="text-xs text-[#8A6D90] truncate">
                            {displayEmail}
                          </p>
                        )}
                      </div>
                      <Link
                        href="/complete-profile"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#4B2A52] hover:bg-[#FCEFF5] transition-colors"
                      >
                        <User className="h-3.5 w-3.5 text-[#9A68B0]" />
                        Profile &amp; Privacy Consent
                      </Link>
                      <Link
                        href="/mentalwellbeing/resources"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#4B2A52] hover:bg-[#FCEFF5] transition-colors"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#9A68B0]" />
                        Resources &amp; Safety
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#A44267] hover:bg-[#FDEBF1] transition-colors cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile drawer navigation */}
            {mobileMenuOpen && (
              <div className="lg:hidden mt-3 pt-3 border-t border-[#F0D8E4]">
                {renderSidebarNav(() => setMobileMenuOpen(false))}
              </div>
            )}
          </header>

          {/* Main page content */}
          <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
