import { cn } from "@/lib/utils";

export interface ChecklistSubject {
  id: number;
  name: string;
  /** The subject already has its maximum administrators, so it can only stay checked if it was already chosen. */
  full?: boolean;
}

interface SubjectChecklistProps {
  legend: string;
  subjects: ChecklistSubject[];
  selected: number[];
  onChange: (ids: number[]) => void;
  /** "light" for the paper pages (sign-up), "dark" for the admin console. */
  tone?: "light" | "dark";
  hint?: string;
  idPrefix: string;
}

export function SubjectChecklist({
  legend,
  subjects,
  selected,
  onChange,
  tone = "light",
  hint,
  idPrefix,
}: SubjectChecklistProps) {
  const dark = tone === "dark";

  function toggle(id: number) {
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  }

  return (
    <fieldset>
      <legend className={cn("mb-2 block text-sm font-medium", dark ? "text-inkMuted" : "text-ink")}>{legend}</legend>
      {hint && <p className={cn("mb-3 text-xs", dark ? "text-paperDim" : "text-inkMuted")}>{hint}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {subjects.map((subject) => {
          const checked = selected.includes(subject.id);
          const locked = Boolean(subject.full) && !checked;
          const inputId = `${idPrefix}-${subject.id}`;
          return (
            <label
              key={subject.id}
              htmlFor={inputId}
              className={cn(
                "flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors",
                dark ? "border-borderSubtle bg-inkDark text-ink" : "border-borderSubtle bg-surface text-ink",
                checked && (dark ? "border-brand/60 bg-brand/10" : "border-brand bg-blush"),
                locked ? "cursor-not-allowed opacity-50" : "cursor-pointer"
              )}
            >
              <input
                id={inputId}
                type="checkbox"
                checked={checked}
                disabled={locked}
                onChange={() => toggle(subject.id)}
                className="h-4 w-4 shrink-0 accent-brand"
              />
              <span className="min-w-0 flex-1 truncate">{subject.name}</span>
              {locked && (
                <span className={cn("shrink-0 text-2xs", dark ? "text-paperDim" : "text-inkMuted")}>Full</span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
