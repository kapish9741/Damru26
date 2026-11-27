import { GAME_SRC } from "@/lib/game-mode";

/** The game's start screen, trimmed from the outside: shared by both website entry points. */
const START_SCREEN_TRIM = `
  #intro .intro-logo, #intro .kicker, #intro h1, #intro .lede,
  #intro #loadbar, #intro #loadtext, #intro .quality { display: none !important; }
  #intro .intro-controls { margin-top: 18px; }
  #intro #damru-start-logo {
    display: block; width: min(300px, 64vw); max-height: 26vh; height: auto; object-fit: contain;
    margin: 0 auto clamp(10px, 2.5vh, 24px); pointer-events: none; user-select: none;
    filter: drop-shadow(0 6px 26px rgba(0, 0, 0, 0.6)) drop-shadow(0 1px 8px rgba(254, 230, 182, 0.32));
    animation: damru-start-logo-in 800ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  @media (prefers-reduced-motion: reduce) { #intro #damru-start-logo, #intro #startbtn:not(:disabled) { animation: none !important; } }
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

/** The Damru logo shown above the game's character picker (added to its start screen from outside, like the trim). */
export const START_LOGO = "/assets/Group%201.svg";


function prepareStartScreen(doc: Document, reserveTopActions: boolean) {
  if (!doc.getElementById("damru-start-trim")) {
    const font = doc.createElement("link");
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@700&display=swap";
    doc.head.appendChild(font);
    const style = doc.createElement("style");
    style.id = "damru-start-trim";
    style.textContent = START_SCREEN_TRIM + MOBILE_HUD;
    if (reserveTopActions) {
      style.textContent += "#intro.panel-screen { padding-top: calc(64px + var(--st, 0px)); }";
    }
    doc.head.appendChild(style);
  }

  const picker = doc.getElementById("pick") ?? doc.getElementById("startbtn");
  if (picker && !doc.getElementById("damru-start-logo")) {
    const logo = doc.createElement("img");
    logo.id = "damru-start-logo";
    logo.src = START_LOGO;
    logo.alt = "Damru '26";
    logo.width = 4968;
    logo.height = 2701;
    logo.decoding = "async";
    logo.draggable = false;
    picker.before(logo);
  }
}

/** Share the start screen and progress reported by the same-origin game iframe. */
export function watchCampusGame(
  iframe: HTMLIFrameElement,
  onProgress: (progress: number) => void,
  onReady: () => void,
  fallbackMs: number,
  { reserveTopActions = false }: { reserveTopActions?: boolean } = {},
) {
  let frame = 0;
  let revealFrame = 0;
  let gameWindow: Window | null = null;
  let finished = false;
  let progress = 0;

  const finish = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    if (gameWindow) gameWindow.cancelAnimationFrame(revealFrame);
    onReady();
  };
  const fallback = window.setTimeout(finish, fallbackMs);

  const watch = () => {
    const doc = iframe.contentDocument;
    if (doc?.location?.pathname === GAME_SRC && doc.head) {
      prepareStartScreen(doc, reserveTopActions);
      const fill = parseFloat(doc.getElementById("loadfill")?.style.width ?? "");
      if (fill > 0) {
        const next = Math.min(1, fill / 100);
        if (next !== progress) {
          progress = next;
          onProgress(next);
        }
      }

      const start = doc.getElementById("startbtn") as HTMLButtonElement | null;
      if (start && (!start.disabled || !/^loading/i.test(start.textContent?.trim() ?? ""))) {
        gameWindow = doc.defaultView;
        if (!gameWindow) {
          finish();
          return;
        }
        // The game can resize the canvas between frames when the device pixel ratio is high.
        const win = gameWindow;
        try {
          const ratio = Math.min(win.devicePixelRatio || 1, 1.5);
          Object.defineProperty(win, "devicePixelRatio", { configurable: true, get: () => ratio });
        } catch {
          // The browser controls the ratio when it cannot be redefined.
        }
        revealFrame = win.requestAnimationFrame(() => {
          revealFrame = win.requestAnimationFrame(finish);
        });
        return;
      }
    }
    frame = requestAnimationFrame(watch);
  };
  frame = requestAnimationFrame(watch);

  return () => {
    finished = true;
    window.clearTimeout(fallback);
    cancelAnimationFrame(frame);
    if (gameWindow) gameWindow.cancelAnimationFrame(revealFrame);
  };
}
