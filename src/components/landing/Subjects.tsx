"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SubjectCard } from "@/components/subjects/SubjectCard";
import { SubjectDiagram } from "@/components/subjects/SubjectDiagram";
import { Icon } from "@/components/ui/Icon";
import { usePlatformCatalog } from "@/hooks/usePlatformCatalog";
import { ROUTES, subjectHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Subjects — Autonomous smooth-drifting horizontal reel of core STEM subjects
 * (smoothly decelerates to a halt when hovered and accelerates back on leave)
 * followed by the complete 12-subject filterable directory.
 */

const CATALOG_FILTERS = [
  { id: "All", label: "All" },
  { id: "Open", label: "Lessons Open" },
  { id: "Science", label: "Sciences" },
  { id: "Languages", label: "Languages" },
  { id: "Humanities", label: "Humanities & Religion" },
] as const;

type CatalogFilter = (typeof CATALOG_FILTERS)[number]["id"];

const CORE_FEATURED_ORDER = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Mechanics",
  "Geology",
  "Geologyy",
];

const CRUISE_SPEED = 46; // px per second

export function Subjects() {
  const trackRef = useRef<HTMLOListElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const isHoveredRef = useRef(false);

  const { subjects, metrics } = usePlatformCatalog();
  const [activeFilter, setActiveFilter] = useState<CatalogFilter>("All");

  // Always show core STEM subjects even on a fresh database with 0 published lessons
  const featuredReel = useMemo(() => {
    const published = subjects.filter((s) => s.hasPublishedLessons);
    if (published.length >= 4) return published;
    const core = subjects.filter((s) => CORE_FEATURED_ORDER.includes(s.name));
    if (core.length > 0) return core.slice(0, 6);
    return subjects.slice(0, 6);
  }, [subjects]);

  const loopedReel = useMemo(
    () => [...featuredReel, ...featuredReel],
    [featuredReel]
  );

  const filteredDirectory = useMemo(() => {
    return subjects.filter((s) => {
      if (activeFilter === "All") return true;
      if (activeFilter === "Open") return s.hasPublishedLessons;
      if (activeFilter === "Science") return s.category.includes("Science");
      if (activeFilter === "Languages") return s.category === "Languages";
      return s.category === "Humanities" || s.category === "Religious Studies";
    });
  }, [subjects, activeFilter]);

  useEffect(() => {
    if (featuredReel.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = 0;
    let offset = 0;
    let currentSpeed = CRUISE_SPEED;

    const tick = (time: number) => {
      const track = trackRef.current;
      if (track) {
        const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0.016;
        lastTime = time;

        const targetSpeed = isHoveredRef.current ? 0 : CRUISE_SPEED;
        // Smooth physics-based inertia: gently brakes to 0 on hover, smoothly accelerates on leave
        const damping = isHoveredRef.current ? 3.8 : 2.6;
        currentSpeed += (targetSpeed - currentSpeed) * (1 - Math.exp(-dt * damping));
        if (Math.abs(currentSpeed) < 0.08 && targetSpeed === 0) {
          currentSpeed = 0;
        }

        const loopWidth = track.scrollWidth / 2;
        if (loopWidth > 0) {
          offset = (offset + currentSpeed * dt) % loopWidth;
          track.style.transform = `translate3d(${-offset}px, 0, 0)`;

          const progress = offset / loopWidth;
          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${Math.max(0.08, progress)})`;
          }
          if (countRef.current) {
            const idx = Math.floor(progress * featuredReel.length) % featuredReel.length;
            countRef.current.textContent = String(idx + 1).padStart(2, "0");
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [featuredReel.length]);

  const reelLabel =
    metrics.publishedSubjects > 0
      ? `Curriculum, ${metrics.publishedSubjects} Active Courses`
      : `Curriculum, ${featuredReel.length} Core STEM Courses`;

  return (
    <section id="subjects" aria-labelledby="subjects-reel-title" className="bg-inkDark text-ink">
      {/* Horizontal Auto-Drifting Gallery of Core STEM Courses */}
      <div className="relative overflow-hidden py-20 md:py-28">
        <div className="flex flex-col justify-center gap-8 md:flex-row md:items-center md:gap-0">
          <div className="relative z-10 shrink-0 px-5 sm:px-8 md:w-[32vw] md:pl-[5vw] md:pr-8">
            <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-brandSoft">
              {reelLabel}
            </p>
            <h2 id="subjects-reel-title" className="mt-2 font-serif text-headline font-semibold tracking-tight text-ink">
              Core STEM Subjects.
            </h2>
            <p className="mt-3 max-w-xs text-caption leading-relaxed text-paperDim">
              Each course opens directly into its canonical learning objectives, concept lectures, and timed assessments.
            </p>

            <div
              className="mt-7 flex items-center gap-4 text-2xs font-semibold uppercase tracking-[0.16em] text-paperDim max-md:hidden"
              aria-hidden="true"
            >
              <span className="tabular-nums">
                <span ref={countRef} className="text-ink">
                  01
                </span>{" "}
                / {String(featuredReel.length).padStart(2, "0")}
              </span>
              <span className="relative h-px w-32 bg-panelSoft">
                <span
                  ref={barRef}
                  className="absolute inset-0 origin-left bg-brandSoft"
                  style={{ transform: "scaleX(0.16)" }}
                />
              </span>
            </div>

            <div className="mt-7">
              <Link
                href={ROUTES.subjects}
                className="inline-flex items-center gap-2 text-caption font-medium text-brandSoft transition-colors hover:text-brand"
              >
                Browse all {metrics.totalSubjects} subjects
                <Icon name="arrowRight" size={3.5} />
              </Link>
            </div>
          </div>

          <div
            className="relative flex-1 overflow-hidden py-3"
            onMouseEnter={() => {
              isHoveredRef.current = true;
            }}
            onMouseLeave={() => {
              isHoveredRef.current = false;
            }}
            onFocusCapture={() => {
              isHoveredRef.current = true;
            }}
            onBlurCapture={() => {
              isHoveredRef.current = false;
            }}
          >
            <ol
              ref={trackRef}
              className="flex w-max gap-5 pl-5 will-change-transform sm:pl-8 md:gap-7 md:pl-2"
            >
              {loopedReel.map((entry, i) => (
                <li
                  key={`${entry.id}-${i}`}
                  aria-hidden={i >= featuredReel.length ? true : undefined}
                  className="w-[74vw] shrink-0 sm:w-[44vw] md:w-[clamp(17.5rem,24vw,22.5rem)]"
                >
                  <Link
                    href={subjectHref(entry.name)}
                    tabIndex={i >= featuredReel.length ? -1 : undefined}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-borderSubtle bg-surface p-5 shadow-pop transition-all duration-300 ease-out hover:-translate-y-1 hover:border-brand/55 hover:shadow-card"
                  >
                    {/* Top row: LO Pill + 3 dots */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full border border-borderSubtle bg-paper/75 px-3 py-1 font-mono text-2xs font-semibold tracking-wide text-ink">
                        {entry.featuredLoCode || "LO 1.1"}
                      </span>
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-1.5 w-1.5 rounded-full bg-borderSubtle transition-colors duration-300 group-hover:bg-brand/40" />
                        <span className="h-1.5 w-1.5 rounded-full bg-paperDim/45 transition-colors duration-300 group-hover:bg-brand/70" />
                        <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                      </div>
                    </div>

                    {/* Center: Animated Geometric SVG Diagram */}
                    <div className="my-3.5 flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-xl">
                      <SubjectDiagram subject={entry.name} />
                    </div>

                    {/* Bottom: Serif Title + Subtitle + Minimal Accent Pill */}
                    <div className="mt-1 flex items-end justify-between gap-3 border-t border-borderSubtle/70 pt-3.5">
                      <div className="min-w-0">
                        <span className="block truncate font-serif text-lg font-semibold tracking-tight text-ink transition-colors duration-200 group-hover:text-brand">
                          {entry.name}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-inkMuted">
                          {entry.featuredLoTitle}
                        </span>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span className="font-mono text-2xs tabular-nums text-paperDim">
                          {entry.units}u · {entry.concepts}c
                        </span>
                        <span className="block h-1 w-9 overflow-hidden rounded-full bg-blush">
                          <span className="block h-full w-2/3 rounded-full bg-brand transition-all duration-300 group-hover:w-full" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Complete Live Subject Directory on Warm Archival Cream Surface */}
      <div className="bg-cream px-5 py-20 text-paperInk sm:px-8">
        <div className="mx-auto max-w-page">
          <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-brand">
                Complete Catalogue, {metrics.totalUnits} Units, {metrics.totalConcepts.toLocaleString("en-US")} Concepts
              </p>
              <h3 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                All {metrics.totalSubjects} Grade 10 &amp; 11 Subjects
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter curriculum subjects">
              {CATALOG_FILTERS.map((f) => {
                const active = activeFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(f.id)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-paperInk text-cream"
                        : "border border-paperInk/10 bg-creamDeep text-paperText hover:border-brand/40 hover:text-paperInk"
                    )}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredDirectory.map((sub, i) => (
              <SubjectCard key={sub.id} subject={sub} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
