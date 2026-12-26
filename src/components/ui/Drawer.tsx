"use client";

import { ReactNode, useEffect, useRef } from "react";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name, e.g. "Learning path" */
  label: string;
  children: ReactNode;
}

/**
 * Left-hand slide-over for small screens, built on the native <dialog> element so focus trapping,
 * the Escape key and the inert page behind it come from the browser.
 * It is only meant for viewports below `lg`; it closes itself if the window grows past that.
 */
export function Drawer({ open, onClose, label, children }: DrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    function handleChange(event: MediaQueryListEvent) {
      if (event.matches) onClose();
    }

    desktop.addEventListener("change", handleChange);
    return () => desktop.removeEventListener("change", handleChange);
  }, [open, onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onCancel={(event) => {
        // Escape: let the parent decide, so state and DOM never disagree.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click on the backdrop lands on the <dialog> itself, not on its content.
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-0 h-full max-h-none w-72 max-w-[85vw] border-r border-borderSubtle bg-inkDark p-0 text-white backdrop:bg-ink/35 lg:hidden"
    >
      {children}
    </dialog>
  );
}
