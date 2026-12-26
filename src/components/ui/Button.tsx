import { ButtonHTMLAttributes } from "react";
import { buttonStyles, ButtonSize, ButtonVariant } from "./buttonStyles";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  isLoading?: boolean;
  /** Replaces the children while `isLoading` is true, e.g. "Signing in…". */
  loadingLabel?: string;
}

export function Button({
  variant = "solid",
  size = "md",
  fullWidth = false,
  isLoading = false,
  loadingLabel = "Please wait…",
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, fullWidth, className })}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading ? loadingLabel : children}
    </button>
  );
}
