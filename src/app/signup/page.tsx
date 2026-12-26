"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthVisualPanel } from "@/components/auth/AuthVisualPanel";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { OptionCard } from "@/components/ui/OptionCard";
import { SubjectChecklist } from "@/components/ui/SubjectChecklist";
import { useApiData } from "@/hooks/useApiData";
import { apiRequest, ApiError } from "@/lib/api";
import type { SubjectInfo } from "@/lib/admin";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";

type Role = "student" | "admin";
type Grade = "10" | "11";

interface SignUpForm {
  role: Role;
  grade: Grade;
  adminCode: string;
  /** Subjects an administrator asks to manage. */
  subjectIds: number[];
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const INITIAL_FORM: SignUpForm = {
  role: "student",
  grade: "10",
  adminCode: "",
  subjectIds: [],
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const HIGHLIGHTS = [
  "Follow subjects through learning objectives and concepts.",
  "Practice with quizzes and timed assessments.",
  "See your progress across every subject.",
];

export default function SignUpPage() {
  const router = useRouter();
  const [form, setForm] = useState<SignUpForm>(INITIAL_FORM);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const subjects = useApiData<SubjectInfo[]>("/subjects");

  function update<K extends keyof SignUpForm>(key: K, value: SignUpForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (form.role === "admin" && form.subjectIds.length === 0) {
      setError("Choose at least one subject you want to manage.");
      return;
    }
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`);
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await apiRequest<{ status: "created" | "pending" } | undefined>("/auth/register", {
        method: "POST",
        body: {
          role: form.role,
          grade: form.role === "student" ? form.grade : undefined,
          adminCode: form.role === "admin" ? form.adminCode : undefined,
          subjectIds: form.role === "admin" ? form.subjectIds : undefined,
          fullName: form.fullName,
          email: form.email,
          password: form.password,
        },
      });
      // Administrators wait for the site owner to approve them; students can sign in straight away.
      router.push(`${ROUTES.signIn}?registered=${result?.status === "pending" ? "pending" : "1"}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthShell
      visual={
        <AuthVisualPanel>
          <p className="mb-3 text-2xs font-semibold uppercase tracking-[0.2em] text-brand">
            Everything in a Nutshell
          </p>
          <h2 className="mb-7 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-ink">
            Grade 10 and 11 STEM, organized by{" "}
            <span className="italic font-normal text-brand">learning objective.</span>
          </h2>
          <ul className="space-y-3.5 text-sm leading-relaxed text-inkMuted">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-brand/25 bg-surface text-brand">
                  <Icon name="check" size={3.5} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </AuthVisualPanel>
      }
    >
      <div className="mb-8">
        <h1 className="font-serif mb-2 text-3xl font-semibold tracking-tight text-ink">Create an account</h1>
        <p className="text-sm text-inkMuted">Choose your role and grade to get started.</p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        <fieldset>
          <legend className="mb-3 block text-sm font-medium text-ink">I am joining as</legend>
          <div className="grid grid-cols-2 gap-3">
            <OptionCard
              name="role"
              value="student"
              label="Student"
              checked={form.role === "student"}
              onChange={(value) => update("role", value as Role)}
              icon={<Icon name="graduationCap" size={5} />}
            />
            <OptionCard
              name="role"
              value="admin"
              label="Administrator"
              checked={form.role === "admin"}
              onChange={(value) => update("role", value as Role)}
              icon={<Icon name="shieldCheck" size={5} />}
            />
          </div>
        </fieldset>

        {form.role === "student" && (
          <fieldset>
            <legend className="mb-2 block text-sm font-medium text-ink">Grade</legend>
            <div className="grid grid-cols-2 gap-3">
              <OptionCard
                layout="inline"
                name="grade"
                value="10"
                label="Grade 10"
                checked={form.grade === "10"}
                onChange={(value) => update("grade", value as Grade)}
              />
              <OptionCard
                layout="inline"
                name="grade"
                value="11"
                label="Grade 11"
                checked={form.grade === "11"}
                onChange={(value) => update("grade", value as Grade)}
              />
            </div>
          </fieldset>
        )}

        {form.role === "admin" && (
          <div className="space-y-5">
            <TextField
              id="adminCode"
              type="password"
              label="Admin passcode"
              placeholder="Passcode from your school"
              value={form.adminCode}
              onChange={(e) => update("adminCode", e.target.value)}
              required
            />
            {subjects.data ? (
              <SubjectChecklist
                legend="Subjects you want to manage"
                hint="Each subject has up to two administrators. Subjects marked Full cannot take another."
                subjects={subjects.data}
                selected={form.subjectIds}
                onChange={(ids) => update("subjectIds", ids)}
                idPrefix="signup-subject"
              />
            ) : (
              <p className="text-xs text-inkMuted" aria-live="polite">
                {subjects.error ?? "Loading subjects…"}
              </p>
            )}
            <p className="rounded-lg border border-borderSubtle bg-blush px-4 py-3 text-xs text-inkMuted">
              The site owner reviews every administrator request. You can sign in as an administrator after it is
              approved, and we will email you when that happens.
            </p>
          </div>
        )}

        <hr className="border-borderSubtle" />

        <div className="space-y-5">
          <TextField
            id="fullName"
            label="Full name"
            placeholder="Mariam Khaled"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            required
          />
          <TextField
            id="email"
            type="email"
            label="Email address"
            placeholder="name@example.com"
            autoComplete="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            required
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="password"
              type="password"
              label="Password"
              hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              required
            />
            <TextField
              id="confirmPassword"
              type="password"
              label="Confirm password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => update("confirmPassword", e.target.value)}
              required
            />
          </div>
        </div>

        {error && (
          <p className="text-xs text-clay" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" isLoading={isLoading} loadingLabel="Creating account…" fullWidth>
          Create account
        </Button>

        <p className="text-center text-xs text-inkMuted">
          By creating an account you agree to our{" "}
          <Link href={ROUTES.terms} className="text-ink underline underline-offset-2 hover:text-brand">
            Terms
          </Link>{" "}
          and{" "}
          <Link href={ROUTES.privacy} className="text-ink underline underline-offset-2 hover:text-brand">
            Privacy Policy
          </Link>
          .
        </p>
      </form>

      <p className="mt-8 text-center text-sm text-inkMuted">
        Already have an account?{" "}
        <Link href={ROUTES.signIn} className="font-medium text-brand transition-colors hover:text-brandHover">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
