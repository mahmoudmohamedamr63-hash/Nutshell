import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoVariant = "light" | "dark" | "inherit";

const WORDMARK_COLOR: Record<LogoVariant, string> = {
  light: "text-ink",
  dark: "text-ink",
  inherit: "",
};

interface LogoProps {
  /** Renders as a link when given; otherwise as static markup. */
  href?: string;
  /** light = for paper backgrounds, dark = for dark backgrounds */
  variant?: LogoVariant;
  showWordmark?: boolean;
  /** Small second line under the wordmark, e.g. "Admin" */
  caption?: string;
  wordmarkClassName?: string;
  className?: string;
}

export function Logo({
  href,
  variant = "light",
  showWordmark = true,
  caption,
  wordmarkClassName = "text-xl",
  className,
}: LogoProps) {
  const content = (
    <>
      <Image
        src="/logo.png"
        alt={showWordmark ? "" : "Nutshell"}
        width={72}
        height={72}
        className="h-9 w-9 rounded-full object-cover transition-transform duration-200 group-hover:scale-105"
      />
      {showWordmark && (
        <span className="flex flex-col text-left leading-tight">
          <span className={cn("font-semibold tracking-wide", wordmarkClassName, WORDMARK_COLOR[variant])}>
            Nutshell
          </span>
          {caption && (
            <span className={cn("text-2xs font-medium", variant === "dark" ? "text-brandSoft" : "text-brand")}>
              {caption}
            </span>
          )}
        </span>
      )}
    </>
  );

  const classes = cn("group flex w-fit shrink-0 items-center gap-3", className);

  if (href) {
    return (
      <Link href={href} className={classes} aria-label="Nutshell home">
        {content}
      </Link>
    );
  }
  return <div className={classes}>{content}</div>;
}
