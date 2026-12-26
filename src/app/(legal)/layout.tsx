import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Footer } from "@/components/layout/Footer";
import { ROUTES } from "@/lib/routes";

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="border-b border-borderSubtle bg-surface">
        <div className="mx-auto flex h-nav max-w-3xl items-center justify-between px-5 sm:px-8">
          <Logo href={ROUTES.home} variant="light" />
          <ButtonLink href={ROUTES.home} variant="outline" size="sm">
            Back to home
          </ButtonLink>
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-5 py-16 sm:px-8">
        {children}
      </main>

      <Footer variant="compact" tone="light" />
    </div>
  );
}
