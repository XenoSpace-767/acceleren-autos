import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { reservations, vehicles } from "@/db/schema";

export async function GET(
  _request: Request,
  context: { params: Promise<{ reference: string }> },
) {
  const { reference } = await context.params;
  try {
    const [row] = await db
      .select({
        id: reservations.id,
        reference: reservations.reference,
        amount: reservations.amount,
        provider: reservations.provider,
        status: reservations.status,
        customerName: reservations.customerName,
        customerEmail: reservations.customerEmail,
        notes: reservations.notes,
        createdAt: reservations.createdAt,
        vehicleId: vehicles.id,
        vehicleSlug: vehicles.slug,
        vehicleMake: vehicles.make,
        vehicleModel: vehicles.model,
        vehicleYear: vehicles.year,
        vehiclePrice: vehicles.price,
      })
      .from(reservations)
      .leftJoin(vehicles, eq(reservations.vehicleId, vehicles.id))
      .where(eq(reservations.reference, reference))
      .limit(1);

    if (!row) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ reservation: row });
  } catch (error) {
    console.error("Failed to fetch reservation:", error);
    return NextResponse.json({ error: "Database error" }, { status: 503 });
  }
}

