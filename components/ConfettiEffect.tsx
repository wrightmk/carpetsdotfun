'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface ConfettiEffectProps {
  isWin: boolean;
}

export default function ConfettiEffect({ isWin }: ConfettiEffectProps) {
  const confetti = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      rotation: Math.random() * 360,
      scale: Math.random() * 0.5 + 0.5,
      delay: Math.random() * 0.3,
      duration: Math.random() * 1 + 1.5,
      color: isWin
        ? ['#10b981', '#22c55e', '#84cc16', '#ffc700'][Math.floor(Math.random() * 4)]
        : ['#ef4444', '#f87171', '#dc2626'][Math.floor(Math.random() * 3)],
    }));
  }, [isWin]);

  if (!isWin) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {confetti.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute w-3 h-3 rounded-sm"
          style={{
            left: `${particle.x}%`,
            top: '-10%',
            backgroundColor: particle.color,
            transform: `rotate(${particle.rotation}deg) scale(${particle.scale})`,
          }}
          animate={{
            y: ['0vh', '110vh'],
            x: [0, Math.sin(particle.id) * 50],
            rotate: [particle.rotation, particle.rotation + 360],
            opacity: [1, 1, 0.5, 0],
          }}
          transition={{
            duration: particle.duration,
            ease: 'linear',
            delay: particle.delay,
          }}
        />
      ))}
    </div>
  );
}
