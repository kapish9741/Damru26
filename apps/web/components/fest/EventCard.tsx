"use client";

import React, { useId } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Landmark,
  Code,
  Drama,
  Gamepad2,
  MapPin,
  Music,
  Shirt,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { registerLink, type EventCategory, type FestEvent } from "@/lib/events";
import { trackEvent } from "@/lib/analytics";

const CATEGORY_ICON: Record<EventCategory, LucideIcon> = {
  Music,
  Dance: Sparkles,
  Theatre: Drama,
  Fashion: Shirt,
  MUN: Landmark,
  "Tech & Business": Code,
  Esports: Gamepad2,
};

const PAPER = "#f4e6c0";
const ROSE = "#c4254f";
const PLUM = "#5b2a86";

// Each stamp gets its own tilt, tape and ink so the board feels hand-pinned.
const TILTS = [-3, 2.2, -1.6, 2.6, -2.2, 1.4, -2.8, 1.8, -1.2];
const TAPES = [
  { color: "#e8457b", pos: "-left-5 -top-3 -rotate-[24deg]" },
  { color: "#7b3fa6", pos: "-right-5 -top-3 rotate-[22deg]" },
  { color: "#f6a45a", pos: "-left-4 -top-3 -rotate-[16deg]" },
];

// Perforated edge: transparent half-circles bitten out of paper-coloured strips.
const HOLE = (at: string, size: string, repeat: string): React.CSSProperties => ({
  background: `radial-gradient(circle at ${at}, transparent 4.6px, ${PAPER} 5.2px)`,
  backgroundSize: size,
  backgroundRepeat: repeat,
});

/** Circular rubber postmark with the day number and wavy cancellation lines. */
function Postmark({ ink, day }: { ink: string; day: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className="pointer-events-none absolute -right-4 -top-6 z-20 flex items-center" aria-hidden="true">
      <svg width="60" height="34" viewBox="0 0 60 34" className="mr-[-10px] mt-3" style={{ mixBlendMode: "multiply" }}>
        {[4, 14, 24].map((y) => (
          <path key={y} d={`M0 ${y} q7.5 -8 15 0 t15 0 t15 0 t15 0`} fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
        ))}
      </svg>
      <svg width="92" height="92" viewBox="0 0 100 100" className="-rotate-12" style={{ mixBlendMode: "multiply", opacity: 0.88 }}>
        <defs>
          <path id={`ring-${id}`} d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
        </defs>
        <circle cx="50" cy="50" r="46" fill="none" stroke={ink} strokeWidth="3" />
        <circle cx="50" cy="50" r="26" fill="none" stroke={ink} strokeWidth="1.5" />
        <text fontSize="10.5" fontWeight="700" fill={ink} letterSpacing="2.2" style={{ fontFamily: "var(--font-cinzel), Cinzel, serif" }}>
          <textPath href={`#ring-${id}`} startOffset="0">
            JAIPUR ✦ DAMRU ’26 ✦ JAIPUR ✦
          </textPath>
        </text>
        <text x="50" y="43" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink} style={{ fontFamily: "var(--font-cinzel), Cinzel, serif" }}>
          DAY
        </text>
        <text x="50" y="65" textAnchor="middle" fontSize="26" fill={ink} style={{ fontFamily: "var(--font-rozha), 'Rozha One', serif" }}>
          {day}
        </text>
      </svg>
    </div>
  );
}

/**
 * One event as a vintage postage stamp from the Pink City: perforated paper, a
 * block-print skyline over the event photo, washi tape, a Jaipur postmark.
 * It slaps onto the board when scrolled into view.
 */
export default function EventCard({ event, index }: { event: FestEvent; index: number }) {
  const Icon = CATEGORY_ICON[event.category];
  const tilt = TILTS[index % TILTS.length]!;
  const tape = TAPES[index % TAPES.length]!;
  const plum = index % 2 === 1;
  const ink = plum ? PLUM : ROSE;
  const useHawa = index % 3 === 0;
  const print = `/art/${useHawa ? "hawa" : "city"}-${plum ? "plum" : "red"}.png`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 80, rotate: tilt * 3, scale: 1.14 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt, scale: 1 }}
      whileHover={{ rotate: 0, scale: 1.04, y: -8 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: "spring", stiffness: 170, damping: 15 }}
      className="relative mx-auto w-full max-w-[340px]"
    >
      <div className="relative drop-shadow-[0_16px_16px_rgba(58,8,56,0.5)]">
        {/* Perforated paper */}
        <div className="absolute inset-x-0 top-0 h-2" style={HOLE("50% 0", "16px 8px", "round no-repeat")} />
        <div className="absolute inset-x-0 bottom-0 h-2" style={HOLE("50% 100%", "16px 8px", "round no-repeat")} />
        <div className="absolute inset-y-0 left-0 w-2" style={HOLE("0 50%", "8px 16px", "no-repeat round")} />
        <div className="absolute inset-y-0 right-0 w-2" style={HOLE("100% 50%", "8px 16px", "no-repeat round")} />
        <div
          className="absolute inset-[7px]"
          style={{
            background: `radial-gradient(ellipse at 50% 40%, #f8ecc8 0%, ${PAPER} 62%, #e6cf9b 100%)`,
          }}
        />
        <div className="paper-grain pointer-events-none absolute inset-[7px] opacity-[0.16] mix-blend-multiply" />

        <div className="relative p-[22px] pb-5">
          {/* Photo window */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-[3px] border border-[#8a6a3a]/40 bg-[#3a1048]">
            {event.image ? (
              <Image
                src={event.image}
                alt={event.title}
                fill
                loading="lazy"
                sizes="(max-width: 768px) 50vw, 255px"
                draggable={false}
                className="object-cover"
              />
            ) : (
              <div
                className="relative flex h-full w-full items-start justify-center pt-[12%]"
                style={{ background: "linear-gradient(165deg, #5b1f7a 0%, #d2457f 58%, #f8b080 120%)" }}
              >
                {/* leaded-glass diamonds, a nod to the Hawa Mahal windows */}
                <div
                  className="absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, transparent 0 20px, rgba(58,16,72,.7) 20px 22px), repeating-linear-gradient(-45deg, transparent 0 20px, rgba(58,16,72,.7) 20px 22px)",
                  }}
                />
                <div className="relative flex flex-col items-center text-[#f6e7c1]">
                  <Icon size={46} strokeWidth={1.2} />
                  <span className="mt-1 font-cinzel text-[10px] tracking-[0.2em]">Event photo</span>
                </div>
              </div>
            )}

            {/* Block-print skyline over the bottom of the photo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              fetchPriority="low"
              src={print}
              alt=""
              draggable={false}
              className={`pointer-events-none absolute bottom-0 left-0 w-full object-cover object-bottom ${useHawa ? "h-[52%]" : "h-[36%]"}`}
            />

            {/* Paper tag */}
            <div
              className="absolute bottom-2 left-2 -rotate-1 px-2.5 py-1 shadow-[0_2px_4px_rgba(60,30,0,0.35)]"
              style={{ background: PAPER }}
            >
              <div className="font-rozha text-[19px] leading-none" style={{ color: ink }}>
                {event.category}
              </div>
              <div className="mt-0.5 font-cinzel text-[8.5px] font-semibold tracking-[0.14em] text-[#6b4a2a]">
                DAMRU &apos;26
              </div>
            </div>
          </div>

          {/* Name, caption, practical details */}
          <h3 className="mt-3.5 font-philippine font-bold text-[clamp(25px,2.4vw,30px)] leading-[1.05]" style={{ color: ink }}>
            {event.title}
          </h3>
          <p className="mt-1.5 font-serif text-[13px] italic leading-snug text-[#6b4a2a]">{event.blurb}</p>

          <div className="mt-3 flex items-end justify-between gap-2">
            <div className="space-y-1 text-[12px] font-semibold text-[#4a3220]">
              <div className="flex items-center gap-1.5">
                <MapPin size={12} /> {event.venue}
              </div>
            </div>
            <a
              {...registerLink(event)}
              onClick={() => {
                trackEvent("unstop_click", {
                  event_name: event.title,
                  event_category: event.category,
                  link_location: "card",
                });
              }}
              aria-label={`Register for ${event.title}`}
              className="flex -rotate-2 items-center gap-1 border-2 px-3 py-1 font-cinzel text-[12px] font-bold tracking-[0.14em] transition-colors hover:bg-[#c4254f] hover:text-[#f4e6c0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b2a86]"
              style={{ color: ink, borderColor: ink }}
            >
              REGISTER <ArrowUpRight size={13} />
            </a>
          </div>
        </div>

        {/* Washi tape and postmark overhang the paper */}
        <div className={`tape absolute z-20 h-[26px] w-[86px] opacity-90 ${tape.pos}`} style={{ backgroundColor: tape.color }} aria-hidden="true" />
        <Postmark ink={ink} day={index + 1} />
      </div>
    </motion.article>
  );
}
