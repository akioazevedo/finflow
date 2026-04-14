interface SidebarProps {
  activeView: "inicio" | "futuro";
  onViewChange: (view: "inicio" | "futuro") => void;
  isOpen: boolean;
  onClose: () => void;
  onOpenProModal: () => void;
  onOpenAiReview: () => void;
}

export default function Sidebar({
  activeView,
  onViewChange,
  isOpen,
  onClose,
  onOpenProModal,
  onOpenAiReview,
}: SidebarProps) {
  return (
    <>
      <div
        className={`nav-backdrop${isOpen ? " is-open" : ""}`}
        id="nav-backdrop"
        aria-hidden={!isOpen}
        onClick={onClose}
      />
      <aside className={`sidebar${isOpen ? " nav-open" : ""}`} id="app-sidebar">
        <div className="logo">FinFlow</div>
        <nav className="menu">
          <button
            type="button"
            className={activeView === "inicio" ? "active" : ""}
            data-app-view="inicio"
            onClick={() => onViewChange("inicio")}
          >
            Início
          </button>
          <button
            type="button"
            className={activeView === "futuro" ? "active" : ""}
            data-app-view="futuro"
            onClick={() => onViewChange("futuro")}
          >
            Futuro
          </button>
          <button type="button" className="coming-soon" disabled>Orçamento</button>
          <button type="button" className="coming-soon" disabled>Transações</button>
          <button type="button" className="coming-soon" disabled>Investimentos</button>
          <button type="button" className="coming-soon" disabled>Metas</button>
          <button
            type="button"
            id="menu-ai-review"
            onClick={onOpenAiReview}
          >
            Revisão pela IA
          </button>
          <button type="button" className="coming-soon" disabled id="menu-settings">
            Configurações
          </button>
        </nav>

        <div className="plan-box">
          <strong>Plano Pro</strong>
          <p>IA real, previsão de caixa e Open Finance.</p>
          <button
            type="button"
            className="chip-btn"
            id="open-pro-modal"
            style={{ width: "100%", marginTop: "10px", justifyContent: "center", fontSize: "12px" }}
            onClick={onOpenProModal}
          >
            Quero acesso antecipado
          </button>
        </div>
      </aside>
    </>
  );
}
