import Link from "next/link";
import { Badge, BadgeTone } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import type { LOExam } from "@/lib/mock/assessments";
import { assessmentHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

const STATUS_TONE: Record<LOExam["status"], BadgeTone> = {
  Available: "neutral",
  "In Progress": "brand",
  Completed: "success",
};

export function LOExamCard({ exam }: { exam: LOExam }) {
  const isCompleted = exam.status === "Completed";

  return (
    <Link
      href={assessmentHref(exam.id)}
      className="card-dark group flex h-full flex-col justify-between rounded-xl p-6"
    >
      <div>
        <div className="mb-4 flex items-start justify-between gap-3">
          <span className="text-xs text-paperDim">{exam.tag}</span>
          <Badge tone={STATUS_TONE[exam.status]}>{isCompleted ? `Completed, ${exam.score}%` : exam.status}</Badge>
        </div>
        <h3 className="mb-2 text-xl font-semibold transition-colors group-hover:text-brandSoft">{exam.title}</h3>
        <p className="mb-6 text-xs leading-relaxed text-paperDim">{exam.description}</p>
      </div>

      <div>
        <div className="mb-6 grid grid-cols-2 gap-2 border-y border-borderSubtle py-3 text-xs text-paperDim">
          <div>
            <strong className="font-medium text-ink">{exam.questions}</strong> questions
          </div>
          <div>
            <strong className="font-medium text-ink">{exam.minutes}</strong> min
          </div>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-2 text-caption font-medium",
            isCompleted ? "text-inkMuted" : "text-brandSoft"
          )}
        >
          {exam.ctaLabel}
          <Icon name="arrowRight" className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
