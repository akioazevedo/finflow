import type { MonthSignals } from "../data/types";
import { months, txByMonth } from "../data/mockData";
import { formatBRL } from "../utils/formatters";
import { buildAiRiskText } from "../utils/signals";

interface AIAssistantProps {
  signals: MonthSignals;
  current: number;
}

export default function AIAssistant({ signals, current }: AIAssistantProps) {
  const total = signals.total;
  const previous =
    current > 0
      ? txByMonth[current - 1].find((tx) => tx[1] === "Fechamento")?.[2] || total
      : total;
  const delta = previous ? Math.round(((total - previous) / previous) * 100) : 0;

  const monthRows = txByMonth[current].filter((tx) => tx[1] !== "Fechamento");
  const byMerchant: Record<string, number> = {};
  const byOwner: Record<string, number> = {};
  monthRows.forEach((tx) => {
    byMerchant[tx[0]] = (byMerchant[tx[0]] || 0) + tx[2];
    const owner = tx[4] || "Titular";
    byOwner[owner] = (byOwner[owner] || 0) + tx[2];
  });
  const topMerchant = Object.entries(byMerchant).sort((a, b) => b[1] - a[1])[0] as
    | [string, number]
    | undefined;
  const topOwner = Object.entries(byOwner).sort((a, b) => b[1] - a[1])[0] as
    | [string, number]
    | undefined;
  const topCategoryEntry = signals.topCat;
  const recurringSubscriptions = monthRows.filter((tx) => tx[1] === "Assinaturas").length;
  const deliverySpend = monthRows
    .filter((tx) => /ifood|delivery|miscela|galo|river|lanch/i.test(tx[0]))
    .reduce((sum, tx) => sum + tx[2], 0);

  const diagnosis = `Fatura de ${months[current]}: ${formatBRL(total)} (${delta >= 0 ? "+" : ""}${delta}% em relação a ${months[Math.max(0, current - 1)]}). O que mais pesa: ${topCategoryEntry ? topCategoryEntry[0] : "gastos mistos"}.`;

  const risk = buildAiRiskText(signals, current);

  const action =
    deliverySpend > 0
      ? `Cortar uns 20% em alimentação e delivery (${formatBRL(deliverySpend)}) libera por volta de ${formatBRL(deliverySpend * 0.2)}. Vale revisar uma assinatura também.`
      : topMerchant
      ? `Olho em ${topMerchant[0]} (${formatBRL(topMerchant[1])}): abra o detalhe e veja o que pode esperar.`
      : "Ajuste alertas em Configurações e peça lembrete uns dois dias antes do vencimento.";

  const tips = [
    topMerchant ? `Quem mais aparece: ${topMerchant[0]} (${formatBRL(topMerchant[1])}).` : "",
    `Assinaturas neste mês: ${recurringSubscriptions}.`,
    topOwner && total > 0
      ? `${topOwner[0]} concentra cerca de ${Math.round((topOwner[1] / total) * 100)}% dos gastos.`
      : "",
  ].filter(Boolean);

  return (
    <div className="assistant">
      <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "12px" }}>
        <h3 style={{ margin: 0 }}>Análise do seu mês</h3>
        <span style={{ fontSize: "11px", color: "var(--brand-2)", fontWeight: 500 }}>
          ● Atualizado agora
        </span>
      </div>
      <div className="ai-blocks">
        <div className="ai-block">
          <small>O que aconteceu</small>
          <p id="ai-diagnosis">{diagnosis}</p>
        </div>
        <div className="ai-block">
          <small>Atenção</small>
          <p id="ai-risk">{risk}</p>
        </div>
        <div className="ai-block">
          <small>O que fazer</small>
          <p id="ai-action">{action}</p>
        </div>
      </div>
      <div className="tips" id="tips">
        {tips.map((tip, i) => (
          <div key={i} className="tip">
            {tip}
          </div>
        ))}
      </div>
      <div className="pro-note">
        Plano Pro: alertas mais espertos e visão unificada de contas (Open Finance).
      </div>
    </div>
  );
}
