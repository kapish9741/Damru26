/** The decorative loops (puppets, campfire) redraw at this rate: their motion is slow, and 30 fps is plenty for it. */
export const AMBIENT_FPS = 30;
const SLOT_MS = 1000 / AMBIENT_FPS;

/**
 * Whether a decorative loop should draw on this frame. Every style or attribute a loop writes makes the browser
 * restyle, lay out, repaint (the campfire's noise filters on the CPU) and re-composite the page, and with several loops
 * writing on every frame (120 a second on 120 Hz screens) that took most of a phone's main thread while the page sat
 * still, leaving little for scrolling or decoding images. Each loop still asks every frame, but draws only once per
 * 1/30 s slot, and the slots come from the frame's own timestamp, which every loop shares, so they all draw on the
 * same frames and the browser does that work once for all of them.
 */
export function ambientGate() {
  let last = -1;
  return (now: number) => {
    const slot = Math.floor(now / SLOT_MS);
    if (slot === last) return false;
    last = slot;
    return true;
  };
}
