# Backend integration

The frontend is built against a centralized TypeScript domain model (`src/lib/models.ts` and `src/lib/admin.ts`) and a
unified demo API store (`src/lib/mock/demoApi.ts`). This document lists every endpoint and contract the FastAPI / Python
backend provides (or will provide in the learner phase) so the mock handlers can be replaced cleanly. Every call site in
the code is marked with `// TODO(api): METHOD /path`, so `grep -rn "TODO(api)" src` always lists the active integration points.

## How the frontend reaches the API

| Item      | Behaviour                                                                                                     |
| --------- | ------------------------------------------------------------------------------------------------------------- |
| Client    | `src/lib/api.ts`, a thin `fetch` wrapper (`apiRequest<T>(path, options)`)                                     |
| Base URL  | `NEXT_PUBLIC_API_URL`, for example `http://localhost:8000` (see `.env.local.example`)                         |
| Demo mode | With `NEXT_PUBLIC_API_URL` unset, `apiRequest` is answered by `src/lib/mock/demoApi.ts`                       |
| Format    | JSON in, JSON out. `204 No Content` is fine for writes                                                        |
| Session   | Cookie based (`nutshell_session` HttpOnly cookie in production; `nutshell_demo_session` in demo mode only)     |
| Errors    | Any non-2xx response becomes an `ApiError` whose message is read from `{ detail }`                            |

## Unified Domain Architecture (`src/lib/models.ts`)

1. **Canonical Subject → Learning Objective → Concepts Hierarchy**:
   - Subjects (`src/lib/mock/subjects.ts` and `src/lib/subjectAssets.ts`) map to locally stored original SVG artwork in
     `public/subjects/*.svg`.
   - Learning Outcomes (`LearningOutcomeRecord`) define canonical `code` (e.g. `"LO 1.2"`), `title`, `description`,
     `order`, `published`, and `subjectId`.
   - Admin Lesson Editor (`AdminLessons.tsx`), Question Bank (`AdminQuestionBank.tsx`), Exam Builder (`AdminExams.tsx`),
     and Student Concept Viewer (`CourseViewer.tsx`) share the same LO identifiers and adapters
     (`structuredReadingToMarkdown` and `markdownToStructuredReading`).

2. **Reusable Embedded Video Player (`src/components/learning/VideoPlayer.tsx`)**:
   - Normalizes YouTube (`watch?v=`, `youtu.be/`, `embed/`), Vimeo (`vimeo.com/`, `player.vimeo.com/video/`), and
     direct HTML5 video files (`.mp4`, `.webm`, `.ogg`) via `normalizeVideoSource()`.
   - Never passes ordinary YouTube or Vimeo page URLs to an HTML `<video>` element.
   - Used identically in the Admin Lesson Editor preview and the Student Concept Viewer.

3. **Question Bank & Assessment Question Types (`UnifiedQuestion`)**:
   - Supports `multiple_choice`, `true_false`, `numeric` (with `correctAnswer` and `numericTolerance`), and `short_text`,
     plus optional scientific diagram `figure` keys (`force-angle`, `inclined-plane`, `reaction-energy`, `membrane-transport`, `riemann-integral`, `projectile-arc`)
     or `imageUrl`.
   - Backward-compatible with `backend/admin.py` (`options` keyed `A`-`D` and `correctKey`).

4. **Unified Events (`EventInput` / `EventDetail`)**:
   - Bridges the student-facing `/events` page (`title`, `description`, `startsAt`, `endsAt`, `location`, `url`, `published`)
     with the backend `/admin/events` contract (`type`, `text`, `href`, `occurredAt`, `subjectId`, `userId`).

## Shared API semantics

### Timestamps and events

The API is the source of truth for time. Every timestamp sent by the backend must be an ISO 8601 UTC string with a `Z`
suffix, for example `2026-10-19T14:30:00Z`.

### Authentication and permissions

The production session is represented by the `nutshell_session` HttpOnly cookie. In demo mode (`NEXT_PUBLIC_API_URL`
unset), `src/lib/auth.ts` sets a separate client-side `nutshell_demo_session` cookie so `middleware.ts` can verify
protected routes (`/dashboard`, `/subjects`, `/assessments`, `/events`, `/resources`, `/profile`, `/settings`, `/help`,
`/admin`), refresh cleanly, and enforce student vs. admin role boundaries without pretending to be server-side auth.

## Endpoints

### Auth

| Endpoint                     | Request body                                                          | Response                                       | Used in                                 |
| ---------------------------- | --------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------- |
| `POST /auth/login`           | `{ email, password, remember }`                                       | `200 { role: "student" \| "admin" }` + cookie  | `app/signin/page.tsx`                   |
| `POST /auth/register`        | `{ role, grade?, adminCode?, subjectIds?, fullName, email, password }`| `201 { status: "created" \| "pending" }`       | `app/signup/page.tsx`                   |
| `POST /auth/forgot-password` | `{ email }`                                                           | `204`                                          | `app/forgot-password/page.tsx`          |
| `POST /auth/reset-password`  | `{ token, password }`                                                 | `204` or `400`                                 | `components/auth/ResetPasswordForm.tsx` |
| `POST /auth/logout`          | none                                                                  | `204`                                          | `lib/auth.ts`                           |
| `POST /auth/change-password` | `{ currentPassword, newPassword }`                                    | `204` or `400`/`401`                           | `app/(account)/settings/page.tsx`       |

### Current user

| Endpoint                        | Request body                       | Response                                                             |
| ------------------------------- | ---------------------------------- | -------------------------------------------------------------------- |
| `GET /me`                       |                                    | `{ name, email, grade, role, isOwner }`                              |
| `PATCH /me`                     | `{ name, email }`                  | updated user, or `204`                                               |
| `GET /me/notifications`         |                                    | `{ assessments: boolean, lessons: boolean, weekly: boolean }`        |
| `PATCH /me/notifications`       | `{ assessments, lessons, weekly }` | `204`                                                                |
| `GET /me/stats`                 |                                    | `{ conceptsCompleted, assessmentsPassed, averageScore, streakDays }` |
| `GET /me/study-time?range=week` |                                    | `{ targetHours, days: [{ day: "Mon", hours: 3 }, ...] }`             |
| `POST /support`                 | `{ message }`                      | `204`                                                                |

### Learning, Events & Resources

| Endpoint                       | Request body             | Response                                                       |
| ------------------------------ | ------------------------ | -------------------------------------------------------------- |
| `GET /subjects`                |                          | `Subject[]`                                                    |
| `GET /subjects/:slug/course`   |                          | `Course` (supports optional `?lo=` filter), or `404`           |
| `PUT /concepts/:id/completion` | `{ completed: boolean }` | `204`                                                          |
| `GET /concepts/:id/video`      |                          | `{ url, durationSeconds }`                                     |
| `GET /dashboard`               |                          | `{ upcoming: UpcomingAssessment[], activity: ActivityEvent[] }`|
| `GET /events`                  |                          | `EventDetail[]`                                                |
| `GET /resources`               |                          | `ConceptResource[]`                                            |
| `GET /notifications`           |                          | `Notification[]`                                               |
| `POST /notifications/read`     | none                     | `204`                                                          |

### Assessments

| Endpoint                              | Request body            | Response                        |
| ------------------------------------- | ----------------------- | ------------------------------- |
| `GET /assessments?type=objective`     |                         | `LOExam[]`                      |
| `GET /assessments?type=comprehensive` |                         | `ComprehensiveExam[]`           |
| `GET /assessments/:examId/questions`  |                         | `ExamQuestion[]`                |
| `POST /assessments/:examId/attempts`  | `{ answers, timedOut }` | `AttemptResult`                 |

### Admin Console (`/admin/*`)

| Endpoint                                       | Request body             | Response                      | Used in                             |
| ---------------------------------------------- | ------------------------ | ----------------------------- | ----------------------------------- |
| `GET /admin/me`                                |                          | `AdminMe`                     | `components/admin/AdminConsole.tsx` |
| `GET /admin/overview`                          |                          | `OverviewData`                | `views/AdminOverview.tsx`           |
| `GET /admin/outcomes[?subject=id]`             |                          | `LearningOutcomeRecord[]`     | `views/AdminOutcomes.tsx`           |
| `POST /admin/outcomes`, `PUT .../:id`          | `LearningOutcomeInput`   | `LearningOutcomeRecord`       | `views/AdminOutcomes.tsx`           |
| `DELETE /admin/outcomes/:id`                   |                          | `204`                         | `views/AdminOutcomes.tsx`           |
| `GET /admin/concepts[?subject=id]`             |                          | `ConceptSummary[]`            | `views/AdminLessons.tsx`            |
| `GET /admin/concepts/:id`                      |                          | `ConceptDetail`               | `views/AdminLessons.tsx`            |
| `POST /admin/concepts`, `PUT /admin/concepts/:id` | `ConceptInput`        | `201 { id }`, `204`           | `views/AdminLessons.tsx`            |
| `DELETE /admin/concepts/:id`                   |                          | `204`                         | `views/AdminLessons.tsx`            |
| `GET /admin/question-bank[?subject=id]`        |                          | `BankQuestion[]`              | `views/AdminQuestionBank.tsx`       |
| `POST /admin/question-bank`, `PUT .../:id`     | `BankQuestionInput`      | `201 { id }`, `204`           | `views/AdminQuestionBank.tsx`       |
| `DELETE /admin/question-bank/:id`              |                          | `204`                         | `views/AdminQuestionBank.tsx`       |
| `GET /admin/exams`, `GET /admin/exams/:id`     |                          | `ExamSummary[]`, `ExamDetail` | `views/AdminExams.tsx`              |
| `POST /admin/exams`, `PUT /admin/exams/:id`    | `ExamInput`              | `201 { id }`, `204`           | `views/AdminExams.tsx`              |
| `DELETE /admin/exams/:id`                      |                          | `204`                         | `views/AdminExams.tsx`              |
| `GET /admin/events`, `POST`, `PUT`, `DELETE`   | `EventInput`             | `EventSummary[]`, `201`/`204` | `views/AdminEvents.tsx`             |
| `GET /admin/students`                          |                          | `StudentRow[]`                | `views/AdminStudents.tsx`           |
| `GET /admin/team`, `approve`, `reject`, `revoke`| `{ subjectIds }`        | `TeamData`, `204`             | `views/AdminTeam.tsx`               |
| `GET /admin/content`, `PUT /admin/content`     | `ContentItem`            | `ContentItem[]`, `204`        | `views/AdminContent.tsx`            |
