"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight } from "lucide-react";

export function ClosingCtaActions() {
  const { status } = useSession();

  if (status === "loading" || status === "authenticated") {
    return null;
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
      <Link
        href="/signup"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-gradient-to-r from-berry to-berry-dark px-8 py-3.5 text-sm font-semibold text-white shadow-soft transition-transform duration-200 hover:-translate-y-0.5"
      >
        Sign up free
        <ArrowRight className="h-4 w-4" />
      </Link>
      <Link
        href="/login"
        className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] rounded-full border border-line-strong bg-surface px-8 py-3.5 text-sm font-semibold text-ink hover:bg-berry-soft transition-colors"
      >
        Log in
      </Link>
    </div>
  );
}
