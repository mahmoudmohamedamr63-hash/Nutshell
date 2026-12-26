import { Button } from "@/components/ui/Button";

interface DataStateProps {
  isLoading: boolean;
  error?: string;
  hasData: boolean;
  onRetry: () => void;
}

/** Shows the loading text or the error with a retry button. Renders nothing once data is on screen. */
export function DataState({ isLoading, error, hasData, onRetry }: DataStateProps) {
  if (error) {
    return (
      <div role="alert" className="panel-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-6">
        <p className="text-caption text-inkMuted">{error}</p>
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  if (isLoading && !hasData) {
    return (
      <p className="text-caption text-paperDim" aria-live="polite">
        Loading…
      </p>
    );
  }
  return null;
}
