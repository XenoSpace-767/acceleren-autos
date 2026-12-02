import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getVehicleById } from "@/db/queries/vehicles";
import { vehicleFullTitle } from "@/lib/utils";
import { AdminVehicleForm } from "@/components/features/admin-vehicle-form";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Vehicle | Acceleron Admin",
};

export default async function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const vehicle = await getVehicleById(id);

  if (!vehicle) {
    notFound();
  }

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
            Edit {vehicleFullTitle(vehicle)}
          </h1>
          <p className="text-xs text-muted-foreground">
            Update pricing, forecourt status, specs, or gallery images for this listing.
          </p>
        </div>
      </div>

      <AdminVehicleForm initialVehicle={vehicle} />
    </div>
  );
}

