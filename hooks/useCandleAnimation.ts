import { useEffect, useRef, useState } from "react";
import { Candle, Round, Side } from "@/lib/types";
import { CandleGenerator } from "@/lib/candles";
import { shouldTransitionPhase } from "@/lib/roundLoop";

interface UseCandleAnimationProps {
  round: Round;
  isActive: boolean;
  candleGen: { current: CandleGenerator };
  onCandleComplete: (candle: Candle) => void;
}

export function useCandleAnimation({
  round,
  isActive,
  candleGen,
  onCandleComplete,
}: UseCandleAnimationProps) {
  const [formingCandle, setFormingCandle] = useState<Candle | null>(null);
  const formingCandleRef = useRef<Candle | null>(null);
  const candleStartTimeRef = useRef<number>(0);
  const targetCandleRef = useRef<Candle | null>(null);
  const candleCountRef = useRef<number>(0);
  const candleInterval = useRef<NodeJS.Timeout | undefined>(undefined);
  const animationFrameRef = useRef<number | undefined>(undefined);

  // Reset candle count when phase changes to active
  useEffect(() => {
    if (round.phase === "active") {
      candleCountRef.current = 0;
    }
  }, [round.phase]);

  useEffect(() => {
    if (!isActive) {
      if (candleInterval.current) {
        clearInterval(candleInterval.current);
        candleInterval.current = undefined;
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = undefined;
      }
      setFormingCandle(null);
      formingCandleRef.current = null;
      targetCandleRef.current = null;
      return;
    }

    const generateNewCandle = () => {
      if (targetCandleRef.current) {
        return;
      }

      if (shouldTransitionPhase(round)) {
        return;
      }

      const lastPrice = candleGen.current.getNextPrice(round.history);

      candleCountRef.current++;
      const candleNumber = candleCountRef.current;
      const shouldApplyBias = candleNumber <= 2;
      const biasToApply: Side | undefined = shouldApplyBias
        ? round.entry?.side
        : undefined;

      const newCandle = candleGen.current.generateCandle(
        lastPrice,
        biasToApply,
        false
      );

      targetCandleRef.current = newCandle;
      candleStartTimeRef.current = Date.now();

      setFormingCandle({
        t: newCandle.t,
        o: newCandle.o,
        h: newCandle.o,
        l: newCandle.o,
        c: newCandle.o,
      });
    };

    const animateCandle = () => {
      if (!targetCandleRef.current || !candleStartTimeRef.current) {
        animationFrameRef.current = requestAnimationFrame(animateCandle);
        return;
      }

      const elapsed = Date.now() - candleStartTimeRef.current;
      const progress = Math.min(elapsed / 1000, 1);

      if (progress < 1) {
        const intermediatePrice = candleGen.current.generateIntermediatePrice(
          targetCandleRef.current,
          progress
        );

        setFormingCandle((prev) => {
          if (!prev) return prev;
          const updated = candleGen.current.updateCandleExtremums(
            prev,
            intermediatePrice
          );
          formingCandleRef.current = updated;
          return updated;
        });
      } else {
        const finalCandle = formingCandleRef.current;
        if (!finalCandle) {
          animationFrameRef.current = requestAnimationFrame(animateCandle);
          return;
        }

        const targetCandle = targetCandleRef.current;
        const candleToSave = targetCandle
          ? {
              ...finalCandle,
              c: targetCandle.c,
            }
          : finalCandle;

        if (!shouldTransitionPhase(round)) {
          onCandleComplete(candleToSave);
        }

        setFormingCandle(null);
        formingCandleRef.current = null;
        targetCandleRef.current = null;
      }

      animationFrameRef.current = requestAnimationFrame(animateCandle);
    };

    generateNewCandle();

    candleInterval.current = setInterval(() => {
      generateNewCandle();
    }, 1000);

    animationFrameRef.current = requestAnimationFrame(animateCandle);

    return () => {
      if (candleInterval.current) {
        clearInterval(candleInterval.current);
        candleInterval.current = undefined;
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = undefined;
      }
    };
  }, [isActive, round, candleGen, onCandleComplete]);

  return formingCandle;
}
