import { completedConcepts, SUBJECTS } from "./subjects";

/**
 * Headline numbers for the signed-in student.
 * Concepts completed is summed from the per-subject progress, so the dashboard and
 * the subjects page can never disagree.
 */
export const USER_STATS = {
  conceptsCompleted: SUBJECTS.reduce((total, subject) => total + completedConcepts(subject), 0),
  assessmentsPassed: 14,
  averageScore: 92,
  streakDays: 7,
};

export interface StudyDay {
  day: string;
  hours: number;
}

export const WEEKLY_STUDY = {
  targetHours: 20,
  days: [
    { day: "Mon", hours: 3 },
    { day: "Tue", hours: 2 },
    { day: "Wed", hours: 4 },
    { day: "Thu", hours: 2 },
    { day: "Fri", hours: 4 },
    { day: "Sat", hours: 0 },
    { day: "Sun", hours: 0 },
  ] satisfies StudyDay[],
};

export const WEEKLY_HOURS_DONE = WEEKLY_STUDY.days.reduce((total, d) => total + d.hours, 0);
