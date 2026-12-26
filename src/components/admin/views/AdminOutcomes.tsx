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
import {
  plural,
  timeAgo,
  type LearningOutcomeInput,
  type LearningOutcomeRecord,
} from "@/lib/admin";
import type { AdminView } from "@/lib/adminViews";
import { cn } from "@/lib/utils";

type Mode = { kind: "list" } | { kind: "edit"; outcome?: LearningOutcomeRecord };

interface AdminOutcomesProps extends AdminViewProps {
  onNavigate?: (view: AdminView) => void;
}

export function AdminOutcomes({ me, showToast, onNavigate }: AdminOutcomesProps) {
  const [mode, setMode] = useState<Mode>({ kind: "list" });

  if (mode.kind === "edit") {
    return (
      <OutcomeForm
        key={mode.outcome?.id ?? "new"}
        me={me}
        showToast={showToast}
        outcome={mode.outcome}
        onClose={() => setMode({ kind: "list" })}
      />
    );
  }

  return (
    <OutcomeList
      me={me}
      showToast={showToast}
      onNavigate={onNavigate}
      onCreate={() => setMode({ kind: "edit" })}
      onEdit={(outcome) => setMode({ kind: "edit", outcome })}
    />
  );
}

function OutcomeList({
  me,
  showToast,
  onNavigate,
  onCreate,
  onEdit,
}: AdminOutcomesProps & {
  onCreate: () => void;
  onEdit: (outcome: LearningOutcomeRecord) => void;
}) {
  const [subject, setSubject] = useState<number | "all">("all");
  const [search, setSearch] = useState("");
  const path = subject === "all" ? "/admin/outcomes" : `/admin/outcomes?subject=${subject}`;
  const { data, error, isLoading, reload } = useApiData<LearningOutcomeRecord[]>(path);
  const [toDelete, setToDelete] = useState<LearningOutcomeRecord>();

  const query = search.trim().toLowerCase();
  const filtered = (data ?? []).filter(
    (lo) =>
      !query ||
      lo.code.toLowerCase().includes(query) ||
      lo.title.toLowerCase().includes(query) ||
      lo.description.toLowerCase().includes(query) ||
      lo.subject.toLowerCase().includes(query)
  );

  async function confirmDelete() {
    if (!toDelete) return;
    const target = toDelete;
    setToDelete(undefined);
    try {
      await apiRequest(`/admin/outcomes/${target.id}`, { method: "DELETE" });
      showToast("Learning outcome deleted.", "success");
      void reload();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not delete the learning outcome.", "error");
    }
  }

  async function moveOrder(outcome: LearningOutcomeRecord, delta: -1 | 1) {
    const nextOrder = Math.max(1, outcome.order + delta);
    try {
      await apiRequest(`/admin/outcomes/${outcome.id}`, {
        method: "PUT",
        body: {
          subjectId: outcome.subjectId,
          code: outcome.code,
          title: outcome.title,
          description: outcome.description,
          order: nextOrder,
          published: outcome.published,
        } satisfies LearningOutcomeInput,
      });
      showToast(`Updated ${outcome.code} order.`, "info");
      void reload();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not reorder outcome.", "error");
    }
  }

  return (
    <section className="max-w-4xl" aria-labelledby="outcomes-heading">
      <ViewHeader
        id="outcomes-heading"
        title="Learning Outcomes"
        description="Manage the canonical Subject Learning Objective hierarchy shared across lessons, question bank, exams, and student courses."
        action={
          <Button variant="primary" onClick={onCreate}>
            <Icon name="plus" size={4} />
            New learning outcome
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-end gap-4">
        {me.subjects.length > 1 && (
          <div className="w-full sm:w-56">
            <label htmlFor="lo-subject-filter" className="field-label">
              Subject
            </label>
            <select
              id="lo-subject-filter"
              value={subject}
              onChange={(e) => setSubject(e.target.value === "all" ? "all" : Number(e.target.value))}
              className="field-input"
            >
              <option value="all">All my subjects</option>
              {me.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="w-full sm:w-72">
          <label htmlFor="lo-search" className="field-label">
            Search
          </label>
          <input
            id="lo-search"
            type="search"
            placeholder="Code (e.g. LO 1.2) or title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="field-input"
          />
        </div>
      </div>

      <DataState isLoading={isLoading} error={error} hasData={Boolean(data)} onRetry={reload} />

      {data && data.length === 0 && (
        <div className="panel-card rounded-xl p-8 text-center">
          <p className="text-sm text-ink">No learning outcomes defined yet.</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-paperDim">
            Define canonical learning outcomes here so lesson and question authors can pick them directly from a list.
          </p>
          <Button variant="primary" size="sm" onClick={onCreate} className="mt-5">
            Create first learning outcome
          </Button>
        </div>
      )}

      {data && data.length > 0 && filtered.length === 0 && (
        <p className="text-caption text-paperDim">No learning outcomes match your search.</p>
      )}

      {filtered.length > 0 && (
        <>
          <p className="mb-3 text-xs text-paperDim" aria-live="polite">
            {plural(filtered.length, "learning outcome")}
          </p>
          <ul className="space-y-3">
            {filtered.map((lo) => (
              <li
                key={lo.id}
                className="panel-card flex flex-wrap items-start justify-between gap-4 rounded-xl p-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="brand">{lo.code}</Badge>
                    <span className="text-xs font-medium text-paperDim">{lo.subject}</span>
                    <Badge tone={lo.published ? "success" : "neutral"}>
                      {lo.published ? "Published" : "Draft"}
                    </Badge>
                    <span className="text-2xs text-paperDim">Order #{lo.order}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-ink">{lo.title}</h3>
                  {lo.description && (
                    <p className="mt-1 text-caption leading-relaxed text-paperDim">{lo.description}</p>
                  )}
                  <p className="mt-2 text-2xs text-paperDim">
                    {plural(lo.conceptIds.length, "linked concept")}, Updated {timeAgo(lo.updatedAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void moveOrder(lo, -1)}
                    disabled={lo.order <= 1}
                    aria-label={`Move ${lo.code} up`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-borderSubtle text-paperDim hover:bg-inkRaised hover:text-brand disabled:opacity-40"
                  >
                    <Icon name="chevronUp" size={3.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void moveOrder(lo, 1)}
                    aria-label={`Move ${lo.code} down`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-borderSubtle text-paperDim hover:bg-inkRaised hover:text-brand"
                  >
                    <Icon name="chevronDown" size={3.5} />
                  </button>
                  {onNavigate && (
                    <Button variant="secondary" size="sm" onClick={() => onNavigate("lessons")}>
                      Lessons
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onEdit(lo)}
                    aria-label={`Edit ${lo.code} ${lo.title}`}
                  >
                    <Icon name="pencil" size={3.5} />
                    Edit
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setToDelete(lo)}
                    aria-label={`Delete ${lo.code}`}
                  >
                    <Icon name="trash" size={3.5} />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        tone="danger"
        title="Delete this learning outcome?"
        description={
          toDelete
            ? `${toDelete.code} (${toDelete.title}) will be removed from the canonical LO registry.`
            : undefined
        }
        confirmLabel="Delete outcome"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(undefined)}
      />
    </section>
  );
}

type RequiredField = "code" | "title";

function OutcomeForm({
  me,
  showToast,
  outcome,
  onClose,
}: AdminViewProps & { outcome?: LearningOutcomeRecord; onClose: () => void }) {
  const [subjectId, setSubjectId] = useState(outcome?.subjectId ?? me.subjects[0]?.id ?? 0);
  const [grade, setGrade] = useState<"10" | "11">(
    (outcome as (LearningOutcomeRecord & { grade?: string }) | undefined)?.grade === "11" ? "11" : "10"
  );
  const [code, setCode] = useState(outcome?.code ?? "");
  const [title, setTitle] = useState(outcome?.title ?? "");
  const [description, setDescription] = useState(outcome?.description ?? "");
  const [order, setOrder] = useState(String(outcome?.order ?? 1));
  const [published, setPublished] = useState(outcome?.published ?? true);
  const [invalid, setInvalid] = useState<Set<RequiredField>>(new Set());
  const [isSaving, setIsSaving] = useState(false);

  const isEditing = Boolean(outcome);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const missing = new Set<RequiredField>();
    if (!code.trim()) missing.add("code");
    if (!title.trim()) missing.add("title");
    setInvalid(missing);

    if (missing.size > 0) {
      showToast("Provide an outcome code (such as LO 1.2) and a title.", "error");
      return;
    }

    const body: LearningOutcomeInput & { grade: "10" | "11" } = {
      subjectId,
      grade,
      code: code.trim(),
      title: title.trim(),
      description: description.trim(),
      order: Math.max(1, Number(order) || 1),
      published,
    };

    setIsSaving(true);
    try {
      if (outcome) {
        await apiRequest(`/admin/outcomes/${outcome.id}`, { method: "PUT", body });
        showToast("Learning outcome updated across lessons and questions.", "success");
      } else {
        await apiRequest("/admin/outcomes", { method: "POST", body });
        showToast("Learning outcome created.", "success");
      }
      onClose();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not save learning outcome.", "error");
      setIsSaving(false);
    }
  }

  return (
    <section className="max-w-4xl" aria-labelledby="outcome-editor-heading">
      <BackLink label="All learning outcomes" onClick={onClose} />
      <ViewHeader
        id="outcome-editor-heading"
        title={isEditing ? "Edit learning outcome" : "New learning outcome"}
        description="Define the canonical identifier, title, and ordering so authors can select it in Lessons, Question Bank, and Exams."
      />

      <form onSubmit={handleSubmit} className="panel-card mb-8 rounded-xl p-6 sm:p-8" noValidate>
        <div className="grid gap-5 sm:grid-cols-4">
          <div>
            <label htmlFor="lo-subject" className="field-label">
              Subject
            </label>
            <select
              id="lo-subject"
              value={subjectId}
              onChange={(e) => setSubjectId(Number(e.target.value))}
              className="field-input"
            >
              {me.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lo-grade" className="field-label">
              Grade
            </label>
            <select
              id="lo-grade"
              value={grade}
              onChange={(e) => setGrade(e.target.value === "11" ? "11" : "10")}
              className="field-input"
            >
              <option value="10">Grade 10 (LO 1.*)</option>
              <option value="11">Grade 11 (LO 2.*)</option>
            </select>
          </div>

          <div>
            <label htmlFor="lo-code" className="field-label">
              Outcome code
            </label>
            <input
              id="lo-code"
              type="text"
              placeholder={grade === "11" ? "e.g. LO 2.1" : "e.g. LO 1.2"}
              value={code}
              onChange={(e) => {
                const val = e.target.value;
                setCode(val);
                if (/^\s*lo\s*2\b/i.test(val)) setGrade("11");
                else if (/^\s*lo\s*1\b/i.test(val)) setGrade("10");
              }}
              aria-invalid={invalid.has("code") || undefined}
              className={cn("field-input", invalid.has("code") && "invalid")}
            />
            <p className="field-error">Enter a canonical code such as LO 1.2.</p>
          </div>

          <div>
            <label htmlFor="lo-order" className="field-label">
              Sequence order
            </label>
            <input
              id="lo-order"
              type="number"
              min={1}
              max={99}
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="field-input"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="lo-title" className="field-label">
              Objective title
            </label>
            <input
              id="lo-title"
              type="text"
              placeholder="e.g. Newton's Laws of Motion"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={invalid.has("title") || undefined}
              className={cn("field-input", invalid.has("title") && "invalid")}
            />
            <p className="field-error">Give the learning outcome a descriptive title.</p>
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="lo-description" className="field-label">
              Curriculum description <span className="text-paperDim">(optional)</span>
            </label>
            <textarea
              id="lo-description"
              rows={4}
              placeholder="State what students should be able to analyze, derive, or solve after completing this objective."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="field-input"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="inline-flex cursor-pointer items-center gap-3 text-sm text-ink">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              Published in student subject hierarchy
            </label>
          </div>
        </div>

        <div className="mt-7 flex justify-end gap-3 border-t border-borderSubtle pt-7">
          <Button variant="secondary" size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="lg" isLoading={isSaving} loadingLabel="Saving…">
            {isEditing ? "Save outcome" : "Create outcome"}
            <Icon name="arrowRight" size={3.5} />
          </Button>
        </div>
      </form>
    </section>
  );
}
