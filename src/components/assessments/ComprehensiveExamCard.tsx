import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import type { ComprehensiveExam } from "@/lib/mock/assessments";
import { assessmentHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

export function ComprehensiveExamCard({ exam }: { exam: ComprehensiveExam }) {
  const body = (
    <>
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className="text-xs text-paperDim">{exam.kind}</span>
        {exam.locked && (
          <Badge>
            <Icon name="lock" size={3} />
            Locked
          </Badge>
        )}
      </div>

      <h3 className={cn("mb-2 text-xl font-semibold", exam.locked && "text-inkMuted")}>{exam.title}</h3>
      <p className="mb-6 text-xs leading-relaxed text-paperDim">{exam.description}</p>

      <div className="flex items-center justify-between border-t border-borderSubtle pt-4 text-xs text-paperDim">
        {exam.locked ? (
          <span>{exam.unlockHint}</span>
        ) : (
          <span>
            {[exam.questionsLabel, exam.totalMinutes && `${exam.totalMinutes} min`, exam.weightLabel]
              .filter(Boolean)
              .join(", ")}
          </span>
        )}
        {!exam.locked && (
          <span className="inline-flex items-center gap-2 text-caption font-medium text-brandSoft">
            Start exam
            <Icon name="arrowRight" className="transition-transform group-hover:translate-x-0.5" />
          </span>
        )}
      </div>
    </>
  );

  // A locked card is dimmed through its title only. Fading the whole card (opacity) would also fade the
  // "how to unlock" text, which is the part the student needs to read.
  if (exam.locked) {
    return <div className="card-dark rounded-xl p-6">{body}</div>;
  }

  return (
    <Link href={assessmentHref(exam.id)} className="card-dark group block rounded-xl p-6">
      {body}
    </Link>
  );
}
