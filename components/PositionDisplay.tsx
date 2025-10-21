"use client";

import { Round } from "@/lib/types";

interface PositionDisplayProps {
  round: Round;
}

export default function PositionDisplay({ round }: PositionDisplayProps) {
  if (!round.position) {
    return null;
  }

  const pnlPercent =
    ((round.priceNow - round.position.entryPrice) /
      round.position.entryPrice) *
    100;
  const isProfit = round.priceNow >= round.position.entryPrice;

  return (
    <div className="bg-[#171A20] border-2 border-[#6FE8A1] rounded-lg !p-3 sm:!p-4 mb-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-[#6FE8A1] animate-pulse" />
          <div>
            <div className="text-xs text-[#D9DEE7]/60 uppercase tracking-wide">
              Open Position
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#6FE8A1]">
              {round.position.amount.toFixed(3)} SOL
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-[#D9DEE7]/60">Entry</div>
          <div className="text-sm font-semibold text-[#D9DEE7]">
            ${round.position.entryPrice.toFixed(4)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-[#D9DEE7]/60">Current</div>
          <div className="text-sm font-semibold text-[#D9DEE7]">
            ${round.priceNow.toFixed(4)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-[#D9DEE7]/60">P&L</div>
          <div
            className={`text-sm font-bold ${
              isProfit ? "text-[#6FE8A1]" : "text-[#FF7A7A]"
            }`}
          >
            {isProfit ? "+" : ""}
            {pnlPercent.toFixed(2)}%
          </div>
        </div>
      </div>
    </div>
  );
}
