"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Toast } from "@/components/ui/Toast";
import { useToast } from "@/hooks/useToast";
import { apiRequest, ApiError } from "@/lib/api";
import { ROUTES } from "@/lib/routes";

const FAQS = [
  {
    question: "How are subjects organized?",
    answer:
      "Every subject is split into learning objectives, and each objective into short concepts. Work through the concepts in order, then take the quiz for that objective.",
  },
  {
    question: "How do I mark a concept as complete?",
    answer:
      "Open a subject, pick a concept and use “Mark as complete” under the lesson. Finished concepts get a check mark in the list beside it.",
  },
  {
    question: "Where can I find my assessments?",
    answer:
      "Choose Assessments in the top bar. Objective quizzes and the midterm and final exams each have their own tab.",
  },
  {
    question: "I forgot my password. What now?",
    answer: "Use “Forgot password?” on the sign-in page and we'll send a reset link to your email address.",
  },
] as const;

export default function HelpPage() {
  const { toast, showToast } = useToast();
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSending(true);
    try {
      await apiRequest("/support", { method: "POST", body: { message } });
      setMessage("");
      showToast("Message sent. We'll reply by email.", "success");
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Couldn't send your message. Try again.", "error");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      <PageHeader title="Help center" description="Quick answers, and a way to reach us when you need more." />

      <section className="reveal mb-10" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="mb-4 text-2xl font-semibold">
          Common questions
        </h2>
        <div className="card-dark divide-y divide-borderSubtle rounded-2xl">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
                {faq.question}
                <Icon name="chevronDown" className="text-paperDim transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-6 text-inkMuted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <form onSubmit={handleSubmit} className="card-dark reveal space-y-5 rounded-2xl p-6 sm:p-8">
        <div>
          <h2 className="text-2xl font-semibold">Still stuck?</h2>
          <p className="mt-1 text-sm text-paperDim">
            Tell us what happened. You can also read the{" "}
            <Link href={ROUTES.terms} className="text-brandSoft hover:text-brand">
              Terms
            </Link>{" "}
            or{" "}
            <Link href={ROUTES.privacy} className="text-brandSoft hover:text-brand">
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        <div>
          <label htmlFor="supportMessage" className="field-label">
            Your message
          </label>
          <textarea
            id="supportMessage"
            rows={5}
            className="field-input"
            placeholder="Describe the problem and the page where it happened."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>

        <Button type="submit" variant="primary" isLoading={isSending} loadingLabel="Sending…">
          Send message
        </Button>
      </form>

      <Toast message={toast.message} variant={toast.variant} visible={toast.visible} />
    </>
  );
}
