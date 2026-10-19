"use client";

import React from "react";
import AnimatedNumberCountdown from "@/components/ui/countdown-number";
import { motion } from "framer-motion";

interface CountdownWrapperProps {
  targetDate?: Date;
  className?: string;
}

export default function Countdown({
  targetDate = new Date("2026-11-27T10:00:00"),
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
      <div className="mt-1.5 sm:mt-2 md:mt-2.5 mb-1.5 sm:mb-2 md:mb-3 flex items-center justify-center gap-1.5 sm:gap-2 px-2 max-w-[94vw]">
        <span className="h-px w-3 sm:w-6 md:w-12 bg-gradient-to-r from-transparent to-[#d4af37]" />
        <span className="font-yatra text-[10px] sm:text-xs md:text-base lg:text-lg text-[#f5d77f] tracking-wider sm:tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] whitespace-nowrap">
          पधारो सा • THE ROYAL CELEBRATION BEGINS IN
        </span>
        <span className="h-px w-3 sm:w-6 md:w-12 bg-gradient-to-l from-transparent to-[#d4af37]" />
      </div>

      {/* Countdown display */}
      <div className="text-[#fdf2d0] drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] max-w-[94vw]">
        <AnimatedNumberCountdown
          endDate={targetDate}
          className="font-yatra text-2xl sm:text-4xl md:text-5xl [&_.text-gray-500]:text-[#f5d77f] [&_.text-gray-500]:font-sans [&_.text-gray-500]:font-bold [&_.text-gray-500]:uppercase [&_.text-gray-500]:tracking-wider [&_.text-gray-500]:text-[10px] sm:[&_.text-gray-500]:text-xs md:[&_.text-gray-500]:text-sm [&_.text-2xl]:text-[#d4af37]"
        />
      </div>

      {/* Fest Date */}
      <div className="mt-1.5 sm:mt-2 md:mt-2.5 flex items-center justify-center gap-1.5 sm:gap-2 px-2">
        <span className="h-px w-3 sm:w-6 md:w-8 bg-gradient-to-r from-transparent to-[#d4af37]/70" />
        <span className="font-yatra text-xs sm:text-sm md:text-base text-[#f5d77f] tracking-widest uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          27th of november 2026
        </span>
        <span className="h-px w-3 sm:w-6 md:w-8 bg-gradient-to-l from-transparent to-[#d4af37]/70" />
      </div>
    </motion.div>
  );
}
