import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  ChevronDown,
  Phone,
  RotateCcw,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import {
  getAllVehicles,
  getFeaturedVehicles,
} from "@/db/queries/vehicles";
import { BODY_TYPES } from "@/lib/mock-vehicles";
import { site } from "@/lib/site";
import { formatNumber } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { VehicleCard } from "@/components/features/vehicle-card";
import { QuickSearch } from "@/components/features/quick-search";
import { SectionHeading } from "@/components/features/section-heading";
import { Reveal } from "@/components/features/reveal";
import { BodyTypeCarousel } from "@/components/features/body-type-carousel";
import { ExplodingTypewriter } from "@/components/features/exploding-typewriter";
import { TestimonialsCarousel } from "@/components/features/testimonials-carousel";

const heroTexts = [
  "Find the one that moves you.",
  "Engineered for pure performance.",
  "160-point inspected. Ready to drive.",
  "The price is the price. Zero fees.",
];

const marqueeItems = [
  "160-point inspection",
  "7-day money-back promise",
  "Finance from 9.9% APR",
  "Part-exchange welcome",
  "Nationwide delivery",
  "Warranty on every car",
];

const promises = [
  {
    icon: ShieldCheck,
    title: "160-point inspection",
    copy: "Every car goes through our workshop before it reaches the forecourt — brakes, gearbox, electronics, the lot. If it doesn't pass, we don't sell it. Simple.",
  },
  {
    icon: RotateCcw,
    title: "7-day money-back promise",
    copy: "Live with the car for a week. School runs, motorway commute, the lot. If it's not the one, bring it back within 7 days and 300 miles for a full refund.",
  },
  {
    icon: BadgePercent,
    title: "The price is the price",
    copy: "No admin fees, no 'prep charges', no last-minute surprises. Every car is HPI-checked and price-checked against the market weekly, so you know it's fair.",
  },
  {
    icon: Wrench,
    title: "Warranty on every car",
    copy: "Minimum 6 months' comprehensive warranty as standard, extendable to 3 years. Approved Used cars keep their manufacturer cover, and we handle any claim.",
  },
];

const testimonials = [
  {
    quote:
      "Bought the Golf GTI unseen from Leeds. The video walkaround showed every stone chip, and the car arrived exactly as described. First dealer I've actually trusted.",
    name: "Sarah K.",
    detail: "VW Golf GTI · delivered to Leeds",
  },
  {
    quote:
      "No pressure, no games. They let me take the Defender out on my own for an hour, and the part-exchange price they quoted online was the price I got.",
    name: "Marcus O.",
    detail: "Land Rover Defender 110",
  },
  {
    quote:
      "Reserved the EV6 on WhatsApp at 9pm, test drove it Saturday morning, signed nothing until I was sure. This is how buying a car should feel.",
    name: "Priya R.",
    detail: "Kia EV6 GT-Line",
  },
];

const stats = [
  { value: "4.9/5", label: "average review score" },
  { value: "8,400+", label: "cars delivered since 2011" },
  { value: "15 yrs", label: "family-run in Manchester" },
  { value: "98%", label: "would recommend us" },
];

export default async function HomePage() {
  const [allVehicles, featured] = await Promise.all([
    getAllVehicles(),
    getFeaturedVehicles(),
  ]);
  const availableCount = allVehicles.filter((v) => v.status === "available").length;

  const bodyTiles = BODY_TYPES.map((body) => {
    const inBody = allVehicles.filter((v) => v.bodyType === body);
    return { body, count: inBody.length, image: inBody[0]?.images[0] ?? "" };
  });

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-[#0b0c10]">
        <Image
          src="/images/hero-supercar.jpg"
          alt="Orange supercar in motion against racing stripes — the Acceleron Autos showroom signature"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/80 to-transparent"
        />
        <div
          aria-hidden="true"
          className="glow-drift absolute -right-32 top-1/3 h-[420px] w-[420px] rounded-full bg-primary/25 blur-[130px]"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-5xl">
            <p className="hero-enter mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.28em] text-white/90 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Trafford Park · Manchester
            </p>
            <h1
              className="hero-enter font-display text-[2.6rem] font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[3.6rem] min-h-[2.8em] sm:min-h-[2.3em]"
              style={{ animationDelay: "120ms" }}
            >
              <ExplodingTypewriter
                texts={heroTexts}
                className="drop-shadow-[0_2px_24px_rgba(255,77,46,0.2)]"
              />
            </h1>
            <p
              className="hero-enter mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg"
              style={{ animationDelay: "240ms" }}
            >
              Hand-picked performance and premium cars, inspected 160 ways and
              priced with nothing to hide. {availableCount} ready to drive away
              today.
            </p>

            <div className="hero-enter mt-8" style={{ animationDelay: "360ms" }}>
              <QuickSearch />
            </div>

            <ul
              className="hero-enter mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-[13px] text-white/75"
              style={{ animationDelay: "480ms" }}
            >
              {[
                { icon: ShieldCheck, text: "160-point inspected" },
                { icon: RotateCcw, text: "7-day returns" },
                { icon: BadgePercent, text: "Zero admin fees" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon className="size-4 text-accent" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <a
          href="#featured"
          aria-label="Scroll to featured cars"
          className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 rounded-full p-2 text-white/60 transition-colors hover:text-white md:block"
        >
          <ChevronDown className="size-6 animate-bounce" aria-hidden="true" />
        </a>
      </section>

      {/* ── Marquee ribbon ───────────────────────────────────── */}
      <div className="marquee-hover overflow-hidden border-b border-border bg-surface py-3.5">
        <p className="sr-only">
          160-point inspection. 7-day money-back promise. Finance from 9.9% APR.
          Part-exchange welcome. Nationwide delivery. Warranty on every car.
        </p>
        <div className="animate-marquee flex w-max items-center" aria-hidden="true">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {marqueeItems.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="flex items-center gap-6 pr-6 font-display text-[13px] font-semibold uppercase tracking-[0.22em] text-muted-foreground"
                >
                  {item}
                  <span className="text-primary">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── Featured vehicles ────────────────────────────────── */}
      <section id="featured" className="scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <SectionHeading
            overline="Hand-picked this week"
            title="Featured cars"
            description="Four cars we'd happily put our own names in the logbook of. Each one inspected, HPI-clear and ready for a test drive."
            action={
              <Button asChild variant="outline">
                <Link href="/inventory">
                  View all {allVehicles.length} cars
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {featured.map((v, i) => (
              <Reveal key={v.id} delay={i * 90}>
                <VehicleCard vehicle={v} />
              </Reveal>
            ))}
          </div>
          <p className="mt-5 text-xs text-muted-foreground">
            *Monthly figures are representative examples: 10% deposit, 9.9% APR,
            60 months. Finance subject to status.
          </p>
        </div>
      </section>

      {/* ── Browse by body type ──────────────────────────────── */}
      {/* ── Know your shape — scroll-pinned showcase ──────────────
          The tall track keeps the section pinned in view while scroll
          progress drives the carousel from the first to the last tile. */}
      <section data-body-type-track className="relative h-[340vh]">
        <div
          data-body-type-sticky
          className="sticky top-16 flex min-h-[calc(100svh-4rem)] flex-col justify-center border-y border-border bg-surface"
        >
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 md:py-10 lg:px-8 [@media(max-height:720px)]:py-6">
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4 md:mb-10 [@media(max-height:720px)]:mb-4">
            <div className="max-w-xl">
              <p className="mb-2 flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.3em] text-flame">
                <span aria-hidden="true" className="inline-block h-[2px] w-7 bg-primary" />
                Know your shape
              </p>
              <h2 className="font-display text-[1.7rem] font-bold leading-tight tracking-tight text-foreground sm:text-3xl md:text-4xl">
                Browse by body type
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground [@media(max-height:720px)]:hidden">
                From weekend convertibles to seven-seat family fortresses — glide through the shapes and find what fits your life.
              </p>
            </div>

            <Link
              href="/inventory"
              className="group inline-flex items-center gap-2 font-display text-sm font-semibold tracking-wide text-foreground transition-colors hover:text-primary pt-1"
            >
              <span>View Showroom</span>
              <span className="text-xs text-muted-foreground transition-colors group-hover:text-primary/80">
                ({allVehicles.length} cars)
              </span>
              <ArrowRight className="size-4 text-primary transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          <BodyTypeCarousel tiles={bodyTiles} />
        </div>
        </div>
      </section>

      {/* ── Why choose us ────────────────────────────────────── */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading
                overline="Why Acceleron"
                title="Buying a car, minus the crossed fingers."
                description="We've been family-run in Trafford Park since 2011. No pushy pitches, no hidden fees — just properly prepared cars and straight answers, whether you buy today or in six months."
                className="mb-8"
              />
              <dl className="grid grid-cols-2 gap-4">
                {stats.map((s, i) => (
                  <Reveal key={s.label} delay={i * 80}>
                    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
                      <dd className="font-display text-3xl font-bold tracking-tight text-flame">
                        {s.value}
                      </dd>
                      <dt className="mt-1 text-[13px] text-muted-foreground">
                        {s.label}
                      </dt>
                    </div>
                  </Reveal>
                ))}
              </dl>
            </div>
            <div className="space-y-4">
              {promises.map((p, i) => (
                <Reveal key={p.title} delay={i * 80}>
                  <div className="group flex gap-5 rounded-2xl border border-border bg-card p-6 shadow-card transition-colors hover:border-primary/40">
                    <div className="chamfer grid size-12 shrink-0 place-items-center bg-gradient-to-br from-primary to-[#ff8a2e] text-primary-foreground shadow-glow">
                      <p.icon className="size-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-foreground">
                        {p.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {p.copy}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────── */}
      <section className="bg-blueprint border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <SectionHeading
            overline="Word on the street"
            title="1,214 reviews. 4.9 stars."
            description="Real words from real handovers — pulled from our Google and Trustpilot profiles."
          />
          <TestimonialsCarousel reviews={testimonials} />
        </div>
      </section>

      {/* ── CTA banner ───────────────────────────────────────── */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[#ff742e] to-accent px-6 py-12 shadow-glow sm:px-12 md:py-16">
              <div aria-hidden="true" className="bg-checker absolute inset-0 opacity-50" />
              <div
                aria-hidden="true"
                className="absolute -right-20 -top-24 size-72 rounded-full bg-white/15 blur-3xl"
              />
              <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-xl">
                  <p className="font-display text-xs font-semibold uppercase tracking-[0.3em] text-primary-foreground/75">
                    No pressure. No obligation.
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-primary-foreground sm:text-4xl md:text-[2.75rem]">
                    The best bit is the drive.
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-primary-foreground/85">
                    Book a test drive in under a minute — pick your car, pick
                    your slot, and we'll have it warmed up and waiting. Evenings
                    and Sundays welcome.
                  </p>
                </div>
                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
                  <Button
                    asChild
                    size="lg"
                    className="bg-[#160a04] text-white shadow-lift hover:bg-black"
                  >
                    <Link href="/book-test-drive">
                      Book a test drive
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-[#160a04]/40 text-primary-foreground hover:border-[#160a04] hover:text-primary-foreground"
                  >
                    <a href={site.phoneHref}>
                      <Phone className="size-4" aria-hidden="true" />
                      {site.phoneDisplay}
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
