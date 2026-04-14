import { useState, useEffect } from "react";
import { formatBRL } from "../utils/formatters";

const STORAGE_KEY = "finflow-networth";

interface NetWorthData {
  saldo: number;
  investimentos: number;
  dividas: number;
}

function loadData(): NetWorthData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { saldo: 0, investimentos: 0, dividas: 0 };
    return JSON.parse(raw);
  } catch {
    return { saldo: 0, investimentos: 0, dividas: 0 };
  }
}

function saveData(data: NetWorthData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export default function NetWorth() {
  const [data, setData] = useState<NetWorthData>(loadData);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<NetWorthData>(data);

  useEffect(() => {
    saveData(data);
  }, [data]);

  const patrimonio = data.saldo + data.investimentos - data.dividas;
  const isPositive = patrimonio >= 0;

  function handleSave() {
    setData(draft);
    setEditing(false);
  }

  function handleCancel() {
    setDraft(data);
    setEditing(false);
  }

  return (
    <div className="card net-worth-card">
      <div className="net-worth-header">
        <div>
          <span className="section-label">Patrimônio líquido</span>
          <div
            className="net-worth-total"
            style={{ color: isPositive ? "var(--ok)" : "var(--warn)" }}
          >
            {formatBRL(patrimonio)}
          </div>
        </div>
        {!editing && (
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setDraft(data);
              setEditing(true);
            }}
          >
            Editar
          </button>
        )}
      </div>

      {!editing ? (
        <div className="net-worth-rows">
          <div className="net-worth-row">
            <span>Saldo em conta</span>
            <strong>{formatBRL(data.saldo)}</strong>
          </div>
          <div className="net-worth-row">
            <span>Investimentos</span>
            <strong>{formatBRL(data.investimentos)}</strong>
          </div>
          <div className="net-worth-row net-worth-row--negative">
            <span>Dívidas</span>
            <strong>− {formatBRL(data.dividas)}</strong>
          </div>
        </div>
      ) : (
        <div className="net-worth-form">
          {(["saldo", "investimentos", "dividas"] as const).map((field) => (
            <div key={field} className="net-worth-field">
              <label className="goal-label" htmlFor={`nw-${field}`}>
                {field === "saldo"
                  ? "Saldo em conta"
                  : field === "investimentos"
                  ? "Investimentos"
                  : "Dívidas"}
              </label>
              <div className="goal-input-row">
                <span className="goal-prefix">R$</span>
                <input
                  id={`nw-${field}`}
                  className="goal-input"
                  type="text"
                  inputMode="numeric"
                  defaultValue={draft[field]}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value.replace(/\D/g, "")) || 0;
                    setDraft((prev) => ({ ...prev, [field]: v }));
                  }}
                />
              </div>
            </div>
          ))}
          <div className="net-worth-form-actions">
            <button type="button" className="chip-btn" onClick={handleSave}>
              Salvar
            </button>
            <button type="button" className="link-btn" onClick={handleCancel}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
