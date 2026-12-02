"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LogIn, Menu, MessageCircle, Phone, Shield, User } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user, hydrated: authHydrated } = useAuth();
  const { count, hydrated } = useFavorites();
  const isStaff = user?.role === "admin" || user?.role === "staff";
  const firstName = user?.name?.split(" ")[0] || "Account";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        scrolled
          ? "border-b border-border bg-background/90 shadow-card backdrop-blur-md"
          : "border-b border-transparent bg-background/70 backdrop-blur-sm",
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-primary via-accent to-transparent"
      />
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          aria-label="Acceleron Autos — home"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Logo />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {site.navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-4 py-2 font-display text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isActive(link.href)
                    ? "text-flame"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {link.label}
                {isActive(link.href) && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 -bottom-[3px] h-[2px] rounded-full bg-primary"
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/saved"
            aria-label={
              hydrated && count > 0 ? `Saved cars (${count})` : "Saved cars"
            }
            className={cn(
              "relative grid size-9 place-items-center rounded-full transition-colors hover:bg-muted",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              isActive("/saved") ? "text-flame" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Heart className="size-[18px]" />
            {hydrated && count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-primary font-display text-[10px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </Link>
          <ThemeToggle />
          {authHydrated && user ? (
            <div className="hidden items-center gap-1.5 lg:flex">
              {isStaff && (
                <Button asChild variant="outline" size="sm">
                  <Link href="/admin">
                    <Shield className="size-3.5 text-flame" aria-hidden="true" />
                    Admin
                  </Link>
                </Button>
              )}
              <Button asChild size="sm">
                <Link href="/account">
                  <User className="size-4" aria-hidden="true" />
                  {firstName}
                </Link>
              </Button>
            </div>
          ) : (
            <Button asChild size="sm" className="hidden lg:inline-flex">
              <Link href="/signin">
                <LogIn className="size-4" aria-hidden="true" />
                Sign in
              </Link>
            </Button>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] max-w-sm">
              <SheetHeader>
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SheetDescription className="sr-only">
                  Site navigation and contact options
                </SheetDescription>
                <Logo />
              </SheetHeader>
              <div className="flex flex-1 flex-col overflow-y-auto px-5 py-6">
                <ul className="space-y-1">
                  {[{ href: "/", label: "Home" }, ...site.navLinks, { href: "/saved", label: "Saved cars" }].map(
                    (link, i) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          aria-current={isActive(link.href) ? "page" : undefined}
                          className={cn(
                            "group flex items-center gap-4 rounded-xl px-3 py-3.5 transition-colors hover:bg-muted",
                            isActive(link.href) && "bg-muted",
                          )}
                        >
                          <span className="font-display text-[11px] font-semibold tabular-nums text-flame">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={cn(
                              "font-display text-xl font-bold tracking-wide",
                              isActive(link.href)
                                ? "text-flame"
                                : "text-foreground group-hover:text-flame",
                            )}
                          >
                            {link.label}
                          </span>
                          {link.href === "/saved" && hydrated && count > 0 && (
                            <span className="ml-auto rounded-full bg-primary px-2 py-0.5 font-display text-xs font-bold text-primary-foreground">
                              {count}
                            </span>
                          )}
                        </Link>
                      </li>
                    ),
                  )}
                </ul>

                <div className="mt-8 space-y-3 border-t border-border pt-6">
                  {authHydrated && user ? (
                    <div className="grid gap-2">
                      <Button asChild variant="outline" className="w-full">
                        <Link href="/account">
                          <User className="size-4" aria-hidden="true" />
                          My Account ({firstName})
                        </Link>
                      </Button>
                      {isStaff && (
                        <Button asChild variant="secondary" className="w-full">
                          <Link href="/admin">
                            <Shield className="size-4 text-flame" aria-hidden="true" />
                            Dealership Admin
                          </Link>
                        </Button>
                      )}
                    </div>
                  ) : (
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/signin">
                        <LogIn className="size-4" aria-hidden="true" />
                        Sign in / up
                      </Link>
                    </Button>
                  )}
                  <Button asChild className="w-full">
                    <Link href="/book-test-drive">Book a test drive</Link>
                  </Button>
                  <div className="grid grid-cols-2 gap-3">
                    <Button asChild variant="secondary" size="sm">
                      <a href={site.phoneHref}>
                        <Phone className="size-4" aria-hidden="true" /> Call us
                      </a>
                    </Button>
                    <Button asChild variant="secondary" size="sm">
                      <a
                        href={whatsappLink("Hi Acceleron Autos, I have a question about a car.")}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
                      </a>
                    </Button>
                  </div>
                  <p className="pt-2 text-center text-xs text-muted-foreground">
                    Open today · {site.hours[0].time} · {site.address.line1}
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}