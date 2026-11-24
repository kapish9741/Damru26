"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import SandsOfTimeHero from "./SandsOfTimeHero";
import TimelineDaySelector from "./TimelineDaySelector";
import TimelineControls from "./TimelineControls";
import TimelineGrid from "./TimelineGrid";
import ChronologicalTimeline from "./ChronologicalTimeline";
import TimelineDetailModal from "./TimelineDetailModal";
import {
  ScheduledFestEvent,
  EventCategory,
  getScheduledEvents,
  getFestivalLiveStatus,
  getTimelineBounds,
  EVENT_CATEGORIES,
} from "@/lib/events";
import { trackEvent } from "@/lib/analytics";

export default function SandsOfTimeTimeline() {
  // ── States ──────────────────────────────────────────────────────────
  const [activeDay, setActiveDay] = useState<1 | 2 | "all">(1);
  const [selectedCategory, setSelectedCategory] = useState<"All" | EventCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVenue, setSelectedVenue] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [zoomMode, setZoomMode] = useState<"comfortable" | "compact">("comfortable");
  const [selectedEvent, setSelectedEvent] = useState<ScheduledFestEvent | null>(null);

  // Controlled test time for local debugging via URL param (e.g. ?testLive=true or ?testTime=14:30)
  const [testTimeMinutes, setTestTimeMinutes] = useState<number | null>(null);

  // Live timeline active state: initialized to true if festival is live or URL test param is present
  const [isLiveActive, setIsLiveActive] = useState<boolean>(true);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // ── Real Festival Live Status ────────────────────────────────────────
  const [liveStatus, setLiveStatus] = useState(() => getFestivalLiveStatus());

  useEffect(() => {
    // Check for test params in URL without affecting production default
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const testParam = params.get("testTime");
      if (testParam) {
        const [h = 14, m = 30] = testParam.split(":").map(Number);
        setTestTimeMinutes(h * 60 + m);
        setIsLiveActive(true);
      } else if (params.get("testLive") === "true") {
        setTestTimeMinutes(870); // 14:30 IST default test marker
        setIsLiveActive(true);
      }
    }

    const timer = setInterval(() => {
      setLiveStatus(getFestivalLiveStatus());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Current minutes to display on the timeline: active if isLiveActive is true
  const currentFestivalMinutes = useMemo(() => {
    if (!isLiveActive) return null;
    if (testTimeMinutes !== null) return testTimeMinutes;
    if (liveStatus.isLive) {
      if (activeDay === "all" || liveStatus.currentDay === activeDay) {
        return liveStatus.currentMinutes;
      }
    }
    // Outside fest dates: default to 14:30 (2:30 PM) so simulated live timeline preview functions
    return 870;
  }, [isLiveActive, testTimeMinutes, liveStatus, activeDay]);

  // ── Scheduled Events Data ───────────────────────────────────────────
  const allEvents = useMemo(() => getScheduledEvents("all"), []);
  const day1Events = useMemo(() => getScheduledEvents(1), []);
  const day2Events = useMemo(() => getScheduledEvents(2), []);

  // Filtered by Day
  const baseDayEvents = useMemo(() => {
    if (activeDay === "all") return allEvents;
    return activeDay === 1 ? day1Events : day2Events;
  }, [activeDay, allEvents, day1Events, day2Events]);

  // Unique Venues List for dropdown
  const venuesList = useMemo(() => {
    const set = new Set<string>();
    for (const e of allEvents) {
      if (e.venue) set.add(e.venue);
    }
    return Array.from(set).sort();
  }, [allEvents]);

  // Filtered by Search, Category, Venue
  const filteredEvents = useMemo(() => {
    return baseDayEvents.filter((event) => {
      // Category filter
      if (selectedCategory !== "All" && event.category !== selectedCategory) {
        return false;
      }

      // Venue filter
      if (selectedVenue !== "All" && event.venue !== selectedVenue) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const hay = `${event.title} ${event.category} ${event.blurb} ${event.venue} ${event.slot.stageOrRound ?? ""}`.toLowerCase();
        const words = q.split(/\s+/).filter(Boolean);
        const matchesAll = words.every((word) => hay.includes(word));
        if (!matchesAll) return false;
      }

      return true;
    });
  }, [baseDayEvents, selectedCategory, selectedVenue, searchQuery]);

  // Category counts based on current day and search query
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: baseDayEvents.filter((e) => {
        if (selectedVenue !== "All" && e.venue !== selectedVenue) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const hay = `${e.title} ${e.category} ${e.blurb} ${e.venue}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      }).length,
    };

    for (const cat of EVENT_CATEGORIES) {
      counts[cat] = baseDayEvents.filter((e) => {
        if (e.category !== cat) return false;
        if (selectedVenue !== "All" && e.venue !== selectedVenue) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const hay = `${e.title} ${e.category} ${e.blurb} ${e.venue}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      }).length;
    }

    return counts;
  }, [baseDayEvents, selectedVenue, searchQuery]);

  // ── Horizontal Navigation Helpers ────────────────────────────────────
  const handleScrollEarlier = () => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollBy({ left: -340, behavior: "smooth" });
  };

  const handleScrollLater = () => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollBy({ left: 340, behavior: "smooth" });
  };

  const handleSelectDay = (day: 1 | 2 | "all") => {
    setActiveDay(day);
    trackEvent("timeline_day_select", { day });
  };

  const handleSelectCategory = (cat: "All" | EventCategory) => {
    setSelectedCategory(cat);
    trackEvent("timeline_category_filter", { category: cat });
  };

  // Toggle Live Timeline / Jump to current time
  const handleToggleLiveTime = () => {
    const targetDay: 1 | 2 = (liveStatus.isLive && liveStatus.currentDay) ? liveStatus.currentDay : 1;
    if (activeDay !== "all" && activeDay !== targetDay) {
      setActiveDay(targetDay);
    }

    if (!isLiveActive) {
      setIsLiveActive(true);
      if (testTimeMinutes === null && !liveStatus.isLive) {
        setTestTimeMinutes(870); // 14:30 IST
      }
    }

    const targetMinutes = currentFestivalMinutes ?? testTimeMinutes ?? 870;

    // Smoothly scroll the timeline grid to center the current live marker
    setTimeout(() => {
      if (scrollContainerRef.current) {
        const ppm = zoomMode === "comfortable" ? 2.75 : 2.0;
        const bounds = getTimelineBounds(filteredEvents, 30);
        const targetLeft = (targetMinutes - bounds.minMinutes) * ppm;
        const containerWidth = scrollContainerRef.current.clientWidth;
        const scrollTarget = Math.max(0, targetLeft - containerWidth / 2);
        scrollContainerRef.current.scrollTo({ left: scrollTarget, behavior: "smooth" });
      }
    }, 80);

    trackEvent("timeline_live_toggle", { isLive: true, targetMinutes });
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#140505] font-serif text-[#fcedcf]">
      {/* Background artwork & gradient layers */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 select-none">
        {/* Subtle royal night palace backdrop */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/events-page-bg.webp?v=3"
          alt=""
          className="h-full w-full object-cover opacity-25"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#140505]/95 via-[#1a0612]/90 to-[#140505]" />
        {/* Paper grain texture */}
        <div className="absolute inset-0 opacity-12 mix-blend-overlay bg-[url('/assets/events-card-paper.webp')] bg-cover" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8 pb-16 space-y-3.5">
        {/* 1. Compact Page Heading (Back link + Title + Subtitle + Search & View switcher) */}
        <SandsOfTimeHero
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          viewMode={viewMode}
          onToggleViewMode={setViewMode}
          zoomMode={zoomMode}
          onToggleZoom={() => setZoomMode((prev) => (prev === "comfortable" ? "compact" : "comfortable"))}
        />

        {/* 2. Festival Day Selector (Clean, minimal segmented control) */}
        <TimelineDaySelector
          activeDay={activeDay}
          onChangeDay={handleSelectDay}
          day1Count={day1Events.length}
          day2Count={day2Events.length}
        />

        {/* 3. Category Filter Chips & Live Button (Single clean horizontal row with subtle counts) */}
        <TimelineControls
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          categoryCounts={categoryCounts}
          selectedVenue={selectedVenue}
          onSelectVenue={setSelectedVenue}
          venuesList={venuesList}
          viewMode={viewMode}
          onScrollEarlier={handleScrollEarlier}
          onScrollLater={handleScrollLater}
          isLiveActive={isLiveActive}
          onToggleLiveTime={handleToggleLiveTime}
        />

        {/* 4. Timeline View: Grid vs Chronological */}
        {filteredEvents.length > 0 ? (
          <div className="pt-1">
            {viewMode === "grid" ? (
              <TimelineGrid
                events={filteredEvents}
                scrollContainerRef={scrollContainerRef}
                zoomMode={zoomMode}
                currentFestivalMinutes={currentFestivalMinutes}
                isSimulated={!liveStatus.isLive}
                onSelectEvent={setSelectedEvent}
              />
            ) : (
              <ChronologicalTimeline
                events={filteredEvents}
                onSelectEvent={setSelectedEvent}
              />
            )}
          </div>
        ) : (
          <div className="my-12 rounded-xl border border-[#d4af37]/20 bg-[#17050e]/75 p-8 text-center backdrop-blur-sm">
            <p className="font-cinzel text-[18px] sm:text-[20px] font-bold text-[#ffe6a8]">
              No events found
            </p>
            <p className="mt-1 text-[13px] italic text-[#fcedcf]/75">
              Try adjusting your search query, venue, or category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
                setSelectedVenue("All");
              }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#2b0816] px-4 py-1.5 font-cinzel text-[12px] font-bold text-[#f5d77f] hover:bg-[#380b1e] hover:text-[#fff5db] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* 5. Event Detail Modal */}
      <TimelineDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}
