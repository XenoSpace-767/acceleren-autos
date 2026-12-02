import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { favorites, vehicles } from "@/db/schema";

export async function getUserFavoriteIds(userId: string): Promise<string[]> {
  try {
    const rows = await db
      .select({ vehicleId: favorites.vehicleId })
      .from(favorites)
      .where(eq(favorites.userId, userId));
    return rows.map((r) => r.vehicleId);
  } catch (error) {
    console.warn("Failed to load user favorites:", error);
    return [];
  }
}

/**
 * Merge guest localStorage vehicle IDs into the user's persisted favorites.
 * Only inserts IDs that exist in the vehicles table.
 */
export async function mergeUserFavorites(
  userId: string,
  candidateIds: string[],
): Promise<string[]> {
  const uniqueIds = Array.from(
    new Set(candidateIds.filter((id) => typeof id === "string" && id.trim().length > 0)),
  ).slice(0, 50);

  if (uniqueIds.length > 0) {
    try {
      const validVehicles = await db
        .select({ id: vehicles.id })
        .from(vehicles)
        .where(inArray(vehicles.id, uniqueIds));

      if (validVehicles.length > 0) {
        await db
          .insert(favorites)
          .values(
            validVehicles.map((v) => ({
              userId,
              vehicleId: v.id,
            })),
          )
          .onConflictDoNothing();
      }
    } catch (error) {
      console.warn("Failed to merge favorites:", error);
    }
  }

  return getUserFavoriteIds(userId);
}

export async function toggleUserFavorite(
  userId: string,
  vehicleId: string,
): Promise<{ ids: string[]; favorited: boolean }> {
  const existing = await db
    .select({ vehicleId: favorites.vehicleId })
    .from(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.vehicleId, vehicleId)));

  let favorited = false;
  if (existing.length > 0) {
    await db
      .delete(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.vehicleId, vehicleId)));
    favorited = false;
  } else {
    await db
      .insert(favorites)
      .values({ userId, vehicleId })
      .onConflictDoNothing();
    favorited = true;
  }

  const ids = await getUserFavoriteIds(userId);
  return { ids, favorited };
}

