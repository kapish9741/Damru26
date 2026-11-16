"use client";

import { r2 } from "@/lib/r2";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";
import { FEST_DATES } from "@/lib/fest";
import {
  ARCH_H,
  ARCH_W,
  HOLE_D,
  KEYFRAMES_CSS,
  LEFT_D,
  PIVOT_Y_PCT,
  RIGHT_D,
  solveExitScale,
} from "./loaderGeometry";
import { decodeImage } from "@/lib/decode-image";
import { avifSupported, backdropUrl } from "@/lib/avif";
import { FRAMES, POSTCARDS } from "@/data/pastGallery";
import { SPONSOR_TIERS } from "@/data/sponsors";
import styles from "./SiteLoader.module.css";

// every page's backdrop below the first screen: the loader holds until each is fetched AND decoded, so no
// page is ever reached with a blank or black background (the replayed loader after "Skip to Website" waits on the same list)
// (the gallery postcards' small photos too, 25-95KB each: a frame with no photo in it reads as a black hole)
const POSTCARD_PHOTOS = [...new Set(POSTCARDS.flatMap((c) => (c.photo?.src ? [c.photo.src] : [])))];
// the sponsor logos (about 20, ~470KB in all): fetched here so the sponsor stickers are already in when the page scrolls in
const SPONSOR_LOGOS = [...new Set(SPONSOR_TIERS.flatMap((t) => t.sponsors.flatMap((sp) => (sp.logo ? [sp.logo] : []))))];
// the postcard frames (~1.9MB): fetched in the background from the moment the first screen and the backdrops are in, but
// the loader never waits for them; this just gives them the rest of the intro as a head start
const FRAME_ART = [...new Set(POSTCARDS.map((c) => FRAMES[c.frame]))]; // (only the frames a postcard really uses)
// the frame file this browser will actually load (see the <source>s in PostcardArt): phone-sized on narrow screens
const frameUrl = (f: (typeof FRAME_ART)[number]) => {
  const phone = typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
  if (phone && f.smAvif && f.smWebp) return avifSupported() ? f.smAvif : f.smWebp;
  return f.avif && avifSupported() ? f.avif : f.src;
};
const BACKGROUNDS = [
  "/assets/events-card-bg.webp", // Events
  "/pinkcity-sun.webp",
  "/assets/events-page-bg.webp?v=3", // the home page's backdrop behind Sponsors, General Pass and the gallery
  "/assets/past_sponsors_heading.webp",
  "/sponsors/sticker-bg.webp", // the phone sponsor stickers' hand-cut edge
  "/assets/SUNSETFOOTER.webp", // Footer
];

declare global {
  interface Window {
    /** performance.now() when the loader's markup was parsed (set by the inline script in layout.tsx) */
    __damruT0?: number;
    /** ms from first paint at which the arch finished drawing (set by the inline script) */
    __damruDone?: number;
    /** the page has loaded (or the game is ready): lets the arch's progress run on to 100% */
    __damruFinish?: boolean;
    /** when the inline script forces the arch to complete, ms from first paint */
    __damruForceAt?: number;
  }
}

// exit timing (ms from first paint)
const MIN_EXIT_MS = 2200; // the intro has played out
// No time limit on the loader: it stays until the site has really loaded (the page's images are waited for, see heroReady).
// Only a far-off failsafe, for a connection that never finishes, stops it from sitting there for good.
const MAX_MS = 60000;
// When the page opens on the campus game (components/fest/GameIntro), the loader keeps looping until the game is ready,
// then lets its intro finish and opens onto it.
const GAME_MAX_MS = MAX_MS;
// ...and while the game is building its 3D world (8-10s live on many devices) the loader keeps playing, so the visitor
// lands on the playable game. Only when it takes far longer than that does the loader give up on it: once the page is
// ready it opens straight onto the website and the game is left out (never onto a waiting screen). A fast device still
// opens onto the game as soon as it is ready.
const GAME_WAIT_MS = 12000;
// the longest the loader waits for the landing page's images, counted from the start (see heroReady)
const HERO_MAX_MS = 10000;
const SKIP_AFTER_MS = 800; // a click, tap or key press after this skips straight to the exit
const REDUCED_MIN_MS = 600;
const HOLD_MS = 500; // after the arch completes: its burst and sheen play, then the doorway opens
const EXIT_MS = 1050;
const EXIT_REDUCED_MS = 300;

/** Dispatched on window to play the loader again over the page (the game's Skip to Website). */
export const REPLAY_EVENT = "damru:replay-loader";

const SUB_TEXT = FEST_DATES.loaderSubText;

// tip burst: seven small stars fly 24-38px out from the arch's tip
const BURST = [-168, -128, -92, -52, -14, 24, 158].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  const d = 24 + ((i * 5) % 15);
  return { bx: `${(Math.cos(a) * d).toFixed(1)}px`, by: `${(Math.sin(a) * d).toFixed(1)}px` };
});

// motes: left/top are % of the arch; they drift up 40-80px over 3-5s and twinkle between 30% and 70% opacity
const MOTES = [
  [14, 66, 5, 60, 4.2, 0.9], [26, 80, 4, 48, 3.4, 1.4], [70, 74, 5, 72, 4.6, 1.0], [84, 62, 4, 52, 3.8, 2.1],
  [50, 88, 4, 44, 3.2, 1.7], [10, 46, 4, 56, 4.4, 2.6], [90, 44, 5, 64, 3.6, 1.2], [36, 56, 3, 40, 3.0, 2.9],
  [62, 52, 3, 80, 4.8, 0.95], [22, 34, 4, 58, 3.9, 2.3], [78, 32, 3, 46, 3.3, 3.1], [48, 24, 4, 70, 4.1, 1.55],
] as const;

/**
 * Full-screen intro loader. The markup and its CSS keyframes are in the server HTML, so the intro starts on the first
 * paint and keeps running while the page's JavaScript loads; this component only decides when to leave.
 *
 * The arch is drawn by the page's real load progress (see LOADER_SCRIPT). Exit: through the jharokha, once the arch is
 * complete and no earlier than 2.2s (later if the greeting's font made it late), with no time limit while the site is still loading; a click, tap or key press after 0.8s skips to it.
 */
export default function SiteLoader() {
  // "Skip to Website" on the campus game plays the loader again (components/fest/GameIntro): a fresh run, keyed
  const [run, setRun] = useState(0);
  useEffect(() => {
    const again = () => {
      window.__damruT0 = performance.now();
      window.__damruDone = undefined; // the arch is drawn afresh (see LoaderRun)
      window.__damruFinish = false;
      document.documentElement.removeAttribute("data-force-exit");
      setRun((n) => n + 1);
    };
    window.addEventListener(REPLAY_EVENT, again);
    return () => window.removeEventListener(REPLAY_EVENT, again);
  }, []);
  return <LoaderRun key={run} replay={run > 0} />;
}

function LoaderRun({ replay }: { replay: boolean }) {
  const [phase, setPhase] = useState<"intro" | "exit" | "done">("intro");
  const rootRef = useRef<HTMLDivElement>(null);
  const archRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = window.__damruT0 ?? performance.now();
    const now = () => performance.now() - t0;

    // On a very slow device the script can start after the loader's no-script fallbacks have already taken it away
    // (the inline failsafe at 60s, the CSS fade at 63s). It must not come back or lock the page again.
    // (On the home page the game is waited for from the first moment, see GameIntro, so those fallbacks stand down and a
    // late script still runs the loader as usual.)
    const gameIntro = !!document.querySelector("[data-game-intro]") && !html.hasAttribute("data-no-game");
    if (html.hasAttribute("data-force-exit") || (now() > MAX_MS + 1000 && !gameIntro)) {
      // and a game that is still building is left out, so no "waiting" screen shows (see exit below)
      if (document.querySelector("[data-game-intro]") && !html.hasAttribute("data-game-ready")) {
        html.setAttribute("data-no-game", "");
      }
      html.removeAttribute("data-loader");
      setPhase("done");
      return;
    }

    html.setAttribute("data-loader", ""); // locks scrolling (see globals.css)
    if (replay && rootRef.current) {
      // the replayed loader's arch is drawn by the clock (the page is already loaded): the inline script drove the first one
      const root = rootRef.current;
      const anims = root.getAnimations({ subtree: true });
      anims.forEach((a) => {
        const n = (a as CSSAnimation).animationName ?? "";
        if (/^damru(Wedge|Spark)/.test(n)) a.play();
      });
      window.setTimeout(() => {
        root.getAnimations({ subtree: true }).forEach((a) => {
          const n = (a as CSSAnimation).animationName ?? "";
          if (n === "damruSheen" || /burst/.test(n)) a.play();
        });
        window.__damruDone = now();
        window.dispatchEvent(new Event("damru:done"));
      }, 1000);
    }
    setSmoothScrollPaused(true);

    const timers: number[] = [];
    let exiting = false;
    let loadedAt: number | null = null;
    const shift = () => Number(html.getAttribute("data-greet-shift")) || 0;
    const minExit = () => (reduce ? REDUCED_MIN_MS : MIN_EXIT_MS + shift());

    // the home page opens on the campus game: wait for it (see GAME_MAX_MS), and no skipping half way
    const gameMode = !replay && gameIntro; // no game on iOS, and none on the replayed loader
    const maxMs = gameMode ? GAME_MAX_MS : MAX_MS;
    html.setAttribute("data-game-wait", ""); // the script decides when the loader leaves: tells the inline safety nets to stand down (maxMs still caps it)

    const onSkip = () => {
      if (!gameMode && now() >= SKIP_AFTER_MS) exit();
    };
    const exit = () => {
      if (exiting) return;
      exiting = true;
      gameWatch?.disconnect();
      // the game is not ready yet: rather than open onto a waiting screen, the doorway opens straight onto the website
      // and the game is left out (GameIntro removes it, and globals.css hides it at once)
      if (gameMode && !html.hasAttribute("data-game-ready")) html.setAttribute("data-no-game", "");
      window.removeEventListener("pointerdown", onSkip);
      window.removeEventListener("keydown", onSkip);
      const root = rootRef.current;
      const arch = archRef.current;
      if (!reduce && root && arch) {
        // how far the doorway must grow to fill this screen (measured once)
        const s = solveExitScale(window.innerWidth, window.innerHeight, arch.getBoundingClientRect().width);
        root.style.setProperty("--exit-scale", String(s));
      }
      setPhase("exit");
      timers.push(
        window.setTimeout(
          () => {
            html.removeAttribute("data-loader"); // scrolling is back
            html.removeAttribute("data-game-wait");
            setSmoothScrollPaused(false);
            setPhase("done");
          },
          reduce ? EXIT_REDUCED_MS : EXIT_MS,
        ),
      );
    };
    // Phones: while the loader still covers the page, visit each lower page once (events, sponsors, gallery, footer), so the
    // browser has built, decoded and painted its backgrounds before the visitor scrolls there, instead of while they arrive.
    // The page goes back to where it was; the loader does not leave until this is done (the 8s cap still applies).
    let warming = false;
    let warmed = false;
    const warmPages = async () => {
      if (warmed || reduce || gameMode || exiting) return; // (not once the loader is already leaving)
      if (!window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;
      warmed = true;
      warming = true;
      const y0 = window.scrollY;
      html.setAttribute("data-warming", ""); // (analytics ignores sections "seen" during this, see SectionTracker)
      const frame = () =>
        new Promise<void>((resolve) => {
          let done = false;
          const f = () => {
            if (!done) {
              done = true;
              resolve();
            }
          };
          requestAnimationFrame(f);
          window.setTimeout(f, 90); // a frame never comes in a hidden tab
        });
      try {
        for (const sel of ["#events", "#sponsors", "#gallery", "footer"]) {
          if (exiting) break;
          const el = document.querySelector(sel);
          if (!el) continue;
          window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 60));
          await frame();
          await frame();
          await frame();
        }
      } finally {
        window.scrollTo(0, y0);
        await frame();
        html.removeAttribute("data-warming");
        warming = false;
      }
    };
    const attempt = () => {
      if (exiting) return;
      const elapsed = now();
      if (elapsed >= maxMs) return exit();
      if (warming) {
        timers.push(window.setTimeout(attempt, 100));
        return;
      }
      if (loadedAt === null) return;
      const doneAt = window.__damruDone; // the arch is fully drawn (the script's "damru:done" event calls this again)
      if (doneAt === undefined) return;
      const target = Math.min(maxMs, Math.max(minExit(), doneAt + HOLD_MS));
      if (elapsed >= target) return exit();
      timers.push(window.setTimeout(attempt, target - elapsed)); // re-checked then, in case the greeting ran late
    };
    const onLoad = () => {
      if (!gameMode && !heroReady) return; // the images are not in yet: heroReady calls this again
      if (loadedAt !== null) return;
      loadedAt = now();
      window.__damruFinish = true; // the arch's progress can now run on to 100%
      attempt();
    };

    // the landing page behind the game is ready too: every image in the hero has loaded and is decoded, ready to paint,
    // and the fonts are in, so skipping the game (or finishing it) never opens onto a half-drawn page. A broken image
    // counts as done, and the caps above (maxMs) still apply whatever happens.
    let heroReady = false;
    const hero = document.getElementById("home") ?? document.body; // other routes: the images near the top of the page
    if (hero) {
      const imgDone = (img: HTMLImageElement) =>
        new Promise<void>((resolve) => {
          const decode = () => {
            if (img.naturalWidth > 0) img.decode().then(resolve, () => resolve());
            else resolve();
          };
          if (img.complete) decode();
          else {
            img.addEventListener("load", decode, { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          }
        });
      // (a lazy image that is not laid out, hidden on this screen size, would never load, so it is not waited for)
      const imgs = Array.from(hero.querySelectorAll("img")).filter(
        (img) =>
          (img.loading !== "lazy" || img.getClientRects().length > 0) &&
          (hero.id === "home" || img.getBoundingClientRect().top < window.innerHeight * 2),
      );
      // the backdrops, logos, postcards and warm-up below belong to the home page's lower pages: on any other route (About,
      // Events) they would only be downloads nobody sees, so only the images near the top of that page are waited for
      const isHome = hero.id === "home";
      const ready = () => {
        if (heroReady) return;
        heroReady = true;
        if (isHome) void warmPages();
        if (isHome && !conn?.saveData) FRAME_ART.reduce((chain, f) => chain.then(() => decodeImage(frameUrl(f))), Promise.resolve()); // one at a time, in order
        if (gameMode) checkGame();
        else if (document.readyState === "complete") onLoad();
      };
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      const backgrounds = conn?.saveData || !isHome
        ? Promise.resolve()
        : Promise.all([...BACKGROUNDS.map((url) => decodeImage(backdropUrl(url))), ...POSTCARD_PHOTOS.map((url) => decodeImage(url)), ...SPONSOR_LOGOS.map((url) => decodeImage(url))]); // all requested at once: one slow or stalled decode cannot hold back the other fetches
      void Promise.all([...imgs.map(imgDone), document.fonts?.ready, backgrounds]).then(ready, ready);
      timers.push(window.setTimeout(ready, HERO_MAX_MS)); // a slow image never holds the loader for long
    } else heroReady = true;

    // ready to leave: the page has loaded, or on the home page, the campus game is ready to play (and the landing page
    // behind it, see heroReady)
    let gameWatch: MutationObserver | null = null;
    const checkGame = () => {
      if (loadedAt === null && heroReady && (html.hasAttribute("data-game-ready") || now() >= GAME_WAIT_MS)) onLoad();
    };
    if (gameMode) {
      const check = checkGame;
      gameWatch = new MutationObserver(check);
      gameWatch.observe(html, { attributes: true, attributeFilter: ["data-game-ready"] });
      check();
      timers.push(window.setTimeout(check, Math.max(0, GAME_WAIT_MS - now()))); // stop waiting for the game (see GAME_WAIT_MS)
    } else window.addEventListener("load", onLoad, { once: true }); // (or, if already loaded, heroReady calls onLoad)
    window.__damruForceAt = maxMs - 1000; // the arch is forced complete a second before the failsafe
    window.addEventListener("damru:done", attempt);
    window.addEventListener("pointerdown", onSkip);
    window.addEventListener("keydown", onSkip);
    timers.push(window.setTimeout(exit, Math.max(0, maxMs - now())));

    return () => {
      window.removeEventListener("load", onLoad);
      window.removeEventListener("damru:done", attempt);
      window.removeEventListener("pointerdown", onSkip);
      window.removeEventListener("keydown", onSkip);
      timers.forEach(window.clearTimeout);
      gameWatch?.disconnect();
      html.removeAttribute("data-game-wait");
      html.removeAttribute("data-loader");
      setSmoothScrollPaused(false);
    };
  }, [replay]);

  if (phase === "done") return null;

  const draw = "1000ms linear paused both"; // the arch reveal: held paused, its time set by the load progress (LOADER_SCRIPT)

  return (
    <div ref={rootRef} id="damru-loader" role="status" data-phase={phase} suppressHydrationWarning className={replay ? `${styles.root} ${styles.replay}` : styles.root}>
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES_CSS }} />
      <span className="sr-only">Loading</span>

      <div className={styles.bg} />

      <div className={styles.group} aria-hidden="true">
        <div ref={archRef} className={styles.arch}>
          {/* arch artwork, drawn complete and revealed by the covers; it grows through the doorway at the exit */}
          <div className={styles.scaler}>
            <svg className={styles.layer} viewBox={`0 0 ${ARCH_W} ${ARCH_H}`}>
              <path className={styles.overlay} d={HOLE_D} />
            </svg>
            <svg className={`${styles.layer} ${styles.glowLayer}`} viewBox={`0 0 ${ARCH_W} ${ARCH_H}`}>
              <path className={styles.glow} d={LEFT_D} />
              <path className={styles.glow} d={RIGHT_D} />
            </svg>
            <svg className={`${styles.layer} ${styles.strokeLayer}`} viewBox={`0 0 ${ARCH_W} ${ARCH_H}`}>
              <path className={styles.stroke} d={LEFT_D} />
              <path className={styles.stroke} d={RIGHT_D} />
            </svg>

            <div className={`${styles.wedge} ${styles.wedgeL}`}>
              <div
                className={`${styles.cover} ${styles.coverL}`}
                style={{ top: `${PIVOT_Y_PCT}%`, animation: `damruWedgeL ${draw}` }}
              />
            </div>
            <div className={`${styles.wedge} ${styles.wedgeR}`}>
              <div
                className={`${styles.cover} ${styles.coverR}`}
                style={{ top: `${PIVOT_Y_PCT}%`, animation: `damruWedgeR ${draw}` }}
              />
            </div>

            <i className={styles.spark} style={{ animation: `damruSparkL ${draw}` }} />
            <i className={styles.spark} style={{ animation: `damruSparkR ${draw}` }} />
            <i className={styles.sheen} style={{ animation: "damruSheen 600ms linear paused backwards" }} />
            {BURST.map((b, i) => (
              <i key={i} className={`${styles.burst} ${styles.star}`} style={{ "--bx": b.bx, "--by": b.by } as CSSProperties} />
            ))}
          </div>

          <div className={styles.content}>
            <div className={styles.mascotOut}>
              <div className={styles.mascotFloat}>
                <div className={styles.mascotIn}>
                  <div className={styles.mascotNod}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className={styles.mascot}
                      src={r2("/assets/loader-mascot.webp")}
                      width={560}
                      height={408}
                      alt=""
                      draggable={false}
                      fetchPriority="high"
                      decoding="async"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.greetOut} data-greet>
              <p lang="hi" data-text="खम्मा घणी" className={`${styles.greet} font-rozha`}>
                खम्मा घणी
              </p>
            </div>

            <div className={styles.subOut}>
              <p className={`${styles.sub} font-cinzel`}>
                {Array.from(SUB_TEXT).map((ch, i) => (
                  <span key={i} className={styles.subLetter} style={{ "--i": i } as CSSProperties}>
                    {ch}
                  </span>
                ))}
              </p>
            </div>

            <div className={styles.motes}>
              {MOTES.map(([left, top, size, rise, dur, delay], i) => (
                <i
                  key={i}
                  className={`${styles.mote} ${styles.star}`}
                  style={
                    {
                      left: `${left}%`,
                      top: `${top}%`,
                      width: size,
                      height: size,
                      "--rise": `-${rise}px`,
                      "--dur": `${dur}s`,
                      "--delay": `${delay}s`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.deco} aria-hidden="true">
        <div className={styles.pattern} />
        <div className={styles.dusk} />
      </div>

      <div className={styles.veil} aria-hidden="true" />

      {/* without scripts the loader would sit there forever; hide it and unlock scrolling */}
      <noscript>
        <style>{"#damru-loader{display:none!important}html[data-loader]{overflow:visible!important}"}</style>
      </noscript>
    </div>
  );
}
