export const DEFAULT_DEPOSIT_PERCENT = 10;
export const DEFAULT_APR = 9.9;
export const DEFAULT_TERM_MONTHS = 60;
export const FINANCE_TERM_OPTIONS = [24, 36, 48, 60] as const;

export interface FinanceInput {
  price: number;
  deposit: number;
  apr: number;
  termMonths: number;
}

export interface FinanceBreakdown {
  price: number;
  deposit: number;
  depositPercent: number;
  principal: number;
  apr: number;
  termMonths: number;
  monthlyPayment: number;
  totalInterest: number;
  totalPayable: number;
  totalCostWithDeposit: number;
}

/**
 * Compute standard monthly HP/PCP-style amortisation figures for a vehicle purchase.
 */
export function calculateFinance(input: FinanceInput): FinanceBreakdown {
  const safePrice = Math.max(0, Math.round(input.price));
  const safeDeposit = Math.min(safePrice, Math.max(0, Math.round(input.deposit)));
  const safeApr = Math.min(35, Math.max(0, Number(input.apr.toFixed(2))));
  const safeTerm = Math.max(1, Math.round(input.termMonths));

  const principal = Math.max(0, safePrice - safeDeposit);
  const depositPercent =
    safePrice > 0 ? Math.round((safeDeposit / safePrice) * 100) : 0;

  if (principal === 0) {
    return {
      price: safePrice,
      deposit: safeDeposit,
      depositPercent,
      principal: 0,
      apr: safeApr,
      termMonths: safeTerm,
      monthlyPayment: 0,
      totalInterest: 0,
      totalPayable: 0,
      totalCostWithDeposit: safeDeposit,
    };
  }

  if (safeApr === 0) {
    const rawMonthly = principal / safeTerm;
    return {
      price: safePrice,
      deposit: safeDeposit,
      depositPercent,
      principal,
      apr: 0,
      termMonths: safeTerm,
      monthlyPayment: Math.round(rawMonthly),
      totalInterest: 0,
      totalPayable: principal,
      totalCostWithDeposit: safeDeposit + principal,
    };
  }

  const monthlyRate = safeApr / 100 / 12;
  const rawMonthly =
    (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -safeTerm));
  const totalPayable = Math.round(rawMonthly * safeTerm);
  const totalInterest = Math.max(0, totalPayable - principal);

  return {
    price: safePrice,
    deposit: safeDeposit,
    depositPercent,
    principal,
    apr: safeApr,
    termMonths: safeTerm,
    monthlyPayment: Math.round(rawMonthly),
    totalInterest,
    totalPayable,
    totalCostWithDeposit: safeDeposit + totalPayable,
  };
}

