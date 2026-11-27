"use client";

import React from "react";
import AnimatedNumberCountdown from "@/components/ui/countdown-number";
import { motion } from "framer-motion";
import { FEST_DATES, FEST_VENUE } from "@/lib/fest";

interface CountdownWrapperProps {
  targetDate?: Date;
  className?: string;
}

export default function Countdown({
  targetDate,
  className = "",
}: CountdownWrapperProps) {
  const resolvedTargetDate = targetDate ?? new Date(FEST_DATES.countdownDeadline);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 2.3 }}
      className={`relative flex flex-col items-center justify-center text-center z-20 ${className}`}
    >
      {/* a very light blur that softens the clouds drifting behind the timer, feathered at the edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -inset-y-3 -z-10 backdrop-blur-[2px] sm:-inset-x-10 sm:-inset-y-5"
        style={{
          WebkitMaskImage: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 45%, transparent 100%)",
          maskImage: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 45%, transparent 100%)",
        }}
      />

      {/* Countdown display */}
      <div className="text-[#f3e2c0] drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] max-w-[94vw]">
        <AnimatedNumberCountdown
          endDate={resolvedTargetDate}
          className="font-yatra text-xl min-[360px]:text-2xl sm:text-4xl md:text-5xl [&_.text-gray-500]:text-[#f5d77f] [&_.text-gray-500]:font-sans [&_.text-gray-500]:font-bold [&_.text-gray-500]:uppercase [&_.text-gray-500]:tracking-wider [&_.text-gray-500]:text-[9px] min-[360px]:[&_.text-gray-500]:text-[10px] sm:[&_.text-gray-500]:text-xs md:[&_.text-gray-500]:text-sm [&_.text-2xl]:text-[#d4af37]"
        />
      </div>

      {/* Fest Venue & Date Tagline */}
      <div className="mt-1 sm:mt-2 md:mt-2.5 flex items-center justify-center gap-1.5 sm:gap-2 px-2">
        <span className="h-px w-3 sm:w-6 md:w-8 bg-gradient-to-r from-transparent to-[#d4af37]/70" />
        <p className="font-cinzel text-[10px] min-[360px]:text-[11px] sm:text-xs md:text-sm text-[#f5d77f] tracking-widest uppercase font-semibold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] text-center text-balance">
          {FEST_VENUE.heroTagline}
        </p>
        <span className="h-px w-3 sm:w-6 md:w-8 bg-gradient-to-l from-transparent to-[#d4af37]/70" />
      </div>
    </motion.div>
  );
}
