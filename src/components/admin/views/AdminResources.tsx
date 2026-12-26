"use client";

import { useMemo, useState, type FormEvent } from "react";
import { DataState } from "@/components/admin/DataState";
import type { AdminViewProps } from "@/components/admin/types";
import { ViewHeader } from "@/components/admin/ViewHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { useApiData } from "@/hooks/useApiData";
import { apiRequest, ApiError } from "@/lib/api";
import type { LearningOutcomeRecord } from "@/lib/admin";
import { cn } from "@/lib/utils";

interface AdminResourceRow {
  id: number;
  grade: string;
  subjectId: number;
  subject: string;
  outcomeId: number | null;
  loCode: string;
  conceptId: number | null;
  title: string;
  description: string;
  resourceType: string;
  fileUrl: string;
  published: boolean;
  updatedAt: string;
}

const RESOURCE_TYPES = [
  { id: "pdf", label: "PDF Sheet" },
  { id: "notes", label: "Study Notes" },
  { id: "slides", label: "Slides" },
  { id: "link", label: "External Link" },
] as const;

export function AdminResources({ me, showToast }: AdminViewProps) {
  const { data, error, isLoading, reload } = useApiData<AdminResourceRow[]>("/admin/resources");
  const outcomes = useApiData<LearningOutcomeRecord[]>("/admin/learning-outcomes");

  const [gradeFilter, setGradeFilter] = useState<"all" | "10" | "11">("all");
  const [editing, setEditing] = useState<AdminResourceRow | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<AdminResourceRow | null>(null);

  const [subjectId, setSubjectId] = useState<number>(me.subjects[0]?.id ?? 1);
  const [grade, setGrade] = useState<"10" | "11">("10");
  const [outcomeId, setOutcomeId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [resourceType, setResourceType] = useState("pdf");
  const [fileUrl, setFileUrl] = useState("");
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const availableOutcomes = useMemo(() => {
  return (outcomes.data ?? []).filter((o) => {
    const normalizedCode = o.code.replace(/\s+/g, "").toUpperCase();

    const matchesGrade =
      grade === "10"
        ? /^LO1\./.test(normalizedCode)
        : /^LO2\./.test(normalizedCode);

    return o.subjectId === subjectId && matchesGrade;
  });
}, [outcomes.data, subjectId, grade]);

  const filteredRows = useMemo(() => {
    const list = data ?? [];
    if (gradeFilter === "all") return list;
    return list.filter((r) => String(r.grade) === gradeFilter);
  }, [data, gradeFilter]);

  function openCreate() {
    setEditing(null);
    setSubjectId(me.subjects[0]?.id ?? 1);
    setGrade("10");
    setOutcomeId("");
    setTitle("");
    setDescription("");
    setResourceType("pdf");
    setFileUrl("");
    setPublished(true);
    setFormError("");
    setShowForm(true);
  }

  function openEdit(row: AdminResourceRow) {
    setEditing(row);
    setSubjectId(row.subjectId);
    setGrade(row.grade === "11" ? "11" : "10");
    setOutcomeId(row.outcomeId ? String(row.outcomeId) : "");
    setTitle(row.title);
    setDescription(row.description);
    setResourceType(row.resourceType || "pdf");
    setFileUrl(row.fileUrl);
    setPublished(row.published);
    setFormError("");
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = {
        subjectId,
        grade,
        outcomeId: outcomeId ? Number(outcomeId) : null,
        title: title.trim(),
        description: description.trim(),
        resourceType,
        fileUrl: fileUrl.trim(),
        published,
      };
      if (editing) {
        await apiRequest(`/admin/resources/${editing.id}`, {
          method: "PUT",
          body: payload,
        });
        showToast("Resource updated.");
      } else {
        await apiRequest("/admin/resources", {
          method: "POST",
          body: payload,
        });
        showToast("Resource added.");
      }
      setShowForm(false);
      setEditing(null);
      await reload();
    } catch (err: unknown) {
      setFormError(err instanceof ApiError ? err.message : "Could not save resource.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await apiRequest(`/admin/resources/${deleting.id}`, { method: "DELETE" });
      showToast("Resource deleted.");
      setDeleting(null);
      await reload();
    } catch (err: unknown) {
      showToast(err instanceof ApiError ? err.message : "Could not delete resource.");
    }
  }

  return (
    <section aria-labelledby="resources-heading" className="space-y-6">
      <ViewHeader
        id="resources-heading"
        title="Resources & Files"
        description="Upload and manage Grade 10 (LO1.*) and Grade 11 (LO2.*) study sheets, PDFs, and links."
        action={
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Icon name="plus" size={4} />
            Add resource
          </Button>
        }
      />

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-borderSubtle bg-surface p-6 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-borderSubtle pb-3">
            <h3 className="font-serif text-lg font-semibold text-ink">
              {editing ? "Edit resource" : "New resource"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-paperDim hover:text-ink"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="res-subject" className="field-label">
                Subject
              </label>
              <select
                id="res-subject"
                className="field-input"
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(Number(e.target.value));
                  setOutcomeId("");
                }}
              >
                {me.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="res-grade" className="field-label">
                Grade
              </label>
              <select
                id="res-grade"
                className="field-input"
                value={grade}
                onChange={(e) => {
                  setGrade(e.target.value === "11" ? "11" : "10");
                  setOutcomeId("");
                }}
              >
                <option value="10">Grade 10 (LO1.*)</option>
                <option value="11">Grade 11 (LO2.*)</option>
              </select>
            </div>

            <div>
              <label htmlFor="res-outcome" className="field-label">
                Learning outcome (optional)
              </label>
              <select
                id="res-outcome"
                className="field-input"
                value={outcomeId}
                onChange={(e) => setOutcomeId(e.target.value)}
              >
                <option value="">General for Grade {grade}</option>
                {availableOutcomes.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.code} — {o.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="res-title" className="field-label">
                Title
              </label>
              <input
                id="res-title"
                required
                className="field-input"
                placeholder={grade === "10" ? "e.g. LO1.2 Kinematics Formula Sheet" : "e.g. LO2.1 Electromagnetism Summary"}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="res-type" className="field-label">
                Type
              </label>
              <select
                id="res-type"
                className="field-input"
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value)}
              >
                {RESOURCE_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="res-url" className="field-label">
              File URL (https://... or /files/...)
            </label>
            <input
              id="res-url"
              required
              className="field-input"
              placeholder="https://drive.google.com/... or /files/lo1-1.pdf"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="res-desc" className="field-label">
              Short description (optional)
            </label>
            <textarea
              id="res-desc"
              rows={2}
              className="field-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4 rounded border-borderSubtle accent-[#8A1F18]"
            />
            Published (visible to Grade {grade} students)
          </label>

          {formError && <p className="text-xs font-medium text-clay">{formError}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? "Saving..." : editing ? "Save changes" : "Add resource"}
            </Button>
          </div>
        </form>
      )}

      {/* Grade Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "10", "11"] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGradeFilter(g)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              gradeFilter === g
                ? "bg-ink text-white"
                : "border border-borderSubtle bg-surface text-inkMuted hover:text-ink"
            )}
          >
            {g === "all" ? "All grades" : `Grade ${g}`}
          </button>
        ))}
      </div>

      <DataState isLoading={isLoading} error={error} hasData={Boolean(data)} onRetry={reload} />

      {!isLoading && !error && filteredRows.length === 0 ? (
        <div className="panel-card rounded-xl p-8 text-center">
          <p className="text-sm font-semibold text-ink">No resources yet</p>
          <p className="mt-1 text-caption text-paperDim">
            Add PDF sheets, notes, or study links for Grade 10 and Grade 11 students.
          </p>
          <div className="mt-4">
            <Button variant="primary" size="sm" onClick={openCreate}>
              Add your first resource
            </Button>
          </div>
        </div>
      ) : !isLoading && !error ? (
        <div className="overflow-hidden rounded-xl border border-borderSubtle bg-surface">
          <ul className="divide-y divide-borderSubtle">
            {filteredRows.map((row) => (
              <li
                key={row.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="brand">Grade {row.grade}</Badge>
                    <span className="text-2xs font-medium text-paperDim">{row.subject}</span>
                    {row.loCode && (
                      <span className="font-mono text-2xs font-semibold text-ink">{row.loCode}</span>
                    )}
                    {!row.published && <Badge tone="neutral">Draft</Badge>}
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-ink">{row.title}</p>
                  {row.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-inkMuted">{row.description}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={row.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-borderSubtle px-3 py-1.5 text-xs font-medium text-inkMuted hover:border-brand hover:text-brand"
                  >
                    Open
                  </a>
                  <Button variant="secondary" size="sm" onClick={() => openEdit(row)}>
                    Edit
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setDeleting(row)}>
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete resource?"
        description={deleting ? `Remove "${deleting.title}" from student resources?` : ""}
        confirmLabel="Delete"
        tone="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </section>
  );
}
