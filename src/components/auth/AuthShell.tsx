import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { ROUTES } from "@/lib/routes";

interface AuthShellProps {
  children: ReactNode;
  visual: ReactNode;
}

/** Two-column frame shared by sign in, sign up and password recovery. */
export function AuthShell({ children, visual }: AuthShellProps) {
  return (
    <div className="flex min-h-screen bg-paper text-ink">
      <div className="relative z-10 flex w-full flex-col bg-surface lg:w-1/2">
        <header className="px-8 pt-8 sm:px-16 lg:px-24 xl:px-32">
          <Logo href={ROUTES.home} variant="light" />
        </header>

        <main id="main-content" className="flex flex-1 items-center px-8 py-12 sm:px-16 lg:px-24 xl:px-32">
          <div className="mx-auto w-full max-w-sm">{children}</div>
        </main>

        <footer className="flex items-center justify-between gap-4 px-8 pb-8 text-xs text-inkMuted sm:px-16 lg:px-24 xl:px-32">
          <span>© {new Date().getFullYear()} Nutshell</span>
          <nav aria-label="Legal" className="flex gap-4">
            <Link href={ROUTES.privacy} className="transition-colors hover:text-ink">
              Privacy
            </Link>
            <Link href={ROUTES.terms} className="transition-colors hover:text-ink">
              Terms
            </Link>
          </nav>
        </footer>
      </div>

      {visual}
    </div>
  );
}
