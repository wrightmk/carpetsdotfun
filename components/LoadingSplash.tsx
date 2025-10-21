"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

interface LoadingSplashProps {
  onComplete: () => void;
}

export default function LoadingSplash({ onComplete }: LoadingSplashProps) {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 97) {
          clearInterval(interval);
          setTimeout(() => {
            setIsVisible(false);
            setTimeout(onComplete, 300);
          }, 200);
          return 97;
        }
        return prev + Math.random() * 15;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          style={{ backgroundColor: "var(--color-bg)" }}
        >
          <motion.div
            className="absolute"
            animate={{
              x: [0, 120, 180, 120, 0, -120, -180, -120, 0],
              y: [-140, -100, 0, 100, 140, 100, 0, -100, -140],
              rotate: [0, 45, 90, 135, 180, 225, 270, 315, 360],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              filter: "drop-shadow(0 0 20px rgba(139, 92, 246, 0.5))",
            }}
          >
            <motion.div
              className="absolute inset-0"
              animate={{
                opacity: [0.15, 0.25, 0.15],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{
                transform: "translate(-8px, -8px)",
              }}
            >
              <Image
                src="/carpet.svg"
                alt=""
                width={80}
                height={80}
                className="w-20 h-20"
              />
            </motion.div>

            <motion.div
              className="absolute inset-0"
              animate={{
                opacity: [0.2, 0.35, 0.2],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.1,
              }}
              style={{
                transform: "translate(-4px, -4px)",
              }}
            >
              <Image
                src="/carpet.svg"
                alt=""
                width={80}
                height={80}
                className="w-20 h-20"
              />
            </motion.div>

            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.9, 1, 0.9],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Image
                src="/carpet.svg"
                alt="Carpets.fun Logo"
                width={80}
                height={80}
                className="w-20 h-20"
              />
            </motion.div>
          </motion.div>

          <div className="text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mb-6 flex flex-col items-center gap-4"
            >
              <div
                className="text-6xl font-bold tracking-tight"
                style={{ color: "var(--color-text)" }}
              >
                CARPETS.FUN
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-sm font-medium"
              style={{ color: "var(--color-mute)" }}
            >
              Loading assets… {Math.min(97, Math.floor(progress))}%
            </motion.div>
          </div>

          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{
              opacity: [0.03, 0.06, 0.03],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              background:
                "radial-gradient(circle at center, rgba(139, 92, 246, 0.2) 0%, transparent 70%)",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
