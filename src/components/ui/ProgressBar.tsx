"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const TRACK_HEIGHT = {
  xs: "h-1",
  sm: "h-1.5",
  md: "h-2",
} as const;

interface ProgressBarProps {
  /** 0-100 */
  value: number;
  /** Accessible name, e.g. "Physics progress" */
  label: string;
  size?: keyof typeof TRACK_HEIGHT;
  /** Fill from 0 the first time the bar scrolls into view. */
  animated?: boolean;
  barClassName?: string;
  className?: string;
}

export function ProgressBar({
  value,
  label,
  size = "xs",
  animated = false,
  barClassName = "bg-brand",
  className,
}: ProgressBarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(!animated);
  const percent = Math.min(100, Math.max(0, value));

  useEffect(() => {
    const el = trackRef.current;
    if (!animated || !el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          requestAnimationFrame(() => setRevealed(true));
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [animated]);

  return (
    <div
      ref={trackRef}
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("w-full overflow-hidden rounded-full bg-panelSoft", TRACK_HEIGHT[size], className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-700 ease-out", barClassName)}
        style={{ width: `${revealed ? percent : 0}%` }}
      />
    </div>
  );
}
