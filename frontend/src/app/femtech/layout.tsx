import type { ReactNode } from "react";
import { FemtechShell } from "@/components/femtech/FemtechShell";

export default function FemtechLayout({ children }: { children: ReactNode }) {
  return <FemtechShell>{children}</FemtechShell>;
}