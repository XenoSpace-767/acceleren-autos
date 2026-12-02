import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  CalendarCheck2,
  CarFront,
  Inbox,
  LayoutDashboard,
  Shield,
  Sparkles,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin Hub | Acceleron Autos",
  description: "Dealership management, inventory control, and customer leads pipeline.",
};

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/vehicles", label: "Vehicles", icon: CarFront },
  { href: "/admin/leads", label: "Leads Inbox", icon: Inbox },
  { href: "/admin/bookings", label: "Test Drives", icon: CalendarCheck2 },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/signin?next=/admin");
  }
  if (user.role !== "admin" && user.role !== "staff") {
    redirect("/account");
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-background lg:flex-row">
      {/* ── Admin Sidebar ───────────────────────────────────── */}
      <aside className="w-full shrink-0 border-b border-border bg-card lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col justify-between p-4 sm:p-5">
          <div>
            {/* Admin Badge Header */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="grid size-9 place-items-center rounded-lg bg-gradient-to-br from-primary to-[#ff8a2e] text-white shadow-glow">
                  <Shield className="size-5" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold tracking-tight text-foreground">
                    Dealership Hub
                  </h2>
                  <p className="flex items-center gap-1 text-[11px] font-medium text-flame">
                    <span className="size-1.5 rounded-full bg-success" />
                    Supabase Connected
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation links */}
            <nav className="space-y-1" aria-label="Admin Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Icon className="size-4 shrink-0 text-flame" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-8 border-t border-border pt-4">
            <Link
              href="/inventory"
              target="_blank"
              className="flex items-center justify-between rounded-xl bg-surface px-3.5 py-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="size-3.5 text-primary" />
                Live Showroom
              </span>
              <ArrowUpRight className="size-3.5" />
            </Link>

            <div className="mt-3 flex items-center gap-2.5 px-2 py-1.5 text-xs text-muted-foreground">
              <div className="size-2 rounded-full bg-primary" />
              <div className="truncate">
                <p className="truncate font-medium text-foreground">{user.name}</p>
                <p className="truncate text-[11px]">{user.email}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Content Area ───────────────────────────────── */}
      <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}

