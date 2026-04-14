import { MONTHS_FULL_PT, REFERENCE_YEAR } from "../data/mockData";

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatMonthYearPeriod(monthIndex: number): string {
  const i = Math.max(0, Math.min(11, monthIndex));
  return `${MONTHS_FULL_PT[i]}/${REFERENCE_YEAR}`;
}

export function formatGoalInputDisplay(value: number): string {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
}

export function parseGoalInputValue(str: string): number {
  const digits = String(str).replace(/\D/g, "");
  if (!digits) return NaN;
  return parseInt(digits, 10);
}
