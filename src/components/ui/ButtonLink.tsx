import Link from "next/link";
import { ComponentProps } from "react";
import { buttonStyles, ButtonSize, ButtonVariant } from "./buttonStyles";

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

/** A link that looks like a Button. Use for navigation; use <Button> for actions. */
export function ButtonLink({
  variant = "solid",
  size = "md",
  fullWidth = false,
  className,
  ...props
}: ButtonLinkProps) {
  return <Link className={buttonStyles({ variant, size, fullWidth, className })} {...props} />;
}
