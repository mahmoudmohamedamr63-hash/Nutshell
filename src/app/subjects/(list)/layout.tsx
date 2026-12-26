import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = { title: "Subjects" };

export default function SubjectsLayout({ children }: { children: ReactNode }) {
  return <AppShell contentClassName="space-y-16">{children}</AppShell>;
}
