import { cn } from "@/lib/utils";

interface AnswerOptionProps {
  name: string;
  value: string;
  label: string;
  shortcutKey: string;
  selected: boolean;
  onSelect: () => void;
}

export function AnswerOption({ name, value, label, shortcutKey, selected, onSelect }: AnswerOptionProps) {
  return (
    <label
      className={cn(
        "group relative flex cursor-pointer items-center justify-between rounded-lg border p-4 transition-colors focus-within:ring-2 focus-within:ring-brand/40",
        selected ? "border-brand bg-brand/10" : "border-borderSubtle bg-inkDark hover:border-brand/40"
      )}
    >
      <span className="flex items-center gap-4">
        <input type="radio" name={name} value={value} checked={selected} onChange={onSelect} className="sr-only" />
        <span
          className={cn(
            "flex h-4 w-4 items-center justify-center rounded-full border transition-colors",
            selected ? "border-brand bg-brand" : "border-borderSubtle"
          )}
          aria-hidden="true"
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full bg-white transition-opacity",
              selected ? "opacity-100" : "opacity-0"
            )}
          />
        </span>
        <span
          className={cn(
            "text-sm transition-colors",
            selected ? "font-medium text-ink" : "text-inkMuted group-hover:text-brand"
          )}
        >
          {label}
        </span>
      </span>
      <kbd className="hidden h-6 w-6 items-center justify-center rounded border border-borderSubtle bg-inkRaised text-2xs tabular-nums text-paperDim sm:inline-flex">
        {shortcutKey}
      </kbd>
    </label>
  );
}
