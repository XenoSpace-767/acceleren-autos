"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Phone } from "lucide-react";
import { site } from "@/lib/site";
import { formatPrice, monthlyPayment } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface MobileEnquiryBarProps {
  price: number;
  sold: boolean;
}

/** Sticky action bar on phones; hides near the page bottom so the footer stays readable. */
export function MobileEnquiryBar({ price, sold }: MobileEnquiryBarProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 140;
      setHidden(nearBottom);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 py-3 shadow-lift backdrop-blur-md transition-transform duration-300 lg:hidden ${
        hidden ? "translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-lg font-bold leading-none text-foreground">
            {formatPrice(price)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            ~{formatPrice(monthlyPayment(price))}/mo · 9.9% APR rep.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button asChild variant="secondary" size="icon" aria-label={`Call ${site.phoneDisplay}`}>
            <a href={site.phoneHref}>
              <Phone className="size-4" aria-hidden="true" />
            </a>
          </Button>
          {sold ? (
            <Button asChild>
              <Link href="#similar">See similar cars</Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href="#enquiry">Enquire now</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}