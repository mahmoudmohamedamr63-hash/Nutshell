"use client";

import { KeyboardEvent, useRef } from "react";
import { cn } from "@/lib/utils";

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (id: T) => void;
  /** Accessible name for the group, e.g. "Filter by category" */
  label: string;
  /**
   * "tabs" switches between panels (needs `idPrefix` so tabs and panels can reference each other).
   * "filter" narrows a list on the same page.
   */
  mode?: "tabs" | "filter";
  idPrefix?: string;
  fullWidth?: boolean;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  mode = "filter",
  idPrefix = "segment",
  fullWidth = false,
  className,
}: SegmentedControlProps<T>) {
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isTabs = mode === "tabs";

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = options.length - 1;
    let next = index;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;

    event.preventDefault();
    itemRefs.current[next]?.focus();
    onChange(options[next].id);
  }

  return (
    <div
      role={isTabs ? "tablist" : "group"}
      aria-label={label}
      className={cn(
        "inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-borderSubtle bg-panel p-1",
        fullWidth && "flex w-full",
        className
      )}
    >
      {options.map((option, index) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            ref={(el: HTMLButtonElement | null) => {
              itemRefs.current[index] = el;
            }}
            type="button"
            role={isTabs ? "tab" : undefined}
            id={isTabs ? `${idPrefix}-tab-${option.id}` : undefined}
            aria-selected={isTabs ? selected : undefined}
            aria-controls={isTabs ? `${idPrefix}-panel-${option.id}` : undefined}
            aria-pressed={isTabs ? undefined : selected}
            tabIndex={isTabs && !selected ? -1 : undefined}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "whitespace-nowrap rounded-md px-4 py-1.5 text-caption font-medium transition-colors",
              fullWidth && "flex-1",
              selected ? "bg-panelSoft text-ink" : "text-paperDim hover:text-brand"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
