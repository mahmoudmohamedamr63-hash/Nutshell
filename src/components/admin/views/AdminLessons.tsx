"use client";

import { FormEvent, useRef, useState } from "react";
import { AnswerFields, toOptions } from "@/components/admin/AnswerFields";
import { BackLink } from "@/components/admin/BackLink";
import { DataState } from "@/components/admin/DataState";
import type { AdminViewProps } from "@/components/admin/types";
import { ViewHeader } from "@/components/admin/ViewHeader";
import { MarkdownRenderer } from "@/components/learning/MarkdownRenderer";
import { normalizeVideoSource, VideoPlayer } from "@/components/learning/VideoPlayer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useApiData } from "@/hooks/useApiData";
import { apiRequest, ApiError } from "@/lib/api";
import {
  plural,
  timeAgo,
  type ConceptDetail,
  type ConceptInput,
  type ConceptSummary,
  type LearningOutcomeRecord,
  type QuestionInput,
} from "@/lib/admin";
import { OPTION_KEYS } from "@/lib/mock/assessments";
import { getDemoResources } from "@/lib/mock/demoApi";
import type { ConceptResource, QuestionType } from "@/lib/models";
import { cn } from "@/lib/utils";

const CONTENT_TABS = [
  { id: "video", label: "Video" },
  { id: "text", label: "Explanation" },
  { id: "resources", label: "Resources" },
  { id: "quiz", label: "Practice quiz" },
  { id: "preview", label: "Student preview" },
] as const;

type ContentTab = (typeof CONTENT_TABS)[number]["id"];

const MAX_EXPLANATION_LENGTH = 4000;
const EMPTY_ANSWERS = ["", "", "", ""];

type Mode = { kind: "list" } | { kind: "edit"; id?: number };

export function AdminLessons({ me, showToast }: AdminViewProps) {
  const [mode, setMode] = useState<Mode>({ kind: "list" });

  if (mode.kind === "edit") {
    return (
      <LessonEditor
        key={mode.id ?? "new"}
        me={me}
        showToast={showToast}
        id={mode.id}
        onClose={() => setMode({ kind: "list" })}
      />
    );
  }
  return (
    <LessonList
      me={me}
      showToast={showToast}
      onCreate={() => setMode({ kind: "edit" })}
      onEdit={(id) => setMode({ kind: "edit", id })}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ list */

interface LessonListProps extends AdminViewProps {
  onCreate: () => void;
  onEdit: (id: number) => void;
}

function LessonList({ me, showToast, onCreate, onEdit }: LessonListProps) {
  const [subject, setSubject] = useState<number | "all">("all");
  const path = subject === "all" ? "/admin/concepts" : `/admin/concepts?subject=${subject}`;
  const { data, error, isLoading, reload } = useApiData<ConceptSummary[]>(path);
  const [toDelete, setToDelete] = useState<ConceptSummary>();

  async function confirmDelete() {
    if (!toDelete) return;
    const target = toDelete;
    setToDelete(undefined);
    try {
      await apiRequest(`/admin/concepts/${target.id}`, { method: "DELETE" });
      showToast("Lesson deleted.", "success");
      void reload();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not delete the lesson. Try again.", "error");
    }
  }

  return (
    <section className="max-w-4xl" aria-labelledby="lessons-heading">
      <ViewHeader
        id="lessons-heading"
        title="Lessons"
        description="Each lesson defines a concept with an embedded video, structured Markdown reading, PDF resources, and a practice quiz."
        action={
          <Button variant="primary" onClick={onCreate}>
            <Icon name="plus" size={4} />
            New lesson
          </Button>
        }
      />

      {me.subjects.length > 1 && (
        <div className="mb-5 max-w-xs">
          <label htmlFor="lesson-filter" className="field-label">
            Subject
          </label>
          <select
            id="lesson-filter"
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

      <DataState isLoading={isLoading} error={error} hasData={Boolean(data)} onRetry={reload} />

      {data && data.length === 0 && (
        <div className="panel-card rounded-xl p-8 text-center">
          <p className="text-sm text-ink">No lessons here yet.</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-paperDim">
            Start with one concept: add a video link, write a structured explanation, then add practice questions.
          </p>
          <Button variant="primary" size="sm" onClick={onCreate} className="mt-5">
            Write the first lesson
          </Button>
        </div>
      )}

      {data && data.length > 0 && (
        <ul className="space-y-3">
          {data.map((lesson) => (
            <li key={lesson.id} className="panel-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">{lesson.title}</p>
                <p className="mt-0.5 text-xs text-paperDim">
                  {lesson.subject}, {lesson.lo}
                  {lesson.order ? `, Order #${lesson.order}` : ""}, Updated {timeAgo(lesson.updatedAt)}
                  {lesson.author ? ` by ${lesson.author}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {lesson.published === false && <Badge>Draft</Badge>}
                <Badge tone={lesson.hasVideo ? "brand" : "neutral"} className={cn(!lesson.hasVideo && "text-paperDim")}>
                  Video
                </Badge>
                <Badge
                  tone={lesson.hasExplanation ? "brand" : "neutral"}
                  className={cn(!lesson.hasExplanation && "text-paperDim")}
                >
                  Explanation
                </Badge>
                <Badge
                  tone={lesson.quizCount > 0 ? "brand" : "neutral"}
                  className={cn(lesson.quizCount === 0 && "text-paperDim")}
                >
                  {lesson.quizCount > 0 ? plural(lesson.quizCount, "question") : "No quiz"}
                </Badge>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onEdit(lesson.id)}
                  aria-label={`Edit ${lesson.title}`}
                >
                  <Icon name="pencil" size={3.5} />
                  Edit
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setToDelete(lesson)}
                  aria-label={`Delete ${lesson.title}`}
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
        title="Delete this lesson?"
        description={
          toDelete ? `${toDelete.title} and its practice quiz will be removed. This cannot be undone.` : undefined
        }
        confirmLabel="Delete lesson"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(undefined)}
      />
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------ editor */

interface LessonEditorProps extends AdminViewProps {
  id?: number;
  onClose: () => void;
}

function LessonEditor({ id, onClose, ...rest }: LessonEditorProps) {
  const { data, error, isLoading, reload } = useApiData<ConceptDetail>(id ? `/admin/concepts/${id}` : null);

  if (id && !data) {
    return (
      <section className="max-w-4xl" aria-label="Edit lesson">
        <BackLink label="All lessons" onClick={onClose} />
        <DataState isLoading={isLoading} error={error} hasData={false} onRetry={reload} />
      </section>
    );
  }
  return <LessonForm {...rest} initial={data} onClose={onClose} />;
}

interface LocalQuestion extends QuestionInput {
  localId: number;
}

type RequiredField = "lo" | "title" | "videoUrl";

interface LessonFormProps extends AdminViewProps {
  initial?: ConceptDetail;
  onClose: () => void;
}

function LessonForm({ me, showToast, initial, onClose }: LessonFormProps) {
  const [tab, setTab] = useState<ContentTab>("video");
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? me.subjects[0]?.id ?? 0);
  const initialGrade: "10" | "11" = /^\s*lo\s*2\b/i.test(initial?.lo ?? "") ? "11" : "10";
  const [grade, setGrade] = useState<"10" | "11">(initialGrade);
  const { data: liveOutcomes } = useApiData<LearningOutcomeRecord[]>("/admin/outcomes");
  const availableLos = (liveOutcomes ?? []).filter(
    (outcome) =>
      outcome.subjectId === subjectId &&
      ((outcome as LearningOutcomeRecord & { grade?: string }).grade
        ? String((outcome as LearningOutcomeRecord & { grade?: string }).grade) === grade
        : new RegExp(`^\\s*lo\\s*${grade === "11" ? "2" : "1"}\\b`, "i").test(outcome.code))
  );
  const [lo, setLo] = useState(initial?.lo || (initialGrade === "11" ? "LO 2.1" : "LO 1.1"));
  const [title, setTitle] = useState(initial?.title ?? "");
  const [summaryText, setSummaryText] = useState(initial?.summary ?? "");
  const [minutes, setMinutes] = useState(String(initial?.minutes ?? 12));
  const [order, setOrder] = useState(String(initial?.order ?? 1));
  const [published, setPublished] = useState(initial?.published ?? true);
  const [videoUrl, setVideoUrl] = useState(initial?.videoUrl ?? "");
  const [videoCaption, setVideoCaption] = useState(initial?.videoCaption ?? "");
  const [explanation, setExplanation] = useState(initial?.explanation ?? "");
  const [selectedResources, setSelectedResources] = useState<ConceptResource[]>(initial?.resources ?? []);
  const [invalid, setInvalid] = useState<Set<RequiredField>>(new Set());
  const [isSaving, setIsSaving] = useState(false);

  const [quiz, setQuiz] = useState<LocalQuestion[]>(() =>
    (initial?.quiz ?? []).map((q, index) => ({ ...q, localId: index + 1 }))
  );
  const nextLocalId = useRef((initial?.quiz.length ?? 0) + 1);
  const [quizQuestion, setQuizQuestion] = useState("");
  const [quizType, setQuizType] = useState<QuestionType>("multiple_choice");
  const [quizAnswers, setQuizAnswers] = useState(EMPTY_ANSWERS);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [quizCorrectAnswer, setQuizCorrectAnswer] = useState("");
  const [quizTolerance, setQuizTolerance] = useState("0");
  const [quizExplanation, setQuizExplanation] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [quizError, setQuizError] = useState<string>();

  const isEditing = Boolean(initial);
  const videoCheck = normalizeVideoSource(videoUrl);
  const subjectResources = getDemoResources(subjectId);
  const subjectName = me.subjects.find((s) => s.id === subjectId)?.name ?? "Subject";

  function handleSubjectChange(nextSubjectId: number) {
    setSubjectId(nextSubjectId);
    const nextLos = (liveOutcomes ?? []).filter(
      (o) =>
        o.subjectId === nextSubjectId &&
        new RegExp(`^\\s*lo\\s*${grade === "11" ? "2" : "1"}\\b`, "i").test(o.code)
    );
    if (nextLos.length > 0) {
      setLo(nextLos[0].code);
    }
  }

  function handleGradeChange(nextGrade: "10" | "11") {
    setGrade(nextGrade);
    const nextLos = (liveOutcomes ?? []).filter(
      (o) =>
        o.subjectId === subjectId &&
        new RegExp(`^\\s*lo\\s*${nextGrade === "11" ? "2" : "1"}\\b`, "i").test(o.code)
    );
    if (nextLos.length > 0) {
      setLo(nextLos[0].code);
    } else if (nextGrade === "11" && !/^\s*lo\s*2\b/i.test(lo)) {
      setLo("LO 2.1");
    } else if (nextGrade === "10" && !/^\s*lo\s*1\b/i.test(lo)) {
      setLo("LO 1.1");
    }
  }

  function toggleResource(res: ConceptResource) {
    setSelectedResources((prev) =>
      prev.some((r) => r.id === res.id) ? prev.filter((r) => r.id !== res.id) : [...prev, res]
    );
  }

  function insertSnippet(snippet: string) {
    setExplanation((prev) => (prev ? `${prev}\n\n${snippet}` : snippet));
  }

  function updateAnswer(index: number, value: string) {
    setQuizAnswers((prev) => prev.map((answer, i) => (i === index ? value : answer)));
  }

    function resetQuestionFields() {
      setQuizQuestion("");
      setQuizType("multiple_choice");
      setQuizAnswers(EMPTY_ANSWERS);
      setCorrectIndex(0);
      setQuizCorrectAnswer("");
      setQuizTolerance("0");
      setQuizExplanation("");
      setEditingId(null);
      setQuizError(undefined);
    }

    function saveQuestion() {
    const prompt = quizQuestion.trim();

    if (!prompt) {
      setQuizError("Write the question first.");
      return;
    }

    let options: QuestionInput["options"] = [];
    let correctKey: QuestionInput["correctKey"] = "A";
    let correctAnswer = "";
    let numericTolerance = 0;

    if (quizType === "multiple_choice") {
      options = toOptions(quizAnswers);

      if (options.length < 2 || !quizAnswers[correctIndex].trim()) {
        setQuizError("Fill in at least two options and select the correct one.");
        return;
      }

      correctKey = OPTION_KEYS[correctIndex];
    } else if (quizType === "true_false") {
      if (!["true", "false"].includes(quizCorrectAnswer)) {
        setQuizError("Choose whether the correct answer is True or False.");
        return;
      }

      options = [
        { key: "A", label: "True" },
        { key: "B", label: "False" },
      ];
      correctKey = quizCorrectAnswer === "true" ? "A" : "B";
      correctAnswer = quizCorrectAnswer;
    } else {
      correctAnswer = quizCorrectAnswer.trim();

      if (!correctAnswer) {
        setQuizError("Enter the correct answer.");
        return;
      }

      if (quizType === "numeric") {
        if (!Number.isFinite(Number(correctAnswer))) {
          setQuizError("The correct answer must be a number.");
          return;
        }

        numericTolerance = Number(quizTolerance);

        if (!Number.isFinite(numericTolerance) || numericTolerance < 0) {
          setQuizError("Enter a valid tolerance of zero or greater.");
          return;
        }
      }
    }

    const item: QuestionInput = {
      prompt,
      questionType: quizType,
      options,
      correctKey,
      correctAnswer,
      numericTolerance,
      explanation: quizExplanation.trim(),
    };

    if (editingId !== null) {
      setQuiz((prev) =>
        prev.map((q) =>
          q.localId === editingId ? { ...item, localId: editingId } : q
        )
      );
    } else {
      setQuiz((prev) => [
        ...prev,
        { ...item, localId: nextLocalId.current++ },
      ]);
    }

    resetQuestionFields();
  }

    function startEditing(question: LocalQuestion) {
    const type = question.questionType ?? "multiple_choice";

    setQuizQuestion(question.prompt);
    setQuizType(type);
    setQuizAnswers(
      OPTION_KEYS.map(
        (key) => question.options.find((option) => option.key === key)?.label ?? ""
      )
    );
    setCorrectIndex(Math.max(0, OPTION_KEYS.indexOf(question.correctKey)));
    setQuizCorrectAnswer(
      question.correctAnswer ??
        (type === "true_false"
          ? question.correctKey === "A" ? "true" : "false"
          : "")
    );
    setQuizTolerance(String(question.numericTolerance ?? 0));
    setQuizExplanation(question.explanation ?? "");
    setEditingId(question.localId);
    setQuizError(undefined);
  }
  function removeQuestion(localId: number) {
    setQuiz((prev) => prev.filter((q) => q.localId !== localId));
    if (editingId === localId) resetQuestionFields();
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const missing = new Set<RequiredField>();
    if (!lo.trim()) missing.add("lo");
    if (!title.trim()) missing.add("title");
    if (videoUrl.trim() && videoCheck.kind === "invalid") missing.add("videoUrl");
    setInvalid(missing);

    if (missing.size > 0) {
      if (missing.has("videoUrl") && !missing.has("lo") && !missing.has("title")) setTab("video");
      showToast(
        missing.has("videoUrl") && missing.size === 1
          ? (videoCheck.error ?? "Enter a valid YouTube, Vimeo, or direct MP4/WebM URL.")
          : "Add a learning objective and a title first.",
        "error"
      );
      return;
    }
    if (quizQuestion.trim()) {
      setTab("quiz");
      showToast("A question in the quiz tab has not been added yet. Add it or clear it, then save.", "error");
      return;
    }

    const body: ConceptInput & { grade: "10" | "11" } = {
      subjectId,
      grade,
      lo: lo.trim(),
      title: title.trim(),
      summary: summaryText.trim() || undefined,
      minutes: Math.max(1, Number(minutes) || 10),
      order: Math.max(1, Number(order) || 1),
      published,
      videoUrl: videoUrl.trim(),
      videoCaption: videoCaption.trim(),
      explanation: explanation.trim(),
      resources: selectedResources,
      quiz: quiz.map((q) => ({
       prompt: q.prompt,
       questionType: q.questionType ?? "multiple_choice",
       options: q.options,
       correctKey: q.correctKey,
       correctAnswer: q.correctAnswer ?? "",
       numericTolerance: q.numericTolerance ?? 0,
       explanation: q.explanation ?? "",
      })),
    };

    setIsSaving(true);
    try {
      if (initial) await apiRequest(`/admin/concepts/${initial.id}`, { method: "PUT", body });
      else await apiRequest("/admin/concepts", { method: "POST", body });
      showToast(isEditing ? "Lesson saved." : "Lesson published.", "success");
      onClose();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not save the lesson. Try again.", "error");
      setIsSaving(false);
    }
  }

  if (me.subjects.length === 0) {
    return (
      <section className="max-w-4xl" aria-label="Lesson editor">
        <BackLink label="All lessons" onClick={onClose} />
        <p className="panel-card rounded-xl p-6 text-sm text-inkMuted">
          You do not manage any subject yet, so you cannot add lessons.
        </p>
      </section>
    );
  }

  return (
    <section className="max-w-4xl" aria-labelledby="lesson-editor-heading">
      <BackLink label="All lessons" onClick={onClose} />
      <ViewHeader
        id="lesson-editor-heading"
        title={isEditing ? "Edit lesson" : "New lesson"}
        description="Unified concept editor: changes saved here use the exact same content and video model rendered in the student Concept Viewer."
      />

      <form onSubmit={handleSave} className="panel-card mb-8 rounded-xl p-6 sm:p-8" noValidate>
        <div className="mb-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="concept-subject" className="field-label">
              Subject
            </label>
            <select
              id="concept-subject"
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
            <label htmlFor="concept-grade" className="field-label">
              Grade
            </label>
            <select
              id="concept-grade"
              value={grade}
              onChange={(event) => handleGradeChange(event.target.value === "11" ? "11" : "10")}
              className="field-input"
            >
              <option value="10">Grade 10 (LO 1.*)</option>
              <option value="11">Grade 11 (LO 2.*)</option>
            </select>
          </div>
          <div>
            <label htmlFor="concept-lo" className="field-label">
              Learning objective
            </label>
            {availableLos.length > 0 ? (
              <select
                id="concept-lo"
                value={lo}
                onChange={(event) => setLo(event.target.value)}
                className="field-input"
              >
                {availableLos.map((outcome) => (
                  <option key={outcome.id} value={outcome.code}>
                    {outcome.code}, {outcome.title}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="concept-lo"
                type="text"
                placeholder={grade === "11" ? "e.g. LO 2.1" : "e.g. LO 1.2"}
                value={lo}
                onChange={(event) => {
                  const val = event.target.value;
                  setLo(val);
                  if (/^\s*lo\s*2\b/i.test(val)) setGrade("11");
                  else if (/^\s*lo\s*1\b/i.test(val)) setGrade("10");
                }}
                aria-invalid={invalid.has("lo") || undefined}
                aria-describedby={invalid.has("lo") ? "concept-lo-error" : undefined}
                className={cn("field-input", invalid.has("lo") && "invalid")}
              />
            )}
            <p id="concept-lo-error" className="field-error">
              Choose or enter the learning objective this lesson belongs to.
            </p>
          </div>
          <div>
            <label htmlFor="concept-title" className="field-label">
              Lesson title
            </label>
            <input
              id="concept-title"
              type="text"
              placeholder="e.g. Force and acceleration"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-invalid={invalid.has("title") || undefined}
              aria-describedby={invalid.has("title") ? "concept-title-error" : undefined}
              className={cn("field-input", invalid.has("title") && "invalid")}
            />
            <p id="concept-title-error" className="field-error">
              Give the lesson a title.
            </p>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="concept-summary" className="field-label">
              Concept summary <span className="text-paperDim">(shown under the title)</span>
            </label>
            <input
              id="concept-summary"
              type="text"
              placeholder="One-sentence summary of what the student will learn"
              value={summaryText}
              onChange={(e) => setSummaryText(e.target.value)}
              className="field-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="concept-minutes" className="field-label">
                Minutes
              </label>
              <input
                id="concept-minutes"
                type="number"
                min={1}
                max={120}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="concept-order" className="field-label">
                Order
              </label>
              <input
                id="concept-order"
                type="number"
                min={1}
                max={99}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="field-input"
              />
            </div>
          </div>
        </div>

        <SegmentedControl
          options={CONTENT_TABS}
          value={tab}
          onChange={setTab}
          label="Lesson content"
          mode="tabs"
          idPrefix="concept"
          className="mb-6"
        />

        {/* TAB 1: VIDEO */}
        <div
          id="concept-panel-video"
          role="tabpanel"
          aria-labelledby="concept-tab-video"
          hidden={tab !== "video"}
          className="space-y-5"
        >
          <div>
            <label htmlFor="video-url" className="field-label">
              Video source URL <span className="text-paperDim">(YouTube, Vimeo, or direct .mp4 / .webm)</span>
            </label>
            <input
              id="video-url"
              type="url"
              placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/... or https://.../lesson.mp4"
              value={videoUrl}
              onChange={(event) => setVideoUrl(event.target.value)}
              aria-invalid={invalid.has("videoUrl") || videoCheck.kind === "invalid" || undefined}
              aria-describedby="video-url-feedback"
              className={cn("field-input", (invalid.has("videoUrl") || videoCheck.kind === "invalid") && "invalid")}
            />
            <p
              id="video-url-feedback"
              className={cn(
                "mt-2 text-xs",
                videoCheck.kind === "invalid"
                  ? "text-claySoft"
                  : videoCheck.kind === "empty"
                    ? "text-paperDim"
                    : "text-sageSoft"
              )}
            >
              {videoCheck.kind === "empty" &&
                "Supports YouTube watch/short/embed links, Vimeo links, and direct .mp4/.webm files."}
              {videoCheck.kind === "invalid" && videoCheck.error}
              {(videoCheck.kind === "youtube" || videoCheck.kind === "vimeo" || videoCheck.kind === "direct") &&
                `Valid ${videoCheck.hostLabel} source detected -> ${videoCheck.embedUrl}`}
            </p>
          </div>

          <div>
            <label htmlFor="video-caption" className="field-label">
              Caption & duration <span className="text-paperDim">(optional)</span>
            </label>
            <input
              id="video-caption"
              type="text"
              placeholder="e.g. 9:40, Covers vector decomposition and one worked example"
              value={videoCaption}
              onChange={(event) => setVideoCaption(event.target.value)}
              className="field-input"
            />
          </div>

          <div className="pt-2">
            <p className="mb-2 text-xs font-medium text-inkMuted">Embedded player preview</p>
            <VideoPlayer
              url={videoUrl}
              title={title || "Concept video preview"}
              caption={videoCaption}
              durationLabel={minutes ? `${minutes} min lesson` : undefined}
            />
          </div>
        </div>

        {/* TAB 2: EXPLANATION (STRUCTURED MARKDOWN) */}
        <div
          id="concept-panel-text"
          role="tabpanel"
          aria-labelledby="concept-tab-text"
          hidden={tab !== "text"}
          className="space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="explanation-text" className="field-label mb-0">
              Written explanation (Markdown & LaTeX math)
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => insertSnippet("### Section heading\n\nExplain the physical relationship here.")}
                className="rounded border border-borderSubtle bg-inkRaised px-2.5 py-1 text-2xs text-inkMuted hover:text-brand"
              >
                + Heading
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("> **Key idea:** Summarize the core takeaway in one clear sentence.")}
                className="rounded border border-borderSubtle bg-inkRaised px-2.5 py-1 text-2xs text-inkMuted hover:text-brand"
              >
                + Key idea
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("$$\\sum \\vec{F} = m\\vec{a}$$")}
                className="rounded border border-borderSubtle bg-inkRaised px-2.5 py-1 text-2xs text-inkMuted hover:text-brand"
              >
                + Equation
              </button>
              <button
                type="button"
                onClick={() =>
                  insertSnippet(
                    "| Quantity | Symbol | SI Unit |\n| :--- | :--- | :--- |\n| Force | $F$ | $\\text{N}$ |\n| Acceleration | $a$ | $\\text{m/s}^2$ |"
                  )
                }
                className="rounded border border-borderSubtle bg-inkRaised px-2.5 py-1 text-2xs text-inkMuted hover:text-brand"
              >
                + Table
              </button>
            </div>
          </div>

          <textarea
            id="explanation-text"
            rows={11}
            maxLength={MAX_EXPLANATION_LENGTH}
            placeholder="Write the concept reading using headings (##, ###), key ideas (> ...), equations ($$ ... $$), tables, and lists."
            value={explanation}
            onChange={(event) => setExplanation(event.target.value)}
            className="field-input tabular-nums text-sm leading-relaxed"
          />
          <p className="field-hint flex justify-between gap-4">
            <span>Supports headings, lists, links, tables, images, callouts, and mathematical notation.</span>
            <span>
              {explanation.length} / {MAX_EXPLANATION_LENGTH}
            </span>
          </p>
        </div>

        {/* TAB 3: SUPPORTING PDF RESOURCES */}
        <div
          id="concept-panel-resources"
          role="tabpanel"
          aria-labelledby="concept-tab-resources"
          hidden={tab !== "resources"}
          className="space-y-4"
        >
          <p className="text-xs text-paperDim">
            Attach verified PDF reference sheets from the Nutshell Resource Library to this concept. (Note: In demo mode
            without a cloud storage bucket, select from the verified curriculum PDFs below rather than uploading
            ephemeral local files.)
          </p>
          {subjectResources.length === 0 ? (
            <p className="rounded-lg border border-borderSubtle bg-inkDark p-4 text-caption text-paperDim">
              No PDF resources are catalogued for {subjectName} yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {subjectResources.map((res) => {
                const checked = selectedResources.some((r) => r.id === res.id);
                return (
                  <li key={res.id}>
                    <label
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors",
                        checked ? "border-brand/60 bg-brand/10" : "border-borderSubtle bg-inkDark hover:bg-inkRaised"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleResource(res)}
                        className="mt-1 h-4 w-4 accent-brand"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">{res.title}</p>
                        <p className="mt-0.5 text-xs text-paperDim">{res.description}</p>
                        <p className="mt-1 text-2xs text-brandSoft">
                          {res.lo}, {res.url}
                        </p>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* TAB 4: PRACTICE QUIZ */}
        <div
          id="concept-panel-quiz"
          role="tabpanel"
          aria-labelledby="concept-tab-quiz"
          hidden={tab !== "quiz"}
          className="space-y-5"
        >
          <p className="text-xs text-paperDim">
            {editingId !== null
              ? "Editing a question. Change it below, then press Update question."
              : "Write a question, mark the correct answer, then press Add question."}
          </p>
          <div>
            <label htmlFor="quiz-question" className="field-label">
              Question
            </label>
            <textarea
              id="quiz-question"
              rows={2}
              placeholder="A practice question for this lesson"
              value={quizQuestion}
              onChange={(event) => setQuizQuestion(event.target.value)}
              className="field-input"
            />
          </div>

                    <div>
            <label htmlFor="quiz-type" className="field-label">
              Question type
            </label>
            <select
              id="quiz-type"
              value={quizType}
              onChange={(event) => {
                setQuizType(event.target.value as QuestionType);
                setQuizError(undefined);
              }}
              className="field-input"
            >
              <option value="multiple_choice">Multiple Choice</option>
              <option value="true_false">True / False</option>
              <option value="numeric">Numerical Answer</option>
              <option value="short_text">Short Text Answer</option>
            </select>
          </div>

          {quizType === "multiple_choice" && (
            <AnswerFields
              name="quiz-correct"
              answers={quizAnswers}
              correctIndex={correctIndex}
              onAnswerChange={updateAnswer}
              onCorrectChange={setCorrectIndex}
              error={quizError}
            />
          )}

          {quizType === "true_false" && (
            <div>
              <label className="field-label">Correct answer</label>
              <div className="flex gap-5">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="quiz-true-false"
                    value="true"
                    checked={quizCorrectAnswer === "true"}
                    onChange={() => setQuizCorrectAnswer("true")}
                  />
                  True
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="quiz-true-false"
                    value="false"
                    checked={quizCorrectAnswer === "false"}
                    onChange={() => setQuizCorrectAnswer("false")}
                  />
                  False
                </label>
              </div>
            </div>
          )}

          {(quizType === "numeric" || quizType === "short_text") && (
            <div>
              <label htmlFor="quiz-correct-answer" className="field-label">
                Correct answer
              </label>
              <input
                id="quiz-correct-answer"
                type="text"
                value={quizCorrectAnswer}
                onChange={(event) => setQuizCorrectAnswer(event.target.value)}
                placeholder={
                  quizType === "numeric"
                    ? "Example: 9.81"
                    : "Enter the expected answer"
                }
                className="field-input"
              />
            </div>
          )}

          {quizType === "numeric" && (
            <div>
              <label htmlFor="quiz-tolerance" className="field-label">
                Accepted numerical tolerance
              </label>
              <input
                id="quiz-tolerance"
                type="number"
                min="0"
                step="any"
                value={quizTolerance}
                onChange={(event) => setQuizTolerance(event.target.value)}
                className="field-input"
              />
              <p className="mt-1 text-xs text-paperDim">
                For example, an answer of 9.8 with a tolerance of 0.1 accepts
                values from 9.7 to 9.9.
              </p>
            </div>
          )}

          {quizError && quizType !== "multiple_choice" && (
            <p role="alert" className="text-xs text-claySoft">
              {quizError}
            </p>
          )}

          <div>
            <label htmlFor="quiz-explanation" className="field-label">
              Explanation <span className="text-paperDim">(optional, shown after the student answers)</span>
            </label>
            <input
              id="quiz-explanation"
              type="text"
              value={quizExplanation}
              onChange={(event) => setQuizExplanation(event.target.value)}
              className="field-input"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={saveQuestion}>
              <Icon name={editingId !== null ? "check" : "plus"} size={3.5} />
              {editingId !== null ? "Update question" : "Add question"}
            </Button>
            {editingId !== null && (
              <Button variant="secondary" size="sm" onClick={resetQuestionFields}>
                Cancel
              </Button>
            )}
          </div>

          <div className="border-t border-borderSubtle pt-5">
            <p className="mb-2 text-xs text-paperDim" aria-live="polite">
              {quiz.length === 0 ? "No questions yet." : `${plural(quiz.length, "question")} in this quiz`}
            </p>
            <ul className="space-y-2">
              {quiz.map((q, index) => (
                <li
                  key={q.localId}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg border bg-inkRaised px-4 py-3",
                    editingId === q.localId ? "border-brand/60" : "border-borderSubtle"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-caption text-ink">{q.prompt}</p>
                    <p className="mt-0.5 truncate text-2xs text-brandSoft">
                      {q.questionType === "true_false"
                        ? `True / False · Correct: ${q.correctAnswer ?? (q.correctKey === "A" ? "True" : "False")}`
                        : q.questionType === "numeric"
                          ? `Numerical · Correct: ${q.correctAnswer}`
                          : q.questionType === "short_text"
                            ? `Short text · Correct: ${q.correctAnswer}`
                            : `Multiple choice · Correct: ${q.options.find((option) => option.key === q.correctKey)?.label}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => startEditing(q)}
                      aria-label={`Edit question ${index + 1}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-paperDim transition-colors hover:text-brand"
                    >
                      <Icon name="pencil" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQuestion(q.localId)}
                      aria-label={`Remove question ${index + 1}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-paperDim transition-colors hover:text-claySoft"
                    >
                      <Icon name="trash" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* TAB 5: UNIFIED STUDENT VIEW PREVIEW */}
        <div
          id="concept-panel-preview"
          role="tabpanel"
          aria-labelledby="concept-tab-preview"
          hidden={tab !== "preview"}
          className="overflow-hidden rounded-xl border border-borderSubtle bg-cream p-6 text-paperInk sm:p-8"
        >
          <p className="mb-2 text-2xs font-semibold text-brand">
            {subjectName}, {lo || "LO"}, Student View Preview
          </p>
          <h3 className="text-2xl font-semibold sm:text-3xl">{title || "Untitled concept"}</h3>
          {summaryText && <p className="mt-2 text-sm text-paperDim">{summaryText}</p>}

          <div className="my-6">
            <VideoPlayer
              url={videoUrl}
              title={title || "Concept video"}
              caption={videoCaption}
              durationLabel={minutes ? `${minutes} min lesson` : undefined}
            />
          </div>

          <MarkdownRenderer
            content={
              explanation ||
              "## Concept reading\n\nWrite your explanation in the **Explanation** tab to preview it here."
            }
          />
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-borderSubtle pt-7">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              Published
            </label>
            <Badge tone={videoUrl.trim() ? "brand" : "neutral"} className={cn(!videoUrl.trim() && "text-paperDim")}>
              Video
            </Badge>
            <Badge
              tone={explanation.trim() ? "brand" : "neutral"}
              className={cn(!explanation.trim() && "text-paperDim")}
            >
              Explanation
            </Badge>
            <Badge tone={quiz.length > 0 ? "brand" : "neutral"} className={cn(quiz.length === 0 && "text-paperDim")}>
              {quiz.length > 0 ? plural(quiz.length, "question") : "No quiz"}
            </Badge>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" size="lg" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="lg" isLoading={isSaving} loadingLabel="Saving…">
              {isEditing ? "Save lesson" : "Publish lesson"}
              <Icon name="arrowRight" size={3.5} />
            </Button>
          </div>
        </div>
      </form>
    </section>
  );
}
