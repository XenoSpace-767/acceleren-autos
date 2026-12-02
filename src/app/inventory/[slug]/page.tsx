import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  Phone,
  RotateCcw,
  Scale,
  ShieldCheck,
} from "lucide-react";
import {
  getAllVehicles,
  getSimilarVehicles,
  getVehicleBySlug,
} from "@/db/queries/vehicles";
import { site, whatsappLink } from "@/lib/site";
import {
  depositAmount,
  formatMileage,
  formatPrice,
  monthlyPayment,
  vehicleFullTitle,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/features/status-badge";
import { VehicleGallery } from "@/components/features/vehicle-gallery";
import { EnquiryForm } from "@/components/features/enquiry-form";
import { FavoriteButton } from "@/components/features/favorite-button";
import { VehicleCard } from "@/components/features/vehicle-card";
import { SectionHeading } from "@/components/features/section-heading";
import { Reveal } from "@/components/features/reveal";
import { MobileEnquiryBar } from "@/components/features/mobile-enquiry-bar";
import { FinanceCalculator } from "@/components/features/finance-calculator";
import {
  RecentlyViewedSection,
  RecentlyViewedTracker,
} from "@/components/features/recently-viewed";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const all = await getAllVehicles();
  return all.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) return { title: "Car not found | Acceleron Autos" };
  const title = `${vehicleFullTitle(vehicle)} — ${formatPrice(vehicle.price)}`;
  const description = `${vehicleFullTitle(vehicle)} in ${vehicle.color}, ${formatMileage(vehicle.mileage)}, ${vehicle.fuel.toLowerCase()}, ${vehicle.transmission.toLowerCase()}. ${vehicle.description.slice(0, 110)}…`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: vehicle.images.map((url) => ({
        url,
        width: 1200,
        height: 627,
        alt: `${vehicleFullTitle(vehicle)} in ${vehicle.color}`,
      })),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: vehicle.images.slice(0, 1),
    },
  };
}

export default async function VehicleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) notFound();

  const title = vehicleFullTitle(vehicle);
  const [similar, allVehicles] = await Promise.all([
    getSimilarVehicles(vehicle),
    getAllVehicles(),
  ]);
  const sold = vehicle.status === "sold";

  const specs: [string, string][] = [
    ["Make", vehicle.make],
    ["Model", vehicle.model],
    ["Trim", vehicle.trim],
    ["Year", String(vehicle.year)],
    ["Mileage", formatMileage(vehicle.mileage)],
    ["Fuel type", vehicle.fuel],
    ["Transmission", vehicle.transmission],
    ["Body type", vehicle.bodyType],
    ["Exterior colour", vehicle.color],
    ["Condition", vehicle.condition],
  ];

  // Schema.org Vehicle / Car structured data for rich SEO previews
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: title,
    description: vehicle.description,
    image: vehicle.images,
    brand: {
      "@type": "Brand",
      name: vehicle.make,
    },
    model: vehicle.model,
    vehicleModelDate: vehicle.year,
    mileageFromOdometer: {
      "@type": "QuantitativeValue",
      value: vehicle.mileage,
      unitCode: "SMI",
    },
    fuelType: vehicle.fuel,
    vehicleTransmission: vehicle.transmission,
    bodyType: vehicle.bodyType,
    color: vehicle.color,
    itemCondition:
      vehicle.condition === "New"
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      price: vehicle.price,
      priceCurrency: "GBP",
      availability:
        vehicle.status === "available"
          ? "https://schema.org/InStock"
          : vehicle.status === "reserved"
            ? "https://schema.org/PreOrder"
            : "https://schema.org/SoldOut",
      seller: {
        "@type": "AutoDealer",
        name: site.name,
        telephone: site.phoneDisplay,
        url: site.url,
      },
    },
  };

  return (
    <>
      {/* JSON-LD Structured Data for search engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <RecentlyViewedTracker vehicleId={vehicle.id} />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 md:py-8 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
            <li>
              <Link href="/" className="transition-colors hover:text-flame">
                Home
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li>
              <Link href="/inventory" className="transition-colors hover:text-flame">
                Inventory
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li aria-current="page" className="truncate font-medium text-foreground">
              {title}
            </li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-10">
          {/* ── Left column ── */}
          <div className="min-w-0 space-y-10">
            <VehicleGallery
              images={vehicle.images}
              title={title}
              color={vehicle.color}
              status={vehicle.status}
            />

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral">{vehicle.bodyType}</Badge>
                <Badge variant="neutral">{vehicle.condition}</Badge>
                <Badge variant="neutral">{vehicle.color}</Badge>
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
                {title}
              </h1>
              <p className="mt-1 text-[15px] text-muted-foreground">{vehicle.trim}</p>
            </div>

            <section aria-labelledby="about-heading">
              <h2
                id="about-heading"
                className="mb-3 font-display text-xl font-bold text-foreground"
              >
                About this car
              </h2>
              <p className="max-w-3xl text-[15px] leading-relaxed text-muted-foreground">
                {vehicle.description}
              </p>
            </section>

            <section aria-labelledby="specs-heading">
              <h2
                id="specs-heading"
                className="mb-4 font-display text-xl font-bold text-foreground"
              >
                Specification
              </h2>
              <dl className="grid gap-x-10 rounded-2xl border border-border bg-card p-5 shadow-card sm:grid-cols-2 sm:p-6">
                {specs.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-baseline justify-between gap-4 border-b border-border py-3 text-sm last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
                  >
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right font-display font-semibold text-foreground">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-labelledby="features-heading">
              <h2
                id="features-heading"
                className="mb-4 font-display text-xl font-bold text-foreground"
              >
                Features & equipment
              </h2>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {vehicle.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 rounded-lg bg-surface px-3.5 py-2.5 text-sm text-foreground"
                  >
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>

            <FinanceCalculator
              price={vehicle.price}
              vehicleSlug={vehicle.slug}
              vehicleTitle={title}
              sold={sold}
            />
          </div>

          {/* ── Sticky enquiry card ── */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div
              id="enquiry"
              className="scroll-mt-24 rounded-2xl border border-border bg-card p-6 shadow-lift"
            >
              <div className="flex items-center justify-between gap-3">
                <StatusBadge status={vehicle.status} />
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <BadgeCheck className="size-4 text-info" aria-hidden="true" />
                  HPI clear
                </span>
              </div>

              <p className="mt-4 font-display text-4xl font-bold tracking-tight text-foreground">
                {formatPrice(vehicle.price)}
              </p>
              <p className="mt-1.5 text-[13px] text-muted-foreground">
                ~{formatPrice(monthlyPayment(vehicle.price))}/mo ·{" "}
                {formatPrice(depositAmount(vehicle.price))} deposit · 9.9% APR ·{" "}
                <a href="#finance" className="font-medium text-flame hover:underline">
                  Customise finance
                </a>
              </p>

              <div className="my-5 h-px bg-border" aria-hidden="true" />

              {sold ? (
                <div className="rounded-xl border border-danger/30 bg-danger-surface p-5 text-center">
                  <h2 className="font-display text-lg font-bold text-foreground">
                    This one's found its driver
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    It sold in days — but similar cars land every week. Browse the
                    alternatives below or ask us to source one to this spec.
                  </p>
                  <div className="mt-4 grid gap-2.5">
                    <Button asChild>
                      <Link href="#similar">See similar cars</Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href="/contact">Ask us to source one</Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  {vehicle.status === "reserved" && (
                    <p className="mb-4 rounded-lg bg-warning-surface px-3.5 py-2.5 text-xs leading-relaxed text-warning">
                      Currently reserved — backup enquiries are welcome and we'll
                      call you first if it becomes available.
                    </p>
                  )}
                  <EnquiryForm vehicleName={title} vehicleSlug={vehicle.slug} />
                </>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Button
                  asChild
                  className="bg-[#25d366] text-[#06301b] shadow-none hover:bg-[#1fb857]"
                >
                  <a
                    href={whatsappLink(
                      `Hi Acceleron Autos, I'm interested in the ${title} (${formatPrice(vehicle.price)}). Is it still available?`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    WhatsApp
                  </a>
                </Button>
                <Button asChild variant="secondary">
                  <a href={site.phoneHref}>
                    <Phone className="size-4" aria-hidden="true" />
                    Call us
                  </a>
                </Button>
              </div>

              <FavoriteButton
                vehicleId={vehicle.id}
                vehicleName={title}
                variant="detail"
                className="mt-2.5"
              />
              <Button asChild variant="ghost" size="sm" className="mt-2 w-full">
                <Link href={`/compare?ids=${vehicle.slug}`}>
                  <Scale className="size-4" aria-hidden="true" />
                  Compare with another car
                </Link>
              </Button>

              <ul className="mt-5 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-3.5 shrink-0 text-flame" aria-hidden="true" />
                  160-point inspection completed {vehicle.condition === "New" ? "at PDI" : "in our workshop"}
                </li>
                <li className="flex items-center gap-2">
                  <RotateCcw className="size-3.5 shrink-0 text-flame" aria-hidden="true" />
                  7-day money-back promise on this car
                </li>
              </ul>
            </div>
          </aside>
        </div>

        {/* ── Similar vehicles ── */}
        {similar.length > 0 && (
          <section id="similar" className="scroll-mt-24 pt-16 md:pt-20">
            <SectionHeading
              overline="Keep looking"
              title="Similar cars you might like"
              action={
                <Button asChild variant="outline" size="sm">
                  <Link href={`/inventory?body=${encodeURIComponent(vehicle.bodyType)}`}>
                    All {vehicle.bodyType}s
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              }
            />
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {similar.map((v, i) => (
                <Reveal key={v.id} delay={i * 80}>
                  <VehicleCard vehicle={v} />
                </Reveal>
              ))}
            </div>
          </section>
        )}

        <RecentlyViewedSection vehicles={allVehicles} excludeId={vehicle.id} />

        <div className="h-16 lg:hidden" aria-hidden="true" />
        <MobileEnquiryBar price={vehicle.price} sold={sold} />
      </div>
    </>
  );
}
