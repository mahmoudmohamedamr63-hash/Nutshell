"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOutsideClick } from "@/hooks/useOutsideClick";
import { signOut } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";
import type { CurrentUser } from "@/lib/mock/user";

interface ProfileMenuProps {
  user: CurrentUser;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const MENU_LINKS = [
  { label: "Your profile", href: ROUTES.profile },
  { label: "Settings", href: ROUTES.settings },
  { label: "Help & support", href: ROUTES.help },
] as const;

export function ProfileMenu({ user, isOpen, onToggle, onClose }: ProfileMenuProps) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  useOutsideClick(ref, onClose, isOpen);

  async function handleSignOut() {
    setIsSigningOut(true);
    await signOut();
    onClose();
    router.push(ROUTES.signIn);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label="Open profile menu"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-sm font-semibold text-inkDark transition-opacity hover:opacity-90"
      >
        {user.initials}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-borderSubtle bg-panel shadow-pop">
          <div className="border-b border-borderSubtle px-4 py-3">
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-paperDim">{user.email}</p>
            <p className="mt-1 text-2xs font-medium text-brandSoft">{user.grade}</p>
          </div>
          <ul className="py-1">
            {MENU_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onClose}
                  className="block px-4 py-2 text-sm text-ink transition-colors hover:bg-inkRaised hover:text-brand"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-borderSubtle py-1">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="block w-full px-4 py-2 text-left text-sm font-medium text-brandSoft transition-colors hover:bg-inkRaised disabled:opacity-60"
            >
              {isSigningOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
