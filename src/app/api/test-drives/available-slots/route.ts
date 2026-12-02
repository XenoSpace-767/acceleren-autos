import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { testDrives } from "@/db/schema";
import { getVehicleBySlug } from "@/db/queries/vehicles";

const ALL_TIME_SLOTS = [
  "09:00",
  "10:30",
  "12:00",
  "13:30",
  "15:00",
  "16:30",
  "17:30",
] as const;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const vehicleParam = searchParams.get("vehicle");
  const dateParam = searchParams.get("date");

  if (!vehicleParam || !dateParam) {
    return NextResponse.json(
      { error: "Both 'vehicle' and 'date' parameters are required." },
      { status: 400 },
    );
  }

  // Validate date format YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    return NextResponse.json(
      { error: "Invalid date format. Expected YYYY-MM-DD." },
      { status: 400 },
    );
  }

  // Check if vehicle exists
  const car = await getVehicleBySlug(vehicleParam);
  if (!car) {
    return NextResponse.json(
      { error: "Vehicle not found." },
      { status: 404 },
    );
  }

  try {
    // Query existing active bookings for this car on this date
    const booked = await db
      .select({ timeSlot: testDrives.timeSlot })
      .from(testDrives)
      .where(
        and(
          eq(testDrives.vehicleId, car.id),
          eq(testDrives.date, dateParam),
          inArray(testDrives.status, ["pending", "confirmed"]),
        ),
      );

    const bookedSlots = new Set(booked.map((b) => b.timeSlot));

    const slots = ALL_TIME_SLOTS.map((slot) => ({
      time: slot,
      available: !bookedSlots.has(slot),
    }));

    return NextResponse.json({
      vehicleId: car.id,
      slug: car.slug,
      vehicleName: `${car.year} ${car.make} ${car.model}`,
      date: dateParam,
      slots,
    });
  } catch (error) {
    console.error("Failed to query available test drive slots", error);
    // Graceful fallback: return all slots as available if DB has a transient error
    return NextResponse.json({
      vehicleId: car.id,
      slug: car.slug,
      date: dateParam,
      slots: ALL_TIME_SLOTS.map((slot) => ({ time: slot, available: true })),
    });
  }
}

