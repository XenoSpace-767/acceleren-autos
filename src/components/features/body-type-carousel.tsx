"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Carousel, useTickerItem, useTransform } from "motion-plus/react";
import {
  motion,
  useMotionValue,
  animate,
} from "motion/react";
import { Button } from "@/components/ui/button";

export interface BodyTile {
  body: string;
  count: number;
  image: string;
}

interface BodyTypeCarouselProps {
  tiles: BodyTile[];
}

/* ─── 3D Coverflow Item ─────────────────────────────────────────── */
function CoverflowItem({ tile, index }: { tile: BodyTile; index: number }) {
  const { offset, props, isActive } = useTickerItem();

  // Exact 3D Coverflow transformations from the Motion UI specification
  const { rotateY, scale } = useTransform(offset, [-200, 0, 200], {
    rotateY: [20, 0, -20],
    scale: [0.7, 1, 0.7],
  });

  const x = useTransform(
    offset,
    [-800, -200, 200, 800],
    ["100%", "0%", "0%", "-100%"]
  );

  const zIndex = useTransform(offset, (value) =>
    Math.max(0, Math.round(1000 - Math.abs(value)))
  );

  const href = `/inventory?body=${encodeURIComponent(tile.body)}`;

  return (
    <motion.li
      {...props}
      style={{
        ...props.style,
        zIndex,
      }}
      className={`${props.className ?? ""} outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl`}
      tabIndex={0}
      aria-label={`${tile.body} — ${tile.count} cars available`}
    >
      <motion.div
        style={{
          transformPerspective: 500,
          x,
          rotateY,
          scale,
        }}
        className={`group relative w-[250px] h-[250px] sm:w-[350px] sm:h-[350px] [@media(max-height:720px)]:h-[250px] [@media(max-height:720px)]:w-[250px] overflow-hidden rounded-xl will-change-transform shadow-[0_10px_40px_rgba(0,0,0,0.35)] transition-colors duration-300 border ${
          isActive
            ? "border-primary/80 ring-2 ring-primary/40 shadow-[0_12px_45px_rgba(255,77,46,0.35)]"
            : "border-white/10 hover:border-white/20"
        }`}
      >
        {/* Car Photography */}
        <Image
          src={tile.image}
          alt={tile.body}
          fill
          draggable={false}
          sizes="(max-width: 640px) 250px, 350px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Cinematic Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
        />

        {/* Top Badge */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3.5 sm:p-4">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 font-display text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md transition-all duration-300 ${
              isActive
                ? "border border-primary/40 bg-black/70 text-white shadow-glow"
                : "border border-white/15 bg-black/50 text-white/80"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                isActive ? "bg-primary animate-pulse" : "bg-white/60"
              }`}
              aria-hidden="true"
            />
            {tile.count} {tile.count === 1 ? "car" : "cars"}
          </span>

          <span
            className={`grid size-7 sm:size-8 place-items-center rounded-full backdrop-blur-md transition-all duration-300 ${
              isActive
                ? "bg-primary text-primary-foreground shadow-lift scale-105"
                : "bg-black/35 text-white/70 group-hover:bg-primary group-hover:text-primary-foreground"
            }`}
          >
            <ArrowUpRight className="size-3.5 sm:size-4" aria-hidden="true" />
          </span>
        </div>

        {/* Bottom Content */}
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <p className="font-display text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-white/60">
            Body Shape
          </p>

          <h3 className="mt-0.5 sm:mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
            {tile.body}
          </h3>

          {/* Action on Active */}
          <div className="mt-2.5 sm:mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-white/75">
              Explore {tile.body.toLowerCase()}s
            </span>
            <Button
              asChild
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary-strong shadow-lift h-7 sm:h-8 px-3 text-xs font-display font-semibold transition-all group-hover:scale-105"
            >
              <Link href={href} onClick={(e) => e.stopPropagation()}>
                Explore
                <ArrowRight className="size-3.5 ml-1" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.li>
  );
}

/* ─── Main Carousel: scroll-pinned scrub, first → last ───────────── */
export function BodyTypeCarousel({ tiles }: BodyTypeCarouselProps) {
  const count = tiles.length;
  const [activeIndex, setActiveIndex] = useState(0);

  // High-performance continuous motion value for current slide float position
  const position = useMotionValue(0);

  // Interaction lock to prevent scroll-override while user is dragging or clicking
  const userInteractingRef = useRef(false);
  const interactionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setInteracting = useCallback((duration = 1800) => {
    userInteractingRef.current = true;
    if (interactionTimerRef.current) clearTimeout(interactionTimerRef.current);
    interactionTimerRef.current = setTimeout(() => {
      userInteractingRef.current = false;
    }, duration);
  }, []);

  /* ── 1. Pinned Scroll-Scrub ────────────────────────────────
     The page renders this section inside a tall scroll track
     ([data-body-type-track]) with a sticky child ([data-body-type-sticky]).
     While the section is pinned, scroll progress 0 → 1 drives the
     carousel continuously from the first tile to the last.            */
  const rootRef = useRef<HTMLDivElement>(null);
  const [trackEl, setTrackEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setTrackEl(
      rootRef.current?.closest<HTMLElement>("[data-body-type-track]") ?? null
    );
  }, []);

  useEffect(() => {
    if (!trackEl) return;
    const stickyEl = trackEl.querySelector<HTMLElement>(
      "[data-body-type-sticky]"
    );
    if (!stickyEl) return;

    const HEADER_OFFSET = 64; // fixed navbar height (h-16)

    const update = () => {
      if (userInteractingRef.current) return;
      const trackTop = trackEl.getBoundingClientRect().top;
      const scrubRange = Math.max(
        1,
        trackEl.offsetHeight - stickyEl.offsetHeight
      );
      const scrolled = HEADER_OFFSET - trackTop; // px since the pin engaged
      const progress = Math.min(1, Math.max(0, scrolled / scrubRange));
      const target = progress * (count - 1);

      animate(position, target, {
        type: "spring",
        stiffness: 460,
        damping: 38,
        mass: 0.4,
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [trackEl, count, position]);

  // Sync activeIndex with continuous position for dots & controls
  useEffect(() => {
    const unsub = position.on("change", (latest) => {
      const nearest = Math.max(0, Math.min(count - 1, Math.round(latest)));
      setActiveIndex(nearest);
    });
    return unsub;
  }, [position, count]);

  /* ── 2. Manual Navigation ────────────────────────────────── */
  const snapTo = useCallback(
    (index: number) => {
      setInteracting(2400);
      const clamped = Math.max(0, Math.min(count - 1, index));
      animate(position, clamped, {
        type: "spring",
        stiffness: 380,
        damping: 30,
        mass: 0.6,
      });
      setActiveIndex(clamped);
    },
    [count, position, setInteracting]
  );

  const handlePrev = () => snapTo(activeIndex - 1);
  const handleNext = () => snapTo(activeIndex + 1);

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-hidden py-2"
    >
      {/* 3D Coverflow Stage with Edge Gradient Masks */}
      <div className="relative mx-auto flex h-[360px] sm:h-[420px] [@media(max-height:720px)]:h-[300px] w-full max-w-6xl items-center justify-center overflow-visible [mask-image:linear-gradient(to_right,transparent_10%,black_25%,black_75%,transparent_90%)] [-webkit-mask-image:linear-gradient(to_right,transparent_10%,black_25%,black_75%,transparent_90%)]">
        <Carousel
          className="h-[250px] w-[250px] sm:h-[350px] sm:w-[350px] flex items-center justify-center"
          items={tiles.map((tile, index) => (
            <CoverflowItem key={tile.body} tile={tile} index={index} />
          ))}
          overflow
          gap={0}
          itemSize="manual"
          safeMargin={200}
          spacing={200}
          position={position}
          activeIndex={activeIndex}
          onUserInteractionStart={() => setInteracting(3000)}
          onUserInteractionEnd={() => setInteracting(1500)}
        />
      </div>

      {/* Navigation Controls: Indicator Dots & Prev/Next Buttons */}
      <div className="mt-4 flex flex-col items-center justify-center gap-4 sm:flex-row sm:justify-between px-4 sm:px-8">
        <p className="text-xs text-muted-foreground hidden sm:block">
          Keep scrolling to glide through all body types — or drag the cards
        </p>

        {/* Dynamic Indicator Pills — active pill follows scroll first → last */}
        <div className="flex items-center gap-2" role="tablist" aria-label="Body types">
          {tiles.map((tile, i) => (
            <button
              key={tile.body}
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`Show ${tile.body}`}
              onClick={() => snapTo(i)}
              className="relative h-2 rounded-full overflow-hidden transition-all duration-300 focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
              style={{ width: i === activeIndex ? "30px" : "8px" }}
            >
              <span className="absolute inset-0 rounded-full bg-muted-foreground/25" />
              <span
                className={`absolute inset-0 rounded-full bg-primary shadow-glow transition-opacity duration-300 ${
                  i === activeIndex ? "opacity-100" : "opacity-0"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Prev / Next Buttons */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handlePrev}
            disabled={activeIndex === 0}
            className="size-9 rounded-full border-border bg-card/80 backdrop-blur-sm shadow-card disabled:opacity-30 hover:border-primary/50 hover:bg-card cursor-pointer"
            aria-label="Previous body type"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleNext}
            disabled={activeIndex === count - 1}
            className="size-9 rounded-full border-border bg-card/80 backdrop-blur-sm shadow-card disabled:opacity-30 hover:border-primary/50 hover:bg-card cursor-pointer"
            aria-label="Next body type"
          >
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
