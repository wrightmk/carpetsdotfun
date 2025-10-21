"use client";

import { motion } from "framer-motion";

interface ConnectWalletSectionProps {
  toggleConnection: () => void;
}

export default function ConnectWalletSection({
  toggleConnection,
}: ConnectWalletSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative overflow-hidden"
    >
      <motion.div
        animate={{
          opacity: [0.3, 0.6, 0.3],
          scale: [0.98, 1.02, 0.98],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 bg-gradient-to-r from-[#FF7A00]/20 via-[#FF4D4F]/20 to-[#FF7A00]/20 rounded-2xl blur-2xl"
      />

      <div className="relative bg-gradient-to-br from-[#171A20] via-[#1D2129] to-[#171A20] rounded-2xl !p-4 sm:!p-5 lg:!p-6 overflow-hidden shadow-2xl">
        <motion.div
          animate={{
            rotate: [0, 360],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -inset-[2px] bg-gradient-to-r from-[#FF7A00] via-[#FF4D4F] to-[#FF7A00] rounded-2xl opacity-40 blur-sm"
          style={{ zIndex: -1 }}
        />

        <div className="absolute inset-0 rounded-2xl border-2 border-[#FF7A00]/40" />

        <motion.div
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-0 rounded-2xl border-2 border-[#FF7A00]/30"
        />

        <motion.div
          animate={{
            backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 opacity-5"
          style={{
            background:
              "linear-gradient(90deg, #FF7A00, #FF4D4F, #FF7A00, #FF4D4F)",
            backgroundSize: "200% 100%",
          }}
        />

        <div className="relative z-10 flex flex-col items-center gap-3 sm:gap-4 lg:gap-4">
          <WalletIcon />

          <div className="text-center space-y-1.5 sm:space-y-2">
            <motion.h3
              animate={{
                opacity: [0.9, 1, 0.9],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="text-xl sm:text-2xl lg:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FF7A00] via-[#FF9500] to-[#FF7A00] uppercase tracking-tight"
              style={{
                backgroundSize: "200% auto",
              }}
            >
              Ready to Start Trading?
            </motion.h3>
            <p className="text-xs sm:text-sm lg:text-base text-[#D9DEE7]/80 max-w-md mx-auto leading-relaxed font-medium">
              Connect your wallet to place bets and join the action
            </p>
          </div>

          <ConnectButton onClick={toggleConnection} />

          <BadgeRow />
        </div>

        <FloatingParticles />
      </div>
    </motion.div>
  );
}

function WalletIcon() {
  return (
    <motion.div
      animate={{
        y: [0, -6, 0],
      }}
      transition={{
        duration: 2.5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="relative"
    >
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 blur-2xl bg-gradient-to-r from-[#FF7A00] to-[#FF4D4F] rounded-full"
      />
      <motion.div
        animate={{
          rotate: [0, 180, 360],
          scale: [1, 1.15, 1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute inset-0 blur-xl bg-gradient-to-r from-[#FF7A00] to-[#FF4D4F] rounded-full opacity-50"
      />

      <div className="relative w-14 h-14 sm:w-16 sm:h-16 lg:w-18 lg:h-18 flex items-center justify-center bg-gradient-to-br from-[#FF7A00] via-[#FF8C00] to-[#FF4D4F] rounded-2xl shadow-2xl">
        <svg
          className="w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 text-[#0E0F12]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          strokeWidth={2.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3"
          />
        </svg>
      </div>

      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          animate={{
            rotate: [0, 360],
          }}
          transition={{
            duration: 3 + i,
            repeat: Infinity,
            ease: "linear",
            delay: i * 0.3,
          }}
          className="absolute inset-0"
        >
          <div
            className="absolute w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FF7A00] shadow-lg"
            style={{
              top: "50%",
              left: "100%",
              transform: "translate(-50%, -50%)",
              boxShadow: "0 0 10px rgba(255, 122, 0, 0.8)",
            }}
          />
        </motion.div>
      ))}
    </motion.div>
  );
}

function ConnectButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{
        scale: 1.05,
        boxShadow:
          "0 15px 50px rgba(255, 122, 0, 0.5), 0 0 40px rgba(255, 122, 0, 0.4)",
      }}
      whileTap={{ scale: 0.97 }}
      className="relative mt-1 !px-8 sm:!px-10 lg:!px-12 !py-3 sm:!py-3.5 lg:!py-4 text-sm sm:text-base lg:text-lg font-black rounded-full bg-gradient-to-r from-[#FF7A00] to-[#FF9500] text-[#0E0F12] transition-all shadow-2xl uppercase tracking-wide overflow-hidden group"
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
        initial={{ x: "-100%" }}
        whileHover={{
          x: "100%",
          transition: { duration: 0.6, ease: "easeInOut" },
        }}
      />

      <motion.div
        className="absolute inset-0 rounded-full bg-white/20"
        initial={{ opacity: 0 }}
        whileHover={{
          opacity: [0, 0.3, 0],
          transition: { duration: 1, repeat: Infinity },
        }}
      />

      <span className="relative z-10 flex items-center justify-center gap-2">
        <span>Connect Wallet</span>
        <motion.span
          animate={{ x: [0, 5, 0] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="text-lg sm:text-xl"
        >
          →
        </motion.span>
      </span>
    </motion.button>
  );
}

function BadgeRow() {
  const badges = [
    { color: "#4A6B54", label: "Secure" },
    { color: "#FF7A00", label: "Fast" },
    { color: "#FF4D4F", label: "Reliable" },
  ];

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mt-1">
      {badges.map((badge) => (
        <motion.div
          key={badge.label}
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-1.5 !px-2.5 !py-1 sm:!px-3 sm:!py-1.5 rounded-full text-xs text-[#D9DEE7]/70 font-medium"
          style={{
            backgroundColor: `${badge.color}${badge.color === "#4A6B54" ? "20" : "10"}`,
            border: `1px solid ${badge.color}${badge.color === "#4A6B54" ? "40" : "30"}`,
          }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: badge.color }}
          />
          <span>{badge.label}</span>
        </motion.div>
      ))}
    </div>
  );
}

function FloatingParticles() {
  return (
    <>
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -120],
            opacity: [0, 0.6, 0],
            scale: [0, 1, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: i * 0.4,
            ease: "easeOut",
          }}
          className="absolute w-1 h-1 bg-[#FF7A00] rounded-full"
          style={{
            left: `${10 + i * 11}%`,
            bottom: 0,
            boxShadow: "0 0 8px rgba(255, 122, 0, 0.8)",
          }}
        />
      ))}
    </>
  );
}
