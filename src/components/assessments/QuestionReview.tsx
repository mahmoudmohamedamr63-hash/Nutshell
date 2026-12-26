import { Badge } from "@/components/ui/Badge";
import type { ExamQuestion } from "@/lib/mock/assessments";

interface QuestionReviewProps {
  question: ExamQuestion;
  /** 1-based position in the exam */
  number: number;
  /** Key or text of the option/answer the student picked, if any */
  givenKey?: string;
}

/** One missed question in the results screen: what was chosen, what was right, and why. */
export function QuestionReview({ question, number, givenKey }: QuestionReviewProps) {
  const qType = question.type ?? "multiple_choice";
  const givenOption = question.options.find((o) => o.key === givenKey);
  const correctOption = question.options.find((o) => o.key === question.correctKey);

  const givenDisplay =
    qType === "numeric" || qType === "short_text"
      ? givenOption
        ? `${givenOption.key}. ${givenOption.label}`
        : givenKey || "No answer"
      : givenOption
        ? `${givenOption.key}. ${givenOption.label}`
        : "No answer";

  const correctDisplay =
    (qType === "numeric" || qType === "short_text") && question.correctAnswer
      ? `${question.correctAnswer}${correctOption ? ` (${correctOption.key}. ${correctOption.label})` : ""}`
      : `${question.correctKey}. ${correctOption?.label ?? ""}`;

  return (
    <article className="card-dark space-y-5 rounded-xl p-6 sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <Badge tone="danger">
          {givenKey ? "Incorrect" : "Unanswered"}, Question {number}
        </Badge>
        <span className="text-2xs text-paperDim">{question.lo}</span>
      </div>

      <h3 className="text-lg font-semibold leading-snug">{question.prompt}</h3>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-clay/30 bg-inkRaised p-4">
          <p className="mb-1.5 text-2xs text-claySoft">Your answer</p>
          <p className="text-caption text-inkMuted">{givenDisplay}</p>
        </div>
        <div className="rounded-lg border border-brand/30 bg-brand/5 p-4">
          <p className="mb-1.5 text-2xs text-brandSoft">Correct answer</p>
          <p className="text-caption text-inkMuted">{correctDisplay}</p>
        </div>
      </div>

      <div className="rounded-lg border border-borderSubtle bg-inkDark p-5 text-caption leading-relaxed text-inkMuted">
        <p className="mb-1 font-medium text-ink">Why</p>
        <p>{question.explanation}</p>
      </div>
    </article>
  );
}
