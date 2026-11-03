"use client";

import React, { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { motion } from "framer-motion";

const MotionNumberFlow = motion.create(NumberFlow);

interface CountdownProps {
  endDate: Date;
  startDate?: Date;
  className?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function AnimatedNumberCountdown({
  endDate,
  startDate,
  className,
}: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // The ticking digits re-render and re-measure themselves every second. That work is skipped while a finger is
    // scrolling the page (phones; see SmoothScroll) and while the countdown is hidden (the hero covered by a later
    // page), where it dropped scroll frames; the digits catch up on the next tick.
    const skip = () => {
      if (document.documentElement.hasAttribute("data-touch-scrolling")) return true;
      const el = rootRef.current;
      return !!el && typeof el.checkVisibility === "function" && !el.checkVisibility({ visibilityProperty: true });
    };
    const calculateTimeLeft = (first = false) => {
      if (!first && skip()) return;
      const start = startDate ? new Date(startDate) : new Date();
      const end = new Date(endDate);
      const difference = end.getTime() - start.getTime();

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        setTimeLeft({ days, hours, minutes, seconds });
      } else {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
        });
      }
    };

    calculateTimeLeft(true);

    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [endDate, startDate]);

  return (
    
    <div ref={rootRef} className={`flex items-center justify-center gap-2 sm:gap-4 md:gap-6 lg:gap-8 ${className}`}>
      <div className="flex flex-col items-center">
        <MotionNumberFlow
          value={timeLeft.days}
          className="font-rakkas text-[clamp(1.85rem,5.2vw,4.8rem)] max-sm:text-[clamp(2rem,9.4vw,3rem)] font-normal tracking-tight leading-none"
          format={{ minimumIntegerDigits: 2 }}
        />
        <span className="text-[0.66rem] sm:text-xs font-bold text-gray-500 uppercase tracking-wider sm:tracking-widest relative -top-3.5 sm:-top-5 md:-top-7 max-lg:!top-[calc(clamp(1.85rem,5.2vw,4.8rem)*-0.3)] max-sm:!top-[calc(clamp(2rem,9.4vw,3rem)*-0.3)]">Days</span>
      </div>

      <div className="text-[clamp(1.2rem,2.8vw,2.8rem)] font-bold leading-none opacity-70">:</div>

      <div className="flex flex-col items-center">
        <MotionNumberFlow
          value={timeLeft.hours}
          className="font-rakkas text-[clamp(1.85rem,5.2vw,4.8rem)] max-sm:text-[clamp(2rem,9.4vw,3rem)] font-normal tracking-tight leading-none"
          format={{ minimumIntegerDigits: 2 }}
        />
        <span className="text-[0.66rem] sm:text-xs font-bold text-gray-500 uppercase tracking-wider sm:tracking-widest relative -top-3.5 sm:-top-5 md:-top-7 max-lg:!top-[calc(clamp(1.85rem,5.2vw,4.8rem)*-0.3)] max-sm:!top-[calc(clamp(2rem,9.4vw,3rem)*-0.3)]">Hours</span>
      </div>

      <div className="text-[clamp(1.2rem,2.8vw,2.8rem)] font-bold leading-none opacity-70">:</div>

      <div className="flex flex-col items-center">
        <MotionNumberFlow
          value={timeLeft.minutes}
          className="font-rakkas text-[clamp(1.85rem,5.2vw,4.8rem)] max-sm:text-[clamp(2rem,9.4vw,3rem)] font-normal tracking-tight leading-none"
          format={{ minimumIntegerDigits: 2 }}
        />
        <span className="text-[0.66rem] sm:text-xs font-bold text-gray-500 uppercase tracking-wider sm:tracking-widest relative -top-3.5 sm:-top-5 md:-top-7 max-lg:!top-[calc(clamp(1.85rem,5.2vw,4.8rem)*-0.3)] max-sm:!top-[calc(clamp(2rem,9.4vw,3rem)*-0.3)]">Minutes</span>
      </div>

      <div className="text-[clamp(1.2rem,2.8vw,2.8rem)] font-bold leading-none opacity-70">:</div>

      <div className="flex flex-col items-center">
        <MotionNumberFlow
          value={timeLeft.seconds}
          className="font-rakkas text-[clamp(1.85rem,5.2vw,4.8rem)] max-sm:text-[clamp(2rem,9.4vw,3rem)] font-normal tracking-tight leading-none"
          format={{ minimumIntegerDigits: 2 }}
        />
        <span className="text-[0.66rem] sm:text-xs font-bold text-gray-500 uppercase tracking-wider sm:tracking-widest relative -top-3.5 sm:-top-5 md:-top-7 max-lg:!top-[calc(clamp(1.85rem,5.2vw,4.8rem)*-0.3)] max-sm:!top-[calc(clamp(2rem,9.4vw,3rem)*-0.3)]">Seconds</span>
      </div>
    </div>
  );
}
