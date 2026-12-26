import Link from "next/link";
import { SubjectDiagram } from "@/components/subjects/SubjectDiagram";
import { Subject } from "@/lib/mock/subjects";
import { subjectHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Unified Editorial Swiss Lab SVG Subject Card.
 * Clean white framed card with top LO pill + 3 architectural dots,
 * animated geometric SVG diagram in the center, and crisp serif title footer.
 */
export function SubjectCard({ subject, index = 0 }: { subject: Subject; index?: number }) {
  const isComplete = subject.progress === 100;
  const isOpen = subject.hasPublishedLessons;

  return (
    <Link
      href={subjectHref(subject.name)}
      style={{ animationDelay: `${index * 35}ms` }}
      className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-borderSubtle bg-surface p-5 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-brand/55 hover:shadow-card"
    >
      {/* Top row: LO Pill + 3 dots */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full border border-borderSubtle bg-paper/75 px-3 py-1 font-mono text-2xs font-semibold tracking-wide text-ink">
          {subject.featuredLoCode || "LO 1.1"}
        </span>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-borderSubtle transition-colors duration-300 group-hover:bg-brand/40" />
          <span className="h-1.5 w-1.5 rounded-full bg-paperDim/45 transition-colors duration-300 group-hover:bg-brand/70" />
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full transition-colors duration-300",
              isOpen ? "bg-brand" : "bg-paperDim/60 group-hover:bg-brand"
            )}
          />
        </div>
      </div>

      {/* Center: Crisp Animated Geometric SVG Diagram */}
      <div className="my-3 flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-xl">
        <SubjectDiagram subject={subject.name} />
      </div>

      {/* Bottom: Serif Subject Name + Subtitle + Minimal Progress Accent */}
      <div className="mt-1 flex items-end justify-between gap-3 border-t border-borderSubtle/70 pt-3.5">
        <div className="min-w-0">
          <h3 className="truncate font-serif text-lg font-semibold tracking-tight text-ink transition-colors duration-200 group-hover:text-brand">
            {subject.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-inkMuted">
            {subject.featuredLoTitle || `${subject.units} units · ${subject.concepts} concepts`}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          {subject.progress > 0 && (
            <span
              className={cn(
                "font-mono text-2xs font-semibold tabular-nums",
                isComplete ? "text-sage" : "text-paperDim"
              )}
            >
              {subject.progress}%
            </span>
          )}
          <span className="block h-1 w-9 overflow-hidden rounded-full bg-blush">
            <span
              className={cn(
                "block h-full rounded-full transition-all duration-300 group-hover:w-full",
                isComplete ? "bg-sage" : "bg-brand"
              )}
              style={{
                width: subject.progress > 0 ? `${Math.max(22, subject.progress)}%` : "65%",
              }}
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
