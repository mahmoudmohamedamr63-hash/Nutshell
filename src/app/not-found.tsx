import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Footer } from "@/components/layout/Footer";
import { ROUTES } from "@/lib/routes";

export default function NotFound() {
  return (
    <div className="bg-swiss-grid relative flex min-h-screen flex-col overflow-hidden text-ink">
      <header className="relative z-10 flex w-full justify-center px-6 py-6 sm:justify-start lg:px-12">
        <Logo href={ROUTES.home} variant="light" />
      </header>

      <main id="main-content" className="relative z-10 flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-2xl border border-borderSubtle bg-surface px-8 py-12 text-center shadow-card">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-brand">
            Error 404
          </p>

          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
            Page not <span className="italic font-normal text-brand">found.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-inkMuted">
            The page you are looking for doesn&rsquo;t exist or has been moved. Head back to your
            dashboard or pick a subject to continue studying.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href={ROUTES.dashboard} variant="solid" className="w-full sm:w-auto">
              Go to dashboard
            </ButtonLink>
            <ButtonLink href={ROUTES.subjects} variant="outline" className="w-full sm:w-auto">
              Browse subjects
            </ButtonLink>
          </div>
        </div>
      </main>

      <Footer variant="compact" tone="light" />
    </div>
  );
}
