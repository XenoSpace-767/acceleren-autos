import Link from "next/link";
import {
  ArrowRight,
  BadgeAlert,
  CalendarCheck2,
  CarFront,
  Clock,
  Coins,
  Inbox,
  Plus,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  getAdminKPIs,
  getRecentEnquiries,
  getRecentTestDrives,
} from "@/db/queries/admin";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [kpis, recentLeads, recentDrives] = await Promise.all([
    getAdminKPIs(),
    getRecentEnquiries(5),
    getRecentTestDrives(5),
  ]);

  return (
    <div className="space-y-8">
      {/* ── Top Bar ────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Dealership Performance
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time showroom valuation, forecourt status, and active sales leads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild size="sm">
            <Link href="/admin/vehicles/new">
              <Plus className="size-4" />
              Add New Car
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/leads">
              <Inbox className="size-4" />
              Manage Leads
            </Link>
          </Button>
        </div>
      </div>

      {/* ── KPI Stat Cards ──────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Stock */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Stock
            </span>
            <div className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
              <CarFront className="size-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-foreground">
            {kpis.totalVehicles}
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="font-medium text-success">
              {kpis.availableVehicles} available
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="font-medium text-warning">
              {kpis.reservedVehicles} reserved
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="font-medium text-muted-foreground">
              {kpis.soldVehicles} sold
            </span>
          </div>
        </div>

        {/* Stock Valuation */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Forecourt Asset Value
            </span>
            <div className="grid size-8 place-items-center rounded-lg bg-accent/20 text-accent">
              <Coins className="size-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-foreground">
            {formatPrice(kpis.totalInventoryValue)}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Combined retail value of available & reserved cars
          </p>
        </div>

        {/* Leads Pipeline */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Sales Pipeline
            </span>
            <div className="grid size-8 place-items-center rounded-lg bg-info/10 text-info">
              <Inbox className="size-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-foreground">
            {kpis.totalLeads}
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            {kpis.newLeadsCount > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-flame">
                <BadgeAlert className="size-3.5" />
                {kpis.newLeadsCount} new enquiries awaiting review
              </span>
            ) : (
              <span className="text-muted-foreground">All enquiries attended to</span>
            )}
          </div>
        </div>

        {/* Test Drives */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Test Drive Bookings
            </span>
            <div className="grid size-8 place-items-center rounded-lg bg-success/10 text-success">
              <CalendarCheck2 className="size-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-foreground">
            {kpis.upcomingTestDrivesCount}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Active scheduled slots on forecourt bay
          </p>
        </div>
      </div>

      {/* ── Recent Activity Section ─────────────────────────── */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recent Enquiries / Leads */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                Recent Enquiries
              </h2>
              <p className="text-xs text-muted-foreground">
                Inquiries submitted from vehicle showroom cards
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-xs text-flame">
              <Link href="/admin/leads">
                View all
                <ArrowRight className="size-3.5 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="divide-y divide-border/60">
            {recentLeads.length > 0 ? (
              recentLeads.map((lead) => (
                <div key={lead.id} className="py-3.5 first:pt-4 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-foreground">
                      {lead.name}
                    </span>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        lead.status === "new"
                          ? "bg-warning-surface text-warning"
                          : lead.status === "contacted"
                            ? "bg-info-surface text-info"
                            : "bg-surface text-muted-foreground"
                      }`}
                    >
                      {lead.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-flame font-medium">
                    {lead.vehicleMake ? `${lead.vehicleYear} ${lead.vehicleMake} ${lead.vehicleModel}` : "General Stock Inquiry"}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    "{lead.message}"
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground/80">
                    {lead.email} · {lead.phone || "No phone"}
                  </p>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No customer enquiries yet.
              </p>
            )}
          </div>
        </section>

        {/* Upcoming Test Drives */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                Scheduled Test Drives
              </h2>
              <p className="text-xs text-muted-foreground">
                Locked forecourt delivery bay slots
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-xs text-flame">
              <Link href="/admin/bookings">
                View all
                <ArrowRight className="size-3.5 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="divide-y divide-border/60">
            {recentDrives.length > 0 ? (
              recentDrives.map((drive) => (
                <div key={drive.id} className="py-3.5 first:pt-4 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-foreground">
                      {drive.name}
                    </span>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        drive.status === "confirmed"
                          ? "bg-success-surface text-success"
                          : drive.status === "pending"
                            ? "bg-warning-surface text-warning"
                            : "bg-surface text-muted-foreground"
                      }`}
                    >
                      {drive.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-foreground">
                    <Clock className="size-3 text-flame" />
                    <span>
                      {drive.date} at {drive.timeSlot}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Vehicle:{" "}
                    <span className="font-medium text-foreground">
                      {drive.vehicleMake ? `${drive.vehicleYear} ${drive.vehicleMake} ${drive.vehicleModel}` : drive.vehicleId}
                    </span>
                  </p>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No test drives booked yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

