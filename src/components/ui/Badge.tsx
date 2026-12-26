import { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TONES = {
  neutral: "border-borderSubtle bg-inkRaised text-inkMuted",
  brand: "border-brand/30 bg-brand/10 text-brandSoft",
  success: "border-sage/30 bg-sage/15 text-sageSoft",
  danger: "border-clay/30 bg-clay/15 text-claySoft",
} as const;

export type BadgeTone = keyof typeof TONES;

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

/** Small status label. One shape everywhere: rounded-md, 11px text. */
export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-2xs font-medium",
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
