import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  overline: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({
  overline,
  title,
  description,
  action,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-10",
        className,
      )}
    >
      <div className="max-w-xl">
        <p className="mb-2 flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.3em] text-flame">
          <span aria-hidden="true" className="inline-block h-[2px] w-7 bg-primary" />
          {overline}
        </p>
        <h2 className="font-display text-[1.7rem] font-bold leading-tight tracking-tight text-foreground sm:text-3xl md:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}