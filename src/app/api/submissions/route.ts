import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { enquiries, submissions, testDrives } from "@/db/schema";
import { getVehicleBySlug } from "@/db/queries/vehicles";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  notifyContactSubmission,
  notifyEnquiryLead,
  notifyTestDriveBooking,
} from "@/lib/email";

const email = z
  .string()
  .trim()
  .email()
  .max(254)
  .transform((value) => value.toLowerCase());
const name = z.string().trim().min(2).max(120);
const message = z.string().trim().min(10).max(5000);
const phone = z
  .string()
  .trim()
  .max(30)
  .regex(/^\+?[0-9 ()-]{7,16}$/)
  .or(z.literal(""));

// Optional honeypot field for bot detection
const honeypot = z.string().max(100).optional();

const submissionSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("contact"),
    name,
    email,
    topic: z.enum([
      "Buying a car",
      "Part-exchange valuation",
      "Finance question",
      "Sourcing a specific car",
      "Something else",
    ]),
    message,
    honeypot,
  }),
  z.object({
    kind: z.literal("enquiry"),
    name,
    email,
    phone,
    message,
    vehicle: z.string().min(1).max(100),
    honeypot,
  }),
  z.object({
    kind: z.literal("test-drive"),
    vehicle: z.string().min(1).max(100),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.enum([
      "09:00",
      "10:30",
      "12:00",
      "13:30",
      "15:00",
      "16:30",
      "17:30",
    ]),
    name,
    email,
    phone: z.string().trim().max(30).regex(/^\+?[0-9 ()-]{7,16}$/),
    notes: z.string().trim().max(2000).optional(),
    honeypot,
  }),
  z.object({ kind: z.literal("newsletter"), email, honeypot }),
]);

export async function POST(request: Request) {
  // 1. IP Rate Limiting
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1";

  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many submissions. Please wait ${rateLimit.resetInSec} seconds before trying again.`,
      },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Please send a valid request." },
      { status: 400 },
    );
  }

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the submitted details and try again." },
      { status: 400 },
    );
  }

  const values = parsed.data;

  // 2. Honeypot check: if filled, quietly reject bot submission
  if (values.honeypot && values.honeypot.trim().length > 0) {
    console.warn("Spam bot submission caught by honeypot field:", ip);
    // Fake success response to confuse spambots
    return NextResponse.json({ ok: true, reference: "AA-VERIFIED" }, { status: 200 });
  }

  let targetVehicle = null;

  if (values.kind === "enquiry") {
    targetVehicle = await getVehicleBySlug(values.vehicle);
    if (!targetVehicle || targetVehicle.status === "sold") {
      return NextResponse.json(
        { error: "That vehicle could not be found or is no longer available." },
        { status: 400 },
      );
    }
  }

  if (values.kind === "test-drive") {
    targetVehicle = await getVehicleBySlug(values.vehicle);
    const date = new Date(`${values.date}T12:00:00Z`);
    if (
      !targetVehicle ||
      targetVehicle.status === "sold" ||
      Number.isNaN(date.valueOf()) ||
      date.toISOString().slice(0, 10) !== values.date ||
      values.date < new Date().toISOString().slice(0, 10)
    ) {
      return NextResponse.json(
        { error: "Choose an available car and a valid future date." },
        { status: 400 },
      );
    }
  }

  const sessionUser = await getSessionUser();
  const reference = `AA-${randomBytes(4).toString("hex").toUpperCase()}`;
  try {
    // Save general audit submission
    await db.insert(submissions).values({
      reference,
      kind: values.kind,
      email: values.email,
      payload: values,
    });

    // Populate enquiries pipeline table & send notifications
    if (values.kind === "enquiry" && targetVehicle) {
      await db.insert(enquiries).values({
        vehicleId: targetVehicle.id,
        name: values.name,
        email: values.email,
        phone: values.phone || "",
        message: values.message,
        source: "web-detail",
        status: "new",
      });

      // Send email alert to staff and customer
      notifyEnquiryLead({
        name: values.name,
        email: values.email,
        phone: values.phone,
        vehicleName: `${targetVehicle.year} ${targetVehicle.make} ${targetVehicle.model}`,
        message: values.message,
        reference,
      }).catch((err) => console.error("Email notification error:", err));
    }

    // Populate test_drives table with unique slot protection & send notifications
    if (values.kind === "test-drive" && targetVehicle) {
      await db.insert(testDrives).values({
        vehicleId: targetVehicle.id,
        userId: sessionUser?.id ?? null,
        name: values.name,
        email: values.email,
        phone: values.phone,
        date: values.date,
        timeSlot: values.time,
        notes: values.notes || null,
        status: "pending",
      });

      // Send confirmation to customer and notification to staff
      notifyTestDriveBooking({
        name: values.name,
        email: values.email,
        phone: values.phone,
        vehicleName: `${targetVehicle.year} ${targetVehicle.make} ${targetVehicle.model}`,
        date: values.date,
        time: values.time,
        notes: values.notes,
        reference,
      }).catch((err) => console.error("Email notification error:", err));
    }

    // General contact form notification
    if (values.kind === "contact") {
      notifyContactSubmission({
        name: values.name,
        email: values.email,
        topic: values.topic,
        message: values.message,
        reference,
      }).catch((err) => console.error("Email notification error:", err));
    }
  } catch (error: unknown) {
    // Handle unique slot constraint violation (Postgres error code 23505)
    const pgCode =
      (error as { code?: string })?.code ||
      (error as { cause?: { code?: string } })?.cause?.code;

    if (pgCode === "23505") {
      return NextResponse.json(
        {
          error:
            "That test drive time slot has already been booked. Please choose another time slot.",
        },
        { status: 409 },
      );
    }

    console.error("Failed to save customer submission", error);
    return NextResponse.json(
      {
        error:
          "We couldn't save your request just now. Please try again or contact us by phone.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true, reference }, { status: 201 });
}
