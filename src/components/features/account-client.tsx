"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck2,
  Check,
  Heart,
  Inbox,
  Loader2,
  LogOut,
  Phone,
  Shield,
  User,
} from "lucide-react";
import type { Vehicle } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VehicleCard } from "./vehicle-card";
import { EmptyState } from "./empty-state";

export interface AccountBooking {
  id: string;
  date: string;
  timeSlot: string;
  status: string;
  notes: string | null;
  vehicleTitle: string;
  vehicleSlug: string | null;
}

export interface AccountEnquiry {
  id: string;
  message: string;
  status: string;
  createdAt: string;
  vehicleTitle: string | null;
  vehicleSlug: string | null;
}

interface AccountClientProps {
  profile: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
  };
  allVehicles: Vehicle[];
  bookings: AccountBooking[];
  enquiries: AccountEnquiry[];
}

export function AccountClient({
  profile,
  allVehicles,
  bookings,
  enquiries,
}: AccountClientProps) {
  const router = useRouter();
  const { setUser, signOut } = useAuth();
  const { ids, hydrated } = useFavorites();

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const savedVehicles = allVehicles.filter((v) => ids.includes(v.id));
  const isStaff = profile.role === "admin" || profile.role === "staff";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    setError(null);

    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: {
          id: string;
          name: string;
          email: string;
          role: "customer" | "staff" | "admin";
        };
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Could not update profile.");
        return;
      }
      setUser(data.user);
      setSavedNotice(true);
      router.refresh();
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="space-y-10">
      {/* ── Top Profile + Actions Card ───────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-full bg-primary/15 text-flame">
                <User className="size-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  Profile Details
                </h2>
                <p className="text-xs text-muted-foreground">{profile.email}</p>
              </div>
            </div>
            <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {profile.role}
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="account-name">Full Name</Label>
              <Input
                id="account-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="account-phone">Phone Number</Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="account-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+44 7700 900123"
                  className="pl-9"
                />
              </div>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-xs text-danger">
              {error}
            </p>
          )}
          {savedNotice && (
            <p role="status" className="mt-3 flex items-center gap-1.5 text-xs text-success">
              <Check className="size-3.5" />
              Profile saved.
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              Save Changes
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-danger"
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
        </form>

        {/* Quick Summary Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-card">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              Activity Summary
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Heart className="size-4 text-flame" />
                  Saved Shortlist
                </dt>
                <dd className="font-display font-bold text-foreground">
                  {hydrated ? savedVehicles.length : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <CalendarCheck2 className="size-4 text-flame" />
                  Test Drives
                </dt>
                <dd className="font-display font-bold text-foreground">
                  {bookings.length}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Inbox className="size-4 text-flame" />
                  Enquiries
                </dt>
                <dd className="font-display font-bold text-foreground">
                  {enquiries.length}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 space-y-2">
            {isStaff && (
              <Button asChild className="w-full" size="sm">
                <Link href="/admin">
                  <Shield className="size-4" />
                  Open Dealership Admin
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" className="w-full" size="sm">
              <Link href="/book-test-drive">Book a Test Drive</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* ── Saved Vehicles Shortlist ──────────────────────────────────── */}
      <section aria-labelledby="account-saved-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="account-saved-heading"
              className="font-display text-2xl font-bold text-foreground"
            >
              Your Saved Shortlist
            </h2>
            <p className="text-sm text-muted-foreground">
              Synced to your account across devices.
            </p>
          </div>
          {savedVehicles.length >= 2 && (
            <Button asChild variant="outline" size="sm">
              <Link
                href={`/compare?ids=${savedVehicles
                  .slice(0, 3)
                  .map((v) => v.slug)
                  .join(",")}`}
              >
                Compare shortlisted ({Math.min(savedVehicles.length, 3)})
              </Link>
            </Button>
          )}
        </div>

        {hydrated && savedVehicles.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No saved vehicles yet"
            description="Tap the heart icon on any car in our showroom to sync it to your account."
            action={
              <Button asChild>
                <Link href="/inventory">Browse Showroom</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {savedVehicles.map((v) => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        )}
      </section>

      {/* ── Test Drives & Enquiries ───────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-foreground">
            Your Test Drive Bookings
          </h2>
          {bookings.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No test drives scheduled yet.{" "}
              <Link href="/book-test-drive" className="text-flame hover:underline">
                Reserve a slot
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border/60">
              {bookings.map((b) => (
                <li key={b.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-foreground">
                      {b.vehicleSlug ? (
                        <Link
                          href={`/inventory/${b.vehicleSlug}`}
                          className="hover:text-flame"
                        >
                          {b.vehicleTitle}
                        </Link>
                      ) : (
                        b.vehicleTitle
                      )}
                    </span>
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground">
                      {b.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {b.date} at {b.timeSlot}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-foreground">
            Your Vehicle Enquiries
          </h2>
          {enquiries.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No enquiries sent yet. Use the form on any car page to ask our team
              a question.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border/60">
              {enquiries.map((q) => (
                <li key={q.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-foreground">
                      {q.vehicleTitle || "General Stock Enquiry"}
                    </span>
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground">
                      {q.status}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    &ldquo;{q.message}&rdquo;
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

