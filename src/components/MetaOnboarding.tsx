import { useState } from "react";
import { META_PRESETS, DEFAULT_CARD_SPENDING_GOAL } from "../data/mockData";
import { formatBRL, formatGoalInputDisplay, parseGoalInputValue } from "../utils/formatters";

interface MetaOnboardingProps {
  open: boolean;
  isEdit: boolean;
  currentGoal: number;
  onConfirm: (value: number) => void;
  onCancel: () => void;
}

export default function MetaOnboarding({
  open,
  isEdit,
  currentGoal,
  onConfirm,
  onCancel,
}: MetaOnboardingProps) {
  const [selectedPreset, setSelectedPreset] = useState<number | null>(
    META_PRESETS.includes(currentGoal) ? currentGoal : null
  );
  const [inputValue, setInputValue] = useState(formatGoalInputDisplay(currentGoal));

  if (!open) return null;

  function handlePreset(pv: number) {
    setSelectedPreset(pv);
    setInputValue(formatGoalInputDisplay(pv));
  }

  function handleInputChange(val: string) {
    setInputValue(val);
    const n = parseGoalInputValue(val);
    setSelectedPreset(Number.isFinite(n) && META_PRESETS.includes(n) ? n : null);
  }

  function handleConfirm() {
    let v =
      selectedPreset != null ? selectedPreset : parseGoalInputValue(inputValue);
    if (!Number.isFinite(v)) v = DEFAULT_CARD_SPENDING_GOAL;
    v = Math.min(500000, Math.max(500, v));
    onConfirm(v);
  }

  return (
    <div
      className="meta-onboarding"
      id="meta-onboarding"
      role="dialog"
      aria-modal="true"
      aria-labelledby="meta-onboarding-title"
    >
      <div className="meta-onboarding-card">
        <h2 id="meta-onboarding-title">Meta mensal no cartão</h2>
        <p className="meta-onb-lead">
          Escolha quanto quer gastar por mês (valor alvo da fatura). Você pode mudar depois.
        </p>
        <div
          className="meta-preset-row"
          id="meta-preset-row"
          role="group"
          aria-label="Valores sugeridos"
        >
          {META_PRESETS.map((pv) => (
            <button
              key={pv}
              type="button"
              className={`meta-preset-btn${selectedPreset === pv ? " is-selected" : ""}`}
              data-value={String(pv)}
              onClick={() => handlePreset(pv)}
            >
              {formatBRL(pv)}
            </button>
          ))}
        </div>
        <label className="goal-label" htmlFor="meta-onb-input" style={{ marginTop: "4px" }}>
          Outro valor
        </label>
        <div className="goal-input-row" style={{ marginTop: "6px" }}>
          <span className="goal-prefix">R$</span>
          <input
            id="meta-onb-input"
            className="goal-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-describedby="meta-onb-hint"
            value={inputValue}
            onChange={(e) => handleInputChange(e.target.value)}
          />
        </div>
        <span
          id="meta-onb-hint"
          className="goal-hint"
          style={{ display: "block", marginTop: "8px" }}
        >
          Fica salvo só neste aparelho.
        </span>
        <div className="meta-onb-actions">
          <button type="button" className="chip-btn" id="meta-onb-confirm" onClick={handleConfirm}>
            Confirmar meta
          </button>
          {isEdit && (
            <button
              type="button"
              className="chip-btn meta-onb-cancel"
              id="meta-onb-cancel"
              onClick={onCancel}
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
