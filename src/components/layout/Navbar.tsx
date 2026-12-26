"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { openCommandPalette } from "@/components/layout/CommandPalette";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/lib/routes";
import { scrollToHash } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#subjects", hash: "#subjects", label: "Subjects" },
  { href: "/#how-it-works", hash: "#how-it-works", label: "How it works" },
  { href: "/#preview", hash: "#preview", label: "Platform" },
  { href: ROUTES.about, hash: "", label: "About" },
] as const;

/** Marketing navbar for the public homepage and /about page. */
export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-borderSubtle bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-nav max-w-page items-center justify-between px-5 sm:px-8">
        <Logo href={ROUTES.home} variant="light" wordmarkClassName="text-2xl" />

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                onClick={(e) => {
                  if (pathname === "/" && link.hash) {
                    e.preventDefault();
                    scrollToHash(link.hash);
                  }
                }}
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                  isActive ? "text-ink" : "text-inkMuted hover:text-brand"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Search curriculum and pages (Command+K)"
            className="inline-flex items-center gap-2 rounded-lg border border-borderSubtle bg-inkRaised px-3 py-1.5 text-xs text-inkMuted transition-colors hover:border-brand/40 hover:text-brand"
          >
            <Icon name="search" size={3.5} className="text-brandSoft" />
            <span>Search</span>
            <kbd className="rounded bg-inkDark px-1.5 py-0.5 text-2xs font-medium text-paperDim">⌘K</kbd>
          </button>
          <Link
            href={ROUTES.signIn}
            className="rounded-lg px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-inkMuted transition-colors hover:bg-inkRaised hover:text-brand"
          >
            Sign in
          </Link>
          <ButtonLink href={ROUTES.signUp} variant="primary" size="sm">
            Create account
          </ButtonLink>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Open search"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-borderSubtle text-inkMuted transition-colors hover:bg-inkRaised hover:text-brand"
          >
            <Icon name="search" size={4} />
          </button>
          <button
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            onClick={() => setIsOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-inkMuted transition-colors hover:bg-inkRaised hover:text-brand"
          >
            <Icon name={isOpen ? "close" : "menu"} size={5} />
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          id="mobile-menu"
          className="border-t border-borderSubtle bg-paper/95 px-5 pb-6 pt-2 backdrop-blur-xl sm:px-8 lg:hidden"
        >
          <nav className="flex flex-col" aria-label="Mobile">
            {NAV_LINKS.map((link, i) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    setIsOpen(false);
                    if (pathname === "/" && link.hash) {
                      e.preventDefault();
                      scrollToHash(link.hash);
                    }
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-baseline gap-3 border-b border-borderSubtle py-3.5 text-body transition-colors",
                    isActive ? "font-medium text-ink" : "text-inkMuted hover:text-brand"
                  )}
                >
                  <span className="text-2xs font-semibold tabular-nums text-brandSoft">0{i + 1}</span>
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <ButtonLink href={ROUTES.signIn} variant="secondary">
              Sign in
            </ButtonLink>
            <ButtonLink href={ROUTES.signUp} variant="primary">
              Create account
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
