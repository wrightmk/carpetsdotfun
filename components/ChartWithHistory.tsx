"use client";

import { AnimatePresence } from "framer-motion";
import Candles from "@/components/Candles";
import TransactionHistory from "@/components/TransactionHistory";
import { Candle, Txn } from "@/lib/types";
import { ReactNode } from "react";

interface ChartWithHistoryProps {
  history: Candle[];
  priceStart: number;
  transactions: Txn[];
  isConnected: boolean;
  currentCandle?: Candle | null;
  overlay?: ReactNode;
}

export default function ChartWithHistory({
  history,
  priceStart,
  transactions,
  isConnected,
  currentCandle,
  overlay,
}: ChartWithHistoryProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-6 gap-0 h-full w-full overflow-hidden">
      <div
        className="col-span-1 lg:col-span-4 xl:col-span-5 relative flex flex-col min-h-0 overflow-hidden lg:border-r"
        style={{ borderColor: "var(--color-stroke)" }}
      >
        <div className="flex-1 min-h-0 overflow-hidden">
          <Candles
            history={history}
            priceStart={priceStart}
            currentCandle={currentCandle}
          />
        </div>

        <AnimatePresence mode="wait">{overlay}</AnimatePresence>
      </div>

      <div className="hidden lg:flex lg:col-span-1 flex-col min-h-0 overflow-hidden">
        <TransactionHistory
          transactions={transactions}
          isConnected={isConnected}
        />
      </div>
    </div>
  );
}
