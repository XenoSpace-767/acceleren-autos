"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";
import { Carousel, useTickerItem, useTransform } from "motion-plus/react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { Button } from "@/components/ui/button";

export interface Testimonial {
  quote: string;
  name: string;
  detail: string;
}

function ReviewCard({ review, index }: { review: Testimonial; index: number }) {
  const { offset, props, isActive } = useTickerItem();
  const { rotateY, scale, opacity } = useTransform(offset, [-600, -200, 0, 200, 600], {
    rotateY: [30, 16, 0, -16, -30],
    scale: [0.68, 0.84, 1, 0.84, 0.68],
    opacity: [0.3, 0.78, 1, 0.78, 0.3],
  });
  const zIndex = useTransform(offset, (value) => Math.max(0, Math.round(1000 - Math.abs(value))));

  return (
    <motion.li
      {...props}
      style={{ ...props.style, zIndex }}
      className="absolute flex cursor-pointer list-none items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-primary"
      tabIndex={0}
      aria-label={`Review ${index + 1} of 3 by ${review.name}`}
    >
      <motion.figure
        style={{ transformPerspective: 900, rotateY, scale, opacity }}
        className={`relative flex h-[300px] w-[min(78vw,350px)] flex-col overflow-hidden rounded-3xl border bg-card p-6 shadow-[0_22px_70px_rgba(0,0,0,0.35)] transition-colors sm:h-[330px] sm:w-[390px] sm:p-8 ${
          isActive ? "border-primary/60 ring-1 ring-primary/25" : "border-border/80"
        }`}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.09] via-transparent to-accent/[0.06]" />
        <div className="relative flex items-center justify-between">
          <div className="flex gap-1 text-accent" aria-label="Rated 5 out of 5 stars">
            {Array.from({ length: 5 }).map((_, starIndex) => (
              <Star key={starIndex} className="size-4 fill-current" aria-hidden="true" />
            ))}
          </div>
          <Quote className="size-7 text-primary/70" aria-hidden="true" />
        </div>
        <blockquote className="relative mt-6 flex-1 text-[15px] leading-relaxed text-foreground sm:text-base">
          “{review.quote}”
        </blockquote>
        <figcaption className="relative mt-5 border-t border-border pt-4">
          <p className="font-display text-sm font-bold text-foreground">{review.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{review.detail}</p>
        </figcaption>
      </motion.figure>
    </motion.li>
  );
}

export function TestimonialsCarousel({ reviews }: { reviews: Testimonial[] }) {
  const count = reviews.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const position = useMotionValue(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const lastScrollAt = useRef(0);
  const isInView = useInView(sectionRef, { margin: "-80px" });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (count < 2) return;
    lastScrollAt.current = performance.now();
    const target = Math.max(0, Math.min(count - 1, progress * (count - 1)));
    animate(position, target, { type: "spring", stiffness: 330, damping: 34, mass: 0.55 });
  });

  useMotionValueEvent(position, "change", (value) => {
    setActiveIndex(Math.max(0, Math.min(count - 1, Math.round(value))));
  });

  const goTo = useCallback((index: number) => {
    const target = Math.max(0, Math.min(count - 1, index));
    animate(position, target, { type: "spring", stiffness: 360, damping: 32, mass: 0.55 });
  }, [count, position]);

  useEffect(() => {
    if (!isInView || isHovered || count < 2) return;
    const timer = setInterval(() => {
      if (performance.now() - lastScrollAt.current < 1900) return;
      const current = Math.round(position.get());
      // Sweep back and forth through the deck so the motion feels like a cascade.
      const next = current >= count - 1 ? current - 1 : current + 1;
      goTo(next);
    }, 3800);
    return () => clearInterval(timer);
  }, [count, goTo, isHovered, isInView, position]);

  if (count === 0) return null;

  return (
    <div
      ref={sectionRef}
      className="relative mx-auto w-full max-w-6xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsHovered(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsHovered(false);
      }}
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-[90px]" aria-hidden="true" />
      <div className="relative mx-auto flex h-[360px] w-full items-center justify-center overflow-visible [mask-image:linear-gradient(to_right,transparent_2%,black_17%,black_83%,transparent_98%)] [-webkit-mask-image:linear-gradient(to_right,transparent_2%,black_17%,black_83%,transparent_98%)] sm:h-[410px]">
        <Carousel
          className="flex h-[300px] w-[min(78vw,350px)] items-center justify-center sm:h-[330px] sm:w-[390px]"
          items={reviews.map((review, index) => (
            <ReviewCard key={review.name} review={review} index={index} />
          ))}
          overflow
          gap={0}
          itemSize="manual"
          safeMargin={200}
          spacing={200}
          position={position}
          activeIndex={activeIndex}
        />
      </div>

      <div className="relative z-10 mt-1 flex flex-wrap items-center justify-center gap-4 sm:gap-8">
        <Button type="button" variant="outline" size="icon" className="size-10 rounded-full bg-card/80" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} aria-label="Previous review">
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Button>
        <div className="flex items-center gap-2.5" role="tablist" aria-label="Customer reviews">
          {reviews.map((review, index) => (
            <button
              key={review.name}
              type="button"
              role="tab"
              aria-label={`Show review by ${review.name}`}
              aria-selected={index === activeIndex}
              onClick={() => goTo(index)}
              className={`relative h-2.5 overflow-hidden rounded-full bg-muted-foreground/25 transition-[width,background-color] duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${index === activeIndex ? "w-12 bg-primary/25" : "w-2.5 hover:bg-primary/45"}`}
            >
              {index === activeIndex && (
                <motion.span
                  key={`progress-${activeIndex}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-primary"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 3.8, ease: "linear" }}
                />
              )}
            </button>
          ))}
        </div>
        <Button type="button" variant="outline" size="icon" className="size-10 rounded-full bg-card/80" onClick={() => goTo(activeIndex + 1)} disabled={activeIndex === count - 1} aria-label="Next review">
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">Scroll through the section or drag the cards to hear from our customers</p>
    </div>
  );
}
