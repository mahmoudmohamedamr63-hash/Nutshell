import { apiRequest, IS_DEMO } from "@/lib/api";
import { ROUTES } from "@/lib/routes";

export type UserRole = "student" | "admin";

/** Shortest password the sign-up, reset and change-password forms accept. The API enforces the same rule. */
export const MIN_PASSWORD_LENGTH = 8;

export const DEMO_SESSION_COOKIE = "nutshell_demo_session";
export const DEMO_USER_STORAGE_KEY = "nutshell.demo.user";

/** Response of POST /auth/login. The server also sets the session cookie. */
export interface Session {
  role: UserRole;
  email?: string;
  name?: string;
}

/** Where a user lands right after signing in. */
export function homeRoute(role: UserRole) {
  return role === "admin" ? ROUTES.admin : ROUTES.dashboard;
}

/**
 * Sets or clears the client-side demo session cookie (`nutshell_demo_session`) when running in demo mode
 * (`NEXT_PUBLIC_API_URL` unset). Note: This cookie is strictly for demo navigation convenience and is
 * never trusted by the production backend (`nutshell_session` HttpOnly cookie).
 */
export function setDemoSession(role: UserRole, email?: string, remember = false) {
  if (!IS_DEMO || typeof document === "undefined") return;
  const maxAge = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 12;
  document.cookie = `${DEMO_SESSION_COOKIE}=${role}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
  try {
    window.localStorage.setItem(
      DEMO_USER_STORAGE_KEY,
      JSON.stringify({ role, email: email ?? (role === "admin" ? "admin@nutshell.edu" : "mahmoud@nutshell.edu") })
    );
  } catch {
    // Ignore storage quota / privacy errors in demo mode
  }
}

export function clearDemoSession() {
  if (typeof document === "undefined") return;
  document.cookie = `${DEMO_SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  try {
    window.localStorage.removeItem(DEMO_USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getDemoSession(): { role: UserRole; email: string } | null {
  if (!IS_DEMO || typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)nutshell_demo_session=(student|admin)/);
  if (!match) return null;
  const role = match[1] as UserRole;
  try {
    const raw = window.localStorage.getItem(DEMO_USER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { role?: UserRole; email?: string };
      return { role: parsed.role ?? role, email: parsed.email ?? "" };
    }
  } catch {
    // Fallback
  }
  return { role, email: role === "admin" ? "admin@nutshell.edu" : "mahmoud@nutshell.edu" };
}

/**
 * Ends the current session. The caller is responsible for navigating away.
 * A failed request is ignored on purpose: the user must always be able to leave.
 */
export async function signOut(): Promise<void> {
  clearDemoSession();
  try {
    await apiRequest("/auth/logout", { method: "POST" });
  } catch {
    // The session cookie may already be gone.
  }
}
