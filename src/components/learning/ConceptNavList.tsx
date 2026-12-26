import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import type { LearningOutcomeRecord } from "@/lib/models";

interface ConceptNavListProps {
  objective: { code: string; title: string };
  allObjectives?: LearningOutcomeRecord[];
  onSelectObjective?: (code: string) => void;
  concepts: { id: string; title: string }[];
  /** Index of the concept being read */
  current: number;
  completed: ReadonlySet<string>;
  onSelect: (index: number) => void;
  /** Closing quiz or exam for the objective, if there is one */
  assessment?: { href: string; label: string };
}

/** The learning path: Subject -> Learning Objective -> Concepts in order, and the assessment that closes it. */
export function ConceptNavList({
  objective,
  allObjectives,
  onSelectObjective,
  concepts,
  current,
  completed,
  onSelect,
  assessment,
}: ConceptNavListProps) {
  return (
    <div>
      {allObjectives && allObjectives.length > 1 && onSelectObjective && (
        <div className="mb-4">
          <label htmlFor="lo-switcher" className="mb-1.5 block text-2xs font-medium text-paperDim">
            Learning objective
          </label>
          <select
            id="lo-switcher"
            value={objective.code}
            onChange={(e) => onSelectObjective(e.target.value)}
            className="w-full rounded-lg border border-borderSubtle bg-inkRaised px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
          >
            {allObjectives.map((lo) => (
              <option key={lo.id} value={lo.code}>
                {lo.code}, {lo.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="rounded-lg border border-brand/20 bg-brand/10 px-3 py-3">
        <p className="text-2xs font-semibold text-brandSoft">{objective.code}</p>
        <p className="mt-1 text-sm font-medium text-ink">{objective.title}</p>
      </div>

      <ul className="ml-3 mt-2 space-y-1 border-l border-borderSubtle pl-3">
        {concepts.map((concept, index) => {
          const isActive = index === current;
          const isDone = completed.has(concept.id);
          return (
            <li key={concept.id}>
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "sidebar-item w-full rounded-md px-3 py-2.5 text-left text-caption",
                  isActive ? "bg-inkRaised text-ink" : "text-paperDim"
                )}
              >
                <span className="flex items-center gap-2">
                  <span className="truncate">{concept.title}</span>
                  {isDone && <Icon name="check" size={3.5} className="ml-auto shrink-0 text-sageSoft" />}
                </span>
                {isActive && <span className="mt-0.5 block text-2xs text-brandSoft">Current</span>}
                {!isActive && isDone && <span className="mt-0.5 block text-2xs text-sageSoft">Completed</span>}
              </button>
            </li>
          );
        })}

        {assessment && (
          <li className="mt-2 border-t border-borderSubtle pt-2">
            <Link
              href={assessment.href}
              className="sidebar-item flex items-center justify-between rounded-md px-3 py-2.5 text-caption font-medium text-brandSoft"
            >
              {assessment.label}
              <Icon name="arrowRight" size={3.5} />
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
}
