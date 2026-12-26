import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import type { ExamQuestion } from "@/lib/mock/assessments";
import { isQuestionAnswerCorrect } from "@/lib/models";
import { ROUTES } from "@/lib/routes";
import { QuestionReview } from "./QuestionReview";
import { ScoreRing } from "./ScoreRing";

interface ExamResultsProps {
  questions: ExamQuestion[];
  /** question id -> chosen option key or typed value */
  answers: Record<string, string>;
  onRetake: () => void;
}

export function ExamResults({ questions, answers, onRetake }: ExamResultsProps) {
  const total = questions.length;
  const score = questions.filter((q) =>
    isQuestionAnswerCorrect({ ...q, type: q.type ?? "multiple_choice" }, answers[q.id])
  ).length;
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  const missed = questions.filter(
    (q) => !isQuestionAnswerCorrect({ ...q, type: q.type ?? "multiple_choice" }, answers[q.id])
  );

  return (
    <main id="main-content" className="mx-auto mt-12 max-w-4xl px-5 sm:px-8">
      <section className="card-dark mb-10 flex flex-col items-center rounded-2xl p-8 text-center sm:p-12">
        <Badge tone="brand" className="mb-5">
          Assessment completed
        </Badge>
        <h1 className="font-serif mb-6 text-3xl font-semibold tracking-tight sm:text-4xl">Your results</h1>

        <ScoreRing percent={percent} />

        <p className="mt-6 max-w-md text-sm leading-6 text-inkMuted">
          You answered{" "}
          <strong className="font-semibold text-ink">
            {score} of {total}
          </strong>{" "}
          questions correctly.
          {missed.length > 0 ? " Go through the ones you missed below." : " Every answer was right."}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href={ROUTES.assessments} variant="primary">
            Back to assessments
          </ButtonLink>
          <Button variant="secondary" onClick={onRetake}>
            Retake
          </Button>
          <ButtonLink href={ROUTES.dashboard} variant="secondary">
            Dashboard
          </ButtonLink>
        </div>
      </section>

      {missed.length > 0 && (
        <section aria-labelledby="missed-heading" className="space-y-6">
          <h2 id="missed-heading" className="border-b border-borderSubtle pb-4 text-sm font-medium text-inkMuted">
            Questions to review ({missed.length})
          </h2>
          {missed.map((q) => (
            <QuestionReview key={q.id} question={q} number={questions.indexOf(q) + 1} givenKey={answers[q.id]} />
          ))}
        </section>
      )}
    </main>
  );
}
