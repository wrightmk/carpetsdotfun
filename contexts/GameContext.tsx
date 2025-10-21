"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  useMemo,
  ReactNode,
} from "react";
import { Round, Txn, Entry, Side, Candle } from "@/lib/types";
import { CandleGenerator } from "@/lib/candles";
import { getPhaseDuration } from "@/lib/roundLoop";
import {
  MultiplierRecord,
  loadMultiplierHistory,
  loadUserBalance,
  saveUserBalance,
  loadTransactions,
  saveTransactions,
} from "@/lib/localStorage";
import { usePageVisibility } from "@/hooks/usePageVisibility";
import { useCandleAnimation } from "@/hooks/useCandleAnimation";
import { usePhaseTransitionManager } from "@/hooks/usePhaseTransitionManager";
import { useTrading } from "@/hooks/useTrading";

let txnIdCounter = 0;
const generateTxnId = (prefix: string, roundId: number): string => {
  txnIdCounter++;
  return `${prefix}-${roundId}-${Date.now()}-${txnIdCounter}`;
};

interface GameContextValue {
  round: Round;
  setRound: (round: Round | ((prev: Round) => Round)) => void;
  formingCandle: Candle | null;

  balance: number;
  setBalance: (balance: number | ((prev: number) => number)) => void;
  isConnected: boolean;
  toggleConnection: () => void;

  transactions: Txn[];
  roundHistory: Side[];
  multiplierHistory: MultiplierRecord[];

  placeBet: (entry: Entry) => boolean;
  sellPosition: (amount?: number) => boolean;

  timeRemaining: number;
  totalPhaseDuration: number;
  canPlaceBet: boolean;
  hasOpenPosition: boolean;
}

const GameContext = createContext<GameContextValue | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const isPageVisible = usePageVisibility();
  const [isConnected, setIsConnected] = useState(false);
  const [balance, setBalance] = useState(5.0);
  const [transactions, setTransactions] = useState<Txn[]>([]);
  const [roundHistory, setRoundHistory] = useState<Side[]>([]);
  const [multiplierHistory, setMultiplierHistory] = useState<
    MultiplierRecord[]
  >([]);

  useEffect(() => {
    const loadedHistory = loadMultiplierHistory();
    setMultiplierHistory(loadedHistory);

    const loadedBalance = loadUserBalance();
    if (loadedBalance !== null) {
      setBalance(loadedBalance);
    } else {
      setBalance(5.0);
    }

    const loadedTransactions = loadTransactions();
    setTransactions(loadedTransactions);
  }, []);

  useEffect(() => {
    saveUserBalance(balance);
  }, [balance]);

  const candleGen = useRef(new CandleGenerator());
  const [round, setRound] = useState<Round>(() => {
    const initialPrice = 1.8738;
    const initialCandle: Candle = {
      t: Date.now(),
      o: initialPrice,
      h: initialPrice,
      l: initialPrice,
      c: initialPrice,
    };
    return {
      id: 1,
      phase: "pregame",
      startedAt: Date.now(),
      priceStart: initialPrice,
      priceNow: initialPrice,
      history: [initialCandle],
    };
  });

  const handleCandleComplete = useCallback((candle: Candle) => {
    setRound((prev) => ({
      ...prev,
      priceNow: candle.c,
      history: [...prev.history.slice(-59), candle],
    }));
  }, []);

  const formingCandle = useCandleAnimation({
    round,
    isActive: round.phase === "active" && isPageVisible,
    candleGen,
    onCandleComplete: handleCandleComplete,
  });

  usePhaseTransitionManager({
    round,
    setRound,
    setTransactions,
    setRoundHistory,
    setMultiplierHistory,
    candleGen,
    generateTxnId,
    isPageVisible,
  });

  const { placeBet, sellPosition } = useTrading({
    round,
    isConnected,
    balance,
    setBalance,
    setRound,
    setTransactions,
    generateTxnId,
    saveTransactions,
  });

  const toggleConnection = useCallback(() => {
    setIsConnected((prev) => !prev);
  }, []);

  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const timeRemaining = useMemo(() => {
    const elapsed = currentTime - round.startedAt;
    const duration = getPhaseDuration(round);
    return Math.max(0, duration - elapsed);
  }, [currentTime, round]);

  const totalPhaseDuration = getPhaseDuration(round);
  const canPlaceBet =
    (round.phase === "pregame" || round.phase === "active") && isConnected;
  const hasOpenPosition = !!round.position;

  const value: GameContextValue = {
    round,
    setRound,
    formingCandle,
    balance,
    setBalance,
    isConnected,
    toggleConnection,
    transactions,
    roundHistory,
    multiplierHistory,
    placeBet,
    sellPosition,
    timeRemaining,
    totalPhaseDuration,
    canPlaceBet,
    hasOpenPosition,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
