"use client";

import React, { useCallback, useId, useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code,
  Drama,
  MapPin,
  Music,
  Palette,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import {
  DAYS,
  EVENT_CATEGORIES,
  EVENTS,
  type EventCategory,
  type FestEvent,
} from "@/lib/events";

/* ------------------------------------------------------------------ helpers & data */
const CATEGORY_ICON: Record<EventCategory, LucideIcon> = {
  Music,
  Dance: Sparkles,
  Theatre: Drama,
  Art: Palette,
  Literary: BookOpen,
  Tech: Code,
};

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const PAGES: FestEvent[] = EVENT_CATEGORIES.flatMap((c) =>
  EVENTS.filter((e) => e.category === c)
);

const CHAPTERS = EVENT_CATEGORIES.map((c, i) => ({
  category: c,
  numeral: ROMAN[i] ?? String(i + 1),
  start: PAGES.findIndex((e) => e.category === c),
  count: PAGES.filter((e) => e.category === c).length,
})).filter((c) => c.start >= 0);

const dateOf = (e: FestEvent) => DAYS.find((d) => d.day === e.day)?.date ?? "";
const two = (n: number) => String(n).padStart(2, "0");

const CARD_BG = "/assets/events-card-bg.webp";

/* ------------------------------------------------------------------ flourishes */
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

function WaxSeal({ day }: { day: number }) {
  const gradient = `wax-mob-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-[max(40px,11cqw)] w-[max(40px,11cqw)] -rotate-12 drop-shadow-[0_2px_4px_rgba(60,10,15,0.4)]"
      aria-hidden="true"
    >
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
      <text
        x="50"
        y="45"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill="#D7AC68"
        letterSpacing="2"
        style={{ fontFamily: "var(--font-cinzel), Cinzel, serif" }}
      >
        DAY
      </text>
      <text
        x="50"
        y="69"
        textAnchor="middle"
        fontSize="26"
        fill="#D7AC68"
        style={{ fontFamily: "var(--font-rozha), 'Rozha One', serif" }}
      >
        {day}
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ category ribbon */
function MobileChapterRibbon({
  active,
  onPick,
}: {
  active: EventCategory;
  onPick: (start: number) => void;
}) {
  return (
    <div className="mb-2 flex w-full justify-center px-1">
      <div className="flex max-w-full items-center gap-1.5 overflow-x-auto px-2 py-1 scrollbar-none">
        {CHAPTERS.map((ch) => {
          const Icon = CATEGORY_ICON[ch.category];
          const on = ch.category === active;
          return (
            <button
              key={ch.category}
              type="button"
              onClick={() => onPick(ch.start)}
              className={`relative flex shrink-0 items-center gap-1 rounded-sm px-2.5 py-1 font-cinzel text-[10.5px] font-bold uppercase tracking-[0.06em] transition-all duration-200 ${
                on
                  ? "bg-[#FED09B] text-[#5C122C] shadow-[0_2px_8px_rgba(40,6,12,0.45),inset_0_0_0_1px_rgba(215,172,104,0.9)] scale-[1.03]"
                  : "bg-[#FED09B]/80 text-[#5C122C]/90 hover:bg-[#FED09B] shadow-[0_1px_3px_rgba(40,6,12,0.3)]"
              }`}
            >
              <Icon className="h-3 w-3 shrink-0" strokeWidth={2} />
              <span>{ch.category}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ single event card face */
interface EventCardProps {
  event: FestEvent;
  page: number;
  total: number;
  isTop: boolean;
}

function EventCard({ event, page, total, isTop }: EventCardProps) {
  const Icon = CATEGORY_ICON[event.category];

  return (
    <div
      className="relative flex h-full w-full select-none flex-col justify-between px-[8.5%] pb-[4.8%] pt-[5.2%] text-[#7a1d3f] [container-type:inline-size]"
      style={{
        backgroundImage: `url("${CARD_BG}")`,
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Subtle warm antique parchment tint to darken the card by one shade */}
      <div className="pointer-events-none absolute inset-0 bg-[#3a1a14]/[0.10] mix-blend-multiply rounded-[6px]" />

      {/* 1. Category and Heading Block */}
      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Category Badge */}
        <div className="flex items-center gap-1.5 font-cinzel text-[clamp(9.5px,2.8cqw,12px)] font-bold uppercase tracking-[0.22em] text-[#932f53]">
          <Icon className="h-[1.1em] w-[1.1em] shrink-0 text-[#932f53]" strokeWidth={2} />
          <span>{event.category}</span>
        </div>

        {/* Event Title */}
        <h3 className="mt-[1.2cqw] w-full font-philippine font-bold text-[clamp(17px,5.6cqw,23px)] leading-[1.12] text-[#3d0818] [text-shadow:0_1px_0_rgba(255,255,255,0.7)] line-clamp-2">
          {event.title}
        </h3>
        <Flourish className="mx-auto mt-[0.6cqw] w-[40%] text-[#c9933f] opacity-85" />

        {/* Blurb */}
        <p className="mx-auto mt-[1.2cqw] max-w-[94%] font-serif text-[clamp(10px,2.9cqw,12px)] font-medium italic leading-[1.36] text-[#2e0513] line-clamp-2">
          “{event.blurb}”
        </p>
      </div>

      {/* 2. The Fused Printed Artwork on Card - 100% Uncut and Maximized */}
      <div className="relative z-10 my-[0.8cqw] flex-1 min-h-0 w-full flex items-center justify-center">
        {event.image ? (
          <div className="relative h-full w-auto max-w-[78%] flex items-center justify-center">
            <div className="relative h-full w-auto max-w-full flex items-center justify-center overflow-hidden rounded-[2px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                loading="lazy"
                src={event.image}
                alt={event.title}
                draggable={false}
                className="h-full w-auto max-w-full object-contain rounded-[2px] select-none block"
              />
              {/* Letterpress press hairline */}
              <div className="pointer-events-none absolute inset-0 rounded-[2px] ring-1 ring-inset ring-[#681D3A]/20" />
              {/* Soft ink bleed into parchment edge */}
              <div className="pointer-events-none absolute inset-0 rounded-[2px] shadow-[inset_0_0_8px_rgba(104,29,58,0.12)]" />
              {/* Subtle genuine parchment texture fusion overlay */}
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
          <div className="flex aspect-[255/411] h-full items-center justify-center rounded-[3px] border border-[#c9933f]/60 bg-gradient-to-br from-[#481326] via-[#7a1d3f] to-[#a8784a] shadow-[0_3px_12px_rgba(60,10,25,0.2)]">
            <Icon className="h-[28%] w-[28%] text-[#F1DCC0]" strokeWidth={1.4} />
          </div>
        )}
      </div>

      {/* 3. Structured Details Card (Schedule, Timing, Venue) */}
      <div className="relative z-10 w-full rounded-[3px] border border-[#681D3A]/25 bg-[#681D3A]/[0.035] px-[2.8cqw] py-[1.6cqw] shadow-[inset_0_0_10px_rgba(104,29,58,0.03)]">
        <dl className="flex flex-col gap-[1.1cqw]">
          {[
            {
              Icon: CalendarDays,
              label: "Schedule",
              value: `Day ${event.day} · ${dateOf(event)}`,
            },
            {
              Icon: Clock,
              label: "Timing",
              value: event.time,
            },
            {
              Icon: MapPin,
              label: "Venue",
              value: event.venue,
            },
          ].map(({ Icon: RowIcon, label, value }, idx) => (
            <React.Fragment key={label}>
              {idx > 0 && <div className="h-[1px] w-full bg-[#681D3A]/15" />}
              <div className="flex items-center gap-[1.8cqw]">
                <div className="flex h-[max(22px,5cqw)] w-[max(22px,5cqw)] shrink-0 items-center justify-center rounded-full border border-[#681D3A]/25 bg-[#681D3A]/10 text-[#681D3A]">
                  <RowIcon className="h-[52%] w-[52%]" strokeWidth={2} />
                </div>
                <div className="flex min-w-0 flex-col text-left">
                  <dt className="font-cinzel text-[clamp(7.5px,2cqw,9px)] font-bold uppercase tracking-[0.2em] text-[#681D3A]/75">
                    {label}
                  </dt>
                  <dd className="font-cinzel text-[clamp(10px,2.9cqw,12px)] font-semibold leading-tight text-[#5C122C]">
                    {value}
                  </dd>
                </div>
              </div>
            </React.Fragment>
          ))}
        </dl>
      </div>

      {/* 4. Action Button & Page Footer */}
      <div className="relative z-10 mt-[1.6cqw] flex flex-col items-center">
        {/* Register Button - stopPropagation prevents triggering card flip */}
        <a
          href="#register"
          onClick={(e) => e.stopPropagation()}
          tabIndex={isTop ? 0 : -1}
          className="group inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-[#681D3A] px-[4.5cqw] py-[1.4cqw] font-cinzel text-[clamp(9.5px,2.7cqw,11.5px)] font-bold tracking-[0.22em] text-[#F1DCC0] shadow-[0_3px_10px_rgba(70,10,20,0.35),inset_0_0_0_1px_rgba(215,172,104,0.7)] transition-all duration-200 hover:bg-[#481326] hover:shadow-[0_4px_14px_rgba(70,10,20,0.5)] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681D3A]"
        >
          <span>REGISTER NOW</span>
          <ArrowUpRight className="h-[1.15em] w-[1.15em] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>

        {/* Page counter */}
        <div className="mt-[1.2cqw] text-center font-cinzel text-[clamp(8px,2.3cqw,10px)] font-semibold tracking-[0.28em] text-[#681D3A]/75">
          — {two(page)} OF {two(total)} —
        </div>
      </div>

      {/* 5. Decorative Day Seal pinned in bottom-right corner */}
      <div className="pointer-events-none absolute -bottom-[0.5cqw] right-[-0.2cqw] opacity-35">
        <WaxSeal day={event.day} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ main mobile stacked component */
interface MobileEventsStackProps {
  index: number;
  onChangeIndex: (next: number) => void;
}

export default function MobileEventsStack({
  index,
  onChangeIndex,
}: MobileEventsStackProps) {
  const total = PAGES.length;
  const reduceMotion = useReducedMotion();
  const [direction, setDirection] = useState<1 | -1>(1);

  // Safe clamped index
  const safeIndex = useMemo(() => {
    if (total <= 0) return 0;
    return Math.max(0, Math.min(total - 1, index));
  }, [index, total]);

  const current = PAGES[safeIndex] ?? PAGES[0];

  const goNext = useCallback(() => {
    if (safeIndex >= total - 1) return;
    setDirection(1);
    onChangeIndex(safeIndex + 1);
  }, [safeIndex, total, onChangeIndex]);

  const goPrev = useCallback(() => {
    if (safeIndex <= 0) return;
    setDirection(-1);
    onChangeIndex(safeIndex - 1);
  }, [safeIndex, onChangeIndex]);

  const onCardTap = useCallback(() => {
    if (safeIndex < total - 1) {
      setDirection(1);
      onChangeIndex(safeIndex + 1);
    } else {
      // Loop back to first event if tapped on the final card
      setDirection(1);
      onChangeIndex(0);
    }
  }, [safeIndex, total, onChangeIndex]);

  const onPickChapter = useCallback(
    (start: number) => {
      if (start >= 0 && start < total) {
        setDirection(start >= safeIndex ? 1 : -1);
        onChangeIndex(start);
      }
    },
    [safeIndex, total, onChangeIndex]
  );

  if (total === 0 || !current) {
    return null;
  }

  // Active stack: 3 cards (active, peek 1, peek 2)
  const stackItems = [
    { offset: 0, event: current, page: safeIndex + 1 },
    safeIndex + 1 < total
      ? { offset: 1, event: PAGES[safeIndex + 1]!, page: safeIndex + 2 }
      : null,
    safeIndex + 2 < total
      ? { offset: 2, event: PAGES[safeIndex + 2]!, page: safeIndex + 3 }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="flex w-full flex-col items-center lg:hidden">
      {/* Chapter Bookmark Ribbon bar */}
      <MobileChapterRibbon active={current.category} onPick={onPickChapter} />

      {/* Stacked Cards Area */}
      <div className="relative mx-auto flex w-full justify-center px-4 pb-2 pt-1">
        {/* Responsive sizing container: guarantees card never overflows viewport or bottom skyline */}
        <div
          className="relative w-[min(80vw,310px,calc((100cqh-95px)*0.504))] select-none touch-pan-y"
          style={{ aspectRatio: "763 / 1514" }}
        >
          {/* Render background cards in reverse order so top card sits on top */}
          {stackItems
            .slice()
            .reverse()
            .map(({ offset, event, page }) => {
              const isTop = offset === 0;

              // Stack layout transforms:
              // top card: scale 1, translateY 0, rotate 0
              // 1st behind: scale 0.94, translateY 8px, rotate 1.4deg
              // 2nd behind: scale 0.88, translateY 16px, rotate -1.2deg
              const stackTransform = {
                scale: offset === 0 ? 1 : offset === 1 ? 0.94 : 0.88,
                y: offset === 0 ? 0 : offset === 1 ? 8 : 16,
                rotate: offset === 0 ? 0 : offset === 1 ? 1.4 : -1.2,
                opacity: offset === 0 ? 1 : offset === 1 ? 0.82 : 0.5,
                zIndex: 30 - offset * 10,
              };

              return (
                <motion.div
                  key={event.id}
                  className={`absolute inset-0 origin-bottom cursor-pointer ${
                    isTop ? "z-30" : "pointer-events-none"
                  }`}
                  style={{
                    zIndex: stackTransform.zIndex,
                    filter:
                      offset === 0
                        ? "drop-shadow(0 16px 20px rgba(25,4,20,0.55)) drop-shadow(0 4px 6px rgba(25,4,20,0.4))"
                        : offset === 1
                        ? "drop-shadow(0 10px 14px rgba(25,4,20,0.4))"
                        : "drop-shadow(0 6px 8px rgba(25,4,20,0.3))",
                  }}
                  animate={
                    reduceMotion
                      ? { opacity: stackTransform.opacity }
                      : {
                          scale: stackTransform.scale,
                          y: stackTransform.y,
                          rotate: stackTransform.rotate,
                          opacity: stackTransform.opacity,
                        }
                  }
                  transition={{
                    type: "spring",
                    stiffness: 320,
                    damping: 28,
                    mass: 0.8,
                  }}
                  drag={isTop && !reduceMotion ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.25}
                  onDragEnd={(_e, info) => {
                    if (info.offset.x < -40) {
                      goNext();
                    } else if (info.offset.x > 40) {
                      goPrev();
                    }
                  }}
                  onClick={isTop ? onCardTap : undefined}
                >
                  <EventCard
                    event={event}
                    page={page}
                    total={total}
                    isTop={isTop}
                  />
                </motion.div>
              );
            })}
        </div>
      </div>

      {/* Navigation Controls: Outside the content area, touch-friendly, with dynamic position indicator */}
      <div className="mt-1 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={goPrev}
          disabled={safeIndex === 0}
          aria-label="Previous event"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D7AC68]/90 bg-[radial-gradient(circle_at_35%_30%,#8a3354_0%,#681D3A_60%,#481326_100%)] text-[#F1DCC0] shadow-[0_4px_12px_rgba(40,4,24,0.55),inset_0_1px_1px_rgba(255,236,210,0.3)] transition-all duration-200 hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.4} />
        </button>

        <div className="flex items-center gap-1.5 rounded-full border border-[#D7AC68]/40 bg-[#481326]/75 px-4 py-1.5 font-cinzel text-[13px] font-bold tracking-[0.2em] text-[#FED09B] shadow-[0_3px_10px_rgba(40,6,12,0.45)] backdrop-blur-sm">
          <span>{two(safeIndex + 1)}</span>
          <span className="text-[#D7AC68]/60">/</span>
          <span>{two(total)}</span>
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={safeIndex === total - 1}
          aria-label="Next event"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D7AC68]/90 bg-[radial-gradient(circle_at_35%_30%,#8a3354_0%,#681D3A_60%,#481326_100%)] text-[#F1DCC0] shadow-[0_4px_12px_rgba(40,4,24,0.55),inset_0_1px_1px_rgba(255,236,210,0.3)] transition-all duration-200 hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}
