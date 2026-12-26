import type { Metadata } from "next";
import { SubjectDiagram } from "@/components/subjects/SubjectDiagram";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { SubjectCourseLoader } from "@/components/learning/SubjectCourseLoader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { COURSE_SLUGS, getCourse } from "@/lib/mock/courses";
import { findSubjectBySlug, SUBJECTS } from "@/lib/mock/subjects";
import { ROUTES, subjectHref, subjectSlug } from "@/lib/routes";
import { getSubjectAsset } from "@/lib/subjectAssets";

interface SubjectPageProps {
  params: { subject: string };
}

export function generateStaticParams() {
  return SUBJECTS.map((subject) => ({ subject: subjectSlug(subject.name) }));
}

export function generateMetadata({ params }: SubjectPageProps): Metadata {
  const subject = findSubjectBySlug(params.subject);
  return { title: subject?.name ?? "Subject" };
}

export default function SubjectPage({ params }: SubjectPageProps) {
  const subject = findSubjectBySlug(params.subject);
  if (!subject) notFound();

  const course = getCourse(params.subject);
  const asset = getSubjectAsset(subject.name);
  const available = SUBJECTS.filter((s) => COURSE_SLUGS.includes(subjectSlug(s.name)));

  const unavailableContent = (
    <AppShell>
      <PageHeader
        title={subject.name}
    
      />
      <section className="card-dark mx-auto max-w-3xl overflow-hidden rounded-2xl">
        <div className="relative flex h-56 w-full items-center justify-center border-b border-borderSubtle bg-surface px-8 py-6">
          <div className="h-full w-full max-w-sm">
            <SubjectDiagram subject={subject.name} />
          </div>
          <div className="absolute left-6 top-5">
            <Badge tone="brand">{asset.accentLabel}</Badge>
          </div>
        </div>

        <div className="p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-borderSubtle bg-inkRaised text-brandSoft">
            <Icon name={subject.icon} size={6} />
          </div>
          <h2 className="mt-5 text-2xl font-semibold">Lessons for {subject.name} are not open yet</h2>
          <p className="mx-auto mt-2 max-w-lg text-body text-paperDim">
            The learning objectives and concept videos for {subject.name} ({asset.motif.toLowerCase()}) are currently
            being prepared by the curriculum team. You can begin studying these published STEM subjects right away:
          </p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
            {available.map((s) => (
              <li key={s.id}>
                <Link
                  href={subjectHref(s.name)}
                  className="inline-flex items-center gap-2 rounded-lg border border-borderSubtle bg-inkRaised px-4 py-2 text-caption text-ink transition-colors hover:border-brand/40 hover:text-brand"
                >
                  <Icon name={s.icon} size={3.5} className="text-brandSoft" />
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href={ROUTES.subjects} variant="primary">
              Back to all subjects
            </ButtonLink>
            <ButtonLink href={ROUTES.dashboard} variant="secondary">
              Dashboard
            </ButtonLink>
          </div>
        </div>
      </section>
    </AppShell>
  );

  return (
    <SubjectCourseLoader
      subjectName={subject.name}
      subjectSlug={params.subject}
      unavailableContent={unavailableContent}
    />
  );
}
