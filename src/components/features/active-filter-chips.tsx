"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import {
  filtersToQuery,
  type InventoryFilters,
} from "@/lib/filters";
import { PRICE_BOUNDS } from "@/lib/mock-vehicles";
import { formatPrice } from "@/lib/utils";

export function ActiveFilterChips({ filters }: { filters: InventoryFilters }) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const push = (overrides: Partial<InventoryFilters>) => {
    const query = filtersToQuery(filters, { ...overrides, page: 1 });
    startTransition(() => router.replace(`/inventory${query}`, { scroll: false }));
  };

  const chips: { label: string; remove: () => void }[] = [];

  const listChip = (
    key: "makes" | "bodies" | "fuels" | "gears",
    value: string,
  ) =>
    chips.push({
      label: value,
      remove: () => push({ [key]: filters[key].filter((x) => x !== value) }),
    });

  filters.makes.forEach((m) => listChip("makes", m));
  filters.bodies.forEach((b) => listChip("bodies", b));
  filters.fuels.forEach((f) => listChip("fuels", f));
  filters.gears.forEach((g) => listChip("gears", g));

  if (filters.minPrice !== null || filters.maxPrice !== null) {
    chips.push({
      label: `${formatPrice(filters.minPrice ?? PRICE_BOUNDS.min)} – ${formatPrice(filters.maxPrice ?? PRICE_BOUNDS.max)}`,
      remove: () => push({ minPrice: null, maxPrice: null }),
    });
  }
  if (filters.minYear !== null || filters.maxYear !== null) {
    chips.push({
      label: `${filters.minYear ?? "Any"} – ${filters.maxYear ?? "Any"} year`,
      remove: () => push({ minYear: null, maxYear: null }),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <button
          key={chip.label}
          type="button"
          onClick={chip.remove}
          aria-label={`Remove filter: ${chip.label}`}
          className="group flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-flame transition-colors hover:border-primary hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-ring"
        >
          {chip.label}
          <X className="size-3 transition-transform group-hover:scale-125" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={() =>
          startTransition(() => router.replace("/inventory", { scroll: false }))
        }
        className="rounded-full px-2 py-1.5 text-xs font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-flame hover:underline focus-visible:outline-2 focus-visible:outline-ring"
      >
        Clear all
      </button>
    </div>
  );
}