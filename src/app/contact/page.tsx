import type { Metadata } from "next";
import Image from "next/image";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";
import { ContactForm } from "@/components/features/contact-form";

export const metadata: Metadata = {
  title: "Contact Us — Trafford Park, Manchester",
  description:
    "Call, WhatsApp or visit Acceleron Autos at 14 Turbine Way, Trafford Park, Manchester. Open 7 days a week — we reply within one working hour.",
};

const detailRows = [
  {
    icon: Phone,
    label: "Phone",
    value: site.phoneDisplay,
    href: site.phoneHref,
    note: "9:00 – 18:30",
    external: false,
  },
  {
    icon: Mail,
    label: "Email",
    value: site.email,
    href: `mailto:${site.email}`,
    note: "One working hour",
    external: false,
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Chat with the team",
    href: whatsappLink("Hi Acceleron Autos, I have a question."),
    note: "~5 min replies",
    external: true,
  },
  {
    icon: MapPin,
    label: "Address",
    value: `${site.address.line1}, ${site.address.line2}`,
    href: site.address.mapsUrl,
    note: "Get directions",
    external: true,
  },
];

function CardHeader({ title }: { title: string }) {
  return (
    <div className="bg-gradient-to-r from-primary via-[#ff6a2e] to-accent px-6 py-4 sm:px-8">
      <h2 className="font-display text-lg font-bold tracking-wide text-white sm:text-xl">
        {title}
      </h2>
      <span aria-hidden="true" className="mt-1.5 block h-[3px] w-16 rounded-full bg-white/80" />
    </div>
  );
}

export default function ContactPage() {
  return (
    <>
      {/* ── Hero band ──────────────────────────────────────────── */}
      <header className="relative overflow-hidden bg-[#0b0c10]">
        <Image
          src="https://images.pexels.com/photos/36989259/pexels-photo-36989259.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
          alt=""
          aria-hidden="true"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0b0c10] via-[#0b0c10]/80 lg:via-[#0b0c10]/60 to-[#0b0c10]/20"
        />
        <div
          aria-hidden="true"
          className="glow-drift absolute -left-24 top-0 h-72 w-96 rounded-full bg-primary/20 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 md:pb-32 md:pt-20 lg:px-8">
          <h1 className="font-display text-5xl font-bold leading-none tracking-tight text-white sm:text-6xl lg:text-7xl">
            Contact <span className="text-flame">Us</span>
          </h1>
          <p className="mt-4 font-display text-xl italic text-white/90 sm:text-2xl">
            We&apos;d love to hear from you!
          </p>
          <svg
            aria-hidden="true"
            viewBox="0 0 220 12"
            className="mt-2 h-3 w-52 text-primary sm:w-64"
          >
            <path
              d="M2 9C60 3 150 2 218 6"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/80 sm:text-base">
            Have a question, feedback, or need assistance? Our team is here to
            help. Reach out to us today!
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

      {/* ── Details + form cards ───────────────────────────────── */}
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        {/* decorative flame sparks */}
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="pointer-events-none absolute -top-2 right-6 hidden h-14 w-14 text-primary/50 lg:block"
        >
          <path
            d="M32 4 L36 22 L54 14 L40 28 L58 34 L38 36 L46 54 L32 40 L20 56 L26 38 L6 36 L24 28 L10 14 L28 22 Z"
            fill="currentColor"
            opacity="0.35"
          />
        </svg>

        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
          {/* Our Contact Details */}
          <section
            aria-label="Our contact details"
            className="h-fit overflow-hidden rounded-2xl border border-border bg-card shadow-lift"
          >
            <CardHeader title="Our Contact Details" />
            <ul className="space-y-5 p-6 sm:p-8">
              {detailRows.map(({ icon: Icon, label, value, href, note, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="group flex items-center gap-4"
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary/15 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-sm font-bold text-foreground">
                        {label}
                      </span>
                      <span className="block truncate text-sm text-muted-foreground transition-colors group-hover:text-flame">
                        {value}
                      </span>
                    </span>
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground/70">
                      {note}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="mx-6 mb-6 border-t border-border pt-5 sm:mx-8">
              <div className="flex items-center gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                  <Clock className="size-5" aria-hidden="true" />
                </span>
                <div className="text-sm">
                  <p className="font-display font-bold text-foreground">
                    Open 7 days a week
                  </p>
                  <p className="text-muted-foreground">
                    {site.hours.map((h) => `${h.days} ${h.time}`).join(" · ")}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Send Us a Message */}
          <section aria-label="Send us a message" className="h-fit">
            <ContactForm />
          </section>
        </div>
      </div>
    </>
  );
}
