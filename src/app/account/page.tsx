import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { desc, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { enquiries, testDrives, users, vehicles } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { getAllVehicles } from "@/db/queries/vehicles";
import { AccountClient } from "@/components/features/account-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account — Saved Cars & Bookings",
  description:
    "Manage your Acceleron Autos profile, synced vehicle shortlist, and scheduled test drives.",
};

export default async function AccountPage() {
  const session = await getSessionUser();
  if (!session) {
    redirect("/signin?next=/account");
  }

  let profile = {
    id: session.id,
    name: session.name,
    email: session.email,
    phone: "",
    role: session.role,
  };

  let userBookings: {
    id: string;
    date: string;
    timeSlot: string;
    status: string;
    notes: string | null;
    vehicleTitle: string;
    vehicleSlug: string | null;
  }[] = [];

  let userEnquiries: {
    id: string;
    message: string;
    status: string;
    createdAt: string;
    vehicleTitle: string | null;
    vehicleSlug: string | null;
  }[] = [];

  try {
    const [dbUser] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        role: users.role,
      })
      .from(users)
      .where(eq(users.id, session.id))
      .limit(1);

    if (dbUser) {
      profile = {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        phone: dbUser.phone ?? "",
        role: dbUser.role,
      };
    }

    const driveRows = await db
      .select({
        id: testDrives.id,
        date: testDrives.date,
        timeSlot: testDrives.timeSlot,
        status: testDrives.status,
        notes: testDrives.notes,
        make: vehicles.make,
        model: vehicles.model,
        year: vehicles.year,
        slug: vehicles.slug,
      })
      .from(testDrives)
      .leftJoin(vehicles, eq(testDrives.vehicleId, vehicles.id))
      .where(or(eq(testDrives.userId, session.id), eq(testDrives.email, session.email)))
      .orderBy(desc(testDrives.createdAt))
      .limit(20);

    userBookings = driveRows.map((d) => ({
      id: d.id,
      date: d.date,
      timeSlot: d.timeSlot,
      status: d.status,
      notes: d.notes,
      vehicleTitle: d.make ? `${d.year} ${d.make} ${d.model}` : "Showroom Vehicle",
      vehicleSlug: d.slug,
    }));

    const enquiryRows = await db
      .select({
        id: enquiries.id,
        message: enquiries.message,
        status: enquiries.status,
        createdAt: enquiries.createdAt,
        make: vehicles.make,
        model: vehicles.model,
        year: vehicles.year,
        slug: vehicles.slug,
      })
      .from(enquiries)
      .leftJoin(vehicles, eq(enquiries.vehicleId, vehicles.id))
      .where(eq(enquiries.email, session.email))
      .orderBy(desc(enquiries.createdAt))
      .limit(20);

    userEnquiries = enquiryRows.map((q) => ({
      id: q.id,
      message: q.message,
      status: q.status,
      createdAt: q.createdAt.toISOString(),
      vehicleTitle: q.make ? `${q.year} ${q.make} ${q.model}` : null,
      vehicleSlug: q.slug,
    }));
  } catch (err) {
    console.warn("Account DB lookup failed:", err);
  }

  const allVehicles = await getAllVehicles();

  return (
    <>
      <header className="bg-blueprint border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-12 lg:px-8">
          <p className="mb-2 flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.3em] text-flame">
            <span aria-hidden="true" className="inline-block h-[2px] w-7 bg-primary" />
            Customer Hub
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Welcome back, {profile.name.split(" ")[0]}
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground">
            Manage your profile, saved shortlist, and test-drive schedule in one
            place.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AccountClient
          profile={profile}
          allVehicles={allVehicles}
          bookings={userBookings}
          enquiries={userEnquiries}
        />
      </div>
    </>
  );
}

