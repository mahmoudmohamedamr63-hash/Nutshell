
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CourseViewer } from "@/components/learning/CourseViewer";
import { apiRequest, ApiError } from "@/lib/api";
import type { LearnerCourse } from "@/lib/learning";
import type { Course } from "@/lib/mock/courses";
import type { LearningOutcomeRecord } from "@/lib/models";

interface SubjectCourseLoaderProps {
  subjectName: string;
  subjectSlug: string;
  unavailableContent: ReactNode;
}

type LoadedCourse = Course & {
  allObjectives?: LearningOutcomeRecord[];
};

export function SubjectCourseLoader({
  subjectName,
  subjectSlug,
  unavailableContent,
}: SubjectCourseLoaderProps) {
  const [selectedLo, setSelectedLo] = useState<string | undefined>(() => {
    if (typeof window === "undefined") return undefined;

    return new URLSearchParams(window.location.search).get("lo") || undefined;
  });

  const [course, setCourse] = useState<LoadedCourse | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCourse() {
      setLoading(true);
      setUnavailable(false);

      const query = selectedLo
        ? `?lo=${encodeURIComponent(selectedLo)}`
        : "";

      try {
        const data = await apiRequest<
          LearnerCourse & { allObjectives?: LearningOutcomeRecord[] }
        >(`/subjects/${subjectSlug}/course${query}`);

        if (cancelled) return;

        if (!data.concepts || data.concepts.length === 0) {
          setCourse(undefined);
          setUnavailable(true);
          return;
        }

        setCourse({
          ...data,
          completedByDefault: data.completed,
          assessment: undefined,
        });

        setUnavailable(false);
      } catch (error: unknown) {
        if (cancelled) return;

        setCourse(undefined);

        if (error instanceof ApiError && error.status === 404) {
          setUnavailable(true);
        } else {
          setUnavailable(true);
          console.error("Unable to load published lessons:", error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCourse();

    return () => {
      cancelled = true;
    };
  }, [subjectSlug, selectedLo]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-inkDark text-sm text-paperDim">
        Loading lessons...
      </div>
    );
  }

  if (course && !unavailable) {
    return (
      <CourseViewer
        subjectName={subjectName}
        subjectSlug={subjectSlug}
        course={course}
        onSelectObjective={setSelectedLo}
      />
    );
  }

  return unavailableContent;
}
