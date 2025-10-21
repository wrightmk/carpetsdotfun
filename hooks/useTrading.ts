import { useCallback } from "react";
import { Entry, Round, Txn } from "@/lib/types";
import { calculateEarlyExitPnL } from "@/lib/roundLoop";

interface UseTradingProps {
  round: Round;
  isConnected: boolean;
  balance: number;
  setBalance: (balance: number | ((prev: number) => number)) => void;
  setRound: (round: Round | ((prev: Round) => Round)) => void;
  setTransactions: React.Dispatch<React.SetStateAction<Txn[]>>;
  generateTxnId: (prefix: string, roundId: number) => string;
  saveTransactions: (txns: Txn[]) => void;
}

export function useTrading({
  round,
  isConnected,
  balance,
  setBalance,
  setRound,
  setTransactions,
  generateTxnId,
  saveTransactions,
}: UseTradingProps) {
  const placeBet = useCallback(
    (entry: Entry) => {
      if (round.phase !== "pregame" && round.phase !== "active") {
        return false;
      }
      if (!isConnected) {
        return false;
      }

      if (entry.side !== "long") {
        return false;
      }

      let currentBalance = balance;
      setBalance((b) => {
        currentBalance = b;
        return b;
      });

      if (entry.amount > currentBalance) {
        return false;
      }

      if (entry.amount <= 0) {
        return false;
      }

      setBalance((prev) => {
        const newBalance = prev - entry.amount;
        return newBalance;
      });

      setRound((prev) => {
        if (prev.phase !== "pregame" && prev.phase !== "active") {
          setBalance((b) => b + entry.amount);
          return prev;
        }

        const currentPrice = prev.priceNow;

        if (prev.position) {
          const existingAmount = prev.position.amount;
          const existingEntry = prev.position.entryPrice;
          const newTotalAmount = existingAmount + entry.amount;

          const averageEntryPrice =
            (existingAmount * existingEntry + entry.amount * currentPrice) /
            newTotalAmount;

          return {
            ...prev,
            position: {
              amount: newTotalAmount,
              entryPrice: averageEntryPrice,
              timestamp: prev.position.timestamp,
            },
            entry: {
              side: "long",
              amount: newTotalAmount,
              entryPrice: averageEntryPrice,
              cumulativePnl: prev.entry?.cumulativePnl ?? 0,
            },
          };
        } else {
          return {
            ...prev,
            position: {
              amount: entry.amount,
              entryPrice: currentPrice,
              timestamp: Date.now(),
            },
            entry: {
              ...entry,
              entryPrice: currentPrice,
              cumulativePnl: prev.entry?.cumulativePnl ?? 0,
            },
          };
        }
      });

      return true;
    },
    [round.phase, round.id, isConnected, balance, setBalance, setRound]
  );

  const sellPosition = useCallback(
    (sellAmount?: number) => {
      if (round.phase !== "active") {
        return false;
      }

      if (!isConnected) {
        return false;
      }

      if (!round.position) {
        return false;
      }

      const { amount: positionAmount, entryPrice } = round.position;
      const exitPrice = round.priceNow;

      const amountToSell =
        sellAmount && sellAmount > 0 && sellAmount <= positionAmount
          ? sellAmount
          : positionAmount;

      const isPartialSell = amountToSell < positionAmount;
      const remainingAmount = positionAmount - amountToSell;

      const pnl = calculateEarlyExitPnL(amountToSell, entryPrice, exitPrice);

      const payout = amountToSell + pnl;

      setBalance((prev) => {
        const newBalance = prev + payout;
        return newBalance;
      });

      const sellTransaction: Txn = {
        id: generateTxnId("sell", round.id),
        ts: Date.now(),
        side: "long",
        amount: amountToSell,
        pnl,
        pending: false,
        roundId: round.id,
      };

      setTransactions((txns) => {
        const updated = [sellTransaction, ...txns.slice(0, 99)];
        saveTransactions(updated);
        return updated;
      });

      setRound((prev) => {
        const currentCumulativePnl = prev.entry?.cumulativePnl ?? 0;
        const newCumulativePnl = currentCumulativePnl + pnl;

        if (isPartialSell) {
          return {
            ...prev,
            position: {
              amount: remainingAmount,
              entryPrice: entryPrice,
              timestamp: prev.position!.timestamp,
            },
            entry: {
              side: "long",
              amount: remainingAmount,
              entryPrice: entryPrice,
              cumulativePnl: newCumulativePnl,
            },
          };
        } else {
          return {
            ...prev,
            position: undefined,
            entry: prev.entry
              ? {
                  ...prev.entry,
                  isClosed: true,
                  pnl: pnl,
                  cumulativePnl: newCumulativePnl,
                }
              : undefined,
          };
        }
      });

      return true;
    },
    [
      round.phase,
      round.id,
      round.position,
      round.priceNow,
      isConnected,
      setBalance,
      setTransactions,
      setRound,
      generateTxnId,
      saveTransactions,
    ]
  );

  return { placeBet, sellPosition };
}
