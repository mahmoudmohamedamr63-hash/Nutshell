"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { formatDateTime } from "@/lib/admin";
import { activityTime, type DashboardResponse } from "@/lib/dashboard";
import { ROUTES } from "@/lib/routes";

function SectionLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 rounded-sm text-xs font-medium tabular-nums text-brandSoft transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brandSoft/70 focus-visible:ring-offset-2 focus-visible:ring-offset-inkDark"
    >
      {children}
      <Icon name="chevronRight" size={3.5} />
    </Link>
  );
}

/** Recent activity (the student's own completed lessons) and upcoming events. Data comes from the dashboard page. */
export function DashboardDataPanel({ data }: { data: DashboardResponse }) {
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="card-dark reveal rounded-xl p-6 lg:col-span-2 lg:p-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Upcoming events & workshops</h2>
          <SectionLink href={ROUTES.events}>All events</SectionLink>
        </div>
        {data.events.length === 0 ? (
          <p className="text-sm text-paperDim">No upcoming events right now.</p>
        ) : (
          <ul className="divide-y divide-borderSubtle">
            {data.events.map((ev) => (
              <li key={ev.id} className="py-3.5 first:pt-0 last:pb-0">
                <Link href={ev.href || ROUTES.events} className="group flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brandSoft">
                      <Icon name="calendar" />
                    </div>
                    <p className="truncate text-sm font-medium transition-colors group-hover:text-brandSoft">
                      {ev.text}
                    </p>
                  </div>
                  <span className="whitespace-nowrap text-2xs text-paperDim">{formatDateTime(ev.occurredAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card-dark reveal rounded-xl p-6 lg:p-8">
        <h2 className="mb-6 text-lg font-semibold">Recent activity</h2>
        {data.activity.length ? (
          <ol className="space-y-5">
            {data.activity.map((item, index) => (
              <li key={`${item.id ?? index}-${item.occurredAt}`} className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  {item.href ? (
                    <Link href={item.href} className="text-sm leading-snug text-ink hover:text-brandSoft">
                      {item.text}
                    </Link>
                  ) : (
                    <p className="text-sm leading-snug text-ink">{item.text}</p>
                  )}
                  <p className="mt-0.5 text-2xs text-paperDim">{activityTime(item)}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-paperDim">Nothing yet. Finish a lesson and it will show up here.</p>
        )}
      </div>
    </section>
  );
}
