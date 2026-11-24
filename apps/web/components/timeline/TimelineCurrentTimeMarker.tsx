"use client";

import React from "react";
import HourglassIcon from "./HourglassIcon";
import { formatDisplayTime, minutesToTime } from "@/lib/events";

interface TimelineCurrentTimeMarkerProps {
  currentMinutes: number;
  minMinutes: number;
  pixelsPerMinute: number;
  gridHeight: number;
  topOffset?: number;
  isSimulated?: boolean;
}

export default function TimelineCurrentTimeMarker({
  currentMinutes,
  minMinutes,
  pixelsPerMinute,
  gridHeight,
  topOffset = 38,
  isSimulated = false,
}: TimelineCurrentTimeMarkerProps) {
  const left = (currentMinutes - minMinutes) * pixelsPerMinute;
  const timeFormatted = formatDisplayTime(minutesToTime(currentMinutes));

  return (
    <div
      className="pointer-events-none absolute top-0 bottom-0 z-30 flex flex-col items-center"
      style={{
        left,
        transform: "translateX(-50%)",
        height: gridHeight,
      }}
      aria-label={`Current festival time: ${timeFormatted}`}
    >
      {/* Top Pill Indicator with clean top margin — NEVER going under the sticky time axis! */}
      <div
        style={{ marginTop: 8 }}
        className="z-30 inline-flex items-center gap-1.5 rounded-full border border-[#f5d77f] bg-gradient-to-r from-[#2e0717] via-[#240612] to-[#1d040e] px-2.5 py-0.5 shadow-[0_2px_14px_rgba(245,215,127,0.5)] backdrop-blur-md select-none whitespace-nowrap"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f5d77f] opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#f5d77f]" />
        </span>
        <HourglassIcon size={12} className="text-[#f5d77f]" />
        <span className="font-cinzel text-[10px] font-bold tracking-wider text-[#ffe6a8] uppercase">
          {isSimulated ? "LIVE" : "NOW"} · {timeFormatted}
        </span>
      </div>

      {/* Thin Vertical Gold Laser Line extending all the way down through all lanes */}
      <div
        className="w-[1.5px] flex-1 bg-gradient-to-b from-[#f5d77f] via-[#d4af37]/90 to-[#ed5c6c]/25"
        style={{
          boxShadow: "0 0 8px rgba(245, 215, 127, 0.45)",
        }}
      />
    </div>
  );
}
