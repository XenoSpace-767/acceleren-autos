import { getRecentTestDrives } from "@/db/queries/admin";
import {
  AdminBookingsTable,
  type BookingItem,
} from "@/components/features/admin-bookings-table";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Test Drive Reservations & Calendar | Acceleron Admin",
};

export default async function AdminBookingsPage() {
  const allBookings = await getRecentTestDrives(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Test Drive Reservations
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View, confirm, and manage customer test drive slots on your forecourt bay.
        </p>
      </div>

      <AdminBookingsTable initialBookings={allBookings as BookingItem[]} />
    </div>
  );
}

