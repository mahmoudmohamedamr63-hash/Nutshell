import { cn } from "@/lib/utils";

export type ButtonVariant = "solid" | "outline" | "primary" | "secondary" | "inverse" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55";

const VARIANTS: Record<ButtonVariant, string> = {
  solid: "btn-swiss-primary",
  primary: "btn-swiss-primary",
  outline: "btn-swiss-outline",
  secondary: "btn-swiss-outline",
  inverse: "bg-ink text-white border border-ink hover:bg-brand hover:border-brand transition-colors duration-150",
  danger: "bg-clay text-white border border-clay hover:bg-brandDeep transition-colors duration-150",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-caption",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-sm",
};

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export function buttonStyles({
  variant = "solid",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}) {
  return cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && "w-full", className);
}
