import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { HealthReportsWorkspace } from "@/components/femtech/healthbridge/HealthReportsWorkspace";

export const metadata: Metadata = {
  title: "My Health Reports | CyclHer",
  description:
    "Upload, view, organize, and understand your private PDF, PNG, or JPG medical reports securely inside WellHer CyclHer.",
};

async function AuthenticatedHealthReportsContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/femtech/reports");
  }

  return <HealthReportsWorkspace />;
}

export default function FemtechReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-5 pb-8">
          <div className="h-9 w-56 rounded-full bg-[#F6E4E6] animate-pulse" />
          <div className="h-36 rounded-[2rem] border border-[#E8D5DA] bg-[#FFFDFC] animate-pulse" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-96 rounded-[1.75rem] border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse lg:col-span-5" />
            <div className="h-96 rounded-[1.75rem] border border-[#EDE0DE] bg-[#FFFDFC] animate-pulse lg:col-span-7" />
          </div>
        </div>
      }
    >
      <AuthenticatedHealthReportsContent />
    </Suspense>
  );
}
