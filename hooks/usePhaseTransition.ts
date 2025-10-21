import { Round, Side, Candle } from "@/lib/types";
import {
  getPhaseDuration,
  shouldTransitionPhase,
  getNextPhase,
} from "@/lib/roundLoop";
import { CandleGenerator } from "@/lib/candles";
import { MultiplierRecord } from "@/lib/localStorage";

interface PhaseTransitionResult {
  updatedRound: Round;
  multiplierRecord?: MultiplierRecord;
  rugTransaction?: {
    amount: number;
    pnl: number;
  };
  newWinner?: Side;
}

export function processPhaseTransition(
  currentRound: Round,
  candleGen: CandleGenerator,
  generateTxnId: (prefix: string, roundId: number) => string
): PhaseTransitionResult {
  const nextPhase = getNextPhase(currentRound.phase);
  const currentPhase = currentRound.phase;
  const phaseDuration = getPhaseDuration(currentRound);
  const nextPhaseStartTime = currentRound.startedAt + phaseDuration;

  // Active -> Reveal transition
  if (currentPhase === "active" && nextPhase === "reveal") {
    if (currentRound.result && currentRound.multiplier) {
      return {
        updatedRound: {
          ...currentRound,
          phase: nextPhase,
          startedAt: nextPhaseStartTime,
          entry: currentRound.entry,
        },
      };
    }

    const finalPrice = currentRound.priceNow;
    const winner: Side =
      finalPrice >= currentRound.priceStart ? "long" : "short";
    const percentChange = Math.abs(
      (finalPrice - currentRound.priceStart) / currentRound.priceStart
    );
    const multiplier = finalPrice / currentRound.priceStart;

    const newRound: Round = {
      ...currentRound,
      phase: nextPhase,
      startedAt: nextPhaseStartTime,
      result: winner,
      multiplier: parseFloat(multiplier.toFixed(2)),
      priceNow: finalPrice,
    };

    const multiplierRecord: MultiplierRecord = {
      id: generateTxnId("multiplier", currentRound.id),
      timestamp: Date.now(),
      roundId: currentRound.id,
      side: winner,
      multiplier: parseFloat(multiplier.toFixed(2)),
      priceStart: currentRound.priceStart,
      priceEnd: finalPrice,
      percentChange: parseFloat((percentChange * 100).toFixed(2)),
    };

    let rugTransaction;
    if (currentRound.position) {
      const rugAmount = currentRound.position.amount;
      const pnl = -rugAmount;
      rugTransaction = { amount: rugAmount, pnl };
    }

    return {
      updatedRound: newRound,
      multiplierRecord,
      rugTransaction,
      newWinner: winner,
    };
  }

  // Reveal -> Cooldown transition
  if (currentPhase === "reveal" && nextPhase === "cooldown") {
    return {
      updatedRound: {
        ...currentRound,
        phase: nextPhase,
        startedAt: nextPhaseStartTime,
        entry: currentRound.entry,
        result: currentRound.result,
        multiplier: currentRound.multiplier,
      },
    };
  }

  // Cooldown -> Pregame transition
  if (currentPhase === "cooldown" && nextPhase === "pregame") {
    const lastPrice = candleGen.getNextPrice(currentRound.history);
    const newStartingCandle: Candle = {
      t: Date.now(),
      o: lastPrice,
      h: lastPrice,
      l: lastPrice,
      c: lastPrice,
    };

    return {
      updatedRound: {
        id: currentRound.id + 1,
        phase: nextPhase,
        startedAt: nextPhaseStartTime,
        priceStart: lastPrice,
        priceNow: lastPrice,
        history: [newStartingCandle],
        entry: undefined,
        result: undefined,
        multiplier: undefined,
        position: undefined,
      },
    };
  }

  // Pregame -> Active transition
  if (currentPhase === "pregame" && nextPhase === "active") {
    return {
      updatedRound: {
        ...currentRound,
        phase: nextPhase,
        startedAt: nextPhaseStartTime,
        entry: currentRound.entry,
      },
    };
  }

  // Default transition
  return {
    updatedRound: {
      ...currentRound,
      phase: nextPhase,
      startedAt: nextPhaseStartTime,
    },
  };
}

export function processAllPendingTransitions(
  initialRound: Round,
  candleGen: CandleGenerator,
  generateTxnId: (prefix: string, roundId: number) => string,
  maxIterations = 50
): {
  finalRound: Round;
  multiplierRecords: MultiplierRecord[];
  rugTransactions: Array<{ amount: number; pnl: number }>;
  winners: Side[];
} {
  let currentRound = initialRound;
  const multiplierRecords: MultiplierRecord[] = [];
  const rugTransactions: Array<{ amount: number; pnl: number }> = [];
  const winners: Side[] = [];
  let iterations = 0;

  while (shouldTransitionPhase(currentRound) && iterations < maxIterations) {
    iterations++;

    const result = processPhaseTransition(
      currentRound,
      candleGen,
      generateTxnId
    );

    currentRound = result.updatedRound;

    if (result.multiplierRecord) {
      multiplierRecords.push(result.multiplierRecord);
    }

    if (result.rugTransaction) {
      rugTransactions.push(result.rugTransaction);
    }

    if (result.newWinner) {
      winners.push(result.newWinner);
    }
  }

  return {
    finalRound: currentRound,
    multiplierRecords,
    rugTransactions,
    winners,
  };
}
