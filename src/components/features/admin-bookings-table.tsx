"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle,
  Clock,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  User,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateTestDriveStatusAction } from "@/lib/admin-actions";
import { whatsappLink } from "@/lib/site";

export interface BookingItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  timeSlot: string;
  notes: string | null;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  createdAt: Date;
  vehicleId: string;
  vehicleMake: string | null;
  vehicleModel: string | null;
  vehicleYear: number | null;
  vehicleSlug: string | null;
}

export function AdminBookingsTable({
  initialBookings,
}: {
  initialBookings: BookingItem[];
}) {
  const [bookings, setBookings] = useState(initialBookings);
  const [filter, setFilter] = useState<
    "all" | "pending" | "confirmed" | "completed" | "cancelled"
  >("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (
    id: string,
    newStatus: "pending" | "confirmed" | "completed" | "cancelled",
  ) => {
    setUpdatingId(id);
    try {
      const res = await updateTestDriveStatusAction(id, newStatus);
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b)),
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered =
    filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="space-y-4">
      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "pending", "confirmed", "completed", "cancelled"] as const).map(
          (tab) => {
            const count =
              tab === "all"
                ? bookings.length
                : bookings.filter((b) => b.status === tab).length;
            return (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                  filter === tab
                    ? "bg-primary text-white shadow-glow"
                    : "border border-border bg-card text-muted-foreground hover:bg-surface hover:text-foreground"
                }`}
              >
                {tab} ({count})
              </button>
            );
          },
        )}
      </div>

      {/* Bookings List Cards */}
      <div className="space-y-3.5">
        {filtered.length > 0 ? (
          filtered.map((b) => {
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-card transition-colors hover:border-border/80"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-muted-foreground">
                      <Calendar className="size-4 text-flame" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-foreground">
                          {b.name}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            b.status === "confirmed"
                              ? "bg-success-surface text-success"
                              : b.status === "pending"
                                ? "bg-warning-surface text-warning"
                                : b.status === "completed"
                                  ? "bg-info-surface text-info"
                                  : "bg-surface text-muted-foreground"
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {b.email} · {b.phone}
                      </p>
                    </div>
                  </div>

                  {/* Actions & Status Dropdown */}
                  <div className="flex items-center gap-2.5">
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="h-8 gap-1.5 text-xs"
                    >
                      <a
                        href={whatsappLink(
                          `Hi ${b.name}, this is Acceleron Autos confirming your test drive for the ${b.vehicleMake} ${b.vehicleModel} on ${b.date} at ${b.timeSlot}.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="size-3 text-[#25d366]" />
                        WhatsApp
                      </a>
                    </Button>

                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="h-8 gap-1.5 text-xs"
                    >
                      <a href={`tel:${b.phone}`}>
                        <Phone className="size-3 text-primary" />
                        Call
                      </a>
                    </Button>

                    <div className="flex items-center gap-1.5 border-l border-border pl-2.5">
                      {updatingId === b.id ? (
                        <Loader2 className="size-3.5 animate-spin text-primary" />
                      ) : (
                        <select
                          value={b.status}
                          onChange={(e) =>
                            handleStatusChange(
                              b.id,
                              e.target.value as
                                | "pending"
                                | "confirmed"
                                | "completed"
                                | "cancelled",
                            )
                          }
                          className="rounded-lg border border-border bg-surface px-2 py-1 text-xs font-semibold text-foreground"
                        >
                          <option value="pending">Mark Pending</option>
                          <option value="confirmed">Confirm Slot</option>
                          <option value="completed">Mark Completed</option>
                          <option value="cancelled">Cancel Slot</option>
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                {/* Booking Schedule & Notes */}
                <div className="mt-3.5 rounded-xl bg-surface p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-display font-semibold text-foreground">
                      <Clock className="size-3.5 text-flame" />
                      <span>
                        Date: {b.date} at {b.timeSlot}
                      </span>
                    </div>

                    {b.vehicleMake && (
                      <div className="flex items-center gap-1.5 text-flame font-semibold">
                        <span>
                          Vehicle: {b.vehicleYear} {b.vehicleMake} {b.vehicleModel}
                        </span>
                        {b.vehicleSlug && (
                          <Link
                            href={`/inventory/${b.vehicleSlug}`}
                            target="_blank"
                            className="inline-flex items-center text-muted-foreground hover:text-foreground"
                          >
                            <ArrowUpRight className="size-3" />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>

                  {b.notes && (
                    <p className="mt-2 text-muted-foreground">
                      <strong>Customer Notes:</strong> {b.notes}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
            No bookings found in the "{filter}" category.
          </div>
        )}
      </div>
    </div>
  );
}

