"use client";

import { useState } from "react";
import { DataState } from "@/components/admin/DataState";
import type { AdminViewProps } from "@/components/admin/types";
import { ViewHeader } from "@/components/admin/ViewHeader";
import { Button } from "@/components/ui/Button";
import { useApiData } from "@/hooks/useApiData";
import { apiRequest, ApiError } from "@/lib/api";
import type { ContentItem } from "@/lib/admin";

const PAGES = ["landing", "privacy", "terms", "help"] as const;

export function AdminContent({ showToast }: AdminViewProps) {
  const [page, setPage] = useState<(typeof PAGES)[number]>("landing");
  const { data: contentData, error: contentError, isLoading: contentLoading, reload: reloadContent } =
    useApiData<ContentItem[]>("/admin/content");
  const [saving, setSaving] = useState<string>();

  const items = contentData?.filter((item) => item.page === page) ?? [];

  async function saveContent(item: ContentItem) {
    setSaving(item.section);
    try {
      await apiRequest("/admin/content", {
        method: "PUT",
        body: item,
      });
      showToast("Content saved.", "success");
      await reloadContent();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not save content.", "error");
    } finally {
      setSaving(undefined);
    }
  }

  return (
    <section className="max-w-5xl" aria-labelledby="content-heading">
      <ViewHeader
        id="content-heading"
        title="Site Content"
        description="Edit public website copy for Landing, Privacy, Terms, and Help pages."
      />

      <div className="mb-6 max-w-xs">
        <label htmlFor="content-page" className="field-label">
          Page
        </label>
        <select
          id="content-page"
          value={page}
          onChange={(event) => setPage(event.target.value as (typeof PAGES)[number])}
          className="field-input"
        >
          {PAGES.map((item) => (
            <option key={item} value={item}>
              {item[0].toUpperCase() + item.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <DataState
        isLoading={contentLoading}
        error={contentError}
        hasData={Boolean(contentData)}
        onRetry={reloadContent}
      />

      <div className="space-y-4">
        {items.map((item) => (
          <ContentEditor
            key={`${item.page}.${item.section}`}
            item={item}
            saving={saving === item.section}
            onSave={saveContent}
          />
        ))}

        {contentData && items.length === 0 && (
          <p className="panel-card rounded-xl p-6 text-sm text-paperDim">
            No content has been seeded for this page yet.
          </p>
        )}
      </div>
    </section>
  );
}

function ContentEditor({
  item,
  saving,
  onSave,
}: {
  item: ContentItem;
  saving: boolean;
  onSave: (item: ContentItem) => Promise<void>;
}) {
  const [value, setValue] = useState(item.value);
  const [published, setPublished] = useState(item.published);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onSave({ ...item, value, published });
      }}
      className="panel-card rounded-xl p-6"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-ink">{item.section}</h3>
          <p className="text-2xs text-paperDim">Type: {item.type}</p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-inkMuted">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="h-4 w-4 accent-brand"
          />
          Published
        </label>
      </div>

      {item.type === "markdown" ? (
        <textarea
          rows={5}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="field-input font-mono text-xs"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="field-input"
        />
      )}

      <div className="mt-4 flex justify-end">
        <Button type="submit" variant="primary" size="sm" isLoading={saving} loadingLabel="Saving…">
          Save section
        </Button>
      </div>
    </form>
  );
}
