import type { ConceptResource } from "@/lib/models";
import { structuredReadingToMarkdown } from "@/lib/models";

export interface ReadingSection {
  heading: string;
  body: string;
}

export interface Concept {
  id: string;
  title: string;
  summary: string;
  /** Length of the written lesson */
  minutes: number;
  /** Length of the lesson video, e.g. "9:40" */
  videoLength: string;
  /** Validated video source URL (YouTube, Vimeo, or direct MP4/WebM) */
  videoUrl?: string;
  videoCaption?: string;
  /** Full Markdown reading content (equations, tables, lists, headings, callouts) */
  explanation?: string;
  resources?: ConceptResource[];
  reading: {
    title: string;
    intro: string;
    keyIdea: string;
    sections: ReadingSection[];
  };
}

export interface Course {
  objectiveCode: string;
  objectiveTitle: string;
  objectiveDescription?: string;
  /** The quiz or exam that closes the objective. Ids match lib/mock/assessments. */
  assessment?: { id: string; label: string };
  /** Concepts shown as finished until the student's own progress has loaded. */
  completedByDefault: string[];
  concepts: Concept[];
}

export const INITIAL_RESOURCES: ConceptResource[] = [
  {
    id: "res-phys-newton",
    title: "Newton's Laws & Free-Body Equilibrium Reference Sheet",
    description: "Vector decomposition, inclined plane equations, normal force rules, and action-reaction pairs.",
    type: "pdf",
    url: "/resources/physics-newton-reference.pdf",
    subjectId: 2,
    subject: "Physics",
    lo: "LO 1.2",
    conceptId: "force-acceleration",
    pages: 1,
    fileSize: "1.5 KB",
  },
  {
    id: "res-chem-kinetics",
    title: "Chemical Kinetics, Rate Laws & Activation Energy Guide",
    description: "Differential and integrated rate laws, rate constant units by order, and Arrhenius parameters.",
    type: "pdf",
    url: "/resources/chemistry-kinetics-reference.pdf",
    subjectId: 3,
    subject: "Chemistry",
    lo: "LO 2.1",
    conceptId: "rate-laws",
    pages: 1,
    fileSize: "1.4 KB",
  },
  {
    id: "res-math-integration",
    title: "Integration Techniques & Fundamental Theorem Summary",
    description: "u-substitution, integration by parts (LIATE), partial fractions, and trigonometric substitutions.",
    type: "pdf",
    url: "/resources/math-integration-reference.pdf",
    subjectId: 1,
    subject: "Mathematics",
    lo: "LO 3.4",
    conceptId: "substitution",
    pages: 1,
    fileSize: "1.4 KB",
  },
  {
    id: "res-bio-membrane",
    title: "Fluid Mosaic Membrane & Cellular Transport Reference",
    description: "Phospholipid bilayer amphipathicity, facilitated diffusion, osmosis, and Na+/K+ ATPase pump.",
    type: "pdf",
    url: "/resources/biology-membrane-reference.pdf",
    subjectId: 4,
    subject: "Biology",
    lo: "LO 1.1",
    conceptId: "membrane-structure",
    pages: 1,
    fileSize: "1.4 KB",
  },
  {
    id: "res-mech-energy",
    title: "Work, Kinetic Energy & Conservation Equations",
    description: "Work-energy theorem, conservative forces, gravitational potential energy, and braking distance.",
    type: "pdf",
    url: "/resources/mechanics-energy-reference.pdf",
    subjectId: 11,
    subject: "Mechanics",
    lo: "LO 2.1",
    conceptId: "work",
    pages: 1,
    fileSize: "1.4 KB",
  },
];

const PHYSICS: Course = {
  objectiveCode: "LO 1.2",
  objectiveTitle: "Newton's Laws of Motion",
  objectiveDescription:
    "Analyze inertial frames, resolve two-dimensional forces on horizontal and inclined surfaces, and apply Newton's three laws of motion.",
  assessment: { id: "physics-newton", label: "Objective quiz" },
  completedByDefault: [ ],
  concepts: [
    {
      id: "first-law",
      title: "Newton's first law",
      summary: "An object keeps its state of motion unless a net force acts on it.",
      minutes: 10,
      videoLength: "9:40",
      videoUrl: "https://www.youtube.com/watch?v=kKKM8Y-u7ds",
      videoCaption: "9:40 · Inertial frames, equilibrium, and balanced forces",
      resources: [INITIAL_RESOURCES[0]],
      reading: {
        title: "Inertia and balanced forces",
        intro:
          "An object at rest stays at rest, and an object in motion keeps moving at constant velocity, unless a net external force acts on it. This resistance to any change in velocity is called inertia, and mass is its quantitative measure.",
        keyIdea: "Zero net force means zero acceleration (ΣF = 0 ⇔ a = 0), not necessarily zero motion.",
        sections: [
          {
            heading: "Balanced forces and equilibrium",
            body: "When the vector sum of all forces acting on a body equals zero, the body is in translational equilibrium:\n\n$$\\sum \\vec{F} = 0 \\implies \\vec{a} = 0$$\n\nA book resting on a horizontal table experiences downward gravitational weight $W = mg$ balanced by the upward normal force $N$ from the table, so its acceleration is zero.",
          },
          {
            heading: "Constant velocity vs. rest",
            body: "| State of Motion | Velocity $\\vec{v}$ | Acceleration $\\vec{a}$ | Net Force $\\sum \\vec{F}$ |\n| :--- | :--- | :--- | :--- |\n| Static equilibrium | $0\\text{ m/s}$ | $0\\text{ m/s}^2$ | $0\\text{ N}$ |\n| Dynamic equilibrium | Constant $\\vec{v} \\neq 0$ | $0\\text{ m/s}^2$ | $0\\text{ N}$ |\n| Accelerated motion | Changing $\\vec{v}$ | $\\vec{a} \\neq 0$ | $m\\vec{a}$ |\n\nA puck sliding across frictionless ice keeps its speed and direction indefinitely because only a change in velocity requires a net force.",
          },
        ],
      },
    },
    {
      id: "force-acceleration",
      title: "Force and acceleration",
      summary: "The net force on an object equals its mass times its acceleration.",
      minutes: 14,
      videoLength: "12:10",
      videoUrl: "https://www.youtube.com/watch?v=kKKM8Y-u7ds",
      videoCaption: "12:10 · Resolving force components at an angle and applying F = ma",
      resources: [INITIAL_RESOURCES[0]],
      reading: {
        title: "F = ma and vector components",
        intro:
          "Newton's second law links the vector sum of forces on an object to its acceleration. The acceleration points in the exact direction of the net force, scales linearly with the net force, and is inversely proportional to mass.",
        keyIdea: "a = F_net / m. When forces act at an angle, resolve them into orthogonal axes first.",
        sections: [
          {
            heading: "Working with components",
            body: "When a pulling force $F$ acts at an angle $\\theta$ above a horizontal surface, only the horizontal component $F_x = F \\cos \\theta$ accelerates the block along the surface:\n\n$$a_x = \\frac{F \\cos \\theta - f_k}{m}$$\n\nFor a $5\\text{ kg}$ block pulled by $20\\text{ N}$ at $30^\\circ$ on a frictionless surface ($f_k = 0$), the horizontal force is $20 \\cos 30^\\circ \\approx 17.32\\text{ N}$, giving $a_x = 17.32 / 5 \\approx 3.46\\text{ m/s}^2$.",
          },
          {
            heading: "SI units and dimensional consistency",
            body: "One newton ($1\\text{ N}$) is defined as the net force required to give a $1\\text{ kg}$ mass an acceleration of $1\\text{ m/s}^2$:\n\n$$1\\text{ N} = 1\\text{ kg}\\cdot\\text{m/s}^2$$\n\nTherefore, accelerating a $2\\text{ kg}$ mass at $3\\text{ m/s}^2$ requires a net force of $F = 2 \\times 3 = 6\\text{ N}$.",
          },
        ],
      },
    },
    {
      id: "action-reaction",
      title: "Action and reaction",
      summary: "Forces always come in pairs, and the two forces act on different objects.",
      minutes: 11,
      videoLength: "8:25",
      videoUrl: "https://www.youtube.com/watch?v=kKKM8Y-u7ds",
      videoCaption: "8:25 · Identifying third-law force pairs in multi-body systems",
      resources: [INITIAL_RESOURCES[0]],
      reading: {
        title: "Newton's third law",
        intro:
          "Whenever body A exerts a force on body B, body B simultaneously exerts a force of equal magnitude and opposite direction on body A. Both forces are of the exact same physical interaction type.",
        keyIdea: "Action and reaction never act on the same object, so they never cancel each other.",
        sections: [
          {
            heading: "Why the pair does not cancel",
            body: "Forces only cancel in an equilibrium sum when they act on the **same** free-body diagram:\n\n$$\\vec{F}_{A \\to B} = -\\vec{F}_{B \\to A}$$\n\nWhen you push against a wall, your push acts on the wall while the wall's normal force acts on your hands.",
          },
          {
            heading: "Propulsion and everyday systems",
            body: "- **Rocket propulsion:** Expelled exhaust gas is pushed backward by the combustion chamber; the gas pushes the rocket forward with equal thrust.\n- **Swimming:** A swimmer pushes water backward; the reaction force from the water propels the swimmer forward.\n- **Walking:** Your foot pushes backward against the ground via static friction; the ground pushes you forward.",
          },
        ],
      },
    },
  ],
};

const CHEMISTRY: Course = {
  objectiveCode: "LO 2.1",
  objectiveTitle: "Chemical Kinetics and Rates",
  objectiveDescription:
    "Determine differential rate laws from experimental data, evaluate rate constant units, and interpret activation energy and catalysis.",
  assessment: { id: "chemistry-kinetics", label: "Objective quiz" },
  completedByDefault: ["rate-laws"],
  concepts: [
    {
      id: "rate-laws",
      title: "Rate laws and rate constants",
      summary: "How the speed of a reaction depends on the concentration of its reactants.",
      minutes: 13,
      videoLength: "11:05",
      videoUrl: "https://www.youtube.com/watch?v=6mAqX31RRJU",
      videoCaption: "11:05 · Differential rate laws, reaction order, and rate constant units",
      resources: [INITIAL_RESOURCES[1]],
      reading: {
        title: "Rate = k[A]ⁿ",
        intro:
          "A differential rate law expresses the instantaneous reaction rate as a function of reactant concentrations raised to experimentally determined powers.",
        keyIdea: "The reaction order n is found by experiment; it cannot be read from stoichiometric coefficients.",
        sections: [
          {
            heading: "Reaction order and scaling",
            body: "For a single-reactant rate law:\n\n$$\\text{Rate} = k[A]^n$$\n\nFor $\\text{Rate} = k[A]^2$ (second order), doubling $[A]$ multiplies the rate by $2^2 = 4$. For a first-order reaction ($n = 1$), doubling $[A]$ doubles the rate.",
          },
          {
            heading: "Units of the rate constant k",
            body: "| Overall Order | Rate Law Expression | Units of $k$ |\n| :--- | :--- | :--- |\n| Zero order ($n=0$) | $\\text{Rate} = k$ | $\\text{M}\\cdot\\text{s}^{-1}$ |\n| First order ($n=1$) | $\\text{Rate} = k[A]$ | $\\text{s}^{-1}$ |\n| Second order ($n=2$) | $\\text{Rate} = k[A]^2$ | $\\text{M}^{-1}\\cdot\\text{s}^{-1}$ |",
          },
        ],
      },
    },
    {
      id: "activation-energy",
      title: "Activation energy and catalysts",
      summary: "Why some collisions lead to a reaction and others do not.",
      minutes: 12,
      videoLength: "10:20",
      videoUrl: "https://www.youtube.com/watch?v=6mAqX31RRJU",
      videoCaption: "10:20 · Collision theory, Maxwell-Boltzmann distributions, and catalysts",
      resources: [INITIAL_RESOURCES[1]],
      reading: {
        title: "The energy barrier",
        intro:
          "Colliding molecules react only when their relative kinetic energy meets or exceeds the activation energy $E_a$ and their geometry matches the transition-state orientation.",
        keyIdea: "A catalyst lowers Eₐ via an alternative pathway without altering ΔH or the equilibrium constant K.",
        sections: [
          {
            heading: "Temperature and the Arrhenius equation",
            body: "The rate constant $k$ depends exponentially on temperature $T$ according to the Arrhenius relation:\n\n$$k = A e^{-E_a / (RT)}$$\n\nRaising temperature shifts the Maxwell-Boltzmann distribution so a substantially larger fraction of collisions exceeds $E_a$.",
          },
          {
            heading: "Catalytic pathways",
            body: "A catalyst provides an alternative reaction mechanism with a lower activation energy barrier $E_{a,\\text{cat}} < E_a$. It accelerates both the forward and reverse reactions equally and is regenerated at the end of the cycle.",
          },
        ],
      },
    },
    {
      id: "half-life",
      title: "Half-life",
      summary: "How long it takes for half of a reactant to be used up.",
      minutes: 10,
      videoLength: "8:50",
      videoUrl: "https://www.youtube.com/watch?v=6mAqX31RRJU",
      videoCaption: "8:50 · First-order exponential decay and half-life calculations",
      resources: [INITIAL_RESOURCES[1]],
      reading: {
        title: "Half-life of a first-order reaction",
        intro:
          "The half-life $t_{1/2}$ is the time required for the concentration of a reactant to decrease to exactly half of its initial value $[A]_0$.",
        keyIdea: "For a first-order reaction, t₁/₂ = ln(2) / k is constant and independent of [A]₀.",
        sections: [
          {
            heading: "Counting half-lives",
            body: "$$[A]_t = [A]_0 \\left(\\frac{1}{2}\\right)^{t / t_{1/2}} \\quad \\text{where} \\quad t_{1/2} = \\frac{\\ln 2}{k} \\approx \\frac{0.693}{k}$$\n\nAfter one half-life $50\\%$ remains, after two $25\\%$, and after three $12.5\\%$. With $t_{1/2} = 20\\text{ s}$, an elapsed time of $60\\text{ s}$ equals $3$ half-lives, leaving $(1/2)^3 = 12.5\\%$ of the reactant.",
          },
          {
            heading: "Comparison with other orders",
            body: "Only first-order reactions exhibit a concentration-independent half-life. For a second-order reaction ($t_{1/2} = 1 / (k[A]_0)$), each successive half-life takes twice as long as the previous one.",
          },
        ],
      },
    },
  ],
};

const MATHEMATICS: Course = {
  objectiveCode: "LO 3.4",
  objectiveTitle: "Integration Techniques",
  objectiveDescription:
    "Evaluate indefinite and definite integrals using u-substitution, integration by parts, partial fraction decomposition, and trigonometric substitution.",
  assessment: { id: "math-integration", label: "Objective quiz" },
  completedByDefault: ["substitution", "by-parts", "partial-fractions", "definite-integrals"],
  concepts: [
    {
      id: "substitution",
      title: "Substitution",
      summary: "Rewrite an integral in a simpler variable.",
      minutes: 12,
      videoLength: "10:35",
      videoUrl: "https://www.youtube.com/watch?v=rfG8ce4nNh0",
      videoCaption: "10:35 · Reversing the chain rule with u-substitution and trigonometric substitution",
      resources: [INITIAL_RESOURCES[2]],
      reading: {
        title: "u-substitution and trigonometric substitution",
        intro:
          "Integration by substitution reverses the chain rule of differentiation. By identifying an inner function u = g(x) whose differential du = g'(x) dx appears in the integrand, we transform the integral into a simpler variable.",
        keyIdea: "Look for a composite function paired with a constant multiple of its inner derivative.",
        sections: [
          {
            heading: "Algebraic u-substitution",
            body: "$$\\int 2x \\cos(x^2)\\,dx$$\n\nLet $u = x^2$ so that $du = 2x\\,dx$. The integral simplifies directly to:\n\n$$\\int \\cos(u)\\,du = \\sin(u) + C = \\sin(x^2) + C$$",
          },
          {
            heading: "Trigonometric substitution",
            body: "| Radical Form | Substitution | Pythagorean Identity Used |\n| :--- | :--- | :--- |\n| $\\sqrt{a^2 - x^2}$ | $x = a \\sin\\theta$ | $1 - \\sin^2\\theta = \\cos^2\\theta$ |\n| $\\sqrt{a^2 + x^2}$ | $x = a \\tan\\theta$ | $1 + \\tan^2\\theta = \\sec^2\\theta$ |\n| $\\sqrt{x^2 - a^2}$ | $x = a \\sec\\theta$ | $\\sec^2\\theta - 1 = \\tan^2\\theta$ |",
          },
        ],
      },
    },
    {
      id: "by-parts",
      title: "Integration by parts",
      summary: "Integrate a product of two functions.",
      minutes: 14,
      videoLength: "12:45",
      videoUrl: "https://www.youtube.com/watch?v=rfG8ce4nNh0",
      videoCaption: "12:45 · Product rule inversion and LIATE selection",
      resources: [INITIAL_RESOURCES[2]],
      reading: {
        title: "∫ u dv = uv − ∫ v du",
        intro:
          "Integration by parts reverses the product rule. Partition the integrand into u (which you differentiate to obtain du) and dv (which you integrate to obtain v).",
        keyIdea: "Choose u so that differentiating it makes the remaining integral ∫ v du simpler.",
        sections: [
          {
            heading: "Worked example",
            body: "To evaluate $\\int x e^x\\,dx$, choose $u = x$ and $dv = e^x\\,dx$. Then $du = dx$ and $v = e^x$:\n\n$$\\int x e^x\\,dx = x e^x - \\int e^x\\,dx = x e^x - e^x + C$$",
          },
          {
            heading: "Choosing u (LIATE guideline)",
            body: "Select $u$ according to whichever function class appears first: **L**ogarithmic, **I**nverse trigonometric, **A**lgebraic ($x^n$), **T**rigonometric, **E**xponential.",
          },
        ],
      },
    },
    {
      id: "partial-fractions",
      title: "Partial fractions",
      summary: "Split a rational function into simpler terms.",
      minutes: 13,
      videoLength: "11:30",
      videoUrl: "https://www.youtube.com/watch?v=rfG8ce4nNh0",
      videoCaption: "11:30 · Decomposing proper rational functions into linear factors",
      resources: [INITIAL_RESOURCES[2]],
      reading: {
        title: "Decomposing rational functions",
        intro:
          "A proper rational function P(x)/Q(x) whose denominator factors into linear or irreducible quadratic terms can be decomposed into a sum of simpler fractions that integrate to logarithms or arctangents.",
        keyIdea: "Factor the denominator completely first, then equate numerator coefficients.",
        sections: [
          {
            heading: "Worked example",
            body: "Since $x^2 - 1 = (x - 1)(x + 1)$, we decompose:\n\n$$\\frac{1}{x^2 - 1} = \\frac{1}{2}\\left(\\frac{1}{x - 1} - \\frac{1}{x + 1}\\right)$$\n\nIntegrating term by term yields $\\frac{1}{2}\\ln|x - 1| - \\frac{1}{2}\\ln|x + 1| + C = \\frac{1}{2}\\ln\\left|\\frac{x - 1}{x + 1}\\right| + C$.",
          },
          {
            heading: "When it applies",
            body: "Partial fractions requires $\\deg P(x) < \\deg Q(x)$. If the numerator has degree greater than or equal to the denominator, perform polynomial long division first.",
          },
        ],
      },
    },
    {
      id: "definite-integrals",
      title: "Definite integrals",
      summary: "Evaluate an integral between two limits.",
      minutes: 11,
      videoLength: "9:15",
      videoUrl: "https://www.youtube.com/watch?v=rfG8ce4nNh0",
      videoCaption: "9:15 · Fundamental Theorem of Calculus and net signed area",
      resources: [INITIAL_RESOURCES[2]],
      reading: {
        title: "The fundamental theorem of calculus",
        intro:
          "A definite integral computes the net signed area bounded by y = f(x) over [a, b]. If F is any antiderivative of a continuous function f, then the definite integral equals F(b) − F(a).",
        keyIdea: "Find an antiderivative F(x), then evaluate F(b) − F(a).",
        sections: [
          {
            heading: "Worked example",
            body: "$$\\int_0^\\pi \\sin x\\,dx = \\Big[-\\cos x\\Big]_0^\\pi = (-\\cos \\pi) - (-\\cos 0) = 1 + 1 = 2$$",
          },
          {
            heading: "Changing limits during substitution",
            body: "When applying $u = g(x)$ to a definite integral $\\int_a^b f(g(x))g'(x)\\,dx$, transform the bounds directly to $u_1 = g(a)$ and $u_2 = g(b)$ so you evaluate $F(u_2) - F(u_1)$ without back-substituting.",
          },
        ],
      },
    },
  ],
};

const BIOLOGY: Course = {
  objectiveCode: "LO 1.1",
  objectiveTitle: "The Cell Membrane",
  objectiveDescription:
    "Describe the fluid mosaic model of phospholipid bilayers and compare passive diffusion, osmosis, and ATP-driven active transport.",
  completedByDefault: [],
  concepts: [
    {
      id: "membrane-structure",
      title: "Membrane structure",
      summary: "A double layer of phospholipids with proteins embedded in it.",
      minutes: 10,
      videoLength: "8:30",
      videoUrl: "https://www.youtube.com/watch?v=QqSF_UJcfBc",
      videoCaption: "8:30 · Phospholipid amphipathicity, integral proteins, and cholesterol",
      resources: [INITIAL_RESOURCES[3]],
      reading: {
        title: "The fluid mosaic model",
        intro:
          "Biological membranes are built from an amphipathic phospholipid bilayer. Each phospholipid features a polar, hydrophilic phosphate head facing the aqueous cytosol or extracellular fluid and two nonpolar, hydrophobic fatty acid tails oriented inward.",
        keyIdea: "The membrane is a two-dimensional fluid in which lipids and proteins diffuse laterally.",
        sections: [
          {
            heading: "Integral and peripheral proteins",
            body: "Proteins are embedded within or bound to the bilayer surface. Transmembrane channel and carrier proteins create selective hydrophilic pathways, whereas glycoproteins and receptors mediate cell-to-cell recognition and signal transduction.",
          },
          {
            heading: "Cholesterol as a fluidity buffer",
            body: "In eukaryotic animal cells, sterol rings of cholesterol intercalate between phospholipid tails—preventing excessive packing at low temperatures and restraining excessive fluidity at high temperatures.",
          },
        ],
      },
    },
    {
      id: "passive-transport",
      title: "Passive transport",
      summary: "Movement across the membrane that needs no energy from the cell.",
      minutes: 12,
      videoLength: "10:10",
      videoUrl: "https://www.youtube.com/watch?v=QqSF_UJcfBc",
      videoCaption: "10:10 · Simple diffusion, facilitated transport channels, and osmotic water potential",
      resources: [INITIAL_RESOURCES[3]],
      reading: {
        title: "Diffusion and osmosis",
        intro:
          "Solutes spontaneously diffuse down their electrochemical or concentration gradient (from higher to lower concentration) without cellular ATP expenditure.",
        keyIdea: "Passive transport always moves substances down their concentration gradient (ΔG < 0).",
        sections: [
          {
            heading: "Facilitated diffusion",
            body: "Charged ions ($\\text{Na}^+$, $\\text{K}^+$, $\\text{Ca}^{2+}$) and polar molecules (glucose) cannot cross the hydrophobic core directly. They cross via specific channel or carrier proteins down their gradient.",
          },
          {
            heading: "Osmosis and tonicity",
            body: "Osmosis is the net diffusion of water across a selectively permeable membrane from a hypotonic solution (higher water potential, lower solute concentration) toward a hypertonic solution.",
          },
        ],
      },
    },
    {
      id: "active-transport",
      title: "Active transport",
      summary: "Moving substances against their gradient, using energy.",
      minutes: 11,
      videoLength: "9:20",
      videoUrl: "https://www.youtube.com/watch?v=QqSF_UJcfBc",
      videoCaption: "9:20 · ATP-driven pumps, Na+/K+ ATPase stoichiometry, and vesicular bulk transport",
      resources: [INITIAL_RESOURCES[3]],
      reading: {
        title: "Pumps and ATP",
        intro:
          "Active transport concentrates solutes against their electrochemical gradient (from lower to higher concentration) by coupling transport to ATP hydrolysis or an existing ion gradient.",
        keyIdea: "Active transport requires carrier pumps and metabolic energy (ATP) to move solutes uphill.",
        sections: [
          {
            heading: "The sodium-potassium pump",
            body: "For every molecule of $\\text{ATP}$ hydrolyzed to $\\text{ADP} + \\text{P}_i$, the $\\text{Na}^+/\\text{K}^+$ ATPase pump exports $3\\text{ Na}^+$ ions out of the cell and imports $2\\text{ K}^+$ ions into the cell, maintaining the resting membrane potential.",
          },
          {
            heading: "Bulk vesicular transport",
            body: "Macromolecules and particles cross the membrane via ATP-dependent vesicle fusion: **endocytosis** (phagocytosis and receptor-mediated uptake) brings cargo inward, while **exocytosis** secretes hormones and neurotransmitters outward.",
          },
        ],
      },
    },
  ],
};

const MECHANICS: Course = {
  objectiveCode: "LO 2.1",
  objectiveTitle: "Work and Energy",
  objectiveDescription:
    "Compute mechanical work done by constant forces, apply the work-kinetic energy theorem, and analyze conservation of mechanical energy.",
  assessment: { id: "midterm-mechanics", label: "Midterm exam" },
  completedByDefault: [],
  concepts: [
    {
      id: "work",
      title: "Work done by a force",
      summary: "Work measures how much energy a force transfers as it moves an object.",
      minutes: 12,
      videoLength: "10:00",
      videoUrl: "https://www.youtube.com/watch?v=2WS1sG9fhOk",
      videoCaption: "10:00 · Scalar dot product W = F·d cos θ and sign conventions",
      resources: [INITIAL_RESOURCES[4]],
      reading: {
        title: "W = F·d·cos θ",
        intro:
          "Mechanical work measures the energy transferred to or from an object by a force acting through a displacement d. Only the force component parallel to the displacement performs work.",
        keyIdea: "A force perpendicular to the displacement (θ = 90°) does zero mechanical work.",
        sections: [
          {
            heading: "Calculating mechanical work",
            body: "$$W = \\vec{F} \\cdot \\vec{d} = F d \\cos\\theta$$\n\nPulling a crate $5\\text{ m}$ across a floor with a $20\\text{ N}$ tension force at $60^\\circ$ above the horizontal transfers $W = 20 \\times 5 \\times \\cos 60^\\circ = 50\\text{ J}$ of energy ($1\\text{ J} = 1\\text{ N}\\cdot\\text{m}$).",
          },
          {
            heading: "Positive, zero, and negative work",
            body: "Work is positive when $0^\\circ \\le \\theta < 90^\\circ$ (speeding the body up), zero when $\\theta = 90^\\circ$ (such as normal force or centripetal force), and negative when $90^\\circ < \\theta \\le 180^\\circ$ (such as kinetic friction opposing motion).",
          },
        ],
      },
    },
    {
      id: "kinetic-energy",
      title: "Kinetic energy",
      summary: "The energy an object has because it is moving.",
      minutes: 11,
      videoLength: "9:35",
      videoUrl: "https://www.youtube.com/watch?v=2WS1sG9fhOk",
      videoCaption: "9:35 · Deriving KE = ½mv² and quadratic braking distance scaling",
      resources: [INITIAL_RESOURCES[4]],
      reading: {
        title: "The work-energy theorem",
        intro:
          "A body of mass m moving at speed v possesses translational kinetic energy KE = ½mv². The net work done by all forces acting on the body equals the change in its kinetic energy.",
        keyIdea: "W_net = ΔKE = ½mv_f² − ½mv_i².",
        sections: [
          {
            heading: "Worked example",
            body: "A $2\\text{ kg}$ object moving at $3\\text{ m/s}$ has kinetic energy:\n\n$$KE = \\frac{1}{2} m v^2 = \\frac{1}{2}(2\\text{ kg})(3\\text{ m/s})^2 = 9\\text{ J}$$\n\nDoubling the speed quadruples the kinetic energy because $KE \\propto v^2$.",
          },
          {
            heading: "Braking distance",
            body: "To bring a vehicle to rest ($KE_f = 0$), braking friction must do negative work $-f_k d = -\\frac{1}{2}mv^2$. Consequently, stopping distance scales with the square of initial speed ($d \\propto v^2$).",
          },
        ],
      },
    },
    {
      id: "energy-conservation",
      title: "Conservation of energy",
      summary: "Energy changes form but the total stays the same.",
      minutes: 13,
      videoLength: "11:15",
      videoUrl: "https://www.youtube.com/watch?v=2WS1sG9fhOk",
      videoCaption: "11:15 · Gravitational potential energy mgh and mechanical energy conservation",
      resources: [INITIAL_RESOURCES[4]],
      reading: {
        title: "Kinetic and potential energy",
        intro:
          "In an isolated system where only conservative forces (such as gravity or ideal springs) do work, total mechanical energy E_mech = KE + PE remains constant throughout the motion.",
        keyIdea: "KE_i + PE_i = KE_f + PE_f when non-conservative work (friction/drag) is zero.",
        sections: [
          {
            heading: "Free fall from rest",
            body: "A ball dropped from height $h = 5\\text{ m}$ converts gravitational potential energy $PE = mgh$ into kinetic energy:\n\n$$\\frac{1}{2}mv^2 = mgh \\implies v = \\sqrt{2gh} = \\sqrt{2(9.8)(5)} \\approx 9.9\\text{ m/s}$$",
          },
          {
            heading: "Accounting for friction",
            body: "When kinetic friction acts over distance $d$, mechanical energy decreases by the thermal energy dissipated: $E_{\\text{mech},f} = E_{\\text{mech},i} - f_k d$.",
          },
        ],
      },
    },
  ],
};

// Enrich each concept with its unified markdown string so Admin and Student share the exact same content representation.
for (const course of [PHYSICS, CHEMISTRY, MATHEMATICS, BIOLOGY, MECHANICS]) {
  for (const concept of course.concepts) {
    if (!concept.explanation) {
      concept.explanation = structuredReadingToMarkdown(concept.reading);
    }
  }
}

export const COURSES: Record<string, Course> = {
  physics: PHYSICS,
  chemistry: CHEMISTRY,
  mathematics: MATHEMATICS,
  biology: BIOLOGY,
  mechanics: MECHANICS,
};

/** Subjects that already have lessons. The rest show a "not open yet" page. */
export const COURSE_SLUGS = Object.keys(COURSES);

export function getCourse(subjectSlug: string): Course | undefined {
  return COURSES[subjectSlug];
}
