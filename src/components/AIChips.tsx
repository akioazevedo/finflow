import { useState, useEffect } from "react";
import type { MonthSignals } from "../data/types";
import { months, txByMonth } from "../data/mockData";
import { formatBRL } from "../utils/formatters";
import { getCategoryTotals } from "../utils/signals";

interface AIChipsProps {
  signals: MonthSignals;
  current: number;
}

type ChipKey = "top-cat" | "meta-status" | "vs-anterior" | "top-merchant";

export default function AIChips({ signals, current }: AIChipsProps) {
  const [activeChip, setActiveChip] = useState<ChipKey | null>(null);
  const [answer, setAnswer] = useState("");

  useEffect(() => {
    setActiveChip(null);
    setAnswer("");
  }, [current]);

  function handleChip(q: ChipKey) {
    setActiveChip(q);

    const totals = getCategoryTotals(current);
    const topCat = Object.entries(totals).sort((a, b) => b[1] - a[1])[0] as
      | [string, number]
      | undefined;
    const monthRows = txByMonth[current].filter((tx) => tx[1] !== "Fechamento");
    const byMerchant: Record<string, number> = {};
    monthRows.forEach((tx) => {
      byMerchant[tx[0]] = (byMerchant[tx[0]] || 0) + tx[2];
    });
    const topMerchant = Object.entries(byMerchant).sort((a, b) => b[1] - a[1])[0] as
      | [string, number]
      | undefined;

    let text = "";
    if (q === "top-cat") {
      text = topCat
        ? `Em ${months[current]}, sua maior categoria foi ${topCat[0]} com ${formatBRL(topCat[1])} — cerca de ${signals.total > 0 ? Math.round((topCat[1] / signals.total) * 100) : 0}% da fatura total.`
        : "Sem categorias registradas neste mês.";
    } else if (q === "meta-status") {
      if (signals.budgetUsage >= 100) {
        text = `Não — você ultrapassou a meta. Gastou ${formatBRL(signals.total)} contra uma meta de ${formatBRL(signals.targetBudget)} (${signals.budgetUsage}% usado, ${formatBRL(Math.abs(signals.forecast))} acima).`;
      } else {
        text = `Sim — você usou ${signals.budgetUsage}% da meta (${formatBRL(signals.total)} de ${formatBRL(signals.targetBudget)}). Ainda sobram ${formatBRL(signals.forecast)} até o teto.`;
      }
    } else if (q === "vs-anterior") {
      if (current === 0 || signals.prev == null) {
        text = "Não há mês anterior para comparar nesta simulação.";
      } else {
        const d = signals.invoiceDelta;
        const pct = Math.round((Math.abs(d) / signals.prev) * 100);
        text =
          d > 0
            ? `Sim — você gastou ${formatBRL(d)} a mais que em ${months[current - 1]} (+${pct}%). Fatura atual: ${formatBRL(signals.total)} vs ${formatBRL(signals.prev)}.`
            : d < 0
            ? `Não — você gastou ${formatBRL(Math.abs(d))} a menos que em ${months[current - 1]} (-${pct}%). Ótimo sinal.`
            : `Igual ao mês anterior — ${formatBRL(signals.total)}.`;
      }
    } else if (q === "top-merchant") {
      text = topMerchant
        ? `O estabelecimento que mais aparece é ${topMerchant[0]} com ${formatBRL(topMerchant[1])} em ${months[current]}.`
        : "Sem transações registradas neste mês.";
    }
    setAnswer(text);
  }

  return (
    <div id="ia-chips-block" className="ia-chips-block">
      <p className="ia-chips-label">Pergunte sobre seu mês:</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }} id="ia-chips-row">
        {(
          [
            { key: "top-cat" as ChipKey, label: "Onde mais gastei?" },
            { key: "meta-status" as ChipKey, label: "Estou dentro da meta?" },
            { key: "vs-anterior" as ChipKey, label: "Gastei mais que no mês passado?" },
            { key: "top-merchant" as ChipKey, label: "Qual loja aparece mais?" },
          ] as { key: ChipKey; label: string }[]
        ).map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className={`chip-btn ia-chip${activeChip === key ? " is-active" : ""}`}
            data-q={key}
            onClick={() => handleChip(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {answer && (
        <div id="ia-chips-answer" className="ia-chips-answer">
          {answer}
        </div>
      )}
    </div>
  );
}
