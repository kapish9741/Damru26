// Limits the drawing buffer on large or high-DPI screens. Quality settings
// still control geometry, texture detail and effects independently.
export function renderScale(width, height, preferred, pixelBudget, factor = 1) {
  return Math.min(preferred, Math.sqrt(pixelBudget / (width * height))) * factor;
}

export const QUALITY_SCALES = [1, 0.88, 0.74, 0.62, 0.5];

/** Adjusts Auto quality from sustained frame times, with a slower recovery. */
export class GraphicsBudget {
  constructor() {
    this.level = 0;
    this.recoveryWindows = 10;
    this.resetSamples();
  }

  resetSamples() {
    this.seconds = this.frames = this.slow = this.fast = 0;
  }

  sample(dt) {
    if (dt <= 0) return false;
    this.seconds += Math.min(dt, 0.25);
    this.frames++;
    if (this.seconds < 1) return false;
    const ms = 1000 * this.seconds / this.frames;
    this.seconds = this.frames = 0;
    this.slow = ms > 22 ? this.slow + 1 : 0;
    this.fast = ms < 17.5 ? this.fast + 1 : 0;
    if ((this.slow >= 2 || ms > 38) && this.level < QUALITY_SCALES.length - 1) {
      this.level++;
    } else if (this.fast >= this.recoveryWindows && this.level > 0) {
      this.level--;
      // A recovered level may be too expensive in the same scene.
      this.recoveryWindows = Math.min(40, this.recoveryWindows * 2);
    } else return false;
    this.slow = this.fast = 0;
    return true;
  }
}
