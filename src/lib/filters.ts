import type { Vehicle } from "./types";
import { PRICE_BOUNDS, YEAR_BOUNDS } from "./mock-vehicles";

export const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "mileage-asc", label: "Lowest mileage" },
  { value: "year-desc", label: "Newest year" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export interface InventoryFilters {
  makes: string[];
  bodies: string[];
  fuels: string[];
  gears: string[];
  minPrice: number | null;
  maxPrice: number | null;
  minYear: number | null;
  maxYear: number | null;
  sort: SortKey;
  page: number;
}

export const PAGE_SIZE = 6;

export type RawSearchParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined): string =>
  Array.isArray(v) ? (v[0] ?? "") : (v ?? "");

const list = (v: string | string[] | undefined): string[] =>
  first(v)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const int = (
  v: string | string[] | undefined,
  min: number,
  max: number,
): number | null => {
  const raw = first(v);
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n)));
};

export function parseFilters(sp: RawSearchParams): InventoryFilters {
  const sortRaw = first(sp.sort);
  const sort = (SORT_OPTIONS.some((o) => o.value === sortRaw)
    ? sortRaw
    : "recommended") as SortKey;

  let minPrice = int(sp.minPrice, PRICE_BOUNDS.min, PRICE_BOUNDS.max);
  let maxPrice = int(sp.maxPrice, PRICE_BOUNDS.min, PRICE_BOUNDS.max);
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }
  let minYear = int(sp.minYear, YEAR_BOUNDS.min, YEAR_BOUNDS.max);
  let maxYear = int(sp.maxYear, YEAR_BOUNDS.min, YEAR_BOUNDS.max);
  if (minYear !== null && maxYear !== null && minYear > maxYear) {
    [minYear, maxYear] = [maxYear, minYear];
  }

  return {
    makes: list(sp.make),
    bodies: list(sp.body),
    fuels: list(sp.fuel),
    gears: list(sp.gear),
    minPrice,
    maxPrice,
    minYear,
    maxYear,
    sort,
    page: Math.max(1, int(sp.page, 1, 999) ?? 1),
  };
}

/** Serialise filters back to a shareable query string (defaults omitted). */
export function filtersToQuery(
  f: InventoryFilters,
  overrides: Partial<InventoryFilters> = {},
): string {
  const m = { ...f, ...overrides };
  const p = new URLSearchParams();
  if (m.makes.length) p.set("make", m.makes.join(","));
  if (m.bodies.length) p.set("body", m.bodies.join(","));
  if (m.fuels.length) p.set("fuel", m.fuels.join(","));
  if (m.gears.length) p.set("gear", m.gears.join(","));
  if (m.minPrice !== null && m.minPrice > PRICE_BOUNDS.min)
    p.set("minPrice", String(m.minPrice));
  if (m.maxPrice !== null && m.maxPrice < PRICE_BOUNDS.max)
    p.set("maxPrice", String(m.maxPrice));
  if (m.minYear !== null && m.minYear > YEAR_BOUNDS.min)
    p.set("minYear", String(m.minYear));
  if (m.maxYear !== null && m.maxYear < YEAR_BOUNDS.max)
    p.set("maxYear", String(m.maxYear));
  if (m.sort !== "recommended") p.set("sort", m.sort);
  if (m.page > 1) p.set("page", String(m.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}

const statusRank = { available: 0, reserved: 1, sold: 2 } as const;

export function applyFilters(all: Vehicle[], f: InventoryFilters): Vehicle[] {
  const out = all.filter((v) => {
    if (f.makes.length && !f.makes.includes(v.make)) return false;
    if (f.bodies.length && !f.bodies.includes(v.bodyType)) return false;
    if (f.fuels.length && !f.fuels.includes(v.fuel)) return false;
    if (f.gears.length && !f.gears.includes(v.transmission)) return false;
    if (f.minPrice !== null && v.price < f.minPrice) return false;
    if (f.maxPrice !== null && v.price > f.maxPrice) return false;
    if (f.minYear !== null && v.year < f.minYear) return false;
    if (f.maxYear !== null && v.year > f.maxYear) return false;
    return true;
  });

  switch (f.sort) {
    case "price-asc":
      out.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      out.sort((a, b) => b.price - a.price);
      break;
    case "mileage-asc":
      out.sort((a, b) => a.mileage - b.mileage);
      break;
    case "year-desc":
      out.sort((a, b) => b.year - a.year || a.mileage - b.mileage);
      break;
    default:
      out.sort(
        (a, b) =>
          statusRank[a.status] - statusRank[b.status] ||
          b.year - a.year ||
          a.mileage - b.mileage,
      );
  }
  return out;
}

export function countActiveFilters(f: InventoryFilters): number {
  return (
    f.makes.length +
    f.bodies.length +
    f.fuels.length +
    f.gears.length +
    (f.minPrice !== null || f.maxPrice !== null ? 1 : 0) +
    (f.minYear !== null || f.maxYear !== null ? 1 : 0)
  );
}

export const defaultFilters: InventoryFilters = {
  makes: [],
  bodies: [],
  fuels: [],
  gears: [],
  minPrice: null,
  maxPrice: null,
  minYear: null,
  maxYear: null,
  sort: "recommended",
  page: 1,
};