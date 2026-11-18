// The campus game's shared settings and the inline script that decides how the home page opens. Kept out of
// GameIntro (a client component) so the server page can render the script: React does not run a <script> rendered
// by a client component, and warns about it.

/** The Fest Ride campus game in public/map (its code is bundled into js/game.js by scripts/build-map.mjs). */
export const GAME_SRC = "/map/index.html";
/**
 * sessionStorage flag, set when the visitor leaves the game (Skip to Website, Register Now, Escape). A refresh in the same
 * tab then opens straight onto the website (the loader still plays, the game is not downloaded); a refresh while still
 * on the game opens the game again, and a new tab or visit starts on the game as before.
 */
export const LEFT_GAME_KEY = "damru-left-game";

/**
 * How the page opens, decided by an inline script as the game layer is parsed (before React), so a computer still starts
 * downloading the game straight away while a phone does not:
 * - "auto": the game loads at once, behind the intro loader, as it always has (computers).
 * - "tap": phones, tablets, low-memory devices and data-saver/slow connections. The game is ~10 MB of downloads and
 *   a full 3D world built on the same thread as the site, which made the site lag and crashed some iPhones; so these
 *   open on a light "Explore the campus" screen and the game only loads when it is asked for.
 * - "off": no WebGL 2, so the game cannot run (older iPhones and some locked-down browsers): straight to the website.
 */
export type GameMode = "auto" | "tap" | "off";
declare global {
  interface Window {
    __damruGame?: GameMode;
    /** true when the visitor already left the game in this tab (this refresh opens the website, not the game) */
    __damruSkipGame?: boolean;
  }
}

/** Rendered by app/page.tsx right after <GameIntro />, so the game's iframe is already in the page when it runs. */
export const MODE_SCRIPT = `(function(){var m='auto',n=navigator,c=n.connection;try{var g=document.createElement('canvas').getContext('webgl2');if(!g)m='off';else{var x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();if(matchMedia('(hover: none) and (pointer: coarse)').matches||(n.deviceMemory&&n.deviceMemory<4)||(c&&(c.saveData||/(^|-)2g|3g/.test(c.effectiveType||''))))m='tap'}}catch(e){m='off'}window.__damruGame=m;var s=false;try{s=sessionStorage.getItem(${JSON.stringify(LEFT_GAME_KEY)})==='1'}catch(e){}window.__damruSkipGame=s;var f=document.getElementById('damru-game-frame');if(m==='auto'&&!s&&f&&!f.getAttribute('src'))f.src=${JSON.stringify(GAME_SRC)};})();`;
