"use client";

import React, { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { motion } from "framer-motion";
import { getLenis } from "@/lib/smooth-scroll";

const MotionNumberFlow = motion.create(NumberFlow);

/**
 * NumberFlow spins its digits by animating CSS custom properties, which no browser can run on the GPU: every frame of a
 * spin is a style and layer update on the main thread. With the seconds changing every second, its default 900ms spin
 * kept the hero busy nearly all the time (most of the work the hero did while the page sat still, and the lag on
 * scrolling back up to it). Its own curve, kept here, is ~99% of the way there by 60% of its time, so the same curve
 * over 550ms looks the same and leaves the page idle for half of every second.
 */
const DIGIT_TIMING: EffectTiming = {
  duration: 550,
  easing:
    "linear(0,.005,.019,.039,.066,.096,.129,.165,.202,.24,.278,.316,.354,.39,.426,.461,.494,.526,.557,.586,.614,.64,.665,.689,.711,.731,.751,.769,.786,.802,.817,.831,.844,.856,.867,.877,.887,.896,.904,.912,.919,.925,.931,.937,.942,.947,.951,.955,.959,.962,.965,.968,.971,.973,.976,.978,.98,.981,.983,.984,.986,.987,.988,.989,.99,.991,.992,.992,.993,.994,.994,.995,.995,.996,.996,.9963,.9967,.9969,.9972,.9975,.9977,.9979,.9981,.9982,.9984,.9985,.9987,.9988,.9989,1)",
};
const DIGIT_FADE: EffectTiming = { duration: 300, easing: "ease-out" };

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
    // The ticking digits re-render and re-measure themselves every second. That work is skipped while the page is
    // being scrolled (a finger on phones, see SmoothScroll; the wheel or trackpad through Lenis elsewhere) and while
    // the countdown is hidden (the hero covered by a later page), where it dropped scroll frames; the digits catch up
    // on the next tick.
    const skip = () => {
      if (document.documentElement.hasAttribute("data-touch-scrolling")) return true;
      if (getLenis()?.isScrolling) return true;
      const el = rootRef.current;
      return !!el && typeof el.checkVisibility === "function" && !el.checkVisibility({ visibilityProperty: true });
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = endDate.getTime();
    const calculateTimeLeft = (first = false) => {
      const difference = deadline - (startDate?.getTime() ?? Date.now());

      if (difference > 0) {
        if (!startDate) {
          timer = setTimeout(calculateTimeLeft, difference % 1000 || 1000);
        }
        if (!first && skip()) return;

        const totalSeconds = Math.ceil(difference / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor(totalSeconds / 3600) % 24;
        const minutes = Math.floor(totalSeconds / 60) % 60;
        const seconds = totalSeconds % 60;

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

    return () => clearTimeout(timer);
  }, [endDate, startDate]);

  return (
    
    <div ref={rootRef} className={`flex items-center justify-center gap-2 sm:gap-4 md:gap-6 lg:gap-8 ${className}`}>
      <div className="flex flex-col items-center">
        <MotionNumberFlow
          value={timeLeft.days}
          className="font-rakkas text-[clamp(1.85rem,5.2vw,4.8rem)] max-sm:text-[clamp(2rem,9.4vw,3rem)] font-normal tracking-tight leading-none"
          format={{ minimumIntegerDigits: 2 }}
          transformTiming={DIGIT_TIMING}
          opacityTiming={DIGIT_FADE}
        />
        <span className="text-[0.66rem] sm:text-xs font-bold text-gray-500 uppercase tracking-wider sm:tracking-widest relative -top-3.5 sm:-top-5 md:-top-7 max-lg:!top-[calc(clamp(1.85rem,5.2vw,4.8rem)*-0.3)] max-sm:!top-[calc(clamp(2rem,9.4vw,3rem)*-0.3)]">Days</span>
      </div>

      <div className="text-[clamp(1.2rem,2.8vw,2.8rem)] font-bold leading-none opacity-70">:</div>

      <div className="flex flex-col items-center">
        <MotionNumberFlow
          value={timeLeft.hours}
          className="font-rakkas text-[clamp(1.85rem,5.2vw,4.8rem)] max-sm:text-[clamp(2rem,9.4vw,3rem)] font-normal tracking-tight leading-none"
          format={{ minimumIntegerDigits: 2 }}
          transformTiming={DIGIT_TIMING}
          opacityTiming={DIGIT_FADE}
        />
        <span className="text-[0.66rem] sm:text-xs font-bold text-gray-500 uppercase tracking-wider sm:tracking-widest relative -top-3.5 sm:-top-5 md:-top-7 max-lg:!top-[calc(clamp(1.85rem,5.2vw,4.8rem)*-0.3)] max-sm:!top-[calc(clamp(2rem,9.4vw,3rem)*-0.3)]">Hours</span>
      </div>

      <div className="text-[clamp(1.2rem,2.8vw,2.8rem)] font-bold leading-none opacity-70">:</div>

      <div className="flex flex-col items-center">
        <MotionNumberFlow
          value={timeLeft.minutes}
          className="font-rakkas text-[clamp(1.85rem,5.2vw,4.8rem)] max-sm:text-[clamp(2rem,9.4vw,3rem)] font-normal tracking-tight leading-none"
          format={{ minimumIntegerDigits: 2 }}
          transformTiming={DIGIT_TIMING}
          opacityTiming={DIGIT_FADE}
        />
        <span className="text-[0.66rem] sm:text-xs font-bold text-gray-500 uppercase tracking-wider sm:tracking-widest relative -top-3.5 sm:-top-5 md:-top-7 max-lg:!top-[calc(clamp(1.85rem,5.2vw,4.8rem)*-0.3)] max-sm:!top-[calc(clamp(2rem,9.4vw,3rem)*-0.3)]">Minutes</span>
      </div>

      <div className="text-[clamp(1.2rem,2.8vw,2.8rem)] font-bold leading-none opacity-70">:</div>

      <div className="flex flex-col items-center">
        <MotionNumberFlow
          value={timeLeft.seconds}
          className="font-rakkas text-[clamp(1.85rem,5.2vw,4.8rem)] max-sm:text-[clamp(2rem,9.4vw,3rem)] font-normal tracking-tight leading-none"
          format={{ minimumIntegerDigits: 2 }}
          transformTiming={DIGIT_TIMING}
          opacityTiming={DIGIT_FADE}
        />
        <span className="text-[0.66rem] sm:text-xs font-bold text-gray-500 uppercase tracking-wider sm:tracking-widest relative -top-3.5 sm:-top-5 md:-top-7 max-lg:!top-[calc(clamp(1.85rem,5.2vw,4.8rem)*-0.3)] max-sm:!top-[calc(clamp(2rem,9.4vw,3rem)*-0.3)]">Seconds</span>
      </div>
    </div>
  );
}
