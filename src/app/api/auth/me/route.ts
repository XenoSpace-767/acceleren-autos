import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getUserFavoriteIds } from "@/db/queries/favorites";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null, favoriteIds: [] });
  }
  const favoriteIds = await getUserFavoriteIds(user.id);
  return NextResponse.json({ user, favoriteIds });
}

