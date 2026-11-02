"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Map as MapIcon, X } from "lucide-react";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";
import ShinyText from "@/components/ui/ShinyText";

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

/** If the game never reports ready (a stalled download), it is shown anyway after this long. */
const READY_FALLBACK_MS = 15000;
const FADE_MS = 400;

/**
 * Footer button that opens the campus game full screen over the site. The game loads out of sight while the page stays
 * as it is; only once its world is built and its Start button is ready does it dissolve in, in one fade (showing it
 * earlier meant a dark loading screen, a freeze while the world was built and then a hard cut, which read as
 * flickering). The page behind is held still while it is up, and closing it fades it out and unloads the frame (so
 * its sound and render loop stop).
 */
export default function MapGame() {
  const [mounted, setMounted] = useState(false);
  // open: the frame exists and is loading; ready: it is shown; closing: fading out before the frame is removed
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const closeTimer = useRef(0);

  useEffect(() => setMounted(true), []);

  const close = () => {
    setReady(false);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), FADE_MS);
  };
  const closeRefFn = useRef(close);
  useEffect(() => {
    closeRefFn.current = close;
  });

  useEffect(() => {
    if (!open) return;
    let raf = 0;
    let done = false;
    // the game's own frames, once it is ready, so the world has been drawn before it is shown
    const reveal = (doc: Document) => {
      if (done) return;
      done = true;
      const win = doc.defaultView;
      // The game raises its resolution in 0.1 steps (every 2 s, up to the screen's pixel density) once play starts,
      // and each step resizes its canvas right after a frame is drawn, which showed as a black flash (three or more
      // on a Retina screen). Reporting a density no higher than its starting resolution (1.5) means it never needs to
      // step up, so there are no resizes; its starting resolution and its slow-device step-down are unchanged.
      if (win) {
        try {
          const real = win.devicePixelRatio || 1;
          Object.defineProperty(win, "devicePixelRatio", { configurable: true, get: () => Math.min(real, 1.5) });
        } catch {
          // a browser that will not let it be redefined simply keeps the game's own behaviour
        }
      }
      if (win) win.requestAnimationFrame(() => win.requestAnimationFrame(() => setReady(true)));
      else setReady(true);
    };
    const watch = () => {
      const doc = frameRef.current?.contentDocument;
      if (doc && doc.location.pathname === GAME_SRC && doc.head) {
        // trim the start screen as soon as the game's document exists (same origin, so the parent may)
        if (!doc.getElementById("damru-start-trim")) {
          const style = doc.createElement("style");
          style.id = "damru-start-trim";
          style.textContent = START_SCREEN_TRIM;
          doc.head.appendChild(style);
        }
        // ready: the Start button is enabled (or the game has replaced "Loading…" with a message to show)
        const start = doc.getElementById("startbtn") as HTMLButtonElement | null;
        if (start && (!start.disabled || !/^loading/i.test(start.textContent?.trim() ?? ""))) {
          reveal(doc);
          return;
        }
      }
      raf = requestAnimationFrame(watch);
    };
    raf = requestAnimationFrame(watch);
    const fallback = window.setTimeout(() => {
      if (!done) {
        done = true;
        setReady(true);
      }
    }, READY_FALLBACK_MS);

    const root = document.documentElement;
    const scrollY = window.scrollY;
    // locking the scroll removes the scrollbar, which would widen the page and re-lay out everything behind (the
    // Contact section and its Google Maps frame); padding in its place keeps the layout exactly still
    const scrollbar = window.innerWidth - root.clientWidth;
    const prevOverflow = root.style.overflow;
    const prevPadding = root.style.paddingRight;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    setSmoothScrollPaused(true);
    // Escape closes it while focus is on the page (inside the game, the game keeps its own keys)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRefFn.current();
    };
    window.addEventListener("keydown", onKey);
    const opener = openerRef.current;
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(fallback);
      setReady(false);
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      root.style.paddingRight = prevPadding;
      // back exactly where the page was, before smooth scrolling picks up again
      window.scrollTo(0, scrollY);
      setSmoothScrollPaused(false);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!ready) return;
    closeRef.current?.focus({ preventScroll: true });
    // once the game has fully faded in, the page underneath stops painting, so nothing of it (the Find Us map, the
    // footer) can ever show through the game; it is back before the game fades out again
    const page = document.querySelector("main");
    const prev = page?.style.visibility ?? "";
    const hide = window.setTimeout(() => {
      if (page) page.style.visibility = "hidden";
    }, FADE_MS + 50);
    return () => {
      window.clearTimeout(hide);
      if (page) page.style.visibility = prev;
    };
  }, [ready]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const loading = open && !ready;

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        onClick={() => {
          window.clearTimeout(closeTimer.current);
          setOpen(true);
        }}
        disabled={open}
        aria-busy={loading}
        className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#d4af37]/45 bg-[#25091a]/90 px-4 py-2 font-cinzel text-[12px] sm:text-[13px] font-bold tracking-wider text-[#d4af37] shadow-[0_4px_16px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#d4af37] hover:bg-[#380e28] hover:text-[#fcedcf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37] disabled:cursor-wait"
      >
        <MapIcon className={`h-4 w-4 ${loading ? "animate-pulse" : ""}`} strokeWidth={1.8} />
        <ShinyText
          text={loading ? "Opening 3D Campus Map…" : "Explore 3D Campus Map"}
          color="#d4af37"
          shineColor="#ffffff"
          speed={2}
          shineWidth={40}
          softness={0.8}
          trigger="loop"
        />
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-hidden={!ready}
            aria-label="Damru '26 Fest Ride campus map game"
            className="fixed inset-0 z-[200] bg-[#140505] transition-opacity ease-out"
            style={{
              opacity: ready ? 1 : 0,
              pointerEvents: ready ? "auto" : "none",
              transitionDuration: `${FADE_MS}ms`,
            }}
          >
            <iframe
              ref={frameRef}
              src={GAME_SRC}
              title="Damru '26 Fest Ride: explore the campus"
              className="h-full w-full border-0"
              allow="fullscreen; autoplay; gamepad"
              allowFullScreen
            />
            {/* just under the game's own Map / Sound / Full screen buttons, clear of its HUD */}
            <button
              ref={closeRef}
              type="button"
              onClick={close}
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
