import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/utils";
import {
  PREVIEW_COMPLETED,
  PREVIEW_OBJECTIVE,
  PREVIEW_PERCENT,
  PREVIEW_TOTAL,
  PreviewStatus,
} from "@/lib/mock/preview";

const STATUS_LABEL: Record<PreviewStatus, string> = {
  done: "Completed",
  current: "Current",
  upcoming: "",
};

/** Static illustration of one learning objective, used on the landing page and next to the auth forms. */
export function ObjectiveCard({ className }: { className?: string }) {
  const { subject, code, title, concepts, assessment } = PREVIEW_OBJECTIVE;

  return (
    <div className={cn("card-dark rounded-xl p-5 sm:p-6", className)}>
      <p className="text-caption text-paperDim">
        {subject}, {code}
      </p>
      <h3 className="mt-1 text-2xl font-semibold">{title}</h3>

      <div className="mt-5 flex items-center justify-between text-caption">
        <span className="text-paperDim">
          {PREVIEW_COMPLETED} of {PREVIEW_TOTAL} concepts complete
        </span>
        <span className="font-medium">{PREVIEW_PERCENT}%</span>
      </div>
      <ProgressBar value={PREVIEW_PERCENT} label={`${title} progress`} size="sm" className="mt-2" />

      <ul className="mt-6 divide-y divide-borderSubtle rounded-lg border border-borderSubtle bg-inkRaised">
        {concepts.map((concept) => (
          <li key={concept.title} className="flex items-center gap-3 px-4 py-3">
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                concept.status === "done" && "border-sage/30 bg-sage/15 text-sageSoft",
                concept.status === "current" && "border-brand",
                concept.status === "upcoming" && "border-borderSubtle"
              )}
            >
              {concept.status === "done" && <Icon name="check" size={3} />}
              {concept.status === "current" && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
            </span>
            <span className={cn("flex-1 text-caption", concept.status === "upcoming" && "text-paperDim")}>
              {concept.title}
            </span>
            <span className={cn("text-2xs", concept.status === "current" ? "text-brandSoft" : "text-paperDim")}>
              {STATUS_LABEL[concept.status]}
            </span>
          </li>
        ))}
        <li className="flex items-center gap-3 px-4 py-3">
          <Icon name="clock" className="text-paperDim" />
          <span className="flex-1 text-caption text-ink">{assessment.title}</span>
          <span className="text-2xs text-paperDim">
            {assessment.questions} questions, {assessment.minutes} min
          </span>
        </li>
      </ul>
    </div>
  );
}
