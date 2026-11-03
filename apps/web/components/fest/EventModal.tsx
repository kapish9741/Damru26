"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin, Trophy, X } from "lucide-react";
import { registerLink, type FestEvent } from "@/lib/events";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";
import { trackEvent } from "@/lib/analytics";
import {
  ARROW_HIT,
  STAMP_FACES,
  STAMP_LAYOUT_TRANSITION,
  StampFace,
  arrowBox,
  dayDate,
  stampKind,
  stampTilt,
} from "./EventStamp";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * The chosen stamp, lifted off the board and enlarged: poster in the window,
 * details on the stamp itself (lg+) or on a paper slip beneath it (smaller screens).
 */
export default function EventModal({
  event,
  index,
  onClose,
}: {
  event: FestEvent;
  index: number;
  onClose: () => void;
}) {
  const kind = stampKind(index);
  const face = STAMP_FACES[kind];
  const date = dayDate(event);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = `event-dialog-title-${event.id}`;

  useEffect(() => {
    trackEvent("event_open", {
      event_name: event.title,
      event_category: event.category,
    });
  }, [event.title, event.category]);

  // Lock page scroll (without the scrollbar jump) and wire up keyboard handling.
  // The lock goes on <html>, the real scroller: hiding <body> overflow would break the sticky skyline.
  useEffect(() => {
    const { body, documentElement } = document;
    const prevOverflow = documentElement.style.overflow;
    const prevPadding = body.style.paddingRight;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    documentElement.style.overflow = "hidden";
    setSmoothScrollPaused(true);
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null,
      );
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      documentElement.style.overflow = prevOverflow;
      setSmoothScrollPaused(false);
      body.style.paddingRight = prevPadding;
    };
  }, [onClose]);

  const register = (
    <a
      {...registerLink(event)}
      onClick={() => {
        trackEvent("unstop_click", {
          event_name: event.title,
          event_category: event.category,
          link_location: "modal",
        });
        onClose();
      }}
      aria-label={`Register for ${event.title}`}
      className={ARROW_HIT}
      style={arrowBox(kind)}
    />
  );

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[200]"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(70,14,62,0.72),rgba(18,4,22,0.92))] backdrop-blur-[6px]"
        aria-hidden="true"
      />

      <div
        data-lenis-prevent
        className="absolute inset-0 overflow-y-auto overscroll-contain"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          className="flex min-h-full flex-col items-center justify-center px-3 pb-10 pt-20 lg:py-12"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <h2 id={titleId} className="sr-only">
            {event.title}
          </h2>

          <div className="w-[min(94vw,720px)] lg:w-[min(92vw,1200px,calc(84vh*2.55))]">
            {/* The enlarged stamp, flown in from the board */}
            <div className="relative w-full" style={{ aspectRatio: face.aspect }}>
              <motion.div
                layoutId={`event-stamp-${event.id}`}
                initial={{ rotate: stampTilt(index) }}
                animate={{ rotate: 0 }}
                transition={{ layout: STAMP_LAYOUT_TRANSITION, rotate: STAMP_LAYOUT_TRANSITION }}
                className="absolute inset-0 z-10 [container-type:inline-size]"
              >
                <StampFace event={event} kind={kind} mode="modal" arrow={register} />
              </motion.div>
            </div>

            {/* Paper slip with the details, for screens too small to print them on the stamp */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.22, duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
              exit={{ opacity: 0, y: 16, transition: { duration: 0.18 } }}
              className="relative mx-auto mt-5 w-[94%] -rotate-[0.6deg] bg-[#f8cfe0] text-[#4a0f30] shadow-[0_18px_40px_rgba(20,4,24,0.55)] lg:hidden"
            >
              <div className="paper-grain pointer-events-none absolute inset-0 opacity-[0.2] mix-blend-multiply" />
              <div className="relative p-4 sm:p-6">
                {event.image && (
                  <div className="relative overflow-hidden border border-[#6b1043]/30 aspect-[4/3] w-full sm:aspect-[16/9]">
                    <Image
                      src={event.image}
                      alt={`${event.title} poster`}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 90vw, 480px"
                      className="object-cover"
                      draggable={false}
                    />
                  </div>
                )}
                <div className="mt-4 font-cinzel text-[11px] font-bold uppercase tracking-[0.22em] text-[#8e3566]">
                  {event.category}
                </div>
                <div className="mt-1 font-philippine font-bold text-[30px] leading-[1.05] text-[#6b1043] sm:text-[36px]">
                  {event.title}
                </div>
                <p className="mt-2 font-serif text-[15px] italic leading-snug text-[#5a1838]">{event.blurb}</p>
                <ul className="mt-4 space-y-1.5 font-cinzel text-[13px] font-semibold text-[#4a0f30]">
                  <li className="flex items-center gap-2">
                    <MapPin size={14} className="text-[#8e3566]" /> {event.venue}
                  </li>
                  {event.prizePool && (
                    <li className="flex items-center gap-2">
                      <Trophy size={14} className="text-[#8e3566]" /> Prize Pool: {event.prizePool}
                    </li>
                  )}
                </ul>
                <a
                  {...registerLink(event)}
                  onClick={() => {
                    trackEvent("unstop_click", {
                      event_name: event.title,
                      event_category: event.category,
                      link_location: "modal",
                    });
                    onClose();
                  }}
                  className="mt-5 flex w-full items-center justify-center gap-2 bg-[#6b1043] px-4 py-3 font-cinzel text-[13px] font-bold tracking-[0.2em] text-[#fbe3b4] transition-colors hover:bg-[#85184f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1043]"
                >
                  REGISTER <ArrowUpRight size={15} />
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Close */}
      <motion.button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close event details"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1, transition: { delay: 0.15 } }}
        exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
        className="fixed right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#fbe3b4]/50 bg-[#3a0a24]/70 text-[#fbe3b4] shadow-[0_6px_18px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-colors hover:bg-[#6b1043] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbe3b4] sm:right-6 sm:top-6"
      >
        <X size={20} />
      </motion.button>
    </div>
  );
}
