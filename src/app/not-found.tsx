import Link from "next/link";
import { ArrowRight, Compass, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

const detours = [
  { label: "SUVs", href: "/inventory?body=SUV" },
  { label: "Electric & hybrid", href: "/inventory?fuel=Electric,Hybrid" },
  { label: "Under £25k", href: "/inventory?maxPrice=25000" },
  { label: "Convertibles", href: "/inventory?body=Convertible" },
];

export default function NotFound() {
  return (
    <div className="bg-blueprint relative overflow-hidden">
      <div
        aria-hidden="true"
        className="glow-drift absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/15 blur-[110px]"
      />
      <div className="relative mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <p className="text-outline font-display text-[7rem] font-bold leading-none tracking-tight sm:text-[10rem]">
          404
        </p>
        <div className="-mt-4 flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.28em] text-flame shadow-card">
          <Compass className="size-3.5" aria-hidden="true" />
          Off the map
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Looks like you took a wrong turn.
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">
          This page has either been sold, moved, or never left the factory. The
          good news: the showroom is very much open.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/inventory">
              Browse the inventory
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">
              <Home className="size-4" aria-hidden="true" />
              Back home
            </Link>
          </Button>
        </div>
        <ul className="mt-10 flex flex-wrap justify-center gap-2">
          {detours.map((d) => (
            <li key={d.label}>
              <Link
                href={d.href}
                className="inline-block rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-flame focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {d.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}