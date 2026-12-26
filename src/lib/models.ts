/**
 * Shared canonical domain models for the Nutshell frontend.
 *
 * This module unifies the data representations across:
 *   - Admin Lesson Editor (`AdminLessons.tsx`) and Student Concept Viewer (`CourseViewer.tsx`)
 *   - Admin Learning Outcomes Manager (`AdminOutcomes.tsx`) and Student Subject / Course hierarchy
 *   - Question Bank (`AdminQuestionBank.tsx`), Exam Builder (`AdminExams.tsx`), and Student Assessment (`TakeAssessmentPage`)
 *   - Admin Events (`AdminEvents.tsx`), Student Events (`/events`), and Dashboard activity
 *   - Resource Library (`/resources` and concept-level PDF / reference attachments)
 *
 * Adapters are provided so existing mock data (`src/lib/mock/courses.ts`) and backend responses
 * (`GET /subjects/:slug/course`, `GET /admin/concepts/:id`) normalize into one compatible model.
 */

export const OPTION_KEYS = ["A", "B", "C", "D"] as const;
export type OptionKey = (typeof OPTION_KEYS)[number];

export type QuestionType = "multiple_choice" | "true_false" | "numeric" | "short_text";

export type QuestionFigureKey =
  | "force-angle"
  | "inclined-plane"
  | "reaction-energy"
  | "membrane-transport"
  | "riemann-integral"
  | "projectile-arc";

export interface QuestionOption {
  key: OptionKey;
  label: string;
}

export interface UnifiedQuestion {
  id: string;
  numericId?: number;
  subjectId?: number;
  subject?: string;
  lo: string;
  type: QuestionType;
  prompt: string;
  options: QuestionOption[];
  correctKey: OptionKey;
  /** Used when type is 'numeric' or 'short_text', or alongside correctKey for backward compatibility */
  correctAnswer?: string;
  /** Numeric tolerance (e.g. 0.05) when type is 'numeric' */
  numericTolerance?: number;
  explanation: string;
  figure?: QuestionFigureKey;
  imageUrl?: string;
  imageAlt?: string;
}

export interface ConceptResource {
  id: string;
  title: string;
  description: string;
  type: "pdf" | "reference" | "worksheet";
  url: string;
  subjectId: number;
  subject: string;
  lo: string;
  conceptId?: string;
  pages?: number;
  fileSize?: string;
}

export interface ReadingSection {
  heading: string;
  body: string;
}

export interface StructuredReading {
  title: string;
  intro: string;
  keyIdea: string;
  sections: ReadingSection[];
  /** Raw Markdown representation used by the unified Admin lesson editor and student Markdown renderer */
  markdown: string;
}

export interface UnifiedConcept {
  id: string;
  numericId?: number;
  subjectId: number;
  subject: string;
  lo: string;
  loTitle?: string;
  title: string;
  summary: string;
  minutes: number;
  order: number;
  published: boolean;
  videoUrl: string;
  videoCaption: string;
  videoLength: string;
  reading: StructuredReading;
  explanation: string;
  resources: ConceptResource[];
  quiz: UnifiedQuestion[];
  updatedAt?: string;
  author?: string | null;
}

export interface LearningOutcomeRecord {
  id: string;
  subjectId: number;
  subject: string;
  code: string; // e.g., "LO 1.2"
  title: string; // e.g., "Newton's Laws of Motion"
  description: string;
  order: number;
  published: boolean;
  conceptIds: string[];
  assessmentId?: string;
  updatedAt: string;
}

export interface UnifiedEventRecord {
  id: number;
  ownerId?: number;
  subjectId: number | null;
  subject: string;
  userId?: number | null;
  type: "concept_started" | "concept_completed" | "assessment_submitted" | "streak_reached" | "other";
  title: string;
  description: string;
  text: string;
  startsAt: string;
  endsAt: string;
  occurredAt: string;
  location: string;
  url: string;
  href: string;
  published: boolean;
  updatedAt: string;
}

/**
 * Converts structured reading fields (`title`, `intro`, `keyIdea`, `sections`) into clean Markdown
 * so legacy mock courses can be edited in the Admin lesson editor and rendered uniformly.
 */
export function structuredReadingToMarkdown(reading: {
  title: string;
  intro: string;
  keyIdea: string;
  sections: ReadingSection[];
}): string {
  const parts: string[] = [];
  if (reading.title) {
    parts.push(`## ${reading.title}`);
  }
  if (reading.intro) {
    parts.push(reading.intro);
  }
  if (reading.keyIdea) {
    parts.push(`> **Key idea:** ${reading.keyIdea}`);
  }
  for (const section of reading.sections) {
    parts.push(`### ${section.heading}\n\n${section.body}`);
  }
  return parts.join("\n\n");
}

/**
 * Parses a Markdown explanation authored in AdminLessons into a `StructuredReading` object
 * so both structured and Markdown-first concepts work seamlessly in `CourseViewer`.
 */
export function markdownToStructuredReading(markdown: string, fallbackTitle: string): StructuredReading {
  const trimmed = (markdown || "").trim();
  if (!trimmed) {
    return {
      title: fallbackTitle,
      intro: "This concept lesson introduces the core principles and worked applications for this objective.",
      keyIdea: "",
      sections: [],
      markdown: "",
    };
  }

  const lines = trimmed.split(/\r?\n/);
  let title = fallbackTitle;
  let keyIdea = "";
  const introParagraphs: string[] = [];
  const sections: ReadingSection[] = [];
  let currentSection: { heading: string; lines: string[] } | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith("## ") && title === fallbackTitle && !currentSection && introParagraphs.length === 0) {
      title = line.slice(3).trim() || fallbackTitle;
      continue;
    }
    if (line.startsWith("> ")) {
      const quoteText = line.replace(/^>\s*(\*\*Key idea:\*\*\s*)?/i, "").trim();
      if (quoteText && !keyIdea) {
        keyIdea = quoteText;
        continue;
      }
    }
    if (line.startsWith("### ")) {
      if (currentSection) {
        sections.push({
          heading: currentSection.heading,
          body: currentSection.lines.join("\n").trim(),
        });
      }
      currentSection = { heading: line.slice(4).trim(), lines: [] };
      continue;
    }
    if (currentSection) {
      currentSection.lines.push(rawLine);
    } else {
      introParagraphs.push(rawLine);
    }
  }

  if (currentSection) {
    sections.push({
      heading: currentSection.heading,
      body: currentSection.lines.join("\n").trim(),
    });
  }

  const intro = introParagraphs.join("\n").trim() || fallbackTitle;

  return {
    title,
    intro,
    keyIdea,
    sections,
    markdown: trimmed,
  };
}

/**
 * Evaluates whether a student's answer to a UnifiedQuestion is correct.
 */
export function isQuestionAnswerCorrect(question: UnifiedQuestion, givenValue: string | undefined): boolean {
  if (!givenValue) return false;
  const trimmed = givenValue.trim();
  if (!trimmed) return false;

  if (question.type === "numeric" && question.correctAnswer) {
    const expected = Number(question.correctAnswer);
    const actual = Number(trimmed);
    const tol = question.numericTolerance ?? 0.05;
    if (!Number.isNaN(expected) && !Number.isNaN(actual)) {
      return Math.abs(actual - expected) <= tol;
    }
  }

  if (question.type === "short_text" && question.correctAnswer) {
    const normalizedExpected = question.correctAnswer.trim().toLowerCase();
    const normalizedActual = trimmed.toLowerCase();
    if (normalizedActual === normalizedExpected) return true;
  }

  return trimmed.toUpperCase() === question.correctKey;
}
