import { useState } from "react";
import type { MonthSignals } from "../data/types";
import {
  months,
  annualInstallments,
  installmentsDetails,
  installmentsByMonth,
  billingConfig,
  txByMonth,
} from "../data/mockData";
import { formatBRL } from "../utils/formatters";
import { getMonthTotal, getCategoryTotals, getCategorizedSpendTotal } from "../utils/signals";

interface FuturoViewProps {
  signals: MonthSignals;
  current: number;
  cardSpendingGoal: number;
}

export default function FuturoView({ signals, current, cardSpendingGoal }: FuturoViewProps) {
  const [showInvoiceDates, setShowInvoiceDates] = useState(false);

  const total = getMonthTotal(current);
  const catSum = getCategorizedSpendTotal(current);
  const targetBudget = Math.max(100, cardSpendingGoal);
  const over = Math.max(0, total - targetBudget);
  const topCat = Object.entries(getCategoryTotals(current)).sort(
    (a, b) => b[1] - a[1]
  )[0] as [string, number] | undefined;
  const prevTotals = current > 0 ? getCategoryTotals(current - 1) : {};
  const monthRows = txByMonth[current].filter((tx) => tx[1] !== "Fechamento");
  const n = monthRows.length;

  const candidates: { t: string; p: string; s: string }[] = [];

  if (signals.situation >= 4) {
    candidates.push({
      t: "Atenção na meta",
      p:
        over > 0
          ? `A fatura passou ${formatBRL(over)} do teto que você definiu no cartão.`
          : `Você já está em ${signals.budgetUsage}% da meta — pouca folga até o fim do ciclo.`,
      s: "Se o valor da meta no topo não reflete mais a sua vida, vale ajustar.",
    });
  }

  if (current > 0 && signals.prev) {
    const deltaPct = Math.round(((total - signals.prev) / signals.prev) * 100);
    candidates.push({
      t: `${months[current]} vs ${months[current - 1]}`,
      p:
        deltaPct === 0
          ? `Fatura estável em torno de ${formatBRL(total)}.`
          : deltaPct > 0
          ? `Conta veio ${deltaPct}% mais pesada: ${formatBRL(total)} contra ${formatBRL(signals.prev)}.`
          : `Conta aliviou ${Math.abs(deltaPct)}%: ${formatBRL(total)} ante ${formatBRL(signals.prev)}.`,
      s: "O gráfico e as variações por categoria mostram onde isso apareceu.",
    });
  }

  if (n > 0) {
    const avg = catSum / n;
    candidates.push({
      t: "Ritmo do mês",
      p: `${n} lançamentos · em média ${formatBRL(avg)} por compra (só o que entra nas categorias da lista).`,
      s: "Ajuda a ver se o cartão está cheio de compras miúdas ou de poucos valores grandes.",
    });
  }

  let maxTx = 0;
  let maxRow: typeof monthRows[0] | null = null;
  monthRows.forEach((tx) => {
    if (tx[2] > maxTx) {
      maxTx = tx[2];
      maxRow = tx;
    }
  });
  if (maxRow) {
    candidates.push({
      t: "Maior compra",
      p: `${maxRow[0]} — ${formatBRL(maxTx)} em ${maxRow[1]}.`,
      s: "Abra Últimas transações se quiser rever o contexto.",
    });
  }

  if (topCat && current > 0) {
    const prevV = prevTotals[topCat[0]] || 0;
    if (prevV > 0) {
      const ch = Math.round(((topCat[1] - prevV) / prevV) * 100);
      if (ch !== 0) {
        candidates.push({
          t: `Destaque: ${topCat[0]}`,
          p:
            ch > 0
              ? `Subiu ${ch}% em relação a ${months[current - 1]} (agora ${formatBRL(topCat[1])}).`
              : `Caiu ${Math.abs(ch)}% em relação a ${months[current - 1]} (agora ${formatBRL(topCat[1])}).`,
          s: "É a categoria que mais pesa neste mês — vale um olho no gráfico.",
        });
      }
    }
  }

  const subs = monthRows.filter((tx) => tx[1] === "Assinaturas").length;
  if (subs > 0) {
    candidates.push({
      t: "Assinaturas",
      p: `${subs} cobrança(s) recorrente(s) neste mês.`,
      s: "Streaming e apps somam rápido sem parecer.",
    });
  }

  if (signals.situation < 4 && signals.limitPct >= 50) {
    candidates.push({
      t: "Limite",
      p: `${signals.limitPct}% do limite do cartão já aparece nesta fatura.`,
      s: "Cruze com a meta para decidir se vale segurar compras até o fechamento.",
    });
  }

  candidates.push({
    t: "Parcelas",
    p: "Parcelas entram na fatura como compra normal; o agregado futuro está em Parcelas futuras.",
    s: "Use o card ao lado para ver o que ainda vem pela frente.",
  });

  const seen = new Set<string>();
  const destaques: typeof candidates = [];
  for (let i = 0; i < candidates.length && destaques.length < 3; i++) {
    const k = candidates[i].t;
    if (seen.has(k)) continue;
    seen.add(k);
    destaques.push(candidates[i]);
  }

  return (
    <div id="view-futuro" className="app-view">
      <div className="futuro-stack">
        <div className="card">
          <div className="section-label">Futuro</div>
          <div className="panel-title">
            <h2 style={{ fontSize: "1.1rem" }}>Destaques e fatura</h2>
            <span>Comparativos e datas úteis</span>
          </div>
          <div className="destaques-list" id="destaques-list">
            {destaques.map((it) => (
              <div key={it.t} className="destaque-item">
                <strong>{it.t}</strong>
                <p>{it.p}</p>
                <small>{it.s}</small>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="link-btn"
            id="toggle-invoice-dates"
            style={{ marginTop: "8px" }}
            onClick={() => setShowInvoiceDates(!showInvoiceDates)}
          >
            {showInvoiceDates ? "Ocultar datas da fatura" : "Ver datas da fatura"}
          </button>
          {showInvoiceDates && (
            <div id="invoice-dates-panel" className="invoice-dates-panel">
              <p style={{ color: "var(--muted)", fontSize: "13px", lineHeight: 1.45 }}>
                Fechamento por volta do dia <strong>{billingConfig.closingDay}</strong>. Vencimento
                no dia <strong>{billingConfig.dueDay}</strong> (simulado).
              </p>
              <p
                style={{
                  color: "var(--muted)",
                  fontSize: "12px",
                  marginTop: "10px",
                  lineHeight: 1.45,
                }}
              >
                O valor agregado de parcelas não aparece aqui de propósito — consulte{" "}
                <strong>Parcelas futuras</strong> na coluna ao lado.
              </p>
            </div>
          )}
        </div>

        <div className="card">
          <div className="panel-title">
            <h3>
              Parcelas futuras <span className="locked-tag">PRO</span>
            </h3>
            <span id="installments-total">até dezembro</span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: "13px" }}>
            O que já está parcelado e vai aparecer nas próximas faturas.
          </p>
          <div className="installments-list" id="installments-list">
            {Object.entries(annualInstallments).map(([m, val]) => (
              <div key={m} className="installment-item">
                <span>{m}</span>
                <strong>{formatBRL(val)}</strong>
              </div>
            ))}
          </div>
          <div className="installments-list" id="installments-details">
            {installmentsDetails.map(([name, parcel, amount]) => (
              <div key={`${name}-${parcel}`} className="installment-item">
                <span>
                  {name} • {parcel}
                </span>
                <strong>{formatBRL(amount)}</strong>
              </div>
            ))}
          </div>
          <span className="installments-by-month-title">
            Total parcelado por fatura (simulado)
          </span>
          <div className="installments-list" id="installments-by-month">
            {months.map((m, i) => (
              <div key={m} className="installment-item">
                <span>{m}</span>
                <strong>{formatBRL(installmentsByMonth[i])}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
