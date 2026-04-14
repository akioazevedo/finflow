import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { months, categoryColors } from "../data/mockData";
import { formatBRL } from "../utils/formatters";
import {
  buildChartEntries,
  getCategoryTotals,
  getCategoryColor,
  categoryMonthDeltaLabel,
} from "../utils/signals";

ChartJS.register(ArcElement, Tooltip, Legend);

interface GastosChartProps {
  current: number;
  chartMode: "current" | "previous";
  onChartModeChange: (mode: "current" | "previous") => void;
  onCategoryClick: (cat: string, monthIndex: number) => void;
}

export default function GastosChart({
  current,
  chartMode,
  onChartModeChange,
  onCategoryClick,
}: GastosChartProps) {
  const chartMonthIdx =
    chartMode === "previous" && current > 0 ? current - 1 : current;
  const { entries, pieTotal, fechamento: fechChart } = buildChartEntries(chartMonthIdx);
  const denomChart = pieTotal > 0 ? pieTotal : 1;

  let chartMonthLabel = "";
  if (chartMode === "previous" && current > 0) {
    chartMonthLabel = `Gráfico: ${months[chartMonthIdx]} · Na lista: % da fatura e variação vs ${months[chartMonthIdx - 1] || "—"}`;
  } else {
    chartMonthLabel = `Gráfico: ${months[current]} · Na lista: % da fatura${chartMonthIdx > 0 ? " e variação vs " + months[chartMonthIdx - 1] : ""}`;
  }

  const labels = entries.map((e) => e[0]);
  const values = entries.map((e) => e[1]);
  const colors = labels.map((cat) => getCategoryColor(cat, categoryColors));

  const hasData = values.length > 0 && values.some((v) => v !== 0);

  const topCategory = Object.entries(getCategoryTotals(current)).sort((a, b) => b[1] - a[1])[0];
  const prevTotals = getCategoryTotals(Math.max(0, current - 1));
  const prevTopValue = topCategory ? prevTotals[topCategory[0]] || 0 : 0;
  const variation =
    topCategory && prevTopValue
      ? Math.round(((topCategory[1] - prevTopValue) / prevTopValue) * 100)
      : 0;
  const direction =
    variation > 0 ? "acima" : variation < 0 ? "abaixo" : "no mesmo patamar";

  let insightHtml = "";
  if (!topCategory) {
    insightHtml = "Sem gasto por categoria neste mês.";
  } else {
    const mt = pieTotal;
    const pctOfFatura = mt > 0 ? Math.round((topCategory[1] / mt) * 100) : 0;
    const prevM = months[Math.max(0, current - 1)];
    const vsPrev =
      prevTopValue > 0
        ? `${variation === 0 ? "igual a" : Math.abs(variation) + "% " + direction} ${prevM}.`
        : current > 0
        ? `Sem gasto em ${topCategory[0]} em ${prevM} para comparar.`
        : "";
    insightHtml = `${months[current]}: <strong>${topCategory[0]}</strong> ${formatBRL(topCategory[1])} (~${pctOfFatura}% da fatura). ${vsPrev}`;
  }

  return (
    <div className="card" id="gastos-card-wrap">
      <div className="section-label">Gastos</div>
      <div className="panel-title">
        <h3>Por categoria</h3>
        <div
          className="chart-toggle"
          id="chart-mode-toggle"
          role="group"
          aria-label="Mês exibido no gráfico"
        >
          <button
            type="button"
            className={chartMode === "current" ? "active" : ""}
            data-mode="current"
            aria-pressed={chartMode === "current"}
            onClick={() => onChartModeChange("current")}
          >
            Mês atual
          </button>
          <button
            type="button"
            className={chartMode === "previous" ? "active" : ""}
            data-mode="previous"
            aria-pressed={chartMode === "previous"}
            disabled={current === 0}
            style={current === 0 ? { opacity: 0.4 } : undefined}
            onClick={() => onChartModeChange("previous")}
          >
            Mês anterior
          </button>
        </div>
      </div>
      <p
        style={{ color: "var(--muted)", fontSize: "12px", margin: "-8px 0 10px" }}
        id="chart-month-label"
      >
        {chartMonthLabel}
      </p>
      <div className="gastos-grid">
        <div id="chart-wrap">
          {hasData ? (
            <Doughnut
              data={{
                labels,
                datasets: [
                  {
                    data: values,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: "#0b1f3f",
                  },
                ],
              }}
              options={{
                maintainAspectRatio: false,
                cutout: "58%",
                onClick: (_evt, elements) => {
                  if (!elements.length) return;
                  const idx = elements[0].index;
                  const cat = labels[idx];
                  onCategoryClick(cat, chartMonthIdx);
                },
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label(context) {
                        const v = context.raw as number;
                        const pct = Math.round((v / denomChart) * 100);
                        const ref = fechChart != null ? "da fatura" : "do mês";
                        return `${context.label}: ${formatBRL(v)} (${pct}% ${ref})`;
                      },
                    },
                  },
                },
              }}
            />
          ) : (
            <canvas id="chart" />
          )}
        </div>
        <div className="category-mini" id="category-mini">
          <h4
            title={
              fechChart != null
                ? `Percentuais sobre o fechamento da fatura (${formatBRL(fechChart)}), igual à soma dos lançamentos listados neste mês.`
                : "Percentuais sobre a soma dos lançamentos do mês (sem linha de fechamento neste recorte)."
            }
          >
            Categorias
          </h4>
          <div id="category-mini-rows">
            {!entries.length ? (
              <div className="tip">Sem categorias neste mês.</div>
            ) : (
              entries.slice(0, 8).map(([cat, val]) => {
                const pctShare = Math.round((val / denomChart) * 100);
                const d = categoryMonthDeltaLabel(cat, chartMonthIdx);
                return (
                  <div
                    key={cat}
                    className="category-mini-row"
                    onClick={() => onCategoryClick(cat, chartMonthIdx)}
                  >
                    <div className="cm-left">
                      <span
                        className="cm-dot"
                        style={{ background: getCategoryColor(cat, categoryColors) }}
                      />
                      <span>{cat}</span>
                    </div>
                    <div className="cm-right">
                      <span className="cm-pct">
                        {formatBRL(val)} · {pctShare}%
                      </span>
                      <span className={`cm-delta ${d.cls}`}>{d.html}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
      <div
        className="category-insight"
        id="category-insight"
        dangerouslySetInnerHTML={{ __html: `<p>${insightHtml}</p>` }}
      />
      <p
        className="gastos-hint-line"
        style={{ color: "var(--muted)", fontSize: "11px", marginTop: "10px" }}
      >
        Toque na fatia ou na lista para ver os lançamentos da categoria.
      </p>
    </div>
  );
}
