import { useEffect, useRef, Dispatch, SetStateAction } from "react";
import { Round, Side, Txn } from "@/lib/types";
import { shouldTransitionPhase } from "@/lib/roundLoop";
import { processAllPendingTransitions } from "./usePhaseTransition";
import { CandleGenerator } from "@/lib/candles";
import {
  MultiplierRecord,
  addMultiplierRecord,
  saveTransactions,
} from "@/lib/localStorage";

interface UsePhaseTransitionManagerProps {
  round: Round;
  setRound: Dispatch<SetStateAction<Round>>;
  setTransactions: Dispatch<SetStateAction<Txn[]>>;
  setRoundHistory: Dispatch<SetStateAction<Side[]>>;
  setMultiplierHistory: Dispatch<SetStateAction<MultiplierRecord[]>>;
  candleGen: { current: CandleGenerator };
  generateTxnId: (prefix: string, roundId: number) => string;
  isPageVisible: boolean;
}

export function usePhaseTransitionManager({
  round,
  setRound,
  setTransactions,
  setRoundHistory,
  setMultiplierHistory,
  candleGen,
  generateTxnId,
  isPageVisible,
}: UsePhaseTransitionManagerProps) {
  const processingTransition = useRef(false);

  // Reset processing flag when phase or round changes
  useEffect(() => {
    processingTransition.current = false;
  }, [round.phase, round.id]);

  // Handle catch-up transitions when page becomes visible
  useEffect(() => {
    if (isPageVisible) {
      processingTransition.current = false;

      setRound((prev) => {
        const result = processAllPendingTransitions(
          prev,
          candleGen.current,
          generateTxnId
        );

        // Process multiplier records
        result.multiplierRecords.forEach((record) => {
          setMultiplierHistory((h) => {
            const alreadyRecorded = h.some((r) => r.roundId === record.roundId);
            if (alreadyRecorded) return h;
            addMultiplierRecord(record);
            return [record, ...h].slice(0, 100);
          });
        });

        // Process rug transactions
        result.rugTransactions.forEach(({ amount, pnl }) => {
          const rugTransaction: Txn = {
            id: generateTxnId("rug", result.finalRound.id),
            ts: Date.now(),
            side: "long",
            amount,
            pnl,
            pending: false,
            roundId: result.finalRound.id,
          };

          setTransactions((txns) => {
            const alreadyExists = txns.some(
              (txn) =>
                txn.id.startsWith("rug-") &&
                txn.roundId === result.finalRound.id
            );
            if (alreadyExists) return txns;

            const updated = [rugTransaction, ...txns.slice(0, 99)];
            saveTransactions(updated);
            return updated;
          });
        });

        // Process winners
        result.winners.forEach((winner) => {
          setRoundHistory((h) => [winner, ...h.slice(0, 19)]);
        });

        return result.finalRound;
      });
    }
  }, [
    isPageVisible,
    setRound,
    setTransactions,
    setRoundHistory,
    setMultiplierHistory,
    candleGen,
    generateTxnId,
  ]);

  // Periodic transition polling (every 50ms)
  useEffect(() => {
    const interval = setInterval(() => {
      setRound((prev) => {
        if (processingTransition.current) {
          return prev;
        }

        if (!shouldTransitionPhase(prev)) {
          return prev;
        }

        processingTransition.current = true;

        const result = processAllPendingTransitions(
          prev,
          candleGen.current,
          generateTxnId,
          10
        );

        // Process multiplier records
        result.multiplierRecords.forEach((record) => {
          setMultiplierHistory((h) => {
            const alreadyRecorded = h.some((r) => r.roundId === record.roundId);
            if (alreadyRecorded) return h;
            addMultiplierRecord(record);
            return [record, ...h].slice(0, 100);
          });
        });

        // Process rug transactions
        result.rugTransactions.forEach(({ amount, pnl }) => {
          const rugTransaction: Txn = {
            id: generateTxnId("rug", result.finalRound.id),
            ts: Date.now(),
            side: "long",
            amount,
            pnl,
            pending: false,
            roundId: result.finalRound.id,
          };

          setTransactions((txns) => {
            const alreadyExists = txns.some(
              (txn) =>
                txn.id.startsWith("rug-") &&
                txn.roundId === result.finalRound.id
            );
            if (alreadyExists) return txns;

            const updated = [rugTransaction, ...txns.slice(0, 99)];
            saveTransactions(updated);
            return updated;
          });
        });

        // Process winners
        result.winners.forEach((winner) => {
          setRoundHistory((h) => [winner, ...h.slice(0, 19)]);
        });

        processingTransition.current = false;

        return result.finalRound;
      });
    }, 50);

    return () => {
      clearInterval(interval);
    };
  }, [
    setRound,
    setTransactions,
    setRoundHistory,
    setMultiplierHistory,
    candleGen,
    generateTxnId,
  ]);
}
