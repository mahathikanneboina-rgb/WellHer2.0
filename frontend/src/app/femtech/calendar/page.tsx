import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { CycleCalendarWorkspace } from "@/components/femtech/CycleCalendarWorkspace";

export const metadata: Metadata = {
  title: "Cycle Calendar",
  description:
    "Interactive monthly Cycle Calendar in WellHer CyclHer to track, save, and update period start and end dates.",
};

async function AuthenticatedCalendarContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/femtech/calendar");
  }

  return <CycleCalendarWorkspace />;
}

export default function FemtechCalendarPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="h-10 w-40 rounded-full bg-berry-soft animate-pulse" />
            <div className="h-20 w-2/3 rounded-3xl bg-surface border border-line animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 h-[520px] rounded-[2rem] bg-surface border border-berry-border animate-pulse" />
              <div className="lg:col-span-5 h-[520px] rounded-[2rem] bg-surface border border-berry-border animate-pulse" />
            </div>
          </div>
        </div>
      }
    >
      <AuthenticatedCalendarContent />
    </Suspense>
  );
}
