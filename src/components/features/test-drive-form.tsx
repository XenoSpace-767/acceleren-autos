"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Calendar,
  CalendarCheck2,
  CarFront,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  User,
} from "lucide-react";
import type { Vehicle } from "@/lib/types";
import { vehicles as fallbackVehicles } from "@/lib/mock-vehicles";
import { formatPrice, vehicleFullTitle } from "@/lib/utils";
import { site, whatsappLink } from "@/lib/site";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "./status-badge";
import { submitForm } from "@/lib/submit-form";

const DEFAULT_TIME_SLOTS = [
  "09:00",
  "10:30",
  "12:00",
  "13:30",
  "15:00",
  "16:30",
  "17:30",
];

const todayISO = () => new Date().toISOString().split("T")[0];

const schema = z.object({
  vehicle: z.string().min(1, "Choose the car you'd like to drive"),
  date: z
    .string()
    .min(1, "Pick a date")
    .refine((d) => d >= todayISO(), "The date can't be in the past"),
  time: z.string().min(1, "Pick a time slot"),
  name: z.string().trim().min(2, "Please tell us your name"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,16}$/, "We need a number to confirm your slot"),
  notes: z.string().trim().optional(),
  honeypot: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

function FieldIcon({ icon: Icon }: { icon: typeof User }) {
  return (
    <Icon
      aria-hidden="true"
      className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground"
    />
  );
}

interface TestDriveFormProps {
  initialSlug?: string;
  bookableVehicles?: Vehicle[];
}

export function TestDriveForm({
  initialSlug,
  bookableVehicles = fallbackVehicles.filter((v) => v.status !== "sold"),
}: TestDriveFormProps) {
  const [confirmed, setConfirmed] = useState<FormValues | null>(null);
  const [reference, setReference] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Live Slot Availability State
  const [slotAvailability, setSlotAvailability] = useState<
    { time: string; available: boolean }[]
  >(DEFAULT_TIME_SLOTS.map((t) => ({ time: t, available: true })));
  const [loadingSlots, setLoadingSlots] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      vehicle:
        initialSlug && bookableVehicles.some((v) => v.slug === initialSlug)
          ? initialSlug
          : "",
      date: "",
      time: "",
      name: "",
      email: "",
      phone: "",
      notes: "",
      honeypot: "",
    },
  });

  const selectedSlug = watch("vehicle");
  const selectedDate = watch("date");
  const selectedTime = watch("time");

  const selected = useMemo(
    () => bookableVehicles.find((v) => v.slug === selectedSlug),
    [bookableVehicles, selectedSlug],
  );

  // When vehicle and date change, check live availability
  useEffect(() => {
    if (!selectedSlug || !selectedDate) {
      setSlotAvailability(
        DEFAULT_TIME_SLOTS.map((t) => ({ time: t, available: true })),
      );
      return;
    }

    let isCancelled = false;
    async function checkAvailability() {
      setLoadingSlots(true);
      try {
        const res = await fetch(
          `/api/test-drives/available-slots?vehicle=${encodeURIComponent(
            selectedSlug,
          )}&date=${encodeURIComponent(selectedDate)}`,
        );
        if (res.ok) {
          const data = await res.json();
          if (!isCancelled && Array.isArray(data.slots)) {
            setSlotAvailability(data.slots);

            // If previously selected time is now unavailable, clear it
            const currentSlot = data.slots.find(
              (s: { time: string; available: boolean }) => s.time === selectedTime,
            );
            if (currentSlot && !currentSlot.available) {
              setValue("time", "");
            }
          }
        }
      } catch (err) {
        console.error("Failed to load time slots", err);
      } finally {
        if (!isCancelled) setLoadingSlots(false);
      }
    }

    checkAvailability();
    return () => {
      isCancelled = true;
    };
  }, [selectedSlug, selectedDate, selectedTime, setValue]);

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    try {
      const result = await submitForm({ kind: "test-drive", ...values });
      setReference(result.reference ?? "");
      setConfirmed(values);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We couldn't save your request. Please try again.",
      );
    }
  };

  const cardHeader = (
    <div className="flex items-center gap-4 p-6 pb-5 sm:p-7">
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-[#ff8a2e] text-white shadow-glow">
        <CalendarCheck2 className="size-7" aria-hidden="true" />
      </span>
      <div>
        <h2 className="font-display text-2xl font-bold leading-tight text-foreground">
          Book Your Test Drive
        </h2>
        <p className="text-sm text-muted-foreground">
          Guaranteed reservation with live slot availability.
        </p>
        <svg
          aria-hidden="true"
          viewBox="0 0 220 12"
          className="mt-1 h-2 w-32 text-primary"
        >
          <path
            d="M2 9C60 3 150 2 218 6"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>
    </div>
  );

  if (confirmed) {
    const car = bookableVehicles.find((v) => v.slug === confirmed.vehicle);
    const dateLabel = new Date(`${confirmed.date}T12:00:00`).toLocaleDateString(
      "en-GB",
      { weekday: "long", day: "numeric", month: "long", year: "numeric" },
    );

    return (
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lift">
        {cardHeader}
        <div className="border-t border-border p-6 sm:p-7">
          <div
            role="status"
            className="rounded-xl border border-success/30 bg-success-surface p-5"
          >
            <div className="flex items-center justify-between">
              <CalendarCheck2 className="size-9 text-success" aria-hidden="true" />
              <span className="rounded-full bg-success/20 px-3 py-1 font-mono text-xs font-bold text-success">
                Ref: {reference}
              </span>
            </div>
            <h3 className="mt-3 font-display text-xl font-bold text-foreground">
              Slot Reserved Successfully!
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A confirmation email has been dispatched to{" "}
              <strong className="text-foreground">{confirmed.email}</strong>. Our
              concierge team has prepared your reservation on the forecourt bay.
            </p>
            <dl className="mt-4 space-y-2.5 rounded-lg bg-surface p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Vehicle</dt>
                <dd className="text-right font-display font-semibold text-foreground">
                  {car ? vehicleFullTitle(car) : confirmed.vehicle}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Date & Time</dt>
                <dd className="text-right font-display font-semibold text-foreground">
                  {dateLabel} at {confirmed.time}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Driver</dt>
                <dd className="text-right font-display font-semibold text-foreground">
                  {confirmed.name} ({confirmed.phone})
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-border/50 pt-2 text-xs">
                <dt className="text-muted-foreground">Location</dt>
                <dd className="text-right font-medium text-foreground">
                  {site.address.line1}, {site.address.line2}
                </dd>
              </div>
            </dl>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-flame" />
              Bring your photocard driving licence. The car will be fuelled, inspected, and ready.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              asChild
              className="bg-[#25d366] text-[#06301b] hover:bg-[#1fb857]"
            >
              <a
                href={whatsappLink(
                  `Hi Acceleron Autos, I've booked a test drive for the ${car ? vehicleFullTitle(car) : "car"} on ${dateLabel} at ${confirmed.time} (Ref: ${reference}).`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Message us on WhatsApp
              </a>
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setConfirmed(null);
                reset();
              }}
            >
              Book Another Drive
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const fieldError = (msg?: string, id?: string) =>
    msg ? (
      <p id={id} role="alert" className="mt-1.5 text-xs text-danger">
        {msg}
      </p>
    ) : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lift">
      {cardHeader}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4 border-t border-border p-6 sm:p-7"
      >
        {/* Hidden Honeypot Field for Spam Bot Protection */}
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
            className="rounded-lg bg-danger-surface px-3.5 py-3 text-sm text-danger"
          >
            {submitError}
          </p>
        )}

        <div>
          <Label htmlFor="td-vehicle" className="mb-1.5 block">
            Which car? <span className="text-flame">*</span>
          </Label>
          <div className="relative">
            <FieldIcon icon={CarFront} />
            <Select
              id="td-vehicle"
              className="[&_select]:pl-10"
              aria-invalid={errors.vehicle ? true : undefined}
              aria-describedby={errors.vehicle ? "td-vehicle-error" : undefined}
              {...register("vehicle")}
            >
              <option value="">Choose a car…</option>
              {bookableVehicles.map((v) => (
                <option key={v.slug} value={v.slug}>
                  {vehicleFullTitle(v)} — {formatPrice(v.price)}
                  {v.status === "reserved" ? " (reserved)" : ""}
                </option>
              ))}
            </Select>
          </div>
          {fieldError(errors.vehicle?.message, "td-vehicle-error")}
          {selected && (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-border bg-surface p-2.5">
              <div className="relative h-14 w-22 shrink-0 overflow-hidden rounded-lg">
                <Image
                  src={selected.images[0]}
                  alt=""
                  fill
                  sizes="88px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[13px] font-bold text-foreground">
                  {vehicleFullTitle(selected)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatPrice(selected.price)} · {selected.color}
                </p>
              </div>
              <StatusBadge status={selected.status} className="shrink-0" />
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="td-date" className="mb-1.5 block">
              Preferred date <span className="text-flame">*</span>
            </Label>
            <div className="relative">
              <FieldIcon icon={Calendar} />
              <Input
                id="td-date"
                type="date"
                min={todayISO()}
                className="pl-10"
                aria-invalid={errors.date ? true : undefined}
                aria-describedby={errors.date ? "td-date-error" : undefined}
                {...register("date")}
              />
            </div>
            {fieldError(errors.date?.message, "td-date-error")}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <Label htmlFor="td-time">
                Time slot <span className="text-flame">*</span>
              </Label>
              {loadingSlots && (
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Loader2 className="size-3 animate-spin text-primary" />
                  Checking slots…
                </span>
              )}
            </div>
            <div className="relative">
              <FieldIcon icon={Clock} />
              <Select
                id="td-time"
                className="[&_select]:pl-10"
                aria-invalid={errors.time ? true : undefined}
                aria-describedby={errors.time ? "td-time-error" : undefined}
                {...register("time")}
              >
                <option value="">Choose a slot…</option>
                {slotAvailability.map(({ time, available }) => (
                  <option key={time} value={time} disabled={!available}>
                    {time} {available ? "— Available" : "— (Booked)"}
                  </option>
                ))}
              </Select>
            </div>
            {fieldError(errors.time?.message, "td-time-error")}
          </div>
        </div>

        <div>
          <Label htmlFor="td-name" className="mb-1.5 block">
            Full name <span className="text-flame">*</span>
          </Label>
          <div className="relative">
            <FieldIcon icon={User} />
            <Input
              id="td-name"
              autoComplete="name"
              placeholder="Enter your name"
              className="pl-10"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "td-name-error" : undefined}
              {...register("name")}
            />
          </div>
          {fieldError(errors.name?.message, "td-name-error")}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="td-email" className="mb-1.5 block">
              Email address <span className="text-flame">*</span>
            </Label>
            <div className="relative">
              <FieldIcon icon={Mail} />
              <Input
                id="td-email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                className="pl-10"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "td-email-error" : undefined}
                {...register("email")}
              />
            </div>
            {fieldError(errors.email?.message, "td-email-error")}
          </div>
          <div>
            <Label htmlFor="td-phone" className="mb-1.5 block">
              Mobile number <span className="text-flame">*</span>
            </Label>
            <div className="relative">
              <FieldIcon icon={Phone} />
              <Input
                id="td-phone"
                type="tel"
                autoComplete="tel"
                placeholder="Enter your mobile number"
                className="pl-10"
                aria-invalid={errors.phone ? true : undefined}
                aria-describedby={errors.phone ? "td-phone-error" : undefined}
                {...register("phone")}
              />
            </div>
            {fieldError(errors.phone?.message, "td-phone-error")}
          </div>
        </div>

        <div>
          <Label htmlFor="td-notes" className="mb-1.5 block">
            Special requests / preferred route{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <div className="relative">
            <Star
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-4 z-10 size-4 text-muted-foreground"
            />
            <Textarea
              id="td-notes"
              rows={3}
              placeholder="E.g., motorway driving, child seat accommodation, part-exchange discussion"
              className="pl-10"
              {...register("notes")}
            />
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Securing your test drive…
            </>
          ) : (
            <>
              <CalendarCheck2 className="size-4" aria-hidden="true" />
              Confirm Test Drive Reservation
            </>
          )}
        </Button>
        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
          Free and no obligation. Real-time slot locking guarantees your vehicle and time.
        </p>
      </form>
    </div>
  );
}
