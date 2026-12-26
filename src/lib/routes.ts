/** Single source of truth for every in-app destination. */
export const ROUTES = {
  home: "/",
  about: "/about",
  signIn: "/signin",
  signUp: "/signup",
  forgotPassword: "/forgot-password",
  dashboard: "/dashboard",
  subjects: "/subjects",
  assessments: "/assessments",
  events: "/events",
  resources: "/resources",
  profile: "/profile",
  settings: "/settings",
  help: "/help",
  privacy: "/privacy",
  terms: "/terms",
  admin: "/admin",
} as const;

/**
 * Pages that only make sense for a signed-in user. robots.txt keeps crawlers out of them, and the route-protection
 * middleware described in docs/backend-integration.md redirects anonymous visitors away from the same list.
 */
export const PRIVATE_ROUTES = [
  ROUTES.dashboard,
  ROUTES.subjects,
  ROUTES.assessments,
  ROUTES.events,
  ROUTES.resources,
  ROUTES.profile,
  ROUTES.settings,
  ROUTES.help,
  ROUTES.admin,
] as const;

/** "Islamic Religion" -> "islamic-religion" */
export function subjectSlug(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, "-");
}

export function subjectHref(name: string, loCode?: string) {
  const base = `${ROUTES.subjects}/${subjectSlug(name)}`;
  return loCode ? `${base}?lo=${encodeURIComponent(loCode)}` : base;
}

export function assessmentHref(examId: string) {
  return `${ROUTES.assessments}/${examId}`;
}

/** Landing-page section anchors (valid from any page). */
export const SECTIONS = {
  subjects: "/#subjects",
  howItWorks: "/#how-it-works",
  preview: "/#preview",
} as const;
