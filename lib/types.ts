export type Side = 'long' | 'short';
export type RoundPhase = 'pregame' | 'active' | 'reveal' | 'cooldown';

export interface Entry {
  side: Side;
  amount: number;
  entryPrice?: number;
  isClosed?: boolean;
  pnl?: number;
  cumulativePnl?: number;
}

export interface Candle {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
}

export interface Round {
  id: number;
  phase: RoundPhase;
  startedAt: number;
  entry?: Entry;
  position?: {
    amount: number;
    entryPrice: number;
    timestamp: number;
  };
  result?: Side;
  multiplier?: number;
  priceStart: number;
  priceNow: number;
  history: Candle[];
}

export interface Txn {
  id: string;
  ts: number;
  side: Side;
  amount: number;
  pnl: number;
  pending?: boolean;
  roundId?: number;
}
