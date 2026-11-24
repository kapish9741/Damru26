"use client";

import React from "react";
import { Clock, MapPin, Trophy } from "lucide-react";
import {
  ScheduledFestEvent,
  formatDisplayTime,
  formatDuration,
} from "@/lib/events";
import { CATEGORY_ICONS, CATEGORY_THEME_COLORS } from "./TimelineControls";

interface TimelineEventCardProps {
  event: ScheduledFestEvent;
  minMinutes: number;
  pixelsPerMinute: number;
  laneHeight: number;
  laneGap: number;
  topOffset?: number;
  onSelect: (event: ScheduledFestEvent) => void;
}

export default function TimelineEventCard({
  event,
  minMinutes,
  pixelsPerMinute,
  laneHeight,
  laneGap,
  topOffset = 38,
  onSelect,
}: TimelineEventCardProps) {
  const { slot } = event;
  const left = (slot.startTimeMinutes - minMinutes) * pixelsPerMinute;
  const rawWidth = slot.durationMinutes * pixelsPerMinute;
  // Ensure minimum readable width for shorter events (at least 155px)
  const width = Math.max(155, rawWidth - 6);
  const laneIndex = event.lane ?? 0;
  const top = topOffset + laneIndex * (laneHeight + laneGap);

  const theme = CATEGORY_THEME_COLORS[event.category] ?? CATEGORY_THEME_COLORS["Music"];
  const Icon = CATEGORY_ICONS[event.category];

  const startTimeDisplay = formatDisplayTime(slot.startTime);
  const endTimeDisplay = formatDisplayTime(slot.endTime);
  const durationText = formatDuration(slot.durationMinutes);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(event)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(event);
        }
      }}
      aria-label={`${event.title}, ${event.category}, from ${startTimeDisplay} to ${endTimeDisplay} at ${event.venue}`}
      style={{
        left,
        top,
        width,
        height: laneHeight,
      }}
      className={`group absolute z-10 flex cursor-pointer flex-col justify-between rounded-xl border border-[#d4af37]/25 ${theme.accentBorder} border-l-[3.5px] bg-gradient-to-br from-[#240a18]/92 via-[#1a0612]/92 to-[#12030a]/96 p-2.5 shadow-[0_4px_14px_rgba(0,0,0,0.5)] backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:z-25 hover:border-[#f5d77f]/70 hover:shadow-[0_8px_22px_rgba(0,0,0,0.7)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5d77f] select-none`}
    >
      {/* Background paper texture pattern blend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl opacity-15 mix-blend-overlay bg-[url('/assets/events-card-paper.webp')] bg-cover bg-center"
      />

      {/* Top Row: Category Chip + Time Display */}
      <div className="relative z-10 flex items-center justify-between gap-1 text-[10px]">
        <span
          className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.2 font-cinzel text-[9.5px] font-bold ${theme.badgeBg}`}
        >
          <Icon size={10} aria-hidden="true" />
          <span className="truncate max-w-[85px]">{event.category}</span>
        </span>

        <span className="font-mono text-[10px] text-[#f5d77f] font-medium tracking-tight">
          {startTimeDisplay}
        </span>
      </div>

      {/* Middle: Event Title & Short Blurb */}
      <div className="relative z-10 min-w-0 my-0.5">
        <h3 className="font-cinzel text-[13px] sm:text-[13.5px] font-bold leading-snug tracking-wide text-[#fff5db] group-hover:text-[#ffe6a8] transition-colors truncate">
          {event.title}
        </h3>
        <p className="line-clamp-1 font-serif text-[11px] text-[#fcedcf]/60 italic mt-0.5">
          {event.blurb}
        </p>
      </div>

      {/* Bottom Row: Venue + Duration (+ Prize Pool if space allows) */}
      <div className="relative z-10 flex items-center justify-between gap-1 pt-1 border-t border-white/[0.08] text-[10px]">
        <div className="flex items-center gap-1 text-[#e8d7a7]/75 max-w-[120px] truncate">
          <MapPin size={10} className="shrink-0 text-[#ed5c6c]" aria-hidden="true" />
          <span className="truncate">{event.venue}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {width > 230 && event.prizePool && (
            <div className="hidden sm:flex items-center gap-0.5 text-[#f5d77f] font-mono font-semibold">
              <Trophy size={9} className="text-[#d4af37]" aria-hidden="true" />
              <span>{event.prizePool}</span>
            </div>
          )}
          <span className="font-mono text-[9.5px] text-[#e8d7a7]/65 bg-black/35 px-1 rounded">
            {durationText}
          </span>
        </div>
      </div>
    </div>
  );
}
