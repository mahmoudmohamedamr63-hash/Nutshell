import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { AssessmentsTabs } from "@/components/assessments/AssessmentsTabs";

export const metadata: Metadata = { title: "Assessments" };

export default function AssessmentsPage() {
  return (
    <AppShell>
      <PageHeader
        title="Assessments"
        description="Check your understanding of a learning objective, or sit a full midterm or final exam."
      />
      <AssessmentsTabs />
    </AppShell>
  );
}
