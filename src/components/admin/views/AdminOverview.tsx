"use client";

import { useEffect } from "react";
import { DataState } from "@/components/admin/DataState";
import { ViewHeader } from "@/components/admin/ViewHeader";
import { Button } from "@/components/ui/Button";
import { useApiData } from "@/hooks/useApiData";
import { plural, timeAgo, type AdminMe, type OverviewData } from "@/lib/admin";
import type { AdminView } from "@/lib/adminViews";
import { GrowthChart } from "../GrowthChart";

interface AdminOverviewProps {
  me: AdminMe;
  onNavigate: (view: AdminView) => void;
  /** Reports how many administrator requests are waiting, for the badge in the sidebar. */
  onPending: (count: number) => void;
}

const QUICK_ACTIONS: { view: AdminView; title: string; text: string }[] = [
  { view: "lessons", title: "Write a lesson", text: "A video, an explanation and a short practice quiz." },
  { view: "questions", title: "Add a question", text: "For quizzes, midterms and finals." },
  { view: "exams", title: "Build an exam", text: "Pick questions from the bank for a midterm or final." },
];

export function AdminOverview({ me, onNavigate, onPending }: AdminOverviewProps) {
  const { data, error, isLoading, reload } = useApiData<OverviewData>("/admin/overview");

  useEffect(() => {
    if (data) onPending(data.pendingRequests);
  }, [data, onPending]);

  const scope = me.isOwner ? "every subject" : me.subjects.map((subject) => subject.name).join(", ");

  return (
    <section className="max-w-6xl" aria-labelledby="overview-heading">
      <ViewHeader id="overview-heading" title="Overview" description={`You manage ${scope}.`} />

      <DataState isLoading={isLoading} error={error} hasData={Boolean(data)} onRetry={reload} />

      {data && (
        <>
          {me.isOwner && data.pendingRequests > 0 && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-brand/40 bg-brand/10 p-5">
              <div>
                <p className="text-sm font-medium text-ink">
                  {plural(data.pendingRequests, "person wants", "people want")} to become an administrator
                </p>
                <p className="mt-0.5 text-xs text-paperDim">
                  They cannot sign in to this console until you approve them.
                </p>
              </div>
              <Button variant="primary" size="sm" onClick={() => onNavigate("team")}>
                Review requests
              </Button>
            </div>
          )}

          <dl className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {data.stats.map((stat) => (
              <div key={stat.label} className="panel-card rounded-xl p-5">
                <dt className="mb-2 text-caption text-paperDim">{stat.label}</dt>
                <dd className="text-3xl font-semibold leading-none tracking-tight">{stat.value}</dd>
                <dd className="mt-2 text-xs text-paperDim">{stat.trend}</dd>
              </div>
            ))}
          </dl>

          <div className="mb-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <div className="panel-card rounded-xl p-6">
              <h3 className="text-body font-semibold">Student growth</h3>
              <p className="mb-5 mt-0.5 text-xs text-paperDim">Students with an account, last 6 months</p>
              <GrowthChart labels={data.chart.labels} values={data.chart.values} />
            </div>

            <div className="panel-card rounded-xl p-6">
              <h3 className="mb-4 text-body font-semibold">Recent activity</h3>
              {data.activity.length === 0 ? (
                <p className="text-caption text-paperDim">
                  Nothing yet. Lessons and questions you add will show up here.
                </p>
              ) : (
                <ul className="space-y-4">
                  {data.activity.map((item) => (
                    <li key={`${item.at}-${item.text}`} className="flex gap-3">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-caption text-ink">{item.text}</p>
                        <p className="text-2xs text-paperDim">{timeAgo(item.at)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <h3 className="mb-3 text-body font-semibold">Start something</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.view}
                type="button"
                onClick={() => onNavigate(action.view)}
                className="panel-card rounded-xl p-5 text-left"
              >
                <span className="block text-sm font-medium">{action.title}</span>
                <span className="mt-1 block text-xs text-paperDim">{action.text}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
