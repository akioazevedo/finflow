import { useRef } from "react";
import { months } from "../data/mockData";
import { formatBRL, formatMonthYearPeriod, formatGoalInputDisplay, parseGoalInputValue } from "../utils/formatters";
import { getMonthTotal } from "../utils/signals";

interface TopbarProps {
  current: number;
  cardSpendingGoal: number;
  onGoalChange: (value: number) => void;
  onMonthChange: (index: number) => void;
  onOpenMetaSheet: () => void;
  onOpenNavMenu: () => void;
}

export default function Topbar({
  current,
  cardSpendingGoal,
  onGoalChange,
  onMonthChange,
  onOpenMetaSheet,
  onOpenNavMenu,
}: TopbarProps) {
  const goalInputRef = useRef<HTMLInputElement>(null);

  const total = getMonthTotal(current);

  function applyGoal() {
    const el = goalInputRef.current;
    if (!el) return;
    let v = parseGoalInputValue(el.value);
    if (!Number.isFinite(v)) v = cardSpendingGoal;
    v = Math.min(500000, Math.max(500, v));
    onGoalChange(v);
    el.value = formatGoalInputDisplay(v);
  }

  return (
    <>
      <header className="app-mobile-header">
        <button
          type="button"
          className="nav-menu-toggle"
          id="nav-menu-toggle"
          aria-label="Abrir menu"
          aria-expanded="false"
          aria-controls="app-sidebar"
          onClick={onOpenNavMenu}
        >
          ☰
        </button>
        <span className="app-mobile-title">FinFlow</span>
      </header>

      <div className="topbar">
        <div className="title">
          <div className="topbar-identity">
            <span className="topbar-brand">Minhas finanças</span>
            <span className="topbar-sep" aria-hidden="true">·</span>
            <span className="topbar-month" id="topbar-month-label">
              {formatMonthYearPeriod(current)}
            </span>
          </div>
          <div className="topbar-total-wrap">
            <span className="topbar-total-value" id="topbar-total-value">
              {formatBRL(total)}
            </span>
            <span className="topbar-total-label">gasto este mês</span>
          </div>
        </div>

        <div className="top-controls">
          <div className="months" id="months">
            {months.map((m, i) => (
              <button
                key={m}
                type="button"
                className={i === current ? "active" : ""}
                onClick={() => onMonthChange(i)}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="goal-wrap">
            <label className="goal-label" htmlFor="card-goal-input">
              Meta mensal (fatura)
            </label>
            <div className="goal-input-row">
              <span className="goal-prefix">R$</span>
              <input
                key={cardSpendingGoal}
                id="card-goal-input"
                ref={goalInputRef}
                className="goal-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-describedby="card-goal-hint"
                title="Valor alvo da fatura do cartão por mês"
                defaultValue={formatGoalInputDisplay(cardSpendingGoal)}
                onBlur={applyGoal}
                onChange={() => {/* controlled via ref */}}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    goalInputRef.current?.blur();
                  }
                }}
              />
            </div>
            <div className="goal-row-foot">
              <span id="card-goal-hint" className="goal-hint">
                Usada no gráfico e na pontuação.
              </span>
              <button
                type="button"
                className="link-btn goal-choose-again"
                id="open-meta-sheet"
                onClick={onOpenMetaSheet}
              >
                Escolher de novo
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
