import type { ExamQuestion } from "@/lib/mock/assessments";
import type { PreviewStatus } from "@/lib/mock/preview";
import type { Subject } from "@/lib/mock/subjects";

export interface LiveSubject extends Subject {
  featuredLoCode: string;
  featuredLoTitle: string;
  featuredSummary: string;
}

export interface PlatformMetrics {
  totalSubjects: number;
  publishedSubjects: number;
  totalUnits: number;
  totalConcepts: number;
  publishedConcepts: number;
  totalObjectives: number;
  activeObjectivesCount: number;
  avgConceptMinutes: number;
  totalAssessments: number;
  totalQuestions: number;
  totalResources: number;
  completedConceptsTotal: number;
  assessmentsPassedTotal: number;
  averageScorePercent: number;
  streakDays: number;
  weeklyHoursDone: number;
  weeklyTargetHours: number;
}

export interface LandingContent {
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  howItWorksTitle: string;
  howItWorksDescription: string;
}

export interface LivePreviewConcept {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  videoLength: string;
  status: PreviewStatus;
}

export interface LivePreviewObjective {
  subject: string;
  code: string;
  title: string;
  concepts: LivePreviewConcept[];
  assessment: {
    id: string;
    title: string;
    questions: number;
    minutes: number;
  };
}

export type CatalogSearchKind = "subject" | "objective" | "concept" | "assessment" | "resource" | "page";

export interface CatalogSearchItem {
  id: string;
  kind: CatalogSearchKind;
  title: string;
  subtitle: string;
  badge: string;
  href: string;
}

export interface PlatformCatalog {
  subjects: LiveSubject[];
  metrics: PlatformMetrics;
  landingContent: LandingContent;
  previewObjective: LivePreviewObjective;
  previewCompleted: number;
  previewTotal: number;
  previewPercent: number;
  previewQuestion: ExamQuestion;
  searchItems: CatalogSearchItem[];
}

export const DATA_UPDATED_EVENT = "nutshell:data-updated";

export function notifyPlatformDataUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT));
  }
}
