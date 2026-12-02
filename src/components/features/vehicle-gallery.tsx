"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import type { VehicleStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

interface VehicleGalleryProps {
  images: string[];
  title: string;
  color: string;
  status: VehicleStatus;
}

export function VehicleGallery({ images, title, color, status }: VehicleGalleryProps) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const count = images.length;

  const go = (next: number) => setIndex(((next % count) + count) % count);

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={`Photos of ${title}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(index - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          go(index + 1);
        }
      }}
      className="rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <div
        className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-surface-2 shadow-card"
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 44) go(index + (dx < 0 ? 1 : -1));
          touchX.current = null;
        }}
      >
        <div key={index} className="absolute inset-0" style={{ animation: "aa-fade-in 0.35s ease both" }}>
          <Image
            src={images[index]}
            alt={`${title} in ${color} — photo ${index + 1} of ${count}`}
            fill
            priority={index === 0}
            sizes="(min-width: 1024px) 62vw, 100vw"
            className={cn("object-cover", status === "sold" && "saturate-50")}
          />
        </div>
        <StatusBadge status={status} className="absolute left-4 top-4" />
        <span className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 font-display text-xs font-semibold tabular-nums text-white backdrop-blur-sm">
          <Images className="size-3.5" aria-hidden="true" />
          {index + 1} / {count}
        </span>
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-all hover:scale-110 hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-all hover:scale-110 hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <p aria-live="polite" className="sr-only">
        Photo {index + 1} of {count}
      </p>

      {count > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "relative aspect-[16/10] overflow-hidden rounded-lg border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                i === index
                  ? "border-primary shadow-glow"
                  : "border-transparent opacity-60 hover:opacity-100",
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(min-width: 1024px) 12vw, 22vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}