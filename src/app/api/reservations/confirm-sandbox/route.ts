import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { reservations } from "@/db/schema";
import {
  confirmReservationInTransaction,
  isPaystackLiveConfigured,
  signWebhookPayload,
} from "@/lib/reservations";

const sandboxSchema = z.object({
  reference: z.string().min(1).max(100),
  action: z.enum(["confirm", "cancel"]),
});

export async function POST(request: Request) {
  if (isPaystackLiveConfigured()) {
    return NextResponse.json(
      { error: "Sandbox checkout is disabled when live Paystack keys are active." },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = sandboxSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const { reference, action } = parsed.data;

  const [resRow] = await db
    .select()
    .from(reservations)
    .where(eq(reservations.reference, reference))
    .limit(1);

  if (!resRow) {
    return NextResponse.json({ error: "Reservation not found." }, { status: 404 });
  }

  if (action === "cancel") {
    await db
      .update(reservations)
      .set({
        status: "cancelled",
        notes: "Customer cancelled during checkout.",
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(reservations.reference, reference),
          eq(reservations.status, "pending"),
        ),
      );
    return NextResponse.json({ ok: true, status: "cancelled" });
  }

  // Simulate Paystack webhook dispatch using HMAC-SHA512 signed event payload
  const providerRef = `SBX-${Date.now()}`;
  const webhookPayload = JSON.stringify({
    event: "charge.success",
    data: {
      reference,
      id: providerRef,
      amount: resRow.amount * 100,
      status: "success",
    },
  });
  const signature = signWebhookPayload(webhookPayload);

  const origin = new URL(request.url).origin;
  const webhookRes = await fetch(`${origin}/api/webhooks/paystack`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-paystack-signature": signature,
    },
    body: webhookPayload,
  });

  if (!webhookRes.ok) {
    // Direct fallback in case loopback fetch is restricted in some environments
    const direct = await confirmReservationInTransaction({
      reference,
      providerReference: providerRef,
      paidAmountGbp: resRow.amount,
    });
    return NextResponse.json(direct, { status: direct.ok ? 200 : 409 });
  }

  const data = (await webhookRes.json()) as {
    ok: boolean;
    reason?: string;
    idempotent?: boolean;
  };
  return NextResponse.json(data, { status: data.ok ? 200 : 409 });
}

