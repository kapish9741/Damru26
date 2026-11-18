"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Ticket } from "lucide-react";
import { scrollToTarget, setSmoothScrollPaused } from "@/lib/smooth-scroll";
import { r2 } from "@/lib/r2";
import AvifImage from "@/components/ui/AvifImage";

/** The Fest Ride campus game in public/map (its code is bundled into js/game.js by scripts/build-map.mjs). */
const GAME_SRC = "/map/index.html";
/**
 * sessionStorage flag, set when the visitor leaves the game (Skip to Website, Register Now, Escape). A refresh in the same
 * tab then opens straight onto the website (the loader still plays, the game is not downloaded); a refresh while still
 * on the game opens the game again, and a new tab or visit starts on the game as before.
 */
const LEFT_GAME_KEY = "damru-left-game";

/** Where "Register Now" goes: the events, where every registration lives. Swap in a registration URL here if one exists. */
const REGISTER_TARGET = "#events";

/** The game's start screen, trimmed from the outside: only the logo, player setup, Start button and controls are kept. */
const START_SCREEN_TRIM = `
  #intro .intro-logo, #intro .kicker, #intro h1, #intro .lede, #intro .intro-link,
  #intro #loadbar, #intro #loadtext, #intro .quality { display: none !important; }
  /* a deeper backdrop on the start screen only, so the card, logo and Start read clearly; the game still shows faintly
     behind it, and once play starts (this screen is hidden) it is fully visible */
  #intro.panel-screen {
    background: radial-gradient(ellipse at 50% 40%, rgba(62, 14, 34, 0.84), rgba(14, 4, 9, 0.96) 72%);
    padding: calc(76px + var(--st, 0px)) calc(20px + var(--sr, 0px)) calc(24px + var(--sb, 0px)) calc(20px + var(--sl, 0px));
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
  /* Start, in the site's gold: a gradient pill in Cinzel with a soft glow that breathes */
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
  @media (max-width: 640px) {
    #intro.panel-screen {
      padding-top: calc(104px + var(--st, 0px));
    }
  }
`;

/**
 * Phones only: the game's "New place" card (#card) and "Fest mission" box (#mission) are made more compact (the card
 * starts below the game's status box and stops short of its Map / Sound buttons, which it used to cover) and its
 * joystick (#stick) smaller, from outside like the trim above (the game's own phone rules are at max-width 640px). The
 * joystick is scaled from its bottom-left corner: the game takes the stick's centre from its on-screen box, so steering
 * stays exact.
 */
const MOBILE_HUD = `
  @media (max-width: 640px) {
    #card { top: calc(91px + var(--st, 0px)); width: min(230px, calc(100% - 191px)); padding: 5px 8px; }
    #card .card-tag { font-size: 8.5px; }
    #card .card-title { font-size: 13px; margin: 0 0 2px; }
    #card .card-body { font-size: 10.5px; line-height: 1.32; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; overflow: hidden; }
    #mission { width: min(240px, calc(100% - 150px)); padding: 5px 8px; bottom: calc(150px + var(--sb, 0px)); }
    #mission .m-tag { font-size: 9px; }
    #mtext { font-size: 11px; line-height: 1.35; margin-top: 2px; }
    #mtimer { font-size: 17px; margin-top: 2px; }
    #stick { transform: scale(0.78); transform-origin: left bottom; }
    /* the "Tap E ..." pill (the game marks the key with <kbd>); its other status lines still show */
    #prompt:has(kbd) { display: none !important; }
  }
`;

/** The Damru logo shown above the game's Start button (added to its start screen from outside, like the trim). */
const START_LOGO = r2("/assets/Group 1.svg");

/**
 * How the page opens, decided by an inline script as the game layer is parsed (before React), so a computer still starts
 * downloading the game straight away while a phone does not:
 * - "auto": the game loads at once, behind the intro loader, as it always has (computers).
 * - "tap": phones, tablets, low-memory devices and data-saver/slow connections. The game is ~10 MB of downloads and
 *   a full 3D world built on the same thread as the site, which made the site lag and crashed some iPhones; so these
 *   open on a light "Explore the campus" screen and the game only loads when it is asked for.
 * - "off": no WebGL 2, so the game cannot run (older iPhones and some locked-down browsers): straight to the website.
 */
type GameMode = "auto" | "tap" | "off";
declare global {
  interface Window {
    __damruGame?: GameMode;
    /** true when the visitor already left the game in this tab (this refresh opens the website, not the game) */
    __damruSkipGame?: boolean;
  }
}
const MODE_SCRIPT = `(function(){var m='auto',n=navigator,c=n.connection;try{var g=document.createElement('canvas').getContext('webgl2');if(!g)m='off';else{var x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();if(matchMedia('(hover: none) and (pointer: coarse)').matches||(n.deviceMemory&&n.deviceMemory<4)||(c&&(c.saveData||/(^|-)2g|3g/.test(c.effectiveType||''))))m='tap'}}catch(e){m='off'}window.__damruGame=m;var s=false;try{s=sessionStorage.getItem(${JSON.stringify(LEFT_GAME_KEY)})==='1'}catch(e){}window.__damruSkipGame=s;var f=document.getElementById('damru-game-frame');if(m==='auto'&&!s&&f&&!f.getAttribute('src'))f.src=${JSON.stringify(GAME_SRC)};})();`;

/** If the game never reports ready (a stalled download), it is shown anyway after this long. */
const READY_FALLBACK_MS = 45000;
const FADE_MS = 450;

/**
 * The site opens on the campus game. On a computer the game loads behind the intro loader, so when the loader's doorway
 * opens it shows the game (or a short "preparing" screen if the game is still loading), with its own Start button; on a
 * phone the doorway opens on an "Explore the campus" screen and the game loads when that is tapped (see GameMode).
 * "Register Now" and "Skip to Website" stay at the top the whole time; either one fades the game away, unloads it (its
 * sound and render loop stop) and hands the page back, exactly as it was, at the top or at the events.
 */
export default function GameIntro() {
  const [active, setActive] = useState(true); // the game layer exists
  // null until mounted: the server cannot know the device, and the intro loader covers the screen until then
  const [mode, setMode] = useState<GameMode | null>(null);
  const [requested, setRequested] = useState(false); // "tap" mode: Explore the campus was tapped
  const [progress, setProgress] = useState(0); // the game's own loading bar, 0 to 1
  const [ready, setReady] = useState(false); // the game's world is built and its Start button works
  const [leaving, setLeaving] = useState(false); // fading out
  const [siteOnly, setSiteOnly] = useState(false); // refreshed after leaving the game: opens on the website
  const [fromExplore, setFromExplore] = useState(false); // opened via Navbar's "Explore RU" button
  const frameRef = useRef<HTMLIFrameElement>(null);
  const leaveTimer = useRef(0);
  // where to go once the game is gone and the page scrolls again (Register Now)
  const goTo = useRef<string | null>(null);
  // the game is downloading / running in the frame
  const loading = mode === "auto" || (mode === "tap" && requested);

  useEffect(() => {
    const m = window.__damruGame ?? "tap";
    setMode(m);
    // no WebGL 2: the game cannot run here, so the page opens straight onto the website; so does a refresh after the
    // visitor already left the game in this tab
    if (window.__damruSkipGame) setSiteOnly(true);
    if (m === "off" || window.__damruSkipGame) setActive(false);
  }, []);

  // start the download: on a computer the inline script has normally done it already (this covers a client-side render or reopen)
  useEffect(() => {
    const frame = frameRef.current;
    if (active && loading && frame && !frame.getAttribute("src") && !window.__damruSkipGame) frame.src = GAME_SRC;
  }, [active, loading]);

  // Reopen the same game loader when triggered from the page (e.g. Navbar's "Explore RU")
  useEffect(() => {
    const onOpen = () => {
      if (window.__damruGame === "off") return;
      window.__damruSkipGame = false;
      try {
        sessionStorage.removeItem(LEFT_GAME_KEY);
      } catch {}
      window.clearTimeout(leaveTimer.current);
      setLeaving(false);
      setReady(false);
      setProgress(0);
      setSiteOnly(false);
      setFromExplore(true);
      setRequested(true);
      setActive(true);
    };
    window.addEventListener("damru:open-game", onOpen);
    return () => window.removeEventListener("damru:open-game", onOpen);
  }, []);

  // While the game is up the page behind holds still: no scrolling (the same lock the loader uses), smooth scrolling
  // paused, and the game overlay sits on top of the page at z-[300].
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const prev = {
      overflow: root.style.overflow,
      gutter: root.style.scrollbarGutter,
    };
    root.style.overflow = "hidden";
    root.style.scrollbarGutter = "stable";
    setSmoothScrollPaused(true);
    // the loader hands scrolling back when it finishes; while the game is up it stays paused
    const loaderWatch = new MutationObserver(() => setSmoothScrollPaused(true));
    loaderWatch.observe(root, { attributes: true, attributeFilter: ["data-loader"] });
    return () => {
      loaderWatch.disconnect();
      root.style.overflow = prev.overflow;
      root.style.scrollbarGutter = prev.gutter;
      setSmoothScrollPaused(false);
    };
  }, [active]);

  // the page under the game sleeps while the game covers it (see globals.css), and wakes as the game starts fading out
  useEffect(() => {
    if (!active || leaving) return;
    const root = document.documentElement;
    root.setAttribute("data-game-open", "");
    return () => root.removeAttribute("data-game-open");
  }, [active, leaving]);

  // Watch the game's document: trim its start screen as soon as it exists, and know when it is ready to be seen.
  useEffect(() => {
    if (!active || !loading) return;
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
          style.textContent = START_SCREEN_TRIM + MOBILE_HUD;
          doc.head.appendChild(style);
        }
        // its loading bar, shown on the site's own "preparing" screen while the game is still hidden
        const fill = parseFloat(doc.getElementById("loadfill")?.style.width ?? "");
        if (fill > 0) setProgress(Math.min(1, fill / 100));
        // ready: Start is enabled (or the game has replaced "Loading…" with a message worth showing)
        const start = doc.getElementById("startbtn") as HTMLButtonElement | null;
        // the Damru logo, right at the top of the start card (it goes away with the start screen when play begins)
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
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(fallback);
    };
  }, [active, loading]);

  const leave = (target?: string) => {
    if (leaving) return;
    try {
      sessionStorage.setItem(LEFT_GAME_KEY, "1"); // a refresh now opens the website, not the game
    } catch {}
    // Skip to Website (no target): the intro loader plays again over the fading game and opens onto the site
    if (!target) window.dispatchEvent(new Event("damru:replay-loader"));
    setLeaving(true);
    goTo.current = target ?? null;
    // The game would otherwise keep drawing its 3D scene at full speed all through the fade, taking the processor and
    // graphics from the website just as it takes over (the site lagged for a second or two after Skip). Its frame loop
    // is held from the moment it is left: its last frame stays on screen and fades out exactly as before, and the game
    // is unloaded when the fade ends. Its files are not touched.
    try {
      const w = frameRef.current?.contentWindow;
      if (w) w.requestAnimationFrame = () => 0;
    } catch {
      // the game keeps running through the fade, as before
    }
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

  // Phones: on the game's start screen the buttons' usual spot (178px down, clear of the in-game map and buttons, which
  // the start screen does not show) ran into the Damru logo, so while the start screen is up they sit in the top corner.
  // The game hides its start screen (#intro) by its `hidden` attribute; it is only watched.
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
  // Keep the top action pills cleanly above the start / preparing card; once play starts they move back to their in-game spot
  const startScreenTop =
    onStartScreen || (mode !== null && !ready)
      ? "calc(16px + env(safe-area-inset-top, 0px))"
      : undefined;

  // tell the intro loader the game is ready, so it can finish its animation and open onto it (see SiteLoader); on a
  // phone it opens onto the Explore screen, and without WebGL 2 onto the website, without waiting for anything
  const openable = ready || mode === "tap" || mode === "off" || siteOnly;
  useEffect(() => {
    if (!openable) return;
    const root = document.documentElement;
    root.setAttribute("data-game-ready", "");
    return () => root.removeAttribute("data-game-ready");
  }, [openable]);

  // in the server HTML too, so the intro loader knows from the first moment that the page opens on the game
  const marker = <span hidden data-game-intro="" />;
  if (!active) return null;

  const pill =
    "inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 font-cinzel text-[14px] font-bold tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.55)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37] max-sm:px-3 max-sm:py-1.5 max-sm:text-[12.5px]";

  return (
    <>
      {marker}
      {/* The game layer is in the server HTML, and MODE_SCRIPT right after the frame gives it its src on a computer, so
          the browser starts loading the game while it is still reading the page, instead of after the site's JavaScript
          has run; on a phone the frame stays empty until the game is asked for. It sits in <main>, which is hidden while the game is up, so it is made visible itself (a visible child of a
          hidden parent shows); being fixed and on z-300, it covers the screen exactly as before. */}
    <div
      id="damru-game-intro"
      role="dialog"
      aria-modal="true"
      aria-label="Damru '26 Fest Ride: explore the campus"
      // above the site and its navbar, below the intro loader, whose doorway opens onto it
      className="fixed inset-0 z-[300] bg-[#140505] transition-opacity ease-out"
      style={{
        opacity: leaving ? 0 : 1,
        transitionDuration: `${FADE_MS}ms`,
        pointerEvents: leaving ? "none" : "auto",
      }}
    >
      {/* no src here: MODE_SCRIPT (or the effect above) sets it once it is known the game should load */}
      <iframe
        ref={frameRef}
        // MODE_SCRIPT gives it a src before React hydrates (so the game starts downloading early): an intended difference
        suppressHydrationWarning
        id="damru-game-frame"
        title="Damru '26 Fest Ride: explore the campus"
        className="h-full w-full border-0 transition-opacity ease-out"
        style={{ opacity: ready ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
        allow="fullscreen; autoplay; gamepad; microphone"
        allowFullScreen
      />
      <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />

      {/* phones: the game only loads when asked for, so the doorway opens on this light screen first */}
      {mode === "tap" && !requested && (
        <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-6 text-center">
          {/* the hero's backdrop (already loaded for the page behind), dimmed like the game's own start screen */}
          <AvifImage
            src="/assets/new_bg-fx.webp"
            alt=""
            aria-hidden="true"
            width={1740}
            height={904}
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
          <div
            className="absolute inset-0"
            style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(52, 12, 28, 0.72), rgba(14, 4, 9, 0.94) 72%)" }}
          />
          <div className="relative flex flex-col items-center">
            <img
              src={START_LOGO}
              alt="Damru '26"
              width={4968}
              height={2701}
              decoding="async"
              draggable={false}
              className="h-auto max-h-[26vh] w-[min(300px,64vw)] object-contain"
              style={{
                filter: "drop-shadow(0 6px 26px rgba(0, 0, 0, 0.6)) drop-shadow(0 1px 8px rgba(254, 230, 182, 0.32))",
              }}
            />
            <p className="mt-6 max-w-[32ch] font-cinzel text-[13px] font-semibold leading-relaxed tracking-wide text-[#fcedcf]/85">
              Walk the campus in 3D: ride the camel, race the e-cart and find every place.
            </p>
            <button
              type="button"
              onClick={() => setRequested(true)}
              className="mt-7 rounded-full border border-[#ffecbe]/70 px-10 py-3.5 font-cinzel text-[15px] font-bold uppercase tracking-[0.2em] text-[#2a0716] transition-transform active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fcedcf]"
              style={{
                background: "linear-gradient(180deg, #f6dc8c 0%, #d4af37 52%, #b38a24 100%)",
                boxShadow:
                  "0 0 0 4px rgba(212, 175, 55, 0.14), 0 10px 32px rgba(212, 175, 55, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.5)",
              }}
            >
              Explore the campus
            </button>
            <p className="mt-3.5 text-[11px] tracking-wide text-[#fcedcf]/50">A 3D game · best on Wi-Fi</p>
          </div>
        </div>
      )}

      {/* while the game is still building its world (on a computer, only if the loader finished first) */}
      {loading && !ready && (
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center"
          style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(62, 14, 34, 0.84), rgba(14, 4, 9, 0.96) 72%)" }}
          aria-live="polite"
        >
          <img
            src={START_LOGO}
            alt="Damru '26"
            width={4968}
            height={2701}
            decoding="async"
            draggable={false}
            className="h-auto max-h-[16vh] w-[min(210px,48vw)] object-contain"
            style={{
              filter: "drop-shadow(0 6px 24px rgba(0, 0, 0, 0.65)) drop-shadow(0 1px 10px rgba(254, 230, 182, 0.36))",
            }}
          />
          <div className="flex flex-col items-center gap-3">
            <p className="animate-pulse font-cinzel text-[13px] font-bold tracking-[0.28em] text-[#f6dc8c]/90 uppercase">
              Preparing the campus…
            </p>
            <div className="h-[4px] w-[min(240px,64vw)] overflow-hidden rounded-full border border-[#d4af37]/20 bg-[#d4af37]/12">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#b38a24] via-[#f6dc8c] to-[#d4af37] transition-[width] duration-300 ease-out"
                style={{ width: `${Math.max(4, Math.round(progress * 100))}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* always at the top on initial intro: centred below the game's hint line on wider screens; on phones, on the right under the
          game's own Map / Sound / Full screen buttons, where its HUD leaves room (hidden when opened via Explore RU) */}
      {!fromExplore && (
        <div
          style={startScreenTop === undefined ? undefined : { top: startScreenTop }}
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
      )}
    </div>
    </>
  );
}
