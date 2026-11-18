"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Map as MapIcon, X } from "lucide-react";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";
import { r2 } from "@/lib/r2";
import ShinyText from "@/components/ui/ShinyText";

/** The Fest Ride campus game (apps/web/map), self-contained, so it runs in its own frame. */
const GAME_SRC = "/map/index.html";
const START_LOGO = r2("/assets/Group 1.svg");

/**
 * The game's start screen, trimmed from the outside (its own files stay untouched): only the logo, player setup,
 * Start button and controls are kept.
 */
const START_SCREEN_TRIM = `
  #intro .intro-logo, #intro .kicker, #intro h1, #intro .lede, #intro .intro-link,
  #intro #loadbar, #intro #loadtext, #intro .quality { display: none !important; }
  #intro.panel-screen {
    background: radial-gradient(ellipse at 50% 40%, rgba(62, 14, 34, 0.84), rgba(14, 4, 9, 0.96) 72%);
    padding: calc(28px + var(--st, 0px)) calc(20px + var(--sr, 0px)) calc(24px + var(--sb, 0px)) calc(20px + var(--sl, 0px));
  }
  #intro .intro-card {
    width: min(540px, 100%);
    margin: auto;
    padding: 22px 24px 20px;
    border-radius: 22px;
    background: linear-gradient(180deg, rgba(46, 11, 26, 0.62) 0%, rgba(20, 6, 13, 0.78) 100%);
    border: 1px solid rgba(212, 175, 55, 0.24);
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 236, 190, 0.14);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }
  #intro #damru-start-logo {
    display: block; width: min(210px, 48vw); max-height: 15vh; height: auto; object-fit: contain;
    margin: 0 auto 14px; pointer-events: none; user-select: none;
    filter: drop-shadow(0 6px 24px rgba(0, 0, 0, 0.65)) drop-shadow(0 1px 10px rgba(254, 230, 182, 0.36));
    animation: damru-start-logo-in 800ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  @keyframes damru-start-logo-in { from { opacity: 0; transform: translateY(10px) scale(0.97); } }
  #intro #mpsetup { margin: 0 0 16px; gap: 10px; }
  #intro #who { gap: 6px; width: 100%; }
  #intro #gor {
    font-family: "Cinzel", Georgia, serif; font-size: 11px; font-weight: 700;
    letter-spacing: 0.18em; text-transform: uppercase; color: rgba(252, 237, 207, 0.78);
  }
  #intro #pname {
    width: min(290px, 100%); padding: 9px 16px; font-size: 15px; color: #fff6e6;
    background: rgba(16, 4, 10, 0.55); border: 1px solid rgba(212, 175, 55, 0.35); border-radius: 999px;
    transition: border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease;
  }
  #intro #pname::placeholder { color: rgba(252, 237, 207, 0.42); }
  #intro #pname:focus {
    border-color: #f6dc8c; background: rgba(26, 7, 16, 0.78);
    box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.18);
  }
  #intro #looks { gap: 6px; width: min(468px, 100%); }
  #intro #looks button {
    border-radius: 10px; border: 1.5px solid rgba(212, 175, 55, 0.22);
    background-color: rgba(18, 5, 11, 0.52);
    transition: transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
  }
  #intro #looks button:hover { transform: translateY(-2px); border-color: rgba(246, 220, 140, 0.65); }
  #intro #looks button.on {
    border-color: #f6dc8c;
    box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.38), 0 6px 16px rgba(0, 0, 0, 0.4);
  }
  #intro .consent {
    max-width: 450px; margin: 2px auto 0; font-size: 11px; line-height: 1.42; color: rgba(252, 237, 207, 0.58);
  }
  #intro .consent b { color: rgba(252, 237, 207, 0.85); }
  #intro .consent a { color: #f6dc8c; text-underline-offset: 2px; }
  #intro #startbtn {
    font-family: "Cinzel", Georgia, serif; font-weight: 700; font-size: 15px; letter-spacing: 0.24em;
    text-transform: uppercase; color: #2a0716; padding: 13px 46px; border-radius: 999px;
    border: 1px solid rgba(255, 236, 190, 0.7);
    background: linear-gradient(180deg, #f6dc8c 0%, #d4af37 52%, #b38a24 100%);
    box-shadow: 0 0 0 4px rgba(212, 175, 55, 0.14), 0 10px 32px rgba(212, 175, 55, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.5);
    transition: transform 200ms ease, box-shadow 200ms ease, filter 200ms ease;
  }
  #intro #startbtn:not(:disabled) { cursor: pointer; animation: damru-start-glow 2.8s ease-in-out infinite; }
  #intro #startbtn:not(:disabled):hover {
    transform: translateY(-2px); filter: brightness(1.06); animation: none;
    box-shadow: 0 0 0 6px rgba(212, 175, 55, 0.2), 0 14px 40px rgba(212, 175, 55, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.55);
  }
  #intro #startbtn:not(:disabled):active { transform: translateY(0) scale(0.98); }
  #intro #startbtn:focus-visible { outline: 2px solid #fcedcf; outline-offset: 4px; }
  @keyframes damru-start-glow {
    50% { box-shadow: 0 0 0 7px rgba(212, 175, 55, 0.08), 0 12px 38px rgba(212, 175, 55, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.5); }
  }
  #intro .intro-controls {
    margin-top: 16px; padding-top: 13px; border-top: 1px solid rgba(212, 175, 55, 0.16);
    font-size: 12px; line-height: 1.65; color: rgba(252, 237, 207, 0.68);
  }
  #intro .intro-controls b { color: #f6dc8c; font-weight: 600; }
  #intro .intro-controls .mpkeys { color: rgba(252, 237, 207, 0.62); }
  @media (max-width: 640px), (max-height: 760px) {
    #intro .intro-card { padding: 16px 16px 14px; border-radius: 18px; }
    #intro #damru-start-logo { width: min(168px, 44vw); max-height: 12vh; margin-bottom: 10px; }
    #intro #mpsetup { margin-bottom: 12px; gap: 8px; }
    #intro #looks { gap: 5px; }
    #intro .intro-controls { margin-top: 12px; padding-top: 10px; font-size: 11.5px; line-height: 1.55; }
  }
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

  // without WebGL 2 the game cannot run, so there is no button (GameIntro's inline check sets __damruGame)
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    setMounted(true);
    setSupported(window.__damruGame !== "off");
  }, []);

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
          const font = doc.createElement("link");
          font.rel = "stylesheet";
          font.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@700&display=swap";
          doc.head.appendChild(font);
          const style = doc.createElement("style");
          style.id = "damru-start-trim";
          style.textContent = START_SCREEN_TRIM;
          doc.head.appendChild(style);
        }
        // ready: the Start button is enabled (or the game has replaced "Loading…" with a message to show)
        const start = doc.getElementById("startbtn") as HTMLButtonElement | null;
        const introCard = doc.querySelector("#intro .intro-card");
        if ((introCard || start) && !doc.getElementById("damru-start-logo")) {
          const logo = doc.createElement("img");
          logo.id = "damru-start-logo";
          logo.src = START_LOGO;
          logo.alt = "Damru '26";
          logo.width = 4968;
          logo.height = 2701;
          logo.decoding = "async";
          logo.draggable = false;
          if (introCard) introCard.prepend(logo);
          else start?.before(logo);
        }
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
    // the page under the game sleeps while the game covers it (see globals.css), and wakes as it starts fading out
    const root = document.documentElement;
    root.setAttribute("data-game-open", "");
    return () => root.removeAttribute("data-game-open");
  }, [ready]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const loading = open && !ready;

  if (!supported) return null;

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
              allow="fullscreen; autoplay; gamepad; microphone"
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
