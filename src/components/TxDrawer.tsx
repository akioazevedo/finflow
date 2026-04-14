import type { Transaction } from "../data/types";
import { aiReviewByMonth } from "../data/mockData";
import { formatBRL } from "../utils/formatters";

interface TxDrawerProps {
  tx: Transaction | null;
  open: boolean;
  onClose: () => void;
  current: number;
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

export default function TxDrawer({ tx, open, onClose, current }: TxDrawerProps) {
  const meta = tx ? txMeta(tx, current) : null;

  return (
    <>
      <div
        className={`drawer-backdrop${open ? " open" : ""}`}
        id="tx-drawer-backdrop"
        onClick={onClose}
      />
      <aside className={`drawer${open ? " open" : ""}`} id="tx-drawer">
        <div className="drawer-header">
          <h3>Detalhe da transação</h3>
          <button className="link-btn" id="close-tx-drawer" onClick={onClose}>
            Fechar
          </button>
        </div>
        <div className="drawer-grid">
          <div className="drawer-item">
            <small>Estabelecimento</small>
            <strong id="drawer-merchant">{tx?.[0] || "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Valor</small>
            <strong id="drawer-amount">{tx ? formatBRL(tx[2]) : "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Cartão</small>
            <strong id="drawer-card">{meta?.card || "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Onde / como</small>
            <strong id="drawer-location">{meta?.location || "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Parcela</small>
            <strong id="drawer-installment">{meta?.parcel || "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Categoria atual</small>
            <strong id="drawer-category">{tx?.[1] || "-"}</strong>
          </div>
          <div className="drawer-item">
            <small>Categoria sugerida pela IA</small>
            <strong id="drawer-suggestion">{meta?.suggested || "-"}</strong>
          </div>
        </div>
      </aside>
    </>
  );
}
