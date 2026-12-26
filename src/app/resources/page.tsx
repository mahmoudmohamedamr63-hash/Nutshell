"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useApiData } from "@/hooks/useApiData";
import type { ConceptResource, QuestionType } from "@/lib/models";
import { subjectHref } from "@/lib/routes";

const SUBJECT_FILTERS = [
  { id: "All", label: "All subjects" },
  { id: "Physics", label: "Physics" },
  { id: "Chemistry", label: "Chemistry" },
  { id: "Mathematics", label: "Mathematics" },
  { id: "Biology", label: "Biology" },
  { id: "Mechanics", label: "Mechanics" },
] as const;

type SubjectFilter = (typeof SUBJECT_FILTERS)[number]["id"];

export default function ResourcesPage() {
  const { data, isLoading, error, reload } = useApiData<ConceptResource[]>("/resources");
  const [filter, setFilter] = useState<SubjectFilter>("All");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<ConceptResource | null>(null);

  const query = search.trim().toLowerCase();
  const filtered = (data ?? []).filter((res) => {
    const matchesSubject = filter === "All" || res.subject === filter;
    const matchesSearch =
      !query ||
      res.title.toLowerCase().includes(query) ||
      res.description.toLowerCase().includes(query) ||
      res.lo.toLowerCase().includes(query);
    return matchesSubject && matchesSearch;
  });

  return (
    <div>
      <PageHeader
        title="Resource Library"
        description="Downloadable PDF formula sheets, equation summaries, and learning-objective study references."
      />

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:w-72">
          <label htmlFor="resource-search" className="sr-only">
            Search resources
          </label>
          <input
            id="resource-search"
            type="search"
            placeholder="Search by topic or LO (e.g. LO 1.2)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-borderSubtle bg-inkRaised py-2.5 pl-9 pr-4 text-caption text-ink placeholder:text-paperDim focus:border-brand focus:outline-none"
          />
          <Icon name="search" className="pointer-events-none absolute left-3 top-3 text-paperDim" />
        </div>

        <SegmentedControl
          options={SUBJECT_FILTERS}
          value={filter}
          onChange={setFilter}
          label="Filter resources by subject"
        />
      </div>

      {isLoading ? (
        <p className="text-sm text-paperDim">Loading resources…</p>
      ) : error ? (
        <div className="card-dark flex items-center justify-between rounded-xl p-6">
          <p className="text-sm text-inkMuted">{error}</p>
          <button
            type="button"
            onClick={() => void reload()}
            className="text-xs font-medium text-brandSoft hover:text-brand"
          >
            Try again
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-dark rounded-2xl p-10 text-center">
          <p className="text-sm text-inkMuted">No reference sheets match your filter.</p>
          <button
            type="button"
            onClick={() => {
              setFilter("All");
              setSearch("");
            }}
            className="mt-3 text-xs font-medium text-brandSoft hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((res) => (
            <article key={res.id} className="card-dark flex flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <Badge tone="brand">
                    {res.subject}, {res.lo}
                  </Badge>
                  <span className="text-2xs uppercase text-paperDim">{res.type}</span>
                </div>
                <h2 className="text-lg font-semibold leading-snug text-ink">{res.title}</h2>
                <p className="mt-2 text-xs leading-relaxed text-paperDim">{res.description}</p>
              </div>

              <div className="mt-6 border-t border-borderSubtle pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPreview(res)}
                      className="inline-flex items-center gap-1.5 text-brandSoft transition-colors hover:text-brand"
                    >
                      <Icon name="eye" size={3.5} />
                      Preview PDF
                    </button>
                    <a
                      href={res.url}
                      download
                      className="inline-flex items-center gap-1.5 text-ink transition-colors hover:text-brand"
                    >
                      <Icon name="download" size={3.5} />
                      Download
                    </a>
                  </div>
                  <Link
                    href={subjectHref(res.subject, res.lo)}
                    className="text-2xs text-paperDim hover:text-brand"
                  >
                    Open lesson
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${preview.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreview(null);
          }}
        >
          <div className="flex h-[82vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-borderSubtle bg-panel text-ink shadow-pop">
            <div className="flex items-center justify-between border-b border-borderSubtle px-5 py-4">
              <div>
                <p className="text-sm font-semibold">{preview.title}</p>
                <p className="text-2xs text-paperDim">
                  {preview.subject}, {preview.lo}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={preview.url}
                  download
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brandHover"
                >
                  <Icon name="download" size={3.5} />
                  Download PDF
                </a>
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={() => setPreview(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-paperDim hover:bg-inkRaised hover:text-brand"
                >
                  <Icon name="close" />
                </button>
              </div>
            </div>
            <iframe src={preview.url} title={preview.title} className="h-full w-full flex-1 border-0 bg-white" />
          </div>
        </div>
      )}
    </div>
  );
}
