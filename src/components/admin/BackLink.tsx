import { Icon } from "@/components/ui/Icon";

export function BackLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-5 inline-flex items-center gap-1.5 text-caption text-paperDim transition-colors hover:text-brand"
    >
      <Icon name="chevronLeft" size={4} />
      {label}
    </button>
  );
}
