import { AdminConsole } from "@/components/admin/AdminConsole";

export function generateStaticParams() {
  return [
    { section: "outcomes" },
    { section: "lessons" },
    { section: "questions" },
    { section: "exams" },
    { section: "resources" },
    { section: "events" },
    { section: "students" },
    { section: "team" },
    { section: "content" },
  ];
}

export default function AdminSectionPage() {
  return <AdminConsole />;
}
