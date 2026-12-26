import type { Metadata } from "next";
import Link from "next/link";
import { AuthPreview } from "@/components/auth/AuthPreview";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = { title: "Choose a new password" };

interface ResetPasswordPageProps {
  searchParams: { token?: string | string[] };
}

export default function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const token = Array.isArray(searchParams.token) ? searchParams.token[0] : searchParams.token;

  return (
    <AuthShell visual={<AuthPreview />}>
      {token ? (
        <>
          <div className="mb-8">
            <h1 className="mb-2 font-serif text-3xl font-semibold tracking-tight text-ink">Choose a new password</h1>
            <p className="text-sm text-inkMuted">Use at least {MIN_PASSWORD_LENGTH} characters.</p>
          </div>
          <ResetPasswordForm token={token} />
        </>
      ) : (
        <>
          <div className="mb-8">
            <h1 className="mb-2 font-serif text-3xl font-semibold tracking-tight text-ink">
              This reset link isn&apos;t valid
            </h1>
            <p className="text-sm leading-relaxed text-inkMuted">
              The link is incomplete or has expired. Request a new one and try again.
            </p>
          </div>
          <ButtonLink href={ROUTES.forgotPassword} fullWidth>
            Request a new link
          </ButtonLink>
        </>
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
