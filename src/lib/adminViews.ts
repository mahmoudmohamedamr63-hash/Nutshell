/** The screens of the administrator console. */
export const ADMIN_VIEWS = [
  "dashboard",
  "outcomes",
  "lessons",
  "questions",
  "exams",
  "resources",
  "events",
  "students",
  "team",
  "content",
] as const;

export type AdminView = (typeof ADMIN_VIEWS)[number];

export const ADMIN_PAGE_TITLES: Record<AdminView, string> = {
  dashboard: "Overview",
  outcomes: "Learning Outcomes",
  lessons: "Lessons",
  questions: "Question Bank",
  exams: "Exams",
  resources: "Resources",
  events: "Events",
  students: "Students",
  team: "Administrators",
  content: "Site Content",
};

export const ADMIN_VIEW_PATHS: Record<AdminView, string> = {
  dashboard: "/admin",
  outcomes: "/admin/outcomes",
  lessons: "/admin/lessons",
  questions: "/admin/questions",
  exams: "/admin/exams",
  resources: "/admin/resources",
  events: "/admin/events",
  students: "/admin/students",
  team: "/admin/team",
  content: "/admin/content",
};

export function adminViewHref(view: AdminView): string {
  return ADMIN_VIEW_PATHS[view];
}

export function adminViewFromPathname(pathname: string): AdminView {
  const clean = pathname.replace(/\/+$/, "") || "/admin";
  if (clean === "/admin" || clean === "/admin/overview") return "dashboard";
  const segment = clean.split("/")[2];
  switch (segment) {
    case "outcomes":
      return "outcomes";
    case "lessons":
      return "lessons";
    case "questions":
      return "questions";
    case "exams":
      return "exams";
    case "resources":
      return "resources";
    case "events":
      return "events";
    case "students":
      return "students";
    case "team":
      return "team";
    case "content":
      return "content";
    default:
      return "dashboard";
  }
}

/** Screens only the site owner sees. The API enforces this too. */
export const OWNER_ONLY_VIEWS: readonly AdminView[] = ["team", "content"];
