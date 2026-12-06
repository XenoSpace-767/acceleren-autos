import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { reservations } from "@/db/schema";
import { getVehicleBySlug } from "@/db/queries/vehicles";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  isPaystackLiveConfigured,
  RESERVATION_DEPOSIT_GBP,
} from "@/lib/reservations";

const initSchema = z.object({
  vehicleSlug: z.string().min(1).max(120),
  name: z.string().trim().min(2, "Enter your full name").max(120),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,16}$/, "Enter a valid phone number"),
  acceptedTerms: z.literal(true, {
    message: "Please accept the refundable deposit terms",
  }),
});

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1";

  const rl = checkRateLimit(`reserve:${ip}`, 10, 60000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rl.resetInSec}s.` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = initSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Check your reservation details." },
      { status: 400 },
    );
  }

  const { vehicleSlug, name, email, phone } = parsed.data;
  const vehicle = await getVehicleBySlug(vehicleSlug);

  if (!vehicle) {
    return NextResponse.json({ error: "Vehicle not found." }, { status: 404 });
  }

  if (vehicle.status !== "available") {
    return NextResponse.json(
      {
        error:
          vehicle.status === "reserved"
            ? "This vehicle has already been reserved."
            : "This vehicle has already been sold.",
      },
      { status: 409 },
    );
  }

  const sessionUser = await getSessionUser();
  const reference = `RES-${randomBytes(4).toString("hex").toUpperCase()}`;
  const livePaystack = isPaystackLiveConfigured();
  const provider = livePaystack ? "paystack" : "paystack-sandbox";

  try {
    await db.insert(reservations).values({
      vehicleId: vehicle.id,
      userId: sessionUser?.id ?? null,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      amount: RESERVATION_DEPOSIT_GBP,
      provider,
      reference,
      status: "pending",
    });

    if (livePaystack) {
      const origin = new URL(request.url).origin;
      const paystackRes = await fetch(
        "https://api.paystack.co/transaction/initialize",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            amount: RESERVATION_DEPOSIT_GBP * 100,
            reference,
            callback_url: `${origin}/reservations/${reference}`,
            metadata: {
              reference,
              vehicleId: vehicle.id,
              vehicleSlug: vehicle.slug,
              customerName: name,
            },
          }),
        },
      );

      const paystackJson = (await paystackRes.json()) as {
        status?: boolean;
        message?: string;
        data?: { authorization_url?: string };
      };

      if (!paystackRes.ok || !paystackJson.status || !paystackJson.data?.authorization_url) {
        return NextResponse.json(
          { error: paystackJson.message || "Payment gateway initialization failed." },
          { status: 502 },
        );
      }

      return NextResponse.json(
        {
          ok: true,
          mode: "paystack",
          reference,
          checkoutUrl: paystackJson.data.authorization_url,
        },
        { status: 201 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        mode: "sandbox",
        reference,
        checkoutUrl: `/reservations/checkout?ref=${encodeURIComponent(reference)}`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to initialize reservation:", error);
    return NextResponse.json(
      { error: "Unable to start your reservation right now. Please try again." },
      { status: 503 },
    );
  }
}

