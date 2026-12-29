"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  NutritionUnifiedSidebar,
  NUTRIHER_FEATURES,
} from "@/components/nutritech/NutritionUnifiedSidebar";

export { NUTRIHER_FEATURES };

interface NutriHerShellProps {
  children: ReactNode;
  isPreview?: boolean;
}

export function NutriHerShell({ children, isPreview = false }: NutriHerShellProps) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-6 py-5 sm:py-6">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-5 items-start">
        <NutritionUnifiedSidebar />

        <div className="flex-1 min-w-0 w-full space-y-5">
          {isPreview && (
            <div className="rounded-3xl border border-sage-border bg-sage-soft/80 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-ink">
              <p className="leading-relaxed">
                <span className="font-semibold text-sage-dark">Preview mode:</span>{" "}
                Exploring NutriHer without signing in. All API routes remain
                protected—log in to save check-ins, plans, and view live gaps.
              </p>
              <Link
                href="/login?callbackUrl=/nutriher"
                className="inline-flex items-center justify-center min-h-[38px] rounded-full bg-sage px-4 text-xs font-semibold text-white hover:bg-sage-dark transition-colors shrink-0"
              >
                Log in to save
              </Link>
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
