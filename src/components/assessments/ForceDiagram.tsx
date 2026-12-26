import type { QuestionFigureKey } from "@/lib/models";

interface ForceDiagramProps {
  figure?: QuestionFigureKey;
}

/**
 * Conceptually accurate scientific diagrams for exam questions and previews:
 *   - `force-angle`: 5 kg block pulled by 20 N at 30° above the horizontal
 *   - `inclined-plane`: Block on an inclined plane at angle θ showing N, mg, F, and friction f
 *   - `reaction-energy`: Uncatalyzed vs. catalyzed reaction coordinate activation-energy curve
 *   - `riemann-integral`: Definite integral area under sin(x) from 0 to π
 *   - `projectile-arc`: Horizontal cliff launch projectile trajectory with constant v_x
 *   - `membrane-transport`: Phospholipid bilayer with transmembrane transport channel
 */
export function ForceDiagram({ figure = "force-angle" }: ForceDiagramProps) {
  if (figure === "inclined-plane") {
    return (
      <svg
        viewBox="0 0 320 200"
        role="img"
        aria-label="Free-body diagram of a block on an inclined plane at angle theta showing normal force N, weight mg, applied force F up the incline, and friction f"
        className="h-full w-full"
      >
        <defs>
          <marker
            id="incline-arrow-brand"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M0 0L10 5L0 10z" className="fill-brandSoft" />
          </marker>
          <marker
            id="incline-arrow-current"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M0 0L10 5L0 10z" fill="currentColor" fillOpacity="0.85" />
          </marker>
        </defs>

        <line x1="28" y1="166" x2="292" y2="166" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
        <path
          d="M 52 166 L 262 166 L 262 62 Z"
          fill="currentColor"
          fillOpacity="0.08"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="2"
        />

        <path d="M 102 166 A 50 50 0 0 0 96 144" fill="none" className="stroke-brandSoft" strokeWidth="2" />
        <text x="110" y="158" fontSize="11" className="fill-brandSoft">
          θ
        </text>

        <g transform="translate(158, 114) rotate(-26.3)">
          <rect
            x="-26"
            y="-34"
            width="52"
            height="34"
            rx="4"
            className="fill-brand/25"
            stroke="currentColor"
            strokeOpacity="0.85"
            strokeWidth="2"
          />
          <line
            x1="0"
            y1="-17"
            x2="0"
            y2="-72"
            className="stroke-brandSoft"
            strokeWidth="2.25"
            markerEnd="url(#incline-arrow-brand)"
          />
          <text x="6" y="-64" fontSize="11" className="fill-brandSoft">
            N
          </text>
          <line
            x1="26"
            y1="-17"
            x2="82"
            y2="-17"
            stroke="currentColor"
            strokeOpacity="0.85"
            strokeWidth="2.25"
            markerEnd="url(#incline-arrow-current)"
          />
          <text x="76" y="-24" fontSize="11" fill="currentColor" fillOpacity="0.85">
            F
          </text>
          <line
            x1="-26"
            y1="-10"
            x2="-66"
            y2="-10"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="1.75"
            markerEnd="url(#incline-arrow-current)"
          />
          <text x="-64" y="-16" fontSize="10" fill="currentColor" fillOpacity="0.65">
            f
          </text>
        </g>

        <circle cx="150" cy="99" r="3.5" fill="currentColor" />
        <line
          x1="150"
          y1="99"
          x2="150"
          y2="158"
          className="stroke-brandSoft"
          strokeWidth="2.25"
          markerEnd="url(#incline-arrow-brand)"
        />
        <text x="157" y="152" fontSize="11" className="fill-brandSoft">
          mg
        </text>
      </svg>
    );
  }

  if (figure === "membrane-transport") {
    return (
      <svg
        viewBox="0 0 320 200"
        role="img"
        aria-label="Phospholipid bilayer membrane with a transmembrane protein channel facilitating solute transport"
        className="h-full w-full"
      >
        {[42, 72, 102, 218, 248, 278].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="56" r="8" className="fill-brand/35 stroke-brandSoft" strokeWidth="1.75" />
            <line
              x1={cx - 3}
              y1="64"
              x2={cx - 3}
              y2="94"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <line
              x1={cx + 3}
              y1="64"
              x2={cx + 3}
              y2="94"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <circle cx={cx} cy="144" r="8" className="fill-brand/35 stroke-brandSoft" strokeWidth="1.75" />
            <line
              x1={cx - 3}
              y1="136"
              x2={cx - 3}
              y2="106"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <line
              x1={cx + 3}
              y1="136"
              x2={cx + 3}
              y2="106"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
          </g>
        ))}

        <rect
          x="128"
          y="42"
          width="24"
          height="116"
          rx="10"
          fill="currentColor"
          fillOpacity="0.12"
          stroke="currentColor"
          strokeOpacity="0.85"
          strokeWidth="2"
        />
        <rect
          x="168"
          y="42"
          width="24"
          height="116"
          rx="10"
          fill="currentColor"
          fillOpacity="0.12"
          stroke="currentColor"
          strokeOpacity="0.85"
          strokeWidth="2"
        />

        <line x1="160" y1="22" x2="160" y2="178" className="stroke-brandSoft" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx="160" cy="28" r="4" className="fill-brandSoft" />
        <circle cx="160" cy="100" r="4" fill="currentColor" />
        <circle cx="160" cy="172" r="4" className="fill-brandSoft" />
      </svg>
    );
  }

  if (figure === "reaction-energy") {
    return (
      <svg
        viewBox="0 0 320 200"
        role="img"
        aria-label="Reaction coordinate diagram comparing uncatalyzed activation energy Ea with a lower catalyzed pathway"
        className="h-full w-full"
      >
        <line x1="36" y1="165" x2="295" y2="165" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
        <line x1="36" y1="25" x2="36" y2="165" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
        <path
          d="M 36 125 L 85 125 C 120 125, 138 38, 168 38 C 198 38, 215 145, 250 145 L 290 145"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          d="M 85 125 C 120 125, 138 82, 168 82 C 198 82, 215 145, 250 145"
          fill="none"
          className="stroke-brandSoft"
          strokeWidth="2.5"
          strokeDasharray="5 4"
        />
        <line x1="168" y1="38" x2="168" y2="125" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3 3" />
        <text x="176" y="64" fontSize="11" fill="currentColor" fillOpacity="0.8">
          Eₐ (uncatalyzed)
        </text>
        <text x="176" y="102" fontSize="11" className="fill-brandSoft">
          Eₐ,cat (catalyzed)
        </text>
      </svg>
    );
  }

  if (figure === "riemann-integral") {
    return (
      <svg
        viewBox="0 0 320 200"
        role="img"
        aria-label="Area under y = sin(x) from x = 0 to x = pi"
        className="h-full w-full"
      >
        <line x1="30" y1="155" x2="290" y2="155" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
        <line x1="50" y1="30" x2="50" y2="170" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
        <path d="M 50 155 Q 160 -25, 270 155 Z" className="fill-brand/25 stroke-brandSoft" strokeWidth="2.5" />
        <text x="46" y="172" fontSize="11" fill="currentColor" fillOpacity="0.7">
          0
        </text>
        <text x="266" y="172" fontSize="11" fill="currentColor" fillOpacity="0.7">
          π
        </text>
        <text x="160" y="125" textAnchor="middle" fontSize="12" className="fill-brandSoft">
          Area = 2
        </text>
      </svg>
    );
  }

  if (figure === "projectile-arc") {
    return (
      <svg
        viewBox="0 0 320 200"
        role="img"
        aria-label="Horizontal projectile launched from a cliff showing constant horizontal velocity vector vx"
        className="h-full w-full"
      >
        <rect
          x="25"
          y="45"
          width="45"
          height="125"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeOpacity="0.4"
        />
        <line x1="25" y1="170" x2="295" y2="170" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
        <path
          d="M 70 45 Q 185 45, 265 170"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.5"
          strokeDasharray="5 4"
          strokeWidth="2"
        />
        <circle cx="70" cy="45" r="5" className="fill-brandSoft" />
        <line x1="70" y1="45" x2="120" y2="45" className="stroke-brandSoft" strokeWidth="2.5" />
        <circle cx="165" cy="78" r="5" className="fill-brandSoft" />
        <line x1="165" y1="78" x2="215" y2="78" className="stroke-brandSoft" strokeWidth="2.5" />
        <line x1="165" y1="78" x2="165" y2="115" stroke="currentColor" strokeOpacity="0.7" strokeWidth="2" />
        <text x="190" y="70" fontSize="11" className="fill-brandSoft">
          vₓ = const
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label="A block on a flat surface pulled by a 20 newton force at 30 degrees above the horizontal"
      className="h-full w-full"
    >
      <defs>
        <marker
          id="force-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10z" className="fill-brandSoft" />
        </marker>
      </defs>

      <line x1="20" y1="150" x2="300" y2="150" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      <rect
        x="110"
        y="102"
        width="70"
        height="48"
        rx="4"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeOpacity="0.5"
      />
      <text x="145" y="132" textAnchor="middle" fontSize="13" fill="currentColor" fillOpacity="0.8">
        5 kg
      </text>

      <line
        x1="180"
        y1="126"
        x2="268"
        y2="76"
        strokeWidth="2.5"
        markerEnd="url(#force-arrow)"
        className="stroke-brandSoft"
      />
      <text x="262" y="66" fontSize="13" className="fill-brandSoft">
        20 N
      </text>

      <line x1="180" y1="126" x2="240" y2="126" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="4 4" />
      <path d="M212 126 A32 32 0 0 0 208 110" fill="none" stroke="currentColor" strokeOpacity="0.6" />
      <text x="218" y="118" fontSize="12" fill="currentColor" fillOpacity="0.7">
        30°
      </text>
    </svg>
  );
}
