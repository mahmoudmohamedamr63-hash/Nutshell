import type { ReactNode } from "react";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { Footer } from "@/components/layout/Footer";
import { CurrentUserProvider } from "@/components/providers/CurrentUserProvider";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: ReactNode;
  contentClassName?: string;
}

export function AppShell({ children, contentClassName }: AppShellProps) {
  return (
    <CurrentUserProvider>
      <div className="bg-swiss-grid relative flex min-h-screen flex-col text-ink">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <AppNavbar />
        <main
          id="main-content"
          className={cn(
            "relative z-10 mx-auto w-full max-w-page flex-1 px-5 pb-16 pt-28 sm:px-8",
            contentClassName
          )}
        >
          {children}
        </main>
        <Footer variant="full" tone="light" />
      </div>
    </CurrentUserProvider>
  );
}
