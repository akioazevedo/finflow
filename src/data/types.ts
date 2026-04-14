export type Transaction = [string, string, number, string, string?];

export type Situation = 1 | 2 | 3 | 4 | 5;

export interface MonthSignals {
  total: number;
  targetBudget: number;
  forecast: number;
  budgetUsage: number;
  budgetPctBar: number;
  prev: number | null;
  invoiceDelta: number;
  limitPct: number;
  score: number;
  overCaps: { name: string; spent: number; cap: number; pct: number }[];
  anyCapOver: boolean;
  anyCapWarn: boolean;
  situation: Situation;
  topCat: [string, number] | undefined;
}

export interface AiReviewItem {
  merchant: string;
  amount: number;
  options: string;
  confidence: number;
}

export interface InstallmentDetail {
  name: string;
  parcel: string;
  amount: number;
}

export interface BillingConfig {
  dueDay: number;
  closingDay: number;
  listNote: string;
}

export interface SituationStep {
  label: string;
  pillClass: string;
  scoreLine: string;
}
