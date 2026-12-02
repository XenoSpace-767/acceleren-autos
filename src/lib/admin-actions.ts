"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  enquiries,
  testDrives,
  vehicleImages,
  vehicles,
} from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import type { BodyType, FuelType, Transmission, VehicleCondition, VehicleStatus } from "@/lib/types";

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    throw new Error("Unauthorized: admin access required.");
  }
  return user;
}

/* ─── VEHICLE ACTIONS ─────────────────────────────────────────────── */

export async function updateVehicleStatusAction(
  vehicleId: string,
  newStatus: VehicleStatus,
) {
  try {
    await requireAdmin();
    await db
      .update(vehicles)
      .set({ status: newStatus, updatedAt: new Date() })
      .where(eq(vehicles.id, vehicleId));

    revalidatePath("/admin");
    revalidatePath("/admin/vehicles");
    revalidatePath("/inventory", "layout");
    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    console.error("Failed to update vehicle status", error);
    return { ok: false, error: "Failed to update status." };
  }
}

export async function deleteVehicleAction(vehicleId: string) {
  try {
    await requireAdmin();
    await db.delete(vehicles).where(eq(vehicles.id, vehicleId));
    revalidatePath("/admin");
    revalidatePath("/admin/vehicles");
    revalidatePath("/inventory", "layout");
    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    console.error("Failed to delete vehicle", error);
    return { ok: false, error: "Failed to delete vehicle." };
  }
}

export async function createVehicleAction(data: {
  make: string;
  model: string;
  trim: string;
  year: number;
  price: number;
  mileage: number;
  fuel: FuelType;
  transmission: Transmission;
  bodyType: BodyType;
  color: string;
  condition: VehicleCondition;
  status: VehicleStatus;
  vin?: string;
  description: string;
  features: string[];
  imageUrls: string[];
}) {
  try {
    await requireAdmin();
    // Generate slug from make-model-year
    const baseSlug = `${data.make}-${data.model}-${data.trim}-${data.year}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const id = `veh_${Date.now()}`;
    const slug = `${baseSlug}-${id.slice(-4)}`;

    await db.insert(vehicles).values({
      id,
      slug,
      make: data.make,
      model: data.model,
      trim: data.trim,
      year: data.year,
      price: data.price,
      mileage: data.mileage,
      fuel: data.fuel,
      transmission: data.transmission,
      bodyType: data.bodyType,
      color: data.color,
      condition: data.condition,
      status: data.status,
      vin: data.vin || null,
      description: data.description,
      features: data.features,
    });

    // Insert associated images
    if (data.imageUrls && data.imageUrls.length > 0) {
      for (let i = 0; i < data.imageUrls.length; i++) {
        await db.insert(vehicleImages).values({
          vehicleId: id,
          url: data.imageUrls[i],
          order: i,
          isCover: i === 0,
        });
      }
    }

    revalidatePath("/admin");
    revalidatePath("/admin/vehicles");
    revalidatePath("/inventory");
    revalidatePath("/");
    return { ok: true, slug, id };
  } catch (error) {
    console.error("Failed to create vehicle", error);
    return { ok: false, error: "Failed to create vehicle." };
  }
}

export async function updateVehicleAction(
  vehicleId: string,
  data: {
    make: string;
    model: string;
    trim: string;
    year: number;
    price: number;
    mileage: number;
    fuel: FuelType;
    transmission: Transmission;
    bodyType: BodyType;
    color: string;
    condition: VehicleCondition;
    status: VehicleStatus;
    vin?: string;
    description: string;
    features: string[];
    imageUrls?: string[];
  },
) {
  try {
    await requireAdmin();
    await db
      .update(vehicles)
      .set({
        make: data.make,
        model: data.model,
        trim: data.trim,
        year: data.year,
        price: data.price,
        mileage: data.mileage,
        fuel: data.fuel,
        transmission: data.transmission,
        bodyType: data.bodyType,
        color: data.color,
        condition: data.condition,
        status: data.status,
        vin: data.vin || null,
        description: data.description,
        features: data.features,
        updatedAt: new Date(),
      })
      .where(eq(vehicles.id, vehicleId));

    if (data.imageUrls && data.imageUrls.length > 0) {
      await db
        .delete(vehicleImages)
        .where(eq(vehicleImages.vehicleId, vehicleId));
      for (let i = 0; i < data.imageUrls.length; i++) {
        await db.insert(vehicleImages).values({
          vehicleId,
          url: data.imageUrls[i],
          order: i,
          isCover: i === 0,
        });
      }
    }

    revalidatePath("/admin");
    revalidatePath("/admin/vehicles");
    revalidatePath("/inventory");
    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    console.error("Failed to update vehicle", error);
    return { ok: false, error: "Failed to update vehicle." };
  }
}

/* ─── LEADS & ENQUIRY ACTIONS ─────────────────────────────────────── */

export async function updateEnquiryStatusAction(
  enquiryId: string,
  newStatus: "new" | "contacted" | "closed",
) {
  try {
    await requireAdmin();
    await db
      .update(enquiries)
      .set({ status: newStatus, updatedAt: new Date() })
      .where(eq(enquiries.id, enquiryId));

    revalidatePath("/admin");
    revalidatePath("/admin/leads");
    return { ok: true };
  } catch (error) {
    console.error("Failed to update enquiry status", error);
    return { ok: false, error: "Failed to update status." };
  }
}

/* ─── TEST DRIVE ACTIONS ─────────────────────────────────────────── */

export async function updateTestDriveStatusAction(
  testDriveId: string,
  newStatus: "pending" | "confirmed" | "completed" | "cancelled",
) {
  try {
    await requireAdmin();
    await db
      .update(testDrives)
      .set({ status: newStatus, updatedAt: new Date() })
      .where(eq(testDrives.id, testDriveId));

    revalidatePath("/admin");
    revalidatePath("/admin/bookings");
    return { ok: true };
  } catch (error) {
    console.error("Failed to update test drive status", error);
    return { ok: false, error: "Failed to update status." };
  }
}

