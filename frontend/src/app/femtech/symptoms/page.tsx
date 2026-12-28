import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { SymptomJournalWorkspace } from "@/components/femtech/SymptomJournalWorkspace";

export const metadata: Metadata = {
  title: "Symptom Journal",
  description:
    "Personal Symptom Journal in WellHer CyclHer to log daily symptoms, severity levels, and personal notes.",
};

async function AuthenticatedSymptomJournalContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/femtech/symptoms");
  }

  return <SymptomJournalWorkspace />;
}

export default function FemtechSymptomsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="h-10 w-40 rounded-full bg-berry-soft animate-pulse" />
            <div className="h-20 w-2/3 rounded-3xl bg-surface border border-line animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 h-[560px] rounded-[2rem] bg-surface border border-berry-border animate-pulse" />
              <div className="lg:col-span-5 h-[560px] rounded-[2rem] bg-surface border border-berry-border animate-pulse" />
            </div>
          </div>
        </div>
      }
    >
      <AuthenticatedSymptomJournalContent />
    </Suspense>
  );
}
