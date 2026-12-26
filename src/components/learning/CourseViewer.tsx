"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SubjectDiagram } from "@/components/subjects/SubjectDiagram";
import Link from "next/link";
import { openCommandPalette } from "@/components/layout/CommandPalette";
import { ConceptNavList } from "@/components/learning/ConceptNavList";
import { MarkdownRenderer } from "@/components/learning/MarkdownRenderer";
import { VideoPlayer } from "@/components/learning/VideoPlayer";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Drawer } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Toast } from "@/components/ui/Toast";
import { useToast } from "@/hooks/useToast";
import { apiRequest } from "@/lib/api";
import { findExam, getExamQuestions } from "@/lib/mock/assessments";
import type { Course } from "@/lib/mock/courses";
import { CURRENT_USER } from "@/lib/mock/user";
import {
  structuredReadingToMarkdown,
  type ConceptResource,
  type LearningOutcomeRecord,
} from "@/lib/models";
import { assessmentHref, ROUTES } from "@/lib/routes";
import { getSubjectAsset } from "@/lib/subjectAssets";
import { cn } from "@/lib/utils";

interface CourseViewerProps {
  subjectName: string;
  subjectSlug: string;
  course: Course & {
    allObjectives?: LearningOutcomeRecord[];
    concepts: (Course["concepts"][number] & {
      videoUrl?: string;
      videoCaption?: string;
      explanation?: string;
      resources?: ConceptResource[];
    })[];
  };
  onSelectObjective?: (loCode: string) => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Full-screen lesson view: learning path on the left, one concept at a time on the right. */
export function CourseViewer({ subjectName, subjectSlug, course, onSelectObjective }: CourseViewerProps) {
  const { concepts } = course;
  const lastIndex = Math.max(0, concepts.length - 1);

  // Open on the first concept the student has not finished.
  const [current, setCurrent] = useState(() =>
    Math.max(
      0,
      concepts.findIndex((c) => !course.completedByDefault.includes(c.id))
    )
  );
  const [completed, setCompleted] = useState<ReadonlySet<string>>(() => new Set(course.completedByDefault));
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoCaption, setVideoCaption] = useState("");
  const [savingCompletion, setSavingCompletion] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [previewResource, setPreviewResource] = useState<ConceptResource | null>(null);
  const { toast, showToast } = useToast();
  const mainRef = useRef<HTMLElement>(null);

  const safeIndex = Math.min(current, lastIndex);
  const concept = concepts[safeIndex] ?? concepts[0];
  const isDone = concept ? completed.has(concept.id) : false;

  useEffect(() => {
    setCompleted(new Set(course.completedByDefault));
    setCurrent(
      Math.max(
        0,
        concepts.findIndex((c) => !course.completedByDefault.includes(c.id))
      )
    );
  }, [course.objectiveCode, course.completedByDefault, concepts]);

  useEffect(() => {
    if (!concept) return;
    if (concept.videoUrl) {
      setVideoUrl(concept.videoUrl);
      setVideoCaption(concept.videoCaption ?? concept.videoLength ?? "");
      return;
    }
    setVideoUrl("");
    setVideoCaption("");
    apiRequest<{ url: string; durationSeconds: number }>(`/concepts/${concept.id}/video`)
      .then((video) => {
        setVideoUrl(video.url);
        setVideoCaption(video.url ? (concept.videoCaption ?? concept.videoLength ?? "") : "");
      })
      .catch(() => {
        setVideoUrl("");
        setVideoCaption("");
      });
  }, [concept]);

  const completedCount = concepts.filter((c) => completed.has(c.id)).length;
  const progress = concepts.length > 0 ? Math.round((completedCount / concepts.length) * 100) : 0;

  const quiz = course.assessment ? findExam(course.assessment.id) : undefined;
  const quizHref = quiz ? assessmentHref(quiz.id) : undefined;
  const quizQuestions = quiz ? getExamQuestions(quiz.id).length : 0;
  const assessmentLink = course.assessment && quizHref ? { href: quizHref, label: course.assessment.label } : undefined;

  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  function selectConcept(index: number) {
    setCurrent(index);
    closeDrawer();
  }

  async function handleToggleComplete() {
    if (!concept) return;
    const nextCompleted = !isDone;
    setSavingCompletion(true);
    try {
      await apiRequest(`/concepts/${concept.id}/completion`, { method: "PUT", body: { completed: nextCompleted } });
      setCompleted((previous) => {
        const next = new Set(previous);
        if (nextCompleted) next.add(concept.id);
        else next.delete(concept.id);
        return next;
      });
      showToast(
        nextCompleted ? "Concept marked as completed." : "Marked as not completed.",
        nextCompleted ? "success" : "info"
      );
    } catch {
      showToast("Could not save your progress. Please try again.", "error");
    } finally {
      setSavingCompletion(false);
    }
  }

  // Every concept starts at the top of the reading area without jumping the outer window.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
    setReadingProgress(0);
  }, [safeIndex, course.objectiveCode]);

  // Track reading scroll progress inside mainRef
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    function onScroll() {
      if (!el) return;
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 10) {
        setReadingProgress(100);
      } else {
        setReadingProgress(Math.min(100, Math.max(0, Math.round((el.scrollTop / maxScroll) * 100))));
      }
    }
    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, [safeIndex, concept]);

  // N / P or the arrow keys move between concepts, F toggles focus mode, Escape leaves it.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;

      if (event.key === "Escape") {
        setIsDrawerOpen(false);
        setIsFocusMode(false);
        setPreviewResource(null);
      } else if (event.key === "n" || event.key === "ArrowRight") {
        setCurrent((index) => Math.min(lastIndex, index + 1));
      } else if (event.key === "p" || event.key === "ArrowLeft") {
        setCurrent((index) => Math.max(0, index - 1));
      } else if (event.key === "f") {
        setIsFocusMode((on) => !on);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lastIndex]);

  if (!concept) return null;

  const markdownContent = concept.explanation || structuredReadingToMarkdown(concept.reading);
  const subjectAsset = getSubjectAsset(subjectSlug);
  const conceptResources = concept.resources ?? [];

  const navList = (
    <ConceptNavList
      objective={{ code: course.objectiveCode, title: course.objectiveTitle }}
      allObjectives={course.allObjectives}
      onSelectObjective={onSelectObjective}
      concepts={concepts}
      current={safeIndex}
      completed={completed}
      onSelect={selectConcept}
      assessment={assessmentLink}
    />
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-inkDark text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {!isFocusMode && (
        <header className="relative z-30 flex h-nav shrink-0 items-center justify-between border-b border-borderSubtle bg-inkDark px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open learning path"
              aria-expanded={isDrawerOpen}
              onClick={() => setIsDrawerOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-borderSubtle text-inkMuted transition-colors hover:border-borderSubtle hover:text-brand lg:hidden"
            >
              <Icon name="menu" />
            </button>
            <Logo href={ROUTES.dashboard} variant="light" wordmarkClassName="hidden text-2xl sm:inline" />
            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="flex items-center gap-2 text-caption">
                <li className="hidden sm:block">
                  <Link href={ROUTES.subjects} className="text-paperDim transition-colors hover:text-brand">
                    Subjects
                  </Link>
                </li>
                <li aria-hidden="true" className="hidden text-paperDim sm:block">
                  /
                </li>
                <li className="truncate text-ink">{subjectName}</li>
                <li aria-hidden="true" className="hidden text-paperDim md:block">
                  /
                </li>
                <li className="hidden truncate text-brandSoft md:block" aria-current="page">
                  {course.objectiveCode}
                </li>
              </ol>
            </nav>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden w-40 sm:block">
              <div className="mb-1.5 flex items-center justify-between text-2xs tabular-nums text-paperDim">
                <span>Objective</span>
                <span>{progress}%</span>
              </div>
              <ProgressBar value={progress} label={`${subjectName} progress`} size="sm" />
            </div>
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Quick search (Command+K)"
              className="hidden items-center gap-1.5 rounded-lg border border-borderSubtle bg-inkRaised px-2.5 py-1.5 text-xs text-inkMuted transition-colors hover:border-brand/40 hover:text-brand md:inline-flex"
            >
              <Icon name="search" size={3.5} className="text-brandSoft" />
              <kbd className="text-2xs text-paperDim">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setIsFocusMode(true)}
              className="hidden items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-paperDim transition-colors hover:bg-inkRaised hover:text-brand sm:inline-flex"
            >
              <Icon name="expand" size={3.5} />
              <span>Focus</span>
              <kbd className="rounded border border-borderSubtle px-1 text-2xs text-paperDim">F</kbd>
            </button>
            <Link
              href={ROUTES.profile}
              aria-label="Your profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-sm font-semibold text-inkDark"
            >
              {CURRENT_USER.initials}
            </Link>
          </div>
        </header>
      )}

      <div className="flex min-h-0 flex-1">
        {!isFocusMode && (
          <aside
            className="hidden w-72 shrink-0 overflow-y-auto border-r border-borderSubtle bg-inkDark px-6 py-7 lg:block"
            aria-label="Learning path"
          >
            <p className="mb-3 text-2xs font-semibold text-brandSoft">{subjectName}</p>
            {navList}
          </aside>
        )}

        <main id="main-content" ref={mainRef} className="relative min-w-0 flex-1 overflow-y-auto bg-cream text-paperInk">
          {/* Thin Reading Progress Bar pinned at the top of the reading container */}
          <div className="sticky top-0 z-20 h-1 w-full bg-paperInk/5" aria-hidden="true">
            <div
              className="h-full bg-brand transition-[width] duration-150"
              style={{ width: `${readingProgress}%` }}
            />
          </div>

          {isFocusMode && (
            <button
              type="button"
              onClick={() => setIsFocusMode(false)}
              className="fixed right-4 top-4 z-30 inline-flex items-center gap-2 rounded-lg border border-paperInk/10 bg-cream px-3 py-1.5 text-xs text-paperInk shadow-card transition-colors hover:border-brand"
            >
              <Icon name="close" size={3.5} />
              Exit focus mode (Esc)
            </button>
          )}

          <div className="mx-auto max-w-page px-5 pb-24 pt-8 sm:px-8 sm:pt-10 lg:px-12">
            <section key={concept.id} className="concept-anim mb-9">
              <div className="mb-4 flex flex-wrap items-center gap-2 text-2xs font-semibold tabular-nums text-brand">
                <span>{subjectName}</span>
                <span aria-hidden="true">·</span>
                <span>{course.objectiveCode}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Concept {pad(safeIndex + 1)} of {pad(concepts.length)}
                </span>
                {isDone && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-sage">Completed</span>
                  </>
                )}
              </div>
              <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                  <h1 className="font-serif text-headline font-semibold">{concept.title}</h1>
                  <p className="mt-4 max-w-2xl text-base leading-7 text-paperDim sm:text-lg">{concept.summary}</p>
                </div>
                <p className="text-2xs tabular-nums text-paperDim lg:text-right">{concept.minutes} min lesson</p>
              </div>
            </section>

            {/* Mandatory Reusable Video Player */}
            <section className="mb-10 max-w-4xl" aria-label="Concept video">
              <VideoPlayer
                url={videoUrl || concept.videoUrl}
                title={concept.title}
                caption={videoCaption || concept.videoCaption}
                durationLabel={concept.videoLength ? `${concept.videoLength} video` : undefined}
              />
            </section>

            {/* Structured Academic Reading + Scientific Diagram */}
            <div className="grid gap-10 xl:grid-cols-[1fr_320px]">
              <article aria-label="Concept reading">
                <p className="mb-3 text-2xs font-semibold tracking-normal text-paperDim">
                  Structured Concept Reading
                </p>
                <MarkdownRenderer content={markdownContent} />
              </article>

              {/* Subject Visual Diagram & Supporting PDF Resources */}
              <aside className="space-y-6" aria-label="Diagrams and supporting resources">
                <figure className="overflow-hidden rounded-xl border border-borderSubtle bg-surface p-4 text-ink shadow-card">
                  <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-lg">
                    <SubjectDiagram subject={subjectName} />
                  </div>
                  <figcaption className="mt-3 text-xs leading-relaxed text-inkMuted">
                    <strong className="block font-semibold text-ink">{subjectAsset.accentLabel}</strong>
                    {subjectAsset.motif}
                  </figcaption>
                </figure>

                {conceptResources.length > 0 && (
                  <div className="rounded-xl border border-paperInk/10 bg-creamDeep p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-paperInk">Supporting PDF resources</h2>
                      <Link
                        href={ROUTES.resources}
                        className="text-2xs font-medium text-brandHover hover:underline"
                      >
                        All resources
                      </Link>
                    </div>
                    <ul className="space-y-3">
                      {conceptResources.map((res) => (
                        <li
                          key={res.id}
                          className="rounded-lg border border-paperInk/10 bg-surface p-3.5 text-paperInk"
                        >
                          <div className="flex items-start gap-2.5">
                            <Icon name="document" size={4} className="mt-0.5 text-brand" />
                            <div className="min-w-0 flex-1">
                              <p className="text-caption font-semibold leading-snug">{res.title}</p>
                              <p className="mt-1 text-2xs text-paperDim">{res.description}</p>
                              <div className="mt-3 flex flex-wrap items-center gap-3 text-2xs font-medium">
                                <button
                                  type="button"
                                  onClick={() => setPreviewResource(res)}
                                  className="inline-flex items-center gap-1 text-brandHover hover:underline"
                                >
                                  <Icon name="eye" size={3.5} />
                                  Preview
                                </button>
                                <a
                                  href={res.url}
                                  download
                                  className="inline-flex items-center gap-1 text-paperInk hover:text-brand"
                                >
                                  <Icon name="download" size={3.5} />
                                  Download PDF
                                </a>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </aside>
            </div>

            {quiz && quizHref && (
              <section className="mt-12 max-w-3xl border-t border-paperInk/10 pt-8" aria-label="Practice">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="mb-2 text-2xs font-semibold text-brand">Practice</p>
                    <h2 className="text-2xl font-semibold">Check your understanding</h2>
                    <p className="mt-1 text-caption tabular-nums text-paperDim">
                      {quiz.title}, {quizQuestions} questions, {quiz.minutes} min
                    </p>
                  </div>
                  <ButtonLink href={quizHref} variant="primary" className="shrink-0">
                    Start {course.assessment?.label.toLowerCase()}
                    <Icon name="arrowRight" />
                  </ButtonLink>
                </div>
              </section>
            )}

            <section className="mt-10 max-w-3xl border-t border-paperInk/10 pt-7" aria-label="Progress">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-2xs text-paperDim" aria-live="polite">
                    {isDone ? "Completed" : "Not completed yet"}
                  </p>
                  <p className="mt-1 text-xl font-semibold">Ready to move on?</p>
                </div>
                <Button
                  variant="outline"
                  onClick={handleToggleComplete}
                  disabled={savingCompletion}
                  aria-pressed={isDone}
                  className={cn(isDone && "border-sage text-sage hover:border-sage")}
                >
                  {isDone && <Icon name="check" />}
                  {isDone ? "Completed" : "Mark as complete"}
                </Button>
              </div>
            </section>

            <nav
              className="mt-12 flex max-w-3xl items-center justify-between gap-4 border-t border-paperInk/10 pt-7"
              aria-label="Concept navigation"
            >
              <button
                type="button"
                onClick={() => setCurrent(safeIndex - 1)}
                disabled={safeIndex === 0}
                className="group text-left disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span className="block text-2xs text-paperDim">← Previous (P)</span>
                <span className="block text-lg font-semibold transition-colors group-hover:text-brand">
                  {safeIndex > 0 ? concepts[safeIndex - 1].title : "Start of objective"}
                </span>
              </button>

              {safeIndex < lastIndex ? (
                <button type="button" onClick={() => setCurrent(safeIndex + 1)} className="group text-right">
                  <span className="block text-2xs text-paperDim">Next concept (N)</span>
                  <span className="block text-lg font-semibold transition-colors group-hover:text-brand">
                    {concepts[safeIndex + 1].title}
                  </span>
                </button>
              ) : (
                quizHref && (
                  <Link href={quizHref} className="group text-right">
                    <span className="block text-2xs text-paperDim">Up next</span>
                    <span className="block text-lg font-semibold transition-colors group-hover:text-brand">
                      {course.assessment?.label}
                    </span>
                  </Link>
                )
              )}
            </nav>
          </div>
        </main>
      </div>

      {previewResource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewResource.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewResource(null);
          }}
        >
          <div className="flex h-[82vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-borderSubtle bg-panel text-ink shadow-pop">
            <div className="flex items-center justify-between border-b border-borderSubtle px-5 py-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{previewResource.title}</p>
                <p className="text-2xs text-paperDim">
                  {previewResource.subject}, {previewResource.lo}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewResource.url}
                  download
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brandHover"
                >
                  <Icon name="download" size={3.5} />
                  Download
                </a>
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={() => setPreviewResource(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-paperDim hover:bg-inkRaised hover:text-brand"
                >
                  <Icon name="close" />
                </button>
              </div>
            </div>
            <iframe
              src={previewResource.url}
              title={previewResource.title}
              className="h-full w-full flex-1 border-0 bg-white"
            />
          </div>
        </div>
      )}

      <Drawer open={isDrawerOpen} onClose={closeDrawer} label="Learning path">
        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-2xs font-semibold text-brandSoft">{subjectName}</p>
            <button
              type="button"
              aria-label="Close learning path"
              onClick={closeDrawer}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-paperDim transition-colors hover:bg-inkRaised hover:text-brand"
            >
              <Icon name="close" />
            </button>
          </div>
          {navList}
        </div>
      </Drawer>

      <Toast message={toast.message} visible={toast.visible} variant={toast.variant} />
    </div>
  );
}
