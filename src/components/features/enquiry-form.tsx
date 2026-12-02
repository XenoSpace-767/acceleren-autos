"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { submitForm } from "@/lib/submit-form";
import { whatsappLink } from "@/lib/site";

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please tell us your name"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,16}$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  message: z.string().trim().min(10, "Give us a little more detail (10+ characters)"),
  honeypot: z.string().optional(),
});

type EnquiryValues = z.infer<typeof enquirySchema>;

export function EnquiryForm({
  vehicleName,
  vehicleSlug,
}: {
  vehicleName: string;
  vehicleSlug: string;
}) {
  const [sent, setSent] = useState<EnquiryValues | null>(null);
  const [reference, setReference] = useState<string>("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: `Hi, I'm interested in the ${vehicleName}. Is it still available, and could I arrange a viewing or test drive?`,
      honeypot: "",
    },
  });

  const onSubmit = async (values: EnquiryValues) => {
    setSubmitError(null);
    try {
      const res = await submitForm({
        kind: "enquiry",
        vehicle: vehicleSlug,
        ...values,
      });
      setReference(res.reference ?? "");
      setSent(values);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We couldn't send your enquiry. Please try again.",
      );
    }
  };

  if (sent) {
    return (
      <div
        role="status"
        className="rounded-xl border border-success/30 bg-success-surface p-5 text-center"
      >
        <div className="flex items-center justify-between">
          <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
          {reference && (
            <span className="rounded-full bg-success/20 px-3 py-1 font-mono text-xs font-bold text-success">
              Ref: {reference}
            </span>
          )}
        </div>
        <h3 className="mt-3 font-display text-lg font-bold text-foreground">
          Enquiry Logged in Sales Pipeline
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Thanks {sent.name.split(" ")[0]} — your request regarding the{" "}
          <strong className="text-foreground">{vehicleName}</strong> has been
          assigned to our forecourt specialist. Expect an answer to{" "}
          <span className="font-medium text-foreground">{sent.email}</span> within
          one working hour (9:00–18:30).
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-2.5">
          <Button
            asChild
            size="sm"
            className="bg-[#25d366] text-[#06301b] hover:bg-[#1fb857]"
          >
            <a
              href={whatsappLink(
                `Hi Acceleron Autos, I sent an enquiry about the ${vehicleName} (Ref: ${reference}). Could I speak with a sales advisor?`,
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-3.5" aria-hidden="true" />
              Follow up on WhatsApp
            </a>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSent(null);
              reset();
            }}
          >
            Send another enquiry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
      {/* Hidden honeypot for bot detection */}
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
          className="rounded-lg bg-danger-surface px-3 py-2 text-xs text-danger"
        >
          {submitError}
        </p>
      )}

      <div>
        <Label htmlFor="enq-name" className="text-xs">
          Your name <span className="text-flame">*</span>
        </Label>
        <Input
          id="enq-name"
          placeholder="First and last name"
          autoComplete="name"
          className="mt-1 h-9 text-sm"
          aria-invalid={errors.name ? true : undefined}
          {...register("name")}
        />
        {errors.name && (
          <p role="alert" className="mt-1 text-xs text-danger">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="enq-email" className="text-xs">
            Email address <span className="text-flame">*</span>
          </Label>
          <Input
            id="enq-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className="mt-1 h-9 text-sm"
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
          <Label htmlFor="enq-phone" className="text-xs">
            Phone <span className="text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="enq-phone"
            type="tel"
            placeholder="Mobile number"
            autoComplete="tel"
            className="mt-1 h-9 text-sm"
            aria-invalid={errors.phone ? true : undefined}
            {...register("phone")}
          />
          {errors.phone && (
            <p role="alert" className="mt-1 text-xs text-danger">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="enq-msg" className="text-xs">
          Message <span className="text-flame">*</span>
        </Label>
        <Textarea
          id="enq-msg"
          rows={3}
          className="mt-1 text-sm"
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
        size="sm"
        className="w-full text-[13px]"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            Submitting to forecourt team…
          </>
        ) : (
          <>
            <Send className="size-3.5" aria-hidden="true" />
            Send Enquiry
          </>
        )}
      </Button>
    </form>
  );
}
