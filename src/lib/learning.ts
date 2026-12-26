import type { Course } from "@/lib/mock/courses";

export type ApiConcept = Course["concepts"][number] & {
  videoUrl: string;
  videoCaption: string;
};

export interface LearnerCourse {
  objectiveCode: string;
  objectiveTitle: string;
  completed: string[];
  concepts: ApiConcept[];
}

export interface LearnerSubject {
  id: number;
  name: string;
  category: string;
  admins?: number;
  full?: boolean;
}

export interface LearnerQuestion {
  id: string;
  lo: string;
  prompt: string;
  options: { key: "A" | "B" | "C" | "D"; label: string }[];
}

export interface AttemptResult {
  score: number;
  total: number;
  percent: number;
  review: { questionId: string; givenKey?: string; correctKey: "A" | "B" | "C" | "D"; explanation: string }[];
}
