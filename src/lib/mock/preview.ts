import { getExamQuestions, LO_EXAMS, type ExamQuestion } from "./assessments";
import { getCourse } from "./courses";

export type PreviewStatus = "done" | "current" | "upcoming";

export interface PreviewConcept {
  title: string;
  summary: string;
  /** Length of the written lesson */
  minutes: number;
  /** Length of the lesson video, e.g. "9:40" */
  videoLength: string;
  status: PreviewStatus;
}

interface PreviewObjective {
  subject: string;
  code: string;
  title: string;
  concepts: PreviewConcept[];
  assessment: { title: string; questions: number; minutes: number };
}

const course = getCourse("physics");
const quizId = course?.assessment?.id;
const quiz = LO_EXAMS.find((exam) => exam.id === quizId);
if (!course || !quiz) throw new Error('mock/preview.ts expects a "physics" course that ends in an objective quiz');

const quizQuestions = getExamQuestions(quiz.id);
const firstOpen = course.concepts.findIndex((concept) => !course.completedByDefault.includes(concept.id));

/**
 * One learning objective used to illustrate the product on the landing and auth screens, and as the
 * student's current objective on the dashboard and subjects page. It is read from the Physics course
 * the student can actually open, and its assessment line from the quiz they can actually take, so the
 * numbers shown here always match the app.
 */
export const PREVIEW_OBJECTIVE: PreviewObjective = {
  subject: "Physics",
  code: course.objectiveCode,
  title: course.objectiveTitle,
  concepts: course.concepts.map((concept, index) => ({
    title: concept.title,
    summary: concept.summary,
    minutes: concept.minutes,
    videoLength: concept.videoLength,
    status: course.completedByDefault.includes(concept.id) ? "done" : index === firstOpen ? "current" : "upcoming",
  })),
  assessment: {
    title: "Objective quiz",
    questions: quizQuestions.length,
    minutes: quiz.minutes,
  },
};

/** The F = ma question, shown on the landing page to illustrate a quiz. */
export const PREVIEW_QUESTION: ExamQuestion =
  quizQuestions.find((question) => question.id === "phys-4") ?? quizQuestions[0];

export const PREVIEW_COMPLETED = PREVIEW_OBJECTIVE.concepts.filter((c) => c.status === "done").length;
export const PREVIEW_TOTAL = PREVIEW_OBJECTIVE.concepts.length;
export const PREVIEW_PERCENT = Math.round((PREVIEW_COMPLETED / PREVIEW_TOTAL) * 100);
