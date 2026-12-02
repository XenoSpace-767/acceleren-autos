import { Skeleton } from "@/components/ui/skeleton";
import { VehicleCardSkeleton } from "@/components/features/vehicle-card-skeleton";

export default function InventoryLoading() {
  return (
    <div aria-busy="true" aria-label="Loading inventory">
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="mt-3 h-10 w-56" />
          <Skeleton className="mt-4 h-4 w-full max-w-xl" />
          <div className="mt-5 flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-24 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <div className="hidden rounded-2xl border border-border bg-card p-5 lg:block">
            <Skeleton className="h-5 w-24" />
            {Array.from({ length: 3 }).map((_, s) => (
              <div key={s} className="mt-6 space-y-3 border-t border-border pt-5">
                <Skeleton className="h-3 w-20" />
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <Skeleton className="size-[18px] rounded-[5px]" />
                    <Skeleton className="h-3.5 flex-1" />
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div>
            <div className="mb-5 flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-48" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <VehicleCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}