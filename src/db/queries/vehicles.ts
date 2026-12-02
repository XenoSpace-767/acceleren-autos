import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  vehicles as vehiclesTable,
  vehicleImages as vehicleImagesTable,
} from "@/db/schema";
import type { BodyType, FuelType, Transmission, Vehicle } from "@/lib/types";
import {
  vehicles as fallbackVehicles,
  FEATURED_SLUGS,
  BODY_TYPES as FALLBACK_BODY_TYPES,
  PRICE_BOUNDS as FALLBACK_PRICE_BOUNDS,
  YEAR_BOUNDS as FALLBACK_YEAR_BOUNDS,
} from "@/lib/mock-vehicles";
import {
  applyFilters,
  PAGE_SIZE,
  type InventoryFilters,
} from "@/lib/filters";

type VehicleWithImages = typeof vehiclesTable.$inferSelect & {
  images: (typeof vehicleImagesTable.$inferSelect)[];
};

function mapRowToVehicle(row: VehicleWithImages): Vehicle {
  const sortedImages = [...(row.images || [])].sort(
    (a, b) => a.order - b.order,
  );
  return {
    id: row.id,
    slug: row.slug,
    make: row.make,
    model: row.model,
    trim: row.trim,
    year: row.year,
    price: row.price,
    mileage: row.mileage,
    fuel: row.fuel as FuelType,
    transmission: row.transmission as Transmission,
    bodyType: row.bodyType as BodyType,
    color: row.color,
    condition: row.condition,
    status: row.status,
    description: row.description,
    features: (row.features as string[]) || [],
    images: sortedImages.map((img) => img.url),
  };
}

/**
 * Fetch all vehicles with their gallery images from Supabase.
 * Falls back to mock data if the database connection fails.
 */
export async function getAllVehicles(): Promise<Vehicle[]> {
  try {
    const rows = await db.query.vehicles.findMany({
      with: {
        images: {
          orderBy: (imgs, { asc }) => [asc(imgs.order)],
        },
      },
      orderBy: (v, { desc }) => [desc(v.createdAt)],
    });

    if (rows && rows.length > 0) {
      return rows.map((r) => mapRowToVehicle(r as VehicleWithImages));
    }
  } catch (error) {
    console.warn(
      "Database query failed, using fallback mock vehicles:",
      error instanceof Error ? error.message : error,
    );
  }
  return fallbackVehicles;
}

/**
 * Fetch a single vehicle by slug.
 */
export async function getVehicleBySlug(
  slug: string,
): Promise<Vehicle | null> {
  try {
    const row = await db.query.vehicles.findFirst({
      where: eq(vehiclesTable.slug, slug),
      with: {
        images: {
          orderBy: (imgs, { asc }) => [asc(imgs.order)],
        },
      },
    });

    if (row) {
      return mapRowToVehicle(row as VehicleWithImages);
    }
  } catch (error) {
    console.warn(
      `Database lookup for slug "${slug}" failed, checking fallback:`,
      error instanceof Error ? error.message : error,
    );
  }

  const fallback = fallbackVehicles.find((v) => v.slug === slug);
  return fallback ?? null;
}

/**
 * Fetch a single vehicle by ID (used by admin edit views).
 */
export async function getVehicleById(
  id: string,
): Promise<(Vehicle & { vin?: string | null }) | null> {
  try {
    const row = await db.query.vehicles.findFirst({
      where: eq(vehiclesTable.id, id),
      with: {
        images: {
          orderBy: (imgs, { asc }) => [asc(imgs.order)],
        },
      },
    });

    if (row) {
      return {
        ...mapRowToVehicle(row as VehicleWithImages),
        vin: row.vin,
      };
    }
  } catch (error) {
    console.warn(
      `Database lookup for id "${id}" failed:`,
      error instanceof Error ? error.message : error,
    );
  }
  return null;
}

/**
 * Fetch featured vehicles for the home page.
 */
export async function getFeaturedVehicles(): Promise<Vehicle[]> {
  try {
    const rows = await db.query.vehicles.findMany({
      where: inArray(vehiclesTable.slug, FEATURED_SLUGS),
      with: {
        images: {
          orderBy: (imgs, { asc }) => [asc(imgs.order)],
        },
      },
    });

    if (rows && rows.length > 0) {
      const mapped = rows.map((r) => mapRowToVehicle(r as VehicleWithImages));
      // Keep the order of FEATURED_SLUGS
      return FEATURED_SLUGS.map((slug) => mapped.find((v) => v.slug === slug))
        .filter((v): v is Vehicle => Boolean(v));
    }
  } catch (error) {
    console.warn("Featured vehicles query failed, using fallback:", error);
  }

  return FEATURED_SLUGS.map((s) => fallbackVehicles.find((v) => v.slug === s))
    .filter((v): v is Vehicle => Boolean(v));
}

/**
 * Calculate similar vehicles by matching body type, make, fuel, and price proximity.
 */
export async function getSimilarVehicles(
  vehicle: Vehicle,
  limit = 3,
): Promise<Vehicle[]> {
  const all = await getAllVehicles();
  const score = (v: Vehicle) =>
    (v.bodyType === vehicle.bodyType ? 2 : 0) +
    (v.make === vehicle.make ? 2 : 0) +
    (v.fuel === vehicle.fuel ? 1 : 0) +
    (Math.abs(v.price - vehicle.price) < 10000 ? 1 : 0);

  return all
    .filter((v) => v.id !== vehicle.id && v.status !== "sold")
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

/**
 * Search and filter inventory with pagination.
 */
export async function getFilteredInventory(filters: InventoryFilters) {
  const allVehicles = await getAllVehicles();
  const results = applyFilters(allVehicles, filters);

  const total = results.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const items = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  return {
    items,
    total,
    totalPages,
    page,
    start,
    end,
    allCount: allVehicles.length,
  };
}

/**
 * Compute dynamic filter options & bounds from the current database records.
 */
export async function getInventoryMeta() {
  const all = await getAllVehicles();
  const makes = [...new Set(all.map((v) => v.make))].sort();
  const bodyTypes = [...new Set(all.map((v) => v.bodyType))].sort();
  const fuelTypes = [...new Set(all.map((v) => v.fuel))].sort();
  const transmissions = [...new Set(all.map((v) => v.transmission))].sort();

  const prices = all.map((v) => v.price);
  const years = all.map((v) => v.year);

  const minPrice = prices.length ? Math.min(...prices) : FALLBACK_PRICE_BOUNDS.min;
  const maxPrice = prices.length ? Math.max(...prices) : FALLBACK_PRICE_BOUNDS.max;
  const minYear = years.length ? Math.min(...years) : FALLBACK_YEAR_BOUNDS.min;
  const maxYear = years.length ? Math.max(...years) : FALLBACK_YEAR_BOUNDS.max;

  return {
    makes,
    bodyTypes,
    fuelTypes,
    transmissions,
    priceBounds: { min: minPrice, max: maxPrice, step: 1000 },
    yearBounds: { min: minYear, max: maxYear },
    totalVehicles: all.length,
  };
}

