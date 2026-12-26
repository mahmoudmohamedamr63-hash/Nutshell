# Nutshell Pro — Frontend Architecture & Portfolio Documentation

Nutshell Pro is a Grade 10 & 11 STEM learning platform and educator console built with **Next.js 14 (App Router)**, **React 18**, **TypeScript**, and **Tailwind CSS**.

## 1. Visual Identity & Design Architecture

- **Three Unified Surface Families**:
  - **Dark Walnut & Charcoal (`inkDark #0e0c0a`, `inkRaised #14110e`, `panel #191512`, `panelSoft #221c17`)**: Used on the public homepage, student dashboard, exam workspace, and administrator console.
  - **Archival Warm Cream (`cream #f6f2ea`, `creamDeep #eee8dd`, `paperInk #221c15`)**: Used for long-form concept reading (`CourseViewer`) and the complete curriculum directory to provide comfortable academic contrast.
  - **Warm Paper (`paper #fdfbf9`, `surface #ffffff`, `ink #110e0c`)**: Used for authentication and legal documentation.
- **Walnut Copper & Harmonized Semantic Accents**:
  - Brand copper (`brand #a65322`, `brandSoft #d98e5f`, `sand #f4e2d1`) paired with botanical sage (`sage #4d7c5b` / `sageSoft #88b896`), terracotta clay (`clay #b84a39` / `claySoft #e28475`), and antique ochre (`ochre #9e6b24`). Zero neon or default Tailwind alert colors.
- **Typography**:
  - Single family (`Manrope` via `next/font/google`) across all headings, body copy, and controls, with `tabular-nums` enforced on all counters, timers, and curriculum codes (`LO 1.2`).

## 2. Signature 3D-Depth Scroll Architecture

- **Single `requestAnimationFrame` Scroll Loop (`src/lib/scroll.ts`)**:
  - Advances Lenis smooth scrolling and notifies subscribed scroll stages (`Hero.tsx`, `Subjects.tsx`, `HowItWorks.tsx`) directly via DOM transforms without triggering React state re-renders during scroll.
- **Six-Layer Photographic Walnut-Brain Hero (`src/components/landing/Hero.tsx`)**:
  - Six registered WebP layers (`sky`, `moonscape`, `earth`, `astronaut`, `frame`, `ground` in desktop `d/` and mobile `m/` cuts) move at distinct focal depths in response to scroll progress and subtle pointer movement.
- **Scroll-Drawn Walnut-Brain Curriculum Path (`src/components/landing/HowItWorks.tsx`)**:
  - Four sculpted Walnut-Brain Medallions (`01 Subject` → `02 Objective` → `03 Concept` → `04 Mastery`) connected by golden-copper SVG filaments that ink themselves via `strokeDashoffset` and `getPointAtLength` as the user scrolls.

## 3. Live Backend-Driven Metrics (`usePlatformCatalog`)

- **Zero Hardcoded Curriculum Counts**:
  - `src/hooks/usePlatformCatalog.ts` and `src/lib/mock/demoApi.ts` (`getLivePlatformCatalog()` / `GET /catalog`) compute every number displayed on the Homepage, About page, Subjects Explorer, Dashboard, and Command Palette directly from the active data store:
    - `totalSubjects`, `publishedSubjects`, `totalUnits`, `totalConcepts`, `publishedConcepts`, `totalObjectives`, `avgConceptMinutes`, `totalAssessments`, `totalQuestions`, and `totalResources`.
  - Any creation, edit, or deletion of a Lesson, Learning Objective, Exam, or Site Content entry in `/admin` (or from a connected backend via `NEXT_PUBLIC_API_URL`) immediately updates the metrics across the entire application.

## 4. Portfolio & Usability Features

- **Global Command Palette (`⌘K` / `Ctrl+K`)**:
  - Accessible from any page via keyboard shortcut or the navbar search button (`src/components/layout/CommandPalette.tsx`). Searches live across all subjects, learning objectives, concepts, assessments, PDF resources, and workspace views.
- **Student Concept Viewer (`src/components/learning/CourseViewer.tsx`)**:
  - Includes a live top reading progress bar, Focus Mode (`F`), keyboard concept navigation (`←`/`→` or `P`/`N`), unified Markdown + LaTeX math rendering, normalized YouTube/Vimeo/MP4 `VideoPlayer`, and inline PDF resource previewing.
- **Resilient Timed Assessments (`src/app/assessments/[examId]/page.tsx`)**:
  - Automatically saves selected answers and active question index to `sessionStorage` so refreshing mid-exam never loses student work, alongside keyboard shortcuts (`1–4` / `A–D` to select options, `←`/`→` to navigate).

## 5. Running Locally

```bash
cd frontend
npm install
npm run typecheck
npm run lint
npm run build
npm run dev
```

## 6. Verification, Route Inventory & Backend Handoff

### Available Scripts (`frontend/package.json`)

- `npm run typecheck` — Runs `tsc --noEmit` across all Next.js App Router pages, hooks, and domain models.
- `npm run lint` — Runs `next lint` (`eslint-config-next/core-web-vitals`).
- `npm run build` — Compiles the production Next.js bundle and verifies static/dynamic route types.
- `npm run format:check` — Checks code formatting via Prettier and `prettier-plugin-tailwindcss`.

### Demo Authentication Entry Points & Limitations

- When `NEXT_PUBLIC_API_URL` is unset (`IS_DEMO === true`), `/signin` authenticates against the local in-memory store (`mahmoud@nutshell.edu` for students, or `admin@nutshell.edu` / `admin@nutshell.edu.eg` for administrators).
- Demo mode writes a non-HttpOnly `nutshell_demo_session` cookie (`student` or `admin`) so `frontend/middleware.ts` enforces protected route redirects and student-vs-admin role separation on refresh.
- **Limitation**: `nutshell_demo_session` is strictly a local/demo convenience when `NEXT_PUBLIC_API_URL` is unset. In production, authentication relies on the backend-issued `HttpOnly` `nutshell_session` cookie.

### Complete Application Route Inventory

- **Public Marketing & Legal**: `/`, `/about`, `/privacy`, `/terms`
- **Authentication**: `/signin`, `/signup`, `/forgot-password`, `/reset-password`
- **Student Workspace (Protected)**: `/dashboard`, `/subjects`, `/subjects/[subject]`, `/assessments`, `/assessments/[examId]`, `/events`, `/resources`, `/profile`, `/settings`, `/help`
- **Administrator Console (Protected, Role-Gated)**: `/admin`, `/admin/[section]` (`outcomes`, `lessons`, `questions`, `exams`, `events`, `students`, `team`, `content`)
