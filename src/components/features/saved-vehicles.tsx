"use client";

import Link from "next/link";
import { Heart, Scale } from "lucide-react";
import type { Vehicle } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";
import { VehicleCard } from "./vehicle-card";
import { VehicleCardSkeleton } from "./vehicle-card-skeleton";
import { EmptyState } from "./empty-state";
import { Button } from "@/components/ui/button";

export function SavedVehicles({ vehicles }: { vehicles: Vehicle[] }) {
  const { user } = useAuth();
  const { ids, hydrated } = useFavorites();

  if (!hydrated) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
        {Array.from({ length: 3 }).map((_, i) => (
          <VehicleCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  const saved = vehicles.filter((v) => ids.includes(v.id));

  if (saved.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your shortlist is empty"
        description={
          user
            ? "Tap the heart on any car to save it to your account shortlist across all your devices."
            : "Tap the heart on any car to keep it here. Sign in anytime to sync your shortlist across devices."
        }
        action={
          <Button asChild>
            <Link href="/inventory">Browse the inventory</Link>
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <strong className="font-display font-bold text-foreground">
            {saved.length}
          </strong>{" "}
          {saved.length === 1 ? "car" : "cars"} on your shortlist —{" "}
          {user ? (
            "synced to your Acceleron account."
          ) : (
            <>
              saved on this device.{" "}
              <Link href="/signin?next=/saved" className="text-flame hover:underline">
                Sign in to sync
              </Link>
              .
            </>
          )}
        </p>
        {saved.length >= 2 && (
          <Button asChild variant="outline" size="sm">
            <Link
              href={`/compare?ids=${saved
                .slice(0, 3)
                .map((v) => v.slug)
                .join(",")}`}
            >
              <Scale className="size-4" aria-hidden="true" />
              Compare shortlisted ({Math.min(saved.length, 3)})
            </Link>
          </Button>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {saved.map((v) => (
          <VehicleCard key={v.id} vehicle={v} />
        ))}
      </div>
    </>
  );
}
