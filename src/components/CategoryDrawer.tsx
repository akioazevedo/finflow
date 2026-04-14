import { useState } from "react";
import type { Transaction } from "../data/types";
import { txByMonth, months } from "../data/mockData";
import { formatBRL } from "../utils/formatters";

export interface CategoryDrawerState {
  category: string | null;
  monthIndex: number | null;
  allRows: Transaction[];
  open: boolean;
}

interface CategoryDrawerProps {
  state: CategoryDrawerState;
  onClose: () => void;
  onTxClick: (tx: Transaction) => void;
}

export function useCategoryDrawer() {
  const [catDrawer, setCatDrawer] = useState<CategoryDrawerState>({
    category: null,
    monthIndex: null,
    allRows: [],
    open: false,
  });

  function openCategoryDrawer(cat: string, mi: number) {
    const allRows = txByMonth[mi].filter((tx) => tx[1] !== "Fechamento" && tx[1] === cat);
    setCatDrawer({ category: cat, monthIndex: mi, allRows, open: true });
  }

  function closeCategoryDrawer() {
    setCatDrawer((prev) => ({ ...prev, open: false }));
  }

  return { catDrawer, openCategoryDrawer, closeCategoryDrawer };
}

export default function CategoryDrawer({ state, onClose, onTxClick }: CategoryDrawerProps) {
  const [catSearch, setCatSearch] = useState("");
  const [catOwnerFilter, setCatOwnerFilter] = useState("Todos");

  const catDrawerRows = (state.allRows || []).filter((tx) => {
    const o = tx[4] || "Titular";
    if (catOwnerFilter !== "Todos" && o !== catOwnerFilter) return false;
    if (catSearch && !String(tx[0]).toLowerCase().includes(catSearch.toLowerCase())) return false;
    return true;
  });

  const catOwners = [
    "Todos",
    ...Array.from(new Set((state.allRows || []).map((tx) => tx[4] || "Titular"))),
  ];

  const totalCat = (state.allRows || []).reduce((s, tx) => s + tx[2], 0);

  return (
    <>
      <div
        className={`drawer-backdrop${state.open ? " open" : ""}`}
        id="cat-drawer-backdrop"
        onClick={onClose}
      />
      <aside className={`drawer${state.open ? " open" : ""}`} id="cat-drawer">
        <div className="drawer-header">
          <h3 id="cat-drawer-title">{state.category || "Categoria"}</h3>
          <button className="link-btn" id="close-cat-drawer" onClick={onClose}>
            Fechar
          </button>
        </div>
        <p
          style={{ color: "var(--muted)", fontSize: "12px", marginBottom: "10px" }}
          id="cat-drawer-sub"
        >
          {state.category && state.monthIndex != null
            ? `${months[state.monthIndex]} · ${state.allRows.length} lançamento(s) · total ${formatBRL(totalCat)}`
            : ""}
        </p>
        <div className="cat-drawer-tools" id="cat-drawer-tools">
          <input
            type="search"
            id="cat-drawer-search"
            placeholder="Buscar por nome do estabelecimento..."
            autoComplete="off"
            aria-label="Buscar estabelecimento"
            value={catSearch}
            onChange={(e) => setCatSearch(e.target.value)}
          />
          <select
            id="cat-drawer-owner"
            className="control-select"
            aria-label="Titular ou cartão adicional"
            value={catOwnerFilter}
            onChange={(e) => setCatOwnerFilter(e.target.value)}
          >
            {catOwners.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
        <div className="tx-list" id="cat-drawer-list">
          {!catDrawerRows.length ? (
            <div className="tip">
              {state.allRows.length === 0
                ? "Nenhum lançamento nesta categoria."
                : "Nenhum lançamento com esse filtro. Tente outro nome ou portador."}
            </div>
          ) : (
            catDrawerRows.slice(0, 40).map((tx, idx) => (
              <div
                key={idx}
                className="tx"
                onClick={() => {
                  onClose();
                  onTxClick(tx);
                }}
              >
                <div>
                  <strong>{tx[0]}</strong>
                  <p>
                    {tx[3]} · {tx[4] || "Titular"}
                  </p>
                </div>
                <strong>{formatBRL(tx[2])}</strong>
              </div>
            ))
          )}
          {catDrawerRows.length > 40 && (
            <p style={{ color: "var(--muted)", fontSize: "12px", marginTop: "8px" }}>
              Mais {catDrawerRows.length - 40} lançamentos: aperte a busca ou abra Transações na
              lista principal.
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
