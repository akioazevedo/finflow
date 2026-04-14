import { useState } from "react";
import { aiReviewByMonth } from "../data/mockData";
import { formatBRL } from "../utils/formatters";

const AI_REVIEW_STORAGE_KEY = "finflow-ai-review-resolved";

function loadResolved(): Record<string, boolean> {
  try {
    const o = JSON.parse(localStorage.getItem(AI_REVIEW_STORAGE_KEY) || "{}");
    return o && typeof o === "object" ? o : {};
  } catch {
    return {};
  }
}

function saveResolved(map: Record<string, boolean>) {
  try {
    localStorage.setItem(AI_REVIEW_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function parseOptions(optionsStr: string): string[] {
  const parts = String(optionsStr)
    .split(/\s+ou\s+/i)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length ? parts : [optionsStr];
}

interface AiReviewDrawerProps {
  open: boolean;
  onClose: () => void;
  current: number;
}

export default function AiReviewDrawer({ open, onClose, current }: AiReviewDrawerProps) {
  const [resolved, setResolved] = useState<Record<string, boolean>>(loadResolved);

  const source = aiReviewByMonth[Math.min(current, aiReviewByMonth.length - 1)] || [];
  const pending = source
    .map((item, i) => ({ item, i }))
    .filter(({ i }) => !resolved[`m${current}-i${i}`]);

  function markResolved(key: string) {
    const m = { ...resolved, [key]: true };
    setResolved(m);
    saveResolved(m);
  }

  return (
    <>
      <div
        className={`drawer-backdrop${open ? " open" : ""}`}
        id="ai-review-drawer-backdrop"
        onClick={onClose}
      />
      <aside className={`drawer${open ? " open" : ""}`} id="ai-review-drawer">
        <div className="drawer-header">
          <h3>Revisão pela IA</h3>
          <button type="button" className="link-btn" id="close-ai-review-drawer" onClick={onClose}>
            Fechar
          </button>
        </div>
        <p style={{ color: "var(--muted)", fontSize: "12px", marginBottom: "12px" }}>
          Lançamentos em que a IA não tem certeza da categoria. Confirme aqui; some da lista quando
          estiver tudo certo.
        </p>
        <div className="ai-review-list" id="ai-review-list">
          {!source.length ? (
            <div className="tip">Nenhuma revisão simulada para este mês.</div>
          ) : !pending.length ? (
            <div className="tip">
              Tudo certo — não há categorias incertas pendentes neste mês.
            </div>
          ) : (
            pending.map(({ item, i }) => {
              const reviewKey = `m${current}-i${i}`;
              const opts = parseOptions(item.options);
              return (
                <div key={reviewKey} className="ai-review-item" data-review-key={reviewKey}>
                  <strong>
                    {item.merchant} · {formatBRL(item.amount)}
                  </strong>
                  <p>
                    A IA não tem certeza entre: {item.options}. Escolha a categoria que faz sentido
                    para você.
                  </p>
                  <label className="ai-review-label" htmlFor={`ai-sel-${reviewKey}`}>
                    Categoria desta compra
                  </label>
                  <div className="ai-review-actions">
                    <select
                      id={`ai-sel-${reviewKey}`}
                      className="ai-review-select"
                    >
                      {opts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="chip-btn ai-review-confirm"
                      onClick={() => markResolved(reviewKey)}
                    >
                      Confirmar
                    </button>
                  </div>
                  <small>
                    Confiança da sugestão automática: {item.confidence}% · (protótipo: salvo só
                    neste aparelho)
                  </small>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
