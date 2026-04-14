import { useState, useMemo, useEffect } from "react";
import { computeMonthSignals } from "../utils/signals";
import {
  DEFAULT_CARD_SPENDING_GOAL,
} from "../data/mockData";

const CARD_GOAL_STORAGE_KEY = "finflow-card-spending-goal";
const CATEGORY_CAPS_STORAGE_KEY = "finflow-category-caps";
const CARD_META_CHOSEN_KEY = "finflow-meta-chosen-v1";

function loadCardSpendingGoal(): number {
  try {
    const raw = localStorage.getItem(CARD_GOAL_STORAGE_KEY);
    if (raw == null || raw === "") return DEFAULT_CARD_SPENDING_GOAL;
    const n = parseInt(String(raw).replace(/\D/g, ""), 10);
    if (!Number.isFinite(n)) return DEFAULT_CARD_SPENDING_GOAL;
    return Math.min(500000, Math.max(500, n));
  } catch {
    return DEFAULT_CARD_SPENDING_GOAL;
  }
}

function loadUserCategoryCaps(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CATEGORY_CAPS_STORAGE_KEY);
    if (!raw) return {};
    const o = JSON.parse(raw);
    if (!o || typeof o !== "object") return {};
    const out: Record<string, number> = {};
    Object.keys(o).forEach((k) => {
      const n = parseInt(String(o[k]).replace(/\D/g, ""), 10);
      if (Number.isFinite(n) && n > 0) out[k] = Math.min(500000, Math.max(1, n));
    });
    return out;
  } catch {
    return {};
  }
}

export function useFinanceData() {
  const [current, setCurrent] = useState(2);
  const [cardSpendingGoal, setCardSpendingGoalState] = useState<number>(
    loadCardSpendingGoal
  );
  const [userCategoryCaps, setUserCategoryCapsState] = useState<Record<string, number>>(
    loadUserCategoryCaps
  );
  const [txFilter, setTxFilter] = useState("Todos");
  const [txOwnerFilter, setTxOwnerFilter] = useState("Todos");
  const [showAllTx, setShowAllTx] = useState(false);
  const [chartMode, setChartMode] = useState<"current" | "previous">("current");
  const [metaChosen, setMetaChosen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(CARD_META_CHOSEN_KEY) === "1";
    } catch {
      return false;
    }
  });

  const setCardSpendingGoal = (value: number) => {
    setCardSpendingGoalState(value);
  };

  const setUserCategoryCaps = (caps: Record<string, number>) => {
    setUserCategoryCapsState(caps);
  };

  useEffect(() => {
    try {
      localStorage.setItem(CARD_GOAL_STORAGE_KEY, String(cardSpendingGoal));
    } catch {
      // ignore
    }
  }, [cardSpendingGoal]);

  useEffect(() => {
    try {
      localStorage.setItem(CATEGORY_CAPS_STORAGE_KEY, JSON.stringify(userCategoryCaps));
    } catch {
      // ignore
    }
  }, [userCategoryCaps]);

  const confirmMetaChosen = () => {
    try {
      localStorage.setItem(CARD_META_CHOSEN_KEY, "1");
    } catch {
      // ignore
    }
    setMetaChosen(true);
  };

  const signals = useMemo(
    () => computeMonthSignals(current, cardSpendingGoal, userCategoryCaps),
    [current, cardSpendingGoal, userCategoryCaps]
  );

  return {
    current,
    setCurrent,
    cardSpendingGoal,
    setCardSpendingGoal,
    userCategoryCaps,
    setUserCategoryCaps,
    txFilter,
    setTxFilter,
    txOwnerFilter,
    setTxOwnerFilter,
    showAllTx,
    setShowAllTx,
    chartMode,
    setChartMode,
    signals,
    metaChosen,
    confirmMetaChosen,
  };
}
