"use client";

import { FormEvent, useEffect, useState } from "react";
import { BackLink } from "@/components/admin/BackLink";
import { DataState } from "@/components/admin/DataState";
import type { AdminViewProps } from "@/components/admin/types";
import { ViewHeader } from "@/components/admin/ViewHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useApiData } from "@/hooks/useApiData";
import { apiRequest, ApiError } from "@/lib/api";
import {
  EXAM_KIND_LABEL,
  plural,
  timeAgo,
  type BankQuestion,
  type ExamDetail,
  type ExamInput,
  type ExamKind,
  type ExamSummary,
} from "@/lib/admin";
import type { AdminView } from "@/lib/adminViews";
import { cn } from "@/lib/utils";

const KIND_OPTIONS = [
  { id: "midterm", label: "Midterm" },
  { id: "final", label: "Final" },
  { id: "objective", label: "Objective Quiz" },
] as const;
type Mode = { kind: "list" } | { kind: "edit"; id?: number };

interface AdminExamsProps extends AdminViewProps {
  onNavigate: (view: AdminView) => void;
}

export function AdminExams({ me, showToast, onNavigate }: AdminExamsProps) {
  const [mode, setMode] = useState<Mode>({ kind: "list" });

  if (mode.kind === "edit") {
    return (
      <ExamEditor
        key={mode.id ?? "new"}
        me={me}
        showToast={showToast}
        id={mode.id}
        onNavigate={onNavigate}
        onClose={() => setMode({ kind: "list" })}
      />
    );
  }
  return (
    <ExamList
      me={me}
      showToast={showToast}
      onCreate={() => setMode({ kind: "edit" })}
      onEdit={(id) => setMode({ kind: "edit", id })}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ list */

interface ExamListProps extends AdminViewProps {
  onCreate: () => void;
  onEdit: (id: number) => void;
}

function ExamList({ showToast, onCreate, onEdit }: ExamListProps) {
  const { data, error, isLoading, reload } = useApiData<ExamSummary[]>("/admin/exams");
  const [toDelete, setToDelete] = useState<ExamSummary>();

  async function confirmDelete() {
    if (!toDelete) return;
    const target = toDelete;
    setToDelete(undefined);
    try {
      await apiRequest(`/admin/exams/${target.id}`, { method: "DELETE" });
      showToast("Exam deleted.", "success");
      void reload();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not delete the exam. Try again.", "error");
    }
  }

  return (
    <section className="max-w-4xl" aria-labelledby="exams-heading">
      <ViewHeader
        id="exams-heading"
        title="Exams"
        description="Objective quizzes, midterms, and finals built from the question bank with ordering, duration, and publication controls."
        action={
          <Button variant="primary" onClick={onCreate}>
            <Icon name="plus" size={4} />
            New exam
          </Button>
        }
      />

      <DataState isLoading={isLoading} error={error} hasData={Boolean(data)} onRetry={reload} />

      {data && data.length === 0 && (
        <div className="panel-card rounded-xl p-8 text-center">
          <p className="text-sm text-ink">No exams yet.</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-paperDim">
            An exam is a set of questions from the bank with a title and a time limit.
          </p>
          <Button variant="primary" size="sm" onClick={onCreate} className="mt-5">
            Build the first exam
          </Button>
        </div>
      )}

      {data && data.length > 0 && (
        <ul className="space-y-3">
          {data.map((exam) => (
            <li key={exam.id} className="panel-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">{exam.title}</p>
                <p className="mt-0.5 text-xs text-paperDim">
                  {exam.subject}
                  {exam.lo ? `, ${exam.lo}` : ""}, {plural(exam.questionCount, "question")}, {exam.minutes} min ·
                  Updated {timeAgo(exam.updatedAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {exam.published === false && <Badge>Draft</Badge>}
                <Badge tone="brand">{EXAM_KIND_LABEL[exam.kind]}</Badge>
                <Button variant="secondary" size="sm" onClick={() => onEdit(exam.id)} aria-label={`Edit ${exam.title}`}>
                  <Icon name="pencil" size={3.5} />
                  Edit
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setToDelete(exam)}
                  aria-label={`Delete ${exam.title}`}
                >
                  <Icon name="trash" size={3.5} />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        tone="danger"
        title="Delete this exam?"
        description={toDelete ? `${toDelete.title} will be removed. The questions stay in the bank.` : undefined}
        confirmLabel="Delete exam"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(undefined)}
      />
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------ editor */

interface ExamEditorProps extends AdminExamsProps {
  id?: number;
  onClose: () => void;
}

function ExamEditor({ id, onClose, ...rest }: ExamEditorProps) {
  const { data, error, isLoading, reload } = useApiData<ExamDetail>(id ? `/admin/exams/${id}` : null);

  if (id && !data) {
    return (
      <section className="max-w-4xl" aria-label="Edit exam">
        <BackLink label="All exams" onClick={onClose} />
        <DataState isLoading={isLoading} error={error} hasData={false} onRetry={reload} />
      </section>
    );
  }
  return <ExamForm {...rest} initial={data} onClose={onClose} />;
}

type RequiredField = "title" | "minutes" | "questions";

interface ExamFormProps extends AdminExamsProps {
  initial?: ExamDetail;
  onClose: () => void;
}

function ExamForm({ me, showToast, onNavigate, initial, onClose }: ExamFormProps) {
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? me.subjects[0]?.id ?? 0);
  const [grade, setGrade] = useState<"10" | "11">("10");
  const [kind, setKind] = useState<ExamKind>(initial?.kind ?? "objective");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [minutes, setMinutes] = useState(String(initial?.minutes ?? 60));
  const [description, setDescription] = useState(initial?.description ?? "");
  const [published, setPublished] = useState(initial?.published ?? true);
  const [selected, setSelected] = useState<number[]>(initial?.questionIds ?? []);
  const [search, setSearch] = useState("");
  const [invalid, setInvalid] = useState<Set<RequiredField>>(new Set());
  const [isSaving, setIsSaving] = useState(false);

  const bank = useApiData<BankQuestion[]>(subjectId ? `/admin/question-bank?subject=${subjectId}` : null);
  useEffect(() => {
    if (!initial || !bank.data) return;

    const firstSelected = bank.data.find((q) => initial.questionIds.includes(q.id));

    if (!firstSelected) return;

    const lo = firstSelected.lo.replace(/\s+/g, "").toUpperCase();

    if (lo.startsWith("LO2.")) {
      setGrade("11");
    } else if (lo.startsWith("LO1.")) {
      setGrade("10");
    }
  }, [initial, bank.data]);
  const isEditing = Boolean(initial);

  const query = search.trim().toLowerCase();

  const visible = (bank.data ?? []).filter((q) => {
    const normalizedLO = q.lo.replace(/\s+/g, "").toUpperCase();

    const matchesGrade =
      grade === "10" ? /^LO1\.\d+(\.\d+)*$/.test(normalizedLO) : /^LO2\.\d+(\.\d+)*$/.test(normalizedLO);

    const matchesSearch = !query || q.prompt.toLowerCase().includes(query) || q.lo.toLowerCase().includes(query);

    return matchesGrade && matchesSearch;
  });

  function changeSubject(next: number) {
    setSubjectId(next);
    setSelected([]);
    setSearch("");
  }

  function toggle(questionId: number) {
    setSelected((prev) =>
      prev.includes(questionId) ? prev.filter((item) => item !== questionId) : [...prev, questionId]
    );
  }

  function moveQuestion(questionId: number, direction: -1 | 1) {
    setSelected((prev) => {
      const idx = prev.indexOf(questionId);
      if (idx === -1) return prev;
      const nextIdx = idx + direction;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  }

  function selectVisible() {
    setSelected((prev) => Array.from(new Set([...prev, ...visible.map((q) => q.id)])));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const minutesNumber = Number(minutes);
    const missing = new Set<RequiredField>();
    if (!title.trim()) missing.add("title");
    if (!Number.isInteger(minutesNumber) || minutesNumber < 5 || minutesNumber > 300) missing.add("minutes");
    // Preserve the admin's explicit selected ordering while dropping any deleted bank ids
    const validBankIds = new Set((bank.data ?? []).map((q) => q.id));
    const questionIds = selected.filter((id) => validBankIds.has(id));
    if (questionIds.length === 0) missing.add("questions");
    setInvalid(missing);

    if (missing.size > 0) {
      showToast(
        missing.has("questions") && missing.size === 1
          ? "Pick at least one question."
          : "Some required fields need attention.",
        "error"
      );
      return;
    }

    const body: ExamInput = {
      subjectId,
      kind,
      title: title.trim(),
      description: description.trim(),
      minutes: minutesNumber,
      published,
      questionIds,
    };

    setIsSaving(true);
    try {
      if (initial) await apiRequest(`/admin/exams/${initial.id}`, { method: "PUT", body });
      else await apiRequest("/admin/exams", { method: "POST", body });
      showToast(isEditing ? "Exam saved." : "Exam created.", "success");
      onClose();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not save the exam. Try again.", "error");
      setIsSaving(false);
    }
  }

  if (me.subjects.length === 0) {
    return (
      <section className="max-w-4xl" aria-label="Exam editor">
        <BackLink label="All exams" onClick={onClose} />
        <p className="panel-card rounded-xl p-6 text-sm text-inkMuted">
          You do not manage any subject yet, so you cannot build exams.
        </p>
      </section>
    );
  }

  return (
    <section className="max-w-4xl" aria-labelledby="exam-editor-heading">
      <BackLink label="All exams" onClick={onClose} />
      <ViewHeader
        id="exam-editor-heading"
        title={isEditing ? "Edit exam" : "New exam"}
        description="Choose the subject, filter by learning objective, select and order questions, and set the exam duration and availability."
      />

      <form onSubmit={handleSave} className="panel-card mb-8 rounded-xl p-6 sm:p-8" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="exam-subject" className="field-label">
              Subject
            </label>
            <select
              id="exam-subject"
              value={subjectId}
              onChange={(event) => changeSubject(Number(event.target.value))}
              className="field-input"
            >
              {me.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {selected.length > 0 && !isEditing && (
              <p className="field-hint">Changing the subject clears the questions you picked.</p>
            )}
          </div>

          <div>
            <label htmlFor="exam-grade" className="field-label">
              Student Grade
            </label>
            <select
              id="exam-grade"
              value={grade}
              onChange={(event) => {
                setGrade(event.target.value as "10" | "11");
                setSelected([]);
              }}
              className="field-input"
            >
              <option value="10">Grade 10</option>
              <option value="11">Grade 11</option>
            </select>
          </div>

          <div>
            <span className="field-label">Type</span>
            <SegmentedControl options={KIND_OPTIONS} value={kind} onChange={setKind} label="Exam type" />
          </div>

          <div>
            <label htmlFor="exam-title" className="field-label">
              Title
            </label>
            <input
              id="exam-title"
              type="text"
              placeholder="e.g. Physics Midterm"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-invalid={invalid.has("title") || undefined}
              aria-describedby={invalid.has("title") ? "exam-title-error" : undefined}
              className={cn("field-input", invalid.has("title") && "invalid")}
            />
            <p id="exam-title-error" className="field-error">
              Give the exam a title.
            </p>
          </div>

          <div>
            <label htmlFor="exam-minutes" className="field-label">
              Time limit (minutes)
            </label>
            <input
              id="exam-minutes"
              type="number"
              inputMode="numeric"
              min={5}
              max={300}
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
              aria-invalid={invalid.has("minutes") || undefined}
              aria-describedby={invalid.has("minutes") ? "exam-minutes-error" : undefined}
              className={cn("field-input", invalid.has("minutes") && "invalid")}
            />
            <p id="exam-minutes-error" className="field-error">
              Use a number between 5 and 300.
            </p>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="exam-description" className="field-label">
              Description <span className="text-paperDim">(optional)</span>
            </label>
            <input
              id="exam-description"
              type="text"
              placeholder="What the exam covers"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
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
              Published and available in student Assessments
            </label>
          </div>
        </div>

        <div className="mt-8 border-t border-borderSubtle pt-7">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-body font-semibold">Questions</h3>
              <p className="mt-0.5 text-xs text-paperDim" aria-live="polite">
                {plural(selected.length, "question")} picked (use arrows to reorder selected questions)
              </p>
            </div>
            {bank.data && bank.data.length > 0 && (
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={selectVisible}>
                  Pick all shown
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setSelected([])} disabled={selected.length === 0}>
                  Clear
                </Button>
              </div>
            )}
          </div>

          <DataState isLoading={bank.isLoading} error={bank.error} hasData={Boolean(bank.data)} onRetry={bank.reload} />

          {bank.data && bank.data.length === 0 && (
            <div className="rounded-lg border border-borderSubtle bg-inkRaised p-5 text-center">
              <p className="text-caption text-inkMuted">This subject has no questions in the bank yet.</p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={() => onNavigate("questions")}>
                Go to the question bank
              </Button>
            </div>
          )}

          {bank.data && bank.data.length > 0 && (
            <>
              <div className="mb-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="exam-search" className="sr-only">
                    Search questions
                  </label>
                  <input
                    id="exam-search"
                    type="search"
                    placeholder="Search the questions"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="field-input"
                  />
                </div>
              </div>

              <ul
                className={cn(
                  "max-h-96 space-y-2 overflow-y-auto rounded-lg",
                  invalid.has("questions") && "ring-1 ring-claySoft/50"
                )}
              >
                {visible.map((q) => {
                  const orderIndex = selected.indexOf(q.id);
                  const checked = orderIndex !== -1;
                  return (
                    <li
                      key={q.id}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-lg border px-4 py-3 transition-colors",
                        checked ? "border-brand/60 bg-brand/10" : "border-borderSubtle bg-inkDark hover:bg-inkRaised"
                      )}
                    >
                      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(q.id)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                        />
                        <span className="min-w-0">
                          <span className="block text-caption text-ink">{q.prompt}</span>
                          <span className="mt-0.5 block text-2xs text-paperDim">
                            {q.lo}
                            {checked ? `, Position #${orderIndex + 1}` : ""}
                          </span>
                        </span>
                      </label>
                      {checked && (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveQuestion(q.id, -1)}
                            disabled={orderIndex === 0}
                            aria-label="Move question earlier"
                            className="flex h-7 w-7 items-center justify-center rounded border border-borderSubtle text-paperDim hover:text-brand disabled:opacity-40"
                          >
                            <Icon name="chevronUp" size={3.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveQuestion(q.id, 1)}
                            disabled={orderIndex === selected.length - 1}
                            aria-label="Move question later"
                            className="flex h-7 w-7 items-center justify-center rounded border border-borderSubtle text-paperDim hover:text-brand disabled:opacity-40"
                          >
                            <Icon name="chevronDown" size={3.5} />
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              {visible.length === 0 && <p className="text-caption text-paperDim">No question matches that search.</p>}
              {invalid.has("questions") && (
                <p role="alert" className="mt-2 text-xs text-claySoft">
                  Pick at least one question.
                </p>
              )}
            </>
          )}
        </div>

        <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-borderSubtle pt-7">
          <Button variant="secondary" size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="lg" isLoading={isSaving} loadingLabel="Saving…">
            {isEditing ? "Save exam" : "Create exam"}
            <Icon name="arrowRight" size={3.5} />
          </Button>
        </div>
      </form>
    </section>
  );
}
