"use client";

import { useId, useState } from "react";

const WIDTH = 600;
const HEIGHT = 172;
const PAD_X = 40;
const PAD_TOP = 20;
const AXIS_Y = HEIGHT - 4;

interface GrowthChartProps {
  labels: string[];
  values: number[];
}

/**
 * Single-series area chart. Colour comes from `text-brand` on the <svg>, so there are no hex values here.
 * The month labels are HTML rather than SVG text: SVG text shrinks with the viewBox and was unreadable on phones.
 */
export function GrowthChart({ labels, values }: GrowthChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const gradientId = useId().replace(/:/g, "");

  const innerWidth = WIDTH - PAD_X * 2;
  const innerHeight = AXIS_Y - PAD_TOP;
  const max = Math.max(1, ...values);
  const stepX = innerWidth / Math.max(1, values.length - 1);

  const points = values.map((value, i) => ({
    x: PAD_X + i * stepX,
    y: AXIS_Y - (value / max) * innerHeight,
    value,
    label: labels[i],
  }));

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const last = points[points.length - 1];
  const areaPath = `${linePath} L${last.x.toFixed(1)},${AXIS_Y} L${points[0].x.toFixed(1)},${AXIS_Y} Z`;

  return (
    <div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full text-brand"
        role="img"
        aria-label={`Student growth from ${labels[0]} to ${labels[labels.length - 1]}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity={0.35} />
            <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
          </linearGradient>
        </defs>

        <line x1={PAD_X} y1={AXIS_Y} x2={WIDTH - PAD_X} y2={AXIS_Y} className="stroke-white/10" />
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((p, i) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r={4} fill="currentColor" opacity={hovered === i ? 1 : 0} />
            <circle
              cx={p.x}
              cy={p.y}
              r={12}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <title>
                {p.label}: {p.value.toLocaleString("en-US")} students
              </title>
            </circle>
          </g>
        ))}
      </svg>

      <div className="relative mt-2 h-4 text-2xs text-paperDim" aria-hidden="true">
        {points.map((p) => (
          <span key={p.label} className="absolute top-0 -translate-x-1/2" style={{ left: `${(p.x / WIDTH) * 100}%` }}>
            {p.label}
          </span>
        ))}
      </div>
    </div>
  );
}
