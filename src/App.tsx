import { useState, useEffect } from "react";
import type { Transaction } from "./data/types";
import { useFinanceData } from "./hooks/useFinanceData";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import MonthFocus from "./components/MonthFocus";
import GastosChart from "./components/GastosChart";
import AIAssistant from "./components/AIAssistant";
import AIChips from "./components/AIChips";
import TransactionList from "./components/TransactionList";
import ProModal from "./components/ProModal";
import MetaOnboarding from "./components/MetaOnboarding";
import AiReviewDrawer from "./components/AiReviewDrawer";
import FuturoView from "./components/FuturoView";
import CategoryDrawer, { useCategoryDrawer } from "./components/CategoryDrawer";
import TxDrawer from "./components/TxDrawer";
import NetWorth from "./components/NetWorth";
import ClosingAlert from "./components/ClosingAlert";

export default function App() {
  const [activeView, setActiveView] = useState<"inicio" | "futuro">("inicio");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [metaSheetOpen, setMetaSheetOpen] = useState(false);
  const [metaSheetIsEdit, setMetaSheetIsEdit] = useState(false);
  const [proModalOpen, setProModalOpen] = useState(false);
  const [aiReviewOpen, setAiReviewOpen] = useState(false);

  // Global tx drawer
  const [txDrawerState, setTxDrawerState] = useState<{
    tx: Transaction | null;
    open: boolean;
  }>({ tx: null, open: false });

  // Global category drawer
  const { catDrawer, openCategoryDrawer, closeCategoryDrawer } = useCategoryDrawer();

  const data = useFinanceData();

  // Show onboarding if meta not chosen
  useEffect(() => {
    if (!data.metaChosen) {
      setMetaSheetOpen(true);
      setMetaSheetIsEdit(false);
    }
  }, [data.metaChosen]);

  // Close sidebar on view change to futuro
  useEffect(() => {
    if (activeView === "futuro") setSidebarOpen(false);
  }, [activeView]);

  // Keyboard ESC handling
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (metaSheetOpen) {
        if (metaSheetIsEdit) setMetaSheetOpen(false);
        return;
      }
      if (sidebarOpen) {
        setSidebarOpen(false);
        return;
      }
      if (aiReviewOpen) {
        setAiReviewOpen(false);
        return;
      }
      if (catDrawer.open) {
        closeCategoryDrawer();
        return;
      }
      if (txDrawerState.open) {
        setTxDrawerState({ tx: null, open: false });
        return;
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [metaSheetOpen, metaSheetIsEdit, sidebarOpen, aiReviewOpen, catDrawer.open, txDrawerState.open, closeCategoryDrawer]);

  function openTxDrawer(tx: Transaction) {
    closeCategoryDrawer();
    setTxDrawerState({ tx, open: true });
  }

  function closeTxDrawer() {
    setTxDrawerState({ tx: null, open: false });
  }

  function handleMonthChange(index: number) {
    data.setCurrent(index);
    data.setTxFilter("Todos");
    data.setTxOwnerFilter("Todos");
    data.setShowAllTx(false);
    data.setChartMode("current");
  }

  function handleGoalConfirm(value: number) {
    data.setCardSpendingGoal(value);
    data.confirmMetaChosen();
    setMetaSheetOpen(false);
  }

  function handleOpenMetaSheet() {
    setMetaSheetIsEdit(true);
    setMetaSheetOpen(true);
  }

  return (
    <>
      <MetaOnboarding
        open={metaSheetOpen}
        isEdit={metaSheetIsEdit}
        currentGoal={data.cardSpendingGoal}
        onConfirm={handleGoalConfirm}
        onCancel={() => setMetaSheetOpen(false)}
      />

      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenProModal={() => setProModalOpen(true)}
        onOpenAiReview={() => setAiReviewOpen(true)}
      />

      <main className="main">
        <Topbar
          current={data.current}
          cardSpendingGoal={data.cardSpendingGoal}
          onGoalChange={(value) => data.setCardSpendingGoal(value)}
          onMonthChange={handleMonthChange}
          onOpenMetaSheet={handleOpenMetaSheet}
          onOpenNavMenu={() => setSidebarOpen(true)}
        />

        {activeView === "inicio" && (
          <>
            <ClosingAlert signals={data.signals} current={data.current} />
            <AIChips signals={data.signals} current={data.current} />

            <div id="view-inicio" className="app-view">
              <section className="layout">
                <div>
                  <NetWorth />
                  <MonthFocus
                    signals={data.signals}
                    current={data.current}
                    cardSpendingGoal={data.cardSpendingGoal}
                    userCategoryCaps={data.userCategoryCaps}
                    onCapsChange={data.setUserCategoryCaps}
                    onOpenCategoryDrawer={openCategoryDrawer}
                  />

                  <GastosChart
                    current={data.current}
                    chartMode={data.chartMode}
                    onChartModeChange={data.setChartMode}
                    onCategoryClick={openCategoryDrawer}
                  />

                  <TransactionList
                    current={data.current}
                    txFilter={data.txFilter}
                    txOwnerFilter={data.txOwnerFilter}
                    showAllTx={data.showAllTx}
                    setTxFilter={data.setTxFilter}
                    setTxOwnerFilter={data.setTxOwnerFilter}
                    setShowAllTx={data.setShowAllTx}
                  />
                </div>

                <aside>
                  <details className="card mobile-foldable" data-mobile-collapsible open>
                    <summary className="foldable-summary">Análise do seu mês</summary>
                    <div className="foldable-inner">
                      <AIAssistant signals={data.signals} current={data.current} />
                    </div>
                  </details>
                </aside>
              </section>
            </div>
          </>
        )}

        {activeView === "futuro" && (
          <FuturoView
            signals={data.signals}
            current={data.current}
            cardSpendingGoal={data.cardSpendingGoal}
          />
        )}
      </main>

      <CategoryDrawer
        state={catDrawer}
        onClose={closeCategoryDrawer}
        onTxClick={openTxDrawer}
      />

      <TxDrawer
        tx={txDrawerState.tx}
        open={txDrawerState.open}
        onClose={closeTxDrawer}
        current={data.current}
      />

      <AiReviewDrawer
        open={aiReviewOpen}
        onClose={() => setAiReviewOpen(false)}
        current={data.current}
      />

      <ProModal open={proModalOpen} onClose={() => setProModalOpen(false)} />
    </>
  );
}
