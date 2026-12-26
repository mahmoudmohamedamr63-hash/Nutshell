"use client";

import { subjectSlug } from "@/lib/routes";
import { cn } from "@/lib/utils";

interface SubjectDiagramProps {
  subject: string;
  className?: string;
}

/**
 * Handcrafted geometric SVG illustrations for all 12 Nutshell STEM subjects.
 * Styled in the Editorial Swiss Lab palette (mahogany ink, oxblood crimson,
 * warm caramel, botanical sage) with restrained, centered CSS motion.
 */
export function SubjectDiagram({ subject, className }: SubjectDiagramProps) {
  const rawSlug = subjectSlug(subject);
  const slug = rawSlug === "geologyy" ? "geology" : rawSlug;

  return (
    <svg
      viewBox="0 0 260 170"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("h-full w-full select-none", className)}
    >
      {slug === "mathematics" && <MathDiagram />}
      {slug === "physics" && <PhysicsDiagram />}
      {slug === "chemistry" && <ChemistryDiagram />}
      {slug === "biology" && <BiologyDiagram />}
      {slug === "mechanics" && <MechanicsDiagram />}
      {slug === "geology" && <GeologyDiagram />}
      {slug === "english" && <EnglishDiagram />}
      {slug === "arabic" && <ArabicDiagram />}
      {slug === "french" && <FrenchDiagram />}
      {slug === "german" && <GermanDiagram />}
      {slug === "islamic-religion" && <IslamicDiagram />}
      {slug === "christian-religion" && <ChristianDiagram />}
      {![
        "mathematics",
        "physics",
        "chemistry",
        "biology",
        "mechanics",
        "geology",
        "english",
        "arabic",
        "french",
        "german",
        "islamic-religion",
        "christian-religion",
      ].includes(slug) && <PhysicsDiagram />}
    </svg>
  );
}

/* 1. Mathematics — Bell Curve & Riemann Integration Partitions */
function MathDiagram() {
  return (
    <g>
      <circle cx="132" cy="90" r="64" fill="#8A1F18" fillOpacity="0.05" />
      <path
        d="M 60 112 A 74 74 0 0 1 204 112"
        stroke="#8A1F18"
        strokeOpacity="0.26"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      <path
        d="M 38 136 C 72 126, 98 54, 132 54 C 166 54, 192 126, 226 136 L 226 146 L 38 146 Z"
        fill="#8A1F18"
        fillOpacity="0.09"
      />
      <g stroke="#8A1F18" strokeOpacity="0.28" strokeWidth="1.1">
        <line x1="66" y1="120" x2="66" y2="146" />
        <line x1="88" y1="92" x2="88" y2="146" />
        <line x1="110" y1="64" x2="110" y2="146" />
        <line x1="154" y1="64" x2="154" y2="146" />
        <line x1="176" y1="92" x2="176" y2="146" />
        <line x1="198" y1="120" x2="198" y2="146" />
      </g>
      <line
        x1="132"
        y1="34"
        x2="132"
        y2="146"
        stroke="#1A110E"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      <line x1="34" y1="146" x2="232" y2="146" stroke="#1A110E" strokeWidth="1.5" />
      <polygon points="236,146 228,142 228,150" fill="#1A110E" />
      <line x1="34" y1="146" x2="34" y2="28" stroke="#1A110E" strokeWidth="1.5" />
      <polygon points="34,24 30,32 38,32" fill="#1A110E" />
      <path
        d="M 38 136 C 72 126, 98 54, 132 54 C 166 54, 192 126, 226 136"
        stroke="#1A110E"
        strokeWidth="2"
        strokeLinecap="round"
        className="svg-trace-curve"
      />
      <g className="svg-float-gentle">
        <circle cx="66" cy="120" r="3.4" fill="#8A1F18" />
        <circle cx="88" cy="92" r="3.4" fill="#8A1F18" />
        <circle cx="110" cy="64" r="3.4" fill="#8A1F18" />
        <circle cx="132" cy="54" r="4.4" fill="#8A1F18" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="154" cy="64" r="3.4" fill="#8A1F18" />
        <circle cx="176" cy="92" r="3.4" fill="#8A1F18" />
        <circle cx="198" cy="120" r="3.4" fill="#8A1F18" />
      </g>
      <path
        d="M 216 44 L 218.5 50.5 L 225 53 L 218.5 55.5 L 216 62 L 213.5 55.5 L 207 53 L 213.5 50.5 Z"
        fill="#C97D32"
        fillOpacity="0.65"
        className="svg-pulse-subtle"
      />
    </g>
  );
}

/* 2. Physics — Inclined Plane, Block & Force Vectors */
function PhysicsDiagram() {
  return (
    <g>
      <circle cx="48" cy="36" r="14" fill="#8A1F18" fillOpacity="0.06" />
      <path
        d="M 56 122 A 76 76 0 0 1 206 86"
        stroke="#8A1F18"
        strokeOpacity="0.34"
        strokeWidth="1.3"
        strokeDasharray="5 4"
      />
      <polygon
        points="40,146 216,146 216,62"
        fill="#8A1F18"
        fillOpacity="0.08"
        stroke="#1A110E"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <line x1="34" y1="146" x2="232" y2="146" stroke="#1A110E" strokeWidth="1.6" strokeLinecap="round" />
      <g className="svg-slide-incline">
        <g transform="translate(132 101) rotate(-25.5)">
          <rect
            x="-22"
            y="-28"
            width="44"
            height="28"
            rx="5"
            fill="#8A1F18"
            fillOpacity="0.82"
            stroke="#1A110E"
            strokeWidth="1.5"
          />
          <line x1="0" y1="-28" x2="0" y2="-62" stroke="#1A110E" strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="0,-68 -4.5,-58 4.5,-58" fill="#1A110E" />
          <line x1="22" y1="-14" x2="56" y2="-14" stroke="#8A1F18" strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="62,-14 52,-18.5 52,-9.5" fill="#8A1F18" />
        </g>
        <line x1="126" y1="90" x2="126" y2="132" stroke="#1A110E" strokeWidth="1.8" strokeLinecap="round" />
        <polygon points="126,138 121.5,128 130.5,128" fill="#1A110E" />
        <circle cx="126" cy="90" r="3.2" fill="#FFFFFF" stroke="#1A110E" strokeWidth="1.4" />
      </g>
    </g>
  );
}

/* 3. Chemistry — Benzene Ring & Molecular Orbitals */
function ChemistryDiagram() {
  return (
    <g>
      <circle cx="130" cy="86" r="56" fill="#C97D32" fillOpacity="0.06" />
      <circle
        cx="130"
        cy="86"
        r="64"
        stroke="#C97D32"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      <polygon
        points="130,44 166,65 166,107 130,128 94,107 94,65"
        fill="#C97D32"
        fillOpacity="0.09"
        stroke="#1A110E"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <line x1="130" y1="53" x2="158" y2="69" stroke="#8A1F18" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="158" y1="103" x2="130" y2="119" stroke="#8A1F18" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="102" y1="103" x2="102" y2="69" stroke="#8A1F18" strokeWidth="1.5" strokeLinecap="round" />
      <circle
        cx="130"
        cy="86"
        r="18"
        stroke="#C97D32"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
      <g stroke="#1A110E" strokeWidth="1.4" strokeLinecap="round">
        <line x1="130" y1="44" x2="130" y2="25" />
        <line x1="166" y1="65" x2="188" y2="53" />
        <line x1="166" y1="107" x2="188" y2="119" />
        <line x1="94" y1="107" x2="72" y2="119" />
      </g>
      <g className="svg-float-gentle">
        <circle cx="130" cy="23" r="5" fill="#8A1F18" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="190" cy="52" r="6" fill="#C97D32" stroke="#1A110E" strokeWidth="1.3" />
        <circle cx="190" cy="120" r="4.5" fill="#1A110E" />
        <circle cx="70" cy="120" r="5.5" fill="#8A1F18" fillOpacity="0.85" />
      </g>
    </g>
  );
}

/* 4. Biology — Double Helix & Base Pairs */
function BiologyDiagram() {
  return (
    <g>
      <circle cx="130" cy="86" r="58" fill="#2D6A4F" fillOpacity="0.06" />
      <path
        d="M 48 118 A 84 84 0 0 1 212 118"
        stroke="#2D6A4F"
        strokeOpacity="0.24"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      <g stroke="#2D6A4F" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round">
        <line x1="66" y1="74" x2="66" y2="98" />
        <line x1="88" y1="62" x2="88" y2="110" />
        <line x1="110" y1="70" x2="110" y2="102" />
        <line x1="150" y1="70" x2="150" y2="102" />
        <line x1="172" y1="62" x2="172" y2="110" />
        <line x1="194" y1="74" x2="194" y2="98" />
      </g>
      <path
        d="M 38 86 C 68 38, 102 38, 130 86 C 158 134, 192 134, 222 86"
        stroke="#1A110E"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="svg-trace-curve"
      />
      <path
        d="M 38 86 C 68 134, 102 134, 130 86 C 158 38, 192 38, 222 86"
        stroke="#2D6A4F"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="svg-trace-curve"
      />
      <g className="svg-float-gentle">
        <circle cx="88" cy="60" r="3.8" fill="#2D6A4F" />
        <circle cx="88" cy="112" r="3.8" fill="#8A1F18" />
        <circle cx="172" cy="60" r="3.8" fill="#8A1F18" />
        <circle cx="172" cy="112" r="3.8" fill="#2D6A4F" />
        <circle cx="130" cy="86" r="4.5" fill="#FFFFFF" stroke="#1A110E" strokeWidth="1.8" />
      </g>
    </g>
  );
}

/* 5. Mechanics — Projectile Trajectory, Velocity Components & Angle */
function MechanicsDiagram() {
  return (
    <g>
      <circle cx="132" cy="92" r="60" fill="#8A1F18" fillOpacity="0.05" />
      {/* Shaded parabolic envelope */}
      <path
        d="M 44 142 Q 130 22 216 142 Z"
        fill="#8A1F18"
        fillOpacity="0.07"
      />
      {/* Coordinate axes */}
      <line x1="44" y1="142" x2="232" y2="142" stroke="#1A110E" strokeWidth="1.5" strokeLinecap="round" />
      <polygon points="236,142 228,138 228,146" fill="#1A110E" />
      <line x1="44" y1="142" x2="44" y2="30" stroke="#1A110E" strokeWidth="1.5" strokeLinecap="round" />
      <polygon points="44,26 40,34 48,34" fill="#1A110E" />
      {/* Parabolic trajectory */}
      <path
        d="M 44 142 Q 130 22 216 142"
        stroke="#1A110E"
        strokeWidth="2"
        strokeDasharray="5 4"
        strokeLinecap="round"
        className="svg-trace-curve"
      />
      {/* Launch velocity vector v0 & angle arc */}
      <line x1="44" y1="142" x2="88" y2="80" stroke="#8A1F18" strokeWidth="2" strokeLinecap="round" />
      <polygon points="92,74 83,79 89,84" fill="#8A1F18" />
      <path d="M 68 142 A 24 24 0 0 0 58 122" stroke="#C97D32" strokeWidth="1.6" />
      {/* Max height reference line */}
      <line
        x1="130"
        y1="82"
        x2="130"
        y2="142"
        stroke="#8A1F18"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
      {/* Projectile at apex with horizontal velocity vx and gravity g */}
      <g className="svg-float-gentle">
        <line x1="130" y1="82" x2="170" y2="82" stroke="#1A110E" strokeWidth="1.8" strokeLinecap="round" />
        <polygon points="175,82 167,78 167,86" fill="#1A110E" />
        <line x1="130" y1="82" x2="130" y2="112" stroke="#C97D32" strokeWidth="1.8" strokeLinecap="round" />
        <polygon points="130,117 126,109 134,109" fill="#C97D32" />
        <circle cx="130" cy="82" r="6.5" fill="#8A1F18" stroke="#1A110E" strokeWidth="1.6" />
      </g>
      {/* Landing marker */}
      <circle cx="216" cy="142" r="3.5" fill="#8A1F18" />
    </g>
  );
}

/* 6. Geology — Stratified Rock Cross-Section, Mountain Crest & Tectonic Fault */
function GeologyDiagram() {
  return (
    <g>
      <circle cx="130" cy="88" r="58" fill="#C97D32" fillOpacity="0.06" />
      <path
        d="M 56 106 A 76 76 0 0 1 204 106"
        stroke="#C97D32"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      {/* Subtle mountain ridge crest behind strata */}
      <path
        d="M 48 68 L 82 38 L 112 58 L 148 32 L 188 60 L 212 68"
        stroke="#1A110E"
        strokeOpacity="0.38"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="#C97D32"
        fillOpacity="0.06"
      />
      {/* Left tectonic block — 3 distinct rock strata */}
      <path d="M 48 76 Q 92 70 132 75 L 128 96 Q 88 92 48 97 Z" fill="#C97D32" fillOpacity="0.16" />
      <path d="M 48 97 Q 88 92 128 96 L 124 118 Q 86 114 48 119 Z" fill="#8A1F18" fillOpacity="0.11" />
      <path d="M 48 119 Q 86 114 124 118 L 120 142 L 48 142 Z" fill="#1A110E" fillOpacity="0.07" />
      <path
        d="M 48 76 Q 92 70 132 75 L 120 142 L 48 142 Z"
        stroke="#1A110E"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M 48 97 Q 88 92 128 96" stroke="#1A110E" strokeOpacity="0.55" strokeWidth="1.1" />
      <path d="M 48 119 Q 86 114 124 118" stroke="#1A110E" strokeOpacity="0.55" strokeWidth="1.1" />

      {/* Right uplifted tectonic block — shifted up cleanly along fault */}
      <path d="M 134 62 Q 174 58 212 64 L 212 85 Q 174 80 130 84 Z" fill="#C97D32" fillOpacity="0.2" />
      <path d="M 130 84 Q 174 80 212 85 L 212 108 Q 174 103 126 107 Z" fill="#8A1F18" fillOpacity="0.14" />
      <path d="M 126 107 Q 174 103 212 108 L 212 142 L 120 142 Z" fill="#1A110E" fillOpacity="0.08" />
      <path
        d="M 134 62 Q 174 58 212 64 L 212 142 L 120 142 Z"
        stroke="#1A110E"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M 130 84 Q 174 80 212 85" stroke="#1A110E" strokeOpacity="0.55" strokeWidth="1.1" />
      <path d="M 126 107 Q 174 103 212 108" stroke="#1A110E" strokeOpacity="0.55" strokeWidth="1.1" />

      {/* Sedimentary texture accents (sandstone stippling & dashes) */}
      <g fill="#8A1F18" fillOpacity="0.45">
        <circle cx="68" cy="86" r="1.4" />
        <circle cx="88" cy="84" r="1.4" />
        <circle cx="108" cy="86" r="1.4" />
        <circle cx="154" cy="72" r="1.4" />
        <circle cx="176" cy="73" r="1.4" />
        <circle cx="196" cy="75" r="1.4" />
      </g>

      {/* Primary Fault Line & Opposing Slip Arrows */}
      <line x1="140" y1="42" x2="117" y2="152" stroke="#8A1F18" strokeWidth="2.2" strokeLinecap="round" />
      <g className="svg-float-gentle">
        <line x1="145" y1="90" x2="149" y2="72" stroke="#8A1F18" strokeWidth="1.6" strokeLinecap="round" />
        <polygon points="150,67 145,74 152,75" fill="#8A1F18" />
        <line x1="116" y1="96" x2="112" y2="114" stroke="#1A110E" strokeWidth="1.6" strokeLinecap="round" />
        <polygon points="111,119 116,112 109,111" fill="#1A110E" />
      </g>
    </g>
  );
}

/* 7. English — Open Classic Book, Serif Typography 'Aa' & Fountain Pen Nib */
function EnglishDiagram() {
  return (
    <g>
      <circle cx="130" cy="86" r="58" fill="#8A1F18" fillOpacity="0.05" />
      <path
        d="M 56 108 A 76 76 0 0 1 204 108"
        stroke="#8A1F18"
        strokeOpacity="0.22"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      {/* Open Book Pages */}
      <path
        d="M 46 58 C 74 52, 106 54, 130 66 L 130 136 C 106 126, 74 124, 46 130 Z"
        fill="#FFFFFF"
        stroke="#1A110E"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M 214 58 C 186 52, 154 54, 130 66 L 130 136 C 154 126, 186 124, 214 130 Z"
        fill="#FBF6EE"
        stroke="#1A110E"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Bottom page thickness */}
      <path d="M 46 130 L 46 136 C 74 130, 106 132, 130 142 C 154 132, 186 130, 214 136 L 214 130" stroke="#1A110E" strokeWidth="1.2" strokeOpacity="0.5" />
      {/* Left page: Classic Serif 'Aa' + Text Lines */}
      <text
        x="62"
        y="94"
        fill="#8A1F18"
        fontFamily="Georgia, serif"
        fontSize="26"
        fontWeight="700"
      >
        Aa
      </text>
      <g stroke="#1A110E" strokeOpacity="0.32" strokeWidth="1.4" strokeLinecap="round">
        <line x1="62" y1="106" x2="114" y2="108" />
        <line x1="62" y1="115" x2="106" y2="117" />
      </g>
      {/* Right page: Editorial quotation marks & paragraph lines */}
      <text
        x="144"
        y="92"
        fill="#C97D32"
        fontFamily="Georgia, serif"
        fontSize="30"
        fontWeight="700"
      >
        “
      </text>
      <g stroke="#1A110E" strokeOpacity="0.34" strokeWidth="1.4" strokeLinecap="round">
        <line x1="164" y1="84" x2="198" y2="82" />
        <line x1="146" y1="98" x2="198" y2="95" />
        <line x1="146" y1="108" x2="192" y2="105" />
        <line x1="146" y1="118" x2="180" y2="116" />
      </g>
      {/* Floating Fountain Pen Nib */}
      <g className="svg-float-gentle">
        <g transform="translate(184 52) rotate(36)">
          <path
            d="M 0 -20 L 9 4 L 4 14 L -4 14 L -9 4 Z"
            fill="#8A1F18"
            fillOpacity="0.88"
            stroke="#1A110E"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <line x1="0" y1="-20" x2="0" y2="2" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="0" cy="3" r="2" fill="#FFFFFF" />
          <rect x="-5" y="14" width="10" height="5" rx="1.5" fill="#1A110E" />
        </g>
      </g>
    </g>
  );
}

/* 8. Arabic — لغة الضاد: Centered Arabesque Medallion, Arabic 'ض' & Reed Calligraphy Pen */
function ArabicDiagram() {
  return (
    <g>
      {/* Centered soft halo */}
      <circle cx="130" cy="86" r="58" fill="#8A1F18" fillOpacity="0.05" />
      {/* Properly centered 8-pointed Arabesque geometric star (2 overlapping squares) */}
      <rect
        x="86"
        y="42"
        width="88"
        height="88"
        rx="4"
        fill="#C97D32"
        fillOpacity="0.06"
        stroke="#C97D32"
        strokeOpacity="0.4"
        strokeWidth="1.2"
      />
      <rect
        x="86"
        y="42"
        width="88"
        height="88"
        rx="4"
        transform="rotate(45 130 86)"
        fill="#8A1F18"
        fillOpacity="0.05"
        stroke="#8A1F18"
        strokeOpacity="0.38"
        strokeWidth="1.2"
      />
      {/* Crisp inner circular parchment medallion */}
      <circle cx="130" cy="86" r="38" fill="#FFFFFF" stroke="#1A110E" strokeWidth="1.6" />
      <circle
        cx="130"
        cy="86"
        r="33"
        stroke="#C97D32"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      {/* Clean Arabic 'ض' (لغة الضاد) centered inside medallion */}
      <text
        x="130"
        y="99"
        textAnchor="middle"
        fill="#1A110E"
        fontFamily="'Amiri', 'Traditional Arabic', Georgia, serif"
        fontSize="44"
        fontWeight="700"
      >
        ض
      </text>
      {/* Diagonal Reed Calligraphy Qalam floating gently */}
      <g className="svg-float-gentle">
        <g transform="translate(182 54) rotate(38)">
          <rect
            x="-4.5"
            y="-28"
            width="9"
            height="42"
            rx="3"
            fill="#C97D32"
            fillOpacity="0.88"
            stroke="#1A110E"
            strokeWidth="1.4"
          />
          <polygon
            points="-4.5,14 4.5,14 0,25"
            fill="#1A110E"
            stroke="#1A110E"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <line x1="-4.5" y1="8" x2="4.5" y2="8" stroke="#1A110E" strokeWidth="1.2" />
        </g>
        {/* Subtle ink diamond accent */}
        <polygon points="82,118 86,122 82,126 78,122" fill="#8A1F18" />
      </g>
    </g>
  );
}

/* 9. French — Architectural Eiffel Tower Silhouette, Lattice Decks & Parisian Arch */
function FrenchDiagram() {
  return (
    <g>
      <circle cx="130" cy="88" r="58" fill="#8A1F18" fillOpacity="0.05" />
      <path
        d="M 58 118 A 74 74 0 0 1 202 118"
        stroke="#8A1F18"
        strokeOpacity="0.24"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      {/* Ground line */}
      <line x1="56" y1="144" x2="204" y2="144" stroke="#1A110E" strokeWidth="1.6" strokeLinecap="round" />
      {/* Eiffel Tower filled silhouette */}
      <path
        d="M 130 22 L 133 34 C 134 68, 148 112, 174 144 L 154 144 C 148 128, 140 120, 130 120 C 120 120, 112 128, 106 144 L 86 144 C 112 112, 126 68, 127 34 Z"
        fill="#8A1F18"
        fillOpacity="0.1"
        stroke="#1A110E"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Inner hollow truss openings */}
      <polygon points="130,52 135,84 125,84" fill="#FFFFFF" stroke="#1A110E" strokeWidth="1.2" />
      <polygon points="124,90 136,90 144,112 116,112" fill="#FFFFFF" stroke="#1A110E" strokeWidth="1.2" />
      {/* Lattice X-bracing */}
      <line x1="125" y1="90" x2="142" y2="112" stroke="#8A1F18" strokeOpacity="0.45" strokeWidth="1" />
      <line x1="135" y1="90" x2="118" y2="112" stroke="#8A1F18" strokeOpacity="0.45" strokeWidth="1" />
      {/* Observation Decks */}
      <rect x="103" y="111" width="54" height="5" rx="2" fill="#8A1F18" stroke="#1A110E" strokeWidth="1.3" />
      <rect x="115" y="84" width="30" height="4.5" rx="2" fill="#C97D32" stroke="#1A110E" strokeWidth="1.3" />
      <rect x="123" y="42" width="14" height="4" rx="1.5" fill="#1A110E" />
      {/* Spire beacon */}
      <g className="svg-pulse-subtle">
        <circle cx="130" cy="22" r="3.5" fill="#8A1F18" />
        <circle cx="130" cy="22" r="8" stroke="#8A1F18" strokeOpacity="0.35" strokeWidth="1.1" />
      </g>
      {/* Subtle architectural French 'FR' / accent arc */}
      <path d="M 108 144 A 22 22 0 0 1 152 144" stroke="#8A1F18" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 3" />
    </g>
  );
}

/* 10. German — Architectural Brandenburg Gate (Brandenburger Tor) */
function GermanDiagram() {
  return (
    <g>
      <circle cx="130" cy="88" r="58" fill="#C97D32" fillOpacity="0.06" />
      <path
        d="M 52 108 A 80 80 0 0 1 208 108"
        stroke="#1A110E"
        strokeOpacity="0.2"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      {/* Stepped Plinth Base */}
      <rect x="46" y="138" width="168" height="7" rx="2" fill="#1A110E" fillOpacity="0.12" stroke="#1A110E" strokeWidth="1.5" />
      {/* 6 Classical Doric Columns */}
      {[64, 88, 112, 148, 172, 196].map((x) => (
        <g key={x}>
          <rect
            x={x - 5}
            y="72"
            width="10"
            height="66"
            fill="#FFFFFF"
            stroke="#1A110E"
            strokeWidth="1.5"
          />
          <line x1={x} y1="76" x2={x} y2="134" stroke="#1A110E" strokeOpacity="0.22" strokeWidth="1" />
          <rect x={x - 7} y="69" width="14" height="3.5" rx="1" fill="#C97D32" stroke="#1A110E" strokeWidth="1.1" />
        </g>
      ))}
      {/* Main Horizontal Entablature Frieze */}
      <rect x="48" y="56" width="164" height="13" rx="2" fill="#FBF6EE" stroke="#1A110E" strokeWidth="1.6" />
      <line x1="56" y1="62.5" x2="204" y2="62.5" stroke="#8A1F18" strokeWidth="1.6" strokeDasharray="8 6" />
      {/* Central Attic Pedestal */}
      <rect x="98" y="42" width="64" height="14" rx="2" fill="#8A1F18" fillOpacity="0.86" stroke="#1A110E" strokeWidth="1.5" />
      {/* Stylized Quadriga Crown Emblem */}
      <g className="svg-float-gentle">
        <path
          d="M 112 42 L 118 30 L 130 24 L 142 30 L 148 42"
          fill="#C97D32"
          fillOpacity="0.24"
          stroke="#1A110E"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="130" cy="24" r="3.5" fill="#C97D32" stroke="#1A110E" strokeWidth="1.2" />
      </g>
    </g>
  );
}

/* 11. Islamic Religion — Pointed Mihrab Arch, Crescent Moon & Centered 8-Pointed Star */
function IslamicDiagram() {
  return (
    <g>
      <circle cx="130" cy="88" r="58" fill="#2D6A4F" fillOpacity="0.06" />
      {/* Outer Pointed Islamic Arch (Mihrab) */}
      <path
        d="M 74 144 L 74 88 C 74 56, 102 36, 130 26 C 158 36, 186 56, 186 88 L 186 144 Z"
        fill="#FFFFFF"
        stroke="#1A110E"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Inner Decorative Arch Trim */}
      <path
        d="M 82 144 L 82 90 C 82 62, 106 44, 130 35 C 154 44, 178 62, 178 90 L 178 144"
        fill="#2D6A4F"
        fillOpacity="0.06"
        stroke="#2D6A4F"
        strokeOpacity="0.5"
        strokeWidth="1.3"
        strokeDasharray="4 3"
      />
      {/* Ground line */}
      <line x1="58" y1="144" x2="202" y2="144" stroke="#1A110E" strokeWidth="1.6" strokeLinecap="round" />

      {/* Centered Crescent Moon (Hilal) + 8-Pointed Star (Rub el Hizb) */}
      <g className="svg-float-gentle">
        <path
          d="M 136 62 A 28 28 0 1 0 136 118 A 22 22 0 1 1 136 62 Z"
          fill="#C97D32"
          fillOpacity="0.88"
          stroke="#1A110E"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Clean 8-pointed star nestled in the crescent */}
        <g transform="translate(144 90)">
          <rect
            x="-7"
            y="-7"
            width="14"
            height="14"
            fill="#2D6A4F"
            fillOpacity="0.85"
            stroke="#1A110E"
            strokeWidth="1.1"
          />
          <rect
            x="-7"
            y="-7"
            width="14"
            height="14"
            transform="rotate(45)"
            fill="#2D6A4F"
            fillOpacity="0.85"
            stroke="#1A110E"
            strokeWidth="1.1"
          />
          <circle cx="0" cy="0" r="2.2" fill="#FFFFFF" />
        </g>
      </g>
    </g>
  );
}

/* 12. Christian Religion — Cathedral Stained-Glass Arch, Rose Tracery & Classical Cross */
function ChristianDiagram() {
  return (
    <g>
      <circle cx="130" cy="88" r="58" fill="#8A1F18" fillOpacity="0.05" />
      {/* Cathedral Arch Window Frame */}
      <path
        d="M 76 144 L 76 82 C 76 48, 102 28, 130 28 C 158 28, 184 48, 184 82 L 184 144 Z"
        fill="#FFFFFF"
        stroke="#1A110E"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Inner stained-glass rose ring behind cross */}
      <circle
        cx="130"
        cy="74"
        r="30"
        fill="#C97D32"
        fillOpacity="0.08"
        stroke="#C97D32"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeDasharray="4 3"
      />
      {/* Subtle Radiant Rays */}
      <g stroke="#C97D32" strokeOpacity="0.5" strokeWidth="1.3" strokeLinecap="round" className="svg-pulse-subtle">
        <line x1="108" y1="52" x2="115" y2="59" />
        <line x1="152" y1="52" x2="145" y2="59" />
        <line x1="108" y1="96" x2="115" y2="89" />
        <line x1="152" y1="96" x2="145" y2="89" />
      </g>
      {/* Classical Proportioned Cross */}
      <g className="svg-float-gentle">
        <path
          d="M 124 44 L 136 44 L 136 68 L 158 68 L 158 80 L 136 80 L 136 128 L 124 128 L 124 80 L 102 80 L 102 68 L 124 68 Z"
          fill="#8A1F18"
          fillOpacity="0.88"
          stroke="#1A110E"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="130" cy="74" r="3" fill="#FBF6EE" />
      </g>
      {/* Ground line */}
      <line x1="58" y1="144" x2="202" y2="144" stroke="#1A110E" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}
