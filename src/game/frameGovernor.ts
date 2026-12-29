/**
 * Lowers the drawing resolution when a device cannot keep up, in "Auto HD" only.
 *
 * If the lowest resolution is not clearly faster either, the resolution was not the problem
 * (a phone in low-power mode, say, is held to 30 fps whatever is drawn), so the sharp picture
 * comes back and the next try waits longer.
 */
export const RESOLUTION_CAPS = [2, 1.5, 1] as const;

/** Judged by time, not frames, so that the slowest devices do not wait the longest. */
const WINDOW_MS = 1600;
const MIN_FRAMES = 10;
/** Right after a change, time goes into redrawing cached sprites. */
const SETTLE_MS = 500;
/** Slower than about 42 fps. */
const SLOW_MS = 24;
/** Slower than 25 fps: helped at once. Anything milder has to last two windows in a row. */
const VERY_SLOW_MS = 40;
const MIN_GAIN = 0.12;
const RETRY_MS = 15_000;
const PARTICLE_RECOVERY_WINDOWS = 3;

export class FrameGovernor {
  private step = 0;
  private samples: number[] = [];
  private elapsed = 0;
  private skipMs = SETTLE_MS;
  /** The speed at full resolution, until the lower one has proved itself. */
  private slowest: number | null = null;
  /** The speed at the lowest resolution, while the full one is tried again right after it. */
  private lowest: number | null = null;
  private retryMs = RETRY_MS;
  private resolutionCooldownMs = 0;
  private mildlySlow = false;
  private recoveryWindows = 0;

  /** Spare the device extra particles until three consecutive smooth windows. */
  get limitParticles(): boolean {
    return this.recoveryWindows > 0;
  }

  /** The most device pixels per CSS pixel to draw. */
  get cap(): number {
    return RESOLUTION_CAPS[this.step];
  }

  /** Feeds the time since the last frame. True when `cap` changed. `dpr` is the screen's own. */
  push(frameMs: number, dpr: number): boolean {
    // A long gap is a hidden tab or one hitch, not the drawing speed.
    if (!(frameMs > 0) || frameMs > 400) return false;
    if (this.skipMs > 0) {
      this.skipMs -= frameMs;
      return false;
    }
    // Keep measuring particle recovery while resolution changes are on hold.
    this.resolutionCooldownMs = Math.max(0, this.resolutionCooldownMs - frameMs);
    this.samples.push(frameMs);
    this.elapsed += frameMs;
    if (this.elapsed < WINDOW_MS || this.samples.length < MIN_FRAMES) return false;
    const median = this.samples.sort((a, b) => a - b)[this.samples.length >> 1];
    this.samples = [];
    this.elapsed = 0;

    if (this.limitParticles) {
      this.recoveryWindows = median <= SLOW_MS ? this.recoveryWindows - 1 : PARTICLE_RECOVERY_WINDOWS;
    }

    if (this.lowest !== null) {
      // Finish the comparison at the same particle density before shedding work.
      if (median > SLOW_MS) this.recoveryWindows = PARTICLE_RECOVERY_WINDOWS;
      const helped = this.lowest <= median * (1 - MIN_GAIN);
      this.lowest = null;
      if (helped) {
        this.step = RESOLUTION_CAPS.length - 1;
        this.skipMs = SETTLE_MS;
        return true;
      }
      this.resolutionCooldownMs = this.retryMs;
      this.retryMs *= 2;
      return false;
    }
    if (median <= SLOW_MS) {
      this.slowest = null;
      this.mildlySlow = false;
      return false;
    }
    if (median < VERY_SLOW_MS && !this.mildlySlow) {
      this.mildlySlow = true;
      return false;
    }
    this.mildlySlow = false;
    if (this.resolutionCooldownMs > 0) {
      this.recoveryWindows = PARTICLE_RECOVERY_WINDOWS;
      return false;
    }
    const next = Math.max(this.step + 1, this.firstUsefulStep(dpr));
    if (next < RESOLUTION_CAPS.length) {
      this.slowest ??= median;
      this.step = next;
      this.skipMs = SETTLE_MS;
      return true;
    }
    // No cheaper resolution left, including screens already at one device pixel.
    if (this.slowest === null || median <= this.slowest * (1 - MIN_GAIN)) {
      this.recoveryWindows = PARTICLE_RECOVERY_WINDOWS;
      this.slowest = null;
      return false;
    }
    // No faster, but the board may just have got busier: compare the two back to back.
    this.slowest = null;
    this.lowest = median;
    this.step = 0;
    this.skipMs = SETTLE_MS;
    return true;
  }

  /** The first step that draws fewer pixels than this screen has. */
  private firstUsefulStep(dpr: number): number {
    const step = RESOLUTION_CAPS.findIndex((cap) => cap < dpr);
    return step === -1 ? RESOLUTION_CAPS.length : Math.max(1, step);
  }
}
