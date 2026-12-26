"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { useToast } from "@/hooks/useToast";
import { apiRequest, ApiError } from "@/lib/api";
import { MIN_PASSWORD_LENGTH, signOut } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const NOTIFICATION_OPTIONS = [
  { id: "assessments", label: "Assessment reminders", detail: "A heads-up before an assessment is due." },
  { id: "lessons", label: "New lessons", detail: "When new concepts are added to your subjects." },
  { id: "weekly", label: "Weekly summary", detail: "A short recap of your progress every Monday." },
] as const;

type NotificationId = (typeof NOTIFICATION_OPTIONS)[number]["id"];

export default function SettingsPage() {
  const router = useRouter();
  const { toast, showToast } = useToast();

  const [notifications, setNotifications] = useState<Record<NotificationId, boolean>>({
    assessments: true,
    lessons: true,
    weekly: false,
  });
  const [password, setPassword] = useState({ current: "", next: "", confirm: "" });
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleToggle(id: NotificationId) {
    const previous = notifications;
    const next = { ...previous, [id]: !previous[id] };
    setNotifications(next);

    try {
      await apiRequest("/me/notifications", { method: "PATCH", body: next });
    } catch {
      setNotifications(previous);
      showToast("Couldn't save that preference. Try again.", "error");
    }
  }

  async function handlePasswordSubmit(event: FormEvent) {
    event.preventDefault();
    setPasswordError(null);

    if (password.next.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(`Use at least ${MIN_PASSWORD_LENGTH} characters for your new password.`);
      return;
    }
    if (password.next !== password.confirm) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    setIsSavingPassword(true);
    try {
      await apiRequest("/auth/change-password", {
        method: "POST",
        body: { currentPassword: password.current, newPassword: password.next },
      });
      setPassword({ current: "", next: "", confirm: "" });
      showToast("Password updated", "success");
    } catch (err) {
      setPasswordError(err instanceof ApiError ? err.message : "Couldn't update your password. Try again.");
    } finally {
      setIsSavingPassword(false);
    }
  }

  async function handleSignOut() {
    setIsSigningOut(true);
    await signOut();
    router.push(ROUTES.signIn);
  }

  return (
    <>
      <PageHeader title="Settings" description="Control how Nutshell reaches you and keep your account secure." />

      <section className="card-dark reveal mb-8 rounded-2xl p-6 sm:p-8" aria-labelledby="notifications-heading">
        <h2 id="notifications-heading" className="mb-1 text-2xl font-semibold">
          Notifications
        </h2>
        <p className="mb-6 text-sm text-paperDim">Choose what you want to hear about.</p>

        <ul className="divide-y divide-borderSubtle">
          {NOTIFICATION_OPTIONS.map((option) => (
            <li key={option.id} className="flex items-center justify-between gap-6 py-4 first:pt-0 last:pb-0">
              <div>
                <p id={`${option.id}-label`} className="text-sm font-medium">
                  {option.label}
                </p>
                <p id={`${option.id}-detail`} className="mt-0.5 text-xs text-paperDim">
                  {option.detail}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifications[option.id]}
                aria-labelledby={`${option.id}-label`}
                aria-describedby={`${option.id}-detail`}
                onClick={() => handleToggle(option.id)}
                className={cn(
                  "relative h-6 w-11 shrink-0 rounded-full transition-colors",
                  notifications[option.id] ? "bg-brand" : "bg-white/20"
                )}
              >
                <span
                  className={cn(
                    "absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform",
                    notifications[option.id] ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <form
        onSubmit={handlePasswordSubmit}
        className="card-dark reveal mb-8 space-y-5 rounded-2xl p-6 sm:p-8"
        aria-labelledby="password-heading"
      >
        <h2 id="password-heading" className="text-2xl font-semibold">
          Change password
        </h2>

        <div>
          <label htmlFor="currentPassword" className="field-label">
            Current password
          </label>
          <input
            id="currentPassword"
            type="password"
            className="field-input"
            autoComplete="current-password"
            value={password.current}
            onChange={(e) => setPassword((p) => ({ ...p, current: e.target.value }))}
            required
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="newPassword" className="field-label">
              New password
            </label>
            <input
              id="newPassword"
              type="password"
              className="field-input"
              autoComplete="new-password"
              aria-describedby="newPassword-hint"
              value={password.next}
              onChange={(e) => setPassword((p) => ({ ...p, next: e.target.value }))}
              required
            />
            <p id="newPassword-hint" className="field-hint">
              At least {MIN_PASSWORD_LENGTH} characters.
            </p>
          </div>
          <div>
            <label htmlFor="confirmNewPassword" className="field-label">
              Confirm new password
            </label>
            <input
              id="confirmNewPassword"
              type="password"
              className="field-input"
              autoComplete="new-password"
              value={password.confirm}
              onChange={(e) => setPassword((p) => ({ ...p, confirm: e.target.value }))}
              required
            />
          </div>
        </div>

        {passwordError && (
          <p className="text-xs text-claySoft" role="alert">
            {passwordError}
          </p>
        )}

        <Button type="submit" variant="primary" isLoading={isSavingPassword} loadingLabel="Updating…">
          Update password
        </Button>
      </form>

      <section className="card-dark reveal flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="text-2xl font-semibold">Sign out</h2>
          <p className="mt-1 text-sm text-paperDim">End your session on this device.</p>
        </div>
        <Button variant="secondary" onClick={handleSignOut} isLoading={isSigningOut} loadingLabel="Signing out…">
          Sign out
        </Button>
      </section>

      <Toast message={toast.message} variant={toast.variant} visible={toast.visible} />
    </>
  );
}
