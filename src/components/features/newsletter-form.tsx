"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { submitForm } from "@/lib/submit-form";

const emailSchema = z.string().email("Please enter a valid email address");

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const result = emailSchema.safeParse(email.trim());
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await submitForm({ kind: "newsletter", email: result.data });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't save your subscription. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (done) {
    return (
      <p
        role="status"
        className="flex items-center gap-2 rounded-lg bg-success-surface px-3.5 py-3 text-sm font-medium text-success"
      >
        <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
        Your subscription request has been recorded.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label
        htmlFor="newsletter-email"
        className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"
      >
        Get first dibs on new stock
      </label>
      <div className="flex gap-2">
        <Input
          id="newsletter-email"
          type="email"
          required
          disabled={isSubmitting}
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "newsletter-error" : undefined}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          className="h-10 flex-1"
        />
        <button
          type="submit"
          aria-label="Subscribe to new stock alerts"
          className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-all hover:bg-primary-strong active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p id="newsletter-error" role="alert" className="mt-2 text-xs text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
