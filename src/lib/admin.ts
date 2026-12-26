import type { OptionKey } from "@/lib/mock/assessments";
import type {
  ConceptResource,
  LearningOutcomeRecord,
  QuestionFigureKey,
  QuestionType,
} from "@/lib/models";

/**
 * Shapes exchanged with the administrator API (see backend/admin.py and docs/backend-integration.md).
 * Extended with optional metadata fields so the frontend supports rich question types, learning outcomes,
 * resources, and unified student/admin previews while remaining 100% compatible with the backend schema.
 */


export interface SubjectRef {
  id: number;
  name: string;
  featuredLoCode?: string;
  featuredLoTitle?: string;
  featuredSummary?: string;
}


/** GET /subjects: public, used by the sign-up form. `full` means the subject already has its maximum administrators. */
export interface SubjectInfo extends SubjectRef {
  category: string;
  admins: number;
  full: boolean;
}

/** GET /admin/me. `subjects` are the subjects this person may manage (every subject for the owner). */
export interface AdminMe {
  name: string;
  email: string;
  isOwner: boolean;
  subjects: SubjectRef[];
}

export interface ContentItem {
  page: string;
  section: string;
  type: "text" | "markdown" | "url";
  value: string;
  published?: boolean;
  updatedAt?: string;
}

export interface QuestionOption {
  key: OptionKey;
  label: string;
}

/** A question as the editor sends it. Compatible with backend/admin.py `parse_question` (options A-D + correctKey). */
export interface QuestionInput {
  prompt: string;
  options: QuestionOption[];
  correctKey: OptionKey;
  explanation?: string;
  questionType?: QuestionType;
  correctAnswer?: string;
  numericTolerance?: number;
  figure?: QuestionFigureKey;
  imageUrl?: string;
  imageAlt?: string;
}

export interface QuestionRecord extends QuestionInput {
  id: number;
  subjectId: number;
  conceptId: number | null;
  lo: string;
  explanation: string;
  createdAt: string;
}

export interface BankQuestionInput extends QuestionInput {
  subjectId: number;
  lo: string;
}

export interface BankQuestion extends QuestionRecord {
  subject: string;
}

export interface ConceptInput {
  subjectId: number;
  lo: string;
  title: string;
  summary?: string;
  minutes?: number;
  order?: number;
  published?: boolean;
  videoUrl: string;
  videoCaption: string;
  explanation: string;
  resources?: ConceptResource[];
  quiz: QuestionInput[];
}

export interface ConceptSummary {
  id: number;
  subjectId: number;
  subject: string;
  lo: string;
  title: string;
  summary?: string;
  minutes?: number;
  order?: number;
  published?: boolean;
  hasVideo: boolean;
  hasExplanation: boolean;
  quizCount: number;
  resourceCount?: number;
  author: string | null;
  updatedAt: string;
}

export interface ConceptDetail extends ConceptSummary {
  videoUrl: string;
  videoCaption: string;
  explanation: string;
  resources?: ConceptResource[];
  quiz: QuestionRecord[];
}

export type ExamKind = "midterm" | "final" | "objective";

export const EXAM_KIND_LABEL: Record<ExamKind, string> = {
  midterm: "Midterm",
  final: "Final",
  objective: "Objective Quiz",
};

export interface ExamInput {
  subjectId: number;
  kind: ExamKind;
  lo?: string;
  title: string;
  description: string;
  minutes: number;
  published?: boolean;
  questionIds: number[];
}

export interface ExamSummary {
  id: number;
  subjectId: number;
  subject: string;
  kind: ExamKind;
  lo?: string;
  title: string;
  description: string;
  minutes: number;
  published?: boolean;
  questionCount: number;
  updatedAt: string;
}

export interface ExamDetail extends ExamSummary {
  questionIds: number[];
}

/**
 * Administrator-managed event / student announcement.
 * Includes both student-facing fields (`title`, `description`, `startsAt`, `endsAt`, `location`, `url`, `published`)
 * and backend `/admin/events` contract fields (`type`, `text`, `href`, `occurredAt`, `userId`).
 */
export interface EventInput {
  subjectId: number | null;
  userId?: number | null;
  type?: "concept_started" | "concept_completed" | "assessment_submitted" | "streak_reached" | "other";
  title: string;
  description: string;
  text?: string;
  startsAt: string;
  endsAt: string;
  occurredAt?: string;
  location: string;
  url: string;
  href?: string;
  published?: boolean;
}

export interface EventSummary extends EventInput {
  id: number;
  ownerId?: number;
  subject: string;
  updatedAt: string;
  createdAt?: string;
}

export interface EventDetail extends EventSummary {}

export interface LearningOutcomeInput {
  subjectId: number;
  code: string;
  title: string;
  description: string;
  order: number;
  published: boolean;
}

export type { LearningOutcomeRecord };

export interface OverviewData {
  stats: { label: string; value: string; trend: string }[];
  chart: { labels: string[]; values: number[] };
  activity: { text: string; at: string }[];
  /** Administrator requests waiting for the owner. Always 0 for other administrators. */
  pendingRequests: number;
}

export interface StudentSubjectProgress {
  subjectId: number;
  subject: string;
  loCode: string;
  completedConcepts: number;
  totalConcepts: number;
  progress: number;
}

export interface StudentAssessmentAttempt {
  examId: string;
  title: string;
  subject: string;
  scorePercent: number;
  completedAt: string;
}

export interface StudentRow {
  id: number;
  name: string;
  email: string;
  grade: string | null;
  joined: string;
  conceptsCompleted?: number;
  assessmentsPassed?: number;
  averageScore?: number;
  streakDays?: number;
  subjectProgress?: StudentSubjectProgress[];
  recentAssessments?: StudentAssessmentAttempt[];
  recentActivity?: { text: string; occurredAt: string }[];
}

export interface TeamSubject extends SubjectRef {
  /** The subject already has its maximum administrators. */
  full?: boolean;
}

export interface PendingAdmin {
  id: number;
  name: string;
  email: string;
  requestedAt: string;
  subjects: TeamSubject[];
}

export interface TeamAdmin {
  id: number;
  name: string;
  email: string;
  since: string;
  subjects: TeamSubject[];
}

/** GET /admin/team (owner only). */
export interface TeamData {
  pending: PendingAdmin[];
  admins: TeamAdmin[];
  maxPerSubject: number;
}

/** "5 min ago", "3 hours ago", "Yesterday", "4 days ago", then the date. Takes the ISO time the API sends. */
export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const minutes = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return formatDate(iso);
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}
