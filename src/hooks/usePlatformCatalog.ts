"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest, IS_DEMO } from "@/lib/api";
import type { ContentItem } from "@/lib/admin";
import {
  DATA_UPDATED_EVENT,
  type CatalogSearchItem,
  type LiveSubject,
  type PlatformCatalog,
  type PlatformMetrics,
} from "@/lib/catalog";
import { getLivePlatformCatalog } from "@/lib/mock/demoApi";
import { ROUTES, subjectHref } from "@/lib/routes";
import { getSubjectAsset } from "@/lib/subjectAssets";

interface BackendSubjectPayload {
  id: number;
  name: string;
  category?: string;
  units?: number;
  concepts?: number;
  progress?: number;
  hasPublishedLessons?: boolean;
  featuredLoCode?: string;
  featuredLoTitle?: string;
  featuredSummary?: string;
}

interface BackendStatsPayload {
  totalSubjects?: number;
  publishedSubjects?: number;
  totalUnits?: number;
  totalConcepts?: number;
  totalObjectives?: number;
  totalQuestions?: number;
  totalAssessments?: number;
  totalResources?: number;
  avgConceptMinutes?: number;
}

function emptyLiveMetrics(subjectCount: number): PlatformMetrics {
  return {
    totalSubjects: subjectCount,
    publishedSubjects: 0,
    totalUnits: 0,
    totalConcepts: 0,
    publishedConcepts: 0,
    totalObjectives: 0,
    activeObjectivesCount: 0,
    avgConceptMinutes: 0,
    totalAssessments: 0,
    totalQuestions: 0,
    totalResources: 0,
    completedConceptsTotal: 0,
    assessmentsPassedTotal: 0,
    averageScorePercent: 0,
    streakDays: 0,
    weeklyHoursDone: 0,
    weeklyTargetHours: 0,
  };
}

function buildLiveSearchItems(subjects: LiveSubject[]): CatalogSearchItem[] {
  return [
    ...subjects.map((s) => ({
      id: `sub-${s.id}`,
      kind: "subject" as const,
      title: s.name,
      subtitle: `${s.category}, ${s.units} units, ${s.concepts} concepts`,
      badge: s.hasPublishedLessons ? "Open" : "Catalogue",
      href: subjectHref(s.name),
    })),
    {
      id: "page-dashboard",
      kind: "page",
      title: "Student Dashboard",
      subtitle: "Your progress, recent study activity, and quick resume",
      badge: "Page",
      href: ROUTES.dashboard,
    },
    {
      id: "page-subjects",
      kind: "page",
      title: "All Subjects",
      subtitle: "Browse your grade's subjects and published lessons",
      badge: "Page",
      href: ROUTES.subjects,
    },
    {
      id: "page-assessments",
      kind: "page",
      title: "Assessments & Exams",
      subtitle: "Timed quizzes, midterms, and finals for your grade",
      badge: "Page",
      href: ROUTES.assessments,
    },
    {
      id: "page-resources",
      kind: "page",
      title: "Study Resources",
      subtitle: "Downloadable PDF sheets and files for your grade",
      badge: "Page",
      href: ROUTES.resources,
    },
    {
      id: "page-events",
      kind: "page",
      title: "Events & Schedule",
      subtitle: "Upcoming academic events and announcements",
      badge: "Page",
      href: ROUTES.events,
    },
  ];
}

/**
 * Reactive hook that supplies live curriculum subjects, dynamic counts (subjects, units, concepts,
 * learning objectives, questions, assessments, resources, average concept minutes), landing page
 * CMS copy, and interactive preview objects.
 */
export function usePlatformCatalog(): PlatformCatalog & { refresh: () => Promise<void> } {
  const [catalog, setCatalog] = useState<PlatformCatalog>(() => {
    const base = getLivePlatformCatalog();
    if (IS_DEMO) return base;
    return {
      ...base,
      metrics: emptyLiveMetrics(base.subjects.length),
      searchItems: buildLiveSearchItems(base.subjects),
    };
  });

  const refresh = useCallback(async () => {
    if (IS_DEMO) {
      setCatalog(getLivePlatformCatalog());
      return;
    }

    try {
      const base = getLivePlatformCatalog();
      const [remoteSubjects, remoteContent, remoteStats] = await Promise.all([
        apiRequest<BackendSubjectPayload[]>("/subjects").catch(() => null),
        apiRequest<ContentItem[]>("/content?page=landing").catch(() => null),
        apiRequest<BackendStatsPayload>("/stats").catch(() => null),
      ]);

      let mergedSubjects: LiveSubject[] = base.subjects;
      if (remoteSubjects && remoteSubjects.length > 0) {
        mergedSubjects = remoteSubjects.map((rs, idx) => {
          const existing = base.subjects.find((s) => s.id === rs.id || s.name.toLowerCase() === rs.name.toLowerCase());
          const asset = getSubjectAsset(rs.name);
          return {
            id: rs.id ?? existing?.id ?? idx + 1,
            name: rs.name,
            category: (rs.category as LiveSubject["category"]) ?? existing?.category ?? "Core Science",
            units: typeof rs.units === "number" ? rs.units : 0,
            concepts: typeof rs.concepts === "number" ? rs.concepts : 0,
            progress: typeof rs.progress === "number" ? rs.progress : 0,
            icon: existing?.icon ?? "bookOpen",
            illustration: existing?.illustration ?? asset.illustration,
            hasPublishedLessons: typeof rs.hasPublishedLessons === "boolean" ? rs.hasPublishedLessons : false,
            featuredLoCode: rs.featuredLoCode ?? (rs.hasPublishedLessons ? "LO 1.1" : "Curriculum"),
            featuredLoTitle: rs.featuredLoTitle ?? `${rs.name} Foundations`,
            featuredSummary: rs.featuredSummary ?? asset.motif,
          };
        });
      }

      const totalSubjects =
        typeof remoteStats?.totalSubjects === "number" ? remoteStats.totalSubjects : mergedSubjects.length;
      const publishedSubjects =
        typeof remoteStats?.publishedSubjects === "number"
          ? remoteStats.publishedSubjects
          : mergedSubjects.filter((s) => s.hasPublishedLessons).length;
      const totalUnits =
        typeof remoteStats?.totalUnits === "number"
          ? remoteStats.totalUnits
          : mergedSubjects.reduce((sum, s) => sum + s.units, 0);
      const totalConcepts =
        typeof remoteStats?.totalConcepts === "number"
          ? remoteStats.totalConcepts
          : mergedSubjects.reduce((sum, s) => sum + s.concepts, 0);
      const totalObjectives = typeof remoteStats?.totalObjectives === "number" ? remoteStats.totalObjectives : 0;
      const totalQuestions = typeof remoteStats?.totalQuestions === "number" ? remoteStats.totalQuestions : 0;
      const totalAssessments = typeof remoteStats?.totalAssessments === "number" ? remoteStats.totalAssessments : 0;
      const totalResources = typeof remoteStats?.totalResources === "number" ? remoteStats.totalResources : 0;
      const avgConceptMinutes = typeof remoteStats?.avgConceptMinutes === "number" ? remoteStats.avgConceptMinutes : 0;

      const findText = (key: string, fallback: string) => {
        const found = remoteContent?.find((c) => c.section === key && c.published !== false);
        return found?.value?.trim() || fallback;
      };

      setCatalog({
        ...base,
        subjects: mergedSubjects,
        searchItems: buildLiveSearchItems(mergedSubjects),
        metrics: {
          totalSubjects,
          publishedSubjects,
          totalUnits,
          totalConcepts,
          publishedConcepts: 0,
          totalObjectives,
          activeObjectivesCount: 0,
          totalQuestions,
          totalAssessments,
          totalResources,
          avgConceptMinutes,
          completedConceptsTotal: 0,
          assessmentsPassedTotal: 0,
          averageScorePercent: 0,
          streakDays: 0,
          weeklyHoursDone: 0,
          weeklyTargetHours: 0,
        },
        landingContent: {
          heroEyebrow: findText("hero.eyebrow", `Grade 10 & 11 STEM, ${totalSubjects} Subjects`),
          heroTitle: findText("hero.title", base.landingContent.heroTitle),
          heroDescription: findText("hero.description", base.landingContent.heroDescription),
          howItWorksTitle: findText("howItWorks.title", base.landingContent.howItWorksTitle),
          howItWorksDescription: findText("howItWorks.description", base.landingContent.howItWorksDescription),
        },
      });
    } catch {
      const base = getLivePlatformCatalog();
      setCatalog({
        ...base,
        metrics: emptyLiveMetrics(base.subjects.length),
        searchItems: buildLiveSearchItems(base.subjects),
      });
    }
  }, []);

  useEffect(() => {
    void refresh();
    const handleUpdate = () => {
      void refresh();
    };
    window.addEventListener(DATA_UPDATED_EVENT, handleUpdate);
    window.addEventListener("focus", handleUpdate);
    return () => {
      window.removeEventListener(DATA_UPDATED_EVENT, handleUpdate);
      window.removeEventListener("focus", handleUpdate);
    };
  }, [refresh]);

  return { ...catalog, refresh };
}
