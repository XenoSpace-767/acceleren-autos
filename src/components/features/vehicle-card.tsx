import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Cog, Fuel, Gauge } from "lucide-react";
import type { Vehicle } from "@/lib/types";
import {
  cn,
  formatMileage,
  formatPrice,
  monthlyPayment,
  vehicleFullTitle,
  vehicleTitle,
} from "@/lib/utils";
import { StatusBadge } from "./status-badge";
import { FavoriteButton } from "./favorite-button";
import { Badge } from "@/components/ui/badge";

interface VehicleCardProps {
  vehicle: Vehicle;
  priority?: boolean;
  className?: string;
}

export function VehicleCard({ vehicle, priority, className }: VehicleCardProps) {
  const title = vehicleTitle(vehicle);
  const sold = vehicle.status === "sold";

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card",
        "transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lift",
        "focus-within:border-primary/60",
        className,
      )}
    >
      <Link
        href={`/inventory/${vehicle.slug}`}
        aria-label={`View ${vehicleFullTitle(vehicle)}, ${formatPrice(vehicle.price)}`}
        className="flex flex-1 flex-col outline-none"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
          <Image
            src={vehicle.images[0]}
            alt={`${vehicleFullTitle(vehicle)} in ${vehicle.color}, exterior photo`}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 92vw"
            className={cn(
              "object-cover transition-transform duration-500 group-hover:scale-[1.05]",
              sold && "opacity-75 saturate-50",
            )}
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent"
          />
          <StatusBadge status={vehicle.status} className="absolute left-3 top-3" />
          {vehicle.condition === "New" && (
            <Badge variant="info" className="absolute left-3 top-11">
              New
            </Badge>
          )}
          <span className="absolute bottom-3 left-3 font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-white/90">
            {vehicle.bodyType} · {vehicle.color}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-display text-[15px] font-bold text-foreground sm:text-base">
                {title}
              </h3>
              <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                {vehicle.trim}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-display text-lg font-bold tracking-tight text-foreground">
                {formatPrice(vehicle.price)}
              </p>
              <p className="text-[11px] text-muted-foreground">
                ~{formatPrice(monthlyPayment(vehicle.price))}/mo*
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-[12px] text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Gauge className="size-3.5 shrink-0 text-flame" aria-hidden="true" />
              <dt className="sr-only">Mileage</dt>
              <dd className="truncate">{formatMileage(vehicle.mileage)}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Fuel className="size-3.5 shrink-0 text-flame" aria-hidden="true" />
              <dt className="sr-only">Fuel type</dt>
              <dd className="truncate">{vehicle.fuel}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Cog className="size-3.5 shrink-0 text-flame" aria-hidden="true" />
              <dt className="sr-only">Transmission</dt>
              <dd className="truncate">{vehicle.transmission}</dd>
            </div>
          </dl>

          <span className="mt-auto inline-flex items-center gap-1.5 pt-1 font-display text-xs font-semibold uppercase tracking-[0.14em] text-flame">
            View details
            <ArrowRight
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </div>
      </Link>

      <FavoriteButton
        vehicleId={vehicle.id}
        vehicleName={title}
        className="absolute right-3 top-3 z-10"
      />
    </article>
  );
}