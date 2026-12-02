"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, CalendarCheck2 } from "lucide-react";
import {
  calculateFinance,
  DEFAULT_APR,
  DEFAULT_DEPOSIT_PERCENT,
  DEFAULT_TERM_MONTHS,
  FINANCE_TERM_OPTIONS,
} from "@/lib/finance";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface FinanceCalculatorProps {
  price: number;
  vehicleSlug: string;
  vehicleTitle: string;
  sold?: boolean;
}

export function FinanceCalculator({
  price,
  vehicleSlug,
  vehicleTitle,
  sold = false,
}: FinanceCalculatorProps) {
  const maxDeposit = Math.max(0, Math.round(price * 0.6));
  const initialDeposit = Math.round(price * (DEFAULT_DEPOSIT_PERCENT / 100));

  const [deposit, setDeposit] = useState(initialDeposit);
  const [termMonths, setTermMonths] = useState<number>(DEFAULT_TERM_MONTHS);
  const [apr, setApr] = useState<number>(DEFAULT_APR);

  const breakdown = useMemo(
    () =>
      calculateFinance({
        price,
        deposit,
        apr,
        termMonths,
      }),
    [price, deposit, apr, termMonths],
  );

  const depositPresets = [10, 20, 30];
  const aprPresets = [6.9, 9.9, 12.9];

  return (
    <section
      id="finance"
      aria-labelledby="finance-heading"
      className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-2.5">
          <div className="grid size-9 place-items-center rounded-lg bg-primary/15 text-flame">
            <Calculator className="size-4" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="finance-heading"
              className="font-display text-xl font-bold text-foreground"
            >
              Monthly finance estimator
            </h2>
            <p className="text-xs text-muted-foreground">
              Tailor deposit, term and APR for the {vehicleTitle}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-muted-foreground">
          Representative example
        </span>
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-[1.2fr_1fr]">
        {/* Controls */}
        <div className="space-y-6">
          {/* Deposit */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="finance-deposit" className="text-sm font-medium">
                Deposit ({breakdown.depositPercent}%)
              </Label>
              <span className="font-display text-sm font-bold text-foreground">
                {formatPrice(breakdown.deposit)}
              </span>
            </div>
            <input
              id="finance-deposit"
              type="range"
              min={0}
              max={maxDeposit}
              step={250}
              value={breakdown.deposit}
              onChange={(e) => setDeposit(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-[var(--primary)]"
            />
            <div className="flex flex-wrap items-center gap-2">
              {depositPresets.map((pct) => {
                const presetAmount = Math.round((price * pct) / 100);
                const active = Math.abs(breakdown.deposit - presetAmount) < 150;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setDeposit(presetAmount)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      active
                        ? "border-primary bg-primary/15 text-flame"
                        : "border-border bg-surface text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {pct}% ({formatPrice(presetAmount)})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Term */}
          <div className="space-y-2.5">
            <Label className="text-sm font-medium">Agreement length</Label>
            <div className="grid grid-cols-4 gap-2">
              {FINANCE_TERM_OPTIONS.map((months) => (
                <button
                  key={months}
                  type="button"
                  onClick={() => setTermMonths(months)}
                  className={cn(
                    "rounded-xl border py-2.5 text-center font-display text-xs font-bold transition-colors",
                    termMonths === months
                      ? "border-primary bg-primary text-primary-foreground shadow-glow"
                      : "border-border bg-surface text-muted-foreground hover:text-foreground",
                  )}
                >
                  {months} mo
                </button>
              ))}
            </div>
          </div>

          {/* APR */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="finance-apr" className="text-sm font-medium">
                Interest rate (APR)
              </Label>
              <span className="font-display text-sm font-bold text-foreground">
                {breakdown.apr.toFixed(1)}% APR
              </span>
            </div>
            <input
              id="finance-apr"
              type="range"
              min={0}
              max={19.9}
              step={0.1}
              value={apr}
              onChange={(e) => setApr(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-[var(--primary)]"
            />
            <div className="flex flex-wrap gap-2">
              {aprPresets.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setApr(rate)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    Math.abs(apr - rate) < 0.05
                      ? "border-primary bg-primary/15 text-flame"
                      : "border-border bg-surface text-muted-foreground hover:text-foreground",
                  )}
                >
                  {rate}% APR
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Output */}
        <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Estimated monthly payment
            </p>
            <p className="mt-2 font-display text-4xl font-bold tracking-tight text-foreground">
              {formatPrice(breakdown.monthlyPayment)}
              <span className="text-base font-medium text-muted-foreground">/mo</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              for {breakdown.termMonths} months at {breakdown.apr.toFixed(1)}% APR
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Vehicle cash price</dt>
                <dd className="font-semibold text-foreground">{formatPrice(breakdown.price)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Your deposit</dt>
                <dd className="font-semibold text-foreground">{formatPrice(breakdown.deposit)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Amount borrowed</dt>
                <dd className="font-semibold text-foreground">{formatPrice(breakdown.principal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Total interest</dt>
                <dd className="font-semibold text-foreground">
                  {formatPrice(breakdown.totalInterest)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border/60 pt-2">
                <dt className="font-medium text-foreground">Total payable (inc. deposit)</dt>
                <dd className="font-display font-bold text-foreground">
                  {formatPrice(breakdown.totalCostWithDeposit)}
                </dd>
              </div>
            </dl>
          </div>

          {!sold && (
            <Button asChild size="sm" className="mt-5 w-full">
              <Link href={`/book-test-drive?vehicle=${vehicleSlug}`}>
                <CalendarCheck2 className="size-4" aria-hidden="true" />
                Book a test drive
              </Link>
            </Button>
          )}
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
        Figures are an illustrative Hire Purchase estimate subject to status and
        full credit checks. Over 18s only.
      </p>
    </section>
  );
}

