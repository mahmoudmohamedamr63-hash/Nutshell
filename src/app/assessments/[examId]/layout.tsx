import type { Metadata } from "next";
import type { ReactNode } from "react";
import { findExam } from "@/lib/mock/assessments";

interface ExamLayoutProps {
  children: ReactNode;
  params: { examId: string };
}

export function generateMetadata({ params }: Pick<ExamLayoutProps, "params">): Metadata {
  return { title: findExam(params.examId)?.title ?? "Assessment" };
}

export default function ExamLayout({ children }: ExamLayoutProps) {
  return <>{children}</>;
}
