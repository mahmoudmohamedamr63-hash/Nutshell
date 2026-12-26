"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { DashboardDataPanel } from "@/components/dashboard/DashboardDataPanel";
import { Greeting } from "@/components/dashboard/Greeting";
import { SubjectDiagram } from "@/components/subjects/SubjectDiagram";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { useApiData } from "@/hooks/useApiData";
import type { DashboardResponse } from "@/lib/dashboard";
import { ROUTES, subjectHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

function SectionLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-brand transition-colors hover:text-brandHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
    >
      {children}
      <Icon name="chevronRight" size={3.5} />
    </Link>
  );
}

export default function DashboardPage() {
  const { user } = useCurrentUser();
  const { data, error, isLoading, reload } = useApiData<DashboardResponse>("/dashboard");

  const header = (
    <header className="flex flex-col gap-2 border-b border-borderSubtle pb-7">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink lg:text-4xl">
          <Greeting name={user.firstName} />
        </h1>
        {data && data.stats.streakDays > 0 && (
          <Badge tone="brand">{data.stats.streakDays}-day streak</Badge>
        )}
      </div>
      <p className="text-sm text-inkMuted">
        Your study ledger — what you finished and where to pick up next.
      </p>
    </header>
  );

  if (isLoading) {
    return (
      <div className="space-y-10">
        {header}
        <p className="text-sm text-paperDim">Loading your dashboard…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-10">
        {header}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-borderSubtle bg-surface p-5">
          <p className="text-sm text-inkMuted">Could not load your dashboard.</p>
          <button
            type="button"
            onClick={() => void reload()}
            className="text-xs font-semibold text-brand hover:underline"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const { stats, week, subjects } = data;
  const next = data.continue;
  const maxDay = Math.max(1, ...week.map((d) => d.count));
  const weekLabel = week.map((d) => `${d.day} ${d.count}`).join(", ");
  const startedSubjects = subjects.filter((s) => s.done > 0);
  const shownSubjects = (startedSubjects.length ? startedSubjects : subjects).slice(0, 4);

  const statItems = [
    { label: "Concepts completed", value: stats.conceptsCompleted, href: ROUTES.subjects },
    { label: "Day streak", value: stats.streakDays, href: ROUTES.subjects },
    { label: "Concepts this week", value: stats.weekCount, href: ROUTES.subjects },
    { label: "Subjects started", value: stats.subjectsStarted, href: ROUTES.subjects },
  ];

  return (
    <div className="space-y-10">
      {header}

      {/* Clean Editorial Hairline Metric Ledger */}
      <section
        aria-label="Learning statistics"
        className="grid grid-cols-2 divide-y divide-borderSubtle rounded-xl border border-borderSubtle bg-surface md:grid-cols-4 md:divide-x md:divide-y-0"
      >
        {statItems.map((stat, idx) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group block px-5 py-5 transition-colors hover:bg-blush/50"
          >
            <p className="text-xs font-medium text-paperDim">{stat.label}</p>
            <p className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-ink tabular-nums group-hover:text-brand">
              <AnimatedNumber value={stat.value} duration={1350} delay={idx * 70} immediate />
            </p>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Primary Continue Learning Studio Card */}
        <div className="card-dark flex flex-col p-6 lg:col-span-2 lg:p-8">
          <div className="mb-6 flex items-center justify-between border-b border-borderSubtle pb-4">
            <h2 className="font-serif text-xl font-semibold text-ink">Continue learning</h2>
            {next && <SectionLink href={next.href}>Open course</SectionLink>}
          </div>

          {next ? (
            <div className="my-auto flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="bg-swiss-grid-sm flex h-28 w-full shrink-0 flex-col items-center justify-center rounded-xl border border-borderSubtle sm:w-44">
                <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-brand">
                  {next.subject}
                </span>
                <span className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink tabular-nums">
                  {next.lo}
                </span>
              </div>
              <div className="w-full flex-1">
                <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-paperDim">
                  Up next
                </p>
                <h3 className="mt-1 mb-5 font-serif text-2xl font-semibold text-ink">
                  {next.title}
                </h3>
                <ButtonLink href={next.href} variant="primary" size="sm">
                  {stats.conceptsCompleted > 0 ? "Resume concept" : "Start learning"}
                  <Icon name="arrowRight" size={3.5} />
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="my-auto">
              <p className="mb-4 text-sm text-inkMuted">
                {subjects.length === 0
                  ? "No lessons have been published yet. Check back soon."
                  : "You have finished every lesson that is open right now."}
              </p>
              <ButtonLink href={ROUTES.subjects} variant="primary" size="sm">
                Browse subjects
              </ButtonLink>
            </div>
          )}
        </div>

        {/* Deep Mahogany Weekly Focus Card (High-contrast warm parchment + gold) */}
        <div
          className="flex flex-col justify-between rounded-xl border border-[#382721] p-6 text-[#FBF6EE] shadow-card lg:p-8"
          style={{ backgroundColor: "#1A110E" }}
        >
          <div>
            <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-[#E0A364]">
              Weekly Rhythm
            </p>
            <h2 className="mt-1 font-serif text-xl font-semibold text-[#FBF6EE]">This week</h2>
            <p className="mt-1 text-xs text-[#C7B9AD]">
              Concepts completed over the last 7 days.
            </p>
          </div>

          <div className="my-6">
            <div className="mb-5 flex items-baseline gap-2 border-b border-[#FBF6EE]/15 pb-4 tabular-nums">
              <span className="font-serif text-5xl font-semibold tracking-tight text-[#FBF6EE]">
                <AnimatedNumber value={stats.weekCount} duration={1350} immediate />
              </span>
              <span className="text-sm text-[#D8CBC0]">
                {stats.weekCount === 1 ? "concept" : "concepts"}
              </span>
            </div>

            <div role="img" aria-label={`Concepts completed each day: ${weekLabel}`}>
              <div className="flex h-12 items-end gap-1.5" aria-hidden="true">
                {week.map((d) => (
                  <div
                    key={d.date}
                    className={cn(
                      "flex-1 rounded-sm transition-all duration-300",
                      d.count === 0 ? "h-1 bg-[#FBF6EE]/15" : "bg-[#E0A364]"
                    )}
                    style={
                      d.count === 0
                        ? undefined
                        : { height: `${Math.max(18, (d.count / maxDay) * 100)}%` }
                    }
                  />
                ))}
              </div>
              <div className="mt-2 flex gap-1.5 text-2xs text-[#B5A598]" aria-hidden="true">
                {week.map((d) => (
                  <span key={d.date} className="flex-1 text-center">
                    {d.day.charAt(0)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <Link
            href={ROUTES.subjects}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FBF6EE] px-4 py-2.5 text-xs font-semibold text-[#1A110E] transition-colors hover:bg-white"
          >
            <span>Start a study session</span>
            <Icon name="arrowRight" size={3.5} />
          </Link>
        </div>
      </section>

      <DashboardDataPanel data={data} />

      <section aria-labelledby="subjects-heading">
        <div className="mb-5 flex items-center justify-between border-b border-borderSubtle pb-3">
          <h2 id="subjects-heading" className="font-serif text-xl font-semibold text-ink">
            {startedSubjects.length ? `Your subjects (${startedSubjects.length})` : "Subjects"}
          </h2>
          <SectionLink href={ROUTES.subjects}>All subjects</SectionLink>
        </div>
        {shownSubjects.length === 0 ? (
          <p className="text-sm text-paperDim">No lessons are open yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {shownSubjects.map((subject) => {
              const isComplete = subject.percent === 100;
              return (
                <Link
                  key={subject.id}
                  href={subjectHref(subject.name)}
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-borderSubtle bg-surface p-5 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-brand/55 hover:shadow-card"
                >
                  {/* Top row: Status Pill + 3 dots */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-borderSubtle bg-paper/75 px-3 py-1 font-mono text-2xs font-semibold tracking-wide text-ink tabular-nums">
                      {subject.done > 0 ? `${subject.percent}%` : "Ready"}
                    </span>
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-1.5 w-1.5 rounded-full bg-borderSubtle transition-colors duration-300 group-hover:bg-brand/40" />
                      <span className="h-1.5 w-1.5 rounded-full bg-paperDim/45 transition-colors duration-300 group-hover:bg-brand/70" />
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full transition-colors duration-300",
                          isComplete ? "bg-sage" : "bg-brand"
                        )}
                      />
                    </div>
                  </div>

                  {/* Center: Animated Geometric SVG Diagram */}
                  <div className="my-3 flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-xl">
                    <SubjectDiagram subject={subject.name} />
                  </div>

                  {/* Bottom: Serif Subject Name + Progress */}
                  <div className="mt-1 flex items-end justify-between gap-3 border-t border-borderSubtle/70 pt-3.5">
                    <div className="min-w-0">
                      <h3 className="truncate font-serif text-lg font-semibold tracking-tight text-ink transition-colors duration-200 group-hover:text-brand">
                        {subject.name}
                      </h3>
                      <p className="mt-0.5 truncate text-xs tabular-nums text-inkMuted">
                        {subject.done} of {subject.total} concepts
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span
                        className="block h-1 w-9 overflow-hidden rounded-full bg-blush"
                        role="progressbar"
                        aria-valuenow={subject.percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${subject.name} progress`}
                      >
                        <span
                          className={cn(
                            "block h-full rounded-full transition-all duration-300 group-hover:w-full",
                            isComplete ? "bg-sage" : "bg-brand"
                          )}
                          style={{
                            width: subject.percent > 0 ? `${Math.max(22, subject.percent)}%` : "35%",
                          }}
                        />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}