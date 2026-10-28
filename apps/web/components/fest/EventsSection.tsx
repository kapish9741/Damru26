"use client";

import React from "react";
import EventsBook from "./EventsBook";
import SkyLife from "./SkyLife";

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

/** Moon with authentic, realistic lunar surface textures (maria, craters, Tycho rays). */
function Moon({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      loading="lazy"
      src="/assets/events_moon.webp"
      alt=""
      draggable={false}
      className={`${className ?? ""} select-none pointer-events-none drop-shadow-[0_0_16px_rgba(255,180,120,0.22)]`}
    />
  );
}

/** Pink hatched cloud with trailing lines, as on the printed reference. */
function LineCloud({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 56" className={className} aria-hidden="true">
      <defs>
        <pattern id="cloudHatch" width="4" height="5" patternUnits="userSpaceOnUse">
          <rect width="4" height="2.6" fill="#f4896b" />
        </pattern>
      </defs>
      <path
        d="M70 44 Q70 30 86 30 Q90 14 110 18 Q122 4 142 14 Q164 6 174 24 Q196 22 196 44 Z"
        fill="url(#cloudHatch)"
        stroke="#f4896b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M0 48 H260 M30 53 H210" stroke="#f4896b" strokeWidth="2" strokeLinecap="round" />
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
    <section id="events" className="relative isolate flex h-[calc(100svh-var(--nav-h,0px))] min-h-[620px] w-full flex-col overflow-x-clip bg-[#2e0c3e]">
      {/* 1. Backdrop, stretched across the whole section */}
      <div
        className="absolute inset-0 z-0 overflow-hidden [container-type:size]"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 18% 14%, rgba(237,92,108,0.3), transparent 70%), radial-gradient(ellipse 55% 45% at 88% 42%, rgba(101,11,16,0.5), transparent 70%), linear-gradient(to bottom, #25091b 0%, #4b2542 20%, #8a2f45 40%, #c9402f 58%, #ef582c 70%, #f48a5a 82%, #fbc79a 100%)",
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


        <SkyLife />

        {/* Printed-paper grain over the whole night sky */}
        <div className="paper-grain absolute inset-0 opacity-[0.22] mix-blend-soft-light" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1c0810]/40 via-transparent to-transparent" />
      </div>

      {/* 2. Content: exactly one screen, the book in front of the skyline */}
      <div className="relative z-30 flex min-h-0 flex-1 flex-col">
        {/* Soft fade so the hero's dark floor eases into the night sky */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-44 bg-gradient-to-b from-[#140505] via-[#140505]/60 to-transparent"
          aria-hidden="true"
        />

        {/* Title: moon, hatched clouds and the retro lettering */}
        <div className="relative z-20 mx-auto w-full max-w-[1100px] shrink-0 px-3 pb-[0.5vh] pt-[max(10px,2vh)] md:px-5 md:pb-[1vh] md:pt-[max(16px,3.2vh)]">
          <div className="relative flex items-center justify-center">
            <div className="relative inline-flex items-center justify-center translate-x-3 md:translate-x-8">
              <div className="pointer-events-none absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 shrink-0 select-none md:right-[calc(100%+20px)]">
                <Moon className="h-[clamp(38px,6vh,64px)] w-[clamp(38px,6vh,64px)] md:h-[clamp(84px,13vh,150px)] md:w-[clamp(84px,13vh,150px)]" />
                <LineCloud className="animate-cloud-line absolute -bottom-2 -left-20 w-[100px] md:-bottom-3 md:-left-56 md:w-[260px]" />
              </div>
              <h2 className="relative z-10 leading-none">
                <span className="sr-only">EVENTS</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  loading="lazy"
                  src="/assets/events.webp"
                  alt=""
                  aria-hidden="true"
                  width={1400}
                  height={539}
                  decoding="async"
                  draggable={false}
                  className="pointer-events-none block h-[clamp(52px,8vh,80px)] w-auto max-w-[62vw] select-none object-contain drop-shadow-[0_4px_14px_rgba(20,5,5,0.55)] md:h-[clamp(84px,13vh,136px)]"
                />
              </h2>
            </div>
            <LineCloud className="animate-cloud-line absolute -right-6 top-0 hidden w-[240px] md:block" />
          </div>
        </div>

        {/* The events book: one event per spread, bookmarks for each category */}
        <div className="relative z-30 mx-auto flex min-h-0 w-full max-w-[1300px] flex-1 items-center justify-center px-2 pb-[10vh] pt-[0.2vh] [container-type:size] sm:px-6 md:pb-[14vh] md:pt-[0.5vh]">
          <EventsBook />
        </div>
      </div>

      {/* 3. Pink City along the bottom of the section, behind the book (it takes no height of its own) */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex w-full justify-center overflow-hidden"
        aria-hidden="true"
      >
        <img
          loading="lazy"
          src="/pinkcity-sun.webp"
          alt=""
          draggable={false}
          className="block h-auto w-[max(100%,820px)] max-w-none shrink-0 select-none [filter:contrast(1.08)_saturate(1.12)_drop-shadow(0_-2px_0_rgba(101,11,16,0.4))]"
        />
      </div>

    </section>
  );
}
