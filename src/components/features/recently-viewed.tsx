"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import type { Vehicle } from "@/lib/types";
import { VehicleCard } from "./vehicle-card";
import { SectionHeading } from "./section-heading";

const STORAGE_KEY = "acceleron:recently-viewed";
const MAX_ITEMS = 6;

function readRecentIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

export function RecentlyViewedTracker({ vehicleId }: { vehicleId: string }) {
  useEffect(() => {
    const current = readRecentIds().filter((id) => id !== vehicleId);
    const next = [vehicleId, ...current].slice(0, MAX_ITEMS);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota errors */
    }
  }, [vehicleId]);

  return null;
}

export function RecentlyViewedSection({
  vehicles,
  excludeId,
  maxShow = 3,
}: {
  vehicles: Vehicle[];
  excludeId?: string;
  maxShow?: number;
}) {
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    setRecentIds(readRecentIds());
  }, [excludeId]);

  const recentVehicles = recentIds
    .filter((id) => id !== excludeId)
    .map((id) => vehicles.find((v) => v.id === id))
    .filter((v): v is Vehicle => Boolean(v))
    .slice(0, maxShow);

  if (recentVehicles.length === 0) return null;

  return (
    <section aria-label="Recently viewed vehicles" className="pt-14 md:pt-16">
      <SectionHeading
        overline="Jump back in"
        title="Recently viewed"
        action={
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <History className="size-3.5 text-flame" aria-hidden="true" />
            Last {recentVehicles.length} viewed
          </span>
        }
      />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {recentVehicles.map((v) => (
          <VehicleCard key={v.id} vehicle={v} />
        ))}
      </div>
    </section>
  );
}
