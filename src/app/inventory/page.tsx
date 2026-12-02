import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CarFront } from "lucide-react";
import {
  countActiveFilters,
  filtersToQuery,
  parseFilters,
  type RawSearchParams,
} from "@/lib/filters";
import { getFilteredInventory } from "@/db/queries/vehicles";
import { Button } from "@/components/ui/button";
import { VehicleCard } from "@/components/features/vehicle-card";
import { FiltersPanel } from "@/components/features/filters-panel";
import { InventoryToolbar } from "@/components/features/inventory-toolbar";
import { ActiveFilterChips } from "@/components/features/active-filter-chips";
import { Pagination } from "@/components/features/pagination";
import { EmptyState } from "@/components/features/empty-state";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const { total, allCount } = await getFilteredInventory(filters);
  const activeCount = countActiveFilters(filters);
  const title =
    activeCount > 0
      ? `Filtered Inventory (${total} Vehicles Found) | Acceleron Autos`
      : `Inventory — ${allCount} Performance & Luxury Cars | Acceleron Autos`;
  const queryString = filtersToQuery(filters);

  return {
    title,
    description: `Browse ${total} inspected, Approved Used and premium cars in stock at Acceleron Autos Manchester. Filter by price, make, body type, transmission, and fuel.`,
    alternates: {
      canonical: `/inventory${queryString ? `?${queryString}` : ""}`,
    },
    openGraph: {
      title,
      description: `Explore our live inventory of ${total} inspected vehicles ready for test drive and immediate delivery.`,
    },
  };
}

const quickLinks = [
  { label: "Under £25k", href: "/inventory?maxPrice=25000" },
  { label: "Electric & hybrid", href: "/inventory?fuel=Electric,Hybrid" },
  { label: "SUVs", href: "/inventory?body=SUV" },
  { label: "Manuals", href: "/inventory?gear=Manual" },
];

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const { items: pageItems, total, totalPages, page, start, end } =
    await getFilteredInventory(filters);

  return (
    <>
      <header className="relative overflow-hidden bg-[#0b0c10]">
        {/* Ambient showroom backdrop */}
        <Image
          src="/images/inventory-bg.jpg"
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="100vw"
          className="object-cover scale-105 blur-[2px]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0b0c10]/92 via-[#0b0c10]/72 to-[#0b0c10]/40"
        />
        <div
          aria-hidden="true"
          className="glow-drift absolute -left-24 top-0 h-72 w-96 rounded-full bg-primary/20 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 md:pb-28 md:pt-18 lg:px-8">
          <p className="mb-4 flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.3em] text-flame">
            <span aria-hidden="true" className="inline-block h-[2px] w-7 bg-primary" />
            The stock list
          </p>
          <h1 className="font-display font-bold leading-[0.95] tracking-tight">
            <span className="block text-5xl text-white sm:text-6xl lg:text-7xl">
              Our
            </span>
            <span className="block text-6xl italic text-flame sm:text-7xl lg:text-8xl">
              Inventory
            </span>
          </h1>
          <svg
            aria-hidden="true"
            viewBox="0 0 220 12"
            className="mt-3 h-3 w-56 text-primary sm:w-72"
          >
            <path
              d="M2 9C60 3 150 2 218 6"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <p className="mt-6 max-w-xl text-lg italic leading-relaxed text-white/85 sm:text-xl">
            Every car below is on our forecourt in Trafford Park — inspected 160
            ways and HPI-clear.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-white/55">
              Filters live in the URL — share your shortlist with anyone.
            </span>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {quickLinks.map((q) => (
              <li key={q.label}>
                <Link
                  href={q.href}
                  className="inline-block rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85 backdrop-blur-sm transition-all hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {q.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Curved wave divider into the page background */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-14 w-full text-background sm:h-20"
        >
          <path
            d="M0 48 C240 96 480 8 760 30 C1020 50 1240 84 1440 40 L1440 90 L0 90 Z"
            fill="currentColor"
          />
        </svg>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="hidden lg:block" aria-label="Vehicle filters">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-card">
              <FiltersPanel filters={filters} />
            </div>
          </aside>

          <section id="results" className="scroll-mt-24" aria-label="Search results">
            <InventoryToolbar filters={filters} resultCount={total} />
            <ActiveFilterChips filters={filters} />

            {pageItems.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {pageItems.map((v, i) => (
                  <VehicleCard key={v.id} vehicle={v} priority={i < 3} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={CarFront}
                title="No cars match your filters"
                description="Try widening the price range or removing a filter or two — and if the car you want isn't here yet, tell us and we'll source it."
                action={
                  <>
                    <Button asChild>
                      <Link href="/inventory">Clear all filters</Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href="/contact">Ask us to source it</Link>
                    </Button>
                  </>
                }
              />
            )}

            <Pagination
              filters={filters}
              page={page}
              totalPages={totalPages}
              total={total}
              start={start}
              end={end}
            />
          </section>
        </div>
      </div>
    </>
  );
}
