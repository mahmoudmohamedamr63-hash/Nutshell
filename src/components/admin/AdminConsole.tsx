"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminExams } from "@/components/admin/views/AdminExams";
import { AdminEvents } from "@/components/admin/views/AdminEvents";
import { AdminContent } from "@/components/admin/views/AdminContent";
import { AdminLessons } from "@/components/admin/views/AdminLessons";
import { AdminOutcomes } from "@/components/admin/views/AdminOutcomes";
import { AdminOverview } from "@/components/admin/views/AdminOverview";
import { AdminQuestionBank } from "@/components/admin/views/AdminQuestionBank";
import { AdminResources } from "@/components/admin/views/AdminResources";
import { AdminStudents } from "@/components/admin/views/AdminStudents";
import { AdminTeam } from "@/components/admin/views/AdminTeam";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { useToast } from "@/hooks/useToast";
import { apiRequest, ApiError } from "@/lib/api";
import type { AdminMe } from "@/lib/admin";
import { PresidentOverview } from "@/components/admin/views/PresidentOverview";
import {
  ADMIN_VIEWS,
  adminViewFromPathname,
  adminViewHref,
  OWNER_ONLY_VIEWS,
  type AdminView,
} from "@/lib/adminViews";
import { signOut } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";

type Access = "loading" | "ok" | "denied" | "error";

export function AdminConsole() {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<AdminMe>();
  const [access, setAccess] = useState<Access>("loading");
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const { toast, showToast } = useToast();

  const currentView = adminViewFromPathname(pathname);

  useEffect(() => {
    let cancelled = false;
    apiRequest<AdminMe>("/admin/me")
      .then((data) => {
        if (cancelled) return;
        setMe(data);
        setAccess("ok");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) router.replace(ROUTES.signIn);
        else if (err instanceof ApiError && err.status === 403) setAccess("denied");
        else setAccess("error");
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const navigate = useCallback(
    (view: AdminView) => {
      setIsMobileOpen(false);
      const targetHref = adminViewHref(view);
      if (targetHref !== pathname) {
        router.push(targetHref);
      }
    },
    [pathname, router]
  );

  useEffect(() => {
    if (!isMobileOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsMobileOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen]);

  if (access !== "ok" || !me) {
    return <AccessMessage access={access} onRetry={() => window.location.reload()} />;
  }

  const views = ADMIN_VIEWS.filter((view) => me.isOwner || !OWNER_ONLY_VIEWS.includes(view));

  function handleNotifications() {
    if (me?.isOwner && pendingCount > 0) navigate("team");
    else showToast("You are all caught up. No new notifications.");
  }

  return (
    <div className="text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="flex h-screen bg-inkDark">
        {isMobileOpen && (
          <div
            className="fixed inset-0 z-30 bg-ink/35 lg:hidden"
            aria-hidden="true"
            onClick={() => setIsMobileOpen(false)}
          />
        )}

        <AdminSidebar
          me={me}
          views={views}
          pendingCount={pendingCount}
          currentView={currentView}
          onNavigate={navigate}
          isMobileOpen={isMobileOpen}
          onMobileClose={() => setIsMobileOpen(false)}
        />

        <div className="flex h-full min-w-0 flex-1 flex-col">
          <AdminTopbar
            currentView={currentView}
            onMenuOpen={() => setIsMobileOpen(true)}
            onNotifications={handleNotifications}
            pendingCount={pendingCount}
          />

          <main id="main-content" className="flex-1 overflow-y-auto px-4 py-8 sm:px-8" tabIndex={-1}>
            {currentView === "dashboard" &&
              (me.isOwner ? (
                <PresidentOverview onNavigate={navigate} onPending={setPendingCount} />
              ) : (
                <AdminOverview me={me} onNavigate={navigate} onPending={setPendingCount} />
              ))}
            {currentView === "outcomes" && (
              <AdminOutcomes me={me} showToast={showToast} onNavigate={navigate} />
            )}
            {currentView === "lessons" && <AdminLessons me={me} showToast={showToast} />}
            {currentView === "questions" && <AdminQuestionBank me={me} showToast={showToast} />}
            {currentView === "exams" && <AdminExams me={me} showToast={showToast} onNavigate={navigate} />}
            {currentView === "resources" && <AdminResources me={me} showToast={showToast} />}
            {currentView === "events" && <AdminEvents me={me} showToast={showToast} />}
            {currentView === "students" && <AdminStudents />}
            {currentView === "team" && me.isOwner && (
              <AdminTeam me={me} showToast={showToast} onPending={setPendingCount} />
            )}
            {currentView === "content" && me.isOwner && <AdminContent me={me} showToast={showToast} />}
          </main>
        </div>
      </div>

      <Toast message={toast.message} variant={toast.variant} visible={toast.visible} />
    </div>
  );
}

function AccessMessage({ access, onRetry }: { access: Access; onRetry: () => void }) {
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.push(ROUTES.signIn);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-inkDark px-4 text-ink">
      <div className="w-full max-w-md text-center">
        {access === "loading" && (
          <p className="text-sm text-paperDim" aria-live="polite">
            Opening the admin console…
          </p>
        )}
        {access === "denied" && (
          <>
            <h1 className="font-serif mb-2 text-2xl font-semibold tracking-tight">This area is for administrators</h1>
            <p className="mb-6 text-sm text-paperDim">
              Your account does not have administrator access. If you applied to become one, you will get an email once
              the request is decided.
            </p>
            <div className="flex justify-center gap-3">
              <Link
                href={ROUTES.dashboard}
                className="rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brandHover"
              >
                Go to my dashboard
              </Link>
              <Button variant="secondary" onClick={handleSignOut}>
                Sign out
              </Button>
            </div>
          </>
        )}
        {access === "error" && (
          <>
            <h1 className="font-serif mb-2 text-2xl font-semibold tracking-tight">Could not open the admin console</h1>
            <p className="mb-6 text-sm text-paperDim">
              Check your connection and that the API is running, then try again.
            </p>
            <Button variant="primary" onClick={onRetry}>
              Try again
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
