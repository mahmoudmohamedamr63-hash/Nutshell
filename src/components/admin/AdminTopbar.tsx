import { Icon } from "@/components/ui/Icon";
import { ADMIN_PAGE_TITLES, type AdminView } from "@/lib/adminViews";

interface AdminTopbarProps {
  currentView: AdminView;
  onMenuOpen: () => void;
  onNotifications: () => void;
  /** Number shown on the bell. 0 hides it. */
  pendingCount: number;
}

export function AdminTopbar({ currentView, onMenuOpen, onNotifications, pendingCount }: AdminTopbarProps) {
  return (
    <header className="flex h-nav shrink-0 items-center justify-between gap-4 border-b border-borderSubtle bg-inkDark px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuOpen}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-inkMuted hover:bg-inkRaised lg:hidden"
        >
          <Icon name="menu" size={5} />
        </button>
        <h1 className="truncate font-serif text-xl font-semibold sm:text-2xl">{ADMIN_PAGE_TITLES[currentView]}</h1>
      </div>

      <button
        type="button"
        aria-label={
          pendingCount > 0
            ? `Notifications, ${pendingCount} administrator ${pendingCount === 1 ? "request" : "requests"} waiting`
            : "Notifications"
        }
        onClick={onNotifications}
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-paperDim hover:bg-inkRaised"
      >
        <Icon name="bell" size={5} />
        {pendingCount > 0 && (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
        )}
      </button>
    </header>
  );
}
