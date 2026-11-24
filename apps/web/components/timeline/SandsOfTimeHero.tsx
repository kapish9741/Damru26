"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Search, X, LayoutGrid, List, ZoomIn, ZoomOut } from "lucide-react";

interface SandsOfTimeHeroProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  viewMode: "grid" | "list";
  onToggleViewMode: (mode: "grid" | "list") => void;
  zoomMode: "comfortable" | "compact";
  onToggleZoom: () => void;
}

export default function SandsOfTimeHero({
  searchQuery,
  onSearchChange,
  viewMode,
  onToggleViewMode,
  zoomMode,
  onToggleZoom,
}: SandsOfTimeHeroProps) {
  return (
    <header className="relative pt-4 pb-3 border-b border-[#d4af37]/20 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Left: Back Link + Title + Subtitle */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4af37]/25 bg-[#1f0712]/70 px-2.5 py-1.5 font-yatra text-[13px] text-[#e8d7a7] hover:border-[#d4af37] hover:text-[#fff5db] transition-all shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4af37]"
            aria-label="Back to Damru Homepage"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back</span>
          </Link>

          <div className="h-5 w-px bg-[#d4af37]/25 shrink-0 hidden sm:block" aria-hidden="true" />

          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <h1 className="font-cinzel text-[20px] sm:text-[24px] font-bold tracking-wider text-[#fff5db] leading-none truncate">
                SANDS OF <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ffe6a8] to-[#d4af37]">TIME</span>
              </h1>
              <span className="hidden md:inline-block font-mono text-[11px] text-[#f5d77f]/75 uppercase tracking-widest">
                · 28–29 Nov 2026
              </span>
            </div>
            <p className="font-serif text-[12px] italic text-[#fcedcf]/75 leading-tight mt-0.5 truncate">
              Every Moment Has Its Hour · Festival Schedule
            </p>
          </div>
        </div>

        {/* Right: Compact Search Bar + View Mode + Zoom Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Compact Search Input */}
          <div className="relative w-full sm:w-56 md:w-64">
            <label htmlFor="timeline-search-compact" className="sr-only">
              Search events or venues
            </label>
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#e8d7a7]/60"
              aria-hidden="true"
            />
            <input
              id="timeline-search-compact"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search schedule..."
              autoComplete="off"
              className="w-full rounded-xl border border-[#d4af37]/30 bg-[#1f0712]/70 py-1.5 pl-8 pr-7 font-serif text-[13px] text-[#fff5db] placeholder:italic placeholder:text-[#e8d7a7]/45 transition-colors focus:border-[#f5d77f] focus:outline-none focus:ring-1 focus:ring-[#f5d77f] [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#e8d7a7] hover:text-[#fff5db]"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* View Mode Toggle: Grid vs List */}
          <div className="inline-flex rounded-xl border border-[#d4af37]/30 bg-[#1a050f]/80 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleViewMode("grid")}
              title="Timeline Axis View"
              aria-label="Timeline Axis View"
              className={`rounded-lg p-1.5 transition-all ${
                viewMode === "grid"
                  ? "bg-[#d4af37] text-[#2b0a14] shadow-sm"
                  : "text-[#e8d7a7] hover:text-[#fff5db]"
              }`}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => onToggleViewMode("list")}
              title="Chronological List View"
              aria-label="Chronological List View"
              className={`rounded-lg p-1.5 transition-all ${
                viewMode === "list"
                  ? "bg-[#d4af37] text-[#2b0a14] shadow-sm"
                  : "text-[#e8d7a7] hover:text-[#fff5db]"
              }`}
            >
              <List size={15} />
            </button>
          </div>

          {/* Zoom Toggle (Grid mode only) */}
          {viewMode === "grid" && (
            <button
              type="button"
              onClick={onToggleZoom}
              title={zoomMode === "comfortable" ? "Switch to Compact Zoom" : "Switch to Comfortable Zoom"}
              aria-label={zoomMode === "comfortable" ? "Switch to Compact Zoom" : "Switch to Comfortable Zoom"}
              className="hidden sm:inline-flex rounded-xl border border-[#d4af37]/30 bg-[#1a050f]/80 p-1.5 text-[#e8d7a7] hover:text-[#fff5db] hover:border-[#d4af37] transition-colors shrink-0"
            >
              {zoomMode === "comfortable" ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
