"use client";

import React, { forwardRef, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type HTMLFlipBookComponent from "react-pageflip";
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code,
  Drama,
  MapPin,
  Music,
  Palette,
  Sparkles,
  CalendarDays,
  type LucideIcon,
} from "lucide-react";
import { DAYS, EVENT_CATEGORIES, EVENTS, type EventCategory, type FestEvent } from "@/lib/events";

/* ------------------------------------------------------------------ geometry
 * Everything is measured in pixels of the book artwork (1536 x 1024) and turned into percentages,
 * so the pages, the turning leaf and the text stay registered to the printed frames at any size.
 */
const BOOK_W = 1536;
const BOOK_H = 1024;
const SPREAD_SRC = "/assets/events-book.webp";
// The right half of the artwork, used as a single page on narrow screens
const PAGE_SRC = "/assets/events-book-page.webp";
const PAGE_W = 768;

interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

// The top sheet of each page (what turns), and the writing area inside each page's printed frame
const LEAF_L: Rect = { x0: 108, x1: 768, y0: 25, y1: 905 };
const LEAF_R: Rect = { x0: 768, x1: 1428, y0: 25, y1: 905 };
const BOX_L: Rect = { x0: 232, x1: 702, y0: 116, y1: 830 };
const BOX_R: Rect = { x0: 836, x1: 1304, y0: 116, y1: 830 };
// Single page (coordinates inside the 768-wide crop)
const LEAF_S: Rect = { x0: 0, x1: 660, y0: 25, y1: 905 };
const BOX_S: Rect = { x0: 50, x1: 556, y0: 104, y1: 846 };

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/** Rect positioned inside a frame of the given size. */
const place = (r: Rect, w: number, h: number): React.CSSProperties => ({
  left: pct(r.x0, w),
  top: pct(r.y0, h),
  width: pct(r.x1 - r.x0, w),
  height: pct(r.y1 - r.y0, h),
});

/** Rect `inner` positioned relative to rect `outer` (both in artwork pixels). */
const placeIn = (inner: Rect, outer: Rect): React.CSSProperties =>
  place(
    { x0: inner.x0 - outer.x0, x1: inner.x1 - outer.x0, y0: inner.y0 - outer.y0, y1: inner.y1 - outer.y0 },
    outer.x1 - outer.x0,
    outer.y1 - outer.y0,
  );

/** The artwork cropped to one rect, as a background: a turning leaf wears exactly the paper it lifts off. */
const paper = (src: string, r: Rect, w: number, h: number): React.CSSProperties => {
  const rw = r.x1 - r.x0;
  const rh = r.y1 - r.y0;
  return {
    backgroundImage: `url("${src}")`,
    backgroundSize: `${(w / rw) * 100}% ${(h / rh) * 100}%`,
    backgroundPosition: `${(r.x0 / (w - rw)) * 100}% ${(r.y0 / (h - rh)) * 100}%`,
    backgroundRepeat: "no-repeat",
  };
};

/* ------------------------------------------------------------------ chapters */
const CATEGORY_ICON: Record<EventCategory, LucideIcon> = {
  Music,
  Dance: Sparkles,
  Theatre: Drama,
  Art: Palette,
  Literary: BookOpen,
  Tech: Code,
};

// Chapter bookmark tabs: antique tan-gold (#B78A55), set apart from the burgundy cover, with deep burgundy text
const RIBBON = { bg: "#B78A55", top: "#C9A06B", edge: "#9A7042", ink: "#481326", gold: "#D7AC68" };

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

// The book is ordered by chapter (category), keeping the schedule order inside each chapter
const PAGES: FestEvent[] = EVENT_CATEGORIES.flatMap((c) => EVENTS.filter((e) => e.category === c));
const CHAPTERS = EVENT_CATEGORIES.map((c, i) => ({
  category: c,
  numeral: ROMAN[i] ?? String(i + 1),
  start: PAGES.findIndex((e) => e.category === c),
  count: PAGES.filter((e) => e.category === c).length,
})).filter((c) => c.start >= 0);

const dateOf = (e: FestEvent) => DAYS.find((d) => d.day === e.day)?.date ?? "";
const chapterOf = (e: FestEvent) => CHAPTERS.find((c) => c.category === e.category);
const two = (n: number) => String(n).padStart(2, "0");

const TURN_EASE = [0.6, 0.04, 0.24, 1] as const;
const TURN_S = 1.25;

/* ------------------------------------------------------------------ page faces */
// Ivory parchment (#F1DCC0) with deep burgundy ink (#681D3A) and antique-gold accents (#D7AC68)
const INK = "#681D3A";
const INK_SOFT = "#681D3A";
const BODY = "#681D3A";

function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 14" className={className} aria-hidden="true">
      <path d="M2 7 H62 M98 7 H158" stroke="currentColor" strokeWidth="1" />
      <path d="M80 1 L86 7 L80 13 L74 7 Z" fill="currentColor" />
      <circle cx="68" cy="7" r="1.6" fill="currentColor" />
      <circle cx="92" cy="7" r="1.6" fill="currentColor" />
    </svg>
  );
}

/** Left page: the day, the poster mounted with photo corners, the caption and the page number. */
function PosterPage({ event, page }: { event: FestEvent; page: number }) {
  const Icon = CATEGORY_ICON[event.category];
  return (
    <div className="flex h-full flex-col items-center text-center" style={{ color: INK }}>
      <div className="font-cinzel text-[max(10px,0.86cqw)] font-bold uppercase tracking-[0.3em]">
        Day {event.day} · {dateOf(event)}
      </div>
      <Flourish className="mt-[0.5cqw] w-[38%] opacity-70" />

      <div className="relative mt-[1.6cqw] w-[78%] flex-1 min-h-0">
        <div className="absolute inset-0 -rotate-[1.4deg] bg-[#681D3A] p-[0.55cqw] shadow-[0_1.4cqw_1.8cqw_-0.6cqw_rgba(60,0,30,0.55),0_0_0_1px_rgba(215,172,104,0.5)]">
          <div className="relative h-full w-full overflow-hidden bg-[#2a0d18]">
            {event.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={event.image} alt="" draggable={false} className="h-full w-full object-cover sepia-[0.12]" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#481326] via-[#681D3A] to-[#a8784a]">
                <Icon className="h-[22%] w-[22%] text-[#F1DCC0]" strokeWidth={1.2} />
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_2.2cqw_rgba(40,10,10,0.45)]" />
          </div>
          {/* gold photo corners */}
          {["left-[-0.35cqw] top-[-0.35cqw]", "right-[-0.35cqw] top-[-0.35cqw] rotate-90", "right-[-0.35cqw] bottom-[-0.35cqw] rotate-180", "left-[-0.35cqw] bottom-[-0.35cqw] -rotate-90"].map((pos) => (
            <span
              key={pos}
              className={`absolute h-[2.1cqw] w-[2.1cqw] ${pos}`}
              style={{ background: "linear-gradient(135deg,#D7AC68 0 50%,transparent 50%)", filter: "drop-shadow(0 1px 1px rgba(60,30,0,.45))" }}
            />
          ))}
        </div>
      </div>

      <div className="mt-[1.5cqw] flex items-center gap-[0.5cqw] font-yatra text-[max(13px,1.15cqw)]" style={{ color: INK_SOFT }}>
        <Icon className="h-[1.1em] w-[1.1em]" strokeWidth={1.6} />
        {event.category}
      </div>
      <div className="mt-[0.6cqw] font-cinzel text-[max(9px,0.74cqw)] font-semibold tracking-[0.3em]" style={{ color: INK_SOFT }}>
        — {page} —
      </div>
    </div>
  );
}

/** Right page: chapter heading, title, blurb, details and the register button. */
function DetailsPage({ event, page, total, interactive }: { event: FestEvent; page: number; total: number; interactive: boolean }) {
  const chapter = chapterOf(event);
  return (
    <div className="relative flex h-full flex-col" style={{ color: INK }}>
      <div className="flex items-center justify-between font-cinzel text-[max(11px,0.92cqw)] font-bold uppercase tracking-[0.24em]" style={{ color: INK_SOFT }}>
        <span>
          Chapter {chapter?.numeral} · {event.category}
        </span>
        <span className="opacity-60">
          {two(page)}/{two(total)}
        </span>
      </div>

      <h3 className="mt-[1.3cqw] w-full text-center font-rozha text-[max(27px,3cqw)] leading-[1.05]">{event.title}</h3>
      <Flourish className="mx-auto mt-[0.8cqw] w-[46%]" />

      <p className="mt-[1.3cqw] font-serif text-[max(14.5px,1.36cqw)] italic leading-[1.55]" style={{ color: BODY }}>
        <span className="float-left mr-[0.5cqw] mt-[0.2cqw] font-rozha text-[3.8em] not-italic leading-[0.8]" style={{ color: INK }}>
          {event.blurb.charAt(0)}
        </span>
        {event.blurb.slice(1)}
      </p>

      <dl className="my-auto grid gap-[0.85cqw] border-y border-[#681D3A]/30 py-[1.2cqw]">
        {[
          { Icon: CalendarDays, label: "Date", value: `Day ${event.day} · ${dateOf(event)}` },
          { Icon: Clock, label: "Time", value: event.time },
          { Icon: MapPin, label: "Venue", value: event.venue },
        ].map(({ Icon, label, value }) => (
          <div key={label} className="flex items-center gap-[0.8cqw]">
            <Icon className="h-[max(16px,1.3cqw)] w-[max(16px,1.3cqw)] shrink-0" style={{ color: INK_SOFT }} strokeWidth={1.7} />
            <dt className="w-[6.2cqw] min-w-[62px] font-cinzel text-[max(11px,0.92cqw)] font-bold uppercase tracking-[0.22em]" style={{ color: INK_SOFT }}>
              {label}
            </dt>
            <dd className="font-cinzel text-[max(14px,1.22cqw)] font-semibold tracking-[0.03em]">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mb-[5.2cqw] mt-[0.4cqw] flex items-center justify-center">
        <a
          href="#register"
          tabIndex={interactive ? 0 : -1}
          className="inline-flex w-fit items-center gap-[0.6cqw] bg-[#681D3A] px-[1.8cqw] py-[0.8cqw] font-cinzel text-[max(12px,1.02cqw)] font-bold tracking-[0.2em] text-[#F1DCC0] shadow-[0_0.4cqw_0.9cqw_rgba(70,10,20,0.35),inset_0_0_0_1px_rgba(215,172,104,0.7)] transition-colors hover:bg-[#481326] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681D3A]"
        >
          REGISTER NOW <ArrowUpRight className="h-[1.1em] w-[1.1em]" />
        </a>
      </div>

      {/* Decorative day seal placed in the bottom-right corner with reduced opacity */}
      <div className="pointer-events-none absolute -bottom-[0.8cqw] right-0 opacity-35">
        <WaxSeal day={event.day} />
      </div>
    </div>
  );
}

/** A pressed wax seal with the festival day. */
function WaxSeal({ day }: { day: number }) {
  // every page has a seal and most pages are hidden at any moment, so each needs its own gradient id
  const gradient = `wax-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 100 100" className="h-[max(54px,6.4cqw)] w-[max(54px,6.4cqw)] -rotate-12 drop-shadow-[0_0.3cqw_0.4cqw_rgba(60,10,15,0.45)]" aria-hidden="true">
      <defs>
        <radialGradient id={gradient} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#8a3354" />
          <stop offset="55%" stopColor="#681D3A" />
          <stop offset="100%" stopColor="#481326" />
        </radialGradient>
      </defs>
      <path
        d="M50 3 C58 3 62 9 69 9 C76 10 80 16 85 21 C90 27 93 31 94 38 C96 45 99 50 97 57 C96 64 92 68 89 74 C85 80 81 85 74 89 C67 93 63 97 55 97 C47 98 42 94 35 92 C28 90 22 88 17 82 C12 76 8 72 6 64 C4 57 2 52 4 45 C6 38 7 32 12 26 C17 20 21 15 28 11 C35 7 42 3 50 3 Z"
        fill={`url(#${gradient})`}
      />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#D7AC68" strokeOpacity="0.7" strokeWidth="1.6" />
      <circle cx="50" cy="50" r="25" fill="none" stroke="#3e0611" strokeOpacity="0.35" strokeWidth="1" />
      <text x="50" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill="#D7AC68" letterSpacing="2" style={{ fontFamily: "var(--font-cinzel), Cinzel, serif" }}>
        DAY
      </text>
      <text x="50" y="69" textAnchor="middle" fontSize="26" fill="#D7AC68" style={{ fontFamily: "var(--font-rozha), 'Rozha One', serif" }}>
        {day}
      </text>
    </svg>
  );
}

/** Single page for narrow screens: poster on top, details beneath. Sizes are in page-width units. */
function SinglePage({ event, page, total, interactive }: { event: FestEvent; page: number; total: number; interactive: boolean }) {
  const chapter = chapterOf(event);
  const Icon = CATEGORY_ICON[event.category];
  return (
    <div className="flex h-full flex-col" style={{ color: INK }}>
      <div className="pr-[14%] font-cinzel text-[max(9px,2.5cqw)] font-bold uppercase tracking-[0.2em]" style={{ color: INK_SOFT }}>
        Chapter {chapter?.numeral} · {event.category}
      </div>

      <div className="relative mt-[2.6cqw] aspect-[23/10] w-full shrink-0 -rotate-[1deg] bg-[#681D3A] p-[1.4cqw] shadow-[0_3cqw_4cqw_-1.8cqw_rgba(60,0,30,0.55),0_0_0_1px_rgba(215,172,104,0.5)]">
        <div className="relative h-full w-full overflow-hidden bg-[#2a0d18]">
          {event.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={event.image} alt="" draggable={false} className="h-full w-full object-cover sepia-[0.12]" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#481326] via-[#681D3A] to-[#a8784a]">
              <Icon className="h-[30%] w-[30%] text-[#F1DCC0]" strokeWidth={1.2} />
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_5cqw_rgba(40,10,10,0.45)]" />
        </div>
      </div>

      <h3 className="mt-[3.4cqw] font-rozha text-[6.8cqw] leading-[1.02]">{event.title}</h3>
      <p className="mt-[1.8cqw] line-clamp-2 shrink-0 font-serif text-[max(11.5px,3.3cqw)] italic leading-[1.38]" style={{ color: BODY }}>
        {event.blurb}
      </p>

      <div className="mt-auto space-y-[1.2cqw] border-t border-[#681D3A]/30 pt-[2cqw] font-cinzel text-[max(10.5px,3.1cqw)] font-semibold">
        <div className="flex items-center gap-[2cqw]">
          <CalendarDays className="h-[1.15em] w-[1.15em] shrink-0" style={{ color: INK_SOFT }} />
          Day {event.day} · {dateOf(event)} · {event.time}
        </div>
        <div className="flex items-center gap-[2cqw]">
          <MapPin className="h-[1.15em] w-[1.15em] shrink-0" style={{ color: INK_SOFT }} />
          {event.venue}
        </div>
      </div>

      <a
        href="#register"
        tabIndex={interactive ? 0 : -1}
        className="mt-[2.6cqw] inline-flex w-fit shrink-0 items-center gap-[1.5cqw] bg-[#681D3A] px-[4cqw] py-[1.8cqw] font-cinzel text-[max(11px,3cqw)] font-bold tracking-[0.2em] text-[#F1DCC0] shadow-[0_1cqw_2cqw_rgba(70,10,20,0.35),inset_0_0_0_1px_rgba(215,172,104,0.7)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681D3A]"
      >
        REGISTER NOW <ArrowUpRight className="h-[1.1em] w-[1.1em]" />
      </a>
    </div>
  );
}

/* ------------------------------------------------------------------ bookmarks */
function Bookmarks({
  active,
  onPick,
  compact,
}: {
  active: EventCategory;
  onPick: (start: number) => void;
  compact: boolean;
}) {
  // Ribbons hang off the left edge of the book; their inner ends tuck under the cover
  return (
    <div
      role="tablist"
      aria-label="Chapters"
      className="absolute flex flex-col"
      style={
        compact
          ? { right: "calc(100% - 3.6%)", top: "9%", bottom: "24%", width: "11.5%", gap: "3%" }
          : { right: "96%", top: "11%", bottom: "26%", width: "max(14.5%, 138px)", gap: "2.4%" }
      }
    >
      {CHAPTERS.map((ch) => {
        const Icon = CATEGORY_ICON[ch.category];
        const on = ch.category === active;
        return (
          <button
            key={ch.category}
            type="button"
            role="tab"
            aria-selected={on}
            aria-label={`Chapter ${ch.numeral}: ${ch.category}, ${ch.count} event${ch.count === 1 ? "" : "s"}`}
            onClick={() => onPick(ch.start)}
            className="group relative min-h-0 flex-1 cursor-pointer text-left outline-none"
          >
            {/* moving layer: slides out on hover / when active, and casts the ribbon's shadow */}
            <span
              className={`absolute inset-y-0 right-0 transition-[transform,filter] duration-300 ease-out group-hover:-translate-x-[6%] group-focus-visible:-translate-x-[6%] ${on ? "-translate-x-[10%]" : ""}`}
              style={{
                left: on ? "-8%" : "0",
                filter: on
                  ? "drop-shadow(0 3px 5px rgba(40,6,12,0.55)) drop-shadow(0 0 6px rgba(242,207,134,0.35)) brightness(1.08)"
                  : "drop-shadow(0 2px 3px rgba(40,6,12,0.45)) brightness(0.93)",
              }}
            >
              {/* the page paper bookmark, cut to its swallow-tail shape */}
              <span
                className="absolute inset-0 overflow-hidden"
                style={{
                  clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 13% 50%)",
                  background: `linear-gradient(180deg, ${RIBBON.top} 0%, ${RIBBON.bg} 44%, ${RIBBON.edge} 100%)`,
                }}
              >
                {/* authentic page paper grain / pulp texture */}
                <span
                  className="pointer-events-none absolute inset-0 opacity-[0.16] mix-blend-soft-light"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paperNoise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paperNoise)' opacity='0.55'/%3E%3C/svg%3E")`,
                    backgroundSize: "80px 80px",
                  }}
                />
                {/* fine laid paper cross-fiber texture */}
                <span
                  className="pointer-events-none absolute inset-0 opacity-[0.07]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(0deg, rgba(241,220,192,0.6) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(241,220,192,0.4) 0 1px, transparent 1px 4px)",
                  }}
                />
                {/* soft aged paper edge lighting and subtle bevel */}
                <span
                  className="pointer-events-none absolute inset-0"
                  style={{
                    boxShadow: "inset 0 1px 1px rgba(255,240,215,0.45), inset 0 -1px 2px rgba(60,30,10,0.3), inset 2px 0 3px rgba(60,30,10,0.18)",
                  }}
                />
                {/* thin burgundy border lines along the edges */}
                <span className="pointer-events-none absolute left-[8%] right-0 top-[12%] border-t border-[#681D3A]/40" />
                <span className="pointer-events-none absolute bottom-[12%] left-[8%] right-0 border-b border-[#681D3A]/40" />
                {/* shade where the bookmark slips under the book cover */}
                <span className="pointer-events-none absolute inset-y-0 right-0 w-[30%] bg-gradient-to-r from-transparent to-[#3a0b12]/35" />
                {/* active tab accent */}
                {on && <span className="pointer-events-none absolute inset-0 shadow-[inset_0_2px_0_#681D3A,inset_0_-2px_0_#681D3A]" />}
              </span>

              {/* icon medallion and label */}
              <span
                className={`relative flex h-full items-center ${compact ? "gap-[0.5em] pl-[24%] pr-[30%]" : "gap-[0.45em] pl-[8%] pr-[12%]"} group-focus-visible:ring-2 group-focus-visible:ring-[#D7AC68]`}
                style={{ color: RIBBON.ink }}
              >
                <span
                  className={`flex shrink-0 items-center justify-center rounded-full border border-[#D7AC68] bg-[#681D3A] text-[#F1DCC0] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_1px_2px_rgba(30,6,14,0.45)] ${compact ? "aspect-square h-[62%]" : "h-[max(17px,1.4cqw)] w-[max(17px,1.4cqw)]"}`}
                >
                  <Icon className="h-[60%] w-[60%]" strokeWidth={2} />
                </span>
                {!compact && (
                  <span className="whitespace-nowrap font-cinzel text-[max(14px,1.22cqw)] font-bold uppercase tracking-[0.05em] [text-shadow:0_1px_0_rgba(255,236,205,0.35)]">
                    {ch.category}
                  </span>
                )}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ turning (react-pageflip) */
type FlipBookType = typeof HTMLFlipBookComponent;
type Mode = "spread" | "single";

/** The parts of page-flip's PageFlip object this book uses. */
interface PageFlipApi {
  flipNext: (corner?: "top" | "bottom") => void;
  flipPrev: (corner?: "top" | "bottom") => void;
  flip: (page: number, corner?: "top" | "bottom") => void;
  getUI: () => { getWrapper: () => HTMLElement; removeHandlers?: () => void };
  getRender: () => { drawFrame: () => void; render: (timer: number) => void; update: () => void };
}

// The pages sit exactly on the paper of the artwork: both top sheets for the spread, one for a single page
const SPREAD_PAGES: Rect = { x0: LEAF_L.x0, x1: LEAF_R.x1, y0: LEAF_L.y0, y1: LEAF_L.y1 };
const PAGE_RATIO = { width: LEAF_R.x1 - LEAF_R.x0, height: LEAF_R.y1 - LEAF_R.y0 };

/**
 * One sheet of the book. page-flip rewrites this element's inline style every frame (position and size),
 * so the paper and the writing live on an inner layer.
 */
const BookPage = forwardRef<HTMLDivElement, { texture: React.CSSProperties; box: React.CSSProperties; children: React.ReactNode }>(
  function BookPage({ texture, box, children }, ref) {
    return (
      <div ref={ref} className="select-none">
        <div className="absolute inset-0" style={texture}>
          <div className="absolute" style={box}>
            {children}
          </div>
        </div>
      </div>
    );
  },
);

const FILL: React.CSSProperties = { width: "100%", height: "100%" };

/**
 * Round plum button straddling a page's outer edge, in the pink stamp's arrow colours, so it is clear
 * where to click to turn. It breathes a soft glow now and then and nudges on hover.
 */
function PageArrow({
  dir,
  onClick,
  disabled,
  style,
}: {
  dir: "prev" | "next";
  onClick: () => void;
  disabled: boolean;
  style: React.CSSProperties;
}) {
  const Icon = dir === "next" ? ChevronRight : ChevronLeft;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      tabIndex={-1}
      aria-hidden="true"
      className={`page-arrow group absolute z-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[opacity,transform] duration-300 ease-out hover:scale-110 ${disabled ? "pointer-events-none scale-75 opacity-0" : "opacity-100"}`}
      style={style}
    >
      <span className="page-arrow__glow pointer-events-none absolute inset-0 rounded-full" />
      <span className="relative flex h-full w-full items-center justify-center rounded-full border border-[#D7AC68]/80 bg-[radial-gradient(circle_at_35%_30%,#8a3354_0%,#681D3A_60%,#481326_100%)] text-[#F1DCC0] shadow-[0_4px_10px_rgba(40,4,24,0.45),inset_0_1px_0_rgba(255,236,210,0.2)]">
        <Icon
          className={`h-[55%] w-[55%] transition-transform duration-300 ${dir === "next" ? "group-hover:translate-x-[12%]" : "group-hover:-translate-x-[12%]"}`}
          strokeWidth={2.4}
        />
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ the book */
export default function EventsBook() {
  const total = PAGES.length;
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const [mode, setMode] = useState<Mode | null>(null);
  const [FlipBook, setFlipBook] = useState<FlipBookType | null>(null);
  const [flip, setFlip] = useState<PageFlipApi | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // page-flip touches `document` when it loads, so it is only ever loaded in the browser
  useEffect(() => {
    let alive = true;
    import("react-pageflip").then((m) => {
      if (alive) setFlipBook(() => m.default);
    });
    return () => {
      alive = false;
    };
  }, []);

  // One book at a time: the open spread on large screens, a single page below that
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      setFlip(null);
      setMode(mq.matches ? "spread" : "single");
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Have every poster in the cache, so a page never turns onto a blank picture
  useEffect(() => {
    PAGES.forEach((e) => {
      if (e.image) {
        const img = new Image();
        img.src = e.image;
      }
    });
  }, []);

  // page-flip redraws on every animation frame for as long as it lives. Only let it draw while the book
  // is on screen, and stop it (and its window listeners) when this book goes away.
  useEffect(() => {
    if (!flip || !frameRef.current) return;
    const render = flip.getRender();
    const draw = render.drawFrame.bind(render);
    const io = new IntersectionObserver(([entry]) => {
      render.drawFrame = entry?.isIntersecting ? draw : () => {};
    });
    io.observe(frameRef.current);
    return () => {
      io.disconnect();
      flip.getUI().removeHandlers?.();
      render.drawFrame = () => {};
      render.render = () => {};
    };
  }, [flip]);

  const pagesPerEvent = mode === "spread" ? 2 : 1;

  const onInit = useCallback((e: { object: PageFlipApi }) => {
    const api = e.object;
    // no autoSize: let the library's wrapper fill the block we positioned over the paper
    api.getUI().getWrapper().style.height = "100%";
    setFlip(api);
  }, []);

  const onInitSingle = useCallback((e: { object: PageFlipApi }) => {
    const api = e.object;
    const wrapper = api.getUI().getWrapper();
    wrapper.style.height = "100%";
    const block = wrapper.parentElement;
    if (block) block.style.minWidth = "0px";
    // re-measure now that the block has its real width (it was laid out at the huge minimum)
    api.getRender().update();
    setFlip(api);
  }, []);

  const onFlipSpread = useCallback((e: { data: number }) => {
    const i = Math.min(total - 1, Math.floor(e.data / 2));
    indexRef.current = i;
    setIndex(i);
  }, [total]);

  const onFlipSingle = useCallback((e: { data: number }) => {
    const i = Math.min(total - 1, e.data);
    indexRef.current = i;
    setIndex(i);
  }, [total]);

  const go = useCallback(
    (to: number) => {
      if (!flip || to < 0 || to >= total || to === indexRef.current) return;
      if (to === indexRef.current + 1) flip.flipNext("bottom");
      else if (to === indexRef.current - 1) flip.flipPrev("bottom");
      else flip.flip(to * pagesPerEvent, "bottom");
    },
    [flip, total, pagesPerEvent],
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(indexRef.current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(indexRef.current - 1);
    }
  };

  const pickChapter = useCallback((start: number) => go(start), [go]);

  // The pages are built once: page-flip owns their DOM after it starts, so they must never re-render
  const spreadPages = useMemo(
    () =>
      PAGES.flatMap((e, i) => [
        <BookPage key={`${e.id}-l`} texture={paper(SPREAD_SRC, LEAF_L, BOOK_W, BOOK_H)} box={placeIn(BOX_L, LEAF_L)}>
          <PosterPage event={e} page={i + 1} />
        </BookPage>,
        <BookPage key={`${e.id}-r`} texture={paper(SPREAD_SRC, LEAF_R, BOOK_W, BOOK_H)} box={placeIn(BOX_R, LEAF_R)}>
          <DetailsPage event={e} page={i + 1} total={PAGES.length} interactive />
        </BookPage>,
      ]),
    [],
  );
  const singlePages = useMemo(
    () =>
      PAGES.map((e, i) => (
        <BookPage key={e.id} texture={paper(PAGE_SRC, LEAF_S, PAGE_W, BOOK_H)} box={placeIn(BOX_S, LEAF_S)}>
          <SinglePage event={e} page={i + 1} total={PAGES.length} interactive />
        </BookPage>
      )),
    [],
  );

  const flippingTime = reduceMotion ? 1 : 900;
  const current = PAGES[index]!;
  const ready = flip !== null;

  const box = useMemo(
    () => ({
      left: place(BOX_L, BOOK_W, BOOK_H),
      right: place(BOX_R, BOOK_W, BOOK_H),
      single: place(BOX_S, PAGE_W, BOOK_H),
    }),
    [],
  );

  return (
    <div
      className="relative mx-auto w-full select-none outline-none [-webkit-tap-highlight-color:transparent]"
      tabIndex={0}
      role="region"
      aria-roledescription="book"
      aria-label="Festival events book. Click a page, use the arrow keys or swipe to turn pages."
      onKeyDown={onKeyDown}
    >
      <p className="sr-only" aria-live="polite">
        {`Event ${index + 1} of ${total}: ${current.title}, ${current.category}`}
      </p>

      {/* ---------------- open spread (lg and up) ---------------- */}
      <div className="hidden lg:block">
        <div className="relative mx-auto w-[min(78vw,1120px,calc(100cqh*1.5))] translate-x-[3%]">
          <div
            ref={mode === "spread" ? frameRef : undefined}
            className="relative w-full [container-type:inline-size]"
            style={{ aspectRatio: `${BOOK_W} / ${BOOK_H}` }}
          >
            <Bookmarks active={current.category} onPick={pickChapter} compact={false} />

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={SPREAD_SRC}
              alt=""
              draggable={false}
              className="pointer-events-none absolute inset-0 z-10 h-full w-full [filter:drop-shadow(0_28px_30px_rgba(25,4,20,0.55))_drop-shadow(0_6px_8px_rgba(25,4,20,0.4))]"
            />

            {/* until the flipbook has started, the current spread is printed in place */}
            {!(mode === "spread" && ready) && (
              <>
                <div className="absolute z-20" style={box.left}>
                  <PosterPage event={current} page={index + 1} />
                </div>
                <div className="absolute z-20" style={box.right}>
                  <DetailsPage event={current} page={index + 1} total={total} interactive />
                </div>
              </>
            )}

            <PageArrow
              dir="prev"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              style={{ left: pct(LEAF_L.x0, BOOK_W), top: "50%", width: "max(38px, 4.2%)", aspectRatio: "1" }}
            />
            <PageArrow
              dir="next"
              onClick={() => go(index + 1)}
              disabled={index === total - 1}
              style={{ left: pct(LEAF_R.x1, BOOK_W), top: "50%", width: "max(38px, 4.2%)", aspectRatio: "1" }}
            />

            {mode === "spread" && FlipBook && (
              <div
                className="absolute z-30 cursor-pointer"
                style={{ ...place(SPREAD_PAGES, BOOK_W, BOOK_H), visibility: ready ? "visible" : "hidden" }}
              >
                <FlipBook
                  className=""
                  style={FILL}
                  startPage={indexRef.current * 2}
                  size="stretch"
                  width={PAGE_RATIO.width}
                  height={PAGE_RATIO.height}
                  minWidth={50}
                  maxWidth={4000}
                  minHeight={50}
                  maxHeight={6000}
                  drawShadow
                  flippingTime={flippingTime}
                  usePortrait={false}
                  startZIndex={0}
                  autoSize={false}
                  maxShadowOpacity={0.5}
                  showCover={false}
                  mobileScrollSupport
                  clickEventForward
                  useMouseEvents
                  swipeDistance={30}
                  showPageCorners
                  disableFlipByClick={false}
                  renderOnlyPageLengthChange
                  onInit={onInit}
                  onFlip={onFlipSpread}
                >
                  {spreadPages}
                </FlipBook>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---------------- single page (below lg) ---------------- */}
      <div className="lg:hidden">
        <div className="relative mx-auto w-[min(86vw,440px,calc(100cqh*0.75))] translate-x-[3%]">
          <div
            ref={mode === "single" ? frameRef : undefined}
            className="relative w-full [container-type:inline-size]"
            style={{ aspectRatio: `${PAGE_W} / ${BOOK_H}` }}
          >
            <Bookmarks active={current.category} onPick={pickChapter} compact />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={PAGE_SRC}
              alt=""
              draggable={false}
              className="pointer-events-none absolute inset-0 z-10 h-full w-full [filter:drop-shadow(0_18px_20px_rgba(25,4,20,0.55))]"
            />

            {!(mode === "single" && ready) && (
              <div className="absolute z-20" style={box.single}>
                <SinglePage event={current} page={index + 1} total={total} interactive />
              </div>
            )}

            <PageArrow
              dir="prev"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              style={{ left: "1.5%", top: "85.5%", width: "max(36px, 11%)", aspectRatio: "1" }}
            />
            <PageArrow
              dir="next"
              onClick={() => go(index + 1)}
              disabled={index === total - 1}
              style={{ left: pct(LEAF_S.x1, PAGE_W), top: "85.5%", width: "max(36px, 11%)", aspectRatio: "1" }}
            />

            {mode === "single" && FlipBook && (
              <div
                className="absolute z-30"
                style={{ ...place(LEAF_S, PAGE_W, BOOK_H), visibility: ready ? "visible" : "hidden" }}
              >
                <FlipBook
                  className=""
                  style={FILL}
                  startPage={indexRef.current}
                  size="stretch"
                  width={PAGE_RATIO.width}
                  height={PAGE_RATIO.height}
                  // a minimum width the block can never reach keeps page-flip in single-page (portrait) mode
                  minWidth={100000}
                  maxWidth={4000}
                  minHeight={50}
                  maxHeight={6000}
                  drawShadow
                  flippingTime={flippingTime}
                  usePortrait
                  startZIndex={0}
                  autoSize={false}
                  maxShadowOpacity={0.5}
                  showCover={false}
                  mobileScrollSupport
                  clickEventForward
                  useMouseEvents
                  swipeDistance={30}
                  showPageCorners
                  disableFlipByClick={false}
                  renderOnlyPageLengthChange
                  onInit={onInitSingle}
                  onFlip={onFlipSingle}
                >
                  {singlePages}
                </FlipBook>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
