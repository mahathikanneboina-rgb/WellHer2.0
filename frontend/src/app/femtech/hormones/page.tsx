import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { HormoneAwarenessWorkspace } from "@/components/femtech/HormoneAwarenessWorkspace";

export const metadata: Metadata = {
  title: "CyclHer Explore",
  description:
    "Interactive multilingual cycle and hormone education in WellHer CyclHer Explore.",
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
        <div className="space-y-6 pb-8">
          <div className="h-10 w-44 rounded-full bg-[#E9D9CC] animate-pulse" />
          <div className="h-28 w-2/3 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="h-40 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
            <div className="h-40 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
            <div className="h-40 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
            <div className="h-40 rounded-3xl border border-[#E5D9CF] bg-[#FFFCF9] animate-pulse" />
          </div>
        </div>
      }
    >
      <AuthenticatedHormoneAwarenessContent />
    </Suspense>
  );
}
