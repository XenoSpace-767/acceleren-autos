import type { Metadata } from "next";
import { getAllVehicles } from "@/db/queries/vehicles";
import { SavedVehicles } from "@/components/features/saved-vehicles";
import { RecentlyViewedSection } from "@/components/features/recently-viewed";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Saved Cars — Your Shortlist",
  description:
    "Your saved cars at Acceleron Autos. Build a shortlist, compare your favourites and book test drives.",
};

export default async function SavedPage() {
  const allVehicles = await getAllVehicles();

  return (
    <>
      <header className="bg-blueprint border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <p className="mb-2 flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.3em] text-flame">
            <span aria-hidden="true" className="inline-block h-[2px] w-7 bg-primary" />
            Your shortlist
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Saved cars
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] text-muted-foreground">
            Everything you've hearted, in one place. Sleep on it — they'll be
            here when you're back.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <SavedVehicles vehicles={allVehicles} />
        <RecentlyViewedSection vehicles={allVehicles} />
      </div>
    </>
  );
}