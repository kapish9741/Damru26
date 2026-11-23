"use client";

import { r2, r2Avif, r2BgStyle, R2_AVIF_BG } from "@/lib/r2";
import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image, { getImageProps } from "next/image";
import { useReducedMotion } from "framer-motion";
import type HTMLFlipBookComponent from "react-pageflip";
import {
  ArrowUpRight,
  Landmark,
  ChevronLeft,
  ChevronRight,
  Code,
  Drama,
  Gamepad2,
  MapPin,
  Music,
  Shirt,
  Sparkles,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import {
  EVENT_CATEGORIES,
  EVENTS,
  MOBILE_POSTER_SIZES,
  SPREAD_POSTER_SIZES,
  registerLink,
  type EventCategory,
  type FestEvent,
} from "@/lib/events";
import { trackEvent } from "@/lib/analytics";
import MobileEventsStack from "./MobileEventsStack";

/* ------------------------------------------------------------------ geometry
 * Everything is measured in pixels of the book artwork (1536 x 1024) and turned into percentages,
 * so the pages, the turning leaf and the text stay registered to the printed frames at any size.
 */
const BOOK_W = 1536;
const BOOK_H = 1024;
const SPREAD_PATH = "/assets/events-book.webp";
const SPREAD_SRC = r2(SPREAD_PATH);
const SPREAD_AVIF = r2Avif(SPREAD_PATH);

interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

// The top sheet of each page (what turns), and the writing area inside each page's printed frame
const LEAF_L: Rect = { x0: 108, x1: 768, y0: 25, y1: 905 };
const LEAF_R: Rect = { x0: 768, x1: 1428, y0: 25, y1: 905 };
const BOX_L: Rect = { x0: 226, x1: 710, y0: 108, y1: 830 };
const BOX_R: Rect = { x0: 834, x1: 1308, y0: 114, y1: 826 };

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
// `path` is the image's /public path: the page shows its AVIF copy where the browser takes it (lib/r2.ts)
const paper = (path: string, r: Rect, w: number, h: number): React.CSSProperties => {
  const rw = r.x1 - r.x0;
  const rh = r.y1 - r.y0;
  return {
    ...r2BgStyle(path),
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
  Fashion: Shirt,
  MUN: Landmark,
  "Tech & Business": Code,
  Esports: Gamepad2,
};

// Chapter bookmark tabs: vibrant warm golden-peach (#FED09B) with deep royal burgundy ink (#5C122C)
const RIBBON = { bg: "#FED09B", top: "#FFE8D0", edge: "#EDA566", ink: "#5C122C", gold: "#E5AF66" };

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

// The book is ordered by chapter (category), keeping the schedule order inside each chapter
const PAGES: FestEvent[] = EVENT_CATEGORIES.flatMap((c) => EVENTS.filter((e) => e.category === c));
const CHAPTERS = EVENT_CATEGORIES.map((c, i) => ({
  category: c,
  numeral: ROMAN[i] ?? String(i + 1),
  start: PAGES.findIndex((e) => e.category === c),
  count: PAGES.filter((e) => e.category === c).length,
})).filter((c) => c.start >= 0);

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

/** Left page: authentic printed / fused artwork on the parchment, complete uncut poster and page markers. */
function PosterPage({ event, page }: { event: FestEvent; page: number }) {
  const Icon = CATEGORY_ICON[event.category];
  return (
    <div className="flex h-full flex-col items-center justify-between text-center" style={{ color: INK }}>
      {/* Top Header - Category label */}
      <div className="flex flex-col items-center shrink-0">
        <div className="font-cinzel text-[max(10px,0.85cqw)] font-bold uppercase tracking-[0.3em] text-[#681D3A]/90">
          {event.category}
        </div>
        <div className="mt-[0.25cqw] h-[1px] w-[28%] bg-[#681D3A]/25" />
      </div>

      {/* The Fused Printed Artwork on Parchment - Maximized size, 100% uncut, fused seamlessly */}
      <div className="relative my-[0.4cqw] flex-1 min-h-0 w-full flex items-center justify-center">
        {event.image ? (
          <div className="relative h-full w-full flex items-center justify-center">
            {/* Sits completely flush on parchment with a subtle 6px gradient edge fade blending into parchment */}
            <div
              className="relative h-full w-auto max-w-full flex items-center justify-center overflow-hidden rounded-[2px]"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0, black 6px, black calc(100% - 6px), transparent 100%), linear-gradient(to bottom, transparent 0, black 6px, black calc(100% - 6px), transparent 100%)",
                WebkitMaskComposite: "destination-in",
                maskImage:
                  "linear-gradient(to right, transparent 0, black 6px, black calc(100% - 6px), transparent 100%), linear-gradient(to bottom, transparent 0, black 6px, black calc(100% - 6px), transparent 100%)",
                maskComposite: "intersect",
              }}
            >
              <Image
                src={event.image}
                alt={event.title}
                width={255}
                height={411}
                loading="lazy"
                sizes={SPREAD_POSTER_SIZES}
                draggable={false}
                className="h-full w-auto max-w-full object-contain rounded-[2px] select-none block"
              />

              {/* Natural parchment fiber texture fusion overlay */}
              <div
                className="pointer-events-none absolute inset-0 rounded-[2px] opacity-[0.08] mix-blend-multiply"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paperNoise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paperNoise)' opacity='0.7'/%3E%3C/svg%3E")`,
                  backgroundSize: "60px 60px",
                }}
              />
            </div>
          </div>
        ) : (
          <div className="flex aspect-[255/411] h-full items-center justify-center rounded-[3px] border border-[#681D3A]/30 bg-gradient-to-br from-[#481326] via-[#681D3A] to-[#a8784a]">
            <Icon className="h-[24%] w-[24%] text-[#F1DCC0]" strokeWidth={1.2} />
          </div>
        )}
      </div>

      {/* Bottom Caption & Page Number - Single elegant, compact line */}
      <div className="flex flex-col items-center shrink-0">
        <div className="flex items-center gap-[0.5cqw] font-yatra text-[max(12px,1.05cqw)] text-[#681D3A]/85">
          <Icon className="h-[1.1em] w-[1.1em]" strokeWidth={1.6} />
          <span>{event.category}</span>
          <span className="opacity-50">·</span>
          <span className="font-cinzel text-[max(9px,0.76cqw)] font-bold tracking-[0.25em] text-[#681D3A]/80">
            {page}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Right page: chapter heading, title, blurb, details and the register button. */
function DetailsPage({ event, page, total, interactive }: { event: FestEvent; page: number; total: number; interactive: boolean }) {
  const chapter = chapterOf(event);
  return (
    <div className="relative flex h-full flex-col justify-between" style={{ color: INK }}>
      {/* 1. Header, Title & Description Block */}
      <div className="flex flex-col items-center text-center">
        {/* Chapter Header */}
        <div className="font-cinzel text-[max(11px,0.95cqw)] font-bold uppercase tracking-[0.3em]" style={{ color: INK_SOFT }}>
          Chapter {chapter?.numeral} · {event.category}
        </div>
        <div className="mt-[0.4cqw] h-[1px] w-[30%] bg-[#681D3A]/25" />

        {/* Event Title */}
        <h3 className="mt-[1.5cqw] w-full font-philippine font-bold text-[clamp(19px,2.8cqw,24px)] leading-[1.1]" style={{ color: INK }}>
          {event.title}
        </h3>
        <Flourish className="mx-auto mt-[1cqw] w-[50%] opacity-80" />

        {/* Blurb / Bio */}
        <p className="mx-auto mt-[3cqw] max-w-[94%] font-serif text-[clamp(14.5px,1.48cqw,16px)] italic leading-[1.5]" style={{ color: BODY }}>
          “{event.blurb}”
        </p>
      </div>

      {/* 2. Structured Details Card (Venue & Prize Pool Box) */}
      <div className="flex w-full justify-center">
        <div className="w-[90%] rounded-[3px] border border-[#681D3A]/30 bg-[#681D3A]/[0.035] px-[2.4cqw] py-[0.9cqw] shadow-[inset_0_0_14px_rgba(104,29,58,0.04)]">
          <dl className="flex flex-col gap-[0.9cqw]">
            {[
              { Icon: MapPin, label: "Venue", value: event.venue },
              ...(event.prizePool ? [{ Icon: Trophy, label: "Prize Pool", value: event.prizePool }] : []),
            ].map(({ Icon, label, value }, idx) => (
              <React.Fragment key={label}>
                {idx > 0 && <div className="h-[1px] w-full bg-[#681D3A]/15" />}
                <div className="flex items-center gap-[1.5cqw]">
                  <div className="flex h-[max(22px,1.8cqw)] w-[max(22px,1.8cqw)] shrink-0 items-center justify-center rounded-full border border-[#681D3A]/25 bg-[#681D3A]/10 text-[#681D3A]">
                    <Icon className="h-[52%] w-[52%]" strokeWidth={1.8} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <dt className="font-cinzel text-[max(9px,0.78cqw)] font-bold uppercase tracking-[0.22em]" style={{ color: INK_SOFT }}>
                      {label}
                    </dt>
                    <dd className="mt-[0.08cqw] font-cinzel text-[max(13.5px,1.28cqw)] font-semibold tracking-[0.03em] leading-tight" style={{ color: INK }}>
                      {value}
                    </dd>
                  </div>
                </div>
              </React.Fragment>
            ))}
          </dl>
        </div>
      </div>

      {/* 3. Register Button */}
      <div className="flex justify-center">
        <a
          ref={(el) => {
            if (!el) return;
            const stop = (e: Event) => e.stopPropagation();
            el.addEventListener("mousedown", stop);
            el.addEventListener("mouseup", stop);
            el.addEventListener("touchstart", stop);
            el.addEventListener("touchend", stop);
            el.addEventListener("pointerdown", stop);
          }}
          {...registerLink(event)}
          onClick={(e) => {
            e.stopPropagation();
            if (e.currentTarget.getAttribute("href") === "#register") {
              e.preventDefault();
            } else {
              trackEvent("unstop_click", {
                event_name: event.title,
                event_category: event.category,
                link_location: "book",
              });
            }
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          tabIndex={interactive ? 0 : -1}
          className="group inline-flex items-center gap-[0.8cqw] rounded-[2px] bg-[#681D3A] px-[3.6cqw] py-[1.15cqw] font-cinzel text-[max(12.5px,1.1cqw)] font-bold tracking-[0.22em] text-[#F1DCC0] shadow-[0_4px_16px_rgba(70,10,20,0.35),inset_0_0_0_1px_rgba(215,172,104,0.7)] transition-all duration-200 hover:bg-[#481326] hover:shadow-[0_6px_20px_rgba(70,10,20,0.5),inset_0_0_0_1px_rgba(254,208,155,0.9)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681D3A] [&>*]:pointer-events-none"
        >
          <span>REGISTER NOW</span>
          <ArrowUpRight className="h-[1.15em] w-[1.15em] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>

      {/* 4. Page Number Footer */}
      <div className="text-center font-cinzel text-[max(9.5px,0.8cqw)] font-semibold tracking-[0.3em]" style={{ color: INK_SOFT }}>
        — {two(page)} of {two(total)} —
      </div>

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
          ? { right: "calc(100% - 2px)", top: "7%", bottom: "18%", width: "11%", gap: "2.2%" }
          : { right: "96%", top: "9%", bottom: "20%", width: "max(12.5%, 120px)", gap: "1.8%" }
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
                  ? "drop-shadow(0 3px 5px rgba(40,6,12,0.55)) drop-shadow(0 0 7px rgba(254,208,155,0.45)) brightness(1.08)"
                  : "drop-shadow(0 2px 3px rgba(40,6,12,0.4)) brightness(1.0)",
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
                  className="pointer-events-none absolute inset-0 opacity-[0.18] mix-blend-multiply"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paperNoise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paperNoise)' opacity='0.55'/%3E%3C/svg%3E")`,
                    backgroundSize: "80px 80px",
                  }}
                />
                {/* fine laid paper cross-fiber texture */}
                <span
                  className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-multiply"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(0deg, rgba(92,18,44,0.4) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(92,18,44,0.25) 0 1px, transparent 1px 4px)",
                  }}
                />
                {/* soft aged paper edge lighting and subtle bevel */}
                <span
                  className="pointer-events-none absolute inset-0"
                  style={{
                    boxShadow: "inset 0 1px 1px rgba(255,255,255,0.6), inset 0 -1px 2px rgba(92,18,44,0.2), inset 2px 0 3px rgba(92,18,44,0.14)",
                  }}
                />
                {/* thin burgundy border lines along the edges */}
                <span className="pointer-events-none absolute left-[8%] right-0 top-[12%] border-t border-[#5C122C]/25" />
                <span className="pointer-events-none absolute bottom-[12%] left-[8%] right-0 border-b border-[#5C122C]/25" />
                {/* shade where the bookmark slips under the book cover */}
                <span className="pointer-events-none absolute inset-y-0 right-0 w-[30%] bg-gradient-to-r from-transparent to-[#3a0b12]/35" />
                {/* active tab accent */}
                {on && <span className="pointer-events-none absolute inset-0 shadow-[inset_0_2px_0_#5C122C,inset_0_-2px_0_#5C122C]" />}
              </span>

              {/* icon medallion and label */}
              <span
                className={`relative flex h-full items-center ${compact ? "gap-[0.5em] pl-[24%] pr-[30%]" : "gap-[0.45em] pl-[8%] pr-[12%]"} group-focus-visible:ring-2 group-focus-visible:ring-[#5C122C]`}
                style={{ color: RIBBON.ink }}
              >
                <span
                  className={`flex shrink-0 items-center justify-center rounded-full border border-[#5C122C]/30 bg-[#5C122C] text-[#FED09B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_1px_2px_rgba(30,6,14,0.35)] ${compact ? "aspect-square h-[62%]" : "h-[max(17px,1.4cqw)] w-[max(17px,1.4cqw)]"}`}
                >
                  <Icon className="h-[60%] w-[60%]" strokeWidth={2} />
                </span>
                {!compact && (
                  <span className="whitespace-nowrap font-cinzel text-[max(14px,1.22cqw)] font-bold uppercase tracking-[0.05em] [text-shadow:0_1px_0_rgba(255,255,255,0.5)]">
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
type Mode = "spread" | "mobile";

/** The parts of page-flip's PageFlip object this book uses. */
interface PageFlipApi {
  flipNext: (corner?: "top" | "bottom") => void;
  flipPrev: (corner?: "top" | "bottom") => void;
  flip: (page: number, corner?: "top" | "bottom") => void;
  getUI: () => { getWrapper: () => HTMLElement; removeHandlers?: () => void };
  getRender: () => { drawFrame: () => void; render: (timer: number) => void; update: () => void };
}

// The pages sit exactly on the paper of the artwork: both top sheets for the spread
const SPREAD_PAGES: Rect = { x0: LEAF_L.x0, x1: LEAF_R.x1, y0: LEAF_L.y0, y1: LEAF_L.y1 };
const PAGE_RATIO = { width: LEAF_R.x1 - LEAF_R.x0, height: LEAF_R.y1 - LEAF_R.y0 };

/**
 * One sheet of the book. page-flip rewrites this element's inline style every frame (position and size),
 * so the paper and the writing live on an inner layer.
 */
const BookPage = forwardRef<HTMLDivElement, { texture: React.CSSProperties; box: React.CSSProperties; children: React.ReactNode }>(
  function BookPage({ texture, box, children }, ref) {
    return (
      <div ref={ref} className="relative h-full w-full select-none [container-type:inline-size]">
        <div className={`absolute inset-0 ${R2_AVIF_BG}`} style={texture}>
          {/* Subtle warm antique parchment tint to darken the book page by one shade so posters pop */}
          <div className="pointer-events-none absolute inset-0 bg-[#3a1a14]/[0.11] mix-blend-multiply" />
          <div className="absolute [container-type:inline-size]" style={box}>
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
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // Only load react-pageflip when the book is in desktop spread mode and near the viewport
  useEffect(() => {
    if (mode !== "spread") return;
    let alive = true;
    const el = frameRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      import("react-pageflip").then((m) => {
        if (alive) setFlipBook(() => m.default);
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          import("react-pageflip").then((m) => {
            if (alive) setFlipBook(() => m.default);
          });
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(el);

    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [mode]);

  // One book at a time: the open spread on large screens, stacked mobile cards below that
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      setFlip(null);
      setMode(mq.matches ? "spread" : "mobile");
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Have every poster in the cache, so a page never turns onto a blank picture. These are the very files the pages
  // show (next/image's resized copies, picked by the same sizes; the full-size originals used to be fetched here,
  // which the pages never use), and only once the book comes into view (the page it opens on loads its own poster),
  // so a visit that never reaches the events (or a search engine's crawl) does not download them.
  useEffect(() => {
    const root = rootRef.current;
    if (!mode || !root) return;
    const sizes = mode === "spread" ? SPREAD_POSTER_SIZES : MOBILE_POSTER_SIZES;
    let idle = 0;
    let timer = 0;
    const warm = () => {
      PAGES.forEach((e) => {
        if (!e.image) return;
        const { props } = getImageProps({ src: e.image, alt: "", width: 255, height: 411, sizes });
        const img = new window.Image();
        if (props.sizes) img.sizes = props.sizes;
        if (props.srcSet) img.srcset = props.srcSet;
        img.src = props.src;
      });
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(warm, { timeout: 3000 });
        else timer = window.setTimeout(warm, 300); // Safari has no requestIdleCallback
      },
    );
    near.observe(root);
    return () => {
      near.disconnect();
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [mode]);

  // A pinned book still intersects the viewport when another section covers it.
  useEffect(() => {
    const frame = frameRef.current;
    if (!flip || !frame) return;
    const render = flip.getRender();
    const draw = render.drawFrame.bind(render);
    const pause = () => {};
    const stack = frame.closest("[data-below-nav]");
    let inView = false;
    const syncDrawing = () => {
      render.drawFrame = inView && !stack?.hasAttribute("data-stack-hidden") ? draw : pause;
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? false;
      syncDrawing();
    });
    io.observe(frame);
    const coverObserver = new MutationObserver(syncDrawing);
    if (stack) coverObserver.observe(stack, { attributeFilter: ["data-stack-hidden"] });
    return () => {
      io.disconnect();
      coverObserver.disconnect();
      flip.getUI().removeHandlers?.();
      render.drawFrame = pause;
      render.render = pause;
    };
  }, [flip]);

  const onInit = useCallback((e: { object: PageFlipApi }) => {
    const api = e.object;
    // no autoSize: let the library's wrapper fill the block we positioned over the paper
    api.getUI().getWrapper().style.height = "100%";
    setFlip(api);
  }, []);

  const onFlipSpread = useCallback((e: { data: number }) => {
    const i = Math.min(total - 1, Math.floor(e.data / 2));
    indexRef.current = i;
    setIndex(i);
  }, [total]);

  const go = useCallback(
    (to: number) => {
      if (!flip || to < 0 || to >= total || to === indexRef.current) return;
      if (to === indexRef.current + 1) flip.flipNext("bottom");
      else if (to === indexRef.current - 1) flip.flipPrev("bottom");
      else flip.flip(to * 2, "bottom");
    },
    [flip, total],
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
        <BookPage key={`${e.id}-l`} texture={paper(SPREAD_PATH, LEAF_L, BOOK_W, BOOK_H)} box={placeIn(BOX_L, LEAF_L)}>
          <PosterPage event={e} page={i + 1} />
        </BookPage>,
        <BookPage key={`${e.id}-r`} texture={paper(SPREAD_PATH, LEAF_R, BOOK_W, BOOK_H)} box={placeIn(BOX_R, LEAF_R)}>
          <DetailsPage event={e} page={i + 1} total={PAGES.length} interactive />
        </BookPage>,
      ]),
    [],
  );

  const flippingTime = reduceMotion ? 1 : 900;
  const current = PAGES[index]!;
  const ready = flip !== null;

  const box = useMemo(
    () => ({
      left: place(BOX_L, BOOK_W, BOOK_H),
      right: place(BOX_R, BOOK_W, BOOK_H),
    }),
    [],
  );

  return (
    <div
      ref={rootRef}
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
        <div className="relative mx-auto w-[min(68vw,960px,calc(100cqh*1.5))] translate-x-[3%]">
          <div
            ref={mode === "spread" ? frameRef : undefined}
            className="relative w-full [container-type:inline-size]"
            style={{ aspectRatio: `${BOOK_W} / ${BOOK_H}` }}
          >
            <Bookmarks active={current.category} onPick={pickChapter} compact={false} />

            {/* AVIF where the browser takes it (the same copy the turning pages use), the WebP otherwise */}
            <picture className="contents">
              {SPREAD_AVIF && <source type="image/avif" srcSet={SPREAD_AVIF} />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                loading="lazy"
                fetchPriority="low"
                src={SPREAD_SRC}
                alt=""
                draggable={false}
                className="pointer-events-none absolute inset-0 z-10 h-full w-full [filter:drop-shadow(0_28px_30px_rgba(25,4,20,0.55))_drop-shadow(0_6px_8px_rgba(25,4,20,0.4))]"
              />
            </picture>

            {/* Shading overlay across both open pages to darken parchment by one rich shade */}
            <div
              className="pointer-events-none absolute z-15 bg-[#3a1a14]/[0.11] mix-blend-multiply"
              style={place(SPREAD_PAGES, BOOK_W, BOOK_H)}
            />

            {/* until the flipbook has started, the current spread is printed in place */}
            {!(mode === "spread" && ready) && (
              <>
                <div className="absolute z-20 [container-type:inline-size]" style={box.left}>
                  <PosterPage event={current} page={index + 1} />
                </div>
                <div className="absolute z-20 [container-type:inline-size]" style={box.right}>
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

      {/* ---------------- mobile stacked event cards (below lg) ---------------- */}
      <MobileEventsStack index={index} onChangeIndex={setIndex} />
    </div>
  );
}
