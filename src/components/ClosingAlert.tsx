import type { MonthSignals } from "../data/types";
import { billingConfig } from "../data/mockData";
import { formatBRL } from "../utils/formatters";

interface ClosingAlertProps {
  signals: MonthSignals;
  current: number;
}

export default function ClosingAlert({ signals, current }: ClosingAlertProps) {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentDay = today.getDate();

  const isCurrentMonth = currentMonth === new Date(2026, current, 1).getMonth();
  const daysToClosing = billingConfig.closingDay - currentDay;

  if (!isCurrentMonth || daysToClosing > 5 || daysToClosing < 0) return null;

  const urgency = daysToClosing <= 1 ? "critical" : daysToClosing <= 3 ? "warn" : "info";

  const message =
    daysToClosing === 0
      ? `Fatura fecha hoje — você usou ${signals.budgetUsage}% da meta (${formatBRL(signals.total)}).`
      : daysToClosing === 1
      ? `Fatura fecha amanhã — você usou ${signals.budgetUsage}% da meta (${formatBRL(signals.total)}).`
      : `Fatura fecha em ${daysToClosing} dias — você usou ${signals.budgetUsage}% da meta (${formatBRL(signals.total)}).`;

  const colorMap = {
    critical: { bg: "rgba(251,113,133,0.1)", border: "rgba(251,113,133,0.4)", color: "#fecdd3" },
    warn: { bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.4)", color: "#fde68a" },
    info: { bg: "rgba(91,157,255,0.08)", border: "rgba(91,157,255,0.3)", color: "#bfdbfe" },
  };

  const c = colorMap[urgency];

  return (
    <div
      className="closing-alert"
      style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.color }}
      role="alert"
    >
      <span className="closing-alert-icon">⏰</span>
      <span>{message}</span>
    </div>
  );
}
