"use client";

import { FormEvent, useState } from "react";
import { BackLink } from "@/components/admin/BackLink";
import { DataState } from "@/components/admin/DataState";
import type { AdminViewProps } from "@/components/admin/types";
import { ViewHeader } from "@/components/admin/ViewHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { useApiData } from "@/hooks/useApiData";
import { apiRequest, ApiError } from "@/lib/api";
import { formatDate, formatDateTime, timeAgo, type EventDetail, type EventInput, type EventSummary } from "@/lib/admin";
import { cn } from "@/lib/utils";

type Mode = { kind: "list" } | { kind: "edit"; id?: number };
type RequiredField = "title" | "startsAt";

export function AdminEvents({ me, showToast }: AdminViewProps) {
  const [mode, setMode] = useState<Mode>({ kind: "list" });

  if (mode.kind === "edit") {
    return (
      <EventEditor
        key={mode.id ?? "new"}
        me={me}
        showToast={showToast}
        id={mode.id}
        onClose={() => setMode({ kind: "list" })}
      />
    );
  }

  return (
    <EventList
      me={me}
      showToast={showToast}
      onCreate={() => setMode({ kind: "edit" })}
      onEdit={(id) => setMode({ kind: "edit", id })}
    />
  );
}

function EventList({
  showToast,
  onCreate,
  onEdit,
}: AdminViewProps & { onCreate: () => void; onEdit: (id: number) => void }) {
  const { data, error, isLoading, reload } = useApiData<EventSummary[]>("/admin/events");
  const [toDelete, setToDelete] = useState<EventSummary>();

  async function confirmDelete() {
    if (!toDelete) return;
    const target = toDelete;
    setToDelete(undefined);
    try {
      await apiRequest(`/admin/events/${target.id}`, { method: "DELETE" });
      showToast("Event deleted.", "success");
      void reload();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not delete the event. Try again.", "error");
    }
  }

  return (
    <section className="max-w-4xl" aria-labelledby="events-heading">
      <ViewHeader
        id="events-heading"
        title="Events"
        description="Create and manage student-facing academic workshops, review sessions, and announcements."
        action={
          <Button variant="primary" onClick={onCreate}>
            <Icon name="plus" size={4} />
            New event
          </Button>
        }
      />
      <DataState isLoading={isLoading} error={error} hasData={Boolean(data)} onRetry={reload} />
      {data && data.length === 0 && (
        <div className="panel-card rounded-xl p-8 text-center">
          <p className="text-sm text-ink">No events yet.</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-paperDim">
            Add an event so students know what is coming up on the Events page and Dashboard.
          </p>
          <Button variant="primary" size="sm" onClick={onCreate} className="mt-5">
            Create the first event
          </Button>
        </div>
      )}
      {data && data.length > 0 && (
        <ul className="space-y-3">
          {data.map((item) => {
            const displayTitle = item.title || item.text || "Academic Event";
            const startIso = item.startsAt || item.occurredAt || "";
            return (
              <li key={item.id} className="panel-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-5">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <Badge tone="brand">{item.subject || "All subjects"}</Badge>
                    <Badge tone={item.published !== false ? "success" : "neutral"}>
                      {item.published !== false ? "Published" : "Draft"}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-ink">{displayTitle}</p>
                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-paperDim">{item.description}</p>
                  )}
                  <p className="mt-1.5 text-2xs text-paperDim">
                    {startIso ? formatDateTime(startIso) : "Date TBD"}
                    {item.endsAt ? ` – ${formatDate(item.endsAt)}` : ""}
                    {item.location ? `, ${item.location}` : ""}, Updated{" "}
                    {timeAgo(item.updatedAt || item.createdAt || startIso)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onEdit(item.id)}
                    aria-label={`Edit ${displayTitle}`}
                  >
                    <Icon name="pencil" size={3.5} /> Edit
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setToDelete(item)}
                    aria-label={`Delete ${displayTitle}`}
                  >
                    <Icon name="trash" size={3.5} />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog
        open={Boolean(toDelete)}
        tone="danger"
        title="Delete this event?"
        description={
          toDelete ? `${toDelete.title || toDelete.text} will be removed. This cannot be undone.` : undefined
        }
        confirmLabel="Delete event"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(undefined)}
      />
    </section>
  );
}

function EventEditor({ id, onClose, ...rest }: AdminViewProps & { id?: number; onClose: () => void }) {
  const { data, error, isLoading, reload } = useApiData<EventDetail>(id ? `/admin/events/${id}` : null);
  if (id && !data) {
    return (
      <section className="max-w-4xl" aria-label="Edit event">
        <BackLink label="All events" onClick={onClose} />
        <DataState isLoading={isLoading} error={error} hasData={false} onRetry={reload} />
      </section>
    );
  }
  return <EventForm {...rest} initial={data} onClose={onClose} />;
}

function EventForm({
  me,
  showToast,
  initial,
  onClose,
}: AdminViewProps & { initial?: EventDetail; onClose: () => void }) {
  const [subjectId, setSubjectId] = useState<number>(initial?.subjectId ?? me.subjects[0]?.id ?? 0);
  const [title, setTitle] = useState(initial?.title || initial?.text || "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [startsAt, setStartsAt] = useState(toDateTimeLocal(initial?.startsAt || initial?.occurredAt));
  const [endsAt, setEndsAt] = useState(toDateTimeLocal(initial?.endsAt));
  const [location, setLocation] = useState(initial?.location ?? "");
  const [url, setUrl] = useState(initial?.url || (initial?.href?.startsWith("http") ? initial.href : "") || "");
  const [published, setPublished] = useState(initial?.published ?? true);
  const [invalid, setInvalid] = useState<Set<RequiredField>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = Boolean(initial);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const missing = new Set<RequiredField>();
    if (!title.trim()) missing.add("title");
    if (!startsAt) missing.add("startsAt");
    setInvalid(missing);
    if (missing.size) {
      showToast("Add an event title and start date.", "error");
      return;
    }
    if (endsAt && new Date(endsAt) < new Date(startsAt)) {
      showToast("The end date must be after the start date.", "error");
      return;
    }
    if (url.trim() && !/^https?:\/\/\S+$/.test(url.trim())) {
      showToast("The event link must start with https://", "error");
      return;
    }

    const startIso = new Date(startsAt).toISOString();
    const body: EventInput = {
      subjectId,
      type: "other",
      title: title.trim(),
      description: description.trim(),
      text: title.trim(),
      startsAt: startIso,
      endsAt: endsAt ? new Date(endsAt).toISOString() : "",
      occurredAt: startIso,
      location: location.trim(),
      url: url.trim(),
      href: url.trim() || "/events",
      published,
    };

    setIsSaving(true);
    try {
      if (initial) await apiRequest(`/admin/events/${initial.id}`, { method: "PUT", body });
      else await apiRequest("/admin/events", { method: "POST", body });
      showToast(isEditing ? "Event saved." : "Event created.", "success");
      onClose();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not save the event. Try again.", "error");
      setIsSaving(false);
    }
  }

  if (!me.subjects.length) {
    return (
      <section className="max-w-4xl">
        <BackLink label="All events" onClick={onClose} />
        <p className="panel-card rounded-xl p-6 text-sm text-inkMuted">
          You do not manage any subject yet, so you cannot add events.
        </p>
      </section>
    );
  }

  return (
    <section className="max-w-4xl" aria-labelledby="event-editor-heading">
      <BackLink label="All events" onClick={onClose} />
      <ViewHeader
        id="event-editor-heading"
        title={isEditing ? "Edit event" : "New event"}
        description="Add the schedule, location or meeting URL, and availability details for students."
      />
      <form onSubmit={handleSave} className="panel-card mb-8 rounded-xl p-6 sm:p-8" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="event-subject" className="field-label">
              Subject
            </label>
            <select
              id="event-subject"
              value={subjectId}
              onChange={(e) => setSubjectId(Number(e.target.value))}
              className="field-input"
            >
              {me.subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="event-title" className="field-label">
              Title
            </label>
            <input
              id="event-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Physics Problem-Solving Workshop"
              aria-invalid={invalid.has("title") || undefined}
              className={cn("field-input", invalid.has("title") && "invalid")}
            />
            <p className="field-error">Give the event a title.</p>
          </div>
          <div>
            <label htmlFor="event-start" className="field-label">
              Starts (Date & time)
            </label>
            <input
              id="event-start"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              aria-invalid={invalid.has("startsAt") || undefined}
              className={cn("field-input", invalid.has("startsAt") && "invalid")}
            />
            <p className="field-error">Choose when the event starts.</p>
          </div>
          <div>
            <label htmlFor="event-end" className="field-label">
              Ends <span className="text-paperDim">(optional)</span>
            </label>
            <input
              id="event-end"
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="event-location" className="field-label">
              Location <span className="text-paperDim">(optional)</span>
            </label>
            <input
              id="event-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Room or online seminar"
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="event-url" className="field-label">
              Meeting / resource URL <span className="text-paperDim">(optional)</span>
            </label>
            <input
              id="event-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://"
              className="field-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="event-description" className="field-label">
              Description <span className="text-paperDim">(optional)</span>
            </label>
            <textarea
              id="event-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What topics, objectives, or preparation should students know?"
              className="field-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-3 text-sm text-ink">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              Published and visible on the student Events page
            </label>
          </div>
        </div>
        <div className="mt-7 flex justify-end gap-3 border-t border-borderSubtle pt-7">
          <Button variant="secondary" size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="lg" isLoading={isSaving} loadingLabel="Saving…">
            {isEditing ? "Save event" : "Create event"}
            <Icon name="arrowRight" size={3.5} />
          </Button>
        </div>
      </form>
    </section>
  );
}

function toDateTimeLocal(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 16);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
}
