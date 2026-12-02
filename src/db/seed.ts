import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { pool } from "./index";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { vehicles as mockVehicles } from "../lib/mock-vehicles";
import { hashPassword } from "../lib/auth";

async function seed() {
  if (!pool) {
    console.error("❌ DATABASE_URL is not set in your environment or .env.local file.");
    process.exit(1);
  }

  const db = drizzle(pool, { schema });

  console.log("🌱 Starting Acceleron Autos database seed...");

  try {
    // 1. Seed Users (Admin + Demo Customer)
    console.log("👤 Seeding users...");
    const adminPasswordHash = hashPassword("AdminPass123!");
    const customerPasswordHash = hashPassword("Acceleron123!");

    const [adminUser] = await db
      .insert(schema.users)
      .values([
        {
          name: "Acceleron Admin",
          email: "admin@acceleronautos.com",
          phone: "+44 161 555 0199",
          role: "admin",
          passwordHash: adminPasswordHash,
        },
        {
          name: "Sarah Jenkins",
          email: "sarah.j@example.com",
          phone: "+44 7700 900123",
          role: "customer",
          passwordHash: customerPasswordHash,
        },
      ])
      .onConflictDoUpdate({
        target: schema.users.email,
        set: {
          updatedAt: new Date(),
        },
      })
      .returning();

    if (adminUser) {
      console.log(`   ✓ Admin user ready: ${adminUser.email}`);
    }

    // 2. Seed Vehicles & Images
    console.log(`🚗 Seeding ${mockVehicles.length} vehicles and gallery images...`);
    for (const vehicle of mockVehicles) {
      await db
        .insert(schema.vehicles)
        .values({
          id: vehicle.id,
          slug: vehicle.slug,
          make: vehicle.make,
          model: vehicle.model,
          trim: vehicle.trim,
          year: vehicle.year,
          price: vehicle.price,
          mileage: vehicle.mileage,
          fuel: vehicle.fuel,
          transmission: vehicle.transmission,
          bodyType: vehicle.bodyType,
          color: vehicle.color,
          condition: vehicle.condition,
          status: vehicle.status,
          description: vehicle.description,
          features: vehicle.features,
        })
        .onConflictDoUpdate({
          target: schema.vehicles.id,
          set: {
            price: vehicle.price,
            status: vehicle.status,
            mileage: vehicle.mileage,
            updatedAt: new Date(),
          },
        });

      // Insert images for vehicle
      for (let i = 0; i < vehicle.images.length; i++) {
        const url = vehicle.images[i];
        await db.insert(schema.vehicleImages).values({
          vehicleId: vehicle.id,
          url,
          order: i,
          isCover: i === 0,
        });
      }
    }
    console.log(`   ✓ Inserted ${mockVehicles.length} vehicles with all gallery images.`);

    console.log("✅ Database seeded successfully!");
  } catch (error) {
    console.error("❌ Seed failed with error:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();

