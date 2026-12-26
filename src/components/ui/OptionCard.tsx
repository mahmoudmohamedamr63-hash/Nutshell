import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface OptionCardProps {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onChange: (value: string) => void;
  icon?: ReactNode;
  layout?: "stacked" | "inline";
}

export function OptionCard({ name, value, label, checked, onChange, icon, layout = "stacked" }: OptionCardProps) {
  const layoutClasses = layout === "stacked" ? "flex-col gap-2 rounded-lg p-4" : "rounded-lg p-2.5 text-sm font-medium";

  const stateClasses = checked
    ? "border-brand bg-blush text-ink"
    : "border-borderSubtle bg-surface text-inkMuted hover:border-brand/40";

  return (
    <label
      className={cn(
        "flex cursor-pointer items-center justify-center border transition-colors focus-within:ring-2 focus-within:ring-brand/30",
        layoutClasses,
        stateClasses
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="sr-only"
      />
      {icon && <span className={checked ? "text-brand" : undefined}>{icon}</span>}
      <span className={layout === "stacked" ? "text-sm font-semibold" : undefined}>{label}</span>
    </label>
  );
}
