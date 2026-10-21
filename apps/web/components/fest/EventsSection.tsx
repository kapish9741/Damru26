"use client";

import React from "react";
import EventsBook from "./EventsBook";
import SkyLife from "./SkyLife";

/** Fades the hero-edge blend: feathers in over the hero's last 6rem, then eases out into the plum sky. */
const BLEND_MASK =
  "linear-gradient(to bottom, transparent 0, #000 6rem, rgba(0,0,0,0.78) 30%, rgba(0,0,0,0.45) 54%, rgba(0,0,0,0.16) 80%, transparent 100%)";

// Fixed values so server and client render identically (no Math.random).
const FIREFLIES = [
  { x: 8, y: 9, s: 3, dur: 9, delay: -1 },
  { x: 17, y: 14, s: 4, dur: 12, delay: -6 },
  { x: 27, y: 8, s: 3, dur: 10, delay: -3 },
  { x: 38, y: 16, s: 3, dur: 13, delay: -8 },
  { x: 47, y: 11, s: 4, dur: 11, delay: -2 },
  { x: 58, y: 15, s: 3, dur: 9, delay: -5 },
  { x: 67, y: 9, s: 4, dur: 12, delay: -9 },
  { x: 77, y: 13, s: 3, dur: 10, delay: -4 },
  { x: 86, y: 8, s: 3, dur: 13, delay: -7 },
  { x: 94, y: 15, s: 4, dur: 11, delay: -10 },
];

// Fixed positions so server and client render identically (no Math.random).
const SPARKLES = [
  { x: 6, y: 9, s: 14, d: 0 },
  { x: 17, y: 22, s: 10, d: 1.2 },
  { x: 28, y: 6, s: 12, d: 2.1 },
  { x: 44, y: 14, s: 9, d: 0.6 },
  { x: 59, y: 5, s: 13, d: 1.8 },
  { x: 71, y: 19, s: 10, d: 0.3 },
  { x: 83, y: 8, s: 14, d: 2.4 },
  { x: 93, y: 24, s: 10, d: 1.1 },
];

/** Mustard moon with a mottled, printed texture. */
function Moon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={`${className ?? ""} drop-shadow-[0_0_36px_rgba(255,196,150,0.6)]`} aria-hidden="true">
      <defs>
        <filter id="moonTex" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" seed="7" result="n" />
          <feColorMatrix
            in="n"
            type="matrix"
            values="0 0 0 0 0.93  0 0 0 0 0.62  0 0 0 0 0.5  0 0 0 2.2 -0.85"
            result="spots"
          />
          <feComposite in="spots" in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <circle cx="100" cy="100" r="96" fill="#fde6c8" />
      <circle cx="100" cy="100" r="96" fill="#fde6c8" filter="url(#moonTex)" />
    </svg>
  );
}

/** Pink hatched cloud with trailing lines, as on the printed reference. */
function LineCloud({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 56" className={className} aria-hidden="true">
      <defs>
        <pattern id="cloudHatch" width="4" height="5" patternUnits="userSpaceOnUse">
          <rect width="4" height="2.6" fill="#ff86b4" />
        </pattern>
      </defs>
      <path
        d="M70 44 Q70 30 86 30 Q90 14 110 18 Q122 4 142 14 Q164 6 174 24 Q196 22 196 44 Z"
        fill="url(#cloudHatch)"
        stroke="#ff86b4"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M0 48 H260 M30 53 H210" stroke="#ff86b4" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Layering (all inside one tall <section>, so the pinned layers release at its end):
 *   1. backdrop (sunset sky, moving scenery, Hawa Mahal) spanning the whole section  z-0
 *   2. content: heading and the events book  z-10
 *   3. skyline (Pink City) as the last block, fixed at the bottom of the section  z-20
 */
export default function EventsSection() {
  return (
    <section id="events" className="relative isolate w-full overflow-x-clip">
      {/* 1. Backdrop, stretched across the whole section */}
      <div
        className="absolute inset-0 z-0 overflow-hidden [container-type:size]"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 18% 14%, rgba(214,96,170,0.35), transparent 70%), radial-gradient(ellipse 55% 45% at 88% 42%, rgba(60,10,70,0.5), transparent 70%), linear-gradient(to bottom, #2e0c3e 0%, #5a1a62 20%, #9a3a80 40%, #e0568a 60%, #f48a8c 72%, #f8b894 82%, #fbd2a6 100%)",
        }}
        aria-hidden="true"
      >
        {SPARKLES.map((s, i) => (
          <span
            key={i}
            className="animate-twinkle absolute leading-none text-[#fde3c4]"
            style={{ left: `${s.x}%`, top: `${s.y * 3.4}%`, fontSize: s.s, animationDelay: `${s.d}s` }}
          >
            ✦
          </span>
        ))}

        <div
          className="absolute inset-x-0 bottom-0 h-[55%]"
          style={{
            background:
              "radial-gradient(ellipse 60% 40% at 82% 100%, rgba(255,214,170,0.75), rgba(255,160,120,0.25) 55%, transparent 80%)",
          }}
        />

        {/* Hawa Mahal as part of the scenery, sitting in the haze behind the city */}
        <img
          src="/HAWA MAHAL.png"
          alt=""
          draggable={false}
          className="absolute bottom-[3vw] left-1/2 w-[max(100vw,820px)] max-w-none -translate-x-1/2 select-none opacity-[0.28] [mask-image:linear-gradient(to_bottom,#000_72%,transparent_100%)] saturate-[0.8] hue-rotate-[-14deg]"
        />

        <SkyLife />

        {/* Printed-paper grain over the whole night sky */}
        <div className="paper-grain absolute inset-0 opacity-[0.22] mix-blend-soft-light" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#24082e]/40 via-transparent to-transparent" />
      </div>

      {/* 2. Content */}
      <div className="relative z-10">
        {/*
          Blend with the hero above: it starts as the hero's own bottom-edge colours (sampled across the width, so it
          matches exactly at the join), feathers 4rem up over the hero so no edge shows, then melts into the plum sky.
        */}
        <div
          className="pointer-events-none absolute inset-x-0 -top-24 z-30 h-[calc(clamp(220px,34vh,380px)+6rem)]"
          aria-hidden="true"
        >
          {/* edge colours, plus the campfire's light spilling down from the hero */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 34% 62% at 50% 6rem, rgba(255,140,60,0.32), rgba(255,100,40,0.12) 55%, transparent 80%), linear-gradient(to right, #000002 0%, #210001 10%, #3e0009 22%, #3c0108 35%, #57080c 50%, #480207 65%, #3f0106 78%, #380007 90%, #060002 100%)",
              WebkitMaskImage: BLEND_MASK,
              maskImage: BLEND_MASK,
            }}
          />
          {/* the same printed grain as the earth above, so the smooth part never reads as flat */}
          <div
            className="paper-grain absolute inset-0 opacity-[0.4] mix-blend-soft-light"
            style={{ WebkitMaskImage: BLEND_MASK, maskImage: BLEND_MASK }}
          />
          {/* fireflies drift across the join */}
          {FIREFLIES.map((f, i) => (
            <span
              key={i}
              className="animate-firefly absolute rounded-full bg-[#ffd27a] shadow-[0_0_8px_3px_rgba(255,190,90,0.7)]"
              style={{
                left: `${f.x}%`,
                top: `${f.y}rem`,
                width: f.s,
                height: f.s,
                animationDuration: `${f.dur}s`,
                animationDelay: `${f.delay}s`,
              }}
            />
          ))}
        </div>

        {/* Title: moon, hatched clouds and the retro lettering */}
        <div className="relative mx-auto max-w-[1100px] px-5 pb-[8vh] pt-[19vh] sm:pt-[21vh]">
          <div className="relative flex flex-col items-center justify-center gap-4 md:flex-row md:gap-10">
            <div className="relative shrink-0">
              <Moon className="h-[104px] w-[104px] md:h-[150px] md:w-[150px]" />
              <LineCloud className="animate-cloud-line absolute -bottom-3 -left-14 w-[190px] md:-left-20 md:w-[260px]" />
            </div>
            <h2 className="font-rozha text-[64px] leading-none tracking-[0.02em] text-[#fde9cf] [text-shadow:4px_4px_0_#e0457b,7px_7px_0_rgba(58,8,56,0.55)] md:text-[104px]">
              EVENTS
            </h2>
            <LineCloud className="animate-cloud-line absolute -right-6 top-0 hidden w-[240px] md:block" />
          </div>
          <p className="mx-auto mt-6 max-w-md text-center font-cinzel text-[13px] font-semibold tracking-[0.16em] text-[#fde9cf] [text-shadow:0_2px_10px_rgba(58,8,56,0.8)]">
            Turn the pages of the festival. Pick a bookmark to jump to a chapter.
          </p>
        </div>

        {/* The events book: one event per spread, bookmarks for each category */}
        <div className="mx-auto max-w-[1400px] px-4 pb-[clamp(16px,3vh,40px)] sm:px-6">
          <EventsBook />
        </div>
      </div>

      {/* 3. Pink City, fixed at the bottom of the events section */}
      <div
        className="pointer-events-none relative z-20 -mt-6 flex w-full justify-center overflow-hidden"
        aria-hidden="true"
      >
        <img
          src="/pinkcity-sun.webp"
          alt=""
          draggable={false}
          className="block h-auto w-[max(100%,820px)] max-w-none shrink-0 select-none [filter:contrast(1.08)_saturate(1.12)_drop-shadow(0_-2px_0_rgba(120,30,90,0.35))]"
        />
      </div>

    </section>
  );
}
