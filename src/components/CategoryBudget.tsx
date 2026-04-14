import type { MonthSignals } from "../data/types";
import { categoryColors } from "../data/mockData";
import { formatBRL, formatGoalInputDisplay, parseGoalInputValue } from "../utils/formatters";
import { getCategoryColor } from "../utils/signals";

interface CategoryBudgetProps {
  userCategoryCaps: Record<string, number>;
  onCapsChange: (caps: Record<string, number>) => void;
  signals: MonthSignals;
}

export default function CategoryBudget({
  userCategoryCaps,
  onCapsChange,
  signals,
}: CategoryBudgetProps) {
  const hasAnyCap = Object.keys(userCategoryCaps).some((k) => userCategoryCaps[k] > 0);
  const count = Object.keys(userCategoryCaps).filter((k) => userCategoryCaps[k] > 0).length;

  const badgeStyle = count > 0
    ? { background: "rgba(61, 232, 255, 0.12)", borderColor: "rgba(61, 232, 255, 0.35)", color: "var(--brand-2)" }
    : { background: "rgba(255,255,255,0.06)", borderColor: "var(--line)", color: "var(--muted)" };

  const badgeText = count === 0 ? "Nenhuma configurada" : `${count} configurada${count > 1 ? "s" : ""}`;

  function applyCap(cat: string, inputValue: string) {
    const raw = parseGoalInputValue(inputValue);
    const newCaps = { ...userCategoryCaps };
    if (!Number.isFinite(raw) || raw <= 0) {
      delete newCaps[cat];
    } else {
      newCaps[cat] = Math.min(500000, Math.max(1, raw));
    }
    onCapsChange(newCaps);
  }

  return (
    <div className="cat-budget-section" id="cat-budget-section">
      <div id="cat-budget-bars-wrap">
        {!hasAnyCap ? (
          <small className="cat-budget-empty">
            Nenhuma meta por categoria definida. Use "Definir metas por categoria" abaixo só nas
            categorias que quiser acompanhar.
          </small>
        ) : signals.overCaps.length === 0 ? (
          <small className="cat-budget-empty">
            Você definiu metas, mas não há gasto neste mês nas categorias com teto — ou os valores
            ainda não entraram na fatura.
          </small>
        ) : (
          <>
            <small>
              Metas por categoria ·{" "}
              {signals.anyCapOver
                ? "atenção ao teto"
                : signals.anyCapWarn
                ? "algumas perto do limite"
                : "acompanhamento ativo"}
            </small>
            {signals.overCaps.slice(0, 8).map((r) => {
              const w = Math.min(100, r.pct);
              const cls = r.pct >= 90 ? "warn" : "ok";
              const spanStyle =
                cls === "warn"
                  ? { width: `${w}%` }
                  : { width: `${w}%`, background: getCategoryColor(r.name, categoryColors) };
              return (
                <div key={r.name} className={`cat-budget-row ${cls}`}>
                  <div className="cb-head">
                    <strong>{r.name}</strong>
                    <span>
                      {formatBRL(r.spent)} / {formatBRL(r.cap)} ({r.pct}%)
                    </span>
                  </div>
                  <div className="cat-budget-bar">
                    <span style={spanStyle} />
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      <details className="cat-cap-details" id="cat-cap-details">
        <summary className="cat-cap-summary">
          <div className="cat-cap-summary-inner">
            <span className="cat-cap-summary-title">Metas por categoria</span>
            <span className="cat-cap-badge" id="cat-cap-badge" style={badgeStyle}>
              {badgeText}
            </span>
          </div>
          <span className="cat-cap-summary-caret" aria-hidden="true">
            ▾
          </span>
        </summary>
        <p className="cat-cap-hint">
          Deixe em branco as categorias que não quiser acompanhar. Só aparecem barras de progresso
          nas que tiverem valor.
        </p>
        <div id="cat-cap-inputs-root" className="cat-cap-grid">
          {Object.keys(categoryColors)
            .sort()
            .map((cat) => {
              const id = `cap-input-${cat.replace(/\s+/g, "-")}`;
              const currentVal = userCategoryCaps[cat];
              return (
                <div key={cat} className="cat-cap-input-row">
                  <label className="cat-cap-label" htmlFor={id}>
                    {cat}
                  </label>
                  <div className="goal-input-row">
                    <span className="goal-prefix">R$</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      className="goal-input cat-cap-input"
                      id={id}
                      data-category={cat}
                      placeholder="—"
                      autoComplete="off"
                      defaultValue={
                        currentVal && currentVal > 0
                          ? formatGoalInputDisplay(currentVal)
                          : ""
                      }
                      onBlur={(e) => applyCap(cat, e.currentTarget.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          e.currentTarget.blur();
                        }
                      }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </details>
    </div>
  );
}
