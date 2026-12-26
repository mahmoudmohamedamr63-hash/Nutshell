import { assessmentHref } from "@/lib/routes";
import { COMPREHENSIVE_EXAMS, LO_EXAMS } from "./assessments";
import { USER_STATS } from "./progress";

export interface UpcomingAssessment {
  id: string;
  title: string;
  subject: string;
  due: string;
  urgent: boolean;
  href: string;
}

export interface ActivityItem {
  text: string;
  time: string;
}

const [physicsQuiz, chemistryQuiz, mathQuiz] = LO_EXAMS;
const [mechanicsMidterm] = COMPREHENSIVE_EXAMS;

/** The subject is the part of a quiz tag before the middle dot: "Physics, LO 1.2". */
const subjectOf = (tag: string) => tag.split(", ")[0];

export const UPCOMING: UpcomingAssessment[] = [
  {
    id: physicsQuiz.id,
    title: physicsQuiz.title,
    subject: subjectOf(physicsQuiz.tag),
    due: "Tomorrow",
    urgent: true,
    href: assessmentHref(physicsQuiz.id),
  },
  {
    id: chemistryQuiz.id,
    title: chemistryQuiz.title,
    subject: subjectOf(chemistryQuiz.tag),
    due: "In 3 days",
    urgent: false,
    href: assessmentHref(chemistryQuiz.id),
  },
  {
    id: mechanicsMidterm.id,
    title: mechanicsMidterm.title,
    subject: "Mechanics",
    due: "In 2 weeks",
    urgent: false,
    href: assessmentHref(mechanicsMidterm.id),
  },
];

export const RECENT_ACTIVITY: ActivityItem[] = [
  { text: 'Completed "Force and acceleration"', time: "2 hours ago" },
  { text: `Scored ${mathQuiz.score}% on ${mathQuiz.title}`, time: "5 hours ago" },
  { text: 'Started "Action and reaction"', time: "Yesterday" },
  { text: `Reached a ${USER_STATS.streakDays}-day streak`, time: "2 days ago" },
];
