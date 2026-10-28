"use client";

import React, { useEffect } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { DAYS, type FestEvent } from "@/lib/events";

export type StampKind = "plum" | "rose";

interface StampFaceSpec {
  src: string;
  aspect: number;
  /** Photo window and arrow circle, in % of the stamp image (measured from the artwork). */
  photo: { left: number; top: number; width: number; height: number };
  arrow: { x: number; y: number; d: number };
  ink: string;
  soft: string;
}

export const STAMP_FACES: Record<StampKind, StampFaceSpec> = {
  plum: {
    src: "/assets/events_stamp_plum.webp",
    aspect: 1850 / 727,
    photo: { left: 6.87, top: 16.23, width: 27.3, height: 68.09 },
    arrow: { x: 89.14, y: 74.28, d: 9.6 },
    ink: "#fbd79a",
    soft: "#f0b47a",
  },
  rose: {
    src: "/assets/events_stamp_rose.webp",
    aspect: 1901 / 727,
    photo: { left: 6.65, top: 16.02, width: 27.56, height: 68.5 },
    arrow: { x: 89.2, y: 74.9, d: 9.5 },
    ink: "#6b1043",
    soft: "#8e3566",
  },
};

// Hand-pinned look: each stamp sits at its own slight angle.
export const STAMP_TILTS = [-2, 1.6, -1.2, 1.8, -1.6, 1.1, -1.4, 2, -0.8];

export const stampKind = (index: number): StampKind => (index % 2 === 0 ? "plum" : "rose");
export const stampTilt = (index: number) => STAMP_TILTS[index % STAMP_TILTS.length] ?? 0;
export const dayDate = (event: FestEvent) => DAYS.find((d) => d.day === event.day)?.date ?? "";

export const STAMP_LAYOUT_TRANSITION = { type: "spring", duration: 0.65, bounce: 0.16 } as const;

/**
 * The printed stamp artwork with the event laid onto it. Sizes are in container
 * units, so the same face reads identically on the board and when enlarged.
 * `modal` swaps the compact caption for the full details on large screens.
 */
export function StampFace({
  event,
  kind,
  mode,
  arrow,
}: {
  event: FestEvent;
  kind: StampKind;
  mode: "card" | "modal";
  arrow: React.ReactNode;
}) {
  const face = STAMP_FACES[kind];
  const date = dayDate(event);

  return (
    <div className="absolute inset-0 select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        fetchPriority="low"
        src={face.src}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full [filter:drop-shadow(0_14px_16px_rgba(40,6,40,0.45))_drop-shadow(0_2px_3px_rgba(40,6,40,0.35))]"
      />

      {/* Poster in the photo window */}
      <div
        className="absolute overflow-hidden"
        style={{
          left: `${face.photo.left}%`,
          top: `${face.photo.top}%`,
          width: `${face.photo.width}%`,
          height: `${face.photo.height}%`,
        }}
      >
        {event.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            fetchPriority="low"
            src={event.image}
            alt={`${event.title} poster`}
            draggable={false}
            className={`h-full w-full object-cover ${mode === "card" ? "sepia-[0.18] saturate-[0.92]" : ""}`}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#5b1f7a] via-[#d2457f] to-[#f8b080]" />
        )}
        <div className="paper-grain pointer-events-none absolute inset-0 opacity-[0.18] mix-blend-multiply" />
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgba(40,6,20,0.35),inset_0_0_18px_rgba(40,6,20,0.45)]" />
      </div>

      {/* Compact caption (always on the board; in the modal only below lg) */}
      <div className={mode === "modal" ? "lg:hidden" : undefined}>
        <div className="absolute left-[39.4%] top-[15%] w-[28%]" style={{ color: face.ink }}>
          <div className="font-cinzel text-[max(8px,2.4cqw)] font-semibold uppercase leading-tight tracking-[0.2em]">
            {event.category}
          </div>
          <div
            className="mt-[0.9cqw] font-cinzel text-[max(8px,2.15cqw)] font-medium uppercase leading-tight tracking-[0.06em]"
            style={{ color: face.soft }}
          >
            Day {event.day} · {date}
          </div>
        </div>
        <div className="absolute bottom-[15%] left-[39.4%] w-[44%]">
          <h3 className="font-philippine font-bold text-[5.6cqw] leading-[1.02]" style={{ color: face.ink }}>
            {event.title}
          </h3>
          <div
            className="mt-[1cqw] truncate font-cinzel text-[max(8px,2.15cqw)] font-medium uppercase tracking-[0.06em]"
            style={{ color: face.soft }}
          >
            {event.time} · {event.venue}
          </div>
        </div>
      </div>

      {/* Full details on the enlarged stamp (lg and up), one column beside the poster */}
      {mode === "modal" && (
        <div className="hidden lg:block">
          <div className="absolute bottom-[13%] left-[39.4%] top-[13%] flex w-[28%] flex-col justify-center">
            <div
              className="font-cinzel text-[1.05cqw] font-bold uppercase tracking-[0.24em]"
              style={{ color: face.soft }}
            >
              {event.category} · Day {event.day} · {date}
            </div>
            <div className="mt-[0.7cqw] font-rozha text-[3.3cqw] leading-[1.02]" style={{ color: face.ink }}>
              {event.title}
            </div>
            <div className="my-[1.3cqw] h-px w-[22%]" style={{ backgroundColor: face.soft, opacity: 0.6 }} />
            <p className="font-serif text-[1.3cqw] italic leading-snug" style={{ color: face.ink }}>
              {event.blurb}
            </p>
            <dl className="mt-[1.6cqw] flex gap-[2.6cqw] font-cinzel" style={{ color: face.ink }}>
              {[
                ["When", `${date} · ${event.time}`],
                ["Where", event.venue],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[0.85cqw] font-bold uppercase tracking-[0.22em]" style={{ color: face.soft }}>
                    {label}
                  </dt>
                  <dd className="mt-[0.3cqw] text-[1.15cqw] font-semibold tracking-[0.04em]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div
            className="absolute -translate-y-1/2 font-cinzel text-[1.1cqw] font-bold uppercase tracking-[0.22em]"
            style={{
              right: `${100 - face.arrow.x + face.arrow.d / 2 + 1.2}%`,
              top: `${face.arrow.y}%`,
              color: face.ink,
            }}
            aria-hidden="true"
          >
            Register
          </div>
        </div>
      )}

      {arrow}
    </div>
  );
}

/** Position helper for the button laid over the printed arrow circle. */
export function arrowBox(kind: StampKind): React.CSSProperties {
  const { arrow } = STAMP_FACES[kind];
  return {
    left: `${arrow.x}%`,
    top: `${arrow.y}%`,
    width: `${arrow.d}%`,
    aspectRatio: "1",
    transform: "translate(-50%, -50%)",
  };
}

export const ARROW_HIT =
  "absolute rounded-full cursor-pointer outline-none transition-[box-shadow,background-color] duration-300 hover:bg-[#fff3d6]/10 hover:shadow-[0_0_0_3px_rgba(255,220,160,0.75),0_0_22px_6px_rgba(255,170,90,0.55)] focus-visible:shadow-[0_0_0_3px_rgba(255,220,160,0.95),0_0_22px_6px_rgba(255,170,90,0.6)]";

/** How the board's cascade asks one stamp to drop into place. */
export interface StampDrop {
  /** Start offset in px; the stamp lands at 0, its untouched layout position. */
  fromY: number;
  /** Where the stamp above hides it, in px from this stamp's own top edge. Null: nothing above it. */
  hideLine: number | null;
  delay: number;
  /** Skip the motion and show the stamp at rest (reduced motion, or already scrolled past). */
  instant: boolean;
  /** Live drop offset of the stamp above, so the hide line rides along while that stamp is still settling. */
  aboveY: () => number;
}
export interface StampPlayer {
  play: (drop: StampDrop) => void;
  /** Current drop offset of this stamp (0 at rest). */
  y: () => number;
}

/** One stamp on the board. The arrow opens it. */
export default function EventStamp({
  event,
  index,
  open,
  onOpen,
  registerPlayer,
}: {
  event: FestEvent;
  index: number;
  open: boolean;
  onOpen: () => void;
  registerPlayer: (index: number, player: StampPlayer | null) => void;
}) {
  const kind = stampKind(index);
  const tilt = stampTilt(index);

  // Drop wrapper state: transforms only, so the stamp's place in the grid never moves
  const y = useMotionValue(0);
  const swing = useMotionValue(0);
  const opacity = useMotionValue(0);
  const clipPath = useMotionValue("none");

  useEffect(() => {
    const controls: { stop: () => void }[] = [];

    const play = ({ fromY, hideLine, delay, instant, aboveY }: StampDrop) => {
      controls.forEach((c) => c.stop());
      controls.length = 0;

      if (instant) {
        y.set(0);
        swing.set(0);
        clipPath.set("none");
        opacity.set(1);
        return;
      }

      // Longer drops take a little longer, so every stamp falls at a similar speed
      const duration = 0.88 + Math.min(0.42, Math.abs(fromY) / 1550);

      y.set(fromY);
      swing.set(0);
      // Hidden above the line where the stamp above overlaps it; it emerges from behind that stamp's lower edge
      const clipFor = (v: number) =>
        hideLine === null
          ? "none"
          : `inset(${Math.max(0, hideLine + aboveY() - v).toFixed(2)}px -120px -160px -120px)`;
      clipPath.set(clipFor(fromY));

      if (hideLine === null) {
        // First stamp in its column: a short drop that fades in
        opacity.set(0);
        controls.push(animate(opacity, 1, { duration: duration * 0.5, delay, ease: "easeOut" }));
      } else {
        opacity.set(1);
      }

      controls.push(
        animate(y, [fromY, 3, 0], {
          duration,
          delay,
          times: [0, 0.84, 1],
          // ease in as it is released, ease out as it lands, then a 3px give and settle
          ease: [
            [0.58, 0.02, 0.3, 1],
            [0.33, 0, 0.3, 1],
          ],
          onUpdate: (v) => clipPath.set(clipFor(v)),
          onComplete: () => clipPath.set("none"),
        }),
        animate(swing, [0, 0, 2.4, -1.3, 0.45, 0], {
          duration: duration * 1.2,
          delay,
          times: [0, 0.3, 0.58, 0.78, 0.91, 1],
          ease: "easeInOut",
        }),
      );
    };

    registerPlayer(index, { play, y: () => y.get() });
    return () => {
      controls.forEach((c) => c.stop());
      registerPlayer(index, null);
    };
  }, [index, registerPlayer, y, swing, opacity, clipPath]);

  return (
    <motion.div
      className="relative w-full will-change-transform"
      style={{ y, rotate: swing, opacity, clipPath, transformOrigin: "50% 0%" }}
    >
      <motion.div
        whileHover={{ y: -6 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full"
        style={{ aspectRatio: STAMP_FACES[kind].aspect }}
      >
        {!open && (
          <motion.div
            layoutId={`event-stamp-${event.id}`}
            initial={{ rotate: 0 }}
            animate={{ rotate: tilt }}
            transition={{ layout: STAMP_LAYOUT_TRANSITION, rotate: STAMP_LAYOUT_TRANSITION }}
            className="absolute inset-0 [container-type:inline-size]"
          >
            <StampFace
              event={event}
              kind={kind}
              mode="card"
              arrow={
                <button
                  type="button"
                  aria-label={`Open ${event.title}`}
                  aria-haspopup="dialog"
                  data-event-arrow={event.id}
                  onClick={onOpen}
                  className={ARROW_HIT}
                  style={arrowBox(kind)}
                />
              }
            />
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
