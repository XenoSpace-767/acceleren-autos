import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminVehicleForm } from "@/components/features/admin-vehicle-form";

export const metadata = {
  title: "Add Vehicle to Inventory | Acceleron Admin",
};

export default function NewVehiclePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/vehicles"
          className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Create Vehicle Listing
          </h1>
          <p className="text-xs text-muted-foreground">
            Add a new car to the Supabase inventory and make it live in the showroom.
          </p>
        </div>
      </div>

      <AdminVehicleForm />
    </div>
  );
}

