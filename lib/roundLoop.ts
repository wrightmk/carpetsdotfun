import { Round, RoundPhase, Side } from "./types";

export const DURATIONS = {
  PREGAME: 10000,
  ACTIVE: 0,
  REVEAL: 1800,
  COOLDOWN: 1200,
};

const ACTIVE_MIN_DURATION = 15000;
const ACTIVE_MAX_DURATION = 45000;

const activePhaseDurations = new Map<number, number>();

function getActivePhaseDuration(roundId: number): number {
  if (!activePhaseDurations.has(roundId)) {
    const randomDuration = Math.floor(
      Math.random() * (ACTIVE_MAX_DURATION - ACTIVE_MIN_DURATION) +
        ACTIVE_MIN_DURATION
    );
    activePhaseDurations.set(roundId, randomDuration);

    if (activePhaseDurations.size > 10) {
      const oldestKey = Math.min(...activePhaseDurations.keys());
      activePhaseDurations.delete(oldestKey);
    }
  }
  return activePhaseDurations.get(roundId)!;
}

export function getPhaseDuration(round: Round): number {
  if (round.phase === "active") {
    return getActivePhaseDuration(round.id);
  }
  return DURATIONS[round.phase.toUpperCase() as keyof typeof DURATIONS];
}

export function getPhaseTimeRemaining(round: Round): number {
  const elapsed = Date.now() - round.startedAt;
  const duration = getPhaseDuration(round);
  const remaining = Math.max(0, duration - elapsed);

  return remaining;
}

export function shouldTransitionPhase(round: Round): boolean {
  const remaining = getPhaseTimeRemaining(round);
  const shouldTransition = remaining <= 0;

  return shouldTransition;
}

export function getNextPhase(current: RoundPhase): RoundPhase {
  const phases: RoundPhase[] = ["pregame", "active", "reveal", "cooldown"];
  const idx = phases.indexOf(current);
  return phases[(idx + 1) % phases.length];
}

export function calculateEarlyExitPnL(
  amount: number,
  entryPrice: number,
  exitPrice: number
): number {
  const multiplier = exitPrice / entryPrice;
  const payout = amount * multiplier;
  const profit = payout - amount;

  return profit;
}

export function calculatePnL(entry: {
  side: Side;
  amount: number;
  isClosed?: boolean;
  pnl?: number;
  cumulativePnl?: number;
}): number {
  const cumulative = entry.cumulativePnl ?? 0;

  if (entry.isClosed) {
    return cumulative;
  }

  return cumulative - entry.amount;
}
