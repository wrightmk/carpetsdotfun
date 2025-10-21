import { Candle, Side } from './types';
import { SeededRNG } from './rng';

export class CandleGenerator {
  private rng: SeededRNG;
  private basePrice: number;

  constructor(seed?: number, basePrice: number = 1.8) {
    this.rng = new SeededRNG(seed);
    this.basePrice = basePrice;
  }

  generateCandle(
    prevClose: number,
    bias?: Side,
    isDecisive: boolean = false
  ): Candle {
    const t = Date.now();
    const volatility = isDecisive ? 0.08 : 0.04;

    let direction = 0;
    if (isDecisive && bias) {
      direction = bias === 'long' ? 1 : -1;
    } else if (bias) {
      direction = bias === 'long' ? 0.9 : -0.9;
    } else {
      direction = this.rng.range(-1, 1);
    }

    const change = direction * volatility * prevClose;
    const close = prevClose + change;
    const open = prevClose;

    const high = Math.max(open, close);
    const low = Math.min(open, close);

    return { t, o: open, h: high, l: low, c: close };
  }

  generateIntermediatePrice(
    candle: Candle,
    progress: number
  ): number {
    const targetClose = candle.c;
    const open = candle.o;
    const range = targetClose - open;

    const easeInOutCubic = (t: number): number => {
      return t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    const easedProgress = easeInOutCubic(progress);

    const waveAmplitude = (1 - progress) * 0.12;
    const wave1 = Math.sin(progress * Math.PI * 6) * waveAmplitude;
    const wave2 = Math.sin(progress * Math.PI * 13) * waveAmplitude * 0.3;
    const combinedWave = wave1 + wave2;

    const currentPrice = open + (range * easedProgress) + (range * combinedWave);

    return currentPrice;
  }

  updateCandleExtremums(candle: Candle, currentPrice: number): Candle {
    return {
      ...candle,
      h: Math.max(candle.h, currentPrice),
      l: Math.min(candle.l, currentPrice),
      c: currentPrice,
    };
  }

  generateInitialHistory(count: number = 50): Candle[] {
    const history: Candle[] = [];
    let currentPrice = this.basePrice;

    for (let i = 0; i < count; i++) {
      const candle = this.generateCandle(currentPrice);
      history.push(candle);
      currentPrice = candle.c;
    }

    return history;
  }

  getNextPrice(history: Candle[]): number {
    return history[history.length - 1]?.c || this.basePrice;
  }
}
