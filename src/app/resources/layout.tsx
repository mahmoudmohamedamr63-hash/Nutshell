import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = { title: "Resources" };

export default function ResourcesLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
