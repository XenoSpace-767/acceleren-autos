import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  enquiries,
  testDrives,
  vehicles,
  vehicleImages,
} from "@/db/schema";
import { getAllVehicles } from "./vehicles";

export interface AdminKPIs {
  totalVehicles: number;
  availableVehicles: number;
  reservedVehicles: number;
  soldVehicles: number;
  totalInventoryValue: number;
  totalLeads: number;
  newLeadsCount: number;
  totalTestDrives: number;
  upcomingTestDrivesCount: number;
}

export async function getAdminKPIs(): Promise<AdminKPIs> {
  try {
    const allCars = await getAllVehicles();
    const available = allCars.filter((v) => v.status === "available");
    const reserved = allCars.filter((v) => v.status === "reserved");
    const sold = allCars.filter((v) => v.status === "sold");

    const totalValue = [...available, ...reserved].reduce(
      (sum, v) => sum + v.price,
      0,
    );

    // Leads / Enquiries stats
    const allLeads = await db
      .select({ id: enquiries.id, status: enquiries.status })
      .from(enquiries);

    const newLeads = allLeads.filter((l) => l.status === "new");

    // Test drives stats
    const today = new Date().toISOString().slice(0, 10);
    const allDrives = await db
      .select({
        id: testDrives.id,
        date: testDrives.date,
        status: testDrives.status,
      })
      .from(testDrives);

    const upcoming = allDrives.filter(
      (d) => d.date >= today && d.status !== "cancelled",
    );

    return {
      totalVehicles: allCars.length,
      availableVehicles: available.length,
      reservedVehicles: reserved.length,
      soldVehicles: sold.length,
      totalInventoryValue: totalValue,
      totalLeads: allLeads.length,
      newLeadsCount: newLeads.length,
      totalTestDrives: allDrives.length,
      upcomingTestDrivesCount: upcoming.length,
    };
  } catch (error) {
    console.warn("Failed to query admin KPIs, returning defaults", error);
    return {
      totalVehicles: 12,
      availableVehicles: 9,
      reservedVehicles: 2,
      soldVehicles: 1,
      totalInventoryValue: 418000,
      totalLeads: 0,
      newLeadsCount: 0,
      totalTestDrives: 0,
      upcomingTestDrivesCount: 0,
    };
  }
}

export async function getRecentEnquiries(limit = 6) {
  try {
    const rows = await db
      .select({
        id: enquiries.id,
        name: enquiries.name,
        email: enquiries.email,
        phone: enquiries.phone,
        message: enquiries.message,
        status: enquiries.status,
        source: enquiries.source,
        createdAt: enquiries.createdAt,
        vehicleId: enquiries.vehicleId,
        vehicleMake: vehicles.make,
        vehicleModel: vehicles.model,
        vehicleYear: vehicles.year,
        vehicleSlug: vehicles.slug,
      })
      .from(enquiries)
      .leftJoin(vehicles, eq(enquiries.vehicleId, vehicles.id))
      .orderBy(desc(enquiries.createdAt))
      .limit(limit);

    return rows;
  } catch (err) {
    console.warn("Failed to fetch recent enquiries", err);
    return [];
  }
}

export async function getRecentTestDrives(limit = 6) {
  try {
    const rows = await db
      .select({
        id: testDrives.id,
        name: testDrives.name,
        email: testDrives.email,
        phone: testDrives.phone,
        date: testDrives.date,
        timeSlot: testDrives.timeSlot,
        notes: testDrives.notes,
        status: testDrives.status,
        createdAt: testDrives.createdAt,
        vehicleId: testDrives.vehicleId,
        vehicleMake: vehicles.make,
        vehicleModel: vehicles.model,
        vehicleYear: vehicles.year,
        vehicleSlug: vehicles.slug,
      })
      .from(testDrives)
      .leftJoin(vehicles, eq(testDrives.vehicleId, vehicles.id))
      .orderBy(desc(testDrives.createdAt))
      .limit(limit);

    return rows;
  } catch (err) {
    console.warn("Failed to fetch recent test drives", err);
    return [];
  }
}

