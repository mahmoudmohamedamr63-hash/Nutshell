"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { apiRequest, ApiError } from "@/lib/api";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";

/** Last step of password recovery: the token comes from the link in the reset email. */
export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("The passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      await apiRequest("/auth/reset-password", { method: "POST", body: { token, password } });
      setIsDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  if (isDone) {
    return (
      <div className="space-y-6">
        <div
          className="rounded-lg border border-sage/30 bg-sageBg px-4 py-3 text-sm text-ink"
          role="status"
        >
          <div className="flex gap-3">
            <Icon name="checkCircle" size={5} className="mt-0.5 text-sage" />
            <div>
              <p className="font-medium">Password updated</p>
              <p className="mt-1 text-inkMuted">You can now sign in with your new password.</p>
            </div>
          </div>
        </div>
        <ButtonLink href={ROUTES.signIn} fullWidth>
          Sign in
        </ButtonLink>
      </div>
    );
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <TextField
        id="password"
        name="password"
        type="password"
        label="New password"
        autoComplete="new-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <TextField
        id="confirmPassword"
        name="confirmPassword"
        type="password"
        label="Confirm new password"
        autoComplete="new-password"
        required
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
      />

      {error && (
        <p className="text-xs text-clay" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" isLoading={isLoading} loadingLabel="Saving…" fullWidth>
        Save new password
      </Button>
    </form>
  );
}
