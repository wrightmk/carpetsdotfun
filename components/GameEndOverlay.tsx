"use client";

import { motion } from "framer-motion";
import { Entry } from "@/lib/types";
import ConfettiEffect from "./ConfettiEffect";

interface GameEndOverlayProps {
  playerEntry?: Entry;
  pnl: number;
  finalMultiplier: number;
}

export default function GameEndOverlay({
  playerEntry,
  pnl,
  finalMultiplier,
}: GameEndOverlayProps) {
  const wasRugged = playerEntry && !playerEntry.isClosed && pnl < 0;
  const exitedEarly = playerEntry && playerEntry.isClosed;
  const isProfit = pnl > 0;

  return (
    <>
      {isProfit && <ConfettiEffect isWin={true} />}

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="absolute inset-0 z-20 flex flex-col items-center justify-center px-4"
      >
        <h2
          className="text-7xl md:text-9xl font-black mb-8 text-center"
          style={{
            color: wasRugged ? "#FF4D4F" : isProfit ? "#3AD26B" : "#FFC700",
            opacity: 0.3,
            textShadow: wasRugged
              ? "0 8px 32px rgba(255, 77, 79, 0.6)"
              : isProfit
              ? "0 8px 32px rgba(58, 210, 107, 0.6)"
              : "0 8px 32px rgba(255, 199, 0, 0.6)",
          }}
        >
          {wasRugged ? "RUGGED!" : isProfit ? "PROFIT!" : "ROUND END"}
        </h2>

        <div className="text-center space-y-4">
          <p className="text-xl md:text-2xl text-[#D9DEE7] font-semibold">
            {wasRugged
              ? "You didn't exit in time... 💀"
              : exitedEarly && isProfit
              ? "Nice exit! 🎉✨"
              : exitedEarly && !isProfit
              ? "Better luck next time!"
              : "Round complete!"}
          </p>

          {playerEntry && (
            <div className="mt-8 space-y-3">
              <div className="text-base md:text-lg text-[#8B93A7] font-medium tracking-wide">
                {wasRugged ? "You Lost" : "Your Result"}
              </div>
              <div
                className={`text-4xl md:text-5xl font-black tracking-tight ${
                  pnl > 0
                    ? "text-[#3AD26B]"
                    : pnl < 0
                    ? "text-[#FF4D4F]"
                    : "text-[#8B93A7]"
                }`}
                style={{
                  textShadow:
                    pnl > 0
                      ? "0 4px 20px rgba(58, 210, 107, 0.4)"
                      : pnl < 0
                      ? "0 4px 20px rgba(255, 77, 79, 0.4)"
                      : "none",
                }}
              >
                {pnl > 0 ? "+" : ""}
                {pnl.toFixed(3)} SOL
              </div>
              {/* <div className="text-sm md:text-base text-[#A0A8BA] pt-2">
                Position: {playerEntry.amount.toFixed(3)} SOL
                {playerEntry.entryPrice && (
                  <> @ ${playerEntry.entryPrice.toFixed(4)}</>
                )}
              </div> */}
              {wasRugged && (
                <div className="text-sm md:text-base text-[#FF4D4F] pt-3 font-semibold flex items-center justify-center gap-2">
                  <span className="text-lg">⚠️</span>
                  <span>Position was not sold before round ended</span>
                </div>
              )}
              {exitedEarly && (
                <div className="text-sm md:text-base text-[#3AD26B] pt-3 font-medium flex items-center justify-center gap-2">
                  <span className="text-lg">✓</span>
                  <span>Exited early</span>
                </div>
              )}
            </div>
          )}

          {!wasRugged && (
            <div className="mt-4 space-y-2">
              <div
                className={`text-2xl md:text-3xl font-bold ${
                  finalMultiplier >= 2.0 ? "text-[#FFC700]" : "text-[#3AD26B]"
                }`}
              >
                {finalMultiplier.toFixed(2)}x
              </div>
              <div className="text-xs text-[#8B93A7]">Round Multiplier</div>
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
}
