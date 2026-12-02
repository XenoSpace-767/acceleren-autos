"use client";

import { useEffect, useRef, useState } from "react";
import { PRICE_BOUNDS } from "@/lib/mock-vehicles";
import { formatPrice } from "@/lib/utils";

interface PriceRangeSliderProps {
  low: number;
  high: number;
  onCommit: (low: number, high: number) => void;
  idPrefix: string;
}

const { min, max, step } = PRICE_BOUNDS;

export function PriceRangeSlider({
  low,
  high,
  onCommit,
  idPrefix,
}: PriceRangeSliderProps) {
  const [lo, setLo] = useState(low);
  const [hi, setHi] = useState(high);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLo(low);
    setHi(high);
  }, [low, high]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const schedule = (nextLo: number, nextHi: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onCommit(nextLo, nextHi), 400);
  };

  const onLo = (v: number) => {
    const next = Math.min(v, hi - step);
    setLo(next);
    schedule(next, hi);
  };
  const onHi = (v: number) => {
    const next = Math.max(v, lo + step);
    setHi(next);
    schedule(lo, next);
  };

  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  // Keep both thumbs reachable when they meet at either extreme.
  const loOnTop = lo > (min + max) / 2;

  return (
    <div>
      <div className="relative flex h-6 items-center">
        <div
          aria-hidden="true"
          className="h-1.5 w-full rounded-full bg-surface-2"
        />
        <div
          aria-hidden="true"
          className="absolute h-1.5 rounded-full bg-gradient-to-r from-primary to-accent"
          style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }}
        />
        <input
          id={`${idPrefix}-price-min`}
          type="range"
          className="range-input"
          min={min}
          max={max}
          step={step}
          value={lo}
          onChange={(e) => onLo(Number(e.target.value))}
          aria-label="Minimum price"
          aria-valuetext={formatPrice(lo)}
          style={{ zIndex: loOnTop ? 30 : 20 }}
        />
        <input
          id={`${idPrefix}-price-max`}
          type="range"
          className="range-input"
          min={min}
          max={max}
          step={step}
          value={hi}
          onChange={(e) => onHi(Number(e.target.value))}
          aria-label="Maximum price"
          aria-valuetext={formatPrice(hi)}
          style={{ zIndex: 25 }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between font-display text-[13px] font-semibold tabular-nums text-foreground">
        <span>{formatPrice(lo)}</span>
        <span className="text-muted-foreground">–</span>
        <span>
          {formatPrice(hi)}
          {hi === max ? "+" : ""}
        </span>
      </div>
    </div>
  );
}