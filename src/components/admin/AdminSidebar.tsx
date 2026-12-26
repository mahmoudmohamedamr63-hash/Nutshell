"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { signOut } from "@/lib/auth";
import type { AdminMe } from "@/lib/admin";
import { ADMIN_PAGE_TITLES, adminViewHref, type AdminView } from "@/lib/adminViews";
import { ROUTES } from "@/lib/routes";
import { cn, getInitials } from "@/lib/utils";

const VIEW_ICONS: Record<AdminView, IconName> = {
  dashboard: "layoutGrid",
  outcomes: "layers",
  lessons: "bookOpen",
  questions: "checkCircle",
  exams: "clock",
  resources: "document",
  events: "calendar",
  students: "users",
  team: "shieldCheck",
  content: "pencil",
};

interface AdminSidebarProps {
  me: AdminMe;
  /** The screens this person may open. */
  views: readonly AdminView[];
  /** Administrator requests waiting for the owner (shown next to the Administrators screen). */
  pendingCount: number;
  currentView: AdminView;
  onNavigate: (view: AdminView) => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

export function AdminSidebar({
  me,
  views,
  pendingCount,
  currentView,
  onNavigate,
  isMobileOpen,
  onMobileClose,
}: AdminSidebarProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    await signOut();
    router.push(ROUTES.signIn);
  }

  return (
    <aside
      aria-label="Admin navigation"
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex h-full w-64 shrink-0 flex-col border-r border-borderSubtle bg-panel transition-[transform,visibility] duration-300 ease-out lg:relative lg:z-auto",
        isMobileOpen ? "translate-x-0" : "invisible -translate-x-full lg:visible lg:translate-x-0"
      )}
    >
      <div className="flex h-nav shrink-0 items-center justify-between gap-3 border-b border-borderSubtle px-6">
        <Logo href={ROUTES.admin} variant="light" caption="Admin" wordmarkClassName="text-lg" />
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onMobileClose}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-paperDim hover:bg-inkRaised lg:hidden"
        >
          <Icon name="close" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Primary">
        {views.map((view) => {
          const isActive = currentView === view;
          return (
            <Link
              key={view}
              href={adminViewHref(view)}
              onClick={() => onNavigate(view)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive ? "bg-brand/10 text-brandSoft" : "text-inkMuted hover:bg-inkRaised hover:text-brand"
              )}
            >
              <Icon name={VIEW_ICONS[view]} size={5} />
              <span className="flex-1 text-left">{ADMIN_PAGE_TITLES[view]}</span>
              {view === "team" && pendingCount > 0 && (
                <span className="rounded-full bg-brand px-2 py-0.5 text-2xs font-semibold text-white">
                  <span className="sr-only">{pendingCount} waiting: </span>
                  {pendingCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-borderSubtle p-3">
        <Link
          href={ROUTES.dashboard}
          className="flex items-center justify-between rounded-lg px-3 py-2.5 text-caption text-inkMuted transition-colors hover:bg-inkRaised hover:text-brand"
        >
          View student platform
          <Icon name="arrowUpRight" size={3.5} />
        </Link>
        <div className="mt-2 flex items-center gap-3 px-3 py-2.5">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/20 text-xs font-semibold text-brandSoft"
            aria-hidden="true"
          >
            {getInitials(me.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-caption font-medium text-ink">{me.name}</p>
            <p className="truncate text-2xs text-paperDim">
              {me.isOwner ? "President" : me.subjects.map((subject) => subject.name).join(", ")}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            aria-label="Sign out"
            title="Sign out"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-paperDim transition-colors hover:bg-inkRaised hover:text-brand disabled:opacity-60"
          >
            <Icon name="logout" />
          </button>
        </div>
      </div>
    </aside>
  );
}
