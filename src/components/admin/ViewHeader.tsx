import type { ReactNode } from "react";

interface ViewHeaderProps {
  id: string;
  title: string;
  description?: string;
  /** Primary button on the right, e.g. "New lesson". */
  action?: ReactNode;
}

export function ViewHeader({ id, title, description, action }: ViewHeaderProps) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 id={id} className="text-3xl font-semibold tracking-tight">
          {title}
        </h2>
        {description && <p className="mt-1 text-sm text-paperDim">{description}</p>}
      </div>
      {action}
    </div>
  );
}
