"use client";

import { useState } from "react";
import { BackLink } from "@/components/admin/BackLink";
import { DataState } from "@/components/admin/DataState";
import { ViewHeader } from "@/components/admin/ViewHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useApiData } from "@/hooks/useApiData";
import { formatDate, plural, timeAgo, type StudentRow } from "@/lib/admin";
import { getInitials } from "@/lib/utils";

const PER_PAGE = 6;

type GradeFilter = "all" | "10" | "11";

const GRADE_OPTIONS: { id: GradeFilter; label: string }[] = [
  { id: "all", label: "All grades" },
  { id: "10", label: "Grade 10" },
  { id: "11", label: "Grade 11" },
];

const COLUMNS = ["Student", "Grade", "Progress snapshot", "Joined", "Details"];

const PAGER_BUTTON =
  "flex h-8 w-8 items-center justify-center rounded-lg border border-borderSubtle text-paperDim transition-colors hover:bg-inkRaised disabled:cursor-not-allowed disabled:opacity-40";

export function AdminStudents() {
  const { data, error, isLoading, reload } = useApiData<StudentRow[]>("/admin/students");
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>("all");
  const [page, setPage] = useState(1);
  const [selectedStudent, setSelectedStudent] = useState<StudentRow | null>(null);

  if (selectedStudent) {
    return <StudentDetailView student={selectedStudent} onClose={() => setSelectedStudent(null)} />;
  }

  const query = search.toLowerCase().trim();
  const filtered = (data ?? []).filter(
    (student) =>
      (!query || student.name.toLowerCase().includes(query) || student.email.toLowerCase().includes(query)) &&
      (gradeFilter === "all" || student.grade === gradeFilter)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PER_PAGE;
  const pageItems = filtered.slice(start, start + PER_PAGE);

  function updateGradeFilter(grade: GradeFilter) {
    setGradeFilter(grade);
    setPage(1);
  }

  function updateSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setGradeFilter("all");
    setPage(1);
  }

  return (
    <section className="max-w-6xl" aria-labelledby="students-heading">
      <ViewHeader
        id="students-heading"
        title="Students"
        description={
          data
            ? `${plural(data.length, "student")} with an account. Select a student to inspect available profile, subject/LO progress, assessment results, and recent activity.`
            : "Students with an account."
        }
      />

      <DataState isLoading={isLoading} error={error} hasData={Boolean(data)} onRetry={reload} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex w-full items-center gap-2 rounded-lg border border-borderSubtle bg-inkRaised px-4 py-2.5 transition-colors focus-within:border-brand/50 sm:w-72">
          <Icon name="search" className="text-paperDim" />
          <label htmlFor="student-search" className="sr-only">
            Search students
          </label>
          <input
            id="student-search"
            type="search"
            placeholder="Search by name or email"
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
            className="w-full bg-transparent text-caption text-ink outline-none placeholder:text-paperDim"
          />
        </div>
        <SegmentedControl
          options={GRADE_OPTIONS}
          value={gradeFilter}
          onChange={updateGradeFilter}
          label="Filter by grade"
        />
      </div>

      {data && (
        <>
          <div className="panel-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="w-full min-w-table border-collapse text-left">
                <caption className="sr-only">Students</caption>
                <thead>
                  <tr className="border-b border-borderSubtle text-2xs text-paperDim">
                    {COLUMNS.map((column) => (
                      <th key={column} scope="col" className="px-5 py-3.5 font-medium">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageItems.length === 0 ? (
                    <tr>
                      <td colSpan={COLUMNS.length} className="py-12 text-center">
                        <div className="inline-flex flex-col items-center gap-2 text-paperDim">
                          <Icon name="user" size={8} />
                          <p className="text-caption">No students match these filters.</p>
                          <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-1 text-xs text-brandSoft hover:underline"
                          >
                            Clear filters
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    pageItems.map((student) => (
                      <tr
                        key={student.id}
                        className="border-b border-borderSubtle transition-colors last:border-0 hover:bg-inkRaised"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-2xs font-semibold text-brandSoft"
                              aria-hidden="true"
                            >
                              {getInitials(student.name)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-caption text-ink">{student.name}</p>
                              <p className="truncate text-xs text-paperDim">{student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-caption text-inkMuted">
                          {student.grade ? `Grade ${student.grade}` : "Not set"}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-paperDim">
                          {student.conceptsCompleted !== undefined ? (
                            <span>
                              {plural(student.conceptsCompleted, "concept")} ·{" "}
                              {student.averageScore !== undefined ? `${student.averageScore}% avg` : "No exams yet"}
                            </span>
                          ) : (
                            <span className="text-paperDim">Account created (no progress recorded yet)</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-paperDim">{formatDate(student.joined)}</td>
                        <td className="px-5 py-3.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSelectedStudent(student)}
                            aria-label={`Inspect ${student.name}`}
                          >
                            View details
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-paperDim" aria-live="polite">
              {filtered.length > 0
                ? `Showing ${start + 1}–${Math.min(start + PER_PAGE, filtered.length)} of ${filtered.length} students`
                : "No results"}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
                className={PAGER_BUTTON}
              >
                <Icon name="chevronLeft" />
              </button>
              <span className="text-caption text-paperDim">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
                className={PAGER_BUTTON}
              >
                <Icon name="chevronRight" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function StudentDetailView({ student, onClose }: { student: StudentRow; onClose: () => void }) {
  const hasExtendedData =
    student.conceptsCompleted !== undefined ||
    (student.subjectProgress && student.subjectProgress.length > 0) ||
    (student.recentAssessments && student.recentAssessments.length > 0);

  return (
    <section className="max-w-4xl" aria-labelledby="student-detail-heading">
      <BackLink label="All students" onClick={onClose} />
      <div className="panel-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand/15 text-lg font-semibold text-brandSoft">
            {getInitials(student.name)}
          </div>
          <div>
            <h2 id="student-detail-heading" className="text-2xl font-semibold">
              {student.name}
            </h2>
            <p className="text-xs text-paperDim">{student.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge tone="brand">{student.grade ? `Grade ${student.grade}` : "Grade not set"}</Badge>
              <span className="text-2xs text-paperDim">Joined {formatDate(student.joined)}</span>
            </div>
          </div>
        </div>
      </div>

      {!hasExtendedData ? (
        <div className="panel-card rounded-xl p-6 text-sm text-paperDim">
          Only basic account details (name, email, grade, and join date) are returned by the current backend endpoint.
          Detailed per-subject progress and assessment attempts will appear here once learner progress endpoints are
          enabled.
        </div>
      ) : (
        <div className="space-y-6">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="panel-card rounded-xl p-4">
              <dt className="text-2xs text-paperDim">Concepts completed</dt>
              <dd className="mt-1 text-2xl font-semibold">{student.conceptsCompleted ?? 0}</dd>
            </div>
            <div className="panel-card rounded-xl p-4">
              <dt className="text-2xs text-paperDim">Assessments passed</dt>
              <dd className="mt-1 text-2xl font-semibold">{student.assessmentsPassed ?? 0}</dd>
            </div>
            <div className="panel-card rounded-xl p-4">
              <dt className="text-2xs text-paperDim">Average score</dt>
              <dd className="mt-1 text-2xl font-semibold">
                {student.averageScore !== undefined ? `${student.averageScore}%` : "—"}
              </dd>
            </div>
            <div className="panel-card rounded-xl p-4">
              <dt className="text-2xs text-paperDim">Study streak</dt>
              <dd className="mt-1 text-2xl font-semibold">
                {student.streakDays !== undefined ? `${student.streakDays} days` : "—"}
              </dd>
            </div>
          </dl>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="panel-card rounded-xl p-6">
              <h3 className="mb-4 text-base font-semibold">Subject & LO progress</h3>
              {student.subjectProgress && student.subjectProgress.length > 0 ? (
                <ul className="space-y-4">
                  {student.subjectProgress.map((sp) => (
                    <li key={`${sp.subjectId}-${sp.loCode}`}>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-ink">
                          {sp.subject}, <span className="text-brandSoft">{sp.loCode}</span>
                        </span>
                        <span className="text-paperDim">
                          {sp.completedConcepts}/{sp.totalConcepts} ({sp.progress}%)
                        </span>
                      </div>
                      <ProgressBar value={sp.progress} label={`${sp.subject} ${sp.loCode} progress`} size="sm" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-paperDim">No subject progress recorded yet.</p>
              )}
            </div>

            <div className="panel-card rounded-xl p-6">
              <h3 className="mb-4 text-base font-semibold">Assessment results</h3>
              {student.recentAssessments && student.recentAssessments.length > 0 ? (
                <ul className="divide-y divide-borderSubtle">
                  {student.recentAssessments.map((att) => (
                    <li key={att.examId} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="text-caption font-medium text-ink">{att.title}</p>
                        <p className="text-2xs text-paperDim">
                          {att.subject}, {timeAgo(att.completedAt)}
                        </p>
                      </div>
                      <Badge tone="success">{att.scorePercent}%</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-paperDim">No assessment attempts recorded yet.</p>
              )}
            </div>
          </div>

          <div className="panel-card rounded-xl p-6">
            <h3 className="mb-4 text-base font-semibold">Recent activity</h3>
            {student.recentActivity && student.recentActivity.length > 0 ? (
              <ul className="space-y-3">
                {student.recentActivity.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                    <div>
                      <p className="text-caption text-ink">{act.text}</p>
                      <p className="text-2xs text-paperDim">{timeAgo(act.occurredAt)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-paperDim">No recent activity events.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
