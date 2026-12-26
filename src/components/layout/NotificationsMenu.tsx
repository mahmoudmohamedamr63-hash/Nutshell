"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { useOutsideClick } from "@/hooks/useOutsideClick";
import { useApiData } from "@/hooks/useApiData";
import { apiRequest } from "@/lib/api";
import { cn } from "@/lib/utils";

export interface Notification {
  id: string;
  title: string;
  detail: string;
  href: string;
  read: boolean;
}

interface NotificationsMenuProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function NotificationsMenu({ isOpen, onToggle, onClose }: NotificationsMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { data, isLoading } = useApiData<Notification[]>("/notifications");
  const notifications = data ?? [];
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  useOutsideClick(ref, onClose, isOpen);

  const serverReadIds = new Set(
    (data ?? []).filter((notification) => notification.read).map((notification) => notification.id)
  );

  const unreadCount = notifications.filter(
    (notification) => !notification.read && !readIds.has(notification.id) && !serverReadIds.has(notification.id)
  ).length;

  async function markAllRead() {
    await apiRequest<void>("/notifications/read", { method: "POST" });
    setReadIds(new Set(notifications.map((notification) => notification.id)));
  }

  function markRead(id: string) {
    setReadIds((previous) => new Set(previous).add(id));
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-expanded={isOpen}
        onClick={onToggle}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-borderSubtle text-inkMuted transition-colors hover:bg-inkRaised hover:text-brand"
      >
        <Icon name="bell" />
        {unreadCount > 0 && (
          <span
            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border border-inkDark bg-brand"
            aria-hidden="true"
          />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-xl border border-borderSubtle bg-panel shadow-pop">
          <div className="flex items-center justify-between border-b border-borderSubtle px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="text-2xs font-medium text-brandSoft transition-colors hover:text-brand disabled:cursor-not-allowed disabled:text-paperDim"
            >
              Mark all read
            </button>
          </div>
          <ul className="max-h-80 divide-y divide-borderSubtle overflow-y-auto">
            {isLoading ? (
              <li className="px-4 py-5 text-sm text-paperDim">Loading notifications…</li>
            ) : notifications.length === 0 ? (
              <li className="px-4 py-5 text-sm text-paperDim">You’re all caught up.</li>
            ) : (
              notifications.map((n) => {
                const isRead = n.read || readIds.has(n.id) || serverReadIds.has(n.id);
                return (
                  <li key={n.id}>
                    <Link
                      href={n.href}
                      onClick={() => {
                        markRead(n.id);
                        onClose();
                      }}
                      className="flex gap-3 px-4 py-3 transition-colors hover:bg-inkRaised"
                    >
                      <span
                        className={cn(
                          "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                          isRead ? "bg-transparent" : "bg-brand"
                        )}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className={cn("block text-sm", isRead ? "text-inkMuted" : "font-medium text-ink")}>
                          {n.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-paperDim">{n.detail}</span>
                      </span>
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
