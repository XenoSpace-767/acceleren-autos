import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Vehicle } from "./types";
import {
  calculateFinance,
  DEFAULT_APR,
  DEFAULT_DEPOSIT_PERCENT,
  DEFAULT_TERM_MONTHS,
} from "./finance";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const num = new Intl.NumberFormat("en-GB");

export function formatPrice(value: number): string {
  return gbp.format(value);
}

export function formatNumber(value: number): string {
  return num.format(value);
}

export function formatMileage(miles: number): string {
  return `${num.format(miles)} mi`;
}

export function vehicleTitle(v: Vehicle): string {
  return `${v.year} ${v.make} ${v.model}`;
}

export function vehicleFullTitle(v: Vehicle): string {
  return `${v.year} ${v.make} ${v.model} ${v.trim}`;
}

/** Representative finance example: 10% deposit, 9.9% APR, 60 months. */
export function monthlyPayment(price: number): number {
  return calculateFinance({
    price,
    deposit: depositAmount(price),
    apr: DEFAULT_APR,
    termMonths: DEFAULT_TERM_MONTHS,
  }).monthlyPayment;
}

export function depositAmount(price: number): number {
  return Math.round(price * (DEFAULT_DEPOSIT_PERCENT / 100));
}