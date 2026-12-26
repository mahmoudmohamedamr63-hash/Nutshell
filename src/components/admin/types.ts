import type { ShowToast } from "@/hooks/useToast";
import type { AdminMe } from "@/lib/admin";

/** Props every admin screen that edits content receives. */
export interface AdminViewProps {
  me: AdminMe;
  showToast: ShowToast;
}
