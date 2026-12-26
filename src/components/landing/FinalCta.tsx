"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { ForceDiagram } from "@/components/assessments/ForceDiagram";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Badge } from "@/components/ui/Badge";
import { Icon, type IconName } from "@/components/ui/Icon";
import { usePlatformCatalog } from "@/hooks/usePlatformCatalog";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useReveals } from "@/hooks/useReveals";
import { easeOutCubic } from "@/lib/math";
import type { QuestionFigureKey } from "@/lib/models";
import { ROUTES, subjectHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

interface LabSimulation {
  id: QuestionFigureKey;
  subject: string;
  lo: string;
  icon: IconName;
  title: string;
  formula: string;
  summary: string;
  readout: string;
}

const LAB_SIMULATIONS: readonly LabSimulation[] = [
  {
    id: "inclined-plane",
    subject: "Physics",
    lo: "LO 1.2",
    icon: "bolt",
    title: "Inclined Plane Vector Resolution",
    formula: "ΣFₓ = F − mg sin θ − f = maₓ",
    summary:
      "Decompose gravitational weight into slope-parallel (mg sin θ) and normal (N = mg cos θ) components to determine net acceleration.",
    readout: "θ = 26.3°, N = mg cos θ",
  },
  {
    id: "reaction-energy",
    subject: "Chemistry",
    lo: "LO 2.1",
    icon: "flask",
    title: "Catalytic Activation Barrier",
    formula: "k = A, exp(−Eₐ / RT)",
    summary:
      "Compare uncatalyzed transition-state barriers against lower-energy catalytic pathways while ΔH and K_eq remain invariant.",
    readout: "Eₐ,cat < Eₐ, ΔH unchanged",
  },
  {
    id: "riemann-integral",
    subject: "Mathematics",
    lo: "LO 3.4",
    icon: "calculator",
    title: "Definite Integral Net Area",
    formula: "∫₀^π sin(x) dx = [−cos(x)]₀^π = 2",
    summary:
      "Apply the Fundamental Theorem of Calculus to evaluate exact net signed area under continuous trigonometric curves.",
    readout: "Bounds [0, π], Area = 2.00",
  },
  {
    id: "membrane-transport",
    subject: "Biology",
    lo: "LO 1.1",
    icon: "sun",
    title: "Transmembrane Channel Transport",
    formula: "J = −D, (dC / dx)",
    summary:
      "Trace selective ion and polar solute flux across amphipathic phospholipid bilayers via transmembrane protein channels.",
    readout: "ΔG < 0, Passive flux",
  },
] as const;

const CYCLE_MS = 4800;

/**
 * FinalCta — Interactive Animated STEM Laboratory Stage, Scroll-Counting Curriculum Ledger,
 * and Pointer-Reactive Orbital Closing Banner at the end of the Home Page.
 */
export function FinalCta() {
  const ref = useReveals<HTMLElement>();
  const { metrics } = usePlatformCatalog();
  const reducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [cycleProgress, setCycleProgress] = useState(0);
  const [counterProgress, setCounterProgress] = useState(0);

  const statsRef = useRef<HTMLDListElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<SVGGElement>(null);

  // Smooth auto-cycle timer for the interactive diagram showcase
  useEffect(() => {
    if (reducedMotion || !isAutoPlaying) {
      setCycleProgress(100);
      return;
    }

    let rafId = 0;
    let start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / CYCLE_MS) * 100);
      setCycleProgress(pct);

      if (elapsed >= CYCLE_MS) {
        start = now;
        setActiveIndex((prev) => (prev + 1) % LAB_SIMULATIONS.length);
        setCycleProgress(0);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, isAutoPlaying, activeIndex]);

  // Smooth scroll-triggered count-up animation for live curriculum metrics
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;

    if (reducedMotion) {
      setCounterProgress(1);
      return;
    }

    let rafId = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        const start = performance.now();
        const duration = 1350;

        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          setCounterProgress(easeOutCubic(t));
          if (t < 1) {
            rafId = window.requestAnimationFrame(step);
          }
        };
        rafId = window.requestAnimationFrame(step);
      },
      { threshold: 0.25 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  function handleCardPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (reducedMotion) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty("--spot-x", `${x.toFixed(0)}px`);
    card.style.setProperty("--spot-y", `${y.toFixed(0)}px`);

    if (orbitRef.current) {
      const nx = (x / Math.max(1, rect.width) - 0.5) * 14;
      const ny = (y / Math.max(1, rect.height) - 0.5) * 14;
      orbitRef.current.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0) rotate(${(nx * 1.4).toFixed(1)}deg)`;
    }
  }

  function handleSelectSimulation(index: number) {
    setActiveIndex(index);
    setCycleProgress(0);
  }

  const activeSim = LAB_SIMULATIONS[activeIndex] ?? LAB_SIMULATIONS[0];

  const animatedCounters = [
    {
      label: "Curriculum Subjects",
      target: metrics.totalSubjects,
      suffix: ` · ${metrics.publishedSubjects} Open`,
    },
    {
      label: "Structured Units",
      target: metrics.totalUnits,
      suffix: " · Grade 10 & 11",
    },
    {
      label: "Concept Lectures",
      target: metrics.totalConcepts,
      suffix: ` · ~${metrics.avgConceptMinutes}m avg`,
    },
    {
      label: "Verified Questions",
      target: metrics.totalQuestions,
      suffix: ` · ${metrics.totalAssessments} Exams`,
    },
  ];

  return (
    <section
      ref={ref}
      aria-labelledby="final-cta-title"
      className="relative overflow-hidden border-t border-borderSubtle bg-inkDark px-5 pb-24 pt-20 text-ink sm:px-8 md:pb-32 md:pt-28"
    >
      {/* Ambient studio radial glow */}
      <div
        aria-hidden="true"
        className="bg-[radial-gradient(circle_at_50%_30%,rgba(217,142,95,0.2),rgba(138, 31, 24,0.05)_55%,transparent_70%)] pointer-events-none absolute -bottom-[50vw] left-1/2 h-[75vw] w-[75vw] -translate-x-1/2 rounded-full"
      />

      <div className="relative mx-auto max-w-page space-y-16">
        {/* Part 1: Interactive Animated Scientific Diagram & Formula Stage */}
        <div
          data-reveal
          className="overflow-hidden rounded-2xl border border-borderSubtle bg-inkRaised p-6 shadow-pop sm:p-10"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-borderSubtle pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.22em] text-brandSoft">
                Interactive STEM Laboratory, Live Vector Figures
              </p>
              <h2 className="mt-2 font-serif text-headline font-semibold tracking-tight text-ink">
                Visual precision in every concept.
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsAutoPlaying((prev) => !prev)}
                aria-pressed={isAutoPlaying}
                className="inline-flex items-center gap-2 rounded-lg border border-borderSubtle bg-panel px-3.5 py-2 text-2xs font-semibold tracking-normal text-inkMuted transition-colors hover:border-brand/50 hover:text-brand"
              >
                <Icon name={isAutoPlaying ? "pauseCircle" : "play"} size={3.5} className="text-brandSoft" />
                <span>{isAutoPlaying ? "Auto-cycling" : "Paused"}</span>
              </button>
              <Link
                href={subjectHref(activeSim.subject, activeSim.lo)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand/15 px-3.5 py-2 text-2xs font-semibold tracking-normal text-brandSoft transition-colors hover:bg-brand hover:text-brand"
              >
                <span>Open {activeSim.subject}</span>
                <Icon name="arrowRight" size={3.5} />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left selector rail */}
            <div className="space-y-3 lg:col-span-5" role="tablist" aria-label="Interactive STEM diagram selector">
              {LAB_SIMULATIONS.map((sim, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={sim.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectSimulation(idx)}
                    className={cn(
                      "group relative w-full overflow-hidden rounded-xl border p-4 text-left transition-all duration-300",
                      isSelected
                        ? "border-brand/60 bg-panel shadow-card"
                        : "border-borderSubtle bg-inkDark/60 hover:border-borderSubtle hover:bg-panel/60"
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-lg border transition-colors",
                            isSelected
                              ? "border-brand bg-brand text-white"
                              : "border-borderSubtle bg-inkRaised text-brandSoft"
                          )}
                        >
                          <Icon name={sim.icon} size={4} />
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-ink">{sim.title}</p>
                          <p className="text-2xs text-brandSoft">
                            {sim.subject}, {sim.lo}
                          </p>
                        </div>
                      </div>
                      <span className="rounded border border-borderSubtle bg-inkDark px-2 py-0.5 text-2xs tabular-nums text-paperDim">
                        0{idx + 1}
                      </span>
                    </div>

                    {isSelected && (
                      <div className="mt-3 border-t border-borderSubtle pt-2.5">
                        <p className="text-xs leading-relaxed text-inkMuted">{sim.summary}</p>
                        {!reducedMotion && isAutoPlaying && (
                          <div
                            className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-panelSoft"
                            aria-hidden="true"
                          >
                            <div
                              className="h-full bg-brandSoft transition-[width] duration-75 ease-linear"
                              style={{ width: `${cycleProgress}%` }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right animated diagram viewport */}
            <div className="lg:col-span-7">
              <div
                key={activeSim.id}
                className="concept-anim relative overflow-hidden rounded-2xl border border-borderSubtle bg-inkDark p-6 sm:p-8"
              >
                {/* Architectural coordinate grid overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(244,226,209,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,226,209,0.08) 1px, transparent 1px)",
                    backgroundSize: "28px 28px",
                  }}
                />

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-borderSubtle pb-4">
                  <div className="flex items-center gap-2">
                    <Badge tone="brand">
                      {activeSim.subject}, {activeSim.lo}
                    </Badge>
                    <span className="text-xs font-medium text-ink">{activeSim.title}</span>
                  </div>
                  <span className="rounded-md border border-brand/30 bg-brand/10 px-2.5 py-1 text-2xs font-semibold tabular-nums text-brandSoft">
                    {activeSim.readout}
                  </span>
                </div>

                <div className="relative z-10 my-6 flex h-56 items-center justify-center rounded-xl border border-borderSubtle bg-panel/70 p-4 sm:h-64">
                  <ForceDiagram figure={activeSim.id} />
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-borderSubtle bg-panel px-4 py-3">
                  <div>
                    <span className="block text-2xs tracking-normal text-paperDim">Canonical Relation</span>
                    <code className="mt-0.5 block text-sm font-semibold tracking-tight text-ink">
                      {activeSim.formula}
                    </code>
                  </div>
                  <Link
                    href={subjectHref(activeSim.subject, activeSim.lo)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-brandSoft transition-colors hover:text-brand"
                  >
                    <span>Study full derivation</span>
                    <Icon name="arrowRight" size={3.5} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll-triggered animated curriculum counter strip */}
          <dl ref={statsRef} className="mt-8 grid grid-cols-2 gap-4 border-t border-borderSubtle pt-8 sm:grid-cols-4">
            {animatedCounters.map((item, idx) => (
              <div key={item.label} className="rounded-xl border border-borderSubtle bg-inkDark/80 px-4 py-3.5">
                <dt className="text-2xs tracking-normal text-paperDim">{item.label}</dt>
                <dd className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                  <AnimatedNumber
                    value={item.target}
                    duration={1500}
                    delay={idx * 90}
                    className="font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
                  />
                  <span className="text-2xs font-medium text-brandSoft">{item.suffix}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Part 2: Deep Mahogany Editorial Closing Bookend with 3D Cracked Walnut */}
        <div
          ref={cardRef}
          data-reveal
          onPointerMove={handleCardPointerMove}
          style={
            {
              "--spot-x": "50%",
              "--spot-y": "50%",
              backgroundColor: "#1A110E",
              backgroundImage:
                "linear-gradient(to right, rgba(251, 246, 238, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(251, 246, 238, 0.045) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            } as React.CSSProperties
          }
          className="group relative overflow-hidden rounded-2xl border border-[#382721] px-7 py-12 text-[#FBF6EE] shadow-pop sm:px-12 sm:py-16"
        >
          {/* Pointer-following warm amber/oxblood spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(560px circle at var(--spot-x) var(--spot-y), rgba(216, 155, 91, 0.16), transparent 68%)",
            }}
          />

          {/* Ambient golden rim behind the 3D cracked walnut */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 top-1/2 hidden h-96 w-96 -translate-y-1/2 rounded-full blur-3xl lg:block"
            style={{
              background:
                "radial-gradient(circle, rgba(216,155,91,0.22) 0%, rgba(138,31,24,0.12) 55%, transparent 75%)",
            }}
          />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FBF6EE]/15 bg-[#FBF6EE]/5 px-3.5 py-1 text-2xs font-semibold uppercase tabular-nums tracking-[0.18em] text-[#E0A364]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E0A364]" />
                {metrics.totalSubjects} Subjects · {metrics.totalConcepts.toLocaleString("en-US")} Concepts ·{" "}
                {metrics.totalAssessments} Assessments
              </div>

              <h3
                id="final-cta-title"
                className="mt-5 font-serif text-3xl font-semibold leading-[1.08] tracking-tight text-[#FBF6EE] sm:text-5xl"
              >
                Ready to <span className="font-normal italic text-[#E0A364]">crack open</span> your next exam?
              </h3>

              <p className="mt-4 max-w-lg text-body leading-relaxed text-[#D8CBC0]">
                Create your free student account to save progress across every Grade 10 and 11 Learning Objective,
                download reference sheets, and take timed assessments.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href={ROUTES.signUp}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FBF6EE] px-6 py-3 text-sm font-semibold text-[#1A110E] shadow-sm transition-all duration-150 hover:bg-white active:translate-y-px"
                >
                  <span>Start learning free</span>
                  <Icon name="arrowRight" size={4} />
                </Link>
                <Link
                  href={ROUTES.signIn}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#FBF6EE]/25 bg-transparent px-6 py-3 text-sm font-medium text-[#FBF6EE] transition-colors duration-150 hover:border-[#E0A364] hover:text-[#E0A364]"
                >
                  Sign in
                </Link>
              </div>

              <div className="border-[#FBF6EE]/12 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-5 text-xs text-[#B5A598]">
                <span>Free for STEM students</span>
                <span>Canonical G10 &amp; G11 LOs</span>
                <span>Instant worked solutions</span>
              </div>
            </div>

            {/* Right: Sculptural 3D Cracked Walnut visual anchor */}
            <div className="relative hidden items-center justify-center lg:col-span-5 lg:flex">
              <div className="relative h-72 w-72 xl:h-80 xl:w-80">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 260 260"
                  className="pointer-events-none absolute inset-0 h-full w-full text-[#E0A364]/25"
                >
                  <g ref={orbitRef} className="origin-center transition-transform duration-300 ease-out">
                    <circle
                      cx="130"
                      cy="130"
                      r="118"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeDasharray="4 6"
                    />
                    <circle cx="130" cy="130" r="92" fill="none" stroke="currentColor" strokeWidth="0.8" />
                  </g>
                </svg>
                <img
                  src="/hero/walnut-open.webp"
                  alt="Cracked 3D Nutshell walnut"
                  width={960}
                  height={960}
                  className="relative z-10 h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  style={{
                    filter: "drop-shadow(0 24px 32px rgba(0, 0, 0, 0.55))",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
