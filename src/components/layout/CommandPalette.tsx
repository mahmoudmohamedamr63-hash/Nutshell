"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/Icon";
import { usePlatformCatalog } from "@/hooks/usePlatformCatalog";
import { IS_DEMO } from "@/lib/api";
import { getDemoSession, setDemoSession } from "@/lib/auth";
import type { CatalogSearchItem, CatalogSearchKind } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const OPEN_COMMAND_PALETTE_EVENT = "nutshell:open-command-palette";

export function openCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
  }
}

const KIND_ICON: Record<CatalogSearchKind, IconName> = {
  subject: "bookOpen",
  objective: "layers",
  concept: "video",
  assessment: "clock",
  resource: "document",
  page: "compass",
};

const KIND_HEADING: Record<CatalogSearchKind, string> = {
  page: "Workspaces & Navigation",
  subject: "Curriculum Subjects",
  objective: "Canonical Learning Objectives",
  concept: "Concept Lectures",
  assessment: "Timed Assessments",
  resource: "PDF Reference Library",
};

export function CommandPalette() {
  const router = useRouter();
  const { searchItems, metrics } = usePlatformCatalog();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    }

    function handleCustomOpen() {
      setOpen(true);
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, handleCustomOpen);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show curated default set when no search query is typed
      return searchItems.slice(0, 14);
    }
    return searchItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [query, searchItems]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  function activateItem(item: CatalogSearchItem) {
    setOpen(false);
    if (
      IS_DEMO &&
      !getDemoSession() &&
      (item.href.startsWith("/dashboard") ||
        item.href.startsWith("/subjects") ||
        item.href.startsWith("/assessments") ||
        item.href.startsWith("/resources"))
    ) {
      setDemoSession("student", "mahmoud@nutshell.edu", true);
    }
    router.push(item.href);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search and navigation"
      className="fixed inset-0 z-skip flex items-start justify-center bg-ink/40 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-borderSubtle bg-panel text-ink shadow-pop"
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex((i) => (filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0));
          } else if (e.key === "Enter" && filtered[selectedIndex]) {
            e.preventDefault();
            activateItem(filtered[selectedIndex]);
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-borderSubtle bg-inkRaised px-4 py-3.5">
          <Icon name="search" size={4} className="text-brandSoft" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${metrics.totalSubjects} subjects, ${metrics.totalObjectives} LOs, concepts, or exams…`}
            aria-label="Search curriculum, concepts, and workspaces"
            className="w-full bg-transparent text-sm text-ink placeholder:text-paperDim focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded border border-borderSubtle bg-inkRaised px-2 py-0.5 text-2xs text-paperDim hover:text-brand"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-caption text-paperDim">
              No subjects, learning objectives, or concepts match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul role="listbox" aria-label="Search results" className="space-y-1">
              {filtered.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const prevKind = idx > 0 ? filtered[idx - 1].kind : null;
                const showGroupHeader = item.kind !== prevKind;

                return (
                  <li key={item.id}>
                    {showGroupHeader && (
                      <p className="px-3 pb-1 pt-2.5 text-2xs font-semibold uppercase tracking-[0.16em] text-paperDim">
                        {KIND_HEADING[item.kind]}
                      </p>
                    )}
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => activateItem(item)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                        isSelected ? "bg-brand/20 text-white" : "text-inkMuted hover:bg-inkRaised"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                            isSelected
                              ? "border-brand/50 bg-brand text-white"
                              : "border-borderSubtle bg-inkDark text-brandSoft"
                          )}
                        >
                          <Icon name={KIND_ICON[item.kind]} size={4} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">{item.title}</p>
                          <p className="truncate text-2xs text-paperDim">{item.subtitle}</p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-borderSubtle bg-inkDark px-2 py-0.5 text-2xs font-medium text-brandSoft">
                        {item.badge}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-borderSubtle bg-inkDark px-4 py-2.5 text-2xs text-paperDim">
          <div className="flex items-center gap-3">
            <span>
              <strong className="font-semibold text-ink">↑↓</strong> Navigate
            </span>
            <span>
              <strong className="font-semibold text-ink">↵</strong> Open
            </span>
            <span>
              <strong className="font-semibold text-ink">Esc</strong> Close
            </span>
          </div>
          <span className="tabular-nums">
            {metrics.totalSubjects} subjects, {metrics.totalConcepts.toLocaleString("en-US")} concepts
          </span>
        </div>
      </div>
    </div>
  );
}
