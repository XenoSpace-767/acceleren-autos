"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Edit,
  Loader2,
  Trash2,
} from "lucide-react";
import type { Vehicle, VehicleStatus } from "@/lib/types";
import { formatMileage, formatPrice, vehicleFullTitle } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/features/status-badge";
import {
  deleteVehicleAction,
  updateVehicleStatusAction,
} from "@/lib/admin-actions";

export function AdminVehiclesTable({
  initialVehicles,
}: {
  initialVehicles: Vehicle[];
}) {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleStatusChange = async (
    vehicleId: string,
    newStatus: VehicleStatus,
  ) => {
    setUpdatingId(vehicleId);
    try {
      const res = await updateVehicleStatusAction(vehicleId, newStatus);
      if (res.ok) {
        setVehicles((prev) =>
          prev.map((v) => (v.id === vehicleId ? { ...v, status: newStatus } : v)),
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (vehicleId: string) => {
    setUpdatingId(vehicleId);
    try {
      const res = await deleteVehicleAction(vehicleId);
      if (res.ok) {
        setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
        setDeleteConfirmId(null);
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5">Vehicle</th>
              <th className="px-5 py-3.5">Specs</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {vehicles.map((v) => (
              <tr key={v.id} className="transition-colors hover:bg-surface/50">
                {/* Vehicle Thumbnail & Title */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative h-12 w-18 shrink-0 overflow-hidden rounded-lg bg-surface">
                      {v.images[0] ? (
                        <Image
                          src={v.images[0]}
                          alt=""
                          fill
                          sizes="72px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-xs text-muted-foreground">
                          No img
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-foreground">
                          {vehicleFullTitle(v)}
                        </span>
                        <Link
                          href={`/inventory/${v.slug}`}
                          target="_blank"
                          title="View public showroom page"
                          className="text-muted-foreground transition-colors hover:text-primary"
                        >
                          <ArrowUpRight className="size-3.5" />
                        </Link>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {v.trim} · {v.color}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Specs */}
                <td className="px-5 py-4 text-xs text-muted-foreground">
                  <p className="font-medium text-foreground">
                    {formatMileage(v.mileage)}
                  </p>
                  <p>
                    {v.fuel} · {v.transmission} · {v.bodyType}
                  </p>
                </td>

                {/* Price */}
                <td className="px-5 py-4 font-display font-bold text-foreground">
                  {formatPrice(v.price)}
                </td>

                {/* Status Toggle Buttons */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={v.status} />
                    {updatingId === v.id ? (
                      <Loader2 className="size-3.5 animate-spin text-primary" />
                    ) : (
                      <select
                        value={v.status}
                        onChange={(e) =>
                          handleStatusChange(v.id, e.target.value as VehicleStatus)
                        }
                        className="rounded-lg border border-border bg-surface px-2 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary"
                      >
                        <option value="available">Available</option>
                        <option value="reserved">Reserved</option>
                        <option value="sold">Sold</option>
                      </select>
                    )}
                  </div>
                </td>

                {/* Actions */}
                <td className="px-5 py-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-foreground"
                      title="Edit vehicle listing"
                    >
                      <Link href={`/admin/vehicles/${v.id}/edit`}>
                        <Edit className="size-4" />
                      </Link>
                    </Button>
                    {deleteConfirmId === v.id ? (
                      <div className="flex items-center gap-1 rounded-lg border border-danger/40 bg-danger-surface p-1">
                        <span className="text-[11px] font-semibold text-danger px-1">
                          Confirm?
                        </span>
                        <button
                          onClick={() => handleDelete(v.id)}
                          className="rounded bg-danger px-1.5 py-0.5 text-[11px] font-bold text-white hover:bg-danger/90"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="rounded bg-surface px-1.5 py-0.5 text-[11px] text-muted-foreground hover:text-foreground"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteConfirmId(v.id)}
                        className="text-muted-foreground hover:text-danger"
                        title="Delete vehicle listing"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

