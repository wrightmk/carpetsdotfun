"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useGame } from "@/contexts/GameContext";
import ConnectWalletSection from "./ConnectWalletSection";
import PositionDisplay from "./PositionDisplay";

export default function TradingControls() {
  const {
    balance,
    isConnected,
    canPlaceBet,
    hasOpenPosition,
    placeBet,
    sellPosition,
    toggleConnection,
    round,
  } = useGame();
  const [amount, setAmount] = useState(0);
  const [percentage, setPercentage] = useState(100);

  const handlePercentageChange = (newPercentage: number) => {
    setPercentage(newPercentage);
    if (hasOpenPosition && round.position) {
      setAmount((round.position.amount * newPercentage) / 100);
    } else {
      setAmount((balance * newPercentage) / 100);
    }
  };

  const handleAmountChange = (delta: number) => {
    const newAmount = Math.max(0, Math.min(balance, amount + delta));
    setAmount(newAmount);
    setPercentage((newAmount / balance) * 100);
  };

  const handlePreset = (preset: string) => {
    switch (preset) {
      case "1/2":
        handlePercentageChange(percentage / 2);
        break;
      case "X2":
        handlePercentageChange(Math.min(100, percentage * 2));
        break;
      case "MAX":
        handlePercentageChange(100);
        break;
      default: {
        const value = parseFloat(preset.replace("+", ""));
        handleAmountChange(value);
      }
    }
  };

  const handleBuy = () => {
    if (!canPlaceBet || amount <= 0) {
      return;
    }

    const betPlaced = placeBet({ side: "long", amount });

    if (betPlaced) {
      setAmount(0);
      setPercentage(0);
    }
  };

  const handleSell = () => {
    if (!hasOpenPosition || round.phase !== "active") {
      return;
    }

    const positionSize = round.position?.amount || 0;
    const amountToSell =
      amount > 0 && amount < positionSize ? amount : undefined;

    const positionSold = sellPosition(amountToSell);

    if (positionSold) {
      setAmount(0);
      setPercentage(0);
    }
  };

  const clearAmount = () => {
    setAmount(0);
    setPercentage(0);
  };

  return (
    <div className="bg-[#0E0F12] border-t border-[#2A2F3A] !px-3 sm:!px-4 lg:!px-6 !py-3 flex-shrink-0">
      <div className="mx-auto">
        {isConnected ? (
          <>
            {hasOpenPosition && <PositionDisplay round={round} />}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 mb-4">
              <div className="bg-[#171A20] border border-[#2A2F3A] rounded-lg !p-3 sm:!p-4 flex items-center justify-between gap-3 overflow-x-auto">
                <div className="text-2xl sm:text-3xl font-bold text-[#D9DEE7] flex-shrink-0">
                  {amount.toFixed(3)}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <motion.button
                    onClick={clearAmount}
                    disabled={!canPlaceBet}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="!px-3 sm:!px-4 !py-2.5 sm:!py-3 rounded-lg text-xs sm:text-sm font-semibold text-[#D9DEE7]  transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 underline"
                  >
                    Clear
                  </motion.button>

                  {["+0.001", "+0.01", "+0.1", "+1", "1/2", "X2", "MAX"].map(
                    (label) => (
                      <motion.button
                        key={label}
                        onClick={() => handlePreset(label)}
                        disabled={!canPlaceBet}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="!px-2.5 sm:!px-3 !py-2.5 sm:!py-3 bg-[#2A3441] border border-[#3A4451] rounded-lg text-xs sm:text-sm font-semibold text-[#D9DEE7] hover:bg-[#343D4C] active:bg-[#3E4856] transition-all disabled:opacity-50 disabled:cursor-not-allowed min-w-[50px] sm:min-w-[56px] flex-shrink-0"
                      >
                        {label}
                      </motion.button>
                    )
                  )}
                </div>
              </div>

              <div className="bg-[#171A20] border border-[#2A2F3A] rounded-lg !p-3 sm:!p-4 flex items-center gap-2 overflow-x-auto">
                {[10, 25, 50, 100].map((pct) => (
                  <motion.button
                    key={pct}
                    onClick={() => handlePercentageChange(pct)}
                    disabled={!hasOpenPosition}
                    whileHover={hasOpenPosition ? { scale: 1.05 } : {}}
                    whileTap={hasOpenPosition ? { scale: 0.95 } : {}}
                    className={`!px-3 sm:!px-4 !py-2.5 sm:!py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 ${
                      percentage === pct && hasOpenPosition
                        ? "bg-[#FF4D4F] text-white border border-[#FF4D4F]"
                        : "bg-[#0E0F12] text-[#D9DEE7] border border-[#2A2F3A] hover:bg-[#1D2129]"
                    }`}
                  >
                    {pct}%
                  </motion.button>
                ))}

                <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-[200px]">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={percentage}
                    onChange={(e) =>
                      handlePercentageChange(parseFloat(e.target.value))
                    }
                    className="flex-1 h-2 rounded-full appearance-none bg-[#2A2F3A] slider-red"
                    disabled={!hasOpenPosition}
                    style={{
                      background: hasOpenPosition
                        ? `linear-gradient(to right, #FF4D4F 0%, #FF4D4F ${percentage}%, #2A2F3A ${percentage}%, #2A2F3A 100%)`
                        : "#2A2F3A",
                      opacity: hasOpenPosition ? 1 : 0.5,
                    }}
                  />
                  <span
                    className="text-xs sm:text-sm font-bold text-[#D9DEE7] min-w-[45px] sm:min-w-[50px] text-right whitespace-nowrap"
                    style={{ opacity: hasOpenPosition ? 1 : 0.5 }}
                  >
                    {percentage.toFixed(0)} %
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 sm:gap-5 lg:gap-6 !pt-4">
              <button
                onClick={handleBuy}
                disabled={!canPlaceBet || amount <= 0}
                className="relative !px-16 sm:!px-24 lg:!px-32 !py-5 sm:!py-6 lg:!py-7 text-xl sm:text-2xl lg:text-3xl font-black rounded-2xl sm:rounded-3xl lg:rounded-[2rem] bg-gradient-to-b from-[#6FE8A1] to-[#4FB87C] text-white transition-all min-w-[180px] sm:min-w-[240px] lg:min-w-[280px] overflow-hidden uppercase tracking-wide hover:scale-105 active:scale-95 disabled:from-[#4A6B54] disabled:to-[#3A5544] disabled:text-[#9BA5A8] disabled:cursor-not-allowed shadow-[0_6px_0_0_rgba(35,85,60,1)]"
                style={{
                  filter:
                    !canPlaceBet || amount <= 0
                      ? "none"
                      : "drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))",
                }}
              >
                <span className="relative z-10">BUY</span>
              </button>

              <button
                onClick={handleSell}
                disabled={!hasOpenPosition || round.phase !== "active"}
                className="relative !px-16 sm:!px-24 lg:!px-32 !py-5 sm:!py-6 lg:!py-7 text-xl sm:text-2xl lg:text-3xl font-black rounded-2xl sm:rounded-3xl lg:rounded-[2rem] bg-gradient-to-b from-[#FF7A7A] to-[#E85555] text-white transition-all min-w-[180px] sm:min-w-[240px] lg:min-w-[280px] overflow-hidden uppercase tracking-wide hover:scale-105 active:scale-95 disabled:from-[#7A4A52] disabled:to-[#5A3A42] disabled:text-[#9BA5A8] disabled:cursor-not-allowed shadow-[0_6px_0_0_rgba(120,40,40,1)]"
                style={{
                  filter:
                    !hasOpenPosition || round.phase !== "active"
                      ? "none"
                      : "drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))",
                }}
              >
                <span className="relative z-10">SELL</span>
              </button>
            </div>
          </>
        ) : (
          <ConnectWalletSection toggleConnection={toggleConnection} />
        )}
      </div>
    </div>
  );
}
