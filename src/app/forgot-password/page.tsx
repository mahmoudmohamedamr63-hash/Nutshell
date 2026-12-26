"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthPreview } from "@/components/auth/AuthPreview";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { apiRequest, ApiError } from "@/lib/api";
import { ROUTES } from "@/lib/routes";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: { email },
      });
      setIsSent(true);
    } catch (err) {
      // The API should answer the same way whether or not the email exists,
      // so this branch only covers network and server errors.
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthShell visual={<AuthPreview />}>
      <div className="mb-8">
        <h1 className="mb-2 font-serif text-3xl font-semibold tracking-tight text-ink">Reset your password</h1>
        <p className="text-sm leading-relaxed text-inkMuted">
          Enter your account email and we will send you a link to choose a new password.
        </p>
      </div>

      {!isSent ? (
        <form className="space-y-5" onSubmit={handleSubmit}>
          <TextField
            id="email"
            name="email"
            type="email"
            label="Email address"
            placeholder="name@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {error && (
            <p className="text-xs text-clay" role="alert">
              {error}
            </p>
          )}

          <Button type="submit" isLoading={isLoading} loadingLabel="Sending link…" fullWidth>
            Send reset link
          </Button>
        </form>
      ) : (
        <div
          className="rounded-lg border border-sage/30 bg-sageBg px-4 py-3 text-sm text-ink"
          role="status"
          aria-live="polite"
        >
          <div className="flex gap-3">
            <Icon name="checkCircle" size={5} className="mt-0.5 text-sage" />
            <div>
              <p className="font-medium">Check your inbox</p>
              <p className="mt-1 text-inkMuted">
                If an account exists for that address, a reset link is on its way. Check your spam folder if it does not
                arrive.
              </p>
            </div>
          </div>
        </div>
      )}

      <p className="mt-8 text-center text-sm text-inkMuted">
        Remembered your password?{" "}
        <Link href={ROUTES.signIn} className="font-medium text-brand transition-colors hover:text-brandHover">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
