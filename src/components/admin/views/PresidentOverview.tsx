
"use client";

import { useEffect } from "react";
import { DataState } from "@/components/admin/DataState";
import { ViewHeader } from "@/components/admin/ViewHeader";
import { Button } from "@/components/ui/Button";
import { useApiData } from "@/hooks/useApiData";
import { plural, timeAgo, type OverviewData } from "@/lib/admin";
import type { AdminView } from "@/lib/adminViews";
import { GrowthChart } from "../GrowthChart";

interface PresidentOverviewProps {
  onNavigate: (view: AdminView) => void;
  onPending: (count: number) => void;
}

export function PresidentOverview({
  onNavigate,
  onPending,
}: PresidentOverviewProps) {
  const { data, error, isLoading, reload } =
    useApiData<OverviewData>("/admin/overview");

  useEffect(() => {
    if (data) onPending(data.pendingRequests);
  }, [data, onPending]);

  return (
    <section className="max-w-6xl" aria-labelledby="president-heading">
      <ViewHeader
        id="president-heading"
        title="President Dashboard"
        description="Manage Nutshell Pro, oversee administrators, and monitor platform activity."
      />

      <DataState
        isLoading={isLoading}
        error={error}
        hasData={Boolean(data)}
        onRetry={reload}
      />

      {data && (
        <>
          {data.pendingRequests > 0 && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-brand/40 bg-brand/10 p-5">
              <div>
                <p className="text-sm font-medium text-ink">
                  {plural(
                    data.pendingRequests,
                    "administrator request needs",
                    "administrator requests need"
                  )} your attention
                </p>
                <p className="mt-1 text-xs text-paperDim">
                  Review requests and decide who can join the administration team.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onNavigate("team")}
              >
                Review requests
              </Button>
            </div>
          )}

          <dl className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {data.stats.map((stat) => (
              <div key={stat.label} className="panel-card rounded-xl p-5">
                <dt className="mb-2 text-caption text-paperDim">
                  {stat.label}
                </dt>
                <dd className="text-3xl font-semibold leading-none tracking-tight">
                  {stat.value}
                </dd>
                <dd className="mt-2 text-xs text-paperDim">
                  {stat.trend}
                </dd>
              </div>
            ))}
          </dl>

          <h3 className="mb-3 text-body font-semibold">
            Platform management
          </h3>

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onNavigate("team")}
              className="panel-card rounded-xl p-6 text-left transition-colors hover:border-brand/40"
            >
              <span className="block text-sm font-semibold">
                Administrator Management
              </span>
              <span className="mt-2 block text-xs text-paperDim">
                Approve requests, assign subjects, and manage administrator access.
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("content")}
              className="panel-card rounded-xl p-6 text-left transition-colors hover:border-brand/40"
            >
              <span className="block text-sm font-semibold">
                Website Content
              </span>
              <span className="mt-2 block text-xs text-paperDim">
                Manage the content displayed across the student platform.
              </span>
            </button>
          </div>

          <div className="mb-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <div className="panel-card rounded-xl p-6">
              <h3 className="text-body font-semibold">Student growth</h3>
              <p className="mb-5 mt-0.5 text-xs text-paperDim">
                Students with an account, last 6 months
              </p>
              <GrowthChart
                labels={data.chart.labels}
                values={data.chart.values}
              />
            </div>

            <div className="panel-card rounded-xl p-6">
              <h3 className="mb-4 text-body font-semibold">
                Recent platform activity
              </h3>
              {data.activity.length === 0 ? (
                <p className="text-caption text-paperDim">
                  No recent activity yet.
                </p>
              ) : (
                <ul className="space-y-4">
                  {data.activity.map((item) => (
                    <li
                      key={`${item.at}-${item.text}`}
                      className="flex gap-3"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-caption text-ink">
                          {item.text}
                        </p>
                        <p className="text-2xs text-paperDim">
                          {timeAgo(item.at)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <h3 className="mb-3 text-body font-semibold">
            Academic management
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                view: "outcomes" as const,
                title: "Learning Outcomes",
                text: "Manage curriculum learning outcomes.",
              },
              {
                view: "lessons" as const,
                title: "Lessons",
                text: "Review and manage educational lessons.",
              },
              {
                view: "exams" as const,
                title: "Exams",
                text: "Oversee assessments and exams.",
              },
            ].map((item) => (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className="panel-card rounded-xl p-5 text-left"
              >
                <span className="block text-sm font-medium">
                  {item.title}
                </span>
                <span className="mt-1 block text-xs text-paperDim">
                  {item.text}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
