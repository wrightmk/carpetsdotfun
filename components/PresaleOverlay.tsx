"use client";

import { motion } from "framer-motion";
import MultiplierBadge from "./MultiplierBadge";

interface PresaleOverlayProps {
  timeRemaining: number; // in milliseconds
  roundNumber: number;
}

export default function PresaleOverlay({
  timeRemaining,
  roundNumber,
}: PresaleOverlayProps) {
  const seconds = Math.floor(timeRemaining / 1000);
  const milliseconds = Math.floor((timeRemaining % 1000) / 10); // Get centiseconds (00-99)
  const randomMultiplier = 2 + Math.random() * 3; // 2x - 5x
  const isUrgent = seconds <= 3;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <div className="text-center space-y-6 px-4">
        <motion.h2
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-5xl md:text-7xl font-black tracking-tight"
          style={{
            color: "#FFFFFF",
            textShadow: "0 4px 12px rgba(0,0,0,0.5)",
          }}
        >
          PRESALE
        </motion.h2>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-lg md:text-xl text-[#3AD26B] font-semibold max-w-md mx-auto"
        >
          Buy a guaranteed position at{" "}
          <span className="text-[#FFC700]">1.00x</span> before the round starts
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="text-sm text-[#8B93A7] mb-2">Next round in...</div>
          <div className="relative inline-block">
            <div
              className={`text-6xl md:text-8xl font-black ${
                isUrgent ? "animate-pulse" : ""
              } flex items-baseline`}
              style={{
                filter: isUrgent
                  ? "drop-shadow(0 0 20px rgba(255, 199, 0, 0.6))"
                  : "drop-shadow(0 4px 12px rgba(0,0,0,0.3))",
              }}
            >
              <span
                style={{
                  backgroundImage: isUrgent
                    ? "linear-gradient(135deg, #FF4D4F 0%, #FFC700 100%)"
                    : "linear-gradient(135deg, #FFC700 0%, #FF7A00 50%, #FF4D4F 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                {seconds}
              </span>
              <span
                className="text-4xl md:text-5xl ml-1"
                style={{
                  backgroundImage: isUrgent
                    ? "linear-gradient(135deg, #FF4D4F 0%, #FFC700 100%)"
                    : "linear-gradient(135deg, #FFC700 0%, #FF7A00 50%, #FF4D4F 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  color: "transparent",
                  opacity: 0.8,
                }}
              >
                .{milliseconds.toString().padStart(2, "0")} s
              </span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xs text-[#8B93A7]"
        >
          Round #{roundNumber}
        </motion.div>
      </div>

      <motion.div
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
        className="absolute bottom-8 left-8"
      >
        <MultiplierBadge value={randomMultiplier} size="large" />
      </motion.div>
    </motion.div>
  );
}
