"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { submitForm } from "@/lib/submit-form";

const schema = z.object({
  name: z.string().trim().min(2, "Please tell us your name"),
  email: z.string().trim().email("Please enter a valid email address"),
  topic: z.string().min(1, "Pick a topic so we route you to the right person"),
  message: z.string().trim().min(10, "Give us a little more detail (10+ characters)"),
  honeypot: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const TOPICS = [
  "Buying a car",
  "Part-exchange valuation",
  "Finance question",
  "Sourcing a specific car",
  "Something else",
];

export function ContactForm() {
  const [sent, setSent] = useState<FormValues | null>(null);
  const [reference, setReference] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", topic: "", message: "", honeypot: "" },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    try {
      const res = await submitForm({ kind: "contact", ...values });
      setReference(res.reference ?? "");
      setSent(values);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We couldn't send your message. Please try again.",
      );
    }
  };

  if (sent) {
    return (
      <div
        role="status"
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-lift"
      >
        <div className="bg-gradient-to-r from-primary via-[#ff6a2e] to-accent px-6 py-4 sm:px-8">
          <h2 className="font-display text-lg font-bold tracking-wide text-white sm:text-xl">
            Send Us a Message
          </h2>
          <span
            aria-hidden="true"
            className="mt-1.5 block h-[3px] w-16 rounded-full bg-white/80"
          />
        </div>
        <div className="p-8 text-center sm:p-10">
          <CheckCircle2
            className="mx-auto size-10 text-success"
            aria-hidden="true"
          />
          <p className="mt-4 font-display text-2xl font-bold text-foreground">
            Message Received
          </p>
          {reference && (
            <p className="mt-1 font-mono text-xs font-semibold text-flame">
              Reference: {reference}
            </p>
          )}
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Thanks {sent.name.split(" ")[0]} — your “{sent.topic}” request has been
            logged. Our Manchester forecourt team will respond to{" "}
            <span className="font-medium text-foreground">{sent.email}</span> within
            one working hour.
          </p>
          <Button
            variant="outline"
            className="mt-6"
            onClick={() => {
              setSent(null);
              reset();
            }}
          >
            Send another message
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lift">
      <div className="bg-gradient-to-r from-primary via-[#ff6a2e] to-accent px-6 py-4 sm:px-8">
        <h2 className="font-display text-lg font-bold tracking-wide text-white sm:text-xl">
          Send Us a Message
        </h2>
        <span
          aria-hidden="true"
          className="mt-1.5 block h-[3px] w-16 rounded-full bg-white/80"
        />
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 p-6 sm:p-8"
      >
        {/* Hidden bot honeypot */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
          {...register("honeypot")}
        />

        {submitError && (
          <p
            role="alert"
            className="rounded-lg bg-danger-surface px-4 py-3 text-sm text-danger"
          >
            {submitError}
          </p>
        )}

        <div>
          <Label htmlFor="contact-name">
            Your name <span className="text-flame">*</span>
          </Label>
          <Input
            id="contact-name"
            autoComplete="name"
            placeholder="First and last name"
            className="mt-1.5"
            aria-invalid={errors.name ? true : undefined}
            {...register("name")}
          />
          {errors.name && (
            <p role="alert" className="mt-1 text-xs text-danger">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="contact-email">
            Email address <span className="text-flame">*</span>
          </Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="mt-1.5"
            aria-invalid={errors.email ? true : undefined}
            {...register("email")}
          />
          {errors.email && (
            <p role="alert" className="mt-1 text-xs text-danger">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="contact-topic">
            What is this regarding? <span className="text-flame">*</span>
          </Label>
          <Select
            id="contact-topic"
            className="mt-1.5"
            aria-invalid={errors.topic ? true : undefined}
            {...register("topic")}
          >
            <option value="">Choose a topic…</option>
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          {errors.topic && (
            <p role="alert" className="mt-1 text-xs text-danger">
              {errors.topic.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="contact-message">
            Your message <span className="text-flame">*</span>
          </Label>
          <Textarea
            id="contact-message"
            rows={5}
            placeholder="Tell us about the car you're looking for, or any questions you have…"
            className="mt-1.5"
            aria-invalid={errors.message ? true : undefined}
            {...register("message")}
          />
          {errors.message && (
            <p role="alert" className="mt-1 text-xs text-danger">
              {errors.message.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full text-base"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Sending message…
            </>
          ) : (
            <>
              <Send className="size-4" aria-hidden="true" />
              Send Message
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
