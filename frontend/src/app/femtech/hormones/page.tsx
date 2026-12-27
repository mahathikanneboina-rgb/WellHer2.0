import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { HormoneAwarenessWorkspace } from "@/components/femtech/HormoneAwarenessWorkspace";

export const metadata: Metadata = {
  title: "Hormone Awareness",
  description:
    "Educational guide to menstrual cycle phases, key hormones, and hormonal wellbeing in WellHer CyclHer.",
};

async function AuthenticatedHormoneAwarenessContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/femtech/hormones");
  }

  return <HormoneAwarenessWorkspace />;
}

export default function FemtechHormonesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="h-10 w-44 rounded-full bg-berry-soft animate-pulse" />
            <div className="h-24 w-2/3 rounded-3xl bg-surface border border-line animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="h-44 rounded-3xl bg-surface border border-berry-border animate-pulse" />
              <div className="h-44 rounded-3xl bg-surface border border-berry-border animate-pulse" />
              <div className="h-44 rounded-3xl bg-surface border border-berry-border animate-pulse" />
              <div className="h-44 rounded-3xl bg-surface border border-berry-border animate-pulse" />
            </div>
          </div>
        </div>
      }
    >
      <AuthenticatedHormoneAwarenessContent />
    </Suspense>
  );
}
