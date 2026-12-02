import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { filtersToQuery, type InventoryFilters } from "@/lib/filters";
import { cn } from "@/lib/utils";

interface PaginationProps {
  filters: InventoryFilters;
  page: number;
  totalPages: number;
  total: number;
  start: number;
  end: number;
}

export function Pagination({
  filters,
  page,
  totalPages,
  total,
  start,
  end,
}: PaginationProps) {
  const href = (p: number) =>
    `/inventory${filtersToQuery(filters, { page: p })}#results`;

  const base =
    "grid size-10 place-items-center rounded-full border font-display text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <div className="mt-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
      <p className="text-sm text-muted-foreground">
        Showing{" "}
        <strong className="font-semibold text-foreground">
          {start}–{end}
        </strong>{" "}
        of <strong className="font-semibold text-foreground">{total}</strong> cars
      </p>

      {totalPages > 1 && (
        <nav aria-label="Inventory pages" className="flex items-center gap-2">
          {page > 1 ? (
            <Link
              href={href(page - 1)}
              aria-label="Previous page"
              className={cn(base, "border-border text-foreground hover:border-primary hover:text-flame")}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <span aria-disabled="true" className={cn(base, "border-border text-muted-foreground/40")}>
              <ChevronLeft className="size-4" aria-hidden="true" />
            </span>
          )}

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) =>
            p === page ? (
              <span
                key={p}
                aria-current="page"
                className={cn(base, "border-primary bg-primary text-primary-foreground shadow-glow")}
              >
                {p}
              </span>
            ) : (
              <Link
                key={p}
                href={href(p)}
                aria-label={`Page ${p}`}
                className={cn(base, "border-border text-foreground hover:border-primary hover:text-flame")}
              >
                {p}
              </Link>
            ),
          )}

          {page < totalPages ? (
            <Link
              href={href(page + 1)}
              aria-label="Next page"
              className={cn(base, "border-border text-foreground hover:border-primary hover:text-flame")}
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <span aria-disabled="true" className={cn(base, "border-border text-muted-foreground/40")}>
              <ChevronRight className="size-4" aria-hidden="true" />
            </span>
          )}
        </nav>
      )}
    </div>
  );
}