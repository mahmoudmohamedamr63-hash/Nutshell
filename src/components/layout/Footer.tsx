import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { ROUTES, SECTIONS } from "@/lib/routes";

interface FooterProps {
  /** full = landing page and about page, compact = signed-in app and legal pages */
  variant?: "full" | "compact";
  tone?: "dark" | "light";
}

const COLUMNS = [
  {
    title: "Curriculum",
    links: [
      { label: "Subjects", href: SECTIONS.subjects },
      { label: "How it works", href: SECTIONS.howItWorks },
      { label: "Platform preview", href: SECTIONS.preview },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: ROUTES.signIn },
      { label: "Create account", href: ROUTES.signUp },
      { label: "Reset password", href: ROUTES.forgotPassword },
    ],
  },
  {
    title: "Support & Legal",
    links: [
      { label: "About & contact", href: ROUTES.about },
      { label: "Help center", href: ROUTES.help },
      { label: "Privacy Policy", href: ROUTES.privacy },
      { label: "Terms of Service", href: ROUTES.terms },
    ],
  },
] as const;

const COMPACT_LINKS = [
  { label: "About", href: ROUTES.about },
  { label: "Privacy", href: ROUTES.privacy },
  { label: "Terms", href: ROUTES.terms },
  { label: "Help", href: ROUTES.help },
] as const;

export function Footer({ variant = "compact", tone = "light" }: FooterProps) {
  const isDark = tone === "dark";
  const year = new Date().getFullYear();

  if (variant === "compact") {
    return (
      <footer
        className={cn(
          "relative z-10 border-t px-5 py-6 sm:px-8",
          isDark ? "border-borderSubtle text-paperDim" : "border-borderSubtle text-inkMuted"
        )}
      >
        <div className="mx-auto flex max-w-page flex-col items-center justify-between gap-3 text-xs sm:flex-row">
          <p>© {year} Nutshell</p>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-5">
            {COMPACT_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn("transition-colors", isDark ? "hover:text-brand" : "hover:text-ink")}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-borderSubtle bg-inkDark px-5 pb-14 pt-16 text-ink sm:px-8">
      <div className="mx-auto max-w-page">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Logo href={ROUTES.home} variant="light" wordmarkClassName="text-2xl" />
            <p className="mt-5 max-w-xs text-sm leading-6 text-paperDim">
              Grade 10 and 11 STEM subjects, organized by learning objective, focused concepts, and timed assessments.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="mb-4 text-caption font-medium text-ink">{column.title}</h2>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-paperDim transition-colors hover:text-brand">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col justify-between gap-5 border-t border-borderSubtle pt-6 text-xs text-paperDim sm:flex-row sm:items-center">
          <p>© {year} Nutshell. All rights reserved.</p>

          <nav aria-label="Social media links" className="flex flex-wrap gap-6">
            <a
              href="https://youtube.com/@ncssnutshell?si=0gvY7wo1pBdoi2su"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-brand"
            >
              YouTube
            </a>

            <a
              href="https://www.instagram.com/nutshell.ncss?psln=dXA1eHVkbnk0ZWtj"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-brand"
            >
              Instagram
            </a>

            <a
              href="https://chat.whatsapp.com/GC7ruavrqvSE2n3THXxF9M?s=cl&p=a&iam=2"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-brand"
            >
              WhatsApp
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
