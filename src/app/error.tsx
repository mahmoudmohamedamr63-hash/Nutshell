"use client";

import { ErrorState, type ErrorBoundaryProps } from "@/components/layout/ErrorState";

/** Catches an unexpected error in any page below the root layout and offers a retry. */
export default function ErrorPage({ error, reset }: ErrorBoundaryProps) {
  return <ErrorState error={error} reset={reset} />;
}
