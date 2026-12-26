import { cn } from "@/lib/utils";
import type { ToastVariant } from "@/hooks/useToast";

interface ToastProps {
  message: string;
  visible: boolean;
  variant?: ToastVariant;
}

const DOT: Record<ToastVariant, string> = {
  success: "bg-sageSoft",
  error: "bg-claySoft",
  info: "bg-brandSoft",
};

/** Controlled toast. Pair with `useToast()`. Always mounted so screen readers announce changes. */
export function Toast({ message, visible, variant = "info" }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        "fixed bottom-6 right-6 z-toast flex max-w-sm items-center gap-3 rounded-lg border border-borderSubtle bg-panel px-5 py-3 text-caption text-ink shadow-pop transition-all duration-200",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      )}
    >
      <span className={cn("h-2 w-2 shrink-0 rounded-full", DOT[variant])} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
