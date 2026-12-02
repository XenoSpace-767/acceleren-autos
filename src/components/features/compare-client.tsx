"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, Loader2, Scale, X } from "lucide-react";
import type { Vehicle } from "@/lib/types";
import {
  cn,
  formatMileage,
  formatPrice,
  monthlyPayment,
  vehicleFullTitle,
} from "@/lib/utils";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "./status-badge";
import { EmptyState } from "./empty-state";

const MAX_SLOTS = 3;

const presetSuggestions = [
  {
    label: "Petrol coupes: M4 vs 911",
    ids: ["bmw-m4-competition-2023", "porsche-911-carrera-s-2021"],
  },
  {
    label: "EV showdown: Model 3 vs EV6",
    ids: ["tesla-model-3-long-range-2022", "kia-ev6-gt-line-awd-2023"],
  },
  {
    label: "Family SUVs: Defender vs RAV4",
    ids: ["land-rover-defender-110-2022", "toyota-rav4-hybrid-excel-2021"],
  },
];

export function CompareClient({ vehicles }: { vehicles: Vehicle[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const availablePresets = presetSuggestions.filter((s) =>
    s.ids.every((id) => vehicles.some((v) => v.slug === id)),
  );
  const suggestions =
    availablePresets.length > 0
      ? availablePresets
      : vehicles.length >= 2
        ? [
            {
              label: `Compare ${vehicles[0].make} vs ${vehicles[1].make}`,
              ids: [vehicles[0].slug, vehicles[1].slug],
            },
          ]
        : [];

  const slugs = (params.get("ids") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => vehicles.some((v) => v.slug === s))
    .slice(0, MAX_SLOTS);

  const slots: (Vehicle | null)[] = Array.from({ length: MAX_SLOTS }, (_, i) =>
    slugs[i] ? (vehicles.find((v) => v.slug === slugs[i]) ?? null) : null,
  );
  const selected = slots.filter((v): v is Vehicle => v !== null);

  const update = (next: (Vehicle | null)[]) => {
    const ids = next.filter((v): v is Vehicle => v !== null).map((v) => v.slug);
    startTransition(() =>
      router.replace(ids.length ? `/compare?ids=${ids.join(",")}` : "/compare", {
        scroll: false,
      }),
    );
  };

  const setSlot = (index: number, slug: string) => {
    const next = [...slots];
    next[index] = slug ? (vehicles.find((v) => v.slug === slug) ?? null) : null;
    update(next);
  };

  const bestPrice = selected.length > 1 ? Math.min(...selected.map((v) => v.price)) : null;
  const bestMileage = selected.length > 1 ? Math.min(...selected.map((v) => v.mileage)) : null;
  const bestYear = selected.length > 1 ? Math.max(...selected.map((v) => v.year)) : null;

  const rows: { label: string; render: (v: Vehicle) => React.ReactNode }[] = [
    {
      label: "Price",
      render: (v) => (
        <BestCell best={bestPrice !== null && v.price === bestPrice}>
          {formatPrice(v.price)}
        </BestCell>
      ),
    },
    { label: "Est. monthly*", render: (v) => <>{formatPrice(monthlyPayment(v.price))}/mo</> },
    {
      label: "Year",
      render: (v) => (
        <BestCell best={bestYear !== null && v.year === bestYear}>{v.year}</BestCell>
      ),
    },
    {
      label: "Mileage",
      render: (v) => (
        <BestCell best={bestMileage !== null && v.mileage === bestMileage}>
          {formatMileage(v.mileage)}
        </BestCell>
      ),
    },
    { label: "Fuel", render: (v) => v.fuel },
    { label: "Transmission", render: (v) => v.transmission },
    { label: "Body type", render: (v) => v.bodyType },
    { label: "Colour", render: (v) => v.color },
    { label: "Condition", render: (v) => v.condition },
    { label: "Status", render: (v) => <StatusBadge status={v.status} /> },
    {
      label: "Key features",
      render: (v) => (
        <ul className="space-y-1.5 text-left">
          {v.features.slice(0, 3).map((f) => (
            <li key={f} className="flex items-start gap-1.5 text-xs font-normal">
              <Check className="mt-0.5 size-3 shrink-0 text-success" aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <div className={cn("transition-opacity", isPending && "opacity-70")}>
      {isPending && (
        <p className="mb-3 flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <Loader2 className="size-4 animate-spin text-flame" aria-hidden="true" />
          Updating comparison…
        </p>
      )}

      {selected.length === 0 ? (
        <EmptyState
          icon={Scale}
          title="Put two cars head-to-head"
          description="Pick up to three cars and we'll line up price, mileage, kit and running costs side by side. Or start with one of our classic matchups."
          action={suggestions.map((s) => (
            <Button
              key={s.label}
              variant="secondary"
              size="sm"
              onClick={() =>
                startTransition(() =>
                  router.replace(`/compare?ids=${s.ids.join(",")}`, { scroll: false }),
                )
              }
            >
              {s.label}
            </Button>
          ))}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <table className="w-full min-w-[680px] border-collapse text-sm">
              <caption className="sr-only">
                Side-by-side comparison of {selected.length} vehicles
              </caption>
              <thead>
                <tr className="border-b border-border">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-36 bg-card p-4 text-left align-bottom font-display text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground"
                  >
                    Specification
                  </th>
                  {slots.map((v, i) => (
                    <th key={i} scope="col" className="min-w-52 p-4 align-top font-normal">
                      {v ? (
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setSlot(i, "")}
                            aria-label={`Remove ${vehicleFullTitle(v)} from comparison`}
                            className="absolute -right-1 -top-1 z-10 grid size-7 place-items-center rounded-full bg-surface-2 text-muted-foreground shadow-card transition-colors hover:bg-danger-surface hover:text-danger focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            <X className="size-3.5" aria-hidden="true" />
                          </button>
                          <Link
                            href={`/inventory/${v.slug}`}
                            className="group block overflow-hidden rounded-xl border border-border text-left transition-colors hover:border-primary/50"
                          >
                            <div className="relative aspect-[16/10]">
                              <Image
                                src={v.images[0]}
                                alt={vehicleFullTitle(v)}
                                fill
                                sizes="(min-width: 1024px) 22vw, 40vw"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            <div className="p-3">
                              <p className="font-display text-[13px] font-bold leading-snug text-foreground">
                                {v.year} {v.make} {v.model}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                {v.trim}
                              </p>
                            </div>
                          </Link>
                        </div>
                      ) : (
                        <div className="flex h-full flex-col justify-end gap-2 rounded-xl border border-dashed border-border p-3">
                          <p className="text-xs font-medium text-muted-foreground">
                            Add car {i + 1}
                          </p>
                          <Select
                            aria-label={`Choose car for slot ${i + 1}`}
                            value=""
                            onChange={(e) => setSlot(i, e.target.value)}
                            className="[&_select]:h-10 [&_select]:text-xs"
                          >
                            <option value="">Select a car…</option>
                            {vehicles
                              .filter((x) => !slugs.includes(x.slug))
                              .map((x) => (
                                <option key={x.slug} value={x.slug}>
                                  {x.year} {x.make} {x.model} — {formatPrice(x.price)}
                                </option>
                              ))}
                          </Select>
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-b border-border last:border-b-0">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-card p-4 text-left align-top text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
                    >
                      {row.label}
                    </th>
                    {slots.map((v, i) => (
                      <td
                        key={i}
                        className="p-4 align-top text-center font-display font-semibold text-foreground"
                      >
                        {v ? row.render(v) : <span className="text-muted-foreground/40">—</span>}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="sticky left-0 z-10 bg-card p-4" />
                  {slots.map((v, i) => (
                    <td key={i} className="p-4 text-center">
                      {v && (
                        <Button asChild size="sm" className="w-full">
                          <Link href={`/book-test-drive?vehicle=${v.slug}`}>
                            Test drive
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </Link>
                        </Button>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Green highlights mark the best figure in each row. *Representative
            finance: 10% deposit, 9.9% APR, 60 months. This comparison lives in
            the URL — copy the address to share it.
          </p>
        </>
      )}
    </div>
  );
}

function BestCell({ best, children }: { best: boolean; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", best && "text-success")}>
      {children}
      {best && (
        <>
          <Check className="size-3.5" aria-hidden="true" />
          <span className="sr-only">(best)</span>
        </>
      )}
    </span>
  );
}