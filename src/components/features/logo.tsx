import Image from "next/image";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn("size-9 shrink-0", className)}
    >
      <defs>
        <linearGradient id="aa-logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff4d2e" />
          <stop offset="100%" stopColor="#ff9a2e" />
        </linearGradient>
      </defs>
      <path
        d="M8 0 H40 V32 L32 40 H0 V8 Z"
        fill="url(#aa-logo-grad)"
      />
      <path
        d="M20 8 L31.5 31 H25.6 L20 18.6 L14.4 31 H8.5 Z"
        fill="#140904"
      />
      <path d="M17.4 26 H22.6 L24.4 30 H15.6 Z" fill="#140904" opacity="0.9" />
    </svg>
  );
}

/**
 * Full brand lockup (car emblem + wordmark) on a transparent background —
 * rendered bare, floating directly on the surface behind it.
 * Dark theme: white wordmark. Light theme: flame-gradient wordmark so the
 * name stays vivid on light surfaces.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <>
      <Image
        src="/brand/acceleren-logo-transparent.png"
        alt="Acceleren Motors GH Limited"
        width={1672}
        height={941}
        draggable={false}
        className={cn("hidden h-14 w-auto dark:block", className)}
      />
      <Image
        src="/brand/acceleren-logo-light.png"
        alt="Acceleren Motors GH Limited"
        width={1672}
        height={941}
        draggable={false}
        className={cn("h-14 w-auto dark:hidden", className)}
      />
    </>
  );
}