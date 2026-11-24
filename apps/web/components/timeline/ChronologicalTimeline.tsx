"use client";

import React from "react";
import { Clock, MapPin, Trophy, ArrowRight } from "lucide-react";
import {
  ScheduledFestEvent,
  formatDisplayTime,
  formatDuration,
} from "@/lib/events";
import { CATEGORY_ICONS, CATEGORY_THEME_COLORS } from "./TimelineControls";

interface ChronologicalTimelineProps {
  events: ScheduledFestEvent[];
  onSelectEvent: (event: ScheduledFestEvent) => void;
}

interface TimeBlock {
  id: string;
  title: string;
  timeRange: string;
  startMinutes: number;
  endMinutes: number;
}

const TIME_BLOCKS: TimeBlock[] = [
  {
    id: "morning",
    title: "Morning Awakening",
    timeRange: "10:00 AM – 12:00 PM",
    startMinutes: 600,
    endMinutes: 720,
  },
  {
    id: "afternoon",
    title: "Afternoon Momentum",
    timeRange: "12:00 PM – 04:00 PM",
    startMinutes: 720,
    endMinutes: 960,
  },
  {
    id: "evening",
    title: "Evening Climax",
    timeRange: "04:00 PM – 07:30 PM",
    startMinutes: 960,
    endMinutes: 1170,
  },
  {
    id: "night",
    title: "Night Revelry",
    timeRange: "07:30 PM – 10:00 PM",
    startMinutes: 1170,
    endMinutes: 1350,
  },
];

export default function ChronologicalTimeline({
  events,
  onSelectEvent,
}: ChronologicalTimelineProps) {
  // Sort events chronologically by start time
  const sorted = [...events].sort(
    (a, b) => a.slot.startTimeMinutes - b.slot.startTimeMinutes
  );

  return (
    <div className="w-full space-y-6">
      {TIME_BLOCKS.map((block) => {
        const blockEvents = sorted.filter(
          (e) =>
            e.slot.startTimeMinutes >= block.startMinutes &&
            e.slot.startTimeMinutes < block.endMinutes
        );

        if (blockEvents.length === 0) return null;

        return (
          <section key={block.id} aria-labelledby={`block-${block.id}`}>
            {/* Block Header */}
            <div className="mb-3 flex items-center justify-between border-b border-[#d4af37]/25 pb-1.5">
              <div className="flex items-baseline gap-2">
                <h2
                  id={`block-${block.id}`}
                  className="font-cinzel text-[15px] sm:text-[17px] font-bold text-[#ffe6a8]"
                >
                  {block.title}
                </h2>
                <span className="font-mono text-[11px] text-[#e8d7a7]/65">
                  ({block.timeRange})
                </span>
              </div>
              <span className="rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 px-2 py-0.2 font-mono text-[10.5px] text-[#f5d77f]">
                {blockEvents.length} {blockEvents.length === 1 ? "Event" : "Events"}
              </span>
            </div>

            {/* List of Event Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {blockEvents.map((event) => {
                const Icon = CATEGORY_ICONS[event.category];
                const theme =
                  CATEGORY_THEME_COLORS[event.category] ??
                  CATEGORY_THEME_COLORS["Music"];

                const startTimeStr = formatDisplayTime(event.slot.startTime);
                const endTimeStr = formatDisplayTime(event.slot.endTime);
                const durationStr = formatDuration(event.slot.durationMinutes);

                return (
                  <article
                    key={event.slot.id}
                    onClick={() => onSelectEvent(event)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectEvent(event);
                      }
                    }}
                    className={`group relative flex flex-col justify-between rounded-xl border border-[#d4af37]/25 ${theme.accentBorder} border-l-[3.5px] bg-gradient-to-br from-[#240a18]/92 via-[#1a0612]/92 to-[#12030a]/96 p-3.5 shadow-[0_4px_16px_rgba(0,0,0,0.5)] backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-[#f5d77f]/70 hover:shadow-[0_8px_24px_rgba(0,0,0,0.65)] cursor-pointer select-none`}
                  >
                    {/* Top Row: Category + Duration */}
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-cinzel text-[10px] font-bold ${theme.badgeBg}`}
                        >
                          <Icon size={10} aria-hidden="true" />
                          <span>{event.category}</span>
                        </span>

                        {event.slot.stageOrRound && (
                          <span className="rounded bg-black/35 px-1.5 py-0.2 font-mono text-[10px] text-[#e8d7a7]/75">
                            {event.slot.stageOrRound}
                          </span>
                        )}
                      </div>

                      <span className="font-mono text-[10px] text-[#e8d7a7]/75 bg-black/35 px-1.5 py-0.2 rounded">
                        {durationStr}
                      </span>
                    </div>

                    {/* Middle: Title & Blurb */}
                    <div>
                      <h3 className="font-cinzel text-[14px] sm:text-[15.5px] font-bold text-[#fff5db] group-hover:text-[#ffe6a8] transition-colors">
                        {event.title}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 font-serif text-[12px] text-[#fcedcf]/75 italic leading-snug">
                        {event.blurb}
                      </p>
                    </div>

                    {/* Bottom: Timing, Venue, Prize Pool */}
                    <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2.5">
                        <div className="flex items-center gap-1 text-[#f5d77f] font-mono font-medium">
                          <Clock size={12} className="text-[#f5d77f]" aria-hidden="true" />
                          <span>
                            {startTimeStr} – {endTimeStr}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 text-[#e8d7a7]/80">
                          <MapPin size={11} className="text-[#ed5c6c]" aria-hidden="true" />
                          <span>{event.venue}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        {event.prizePool && (
                          <div className="flex items-center gap-1 text-[#f5d77f] font-semibold text-[10.5px]">
                            <Trophy size={11} className="text-[#d4af37]" aria-hidden="true" />
                            <span>{event.prizePool}</span>
                          </div>
                        )}

                        <span className="inline-flex items-center gap-0.5 font-yatra text-[12px] text-[#f5d77f] group-hover:translate-x-0.5 transition-transform">
                          Details <ArrowRight size={11} />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
