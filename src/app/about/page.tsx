import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { getLivePlatformCatalog } from "@/lib/mock/demoApi";
import { SubjectCard } from "@/components/subjects/SubjectCard";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "About Nutshell",
  description:
    "Learn about Nutshell's mission to organize Grade 10 and 11 STEM education around clear learning objectives, focused concept lessons, and verified assessments.",
};

const PILLARS = [
  {
    num: "01",
    title: "Canonical Learning Objectives",
    description:
      "Every subject in the curriculum is partitioned into explicit learning objectives (such as LO 1.2 in Physics or LO 3.4 in Mathematics) so students always know the exact principle they are mastering.",
  },
  {
    num: "02",
    title: "Focused Concept Lessons",
    description:
      "Each learning objective is taught through concise, self-contained concepts combining structured academic reading, worked equations, scientific diagrams, and downloadable PDF reference sheets.",
  },
  {
    num: "03",
    title: "Timed Quizzes & Worked Proofs",
    description:
      "Every objective closes with a timed quiz and step-by-step worked solutions for every item, building smoothly toward comprehensive midterm and final examinations.",
  },
] as const;

export default function AboutPage() {
  const { subjects, metrics } = getLivePlatformCatalog();

  return (
    <div id="top" className="min-h-screen bg-paper text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="pt-nav">
        {/* Editorial Mission Hero */}
        <section className="bg-swiss-grid border-b border-borderSubtle px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-page">
            <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-brand">
              About Nutshell
            </p>
            <h1 className="mt-3 max-w-3xl font-serif text-display font-semibold tracking-tight text-ink">
              STEM education structured with{" "}
              <span className="italic font-normal text-brand">editorial clarity.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-inkMuted sm:text-lg">
              Nutshell is a Grade 10 and 11 learning platform built by Egyptian STEM students
              around one core principle: complex science and mathematics become intuitive when
              organized into canonical learning objectives, focused concept lessons, and immediate
              worked practice.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <ButtonLink href={ROUTES.signUp} variant="primary" size="lg">
                Create student account
                <Icon name="arrowRight" />
              </ButtonLink>
              <ButtonLink href={ROUTES.subjects} variant="outline" size="lg">
                Explore subjects
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* Method Pillars (Architectural Hairline Columns — Zero Cluttered Boxes) */}
        <section className="border-b border-borderSubtle bg-paper px-5 py-20 sm:px-8 lg:py-24">
          <div className="mx-auto max-w-page">
            <div className="max-w-2xl">
              <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-brand">
                Our Method
              </p>
              <h2 className="mt-2 font-serif text-headline font-semibold text-ink">
                Subject → Objective → Concept → Mastery.
              </h2>
              <p className="mt-4 text-body leading-relaxed text-inkMuted">
                Traditional textbooks and scattered playlists leave students guessing how topics
                connect or what an exam actually tests. Nutshell unifies the curriculum hierarchy
                across both the student study desk and the educator console.
              </p>
            </div>

            <div className="mt-14 grid divide-y divide-borderSubtle border-t border-b border-borderSubtle lg:grid-cols-3 lg:divide-x lg:divide-y-0">
              {PILLARS.map((pillar) => (
                <article key={pillar.num} className="py-8 lg:px-8 lg:first:pl-0 lg:last:pr-0">
                  <span className="font-mono text-xs font-semibold text-brand">{pillar.num}</span>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-ink">{pillar.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-inkMuted">{pillar.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Curriculum Scope & Subject Index */}
        <section className="bg-paper px-5 py-20 sm:px-8 lg:py-24">
          <div className="mx-auto max-w-page">
            <div className="flex flex-col justify-between gap-6 border-b border-borderSubtle pb-8 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-brand">
                  Curriculum Scope
                </p>
                <h2 className="mt-2 font-serif text-headline font-semibold text-ink">
                  Grade 10 &amp; 11 STEM Index
                </h2>
                <p className="mt-3 text-body text-inkMuted">
                  Covering Core Sciences, Life Sciences, Languages, Religious Studies, and
                  Humanities in one cohesive workspace.
                </p>
              </div>
              <ButtonLink href={ROUTES.subjects} variant="outline">
                Browse full directory
                <Icon name="arrowRight" size={3.5} />
              </ButtonLink>
            </div>

            {/* Clean Hairline Metrics */}
            <dl className="mt-8 grid grid-cols-3 divide-x divide-borderSubtle rounded-xl border border-borderSubtle bg-surface">
              {[
                { label: "Core subjects", value: metrics.totalSubjects },
                { label: "Learning objectives", value: `${metrics.totalObjectives}+` },
                { label: "Verified questions", value: `${metrics.totalQuestions}+` },
              ].map((stat) => (
                <div key={stat.label} className="px-5 py-5 sm:px-8">
                  <dt className="text-xs text-paperDim">{stat.label}</dt>
                  <dd className="mt-1 font-serif text-3xl font-semibold text-ink tabular-nums">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Unified Animated SVG Subject Cards */}
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {subjects.map((sub, idx) => (
                <SubjectCard key={sub.id} subject={sub} index={idx} />
              ))}
            </div>
          </div>
        </section>

        {/* Deep Mahogany Closing Bookend */}
        <section className="px-5 pb-24 sm:px-8">
          <div
            className="mx-auto flex max-w-page flex-col items-start justify-between gap-6 rounded-2xl border border-[#382721] px-8 py-12 text-[#FBF6EE] sm:px-12 lg:flex-row lg:items-center"
            style={{ backgroundColor: "#1A110E" }}
          >
            <div className="max-w-xl">
              <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-[#E0A364]">
                Everything in a Nutshell
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#FBF6EE]">
                Start studying with clarity today.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={ROUTES.signUp}
                className="inline-flex items-center gap-2 rounded-lg bg-[#FBF6EE] px-6 py-3 text-sm font-semibold text-[#1A110E] transition-colors hover:bg-white"
              >
                Start learning free
                <Icon name="arrowRight" size={4} />
              </Link>
              <Link
                href={ROUTES.signIn}
                className="inline-flex items-center gap-2 rounded-lg border border-[#FBF6EE]/25 px-6 py-3 text-sm font-medium text-[#FBF6EE] transition-colors hover:border-[#E0A364] hover:text-[#E0A364]"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer variant="full" tone="light" />
    </div>
  );
}
