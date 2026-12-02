import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import {
  getUserFavoriteIds,
  mergeUserFavorites,
  toggleUserFavorite,
} from "@/db/queries/favorites";

const toggleSchema = z.object({
  vehicleId: z.string().min(1).max(100),
});

const mergeSchema = z.object({
  vehicleIds: z.array(z.string().min(1).max(100)).max(50),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, ids: [] });
  }
  const ids = await getUserFavoriteIds(user.id);
  return NextResponse.json({ authenticated: true, ids });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid vehicleId" }, { status: 400 });
  }

  try {
    const result = await toggleUserFavorite(user.id, parsed.data.vehicleId);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("Failed to toggle favorite:", error);
    return NextResponse.json({ error: "Failed to update favorite" }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = mergeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid vehicleIds" }, { status: 400 });
  }

  try {
    const ids = await mergeUserFavorites(user.id, parsed.data.vehicleIds);
    return NextResponse.json({ ok: true, ids });
  } catch (error) {
    console.error("Failed to merge favorites:", error);
    return NextResponse.json({ error: "Failed to sync favorites" }, { status: 503 });
  }
}

