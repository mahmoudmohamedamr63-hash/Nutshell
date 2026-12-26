import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument } from "@/components/layout/LegalDocument";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      updated="October 2026"
      intro="This policy explains what information Nutshell collects when you use the platform, why we collect it, and the choices you have. It is written in plain language on purpose."
      sections={[
        {
          heading: "Information we collect",
          body: (
            <>
              <p>
                Account details you provide when you register: your name, email address, role (student or administrator)
                and, for students, your academic grade.
              </p>
              <p>
                Learning activity generated while you use Nutshell: concepts you complete, assessment attempts and
                scores, and the time you spend studying.
              </p>
            </>
          ),
        },
        {
          heading: "How we use it",
          body: (
            <p>
              We use this information to run your account, show your progress, personalize what you see next, send the
              notifications you have enabled, and keep the platform secure and reliable. We do not sell your personal
              information.
            </p>
          ),
        },
        {
          heading: "Who can see your data",
          body: (
            <p>
              Your progress is visible to you and to administrators of your school who manage the curriculum. Service
              providers that host or operate the platform process data only on our instructions.
            </p>
          ),
        },
        {
          heading: "Retention and deletion",
          body: (
            <p>
              We keep your information while your account is active. You can ask us to correct or delete your account at
              any time from the{" "}
              <Link href={ROUTES.help} className="text-brand underline underline-offset-2">
                Help center
              </Link>
              .
            </p>
          ),
        },
        {
          heading: "Cookies",
          body: <p>We use a session cookie to keep you signed in. We do not use advertising cookies.</p>,
        },
        {
          heading: "Changes to this policy",
          body: <p>If we make material changes we will update the date above and notify you inside the platform.</p>,
        },
      ]}
    />
  );
}
