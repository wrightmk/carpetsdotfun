"use client";

import { Txn } from "@/lib/types";

interface TransactionHistoryProps {
  transactions: Txn[];
  isConnected: boolean;
  onTransactionClick?: (txn: Txn) => void;
}

export default function TransactionHistory({
  transactions,
  isConnected,
  onTransactionClick,
}: TransactionHistoryProps) {
  return (
    <div
      className="h-full flex flex-col"
      style={{
        backgroundColor: "var(--color-panel)",
      }}
      role="region"
      aria-label="Transaction History"
    >
      <div
        className="flex items-center justify-between !px-2 sm:!px-3 md:!px-4 !py-2 sm:!py-3 border-b flex-shrink-0"
        style={{ borderColor: "var(--color-stroke)" }}
      >
        <h3
          className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide flex items-center gap-1 sm:gap-2"
          style={{ color: "var(--color-text)" }}
        >
          <svg
            className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0"
            style={{ color: "var(--color-orange)" }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
            />
          </svg>
          <span className="hidden sm:inline">Trades</span>
          <span className="sm:hidden">Tx</span>
        </h3>

        <span
          className="!px-1.5 sm:!px-2 !py-0.5 sm:!py-1 rounded-full text-[9px] sm:text-[10px] font-semibold"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "var(--color-mute)",
          }}
        >
          {transactions.length}
        </span>
      </div>

      <div
        className="flex-1 overflow-y-auto !p-1.5 sm:!p-2 md:!p-3 flex flex-col gap-[1rem] custom-scrollbar"
        aria-live="polite"
      >
        {transactions.length === 0 ? (
          <EmptyState isConnected={isConnected} />
        ) : (
          transactions.map((txn, index) => (
            <TransactionEntry
              key={txn.id}
              txn={txn}
              index={index}
              onClick={() => onTransactionClick?.(txn)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function TransactionEntry({
  txn,
  index,
  onClick,
}: {
  txn: Txn;
  index: number;
  onClick: () => void;
}) {
  const isWin = txn.pnl >= 0;
  const isPending = txn.pending === true;

  const delayClass = `delay-[${Math.min(index, 10) * 50}ms]`;

  return (
    <article
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={`
        rounded-lg !p-1.5 sm:!p-2 md:!p-3 border
        cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FF7A00]
        animate-in fade-in slide-in-from-left-4 zoom-in-95
        duration-300 ease-out ${delayClass}
        transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-orange-500/10
        hover:border-orange-500/30 active:scale-[0.98]
        ${isPending ? "animate-pulse" : ""}
      `}
      style={{
        backgroundColor: "var(--color-panel2)",
        borderColor: "var(--color-stroke)",
        animationDelay: `${Math.min(index, 10) * 50}ms`,
      }}
      aria-label={`${txn.side === "long" ? "Buy" : "Sell"} transaction, ${
        isWin ? "profit" : "loss"
      } of ${Math.abs(txn.pnl).toFixed(3)} SOL`}
    >
      <div className="flex items-center justify-between mb-1 sm:mb-1.5">
        <div className="flex items-center gap-1 sm:gap-2">
          <span
            className="!px-1 sm:!px-1.5 md:!px-2 !py-0.5 rounded text-[8px] sm:text-[9px] md:text-[10px] font-bold uppercase border"
            style={{
              backgroundColor:
                txn.side === "long"
                  ? "rgba(58, 210, 107, 0.15)"
                  : "rgba(255, 77, 79, 0.15)",
              color:
                txn.side === "long" ? "var(--color-up)" : "var(--color-down)",
              borderColor:
                txn.side === "long" ? "var(--color-up)" : "var(--color-down)",
            }}
          >
            <span className="hidden sm:inline">
              {txn.side === "long" ? "LONG" : "SHORT"}
            </span>
            <span className="sm:hidden">{txn.side === "long" ? "L" : "S"}</span>
          </span>
          <span
            className="text-[10px] sm:text-xs"
            style={{
              color:
                txn.side === "long" ? "var(--color-up)" : "var(--color-down)",
            }}
          >
            {txn.side === "long" ? "↑" : "↓"}
          </span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {isPending ? (
            <>
              <span
                className="font-bold text-[10px] sm:text-xs md:text-sm hidden sm:inline"
                style={{ color: "var(--color-orange)" }}
              >
                PENDING
              </span>
              <span
                className="font-bold text-[10px] sm:hidden"
                style={{ color: "var(--color-orange)" }}
              >
                ...
              </span>
              <svg
                className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 animate-spin"
                style={{ color: "var(--color-orange)" }}
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            </>
          ) : (
            <>
              <span
                className="font-bold text-[10px] sm:text-xs md:text-sm"
                style={{
                  color: isWin ? "var(--color-up)" : "var(--color-down)",
                }}
              >
                {isWin ? "+" : ""}
                {txn.pnl.toFixed(3)}
              </span>
              {isWin ? (
                <svg
                  className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0"
                  style={{ color: "var(--color-up)" }}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0"
                  style={{ color: "var(--color-down)" }}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293z"
                  />
                </svg>
              )}
            </>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mb-0.5 sm:mb-1">
        <span
          className="text-[10px] sm:text-xs font-medium"
          style={{ color: "var(--color-text)" }}
        >
          {txn.amount.toFixed(3)} <span className="hidden sm:inline">SOL</span>
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span
          className="text-[9px] sm:text-[10px]"
          style={{ color: "var(--color-mute)" }}
        >
          {new Date(txn.ts).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          })}
        </span>
      </div>
    </article>
  );
}

function EmptyState({ isConnected }: { isConnected: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center h-full !p-8 text-center">
      <div
        className="w-16 h-16 rounded-full mb-4 flex items-center justify-center"
        style={{
          backgroundColor: "rgba(255, 122, 0, 0.1)",
          border: "2px dashed var(--color-stroke)",
        }}
      >
        <svg
          className="w-8 h-8"
          style={{ color: "var(--color-orange)" }}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      </div>

      <h4
        className="text-sm font-semibold mb-1"
        style={{ color: "var(--color-text)" }}
      >
        No Trades Yet
      </h4>
      <p
        className="text-xs max-w-[200px]"
        style={{ color: "var(--color-mute)" }}
      >
        {isConnected
          ? "Place your first bet to see your transaction history here"
          : "Connect your wallet to start trading"}
      </p>
    </div>
  );
}
