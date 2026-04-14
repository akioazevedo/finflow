import type { Situation } from "../data/types";

interface ScoreRingProps {
  score: number;
  situation: Situation;
}

const RING_COLORS: Record<Situation, string> = {
  1: "#5eead4",
  2: "#5b9dff",
  3: "#fcd34d",
  4: "#fb923c",
  5: "#fb7185",
};

export default function ScoreRing({ score, situation }: ScoreRingProps) {
  const clampedScore = Math.max(0, Math.min(100, score));
  const ringColor = RING_COLORS[situation];

  return (
    <div
      className="score-ring"
      id="score-ring-chart"
      style={
        {
          "--score": clampedScore,
          "--ring-color": ringColor,
        } as React.CSSProperties
      }
      aria-hidden="true"
    >
      <div className="score-ring-stack">
        <span className="score-ring-value" id="score-value">
          {clampedScore}
        </span>
        <span className="score-ring-caption">de 100</span>
      </div>
    </div>
  );
}
