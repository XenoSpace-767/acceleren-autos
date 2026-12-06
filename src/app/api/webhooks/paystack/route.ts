import { NextResponse } from "next/server";
import {
  confirmReservationInTransaction,
  verifyPaystackSignature,
} from "@/lib/reservations";

interface PaystackWebhookEvent {
  event?: string;
  data?: {
    reference?: string;
    id?: string | number;
    amount?: number;
    status?: string;
  };
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let payload: PaystackWebhookEvent;
  try {
    payload = JSON.parse(rawBody) as PaystackWebhookEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (payload.event !== "charge.success") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const reference = payload.data?.reference;
  if (!reference) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });
  }

  const paidAmountGbp =
    typeof payload.data?.amount === "number"
      ? payload.data.amount / 100
      : undefined;

  const result = await confirmReservationInTransaction({
    reference,
    providerReference:
      payload.data?.id !== undefined ? String(payload.data.id) : undefined,
    paidAmountGbp,
  });

  if (!result.ok && result.reason === "not_found") {
    return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
  }

  return NextResponse.json({
    ok: result.ok,
    idempotent: result.idempotent ?? false,
    reason: result.reason,
  });
}

