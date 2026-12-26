import { timeAgo } from "@/lib/admin";

/** Everything on the student dashboard comes from one call: GET /dashboard. All of it belongs to the signed-in student. */
export interface DashboardStats {
  conceptsCompleted: number;
  streakDays: number;
  weekCount: number;
  subjectsStarted: number;
}

export interface WeekDay {
  day: string;
  date: string;
  count: number;
}

export interface ContinueLearning {
  conceptId: number;
  title: string;
  lo: string;
  subject: string;
  href: string;
}

export interface SubjectProgress {
  id: number;
  name: string;
  done: number;
  total: number;
  percent: number;
}

export interface ActivityItem {
  id?: string | number;
  type?: string;
  text: string;
  occurredAt?: string;
  href?: string;
}

export interface DashboardEvent {
  id: number;
  type: string;
  text: string;
  href: string;
  occurredAt: string;
}

export interface DashboardResponse {
  stats: DashboardStats;
  week: WeekDay[];
  continue: ContinueLearning | null;
  subjects: SubjectProgress[];
  activity: ActivityItem[];
  events: DashboardEvent[];
}

export const EMPTY_DASHBOARD: DashboardResponse = {
  stats: { conceptsCompleted: 0, streakDays: 0, weekCount: 0, subjectsStarted: 0 },
  week: [],
  continue: null,
  subjects: [],
  activity: [],
  events: [],
};

export function activityTime(item: ActivityItem): string {
  return item.occurredAt ? timeAgo(item.occurredAt) || "Recently" : "Recently";
}
