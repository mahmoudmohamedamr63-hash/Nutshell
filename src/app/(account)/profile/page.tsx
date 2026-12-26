
"use client";

import { FormEvent, useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Toast } from "@/components/ui/Toast";
import { useToast } from "@/hooks/useToast";
import { apiRequest, ApiError } from "@/lib/api";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { ROUTES } from "@/lib/routes";

export default function ProfilePage() {
  const { user } = useCurrentUser();
  const { toast, showToast } = useToast();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
  }, [user.name, user.email]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);

    try {
      await apiRequest("/me", {
        method: "PATCH",
        body: { name, email },
      });

      showToast("Profile updated", "success");
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.message
          : "Couldn't save your profile. Try again.",
        "error"
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Your profile"
        description="Your details and a snapshot of your learning."
        action={
          <ButtonLink href={ROUTES.settings} variant="secondary" size="sm">
            Account settings
          </ButtonLink>
        }
      />

      <section
        className="card-dark reveal mb-8 flex items-center gap-5 rounded-2xl p-6 sm:p-8"
        aria-label="Summary"
      >
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-sand text-2xl font-semibold text-inkDark"
          aria-hidden="true"
        >
          {user.initials}
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-3xl font-semibold tracking-tight">
            {user.name}
          </h2>
          <p className="truncate text-sm text-inkMuted">{user.email}</p>
          <p className="mt-1 text-xs font-medium text-brandSoft">
            {user.grade}
          </p>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="card-dark reveal space-y-5 rounded-2xl p-6 sm:p-8"
      >
        <h2 className="text-2xl font-semibold">Personal details</h2>

        <div>
          <label htmlFor="profileName" className="field-label">
            Full name
          </label>
          <input
            id="profileName"
            className="field-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
        </div>

        <div>
          <label htmlFor="profileEmail" className="field-label">
            Email address
          </label>
          <input
            id="profileEmail"
            type="email"
            className="field-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div>
          <span className="field-label">Academic grade</span>
          <p className="text-sm text-inkMuted">{user.grade}</p>
          <p className="field-hint">
            Contact your school administrator to change your grade.
          </p>
        </div>

        <Button
          type="submit"
          variant="primary"
          isLoading={isSaving}
          loadingLabel="Saving…"
        >
          Save changes
        </Button>
      </form>

      <Toast
        message={toast.message}
        variant={toast.variant}
        visible={toast.visible}
      />
    </>
  );
}
