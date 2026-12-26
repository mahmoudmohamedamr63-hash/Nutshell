"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { usePlatformCatalog } from "@/hooks/usePlatformCatalog";
import { clamp, easeOutCubic, lerp, pinProgress, range, smoothstep } from "@/lib/math";
import { ROUTES, SECTIONS } from "@/lib/routes";
import { onFrame } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const QUICK_CHECK = {
  module: "Classical Mechanics",
  lesson: "LO 1.2: Newton's Laws",
  title: "Force, Inertia & Rotational Equilibrium",
  note: "When net external torque is zero, total angular momentum L stays constant. Reducing rotational inertia I increases angular speed proportionally.",
  question:
    "If a spinning skater pulls their arms inward, cutting rotational inertia I in half, what happens to angular velocity?",
  options: [
    { key: "A", label: "Halves to preserve total kinetic energy" },
    { key: "B", label: "Doubles to conserve angular momentum" },
    { key: "C", label: "Remains constant since net torque is zero" },
  ],
  correctKey: "B",
};

const CORE_PILLS = [
  "Physics",
  "Mathematics",
  "Chemistry",
  "Biology",
  "Mechanics",
  "Geology",
];

export function Hero() {
  const { metrics } = usePlatformCatalog();
  const [selected, setSelected] = useState<string>("B");
  const [checked, setChecked] = useState(false);
  const [mobileCracked, setMobileCracked] = useState(false);

  // Desktop pinned scroll-choreography refs (direct DOM writes at 60fps — zero React re-renders on scroll)
  const stageRunwayRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const introCopyRef = useRef<HTMLDivElement>(null);
  const openHeadlineRef = useRef<HTMLDivElement>(null);
  const walnutGroupRef = useRef<HTMLDivElement>(null);
  const walnutTiltRef = useRef<HTMLDivElement>(null);
  const closedImgRef = useRef<HTMLImageElement>(null);
  const openImgRef = useRef<HTMLImageElement>(null);
  const orbitRingRef = useRef<SVGSVGElement>(null);
  const kernelGlowRef = useRef<HTMLDivElement>(null);
  const floorShadowRef = useRef<HTMLDivElement>(null);
  const cardLeftTopRef = useRef<HTMLDivElement>(null);
  const cardLeftBottomRef = useRef<HTMLDivElement>(null);
  const cardRightRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const phaseLabelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Pointer-tracked 3D tilt targets
  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });

  const isCorrect = selected === QUICK_CHECK.correctKey;

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let smoothP = -1;
    let lastTime = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReduced || window.innerWidth < 1024) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1..1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2; // -1..1
      pointerRef.current.tx = clamp(nx, -1, 1);
      pointerRef.current.ty = clamp(ny, -1, 1);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const stop = onFrame((time) => {
      const runway = stageRunwayRef.current;
      if (!runway) return;

      const vw = window.innerWidth;
      if (vw < 1024) return; // Desktop pinned choreography only on lg+

      const { p, rect, vh } = pinProgress(runway);
      if (rect.bottom < -120 || rect.top > vh + 120) return;

      const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0.016;
      lastTime = time;

      // Exponentially smoothed scroll progress for silky inertia
      const alpha = prefersReduced ? 1 : 1 - Math.exp(-dt * 6.5);
      smoothP = smoothP < 0 ? p : smoothP + (p - smoothP) * alpha;
      if (Math.abs(p - smoothP) < 0.0001) smoothP = p;

      // Smooth pointer tilt damping
      const ptr = pointerRef.current;
      const ptrAlpha = 1 - Math.exp(-dt * 4.5);
      ptr.cx += (ptr.tx - ptr.cx) * ptrAlpha;
      ptr.cy += (ptr.ty - ptr.cy) * ptrAlpha;

      const idleFloat = prefersReduced ? 0 : Math.sin(time * 0.0015) * 8;
      const idleRot = prefersReduced ? 0 : Math.cos(time * 0.0011) * 1.6;

      // Scroll sub-ranges
      const introOut = smoothstep(range(smoothP, 0.06, 0.30));
      const moveCenter = easeOutCubic(range(smoothP, 0.03, 0.42));
      const crackT = smoothstep(range(smoothP, 0.32, 0.58));
      const cardsT1 = easeOutCubic(range(smoothP, 0.50, 0.74));
      const cardsT2 = easeOutCubic(range(smoothP, 0.56, 0.80));
      const cardsT3 = easeOutCubic(range(smoothP, 0.62, 0.86));
      const openTitleT = smoothstep(range(smoothP, 0.46, 0.66));

      // 1. Giant Watermark Parallax
      if (watermarkRef.current) {
        const wmScale = lerp(1.0, 1.14, smoothP);
        const wmX = lerp(-2, 2, smoothP);
        const wmOp = lerp(0.055, 0.09, crackT);
        watermarkRef.current.style.transform = `translate3d(${wmX}vw, 0, 0) scale(${wmScale})`;
        watermarkRef.current.style.opacity = String(wmOp);
      }

      // 2. Left Intro Copy glides up & fades out cleanly
      if (introCopyRef.current) {
        const y = lerp(0, -72, introOut);
        introCopyRef.current.style.opacity = String(1 - introOut);
        introCopyRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
        introCopyRef.current.style.pointerEvents = introOut > 0.65 ? "none" : "auto";
      }

      // 3. Top-center editorial caption appears as walnut cracks open
      if (openHeadlineRef.current) {
        const y = lerp(24, 0, openTitleT);
        openHeadlineRef.current.style.opacity = String(openTitleT);
        openHeadlineRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
      }

      // 4. 3D Walnut centerpiece glides from right (+21vw) to dead center (0vw) & scales dramatically
      if (walnutGroupRef.current) {
        const txVw = lerp(21, 0, moveCenter);
        const tyPx = lerp(-6, 18, crackT) + idleFloat;
        const scale = lerp(1.0, 1.14, moveCenter) * lerp(1.0, 0.94, cardsT2);
        walnutGroupRef.current.style.transform = `translate3d(${txVw}vw, ${tyPx}px, 0) scale(${scale})`;
      }

      // 5. 3D Pointer + Scroll Tilt on the walnut itself
      if (walnutTiltRef.current) {
        const rotY = ptr.cx * 11 + lerp(-14, 0, moveCenter);
        const rotX = -ptr.cy * 9 + lerp(4, 0, crackT);
        const rotZ = lerp(-7, 0, moveCenter) + idleRot;
        walnutTiltRef.current.style.transform = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`;
      }

      // 6. Seamless Cross-Morph: Closed Walnut -> Cracked Open Walnut
      if (closedImgRef.current) {
        const closedOp = 1 - smoothstep(range(crackT, 0.0, 0.68));
        const closedScale = lerp(1.0, 1.12, crackT);
        closedImgRef.current.style.opacity = String(closedOp);
        closedImgRef.current.style.transform = `translate3d(0, 0, 0) scale(${closedScale})`;
      }

      if (openImgRef.current) {
        const openOp = smoothstep(range(crackT, 0.16, 0.92));
        const openScale = lerp(0.86, 1.06, crackT);
        openImgRef.current.style.opacity = String(openOp);
        openImgRef.current.style.transform = `translate3d(0, 0, 0) scale(${openScale})`;
      }

      // 7. Architectural Brass/Oxblood Compass Ring rotates & expands behind walnut
      if (orbitRingRef.current) {
        const ringScale = lerp(0.76, 1.18, crackT);
        const ringRot = lerp(-24, 36, smoothP);
        const ringOp = lerp(0.28, 0.75, crackT);
        orbitRingRef.current.style.opacity = String(ringOp);
        orbitRingRef.current.style.transform = `scale(${ringScale}) rotate(${ringRot}deg)`;
      }

      // 8. Warm Kernel Radial Halo
      if (kernelGlowRef.current) {
        const glowScale = lerp(0.65, 1.2, crackT);
        kernelGlowRef.current.style.opacity = String(lerp(0.18, 0.85, crackT));
        kernelGlowRef.current.style.transform = `scale(${glowScale})`;
      }

      // 9. Dynamic Floating Floor Shadow
      if (floorShadowRef.current) {
        const shScaleX = lerp(0.85, 1.25, crackT) * (1 - idleFloat * 0.006);
        const shOp = lerp(0.22, 0.16, crackT);
        floorShadowRef.current.style.opacity = String(shOp);
        floorShadowRef.current.style.transform = `scaleX(${shScaleX})`;
      }

      // 10. Three Editorial Swiss Lab Cards Fan Out from Behind the Cracked Walnut
      if (cardLeftTopRef.current) {
        const x = lerp(90, 0, cardsT1);
        const y = lerp(36, 0, cardsT1);
        const sc = lerp(0.88, 1, cardsT1);
        cardLeftTopRef.current.style.opacity = String(cardsT1);
        cardLeftTopRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${sc})`;
        cardLeftTopRef.current.style.pointerEvents = cardsT1 > 0.5 ? "auto" : "none";
      }

      if (cardLeftBottomRef.current) {
        const x = lerp(70, 0, cardsT2);
        const y = lerp(-24, 0, cardsT2);
        const sc = lerp(0.88, 1, cardsT2);
        cardLeftBottomRef.current.style.opacity = String(cardsT2);
        cardLeftBottomRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${sc})`;
        cardLeftBottomRef.current.style.pointerEvents = cardsT2 > 0.5 ? "auto" : "none";
      }

      if (cardRightRef.current) {
        const x = lerp(-90, 0, cardsT3);
        const y = lerp(24, 0, cardsT3);
        const sc = lerp(0.9, 1, cardsT3);
        cardRightRef.current.style.opacity = String(cardsT3);
        cardRightRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${sc})`;
        cardRightRef.current.style.pointerEvents = cardsT3 > 0.5 ? "auto" : "none";
      }

      // 11. Scroll Cue & 3-Stage Bottom Rail
      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = String(1 - smoothstep(range(smoothP, 0.01, 0.12)));
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamp(smoothP)})`;
      }

      const activePhase = smoothP < 0.30 ? 0 : smoothP < 0.58 ? 1 : 2;
      phaseLabelRefs.current.forEach((el, idx) => {
        if (!el) return;
        el.dataset.active = idx === activePhase ? "true" : "false";
      });
    });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      stop();
    };
  }, []);

  return (
    <section id="top" className="relative border-b border-borderSubtle bg-paper">
      {/* =================================================================== */}
      {/* DESKTOP (lg+): Pinned 3D Cracking Walnut Scroll-Choreographed Stage */}
      {/* =================================================================== */}
      <div
        ref={stageRunwayRef}
        className="relative hidden lg:block"
        style={{ height: "255svh" }}
      >
        <div className="bg-swiss-grid sticky top-0 flex h-screen-s w-full items-center justify-center overflow-hidden">
          {/* Giant editorial watermark behind the 3D walnut */}
          <div
            ref={watermarkRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex select-none items-center justify-center will-change-transform"
            style={{ opacity: 0.055 }}
          >
            <span className="font-serif text-[17.5vw] font-semibold italic leading-none tracking-[-0.04em] text-ink">
              Nutshell
            </span>
          </div>

          {/* Top-center caption that glides in once the walnut cracks open */}
          <div
            ref={openHeadlineRef}
            className="pointer-events-none absolute top-24 left-1/2 z-20 -translate-x-1/2 text-center will-change-transform"
            style={{ opacity: 0 }}
          >
            <p className="text-2xs font-semibold uppercase tracking-[0.22em] text-brand">
              Inside Every Concept
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-ink xl:text-4xl">
              Crack open the shell.{" "}
              <span className="italic font-normal text-brand">See how it works.</span>
            </h2>
          </div>

          {/* PHASE 0: Left Editorial Hero Copy */}
          <div
            ref={introCopyRef}
            className="relative z-20 mx-auto grid w-full max-w-page grid-cols-12 items-center px-8 will-change-transform"
          >
            <div className="col-span-6 pr-6">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-borderSubtle bg-surface/90 px-3.5 py-1.5 text-xs font-medium text-brand shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                Grade 10 &amp; 11 Egyptian STEM Curriculum
              </div>

              <h1 className="font-serif text-5xl font-semibold leading-[1.04] tracking-tight text-ink xl:text-[4.25rem]">
                Everything in a{" "}
                <span className="italic font-normal text-brand">Nutshell.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-inkMuted">
                A structured, visual platform for physics, mathematics, chemistry, and
                biology. Focused learning objectives crafted like real laboratory
                notebooks for deep comprehension and deliberate practice.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <ButtonLink href={ROUTES.signUp} variant="primary" size="lg">
                  Start learning free
                </ButtonLink>
                <ButtonLink href={SECTIONS.subjects} variant="outline" size="lg">
                  Explore curriculum
                </ButtonLink>
              </div>

              <div className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-borderSubtle pt-6">
                <div>
                  <p className="font-serif text-2xl font-semibold text-ink tabular-nums">
                    <AnimatedNumber value={metrics.totalSubjects} duration={1400} delay={150} immediate />
                  </p>
                  <p className="mt-0.5 text-xs text-paperDim">Core subjects</p>
                </div>
                <div className="border-l border-borderSubtle pl-6">
                  <p className="font-serif text-2xl font-semibold text-ink tabular-nums">
                    <AnimatedNumber value={metrics.totalObjectives} suffix="+" duration={1550} delay={240} immediate />
                  </p>
                  <p className="mt-0.5 text-xs text-paperDim">Learning outcomes</p>
                </div>
                <div className="border-l border-borderSubtle pl-6">
                  <p className="font-serif text-2xl font-semibold text-ink tabular-nums">
                    <AnimatedNumber value={metrics.totalQuestions} suffix="+" duration={1650} delay={330} immediate />
                  </p>
                  <p className="mt-0.5 text-xs text-paperDim">Verified questions</p>
                </div>
              </div>
            </div>
            <div className="col-span-6" />
          </div>

          {/* 3D WALNUT CENTERPIECE (Starts right, glides center, cracks open on scroll) */}
          <div
            ref={walnutGroupRef}
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center will-change-transform"
            style={{ transform: "translate3d(21vw, -6px, 0)" }}
          >
            <div className="relative flex h-[430px] w-[430px] items-center justify-center xl:h-[500px] xl:w-[500px]">
              {/* Warm golden radial glow behind revealed kernel */}
              <div
                ref={kernelGlowRef}
                aria-hidden="true"
                className="absolute inset-8 rounded-full will-change-transform"
                style={{
                  opacity: 0.18,
                  background:
                    "radial-gradient(circle, rgba(216,155,91,0.34) 0%, rgba(138,31,24,0.08) 48%, rgba(251,246,238,0) 74%)",
                }}
              />

              {/* Swiss architectural orbital compass ring */}
              <svg
                ref={orbitRingRef}
                viewBox="0 0 420 420"
                aria-hidden="true"
                className="absolute inset-0 h-full w-full will-change-transform"
                style={{ opacity: 0.28 }}
              >
                <circle
                  cx="210"
                  cy="210"
                  r="186"
                  fill="none"
                  stroke="#8A1F18"
                  strokeOpacity="0.22"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="158"
                  fill="none"
                  stroke="#C97D32"
                  strokeOpacity="0.32"
                  strokeWidth="1"
                />
                <line x1="210" y1="14" x2="210" y2="32" stroke="#8A1F18" strokeOpacity="0.45" strokeWidth="1.2" />
                <line x1="210" y1="388" x2="210" y2="406" stroke="#8A1F18" strokeOpacity="0.45" strokeWidth="1.2" />
                <line x1="14" y1="210" x2="32" y2="210" stroke="#8A1F18" strokeOpacity="0.45" strokeWidth="1.2" />
                <line x1="388" y1="210" x2="406" y2="210" stroke="#8A1F18" strokeOpacity="0.45" strokeWidth="1.2" />
              </svg>

              {/* Pointer-reactive 3D tilted walnut images */}
              <div
                ref={walnutTiltRef}
                className="relative h-[86%] w-[86%] will-change-transform"
                style={{ transformStyle: "preserve-3d" }}
              >
                <img
                  ref={closedImgRef}
                  src="/hero/walnut-closed.webp"
                  alt="Sculptural 3D Nutshell walnut"
                  width={960}
                  height={960}
                  className="absolute inset-0 h-full w-full object-contain will-change-transform"
                  style={{
                    opacity: 1,
                    filter: "drop-shadow(0 28px 34px rgba(26,17,14,0.16))",
                  }}
                />
                <img
                  ref={openImgRef}
                  src="/hero/walnut-open.webp"
                  alt="Cracked 3D Nutshell walnut revealing golden brain-shaped kernel"
                  width={960}
                  height={960}
                  className="absolute inset-0 h-full w-full object-contain will-change-transform"
                  style={{
                    opacity: 0,
                    transform: "translate3d(0, 0, 0) scale(0.86)",
                    filter: "drop-shadow(0 30px 36px rgba(138,31,24,0.15))",
                  }}
                />
              </div>

              {/* Dynamic elliptical studio floor shadow */}
              <div
                ref={floorShadowRef}
                aria-hidden="true"
                className="absolute -bottom-3 h-7 w-60 rounded-full bg-[#1A110E] blur-xl will-change-transform"
                style={{ opacity: 0.22 }}
              />
            </div>
          </div>

          {/* PHASE 2-3: THREE FLOATING EDITORIAL SWISS LAB CARDS AROUND THE CRACKED WALNUT */}
          <div className="pointer-events-none absolute inset-0 z-20 mx-auto max-w-page px-8">
            {/* Card 01 (Top-Left): Concept Brief & Vector Diagram */}
            <div
              ref={cardLeftTopRef}
              className="absolute top-[22%] left-8 w-[290px] rounded-xl border border-borderSubtle bg-surface/95 p-4 shadow-md backdrop-blur-sm xl:w-[320px] will-change-transform"
              style={{ opacity: 0, pointerEvents: "none" }}
            >
              <div className="flex items-center justify-between border-b border-borderSubtle pb-2.5">
                <span className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">
                  01 · Concept Brief
                </span>
                <span className="rounded bg-sageBg px-2 py-0.5 text-2xs font-medium text-sage">
                  {QUICK_CHECK.lesson}
                </span>
              </div>
              <p className="mt-2.5 font-serif text-base font-semibold text-ink">
                {QUICK_CHECK.title}
              </p>
              <div className="bg-swiss-grid-sm mt-3 flex items-center justify-center rounded-lg border border-borderSubtle px-3 py-3">
                <svg
                  viewBox="0 0 320 120"
                  className="h-20 w-full text-ink"
                  role="img"
                  aria-label="Rotational inertia and angular momentum diagram"
                >
                  <ellipse cx="160" cy="68" rx="64" ry="20" fill="#ffffff" stroke="#1a110e" strokeWidth="1.5" />
                  <ellipse cx="160" cy="68" rx="38" ry="11" fill="none" stroke="#6b5b50" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="160" y1="110" x2="160" y2="16" stroke="#1a110e" strokeWidth="1.7" />
                  <polygon points="160,10 155,20 165,20" fill="#8a1f18" />
                  <path d="M 136 34 C 148 27, 172 27, 184 34" fill="none" stroke="#8a1f18" strokeWidth="1.5" />
                  <polygon points="187,36 178,29 180,38" fill="#8a1f18" />
                  <text x="171" y="20" fontSize="13" fontStyle="italic" fontFamily="Georgia, serif" fill="#8a1f18">L</text>
                  <text x="192" y="38" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="#1a110e">ω</text>
                  <text x="232" y="72" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="#4d3f37">τ = r × F</text>
                </svg>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-inkMuted">
                {QUICK_CHECK.note}
              </p>
            </div>

            {/* Card 02 (Bottom-Left): Curriculum Coverage */}
            <div
              ref={cardLeftBottomRef}
              className="absolute bottom-[14%] left-8 w-[290px] rounded-xl border border-borderSubtle bg-surface/95 p-4 shadow-md backdrop-blur-sm xl:w-[320px] will-change-transform"
              style={{ opacity: 0, pointerEvents: "none" }}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">
                  02 · Structured Track
                </span>
                <span className="text-xs font-medium text-paperDim tabular-nums">
                  {metrics.totalSubjects} Subjects
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {CORE_PILLS.map((subj) => (
                  <span
                    key={subj}
                    className="rounded-md border border-borderSubtle bg-paper px-2.5 py-1 text-xs font-medium text-ink"
                  >
                    {subj}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-inkMuted">
                Mapped directly to Grade 10 &amp; 11 STEM Learning Outcomes with verified worked exams.
              </p>
            </div>

            {/* Card 03 (Right): Live Interactive Quick Check */}
            <div
              ref={cardRightRef}
              className="absolute top-[25%] right-8 w-[330px] rounded-xl border border-borderSubtle border-t-2 border-t-brand bg-surface/95 p-5 shadow-md backdrop-blur-sm xl:w-[365px] will-change-transform"
              style={{ opacity: 0, pointerEvents: "none" }}
            >
              <div className="flex items-center justify-between border-b border-borderSubtle pb-2.5">
                <span className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">
                  03 · Live Quick Check
                </span>
                <span className="text-xs text-paperDim">Try it now</span>
              </div>

              <p className="mt-3 text-sm font-medium leading-snug text-ink">
                {QUICK_CHECK.question}
              </p>

              <div className="mt-3 space-y-2">
                {QUICK_CHECK.options.map((opt) => {
                  const active = selected === opt.key;
                  const showCorrect = checked && opt.key === QUICK_CHECK.correctKey;
                  const showWrong = checked && active && opt.key !== QUICK_CHECK.correctKey;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setSelected(opt.key);
                        setChecked(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors duration-150",
                        showCorrect
                          ? "border-sage bg-sageBg text-ink"
                          : showWrong
                            ? "border-clay bg-clayBg text-ink"
                            : active
                              ? "border-brand bg-blush text-ink"
                              : "border-borderSubtle bg-surface text-inkMuted hover:border-paperDim"
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                            showCorrect
                              ? "border-sage bg-sage text-white option-check-pop"
                              : active
                                ? "border-brand bg-brand text-white option-check-pop"
                                : "border-borderSubtle bg-surface"
                          )}
                        >
                          {(active || showCorrect) && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                          )}
                        </span>
                        <span>{opt.label}</span>
                      </span>
                      {showCorrect && <Icon name="check" size={3.5} className="shrink-0 text-sage" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setChecked(true)}
                  className="btn-swiss-primary rounded-lg px-4 py-2 text-xs font-medium"
                >
                  Check answer
                </button>
                {checked ? (
                  <p className={cn("text-2xs font-medium", isCorrect ? "text-sage" : "text-clay")}>
                    {isCorrect ? "Correct: L = Iω is conserved." : "Halving I doubles ω."}
                  </p>
                ) : (
                  <ButtonLink href={`${ROUTES.subjects}/physics`} variant="outline" size="sm">
                    Full lesson →
                  </ButtonLink>
                )}
              </div>
            </div>
          </div>

          {/* Bottom 3-Stage Editorial Progress Rail + Scroll Cue */}
          <div className="pointer-events-none absolute right-0 bottom-6 left-0 z-30 mx-auto flex max-w-page items-end justify-between px-8">
            <div className="flex items-center gap-6">
              {["01 The Shell", "02 Crack Open", "03 Inside Nutshell"].map((label, idx) => (
                <span
                  key={label}
                  ref={(el) => {
                    phaseLabelRefs.current[idx] = el;
                  }}
                  data-active={idx === 0 ? "true" : "false"}
                  className="text-2xs font-semibold uppercase tracking-[0.16em] text-paperDim transition-colors duration-200 data-[active=true]:text-brand"
                >
                  {label}
                </span>
              ))}
              <div className="h-[2px] w-36 overflow-hidden rounded-full bg-borderSubtle">
                <span
                  ref={progressBarRef}
                  className="block h-full w-full origin-left bg-brand will-change-transform"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            </div>

            <div
              ref={scrollCueRef}
              className="flex items-center gap-2 text-xs font-medium text-inkMuted transition-opacity"
            >
              <span>Scroll to crack open</span>
              <span className="hero-scroll-bob inline-flex h-6 w-4 items-start justify-center rounded-full border border-borderSubtle bg-surface pt-1">
                <span className="h-1.5 w-1 rounded-full bg-brand" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* MOBILE / TABLET (< lg): Crisp Interactive Walnut Showcase + Quick Check */}
      {/* =================================================================== */}
      <div className="bg-swiss-grid relative pt-28 pb-16 sm:pt-32 sm:pb-20 lg:hidden">
        <div className="mx-auto max-w-page px-5 sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-borderSubtle bg-surface px-3 py-1 text-xs font-medium text-brand">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Grade 10 &amp; 11 Egyptian STEM Curriculum
          </div>

          <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl">
            Everything in a{" "}
            <span className="italic font-normal text-brand">Nutshell.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-inkMuted">
            A structured, visual platform for physics, mathematics, chemistry, and biology.
            Focused learning objectives designed like real laboratory notebooks.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ButtonLink href={ROUTES.signUp} variant="primary" size="lg">
              Start learning free
            </ButtonLink>
            <ButtonLink href={SECTIONS.subjects} variant="outline" size="lg">
              Explore curriculum
            </ButtonLink>
          </div>

          {/* Interactive Tap-to-Crack 3D Walnut on Mobile */}
          <div className="relative my-10 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setMobileCracked((v) => !v)}
              aria-label={mobileCracked ? "Close walnut view" : "Crack open walnut"}
              className="group relative flex h-72 w-72 items-center justify-center focus:outline-none sm:h-80 sm:w-80"
            >
              <img
                src="/hero/walnut-closed.webp"
                alt="Sculptural 3D Nutshell walnut"
                className={cn(
                  "absolute inset-0 h-full w-full object-contain transition-all duration-500",
                  mobileCracked ? "scale-110 opacity-0 blur-sm" : "scale-100 opacity-100"
                )}
                style={{ filter: "drop-shadow(0 20px 26px rgba(26,17,14,0.16))" }}
              />
              <img
                src="/hero/walnut-open.webp"
                alt="Cracked 3D Nutshell walnut revealing kernel"
                className={cn(
                  "absolute inset-0 h-full w-full object-contain transition-all duration-500",
                  mobileCracked ? "scale-105 opacity-100" : "scale-90 opacity-0"
                )}
                style={{ filter: "drop-shadow(0 24px 30px rgba(138,31,24,0.16))" }}
              />
            </button>
            <button
              type="button"
              onClick={() => setMobileCracked((v) => !v)}
              className="mt-2 rounded-full border border-borderSubtle bg-surface px-3.5 py-1 text-xs font-medium text-brand shadow-xs"
            >
              {mobileCracked ? "Tap to close shell" : "Tap to crack open"}
            </button>
          </div>

          {/* Mobile Quick Check Card */}
          <div className="rounded-xl border border-borderSubtle border-t-2 border-t-brand bg-surface p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderSubtle pb-3">
              <span className="text-xs font-medium text-paperDim">{QUICK_CHECK.module}</span>
              <span className="rounded-md bg-sageBg px-2.5 py-1 text-xs font-medium text-sage">
                {QUICK_CHECK.lesson}
              </span>
            </div>
            <p className="mt-3 text-sm font-medium leading-snug text-ink">
              {QUICK_CHECK.question}
            </p>
            <div className="mt-3 space-y-2">
              {QUICK_CHECK.options.map((opt) => {
                const active = selected === opt.key;
                const showCorrect = checked && opt.key === QUICK_CHECK.correctKey;
                const showWrong = checked && active && opt.key !== QUICK_CHECK.correctKey;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setSelected(opt.key);
                      setChecked(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-caption transition-colors",
                      showCorrect
                        ? "border-sage bg-sageBg text-ink"
                        : showWrong
                          ? "border-clay bg-clayBg text-ink"
                          : active
                            ? "border-brand bg-blush text-ink"
                            : "border-borderSubtle bg-surface text-inkMuted"
                    )}
                  >
                    <span>{opt.label}</span>
                    {showCorrect && <Icon name="check" size={4} className="shrink-0 text-sage" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setChecked(true)}
                className="btn-swiss-primary rounded-lg px-4 py-2 text-caption font-medium"
              >
                Check answer
              </button>
              {checked && (
                <p className={cn("text-xs font-medium", isCorrect ? "text-sage" : "text-clay")}>
                  {isCorrect ? "Correct: L = Iω stays conserved." : "Halving I doubles ω."}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
