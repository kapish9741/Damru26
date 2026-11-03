"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Ticket } from "lucide-react";
import { scrollToTarget, setSmoothScrollPaused } from "@/lib/smooth-scroll";
import { r2 } from "@/lib/r2";

/** The Fest Ride campus game, served as it is from public/map (its files are never changed). */
const GAME_SRC = "/map/index.html";

/** Where "Register Now" goes: the events, where every registration lives. Swap in a registration URL here if one exists. */
const REGISTER_TARGET = "#events";

/** The game's start screen, trimmed from the outside: only its Start button and the controls are kept. */
const START_SCREEN_TRIM = `
  #intro .intro-logo, #intro .kicker, #intro h1, #intro .lede,
  #intro #loadbar, #intro #loadtext, #intro .quality { display: none !important; }
  #intro .intro-controls { margin-top: 18px; }
  #intro #damru-start-logo {
    display: block; width: min(300px, 64vw); max-height: 26vh; height: auto; object-fit: contain;
    margin: 0 auto 28px; pointer-events: none; user-select: none;
    filter: drop-shadow(0 6px 26px rgba(0, 0, 0, 0.6)) drop-shadow(0 1px 8px rgba(254, 230, 182, 0.32));
    animation: damru-start-logo-in 800ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  @keyframes damru-start-logo-in { from { opacity: 0; transform: translateY(10px) scale(0.97); } }
  /* a deeper backdrop on the start screen only, so the logo and Start read clearly; the game still shows faintly
     behind it, and once play starts (this screen is hidden) it is fully visible */
  #intro.panel-screen {
    background: radial-gradient(ellipse at 50% 42%, rgba(52, 12, 28, 0.84), rgba(14, 4, 9, 0.95) 72%);
  }
  /* Start, in the site's gold: a gradient pill in Cinzel with a soft glow that breathes */
  #intro #startbtn {
    font-family: "Cinzel", Georgia, serif; font-weight: 700; font-size: 16px; letter-spacing: 0.24em;
    text-transform: uppercase; color: #2a0716; padding: 15px 50px; border-radius: 999px;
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
`;

/** The Damru logo shown above the game's Start button (added to its start screen from outside, like the trim). */
const START_LOGO = r2("/assets/Group 1.svg");

/** If the game never reports ready (a stalled download), it is shown anyway after this long. */
const READY_FALLBACK_MS = 45000;
const FADE_MS = 450;

/**
 * The site opens on the campus game. The game loads behind the intro loader, so when the loader's doorway opens it
 * shows the game (or a short "preparing" screen if the game is still loading), with its own Start button. "Register
 * Now" and "Skip to Website" stay at the top the whole time; either one fades the game away, unloads it (its sound
 * and render loop stop) and hands the page back, exactly as it was, at the top or at the events.
 */
export default function GameIntro() {
  const [active, setActive] = useState(true); // the game layer exists
  const [ready, setReady] = useState(false); // the game's world is built and its Start button works
  const [leaving, setLeaving] = useState(false); // fading out
  const frameRef = useRef<HTMLIFrameElement>(null);
  const leaveTimer = useRef(0);
  // where to go once the game is gone and the page scrolls again (Register Now)
  const goTo = useRef<string | null>(null);

  // While the game is up the page behind holds still: no scrolling (the same lock the loader uses), smooth scrolling
  // paused, and the page itself not painted (it is fully covered, and this keeps it from ever showing through).
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const page = document.querySelector("main");
    const prev = {
      overflow: root.style.overflow,
      gutter: root.style.scrollbarGutter,
      visibility: page?.style.visibility ?? "",
    };
    root.style.overflow = "hidden";
    root.style.scrollbarGutter = "stable";
    if (page) page.style.visibility = "hidden";
    setSmoothScrollPaused(true);
    // the loader hands scrolling back when it finishes; while the game is up it stays paused
    const loaderWatch = new MutationObserver(() => setSmoothScrollPaused(true));
    loaderWatch.observe(root, { attributes: true, attributeFilter: ["data-loader"] });
    return () => {
      loaderWatch.disconnect();
      root.style.overflow = prev.overflow;
      root.style.scrollbarGutter = prev.gutter;
      if (page) page.style.visibility = prev.visibility;
      setSmoothScrollPaused(false);
    };
  }, [active]);

  // Watch the game's document: trim its start screen as soon as it exists, and know when it is ready to be seen.
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let done = false;
    const reveal = (doc: Document) => {
      if (done) return;
      done = true;
      const win = doc.defaultView;
      // The game raises its resolution in steps once play starts, and each step resizes its canvas right after a frame
      // is drawn, which showed as a black flash. Reporting a pixel density no higher than its starting resolution means
      // it never steps up (its starting resolution and its slow-device step-down are unchanged).
      if (win) {
        try {
          const real = win.devicePixelRatio || 1;
          Object.defineProperty(win, "devicePixelRatio", { configurable: true, get: () => Math.min(real, 1.5) });
        } catch {
          // a browser that will not allow it simply keeps the game's own behaviour
        }
        win.requestAnimationFrame(() => win.requestAnimationFrame(() => setReady(true)));
      } else setReady(true);
    };
    const watch = () => {
      const doc = frameRef.current?.contentDocument;
      if (doc && doc.location.pathname === GAME_SRC && doc.head) {
        if (!doc.getElementById("damru-start-trim")) {
          // the site's Cinzel, for the Start button
          const font = doc.createElement("link");
          font.rel = "stylesheet";
          font.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@700&display=swap";
          doc.head.appendChild(font);
          const style = doc.createElement("style");
          style.id = "damru-start-trim";
          style.textContent = START_SCREEN_TRIM;
          doc.head.appendChild(style);
        }
        // ready: Start is enabled (or the game has replaced "Loading…" with a message worth showing)
        const start = doc.getElementById("startbtn") as HTMLButtonElement | null;
        // the Damru logo, right above the Start button (it goes away with the start screen when play begins)
        if (start && !doc.getElementById("damru-start-logo")) {
          const logo = doc.createElement("img");
          logo.id = "damru-start-logo";
          logo.src = START_LOGO;
          logo.alt = "Damru '26";
          logo.width = 4968;
          logo.height = 2701;
          logo.decoding = "async";
          logo.draggable = false;
          start.before(logo);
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
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(fallback);
    };
  }, [active]);

  const leave = (target?: string) => {
    if (leaving) return;
    setLeaving(true);
    goTo.current = target ?? null;
    // the page is painted again first, so it is there underneath as the game fades away
    const page = document.querySelector("main");
    if (page) page.style.visibility = "";
    leaveTimer.current = window.setTimeout(() => setActive(false), FADE_MS);
  };

  // once the game is gone and the scroll lock released (the effect cleanup above runs first), go where asked
  useEffect(() => {
    if (active || !goTo.current) return;
    const target = goTo.current;
    goTo.current = null;
    const raf = window.requestAnimationFrame(() => scrollToTarget(target));
    return () => window.cancelAnimationFrame(raf);
  }, [active]);
  const leaveRef = useRef(leave);
  useEffect(() => {
    leaveRef.current = leave;
  });

  // Escape skips the game while focus is on the page (inside the game, the game keeps its own keys)
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.documentElement.hasAttribute("data-loader")) leaveRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  // The game runs in a same-site frame, so it shares the page's main thread, and it draws its 3D scene every frame. During
  // the loader's doorway zoom that made the zoom drop to about half its frame rate. So for the zoom alone the game's
  // frame loop is held (its canvas keeps showing its last frame, its Start screen), and it carries on the moment the
  // zoom has finished; the game caps each step at 0.05s, so it resumes without a jump. Its files are not touched.
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const loader = document.getElementById("damru-loader");
    if (!loader || !root.hasAttribute("data-loader")) return;
    let win: (Window & typeof globalThis) | null = null;
    let original: typeof window.requestAnimationFrame | null = null;
    let held: FrameRequestCallback[] = [];
    const hold = () => {
      const w = frameRef.current?.contentWindow as (Window & typeof globalThis) | null;
      if (original || !w) return;
      win = w;
      original = w.requestAnimationFrame;
      w.requestAnimationFrame = (cb: FrameRequestCallback) => {
        held.push(cb);
        return 0;
      };
    };
    const release = () => {
      if (!win || !original) return;
      win.requestAnimationFrame = original;
      const queued = held;
      held = [];
      for (const cb of queued) original.call(win, cb);
      original = null;
    };
    const watch = new MutationObserver(() => {
      if (loader.getAttribute("data-phase") === "exit" && root.hasAttribute("data-loader")) hold();
      if (!root.hasAttribute("data-loader")) {
        release();
        watch.disconnect();
      }
    });
    watch.observe(loader, { attributes: true, attributeFilter: ["data-phase"] });
    watch.observe(root, { attributes: true, attributeFilter: ["data-loader"] });
    return () => {
      watch.disconnect();
      release();
    };
  }, [active]);

  // The game's race timer (#race) appears centred near the top while a race is on, right where Register Now and Skip to
  // Website sit, so while it shows they step down just below it, and go back when it hides. The game is only watched
  // (the `hidden` attribute it toggles on the timer), never changed.
  const [raceBottom, setRaceBottom] = useState<number | null>(null);
  useEffect(() => {
    if (!active || !ready) return;
    const win = frameRef.current?.contentWindow;
    const race = frameRef.current?.contentDocument?.getElementById("race");
    if (!win || !race) return;
    const update = () => {
      const r = race.getBoundingClientRect();
      setRaceBottom(race.hidden || r.height === 0 ? null : Math.ceil(r.bottom));
    };
    const watch = new MutationObserver(update);
    watch.observe(race, { attributes: true, attributeFilter: ["hidden", "style", "class"] });
    win.addEventListener("resize", update);
    update();
    return () => {
      watch.disconnect();
      win.removeEventListener("resize", update);
      setRaceBottom(null);
    };
  }, [active, ready]);
  // Phones: on the game's start screen the buttons' usual spot (178px down, clear of the in-game map and buttons, which
  // the start screen does not show) ran into the Damru logo on shorter screens, so while the start screen is up they sit
  // in the top corner instead. The game hides its start screen (#intro) by its `hidden` attribute; it is only watched.
  const [onStartScreen, setOnStartScreen] = useState(false);
  useEffect(() => {
    if (!active || !ready) return;
    const intro = frameRef.current?.contentDocument?.getElementById("intro");
    if (!intro) return;
    const update = () => setOnStartScreen(!intro.hidden);
    const watch = new MutationObserver(update);
    watch.observe(intro, { attributes: true, attributeFilter: ["hidden"] });
    update();
    return () => {
      watch.disconnect();
      setOnStartScreen(false);
    };
  }, [active, ready]);
  const phone = typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches;
  // the buttons' usual top (top-[72px], or max-sm:top-[178px] on phones), and where they go while the timer shows
  const buttonsTop: number | string | undefined =
    phone && onStartScreen
      ? "calc(12px + env(safe-area-inset-top, 0px))"
      : raceBottom === null
        ? undefined
        : Math.max(phone ? 178 : 72, raceBottom + 10);

  // tell the intro loader the game is ready, so it can finish its animation and open onto it (see SiteLoader)
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.setAttribute("data-game-ready", "");
    return () => root.removeAttribute("data-game-ready");
  }, [ready]);

  // in the server HTML too, so the intro loader knows from the first moment that the page opens on the game
  const marker = <span hidden data-game-intro="" />;
  if (!active) return null;

  const pill =
    "inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 font-cinzel text-[14px] font-bold tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.55)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37] max-sm:px-3 max-sm:py-1.5 max-sm:text-[12.5px]";

  return (
    <>
      {marker}
      {/* The game layer is in the server HTML, so the browser starts loading the game (about 11MB) while it is still
          reading the page, instead of after the site's JavaScript has run (that waited about two seconds on a phone).
          It sits in <main>, which is hidden while the game is up, so it is made visible itself (a visible child of a
          hidden parent shows); being fixed and on z-300, it covers the screen exactly as before. */}
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Damru '26 Fest Ride: explore the campus"
      // above the site and its navbar, below the intro loader, whose doorway opens onto it
      className="fixed inset-0 z-[300] bg-[#140505] transition-opacity ease-out"
      style={{
        visibility: "visible",
        opacity: leaving ? 0 : 1,
        transitionDuration: `${FADE_MS}ms`,
        pointerEvents: leaving ? "none" : "auto",
      }}
    >
      <iframe
        ref={frameRef}
        src={GAME_SRC}
        title="Damru '26 Fest Ride: explore the campus"
        className="h-full w-full border-0 transition-opacity ease-out"
        style={{ opacity: ready ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
        allow="fullscreen; autoplay; gamepad"
        allowFullScreen
      />

      {/* while the game is still building its world (only if the loader finished first) */}
      {!ready && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-live="polite">
          <p className="animate-pulse font-cinzel text-[13px] font-bold tracking-[0.3em] text-[#d4af37]/85 uppercase">
            Preparing the campus…
          </p>
        </div>
      )}

      {/* always at the top: centred below the game's hint line on wider screens; on phones, on the right under the
          game's own Map / Sound / Full screen buttons, where its HUD leaves room */}
      <div
        style={buttonsTop === undefined ? undefined : { top: buttonsTop }}
        className="absolute left-1/2 top-[72px] z-10 flex -translate-x-1/2 items-center gap-2.5 max-sm:left-auto max-sm:right-2.5 max-sm:top-[178px] max-sm:translate-x-0 max-sm:flex-col max-sm:items-end max-sm:gap-2">
        <button
          type="button"
          onClick={() => leave(REGISTER_TARGET)}
          className={`${pill} border-[#d4af37] bg-[#d4af37] text-[#2a0716] hover:bg-[#f0cd6a]`}
        >
          <Ticket className="h-4 w-4 max-sm:h-3.5 max-sm:w-3.5" strokeWidth={2} />
          <span>Register Now</span>
        </button>
        <button
          type="button"
          onClick={() => leave()}
          className={`${pill} border-[#d4af37]/60 bg-[#25091a]/90 text-[#d4af37] hover:bg-[#380e28] hover:text-[#fcedcf]`}
        >
          <span>Skip to Website</span>
          <ArrowRight className="h-4 w-4 max-sm:h-3.5 max-sm:w-3.5" strokeWidth={2} />
        </button>
      </div>
    </div>
    </>
  );
}
