import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import { site, whatsappLink } from "@/lib/site";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

const exploreLinks = [
  { href: "/inventory", label: "All inventory" },
  { href: "/inventory?body=SUV", label: "SUVs" },
  { href: "/inventory?fuel=Electric,Hybrid", label: "Electric & hybrid" },
  { href: "/compare", label: "Compare cars" },
  { href: "/book-test-drive", label: "Book a test drive" },
  { href: "/saved", label: "Saved cars" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Manchester's independent performance and premium car specialist.
              Every car inspected 160 ways, priced with nothing to hide, and
              backed by a 7-day money-back promise.
            </p>
            <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="flex text-accent" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-3.5 fill-current" />
                ))}
              </span>
              <span>
                <strong className="font-semibold text-foreground">4.9/5</strong>{" "}
                from 1,214 reviews
              </span>
            </p>
            <div className="mt-5 flex gap-2">
              {[
                { icon: InstagramIcon, label: "Instagram", href: "https://www.instagram.com" },
                { icon: FacebookIcon, label: "Facebook", href: "https://www.facebook.com" },
                { icon: YoutubeIcon, label: "YouTube", href: "https://www.youtube.com" },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Acceleron Autos on ${label}`}
                  className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-flame focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
            <div className="mt-6 max-w-xs">
              <NewsletterForm />
            </div>
          </div>

          <nav aria-label="Footer">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-foreground">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-flame focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-foreground">
              Visit us
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-muted-foreground">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-flame" aria-hidden="true" />
                <a
                  href={site.address.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-flame"
                >
                  {site.address.line1}
                  <br />
                  {site.address.line2}
                </a>
              </li>
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-flame" aria-hidden="true" />
                <a href={site.phoneHref} className="transition-colors hover:text-flame">
                  {site.phoneDisplay}
                </a>
              </li>
              <li className="flex gap-2.5">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-flame" aria-hidden="true" />
                <a
                  href={whatsappLink("Hi Acceleron Autos, I'd like to ask about a car.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-flame"
                >
                  WhatsApp the sales team
                </a>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-flame" aria-hidden="true" />
                <a
                  href={`mailto:${site.email}`}
                  className="break-all transition-colors hover:text-flame"
                >
                  {site.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.2em] text-foreground">
              <Clock className="size-4 text-flame" aria-hidden="true" />
              Opening hours
            </h3>
            <dl className="mt-4 space-y-2.5">
              {site.hours.map((h) => (
                <div
                  key={h.days}
                  className="flex items-baseline justify-between gap-4 text-sm"
                >
                  <dt className="text-muted-foreground">{h.days}</dt>
                  <dd className="font-display font-semibold tabular-nums text-foreground">
                    {h.time}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 rounded-lg bg-surface-2 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
              Evenings & bank holidays by appointment — call ahead and we'll
              keep the kettle on and the car warmed up.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} Acceleron Autos Ltd · Company No.
            09482317 · Registered in England & Wales
          </p>
          <p>
            FCA authorised credit broker, FRN 728451 · Finance subject to status
          </p>
        </div>
      </div>
    </footer>
  );
}