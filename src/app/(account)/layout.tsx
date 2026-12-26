import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">{children}</div>
    </AppShell>
  );
}
