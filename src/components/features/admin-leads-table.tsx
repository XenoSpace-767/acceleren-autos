"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateEnquiryStatusAction } from "@/lib/admin-actions";
import { whatsappLink } from "@/lib/site";

export interface LeadItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: "new" | "contacted" | "closed";
  source: string;
  createdAt: Date;
  vehicleId: string | null;
  vehicleMake: string | null;
  vehicleModel: string | null;
  vehicleYear: number | null;
  vehicleSlug: string | null;
}

export function AdminLeadsTable({ initialLeads }: { initialLeads: LeadItem[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [filter, setFilter] = useState<"all" | "new" | "contacted" | "closed">("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (
    id: string,
    newStatus: "new" | "contacted" | "closed",
  ) => {
    setUpdatingId(id);
    try {
      const res = await updateEnquiryStatusAction(id, newStatus);
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l)),
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered =
    filter === "all" ? leads : leads.filter((l) => l.status === filter);

  return (
    <div className="space-y-4">
      {/* Pipeline Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "new", "contacted", "closed"] as const).map((tab) => {
          const count =
            tab === "all" ? leads.length : leads.filter((l) => l.status === tab).length;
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
        })}
      </div>

      {/* Leads List Cards */}
      <div className="space-y-3.5">
        {filtered.length > 0 ? (
          filtered.map((lead) => {
            const dateStr = new Date(lead.createdAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={lead.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-card transition-colors hover:border-border/80"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-muted-foreground">
                      <User className="size-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-foreground">
                          {lead.name}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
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
                      <p className="text-xs text-muted-foreground">
                        {lead.email} · {lead.phone || "No phone provided"}
                      </p>
                    </div>
                  </div>

                  {/* Actions & Status Dropdown */}
                  <div className="flex items-center gap-2.5">
                    {lead.phone && (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="h-8 gap-1.5 text-xs"
                      >
                        <a
                          href={whatsappLink(
                            `Hi ${lead.name}, this is Acceleron Autos following up on your enquiry for the ${lead.vehicleMake} ${lead.vehicleModel}.`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <MessageCircle className="size-3 text-[#25d366]" />
                          WhatsApp
                        </a>
                      </Button>
                    )}

                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="h-8 gap-1.5 text-xs"
                    >
                      <a href={`mailto:${lead.email}`}>
                        <Mail className="size-3 text-primary" />
                        Email
                      </a>
                    </Button>

                    <div className="flex items-center gap-1.5 border-l border-border pl-2.5">
                      {updatingId === lead.id ? (
                        <Loader2 className="size-3.5 animate-spin text-primary" />
                      ) : (
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            handleStatusChange(
                              lead.id,
                              e.target.value as "new" | "contacted" | "closed",
                            )
                          }
                          className="rounded-lg border border-border bg-surface px-2 py-1 text-xs font-semibold text-foreground"
                        >
                          <option value="new">Mark New</option>
                          <option value="contacted">Mark Contacted</option>
                          <option value="closed">Mark Closed</option>
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                {/* Vehicle Reference & Message */}
                <div className="mt-3.5 rounded-xl bg-surface p-3.5 text-xs">
                  {lead.vehicleMake && (
                    <div className="mb-1.5 flex items-center gap-2 font-display font-semibold text-flame">
                      <span>
                        Interested in: {lead.vehicleYear} {lead.vehicleMake} {lead.vehicleModel}
                      </span>
                      {lead.vehicleSlug && (
                        <Link
                          href={`/inventory/${lead.vehicleSlug}`}
                          target="_blank"
                          className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground hover:text-foreground"
                        >
                          View car <ArrowUpRight className="size-3" />
                        </Link>
                      )}
                    </div>
                  )}
                  <p className="leading-relaxed text-foreground">"{lead.message}"</p>
                  <p className="mt-2 text-[10px] text-muted-foreground">
                    Received {dateStr} via {lead.source}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
            No leads found in the "{filter}" category.
          </div>
        )}
      </div>
    </div>
  );
}

