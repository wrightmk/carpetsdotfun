"use client";

import { useState, useMemo } from "react";
import { GameProvider, useGame } from "@/contexts/GameContext";
import Header from "@/components/Header";
import ChartWithHistory from "@/components/ChartWithHistory";
import TradingControls from "@/components/TradingControls";
import TransactionHistory from "@/components/TransactionHistory";
import PresaleOverlay from "@/components/PresaleOverlay";
import GameEndOverlay from "@/components/GameEndOverlay";
import LoadingSplash from "@/components/LoadingSplash";
import { calculatePnL } from "@/lib/roundLoop";

function GameContent() {
  const {
    round,
    formingCandle,
    balance,
    isConnected,
    toggleConnection,
    transactions,
    multiplierHistory,
    timeRemaining,
  } = useGame();

  const overlay = useMemo(() => {
    if (round.phase === "pregame" && timeRemaining > 0) {
      return (
        <PresaleOverlay timeRemaining={timeRemaining} roundNumber={round.id} />
      );
    }
    if (round.phase === "reveal" && round.result && round.multiplier) {
      const pnl = round.entry ? calculatePnL(round.entry) : 0;

      return (
        <GameEndOverlay
          playerEntry={round.entry}
          pnl={pnl}
          finalMultiplier={round.multiplier}
        />
      );
    }
    return null;
  }, [round, timeRemaining]);

  return (
    <div
      className="h-full flex flex-col"
      style={{ backgroundColor: "var(--color-bg)", color: "var(--color-text)" }}
    >
      <Header
        balance={balance}
        isConnected={isConnected}
        onToggleConnect={toggleConnection}
        multiplierHistory={multiplierHistory}
      />

      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto lg:overflow-hidden">
        <div
          className="flex-1 lg:flex-1 flex flex-col !py-3 !px-3 sm:!px-4 lg:!px-6 min-h-0 lg:overflow-hidden"
          style={{ minHeight: "500px" }}
        >
          <div
            className="relative rounded-xl border border-[#2A2F3A] game-area-gradient overflow-hidden flex flex-col flex-1 min-h-0 lg:min-h-0"
            style={{ minHeight: "450px" }}
          >
            <div className="flex-1 min-h-0 overflow-hidden">
              <ChartWithHistory
                history={round.history}
                priceStart={round.priceStart}
                transactions={transactions}
                isConnected={isConnected}
                currentCandle={formingCandle}
                overlay={overlay}
              />
            </div>
          </div>
        </div>

        <TradingControls />

        <div
          className="lg:hidden flex-shrink-0 border-t border-[#2A2F3A]"
          style={{ height: "300px", maxHeight: "40vh" }}
        >
          <TransactionHistory
            transactions={transactions}
            isConnected={isConnected}
          />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <LoadingSplash onComplete={() => setShowSplash(false)} />;
  }

  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}
