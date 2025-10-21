'use client';

import { useEffect, useRef, useState } from 'react';
import { Candle } from '@/lib/types';

interface CandlesProps {
  history: Candle[];
  priceStart: number;
  currentCandle?: Candle | null;
  width?: number;
  height?: number;
}

export default function Candles({ history, priceStart, currentCandle, width, height }: CandlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 400 });

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: containerWidth, height: containerHeight } = entry.contentRect;

        setDimensions({
          width: width || containerWidth,
          height: height || containerHeight,
        });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, [width, height]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', {
      alpha: false,
      desynchronized: true
    });
    if (!ctx) return;

    const canvasWidth = dimensions.width;
    const canvasHeight = dimensions.height;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasWidth * dpr;
    canvas.height = canvasHeight * dpr;
    ctx.scale(dpr, dpr);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.fillStyle = '#171A20';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const allCandles = currentCandle ? [...history, currentCandle] : history;
    if (allCandles.length === 0) return;

    let minMultiplier = Infinity;
    let maxMultiplier = -Infinity;
    allCandles.forEach((c) => {
      const lowMultiplier = c.l / priceStart;
      const highMultiplier = c.h / priceStart;
      minMultiplier = Math.min(minMultiplier, lowMultiplier);
      maxMultiplier = Math.max(maxMultiplier, highMultiplier);
    });

    minMultiplier = Math.min(minMultiplier, 1.0);
    maxMultiplier = Math.max(maxMultiplier, 1.0);

    const multiplierRange = maxMultiplier - minMultiplier;
    const padding = multiplierRange * 0.12;
    minMultiplier -= padding;
    maxMultiplier += padding;

    const totalCandles = Math.max(60, allCandles.length);
    const candleWidth = canvasWidth / totalCandles;

    const bodyWidth = Math.max(4, Math.min(16, candleWidth * 0.65));

    ctx.strokeStyle = 'rgba(42, 47, 58, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    for (let i = 1; i < 5; i++) {
      const y = (canvasHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(42, 47, 58, 0.6)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, canvasHeight - 1);
    ctx.lineTo(canvasWidth, canvasHeight - 1);
    ctx.stroke();
    ctx.setLineDash([]);

    const drawCandle = (candle: Candle, index: number) => {
      const x = index * candleWidth + candleWidth / 2;

      const highMultiplier = candle.h / priceStart;
      const lowMultiplier = candle.l / priceStart;
      const openMultiplier = candle.o / priceStart;
      const closeMultiplier = candle.c / priceStart;

      const yHigh = canvasHeight - ((highMultiplier - minMultiplier) / (maxMultiplier - minMultiplier)) * canvasHeight;
      const yLow = canvasHeight - ((lowMultiplier - minMultiplier) / (maxMultiplier - minMultiplier)) * canvasHeight;
      const yOpen = canvasHeight - ((openMultiplier - minMultiplier) / (maxMultiplier - minMultiplier)) * canvasHeight;
      const yClose = canvasHeight - ((closeMultiplier - minMultiplier) / (maxMultiplier - minMultiplier)) * canvasHeight;

      const isUp = candle.c >= candle.o;
      const color = isUp ? '#3AD26B' : '#FF4D4F';

      ctx.strokeStyle = '#6B7280';
      ctx.lineWidth = Math.max(1, Math.min(2, bodyWidth * 0.15));

      const bodyTop = Math.min(yOpen, yClose);
      const bodyBottom = Math.max(yOpen, yClose);

      if (yHigh < bodyTop) {
        ctx.beginPath();
        ctx.moveTo(x, yHigh);
        ctx.lineTo(x, bodyTop);
        ctx.stroke();
      }

      if (yLow > bodyBottom) {
        ctx.beginPath();
        ctx.moveTo(x, bodyBottom);
        ctx.lineTo(x, yLow);
        ctx.stroke();
      }

      const bodyHeight = Math.abs(yClose - yOpen);
      const bodyY = Math.min(yOpen, yClose);
      const radius = Math.max(2, Math.min(4, bodyWidth * 0.3));

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x - bodyWidth / 2, bodyY, bodyWidth, Math.max(bodyHeight, 1), radius);
      ctx.fill();
    };

    history.forEach((candle, i) => {
      drawCandle(candle, i);
    });

    if (currentCandle) {
      const lastHistoryCandle = history[history.length - 1];

      const isDuplicate = lastHistoryCandle &&
        lastHistoryCandle.t === currentCandle.t &&
        lastHistoryCandle.o === currentCandle.o &&
        lastHistoryCandle.c === currentCandle.c;

      if (!isDuplicate) {
        drawCandle(currentCandle, history.length);
      }
    }

    ctx.fillStyle = '#8B93A7';
    ctx.font = '12px -apple-system, system-ui';
    ctx.textAlign = 'left';

    ctx.fillText(`${maxMultiplier.toFixed(2)}x`, 8, 16);

    ctx.fillText(`${minMultiplier.toFixed(2)}x`, 8, canvasHeight - 8);

    const y1x = canvasHeight - ((1.0 - minMultiplier) / (maxMultiplier - minMultiplier)) * canvasHeight;
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(255, 199, 0, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y1x);
    ctx.lineTo(canvasWidth, y1x);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#FFC700';
    ctx.font = 'bold 12px -apple-system, system-ui';
    ctx.fillText('1.00x', 8, y1x - 5);

    const lastCandle = currentCandle || (history.length > 0 ? history[history.length - 1] : null);
    if (lastCandle) {
      const lastPrice = lastCandle.c;
      const lastMultiplier = lastPrice / priceStart;
      const yPrice = canvasHeight - ((lastMultiplier - minMultiplier) / (maxMultiplier - minMultiplier)) * canvasHeight;
      const isUp = lastCandle.c >= lastCandle.o;

      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(42, 47, 58, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, yPrice);
      ctx.lineTo(canvasWidth, yPrice);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isUp ? '#3AD26B' : '#FF4D4F';
      ctx.font = 'bold 18px -apple-system, system-ui';
      ctx.textAlign = 'right';
      ctx.fillText(`${lastMultiplier.toFixed(2)}x`, canvasWidth - 8, yPrice - 8);
    }
  }, [history, priceStart, currentCandle, dimensions]);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden">
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block'
        }}
      />
    </div>
  );
}
