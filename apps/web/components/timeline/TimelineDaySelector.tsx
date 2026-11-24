"use client";

import React from "react";
import { motion } from "framer-motion";
import { Calendar } from "lucide-react";

interface TimelineDaySelectorProps {
  activeDay: 1 | 2 | "all";
  onChangeDay: (day: 1 | 2 | "all") => void;
  day1Count: number;
  day2Count: number;
}

export default function TimelineDaySelector({
  activeDay,
  onChangeDay,
  day1Count,
  day2Count,
}: TimelineDaySelectorProps) {
  const totalCount = day1Count + day2Count;

  return (
    <div className="flex justify-center w-full py-1">
      <div
        role="tablist"
        aria-label="Festival Days"
        className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-[#d4af37]/30 bg-[#19050f]/85 p-1 shadow-[0_4px_16px_rgba(0,0,0,0.4)] backdrop-blur-md"
      >
        {/* DAY 01 */}
        <button
          type="button"
          role="tab"
          aria-selected={activeDay === 1}
          onClick={() => onChangeDay(1)}
          className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 sm:px-5 sm:py-2 text-[12px] sm:text-[13px] font-cinzel font-bold tracking-wider transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5d77f] ${
            activeDay === 1
              ? "text-[#2b0816]"
              : "text-[#e8d7a7]/85 hover:text-[#fff5db] hover:bg-white/[0.04]"
          }`}
        >
          {activeDay === 1 && (
            <motion.div
              layoutId="dayPillIndicator"
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="absolute inset-0 rounded-full bg-gradient-to-r from-[#ffe6a8] via-[#f5d77f] to-[#d4af37] shadow-[0_2px_12px_rgba(245,215,127,0.35)]"
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            <Calendar size={13} className={activeDay === 1 ? "text-[#2b0816]" : "text-[#d4af37]"} />
            <span>DAY 01 <span className="hidden sm:inline font-normal text-[11px] opacity-80">· Sat, 28 Nov</span></span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-mono font-bold ${
                activeDay === 1 ? "bg-[#380b18] text-[#ffe6a8]" : "bg-black/30 text-[#e8d7a7]/80"
              }`}
            >
              {day1Count}
            </span>
          </span>
        </button>

        {/* DAY 02 */}
        <button
          type="button"
          role="tab"
          aria-selected={activeDay === 2}
          onClick={() => onChangeDay(2)}
          className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 sm:px-5 sm:py-2 text-[12px] sm:text-[13px] font-cinzel font-bold tracking-wider transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5d77f] ${
            activeDay === 2
              ? "text-[#2b0816]"
              : "text-[#e8d7a7]/85 hover:text-[#fff5db] hover:bg-white/[0.04]"
          }`}
        >
          {activeDay === 2 && (
            <motion.div
              layoutId="dayPillIndicator"
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="absolute inset-0 rounded-full bg-gradient-to-r from-[#ffe6a8] via-[#f5d77f] to-[#d4af37] shadow-[0_2px_12px_rgba(245,215,127,0.35)]"
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            <Calendar size={13} className={activeDay === 2 ? "text-[#2b0816]" : "text-[#d4af37]"} />
            <span>DAY 02 <span className="hidden sm:inline font-normal text-[11px] opacity-80">· Sun, 29 Nov</span></span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-mono font-bold ${
                activeDay === 2 ? "bg-[#380b18] text-[#ffe6a8]" : "bg-black/30 text-[#e8d7a7]/80"
              }`}
            >
              {day2Count}
            </span>
          </span>
        </button>

        {/* ALL MOMENTS */}
        <button
          type="button"
          role="tab"
          aria-selected={activeDay === "all"}
          onClick={() => onChangeDay("all")}
          className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-[12px] sm:text-[13px] font-cinzel font-bold tracking-wider transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5d77f] ${
            activeDay === "all"
              ? "text-[#2b0816]"
              : "text-[#e8d7a7]/85 hover:text-[#fff5db] hover:bg-white/[0.04]"
          }`}
        >
          {activeDay === "all" && (
            <motion.div
              layoutId="dayPillIndicator"
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="absolute inset-0 rounded-full bg-gradient-to-r from-[#ffe6a8] via-[#f5d77f] to-[#d4af37] shadow-[0_2px_12px_rgba(245,215,127,0.35)]"
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            <span>ALL</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-mono font-bold ${
                activeDay === "all" ? "bg-[#380b18] text-[#ffe6a8]" : "bg-black/30 text-[#e8d7a7]/80"
              }`}
            >
              {totalCount}
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
