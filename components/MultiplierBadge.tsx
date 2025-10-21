'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface MultiplierBadgeProps {
  value: number;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export default function MultiplierBadge({ value, size = 'medium', className = '' }: MultiplierBadgeProps) {
  const [prevValue, setPrevValue] = useState(value);
  const [shouldPulse, setShouldPulse] = useState(false);

  useEffect(() => {
    if (value !== prevValue) {
      setShouldPulse(true);
      setPrevValue(value);
      const timer = setTimeout(() => setShouldPulse(false), 500);
      return () => clearTimeout(timer);
    }
  }, [value, prevValue]);

  const isIncreasing = value > prevValue;

  const sizes = {
    small: 'w-12 h-12 text-sm',
    medium: 'w-16 h-16 text-lg',
    large: 'w-20 h-20 text-2xl',
  };

  return (
    <motion.div
      className={`relative ${sizes[size]} ${className}`}
      animate={shouldPulse ? { scale: [1, 1.15, 1] } : {}}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <motion.div
        className="absolute inset-0"
        animate={{ rotate: 360 }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <div
            key={angle}
            className="absolute w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#FFC700] to-[#FF7A00]"
            style={{
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${size === 'small' ? '24' : size === 'medium' ? '32' : '40'}px)`,
              boxShadow: '0 0 6px rgba(255, 199, 0, 0.8)',
            }}
          />
        ))}
      </motion.div>

      <motion.div
        className="absolute inset-0 rounded-full flex items-center justify-center font-black"
        style={{
          background: 'linear-gradient(135deg, #FFC700 0%, #FF7A00 100%)',
          boxShadow: '0 4px 16px rgba(255, 122, 0, 0.4)',
        }}
        animate={
          shouldPulse
            ? {
                boxShadow: [
                  '0 4px 16px rgba(255, 122, 0, 0.4)',
                  '0 6px 24px rgba(255, 122, 0, 0.8)',
                  '0 4px 16px rgba(255, 122, 0, 0.4)',
                ],
              }
            : {}
        }
      >
        <span className="text-black drop-shadow-sm">{value.toFixed(1)}x</span>
      </motion.div>

      {isIncreasing && shouldPulse && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255, 199, 0, 0.4) 0%, transparent 70%)',
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: [0, 1, 0], scale: [0.8, 1.5, 1.8] }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      )}
    </motion.div>
  );
}
