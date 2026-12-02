"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles } from "lucide-react";
import { MAKES, BODY_TYPES, vehicles } from "@/lib/mock-vehicles";
import { defaultFilters, filtersToQuery } from "@/lib/filters";
import { cn } from "@/lib/utils";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const PRICE_OPTIONS = [25000, 30000, 35000, 45000, 65000, 90000];

/**
 * Placeholder-style field: clear fill, muted prompt text that brightens
 * once a value is chosen — reads as an input, not a button.
 */
const selectWrap = (active: boolean) =>
  cn(
    "min-w-0 flex-1 sm:w-[8.5rem] sm:flex-none [&_svg]:hidden",
    "[&_select]:h-10 [&_select]:rounded-full [&_select]:border-transparent [&_select]:bg-transparent [&_select]:pl-2 [&_select]:text-sm [&_select]:font-normal [&_select]:shadow-none",
    active
      ? "[&_select]:text-white"
      : "[&_select]:text-white/60 [&_select:hover]:text-white [&_select:focus-visible]:text-white",
    "[&_option]:bg-white [&_option]:text-[#171a1f]",
  );

/** One-tap searches that jump straight into a filtered showroom. */
const RECOMMENDATIONS: Array<{ label: string; search: Partial<typeof defaultFilters> }> = [
  { label: "Porsche", search: { makes: ["Porsche"] } },
  { label: "SUVs", search: { bodies: ["SUV"] } },
  { label: "Coupés", search: { bodies: ["Coupe"] } },
  { label: "Convertibles", search: { bodies: ["Convertible"] } },
  { label: "Under £30k", search: { maxPrice: 30000 } },
  { label: "Under £45k", search: { maxPrice: 45000 } },
];

export function QuickSearch() {
  const router = useRouter();
  const [make, setMake] = useState("");
  const [body, setBody] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const searchFor = (filters: Partial<typeof defaultFilters>) => {
    const query = filtersToQuery({ ...defaultFilters, ...filters });
    router.push(`/inventory${query}`);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    searchFor({
      makes: make ? [make] : [],
      bodies: body ? [body] : [],
      maxPrice: maxPrice ? Number(maxPrice) : null,
    });
  };

  const availableCount = vehicles.filter((v) => v.status === "available").length;

  return (
    <div>
      {/* Single unified search bar */}
      <form
        onSubmit={onSubmit}
        aria-label="Quick car search"
        className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-black/55 p-1.5 pl-5 shadow-lift backdrop-blur-md"
      >
        <Select
          aria-label="Make"
          value={make}
          onChange={(e) => setMake(e.target.value)}
          className={selectWrap(make !== "")}
        >
          <option value="">Any make</option>
          {MAKES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Select>

        <span aria-hidden="true" className="hidden h-6 w-px bg-white/15 sm:block" />

        <Select
          aria-label="Body type"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className={selectWrap(body !== "")}
        >
          <option value="">Any body type</option>
          {BODY_TYPES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </Select>

        <span aria-hidden="true" className="hidden h-6 w-px bg-white/15 sm:block" />

        <Select
          aria-label="Max price"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className={selectWrap(maxPrice !== "")}
        >
          <option value="">Any price</option>
          {PRICE_OPTIONS.map((p) => (
            <option key={p} value={p}>
              Up to £{p.toLocaleString("en-GB")}
            </option>
          ))}
        </Select>

        <Button
          type="submit"
          aria-label="Search"
          className="ml-auto size-11 shrink-0 rounded-full p-0"
        >
          <Search className="size-5" aria-hidden="true" />
        </Button>
      </form>

      {/* Recommendations to aid the search */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-white/55">
          <Sparkles className="size-3.5 text-accent" aria-hidden="true" />
          Try:
        </span>
        {RECOMMENDATIONS.map(({ label, search }) => (
          <button
            key={label}
            type="button"
            onClick={() => searchFor(search)}
            className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85 backdrop-blur-sm transition-all hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {label}
          </button>
        ))}
      </div>

      <p className="mt-2.5 text-xs text-white/60">
        {availableCount} cars available right now · new stock every week · finance
        from 9.9% APR representative
      </p>
    </div>
  );
}
