import { AuthVisualPanel } from "@/components/auth/AuthVisualPanel";
import { ObjectiveCard } from "@/components/shared/ObjectiveCard";

/** Side panel for sign in and password recovery: a glimpse of what the dashboard opens on. */
export function AuthPreview() {
  return (
    <AuthVisualPanel>
      <ObjectiveCard />
      <p className="mt-6 text-caption text-paperDim">Your dashboard opens on the concept you were last studying.</p>
    </AuthVisualPanel>
  );
}
