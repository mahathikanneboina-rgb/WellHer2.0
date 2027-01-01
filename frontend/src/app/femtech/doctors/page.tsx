import type { Metadata } from "next";
import { DoctorDirectoryWorkspace } from "@/components/femtech/healthbridge/DoctorDirectoryWorkspace";

export const metadata: Metadata = {
  title: "Find a Doctor | CyclHer",
  description:
    "Browse verified, consenting women's health specialists inside WellHer CyclHer HealthBridge.",
};

export default function FemtechDoctorsPage() {
  return <DoctorDirectoryWorkspace />;
}
