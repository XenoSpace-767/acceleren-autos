import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { getAllVehicles } from "@/db/queries/vehicles";
import { Skeleton } from "@/components/ui/skeleton";
import { CompareClient } from "@/components/features/compare-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Cars Side by Side",
  description:
    "Compare up to three cars from Acceleron Autos head-to-head: price, mileage, specification and key features. Share your comparison with a single link.",
};

export default async function ComparePage() {
  const allVehicles = await getAllVehicles();

  return (
    <>
      {/* ── Hero band ──────────────────────────────────────────── */}
      <header className="relative overflow-hidden bg-[#0b0c10]">
        <Image
          src="/images/compare-bg.jpg"
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_62%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0b0c10]/92 via-[#0b0c10]/70 to-[#0b0c10]/30"
        />
        <div
          aria-hidden="true"
          className="glow-drift absolute -left-24 top-0 h-72 w-96 rounded-full bg-primary/20 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 md:pb-28 md:pt-18 lg:px-8">
          <p className="mb-4 flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.3em] text-flame">
            <span aria-hidden="true" className="inline-block h-[2px] w-7 bg-primary" />
            Head to head
          </p>
          <h1 className="font-display font-bold leading-[0.95] tracking-tight">
            <span className="block text-5xl text-white sm:text-6xl lg:text-7xl">
              Compare
            </span>
            <span className="block text-6xl italic text-flame sm:text-7xl lg:text-8xl">
              Cars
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
            Torn between two? Line up to three cars side by side and let the
            numbers argue it out.
          </p>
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

      {/* ── Comparison tool ────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="space-y-4">
              <Skeleton className="h-64 rounded-2xl" />
              <Skeleton className="h-96 rounded-2xl" />
            </div>
          }
        >
          <CompareClient vehicles={allVehicles} />
        </Suspense>
      </div>
    </>
  );
}
