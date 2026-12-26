import type { QuestionFigureKey, QuestionType } from "@/lib/models";

export const OPTION_KEYS = ["A", "B", "C", "D"] as const;
export type OptionKey = (typeof OPTION_KEYS)[number];

export interface ExamQuestion {
  id: string;
  lo: string;
  type?: QuestionType;
  prompt: string;
  options: { key: OptionKey; label: string }[];
  correctKey: OptionKey;
  correctAnswer?: string;
  numericTolerance?: number;
  explanation: string;
  figure?: QuestionFigureKey;
  imageUrl?: string;
  imageAlt?: string;
}

export interface LOExam {
  id: string;
  tag: string;
  subject?: string;
  lo?: string;
  status: "Available" | "In Progress" | "Completed";
  score?: number;
  title: string;
  description: string;
  questions: number;
  minutes: number;
  ctaLabel: string;
}

export interface ComprehensiveExam {
  id: string;
  subject?: string;
  kind: "Midterm Exam" | "Final Examination";
  title: string;
  description: string;
  weightLabel?: string;
  totalMinutes?: number;
  questionsLabel?: string;
  unlockHint?: string;
  locked: boolean;
}

/** What the exam screen needs to know about an assessment, whichever list it came from. */
export interface ExamSummary {
  id: string;
  title: string;
  minutes: number;
}

/*
 * Question sets.
 * The correct answer is part of this mock only. The real API grades on the server and
 * never sends `correctKey` or `explanation` before the attempt is submitted.
 */

const PHYSICS_NEWTON: ExamQuestion[] = [
  {
    id: "phys-1",
    lo: "LO 1.2",
    type: "multiple_choice",
    prompt:
      "A block of mass 5 kg is pulled along a frictionless surface by a force of 20 N at an angle of 30° above the horizontal. What is the acceleration of the block?",
    options: [
      { key: "A", label: "3.46 m/s²" },
      { key: "B", label: "4.00 m/s²" },
      { key: "C", label: "2.50 m/s²" },
      { key: "D", label: "1.73 m/s²" },
    ],
    correctKey: "A",
    explanation:
      "Only the horizontal component of the force accelerates the block: a = F·cos 30° / m = 20 × 0.866 / 5 ≈ 3.46 m/s².",
    figure: "force-angle",
  },
  {
    id: "phys-2",
    lo: "LO 1.2",
    type: "multiple_choice",
    prompt: "What is the net horizontal force acting on an object moving at constant velocity?",
    options: [
      { key: "A", label: "0 N" },
      { key: "B", label: "9.8 N" },
      { key: "C", label: "Equal to its weight" },
      { key: "D", label: "It depends on its mass" },
    ],
    correctKey: "A",
    explanation:
      "By Newton's first law, constant velocity means zero acceleration, so the net force must be zero (F = ma = 0).",
  },
  {
    id: "phys-3",
    lo: "LO 1.2",
    type: "true_false",
    prompt:
      "True or False: Action and reaction forces in Newton's third law act on the same object and therefore cancel each other out.",
    options: [
      { key: "A", label: "True" },
      { key: "B", label: "False" },
    ],
    correctKey: "B",
    explanation:
      "False. Action and reaction forces always act on two different objects (F_AB on B and F_BA on A), so they never cancel in a single free-body diagram.",
  },
  {
    id: "phys-4",
    lo: "LO 1.2",
    type: "numeric",
    prompt: "What net force (in newtons, N) is needed to accelerate a 2 kg mass at 3 m/s²?",
    options: [
      { key: "A", label: "1.5 N" },
      { key: "B", label: "5 N" },
      { key: "C", label: "6 N" },
      { key: "D", label: "9 N" },
    ],
    correctKey: "C",
    correctAnswer: "6",
    numericTolerance: 0.05,
    explanation: "Newton's second law: F = ma = 2 kg × 3 m/s² = 6 N.",
  },
  {
    id: "phys-5",
    lo: "LO 1.2",
    type: "multiple_choice",
    prompt: "A skier slides down a slope at constant speed. Which statement is correct?",
    options: [
      { key: "A", label: "Friction is greater than the component of weight along the slope" },
      { key: "B", label: "Friction equals the component of weight along the slope" },
      { key: "C", label: "There is no friction acting on the skier" },
      { key: "D", label: "The normal force equals the skier's weight" },
    ],
    correctKey: "B",
    explanation:
      "Constant speed means zero net force along the slope, so friction balances the component of weight pointing down the slope.",
  },
];

const CHEMISTRY_KINETICS: ExamQuestion[] = [
  {
    id: "chem-1",
    lo: "LO 2.1",
    type: "multiple_choice",
    prompt:
      "A reaction has the rate law rate = k[A]². If the concentration of A is doubled, the rate changes by a factor of:",
    options: [
      { key: "A", label: "2" },
      { key: "B", label: "4" },
      { key: "C", label: "8" },
      { key: "D", label: "No change" },
    ],
    correctKey: "B",
    explanation: "The rate is proportional to [A]², so doubling [A] multiplies the rate by 2² = 4.",
  },
  {
    id: "chem-2",
    lo: "LO 2.1",
    type: "multiple_choice",
    prompt: "What are the units of the rate constant k for a first-order reaction?",
    options: [
      { key: "A", label: "s⁻¹" },
      { key: "B", label: "M·s⁻¹" },
      { key: "C", label: "M⁻¹·s⁻¹" },
      { key: "D", label: "M²·s⁻¹" },
    ],
    correctKey: "A",
    explanation: "Rate has units of M·s⁻¹ and [A] has units of M, so k = rate / [A] has units of s⁻¹.",
  },
  {
    id: "chem-3",
    lo: "LO 2.1",
    type: "multiple_choice",
    prompt: "A catalyst increases the rate of a reaction by:",
    options: [
      { key: "A", label: "Raising the temperature of the mixture" },
      { key: "B", label: "Lowering the activation energy" },
      { key: "C", label: "Increasing the equilibrium constant" },
      { key: "D", label: "Increasing the energy of the products" },
    ],
    correctKey: "B",
    figure: "reaction-energy",
    explanation:
      "A catalyst opens an alternative pathway with a lower activation energy. It does not change the equilibrium constant or the overall energy change.",
  },
  {
    id: "chem-4",
    lo: "LO 2.1",
    type: "multiple_choice",
    prompt: "Raising the temperature increases the reaction rate mainly because:",
    options: [
      { key: "A", label: "The activation energy decreases" },
      { key: "B", label: "More collisions have energy at or above the activation energy" },
      { key: "C", label: "The concentration of the reactants increases" },
      { key: "D", label: "The reaction becomes more exothermic" },
    ],
    correctKey: "B",
    explanation:
      "A higher temperature shifts the energy distribution, so a larger fraction of collisions can overcome the activation energy (Arrhenius: k = A·e^(−Ea/RT)).",
  },
  {
    id: "chem-5",
    lo: "LO 2.1",
    type: "numeric",
    prompt: "A first-order reaction has a half-life of 20 s. What percentage (%) of the reactant remains after 60 s?",
    options: [
      { key: "A", label: "50%" },
      { key: "B", label: "25%" },
      { key: "C", label: "12.5%" },
      { key: "D", label: "6.25%" },
    ],
    correctKey: "C",
    correctAnswer: "12.5",
    numericTolerance: 0.1,
    explanation: "60 s is three half-lives, so the fraction remaining is (1/2)³ = 1/8 = 12.5%.",
  },
];

const MATH_INTEGRATION: ExamQuestion[] = [
  {
    id: "int-1",
    lo: "LO 3.4",
    type: "multiple_choice",
    prompt: "Evaluate ∫ x·eˣ dx.",
    options: [
      { key: "A", label: "x·eˣ + C" },
      { key: "B", label: "x·eˣ − eˣ + C" },
      { key: "C", label: "eˣ + C" },
      { key: "D", label: "(x²/2)·eˣ + C" },
    ],
    correctKey: "B",
    explanation: "Integrate by parts with u = x and dv = eˣ dx: x·eˣ − ∫eˣ dx = x·eˣ − eˣ + C.",
  },
  {
    id: "int-2",
    lo: "LO 3.4",
    type: "multiple_choice",
    prompt: "Evaluate ∫ 1/(x² − 1) dx.",
    options: [
      { key: "A", label: "ln|x² − 1| + C" },
      { key: "B", label: "½·ln|(x − 1)/(x + 1)| + C" },
      { key: "C", label: "½·ln|(x + 1)/(x − 1)| + C" },
      { key: "D", label: "arctan x + C" },
    ],
    correctKey: "B",
    explanation:
      "Partial fractions: 1/(x² − 1) = ½·[1/(x − 1) − 1/(x + 1)], which integrates to ½·ln|x − 1| − ½·ln|x + 1| + C.",
  },
  {
    id: "int-3",
    lo: "LO 3.4",
    type: "multiple_choice",
    prompt: "Which substitution simplifies ∫ √(1 − x²) dx?",
    options: [
      { key: "A", label: "x = sin θ" },
      { key: "B", label: "x = tan θ" },
      { key: "C", label: "x = sec θ" },
      { key: "D", label: "u = 1 − x²" },
    ],
    correctKey: "A",
    explanation: "With x = sin θ, √(1 − x²) = cos θ and dx = cos θ dθ, so the integrand becomes cos² θ.",
  },
  {
    id: "int-4",
    lo: "LO 3.4",
    type: "numeric",
    prompt: "Evaluate the definite integral ∫₀^π sin x dx.",
    options: [
      { key: "A", label: "0" },
      { key: "B", label: "1" },
      { key: "C", label: "2" },
      { key: "D", label: "3.14" },
    ],
    correctKey: "C",
    correctAnswer: "2",
    numericTolerance: 0.01,
    figure: "riemann-integral",
    explanation: "An antiderivative of sin x is −cos x, so the value is −cos π + cos 0 = 1 + 1 = 2.",
  },
  {
    id: "int-5",
    lo: "LO 3.4",
    type: "multiple_choice",
    prompt: "Evaluate ∫ 2x·cos(x²) dx.",
    options: [
      { key: "A", label: "sin(x²) + C" },
      { key: "B", label: "−sin(x²) + C" },
      { key: "C", label: "2·sin(x²) + C" },
      { key: "D", label: "x²·sin(x²) + C" },
    ],
    correctKey: "A",
    explanation: "Let u = x², so du = 2x dx. The integral becomes ∫cos u du = sin u + C = sin(x²) + C.",
  },
];

const MIDTERM_MECHANICS: ExamQuestion[] = [
  ...PHYSICS_NEWTON,
  {
    id: "mech-6",
    lo: "LO 2.1",
    type: "numeric",
    prompt: "What is the kinetic energy (in joules, J) of a 2 kg object moving at 3 m/s?",
    options: [
      { key: "A", label: "3 J" },
      { key: "B", label: "6 J" },
      { key: "C", label: "9 J" },
      { key: "D", label: "18 J" },
    ],
    correctKey: "C",
    correctAnswer: "9",
    numericTolerance: 0.05,
    explanation: "KE = ½mv² = ½ × 2 kg × (3 m/s)² = 9 J.",
  },
  {
    id: "mech-7",
    lo: "LO 3.1",
    type: "multiple_choice",
    prompt: "A 1,000 kg car travelling at 20 m/s brakes to a stop in 5 s. What is the average braking force?",
    options: [
      { key: "A", label: "2,000 N" },
      { key: "B", label: "4,000 N" },
      { key: "C", label: "10,000 N" },
      { key: "D", label: "100,000 N" },
    ],
    correctKey: "B",
    explanation: "Impulse equals the change in momentum: F·Δt = m·Δv, so F = 1,000 × 20 / 5 = 4,000 N.",
  },
  {
    id: "mech-8",
    lo: "LO 4.1",
    type: "multiple_choice",
    prompt:
      "A ball is thrown horizontally from a cliff. Ignoring air resistance, which quantity stays constant during the flight?",
    options: [
      { key: "A", label: "The vertical component of velocity" },
      { key: "B", label: "The horizontal component of velocity" },
      { key: "C", label: "The speed" },
      { key: "D", label: "The kinetic energy" },
    ],
    correctKey: "B",
    figure: "projectile-arc",
    explanation:
      "No horizontal force acts on the ball, so its horizontal velocity is constant. Gravity keeps increasing the vertical velocity, so the speed and kinetic energy grow.",
  },
];

export const QUESTION_SETS: Record<string, ExamQuestion[]> = {
  "physics-newton": PHYSICS_NEWTON,
  "chemistry-kinetics": CHEMISTRY_KINETICS,
  "math-integration": MATH_INTEGRATION,
  "midterm-mechanics": MIDTERM_MECHANICS,
};

export const LO_EXAMS: LOExam[] = [
  {
    id: "physics-newton",
    tag: "Physics · LO 1.2",
    subject: "Physics",
    lo: "LO 1.2",
    status: "Available",
    title: "Newton's Laws of Motion",
    description: "Force components, net force, action-reaction pairs, and equilibrium on a slope.",
    questions: PHYSICS_NEWTON.length,
    minutes: 10,
    ctaLabel: "Start quiz",
  },
  {
    id: "chemistry-kinetics",
    tag: "Chemistry · LO 2.1",
    subject: "Chemistry",
    lo: "LO 2.1",
    status: "In Progress",
    title: "Chemical Kinetics and Rates",
    description: "Rate laws, rate constants, activation energy, catalysts, and half-life.",
    questions: CHEMISTRY_KINETICS.length,
    minutes: 10,
    ctaLabel: "Continue",
  },
  {
    id: "math-integration",
    tag: "Mathematics · LO 3.4",
    subject: "Mathematics",
    lo: "LO 3.4",
    status: "Completed",
    score: 92,
    title: "Integration Techniques",
    description: "Integration by parts, partial fractions, trigonometric substitution, and definite integrals.",
    questions: MATH_INTEGRATION.length,
    minutes: 15,
    ctaLabel: "Retake quiz",
  },
];

export const COMPREHENSIVE_EXAMS: ComprehensiveExam[] = [
  {
    id: "midterm-mechanics",
    subject: "Mechanics",
    kind: "Midterm Exam",
    title: "Mechanics Midterm",
    description: "Newton's laws, energy, momentum, and projectile motion from Units 1 to 4. Multiple choice & numeric.",
    weightLabel: "30% of grade",
    totalMinutes: 45,
    questionsLabel: `${MIDTERM_MECHANICS.length} questions`,
    locked: false,
  },
  {
    id: "final-semester-1",
    subject: "Physics",
    kind: "Final Examination",
    title: "Semester 1 Final",
    description: "Covers the whole semester across forces, energy, and kinematics.",
    unlockHint: "Complete all objective quizzes to unlock",
    locked: true,
  },
];

export function findExam(examId: string): ExamSummary | undefined {
  const quiz = LO_EXAMS.find((exam) => exam.id === examId);
  if (quiz) return { id: quiz.id, title: quiz.title, minutes: quiz.minutes };

  const comprehensive = COMPREHENSIVE_EXAMS.find((exam) => exam.id === examId);
  if (comprehensive && !comprehensive.locked && comprehensive.totalMinutes) {
    return { id: comprehensive.id, title: comprehensive.title, minutes: comprehensive.totalMinutes };
  }
  return undefined;
}

export function getExamQuestions(examId: string): ExamQuestion[] {
  return QUESTION_SETS[examId] ?? [];
}
