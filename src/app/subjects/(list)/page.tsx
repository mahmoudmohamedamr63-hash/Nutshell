"use client";

import { SubjectsExplorer } from "@/components/subjects/SubjectsExplorer";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon, IconName } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageHeader } from "@/components/layout/PageHeader";
import { useApiData } from "@/hooks/useApiData";
import type { DashboardResponse } from "@/lib/dashboard";

export default function SubjectsPage() {
  const { data } = useApiData<DashboardResponse>("/dashboard");

  const next = data?.continue ?? null;
  const current = next ? data?.subjects.find((s) => s.name === next.subject) : undefined;
  const stats: { value: number; label: string; icon: IconName }[] = [
    { value: data?.stats.conceptsCompleted ?? 0, label: "Concepts completed", icon: "checkCircle" },
    { value: data?.stats.subjectsStarted ?? 0, label: "Subjects started", icon: "graduationCap" },
    { value: data?.stats.streakDays ?? 0, label: "Day streak", icon: "bolt" },
  ];

  return (
    <>
      <div>
        <PageHeader title="Subjects" description="Continue where you left off or browse the full curriculum." />

        <section className="grid gap-6 lg:grid-cols-[1fr_360px]" aria-label="Current lesson and progress">
          <div className="card-dark reveal flex flex-col justify-center gap-8 rounded-xl p-6 sm:p-8">
            {next ? (
              <>
                <div>
                  <p className="text-xs text-paperDim">
                    {data && data.stats.conceptsCompleted > 0 ? "Continue learning" : "Start learning"}
                  </p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight">{next.subject}</h2>
                  <p className="mt-2 text-caption text-paperDim">
                    {next.lo}, {next.title}
                  </p>
                </div>
                <div>
                  {current && (
                    <>
                      <div className="mb-2 flex items-center justify-between text-xs tabular-nums text-paperDim">
                        <span>
                          {current.done} of {current.total} concepts complete
                        </span>
                        <span className="text-ink">{current.percent}%</span>
                      </div>
                      <ProgressBar value={current.percent} label={`${current.name} progress`} size="sm" animated />
                    </>
                  )}
                  <ButtonLink href={next.href} variant="primary" size="sm" className="mt-6">
                    {data && data.stats.conceptsCompleted > 0 ? "Resume" : "Start"}
                    <Icon name="arrowRight" size={3.5} />
                  </ButtonLink>
                </div>
              </>
            ) : (
              <div>
                <p className="text-xs text-paperDim">Continue learning</p>
                <p className="mt-2 text-caption text-paperDim">
                  {data ? "No open lessons to continue right now." : "Loading…"}
                </p>
              </div>
            )}
          </div>

          <aside className="card-dark reveal flex flex-col gap-3 rounded-xl p-6" aria-label="Your progress">
            <h2 className="text-sm font-semibold">Your progress</h2>
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-between rounded-lg border border-borderSubtle bg-inkRaised p-4"
              >
                <div>
                  <p className="text-2xl font-semibold tabular-nums">{stat.value}</p>
                  <p className="mt-0.5 text-2xs text-paperDim">{stat.label}</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brandSoft">
                  <Icon name={stat.icon} size={5} />
                </div>
              </div>
            ))}
          </aside>
        </section>
      </div>

      <SubjectsExplorer />
    </>
  );
}
