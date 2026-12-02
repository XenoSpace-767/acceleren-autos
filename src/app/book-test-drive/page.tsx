import type { Metadata } from "next";
import Image from "next/image";
import { site, whatsappLink } from "@/lib/site";
import { getAllVehicles } from "@/db/queries/vehicles";
import { TestDriveForm } from "@/components/features/test-drive-form";

export const metadata: Metadata = {
  title: "Book a Test Drive | Acceleron Autos Manchester",
  description:
    "Book a free, no-obligation test drive at Acceleron Autos Manchester. Real-time availability, guaranteed reservation, and your favourite road.",
};

export default async function BookTestDrivePage({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string }>;
}) {
  const { vehicle } = await searchParams;
  const allVehicles = await getAllVehicles();
  const bookable = allVehicles.filter((v) => v.status !== "sold");

  return (
    <section className="relative min-h-[calc(100svh-4rem)] overflow-hidden bg-[#0b0c10]">
      {/* Rain-soaked backdrop */}
      <Image
        src="/images/book-drive-bg.jpg"
        alt=""
        aria-hidden="true"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0b0c10]/90 via-[#0b0c10]/65 lg:via-[#0b0c10]/40 to-[#0b0c10]/10"
      />
      <div
        aria-hidden="true"
        className="glow-drift absolute -left-24 top-1/4 h-72 w-96 rounded-full bg-primary/20 blur-[120px]"
      />

      <div className="relative mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_540px] lg:px-8">
        {/* ── Headline block ─────────────────────────────────── */}
        <div>
          <p className="mb-4 flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.3em] text-flame">
            <span aria-hidden="true" className="inline-block h-[2px] w-7 bg-primary" />
            The best bit
          </p>
          <h1 className="font-display font-bold leading-[0.95] tracking-tight">
            <span className="block text-5xl text-white sm:text-6xl lg:text-7xl">
              Book Your
            </span>
            <span className="block text-6xl italic text-flame sm:text-7xl lg:text-8xl">
              Test Drive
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
          <p className="mt-6 max-w-md text-lg italic leading-relaxed text-white/85 sm:text-xl">
            Sixty seconds to book, zero obligation to buy — pick your car, pick an open slot, and bring your licence.
          </p>

          <p className="mt-10 max-w-md text-sm leading-relaxed text-white/70">
            Rather talk to a human? Call{" "}
            <a
              href={site.phoneHref}
              className="font-semibold text-flame hover:underline"
            >
              {site.phoneDisplay}
            </a>{" "}
            or{" "}
            <a
              href={whatsappLink(
                "Hi Acceleron Autos, I'd like to arrange a test drive.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-flame hover:underline"
            >
              WhatsApp us
            </a>{" "}
            — we can arrange evening, Sunday, and at-home test drives.
          </p>
        </div>

        {/* ── Reservation card ───────────────────────────────── */}
        <div className="relative">
          <TestDriveForm initialSlug={vehicle} bookableVehicles={bookable} />
        </div>
      </div>
    </section>
  );
}
