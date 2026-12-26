import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

/** Editorial title block shared across signed-in workspace pages. */
export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <header className="mb-10 flex flex-col gap-4 border-b border-borderSubtle pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-inkMuted">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
