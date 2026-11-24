"use client";

import React from "react";
import {
  Music,
  Sparkles,
  Drama,
  Shirt,
  Landmark,
  Code,
  Gamepad2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  type LucideIcon,
} from "lucide-react";
import HourglassIcon from "./HourglassIcon";
import { EVENT_CATEGORIES, type EventCategory } from "@/lib/events";

export const CATEGORY_ICONS: Record<EventCategory, LucideIcon> = {
  Music,
  Dance: Sparkles,
  Theatre: Drama,
  Fashion: Shirt,
  MUN: Landmark,
  "Tech & Business": Code,
  Esports: Gamepad2,
};

/**
 * Cohesive Royal Festival Palette:
 * All event cards share dark royal obsidian/velvet glass backgrounds.
 * Categories are distinguished by elegant accent borders and subtle badge tints.
 * Zero neon green or jarring saturated blocks.
 */
export const CATEGORY_THEME_COLORS: Record<
  EventCategory,
  {
    accentBorder: string;
    badgeBg: string;
    textAccent: string;
    dotColor: string;
  }
> = {
  Music: {
    accentBorder: "border-l-[#d4af37]",
    badgeBg: "bg-[#d4af37]/20 text-[#ffe6a8] border-[#d4af37]/40",
    textAccent: "text-[#ffe6a8]",
    dotColor: "bg-[#d4af37]",
  },
  Dance: {
    accentBorder: "border-l-[#ed5c6c]",
    badgeBg: "bg-[#ed5c6c]/20 text-[#ffd4dc] border-[#ed5c6c]/40",
    textAccent: "text-[#ffd4dc]",
    dotColor: "bg-[#ed5c6c]",
  },
  Theatre: {
    accentBorder: "border-l-[#ba68a7]",
    badgeBg: "bg-[#ba68a7]/20 text-[#f5d5ee] border-[#ba68a7]/40",
    textAccent: "text-[#f5d5ee]",
    dotColor: "bg-[#ba68a7]",
  },
  Fashion: {
    accentBorder: "border-l-[#f5d77f]",
    badgeBg: "bg-[#f5d77f]/20 text-[#fff0c7] border-[#f5d77f]/40",
    textAccent: "text-[#fff0c7]",
    dotColor: "bg-[#f5d77f]",
  },
  MUN: {
    accentBorder: "border-l-[#5ea2d6]",
    badgeBg: "bg-[#5ea2d6]/20 text-[#dbe8f5] border-[#5ea2d6]/40",
    textAccent: "text-[#dbe8f5]",
    dotColor: "bg-[#5ea2d6]",
  },
  "Tech & Business": {
    accentBorder: "border-l-[#c59b27]",
    badgeBg: "bg-[#c59b27]/20 text-[#fef08a] border-[#c59b27]/40",
    textAccent: "text-[#fef08a]",
    dotColor: "bg-[#c59b27]",
  },
  Esports: {
    accentBorder: "border-l-[#ea580c]",
    badgeBg: "bg-[#ea580c]/20 text-[#fed7aa] border-[#ea580c]/40",
    textAccent: "text-[#fed7aa]",
    dotColor: "bg-[#ea580c]",
  },
};

interface TimelineControlsProps {
  selectedCategory: "All" | EventCategory;
  onSelectCategory: (cat: "All" | EventCategory) => void;
  categoryCounts: Record<string, number>;
  selectedVenue: string;
  onSelectVenue: (venue: string) => void;
  venuesList: string[];
  viewMode: "grid" | "list";
  onScrollEarlier: () => void;
  onScrollLater: () => void;
  isLiveActive?: boolean;
  onToggleLiveTime?: () => void;
}

export default function TimelineControls({
  selectedCategory,
  onSelectCategory,
  categoryCounts,
  selectedVenue,
  onSelectVenue,
  venuesList,
  viewMode,
  onScrollEarlier,
  onScrollLater,
  isLiveActive = false,
  onToggleLiveTime,
}: TimelineControlsProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 py-1 select-none">
      {/* Category Chips: Single Clean Horizontal Row */}
      <nav
        aria-label="Filter events by category"
        className="-mx-3 sm:mx-0 flex items-center gap-1.5 overflow-x-auto px-3 sm:px-0 py-0.5 [scrollbar-width:none] [-webkit-overflow-scrolling:touch]"
      >
        {/* All Categories Chip */}
        <button
          type="button"
          onClick={() => onSelectCategory("All")}
          aria-pressed={selectedCategory === "All"}
          className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-yatra text-[12.5px] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5d77f] ${
            selectedCategory === "All"
              ? "bg-[#d4af37]/25 border border-[#f5d77f] text-[#ffe6a8] font-bold shadow-[0_2px_8px_rgba(245,215,127,0.25)]"
              : "border border-[#d4af37]/20 bg-[#1a050f]/60 text-[#fcedcf]/80 hover:bg-[#250918]/80 hover:text-[#fff5db]"
          }`}
        >
          <span>All</span>
          <span
            className={`rounded-full px-1.5 py-0.1 text-[9.5px] font-mono ${
              selectedCategory === "All" ? "bg-[#380b18] text-[#ffe6a8]" : "bg-black/30 text-[#e8d7a7]/75"
            }`}
          >
            {categoryCounts["All"] ?? 0}
          </span>
        </button>

        {EVENT_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat];
          const isSelected = selectedCategory === cat;
          const count = categoryCounts[cat] ?? 0;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              aria-pressed={isSelected}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-yatra text-[12px] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5d77f] ${
                isSelected
                  ? "bg-[#d4af37]/25 border border-[#f5d77f] text-[#ffe6a8] font-bold shadow-[0_2px_8px_rgba(245,215,127,0.25)]"
                  : "border border-[#d4af37]/20 bg-[#1a050f]/60 text-[#fcedcf]/75 hover:bg-[#250918]/80 hover:text-[#fff5db]"
              } ${count === 0 && !isSelected ? "opacity-40" : ""}`}
            >
              <Icon size={11} className={isSelected ? "text-[#f5d77f]" : "text-[#d4af37]/80"} />
              <span>{cat}</span>
              <span
                className={`rounded-full px-1.5 py-0.1 text-[9.5px] font-mono ${
                  isSelected ? "bg-[#380b18] text-[#ffe6a8]" : "bg-black/30 text-[#e8d7a7]/75"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Right Tools: Live Timeline Button, Venue Filter & Scroll Buttons */}
      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
        {/* Live Timeline Toggle / Jump Button */}
        {viewMode === "grid" && onToggleLiveTime && (
          <button
            type="button"
            onClick={onToggleLiveTime}
            title={isLiveActive ? "Jump to Live Festival Marker" : "Show Live Festival Timeline"}
            aria-label="Show Live Festival Timeline"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-cinzel text-[11px] font-bold transition-all shadow-sm ${
              isLiveActive
                ? "border-[#f5d77f] bg-gradient-to-r from-[#ffe6a8] via-[#f5d77f] to-[#d4af37] text-[#2b0816] shadow-[0_0_12px_rgba(245,215,127,0.4)]"
                : "border-[#d4af37]/30 bg-[#1a050f]/80 text-[#fcedcf]/85 hover:border-[#d4af37] hover:text-[#fff5db]"
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full rounded-full ${
                  isLiveActive ? "animate-ping bg-[#8b1538] opacity-75" : "bg-[#ed5c6c]"
                }`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  isLiveActive ? "bg-[#8b1538]" : "bg-[#ed5c6c]"
                }`}
              />
            </span>
            <HourglassIcon size={12} className={isLiveActive ? "text-[#2b0816]" : "text-[#d4af37]"} />
            <span>Live Timeline</span>
          </button>
        )}

        {/* Venue Select Dropdown */}
        <div className="relative inline-flex items-center">
          <MapPin size={12} className="pointer-events-none absolute left-2.5 text-[#d4af37]" />
          <select
            aria-label="Filter by Venue"
            value={selectedVenue}
            onChange={(e) => onSelectVenue(e.target.value)}
            className="appearance-none rounded-lg border border-[#d4af37]/25 bg-[#19050f]/80 py-1 pl-6 pr-6 font-cinzel text-[11px] font-semibold text-[#fcedcf] shadow-sm transition-colors hover:border-[#d4af37] focus:border-[#f5d77f] focus:outline-none"
          >
            <option value="All">All Venues</option>
            {venuesList.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
          <span aria-hidden="true" className="pointer-events-none absolute right-2 text-[9px] text-[#e8d7a7]">
            ▼
          </span>
        </div>

        {/* Scroll Buttons (Grid view only) */}
        {viewMode === "grid" && (
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={onScrollEarlier}
              title="Scroll Earlier"
              aria-label="Scroll Earlier in Schedule"
              className="rounded-lg border border-[#d4af37]/25 bg-[#19050f]/80 p-1 text-[#e8d7a7] hover:text-[#fff5db] hover:border-[#d4af37] transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={onScrollLater}
              title="Scroll Later"
              aria-label="Scroll Later in Schedule"
              className="rounded-lg border border-[#d4af37]/25 bg-[#19050f]/80 p-1 text-[#e8d7a7] hover:text-[#fff5db] hover:border-[#d4af37] transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
