"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
  immediate?: boolean;
  className?: string;
}

/**
 * Medium-speed, smooth count-up number animator (React 18 Strict Mode safe).
 * Rolls cleanly from 0 -> value with easeOutCubic when mounted (if `immediate`)
 * or when scrolled into view, using `tabular-nums` to prevent layout shift.
 */
export function AnimatedNumber({
  value,
  duration = 1600,
  delay = 0,
  prefix = "",
  suffix = "",
  immediate = false,
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState<number>(0);
  const completedValueRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || value <= 0) {
      setDisplay(value);
      completedValueRef.current = value;
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let timerId: number | undefined;
    let observer: IntersectionObserver | undefined;

    const startCount = (from: number, to: number) => {
      if (cancelled) return;
      setDisplay(from);
      const startTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        // Smooth medium-paced easeOutCubic
        const eased = 1 - Math.pow(1 - t, 5);
        const current = Math.round(from + (to - from) * eased);
        setDisplay(current);

        if (t < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplay(to);
          completedValueRef.current = to;
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const fromVal = completedValueRef.current ?? 0;

    if (immediate) {
      timerId = window.setTimeout(() => startCount(fromVal, value), delay);
    } else {
      const node = ref.current;
      if (!node || !("IntersectionObserver" in window)) {
        startCount(fromVal, value);
      } else if (completedValueRef.current !== null) {
        // Already entered viewport previously; smoothly animate to updated backend value
        startCount(fromVal, value);
      } else {
        setDisplay(0);
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              observer?.disconnect();
              timerId = window.setTimeout(() => startCount(0, value), delay);
            }
          },
          { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
        );
        observer.observe(node);
      }
    }

    return () => {
      cancelled = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [value, duration, delay, immediate]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}
