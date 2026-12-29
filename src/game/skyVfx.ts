/**
 * Particle and blast looks, mostly ported from longgnjhg/Popp1 (src/game/vfx.ts), with the fire wave, vortex,
 * intake and impact sparks from longgnjhg/sky7 (src/game/vfx.ts). Both grew out of longgnjhg/Sky5.
 * Every sprite is tinted to the candy's own colour, and light is painted in colour rather than added to
 * what is behind it, so it still shows on the pale boards.
 * Nothing here owns state beyond sprite caches. Each call multiplies the caller's `globalAlpha`,
 * and draws plain shapes where there is no DOM to paint sprites on.
 */
import type { ParticleDensity } from './graphics';

type Paint = CanvasRenderingContext2D;
type Rgb = readonly [number, number, number];

const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (lo: number, hi: number, v: number) => {
  const t = clamp01((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};

function noiseHash(seed: number, step: number): number {
  const n = Math.sin(seed * 127.1 + step * 311.7) * 43758.5453123;
  return (n - Math.floor(n)) * 2 - 1;
}

/** Size of a spark over its life: pops in fast, then shrinks away. `left` runs from 1 down to 0. */
export function sparkScale(left: number): number {
  const u = clamp01(1 - left);
  if (u < 0.16) return 0.25 + (1 - Math.pow(1 - u / 0.16, 3)) * 0.92;
  return Math.max(0.12, 1.17 * Math.pow((1 - u) / 0.84, 0.72));
}

export type BlastTone = 'fire' | 'cyan' | 'violet';

/** Opacity curve from vfx.ts: swells in quickly as the flash subsides, then drifts away softly. */
export function smokeAlpha(left: number): number {
  const l = clamp01(Number.isFinite(left) ? left : 0);
  const fadeIn = smooth(0, 0.18, 1 - l);
  const fadeOut = Math.pow(l, 1.2);
  return clamp01(fadeIn * fadeOut * 0.95);
}

/** Gentle cinder twinkle for embers and motes; stays calm when reduced motion is enabled. */
export function emberFlicker(phase: number, time: number, calm: boolean): number {
  if (calm || !Number.isFinite(time) || !Number.isFinite(phase)) return 0.88;
  return 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(time * 18 + phase * 6.283));
}

const HEAT_RAMPS: Record<BlastTone, { hot: string; mid: string; cool: string }> = {
  fire: { hot: '#fff9dc', mid: '#ffaa33', cool: '#dc2626' },
  cyan: { hot: '#f0fdff', mid: '#38bdf8', cool: '#1d4ed8' },
  violet: { hot: '#fdf4ff', mid: '#d946ef', cool: '#6d28d9' },
};

/** Temperature shift for sparks and molten shards as they cool from ignition (`left = 1`) to embers (`left = 0`). */
export function sparkHeatColor(tone: BlastTone, left: number, customColor?: string): string {
  const l = clamp01(Number.isFinite(left) ? left : 0);
  const ramp = HEAT_RAMPS[tone];
  if (l > 0.76) return ramp.hot;
  if (l > 0.34) return customColor && customColor !== '#ffffff' && customColor !== '#fff' ? customColor : ramp.mid;
  return ramp.cool;
}

/** Infers the matching thermal cooling ramp from any hex or rgb candy color. */
export function inferBlastTone(color: string): BlastTone {
  const [r, g, b] = rgbOf(color);
  if (b >= r && b >= g - 16) return r > g + 28 ? 'violet' : 'cyan';
  if (g > r + 18) return 'cyan';
  if (b > r * 0.48 && b > g + 16) return 'violet';
  return 'fire';
}

/** Pseudo-3D tumbling foreshortening (`0.22..1.0`) for spinning metallic debris and candy shards. */
export function tumbleScale(rot: number): number {
  const safe = Number.isFinite(rot) ? rot : 0;
  return 0.22 + 0.78 * Math.abs(Math.cos(safe * 1.35));
}

/** Specular glint (`0..1`) when a spinning shard or crystal catches light edge-on. */
export function tumbleGlint(rot: number): number {
  const safe = Number.isFinite(rot) ? rot : 0;
  const c = Math.abs(Math.sin(safe * 1.35));
  return Math.pow(c, 6);
}

// ---------------- Colour ----------------

export function parseColorRgb(color: string): Rgb {
  const trimmed = color.trim();
  if (trimmed.startsWith('rgb')) {
    const match = trimmed.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (match) {
      return [
        Math.max(0, Math.min(255, Math.round(Number(match[1])))),
        Math.max(0, Math.min(255, Math.round(Number(match[2])))),
        Math.max(0, Math.min(255, Math.round(Number(match[3])))),
      ];
    }
  }
  let hex = trimmed.replace('#', '');
  if (hex.length === 3) hex = hex.replace(/./g, '$&$&');
  const n = Number.parseInt(hex.slice(0, 6), 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [255, 255, 255];
}
const rgbOf = parseColorRgb;

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];
const WHITE: Rgb = [255, 255, 255];
const SOOT: Rgb = [16, 8, 24];

// ---------------- Sprites ----------------

const hasDom = typeof document !== 'undefined';
/** Small sprites and the much larger shock frames are capped apart, so neither evicts the other. */
const SMALL_CAP = 260;
const LARGE_CAP = 80;
const small = new Map<string, HTMLCanvasElement>();
const large = new Map<string, HTMLCanvasElement>();

/** Paints a sprite on first use and drops the least recently used one once the cache is full. */
function sprite(
  key: string, w: number, h: number, paint: (c: Paint) => void, cache = small, cap = SMALL_CAP,
): HTMLCanvasElement | null {
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  if (!hasDom) return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  if (!c) return null;
  paint(c);
  if (cache.size >= cap) {
    const oldest = cache.keys().next().value as string;
    const dropped = cache.get(oldest);
    // Phones cap canvas memory and can be slow to collect unused ones
    if (dropped) dropped.width = dropped.height = 0;
    cache.delete(oldest);
  }
  cache.set(key, canvas);
  return canvas;
}

/** Adjacent pixels interpolate the same noise samples. Cache the small lattice
 * for each pattern, including the first sample again at the seam. */
function ringNoise(freq: number, seed: number) {
  const rows: Float64Array[] = [];
  const row = (y: number) => rows[y] ??= Float64Array.from(
    { length: freq + 1 }, (_, x) => noiseHash(seed + y * 3.17, x % freq) * 0.5 + 0.5,
  );
  return (u: number, v: number) => {
    const x = u * freq;
    const x0 = Math.floor(x);
    const y0 = Math.floor(v);
    const fx = smooth(0, 1, x - x0);
    const fy = smooth(0, 1, v - y0);
    const a = row(y0);
    const b = row(y0 + 1);
    const top = a[x0] + (a[x0 + 1] - a[x0]) * fx;
    const low = b[x0] + (b[x0 + 1] - b[x0]) * fx;
    return top + (low - top) * fy;
  };
}

/** Blends two hex/rgb colors by `t` in [0..1] and returns a `#rrggbb` string. */
export function blendHexColors(baseColor: string, tintColor: string, amount: number): string {
  const t = clamp01(amount);
  const mixed = mix(parseColorRgb(baseColor), parseColorRgb(tintColor), t);
  const hex = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  return `#${hex(mixed[0])}${hex(mixed[1])}${hex(mixed[2])}`;
}

const SHOCK_PX = 288;
/** Radius of the wavefront inside a shock frame, as a share of half its width. */
const SHOCK_FRONT = 0.86;
const SHOCK_FRAMES = 5;
let shockAlpha: Uint8ClampedArray[] | null = null;
let shockRows = 0;
const frontNoise = ringNoise(14, 2);
const edgeNoise = ringNoise(37, 5);
const streakNoise = ringNoise(64, 9);
const shockNoise = ringNoise(22, 13);
const shockDetail = ringNoise(48, 17);

/** Opacity of a ragged energy ring, each frame eaten further away by the same noise. */
function shockMaps(endRow = SHOCK_PX): Uint8ClampedArray[] {
  const half = SHOCK_PX / 2;
  const maps = shockAlpha ??= Array.from({ length: SHOCK_FRAMES }, () => new Uint8ClampedArray(SHOCK_PX * SHOCK_PX));
  for (let py = shockRows; py < endRow; py++) {
    for (let px = 0; px < SHOCK_PX; px++) {
      const dx = (px + 0.5 - half) / half;
      const dy = (py + 0.5 - half) / half;
      const r = Math.hypot(dx, dy);
      if (r > 1 || r < 0.3) continue;
      const u = (Math.atan2(dy, dx) / TAU + 1) % 1;
      const front = SHOCK_FRONT + (frontNoise(u, 0.5) - 0.5) * 0.07 + (edgeNoise(u, 0.5) - 0.5) * 0.03;
      const depth = front - r;
      if (depth < -0.06) continue;
      const streak = 0.35 + streakNoise(u, r * 2.2) * 0.95;
      const line = depth < 0
        ? Math.exp(depth / 0.012)
        : 0.9 * Math.exp(-depth / 0.014) + 0.42 * Math.exp(-depth / 0.13) * streak;
      const noise = shockNoise(u, r * 7) * 0.65 + shockDetail(u, r * 16) * 0.35;
      const strength = 255 * line * smooth(0.3, 0.45, r);
      for (let k = 0; k < SHOCK_FRAMES; k++) {
        const erosion = (k / (SHOCK_FRAMES - 1)) * 0.62;
        maps[k][py * SHOCK_PX + px] = strength * smooth(erosion - 0.16, erosion + 0.2, noise * 0.72 + line * 0.34);
      }
    }
  }
  shockRows = Math.max(shockRows, endRow);
  return maps;
}

function shockFrame(color: string, frame: number): HTMLCanvasElement | null {
  return sprite(`${color}|${frame}`, SHOCK_PX, SHOCK_PX, (c) => {
    const map = shockMaps()[frame];
    const [r, g, b] = rgbOf(color);
    const img = c.createImageData(SHOCK_PX, SHOCK_PX);
    for (let i = 0; i < map.length; i++) {
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = map[i];
    }
    c.putImageData(img, 0, 0);
  }, large, LARGE_CAP);
}

/** Paints one pixel at a time: `at` gives colour and opacity (0 to 1) from the pixel's place in the sprite. */
function paintPixels(c: Paint, w: number, h: number, at: (x: number, y: number) => readonly [Rgb, number] | null): void {
  const img = c.createImageData(w, h);
  paintRows(img, 0, h, at);
  c.putImageData(img, 0, 0);
}

function paintRows(img: ImageData, start: number, end: number, at: (x: number, y: number) => readonly [Rgb, number] | null) {
  const w = img.width;
  for (let y = start; y < end; y++) {
    for (let x = 0; x < w; x++) {
      const px = at(x, y);
      if (!px) continue;
      const i = (y * w + x) * 4;
      img.data[i] = px[0][0];
      img.data[i + 1] = px[0][1];
      img.data[i + 2] = px[0][2];
      img.data[i + 3] = 255 * clamp01(px[1]);
    }
  }
}

/** Position of a pixel in a square sprite: distance from the centre (1 at the edge) and turn (0 to 1). */
function polar(x: number, y: number, size: number): { r: number; turn: number } {
  const dx = ((x + 0.5) / size) * 2 - 1;
  const dy = ((y + 0.5) / size) * 2 - 1;
  return { r: Math.hypot(dx, dy), turn: (Math.atan2(dy, dx) / TAU + 1) % 1 };
}

const WAVE_PX = 256;
/** Stages the wall of fire burns through, from a full incandescent front to trailing tongues. */
const WAVE_FRAMES = 3;
// A 10-bit palette index lets all candy colours reuse the same heat maps.
const HEAT_STEPS = 1024;
let waveHeat: Uint16Array[] | null = null;
let waveRows = 0;
const waveNoise = ringNoise(18, 41);
const reachNoise = ringNoise(30, 43);
const heatNoise = ringNoise(40, 47);

/** Wall of flame seen from above (from vfx.ts): a white-hot front with ragged tongues trailing in behind it. */
function waveMaps(endRow = WAVE_PX): Uint16Array[] {
  const maps = waveHeat ??= Array.from({ length: WAVE_FRAMES }, () => new Uint16Array(WAVE_PX * WAVE_PX));
  for (let y = waveRows; y < endRow; y++) {
    for (let x = 0; x < WAVE_PX; x++) {
      const { r, turn } = polar(x, y, WAVE_PX);
      if (r > 1 || r < 0.4) continue;
      const depth = SHOCK_FRONT + (waveNoise(turn, 0.5) - 0.5) * 0.08 - r;
      const reach = 0.1 + reachNoise(turn, 0.5) * 0.3;
      const body = depth < 0 ? Math.exp(depth / 0.02) : clamp01(1 - depth / reach);
      const heat = body * (0.45 + heatNoise(turn, r * 9) * 0.8);
      for (let k = 0; k < WAVE_FRAMES; k++) {
        const erosion = k * 0.16;
        const h = heat * (1 - erosion * 0.45);
        if (h <= 0.01) continue;
        const intensity = clamp01(h * smooth(erosion - 0.08, erosion + 0.18, heat));
        if (intensity > 0.01) maps[k][y * WAVE_PX + x] = Math.round(intensity * HEAT_STEPS);
      }
    }
  }
  waveRows = Math.max(waveRows, endRow);
  return maps;
}

const waveSprite = (color: string, frame: number) => sprite(`wave|${color}|${frame}`, WAVE_PX, WAVE_PX, (c) => {
  const heat = waveMaps()[frame];
  const tone = inferBlastTone(color);
  const base = rgbOf(color);
  const hotCore: Rgb = tone === 'cyan' ? [232, 253, 255] : tone === 'violet' ? [253, 232, 255] : [255, 240, 196];
  const outerTint: Rgb = tone === 'cyan' ? mix(base, [3, 105, 196], 0.55) : tone === 'violet' ? mix(base, [109, 24, 196], 0.55) : [234, 58, 12];
  // Pack RGBA once per shade, then copy one word per pixel in native byte order.
  const rgba = new Uint8ClampedArray((HEAT_STEPS + 1) * 4);
  for (let i = 1; i <= HEAT_STEPS; i++) {
    const h = i / HEAT_STEPS;
    const bodyCol = mix(outerTint, base, smooth(0.14, 0.68, h));
    const finalCol = mix(bodyCol, hotCore, smooth(0.58, 1.02, h));
    const white = mix(finalCol, WHITE, smooth(0.8, 1.15, h) * 0.92);
    rgba.set(white, i * 4);
    rgba[i * 4 + 3] = 255 * h * 1.38;
  }
  const palette = new Uint32Array(rgba.buffer);
  const img = c.createImageData(WAVE_PX, WAVE_PX);
  const pixels = new Uint32Array(img.data.buffer);
  for (let i = 0; i < heat.length; i++) pixels[i] = palette[heat[i]];
  c.putImageData(img, 0, 0);
}, large, LARGE_CAP);

const VORTEX_PX = 192;
/** Same order as the rainbow the Color Bomb's other effects use. */
const PRISM: readonly Rgb[] = ['#f43f5e', '#fb923c', '#facc15', '#22c55e', '#38bdf8', '#a855f7'].map(rgbOf);

/** Light spiralling into a point: white inside, every candy colour round the rim. */
let vortexPixels: ImageData | null = null;
let vortexRows = 0;
const vortexNoise = ringNoise(9, 51);
const vortexDetail = ringNoise(26, 53);
function paintVortex(endRow = VORTEX_PX) {
  const img = vortexPixels ??= new ImageData(VORTEX_PX, VORTEX_PX);
  paintRows(img, vortexRows, endRow, (x, y) => {
    const { r, turn } = polar(x, y, VORTEX_PX);
    if (r > 1 || r < 0.12) return null;
    const u = (turn + 2 + Math.log(r) * 0.42) % 1;
    const n = vortexNoise(u, r * 5) * 0.55 + vortexDetail(u, r * 15) * 0.45;
    const heat = smooth(0.12, 0.26, r) * (1 - smooth(0.5, 1, r)) * (0.1 + smooth(0.3, 0.72, n) * 1.2);
    const at = u * PRISM.length;
    const hue = mix(PRISM[Math.floor(at)], PRISM[(Math.floor(at) + 1) % PRISM.length], at % 1);
    return [mix(hue, WHITE, (1 - smooth(0.2, 0.6, r)) * n), heat * 1.25];
  });
  vortexRows = Math.max(vortexRows, endRow);
  return img;
}

const vortexSprite = () => sprite('vortex', VORTEX_PX, VORTEX_PX, (c) => {
  c.putImageData(paintVortex(), 0, 0);
  vortexPixels = null;
  vortexRows = 0;
}, large, LARGE_CAP);

const CLOUD_PX = 96;
const sootNoise = ringNoise(14, 71);
const sootDetail = ringNoise(28, 79);

/** Soft soot mark left for a moment after a large blast. */
const scorchSprite = () => sprite('scorch', CLOUD_PX, CLOUD_PX, (c) => {
  paintPixels(c, CLOUD_PX, CLOUD_PX, (x, y) => {
    const { r, turn } = polar(x, y, CLOUD_PX);
    if (r > 1) return null;
    const n = sootNoise(turn, r * 4) * 0.65 + sootDetail(turn, r * 9) * 0.35;
    const soot = smooth(0, 0.25, r) * (1 - smooth(0.45, 1, r)) * (0.35 + n * 0.9);
    return [SOOT, (soot + (1 - smooth(0, 0.65, r)) * 0.55) * 0.85];
  });
}, large, LARGE_CAP);

/** Soft ring whose brightest line sits at `RING_LINE` of the half width. */
const RING_LINE = 0.83;
const ringSprite = (color: string) => sprite(`ring|${color}`, 160, 160, (c) => {
  const rgb = rgbOf(color).join();
  const fill = c.createRadialGradient(80, 80, 50, 80, 80, 80);
  ([[0, 0], [0.38, 0.22], [0.55, 1], [0.7, 0.22], [1, 0]] as const)
    .forEach(([at, a]) => fill.addColorStop(at, `rgba(${rgb},${a})`));
  c.fillStyle = fill;
  c.fillRect(0, 0, 160, 160);
});

/** Soft pearlescent lilac-white, so blast smoke reads cleanly on dark and pastel boards alike. */
export const BLAST_SMOKE_COLOR = '#e4dff0';
export const SMOKE_SHAPES = 6;

/** Material-aware shading ramp: warm creams get peach-caramel shadows, frost gets crisp sky-blue, blasts get velvet violet. */
export function smokeShadeRamp(base: Rgb): { shadow: Rgb; mid: Rgb; lit: Rgb; rim: Rgb } {
  const warmth = (base[0] - base[2]) / 255;
  const coolGreen = (base[1] - base[0]) / 255;
  const lum = (base[0] * 0.299 + base[1] * 0.587 + base[2] * 0.114) / 255;
  const shadowTint: Rgb =
    warmth > 0.12
      ? [164, 108, 86] // warm toasted peach-caramel
      : coolGreen > 0.05 || base[2] > base[0] + 14
        ? [82, 128, 184] // crisp glacial sky-blue
        : [108, 78, 158]; // velvety royal violet
  const shadowStrength = lum > 0.8 ? 0.50 : lum > 0.45 ? 0.54 : 0.58;
  const litTint: Rgb = warmth > 0.14 ? [255, 250, 240] : WHITE;
  return {
    shadow: mix(base, shadowTint, shadowStrength),
    mid: mix(base, shadowTint, shadowStrength * 0.26),
    lit: mix(base, litTint, lum > 0.8 ? 0.58 : 0.40),
    rim: mix(base, litTint, 0.88),
  };
}

export interface SmokePose {
  radius: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  opacity: number;
  heat: number;
  wispAlpha: number;
}

/**
 * Pure per-frame billowing smoke state for age `u` in [0..1].
 * Pops in silky and plush, widens gently horizontally as it cools and rises,
 * and clears out smoothly without abruptly cutting off.
 */
export function computeSmokeState(
  baseSize: number,
  baseAlpha: number,
  uRaw: number,
  isBlast: boolean,
  vx: number,
  rotation: number,
  seed: number,
): SmokePose {
  const u = clamp01(uRaw);
  const expand = 1 - Math.pow(1 - u, isBlast ? 2.3 : 1.9);
  const radius = baseSize * (isBlast ? 0.58 + expand * 1.50 : 0.64 + expand * 1.16);
  // Real buoyant puffs flatten slightly wider as they rise and lose momentum
  const flatten = smooth(0.22, 0.96, u);
  const scaleX = 1 + flatten * (isBlast ? 0.19 : 0.14);
  const scaleY = 1 - flatten * (isBlast ? 0.10 : 0.07);
  // Gentle sway & velocity lean keep the upper-left key light consistent across the board
  const lean = Math.max(-0.24, Math.min(0.24, vx * 0.0012));
  const sway = Math.sin(rotation + u * 2.1 + seed * 0.15) * 0.16;
  const fadeIn = smooth(0, isBlast ? 0.10 : 0.15, u);
  const fadeOut = 1 - Math.pow(smooth(isBlast ? 0.28 : 0.32, 1, u), 1.3);
  const maxOpacity = 0.5;
  const opacity = clamp01(baseAlpha * fadeIn * fadeOut * maxOpacity);
  // Fresh blast smoke catches vibrant candy bounce light on its lower belly
  const heat = isBlast ? Math.pow(clamp01(1 - u / 0.52), 1.45) : 0;
  // Secondary sunlit inner curl layer adds plush volumetric depth to young puffs
  const wispAlpha = clamp01(opacity * (1 - smooth(0.20, 0.64, u)) * 0.36);
  return { radius, scaleX, scaleY, rotation: lean + sway, opacity, heat, wispAlpha };
}

/**
 * Pure buoyant curl advection step for a live smoke particle.
 * Combines dual-harmonic sway, gentle upward thermal lift as it cools,
 * and subtle tangential curl so blast rings roll organically outward.
 */
export function computeSmokeCurlStep(
  time: number,
  life: number,
  maxLife: number,
  seed: number,
  vx: number,
  vy: number,
  index: number,
): { dx: number; dy: number } {
  const u = maxLife > 0 ? clamp01(life / maxLife) : 0;
  const swayX = Math.sin(time * 3.1 + index * 1.9) * 18 + Math.cos(time * 5.7 + seed) * 9;
  const swayY = Math.sin(time * 2.6 + seed * 0.7) * 8;
  // Gentle upward thermal buoyancy ramps in as the initial blast pulse slows down
  const thermalLift = -smooth(0.12, 0.85, u) * 26;
  // Subtle vortex-ring curl perpendicular to current motion
  const curlSign = index % 2 === 0 ? 1 : -1;
  const curlStrength = (1 - u) * 0.08 * curlSign;
  return {
    dx: swayX - vy * curlStrength,
    dy: swayY + thermalLift + vx * curlStrength * 0.55,
  };
}

export interface WarmTone {
  main: string;
  light: string;
  glow: string;
}

type WarmLevel = ParticleDensity | 'low';

/** Warm only the textures used at this density. Progress is shared with live draws:
 * a blast partway through warm-up finishes the remaining rows exactly once. */
export function skyWarmSteps(tones: readonly WarmTone[], level: WarmLevel = 'full'): Array<() => void> {
  const steps: Array<() => void> = [];
  if (level === 'off') return steps;
  const rows = (size: number, paint: (endRow: number) => void) => {
    for (let y = 0; y < size; y += 8) {
      steps.push(() => paint(Math.min(y + 8, size)));
    }
  };
  const colors = [...new Set(tones.flatMap((t) => [t.main, t.light, t.glow]))];
  const glows = new Set(tones.map((t) => t.glow));
  if (level !== 'low') {
    rows(SHOCK_PX, shockMaps);
    for (const color of new Set(['#ffffff', ...glows])) {
      for (let k = 0; k < SHOCK_FRAMES; k++) steps.push(() => { shockFrame(color, k); });
    }
  }
  rows(VORTEX_PX, end => {
    if (hasDom && !large.has('vortex')) paintVortex(end);
  });
  steps.push(vortexSprite);
  if (level === 'full') {
    rows(WAVE_PX, waveMaps);
    for (const color of glows) {
      for (let k = 0; k < WAVE_FRAMES; k++) steps.push(() => { waveSprite(color, k); });
    }
  }
  for (const color of ['#ffffff', ...colors]) {
    steps.push(() => { glowSprite(color); moteSprite(color); starSprite(color); streakSprite(color); trailSprite(color); ringSprite(color); });
  }
  return steps;
}

/** Runs the warm-up a step at a time. Returns a function that stops it. */
export function warmSkyVfx(tones: readonly WarmTone[], level: WarmLevel = 'full'): () => void {
  if (!hasDom || level === 'off') return () => {};
  const steps = skyWarmSteps(tones, level);
  let timer = 0;
  const next = () => {
    const until = performance.now() + 4;
    do steps.shift()?.(); while (steps.length > 0 && performance.now() < until);
    if (steps.length > 0) timer = window.setTimeout(next, 24);
  };
  timer = window.setTimeout(next, 500);
  return () => window.clearTimeout(timer);
}

// ---------------- Light ----------------

/** Comet shape pointing right: white head, coloured tail fading smoothly to nothing. */
const trailSprite = (color: string, light?: string) => {
  const base = rgbOf(color);
  const bright = light ? rgbOf(light) : mix(base, WHITE, 0.52);
  const key = light ? `trail|${color}|${light}` : `trail|${color}`;
  return sprite(key, 128, 32, (g) => {
    const along = g.createLinearGradient(0, 0, 128, 0);
    along.addColorStop(0, `rgba(${base.join()},0)`);
    along.addColorStop(0.6, `rgba(${base.join()},0.7)`);
    along.addColorStop(0.86, `rgba(${bright.join()},1)`);
    along.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = along;
    g.beginPath();
    g.moveTo(0, 16);
    g.quadraticCurveTo(90, 3, 114, 3);
    g.arc(114, 16, 13, -Math.PI / 2, Math.PI / 2);
    g.quadraticCurveTo(90, 29, 0, 16);
    g.fill();
    g.globalCompositeOperation = 'destination-in';
    const across = g.createLinearGradient(0, 0, 0, 32);
    across.addColorStop(0.05, 'rgba(0,0,0,0)');
    across.addColorStop(0.5, 'rgba(0,0,0,1)');
    across.addColorStop(0.95, 'rgba(0,0,0,0)');
    g.fillStyle = across;
    g.fillRect(0, 0, 128, 32);
  });
};

const streakSprite = (color: string) => sprite(`streak|${color}`, 128, 16, (g) => {
  const rgb = rgbOf(color).join();
  g.scale(1, 0.125);
  const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fill.addColorStop(0, 'rgba(255,255,255,1)');
  fill.addColorStop(0.22, `rgba(${rgb},0.8)`);
  fill.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = fill;
  g.fillRect(0, 0, 128, 128);
});

const starSprite = (color: string) => sprite(`star|${color}`, 96, 96, (g) => {
  const rgb = rgbOf(color).join();
  g.translate(48, 48);
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, 30);
  halo.addColorStop(0, `rgba(${rgb},0.75)`);
  halo.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = halo;
  g.fillRect(-48, -48, 96, 96);
  g.fillStyle = `rgb(${rgb})`;
  traceStar(g, 46);
  g.fill();
  g.fillStyle = '#ffffff';
  traceStar(g, 30);
  g.fill();
});

const glowSprite = (color: string) => sprite(`glow|${color}`, 64, 64, (g) => {
  const rgb = rgbOf(color).join();
  const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  ([[0, 1], [0.18, 0.62], [0.45, 0.2], [0.75, 0.045], [1, 0]] as const)
    .forEach(([at, a]) => fill.addColorStop(at, `rgba(${rgb},${a})`));
  g.fillStyle = fill;
  g.fillRect(0, 0, 64, 64);
});

/** Luminous energy orb: pinpoint white-hot core inside a vivid tight halo. */
const moteSprite = (color: string, light?: string) => {
  const base = rgbOf(color);
  const bright = light ? rgbOf(light) : mix(base, WHITE, 0.62);
  const key = light ? `mote|${color}|${light}` : `mote|${color}`;
  return sprite(key, 64, 64, (g) => {
    const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fill.addColorStop(0, 'rgba(255,255,255,1)');
    fill.addColorStop(0.16, `rgba(${bright.join()},0.96)`);
    fill.addColorStop(0.38, `rgba(${base.join()},0.55)`);
    fill.addColorStop(0.72, `rgba(${base.join()},0.14)`);
    fill.addColorStop(1, `rgba(${base.join()},0)`);
    g.fillStyle = fill;
    g.fillRect(0, 0, 64, 64);
  });
};

/** Soft round glow reaching out to `r`. */
export function drawSkyGlow(c: Paint, x: number, y: number, r: number, color: string): void {
  if (r <= 0.3) return;
  const img = glowSprite(color);
  if (img) {
    c.drawImage(img, x - r, y - r, r * 2, r * 2);
    return;
  }
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r * 0.4, 0, TAU);
  c.fill();
}

/** Crisp luminous energy orb with a white-hot pinpoint centre and vivid tight halo. */
export function drawSkyMote(c: Paint, x: number, y: number, r: number, color: string, light?: string): void {
  if (r <= 0.3) return;
  const img = moteSprite(color, light);
  if (img) {
    c.drawImage(img, x - r, y - r, r * 2, r * 2);
    return;
  }
  c.fillStyle = light ?? color;
  c.beginPath();
  c.arc(x, y, r * 0.32, 0, TAU);
  c.fill();
}

function traceStar(c: Paint, r: number): void {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const d = i % 2 === 0 ? r : r * 0.13;
    const px = Math.cos((i * Math.PI) / 4) * d;
    const py = Math.sin((i * Math.PI) / 4) * d;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
}

/** Needle-pointed twinkle with a halo: coloured tips, white heart. */
export function drawSkyStar(c: Paint, x: number, y: number, r: number, rot: number, color: string): void {
  if (r <= 0.3) return;
  const img = starSprite(color);
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  if (img) c.drawImage(img, -r, -r, r * 2, r * 2);
  else {
    c.fillStyle = color;
    traceStar(c, r);
    c.fill();
  }
  c.restore();
}

/** Soft line of light, brightest in the middle: flat for flares, turned for speed lines. */
export function drawSkyStreak(
  c: Paint, x: number, y: number, ang: number, from: number, to: number, w: number, color: string,
): void {
  if (to - from <= 0.3) return;
  const img = streakSprite(color);
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  if (img) c.drawImage(img, from, -w, to - from, w * 2);
  else {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse((from + to) / 2, 0, (to - from) / 2, w * 0.5, 0, 0, TAU);
    c.fill();
  }
  c.restore();
}

/** Light tail behind something moving along `ang`; `x`, `y` is its white-hot head. */
export function drawSkyTrail(
  c: Paint, x: number, y: number, ang: number, len: number, w: number, color: string, light?: string,
): void {
  if (w <= 0.2) return;
  const img = trailSprite(color, light);
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  if (img) c.drawImage(img, -len, -w, len + w, w * 2);
  else {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-len, 0);
    c.lineTo(0, -w * 0.6);
    c.lineTo(w, 0);
    c.lineTo(0, w * 0.6);
    c.closePath();
    c.fill();
  }
  c.restore();
}

// ---------------- Waves and blasts ----------------

/** Ragged ring of energy that frays as it spreads. `left` runs from 1 down to 0. */
export function drawSkyShockwave(c: Paint, x: number, y: number, r: number, left: number, color: string): void {
  // Quiet while tiny so it never obscures the candy, and softer once it spans widely
  const fade = Math.min(1, left * 1.7) * smooth(15, 90, r) * (1 - 0.45 * smooth(120, 420, r));
  const alpha = c.globalAlpha * fade;
  if (r <= 0.5 || alpha <= 0.01) return;
  const at = (1 - clamp01(left)) * (SHOCK_FRAMES - 1);
  const frame = Math.min(SHOCK_FRAMES - 2, Math.floor(at));
  const now = shockFrame(color, frame);
  const next = shockFrame(color, frame + 1);
  c.save();
  if (now && next) {
    const half = r / SHOCK_FRONT;
    c.translate(x, y);
    c.rotate(x * 0.7 + (1 - left) * 0.5);
    c.globalAlpha = alpha * (frame + 1 - at);
    c.drawImage(now, -half, -half, half * 2, half * 2);
    c.globalAlpha = alpha * (at - frame);
    c.drawImage(next, -half, -half, half * 2, half * 2);
    const hot = shockFrame('#ffffff', frame);
    const hotFade = alpha * left * 0.55 * (1 - smooth(90, 260, r));
    if (hot && hotFade > 0.01) {
      // White-hot while fresh
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = hotFade;
      c.drawImage(hot, -half * 0.99, -half * 0.99, half * 1.98, half * 1.98);
    }
  } else {
    // Two passes read as a pressure wave rather than a drawn circle
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.strokeStyle = color;
    c.globalAlpha = alpha * 0.3;
    c.lineWidth = 9 * left + 2;
    c.stroke();
    c.globalAlpha = alpha;
    c.lineWidth = 1.6 * left + 0.4;
    c.stroke();
  }
  c.restore();
}

/** Dual counter-rotating wall of fire rolling outward to radius `r` (adapted from vfx.ts). `left` runs from 1 down to 0. */
export function drawSkyFireWave(c: Paint, x: number, y: number, r: number, left: number, color: string): void {
  const fade = smooth(20, 110, r) * Math.min(1, left * 2.2) * (1 - 0.6 * smooth(160, 620, r));
  const alpha = c.globalAlpha * fade;
  if (r <= 0.5 || alpha <= 0.01) return;
  const at = (1 - clamp01(left)) * (WAVE_FRAMES - 1);
  const frame = Math.min(WAVE_FRAMES - 2, Math.floor(at));
  const now = waveSprite(color, frame);
  const next = waveSprite(color, frame + 1);
  if (!now || !next) {
    // Clean geometric fallback when running without a DOM canvas
    const saveAlpha = c.globalAlpha;
    c.globalAlpha = clamp01(alpha * 0.85);
    drawSkyRing(c, x, y, r, color);
    c.globalAlpha = clamp01(alpha * 0.55);
    drawSkyRing(c, x, y, r * 0.93, '#ffffff');
    c.globalAlpha = saveAlpha;
    return;
  }
  const half = r / SHOCK_FRONT;
  const saveAlpha = c.globalAlpha;
  ([[1, 0.8], [-0.7, 0.5]] as const).forEach(([dir, layerAlpha], k) => {
    c.save();
    c.translate(x, y);
    c.rotate(dir * (1 - clamp01(left)) * 0.9 + k * 2);
    const size = half * (k === 0 ? 1 : 0.93);
    c.globalAlpha = clamp01(alpha * layerAlpha * (frame + 1 - at));
    if (c.globalAlpha >= FAINT) c.drawImage(now, -size, -size, size * 2, size * 2);
    c.globalAlpha = clamp01(alpha * layerAlpha * (at - frame));
    if (c.globalAlpha >= FAINT) c.drawImage(next, -size, -size, size * 2, size * 2);
    c.restore();
  });
  c.globalAlpha = saveAlpha;
}

/** Whirlpool of rainbow light of radius `r`, for a Color Bomb gathering its charge. */
export function drawSkyVortex(c: Paint, x: number, y: number, r: number, time: number): void {
  const img = r > 0.5 ? vortexSprite() : null;
  if (!img) return;
  const alpha = c.globalAlpha;
  // The inner layer turns faster, as if falling in
  for (const [reach, speed, strength] of [[1, 2.2, 0.9], [0.68, 3.8, 0.8]] as const) {
    c.save();
    c.translate(x, y);
    c.rotate(time * speed);
    c.globalAlpha = alpha * strength;
    c.drawImage(img, -r * reach, -r * reach, r * reach * 2, r * reach * 2);
    c.restore();
  }
}

/** Streaks sucked in from `r` to a point that is charging up, one colour after another. */
export function drawSkyIntake(c: Paint, x: number, y: number, r: number, time: number, colors: readonly string[], count = 12): void {
  const alpha = c.globalAlpha;
  for (let i = 0; i < count; i++) {
    const t = (time * 2.2 + Math.abs(noiseHash(3, i))) % 1;
    const from = r * (1 - t * t);
    c.globalAlpha = alpha * t * (1 - smooth(0.86, 1, t)) * 0.95;
    // Counted from the middle outward, so the tail points away
    drawSkyStreak(c, x, y, i * 2.4, from * 0.92, from * 0.92 + r * 0.34, Math.max(1.3, r * 0.034), colors[i % colors.length]);
  }
  c.globalAlpha = alpha;
}

/** Sparks thrown back along `ang` from something striking a surface. `left` runs from 1 down to 0. */
export function drawSkyImpact(
  c: Paint, x: number, y: number, ang: number, size: number, left: number, count: number, color: string, light: string,
  crit = false,
): void {
  if (left <= 0.01 || size <= 0.5) return;
  const alpha = c.globalAlpha;
  const u = 1 - clamp01(left);
  const ease = 1 - Math.pow(1 - u, 2.2);
  const scale = crit ? 1.4 : 1;
  const seed = x * 0.37 + y * 0.11;
  const sparks = crit ? Math.max(count, 10) : count;
  for (let i = 0; i < sparks; i++) {
    const heading = ang + noiseHash(seed, i * 2.3) * (crit ? 1.65 : 1.38);
    const speed = 0.55 + 0.5 * Math.abs(noiseHash(seed, i * 5.1 + 1));
    const from = size * (0.08 + 0.72 * ease * speed) * scale;
    const len = size * (0.14 + 0.44 * left) * speed * scale;
    c.globalAlpha = alpha * clamp01(left * 1.6);
    drawSkyStreak(
      c, x, y, heading, from, from + len,
      Math.max(1.1, size * (i % 2 === 0 ? 0.055 : 0.038) * scale), i % 2 ? light : color,
    );
  }
  if (crit) {
    c.globalAlpha = alpha * clamp01(left * left * 0.72);
    drawSkyRing(c, x, y, size * (0.28 + 0.62 * ease), '#ffffff');
    const flare = size * (0.62 + 0.48 * ease) * left;
    c.globalAlpha = alpha * clamp01(left * 0.9);
    drawSkyStreak(c, x, y, 0, -flare, flare, Math.max(1.2, size * 0.075 * left + 0.6), color);
  }
  c.globalAlpha = alpha * clamp01(left * 1.15);
  drawSkyStar(c, x, y, size * (0.26 + 0.28 * Math.sqrt(u)) * scale, seed + u * 0.7, light);
  c.globalAlpha = alpha;
}

/** Fainter than this, a layer costs drawing time and cannot be seen. */
const FAINT = 0.04;

/** Soft ring of light of radius `r`. */
export function drawSkyRing(c: Paint, x: number, y: number, r: number, color: string): void {
  if (c.globalAlpha < FAINT) return;
  const img = ringSprite(color);
  if (img) {
    const half = r / RING_LINE;
    c.drawImage(img, x - half, y - half, half * 2, half * 2);
    return;
  }
  c.strokeStyle = color;
  c.lineWidth = Math.max(1, r * 0.09);
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
}

/** Luminous energy core burst (replaces soot fireball clouds with vfx.ts energy layers). `left` runs from 1 down to 0. */
export function drawSkyFireball(c: Paint, x: number, y: number, r: number, rot: number, left: number, color: string): void {
  if (r <= 0.5 || left <= 0.01) return;
  const l = clamp01(left);
  const u = 1 - l;
  const ease = 1 - Math.pow(1 - u, 2.2);
  const alpha = c.globalAlpha;
  const tone = inferBlastTone(color);
  const heat = sparkHeatColor(tone, l, color);
  const reach = r * (0.62 + ease * 0.86);
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  // Expanding soft incandescent core ring
  c.globalAlpha = clamp01(alpha * l * l * 0.72);
  drawSkyRing(c, 0, 0, reach * 0.92, heat);
  // Crisp white-hot energy mote core
  c.globalAlpha = clamp01(alpha * Math.min(1, l * 1.45) * 0.9);
  drawSkyMote(c, 0, 0, reach * (0.85 + 0.25 * l), color, heat);
  // Inner crisp 8-point flash star while ignition is fresh
  if (l > 0.22) {
    const starFade = clamp01((l - 0.22) / 0.78);
    c.globalAlpha = clamp01(alpha * starFade * 0.88);
    drawSkyStar(c, 0, 0, reach * (0.58 + ease * 0.35), u * 0.95, '#ffffff');
  }
  c.restore();
}

/** Soot mark of radius `r` under a large blast. `left` runs from 1 down to 0. */
export function drawSkyScorch(c: Paint, x: number, y: number, r: number, left: number): void {
  const img = left > 0.01 ? scorchSprite() : null;
  if (!img) return;
  const alpha = c.globalAlpha;
  c.globalAlpha = alpha * Math.min(1, left * 1.9) * left * 0.3;
  if (c.globalAlpha >= FAINT) c.drawImage(img, x - r, y - r, r * 2, r * 2);
  c.globalAlpha = alpha;
}

/** Spinning spokes of light tipped with stars, opening to `r`. `u` runs from 0 to 1. */
export function drawSkySpokes(
  c: Paint, x: number, y: number, r: number, u: number, rot: number, count: number, colors: readonly string[],
): void {
  const alpha = c.globalAlpha;
  const ease = 1 - Math.pow(1 - u, 2.1);
  const fade = clamp01((1 - Math.pow(u, 1.25)) * 0.92);
  const tip = r * (0.24 + ease * 0.76);
  for (let i = 0; i < count; i++) {
    const ang = rot + (i / count) * TAU + u * Math.PI * 0.45;
    const color = colors[i % colors.length];
    c.globalAlpha = alpha * fade * 0.8;
    drawSkyStreak(c, x, y, ang, r * (0.08 + ease * 0.22), tip, r * 0.045 * (1 - u * 0.5), color);
    c.globalAlpha = alpha * fade;
    drawSkyStar(
      c, x + Math.cos(ang) * tip, y + Math.sin(ang) * tip,
      r * 0.14 * Math.min(1, 0.35 + ease) * (1 - u * 0.45), ang + u * 2.4, color,
    );
  }
  c.globalAlpha = alpha;
}

/** One feathered, top-lit billow per material, shared by all six silhouettes. */
function smokeBillow(color: string) {
  return sprite(`smoke:${color}`, 96, 96, ctx => {
    const { shadow, mid, lit, rim } = smokeShadeRamp(parseColorRgb(color));
    const fill = ctx.createRadialGradient(36, 28, 2, 48, 48, 48);
    fill.addColorStop(0, `rgba(${rim},0.86)`);
    fill.addColorStop(0.38, `rgba(${lit},0.8)`);
    fill.addColorStop(0.66, `rgba(${mid},0.6)`);
    fill.addColorStop(0.84, `rgba(${shadow},0.28)`);
    fill.addColorStop(1, `rgba(${shadow},0)`);
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 96, 96);
  });
}

/** The crown lifts as the two shoulders spread and dissolve into separate wisps. */
export function drawSkySmoke(c: Paint, r: number, color: string, u = 0, shape = 0): void {
  const alpha = c.globalAlpha;
  if (r <= 0.4 || alpha <= 0.01) return;
  const age = clamp01(Number.isFinite(u) ? u : 0);
  const phase = (Number.isFinite(shape) ? shape : 0) * TAU / SMOKE_SHAPES;
  const lean = Math.sin(phase + age * 1.8);
  const spread = 0.32 + age * 0.38;
  const puff = smokeBillow(color);
  const billow = (x: number, y: number, size: number, opacity: number) => {
    c.globalAlpha = alpha * opacity;
    if (puff) {
      c.drawImage(puff, (x - size) * r, (y - size) * r, size * r * 2, size * r * 2);
    } else {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x * r, y * r, size * r, 0, TAU);
      c.fill();
    }
  };
  billow(0, 0.12, 0.84, 0.74 * (1 - age));
  billow(-spread, 0.04 + lean * 0.14, 0.54 + 0.1 * Math.cos(phase), 0.66);
  billow(spread, -0.04 - lean * 0.14, 0.54 - 0.1 * Math.cos(phase), 0.66);
  billow(lean * 0.23, -0.24 - age * 0.38, 0.68, 0.88);
  c.globalAlpha = alpha;
}

/**
 * Staggered energy ripples, radial speed lines, horizontal lens flare and star flash (exact vfx.ts drawBlast choreography).
 * `u` runs from 0 to 1. `full` adds the layers that lighter particle settings drop.
 * `overWave` leaves out the widest ripple, for a blast drawn on a fire wave that already marks its edge.
 */
export function drawSkyBlast(
  c: Paint, x: number, y: number, r: number, u: number, color: string, light: string, big: boolean, full = true, overWave = false,
): void {
  if (r <= 0.5 || u >= 1) return;
  const alpha = c.globalAlpha;
  const core = Math.max(0, 1 - u * 1.65);
  const ripples = big ? (full ? 3 : 2) : 1;
  c.save();
  if (u < 0.22) {
    const flash = 1 - u / 0.22;
    c.globalAlpha = clamp01(alpha * flash * flash * (big ? 0.88 : 0.55));
    drawSkyMote(c, x, y, r * (0.42 + u * 1.75), color, light);
  }
  for (let i = overWave ? 1 : 0; i < ripples; i++) {
    const delay = i * 0.12;
    const lu = clamp01((u - delay) / (1 - delay));
    if (lu <= 0) continue;
    const rippleR = r * (0.16 + (1 - Math.pow(1 - lu, 2.35)) * (0.84 - i * 0.2));
    c.globalAlpha = clamp01(alpha * (1 - Math.pow(lu, 1.25)) * (0.72 - i * 0.16));
    drawSkyRing(c, x, y, rippleR, i === 1 ? '#ffffff' : color);
  }
  if (!big) {
    c.restore();
    return;
  }
  const ease = 1 - Math.pow(1 - u, 2.4);
  const lines = full ? 12 : 8;
  const seed = x * 0.09 + y * 0.13;
  const fade = 1 - Math.pow(u, 1.4);
  for (let i = 0; i < lines; i++) {
    const bias = 0.78 + 0.36 * (0.5 + 0.5 * Math.cos(seed * 5.3 + i * 2.1));
    const inner = (0.14 + ease * 0.72 * bias) * r;
    const outer = inner + (0.28 + 0.24 * (1 - u)) * bias * r;
    c.globalAlpha = clamp01(alpha * fade * (i % 2 === 0 ? 0.95 : 0.6));
    drawSkyStreak(
      c, x, y, (i / lines) * TAU + Math.sin(seed * 9.17 + i * 3.73) * 0.14,
      inner, outer, Math.max(1.6, r * 0.028), i % 2 === 0 ? color : light,
    );
  }
  if (core > 0.02) {
    const flare = r * (0.95 + ease * 0.65);
    c.globalAlpha = clamp01(alpha * core * 0.85);
    drawSkyStreak(c, x, y, 0, -flare, flare, 2 + r * 0.06 * core, color);
    c.globalAlpha = clamp01(alpha * core * 0.9);
    drawSkyStar(c, x, y, r * 0.55 * (0.65 + ease * 0.5), u * 0.9, light);
  }
  c.restore();
}

// ---------------- Solid fragments, centred on the origin ----------------

/** Faceted chip: dark side, then a lit facet. */
export function drawSkyCrystal(c: Paint, size: number, color: string): void {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, -size);
  c.lineTo(size * 0.7, 0);
  c.lineTo(0, size);
  c.lineTo(-size * 0.7, 0);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.7)';
  c.beginPath();
  c.moveTo(0, -size * 0.75);
  c.lineTo(size * 0.42, -size * 0.08);
  c.lineTo(0, 0);
  c.lineTo(-size * 0.35, -size * 0.12);
  c.closePath();
  c.fill();
}

/** Tumbling chip that narrows as it turns, with a bright edge when side-on. `rot` is its tumble angle. */
export function drawSkyDebris(c: Paint, size: number, rot: number, color: string, edge: string): void {
  const alpha = c.globalAlpha;
  const flip = Math.abs(Math.cos(rot * 1.9));
  const w = Math.max(1.2, size * 1.6 * flip);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-w / 2, -size * 0.42);
  c.lineTo(w * 0.42, -size * 0.56);
  c.lineTo(w / 2, size * 0.4);
  c.lineTo(-w * 0.34, size * 0.58);
  c.closePath();
  c.fill();
  c.fillStyle = edge;
  c.globalAlpha = alpha * (flip < 0.45 ? 0.9 : 0.45);
  c.fillRect(-w * 0.45, -size * 0.44, w * 0.88, size * 0.24);
  c.globalAlpha = alpha;
}
