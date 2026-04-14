import { useState } from "react";

interface ProModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ProModal({ open, onClose }: ProModalProps) {
  const [email, setEmail] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  function handleConfirm() {
    if (!email || !email.includes("@")) {
      setError("Por favor insira um email válido.");
      return;
    }
    setError("");
    setConfirmed(true);
  }

  function handleClose() {
    onClose();
  }

  if (!open) return null;

  return (
    <div
      id="pro-modal-backdrop"
      style={{
        display: "flex",
        position: "fixed",
        inset: 0,
        zIndex: 400,
        background: "rgba(2,8,20,0.82)",
        backdropFilter: "blur(8px)",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        style={{
          width: "min(380px,100%)",
          background: "linear-gradient(165deg,rgba(20,42,88,0.97),rgba(8,18,42,0.99))",
          border: "1px solid rgba(91,157,255,0.35)",
          borderRadius: "20px",
          padding: "24px 20px",
        }}
      >
        <h2 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "6px" }}>
          Acesso antecipado ao Pro
        </h2>
        <p
          style={{
            color: "var(--muted)",
            fontSize: "13px",
            lineHeight: 1.5,
            marginBottom: "16px",
          }}
        >
          Deixe seu email e avisamos quando o Plano Pro — com IA real, alertas inteligentes e visão
          unificada de contas — estiver disponível.
        </p>
        <input
          type="email"
          id="pro-email-input"
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: "10px",
            border: "1px solid var(--line)",
            background: "rgba(0,0,0,0.25)",
            color: "var(--text)",
            fontSize: "14px",
            fontFamily: "inherit",
            marginBottom: "10px",
          }}
        />
        {error && (
          <div
            id="pro-modal-msg"
            style={{ fontSize: "13px", color: "var(--warn)", marginBottom: "10px" }}
          >
            {error}
          </div>
        )}
        {confirmed && (
          <div
            id="pro-modal-msg"
            style={{ fontSize: "13px", color: "var(--brand-2)", marginBottom: "10px" }}
          >
            Ótimo! Você está na lista. Vamos avisar em breve.
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <button
            type="button"
            id="pro-modal-confirm"
            className="chip-btn"
            style={{ width: "100%", justifyContent: "center", minHeight: "44px" }}
            onClick={handleConfirm}
            disabled={confirmed}
          >
            {confirmed ? "Na lista ✓" : "Entrar na lista"}
          </button>
          <button
            type="button"
            id="pro-modal-close"
            className="chip-btn"
            style={{
              width: "100%",
              justifyContent: "center",
              minHeight: "44px",
              background: "transparent",
              borderColor: "var(--line)",
              color: "var(--muted)",
            }}
            onClick={handleClose}
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
