"use client";

import React from "react";
import TimelineAxis from "./TimelineAxis";
import TimelineEventCard from "./TimelineEventCard";
import TimelineCurrentTimeMarker from "./TimelineCurrentTimeMarker";
import {
  ScheduledFestEvent,
  calculateTimelineLanes,
  getTimelineBounds,
} from "@/lib/events";

interface TimelineGridProps {
  events: ScheduledFestEvent[];
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  zoomMode: "comfortable" | "compact";
  currentFestivalMinutes: number | null;
  isSimulated?: boolean;
  onSelectEvent: (event: ScheduledFestEvent) => void;
}

export default function TimelineGrid({
  events,
  scrollContainerRef,
  zoomMode,
  currentFestivalMinutes,
  isSimulated = false,
  onSelectEvent,
}: TimelineGridProps) {
  // Comfortable: 2.75px per minute (1h = 165px)
  // Compact: 2.0px per minute (1h = 120px)
  const pixelsPerMinute = zoomMode === "comfortable" ? 2.75 : 2.0;
  const laneHeight = 108;
  const laneGap = 12;
  // Dedicated top clearance offset (38px): gives comfortable margin for the live pill marker
  // so it never collides with the sticky time axis or Lane 0 cards
  const topOffset = 38;

  // Compute boundaries for events
  const bounds = getTimelineBounds(events, 30);
  const minMinutes = bounds.minMinutes;
  const maxMinutes = bounds.maxMinutes;
  const totalMinutes = bounds.totalMinutes;
  const timelineWidth = Math.max(1200, totalMinutes * pixelsPerMinute + 120);

  // Allocate non-overlapping vertical lanes
  const { totalLanes } = calculateTimelineLanes(events, 5);
  const gridHeight = Math.max(340, topOffset + totalLanes * (laneHeight + laneGap) + 30);

  // Vertical time gridlines every 30 minutes
  const gridLines: { minutes: number; left: number; isHour: boolean }[] = [];
  for (let m = minMinutes; m <= maxMinutes; m += 30) {
    gridLines.push({
      minutes: m,
      left: (m - minMinutes) * pixelsPerMinute,
      isHour: m % 60 === 0,
    });
  }

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-[#d4af37]/25 bg-[#14030b]/95 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-md">
      {/* Horizontal Scroll Area */}
      <div
        ref={scrollContainerRef}
        tabIndex={0}
        aria-label="Scrollable horizontal schedule grid"
        className="w-full overflow-x-auto overflow-y-hidden [scrollbar-width:thin] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5d77f]"
        style={{
          scrollBehavior: "smooth",
          WebkitOverflowScrolling: "touch",
        }}
      >
        <div
          className="relative min-w-full"
          style={{ width: timelineWidth, minHeight: gridHeight + 52 }}
        >
          {/* 1. Sticky Time Axis Header (Synchronized with Horizontal Scroll) */}
          <TimelineAxis
            minMinutes={minMinutes}
            maxMinutes={maxMinutes}
            pixelsPerMinute={pixelsPerMinute}
            timelineWidth={timelineWidth}
          />

          {/* 2. Grid Background & Guidelines */}
          <div
            className="relative"
            style={{ height: gridHeight, width: timelineWidth }}
          >
            {/* Fine vertical guidelines */}
            {gridLines.map((line) => (
              <div
                key={line.minutes}
                aria-hidden="true"
                className={`pointer-events-none absolute top-0 bottom-0 ${
                  line.isHour
                    ? "w-px bg-[#d4af37]/15"
                    : "w-px bg-white/[0.03]"
                }`}
                style={{ left: line.left }}
              />
            ))}

            {/* Alternating subtle lane rows (offset by topOffset so Lane 0 matches cards) */}
            {Array.from({ length: totalLanes }).map((_, idx) => (
              <div
                key={idx}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 border-b border-white/[0.03]"
                style={{
                  top: topOffset + idx * (laneHeight + laneGap),
                  height: laneHeight + laneGap,
                  backgroundColor: idx % 2 === 1 ? "rgba(255,255,255,0.01)" : "transparent",
                }}
              />
            ))}

            {/* 3. Live Current-Time Marker Line (Only shown if current time is within bounds) */}
            {currentFestivalMinutes !== null &&
              currentFestivalMinutes >= minMinutes &&
              currentFestivalMinutes <= maxMinutes && (
                <TimelineCurrentTimeMarker
                  currentMinutes={currentFestivalMinutes}
                  minMinutes={minMinutes}
                  pixelsPerMinute={pixelsPerMinute}
                  gridHeight={gridHeight}
                  topOffset={topOffset}
                  isSimulated={isSimulated}
                />
              )}

            {/* 4. Event Cards placed in vertical lanes */}
            <div className="relative z-10">
              {events.map((event) => (
                <TimelineEventCard
                  key={event.slot.id}
                  event={event}
                  minMinutes={minMinutes}
                  pixelsPerMinute={pixelsPerMinute}
                  laneHeight={laneHeight}
                  laneGap={laneGap}
                  topOffset={topOffset}
                  onSelect={onSelectEvent}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
