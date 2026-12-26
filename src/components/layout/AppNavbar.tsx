"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { openCommandPalette } from "@/components/layout/CommandPalette";
import { Logo } from "@/components/ui/Logo";
import { NotificationsMenu } from "@/components/layout/NotificationsMenu";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";

const NAV_LINKS = [
  { href: ROUTES.dashboard, label: "Dashboard" },
  { href: ROUTES.subjects, label: "Subjects" },
  { href: ROUTES.assessments, label: "Assessments" },
  { href: ROUTES.events, label: "Events" },
  { href: ROUTES.resources, label: "Resources" },
] as const;

type OpenMenu = "notifications" | "profile" | null;

/** The one navigation bar used across the signed-in student experience. */
export function AppNavbar() {
  const { user } = useCurrentUser();
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Close everything whenever the route changes.
  useEffect(() => {
    setOpenMenu(null);
    setIsMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMobileOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsMobileOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen]);

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function toggle(menu: Exclude<OpenMenu, null>) {
    setOpenMenu((current) => (current === menu ? null : menu));
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-borderSubtle bg-inkDark/90 backdrop-blur-md">
      <div className="mx-auto flex h-nav max-w-page items-center justify-between px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-8 lg:gap-10">
          <Logo href={ROUTES.dashboard} variant="light" wordmarkClassName="text-2xl" />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm transition-colors",
                  isActive(link.href)
                    ? "bg-panelSoft font-medium text-ink"
                    : "text-inkMuted hover:bg-inkRaised hover:text-brand"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Quick search (Command+K)"
            className="flex h-9 items-center gap-2 rounded-lg border border-borderSubtle bg-inkRaised px-3 text-xs text-inkMuted transition-colors hover:border-brand/40 hover:text-brand"
          >
            <Icon name="search" size={3.5} className="text-brandSoft" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded bg-inkDark px-1.5 py-0.5 text-2xs font-medium text-paperDim sm:inline">
              ⌘K
            </kbd>
          </button>

          <NotificationsMenu
            isOpen={openMenu === "notifications"}
            onToggle={() => toggle("notifications")}
            onClose={() => setOpenMenu(null)}
          />
          <ProfileMenu
            user={user}
            isOpen={openMenu === "profile"}
            onToggle={() => toggle("profile")}
            onClose={() => setOpenMenu(null)}
          />

          <button
            type="button"
            aria-label={isMobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileOpen}
            aria-controls="app-mobile-menu"
            onClick={() => setIsMobileOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-inkMuted transition-colors hover:bg-inkRaised hover:text-brand md:hidden"
          >
            <Icon name={isMobileOpen ? "close" : "menu"} size={5} />
          </button>
        </div>
      </div>

      {isMobileOpen && (
        <div id="app-mobile-menu" className="border-t border-borderSubtle bg-inkDark px-5 pb-4 pt-2 sm:px-8 md:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "border-b border-borderSubtle py-3.5 text-body transition-colors last:border-0",
                  isActive(link.href) ? "font-medium text-ink" : "text-inkMuted hover:text-brand"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
