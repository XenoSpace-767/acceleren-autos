import { getRecentEnquiries } from "@/db/queries/admin";
import { AdminLeadsTable, type LeadItem } from "@/components/features/admin-leads-table";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Leads Inbox & Sales Pipeline | Acceleron Admin",
};

export default async function AdminLeadsPage() {
  const allLeads = await getRecentEnquiries(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Sales Leads Inbox
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track, contact, and close vehicle enquiries submitted across your showroom.
        </p>
      </div>

      <AdminLeadsTable initialLeads={allLeads as LeadItem[]} />
    </div>
  );
}

