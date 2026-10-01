"use client";

import React from "react";
import AnimatedNumberCountdown from "@/components/ui/countdown-number";
import { motion } from "framer-motion";

interface CountdownWrapperProps {
  targetDate?: Date;
  className?: string;
}

export default function Countdown({
  targetDate = new Date("2026-11-20T10:00:00"),
  className = "",
}: CountdownWrapperProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 2.3 }}
      className={`flex flex-col items-center justify-center text-center z-20 ${className}`}
    >
      {/* Traditional Rajasthani Tagline */}
      <div className="mb-2 sm:mb-3 flex items-center gap-2">
        <span className="h-px w-6 sm:w-12 bg-gradient-to-r from-transparent to-[#d4af37]" />
        <span className="font-yatra text-sm sm:text-base md:text-lg text-[#f5d77f] tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          पधारो सा • THE ROYAL CELEBRATION BEGINS IN
        </span>
        <span className="h-px w-6 sm:w-12 bg-gradient-to-l from-transparent to-[#d4af37]" />
      </div>

      {/* Countdown display */}
      <div className="text-[#fdf2d0] drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
        <AnimatedNumberCountdown
          endDate={targetDate}
          className="font-yatra text-2xl sm:text-4xl md:text-5xl [&_.text-gray-500]:text-[#e6ca65] [&_.text-gray-500]:font-sans [&_.text-gray-500]:uppercase [&_.text-gray-500]:tracking-wider [&_.text-gray-500]:text-xs sm:[&_.text-gray-500]:text-sm [&_.text-2xl]:text-[#d4af37]"
        />
      </div>
    </motion.div>
  );
}
