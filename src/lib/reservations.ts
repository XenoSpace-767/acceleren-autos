import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { reservations, vehicles } from "@/db/schema";
import { notifyReservationConfirmed } from "@/lib/email";

export const RESERVATION_DEPOSIT_GBP = 499;

export function isPaystackLiveConfigured(): boolean {
  return Boolean(process.env.PAYSTACK_SECRET_KEY?.trim());
}

export function getWebhookSigningKey(): string {
  const paystackKey = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (paystackKey) return paystackKey;
  const fallback =
    process.env.AUTH_SECRET ||
    process.env.DATABASE_URL ||
    "acceleron-sandbox-webhook-key";
  return createHash("sha256")
    .update(`paystack-sandbox:${fallback}`)
    .digest("hex");
}

export function signWebhookPayload(rawBody: string): string {
  return createHmac("sha512", getWebhookSigningKey())
    .update(rawBody)
    .digest("hex");
}

export function verifyPaystackSignature(
  rawBody: string,
  signature: string | null,
): boolean {
  if (!signature) return false;
  const expected = signWebhookPayload(rawBody);
  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return false;
  return timingSafeEqual(sigBuf, expBuf);
}

export interface ConfirmReservationResult {
  ok: boolean;
  idempotent?: boolean;
  reason?:
    | "not_found"
    | "amount_mismatch"
    | "already_closed"
    | "vehicle_unavailable";
  vehicleSlug?: string;
}

/**
 * Idempotently confirm a reservation inside a database transaction and mark
 * the vehicle as "reserved" if it is still "available".
 */
export async function confirmReservationInTransaction(params: {
  reference: string;
  providerReference?: string;
  paidAmountGbp?: number;
}): Promise<ConfirmReservationResult> {
  const { reference, providerReference, paidAmountGbp } = params;

  const outcome = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(reservations)
      .where(eq(reservations.reference, reference))
      .limit(1);

    if (!existing) {
      return { ok: false as const, reason: "not_found" as const };
    }

    if (existing.status === "confirmed") {
      return { ok: true as const, idempotent: true };
    }

    if (existing.status === "refunded" || existing.status === "cancelled") {
      return { ok: false as const, reason: "already_closed" as const };
    }

    if (
      typeof paidAmountGbp === "number" &&
      Math.round(paidAmountGbp) < existing.amount
    ) {
      return { ok: false as const, reason: "amount_mismatch" as const };
    }

    // Attempt atomic lock of vehicle from available -> reserved
    const [lockedVehicle] = await tx
      .update(vehicles)
      .set({ status: "reserved", updatedAt: new Date() })
      .where(
        and(
          eq(vehicles.id, existing.vehicleId),
          eq(vehicles.status, "available"),
        ),
      )
      .returning({
        id: vehicles.id,
        slug: vehicles.slug,
        make: vehicles.make,
        model: vehicles.model,
        year: vehicles.year,
      });

    if (!lockedVehicle) {
      await tx
        .update(reservations)
        .set({
          status: "cancelled",
          providerReference: providerReference ?? existing.providerReference,
          notes:
            "Auto-cancelled: vehicle was already reserved or sold before payment completed. Full refund required.",
          updatedAt: new Date(),
        })
        .where(eq(reservations.id, existing.id));

      return { ok: false as const, reason: "vehicle_unavailable" as const };
    }

    await tx
      .update(reservations)
      .set({
        status: "confirmed",
        providerReference: providerReference ?? existing.providerReference,
        updatedAt: new Date(),
      })
      .where(eq(reservations.id, existing.id));

    return {
      ok: true as const,
      idempotent: false,
      vehicleSlug: lockedVehicle.slug,
      emailData: {
        name: existing.customerName,
        email: existing.customerEmail,
        phone: existing.customerPhone,
        vehicleName: `${lockedVehicle.year} ${lockedVehicle.make} ${lockedVehicle.model}`,
        amount: existing.amount,
        reference: existing.reference,
        provider: existing.provider,
      },
    };
  });

  if (outcome.ok && !outcome.idempotent && outcome.emailData) {
    try {
      revalidatePath("/");
      revalidatePath("/inventory", "layout");
      revalidatePath("/admin");
      revalidatePath("/admin/vehicles");
      revalidatePath("/admin/reservations");
    } catch {
      /* ignore if called outside Next request cache context */
    }

    notifyReservationConfirmed(outcome.emailData).catch((err) =>
      console.error("Failed to send reservation confirmation email:", err),
    );
  }

  return {
    ok: outcome.ok,
    idempotent: outcome.idempotent,
    reason: outcome.reason,
    vehicleSlug: outcome.vehicleSlug,
  };
}

