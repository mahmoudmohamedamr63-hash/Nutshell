"use client";

import { useEffect, useRef } from "react";
import { clamp } from "@/lib/math";
import { onFrame } from "@/lib/scroll";

/**
 * ScrollAnimations — Refined Editorial Swiss Lab motion layer:
 * 1. Top hairline oxblood reading-progress indicator scrubbed smoothly at 60fps.
 * 2. Subtle one-time reveal observer for sections/cards marked with [data-reveal].
 * Respects prefers-reduced-motion.
 */
export function ScrollAnimations() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let smoothRatio = 0;
    let lastTime = 0;

    const stopFrame = onFrame((time) => {
      const bar = barRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const target = clamp(window.scrollY / maxScroll);

      const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0.016;
      lastTime = time;

      const alpha = prefersReduced ? 1 : 1 - Math.exp(-dt * 14);
      smoothRatio += (target - smoothRatio) * alpha;
      bar.style.transform = `scaleX(${smoothRatio})`;
    });

    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (prefersReduced || !("IntersectionObserver" in window) || nodes.length === 0) {
      nodes.forEach((n) => n.setAttribute("data-revealed", "true"));
      return stopFrame;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "true");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    nodes.forEach((n) => {
      n.setAttribute("data-reveal-ready", "true");
      observer.observe(n);
    });

    return () => {
      stopFrame();
      observer.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-brand will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
