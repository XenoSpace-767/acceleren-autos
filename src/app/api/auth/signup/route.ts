import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { mergeUserFavorites } from "@/db/queries/favorites";

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name").max(120),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .max(128)
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/[0-9]/, "Include at least one number"),
  phone: z.string().trim().max(30).optional(),
  favoriteIds: z.array(z.string()).max(50).optional(),
});

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1";

  const rl = checkRateLimit(`signup:${ip}`, 10, 60000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Please wait ${rl.resetInSec}s.` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = signUpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your details." },
      { status: 400 },
    );
  }

  const { name, email, password, phone, favoriteIds } = parsed.data;

  try {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in instead." },
        { status: 409 },
      );
    }

    const passwordHash = hashPassword(password);
    const [created] = await db
      .insert(users)
      .values({
        name,
        email,
        phone: phone || null,
        role: "customer",
        passwordHash,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      });

    await setSessionCookie(created);
    const mergedIds = await mergeUserFavorites(created.id, favoriteIds ?? []);

    return NextResponse.json(
      { ok: true, user: created, favoriteIds: mergedIds },
      { status: 201 },
    );
  } catch (error) {
    console.error("Sign-up error:", error);
    return NextResponse.json(
      { error: "Unable to create your account right now. Please try again." },
      { status: 503 },
    );
  }
}

