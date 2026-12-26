"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { Logo } from "@/components/ui/Logo";
import { ROUTES } from "@/lib/routes";

/** The props Next.js gives to error.tsx and global-error.tsx. `digest` is set for errors thrown on the server. */
export interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Full-page fallback for an unexpected error, used by app/error.tsx and app/global-error.tsx.
 * global-error.tsx renders outside the router, so nothing here may depend on it: the way out is a plain anchor,
 * and the full page load that follows also clears whatever state was broken.
 */
export function ErrorState({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    // Reports the error to the browser console. Send it to an error tracker here once the project has one.
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="flex w-full justify-center px-6 py-6 sm:justify-start lg:px-12">
        <Logo variant="light" />
      </header>

      <main id="main-content" className="flex flex-1 items-center justify-center p-6">
        <div role="alert" className="w-full max-w-lg text-center">
          <h1 className="mb-4 font-serif text-5xl font-medium leading-tight tracking-tight sm:text-6xl">
            Something went wrong.
          </h1>

          <p className="mx-auto mb-10 max-w-sm text-sm leading-relaxed text-inkMuted">
            An unexpected error stopped this page from loading. Try again, and if it keeps happening go back to the home
            page.
          </p>

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button variant="solid" onClick={reset} className="w-full sm:w-auto">
              Try again
            </Button>
            <a href={ROUTES.home} className={buttonStyles({ variant: "outline", className: "w-full sm:w-auto" })}>
              Back to home
            </a>
          </div>

          {error.digest && (
            <p className="mt-10 text-xs text-inkMuted">
              Error reference: <span className="tabular-nums">{error.digest}</span>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
