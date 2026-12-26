"use client";

import { useState } from "react";
import Link from "next/link";
import { SubjectCard } from "@/components/subjects/SubjectCard";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Icon } from "@/components/ui/Icon";
import { usePlatformCatalog } from "@/hooks/usePlatformCatalog";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * AppPreview — Interactive Studio Desk Showcase.
 * Replaces the generic 3-column SaaS pricing-card pattern with an interactive
 * Editorial Swiss Lab workspace canvas featuring a live Angular Momentum lab slider,
 * live curriculum map, and timed exam studio preview.
 */

type DeskTab = "notebook" | "curriculum" | "exams";

const TABS: { id: DeskTab; num: string; label: string; path: string }[] = [
  { id: "notebook", num: "01", label: "Concept Notebook", path: "subjects/physics/lo-1-2" },
  { id: "curriculum", num: "02", label: "Curriculum Map", path: "subjects" },
  { id: "exams", num: "03", label: "Exam Studio", path: "assessments/ph-1-2" },
];

export function AppPreview() {
  const { subjects, metrics, previewObjective } = usePlatformCatalog();
  const [tab, setTab] = useState<DeskTab>("notebook");
  const [inertia, setInertia] = useState<number>(1.0); // kg·m², L = 12 kg·m²/s
  const [showSolution, setShowSolution] = useState(false);

  const angularMomentum = 12;
  const omega = +(angularMomentum / inertia).toFixed(1);
  const previewSubjects = subjects.slice(0, 6);

  return (
    <section
      id="preview"
      aria-labelledby="app-preview-title"
      className="border-t border-borderSubtle bg-paper py-24 sm:py-28"
    >
      <div className="mx-auto max-w-page px-5 sm:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-brand">
              Inside Nutshell
            </p>
            <h2
              id="app-preview-title"
              className="mt-2 font-serif text-headline font-semibold tracking-tight text-ink"
            >
              Built like a{" "}
              <span className="italic font-normal text-brand">real study desk.</span>
            </h2>
            <p className="mt-3 text-body text-inkMuted">
              Explore how lectures, derivations, canonical objectives, and timed assessments sit
              together in one calm workspace.
            </p>
          </div>

          {/* Minimal Editorial Tab Switcher */}
          <div
            role="tablist"
            aria-label="Workspace preview modes"
            className="inline-flex flex-wrap gap-1 rounded-xl border border-borderSubtle bg-surface p-1.5 shadow-xs"
          >
            {TABS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150",
                    active
                      ? "bg-ink text-white"
                      : "text-inkMuted hover:bg-blush hover:text-ink"
                  )}
                >
                  <span className="mr-1.5 font-mono text-2xs opacity-70">{item.num}</span>
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Interactive Studio Workspace Canvas */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-borderSubtle bg-surface shadow-card">
          {/* Minimal Browser Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderSubtle bg-blush/50 px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-brand/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-ochreSoft/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-sage/70" />
            </div>
            <div className="rounded-md border border-borderSubtle bg-surface px-3 py-1 font-mono text-2xs text-paperDim">
              nutshell.edu.eg/{TABS.find((t) => t.id === tab)?.path}
            </div>
            <span className="text-2xs font-medium text-paperDim tabular-nums">
              {metrics.totalSubjects} subjects · <AnimatedNumber value={metrics.totalObjectives} suffix=" LOs" duration={1300} />
            </span>
          </div>

          {/* TAB 1: Interactive Concept Notebook with Live Physics Slider */}
          {tab === "notebook" && (
            <div key="notebook" className="panel-enter grid lg:grid-cols-12">
              {/* Left Sidebar */}
              <aside className="border-b border-borderSubtle bg-paper/60 p-6 lg:col-span-4 lg:border-r lg:border-b-0">
                <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">
                  Physics · Grade 11
                </p>
                <h3 className="mt-1 font-serif text-lg font-semibold text-ink">
                  Rotational Mechanics
                </h3>
                <ul className="mt-4 space-y-1.5 text-caption">
                  {[
                    { code: "LO 1.1", title: "Torque & Lever Arm", done: true },
                    { code: "LO 1.2", title: "Angular Momentum Conservation", active: true },
                    { code: "LO 1.3", title: "Rotational Kinetic Energy", done: false },
                    { code: "LO 1.4", title: "Rolling Without Slipping", done: false },
                  ].map((item) => (
                    <li
                      key={item.code}
                      className={cn(
                        "flex items-center justify-between rounded-lg px-3 py-2",
                        item.active
                          ? "border border-brand/30 bg-surface font-medium text-ink shadow-xs"
                          : "text-inkMuted"
                      )}
                    >
                      <span>
                        <span className="mr-2 font-mono text-2xs text-brand">{item.code}</span>
                        {item.title}
                      </span>
                      {item.done && <Icon name="check" size={3.5} className="text-sage" />}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 rounded-xl border border-borderSubtle bg-surface p-4">
                  <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-paperDim">
                    Attached Reference
                  </p>
                  <p className="mt-1 text-xs font-medium text-ink">
                    Rotational Dynamics Formula Sheet.pdf
                  </p>
                  <Link
                    href={`${ROUTES.subjects}/physics`}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                  >
                    <span>Open full Physics lesson</span>
                    <Icon name="arrowRight" size={3.5} />
                  </Link>
                </div>
              </aside>

              {/* Right Interactive Derivation & Slider */}
              <div className="bg-swiss-grid-sm p-6 sm:p-8 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-sageBg px-2.5 py-1 text-xs font-medium text-sage">
                    Interactive Lab · Live Parameter
                  </span>
                  <span className="font-mono text-xs text-paperDim">
                    Constant L = {angularMomentum.toFixed(1)} kg·m²/s
                  </span>
                </div>

                <h3 className="mt-4 font-serif text-2xl font-semibold text-ink">
                  Watch angular speed react to inertia
                </h3>
                <p className="mt-2 max-w-xl text-caption leading-relaxed text-inkMuted">
                  Drag the rotational inertia slider below. Because net external torque is zero,
                  halving <span className="font-serif italic text-ink">I</span> immediately doubles{" "}
                  <span className="font-serif italic text-ink">ω</span>.
                </p>

                {/* Live Interactive Readout Box */}
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-borderSubtle bg-surface p-4">
                    <span className="text-2xs uppercase tracking-[0.12em] text-paperDim">
                      Inertia (I)
                    </span>
                    <p className="mt-1 font-serif text-2xl font-semibold text-ink tabular-nums">
                      {inertia.toFixed(2)}{" "}
                      <span className="font-sans text-xs font-normal text-paperDim">kg·m²</span>
                    </p>
                  </div>
                  <div className="rounded-xl border border-brand/40 bg-surface p-4">
                    <span className="text-2xs uppercase tracking-[0.12em] text-brand">
                      Angular Speed (ω)
                    </span>
                    <p className="mt-1 font-serif text-2xl font-semibold text-brand tabular-nums">
                      {omega.toFixed(1)}{" "}
                      <span className="font-sans text-xs font-normal text-paperDim">rad/s</span>
                    </p>
                  </div>
                  <div className="rounded-xl border border-borderSubtle bg-surface p-4">
                    <span className="text-2xs uppercase tracking-[0.12em] text-paperDim">
                      Momentum (L = Iω)
                    </span>
                    <p className="mt-1 font-serif text-2xl font-semibold text-sage tabular-nums">
                      {angularMomentum.toFixed(1)}{" "}
                      <span className="font-sans text-xs font-normal text-paperDim">kg·m²/s</span>
                    </p>
                  </div>
                </div>

                {/* Slider Control */}
                <div className="mt-6 rounded-xl border border-borderSubtle bg-surface p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-ink">
                    <label htmlFor="inertia-slider">Adjust rotational inertia I</label>
                    <span className="font-mono text-brand">I = {inertia.toFixed(2)} kg·m²</span>
                  </div>
                  <input
                    id="inertia-slider"
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.05}
                    value={inertia}
                    onChange={(e) => setInertia(Number(e.target.value))}
                    className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-blush accent-[#8A1F18]"
                  />
                  <div className="mt-2 flex justify-between font-mono text-2xs text-paperDim">
                    <span>0.50 (Arms pulled in → Fast)</span>
                    <span>2.00 (Arms wide → Slow)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Live Curriculum Map */}
          {tab === "curriculum" && (
            <div key="curriculum" className="panel-enter bg-paper/40 p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-borderSubtle pb-5">
                <div>
                  <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">
                    Live Catalog
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-ink">
                    Every Grade 10 &amp; 11 STEM subject in one index
                  </h3>
                </div>
                <Link
                  href={ROUTES.dashboard}
                  className="btn-swiss-primary rounded-lg px-4 py-2 text-xs font-medium"
                >
                  Open student dashboard →
                </Link>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {previewSubjects.map((s, idx) => (
                  <SubjectCard key={s.name} subject={s} index={idx} />
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Timed Exam Studio */}
          {tab === "exams" && (
            <div key="exams" className="panel-enter bg-swiss-grid-sm p-6 sm:p-8">
              <div className="mx-auto max-w-2xl rounded-xl border border-borderSubtle bg-surface p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderSubtle pb-4">
                  <div>
                    <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-brand">
                      Timed Assessment Preview
                    </span>
                    <h3 className="mt-0.5 font-serif text-xl font-semibold text-ink">
                      {previewObjective.assessment.title}
                    </h3>
                  </div>
                  <span className="rounded-md border border-borderSubtle bg-paper px-3 py-1 font-mono text-xs font-semibold text-ink">
                    24:00 remaining
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-ink">
                  A uniform solid disk of rotational inertia I₀ spins freely at ω₀ = 6.0 rad/s. A
                  second identical disk drops concentrically onto it without external torque. What
                  is the final angular speed?
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowSolution((v) => !v)}
                    className="btn-swiss-outline rounded-lg px-4 py-2 text-xs font-medium"
                  >
                    {showSolution ? "Hide worked solution" : "Reveal worked solution"}
                  </button>
                  <Link
                    href={`${ROUTES.assessments}/${previewObjective.assessment.id}`}
                    className="btn-swiss-primary rounded-lg px-4 py-2 text-xs font-medium"
                  >
                    Launch real timed quiz →
                  </Link>
                </div>

                {showSolution && (
                  <div className="mt-4 rounded-lg border border-sage/30 bg-sageBg/70 p-4 text-xs leading-relaxed text-ink">
                    <p className="font-semibold text-sage">Worked Explanation</p>
                    <p className="mt-1">
                      By conservation of angular momentum: I₀·ω₀ = (I₀ + I₀)·ω_f ⇒ ω_f = ω₀ / 2 ={" "}
                      <strong>3.0 rad/s</strong>.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Clean Architectural 3-Column Hairline Ledger (Zero SaaS Pricing Cards) */}
        <div className="mt-10 grid divide-y divide-borderSubtle border-t border-b border-borderSubtle sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-5 sm:pr-6">
            <p className="font-serif text-2xl font-semibold text-ink tabular-nums">
              <AnimatedNumber value={metrics.avgConceptMinutes} prefix="~" suffix=" min" duration={1200} />
            </p>
            <p className="mt-1 text-caption text-inkMuted">
              Focused concept lessons with structured derivations and downloadable PDF sheets.
            </p>
            <Link
              href={`${ROUTES.subjects}/physics`}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              Open Physics lesson <Icon name="arrowRight" size={3.5} />
            </Link>
          </div>

          <div className="py-5 sm:px-6">
            <p className="font-serif text-2xl font-semibold text-ink tabular-nums">
              <AnimatedNumber value={metrics.totalObjectives} suffix=" LOs" duration={1300} />
            </p>
            <p className="mt-1 text-caption text-inkMuted">
              Canonical Egyptian STEM objectives organized across {metrics.totalSubjects} subjects
              and weekly study streaks.
            </p>
            <Link
              href={ROUTES.dashboard}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              Open student dashboard <Icon name="arrowRight" size={3.5} />
            </Link>
          </div>

          <div className="py-5 sm:pl-6">
            <p className="font-serif text-2xl font-semibold text-ink tabular-nums">
              <AnimatedNumber value={metrics.totalQuestions} suffix="+ items" duration={1400} />
            </p>
            <p className="mt-1 text-caption text-inkMuted">
              Verified objective quizzes and comprehensive exams with instant step-by-step grading.
            </p>
            <Link
              href={`${ROUTES.assessments}/${previewObjective.assessment.id}`}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              Try objective quiz <Icon name="arrowRight" size={3.5} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
