import Link from "next/link";
import { Plus } from "lucide-react";
import { getAllVehicles } from "@/db/queries/vehicles";
import { Button } from "@/components/ui/button";
import { AdminVehiclesTable } from "@/components/features/admin-vehicles-table";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Vehicle Inventory Management | Acceleron Admin",
};

export default async function AdminVehiclesPage() {
  const allVehicles = await getAllVehicles();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Inventory Stock Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your showroom vehicles, adjust pricing, toggle status, and create new listings.
          </p>
        </div>

        <Button asChild>
          <Link href="/admin/vehicles/new">
            <Plus className="size-4" />
            Add Vehicle to Stock
          </Link>
        </Button>
      </div>

      <AdminVehiclesTable initialVehicles={allVehicles} />
    </div>
  );
}

