import { useState } from "react";
import type { Transaction } from "../data/types";
import { txByMonth, categoryColors, aiReviewByMonth, billingConfig, months } from "../data/mockData";
import { formatBRL, formatMonthYearPeriod } from "../utils/formatters";
import { getMonthTotal, getCategoryColor } from "../utils/signals";

interface TransactionListProps {
  current: number;
  txFilter: string;
  txOwnerFilter: string;
  showAllTx: boolean;
  setTxFilter: (f: string) => void;
  setTxOwnerFilter: (f: string) => void;
  setShowAllTx: (v: boolean) => void;
}

interface DrawerState {
  tx: Transaction | null;
  open: boolean;
}

function txMeta(tx: Transaction, current: number) {
  const merchant = tx[0];
  const type = tx[3];
  const owner = tx[4] || "Titular";
  const card =
    owner === "Titular"
      ? "Mastercard Black final 5114"
      : owner.includes("Auro")
      ? "Cartão adicional final 5221"
      : "Cartão adicional";
  const location =
    type === "Presencial"
      ? "Uruguaiana/RS"
      : type === "Online"
      ? "Compra online"
      : type === "Exterior"
      ? "Compra internacional"
      : type;
  const parcel =
    (merchant.match(/(\d{2}\/\d{2})/) || [])[1] ||
    (type === "Parcelado" ? "Parcelado (detalhe não informado)" : "À vista");
  const aiHint = (
    aiReviewByMonth[Math.min(current, aiReviewByMonth.length - 1)] || []
  ).find((x) => merchant.toLowerCase().includes(x.merchant.toLowerCase().split(" ")[0]));
  const suggested = aiHint ? aiHint.options : tx[1];
  return { card, location, parcel, suggested };
}

export default function TransactionList({
  current,
  txFilter,
  txOwnerFilter,
  showAllTx,
  setTxFilter,
  setTxOwnerFilter,
  setShowAllTx,
}: TransactionListProps) {
  const [txDrawer, setTxDrawer] = useState<DrawerState>({ tx: null, open: false });

  const monthRows = txByMonth[current].filter((tx) => tx[1] !== "Fechamento");
  const monthTypes = Array.from(new Set(monthRows.map((tx) => tx[3])));
  const filterOptions = ["Todos"].concat(monthTypes);
  const ownerOptions = ["Todos"].concat(
    Array.from(new Set(monthRows.map((tx) => tx[4] || "Titular")))
  );

  const safeFilter = filterOptions.includes(txFilter) ? txFilter : "Todos";
  const safeOwnerFilter = ownerOptions.includes(txOwnerFilter) ? txOwnerFilter : "Todos";

  const filtered = monthRows.filter(
    (tx) =>
      (safeFilter === "Todos" || tx[3] === safeFilter) &&
      (safeOwnerFilter === "Todos" || (tx[4] || "Titular") === safeOwnerFilter)
  );
  const visible = showAllTx ? filtered : filtered.slice(0, 10);
  const inv = getMonthTotal(current);
  const sumLines = filtered.reduce((s, tx) => s + tx[2], 0);
  const diff = inv - sumLines;
  const filt =
    safeFilter !== "Todos" || safeOwnerFilter !== "Todos" ? " (filtro atual)" : "";

  function openTxDrawer(tx: Transaction) {
    setTxDrawer({ tx, open: true });
  }

  function closeTxDrawer() {
    setTxDrawer({ tx: null, open: false });
  }

  const txMeta_ = txDrawer.tx ? txMeta(txDrawer.tx, current) : null;

  return (
    <>
      <details className="card tx-collapsible" style={{ marginTop: "14px" }}>
        <summary className="tx-collapsible-summary">
          <span>Últimas transações</span>
          <span
            style={{ color: "var(--muted)", fontSize: "13px", fontWeight: 500 }}
            id="tx-month-label"
          >
            {formatMonthYearPeriod(current)}
          </span>
        </summary>
        <div className="tx-collapsible-body">
          <div className="tx-owner-filters" id="tx-owner-filters">
            {ownerOptions.map((option) => (
              <button
                key={option}
                className={`filter-btn${safeOwnerFilter === option ? " active" : ""}`}
                onClick={() => {
                  setTxOwnerFilter(option);
                  setShowAllTx(false);
                }}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="tx-filters" id="tx-filters">
            {filterOptions.map((option) => (
              <button
                key={option}
                className={`filter-btn${safeFilter === option ? " active" : ""}`}
                onClick={() => {
                  setTxFilter(option);
                  setShowAllTx(false);
                }}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="tx-list" id="txs">
            {!filtered.length ? (
              <div className="tip">Nenhuma transação com esse filtro em {months[current]}.</div>
            ) : (
              visible.map((tx, idx) => {
                const catColor = getCategoryColor(tx[1], categoryColors);
                return (
                  <div key={idx} className="tx" onClick={() => openTxDrawer(tx)}>
                    <div>
                      <strong>{tx[0]}</strong>
                      <div className="tx-meta">
                        <span
                          className="cat-badge"
                          style={{ "--cat": catColor } as React.CSSProperties}
                        >
                          {tx[1]}
                        </span>
                        <p>
                          {tx[3]} • {tx[4] || "Titular"}
                        </p>
                      </div>
                    </div>
                    <strong>{formatBRL(tx[2])}</strong>
                  </div>
                );
              })
            )}
          </div>
          {filtered.length > 0 && (
            <div className="tx-footer" id="tx-footer">
              <span>
                {showAllTx
                  ? `${filtered.length} transações na lista`
                  : `Mostrando ${Math.min(10, filtered.length)} de ${filtered.length} transações`}
              </span>
              <p className="tx-reconcile">
                {billingConfig.listNote} Soma dos lançamentos{filt}: {formatBRL(sumLines)} · Total
                fechado na fatura: {formatBRL(inv)} · Diferença: {formatBRL(diff)}.
              </p>
              {filtered.length > 10 && (
                <button className="link-btn" onClick={() => setShowAllTx(!showAllTx)}>
                  {showAllTx ? "Ver menos" : "Ver mais"}
                </button>
              )}
            </div>
          )}
        </div>
      </details>

      {/* Transaction detail drawer */}
      <div
        className={`drawer-backdrop${txDrawer.open ? " open" : ""}`}
        id="tx-drawer-backdrop"
        onClick={closeTxDrawer}
      />
      <aside className={`drawer${txDrawer.open ? " open" : ""}`} id="tx-drawer">
        <div className="drawer-header">
          <h3>Detalhe da transação</h3>
          <button className="link-btn" id="close-tx-drawer" onClick={closeTxDrawer}>
            Fechar
          </button>
        </div>
        <div className="drawer-grid">
          <div className="drawer-item">
            <small>Estabelecimento</small>
            <strong id="drawer-merchant">{txDrawer.tx?.[0] || "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Valor</small>
            <strong id="drawer-amount">
              {txDrawer.tx ? formatBRL(txDrawer.tx[2]) : "-"}
            </strong>
          </div>
          <div className="drawer-item">
            <small>Cartão</small>
            <strong id="drawer-card">{txMeta_?.card || "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Onde / como</small>
            <strong id="drawer-location">{txMeta_?.location || "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Parcela</small>
            <strong id="drawer-installment">{txMeta_?.parcel || "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Categoria atual</small>
            <strong id="drawer-category">{txDrawer.tx?.[1] || "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Categoria sugerida pela IA</small>
            <strong id="drawer-suggestion">{txMeta_?.suggested || "-"}</strong>
          </div>
        </div>
      </aside>
    </>
  );
}
