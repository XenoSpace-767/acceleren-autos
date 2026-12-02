import { Badge } from "@/components/ui/badge";
import type { VehicleStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const config: Record<
  VehicleStatus,
  { label: string; variant: "success" | "warning" | "danger"; dot: string }
> = {
  available: { label: "Available", variant: "success", dot: "bg-success" },
  reserved: { label: "Reserved", variant: "warning", dot: "bg-warning" },
  sold: { label: "Sold", variant: "danger", dot: "bg-danger" },
};

export function StatusBadge({
  status,
  className,
}: {
  status: VehicleStatus;
  className?: string;
}) {
  const c = config[status];
  return (
    <Badge variant={c.variant} className={cn(className)}>
      <span className="relative flex size-1.5" aria-hidden="true">
        {status === "available" && (
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-70",
              c.dot,
            )}
          />
        )}
        <span className={cn("relative inline-flex size-1.5 rounded-full", c.dot)} />
      </span>
      {c.label}
    </Badge>
  );
}