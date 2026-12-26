import { InputHTMLAttributes, ReactNode } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: string;
  /** Rendered on the right of the label row, e.g. a "Forgot password?" link */
  labelSlot?: ReactNode;
}

export function TextField({ label, hint, labelSlot, id, ...props }: TextFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="block text-sm font-medium text-ink">
          {label}
        </label>
        {labelSlot}
      </div>
      <input
        id={id}
        aria-describedby={hintId}
        className="w-full rounded-lg border border-borderSubtle bg-paper px-4 py-2.5 text-base text-ink transition-colors placeholder:text-paperDim focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 sm:text-sm"
        {...props}
      />
      {hint && (
        <p id={hintId} className="mt-2 text-xs text-inkMuted">
          {hint}
        </p>
      )}
    </div>
  );
}
