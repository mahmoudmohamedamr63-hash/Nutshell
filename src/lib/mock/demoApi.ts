import { ApiError } from "@/lib/apiError";
import type { Session } from "@/lib/auth";
import type {
  AdminMe,
  BankQuestion,
  BankQuestionInput,
  ConceptDetail,
  ConceptInput,
  ConceptSummary,
  ContentItem,
  EventDetail,
  EventInput,
  ExamDetail,
  ExamInput,
  ExamSummary,
  LearningOutcomeInput,
  LearningOutcomeRecord,
  OverviewData,
  PendingAdmin,
  QuestionInput,
  QuestionRecord,
  StudentRow,
  SubjectInfo,
  TeamAdmin,
  TeamData,
} from "@/lib/admin";
import { SUBJECTS } from "@/lib/mock/subjects";
import { COURSES, INITIAL_RESOURCES, type Course } from "@/lib/mock/courses";
import { COMPREHENSIVE_EXAMS, LO_EXAMS, QUESTION_SETS, type ExamQuestion } from "@/lib/mock/assessments";
import { CURRENT_USER } from "@/lib/mock/user";
import { USER_STATS, WEEKLY_STUDY } from "@/lib/mock/progress";
import { EMPTY_DASHBOARD, type DashboardResponse } from "@/lib/dashboard";
import {
  isQuestionAnswerCorrect,
  markdownToStructuredReading,
  structuredReadingToMarkdown,
  type ConceptResource,
} from "@/lib/models";
import {
  notifyPlatformDataUpdated,
  type CatalogSearchItem,
  type LiveSubject,
  type PlatformCatalog,
} from "@/lib/catalog";
import { assessmentHref, ROUTES, subjectHref, subjectSlug } from "@/lib/routes";
import { getSubjectAsset } from "@/lib/subjectAssets";
import { WEEKLY_HOURS_DONE } from "@/lib/mock/progress";

const LATENCY_MS = 180;
const MAX_ADMINS_PER_SUBJECT = 2;

/**
 * Stands in for the backend while NEXT_PUBLIC_API_URL is not set, so the whole site—including the student
 * learning platform, assessments, events, resource library, and admin console—can be explored coherently
 * without the production backend running.
 *
 * Notice on non-production persistence:
 * Demo edits live in browser memory for the current session (and reset on full page reload).
 */

const subjects = SUBJECTS.map(({ id, name, category }) => ({ id, name, category }));
const subjectName = (id: number | null | undefined) =>
  id ? (subjects.find((s) => s.id === id)?.name ?? "General") : "All subjects";
const subjectIdBySlug = (slug: string) => subjects.find((s) => subjectSlug(s.name) === slug)?.id;
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();
const ahead = (hours: number) => new Date(Date.now() + hours * 3600000).toISOString();

let nextId = 200;
const newId = () => nextId++;

let demoUserProfile = {
  name: CURRENT_USER.name,
  email: CURRENT_USER.email,
  grade: "11",
  role: "student" as "student" | "admin",
  isOwner: false,
};

let demoNotificationPrefs = {
  assessments: true,
  lessons: true,
  weekly: false,
};

const learningOutcomes: LearningOutcomeRecord[] = [
  {
    id: "lo-phys-1-2",
    subjectId: 2,
    subject: "Physics",
    code: "LO 1.2",
    title: "Newton's Laws of Motion",
    description:
      "Analyze inertial reference frames, resolve force vectors on horizontal and inclined planes, and apply Newton's three laws.",
    order: 1,
    published: true,
    conceptIds: ["first-law", "force-acceleration", "action-reaction"],
    assessmentId: "physics-newton",
    updatedAt: ago(240),
  },
  {
    id: "lo-phys-2-1",
    subjectId: 2,
    subject: "Physics",
    code: "LO 2.1",
    title: "Gravitational Fields and Orbits",
    description:
      "Apply Newton's law of universal gravitation to planetary orbits, field strength, and satellite motion.",
    order: 2,
    published: true,
    conceptIds: [],
    updatedAt: ago(720),
  },
  {
    id: "lo-chem-2-1",
    subjectId: 3,
    subject: "Chemistry",
    code: "LO 2.1",
    title: "Chemical Kinetics and Rates",
    description:
      "Determine experimental rate laws, calculate rate constants and half-lives, and interpret activation energy diagrams.",
    order: 1,
    published: true,
    conceptIds: ["rate-laws", "activation-energy", "half-life"],
    assessmentId: "chemistry-kinetics",
    updatedAt: ago(360),
  },
  {
    id: "lo-chem-1-4",
    subjectId: 3,
    subject: "Chemistry",
    code: "LO 1.4",
    title: "Organic Functional Groups",
    description: "Identify alcohols, carboxylic acids, esters, and amines by structure and characteristic reactions.",
    order: 2,
    published: true,
    conceptIds: [],
    updatedAt: ago(1440),
  },
  {
    id: "lo-math-3-4",
    subjectId: 1,
    subject: "Mathematics",
    code: "LO 3.4",
    title: "Integration Techniques",
    description:
      "Evaluate indefinite and definite integrals using substitution, integration by parts, and partial fractions.",
    order: 1,
    published: true,
    conceptIds: ["substitution", "by-parts", "partial-fractions", "definite-integrals"],
    assessmentId: "math-integration",
    updatedAt: ago(480),
  },
  {
    id: "lo-math-3-1",
    subjectId: 1,
    subject: "Mathematics",
    code: "LO 3.1",
    title: "Quadratic and Polynomial Equations",
    description: "Solve polynomial equations, analyze discriminant conditions, and relate roots to coefficients.",
    order: 2,
    published: true,
    conceptIds: [],
    updatedAt: ago(1800),
  },
  {
    id: "lo-bio-1-1",
    subjectId: 4,
    subject: "Biology",
    code: "LO 1.1",
    title: "The Cell Membrane",
    description:
      "Explain the fluid mosaic model of membrane structure and compare passive diffusion, osmosis, and active transport.",
    order: 1,
    published: true,
    conceptIds: ["membrane-structure", "passive-transport", "active-transport"],
    updatedAt: ago(600),
  },
  {
    id: "lo-mech-2-1",
    subjectId: 11,
    subject: "Mechanics",
    code: "LO 2.1",
    title: "Work and Energy",
    description:
      "Calculate work done by constant forces, apply the work-energy theorem, and conserve mechanical energy.",
    order: 1,
    published: true,
    conceptIds: ["work", "kinetic-energy", "energy-conservation"],
    assessmentId: "midterm-mechanics",
    updatedAt: ago(500),
  },
];

const resources: ConceptResource[] = [...INITIAL_RESOURCES];

interface DemoConcept {
  id: number;
  slugId: string;
  subjectId: number;
  lo: string;
  title: string;
  summary: string;
  minutes: number;
  order: number;
  published: boolean;
  videoUrl: string;
  videoCaption: string;
  explanation: string;
  resources: ConceptResource[];
  quiz: QuestionRecord[];
  updatedAt: string;
}

interface DemoExam extends ExamInput {
  id: number;
  updatedAt: string;
}

const ABC = (a: string, b: string, c: string, d?: string) => [
  { key: "A" as const, label: a },
  { key: "B" as const, label: b },
  { key: "C" as const, label: c },
  ...(d ? [{ key: "D" as const, label: d }] : []),
];

function record(subjectId: number, lo: string, input: QuestionInput, conceptId: number | null): QuestionRecord {
  return {
    ...input,
    id: newId(),
    subjectId,
    conceptId,
    lo,
    questionType: input.questionType ?? "multiple_choice",
    explanation: input.explanation ?? "",
    createdAt: ago(60),
  };
}

const bank: BankQuestion[] = [
  {
    ...record(
      2,
      "LO 1.2",
      {
        prompt:
          "A block of mass 5 kg is pulled along a frictionless surface by a force of 20 N at an angle of 30° above the horizontal. What is the acceleration of the block?",
        options: ABC("3.46 m/s²", "4.00 m/s²", "2.50 m/s²", "1.73 m/s²"),
        correctKey: "A",
        questionType: "multiple_choice",
        figure: "force-angle",
        explanation:
          "Only the horizontal component of the force accelerates the block: a = F·cos 30° / m = 20 × 0.866 / 5 ≈ 3.46 m/s².",
      },
      null
    ),
    subject: "Physics",
  },
  {
    ...record(
      2,
      "LO 1.2",
      {
        prompt: "What net force (in newtons, N) is needed to accelerate a 2 kg mass at 3 m/s²?",
        options: ABC("1.5 N", "5 N", "6 N", "9 N"),
        correctKey: "C",
        questionType: "numeric",
        correctAnswer: "6",
        numericTolerance: 0.05,
        explanation: "Newton's second law: F = ma = 2 kg × 3 m/s² = 6 N.",
      },
      null
    ),
    subject: "Physics",
  },
  {
    ...record(
      2,
      "LO 2.1",
      {
        prompt: "What happens to gravitational potential energy as an object falls toward Earth?",
        options: ABC("It increases", "It decreases", "It stays the same"),
        correctKey: "B",
        questionType: "multiple_choice",
        explanation: "Height h drops, so gravitational potential energy PE = mgh decreases.",
      },
      null
    ),
    subject: "Physics",
  },
  {
    ...record(
      3,
      "LO 2.1",
      {
        prompt: "A catalyst increases the rate of a chemical reaction by:",
        options: ABC(
          "Raising the temperature of the mixture",
          "Lowering the activation energy barrier",
          "Increasing the equilibrium constant",
          "Increasing the energy of the products"
        ),
        correctKey: "B",
        questionType: "multiple_choice",
        figure: "reaction-energy",
        explanation:
          "A catalyst opens an alternative pathway with a lower activation energy without changing ΔH or K_eq.",
      },
      null
    ),
    subject: "Chemistry",
  },
  {
    ...record(
      3,
      "LO 1.4",
      {
        prompt: "Which functional group defines an alcohol?",
        options: ABC("-OH (hydroxyl)", "-COOH (carboxyl)", "-NH2 (amino)", "-CHO (carbonyl)"),
        correctKey: "A",
        questionType: "short_text",
        correctAnswer: "-OH",
        explanation:
          "Alcohols are characterized by a hydroxyl (-OH) functional group bonded to a saturated carbon atom.",
      },
      null
    ),
    subject: "Chemistry",
  },
  {
    ...record(
      1,
      "LO 3.4",
      {
        prompt: "Evaluate the definite integral ∫₀^π sin x dx.",
        options: ABC("0", "1", "2", "3.14"),
        correctKey: "C",
        questionType: "numeric",
        correctAnswer: "2",
        numericTolerance: 0.01,
        figure: "riemann-integral",
        explanation: "An antiderivative of sin x is −cos x, so (−cos π) − (−cos 0) = 1 + 1 = 2.",
      },
      null
    ),
    subject: "Mathematics",
  },
  {
    ...record(
      1,
      "LO 3.1",
      {
        prompt: "Solve for x: 2x² − 8 = 0",
        options: ABC("x = ±2", "x = 4", "x = ±4"),
        correctKey: "A",
        questionType: "multiple_choice",
        explanation: "2x² = 8 => x² = 4 => x = ±2.",
      },
      null
    ),
    subject: "Mathematics",
  },
];

// Seed concepts from the canonical COURSES mock so AdminLessons and Student CourseViewer share the exact same lessons!
const concepts: DemoConcept[] = [];
const completedConceptSlugs = new Set<string>();

const SLUG_TO_SUBJECT_ID: Record<string, number> = {
  mathematics: 1,
  physics: 2,
  chemistry: 3,
  biology: 4,
  mechanics: 11,
};

for (const [slug, course] of Object.entries(COURSES)) {
  const sid = SLUG_TO_SUBJECT_ID[slug] ?? 2;
  for (const cId of course.completedByDefault) {
    completedConceptSlugs.add(cId);
  }
  course.concepts.forEach((c, idx) => {
    const cid = newId();
    concepts.push({
      id: cid,
      slugId: c.id,
      subjectId: sid,
      lo: course.objectiveCode,
      title: c.title,
      summary: c.summary,
      minutes: c.minutes,
      order: idx + 1,
      published: true,
      videoUrl: c.videoUrl ?? "https://www.youtube.com/watch?v=kKKM8Y-u7ds",
      videoCaption: c.videoCaption ?? `${c.videoLength}, Concept video lesson`,
      explanation: c.explanation ?? structuredReadingToMarkdown(c.reading),
      resources: c.resources ?? [],
      quiz: [
        record(
          sid,
          course.objectiveCode,
          {
            prompt: `Which statement best summarizes the key principle of "${c.title}"?`,
            options: ABC(
              c.reading.keyIdea || c.summary,
              "The rate is independent of all physical parameters.",
              "Energy and momentum are never conserved in this system."
            ),
            correctKey: "A",
            explanation: c.reading.keyIdea || c.summary,
          },
          cid
        ),
      ],
      updatedAt: ago(120 + idx * 45),
    });
  });
}

const INITIAL_CONCEPT_COUNTS: Record<number, number> = {};
const INITIAL_LO_COUNTS: Record<number, number> = {};
const INITIAL_COMPLETED_COUNT = completedConceptSlugs.size;

for (const s of SUBJECTS) {
  INITIAL_CONCEPT_COUNTS[s.id] = concepts.filter((c) => c.subjectId === s.id && c.published !== false).length;
  INITIAL_LO_COUNTS[s.id] = learningOutcomes.filter((lo) => lo.subjectId === s.id && lo.published !== false).length;
}

const exams: DemoExam[] = [
  {
    id: newId(),
    subjectId: 2,
    kind: "midterm",
    lo: "LO 1.2",
    title: "Physics Midterm: Forces & Equilibrium",
    description: "Covers Newton's laws, vector decomposition on inclined planes, and translational equilibrium.",
    minutes: 45,
    published: true,
    questionIds: bank.filter((q) => q.subjectId === 2).map((q) => q.id),
    updatedAt: ago(1500),
  },
  {
    id: newId(),
    subjectId: 3,
    kind: "midterm",
    lo: "LO 2.1",
    title: "Chemistry Midterm: Kinetics & Functional Groups",
    description: "Covers experimental rate laws, activation energy, catalysts, and organic functional groups.",
    minutes: 45,
    published: true,
    questionIds: bank.filter((q) => q.subjectId === 3).map((q) => q.id),
    updatedAt: ago(2100),
  },
];

const team: { pending: PendingAdmin[]; admins: TeamAdmin[] } = {
  pending: [
    {
      id: newId(),
      name: "Youssef Adel",
      email: "youssef.a@example.com",
      requestedAt: ago(90),
      subjects: [{ id: 3, name: "Chemistry" }],
    },
  ],
  admins: [
    {
      id: newId(),
      name: "Nadia Fouad",
      email: "nadia.f@example.com",
      since: ago(60 * 24 * 20),
      subjects: [
        { id: 2, name: "Physics" },
        { id: 1, name: "Mathematics" },
      ],
    },
  ],
};

const events: EventDetail[] = [
  {
    id: newId(),
    ownerId: 1,
    subjectId: 2,
    subject: "Physics",
    userId: null,
    type: "other",
    title: "Physics Problem-Solving Workshop: Inclined Planes & Tension",
    description:
      "Live guided walkthrough of multi-body free-body diagrams, pulley tension systems, and exam-style vector decomposition problems for Grade 10 and 11.",
    text: "Physics Problem-Solving Workshop: Inclined Planes & Tension",
    startsAt: ahead(28),
    endsAt: ahead(29.5),
    occurredAt: ago(60),
    location: "Live Online Seminar, Room A",
    url: "https://meet.google.com/nutshell-physics-lo12",
    href: "/events",
    published: true,
    updatedAt: ago(60),
    createdAt: ago(60),
  },
  {
    id: newId(),
    ownerId: 1,
    subjectId: 3,
    subject: "Chemistry",
    userId: null,
    type: "other",
    title: "Chemical Kinetics & Arrhenius Review Session",
    description:
      "Interactive review covering first-order half-life calculations, initial-rate tables, and catalytic reaction coordinate diagrams before the objective quiz.",
    text: "Chemical Kinetics & Arrhenius Review Session",
    startsAt: ahead(76),
    endsAt: ahead(77),
    occurredAt: ago(180),
    location: "Science Lab 204 & Stream",
    url: "https://meet.google.com/nutshell-chem-kinetics",
    href: "/events",
    published: true,
    updatedAt: ago(180),
    createdAt: ago(180),
  },
  {
    id: newId(),
    ownerId: 1,
    subjectId: 1,
    subject: "Mathematics",
    userId: null,
    type: "concept_completed",
    title: "Calculus Integration Clinic: By Parts & Partial Fractions",
    description:
      "Worked past-paper examples on choosing u via LIATE, resolving rational denominators, and trigonometric substitutions.",
    text: "Calculus Integration Clinic: By Parts & Partial Fractions",
    startsAt: ahead(148),
    endsAt: ahead(149.5),
    occurredAt: ago(420),
    location: "Mathematics Lecture Hall",
    url: "https://meet.google.com/nutshell-math-lo34",
    href: "/events",
    published: true,
    updatedAt: ago(420),
    createdAt: ago(420),
  },
];

interface DemoNotification {
  id: string;
  title: string;
  detail: string;
  href: string;
  read: boolean;
  createdAt: string;
}

const notifications: DemoNotification[] = [
  {
    id: "notif-1",
    title: "New quiz available",
    detail: "Physics, LO 1.2, Newton's Laws of Motion",
    href: "/assessments/physics-newton",
    read: false,
    createdAt: ago(45),
  },
  {
    id: "notif-2",
    title: "Upcoming workshop",
    detail: "Physics Problem-Solving Workshop tomorrow",
    href: "/events",
    read: false,
    createdAt: ago(120),
  },
  {
    id: "notif-3",
    title: "New reference sheet added",
    detail: "Work, Kinetic Energy & Conservation PDF in Mechanics",
    href: "/resources",
    read: true,
    createdAt: ago(60 * 24),
  },
];

const students: StudentRow[] = [
  {
    id: 1,
    name: "Mariam Khaled",
    email: "mariam.k@example.com",
    grade: "10",
    joined: ago(60 * 24 * 40),
    conceptsCompleted: 18,
    assessmentsPassed: 5,
    averageScore: 94,
    streakDays: 9,
    subjectProgress: [
      { subjectId: 2, subject: "Physics", loCode: "LO 1.2", completedConcepts: 3, totalConcepts: 3, progress: 100 },
      { subjectId: 1, subject: "Mathematics", loCode: "LO 3.4", completedConcepts: 4, totalConcepts: 4, progress: 100 },
      { subjectId: 3, subject: "Chemistry", loCode: "LO 2.1", completedConcepts: 2, totalConcepts: 3, progress: 67 },
    ],
    recentAssessments: [
      {
        examId: "physics-newton",
        title: "Newton's Laws of Motion",
        subject: "Physics",
        scorePercent: 100,
        completedAt: ago(60 * 18),
      },
      {
        examId: "math-integration",
        title: "Integration Techniques",
        subject: "Mathematics",
        scorePercent: 92,
        completedAt: ago(60 * 48),
      },
    ],
    recentActivity: [
      { text: 'Completed "Action and reaction" in Physics (LO 1.2)', occurredAt: ago(120) },
      { text: 'Scored 100% on "Newton\'s Laws of Motion" quiz', occurredAt: ago(60 * 18) },
    ],
  },
  {
    id: 2,
    name: "Omar Hassan",
    email: "omar.h@example.com",
    grade: "11",
    joined: ago(60 * 24 * 31),
    conceptsCompleted: 14,
    assessmentsPassed: 4,
    averageScore: 88,
    streakDays: 5,
    subjectProgress: [
      { subjectId: 2, subject: "Physics", loCode: "LO 1.2", completedConcepts: 2, totalConcepts: 3, progress: 67 },
      { subjectId: 11, subject: "Mechanics", loCode: "LO 2.1", completedConcepts: 3, totalConcepts: 3, progress: 100 },
    ],
    recentAssessments: [
      {
        examId: "midterm-mechanics",
        title: "Mechanics Midterm",
        subject: "Mechanics",
        scorePercent: 88,
        completedAt: ago(60 * 24 * 2),
      },
    ],
    recentActivity: [
      { text: 'Submitted "Mechanics Midterm" (88%)', occurredAt: ago(60 * 24 * 2) },
      { text: 'Completed "Conservation of energy" in Mechanics', occurredAt: ago(60 * 24 * 3) },
    ],
  },
  {
    id: 3,
    name: "Lina Farouk",
    email: "lina.f@example.com",
    grade: "11",
    joined: ago(60 * 24 * 12),
    conceptsCompleted: 9,
    assessmentsPassed: 2,
    averageScore: 85,
    streakDays: 3,
    subjectProgress: [
      { subjectId: 4, subject: "Biology", loCode: "LO 1.1", completedConcepts: 2, totalConcepts: 3, progress: 67 },
      { subjectId: 3, subject: "Chemistry", loCode: "LO 2.1", completedConcepts: 1, totalConcepts: 3, progress: 33 },
    ],
    recentAssessments: [
      {
        examId: "chemistry-kinetics",
        title: "Chemical Kinetics and Rates",
        subject: "Chemistry",
        scorePercent: 85,
        completedAt: ago(60 * 36),
      },
    ],
    recentActivity: [{ text: 'Completed "Passive transport" in Biology (LO 1.1)', occurredAt: ago(300) }],
  },
  {
    id: 4,
    name: "Ahmed Sami",
    email: "ahmed.s@example.com",
    grade: "10",
    joined: ago(60 * 24 * 3),
    conceptsCompleted: 4,
    assessmentsPassed: 1,
    averageScore: 80,
    streakDays: 2,
    subjectProgress: [
      { subjectId: 2, subject: "Physics", loCode: "LO 1.2", completedConcepts: 1, totalConcepts: 3, progress: 33 },
    ],
    recentAssessments: [],
    recentActivity: [{ text: 'Started "Newton\'s first law" in Physics (LO 1.2)', occurredAt: ago(540) }],
  },
];

const siteContent: ContentItem[] = [
  {
    page: "landing",
    section: "hero.title",
    type: "text",
    value: "Learn STEM one learning objective at a time.",
    published: true,
    updatedAt: ago(300),
  },
  {
    page: "landing",
    section: "hero.description",
    type: "text",
    value:
      "Nutshell breaks each subject into learning objectives and short concepts, with practice and an assessment for each.",
    published: true,
    updatedAt: ago(300),
  },
  {
    page: "landing",
    section: "howItWorks.description",
    type: "text",
    value: "Every subject follows the same structured path: Subject Learning Objective Concepts Assessment Progress.",
    published: true,
    updatedAt: ago(300),
  },
  {
    page: "privacy",
    section: "intro",
    type: "markdown",
    value: "We collect only the information needed to provide the learning service.",
    published: true,
    updatedAt: ago(600),
  },
  {
    page: "terms",
    section: "intro",
    type: "markdown",
    value: "Use Nutshell responsibly and keep your account secure.",
    published: true,
    updatedAt: ago(600),
  },
  {
    page: "help",
    section: "intro",
    type: "text",
    value: "Find answers or send a message to the Nutshell team.",
    published: true,
    updatedAt: ago(600),
  },
];

function adminCount(subjectId: number) {
  return team.admins.filter((a) => a.subjects.some((s) => s.id === subjectId)).length;
}

function withFull<T extends { id: number; name: string }>(items: T[]) {
  return items.map((s) => ({ ...s, full: adminCount(s.id) >= MAX_ADMINS_PER_SUBJECT }));
}

function pickSubjects(ids: number[]) {
  return subjects.filter((s) => ids.includes(s.id)).map(({ id, name }) => ({ id, name }));
}

function fail(message: string, status = 409): never {
  throw new ApiError(message, status);
}

const summary = (c: DemoConcept): ConceptSummary => ({
  id: c.id,
  subjectId: c.subjectId,
  subject: subjectName(c.subjectId),
  lo: c.lo,
  title: c.title,
  summary: c.summary,
  minutes: c.minutes,
  order: c.order,
  published: c.published,
  hasVideo: Boolean(c.videoUrl),
  hasExplanation: Boolean(c.explanation),
  quizCount: c.quiz.length,
  resourceCount: c.resources.length,
  author: "You",
  updatedAt: c.updatedAt,
});

const examSummary = (e: DemoExam): ExamSummary => ({
  id: e.id,
  subjectId: e.subjectId,
  subject: subjectName(e.subjectId),
  kind: e.kind,
  lo: e.lo,
  title: e.title,
  description: e.description,
  minutes: e.minutes,
  published: e.published ?? true,
  questionCount: e.questionIds.length,
  updatedAt: e.updatedAt,
});

function lastMonths(count: number) {
  const today = new Date();
  return Array.from({ length: count }, (_, i) =>
    new Date(today.getFullYear(), today.getMonth() - (count - 1 - i), 1).toLocaleDateString("en-GB", { month: "short" })
  );
}

function overview(): OverviewData {
  return {
    stats: [
      { label: "Students", value: String(students.length), trend: "+2 this month" },
      { label: "Lessons", value: String(concepts.length), trend: `+${concepts.length} active` },
      { label: "Questions in bank", value: String(bank.length), trend: `+${bank.length} verified` },
      { label: "Exams", value: String(exams.length), trend: `${learningOutcomes.length} learning outcomes` },
    ],
    chart: { labels: lastMonths(6), values: [1, 1, 2, 3, 3, students.length] },
    activity: [
      { text: "Nadia Fouad saved the lesson Force and acceleration (Physics, LO 1.2)", at: ago(180) },
      { text: "Nadia Fouad added a question to Chemistry (LO 2.1)", at: ago(1500) },
    ],
    pendingRequests: team.pending.length,
  };
}

function replaceAt<T extends { id: number }>(list: T[], id: number, next: T) {
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) fail("Not found.", 404);
  list[index] = next;
}

function remove<T extends { id: number }>(list: T[], id: number) {
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) fail("Not found.", 404);
  list.splice(index, 1);
}

/**
 * Builds a live Course object for a subject slug by combining the canonical LOs and in-memory concepts,
 * so any concept created or edited in AdminLessons immediately reflects in the student CourseViewer!
 */
export function getUnifiedDemoCourse(
  subjectSlugParam: string,
  requestedLoCode?: string
): (Course & { allObjectives?: LearningOutcomeRecord[] }) | undefined {
  const sid = subjectIdBySlug(subjectSlugParam);
  if (!sid) return undefined;

  const subjectConcepts = concepts
    .filter((c) => c.subjectId === sid && c.published !== false)
    .sort((a, b) => a.order - b.order || a.id - b.id);

  if (subjectConcepts.length === 0) {
    return COURSES[subjectSlugParam];
  }

  const subjectLos = learningOutcomes
    .filter((lo) => lo.subjectId === sid && lo.published !== false)
    .sort((a, b) => a.order - b.order);

  const activeLoCode = requestedLoCode || subjectLos[0]?.code || subjectConcepts[0].lo;
  const activeLo = subjectLos.find((lo) => lo.code === activeLoCode);
  const loConcepts = subjectConcepts.filter((c) => c.lo === activeLoCode);
  const displayConcepts = loConcepts.length > 0 ? loConcepts : subjectConcepts;

  const baseCourse = COURSES[subjectSlugParam];

  return {
    objectiveCode: activeLo?.code ?? displayConcepts[0].lo,
    objectiveTitle: activeLo?.title ?? baseCourse?.objectiveTitle ?? `Learning Objective ${displayConcepts[0].lo}`,
    objectiveDescription: activeLo?.description ?? baseCourse?.objectiveDescription,
    assessment: activeLo?.assessmentId
      ? { id: activeLo.assessmentId, label: "Objective quiz" }
      : baseCourse?.assessment,
    completedByDefault: displayConcepts
      .filter((c) => completedConceptSlugs.has(c.slugId) || completedConceptSlugs.has(String(c.id)))
      .map((c) => c.slugId || String(c.id)),
    allObjectives: subjectLos,
    concepts: displayConcepts.map((c) => ({
      id: c.slugId || String(c.id),
      title: c.title,
      summary: c.summary || c.title,
      minutes: c.minutes || 10,
      videoLength: c.videoCaption.split("·")[0]?.trim() || "10:00",
      videoUrl: c.videoUrl,
      videoCaption: c.videoCaption,
      explanation: c.explanation,
      resources: c.resources,
      reading: markdownToStructuredReading(c.explanation, c.title),
    })),
  };
}

export function getDemoLearningOutcomes(subjectId?: number): LearningOutcomeRecord[] {
  return learningOutcomes
    .filter((lo) => !subjectId || lo.subjectId === subjectId)
    .sort((a, b) => a.subjectId - b.subjectId || a.order - b.order);
}

export function getDemoResources(subjectId?: number): ConceptResource[] {
  return resources.filter((r) => !subjectId || r.subjectId === subjectId);
}

export function getDemoEvents(): EventDetail[] {
  return events
    .filter((e) => e.published !== false)
    .slice()
    .sort((a, b) => (a.startsAt || a.occurredAt || "").localeCompare(b.startsAt || b.occurredAt || ""));
}

export function getAllAvailableExams() {
  const adminMidtermsAndFinals = exams
    .filter((e) => e.published !== false)
    .map((e) => ({
      id: `admin-exam-${e.id}`,
      subject: subjectName(e.subjectId),
      kind: (e.kind === "final" ? "Final Examination" : "Midterm Exam") as "Midterm Exam" | "Final Examination",
      title: e.title,
      description: e.description || `${subjectName(e.subjectId)} ${e.kind} exam.`,
      weightLabel: e.kind === "final" ? "50% of grade" : "30% of grade",
      totalMinutes: e.minutes,
      questionsLabel: `${e.questionIds.length} questions`,
      locked: false,
    }));

  // Deduplicate by title with static COMPREHENSIVE_EXAMS
  const existingTitles = new Set(COMPREHENSIVE_EXAMS.map((ce) => ce.title.toLowerCase()));
  const extraComprehensive = adminMidtermsAndFinals.filter((e) => !existingTitles.has(e.title.toLowerCase()));

  return {
    objective: LO_EXAMS,
    comprehensive: [...COMPREHENSIVE_EXAMS, ...extraComprehensive],
  };
}

export function findUnifiedExam(
  examId: string
): { id: string; title: string; minutes: number; questions: ExamQuestion[] } | undefined {
  if (examId.startsWith("admin-exam-")) {
    const numId = Number(examId.replace("admin-exam-", ""));
    const found = exams.find((e) => e.id === numId);
    if (!found) return undefined;
    const qs: ExamQuestion[] = found.questionIds
      .map((qid) => bank.find((b) => b.id === qid))
      .filter((b): b is BankQuestion => Boolean(b))
      .map((b) => ({
        id: String(b.id),
        lo: b.lo,
        type: b.questionType ?? "multiple_choice",
        prompt: b.prompt,
        options: b.options,
        correctKey: b.correctKey,
        correctAnswer: b.correctAnswer,
        numericTolerance: b.numericTolerance,
        explanation: b.explanation,
        figure: b.figure,
        imageUrl: b.imageUrl,
        imageAlt: b.imageAlt,
      }));
    return { id: examId, title: found.title, minutes: found.minutes, questions: qs };
  }

  const loQuiz = LO_EXAMS.find((e) => e.id === examId);
  if (loQuiz) {
    return {
      id: loQuiz.id,
      title: loQuiz.title,
      minutes: loQuiz.minutes,
      questions: QUESTION_SETS[loQuiz.id] ?? [],
    };
  }

  const comp = COMPREHENSIVE_EXAMS.find((e) => e.id === examId);
  if (comp && !comp.locked && comp.totalMinutes) {
    return {
      id: comp.id,
      title: comp.title,
      minutes: comp.totalMinutes,
      questions: QUESTION_SETS[comp.id] ?? [],
    };
  }

  return undefined;
}

/**
 * Computes the complete, live platform catalog & metrics directly from the current backend/store state.
 * Any change to subjects, learning objectives, concepts, assessments, site content, or student completion
 * automatically updates the returned numbers across the Homepage, Dashboard, Subjects Explorer, and Command Palette.
 */
export function getLivePlatformCatalog(): PlatformCatalog {
  const publishedConceptsList = concepts.filter((c) => c.published !== false);
  const publishedLosList = learningOutcomes.filter((lo) => lo.published !== false);

  const liveSubjects: LiveSubject[] = SUBJECTS.map((s) => {
    const subjectLos = publishedLosList.filter((lo) => lo.subjectId === s.id).sort((a, b) => a.order - b.order);
    const subjectConcepts = publishedConceptsList
      .filter((c) => c.subjectId === s.id)
      .sort((a, b) => a.order - b.order || a.id - b.id);

    const deltaLos = subjectLos.length - (INITIAL_LO_COUNTS[s.id] ?? 0);
    const deltaConcepts = subjectConcepts.length - (INITIAL_CONCEPT_COUNTS[s.id] ?? 0);

    const units = Math.max(subjectLos.length, s.units + deltaLos);
    const totalSubConcepts = Math.max(subjectConcepts.length, s.concepts + deltaConcepts);
    const hasPublishedLessons = subjectConcepts.length > 0 || s.hasPublishedLessons;

    // Dynamically adjust progress if interactive concepts were completed or toggled
    const baseCompleted = Math.round((s.concepts * s.progress) / 100);
    const initialDoneInSub = COURSES[subjectSlug(s.name)]?.completedByDefault.length ?? 0;
    const currentDoneInSub = subjectConcepts.filter(
      (c) => completedConceptSlugs.has(c.slugId) || completedConceptSlugs.has(String(c.id))
    ).length;
    const adjustedCompleted = Math.max(
      0,
      Math.min(totalSubConcepts, baseCompleted + (currentDoneInSub - initialDoneInSub))
    );
    const progress = totalSubConcepts > 0 ? Math.round((adjustedCompleted / totalSubConcepts) * 100) : 0;

    const primaryLo = subjectLos[0];
    const asset = getSubjectAsset(s.name);

    return {
      ...s,
      units,
      concepts: totalSubConcepts,
      progress,
      hasPublishedLessons,
      featuredLoCode: primaryLo?.code ?? (hasPublishedLessons ? "LO 1.1" : "Curriculum"),
      featuredLoTitle: primaryLo?.title ?? `${s.name} Foundations`,
      featuredSummary: primaryLo?.description ?? subjectConcepts[0]?.summary ?? asset.motif,
    };
  });

  const totalSubjects = liveSubjects.length;
  const publishedSubjects = liveSubjects.filter((s) => s.hasPublishedLessons).length;
  const totalUnits = liveSubjects.reduce((sum, s) => sum + s.units, 0);
  const totalConcepts = liveSubjects.reduce((sum, s) => sum + s.concepts, 0);
  const publishedConcepts = publishedConceptsList.length;

  const initialTotalLos = Object.values(INITIAL_LO_COUNTS).reduce((a, b) => a + b, 0);
  const deltaTotalLos = publishedLosList.length - initialTotalLos;
  const totalObjectives = Math.max(publishedLosList.length, 48 + deltaTotalLos);
  const activeObjectivesCount = publishedLosList.length;

  const avgConceptMinutes =
    publishedConceptsList.length > 0
      ? Math.round(publishedConceptsList.reduce((sum, c) => sum + (c.minutes || 10), 0) / publishedConceptsList.length)
      : 12;

  const allExams = getAllAvailableExams();
  const totalAssessments = allExams.objective.length + allExams.comprehensive.length;

  const staticQuizQuestionCount = Object.values(QUESTION_SETS).reduce((sum, list) => sum + list.length, 0);
  const totalQuestions = bank.length + staticQuizQuestionCount;
  const totalResources = resources.length;

  const deltaCompleted = completedConceptSlugs.size - INITIAL_COMPLETED_COUNT;
  const completedConceptsTotal = completedConceptSlugs.size;

  const findLandingText = (sectionKey: string, fallback: string) => {
    const item = siteContent.find((c) => c.page === "landing" && c.section === sectionKey && c.published !== false);
    return item?.value?.trim() || fallback;
  };

  const landingContent = {
    heroEyebrow: findLandingText("hero.eyebrow", `Grade 10 & 11 STEM, ${totalSubjects} Subjects`),
    heroTitle: findLandingText("hero.title", "Learn STEM one learning objective at a time."),
    heroDescription: findLandingText(
      "hero.description",
      "Nutshell breaks each subject into canonical learning objectives, focused concept lectures, and timed assessments."
    ),
    howItWorksTitle: findLandingText("howItWorks.title", "From shell to core mastery."),
    howItWorksDescription: findLandingText(
      "howItWorks.description",
      "Every subject follows the same structured path: Subject Learning Objective Concepts Assessment Progress."
    ),
  };

  // Build live preview objective from the active Physics course (or first published course)
  const previewCourse = getUnifiedDemoCourse("physics") ?? Object.values(COURSES)[0];
  const previewQuizId = previewCourse.assessment?.id ?? "physics-newton";
  const unifiedQuiz = findUnifiedExam(previewQuizId);
  const previewQuestions = unifiedQuiz?.questions ?? QUESTION_SETS[previewQuizId] ?? [];
  const completedSet = new Set(previewCourse.completedByDefault);
  const firstOpenIdx = previewCourse.concepts.findIndex((c) => !completedSet.has(c.id));

  const previewConcepts = previewCourse.concepts.map((c, idx) => ({
    id: c.id,
    title: c.title,
    summary: c.summary,
    minutes: c.minutes,
    videoLength: c.videoLength,
    status: (completedSet.has(c.id)
      ? "done"
      : idx === (firstOpenIdx === -1 ? 0 : firstOpenIdx)
        ? "current"
        : "upcoming") as "done" | "current" | "upcoming",
  }));

  const previewCompleted = previewConcepts.filter((c) => c.status === "done").length;
  const previewTotal = Math.max(1, previewConcepts.length);
  const previewPercent = Math.round((previewCompleted / previewTotal) * 100);

  const previewObjective = {
    subject: "Physics",
    code: previewCourse.objectiveCode,
    title: previewCourse.objectiveTitle,
    concepts: previewConcepts,
    assessment: {
      id: previewQuizId,
      title: previewCourse.assessment?.label ?? "Objective quiz",
      questions: previewQuestions.length,
      minutes: unifiedQuiz?.minutes ?? 15,
    },
  };

  const bankPhysicsQ = bank.find((q) => q.subjectId === 2 && q.options.length >= 3);
  const previewQuestion: ExamQuestion = previewQuestions.find((q) => q.id === "phys-4") ??
    previewQuestions[0] ?? {
      id: String(bankPhysicsQ?.id ?? "phys-1"),
      lo: bankPhysicsQ?.lo ?? "LO 1.2",
      prompt: bankPhysicsQ?.prompt ?? "What net force is needed to accelerate a 2 kg mass at 3 m/s²?",
      options: bankPhysicsQ?.options ?? ABC("1.5 N", "5 N", "6 N", "9 N"),
      correctKey: bankPhysicsQ?.correctKey ?? "C",
      explanation: bankPhysicsQ?.explanation ?? "F = ma = 2 × 3 = 6 N.",
    };

  // Build search index for Global Command Palette (Cmd+K)
  const searchItems: CatalogSearchItem[] = [
    ...liveSubjects.map((s) => ({
      id: `sub-${s.id}`,
      kind: "subject" as const,
      title: s.name,
      subtitle: `${s.category}, ${s.units} units, ${s.concepts} concepts`,
      badge: s.hasPublishedLessons ? "Open" : "Catalogue",
      href: subjectHref(s.name),
    })),
    ...publishedLosList.map((lo) => ({
      id: `lo-${lo.id}`,
      kind: "objective" as const,
      title: `${lo.code}, ${lo.title}`,
      subtitle: `${lo.subject}: ${lo.description}`,
      badge: lo.subject,
      href: subjectHref(lo.subject, lo.code),
    })),
    ...publishedConceptsList.map((c) => {
      const subName = subjectName(c.subjectId);
      return {
        id: `concept-${c.id}`,
        kind: "concept" as const,
        title: c.title,
        subtitle: `${subName} (${c.lo}), ${c.minutes} min lesson`,
        badge: c.lo,
        href: subjectHref(subName, c.lo),
      };
    }),
    ...allExams.objective.map((ex) => ({
      id: `exam-${ex.id}`,
      kind: "assessment" as const,
      title: ex.title,
      subtitle: `${ex.subject}, ${ex.lo}, ${ex.minutes} min timed quiz`,
      badge: "Quiz",
      href: assessmentHref(ex.id),
    })),
    ...resources.map((r) => ({
      id: `res-${r.id}`,
      kind: "resource" as const,
      title: r.title,
      subtitle: `${r.subject}, ${r.lo}, PDF Reference`,
      badge: "PDF",
      href: ROUTES.resources,
    })),
    {
      id: "page-dashboard",
      kind: "page",
      title: "Student Dashboard",
      subtitle: "Continue learning, weekly study target, and recent activity",
      badge: "Workspace",
      href: ROUTES.dashboard,
    },
  ];

  return {
    subjects: liveSubjects,
    metrics: {
      totalSubjects,
      publishedSubjects,
      totalUnits,
      totalConcepts,
      publishedConcepts,
      totalObjectives,
      activeObjectivesCount,
      avgConceptMinutes,
      totalAssessments,
      totalQuestions,
      totalResources,
      completedConceptsTotal,
      assessmentsPassedTotal: USER_STATS.assessmentsPassed,
      averageScorePercent: USER_STATS.averageScore,
      streakDays: USER_STATS.streakDays,
      weeklyHoursDone: WEEKLY_HOURS_DONE,
      weeklyTargetHours: WEEKLY_STUDY.targetHours,
    },
    landingContent,
    previewObjective,
    previewCompleted,
    previewTotal,
    previewPercent,
    previewQuestion,
    searchItems,
  };
}

function route(path: string, method: string, body: unknown): unknown {
  const url = new URL(path, "http://demo.local");
  const p = url.pathname;
  const subjectFilter = Number(url.searchParams.get("subject")) || undefined;
  const id = Number(/\/(\d+)(?:\/|$)/.exec(p)?.[1]);
  const action = p.split("/").pop();

  // Auth endpoints
  if (method === "POST" && p === "/auth/login") {
    const email = ((body as { email?: string } | undefined)?.email ?? "").trim();
    const isAdmin = email.toLowerCase().startsWith("admin") || email.toLowerCase() === "admin@nutshell.edu.eg";
    demoUserProfile = {
      name: isAdmin ? "Demo Administrator" : CURRENT_USER.name,
      email: email || (isAdmin ? "admin@nutshell.edu" : CURRENT_USER.email),
      grade: isAdmin ? "" : "11",
      role: isAdmin ? "admin" : "student",
      isOwner: isAdmin,
    };
    const session: Session = { role: demoUserProfile.role, email: demoUserProfile.email, name: demoUserProfile.name };
    return session;
  }
  if (method === "POST" && p === "/auth/register") {
    const reg = body as { role?: string; grade?: string; name?: string; email?: string } | undefined;
    if (reg?.role !== "admin") {
      demoUserProfile = {
        name: (reg?.name || CURRENT_USER.name).trim(),
        email: (reg?.email || CURRENT_USER.email).trim(),
        grade: reg?.grade === "10" || reg?.grade === "11" ? reg.grade : "10",
        role: "student",
        isOwner: false,
      };
    }
    return { status: reg?.role === "admin" ? "pending" : "created" };
  }
  if (method === "POST" && (p === "/auth/logout" || p === "/auth/forgot-password" || p === "/auth/reset-password")) {
    return undefined;
  }
  if (method === "POST" && p === "/auth/change-password") {
    const input = body as { currentPassword?: string; newPassword?: string } | undefined;
    if (!input?.newPassword || input.newPassword.length < 8) {
      fail("Use at least 8 characters for your new password.", 400);
    }
    return undefined;
  }

  // Current user & account endpoints
  if (method === "GET" && p === "/me") {
    return demoUserProfile;
  }
  if (method === "PATCH" && p === "/me") {
    const patch = body as { name?: string; email?: string } | undefined;
    if (patch?.name) demoUserProfile.name = patch.name.trim();
    if (patch?.email) demoUserProfile.email = patch.email.trim();
    return demoUserProfile;
  }
  if (method === "GET" && p === "/me/notifications") {
    return demoNotificationPrefs;
  }
  if (method === "PATCH" && p === "/me/notifications") {
    demoNotificationPrefs = { ...demoNotificationPrefs, ...(body as typeof demoNotificationPrefs) };
    return undefined;
  }
  if (method === "GET" && p === "/me/stats") {
    const delta = completedConceptSlugs.size - INITIAL_COMPLETED_COUNT;
    return {
      ...USER_STATS,
      conceptsCompleted: Math.max(0, USER_STATS.conceptsCompleted + delta),
    };
  }
  if (method === "GET" && p === "/me/study-time") {
    return WEEKLY_STUDY;
  }
  if (method === "POST" && p === "/support") {
    return undefined;
  }

  // Public & Learner Content
  if (method === "GET" && p === "/catalog") {
    return getLivePlatformCatalog();
  }
  if (method === "GET" && p === "/content") {
    const pageKey = url.searchParams.get("page");
    return siteContent.filter((c) => c.published !== false && (!pageKey || c.page === pageKey));
  }
  if (method === "GET" && p === "/dashboard") {
    return EMPTY_DASHBOARD satisfies DashboardResponse;
  }

  if (method === "GET" && p === "/events") {
    return getDemoEvents();
  }
  const studentAllowedLoPrefix = () => {
    if (demoUserProfile.role === "admin") return null;
    if (demoUserProfile.grade === "10") return "LO1.";
    if (demoUserProfile.grade === "11") return "LO2.";
    fail("Invalid student grade.", 403);
  };
  const matchesLoPrefix = (code: string | undefined, prefix: string | null) => {
    if (!prefix) return true;
    return (code ?? "").replace(/\s+/g, "").toUpperCase().startsWith(prefix);
  };

  if (method === "GET" && p === "/resources") {
    const prefix = studentAllowedLoPrefix();
    return getDemoResources(subjectFilter).filter((item) => matchesLoPrefix(item.lo, prefix));
  }
  if (method === "GET" && p === "/notifications") return notifications;
  if (method === "POST" && p === "/notifications/read") {
    notifications.forEach((notification) => {
      notification.read = true;
    });
    return undefined;
  }
  if (method === "GET" && p === "/subjects") {
    return subjects.map((s): SubjectInfo => ({
      ...s,
      admins: adminCount(s.id),
      full: adminCount(s.id) >= MAX_ADMINS_PER_SUBJECT,
    }));
  }

  // Course, concept video & completion
  const courseMatch = /^\/subjects\/([a-z0-9-]+)\/course$/.exec(p);
  if (method === "GET" && courseMatch) {
    const slug = courseMatch[1];
    const loParam = url.searchParams.get("lo") || undefined;
    const prefix = studentAllowedLoPrefix();
    if (loParam && !matchesLoPrefix(loParam, prefix)) {
      fail("This learning outcome is not available for your grade.", 403);
    }
    const course = getUnifiedDemoCourse(slug, loParam);
    if (!course) fail("Lessons for this subject are not open yet.", 404);
    const filteredObjectives = (course.allObjectives ?? []).filter((o) => matchesLoPrefix(o.code, prefix));
    const activeCode = matchesLoPrefix(course.objectiveCode, prefix)
      ? course.objectiveCode
      : (filteredObjectives[0]?.code ?? "");
    const activeCourse =
      activeCode && activeCode !== course.objectiveCode ? getUnifiedDemoCourse(slug, activeCode) : course;
    if (!activeCode || !activeCourse) {
      return {
        objectiveCode: "",
        objectiveTitle: `Grade ${demoUserProfile.grade} curriculum`,
        objectiveDescription: "",
        assessment: null,
        completed: [],
        allObjectives: [],
        concepts: [],
      };
    }
    return {
      objectiveCode: activeCourse.objectiveCode,
      objectiveTitle: activeCourse.objectiveTitle,
      objectiveDescription: activeCourse.objectiveDescription,
      assessment: activeCourse.assessment,
      completed: activeCourse.completedByDefault,
      allObjectives: filteredObjectives,
      concepts: activeCourse.concepts,
    };
  }

  const videoMatch = /^\/concepts\/([^/]+)\/video$/.exec(p);
  if (method === "GET" && videoMatch) {
    const key = videoMatch[1];
    const found = concepts.find((c) => c.slugId === key || String(c.id) === key);
    return {
      url: found?.videoUrl ?? "https://www.youtube.com/watch?v=kKKM8Y-u7ds",
      durationSeconds: (found?.minutes ?? 10) * 60,
    };
  }

  const completionMatch = /^\/concepts\/([^/]+)\/completion$/.exec(p);
  if (method === "PUT" && completionMatch) {
    const key = completionMatch[1];
    const completed = Boolean((body as { completed?: boolean } | undefined)?.completed);
    if (completed) completedConceptSlugs.add(key);
    else completedConceptSlugs.delete(key);
    return undefined;
  }

  // Assessments
  if (method === "GET" && p === "/assessments") {
    const type = url.searchParams.get("type");
    const all = getAllAvailableExams();
    return type === "comprehensive" ? all.comprehensive : all.objective;
  }
  const examQuestionsMatch = /^\/assessments\/([^/]+)\/questions$/.exec(p);
  if (method === "GET" && examQuestionsMatch) {
    const found = findUnifiedExam(examQuestionsMatch[1]);
    if (!found) fail("Assessment not found.", 404);
    return found.questions;
  }
  const examAttemptMatch = /^\/assessments\/([^/]+)\/attempts$/.exec(p);
  if (method === "POST" && examAttemptMatch) {
    const found = findUnifiedExam(examAttemptMatch[1]);
    if (!found) fail("Assessment not found.", 404);
    const submitted = (body as { answers?: Record<string, string> } | undefined)?.answers ?? {};
    const total = found.questions.length;
    const score = found.questions.filter((q) =>
      isQuestionAnswerCorrect(
        {
          ...q,
          type: q.type ?? "multiple_choice",
        },
        submitted[q.id]
      )
    ).length;
    const percent = total > 0 ? Math.round((score / total) * 100) : 0;
    return {
      score,
      total,
      percent,
      review: found.questions.map((q) => ({
        questionId: q.id,
        givenKey: submitted[q.id],
        correctKey: q.correctKey,
        explanation: q.explanation,
      })),
    };
  }

  // Admin Console Endpoints
  if (method === "GET" && p === "/admin/me") {
    const me: AdminMe = {
      name: "Demo Owner",
      email: "admin@nutshell.edu.eg",
      isOwner: true,
      subjects: subjects.map(({ id, name }) => ({ id, name })),
    };
    return me;
  }
  if (method === "GET" && p === "/admin/overview") return overview();
  if (method === "GET" && p === "/admin/students") return students;

  if (p.startsWith("/admin/content")) {
    if (method === "GET") return siteContent;
    if (method === "PUT") {
      const item = body as ContentItem;
      const idx = siteContent.findIndex((c) => c.page === item.page && c.section === item.section);
      const updated: ContentItem = {
        ...item,
        published: item.published ?? true,
        updatedAt: new Date().toISOString(),
      };
      if (idx >= 0) siteContent[idx] = updated;
      else siteContent.push(updated);
      return undefined;
    }
  }

  if (p.startsWith("/admin/outcomes")) {
    const strId = p.split("/")[3];
    if (method === "GET" && !strId) {
      return getDemoLearningOutcomes(subjectFilter);
    }
    if (method === "DELETE" && strId) {
      const idx = learningOutcomes.findIndex((item) => item.id === strId);
      if (idx === -1) fail("Learning outcome not found.", 404);
      learningOutcomes.splice(idx, 1);
      return undefined;
    }
    const input = body as LearningOutcomeInput;
    if (method === "POST") {
      const created: LearningOutcomeRecord = {
        id: `lo-${input.subjectId}-${Date.now()}`,
        subjectId: input.subjectId,
        subject: subjectName(input.subjectId),
        code: input.code.trim(),
        title: input.title.trim(),
        description: input.description.trim(),
        order: input.order || learningOutcomes.filter((l) => l.subjectId === input.subjectId).length + 1,
        published: input.published ?? true,
        conceptIds: concepts
          .filter((c) => c.subjectId === input.subjectId && c.lo === input.code.trim())
          .map((c) => c.slugId),
        updatedAt: new Date().toISOString(),
      };
      learningOutcomes.push(created);
      return created;
    }
    if (method === "PUT" && strId) {
      const existing = learningOutcomes.find((item) => item.id === strId);
      if (!existing) fail("Learning outcome not found.", 404);
      const oldCode = existing.code;
      existing.subjectId = input.subjectId;
      existing.subject = subjectName(input.subjectId);
      existing.code = input.code.trim();
      existing.title = input.title.trim();
      existing.description = input.description.trim();
      existing.order = input.order;
      existing.published = input.published ?? true;
      existing.updatedAt = new Date().toISOString();
      // Keep linked concepts and questions synchronized when an LO code is updated
      if (oldCode !== existing.code) {
        concepts.forEach((c) => {
          if (c.subjectId === existing.subjectId && c.lo === oldCode) c.lo = existing.code;
        });
        bank.forEach((q) => {
          if (q.subjectId === existing.subjectId && q.lo === oldCode) q.lo = existing.code;
        });
      }
      return existing;
    }
  }

  if (p.startsWith("/admin/events")) {
    if (method === "GET" && !id) {
      return events
        .slice()
        .sort((a, b) => (b.startsAt || b.occurredAt || "").localeCompare(a.startsAt || a.occurredAt || ""));
    }
    const current = events.find((event) => event.id === id);
    if (method === "GET") {
      if (!current) fail("Event not found.", 404);
      return current;
    }
    if (method === "DELETE") {
      if (!current) fail("Event not found.", 404);
      return remove(events, id);
    }
    const input = body as Partial<EventInput>;
    const nowIso = new Date().toISOString();
    const startsIso = input.startsAt || input.occurredAt || nowIso;
    const titleVal = (input.title || input.text || "Academic Event").trim();
    if (method === "POST") {
      const next: EventDetail = {
        id: newId(),
        ownerId: 1,
        subjectId: input.subjectId ?? null,
        subject: subjectName(input.subjectId),
        userId: input.userId ?? null,
        type: input.type ?? "other",
        title: titleVal,
        description: (input.description ?? "").trim(),
        text: (input.text || titleVal).trim(),
        startsAt: startsIso,
        endsAt: input.endsAt ?? "",
        occurredAt: input.occurredAt ?? startsIso,
        location: (input.location ?? "").trim(),
        url: (input.url ?? "").trim(),
        href: input.href || input.url || "/events",
        published: input.published ?? true,
        updatedAt: nowIso,
        createdAt: nowIso,
      };
      events.unshift(next);
      return next;
    }
    if (!current) fail("Event not found.", 404);
    Object.assign(current, {
      subjectId: input.subjectId ?? current.subjectId,
      subject: subjectName(input.subjectId ?? current.subjectId),
      type: input.type ?? current.type,
      title: titleVal,
      description: input.description ?? current.description,
      text: input.text || titleVal,
      startsAt: startsIso,
      endsAt: input.endsAt ?? current.endsAt,
      occurredAt: input.occurredAt ?? startsIso,
      location: input.location ?? current.location,
      url: input.url ?? current.url,
      href: input.href ?? current.href,
      published: input.published ?? current.published,
      updatedAt: nowIso,
    });
    return undefined;
  }

  if (p.startsWith("/admin/concepts")) {
    if (method === "GET" && !id) {
      return concepts
        .filter((c) => !subjectFilter || c.subjectId === subjectFilter)
        .sort((a, b) => a.subjectId - b.subjectId || a.order - b.order)
        .map(summary);
    }
    if (method === "GET") {
      const c = concepts.find((item) => item.id === id);
      if (!c) fail("Lesson not found.", 404);
      const detail: ConceptDetail = {
        ...summary(c),
        videoUrl: c.videoUrl,
        videoCaption: c.videoCaption,
        explanation: c.explanation,
        resources: c.resources,
        quiz: c.quiz,
      };
      return detail;
    }
    if (method === "DELETE") return remove(concepts, id);
    const input = body as ConceptInput;
    const existing = id ? concepts.find((c) => c.id === id) : undefined;
    const cid = id || newId();
    const slugId = existing?.slugId ?? (subjectSlug(input.title) || `concept-${cid}`);
    const next: DemoConcept = {
      id: cid,
      slugId,
      subjectId: input.subjectId,
      lo: input.lo,
      title: input.title,
      summary:
        input.summary?.trim() ||
        input.explanation.split("\n").find((l) => l.trim() && !l.startsWith("#")) ||
        input.title,
      minutes: input.minutes ?? existing?.minutes ?? 10,
      order: input.order ?? existing?.order ?? concepts.filter((c) => c.subjectId === input.subjectId).length + 1,
      published: input.published ?? true,
      videoUrl: input.videoUrl,
      videoCaption: input.videoCaption,
      explanation: input.explanation,
      resources: input.resources ?? existing?.resources ?? [],
      quiz: input.quiz.map((q) => record(input.subjectId, input.lo, q, cid)),
      updatedAt: new Date().toISOString(),
    };
    if (method === "POST") {
      concepts.unshift(next);
      // Ensure the LO exists in learningOutcomes
      const hasLo = learningOutcomes.some((l) => l.subjectId === next.subjectId && l.code === next.lo);
      if (!hasLo) {
        learningOutcomes.push({
          id: `lo-${next.subjectId}-${Date.now()}`,
          subjectId: next.subjectId,
          subject: subjectName(next.subjectId),
          code: next.lo,
          title: `${subjectName(next.subjectId)} (${next.lo})`,
          description: `Concepts and practice for ${next.lo}.`,
          order: learningOutcomes.filter((l) => l.subjectId === next.subjectId).length + 1,
          published: true,
          conceptIds: [next.slugId],
          updatedAt: new Date().toISOString(),
        });
      }
    } else {
      replaceAt(concepts, id, next);
    }
    return method === "POST" ? { id: next.id } : undefined;
  }

  if (p.startsWith("/admin/question-bank")) {
    if (method === "GET") return bank.filter((q) => !subjectFilter || q.subjectId === subjectFilter);
    if (method === "DELETE") return remove(bank, id);
    const input = body as BankQuestionInput;
    const next: BankQuestion = {
      ...record(input.subjectId, input.lo, input, null),
      id: id || newId(),
      subject: subjectName(input.subjectId),
    };
    if (method === "POST") bank.unshift(next);
    else replaceAt(bank, id, next);
    return method === "POST" ? { id: next.id } : undefined;
  }

  if (p.startsWith("/admin/exams")) {
    if (method === "GET" && !id) return exams.map(examSummary);
    if (method === "GET") {
      const e = exams.find((item) => item.id === id);
      if (!e) fail("Exam not found.", 404);
      const detail: ExamDetail = { ...examSummary(e), questionIds: e.questionIds };
      return detail;
    }
    if (method === "DELETE") return remove(exams, id);
    const next: DemoExam = { ...(body as ExamInput), id: id || newId(), updatedAt: new Date().toISOString() };
    if (method === "POST") exams.unshift(next);
    else replaceAt(exams, id, next);
    return method === "POST" ? { id: next.id } : undefined;
  }

  if (p.startsWith("/admin/team")) {
    if (method === "GET") {
      const data: TeamData = {
        pending: team.pending.map((a) => ({ ...a, subjects: withFull(a.subjects) })),
        admins: team.admins,
        maxPerSubject: MAX_ADMINS_PER_SUBJECT,
      };
      return data;
    }
    const subjectIds = (body as { subjectIds?: number[] } | undefined)?.subjectIds ?? [];
    const pending = team.pending.find((a) => a.id === id);
    const admin = team.admins.find((a) => a.id === id);
    if (action === "approve" && pending) {
      if (subjectIds.length === 0) fail("Choose at least one subject for this administrator.", 422);
      const full = subjectIds.find((sid) => adminCount(sid) >= MAX_ADMINS_PER_SUBJECT);
      if (full) fail(`${subjectName(full)} already has ${MAX_ADMINS_PER_SUBJECT} administrators.`);
      team.pending = team.pending.filter((a) => a.id !== id);
      team.admins.push({
        id: pending.id,
        name: pending.name,
        email: pending.email,
        since: new Date().toISOString(),
        subjects: pickSubjects(subjectIds),
      });
      return undefined;
    }
    if (action === "reject" && pending) {
      team.pending = team.pending.filter((a) => a.id !== id);
      return undefined;
    }
    if (action === "subjects" && admin) {
      if (subjectIds.length === 0) fail("Choose at least one subject for this administrator.", 422);
      const full = subjectIds.find(
        (sid) => !admin.subjects.some((s) => s.id === sid) && adminCount(sid) >= MAX_ADMINS_PER_SUBJECT
      );
      if (full) fail(`${subjectName(full)} already has ${MAX_ADMINS_PER_SUBJECT} administrators.`);
      admin.subjects = pickSubjects(subjectIds);
      return undefined;
    }
    if (action === "revoke" && admin) {
      team.admins = team.admins.filter((a) => a.id !== id);
      return undefined;
    }
    fail("Administrator not found.", 404);
  }

  return undefined;
}
export async function demoRequest<T>(path: string, method: string, body: unknown): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
  // Copy so screens can never change the demo data by accident.
  const result = route(path, method, body);
  if (method !== "GET") {
    notifyPlatformDataUpdated();
  }
  return (result === undefined ? undefined : JSON.parse(JSON.stringify(result))) as T;
}
