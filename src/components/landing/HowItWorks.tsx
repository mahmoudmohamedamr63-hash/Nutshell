"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { usePlatformCatalog } from "@/hooks/usePlatformCatalog";
import { clamp, pinProgress, range } from "@/lib/math";
import { ROUTES } from "@/lib/routes";
import { onFrame } from "@/lib/scroll";
import { cn } from "@/lib/utils";

/**
 * HowItWorks — Editorial Swiss Lab 4-Step Study Blueprint.
 * Replaces muddy SVG medallions with a crisp architectural timeline on the left
 * paired with a live, state-transitioning laboratory preview window on the right.
 */

const SECTION_VH = 220;

const PREVIEW_SUBJECTS = [
  { name: "Physics", code: "PH", units: "4 units", active: true },
  { name: "Mathematics", code: "MA", units: "4 units", active: true },
  { name: "Chemistry", code: "CH", units: "3 units", active: true },
  { name: "Biology", code: "BI", units: "3 units", active: true },
  { name: "Mechanics", code: "ME", units: "3 units", active: false },
  { name: "Geology", code: "GE", units: "2 units", active: false },
];

const PREVIEW_LOS = [
  { code: "PH.1.01", title: "Vectors, Scalars & Reference Frames", status: "done" },
  { code: "PH.1.02", title: "Newton's Laws & Rotational Equilibrium", status: "active" },
  { code: "PH.1.03", title: "Work, Kinetic Energy & Conservative Forces", status: "next" },
  { code: "PH.1.04", title: "Linear & Angular Momentum Conservation", status: "next" },
];

export function HowItWorks() {
  const rootRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [manualLock, setManualLock] = useState(false);

  const { metrics, previewObjective } = usePlatformCatalog();

  const steps = useMemo(
    () => [
      {
        num: "01",
        tag: "Subject",
        metric: `${metrics.totalSubjects} subjects · ${metrics.totalUnits} units`,
        title: "Choose your subject",
        body: `Start from any Grade 10 or 11 STEM course (${metrics.publishedSubjects} open today with full interactive lessons).`,
        href: ROUTES.subjects,
        cta: "Browse subjects",
      },
      {
        num: "02",
        tag: "Objective",
        metric: `${metrics.totalObjectives} canonical objectives`,
        title: "Follow canonical objectives",
        body: `Every unit maps cleanly into numbered Learning Objectives (like ${previewObjective.code} in ${previewObjective.subject}) so nothing gets missed.`,
        href: `${ROUTES.subjects}/physics`,
        cta: "View Physics objectives",
      },
      {
        num: "03",
        tag: "Concept",
        metric: `${metrics.totalConcepts.toLocaleString("en-US")} concepts · ~${metrics.avgConceptMinutes} min each`,
        title: "Watch, read, and derive",
        body: `Focused concept breakdowns paired with step-by-step derivations, diagrams, and ${metrics.totalResources} downloadable PDF sheets.`,
        href: `${ROUTES.subjects}/physics`,
        cta: "Open sample concept",
      },
      {
        num: "04",
        tag: "Mastery",
        metric: `${metrics.totalAssessments} exams · ${metrics.totalQuestions} questions`,
        title: "Verify under exam conditions",
        body: "Timed objective quizzes and comprehensive exams with instant grading and full worked solutions.",
        href: `${ROUTES.assessments}/${previewObjective.assessment.id}`,
        cta: "Try objective quiz",
      },
    ],
    [metrics, previewObjective]
  );

  useEffect(() => {
    let current = 0;
    let smoothU = -1;
    let lastTime = 0;
    return onFrame((time) => {
      const root = rootRef.current;
      if (!root || window.innerWidth < 1024) return;
      const { p, rect, vh } = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;

      const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0.016;
      lastTime = time;
      const u = range(p, 0.06, 0.92);
      const alpha = 1 - Math.exp(-dt * 7.5);
      smoothU = smoothU < 0 ? u : smoothU + (u - smoothU) * alpha;
      if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleY(${clamp(smoothU)})`;
      }

      if (!manualLock) {
        const idx = clamp(Math.floor(u * 3.99), 0, 3);
        if (idx !== current) {
          current = idx;
          setActiveStep(idx);
        }
      }
    });
  }, [manualLock]);

  const handleSelectStep = (idx: number) => {
    setManualLock(true);
    setActiveStep(idx);
    window.setTimeout(() => setManualLock(false), 1800);
  };

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="border-t border-borderSubtle bg-paper text-ink"
    >
      {/* Desktop pinned scroll runway; mobile naturally stacks */}
      <div
        ref={rootRef}
        className="relative lg:h-[220svh]"
        style={{ ["--section-vh" as string]: `${SECTION_VH}svh` }}
      >
        <div className="mx-auto max-w-page px-5 py-20 sm:px-8 lg:sticky lg:top-0 lg:flex lg:h-screen-s lg:flex-col lg:justify-center lg:py-12">
          {/* Header row */}
          <div className="flex flex-col gap-4 border-b border-borderSubtle pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-brand">
                How It Works
              </p>
              <h2
                id="how-title"
                className="mt-2 font-serif text-headline font-semibold tracking-tight text-ink"
              >
                From shell to{" "}
                <span className="italic font-normal text-brand">core mastery.</span>
              </h2>
            </div>

            {/* Clean interactive 4-step index pills */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-borderSubtle bg-surface p-1">
              {steps.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => handleSelectStep(idx)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150",
                    activeStep === idx
                      ? "bg-brand text-white"
                      : "text-inkMuted hover:bg-blush hover:text-ink"
                  )}
                >
                  <span className="mr-1 opacity-75">{s.num}</span>
                  {s.tag}
                </button>
              ))}
            </div>
          </div>

          {/* Main 12-col split: Left vertical timeline + Right live preview window */}
          <div className="mt-8 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left: Crisp Architectural Timeline */}
            <div className="relative lg:col-span-5">
              {/* Vertical track line */}
              <div
                aria-hidden="true"
                className="absolute top-4 bottom-4 left-[15px] hidden w-[2px] bg-borderSubtle lg:block"
              >
                <div
                  ref={railFillRef}
                  className="h-full w-full origin-top bg-brand will-change-transform"
                  style={{ transform: "scaleY(0.15)" }}
                />
              </div>

              <ol className="space-y-2.5">
                {steps.map((s, idx) => {
                  const isActive = activeStep === idx;
                  return (
                    <li key={s.num} className="relative lg:pl-10">
                      {/* Node dot */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-5 left-[9px] hidden h-3.5 w-3.5 rounded-full border-2 transition-all duration-200 lg:block",
                          isActive
                            ? "scale-110 border-brand bg-brand shadow-[0_0_0_4px_rgba(138,31,24,0.14)]"
                            : "border-borderSubtle bg-surface"
                        )}
                      />

                      <button
                        type="button"
                        onClick={() => handleSelectStep(idx)}
                        className={cn(
                          "w-full rounded-xl border p-4 text-left transition-all duration-200",
                          isActive
                            ? "border-brand/50 bg-surface shadow-sm"
                            : "border-transparent bg-transparent hover:border-borderSubtle hover:bg-surface/60"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "text-2xs font-semibold uppercase tracking-[0.16em]",
                              isActive ? "text-brand" : "text-paperDim"
                            )}
                          >
                            {s.num} · {s.tag}
                          </span>
                          <span className="text-2xs text-paperDim tabular-nums">{s.metric}</span>
                        </div>
                        <h3 className="mt-1 font-serif text-lg font-semibold text-ink">
                          {s.title}
                        </h3>
                        {isActive && (
                          <div className="mt-2 space-y-2.5">
                            <p className="text-caption leading-relaxed text-inkMuted">{s.body}</p>
                            <Link
                              href={s.href}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                            >
                              <span>{s.cta}</span>
                              <Icon name="arrowRight" size={3.5} />
                            </Link>
                          </div>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Right: Live Swiss Lab Interactive Preview Window */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-borderSubtle bg-surface shadow-card">
                {/* Editorial Window Chrome */}
                <div className="flex items-center justify-between border-b border-borderSubtle bg-blush/60 px-5 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-borderSubtle" />
                    <span className="h-2.5 w-2.5 rounded-full bg-borderSubtle" />
                    <span className="h-2.5 w-2.5 rounded-full bg-borderSubtle" />
                  </div>
                  <span className="font-mono text-2xs text-paperDim">
                    {activeStep === 0 && "nutshell.edu.eg/subjects"}
                    {activeStep === 1 && "nutshell.edu.eg/subjects/physics"}
                    {activeStep === 2 && "nutshell.edu.eg/subjects/physics/lo-1-2"}
                    {activeStep === 3 && "nutshell.edu.eg/assessments/ph-1-2"}
                  </span>
                  <span className="rounded bg-surface px-2 py-0.5 text-2xs font-semibold text-brand">
                    Step {steps[activeStep].num}
                  </span>
                </div>

                {/* Preview Canvas */}
                <div key={activeStep} className="bg-swiss-grid-sm panel-enter min-h-[340px] p-6 sm:p-8">
                  {/* STEP 01: Subject Directory Grid */}
                  {activeStep === 0 && (
                    <div className="space-y-4">
                      <div className="flex items-baseline justify-between">
                        <h4 className="font-serif text-xl font-semibold text-ink">
                          Grade 10 &amp; 11 STEM Track
                        </h4>
                        <span className="text-xs text-paperDim">
                          {metrics.publishedSubjects} open now
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {PREVIEW_SUBJECTS.map((subj) => (
                          <div
                            key={subj.code}
                            className={cn(
                              "rounded-xl border bg-surface p-3.5 transition-colors",
                              subj.active
                                ? "border-borderSubtle hover:border-brand"
                                : "border-borderSubtle/70 opacity-75"
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-2xs font-semibold text-brand">
                                {subj.code}
                              </span>
                              <span
                                className={cn(
                                  "h-2 w-2 rounded-full",
                                  subj.active ? "bg-sage" : "bg-borderSubtle"
                                )}
                              />
                            </div>
                            <p className="mt-3 font-serif text-base font-semibold text-ink">
                              {subj.name}
                            </p>
                            <p className="mt-0.5 text-2xs text-paperDim">{subj.units}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STEP 02: Canonical Learning Objectives Tree */}
                  {activeStep === 1 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-brand">
                            Unit 01 · Classical Mechanics
                          </span>
                          <h4 className="mt-0.5 font-serif text-xl font-semibold text-ink">
                            Canonical Learning Objectives
                          </h4>
                        </div>
                        <span className="rounded-md bg-sageBg px-2.5 py-1 text-xs font-medium text-sage">
                          4 LOs mapped
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {PREVIEW_LOS.map((lo) => (
                          <div
                            key={lo.code}
                            className={cn(
                              "flex items-center justify-between gap-3 rounded-xl border bg-surface px-4 py-3",
                              lo.status === "active"
                                ? "border-brand shadow-xs"
                                : "border-borderSubtle"
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={cn(
                                  "rounded px-2 py-0.5 font-mono text-2xs font-semibold",
                                  lo.status === "done"
                                    ? "bg-sageBg text-sage"
                                    : lo.status === "active"
                                      ? "bg-brand text-white"
                                      : "bg-blush text-inkMuted"
                                )}
                              >
                                {lo.code}
                              </span>
                              <span className="text-sm font-medium text-ink">{lo.title}</span>
                            </div>
                            <span className="text-2xs font-medium text-paperDim">
                              {lo.status === "done"
                                ? "Mastered"
                                : lo.status === "active"
                                  ? "In progress"
                                  : "Up next"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STEP 03: Editorial Concept Reader */}
                  {activeStep === 2 && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded bg-blush px-2.5 py-1 font-mono text-2xs font-semibold text-brand">
                          PH.1.02 · Concept 03
                        </span>
                        <span className="text-xs text-paperDim">
                          ~{metrics.avgConceptMinutes} min study · PDF sheet attached
                        </span>
                      </div>
                      <div className="rounded-xl border border-borderSubtle bg-surface p-5">
                        <h4 className="font-serif text-xl font-semibold text-ink">
                          Conservation of Angular Momentum
                        </h4>
                        <p className="mt-2 text-caption leading-relaxed text-inkMuted">
                          Whenever net external torque on a rigid system vanishes (Στ = 0),
                          angular momentum remains invariant across shape or radius changes.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-borderSubtle bg-paper px-4 py-3">
                          <code className="font-mono text-sm font-semibold text-ink">
                            L = I₁ω₁ = I₂ω₂
                          </code>
                          <span className="inline-flex items-center gap-1.5 text-2xs font-medium text-sage">
                            <Icon name="document" size={3.5} />
                            Formula Sheet (PDF)
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 04: Timed Assessment Verification */}
                  {activeStep === 3 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-brand">
                            Timed Objective Check
                          </span>
                          <h4 className="mt-0.5 font-serif text-xl font-semibold text-ink">
                            Instant Scoring &amp; Worked Proof
                          </h4>
                        </div>
                        <span className="rounded-md bg-sageBg px-3 py-1 font-mono text-sm font-semibold text-sage">
                          92% · 11/12
                        </span>
                      </div>
                      <div className="rounded-xl border border-borderSubtle bg-surface p-5">
                        <div className="flex items-center justify-between text-xs text-paperDim">
                          <span>Question 04 of 12 · Rotational Dynamics</span>
                          <span className="font-medium text-sage">Verified Correct</span>
                        </div>
                        <p className="mt-2.5 text-sm font-medium text-ink">
                          Cutting rotational inertia I in half with zero external torque causes
                          angular speed ω to double.
                        </p>
                        <div className="mt-4 rounded-lg border border-sage/30 bg-sageBg/60 px-4 py-3 text-xs leading-relaxed text-ink">
                          <span className="font-semibold text-sage">Worked step: </span>
                          Since L = Iω is constant, (I/2)·ω₂ = I·ω₁ ⇒ ω₂ = 2ω₁.
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
