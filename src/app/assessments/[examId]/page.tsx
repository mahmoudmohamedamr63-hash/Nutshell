"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { AnswerOption } from "@/components/assessments/AnswerOption";
import { ExamResults } from "@/components/assessments/ExamResults";
import { ForceDiagram } from "@/components/assessments/ForceDiagram";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useCountdown } from "@/hooks/useCountdown";
import { apiRequest, IS_DEMO } from "@/lib/api";
import { findExam, getExamQuestions, type ExamQuestion, type ExamSummary } from "@/lib/mock/assessments";
import { findUnifiedExam } from "@/lib/mock/demoApi";
import type { QuestionType } from "@/lib/models";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

type View = "question" | "results";
type Dialog = "exit" | "submit" | null;
type Answers = Record<string, string>;

interface LiveAssessmentOption {
  key: string;
  label: string;
}

interface LiveAssessmentQuestion {
  id: string;
  lo: string;
  prompt: string;
  options: LiveAssessmentOption[];
}

interface LiveAssessmentDetail {
  id: string;
  subjectId: number;
  subject: string;
  kind: string;
  title: string;
  description: string;
  minutes: number;
  questions: LiveAssessmentQuestion[];
}

interface LiveSubmitReview {
  questionId: string;
  givenKey: string | null;
  correctKey: string;
  explanation: string;
}

interface LiveSubmitResponse {
  score: number;
  total: number;
  percent: number;
  review: LiveSubmitReview[];
}

const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  multiple_choice: "Multiple choice",
  true_false: "True / False",
  numeric: "Numeric response",
  short_text: "Short text",
};

/** Keyboard shortcuts: A-D or 1-4 pick the matching option. */
const ANSWER_SHORTCUTS: Record<string, number> = { a: 0, "1": 0, b: 1, "2": 1, c: 2, "3": 2, d: 3, "4": 3 };

export default function TakeAssessmentPage() {
  const params = useParams<{ examId: string }>();
  const [attempt, setAttempt] = useState(0);
  const [liveExam, setLiveExam] = useState<{ exam: ExamSummary; questions: ExamQuestion[] } | null>(null);
  const [liveStatus, setLiveStatus] = useState<"loading" | "ready" | "unavailable">(IS_DEMO ? "ready" : "loading");

  useEffect(() => {
    if (IS_DEMO) return;
    let cancelled = false;
    setLiveStatus("loading");
    apiRequest<LiveAssessmentDetail>(`/assessments/${encodeURIComponent(params.examId)}`)
      .then((data) => {
        if (cancelled) return;

        const mappedQuestions: ExamQuestion[] = (data.questions ?? []).map((q) => ({
          id: String(q.id),
          lo: q.lo,
          prompt: q.prompt,
          options: (q.options ?? [])
            .filter((option) => ["A", "B", "C", "D"].includes(option.key))
            .map((option) => ({
              key: option.key as "A" | "B" | "C" | "D",
              label: option.label,
            })),
          correctKey: "A",
          explanation: "",
        }));

        if (mappedQuestions.length === 0) {
          setLiveExam(null);
          setLiveStatus("unavailable");
          return;
        }
        setLiveExam({
          exam: {
            id: String(data.id),
            title: data.title,
            minutes: data.minutes,
          },
          questions: mappedQuestions,
        });
        setLiveStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setLiveExam(null);
        setLiveStatus("unavailable");
      });
    return () => {
      cancelled = true;
    };
  }, [params.examId]);

  if (!IS_DEMO) {
    if (liveStatus === "loading") return <ExamLoading />;
    if (liveStatus === "unavailable" || !liveExam) return <ExamUnavailable />;

    return (
      <ExamSession
        key={`${liveExam.exam.id}-${attempt}`}
        exam={liveExam.exam}
        questions={liveExam.questions}
        isLive
        onRetake={() => {
          try {
            window.sessionStorage.removeItem(`nutshell_exam_draft_${liveExam.exam.id}`);
          } catch {
            // Ignore storage errors
          }
          setAttempt((n) => n + 1);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  const unified = findUnifiedExam(params.examId);
  const exam: ExamSummary | undefined = unified
    ? { id: unified.id, title: unified.title, minutes: unified.minutes }
    : findExam(params.examId);
  const questions = unified ? unified.questions : exam ? getExamQuestions(exam.id) : [];

  if (!exam || questions.length === 0) return <ExamUnavailable />;

  return (
    <ExamSession
      key={`${exam.id}-${attempt}`}
      exam={exam}
      questions={questions}
      isLive={false}
      onRetake={() => {
        try {
          window.sessionStorage.removeItem(`nutshell_exam_draft_${exam.id}`);
        } catch {
          // Ignore storage errors
        }
        setAttempt((n) => n + 1);
        window.scrollTo({ top: 0 });
      }}
    />
  );
}

function ExamLoading() {
  return (
    <div className="min-h-screen bg-inkDark text-ink">
      <header className="flex h-nav items-center border-b border-borderSubtle px-5 sm:px-8">
        <Logo variant="light" href={ROUTES.dashboard} />
      </header>
      <main id="main-content" className="mx-auto flex max-w-md flex-col items-center px-5 pt-24 text-center">
        <p className="text-body text-paperDim" aria-live="polite">
          Loading assessment…
        </p>
      </main>
    </div>
  );
}

function ExamUnavailable() {
  return (
    <div className="min-h-screen bg-inkDark text-ink">
      <header className="flex h-nav items-center border-b border-borderSubtle px-5 sm:px-8">
        <Logo variant="light" href={ROUTES.dashboard} />
      </header>
      <main id="main-content" className="mx-auto flex max-w-md flex-col items-center px-5 pt-24 text-center">
        <h1 className="font-serif text-2xl font-semibold">This assessment isn&apos;t available</h1>
        <p className="mt-3 text-body text-paperDim">
          The link may be out of date, or this assessment isn&apos;t assigned to your grade level.
        </p>
        <ButtonLink href={ROUTES.assessments} variant="primary" className="mt-8">
          Back to assessments
        </ButtonLink>
      </main>
    </div>
  );
}

interface ExamSessionProps {
  exam: ExamSummary;
  questions: ExamQuestion[];
  isLive: boolean;
  onRetake: () => void;
}

function ExamSession({ exam, questions, isLive, onRetake }: ExamSessionProps) {
  const router = useRouter();
  const total = questions.length;
  const storageKey = `nutshell_exam_draft_${exam.id}`;

  const [view, setView] = useState<View>("question");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [gradedQuestions, setGradedQuestions] = useState<ExamQuestion[]>(questions);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const { label: timerLabel, isWarning, isExpired } = useCountdown(exam.minutes * 60);

  // Restore saved answers and question position from sessionStorage if the student refreshed mid-exam
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { answers?: Answers; index?: number };
      if (parsed.answers && typeof parsed.answers === "object") {
        setAnswers(parsed.answers);
      }
      if (typeof parsed.index === "number" && parsed.index >= 0 && parsed.index < total) {
        setIndex(parsed.index);
      }
    } catch {
      // Ignore corrupt session draft
    }
  }, [storageKey, total]);

  // Persist answers and active question index to sessionStorage
  useEffect(() => {
    if (view !== "question") return;
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify({ answers, index }));
      if (Object.keys(answers).length > 0) {
        setSavedNotice(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, [answers, index, storageKey, view]);

  const question = questions[index];
  const qType: QuestionType = question.type ?? "multiple_choice";
  const answeredCount = Object.values(answers).filter((v) => v && v.trim() !== "").length;
  const unanswered = total - answeredCount;
  const isLast = index === total - 1;
  const hasVisual = Boolean(question.figure || question.imageUrl);

  const finish = useCallback(async () => {
    if (submitting) return;
    setDialog(null);
    setSubmitError(null);

    if (isLive) {
      setSubmitting(true);
      try {
        const res = await apiRequest<LiveSubmitResponse>(`/assessments/${encodeURIComponent(exam.id)}/submit`, {
          method: "POST",
          body: { answers },
        });
        const reviewMap = new Map(res.review.map((r) => [String(r.questionId), r]));
        setGradedQuestions(
          questions.map((q) => {
            const item = reviewMap.get(String(q.id));

            if (!item) return q;

            const validKeys = ["A", "B", "C", "D"] as const;

            const correctKey = validKeys.find((key) => key === item.correctKey);

            return {
              ...q,
              correctKey: correctKey ?? q.correctKey,
              explanation: item.explanation,
            };
          })
        );
      } catch {
        setSubmitting(false);
        setSubmitError("Could not submit your assessment. Check your connection and try again.");
        return;
      }
      setSubmitting(false);
    }

    try {
      window.sessionStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
    setView("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [answers, exam.id, isLive, questions, storageKey, submitting]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [index]);

  function pick(value: string) {
    setAnswers((prev) => ({ ...prev, [question.id]: value }));
  }

  function handleExit() {
    if (view === "results") router.push(ROUTES.assessments);
    else setDialog("exit");
  }

  function handleSubmit() {
    if (unanswered > 0) setDialog("submit");
    else void finish();
  }

  useEffect(() => {
    if (isExpired && view === "question") void finish();
  }, [isExpired, view, finish]);

  useEffect(() => {
    if (view !== "question" || dialog !== null) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;

      const key = event.key.toLowerCase();
      if (key === "n" || event.key === "ArrowRight") {
        setIndex((i) => Math.min(total - 1, i + 1));
        return;
      }
      if (key === "p" || event.key === "ArrowLeft") {
        setIndex((i) => Math.max(0, i - 1));
        return;
      }

      const optionIndex = ANSWER_SHORTCUTS[key];
      const option = optionIndex === undefined ? undefined : question.options[optionIndex];
      if (option) setAnswers((prev) => ({ ...prev, [question.id]: option.key }));
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [view, dialog, question, total]);

  return (
    <div className="relative min-h-screen bg-inkDark pb-20 text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 flex h-nav w-full items-center justify-between border-b border-borderSubtle bg-inkDark px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <Logo variant="light" showWordmark={false} />
          <div className="flex min-w-0 flex-col">
            <span className="mb-1 text-2xs leading-none text-paperDim">Assessment</span>
            <span className="truncate text-base font-medium leading-none">{exam.title}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {view === "question" && savedNotice && (
            <span className="hidden items-center gap-1.5 text-2xs text-sageSoft sm:inline-flex" aria-live="polite">
              <Icon name="check" size={3.5} />
              Progress saved
            </span>
          )}
          {view === "question" && (
            <div
              role="timer"
              aria-label={`Time remaining ${timerLabel}`}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs tabular-nums",
                isWarning ? "border-clay/30 bg-clay/15 text-claySoft" : "border-borderSubtle bg-inkRaised text-inkMuted"
              )}
            >
              <Icon name="clock" />
              <span>{timerLabel}</span>
            </div>
          )}
          <Button variant="secondary" size="sm" onClick={handleExit}>
            {view === "results" ? "Close" : "Exit"}
          </Button>
        </div>
      </header>

      {view === "question" ? (
        <main id="main-content" className="mx-auto mt-10 max-w-5xl px-5 sm:px-8">
          {submitError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-clay/35 bg-clay/10 px-4 py-3 text-sm text-claySoft"
            >
              {submitError}
            </div>
          )}

          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between text-2xs tabular-nums text-paperDim">
              <span aria-live="polite">
                Question <strong className="text-ink">{index + 1}</strong> of {total}
              </span>
              <span>
                {answeredCount} of {total} answered
              </span>
            </div>
            <ProgressBar value={((index + 1) / total) * 100} label="Exam progress" />

            {/* Quick question number strip for predictable exam navigation */}
            <div className="mt-4 flex flex-wrap gap-1.5" role="navigation" aria-label="Question navigator">
              {questions.map((q, qIdx) => {
                const isCurrent = qIdx === index;
                const isAnswered = Boolean(answers[q.id]?.trim());
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setIndex(qIdx)}
                    aria-label={`Go to question ${qIdx + 1}${isAnswered ? " (answered)" : ""}`}
                    aria-current={isCurrent ? "step" : undefined}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-md border text-xs font-medium tabular-nums transition-colors",
                      isCurrent
                        ? "border-brand bg-brand text-white"
                        : isAnswered
                          ? "border-brand/40 bg-brand/15 text-brandSoft hover:border-brand"
                          : "border-borderSubtle bg-panel text-paperDim hover:text-brand"
                    )}
                  >
                    {qIdx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card-dark mb-8 rounded-2xl p-6 sm:p-10">
            <div className={cn("grid grid-cols-1 items-start gap-x-10 gap-y-6", hasVisual && "lg:grid-cols-12")}>
              <div className={cn(hasVisual && "lg:col-span-7 lg:col-start-1 lg:row-start-1")}>
                <Badge tone="brand" className="mb-4">
                  {question.lo}, {QUESTION_TYPE_LABEL[qType]}
                </Badge>
                <p id="question-prompt" className="text-2xl font-semibold leading-snug sm:text-3xl">
                  {question.prompt}
                </p>
              </div>

              {hasVisual && (
                <figure className="flex flex-col rounded-xl border border-borderSubtle bg-inkDark p-4 text-ink lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
                  <div className="min-h-52 flex-1">
                    {question.figure ? (
                      <ForceDiagram figure={question.figure} />
                    ) : question.imageUrl ? (
                      <Image
                        src={question.imageUrl}
                        alt={question.imageAlt || "Question diagram"}
                        width={480}
                        height={300}
                        unoptimized
                        className="mx-auto max-h-56 w-auto object-contain"
                      />
                    ) : null}
                  </div>
                  <figcaption className="mt-3 text-center text-2xs text-paperDim">
                    {question.imageAlt || `Fig. ${index + 1}, Scientific diagram`}
                  </figcaption>
                </figure>
              )}

              <div className={cn("w-full space-y-4", hasVisual && "lg:col-span-7 lg:col-start-1 lg:row-start-2")}>
                {(qType === "numeric" || qType === "short_text") && (
                  <div className="rounded-xl border border-borderSubtle bg-inkDark p-4">
                    <label
                      htmlFor={`direct-input-${question.id}`}
                      className="mb-2 block text-xs font-medium text-inkMuted"
                    >
                      {qType === "numeric"
                        ? "Enter numeric value (or select the matching option below)"
                        : "Enter short text response (or select the matching option below)"}
                    </label>
                    <input
                      id={`direct-input-${question.id}`}
                      type={qType === "numeric" ? "number" : "text"}
                      step="any"
                      placeholder={qType === "numeric" ? "e.g. 6" : "Type your answer…"}
                      value={answers[question.id] ?? ""}
                      onChange={(e) => pick(e.target.value)}
                      className="field-input"
                    />
                  </div>
                )}

                <fieldset aria-labelledby="question-prompt" className="w-full space-y-3">
                  {question.options.map((option) => (
                    <AnswerOption
                      key={`${question.id}-${option.key}`}
                      name={`answer-${question.id}`}
                      value={option.key}
                      label={option.label}
                      shortcutKey={option.key}
                      selected={answers[question.id] === option.key}
                      onSelect={() => pick(option.key)}
                    />
                  ))}
                </fieldset>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <Button variant="secondary" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
              <Icon name="chevronLeft" />
              Previous
            </Button>

            <span className="hidden text-2xs text-paperDim sm:inline">
              Keys: <strong className="text-inkMuted">A–D</strong> or <strong className="text-inkMuted">1–4</strong> to
              answer · <strong className="text-inkMuted">←/→</strong> to navigate
            </span>

            {isLast ? (
              <Button variant="primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? "Submitting…" : "Submit exam"}
                <Icon name="check" />
              </Button>
            ) : (
              <Button variant="inverse" onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}>
                Next question
                <Icon name="chevronRight" />
              </Button>
            )}
          </div>
        </main>
      ) : (
        <ExamResults questions={gradedQuestions} answers={answers} onRetake={onRetake} />
      )}

      <ConfirmDialog
        open={dialog === "exit"}
        title="Leave this assessment?"
        description="Your current draft is saved in this browser tab, so you can resume where you left off."
        confirmLabel="Leave assessment"
        cancelLabel="Keep going"
        tone="danger"
        onConfirm={() => router.push(ROUTES.assessments)}
        onCancel={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === "submit"}
        title="Submit with blank answers?"
        description={`${unanswered} ${unanswered === 1 ? "question is" : "questions are"} still blank and will count as incorrect.`}
        confirmLabel="Submit anyway"
        cancelLabel="Go back"
        onConfirm={() => void finish()}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}
