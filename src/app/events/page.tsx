"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useApiData } from "@/hooks/useApiData";
import { formatDateTime, type EventDetail } from "@/lib/admin";
import { ROUTES } from "@/lib/routes";

const FILTERS = [
  { id: "All", label: "All events" },
  { id: "Physics", label: "Physics" },
  { id: "Chemistry", label: "Chemistry" },
  { id: "Mathematics", label: "Mathematics" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

export default function EventsPage() {
  const { data, isLoading, error, reload } = useApiData<EventDetail[]>("/events");
  const [filter, setFilter] = useState<FilterId>("All");

  const events = (data ?? []).filter(
    (e) => filter === "All" || (e.subject ?? "").toLowerCase() === filter.toLowerCase()
  );

  return (
    <div>
      <PageHeader
        title="Events & Workshops"
        description="Upcoming review sessions, live problem-solving seminars, and curriculum announcements."
        action={
          <SegmentedControl
            options={FILTERS}
            value={filter}
            onChange={setFilter}
            label="Filter events by subject"
          />
        }
      />

      {isLoading ? (
        <p className="text-sm text-paperDim" aria-live="polite">
          Loading upcoming events…
        </p>
      ) : error ? (
        <div className="card-dark flex items-center justify-between rounded-xl p-6">
          <p className="text-sm text-inkMuted">{error}</p>
          <button
            type="button"
            onClick={() => void reload()}
            className="text-xs font-medium text-brandSoft hover:text-brand"
          >
            Try again
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="card-dark rounded-2xl p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brandSoft">
            <Icon name="calendar" size={6} />
          </div>
          <h2 className="mt-4 text-xl font-semibold">No events scheduled for this filter</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-paperDim">
            New academic workshops and exam review sessions are posted here as your teachers schedule them.
          </p>
          {filter !== "All" && (
            <button
              type="button"
              onClick={() => setFilter("All")}
              className="mt-4 text-xs font-medium text-brandSoft hover:underline"
            >
              Show all events
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {events.map((item) => {
            const title = item.title || item.text || "Academic Workshop";
            const startIso = item.startsAt || item.occurredAt;
            const externalUrl = item.url?.startsWith("http") ? item.url : undefined;

            return (
              <article key={item.id} className="card-dark flex flex-col justify-between rounded-2xl p-6 sm:p-7">
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="brand">{item.subject || "All subjects"}</Badge>
                    {startIso && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-paperDim">
                        <Icon name="calendar" size={3.5} />
                        {formatDateTime(startIso)}
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-semibold tracking-tight text-ink">{title}</h2>
                  {item.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-paperDim">{item.description}</p>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-borderSubtle pt-4 text-xs text-paperDim">
                  <span>{item.location || "Online / Classroom"}</span>
                  {externalUrl ? (
                    <a
                      href={externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-brandSoft transition-colors hover:text-brand"
                    >
                      Join / Open details
                      <Icon name="arrowUpRight" size={3.5} />
                    </a>
                  ) : (
                    <ButtonLink href={ROUTES.subjects} variant="secondary" size="sm">
                      Open subject
                    </ButtonLink>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
