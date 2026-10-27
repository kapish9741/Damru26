"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Map as MapIcon, X } from "lucide-react";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";

/** The Fest Ride campus game (public/map), self-contained, so it runs in its own frame. */
const GAME_SRC = "/map/index.html";

/**
 * The game's start screen, trimmed from the outside (its own files stay untouched): only the Start button and the
 * controls are kept; the logo, title, tagline, loading bar and graphics picker are hidden.
 */
const START_SCREEN_TRIM = `
  #intro .intro-logo, #intro .kicker, #intro h1, #intro .lede,
  #intro #loadbar, #intro #loadtext, #intro .quality { display: none !important; }
  #intro .intro-controls { margin-top: 18px; }
`;

/**
 * Footer button that opens the campus game full screen over the site. The game only loads once opened, the page
 * behind it is held still while it is up, and closing it unloads the frame (so its sound and render loop stop).
 */
export default function MapGame() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  // the frame stays invisible until its start screen is trimmed, so the hidden parts never flash
  const [trimmed, setTrimmed] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    // as soon as the game's document exists, add the trim to it (same origin, so the parent may)
    let raf = 0;
    const trim = () => {
      const doc = frameRef.current?.contentDocument;
      if (doc && doc.location.pathname === GAME_SRC && doc.head) {
        if (!doc.getElementById("damru-start-trim")) {
          const style = doc.createElement("style");
          style.id = "damru-start-trim";
          style.textContent = START_SCREEN_TRIM;
          doc.head.appendChild(style);
        }
        setTrimmed(true);
        return;
      }
      raf = requestAnimationFrame(trim);
    };
    raf = requestAnimationFrame(trim);
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    setSmoothScrollPaused(true);
    closeRef.current?.focus({ preventScroll: true });
    // Escape closes it while focus is on the page (inside the game, the game keeps its own keys)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const opener = openerRef.current;
    return () => {
      cancelAnimationFrame(raf);
      setTrimmed(false);
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      setSmoothScrollPaused(false);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#d4af37]/45 bg-[#25091a]/90 px-4 py-2 font-cinzel text-[12px] sm:text-[13px] font-bold tracking-wider text-[#d4af37] shadow-[0_4px_16px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#d4af37] hover:bg-[#380e28] hover:text-[#fcedcf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
      >
        <MapIcon className="h-4 w-4" strokeWidth={1.8} />
        <span>Explore the Campus Map</span>
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Damru '26 Fest Ride campus map game"
            className="fixed inset-0 z-[200] bg-[#140505]"
          >
            <iframe
              ref={frameRef}
              src={GAME_SRC}
              title="Damru '26 Fest Ride: explore the campus"
              className="h-full w-full border-0"
              style={{ opacity: trimmed ? 1 : 0 }}
              allow="fullscreen; autoplay; gamepad"
              allowFullScreen
            />
            {/* just under the game's own Map / Sound / Full screen buttons, clear of its HUD */}
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close the campus map"
              className="absolute right-4 top-[268px] z-10 max-sm:right-2.5 max-sm:top-[176px] inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/60 bg-[#25091a]/90 px-3.5 py-2 font-cinzel text-xs font-bold tracking-wider text-[#d4af37] shadow-[0_4px_16px_rgba(0,0,0,0.6)] transition-colors hover:bg-[#380e28] hover:text-[#fcedcf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
