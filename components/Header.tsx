"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { MultiplierRecord } from "@/lib/localStorage";

interface HeaderProps {
  balance: number;
  isConnected: boolean;
  onToggleConnect: () => void;
  multiplierHistory?: MultiplierRecord[];
}

export default function Header({
  balance,
  isConnected,
  onToggleConnect,
  multiplierHistory = [],
}: HeaderProps) {
  const previousRound = multiplierHistory[0] || null;

  return (
    <header
      className="bg-[#1D2129] border-b p-[2.5rem]"
      style={{ borderColor: "var(--color-stroke)" }}
    >
      <div className="h-14 !px-3 sm:!px-4 lg:!px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image
            src="/carpet.svg"
            alt="Carpets.fun Logo"
            width={32}
            height={32}
            className="w-8 h-8"
          />
          <div
            className="text-lg font-bold hidden sm:block"
            style={{ color: "var(--color-text)" }}
          >
            CARPETS.FUN
          </div>
        </div>

        <div className="flex items-center gap-[1rem]">
          <div className="text-right ml-2">
            <div className="text-xs" style={{ color: "var(--color-mute)" }}>
              Balance
            </div>
            <div
              className="text-sm font-semibold"
              style={{ color: "var(--color-text)" }}
            >
              {balance.toFixed(3)} SOL
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05, filter: "brightness(1.1)" }}
            whileTap={{ scale: 0.98 }}
            onClick={onToggleConnect}
            className="!px-5 !py-2 rounded-full font-semibold text-sm transition-all"
            style={{
              backgroundColor: isConnected
                ? "var(--color-up)"
                : "var(--color-orange)",
              color: "#000",
            }}
          >
            {isConnected ? "Disconnect" : "Connect"}
          </motion.button>
        </div>
      </div>

      <div
        className="h-12 !px-3 sm:!px-4 lg:!px-6 border-t flex items-center gap-[1.5rem] overflow-x-auto"
        style={{ borderColor: "var(--color-stroke)" }}
      >
        {previousRound ? (
          <div className="flex items-center gap-2 !px-3 !py-1 rounded-lg bg-[#2A2F3A]">
            <span
              className="text-xs uppercase tracking-wide"
              style={{ color: "var(--color-mute)" }}
            >
              Previous
            </span>
            <div
              className="!px-2 !py-1 rounded border flex items-center gap-1"
              style={{
                backgroundColor:
                  previousRound.side === "long"
                    ? "rgba(58, 210, 107, 0.15)"
                    : "rgba(255, 77, 79, 0.15)",
                borderColor:
                  previousRound.side === "long"
                    ? "var(--color-up)"
                    : "var(--color-down)",
              }}
            >
              <span
                className="text-xs font-bold"
                style={{
                  color:
                    previousRound.side === "long"
                      ? "var(--color-up)"
                      : "var(--color-down)",
                }}
              >
                {previousRound.multiplier.toFixed(2)}x
              </span>
              <span
                className="text-[9px]"
                style={{ color: "var(--color-mute)" }}
              >
                {previousRound.side === "long" ? "↑" : "↓"}
              </span>
            </div>
          </div>
        ) : (
          <span
            className="text-xs uppercase tracking-wide"
            style={{ color: "var(--color-mute)" }}
          >
            No previous multipliers yet
          </span>
        )}

        <div className="flex gap-2 overflow-x-auto">
          {multiplierHistory.slice(0, 10).map((record) => {
            let bgColor = "rgba(58, 210, 107, 0.1)";
            let borderColor = "var(--color-up)";
            let textColor = "var(--color-up)";

            if (record.side === "short") {
              bgColor = "rgba(255, 77, 79, 0.1)";
              borderColor = "var(--color-down)";
              textColor = "var(--color-down)";
            }

            if (record.multiplier >= 4.0) {
              bgColor = "rgba(255, 122, 0, 0.15)";
              borderColor = "#FF7A00";
              textColor = "#FF7A00";
            } else if (record.multiplier >= 3.0) {
              bgColor = "rgba(255, 199, 0, 0.15)";
              borderColor = "#FFC700";
              textColor = "#FFC700";
            }

            return (
              <div
                key={record.id}
                className="flex-shrink-0 w-16 h-8 rounded border flex items-center justify-center"
                style={{
                  backgroundColor: bgColor,
                  borderColor: borderColor,
                }}
                title={`Round ${record.roundId} - ${record.side} - ${record.percentChange}%`}
              >
                <span
                  className="text-[10px] font-bold"
                  style={{ color: textColor }}
                >
                  {record.multiplier.toFixed(2)}x
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
