"use client";

import React from "react";
import { formatDisplayTime, minutesToTime } from "@/lib/events";

interface TimelineAxisProps {
  minMinutes: number;
  maxMinutes: number;
  pixelsPerMinute: number;
  timelineWidth: number;
}

export default function TimelineAxis({
  minMinutes,
  maxMinutes,
  pixelsPerMinute,
  timelineWidth,
}: TimelineAxisProps) {
  // Generate time ticks every 30 minutes
  const ticks: {
    minutes: number;
    timeString: string;
    displayString: string;
    isHour: boolean;
    left: number;
  }[] = [];

  for (let m = minMinutes; m <= maxMinutes; m += 30) {
    const timeString = minutesToTime(m);
    ticks.push({
      minutes: m,
      timeString,
      displayString: formatDisplayTime(timeString),
      isHour: m % 60 === 0,
      left: (m - minMinutes) * pixelsPerMinute,
    });
  }

  return (
    <div
      className="sticky top-0 z-20 flex h-10 items-center select-none border-b border-[#d4af37]/25 bg-[#17040d]/95 backdrop-blur-md shadow-sm"
      style={{ width: timelineWidth }}
      aria-label="Timeline Hours Ruler"
    >
      {ticks.map((tick) => {
        return (
          <div
            key={tick.minutes}
            className="absolute top-0 bottom-0 flex flex-col justify-between"
            style={{ left: tick.left }}
          >
            {/* Top Hour Marker */}
            <div className="pt-1.5 pl-1.5">
              {tick.isHour ? (
                <div className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 rotate-45 bg-[#d4af37] shadow-[0_0_6px_rgba(245,215,127,0.6)]"
                  />
                  <span className="font-cinzel text-[11.5px] font-bold tracking-wider text-[#ffe6a8] whitespace-nowrap">
                    {tick.displayString}
                  </span>
                </div>
              ) : null}
            </div>

            {/* Bottom Tick Line aligned with vertical gridlines */}
            <div
              className={`w-px ${
                tick.isHour ? "h-3 bg-[#d4af37]/60" : "h-1.5 bg-[#d4af37]/25"
              }`}
            />
          </div>
        );
      })}
    </div>
  );
}
