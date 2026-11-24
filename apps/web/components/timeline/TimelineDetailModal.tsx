"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Trophy,
  ExternalLink,
  CalendarPlus,
  Share2,
} from "lucide-react";
import {
  ScheduledFestEvent,
  formatDisplayTime,
  formatDuration,
  registerLink,
} from "@/lib/events";
import { trackEvent } from "@/lib/analytics";
import { CATEGORY_ICONS, CATEGORY_THEME_COLORS } from "./TimelineControls";

interface TimelineDetailModalProps {
  event: ScheduledFestEvent | null;
  onClose: () => void;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Generates and triggers download of a standards-compliant iCalendar (.ics) file.
 */
function downloadIcsCalendar(event: ScheduledFestEvent) {
  const { slot } = event;
  const dateFormatted = slot.date.replace(/-/g, ""); // "20261128"
  const [startH = 0, startM = 0] = slot.startTime.split(":").map(Number);
  const [endH = 0, endM = 0] = slot.endTime.split(":").map(Number);

  const startUtcH = (startH - 5 + 24) % 24; // Convert IST (+5:30) approx or use TZID
  // Using explicit TZID:Asia/Kolkata is cleanest
  const dtStart = `${dateFormatted}T${startH.toString().padStart(2, "0")}${startM.toString().padStart(2, "0")}00`;
  const dtEnd = `${dateFormatted}T${endH.toString().padStart(2, "0")}${endM.toString().padStart(2, "0")}00`;

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Damru 2026//Sands of Time Timeline//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:damru26-${slot.id}@damrufest.in`,
    `DTSTAMP:${dateFormatted}T000000Z`,
    `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
    `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
    `SUMMARY:Damru '26: ${event.title}`,
    `DESCRIPTION:${event.blurb.replace(/\n/g, " ")}\\n\\nVenue: ${event.venue}\\nCategory: ${event.category}\\nRegister: ${event.register || "https://www.damrufest.in"}`,
    `LOCATION:${event.venue}, Rishihood University, Sonipat, Haryana, India`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `damru26-${event.id}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  trackEvent("calendar_download", {
    event_id: event.id,
    event_name: event.title,
  });
}

export default function TimelineDetailModal({
  event,
  onClose,
}: TimelineDetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!event) return;

    trackEvent("timeline_event_modal_open", {
      event_id: event.id,
      event_name: event.title,
      category: event.category,
      venue: event.venue,
    });

    // Lock body scrolling
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    // Trap focus and handle Escape
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [event, onClose]);

  if (!event) return null;

  const { slot } = event;
  const theme = CATEGORY_THEME_COLORS[event.category] ?? CATEGORY_THEME_COLORS["Music"];
  const Icon = CATEGORY_ICONS[event.category];
  const startTime = formatDisplayTime(slot.startTime);
  const endTime = formatDisplayTime(slot.endTime);
  const duration = formatDuration(slot.durationMinutes);
  const dayName = slot.day === 1 ? "Saturday, 28 Nov 2026" : "Sunday, 29 Nov 2026";

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-event-title"
      >
        {/* Backdrop overlay with blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0c0205]/85 backdrop-blur-md"
          aria-hidden="true"
        />

        {/* Modal Window */}
        <motion.div
          ref={dialogRef}
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
          className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-[#d4af37]/40 bg-[#1e0712] text-[#fcedcf] shadow-[0_25px_60px_rgba(0,0,0,0.85)] max-h-[92vh] flex flex-col"
        >
          {/* Paper texture overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15 mix-blend-overlay bg-[url('/assets/events-card-paper.webp')] bg-cover"
          />

          {/* Close button */}
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close event details"
            className="absolute right-3.5 top-3.5 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#14040a]/90 text-[#e8d7a7] transition-all hover:border-[#f5d77f] hover:bg-[#340b19] hover:text-[#fff5db] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5d77f]"
          >
            <X size={18} />
          </button>

          {/* Scrollable Content Container */}
          <div className="overflow-y-auto p-5 sm:p-7 space-y-5">
            {/* Poster & Category Header */}
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              {/* Poster Image */}
              <div className="relative aspect-[3/4] w-28 sm:w-36 shrink-0 overflow-hidden rounded-xl border border-[#d4af37]/40 bg-[#2b0c1e] shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
                {event.image ? (
                  <Image
                    src={event.image}
                    alt={event.title}
                    fill
                    sizes="144px"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-rakkas text-[20px] text-[#f5d77f]">
                    {event.category}
                  </div>
                )}
              </div>

              {/* Title & Category Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-cinzel text-[11px] font-bold ${theme.badgeBg}`}
                  >
                    <Icon size={12} aria-hidden="true" />
                    <span>{event.category}</span>
                  </span>

                  {slot.stageOrRound && (
                    <span className="rounded-lg bg-black/40 border border-white/10 px-2 py-1 font-mono text-[11px] text-[#e8d7a7]">
                      {slot.stageOrRound}
                    </span>
                  )}

                  {slot.isTentative && (
                    <span className="rounded-lg bg-[#d4af37]/15 border border-[#d4af37]/30 px-2 py-0.5 text-[10.5px] font-serif italic text-[#f5d77f]">
                      Proposed Timing
                    </span>
                  )}
                </div>

                <h2
                  id="modal-event-title"
                  className="font-rakkas text-[24px] sm:text-[30px] font-bold leading-tight text-[#fff5db]"
                >
                  {event.title}
                </h2>

                {event.prizePool && (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#d4af37]/40 bg-[#2d0f19] px-3 py-1 text-[#f5d77f]">
                    <Trophy size={14} className="text-[#d4af37]" />
                    <span className="font-cinzel text-[12px] font-bold tracking-wider">
                      Prize Pool: {event.prizePool}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Timing & Venue Cards Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-start gap-3 rounded-xl border border-[#d4af37]/25 bg-[#14040c]/70 p-3">
                <div className="rounded-lg bg-[#380e1a] p-2 text-[#f5d77f]">
                  <Calendar size={18} />
                </div>
                <div>
                  <span className="font-cinzel text-[11px] font-bold tracking-wider text-[#e8d7a7]/75 uppercase block">
                    Festival Day & Date
                  </span>
                  <span className="font-serif font-bold text-[14px] text-[#fff5db]">
                    Day {slot.day}: {dayName}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#d4af37]/25 bg-[#14040c]/70 p-3">
                <div className="rounded-lg bg-[#380e1a] p-2 text-[#f5d77f]">
                  <Clock size={18} />
                </div>
                <div>
                  <span className="font-cinzel text-[11px] font-bold tracking-wider text-[#e8d7a7]/75 uppercase block">
                    Scheduled Time
                  </span>
                  <span className="font-mono font-bold text-[14px] text-[#f5d77f]">
                    {startTime} – {endTime} ({duration})
                  </span>
                </div>
              </div>

              <div className="sm:col-span-2 flex items-start gap-3 rounded-xl border border-[#d4af37]/25 bg-[#14040c]/70 p-3">
                <div className="rounded-lg bg-[#380e1a] p-2 text-[#ed5c6c]">
                  <MapPin size={18} />
                </div>
                <div>
                  <span className="font-cinzel text-[11px] font-bold tracking-wider text-[#e8d7a7]/75 uppercase block">
                    Venue
                  </span>
                  <span className="font-serif font-bold text-[14px] text-[#fff5db]">
                    {event.venue} · Rishihood University Campus
                  </span>
                </div>
              </div>
            </div>

            {/* Description & Blurb */}
            <div className="space-y-2 border-t border-white/10 pt-4">
              <h3 className="font-cinzel text-[13px] font-bold uppercase tracking-wider text-[#e8d7a7]">
                About This Moment
              </h3>
              <p className="font-serif text-[14px] sm:text-[15px] leading-relaxed text-[#fcedcf]/90">
                {event.blurb}
              </p>
            </div>

            {/* Action Buttons: Unstop Registration & Add to Calendar */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-3 border-t border-white/10">
              <a
                {...registerLink(event)}
                onClick={() =>
                  trackEvent("unstop_click", {
                    event_id: event.id,
                    event_name: event.title,
                    event_category: event.category,
                    link_location: "timeline_modal",
                  })
                }
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ffe6a8] via-[#f5d77f] to-[#d4af37] px-6 py-3 font-cinzel text-[13.5px] font-bold text-[#360202] shadow-[0_4px_20px_rgba(245,215,127,0.35)] transition-all hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#fff5db]"
              >
                <span>Register on Unstop</span>
                <ExternalLink size={15} />
              </a>

              <button
                type="button"
                onClick={() => downloadIcsCalendar(event)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#d4af37]/40 bg-[#14040c]/80 px-4 py-3 font-cinzel text-[12.5px] font-semibold text-[#f5d77f] transition-all hover:border-[#f5d77f] hover:bg-[#340b19] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5d77f]"
              >
                <CalendarPlus size={15} />
                <span>Add to Calendar</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
