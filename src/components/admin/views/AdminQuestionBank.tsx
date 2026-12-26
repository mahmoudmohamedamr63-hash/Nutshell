"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { AnswerFields, toOptions } from "@/components/admin/AnswerFields";
import { BackLink } from "@/components/admin/BackLink";
import { DataState } from "@/components/admin/DataState";
import type { AdminViewProps } from "@/components/admin/types";
import { ViewHeader } from "@/components/admin/ViewHeader";
import { AnswerOption } from "@/components/assessments/AnswerOption";
import { ForceDiagram } from "@/components/assessments/ForceDiagram";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useApiData } from "@/hooks/useApiData";
import { apiRequest, ApiError } from "@/lib/api";
import { plural, type BankQuestion, type BankQuestionInput } from "@/lib/admin";
const OPTION_KEYS = ["A", "B", "C", "D"] as const;
import type { QuestionFigureKey, QuestionType } from "@/lib/models";
import { cn } from "@/lib/utils";

const EMPTY_ANSWERS = ["", "", "", ""];

const QUESTION_TYPE_OPTIONS: { id: QuestionType; label: string }[] = [
  { id: "multiple_choice", label: "Multiple choice" },
  { id: "true_false", label: "True / False" },
  { id: "numeric", label: "Numeric" },
  { id: "short_text", label: "Short text" },
];

const FIGURE_OPTIONS: { id: QuestionFigureKey | "none"; label: string }[] = [
  { id: "none", label: "No built-in diagram" },
  { id: "force-angle", label: "Force on block at 30° (Physics)" },
  { id: "inclined-plane", label: "Inclined plane resolution (Physics)" },
  { id: "reaction-energy", label: "Activation energy & catalyst (Chemistry)" },
  { id: "membrane-transport", label: "Phospholipid bilayer channel (Biology)" },
  { id: "riemann-integral", label: "Definite integral area under sin(x) (Math)" },
  { id: "projectile-arc", label: "Horizontal projectile trajectory (Mechanics)" },
];

type Mode = { kind: "list" } | { kind: "edit"; question?: BankQuestion };

export function AdminQuestionBank({ me, showToast }: AdminViewProps) {
  const [mode, setMode] = useState<Mode>({ kind: "list" });

  if (mode.kind === "edit") {
    return (
      <QuestionForm
        key={mode.question?.id ?? "new"}
        me={me}
        showToast={showToast}
        question={mode.question}
        onClose={() => setMode({ kind: "list" })}
      />
    );
  }
  return (
    <QuestionList
      me={me}
      showToast={showToast}
      onCreate={() => setMode({ kind: "edit" })}
      onEdit={(question) => setMode({ kind: "edit", question })}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ list */

interface QuestionListProps extends AdminViewProps {
  onCreate: () => void;
  onEdit: (question: BankQuestion) => void;
}

function QuestionList({ me, showToast, onCreate, onEdit }: QuestionListProps) {
  const [subject, setSubject] = useState<number | "all">("all");
  const [search, setSearch] = useState("");
  const path = subject === "all" ? "/admin/question-bank" : `/admin/question-bank?subject=${subject}`;
  const { data, error, isLoading, reload } = useApiData<BankQuestion[]>(path);
  const [toDelete, setToDelete] = useState<BankQuestion>();

  const query = search.trim().toLowerCase();
  const shown = (data ?? []).filter(
    (q) => !query || q.prompt.toLowerCase().includes(query) || q.lo.toLowerCase().includes(query)
  );

  async function confirmDelete() {
    if (!toDelete) return;
    const target = toDelete;
    setToDelete(undefined);
    try {
      await apiRequest(`/admin/question-bank/${target.id}`, { method: "DELETE" });
      showToast("Question deleted.", "success");
      void reload();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not delete the question. Try again.", "error");
    }
  }

  return (
    <section className="max-w-4xl" aria-labelledby="bank-heading">
      <ViewHeader
        id="bank-heading"
        title="Question Bank"
        description="Multiple-choice, true/false, numeric, short-text, and diagram-supported questions for quizzes, midterms, and finals."
        action={
          <Button variant="primary" onClick={onCreate}>
            <Icon name="plus" size={4} />
            New question
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-end gap-4">
        {me.subjects.length > 1 && (
          <div className="w-full sm:w-56">
            <label htmlFor="bank-filter" className="field-label">
              Subject
            </label>
            <select
              id="bank-filter"
              value={subject}
              onChange={(event) => setSubject(event.target.value === "all" ? "all" : Number(event.target.value))}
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
          <label htmlFor="bank-search" className="field-label">
            Search
          </label>
          <input
            id="bank-search"
            type="search"
            placeholder="Words from the question or its LO"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="field-input"
          />
        </div>
      </div>

      <DataState isLoading={isLoading} error={error} hasData={Boolean(data)} onRetry={reload} />

      {data && data.length === 0 && (
        <div className="panel-card rounded-xl p-8 text-center">
          <p className="text-sm text-ink">The question bank is empty.</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-paperDim">
            Add questions here, then pick them when you build a midterm or final.
          </p>
          <Button variant="primary" size="sm" onClick={onCreate} className="mt-5">
            Add the first question
          </Button>
        </div>
      )}

      {data && data.length > 0 && shown.length === 0 && (
        <p className="text-caption text-paperDim">No question matches that search.</p>
      )}

      {shown.length > 0 && (
        <>
          <p className="mb-3 text-xs text-paperDim" aria-live="polite">
            {plural(shown.length, "question")}
          </p>
          <ul className="space-y-3">
            {shown.map((q) => (
              <li key={q.id} className="panel-card flex flex-wrap items-start justify-between gap-4 rounded-xl p-5">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <Badge tone="brand">{q.lo}</Badge>
                    <span className="text-xs text-paperDim">{q.subject}</span>
                    {q.questionType && (
                      <Badge>
                        {QUESTION_TYPE_OPTIONS.find((t) => t.id === q.questionType)?.label ?? q.questionType}
                      </Badge>
                    )}
                    {q.figure && <Badge tone="brand">Diagram</Badge>}
                  </div>
                  <p className="text-sm text-ink">{q.prompt}</p>
                  <p className="mt-1 text-xs text-brandSoft">
                    Correct: {q.correctAnswer || q.options.find((o) => o.key === q.correctKey)?.label}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onEdit(q)}
                    aria-label={`Edit question: ${q.prompt}`}
                  >
                    <Icon name="pencil" size={3.5} />
                    Edit
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setToDelete(q)}
                    aria-label={`Delete question: ${q.prompt}`}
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
        title="Delete this question?"
        description="Exams that use it will lose it. This cannot be undone."
        confirmLabel="Delete question"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(undefined)}
      />
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------ form */

type RequiredField = "lo" | "question" | "answers";

interface QuestionFormProps extends AdminViewProps {
  question?: BankQuestion;
  onClose: () => void;
}

function QuestionForm({ me, showToast, question, onClose }: QuestionFormProps) {
  const [subjectId, setSubjectId] = useState(question?.subjectId ?? me.subjects[0]?.id ?? 0);
  const [lo, setLo] = useState(question?.lo ?? "");
  const [questionType, setQuestionType] = useState<QuestionType>(question?.questionType ?? "multiple_choice");
  const [prompt, setPrompt] = useState(question?.prompt ?? "");
  const [answers, setAnswers] = useState(() =>
    OPTION_KEYS.map((key) => question?.options.find((o) => o.key === key)?.label ?? "")
  );
  const [correctIndex, setCorrectIndex] = useState(
    question ? Math.max(0, OPTION_KEYS.indexOf(question.correctKey)) : 0
  );
  const [correctAnswer, setCorrectAnswer] = useState(question?.correctAnswer ?? "");
  const [numericTolerance, setNumericTolerance] = useState(String(question?.numericTolerance ?? 0.05));
  const [figure, setFigure] = useState<QuestionFigureKey | "none">(question?.figure ?? "none");
  const [imageUrl, setImageUrl] = useState(question?.imageUrl ?? "");
  const [imageAlt, setImageAlt] = useState(question?.imageAlt ?? "");
  const [explanation, setExplanation] = useState(question?.explanation ?? "");
  const [invalid, setInvalid] = useState<Set<RequiredField>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [savedCount, setSavedCount] = useState(0);

  const isEditing = Boolean(question);

  function handleSubjectChange(nextId: number) {
    setSubjectId(nextId);
  }

  function handleTypeChange(nextType: QuestionType) {
    setQuestionType(nextType);
    if (nextType === "true_false") {
      setAnswers(["True", "False", "", ""]);
      if (correctIndex > 1) setCorrectIndex(0);
    }
  }

  function updateAnswer(index: number, value: string) {
    setAnswers((prev) => prev.map((answer, i) => (i === index ? value : answer)));
  }

  function buildNormalizedOptions() {
    if (questionType === "true_false") {
      return [
        { key: "A" as const, label: "True" },
        { key: "B" as const, label: "False" },
      ];
    }
    const filled = toOptions(answers);
    if (filled.length >= 2) return filled;
    // For numeric or short_text questions where admin only filled the exact answer, synthesize compatible A/B options for backend/admin.py
    if ((questionType === "numeric" || questionType === "short_text") && correctAnswer.trim()) {
      return [
        { key: "A" as const, label: correctAnswer.trim() },
        { key: "B" as const, label: "Other response" },
      ];
    }
    return filled;
  }

  async function save(addAnother: boolean) {
    const missing = new Set<RequiredField>();
    if (!lo.trim()) missing.add("lo");
    if (!prompt.trim()) missing.add("question");
    const opts = buildNormalizedOptions();
    if (opts.length < 2) missing.add("answers");
    setInvalid(missing);

    if (missing.size > 0) {
      showToast("Fill in the question prompt, learning objective, and answer fields.", "error");
      return;
    }

    const effectiveCorrectKey =
      questionType === "true_false"
        ? OPTION_KEYS[Math.min(1, correctIndex)]
        : opts.some((o) => o.key === OPTION_KEYS[correctIndex])
          ? OPTION_KEYS[correctIndex]
          : opts[0].key;

    const body: BankQuestionInput = {
      subjectId,
      lo: lo.trim(),
      prompt: prompt.trim(),
      options: opts,
      correctKey: effectiveCorrectKey,
      questionType,
      correctAnswer: correctAnswer.trim() || undefined,
      numericTolerance: questionType === "numeric" ? Number(numericTolerance) || 0.05 : undefined,
      figure: figure === "none" ? undefined : figure,
      imageUrl: imageUrl.trim() || undefined,
      imageAlt: imageAlt.trim() || undefined,
      explanation: explanation.trim(),
    };

    setIsSaving(true);
    try {
      if (question) await apiRequest(`/admin/question-bank/${question.id}`, { method: "PUT", body });
      else await apiRequest("/admin/question-bank", { method: "POST", body });

      if (addAnother) {
        setPrompt("");
        setAnswers(questionType === "true_false" ? ["True", "False", "", ""] : EMPTY_ANSWERS);
        setCorrectIndex(0);
        setCorrectAnswer("");
        setExplanation("");
        setInvalid(new Set());
        setSavedCount((count) => count + 1);
        showToast("Question saved. Write the next one.", "success");
        setIsSaving(false);
        return;
      }
      showToast(isEditing ? "Question saved." : "Question added to the bank.", "success");
      onClose();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not save the question. Try again.", "error");
      setIsSaving(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save(false);
  }

  if (me.subjects.length === 0) {
    return (
      <section className="max-w-4xl" aria-label="Question editor">
        <BackLink label="All questions" onClick={onClose} />
        <p className="panel-card rounded-xl p-6 text-sm text-inkMuted">
          You do not manage any subject yet, so you cannot add questions.
        </p>
      </section>
    );
  }

  const previewOptions = buildNormalizedOptions();
  const hasVisual = figure !== "none" || Boolean(imageUrl.trim());

  return (
    <section className="max-w-4xl" aria-labelledby="question-editor-heading">
      <BackLink label="All questions" onClick={onClose} />
      <ViewHeader
        id="question-editor-heading"
        title={isEditing ? "Edit question" : "New question"}
        description={
          savedCount > 0
            ? `${plural(savedCount, "question")} added in this session.`
            : "Choose the question type, link it to a canonical Learning Outcome, and preview the exact student exam card below."
        }
      />
      <form onSubmit={handleSubmit} className="panel-card mb-8 rounded-xl p-6 sm:p-8" noValidate>
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="bank-subject" className="field-label">
                Subject
              </label>
              <select
                id="bank-subject"
                value={subjectId}
                onChange={(event) => handleSubjectChange(Number(event.target.value))}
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
              <label htmlFor="bank-lo" className="field-label">
                Learning objective
              </label>

              <input
                id="bank-lo"
                type="text"
                placeholder="e.g. LO 1.2 or LO 2.3"
                value={lo}
                onChange={(event) => setLo(event.target.value)}
                aria-invalid={invalid.has("lo") || undefined}
                aria-describedby={invalid.has("lo") ? "bank-lo-error" : undefined}
                className={cn("field-input", invalid.has("lo") && "invalid")}
              />

              <p id="bank-lo-error" className="field-hint">
                Enter LO 1.x for Grade 10 or LO 2.x for Grade 11.
              </p>
            </div>
          </div>
          <div>
            <span className="field-label">Question type</span>
            <SegmentedControl
              options={QUESTION_TYPE_OPTIONS}
              value={questionType}
              onChange={handleTypeChange}
              label="Question type"
            />
          </div>

          <div>
            <label htmlFor="bank-question" className="field-label">
              Question prompt
            </label>
            <textarea
              id="bank-question"
              rows={3}
              placeholder="What should the student work out?"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              aria-invalid={invalid.has("question") || undefined}
              aria-describedby={invalid.has("question") ? "bank-question-error" : undefined}
              className={cn("field-input", invalid.has("question") && "invalid")}
            />
            <p id="bank-question-error" className="field-error">
              Write the question.
            </p>
          </div>
          <main></main>
          {/* Conditional fields based on Question Type */}
          {questionType === "true_false" && (
            <fieldset className="space-y-2">
              <legend className="field-label">Correct truth value</legend>
              <div className="flex gap-4">
                {(["True", "False"] as const).map((label, idx) => (
                  <label
                    key={label}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-lg border px-4 py-2.5 text-sm",
                      correctIndex === idx
                        ? "border-brand bg-brand/10 text-white"
                        : "border-borderSubtle bg-inkDark text-inkMuted"
                    )}
                  >
                    <input
                      type="radio"
                      name="tf-correct"
                      checked={correctIndex === idx}
                      onChange={() => setCorrectIndex(idx)}
                      className="accent-brand"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {(questionType === "numeric" || questionType === "short_text") && (
            <div className="grid gap-5 rounded-xl border border-borderSubtle bg-inkRaised p-4 sm:grid-cols-2">
              <div>
                <label htmlFor="bank-exact-answer" className="field-label">
                  {questionType === "numeric" ? "Exact numeric answer" : "Expected short-text answer"}
                </label>
                <input
                  id="bank-exact-answer"
                  type={questionType === "numeric" ? "number" : "text"}
                  step="any"
                  placeholder={questionType === "numeric" ? "e.g. 3.46" : "e.g. -OH"}
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  className="field-input"
                />
              </div>
              {questionType === "numeric" && (
                <div>
                  <label htmlFor="bank-tolerance" className="field-label">
                    Acceptable tolerance (±)
                  </label>
                  <input
                    id="bank-tolerance"
                    type="number"
                    step="any"
                    min={0}
                    value={numericTolerance}
                    onChange={(e) => setNumericTolerance(e.target.value)}
                    className="field-input"
                  />
                </div>
              )}
            </div>
          )}

          {questionType !== "true_false" && (
            <AnswerFields
              name="bank-correct"
              answers={answers}
              correctIndex={correctIndex}
              onAnswerChange={updateAnswer}
              onCorrectChange={setCorrectIndex}
              error={
                invalid.has("answers") ? "Fill in at least two options, including the one marked correct." : undefined
              }
            />
          )}

          {/* Optional Scientific Diagram or Image */}
          <div className="grid gap-5 border-t border-borderSubtle pt-5 sm:grid-cols-2">
            <div>
              <label htmlFor="bank-figure" className="field-label">
                Scientific diagram <span className="text-paperDim">(optional)</span>
              </label>
              <select
                id="bank-figure"
                value={figure}
                onChange={(e) => setFigure(e.target.value as QuestionFigureKey | "none")}
                className="field-input"
              >
                {FIGURE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="bank-image-url" className="field-label">
                Or local / external diagram URL <span className="text-paperDim">(optional)</span>
              </label>
              <input
                id="bank-image-url"
                type="text"
                placeholder="e.g. /subjects/physics.svg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="field-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bank-explanation" className="field-label">
              Explanation <span className="text-paperDim">(shown to the student after they submit)</span>
            </label>
            <textarea
              id="bank-explanation"
              rows={2}
              placeholder="Step-by-step derivation or conceptual reason."
              value={explanation}
              onChange={(event) => setExplanation(event.target.value)}
              className="field-input"
            />
          </div>

          {/* Live Student Exam UI Preview */}
          <div className="border-t border-borderSubtle pt-6">
            <p className="mb-3 text-xs font-medium text-paperDim">Student Exam UI Preview</p>
            <div className="rounded-2xl border border-borderSubtle bg-inkDark p-6">
              <div className={cn("grid grid-cols-1 items-start gap-6", hasVisual && "lg:grid-cols-12")}>
                <div className={cn(hasVisual && "lg:col-span-7")}>
                  <Badge tone="brand" className="mb-3">
                    {lo || "LO"}, {QUESTION_TYPE_OPTIONS.find((t) => t.id === questionType)?.label}
                  </Badge>
                  <p className="text-xl font-semibold leading-snug text-ink">
                    {prompt || "Your question prompt will appear here…"}
                  </p>
                </div>

                {hasVisual && (
                  <figure className="flex flex-col rounded-xl border border-borderSubtle bg-panel p-4 text-ink lg:col-span-5">
                    <div className="min-h-40 flex-1">
                      {figure !== "none" ? (
                        <ForceDiagram figure={figure} />
                      ) : imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={imageAlt || "Question figure"}
                          width={400}
                          height={250}
                          unoptimized
                          className="mx-auto max-h-44 w-auto object-contain"
                        />
                      ) : null}
                    </div>
                  </figure>
                )}

                <div className={cn("w-full space-y-2.5", hasVisual && "lg:col-span-7")}>
                  {previewOptions.map((opt, idx) => (
                    <AnswerOption
                      key={opt.key}
                      name="preview-option"
                      value={opt.key}
                      label={opt.label}
                      shortcutKey={opt.key}
                      selected={idx === correctIndex}
                      onSelect={() => setCorrectIndex(idx)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-borderSubtle pt-6">
            <Button type="submit" variant="primary" size="lg" isLoading={isSaving} loadingLabel="Saving…">
              {isEditing ? "Save question" : "Add to question bank"}
              <Icon name="arrowRight" size={3.5} />
            </Button>
            {!isEditing && (
              <Button variant="secondary" size="lg" disabled={isSaving} onClick={() => void save(true)}>
                Save and add another
              </Button>
            )}
            <Button variant="secondary" size="lg" onClick={onClose}>
              {savedCount > 0 ? "Done" : "Cancel"}
            </Button>
          </div>
        </div>
      </form>
    </section>
  );
}
