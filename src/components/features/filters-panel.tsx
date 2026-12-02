"use client";

import { useId, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import {
  vehicles,
  MAKES,
  BODY_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
  PRICE_BOUNDS,
  YEAR_BOUNDS,
} from "@/lib/mock-vehicles";
import {
  countActiveFilters,
  filtersToQuery,
  type InventoryFilters,
} from "@/lib/filters";
import { formatPrice } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";
import { PriceRangeSlider } from "./price-range-slider";

type ListKey = "makes" | "bodies" | "fuels" | "gears";

const countBy = (get: (v: (typeof vehicles)[number]) => string) => {
  const map = new Map<string, number>();
  for (const v of vehicles) map.set(get(v), (map.get(get(v)) ?? 0) + 1);
  return map;
};

const makeCounts = countBy((v) => v.make);
const bodyCounts = countBy((v) => v.bodyType);
const fuelCounts = countBy((v) => v.fuel);
const gearCounts = countBy((v) => v.transmission);

const YEARS = Array.from(
  { length: YEAR_BOUNDS.max - YEAR_BOUNDS.min + 1 },
  (_, i) => YEAR_BOUNDS.min + i,
);

export function FiltersPanel({ filters }: { filters: InventoryFilters }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const uid = useId();
  const active = countActiveFilters(filters);

  const push = (overrides: Partial<InventoryFilters>) => {
    const query = filtersToQuery(filters, { ...overrides, page: 1 });
    startTransition(() => {
      router.replace(`/inventory${query}`, { scroll: false });
    });
  };

  const toggle = (key: ListKey, value: string) => {
    const current = filters[key];
    push({
      [key]: current.includes(value)
        ? current.filter((x) => x !== value)
        : [...current, value],
    });
  };

  const groups: {
    key: ListKey;
    legend: string;
    options: string[];
    counts: Map<string, number>;
  }[] = [
    { key: "makes", legend: "Make", options: MAKES, counts: makeCounts },
    { key: "bodies", legend: "Body type", options: BODY_TYPES, counts: bodyCounts },
    { key: "fuels", legend: "Fuel", options: FUEL_TYPES, counts: fuelCounts },
    { key: "gears", legend: "Transmission", options: TRANSMISSIONS, counts: gearCounts },
  ];

  const checkboxGroup = (g: (typeof groups)[number]) => (
    <fieldset key={g.key} className="border-b border-border pb-5">
      <legend className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-foreground">
        {g.legend}
      </legend>
      <div className="space-y-2.5">
        {g.options.map((opt) => {
          const id = `${uid}-${g.key}-${opt.replace(/\s+/g, "-").toLowerCase()}`;
          return (
            <div key={opt} className="flex items-center gap-2.5">
              <Checkbox
                id={id}
                checked={filters[g.key].includes(opt)}
                onCheckedChange={() => toggle(g.key, opt)}
              />
              <label
                htmlFor={id}
                className="flex flex-1 cursor-pointer select-none items-center justify-between text-sm text-foreground"
              >
                {opt}
                <span className="text-xs tabular-nums text-muted-foreground">
                  {g.counts.get(opt) ?? 0}
                </span>
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-foreground">
          Filters{" "}
          {active > 0 && (
            <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
              {active}
            </span>
          )}
        </h2>
        {active > 0 && (
          <button
            type="button"
            onClick={() =>
              startTransition(() =>
                router.replace("/inventory", { scroll: false }),
              )
            }
            className="flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold text-flame transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset all
          </button>
        )}
      </div>

      {checkboxGroup(groups[0])}

      <fieldset className="border-b border-border pb-5">
        <legend className="mb-4 font-display text-xs font-bold uppercase tracking-[0.2em] text-foreground">
          Price
        </legend>
        <PriceRangeSlider
          idPrefix={uid}
          low={filters.minPrice ?? PRICE_BOUNDS.min}
          high={filters.maxPrice ?? PRICE_BOUNDS.max}
          onCommit={(lo, hi) =>
            push({
              minPrice: lo > PRICE_BOUNDS.min ? lo : null,
              maxPrice: hi < PRICE_BOUNDS.max ? hi : null,
            })
          }
        />
        <p className="mt-2 text-[11px] text-muted-foreground">
          Drag the handles or use arrow keys. {formatPrice(PRICE_BOUNDS.min)} –{" "}
          {formatPrice(PRICE_BOUNDS.max)} covers the full range.
        </p>
      </fieldset>

      <fieldset className="border-b border-border pb-5">
        <legend className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-foreground">
          Year
        </legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={`${uid}-year-min`}
              className="mb-1.5 block text-xs text-muted-foreground"
            >
              From
            </label>
            <Select
              id={`${uid}-year-min`}
              value={filters.minYear ?? ""}
              onChange={(e) =>
                push({ minYear: e.target.value ? Number(e.target.value) : null })
              }
            >
              <option value="">Any</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label
              htmlFor={`${uid}-year-max`}
              className="mb-1.5 block text-xs text-muted-foreground"
            >
              To
            </label>
            <Select
              id={`${uid}-year-max`}
              value={filters.maxYear ?? ""}
              onChange={(e) =>
                push({ maxYear: e.target.value ? Number(e.target.value) : null })
              }
            >
              <option value="">Any</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </fieldset>

      {groups.slice(1).map(checkboxGroup)}
    </div>
  );
}