import { Skeleton } from "@/components/ui/skeleton";

export default function VehicleDetailLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading vehicle details"
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 md:py-8 lg:px-8"
    >
      <Skeleton className="mb-5 h-4 w-64" />
      <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-10">
        <div className="space-y-8">
          <Skeleton className="aspect-[16/10] rounded-2xl" />
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[16/10] rounded-lg" />
            ))}
          </div>
          <div className="space-y-3">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-24" />
            </div>
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
          </div>
          <div className="space-y-2.5">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Skeleton className="h-72 rounded-2xl" />
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-4 w-full" />
            <div className="h-px bg-border" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-11 w-full" />
              </div>
            ))}
            <Skeleton className="h-11 w-full rounded-full" />
            <div className="grid grid-cols-2 gap-2.5">
              <Skeleton className="h-11 rounded-full" />
              <Skeleton className="h-11 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}