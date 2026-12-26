"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { usePlatformCatalog } from "@/hooks/usePlatformCatalog";
import { SubjectCard } from "./SubjectCard";

const FILTERS = [
  { id: "All", label: "All" },
  { id: "Open", label: "Available now" },
  { id: "Science", label: "Sciences" },
  { id: "Languages", label: "Languages" },
  { id: "Humanities", label: "Religious & Humanities" },
] as const;

type Filter = (typeof FILTERS)[number]["id"];

export function SubjectsExplorer() {
  const { subjects, metrics } = usePlatformCatalog();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const query = search.toLowerCase().trim();
  const filtered = subjects.filter((subject) => {
    const matchesSearch =
      !query ||
      subject.name.toLowerCase().includes(query) ||
      subject.category.toLowerCase().includes(query) ||
      subject.featuredLoTitle.toLowerCase().includes(query);
    const matchesFilter =
      filter === "All" ||
      (filter === "Open" && subject.hasPublishedLessons) ||
      (filter === "Science" && subject.category.includes("Science")) ||
      (filter === "Languages" && subject.category === "Languages") ||
      (filter === "Humanities" &&
        (subject.category === "Religious Studies" || subject.category === "Humanities"));
    return matchesSearch && matchesFilter;
  });

  return (
    <section aria-labelledby="subjectsHeading">
      <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="subjectsHeading" className="text-2xl font-semibold tracking-tight">
            All subjects ({metrics.totalSubjects})
          </h2>
          <p className="mt-1 text-xs tabular-nums text-paperDim">
            {metrics.publishedSubjects} open courses, {metrics.totalUnits} units ·{" "}
            {metrics.totalConcepts.toLocaleString("en-US")} concepts
          </p>
        </div>

        <div className="flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-center md:w-auto">
          <div className="relative w-full md:w-64">
            <label htmlFor="searchInput" className="sr-only">
              Search subjects
            </label>
            <input
              id="searchInput"
              type="search"
              placeholder="Search subjects or topics"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-borderSubtle bg-inkRaised py-2.5 pl-9 pr-4 text-caption text-ink transition-colors placeholder:text-paperDim focus:border-brand focus:outline-none"
            />
            <Icon name="search" className="pointer-events-none absolute left-3 top-3 text-paperDim" />
          </div>

          <SegmentedControl options={FILTERS} value={filter} onChange={setFilter} label="Filter by category" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-borderSubtle bg-panel py-16 text-center">
          <div className="inline-flex flex-col items-center gap-3 text-paperDim">
            <Icon name="search" size={8} className="text-brandSoft" />
            <p className="text-sm text-ink">No subjects match &ldquo;{search}&rdquo;.</p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("All");
              }}
              className="mt-1 text-caption font-medium text-brandSoft hover:underline"
            >
              Reset filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-live="polite">
          {filtered.map((sub, i) => (
            <SubjectCard key={sub.id} subject={sub} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
