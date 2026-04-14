import type { MonthSignals, Situation } from "../data/types";
import {
  txByMonth,
  installmentsByMonth,
  billingConfig,
  CREDIT_LIMIT,
  SCORE_BASE_STRESS,
  SITUATION_STEPS,
} from "../data/mockData";
import { formatBRL } from "./formatters";
import { months } from "../data/mockData";

export function getMonthTotal(current: number): number {
  const row = txByMonth[current].find((tx) => tx[1] === "Fechamento");
  return row ? row[2] : txByMonth[current].reduce((sum, tx) => sum + tx[2], 0);
}

export function getMonthTotalAt(monthIndex: number): number {
  const row = txByMonth[monthIndex].find((tx) => tx[1] === "Fechamento");
  return row ? row[2] : txByMonth[monthIndex].reduce((sum, tx) => sum + tx[2], 0);
}

export function getCategoryTotals(monthIndex: number): Record<string, number> {
  const totals: Record<string, number> = {};
  txByMonth[monthIndex].forEach((tx) => {
    if (tx[1] === "Fechamento") return;
    totals[tx[1]] = (totals[tx[1]] || 0) + tx[2];
  });
  return totals;
}

export function getCategorizedSpendTotal(monthIndex: number): number {
  return txByMonth[monthIndex]
    .filter((tx) => tx[1] !== "Fechamento")
    .reduce((sum, tx) => sum + tx[2], 0);
}

export function getFechamentoAmount(monthIndex: number): number | null {
  const row = txByMonth[monthIndex].find((tx) => tx[1] === "Fechamento");
  return row ? row[2] : null;
}

export function buildChartEntries(monthIndex: number) {
  const catSum = getCategorizedSpendTotal(monthIndex);
  const fech = getFechamentoAmount(monthIndex);
  const pieTotal = fech != null ? fech : catSum;
  const entries = Object.entries(getCategoryTotals(monthIndex))
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);
  return { entries, pieTotal, catSum, fechamento: fech };
}

export function computeMonthSignals(
  current: number,
  cardSpendingGoal: number,
  userCategoryCaps: Record<string, number>
): MonthSignals {
  const total = getMonthTotal(current);
  const targetBudget = Math.max(100, cardSpendingGoal);
  const forecast = targetBudget - total;
  const budgetUsage = Math.round((total / targetBudget) * 100);
  const budgetPctBar = Math.min(100, budgetUsage);

  const prev =
    current > 0
      ? txByMonth[current - 1].find((tx) => tx[1] === "Fechamento")?.[2] ?? total
      : null;
  const invoiceDelta = prev != null ? total - prev : 0;
  const limitPct = Math.round((total / CREDIT_LIMIT) * 100);

  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        100 -
          (budgetUsage - 75) -
          SCORE_BASE_STRESS -
          Math.max(0, invoiceDelta / 35) -
          Math.max(0, limitPct - 30)
      )
    )
  );

  const totals = getCategoryTotals(current);
  const overCaps: { name: string; spent: number; cap: number; pct: number }[] = [];
  Object.keys(userCategoryCaps).forEach((cat) => {
    const cap = userCategoryCaps[cat];
    if (!cap || cap <= 0) return;
    const spent = totals[cat] || 0;
    const pct = Math.round((spent / cap) * 100);
    overCaps.push({ name: cat, spent, cap, pct });
  });
  overCaps.sort((a, b) => b.pct - a.pct);
  const anyCapOver = overCaps.some((x) => x.pct >= 100);
  const anyCapWarn = overCaps.some((x) => x.pct >= 90);

  let situation: Situation = 1;
  if (forecast < 0 || budgetUsage >= 100 || limitPct >= 75 || anyCapOver) {
    situation = 5;
  } else if (budgetUsage >= 85 || limitPct >= 55 || forecast < targetBudget * 0.1 || anyCapWarn) {
    situation = 4;
  } else if (budgetUsage >= 70 || limitPct >= 45 || forecast < targetBudget * 0.25) {
    situation = 3;
  } else if (budgetUsage >= 48) {
    situation = 2;
  }

  const topCatEntry = Object.entries(totals).sort((a, b) => b[1] - a[1])[0] as
    | [string, number]
    | undefined;

  return {
    total,
    targetBudget,
    forecast,
    budgetUsage,
    budgetPctBar,
    prev,
    invoiceDelta,
    limitPct,
    score,
    overCaps,
    anyCapOver,
    anyCapWarn,
    situation,
    topCat: topCatEntry,
  };
}

export function buildAiRiskText(sig: MonthSignals, current: number): string {
  const nextP = formatBRL(installmentsByMonth[Math.min(current + 1, 11)]);
  const due = billingConfig.dueDay;
  const s = sig.situation;
  if (s === 5) {
    const bits = [`Risco ${SITUATION_STEPS[5].label.toLowerCase()}: ${sig.budgetUsage}% da meta no cartão`];
    if (sig.forecast < 0)
      bits.push(`${formatBRL(Math.abs(sig.forecast))} acima do que você quer gastar`);
    bits.push(`${sig.limitPct}% do limite usado`);
    if (sig.anyCapOver) bits.push("pelo menos uma categoria estourou o teto");
    return `${bits.join("; ")}. Na próxima fatura entram cerca de ${nextP} só em parcelas. Vence no dia ${due} — vale cortar gasto antes do fechamento.`;
  }
  if (s === 4) {
    return `Risco ${SITUATION_STEPS[4].label.toLowerCase()}: ${sig.budgetUsage}% da meta e ${sig.limitPct}% do limite. Parcelas futuras somam cerca de ${nextP}. Vencimento dia ${due} (simulado) — segure compras não essenciais até o fechamento.`;
  }
  if (s === 3) {
    return `Risco ${SITUATION_STEPS[3].label.toLowerCase()}: ${sig.budgetUsage}% da meta, ${sig.limitPct}% do limite. Próxima fatura com cerca de ${nextP} em parcelas. Vencimento dia ${due} (simulado).`;
  }
  if (s === 2) {
    return `Risco ${SITUATION_STEPS[2].label.toLowerCase()}: ${sig.budgetUsage}% da meta, ${sig.limitPct}% do limite. Próxima fatura com cerca de ${nextP} em parcelas. Vencimento dia ${due} (simulado).`;
  }
  return `Risco ${SITUATION_STEPS[1].label.toLowerCase()}: ${sig.budgetUsage}% da meta, ${sig.limitPct}% do limite. Próxima fatura com cerca de ${nextP} em parcelas. Vencimento dia ${due} (simulado).`;
}

export function categoryMonthDeltaLabel(
  cat: string,
  chartMonthIdx: number
): { html: string; cls: string } {
  if (chartMonthIdx <= 0) return { html: "", cls: "flat" };
  const cur = getCategoryTotals(chartMonthIdx)[cat] || 0;
  const prev = getCategoryTotals(chartMonthIdx - 1)[cat] || 0;
  const prevLabel = months[chartMonthIdx - 1];
  if (prev > 0) {
    const pct = Math.round(((cur - prev) / prev) * 100);
    const cls = pct > 0 ? "up" : pct < 0 ? "down" : "flat";
    const sign = pct > 0 ? "+" : "";
    return { html: `${sign}${pct}% vs ${prevLabel}`, cls };
  }
  if (cur > 0 && prev <= 0) return { html: `novo vs ${prevLabel}`, cls: "up" };
  return { html: `— vs ${prevLabel}`, cls: "flat" };
}

export function getCategoryColor(category: string, categoryColors: Record<string, string>): string {
  return categoryColors[category] || "#90a4ae";
}
