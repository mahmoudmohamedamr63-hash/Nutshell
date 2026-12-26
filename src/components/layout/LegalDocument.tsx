import type { ReactNode } from "react";

interface LegalSection {
  heading: string;
  body: ReactNode;
}

interface LegalDocumentProps {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export function LegalDocument({ title, updated, intro, sections }: LegalDocumentProps) {
  return (
    <article>
      <h1 className="font-serif text-5xl font-semibold leading-tight tracking-tight">{title}</h1>
      <p className="mt-3 text-sm text-inkMuted">Last updated {updated}</p>
      <p className="mt-8 text-body leading-7 text-paperText">{intro}</p>

      <div className="mt-10 space-y-10">
        {sections.map((section, index) => (
          <section key={section.heading} aria-labelledby={`section-${index}`}>
            <h2 id={`section-${index}`} className="mb-3 text-2xl font-semibold tracking-tight">
              {index + 1}. {section.heading}
            </h2>
            <div className="space-y-3 text-body leading-7 text-paperText">{section.body}</div>
          </section>
        ))}
      </div>
    </article>
  );
}
