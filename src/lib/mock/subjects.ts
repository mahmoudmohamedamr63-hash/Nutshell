import type { IconName } from "@/components/ui/Icon";
import { subjectSlug } from "@/lib/routes";
import { getSubjectAsset } from "@/lib/subjectAssets";

export type SubjectCategory =
  | "Core Science"
  | "Life Science"
  | "Languages"
  | "Religious Studies"
  | "Humanities";


export interface Subject {
  id: number;
  name: string;
  category: SubjectCategory;
  units: number;
  concepts: number;
  progress: number;
  icon: IconName;
  illustration: string;
  hasPublishedLessons: boolean;
  featuredLoCode?: string;
  featuredLoTitle?: string;
  featuredSummary?: string;
}


/** Concepts the student has finished, derived from the subject's progress percentage. */
export function completedConcepts(subject: Subject) {
  return Math.round((subject.concepts * subject.progress) / 100);
}

export const SUBJECTS: Subject[] = [
  {
    id: 1,
    name: "Mathematics",
    category: "Core Science",
    units: 14,
    concepts: 126,
    progress: 78,
    icon: "calculator",
    illustration: getSubjectAsset("Mathematics").illustration,
    hasPublishedLessons: true,
  },
  {
    id: 2,
    name: "Physics",
    category: "Core Science",
    units: 12,
    concepts: 98,
    progress: 72,
    icon: "bolt",
    illustration: getSubjectAsset("Physics").illustration,
    hasPublishedLessons: true,
  },
  {
    id: 3,
    name: "Chemistry",
    category: "Core Science",
    units: 15,
    concepts: 112,
    progress: 45,
    icon: "flask",
    illustration: getSubjectAsset("Chemistry").illustration,
    hasPublishedLessons: true,
  },
  {
    id: 4,
    name: "Biology",
    category: "Life Science",
    units: 11,
    concepts: 85,
    progress: 15,
    icon: "sun",
    illustration: getSubjectAsset("Biology").illustration,
    hasPublishedLessons: true,
  },
  {
    id: 5,
    name: "English",
    category: "Languages",
    units: 16,
    concepts: 140,
    progress: 60,
    icon: "language",
    illustration: getSubjectAsset("English").illustration,
    hasPublishedLessons: false,
  },
  {
    id: 6,
    name: "Arabic",
    category: "Languages",
    units: 18,
    concepts: 160,
    progress: 88,
    icon: "bookOpen",
    illustration: getSubjectAsset("Arabic").illustration,
    hasPublishedLessons: false,
  },
  {
    id: 7,
    name: "French",
    category: "Languages",
    units: 12,
    concepts: 90,
    progress: 5,
    icon: "flag",
    illustration: getSubjectAsset("French").illustration,
    hasPublishedLessons: false,
  },
  {
    id: 8,
    name: "German",
    category: "Languages",
    units: 10,
    concepts: 80,
    progress: 20,
    icon: "library",
    illustration: getSubjectAsset("German").illustration,
    hasPublishedLessons: false,
  },
  {
    id: 9,
    name: "Islamic Religion",
    category: "Religious Studies",
    units: 6,
    concepts: 45,
    progress: 100,
    icon: "moon",
    illustration: getSubjectAsset("Islamic Religion").illustration,
    hasPublishedLessons: false,
  },
  {
    id: 10,
    name: "Christian Religion",
    category: "Religious Studies",
    units: 5,
    concepts: 35,
    progress: 40,
    icon: "cross",
    illustration: getSubjectAsset("Christian Religion").illustration,
    hasPublishedLessons: false,
  },
  {
    id: 11,
    name: "Mechanics",
    category: "Core Science",
    units: 10,
    concepts: 75,
    progress: 35,
    icon: "chip",
    illustration: getSubjectAsset("Mechanics").illustration,
    hasPublishedLessons: true,
  },
  {
    id: 12,
    name: "Geologyy",
    category: "Humanities",
    units: 8,
    concepts: 64,
    progress: 0,
    icon: "compass",
    illustration: getSubjectAsset("Geology").illustration,
    hasPublishedLessons: false,
  },
];

export function findSubjectBySlug(slug: string) {
  return SUBJECTS.find((subject) => subjectSlug(subject.name) === slug);
}
