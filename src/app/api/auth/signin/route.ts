import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { mergeUserFavorites } from "@/db/queries/favorites";

const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .transform((v) => v.toLowerCase()),
  password: z.string().min(1, "Password is required").max(128),
  favoriteIds: z.array(z.string()).max(50).optional(),
});

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1";

  const rl = checkRateLimit(`signin:${ip}`, 15, 60000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many sign-in attempts. Please wait ${rl.resetInSec}s.` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = signInSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid email or password." },
      { status: 400 },
    );
  }

  const { email, password, favoriteIds } = parsed.data;

  try {
    const [found] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!found || !verifyPassword(password, found.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    }

    const sessionUser = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
    };

    await setSessionCookie(sessionUser);
    const mergedIds = await mergeUserFavorites(found.id, favoriteIds ?? []);

    return NextResponse.json(
      { ok: true, user: sessionUser, favoriteIds: mergedIds },
      { status: 200 },
    );
  } catch (error) {
    console.error("Sign-in error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 503 },
    );
  }
}

