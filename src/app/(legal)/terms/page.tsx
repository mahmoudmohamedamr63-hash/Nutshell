import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument } from "@/components/layout/LegalDocument";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of Service"
      updated="October 2026"
      intro="By creating an account or using Nutshell you agree to these terms. If you are using Nutshell through your school, your school may have additional rules."
      sections={[
        {
          heading: "Your account",
          body: (
            <p>
              You are responsible for the activity on your account and for keeping your password private. Provide
              accurate information when you register and tell us if you suspect unauthorized access.
            </p>
          ),
        },
        {
          heading: "Acceptable use",
          body: (
            <>
              <p>
                Use Nutshell to learn. Do not share your account, attempt to access other users&rsquo; data, or
                interfere with how the platform works.
              </p>
              <p>Assessments must be completed on your own unless your teacher says otherwise.</p>
            </>
          ),
        },
        {
          heading: "Content",
          body: (
            <p>
              Lessons, questions and other learning material on Nutshell belong to Nutshell or its contributors. You may
              use them for your own study but may not copy or redistribute them without permission.
            </p>
          ),
        },
        {
          heading: "Availability",
          body: (
            <p>
              We work to keep Nutshell available and accurate, but we do not guarantee uninterrupted service. Features
              may change as the platform evolves.
            </p>
          ),
        },
        {
          heading: "Ending your account",
          body: (
            <p>
              You can stop using Nutshell at any time. We may suspend accounts that break these terms. Questions about
              these terms can be sent through the{" "}
              <Link href={ROUTES.help} className="text-brand underline underline-offset-2">
                Help center
              </Link>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
