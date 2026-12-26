"use client";

import { useEffect, useMemo, useState } from "react";
import { DataState } from "@/components/admin/DataState";
import type { AdminViewProps } from "@/components/admin/types";
import { ViewHeader } from "@/components/admin/ViewHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SubjectChecklist } from "@/components/ui/SubjectChecklist";
import { useApiData } from "@/hooks/useApiData";
import { apiRequest, ApiError } from "@/lib/api";
import { formatDate, plural, timeAgo, type PendingAdmin, type TeamAdmin, type TeamData } from "@/lib/admin";
import { getInitials } from "@/lib/utils";

interface AdminTeamProps extends AdminViewProps {
  /** Reports how many requests are waiting, for the badge in the sidebar. */
  onPending: (count: number) => void;
}

export function AdminTeam({ me, showToast, onPending }: AdminTeamProps) {
  const { data, error, isLoading, reload } = useApiData<TeamData>("/admin/team");
  const [toReject, setToReject] = useState<PendingAdmin>();
  const [toRemove, setToRemove] = useState<TeamAdmin>();

  useEffect(() => {
    if (data) onPending(data.pending.length);
  }, [data, onPending]);

  // How many administrators each subject has, so full subjects can be shown as unavailable.
  const adminsBySubject = useMemo(() => {
    const map = new Map<number, TeamAdmin[]>();
    for (const admin of data?.admins ?? []) {
      for (const subject of admin.subjects) map.set(subject.id, [...(map.get(subject.id) ?? []), admin]);
    }
    return map;
  }, [data]);

  const max = data?.maxPerSubject ?? 2;

  /** Subjects as checklist items. A subject is full when it has `max` administrators other than `exceptAdminId`. */
  function checklist(exceptAdminId?: number) {
    return me.subjects.map((subject) => ({
      ...subject,
      full: (adminsBySubject.get(subject.id) ?? []).filter((admin) => admin.id !== exceptAdminId).length >= max,
    }));
  }

  async function act(request: () => Promise<unknown>, success: string, failure: string) {
    try {
      await request();
      showToast(success, "success");
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : failure, "error");
    } finally {
      void reload();
    }
  }

  function approve(person: PendingAdmin, subjectIds: number[]) {
    return act(
      () => apiRequest(`/admin/team/${person.id}/approve`, { method: "POST", body: { subjectIds } }),
      `${person.name} is now an administrator. They have been told by email.`,
      "Could not approve this request. Try again."
    );
  }

  async function confirmReject() {
    if (!toReject) return;
    const person = toReject;
    setToReject(undefined);
    await act(
      () => apiRequest(`/admin/team/${person.id}/reject`, { method: "POST" }),
      `Request from ${person.name} rejected.`,
      "Could not reject this request. Try again."
    );
  }

  async function confirmRemove() {
    if (!toRemove) return;
    const person = toRemove;
    setToRemove(undefined);
    await act(
      () => apiRequest(`/admin/team/${person.id}/revoke`, { method: "POST" }),
      `${person.name} is no longer an administrator.`,
      "Could not remove this administrator. Try again."
    );
  }

  function saveSubjects(person: TeamAdmin, subjectIds: number[]) {
    return act(
      () => apiRequest(`/admin/team/${person.id}/subjects`, { method: "PUT", body: { subjectIds } }),
      `Subjects updated for ${person.name}.`,
      "Could not update the subjects. Try again."
    );
  }

  return (
    <section className="max-w-4xl" aria-labelledby="team-heading">
      <ViewHeader
        id="team-heading"
        title="Administrators"
        description={`Administrators add the lessons, questions and exams for their subjects. Each subject can have up to ${max}.`}
      />

      <DataState isLoading={isLoading} error={error} hasData={Boolean(data)} onRetry={reload} />

      {data && (
        <>
          <h3 className="mb-3 text-body font-semibold">
            Waiting for your decision {data.pending.length > 0 && <Badge tone="brand">{data.pending.length}</Badge>}
          </h3>
          {data.pending.length === 0 ? (
            <p className="panel-card mb-8 rounded-xl p-5 text-caption text-paperDim">
              No requests right now. New ones also arrive by email.
            </p>
          ) : (
            <ul className="mb-8 space-y-4">
              {data.pending.map((person) => (
                <PendingCard
                  key={person.id}
                  person={person}
                  subjects={checklist()}
                  onApprove={(ids) => approve(person, ids)}
                  onReject={() => setToReject(person)}
                />
              ))}
            </ul>
          )}

          <h3 className="mb-3 text-body font-semibold">Current administrators</h3>
          {data.admins.length === 0 ? (
            <p className="panel-card mb-8 rounded-xl p-5 text-caption text-paperDim">
              Nobody yet. Approved people appear here.
            </p>
          ) : (
            <ul className="mb-8 space-y-3">
              {data.admins.map((person) => (
                <AdminRow
                  key={person.id}
                  person={person}
                  subjects={checklist(person.id)}
                  onSave={(ids) => saveSubjects(person, ids)}
                  onRemove={() => setToRemove(person)}
                />
              ))}
            </ul>
          )}

          <h3 className="mb-1 text-body font-semibold">Subject coverage</h3>
          <p className="mb-3 text-xs text-paperDim">
            Who looks after each subject. You can always edit any subject yourself.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {me.subjects.map((subject) => {
              const admins = adminsBySubject.get(subject.id) ?? [];
              return (
                <li
                  key={subject.id}
                  className="panel-card flex items-center justify-between gap-3 rounded-lg px-4 py-3"
                >
                  <span className="text-caption text-ink">{subject.name}</span>
                  {admins.length === 0 ? (
                    <Badge className="text-paperDim">No administrator</Badge>
                  ) : (
                    <span className="truncate text-xs text-paperDim">
                      {admins.map((admin) => admin.name).join(", ")}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={Boolean(toReject)}
        tone="danger"
        title="Reject this request?"
        description={toReject ? `${toReject.name} will be told by email that the request was not approved.` : undefined}
        confirmLabel="Reject request"
        onConfirm={confirmReject}
        onCancel={() => setToReject(undefined)}
      />
      <ConfirmDialog
        open={Boolean(toRemove)}
        tone="danger"
        title="Remove this administrator?"
        description={
          toRemove
            ? `${toRemove.name} is signed out and can no longer edit content. What they wrote stays on the site.`
            : undefined
        }
        confirmLabel="Remove administrator"
        onConfirm={confirmRemove}
        onCancel={() => setToRemove(undefined)}
      />
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------ pieces */

interface PersonProps {
  subjects: { id: number; name: string; full?: boolean }[];
}

function Avatar({ name }: { name: string }) {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-semibold text-brandSoft"
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}

function PendingCard({
  person,
  subjects,
  onApprove,
  onReject,
}: PersonProps & { person: PendingAdmin; onApprove: (ids: number[]) => Promise<void>; onReject: () => void }) {
  // Start with what they asked for, minus subjects that filled up since.
  const [selected, setSelected] = useState(() =>
    person.subjects.filter((requested) => !subjects.find((s) => s.id === requested.id)?.full).map((s) => s.id)
  );
  const [isSaving, setIsSaving] = useState(false);

  async function handleApprove() {
    setIsSaving(true);
    await onApprove(selected);
    setIsSaving(false);
  }

  return (
    <li className="panel-card rounded-xl p-5 sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <Avatar name={person.name} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink">{person.name}</p>
          <p className="truncate text-xs text-paperDim">{person.email}</p>
          <p className="mt-0.5 text-2xs text-paperDim">Asked {timeAgo(person.requestedAt)}</p>
        </div>
      </div>

      <SubjectChecklist
        legend="Subjects to give them"
        hint={`They asked for: ${person.subjects.map((s) => s.name).join(", ") || "nothing specific"}. Change the ticks if you want.`}
        subjects={subjects}
        selected={selected}
        onChange={setSelected}
        tone="light"
        idPrefix={`pending-${person.id}`}
      />

      <div className="mt-5 flex flex-wrap gap-3">
        <Button
          variant="primary"
          size="sm"
          onClick={handleApprove}
          disabled={selected.length === 0}
          isLoading={isSaving}
          loadingLabel="Approving…"
        >
          Approve{selected.length > 0 ? ` for ${plural(selected.length, "subject")}` : ""}
        </Button>
        <Button variant="secondary" size="sm" onClick={onReject} disabled={isSaving}>
          Reject
        </Button>
      </div>
    </li>
  );
}

function AdminRow({
  person,
  subjects,
  onSave,
  onRemove,
}: PersonProps & { person: TeamAdmin; onSave: (ids: number[]) => Promise<void>; onRemove: () => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [selected, setSelected] = useState(() => person.subjects.map((s) => s.id));
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    setIsSaving(true);
    await onSave(selected);
    setIsSaving(false);
    setIsEditing(false);
  }

  function cancel() {
    setSelected(person.subjects.map((s) => s.id));
    setIsEditing(false);
  }

  return (
    <li className="panel-card rounded-xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <Avatar name={person.name} />
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">{person.name}</p>
            <p className="truncate text-xs text-paperDim">{person.email}</p>
            <p className="mt-0.5 text-2xs text-paperDim">Administrator since {formatDate(person.since)}</p>
          </div>
        </div>
        {!isEditing && (
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
              Edit subjects
            </Button>
            <Button variant="secondary" size="sm" onClick={onRemove}>
              Remove
            </Button>
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="mt-5">
          <SubjectChecklist
            legend="Subjects"
            subjects={subjects}
            selected={selected}
            onChange={setSelected}
            tone="light"
            idPrefix={`admin-${person.id}`}
          />
          <div className="mt-4 flex gap-3">
            <Button
              variant="primary"
              size="sm"
              onClick={handleSave}
              disabled={selected.length === 0}
              isLoading={isSaving}
              loadingLabel="Saving…"
            >
              Save subjects
            </Button>
            <Button variant="secondary" size="sm" onClick={cancel} disabled={isSaving}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {person.subjects.map((subject) => (
            <Badge key={subject.id} tone="brand">
              {subject.name}
            </Badge>
          ))}
        </div>
      )}
    </li>
  );
}
