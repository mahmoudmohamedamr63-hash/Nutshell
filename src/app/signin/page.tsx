"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthPreview } from "@/components/auth/AuthPreview";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { apiRequest, ApiError, IS_DEMO } from "@/lib/api";
import { homeRoute, setDemoSession, type Session } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";

export default function SignInPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "", remember: false });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState<"no" | "ready" | "pending">("no");
  const [fromPath, setFromPath] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const value = params.get("registered");
    setRegistered(value === "pending" ? "pending" : value ? "ready" : "no");
    const from = params.get("from");
    if (from && from.startsWith("/") && !from.startsWith("//")) {
      setFromPath(from);
    }
  }, []);

  async function signInWithCredentials(email: string, password: string, remember: boolean) {
    setError(null);
    setIsLoading(true);

    try {
      const session = await apiRequest<Session>("/auth/login", {
        method: "POST",
        body: { email, password, remember },
      });
      if (IS_DEMO) {
        setDemoSession(session.role, email, remember);
      }
      const target =
        fromPath && (session.role === "admin" || !fromPath.startsWith("/admin"))
          ? fromPath
          : homeRoute(session.role);
      router.push(target);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await signInWithCredentials(form.email, form.password, form.remember);
  }

  return (
    <AuthShell visual={<AuthPreview />}>
      <div className="mb-8">
        <h1 className="font-serif mb-2 text-3xl font-semibold tracking-tight text-ink">Sign in</h1>
        <p className="text-sm text-inkMuted">Use the email and password you registered with.</p>
      </div>

      {registered === "ready" && (
        <p
          role="status"
          className="mb-6 rounded-lg border border-sage/30 bg-sageBg px-4 py-3 text-sm text-ink"
        >
          Your account is ready. Sign in to continue.
        </p>
      )}
      {registered === "pending" && (
        <p
          role="status"
          className="mb-6 rounded-lg border border-ochre/30 bg-ochreBg px-4 py-3 text-sm text-ink"
        >
          Your administrator request was sent to the site owner. You will get an email when it is approved, and then you
          can sign in here.
        </p>
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <TextField
          id="email"
          name="email"
          type="email"
          label="Email address"
          placeholder="name@example.com"
          autoComplete="email"
          required
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        />

        <TextField
          id="password"
          name="password"
          type="password"
          label="Password"
          autoComplete="current-password"
          required
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          labelSlot={
            <Link
              href={ROUTES.forgotPassword}
              className="text-xs font-medium text-brand transition-colors hover:text-brandHover"
            >
              Forgot password?
            </Link>
          }
        />

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="remember"
            checked={form.remember}
            onChange={(e) => setForm((f) => ({ ...f, remember: e.target.checked }))}
            className="h-4 w-4 rounded border-borderSubtle accent-brand"
          />
          <label htmlFor="remember" className="cursor-pointer select-none text-sm text-inkMuted">
            Keep me signed in
          </label>
        </div>

        {error && (
          <p className="text-xs text-clay" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" isLoading={isLoading} loadingLabel="Signing in…" fullWidth className="mt-2">
          Sign in
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-inkMuted">
        Don&apos;t have an account?{" "}
        <Link href={ROUTES.signUp} className="font-medium text-brand transition-colors hover:text-brandHover">
          Create account
        </Link>
      </p>
    </AuthShell>
  );
}
