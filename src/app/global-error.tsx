"use client";

import "./globals.css";
import { ErrorState, type ErrorBoundaryProps } from "@/components/layout/ErrorState";

/**
 * Last resort for an error in the root layout itself. It replaces the whole document, so it renders <html> and
 * <body> and has no fonts from the layout (the system fonts are used).
 */
export default function GlobalError({ error, reset }: ErrorBoundaryProps) {
  return (
    <html lang="en">
      <head>
        <title>Something went wrong | Nutshell</title>
      </head>
      <body>
        <ErrorState error={error} reset={reset} />
      </body>
    </html>
  );
}
