"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, SlidersHorizontal } from "lucide-react";
import {
  countActiveFilters,
  filtersToQuery,
  SORT_OPTIONS,
  type InventoryFilters,
  type SortKey,
} from "@/lib/filters";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { FiltersPanel } from "./filters-panel";

interface InventoryToolbarProps {
  filters: InventoryFilters;
  resultCount: number;
}

export function InventoryToolbar({ filters, resultCount }: InventoryToolbarProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const active = countActiveFilters(filters);

  const onSort = (sort: SortKey) => {
    const query = filtersToQuery(filters, { sort, page: 1 });
    startTransition(() => router.replace(`/inventory${query}`, { scroll: false }));
  };

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <p aria-live="polite" className="flex items-center gap-2 text-sm text-muted-foreground">
        {isPending && (
          <Loader2 className="size-4 animate-spin text-flame" aria-hidden="true" />
        )}
        <span>
          <strong className="font-display font-bold text-foreground">
            {resultCount}
          </strong>{" "}
          {resultCount === 1 ? "car" : "cars"} found
        </span>
      </p>

      <div className="flex items-center gap-2.5">
        <label htmlFor="sort-select" className="hidden text-xs text-muted-foreground sm:block">
          Sort by
        </label>
        <Select
          id="sort-select"
          value={filters.sort}
          onChange={(e) => onSort(e.target.value as SortKey)}
          className="w-48 [&_select]:h-10"
          aria-label="Sort vehicles"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="secondary" size="sm" className="h-10 lg:hidden">
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              Filters
              {active > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-primary font-display text-[11px] font-bold text-primary-foreground">
                  {active}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[88vw] max-w-sm">
            <SheetHeader>
              <SheetTitle>Refine your search</SheetTitle>
              <SheetDescription>
                Filters apply instantly — the list updates behind this panel.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FiltersPanel filters={filters} />
            </div>
            <div className="border-t border-border p-4">
              <SheetClose asChild>
                <Button className="w-full">
                  Show {resultCount} {resultCount === 1 ? "car" : "cars"}
                </Button>
              </SheetClose>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}