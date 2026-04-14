import { useState } from "react";
import type { MonthSignals } from "../data/types";
import { months, SITUATION_STEPS, categoryColors } from "../data/mockData";
import {
  formatBRL,
  formatMonthYearPeriod,
} from "../utils/formatters";
import { getCategoryTotals, getCategoryColor } from "../utils/signals";
import ScoreRing from "./ScoreRing";
import CategoryBudget from "./CategoryBudget";

interface MonthFocusProps {
  signals: MonthSignals;
  current: number;
  cardSpendingGoal: number;
  userCategoryCaps: Record<string, number>;
  onCapsChange: (caps: Record<string, number>) => void;
  onOpenCategoryDrawer: (cat: string, monthIndex: number) => void;
}

export default function MonthFocus({
  signals,
  current,
  cardSpendingGoal,
  userCategoryCaps,
  onCapsChange,
  onOpenCategoryDrawer,
}: MonthFocusProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const step = SITUATION_STEPS[signals.situation];

  // What changed text
  let whatChangedText = "";
  if (current === 0) {
    whatChangedText = "Primeiro mês da simulação — sem mês anterior para comparar.";
  } else {
    const prevMonth = months[current - 1];
    const deltaPct = signals.prev
      ? Math.round(((signals.total - signals.prev) / signals.prev) * 100)
      : 0;
    const curT = getCategoryTotals(current);
    const prevT = getCategoryTotals(current - 1);
    const movers = Object.keys(curT)
      .map((k) => {
        const v = curT[k];
        const p = prevT[k] || 0;
        const ch = p > 0 ? Math.round(((v - p) / p) * 100) : v > 0 ? 100 : 0;
        return { k, v, ch, increase: v - p };
      })
      .filter((x) => x.increase > 0)
      .sort((a, b) => b.increase - a.increase)
      .slice(0, 2);
    const head = `Vs ${prevMonth}: fatura ${deltaPct >= 0 ? "+" : ""}${deltaPct}% (${formatBRL(signals.total)}).`;
    const tail = movers.length
      ? ` Destaques: ${movers.map((d) => `${d.k} +${d.ch}%`).join(", ")}.`
      : "";
    whatChangedText = head + tail;
  }

  // Status pill text/subtitle
  let title = "";
  let subtitle = "";
  if (signals.situation === 5) {
    title = "Prioridade: ajustar a fatura.";
    subtitle =
      signals.forecast < 0
        ? `${formatBRL(Math.abs(signals.forecast))} acima da meta · ${signals.budgetUsage}% da meta usada.`
        : `No limite da meta · ${signals.budgetUsage}% usado.`;
  } else if (signals.situation === 4) {
    title = "Pouco espaço até o teto da meta.";
    subtitle = `${signals.budgetUsage}% da meta usada · sobram ${formatBRL(signals.forecast)}.`;
  } else if (signals.situation === 3) {
    title = "Vale acompanhar de perto.";
    subtitle = `${signals.budgetUsage}% da meta usada · sobram ${formatBRL(signals.forecast)}.`;
  } else if (signals.situation === 2) {
    title = "Fatura alinhada ao combinado.";
    subtitle = `${signals.budgetUsage}% da meta usada · sobram ${formatBRL(signals.forecast)}.`;
  } else {
    title = "Boa folga em relação à meta.";
    subtitle = `${signals.budgetUsage}% da meta usada · sobram ${formatBRL(signals.forecast)}.`;
  }

  if (current > 0 && signals.prev != null) {
    const d = signals.invoiceDelta;
    const absD = formatBRL(Math.abs(d));
    if (d > 0) subtitle += ` Fatura ${absD} maior que ${months[current - 1]}.`;
    else if (d < 0) subtitle += ` Fatura ${absD} menor que ${months[current - 1]}.`;
  }

  if (signals.anyCapOver) {
    const worst = signals.overCaps.find((x) => x.pct >= 100);
    if (worst) subtitle += ` ${worst.name} passou da meta por categoria.`;
  }

  // Score tip
  let scoreTip = "";
  if (signals.situation >= 4) {
    scoreTip = "Para subir: reduza gastos antes do fechamento da fatura.";
  } else if (signals.situation === 3) {
    scoreTip = "Para subir: fique abaixo de 70% da meta até o fechamento.";
  } else {
    scoreTip = "Bom ritmo — mantenha o gasto abaixo da meta até o fechamento.";
  }

  // Focus summary strip
  const top3cats = Object.entries(getCategoryTotals(current))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k]) => k);
  const catsLabel = top3cats.length ? top3cats.join(" · ") : "—";

  // Mobile home priority - top categories
  const topMobileCats = Object.entries(getCategoryTotals(current))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return (
    <div
      className={`card month-focus${mobileExpanded ? " is-expanded" : ""}`}
      id="month-focus-card"
    >
      {/* Mobile priority section */}
      <div className="mobile-home-priority" id="mobile-home-priority" aria-live="polite">
        <span className="mhp-kicker" id="mhp-month-kicker">
          Fatura · {formatMonthYearPeriod(current)}
        </span>
        <strong className="mhp-total" id="mhp-total-value">
          {formatBRL(signals.total)}
        </strong>
        <span className="mhp-meta-label">Uso da sua meta</span>
        <strong className="mhp-meta-pct" id="mhp-meta-pct">
          <span id="mhp-meta-pct-value">{signals.budgetUsage}%</span>
          <small> da meta</small>
        </strong>
        <div className="mhp-meta-bar" aria-hidden="true">
          <span id="mhp-meta-bar-fill" style={{ width: `${signals.budgetPctBar}%` }} />
        </div>
        <span className="mhp-cats-label" style={{ marginTop: "14px" }}>
          Onde mais gastou
        </span>
        <div className="mhp-cats-row" id="mhp-cats-row">
          {topMobileCats.length === 0 ? (
            <span style={{ color: "var(--muted)", fontSize: "13px" }}>
              Sem categorias neste mês.
            </span>
          ) : (
            topMobileCats.map(([cat, val]) => (
              <button
                key={cat}
                type="button"
                className="mhp-cat-chip"
                onClick={() => onOpenCategoryDrawer(cat, current)}
              >
                <span
                  className="mhp-dot"
                  style={{ background: getCategoryColor(cat, categoryColors) }}
                />
                <span>
                  {cat} · {formatBRL(val)}
                </span>
              </button>
            ))
          )}
        </div>
        <div className="mhp-score-compact">
          <div className="mhp-score-row">
            <span className="mhp-score-val" id="mhp-score-val">
              {signals.score}
            </span>
            <span className="mhp-score-sep" aria-hidden="true">
              ·
            </span>
            <span className="mhp-score-label" id="mhp-score-label">
              {step?.scoreLine ?? "—"}
            </span>
          </div>
          <p className="mhp-score-expl">
            Resumo automático: junta sua meta mensal, quanto da fatura já consumiu e o uso do limite
            do cartão. Não é recomendação financeira.
          </p>
        </div>
      </div>

      <button
        type="button"
        className="link-btn mf-toggle-mobile"
        id="mf-toggle-mobile"
        aria-expanded={mobileExpanded}
        onClick={() => setMobileExpanded(!mobileExpanded)}
      >
        {mobileExpanded ? "Ocultar detalhes da fatura" : "Ver detalhes da fatura ↓"}
      </button>

      <div className="mf-collapse-target" id="mf-collapse-target">
        {/* Focus header */}
        <div className="focus-header">
          <div>
            <h2 id="month-health-title">{title}</h2>
            <p id="month-health-subtitle">{subtitle}</p>
          </div>
          <span className={`status-pill ${step?.pillClass}`} id="month-health-pill">
            {step?.label}
          </span>
        </div>

        {/* What changed */}
        <div className="what-changed" id="what-changed" aria-live="polite">
          <p className="what-changed-inner">{whatChangedText}</p>
        </div>

        {/* Focus summary strip */}
        <div
          className="focus-summary-strip"
          id="focus-summary-strip"
          aria-label="Resumo rápido do mês"
        >
          <div className="focus-strip-item">
            <small>Total da fatura</small>
            <strong>{formatBRL(signals.total)}</strong>
            <span className="focus-strip-sub">{formatMonthYearPeriod(current)}</span>
          </div>
          <div className="focus-strip-item">
            <small>Meta do cartão</small>
            <strong>{signals.budgetUsage}%</strong>
            <span className="focus-strip-sub">do valor que você definiu</span>
          </div>
          <div className="focus-strip-item">
            <small>Limite do cartão</small>
            <strong>{signals.limitPct}%</strong>
            <span className="focus-strip-sub">do limite total</span>
          </div>
          <div className="focus-strip-item focus-strip-wide">
            <small>Principais categorias</small>
            <strong title={top3cats.join(", ")}>{catsLabel}</strong>
            <span className="focus-strip-sub">maior peso no mês</span>
          </div>
        </div>

        {/* Meta bar */}
        <div className="focus-meta-one">
          <div className="meta-bar-wrap">
            <div className="focus-meta-line">
              <span>
                Meta <strong id="focus-meta-value">{formatBRL(cardSpendingGoal)}</strong>
              </span>
              <span id="focus-meta-pct">· {signals.budgetUsage}% usado</span>
              <span id="focus-meta-saldo">
                ·{" "}
                {signals.forecast >= 0
                  ? `sobra ${formatBRL(signals.forecast)}`
                  : `passou ${formatBRL(Math.abs(signals.forecast))}`}
              </span>
            </div>
            <div className="meta-bar">
              <span id="meta-bar-fill" style={{ width: `${signals.budgetPctBar}%` }} />
            </div>
          </div>
        </div>

        {/* Category budget */}
        <CategoryBudget
          userCategoryCaps={userCategoryCaps}
          onCapsChange={onCapsChange}
          signals={signals}
        />

        {/* Focus actions */}
        <div className="focus-actions">
          <button
            className="chip-btn"
            id="chip-reduce-cat"
            onClick={() => {
              const top = Object.entries(getCategoryTotals(current)).sort(
                (a, b) => b[1] - a[1]
              )[0];
              if (top) onOpenCategoryDrawer(top[0], current);
            }}
          >
            Ver categoria que mais pesa
          </button>
          <button className="chip-btn" id="chip-alert">
            Lembrete de vencimento
          </button>
        </div>

        {/* Score box */}
        <div className="score-box" role="group" aria-labelledby="score-status">
          <ScoreRing score={signals.score} situation={signals.situation} />
          <div className="score-meta">
            <span className="score-meta-kicker">Pontuação do mês</span>
            <strong id="score-status">{step?.scoreLine ?? "—"}</strong>
            <p id="score-reason">
              Leva em conta meta ({signals.budgetUsage}% usado), limite ({signals.limitPct}%) e
              ritmo da fatura. Selo: {step?.label}.
            </p>
            <div className="score-legend">
              <div className="score-legend-item">
                <div className="score-legend-dot" style={{ background: "#5eead4" }} />
                Bom (60–100)
              </div>
              <div className="score-legend-item">
                <div className="score-legend-dot" style={{ background: "#fcd34d" }} />
                Atenção (30–59)
              </div>
              <div className="score-legend-item">
                <div className="score-legend-dot" style={{ background: "#fb7185" }} />
                Crítico (0–29)
              </div>
            </div>
            <p className="score-explainer">
              Calculado com base em: % da meta usada, % do limite do cartão e variação vs mês
              anterior.
            </p>
            <p className="score-tip" id="score-tip-line">
              {scoreTip}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
