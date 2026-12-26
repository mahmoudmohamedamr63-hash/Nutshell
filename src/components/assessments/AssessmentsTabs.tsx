"use client";

import { useMemo, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useApiData } from "@/hooks/useApiData";
import { IS_DEMO } from "@/lib/api";
import type { ComprehensiveExam, LOExam } from "@/lib/mock/assessments";
import { getAllAvailableExams } from "@/lib/mock/demoApi";
import { LOExamCard } from "./LOExamCard";
import { ComprehensiveExamCard } from "./ComprehensiveExamCard";

interface BackendAssessmentRow {
  id: string;
  subjectId: number;
  subject: string;
  kind: string;
  title: string;
  description: string;
  minutes: number;
  questionCount: number;
  bestPercent: number | null;
  attempts: number;
}

const TABS = [
  { id: "lo", label: "Objective quizzes" },
  { id: "final", label: "Midterm and final" },
] as const;

type Tab = (typeof TABS)[number]["id"];

export function AssessmentsTabs() {
  const [tab, setTab] = useState<Tab>("lo");
  const { data, isLoading, error, reload } = useApiData<BackendAssessmentRow[]>(
    IS_DEMO ? null : "/assessments"
  );

  const { objective, comprehensive } = useMemo(() => {
    if (IS_DEMO) {
      return getAllAvailableExams();
    }
    const rows = data ?? [];
    const obj: LOExam[] = rows
      .filter((r) => r.kind === "objective" || r.kind === "quiz")
      .map((r) => ({
       id: r.id,
        tag: r.subject,
        subject: r.subject,
       lo: "",
       title: r.title,
       description: r.description || `${r.subject} learning outcome assessment`,
       questions: r.questionCount,
        minutes: r.minutes,
       status: r.attempts > 0 ? "Completed" : "Available",
       score: typeof r.bestPercent === "number" ? r.bestPercent : undefined,
       ctaLabel: r.attempts > 0 ? "Review results" : "Start assessment",
   }));
    const comp: ComprehensiveExam[] = rows
     .filter((r) => r.kind !== "objective" && r.kind !== "quiz")
     .map((r) => ({
        id: r.id,
        kind: r.kind === "final" ? "Final Examination" : "Midterm Exam",
        subject: r.subject,
        title: r.title,
        description: r.description || `${r.subject} timed examination`,
        questionsLabel: `${r.questionCount} questions`,
        totalMinutes: r.minutes,
        locked: false,
    }));
    return { objective: obj, comprehensive: comp };
  }, [data]);

  return (
    <>
      <SegmentedControl
        options={TABS}
        value={tab}
        onChange={setTab}
        label="Assessment type"
        mode="tabs"
        idPrefix="assessments"
        className="mb-10"
      />

      {!IS_DEMO && isLoading ? (
        <p className="text-sm text-paperDim">Loading assessments…</p>
      ) : !IS_DEMO && error ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-borderSubtle bg-surface p-5">
          <p className="text-sm text-inkMuted">Could not load assessments.</p>
          <button
            type="button"
            onClick={() => void reload()}
            className="text-xs font-semibold text-brand hover:underline"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <section
            id="assessments-panel-lo"
            role="tabpanel"
            aria-labelledby="assessments-tab-lo"
            hidden={tab !== "lo"}
          >
            <div className="mb-6 flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
              <h2 className="text-lg font-semibold">Learning objective quizzes</h2>
              <p className="text-xs text-paperDim">One short quiz per learning objective</p>
            </div>
            {objective.length === 0 ? (
              <div className="rounded-xl border border-borderSubtle bg-surface p-8 text-center">
                <p className="font-serif text-lg font-semibold text-ink">
                  No objective quizzes published yet
                </p>
                <p className="mt-1 text-xs text-inkMuted">
                  Quizzes added for your grade will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {objective.map((exam) => (
                  <LOExamCard key={exam.id} exam={exam} />
                ))}
              </div>
            )}
          </section>

          <section
            id="assessments-panel-final"
            role="tabpanel"
            aria-labelledby="assessments-tab-final"
            hidden={tab !== "final"}
          >
            <div className="mb-6 flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
              <h2 className="text-lg font-semibold">Comprehensive exams</h2>
              <p className="text-xs text-paperDim">Timed, covers several objectives</p>
            </div>
            {comprehensive.length === 0 ? (
              <div className="rounded-xl border border-borderSubtle bg-surface p-8 text-center">
                <p className="font-serif text-lg font-semibold text-ink">
                  No comprehensive exams published yet
                </p>
                <p className="mt-1 text-xs text-inkMuted">
                  Midterm and final exams for your grade will appear here once published.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {comprehensive.map((exam) => (
                  <ComprehensiveExamCard key={exam.id} exam={exam} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
