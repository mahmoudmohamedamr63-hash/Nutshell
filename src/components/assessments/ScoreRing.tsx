const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Circular score readout. `percent` is 0-100. */
export function ScoreRing({ percent }: { percent: number }) {
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div
      className="relative flex h-32 w-32 items-center justify-center"
      role="img"
      aria-label={`Score ${clamped} percent`}
    >
      <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth={6} className="stroke-white/10" />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - clamped / 100)}
          className="stroke-brand"
        />
      </svg>
      <p className="text-4xl font-semibold tracking-tight">
        {clamped}
        <span className="text-xl text-paperDim">%</span>
      </p>
    </div>
  );
}
