import type { ReactNode } from "react";

/** Warm editorial graph-paper showcase panel on the right of auth screens. */
export function AuthVisualPanel({ children }: { children: ReactNode }) {
  return (
    <aside className="bg-swiss-grid relative hidden w-1/2 overflow-hidden border-l border-borderSubtle text-ink lg:block">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 bottom-10 select-none font-serif text-[11rem] font-semibold italic leading-none tracking-[-0.04em] text-ink/[0.04]"
      >
        Nutshell
      </div>
      <div className="sticky top-0 flex h-screen flex-col justify-center px-14 xl:px-20">
        <div className="relative z-10 max-w-md">{children}</div>
      </div>
    </aside>
  );
}
