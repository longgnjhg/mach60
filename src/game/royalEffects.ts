/**
 * Canvas2D drawing passes adapted from longgnjhg/Unii6, commit 6b8c991
 * https://github.com/longgnjhg/Unii6/blob/6b8c991/src/vfx/royalVfxEngine.ts
 * The game owns emission, lifetime, board coordinates and pooling.
 */
import { drawFlourish } from './flourishes';
import {
  BLAST_WAVE_DURATION,
  computeShockwaveRippleEnvelope,
  lightningTravel,
  POP_RELEASE,
  SPECIAL_IMPLOSION_DURATION,
} from './animation';
import {
  drawBlossomPetalSpark,
  drawBubblePopBurst,
  drawDropletBounceSplat,
  drawSugarStar,
  drawBurstArc,
  drawSprinkle,
  drawElectricMicroArc,
  drawFacetedSugarCrystal,
  drawFoilConfettiRibbon,
  drawGlazedCandyShard,
  drawGlossyJellyDroplet,
  drawIridescentBubble,
  drawPastryCrumb,
} from './particleShapes';
import {
  candyTrailOffset,
  computeBubbleLifeState,
  computeCrystalGlintState,
  computeDropletMotionState,
  computeEmberTurbulence,
  computePetalFlutterState,
  computeRibbonFlutterState,
  computeSparkleTwinkle,
} from './particlePhysics';
import { computeChromaticDispersionRings } from './vfxPolish';
import {
  drawSkyBlast,
  drawSkyFireball,
  drawSkyFireWave,
  drawSkyGlow,
  drawSkyImpact,
  drawSkyIntake,
  drawSkyMote,
  drawSkyRing,
  drawSkyShockwave,
  computeSmokeState,
  drawSkySmoke,
  SMOKE_SHAPES,
  drawSkySpokes,
  drawSkyStar,
  drawSkyTrail,
  drawSkyVortex,
  emberFlicker,
  inferBlastTone,
  sparkHeatColor,
  sparkScale,
  tumbleGlint,
  tumbleScale,
} from './skyVfx';
import {
  buildMatchBoltSegments,
  computeColorBombChainLinks,
  computeFloorBounceSquash,
  computeMagicWandStripedArms,
  computeStripedActiveSpanBounds,
  computeStripedCellStrikeNodes,
  computeStripedChevronRibbons,
  computeStripedCorridorSparkles,
  computeStripedCrossIntersections,
  computeStripedOriginFlareSpec,
  computeStripedPinchDissolve,
  computeStripedProjectileState,
  computeStripedSliceFlashes,
} from './practicalEffects';
import {
  computeStripedCrossPrism,
  computeStripedDissolveBeads,
  computeStripedEdgeRebound,
  computeStripedHelixMotifs,
  computeStripedImpactArcs,
  computeStripedSlipstreamChevrons,
  STRIPED_COMET_ARRIVAL_U,
} from './stripedEffects';
import {
  boltNoiseHash,
  buildElectricBoltPath,
  colorWithAlpha,
  computeElectricDischargeNeedles,
  drawLightningBolt,
  drawNeedles,
  LIGHTNING_BOLT_START_SCALE,
  BOARD_BOLT_SIZE,
  LIGHTNING_BOLT_THICKNESS_SCALE,
  LIGHTNING_SHAKE_SCALE,
  pickRandomRainbowHue,
  strokeElectricBolt,
  type ElectricBoltGeometry,
  type LightningBoltState,
} from './lightningBolt';
import type { BoardMetrics, GameVfxState, CANDY_PALETTE, ShatterKey } from './renderer';

export { boltNoiseHash, buildElectricBoltPath, pickRandomRainbowHue, strokeElectricBolt, type ElectricBoltGeometry };

export interface VfxPoint {
  x: number;
  y: number;
}

// ============================================================================
// COLOR & SPRITE-CACHED GLOW PRIMITIVES
// ============================================================================

const RGB_HEX_CACHE = new Map<string, [number, number, number]>();
const RGBA_ALPHA_CACHE = new Map<string, string>();
const BLUR_CIRCLE_CACHE = new Map<string, HTMLCanvasElement>();
const BLUR_RING_CACHE = new Map<string, HTMLCanvasElement>();
const FOUR_POINT_STAR_CACHE = new Map<string, HTMLCanvasElement>();

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function parseHexRgb(hex: string): [number, number, number] {
  const cached = RGB_HEX_CACHE.get(hex);
  if (cached) return cached;

  let clean = hex.replace('#', '');
  if (clean.length === 3) {
    clean = `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`;
  }
  const parsed = Number.parseInt(clean, 16);
  const rgb: [number, number, number] = Number.isFinite(parsed)
    ? [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255]
    : [255, 255, 255];

  if (RGB_HEX_CACHE.size < 256) {
    RGB_HEX_CACHE.set(hex, rgb);
  }
  return rgb;
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const safeAlpha = clamp(alpha, 0, 1);
  const alphaQ = Math.round(safeAlpha * 255);
  const key = `${hex}|${alphaQ}`;
  const cached = RGBA_ALPHA_CACHE.get(key);
  if (cached) return cached;

  const [r, g, b] = parseHexRgb(hex);
  const result = `rgba(${r}, ${g}, ${b}, ${(alphaQ / 255).toFixed(3)})`;
  if (RGBA_ALPHA_CACHE.size > 2048) {
    RGBA_ALPHA_CACHE.clear();
  }
  RGBA_ALPHA_CACHE.set(key, result);
  return result;
}

function shadeHex(hex: string, factor: number): string {
  const f = clamp(factor, 0, 2);
  const [r, g, b] = parseHexRgb(hex);
  return `rgb(${Math.round(clamp(r * f, 0, 255))}, ${Math.round(clamp(g * f, 0, 255))}, ${Math.round(clamp(b * f, 0, 255))})`;
}

function createOffscreenCanvas(width: number, height: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

/**
 * Sprite-cached soft radial glow circle (eliminates slow per-frame ctx.filter blurs).
 */
export function drawBlurredCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  blur: number,
  color: string,
): void {
  if (radius <= 0.4) return;
  const safeBlur = Math.max(1, blur);
  const pad = Math.ceil(safeBlur * 2.4);
  const refSize = 64;
  const scaleRatio = radius / refSize;
  const refBlur = clamp(Math.round(safeBlur / Math.max(0.25, scaleRatio)), 2, 48);
  const spriteKey = `${color}|${refBlur}`;
  let sprite = BLUR_CIRCLE_CACHE.get(spriteKey);

  if (!sprite) {
    const dim = (refSize + refBlur * 2) * 2;
    const off = createOffscreenCanvas(dim, dim);
    if (off) {
      const octx = off.getContext('2d');
      if (octx) {
        const cx = dim / 2;
        const innerR = Math.max(2, refSize * 0.6);
        const outerR = refSize + refBlur * 1.65;
        const grad = octx.createRadialGradient(cx, cx, innerR * 0.2, cx, cx, outerR);
        grad.addColorStop(0, color);
        grad.addColorStop(clamp(innerR / outerR, 0.1, 0.85), hexWithAlpha(color, 0.8));
        grad.addColorStop(clamp((refSize + refBlur * 0.45) / outerR, 0.2, 0.96), hexWithAlpha(color, 0.26));
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        octx.fillStyle = grad;
        octx.beginPath();
        octx.arc(cx, cx, outerR, 0, Math.PI * 2);
        octx.fill();
        if (BLUR_CIRCLE_CACHE.size > 96) {
          BLUR_CIRCLE_CACHE.clear();
        }
        BLUR_CIRCLE_CACHE.set(spriteKey, off);
        sprite = off;
      }
    }
  }

  if (sprite) {
    const drawHalf = radius + pad;
    ctx.drawImage(sprite, x - drawHalf, y - drawHalf, drawHalf * 2, drawHalf * 2);
    return;
  }

  // Fallback for headless/non-DOM environments
  const outer = radius + safeBlur * 1.4;
  const grad = ctx.createRadialGradient(x, y, radius * 0.15, x, y, outer);
  grad.addColorStop(0, color);
  grad.addColorStop(0.6, hexWithAlpha(color, 0.45));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, outer, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Sprite-cached soft luminous halo ring.
 */
export function drawBlurredRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lineWidth: number,
  blur: number,
  color: string,
): void {
  if (radius <= 0.4 || lineWidth <= 0.2) return;
  const safeBlur = Math.max(1, blur);
  const pad = Math.ceil(safeBlur * 2.2 + lineWidth);
  const refRadius = 64;
  const ratio = Math.max(0.25, radius / refRadius);
  const refLine = clamp(Math.round((lineWidth / ratio) * 2) / 2, 1, 24);
  const refBlur = clamp(Math.round(safeBlur / ratio), 2, 36);
  const spriteKey = `${color}|${refLine}|${refBlur}`;
  let sprite = BLUR_RING_CACHE.get(spriteKey);

  if (!sprite) {
    const refPad = Math.ceil(refBlur * 2.2 + refLine);
    const dim = (refRadius + refPad) * 2;
    const off = createOffscreenCanvas(dim, dim);
    if (off) {
      const octx = off.getContext('2d');
      if (octx) {
        const cx = dim / 2;
        paintRing(octx, cx, cx, refRadius, refLine, refBlur, color);
        if (BLUR_RING_CACHE.size > 96) {
          BLUR_RING_CACHE.clear();
        }
        BLUR_RING_CACHE.set(spriteKey, off);
        sprite = off;
      }
    }
  }

  if (sprite) {
    const drawHalf = radius + pad;
    ctx.drawImage(sprite, x - drawHalf, y - drawHalf, drawHalf * 2, drawHalf * 2);
    return;
  }

  paintRing(ctx, x, y, radius, lineWidth, safeBlur, color);
}

function paintRing(
  ctx: CanvasRenderingContext2D, x: number, y: number, radius: number,
  lineWidth: number, blur: number, color: string,
) {
  const innerBand = Math.max(0, radius - lineWidth * 0.5 - blur * 1.15);
  const outerBand = radius + lineWidth * 0.5 + blur * 1.35;
  const grad = ctx.createRadialGradient(x, y, innerBand, x, y, outerBand);
  const midStop = clamp((radius - innerBand) / Math.max(1, outerBand - innerBand), 0.12, 0.88);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(clamp(midStop - 0.18, 0.04, 0.8), hexWithAlpha(color, 0.25));
  grad.addColorStop(midStop, color);
  grad.addColorStop(clamp(midStop + 0.18, 0.2, 0.96), hexWithAlpha(color, 0.25));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x - outerBand, y - outerBand, outerBand * 2, outerBand * 2);
}

/**
 * Sprite-cached glowing halo dot centered at (x, y) without modifying transform stack (Sugar5 renderer.js).
 */
export function drawHaloDotAt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
): void {
  if (!Number.isFinite(radius) || radius <= 0.4) return;
  const col = color || '#ffffff';
  const key = `halo|${col}`;
  let sprite = FOUR_POINT_STAR_CACHE.get(key);
  if (!sprite) {
    const dim = 64;
    const off = createOffscreenCanvas(dim, dim);
    const octx = off ? off.getContext('2d') : null;
    if (off && octx) {
      const half = dim / 2;
      const g = octx.createRadialGradient(half, half, 0, half, half, half);
      g.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(0.18, hexWithAlpha('#ffffff', 0.96));
      g.addColorStop(0.32, hexWithAlpha(col, 0.88));
      g.addColorStop(0.56, hexWithAlpha(col, 0.38));
      g.addColorStop(0.82, hexWithAlpha(col, 0.1));
      g.addColorStop(1.0, hexWithAlpha(col, 0));
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(half, half, half, 0, Math.PI * 2);
      octx.fill();
      if (FOUR_POINT_STAR_CACHE.size > 64) {
        FOUR_POINT_STAR_CACHE.clear();
      }
      FOUR_POINT_STAR_CACHE.set(key, off);
      sprite = off;
    }
  }
  if (sprite) {
    ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
    return;
  }
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.18, hexWithAlpha('#ffffff', 0.96));
  g.addColorStop(0.32, hexWithAlpha(col, 0.88));
  g.addColorStop(0.56, hexWithAlpha(col, 0.38));
  g.addColorStop(0.82, hexWithAlpha(col, 0.1));
  g.addColorStop(1.0, hexWithAlpha(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  radius: number,
  color: string,
): void {
  const inner = radius * 0.26;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius : inner;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawCachedFourPointStar(
  ctx: CanvasRenderingContext2D,
  radius: number,
  color: string,
): void {
  if (radius <= 0.4) return;
  let sprite = FOUR_POINT_STAR_CACHE.get(color);
  if (!sprite) {
    const dim = 64;
    const off = createOffscreenCanvas(dim, dim);
    if (off) {
      const octx = off.getContext('2d');
      if (octx) {
        octx.translate(dim / 2, dim / 2);
        drawFourPointStar(octx, dim * 0.44, color);
        if (FOUR_POINT_STAR_CACHE.size > 64) {
          FOUR_POINT_STAR_CACHE.clear();
        }
        FOUR_POINT_STAR_CACHE.set(color, off);
        sprite = off;
      }
    }
  }
  if (sprite) {
    // The stamp spans 88% of its canvas diameter. Match the direct path radius.
    const drawRadius = radius / 0.88;
    ctx.drawImage(sprite, -drawRadius, -drawRadius, drawRadius * 2, drawRadius * 2);
    return;
  }
  drawFourPointStar(ctx, radius, color);
}

export function drawLightningBoltGlyph(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  glowAlpha = 0.72,
): void {
  const s = Math.max(4, size);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(s * 0.22, -s * 0.92);
  ctx.lineTo(-s * 0.5, s * 0.04);
  ctx.lineTo(-s * 0.04, s * 0.04);
  ctx.lineTo(-s * 0.26, s * 0.92);
  ctx.lineTo(s * 0.52, -s * 0.14);
  ctx.lineTo(s * 0.05, -s * 0.14);
  ctx.closePath();

  ctx.lineJoin = 'miter';
  ctx.miterLimit = 2.6;
  ctx.lineCap = 'round';
  if (glowAlpha > 0.02) {
    ctx.strokeStyle = 'rgba(18, 12, 48, 0.38)';
    ctx.lineWidth = Math.max(2.6, s * 0.36);
    ctx.stroke();

    ctx.strokeStyle = hexWithAlpha(color, glowAlpha * 0.68);
    ctx.lineWidth = Math.max(2.0, s * 0.28);
    ctx.stroke();
  }
  const grad = ctx.createLinearGradient(0, -s * 0.92, 0, s * 0.92);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.42, color);
  grad.addColorStop(0.62, '#ffffff');
  grad.addColorStop(1, color);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(0.95, s * 0.12);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// LIGHTNING BOLT RENDERER (DELEGATED TO ./lightningBolt.ts)
// ============================================================================

export function tracePolyline(ctx: CanvasRenderingContext2D, pts: VfxPoint[]): void {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
}

// ============================================================================
// PURE ANIMATION MATH ENVELOPES (EXACT PORTABLE IMPLEMENTATIONS)
// ============================================================================

function computeBeamSurgeEnvelope(uRaw: number) {
  const u = clamp(Number.isFinite(uRaw) ? uRaw : 0, 0, 1);
  const surgePos = Math.min(1, u * 1.45);
  const surgeFade = u < 0.78 ? Math.sin(Math.min(1, u / 0.78) * Math.PI) : 0;
  return {
    surgePos,
    surgeAlpha: surgeFade * 0.92,
    coreAlpha: u < 0.2 ? 0.4 + (u / 0.2) * 0.6 : Math.max(0, 1 - Math.pow((u - 0.2) / 0.8, 1.45)),
    haloScale: 1 + 0.32 * Math.sin(u * Math.PI),
  };
}


export interface StripedBeamState {
  sweep: number;
  originWidthScale: number;
  tipWidthScale: number;
  edgeFlash: number;
  ringProgress: number;
  ringAlpha: number;
  filamentPhase: number;
}

/**
 * Pure, NaN-safe animation envelope for striped laser beams:
 * explosive bidirectional sweep-in, tapered ribbon silhouette, board-edge impact flash,
 * and origin double-ring ignition shockwave.
 */
export function computeStripedBeamState(uRaw: number): StripedBeamState {
  const u = clamp(Number.isFinite(uRaw) ? uRaw : 0, 0, 1);
  const sweepT = clamp(u / 0.19, 0, 1);
  const sweep = 1 - Math.pow(1 - sweepT, 2.75);
  const widthEnv = u < 0.2
    ? LIGHTNING_BOLT_START_SCALE + (u / 0.2) * (1.18 - LIGHTNING_BOLT_START_SCALE)
    : 1.18 * Math.max(0.28, 1 - Math.pow((u - 0.2) / 0.8, 1.3));
  const edgeFlash = u < 0.13
    ? 0
    : Math.max(0, 1 - Math.abs(u - 0.22) / 0.34) * (1 - Math.pow(clamp((u - 0.22) / 0.56, 0, 1), 1.6));
  const ringProgress = clamp(u / 0.52, 0, 1);
  const ringAlpha = u >= 0.52 ? 0 : Math.pow(1 - ringProgress, 1.55);
  return {
    sweep,
    originWidthScale: widthEnv,
    tipWidthScale: widthEnv * 0.66,
    edgeFlash: clamp(edgeFlash, 0, 1),
    ringProgress,
    ringAlpha: clamp(ringAlpha, 0, 1),
    filamentPhase: u * Math.PI * 5.2,
  };
}

export interface SupernovaOrbitGlint {
  angle: number;
  radiusRatio: number;
  scale: number;
  alpha: number;
  spin: number;
}

/**
 * Pure, NaN-safe expanding galaxy glint ring for Color Bomb supernovas (no light streaks).
 */
export function computeSupernovaOrbitGlints(
  uRaw: number,
  countRaw = 8,
  seedRaw = 0,
): SupernovaOrbitGlint[] {
  const u = clamp(Number.isFinite(uRaw) ? uRaw : 0, 0, 1);
  const count = Math.max(3, Math.min(14, Math.trunc(Number.isFinite(countRaw) ? countRaw : 8)));
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  const easeOut = 1 - Math.pow(1 - u, 2.35);
  const fade = u < 0.14 ? u / 0.14 : Math.max(0, 1 - Math.pow((u - 0.14) / 0.86, 1.35));
  const out: SupernovaOrbitGlint[] = [];
  for (let i = 0; i < count; i++) {
    const baseAng = (Math.PI * 2 * i) / count + seed;
    const alt = i % 2 === 0 ? 1 : 0.72;
    out.push({
      angle: baseAng + easeOut * (i % 2 === 0 ? 0.55 : -0.38),
      radiusRatio: (0.14 + easeOut * 0.84) * alt,
      scale: (i % 2 === 0 ? 1.0 : 0.74) * (0.65 + 0.55 * Math.sin(u * Math.PI)),
      alpha: clamp(fade * (i % 2 === 0 ? 0.96 : 0.78), 0, 1),
      spin: u * Math.PI * (i % 2 === 0 ? 2.1 : -1.8) + i * 0.5,
    });
  }
  return out;
}

function traceTaperedBeamHalf(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  ex: number,
  ey: number,
  px: number,
  py: number,
  originHalfW: number,
  tipHalfW: number,
): void {
  ctx.beginPath();
  ctx.moveTo(ox + px * originHalfW, oy + py * originHalfW);
  ctx.lineTo(ex + px * tipHalfW, ey + py * tipHalfW);
  ctx.lineTo(ex - px * tipHalfW, ey - py * tipHalfW);
  ctx.lineTo(ox - px * originHalfW, oy - py * originHalfW);
  ctx.closePath();
}

function computeMatchBeamWave(uRaw: number) {
  const u = clamp(Number.isFinite(uRaw) ? uRaw : 0, 0, 1);
  return {
    wavePos: clamp(u * 2, 0, 1),
    alpha: u < 0.18 ? u / 0.18 : Math.max(0, 1 - Math.pow((u - 0.18) / 0.82, 1.35)),
    widthScale: LIGHTNING_BOLT_START_SCALE + Math.sin(u * Math.PI) * 0.62,
  };
}

// Straight matches open in two fans. End sparks bend away from the middle.
// A forge reverses the motion and brings each point to the actual spawn cell.
export function computeMatchSpark(
  from: VfxPoint, target: VfxPoint, age: number, size: number, direction: number, forge: boolean,
  axis?: 'h' | 'v', position = 0,
) {
  const t = clamp(Number.isFinite(age) ? age : 0, 0, 1);
  const arc = 4 * t * (1 - t);
  if (forge) {
    const dx = target.x - from.x;
    const dy = target.y - from.y;
    const bend = direction * arc * 0.36 * size / Math.max(size, Math.hypot(dx, dy), 1);
    return {
      x: from.x + dx * t * t - dy * bend,
      y: from.y + dy * t * t + dx * bend,
      alpha: arc,
    };
  }
  if (axis) {
    const spread = 1 - (1 - t) ** 3;
    const across = direction * size * (0.12 + 0.45 * spread - 0.09 * Math.abs(position) * arc);
    const along = size * position * (0.28 * spread + 0.19 * t * t);
    return {
      x: from.x + (axis === 'h' ? along : across),
      y: from.y + (axis === 'h' ? across : along) - size * 0.09 * arc,
      alpha: arc,
    };
  }
  const reach = direction * size * (0.13 + 0.37 * (1 - (1 - t) ** 3));
  return { x: from.x + reach, y: from.y - reach - size * 0.14 * arc, alpha: arc };
}

function drawMatchSparks(
  ctx: CanvasRenderingContext2D,
  beam: GameVfxState['matchBeams'][number],
  size: number,
  full: boolean,
) {
  const forge = beam.isSpecialForge;
  const target = { x: beam.centerX, y: beam.centerY };
  for (let i = 0; i < beam.points.length; i++) {
    const point = beam.points[i];
    if (forge && point.x === target.x && point.y === target.y) continue;
    // Release the center at peak swell, then peel outward toward both ends.
    const position = 2 * i / (beam.points.length - 1) - 1;
    const delay = forge ? 0.04 : POP_RELEASE + 0.02 * Math.abs(position);
    const age = (beam.life - delay) / (forge ? SPECIAL_IMPLOSION_DURATION - delay : 0.15);
    if (age <= 0 || age >= 1) continue;
    const count = full ? 2 : 1;
    for (let j = 0; j < count; j++) {
      const sign = (i + j) % 2 ? -1 : 1;
      const spark = computeMatchSpark(point, target, age, size, sign, forge, beam.axis, position);
      ctx.save();
      // Sample the same path behind the mote so the tail follows the forge arc
      const history = Math.min(age, forge ? 0.12 : 0.22);
      const tail = computeMatchSpark(point, target, age - history, size, sign, forge, beam.axis, position);
      ctx.globalAlpha = spark.alpha;
      drawSkyTrail(ctx, spark.x, spark.y, Math.atan2(spark.y - tail.y, spark.x - tail.x),
        Math.hypot(spark.x - tail.x, spark.y - tail.y) + size * 0.06, size * (j ? 0.06 : 0.09), beam.color);
      drawSkyGlow(ctx, spark.x, spark.y, size * (j ? 0.2 : 0.32) * (0.45 + spark.alpha * 0.55), beam.lightColor);
      if (!forge) {
        // Give the existing trail a small, tumbling sugar tip.
        ctx.translate(spark.x, spark.y);
        ctx.rotate(sign * (age * 1.8 + position * 0.4));
        drawDiamondShard(ctx, size * (j ? 0.055 : 0.085) * Math.sqrt(spark.alpha),
          0.68, beam.color, beam.lightColor, '#ffffff');
      }
      ctx.restore();
    }
  }
}

const RAINBOW_SPECTRUM = ['#f43f5e', '#fb923c', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
const LIGHTNING_COLORS = ['#38bdf8', '#fde047', '#4ade80', '#f472b6', '#c084fc'];

/** Crisp beveled 4-sided sugar-diamond shard with saturated border for light & dark board pop. */
function drawDiamondShard(
  ctx: CanvasRenderingContext2D,
  radius: number,
  aspect: number,
  color: string,
  edgeColor = '#ffffff',
  rimColor?: string,
): void {
  if (!Number.isFinite(radius) || radius <= 0.6) return;
  const rx = radius * Math.max(0.35, Math.min(2.2, aspect));
  const ry = radius;
  ctx.beginPath();
  ctx.moveTo(rx, 0);
  ctx.lineTo(0, -ry * 0.56);
  ctx.lineTo(-rx, 0);
  ctx.lineTo(0, ry * 0.56);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (rimColor) {
    ctx.strokeStyle = hexWithAlpha(rimColor, 0.45);
    ctx.lineWidth = Math.max(0.55, radius * 0.08);
    ctx.stroke();
  }

  // Inner pearl facet crease for crisp cut-sugar brilliance
  ctx.beginPath();
  ctx.moveTo(rx * 0.44, 0);
  ctx.lineTo(0, -ry * 0.21);
  ctx.lineTo(-rx * 0.44, 0);
  ctx.lineTo(0, ry * 0.21);
  ctx.closePath();
  ctx.fillStyle = edgeColor;
  ctx.fill();
}

/** Faceted 8-point prism starburst crest (distinct from plain 4-point star). */
function drawFacetedPrismStar(
  ctx: CanvasRenderingContext2D,
  radius: number,
  color: string,
  coreColor = '#ffffff',
  rimColor?: string,
): void {
  if (!Number.isFinite(radius) || radius <= 0.8) return;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const isMajor = i % 4 === 0;
    const isMinor = i % 2 === 0 && !isMajor;
    const r = isMajor ? radius : isMinor ? radius * 0.66 : radius * 0.24;
    const vx = Math.cos(a) * r;
    const vy = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (rimColor) {
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = Math.max(0.85, radius * 0.065);
    ctx.stroke();
  }

  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? radius * 0.48 : radius * 0.16;
    const vx = Math.cos(a) * r;
    const vy = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.fillStyle = coreColor;
  ctx.fill();
}

/** Tapered aerodynamic slipstream chevron aligned to `(ux * dir, uy * dir)`. */
function drawSlipstreamChevron(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  tipY: number,
  dx: number,
  dy: number,
  px: number,
  py: number,
  halfSpan: number,
  sweep: number,
  thickness: number,
  color: string,
  alpha: number,
): void {
  if (alpha <= 0.02 || halfSpan <= 1 || thickness <= 0.4) return;
  const backX = tipX - dx * sweep;
  const backY = tipY - dy * sweep;
  const tailX = tipX - dx * (sweep + thickness * 1.45);
  const tailY = tipY - dy * (sweep + thickness * 1.45);
  ctx.beginPath();
  ctx.moveTo(backX + px * halfSpan, backY + py * halfSpan);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(backX - px * halfSpan, backY - py * halfSpan);
  ctx.lineTo(backX - px * halfSpan - dx * thickness * 0.7, backY - py * halfSpan - dy * thickness * 0.7);
  ctx.lineTo(tailX, tailY);
  ctx.lineTo(backX + px * halfSpan - dx * thickness * 0.7, backY + py * halfSpan - dy * thickness * 0.7);
  ctx.closePath();
  ctx.fillStyle = hexWithAlpha(color, alpha);
  ctx.fill();
}

function drawStripedCometHead(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  tipY: number,
  dirX: number,
  dirY: number,
  cellSize: number,
  scale: number,
  alpha: number,
  bowShockAlpha: number,
  mainColor: string,
  glowColor: string,
  lightColor: string,
  darkColor: string,
): void {
  if (alpha <= 0.02 || scale <= 0.05) return;
  const angle = Math.atan2(dirY, dirX);
  const r = cellSize * 0.275 * scale;
  const tailLen = cellSize * 1.08 * scale;

  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(angle);

  // 1. Lush multi-layered liquid-sugar comet tail tapering organically into the lance core
  ctx.globalCompositeOperation = 'source-over';
  const outerTailGrad = ctx.createLinearGradient(r * 0.65, 0, -tailLen * 1.28, 0);
  outerTailGrad.addColorStop(0, hexWithAlpha('#ffffff', alpha * 0.92));
  outerTailGrad.addColorStop(0.18, hexWithAlpha(lightColor, alpha * 0.82));
  outerTailGrad.addColorStop(0.5, hexWithAlpha(glowColor, alpha * 0.5));
  outerTailGrad.addColorStop(0.84, hexWithAlpha(mainColor, alpha * 0.18));
  outerTailGrad.addColorStop(1, hexWithAlpha(mainColor, 0));
  ctx.fillStyle = outerTailGrad;
  ctx.beginPath();
  ctx.moveTo(r * 0.44, -r * 0.96);
  ctx.bezierCurveTo(-tailLen * 0.24, -r * 0.88, -tailLen * 0.68, -r * 0.36, -tailLen * 1.28, 0);
  ctx.bezierCurveTo(-tailLen * 0.68, r * 0.36, -tailLen * 0.24, r * 0.88, r * 0.44, r * 0.96);
  ctx.arc(r * 0.14, 0, r * 0.96, Math.PI * 0.5, -Math.PI * 0.5, true);
  ctx.closePath();
  ctx.fill();

  // 1b. Tucked incandescent inner plasma ribbon + trailing slipstream pearl beads
  const innerTailGrad = ctx.createLinearGradient(r * 0.45, 0, -tailLen * 0.92, 0);
  innerTailGrad.addColorStop(0, hexWithAlpha('#ffffff', alpha * 0.98));
  innerTailGrad.addColorStop(0.35, hexWithAlpha(lightColor, alpha * 0.86));
  innerTailGrad.addColorStop(1, hexWithAlpha(glowColor, 0));
  ctx.fillStyle = innerTailGrad;
  ctx.beginPath();
  ctx.moveTo(r * 0.28, -r * 0.46);
  ctx.quadraticCurveTo(-tailLen * 0.32, -r * 0.34, -tailLen * 0.92, 0);
  ctx.quadraticCurveTo(-tailLen * 0.32, r * 0.34, r * 0.28, r * 0.46);
  ctx.closePath();
  ctx.fill();

  for (const [bx, br, ba] of [[-tailLen * 0.46, r * 0.28, 0.86], [-tailLen * 0.78, r * 0.19, 0.62]] as const) {
    ctx.globalAlpha = alpha * ba;
    drawSkyMote(ctx, bx, 0, br * 1.8, lightColor, '#ffffff');
  }
  ctx.globalAlpha = 1;

  // 2. Leading supersonic velocity aura & dual-layered parabolic Mach bow-shock ahead of the nose
  const noseAura = ctx.createRadialGradient(r * 0.95, 0, r * 0.08, r * 0.65, 0, r * 1.85);
  noseAura.addColorStop(0, hexWithAlpha('#ffffff', alpha * 0.52));
  noseAura.addColorStop(0.35, hexWithAlpha(lightColor, alpha * 0.34));
  noseAura.addColorStop(1, hexWithAlpha(glowColor, 0));
  ctx.fillStyle = noseAura;
  ctx.beginPath();
  ctx.arc(r * 0.65, 0, r * 1.85, 0, Math.PI * 2);
  ctx.fill();

  if (bowShockAlpha > 0.03) {
    const shockA = bowShockAlpha * alpha;
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'source-over';
    // Soft glowing outer shock crescent
    ctx.beginPath();
    ctx.moveTo(-r * 0.92, -r * 1.56);
    ctx.quadraticCurveTo(r * 2.18, 0, -r * 0.92, r * 1.56);
    ctx.strokeStyle = hexWithAlpha(mainColor, shockA * 0.42);
    ctx.lineWidth = Math.max(3.2, cellSize * 0.086 * scale);
    ctx.stroke();

    ctx.strokeStyle = hexWithAlpha(glowColor, shockA * 0.82);
    ctx.lineWidth = Math.max(2.2, cellSize * 0.056 * scale);
    ctx.stroke();

    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = hexWithAlpha('#ffffff', shockA * 0.98);
    ctx.lineWidth = Math.max(1.1, cellSize * 0.026 * scale);
    ctx.stroke();

    // Subtle trailing echo arc curving softly off the bow shoulders
    ctx.beginPath();
    ctx.moveTo(-r * 1.24, -r * 1.12);
    ctx.quadraticCurveTo(r * 1.32, 0, -r * 1.24, r * 1.12);
    ctx.strokeStyle = hexWithAlpha(lightColor, shockA * 0.54);
    ctx.lineWidth = Math.max(0.9, cellSize * 0.02 * scale);
    ctx.stroke();

    // Twin luminous spark motes peeling cleanly off the shock shoulders
    for (const side of [-1, 1]) {
      ctx.globalAlpha = shockA * 0.88;
      drawSkyMote(ctx, -r * 0.48, side * r * 1.26, r * 0.38, glowColor, '#ffffff');
    }
    ctx.globalAlpha = 1;
  }

  // 2b. Subtle dark-candy velvet contrast cushion so comet jewel pops cleanly over bright candies
  ctx.globalCompositeOperation = 'source-over';
  const cushionGrad = ctx.createRadialGradient(r * 0.15, 0, r * 0.25, r * 0.15, 0, r * 2.08);
  cushionGrad.addColorStop(0, hexWithAlpha(darkColor, alpha * 0.46));
  cushionGrad.addColorStop(0.55, hexWithAlpha(darkColor, alpha * 0.18));
  cushionGrad.addColorStop(1, hexWithAlpha(darkColor, 0));
  ctx.fillStyle = cushionGrad;
  ctx.beginPath();
  ctx.arc(r * 0.15, 0, r * 2.08, 0, Math.PI * 2);
  ctx.fill();

  // 3. Sculpted liquid-sugar teardrop orb with diagonal peppermint candy-stripe glaze
  const traceTeardrop = () => {
    ctx.beginPath();
    ctx.moveTo(r * 1.28, 0);
    ctx.bezierCurveTo(r * 1.28, -r * 0.88, r * 0.1, -r * 1.0, -r * 1.48, 0);
    ctx.bezierCurveTo(r * 0.1, r * 1.0, r * 1.28, r * 0.88, r * 1.28, 0);
    ctx.closePath();
  };

  ctx.globalCompositeOperation = 'source-over';
  const orbGrad = ctx.createRadialGradient(r * 0.52, -r * 0.2, r * 0.06, r * 0.05, 0, r * 1.46);
  orbGrad.addColorStop(0, '#ffffff');
  orbGrad.addColorStop(0.24, lightColor);
  orbGrad.addColorStop(0.58, mainColor);
  orbGrad.addColorStop(1, darkColor);
  ctx.globalAlpha = alpha * 0.98;
  traceTeardrop();
  ctx.fillStyle = orbGrad;
  ctx.fill();

  // Clipped diagonal sugar-stripe ribbons curving across the comet fuselage
  ctx.save();
  traceTeardrop();
  if (typeof ctx.clip === 'function') ctx.clip();
  ctx.fillStyle = hexWithAlpha('#ffffff', alpha * 0.64);
  for (const sx of [-r * 0.65, r * 0.14]) {
    ctx.beginPath();
    ctx.moveTo(sx - r * 0.16, -r * 1.1);
    ctx.lineTo(sx + r * 0.24, -r * 1.1);
    ctx.lineTo(sx - r * 0.14, r * 1.1);
    ctx.lineTo(sx - r * 0.54, r * 1.1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Crisp glossy candy rim + bright specular crescent inside the teardrop
  traceTeardrop();
  ctx.strokeStyle = hexWithAlpha('#ffffff', alpha * 0.82);
  ctx.lineWidth = Math.max(1.2, cellSize * 0.028 * scale);
  ctx.stroke();

  ctx.fillStyle = hexWithAlpha('#ffffff', alpha * 0.88);
  ctx.beginPath();
  ctx.ellipse(r * 0.42, -r * 0.32, r * 0.48, r * 0.18, -0.22, 0, Math.PI * 2);
  ctx.fill();

  // 4. Incandescent anamorphic cross-flare & diamond nose glint centered on the leading dome
  ctx.globalCompositeOperation = 'lighter';
  const flareX = r * 0.7;
  const flarePerp = r * 1.88;
  const flareThick = Math.max(2.0, r * 0.24);
  ctx.beginPath();
  ctx.moveTo(flareX, -flarePerp);
  ctx.lineTo(flareX + flareThick * 0.86, 0);
  ctx.lineTo(flareX, flarePerp);
  ctx.lineTo(flareX - flareThick * 0.86, 0);
  ctx.closePath();
  ctx.fillStyle = hexWithAlpha('#ffffff', alpha * 0.94);
  ctx.fill();

  ctx.translate(flareX, 0);
  ctx.globalAlpha = alpha * 0.96;
  drawFacetedPrismStar(ctx, cellSize * 0.3 * scale, glowColor, '#ffffff');
  ctx.restore();
}

/** A pair of short, tapered trails circles a struck candy and tightens as it discharges. */
function drawChargeOrbit(
  ctx: CanvasRenderingContext2D, x: number, y: number, cell: number, progress: number,
  angle: number, tint: string, full: boolean,
) {
  if (progress <= 0 || progress >= 1) return;
  const open = 1 - Math.max(0, 1 - progress * 5) ** 3;
  const close = Math.max(0, (progress - 0.72) / 0.28) ** 2;
  const radius = cell * (0.2 + 0.32 * open) * (1 - 0.8 * close);
  const opacity = open * (1 - close);
  const spin = angle + Math.PI * (1.4 * progress + progress * progress);
  const sweep = open * (0.55 + progress * 0.6);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < (full ? 2 : 1); i++) {
    if (i) ctx.rotate(Math.PI);
    const color = i ? '#ffe680' : tint;
    ctx.globalAlpha = opacity * 0.8;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, radius, -sweep, 0);
    ctx.quadraticCurveTo(radius * 0.82, -radius * sweep * 0.46,
      radius * Math.cos(sweep), -radius * Math.sin(sweep));
    ctx.fill();
    ctx.globalAlpha = opacity;
    drawSkyStar(ctx, radius, 0, cell * (0.19 + 0.05 * Math.sin(spin * 3)), spin, color);
  }
  ctx.restore();
}

export type RoyalEffectsLayer = 'all' | 'striped' | 'overlay';

export function renderRoyalEffects(
  ctx: CanvasRenderingContext2D,
  vfx: GameVfxState,
  metrics: BoardMetrics,
  palette: typeof CANDY_PALETTE,
  layer: RoyalEffectsLayer = 'all',
) {
  const { cellSize, originX, originY, boardWidth, boardHeight } = metrics;
  // 1. Redesigned Striped Candy "Luminous Sugar-Silk Twin Comet Lance"
  const crossIntersections = computeStripedCrossIntersections(vfx.lasers);
  const crossSecondary = new Set<number>(crossIntersections.map((c) => c.vIndex));
  const crossPrimary = new Map<number, number>(crossIntersections.map((c) => [c.hIndex, c.vIndex]));

  // 1a. Backlit Sugar-Glass Lane & Wave-Lit Tile Glow (drawn cleanly behind candies)
  if (layer !== 'overlay') {
    for (let li = 0; li < vfx.lasers.length; li++) {
      const laser = vfx.lasers[li];
      if (laser.life < 0) continue;
      const x = originX + (laser.col + 0.5) * cellSize;
      const y = originY + (laser.row + 0.5) * cellSize;
      const tint = laser.candyColor && palette[laser.candyColor];
      const totalAxisCells = laser.orientation === 'h' ? metrics.cols : metrics.rows;
      const span = computeStripedActiveSpanBounds(
        laser.minIdx ?? 0,
        laser.maxIdx ?? totalAxisCells - 1,
        totalAxisCells,
        laser.orientation === 'h' ? originX : originY,
        cellSize,
      );
      const beam = {
        ...laser,
        x,
        y,
        color: tint?.glow ?? laser.color,
        mainColor: tint?.main ?? laser.color,
        lightColor: tint?.light ?? '#ffffff',
        darkColor: tint?.dark ?? shadeHex(tint?.main ?? laser.color, 0.52),
        startX: laser.orientation === 'h' ? span.startPx : originX + Math.min(3, cellSize * 0.05),
        endX: laser.orientation === 'h' ? span.endPx : originX + boardWidth - Math.min(3, cellSize * 0.05),
        startY: laser.orientation === 'v' ? span.startPx : originY + Math.min(3, cellSize * 0.05),
        endY: laser.orientation === 'v' ? span.endPx : originY + boardHeight - Math.min(3, cellSize * 0.05),
      };
      const u = clamp(beam.life / beam.maxLife, 0, 1);
      const env = computeBeamSurgeEnvelope(u);
      const bs = computeStripedBeamState(u);
      const pd = computeStripedPinchDissolve(u);
      const proj = computeStripedProjectileState(u);
      const fade = env.coreAlpha;
      if (fade <= 0.01) continue;

      const sCell = cellSize;
      const timeSec = vfx.time;
      const isCrossSecondary = crossSecondary.has(li);

      ctx.save();
      const arms = computeMagicWandStripedArms(
        beam.x,
        beam.y,
        beam.startX,
        beam.endX,
        beam.startY,
        beam.endY,
        beam.orientation,
        proj.progress,
        beam.seed,
        laser.candyColor,
      );
      const ux = beam.orientation === 'h' ? 1 : 0;
      const uy = beam.orientation === 'h' ? 0 : 1;
      const px = -uy;
      const py = ux;

      // A. Feathered jewel-candy backlit lane (velvet contrast feather + luminous candy glaze)
      const laneHalf = clamp(
        sCell * 0.42 * pd.corridorPinch * Math.max(0.45, env.haloScale * 0.86),
        sCell * 0.06,
        sCell * 0.46,
      );
      const laneTipHalf = laneHalf * 0.62;
      ctx.globalCompositeOperation = 'source-over';

      const contrastHalf = Math.min(sCell * 0.48, laneHalf * 1.14);
      const contrastGrad = ctx.createLinearGradient(
        beam.x - px * contrastHalf,
        beam.y - py * contrastHalf,
        beam.x + px * contrastHalf,
        beam.y + py * contrastHalf,
      );
      contrastGrad.addColorStop(0, hexWithAlpha(beam.darkColor, 0));
      contrastGrad.addColorStop(0.2, hexWithAlpha(beam.darkColor, 0.28 * fade * pd.sheathAlpha));
      contrastGrad.addColorStop(0.5, hexWithAlpha(beam.darkColor, 0.16 * fade * pd.sheathAlpha));
      contrastGrad.addColorStop(0.8, hexWithAlpha(beam.darkColor, 0.28 * fade * pd.sheathAlpha));
      contrastGrad.addColorStop(1, hexWithAlpha(beam.darkColor, 0));
      ctx.fillStyle = contrastGrad;
      for (const arm of arms) {
        if (!arm.active) continue;
        traceTaperedBeamHalf(ctx, arm.startX, arm.startY, arm.tipX, arm.tipY, px, py, contrastHalf, laneTipHalf * 1.05);
        ctx.fill();
      }

      const glazeGrad = ctx.createLinearGradient(
        beam.x - px * laneHalf,
        beam.y - py * laneHalf,
        beam.x + px * laneHalf,
        beam.y + py * laneHalf,
      );
      glazeGrad.addColorStop(0, hexWithAlpha(beam.color, 0));
      glazeGrad.addColorStop(0.18, hexWithAlpha(beam.mainColor, 0.48 * fade * pd.sheathAlpha));
      glazeGrad.addColorStop(0.38, hexWithAlpha(beam.color, 0.68 * fade * pd.sheathAlpha));
      glazeGrad.addColorStop(0.5, hexWithAlpha('#ffffff', 0.78 * fade));
      glazeGrad.addColorStop(0.62, hexWithAlpha(beam.color, 0.68 * fade * pd.sheathAlpha));
      glazeGrad.addColorStop(0.82, hexWithAlpha(beam.mainColor, 0.48 * fade * pd.sheathAlpha));
      glazeGrad.addColorStop(1, hexWithAlpha(beam.color, 0));
      ctx.fillStyle = glazeGrad;
      for (const arm of arms) {
        if (!arm.active) continue;
        traceTaperedBeamHalf(ctx, arm.startX, arm.startY, arm.tipX, arm.tipY, px, py, laneHalf, laneTipHalf);
        ctx.fill();

        // Subtle backlit scrolling peppermint sheen inside the sugar-glass lane
        const ribbons = computeStripedChevronRibbons(arm.length, sCell, u, timeSec);
        if (ribbons.length > 0 && pd.ribbonAlpha > 0.04) {
          ctx.save();
          traceTaperedBeamHalf(ctx, arm.startX, arm.startY, arm.tipX, arm.tipY, px, py, laneHalf * 0.94, laneTipHalf * 0.92);
          if (typeof ctx.clip === 'function') ctx.clip();
          const sweepBack = Math.min(laneHalf * 0.85, sCell * 0.25);
          for (const rib of ribbons) {
            const ribAlpha = rib.alpha * pd.ribbonAlpha * fade;
            if (ribAlpha <= 0.04) continue;
            const cx = arm.startX + ux * arm.dir * rib.distPx;
            const cy = arm.startY + uy * arm.dir * rib.distPx;
            const bx = cx - ux * arm.dir * sweepBack;
            const by = cy - uy * arm.dir * sweepBack;
            const bw = rib.bandWidth * Math.max(0.45, pd.corridorPinch);
            const halfSpan = laneHalf * 1.15;
            ctx.beginPath();
            ctx.moveTo(bx + px * halfSpan, by + py * halfSpan);
            ctx.lineTo(cx, cy);
            ctx.lineTo(bx - px * halfSpan, by - py * halfSpan);
            ctx.lineTo(bx - ux * arm.dir * bw - px * halfSpan, by - uy * arm.dir * bw - py * halfSpan);
            ctx.lineTo(cx - ux * arm.dir * bw, cy - uy * arm.dir * bw);
            ctx.lineTo(bx - ux * arm.dir * bw + px * halfSpan, by - uy * arm.dir * bw + py * halfSpan);
            ctx.closePath();
            ctx.fillStyle = rib.isPrimary
              ? hexWithAlpha('#ffffff', ribAlpha * 0.72)
              : hexWithAlpha(beam.lightColor, ribAlpha * 0.46);
            ctx.fill();

            // Crisp specular leading rim + delicate pearl echo behind primary peppermint chevrons
            if (rib.isPrimary) {
              ctx.strokeStyle = hexWithAlpha('#ffffff', ribAlpha * 0.88);
              ctx.lineWidth = Math.max(0.85, sCell * 0.02);
              ctx.beginPath();
              ctx.moveTo(bx + px * halfSpan, by + py * halfSpan);
              ctx.lineTo(cx, cy);
              ctx.lineTo(bx - px * halfSpan, by - py * halfSpan);
              ctx.stroke();

              const ex = -ux * arm.dir * bw * 1.15;
              const ey = -uy * arm.dir * bw * 1.15;
              ctx.strokeStyle = hexWithAlpha(beam.lightColor, ribAlpha * 0.52);
              ctx.lineWidth = Math.max(0.75, sCell * 0.014);
              ctx.beginPath();
              ctx.moveTo(bx + ex + px * halfSpan, by + ey + py * halfSpan);
              ctx.lineTo(cx + ex, cy + ey);
              ctx.lineTo(bx + ex - px * halfSpan, by + ey - py * halfSpan);
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // Delicate luminous silk guide-rails hugging the outer lane edge (true candy color + specular core)
        const railStart = Math.max(sCell * 0.04, laneHalf * 0.86);
        const railEnd = Math.max(sCell * 0.025, laneTipHalf * 0.84);
        const railAlpha = fade * pd.sheathAlpha * 0.88;
        ctx.lineCap = 'round';
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(arm.startX + px * side * railStart, arm.startY + py * side * railStart);
          ctx.lineTo(arm.tipX + px * side * railEnd, arm.tipY + py * side * railEnd);
          ctx.strokeStyle = hexWithAlpha(beam.darkColor, railAlpha * 0.34);
          ctx.lineWidth = Math.max(2.6, sCell * 0.064 * Math.max(0.32, pd.corridorPinch));
          ctx.stroke();
          ctx.strokeStyle = beam.color;
          ctx.globalAlpha = railAlpha * 0.78;
          ctx.lineWidth = Math.max(1.8, sCell * 0.046 * Math.max(0.32, pd.corridorPinch));
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = railAlpha * 0.92;
          ctx.lineWidth = Math.max(0.85, sCell * 0.019 * Math.max(0.32, pd.corridorPinch));
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // B. Smooth wave-lit tile illumination (clean jewel backlight without cluttered scribbles)
      const originAxisIdx = beam.orientation === 'h' ? beam.col : beam.row;
      const cellNodes = computeStripedCellStrikeNodes(originAxisIdx, totalAxisCells, u, proj.progress);
      for (const node of cellNodes) {
        if (node.cellIndex < span.minIdx || node.cellIndex > span.maxIdx) continue;
        const nx = beam.orientation === 'h' ? originX + (node.cellIndex + 0.5) * sCell : beam.x;
        const ny = beam.orientation === 'h' ? beam.y : originY + (node.cellIndex + 0.5) * sCell;
        const nodeCol = node.cellIndex % 2 === 0 ? beam.color : beam.lightColor;
        const nodeAlpha = node.alpha * fade;
        if (nodeAlpha <= 0.03) continue;

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = Math.min(1, nodeAlpha * 0.85);
        drawSkyGlow(ctx, nx, ny, sCell * 0.62, nodeCol);
        ctx.globalAlpha = 1;
      }

      // C. Varied sugar-crystal diamond shards & pearl motes framing the lane margins
      for (const arm of arms) {
        if (!arm.active) continue;
        const sparkles = computeStripedCorridorSparkles(
          arm.startX,
          arm.startY,
          arm.tipX,
          arm.tipY,
          sCell,
          u,
          timeSec,
          arm.seed,
          vfx.particleLevel === 'full' ? 4 : 2,
        );
        if (sparkles.length > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (let si = 0; si < sparkles.length; si++) {
            const sp = sparkles[si];
            const spCol = sp.hueShift % 2 === 0 ? beam.lightColor : beam.color;
            const spAlpha = sp.alpha * fade;
            if (si % 2 === 0) {
              ctx.save();
              ctx.translate(sp.x, sp.y);
              ctx.rotate(sp.rotation);
              ctx.globalAlpha = spAlpha * 0.92;
              drawDiamondShard(ctx, sp.radius * 1.15, 1.38, spCol, '#ffffff');
              ctx.restore();
            } else {
              ctx.globalAlpha = spAlpha * 0.88;
              drawSkyMote(ctx, sp.x, sp.y, sp.radius * 1.45, spCol, '#ffffff');
            }
          }
          ctx.restore();
        }
      }

      // D. Dual counter-rotating crystalline origin arcs & axis lens-flare (unified on H+V cross combos)
      if (!isCrossSecondary) {
        const partnerVIdx = crossPrimary.get(li);
        const partnerV = partnerVIdx !== undefined ? vfx.lasers[partnerVIdx] : undefined;
        const partnerTint = partnerV?.candyColor && palette[partnerV.candyColor];
        const partnerCol = partnerTint?.glow ?? partnerV?.color ?? beam.lightColor;

        if (bs.ringAlpha > 0.02) {
          const rOuter = sCell * (0.3 + bs.ringProgress * 0.58);
          const spin = bs.ringProgress * 1.45;
          const arcCount = partnerV ? 4 : 2;
          const arcSpan = ((Math.PI * 2) / arcCount) * 0.5;
          ctx.globalCompositeOperation = 'source-over';
          // Feathered translucent launch bloom aura replacing harsh wire circle
          const launchGlow = ctx.createRadialGradient(beam.x, beam.y, rOuter * 0.12, beam.x, beam.y, rOuter * 1.08);
          launchGlow.addColorStop(0, hexWithAlpha('#ffffff', bs.ringAlpha * 0.42));
          launchGlow.addColorStop(0.5, hexWithAlpha(beam.color, bs.ringAlpha * 0.24));
          launchGlow.addColorStop(1, hexWithAlpha(beam.mainColor, 0));
          ctx.fillStyle = launchGlow;
          ctx.beginPath();
          ctx.arc(beam.x, beam.y, rOuter * 1.08, 0, Math.PI * 2);
          ctx.fill();

          // Soft petal-tapered dual-hue crescent arcs + radial diamond ignition ticks
          ctx.lineCap = 'round';
          for (let ai = 0; ai < arcCount; ai++) {
            const a0 = spin + (Math.PI * 2 * ai) / arcCount;
            const arcCol = ai % 2 === 0 ? beam.color : partnerCol;
            ctx.strokeStyle = hexWithAlpha(arcCol, bs.ringAlpha * 0.72);
            ctx.lineWidth = Math.max(2.2, sCell * 0.064 * (1 - bs.ringProgress * 0.58));
            ctx.beginPath();
            ctx.arc(beam.x, beam.y, rOuter, a0, a0 + arcSpan);
            ctx.stroke();

            ctx.strokeStyle = hexWithAlpha('#ffffff', bs.ringAlpha * 0.88);
            ctx.lineWidth = Math.max(0.85, sCell * 0.018 * (1 - bs.ringProgress * 0.58));
            ctx.stroke();
          }

          // Quick radial diamond glint ticks snapping outward at ignition
          if (u < 0.26) {
            const tickT = clamp(u / 0.26, 0, 1);
            const tickR = sCell * (0.36 + tickT * 0.46);
            const tickAlpha = (1 - tickT) * bs.ringAlpha;
            for (const diag of [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.75, -Math.PI * 0.25]) {
              ctx.save();
              ctx.translate(beam.x + Math.cos(diag) * tickR, beam.y + Math.sin(diag) * tickR);
              ctx.rotate(diag);
              ctx.globalAlpha = tickAlpha * 0.92;
              drawDiamondShard(ctx, sCell * 0.095 * (1 - tickT * 0.4), 1.65, beam.color, '#ffffff');
              ctx.restore();
            }
            ctx.globalAlpha = 1;
          }
        }

        const originFlare = computeStripedOriginFlareSpec(u, sCell);
        if (originFlare.alpha > 0.04) {
          const axes = partnerV ? [0, Math.PI * 0.5] : [beam.orientation === 'v' ? Math.PI * 0.5 : 0];
          for (let ai = 0; ai < axes.length; ai++) {
            const fCol = ai === 0 ? beam.color : partnerCol;
            ctx.save();
            ctx.translate(beam.x, beam.y);
            ctx.rotate(axes[ai]);
            ctx.globalCompositeOperation = 'lighter';
            const fGrad = ctx.createLinearGradient(-originFlare.axisHalfLen, 0, originFlare.axisHalfLen, 0);
            fGrad.addColorStop(0, hexWithAlpha(fCol, 0));
            fGrad.addColorStop(0.5, hexWithAlpha(fCol, originFlare.alpha * fade * 0.78));
            fGrad.addColorStop(1, hexWithAlpha(fCol, 0));
            ctx.beginPath();
            ctx.moveTo(-originFlare.axisHalfLen, 0);
            ctx.quadraticCurveTo(0, -originFlare.perpHalfWidth * 1.15, originFlare.axisHalfLen, 0);
            ctx.quadraticCurveTo(0, originFlare.perpHalfWidth * 1.15, -originFlare.axisHalfLen, 0);
            ctx.closePath();
            ctx.fillStyle = fGrad;
            ctx.fill();
            ctx.restore();
          }
        }
      }

      ctx.restore();
    }

    // 1b. Hero Behind-Items Pass: Luminous Braided Sugar-Silk Helix, Sonic Rings, Tile-Slice Glints & Twin Comet Heads
    const deferredCrests: Array<() => void> = [];
    for (let li = 0; li < vfx.lasers.length; li++) {
    const laser = vfx.lasers[li];
    if (laser.life < 0) continue;
    const u = clamp(laser.life / laser.maxLife, 0, 1);
    if (u >= 0.88) continue;
    const env = computeBeamSurgeEnvelope(u);
    const pd = computeStripedPinchDissolve(u);
    const proj = computeStripedProjectileState(u);
    const fgFade = clamp(env.coreAlpha * Math.pow(1 - u / 0.88, 0.72), 0, 1);
    if (fgFade <= 0.03) continue;

    const x = originX + (laser.col + 0.5) * cellSize;
    const y = originY + (laser.row + 0.5) * cellSize;
    const tint = laser.candyColor && palette[laser.candyColor];
    const candyMain = tint?.main ?? laser.color;
    const candyGlow = tint?.glow ?? laser.color;
    const candyLight = tint?.light ?? '#ffffff';
    const candyDark = tint?.dark ?? shadeHex(candyMain, 0.52);
    const totalAxisCells = laser.orientation === 'h' ? metrics.cols : metrics.rows;
    const span = computeStripedActiveSpanBounds(
      laser.minIdx ?? 0,
      laser.maxIdx ?? totalAxisCells - 1,
      totalAxisCells,
      laser.orientation === 'h' ? originX : originY,
      cellSize,
    );
    const startX = laser.orientation === 'h' ? span.startPx : originX + Math.min(3, cellSize * 0.05);
    const endX = laser.orientation === 'h' ? span.endPx : originX + boardWidth - Math.min(3, cellSize * 0.05);
    const startY = laser.orientation === 'v' ? span.startPx : originY + Math.min(3, cellSize * 0.05);
    const endY = laser.orientation === 'v' ? span.endPx : originY + boardHeight - Math.min(3, cellSize * 0.05);
    const arms = computeMagicWandStripedArms(
      x,
      y,
      startX,
      endX,
      startY,
      endY,
      laser.orientation,
      proj.progress,
      laser.seed,
      laser.candyColor,
    );
    const ux = laser.orientation === 'h' ? 1 : 0;
    const uy = laser.orientation === 'h' ? 0 : 1;
    const px = -uy;
    const py = ux;
    const sCell = cellSize;
    const timeSec = vfx.time;
    const isCrossSecondary = crossSecondary.has(li);
    const partnerVIdx = crossPrimary.get(li);
    const partnerV = partnerVIdx !== undefined ? vfx.lasers[partnerVIdx] : undefined;
    const partnerTint = partnerV?.candyColor && palette[partnerV.candyColor];
    const partnerGlow = partnerTint?.glow ?? partnerV?.color ?? candyLight;
    const partnerMain = partnerTint?.main ?? partnerGlow;
    const axisAngle = laser.orientation === 'h' ? 0 : Math.PI * 0.5;

    const rebound = computeStripedEdgeRebound(u, proj.progress, sCell);
    const crossPrism = partnerV ? computeStripedCrossPrism(u, sCell) : null;

    ctx.save();
    for (const arm of arms) {
      if (!arm.active) continue;

      // 1b) Sleek translucent luminous sugar-light lance core (unmistakable candy color, never bulky)
      const ignitionPunch = u < 0.14 ? 0.85 + (u / 0.14) * 0.25 : 1;
      const coreHalf = Math.max(2.2, sCell * 0.165 * ignitionPunch * Math.max(0.2, pd.corridorPinch));
      const coreTipHalf = Math.max(1.2, coreHalf * 0.48);

      ctx.globalCompositeOperation = 'source-over';
      const coreGrad = ctx.createLinearGradient(
        x - px * coreHalf * 1.24,
        y - py * coreHalf * 1.24,
        x + px * coreHalf * 1.24,
        y + py * coreHalf * 1.24,
      );
      coreGrad.addColorStop(0, hexWithAlpha(candyMain, 0));
      coreGrad.addColorStop(0.18, hexWithAlpha(candyMain, fgFade * 0.72));
      coreGrad.addColorStop(0.38, hexWithAlpha(candyGlow, fgFade * 0.86));
      coreGrad.addColorStop(0.5, hexWithAlpha('#ffffff', fgFade * 0.96));
      coreGrad.addColorStop(0.62, hexWithAlpha(candyGlow, fgFade * 0.86));
      coreGrad.addColorStop(0.82, hexWithAlpha(candyMain, fgFade * 0.72));
      coreGrad.addColorStop(1, hexWithAlpha(candyMain, 0));
      ctx.fillStyle = coreGrad;
      traceTaperedBeamHalf(ctx, arm.startX, arm.startY, arm.tipX, arm.tipY, px, py, coreHalf * 1.24, coreTipHalf * 1.15);
      ctx.fill();

      // Razor-crisp incandescent center light thread
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(arm.startX, arm.startY);
      ctx.lineTo(arm.tipX, arm.tipY);
      ctx.strokeStyle = hexWithAlpha('#ffffff', fgFade * 0.98);
      ctx.lineWidth = Math.max(1.3, sCell * 0.038 * Math.max(0.28, pd.corePinch));
      ctx.lineCap = 'round';
      ctx.stroke();

      // 2) Braided dual-helix sugar-silk ribbons + orbiting pearl motes & aerodynamic slipstream chevrons
      if (vfx.particleLevel !== 'off') {
        const isFull = vfx.particleLevel === 'full';
        const dxArm = ux * arm.dir;
        const dyArm = uy * arm.dir;
        const heading = Math.atan2(dyArm, dxArm);

        // 2a) Dual counter-phased braided sugar-silk ribbons weaving around the lance core
        const helix = computeStripedHelixMotifs(arm.length, sCell, u, timeSec, arm.seed, isFull ? 4 : 2);
        for (let si = 0; si < 2; si++) {
          const pts = helix.strands[si];
          if (pts.length < 3) continue;
          const strandColor = si === 0 ? candyGlow : candyLight;
          const baseWidth = Math.max(1.4, sCell * (si === 0 ? 0.068 : 0.048) * Math.max(0.28, pd.corridorPinch));
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          for (let i = 0; i < pts.length; i++) {
            const wx = arm.startX + dxArm * pts[i].distPx + px * pts[i].offsetPx;
            const wy = arm.startY + dyArm * pts[i].distPx + py * pts[i].offsetPx;
            if (i === 0) ctx.moveTo(wx, wy);
            else {
              const prev = pts[i - 1];
              const pwx = arm.startX + dxArm * prev.distPx + px * prev.offsetPx;
              const pwy = arm.startY + dyArm * prev.distPx + py * prev.offsetPx;
              ctx.quadraticCurveTo(pwx, pwy, (pwx + wx) * 0.5, (pwy + wy) * 0.5);
            }
          }
          const lastPt = pts[pts.length - 1];
          ctx.lineTo(arm.startX + dxArm * lastPt.distPx + px * lastPt.offsetPx, arm.startY + dyArm * lastPt.distPx + py * lastPt.offsetPx);
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = hexWithAlpha(si === 0 ? candyMain : strandColor, fgFade * (si === 0 ? 0.62 : 0.44));
          ctx.lineWidth = baseWidth;
          ctx.stroke();

          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = hexWithAlpha('#ffffff', fgFade * (si === 0 ? 0.78 : 0.58));
          ctx.lineWidth = Math.max(0.8, baseWidth * 0.34);
          ctx.stroke();
          ctx.restore();
        }

        // 2b) Luminous trailing pearl/candy motes riding along the braided helix crests
        if (helix.motes.length > 0) {
          ctx.save();
          for (const m of helix.motes) {
            const mx = arm.startX + dxArm * m.distPx + px * m.offsetPx;
            const my = arm.startY + dyArm * m.distPx + py * m.offsetPx;
            const mCol = m.strand === 0 ? candyGlow : candyLight;
            const mAlpha = fgFade * m.alpha;
            if (mAlpha <= 0.03) continue;
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = mAlpha * 0.72;
            drawSkyTrail(ctx, mx, my, heading + m.tangentAngle, sCell * 0.32, m.radius * 0.88, mCol, candyLight);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = mAlpha * 0.96;
            drawSkyMote(ctx, mx, my, m.radius * 1.85, mCol, '#ffffff');
          }
          ctx.restore();
        }

        // 2c) Staggered V-chevron slipstream glints racing cleanly behind the comet head
        const chevrons = computeStripedSlipstreamChevrons(arm.length, sCell, u, timeSec, arm.seed, isFull ? 3 : 2);
        if (chevrons.length > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          for (const ch of chevrons) {
            const cx = arm.startX + dxArm * ch.distPx;
            const cy = arm.startY + dyArm * ch.distPx;
            drawSlipstreamChevron(
              ctx, cx, cy, dxArm, dyArm, px, py,
              ch.halfSpan, ch.sweep, ch.thickness,
              ch.isBright ? candyLight : candyGlow,
              fgFade * ch.alpha * (ch.isBright ? 0.78 : 0.56),
            );
            if (ch.isBright) {
              drawSlipstreamChevron(
                ctx, cx, cy, dxArm, dyArm, px, py,
                ch.halfSpan * 0.88, ch.sweep * 0.9, Math.max(0.8, ch.thickness * 0.45),
                '#ffffff',
                fgFade * ch.alpha * 0.82,
              );
            }
          }
          ctx.restore();
        }
      }

      // 3b) Synchronized board-edge impact prism bloom, inward sonic crescent & fanned ricochet splash
      if (rebound.active) {
        ctx.save();
        const wallX = arm.tipX;
        const wallY = arm.tipY;
        const halfWall = rebound.wallFlareHalfSpan;

        // Glowing perpendicular impact ribbon kissing the board boundary
        if (rebound.flashAlpha > 0.03 && halfWall > 2) {
          ctx.globalCompositeOperation = 'lighter';
          const wallGrad = ctx.createLinearGradient(
            wallX - px * halfWall,
            wallY - py * halfWall,
            wallX + px * halfWall,
            wallY + py * halfWall,
          );
          wallGrad.addColorStop(0, hexWithAlpha(candyGlow, 0));
          wallGrad.addColorStop(0.28, hexWithAlpha(candyGlow, rebound.flashAlpha * 0.8));
          wallGrad.addColorStop(0.5, hexWithAlpha('#ffffff', rebound.flashAlpha * 0.98));
          wallGrad.addColorStop(0.72, hexWithAlpha(candyGlow, rebound.flashAlpha * 0.8));
          wallGrad.addColorStop(1, hexWithAlpha(candyGlow, 0));

          const wallThick = Math.max(2.6, sCell * 0.115 * rebound.flashAlpha);
          ctx.beginPath();
          ctx.moveTo(wallX - px * halfWall, wallY - py * halfWall);
          ctx.quadraticCurveTo(
            wallX - ux * arm.dir * wallThick,
            wallY - uy * arm.dir * wallThick,
            wallX + px * halfWall,
            wallY + py * halfWall,
          );
          ctx.quadraticCurveTo(
            wallX + ux * arm.dir * wallThick * 0.45,
            wallY + uy * arm.dir * wallThick * 0.45,
            wallX - px * halfWall,
            wallY - py * halfWall,
          );
          ctx.closePath();
          ctx.fillStyle = wallGrad;
          ctx.fill();

          // Soft radial sugar-splash bloom + inward curved shock arc on the impact wall
          ctx.globalCompositeOperation = 'source-over';
          const splashR = rebound.prismRadius * (1.28 + rebound.reboundProgress * 0.62);
          const splashGrad = ctx.createRadialGradient(wallX, wallY, splashR * 0.08, wallX, wallY, splashR);
          splashGrad.addColorStop(0, hexWithAlpha('#ffffff', rebound.flashAlpha * 0.72));
          splashGrad.addColorStop(0.36, hexWithAlpha(candyGlow, rebound.flashAlpha * 0.46));
          splashGrad.addColorStop(0.75, hexWithAlpha(candyMain, rebound.flashAlpha * 0.16));
          splashGrad.addColorStop(1, hexWithAlpha(candyMain, 0));
          ctx.fillStyle = splashGrad;
          ctx.beginPath();
          ctx.arc(wallX, wallY, splashR, 0, Math.PI * 2);
          ctx.fill();

          // Faceted 8-point prism starburst right on the impact wall with luminous rim
          ctx.save();
          ctx.translate(wallX, wallY);
          ctx.rotate(rebound.reboundProgress * 0.85);
          ctx.globalAlpha = rebound.flashAlpha * 0.96;
          drawFacetedPrismStar(ctx, rebound.prismRadius * 1.18, candyGlow, '#ffffff', candyMain);
          ctx.restore();
        }

        // Inward-bouncing parabolic sonic crescent returning down the lane
        if (rebound.reboundAlpha > 0.04) {
          const rx = wallX - ux * arm.dir * rebound.reboundOffsetPx;
          const ry = wallY - uy * arm.dir * rebound.reboundOffsetPx;
          const arcHalf = sCell * (0.36 + rebound.reboundProgress * 0.18);
          const bow = sCell * 0.2;
          ctx.lineCap = 'round';
          ctx.globalCompositeOperation = 'source-over';
          ctx.beginPath();
          ctx.moveTo(rx + px * arcHalf + ux * arm.dir * bow, ry + py * arcHalf + uy * arm.dir * bow);
          ctx.quadraticCurveTo(rx - ux * arm.dir * bow * 0.55, ry - uy * arm.dir * bow * 0.55, rx - px * arcHalf + ux * arm.dir * bow, ry - py * arcHalf + uy * arm.dir * bow);
          ctx.strokeStyle = hexWithAlpha(candyMain, rebound.reboundAlpha * 0.72);
          ctx.lineWidth = Math.max(2.0, sCell * 0.056 * (1 - rebound.reboundProgress * 0.45));
          ctx.stroke();

          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = hexWithAlpha('#ffffff', rebound.reboundAlpha * 0.94);
          ctx.lineWidth = Math.max(0.95, sCell * 0.024 * (1 - rebound.reboundProgress * 0.45));
          ctx.stroke();
        }

        // Fanned ricochet droplets & faceted diamond micro-shards rebounding off the board wall
        if (vfx.particleLevel !== 'off') {
          const arcParticles = computeStripedImpactArcs(
            u, proj.progress, sCell, arm.seed, vfx.particleLevel === 'full' ? 5 : 3,
          );
          if (arcParticles.length > 0) {
            const inwardHeading = Math.atan2(-uy * arm.dir, -ux * arm.dir);
            for (const ap of arcParticles) {
              const apX = wallX - ux * arm.dir * ap.inwardPx + px * ap.lateralPx * 1.16;
              const apY = wallY - uy * arm.dir * ap.inwardPx + py * ap.lateralPx * 1.16;
              const apAngle = inwardHeading + (ux * arm.dir === 0 ? -ap.angle : ap.angle);
              ctx.globalCompositeOperation = 'source-over';
              ctx.globalAlpha = ap.alpha * 0.82;
              drawSkyTrail(ctx, apX, apY, apAngle, ap.trailLen * 1.12, ap.radius * 0.88, candyMain, candyLight);
              if (ap.kind === 'shard') {
                ctx.save();
                ctx.translate(apX, apY);
                ctx.rotate(apAngle);
                ctx.globalAlpha = ap.alpha * 0.96;
                drawDiamondShard(ctx, ap.radius * 1.32, 1.52, candyGlow, '#ffffff', candyMain);
                ctx.restore();
              } else {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = ap.alpha * 0.96;
                drawSkyMote(ctx, apX, apY, ap.radius * 1.9, candyGlow, '#ffffff');
              }
            }
            ctx.globalAlpha = 1;
          }
        }
        ctx.restore();
      }

      // 3c) Pinch-dissolve frosted sugar crystals with soft glow halos twinkling as the lance vanishes
      if (pd.snapPhase > 0.05) {
        const beads = computeStripedDissolveBeads(
          arm.startX,
          arm.startY,
          arm.tipX,
          arm.tipY,
          sCell,
          pd.snapPhase,
          arm.seed,
          vfx.particleLevel === 'full' ? 5 : 3,
        );
        if (beads.length > 0) {
          ctx.save();
          for (let bi = 0; bi < beads.length; bi++) {
            const b = beads[bi];
            // Soft luminous halo behind each crystal bead (no harsh sticker rings)
            ctx.globalCompositeOperation = 'source-over';
            const haloR = b.radius * (1.75 + pd.snapPhase * 0.65);
            const halo = ctx.createRadialGradient(b.x, b.y, b.radius * 0.1, b.x, b.y, haloR);
            halo.addColorStop(0, hexWithAlpha(candyLight, b.alpha * 0.56));
            halo.addColorStop(0.45, hexWithAlpha(candyGlow, b.alpha * 0.28));
            halo.addColorStop(1, hexWithAlpha(candyMain, 0));
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(b.x, b.y, haloR, 0, Math.PI * 2);
            ctx.fill();

            if (bi % 2 === 0) {
              ctx.save();
              ctx.translate(b.x, b.y);
              ctx.rotate(b.rotation);
              ctx.globalAlpha = b.alpha * 0.94;
              drawDiamondShard(
                ctx,
                b.radius * 1.24,
                1.5,
                b.isBright ? candyMain : candyGlow,
                b.isBright ? '#ffffff' : candyLight,
                candyMain,
              );
              ctx.restore();
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = b.alpha * 0.72;
              drawSkyMote(ctx, b.x, b.y, b.radius * 0.95, candyGlow, '#ffffff');
            } else {
              ctx.globalAlpha = b.alpha * 0.92;
              drawSkyMote(ctx, b.x, b.y, b.radius * 1.7, candyGlow, '#ffffff');
            }
          }
          ctx.restore();
        }
      }
    }

    // 4) Sequential per-tile crystalline light-slash glints right as the twin comets carve through each candy
    const originAxisIdx = laser.orientation === 'h' ? laser.col : laser.row;
    const sliceFlashes = computeStripedSliceFlashes(
      originAxisIdx,
      totalAxisCells,
      span.minIdx,
      span.maxIdx,
      proj.progress,
      u,
    );
    for (const sf of sliceFlashes) {
      const sx = laser.orientation === 'h' ? originX + (sf.cellIndex + 0.5) * sCell : x;
      const sy = laser.orientation === 'h' ? y : originY + (sf.cellIndex + 0.5) * sCell;
      const cutHalf = sCell * sf.cutHalfRatio;
      const sliceThick = Math.max(1.9, sCell * 0.064 * sf.alpha);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(px * cutHalf, py * cutHalf);
      ctx.quadraticCurveTo(ux * sf.dir * sliceThick * 1.45, uy * sf.dir * sliceThick * 1.45, -px * cutHalf, -py * cutHalf);
      ctx.quadraticCurveTo(-ux * sf.dir * sliceThick * 0.72, -uy * sf.dir * sliceThick * 0.72, px * cutHalf, py * cutHalf);
      ctx.closePath();
      ctx.fillStyle = hexWithAlpha(candyLight, sf.alpha * 0.88);
      ctx.fill();

      // Needle diamond heart + twin split droplets ejecting off the cut line
      ctx.save();
      ctx.rotate(axisAngle + Math.PI * 0.5);
      ctx.globalAlpha = sf.alpha * 0.98;
      drawDiamondShard(ctx, sCell * 0.22 * sf.alpha, 1.55, candyGlow, '#ffffff');
      ctx.restore();
      const splitOffset = cutHalf * (0.45 + (1 - sf.alpha) * 0.45);
      for (const side of [-1, 1]) {
        ctx.globalAlpha = sf.alpha * 0.82;
        drawSkyMote(ctx, px * side * splitOffset, py * side * splitOffset, sCell * 0.11 * sf.alpha, candyLight, '#ffffff');
      }
      ctx.restore();
    }

    // 5) Twin Luminous Supersonic Sugar-Comet Heads slicing cleanly across the row/column
    if (proj.visible) {
      for (const arm of arms) {
        if (!arm.active) continue;
        drawStripedCometHead(
          ctx,
          arm.tipX,
          arm.tipY,
          ux * arm.dir,
          uy * arm.dir,
          sCell,
          proj.headScale,
          proj.headAlpha,
          proj.bowShockAlpha,
          candyMain,
          candyGlow,
          candyLight,
          candyDark,
        );
      }
    }

    // 6) Unified Crystalline Starburst Origin Crest (deferred until after all beams so H+V jewel stays on top)
    if (!isCrossSecondary && u < 0.58) {
      const crestFade = u < 0.5 ? Math.pow(1 - u / 0.5, 1.2) : 0;
      const crestScale = 1 + proj.originRecoil * 0.3;
      const axes = partnerV ? [0, Math.PI * 0.5] : [axisAngle];
      deferredCrests.push(() => {
      ctx.save();
      ctx.translate(x, y);

      if (crestFade > 0.02) {
        for (let ai = 0; ai < axes.length; ai++) {
          const bladeCol = ai === 0 ? candyGlow : partnerGlow;
          const bladeMain = ai === 0 ? candyMain : partnerMain;
          const bladeLen = sCell * (partnerV ? 0.68 : 0.58) * crestScale;
          const bladeW = sCell * 0.14 * crestScale;
          ctx.save();
          ctx.rotate(axes[ai]);
          ctx.globalCompositeOperation = 'source-over';
          const bGrad = ctx.createLinearGradient(-bladeLen, 0, bladeLen, 0);
          bGrad.addColorStop(0, hexWithAlpha(bladeMain, 0));
          bGrad.addColorStop(0.26, hexWithAlpha(bladeCol, crestFade * 0.88));
          bGrad.addColorStop(0.5, hexWithAlpha('#ffffff', crestFade * 0.98));
          bGrad.addColorStop(0.74, hexWithAlpha(bladeCol, crestFade * 0.88));
          bGrad.addColorStop(1, hexWithAlpha(bladeMain, 0));
          ctx.beginPath();
          ctx.moveTo(-bladeLen, 0);
          ctx.quadraticCurveTo(0, -bladeW, bladeLen, 0);
          ctx.quadraticCurveTo(0, bladeW, -bladeLen, 0);
          ctx.closePath();
          ctx.fillStyle = bGrad;
          ctx.fill();
          ctx.restore();
        }
      }

      // Regal faceted octagonal diamond jewel prism + counter-rotating woven ring for Striped+Striped cross combos
      if (crossPrism && crossPrism.active) {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        const dr = crossPrism.diamondRadius;

        // Counter-rotating dual-hue crown ring framing the cross prism
        ctx.lineCap = 'round';
        for (let ai = 0; ai < 4; ai++) {
          const baseAng = -crossPrism.rotation * 0.9 + (ai * Math.PI) / 2;
          ctx.strokeStyle = hexWithAlpha(ai % 2 === 0 ? candyMain : partnerMain, crossPrism.alpha * 0.84);
          ctx.lineWidth = Math.max(2.0, sCell * 0.048);
          ctx.beginPath();
          ctx.arc(0, 0, crossPrism.ringRadius * 0.84, baseAng, baseAng + Math.PI * 0.28);
          ctx.stroke();

          ctx.strokeStyle = hexWithAlpha('#ffffff', crossPrism.alpha * 0.88);
          ctx.lineWidth = Math.max(0.85, sCell * 0.017);
          ctx.stroke();
        }

        // Faceted dual-color octagonal jewel body
        ctx.save();
        ctx.rotate(crossPrism.rotation * 0.5);
        const octGrad = ctx.createRadialGradient(0, 0, dr * 0.1, 0, 0, dr);
        octGrad.addColorStop(0, hexWithAlpha('#ffffff', crossPrism.alpha * 0.98));
        octGrad.addColorStop(0.42, hexWithAlpha(candyGlow, crossPrism.alpha * 0.88));
        octGrad.addColorStop(0.82, hexWithAlpha(partnerGlow, crossPrism.alpha * 0.72));
        octGrad.addColorStop(1, hexWithAlpha(candyMain, 0));
        ctx.beginPath();
        for (let vi = 0; vi < 8; vi++) {
          const ang = (vi * Math.PI) / 4;
          const rad = vi % 2 === 0 ? dr : dr * 0.72;
          const vx = Math.cos(ang) * rad;
          const vy = Math.sin(ang) * rad;
          if (vi === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fillStyle = octGrad;
        ctx.fill();
        ctx.strokeStyle = hexWithAlpha('#ffffff', crossPrism.alpha * 0.92);
        ctx.lineWidth = Math.max(1.2, sCell * 0.028);
        ctx.stroke();
        ctx.restore();

        // Diagonal cross-prism sparkle lances (45° & 135°) & flying facet diamond shards
        ctx.globalCompositeOperation = 'source-over';
        for (const diagAng of [Math.PI * 0.25, -Math.PI * 0.25]) {
          ctx.save();
          ctx.rotate(diagAng + crossPrism.rotation * 0.22);
          const dLen = crossPrism.diagonalSpikeLen;
          const dW = Math.max(1.8, sCell * 0.055 * crossPrism.alpha);
          ctx.beginPath();
          ctx.moveTo(-dLen, 0);
          ctx.quadraticCurveTo(0, -dW, dLen, 0);
          ctx.quadraticCurveTo(0, dW, -dLen, 0);
          ctx.closePath();
          ctx.fillStyle = hexWithAlpha('#ffffff', crossPrism.alpha * 0.88);
          ctx.fill();
          for (const dir of [-1, 1]) {
            ctx.save();
            ctx.translate(dir * crossPrism.ringRadius * 0.92, 0);
            ctx.globalAlpha = crossPrism.alpha * 0.94;
            drawDiamondShard(
              ctx, sCell * 0.1 * crossPrism.alpha, 1.5,
              dir > 0 ? candyGlow : partnerGlow, '#ffffff',
              dir > 0 ? candyMain : partnerMain,
            );
            ctx.restore();
          }
          ctx.restore();
        }
        ctx.restore();
      }

      if (crestFade > 0.02) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.rotate(u * 0.95);
        ctx.globalAlpha = crestFade * 0.98;
        drawFacetedPrismStar(ctx, sCell * (partnerV ? 0.52 : 0.39) * crestScale, candyGlow, '#ffffff', candyMain);
        if (partnerV) {
          ctx.rotate(Math.PI / 8);
          ctx.globalAlpha = crestFade * 0.92;
          drawFacetedPrismStar(ctx, sCell * 0.34 * crestScale, partnerGlow, '#ffffff', partnerMain);
        }
      }
      ctx.restore();
      });
    }
    ctx.restore();
  }
  for (const drawCrest of deferredCrests) drawCrest();
  }

  // 1c. Sparks spray back from the edge a striped comet strikes, out through the gaps between candies
  if (layer !== 'overlay' && vfx.particleLevel !== 'off' && !vfx.reducedMotion) {
    const sparks = vfx.particleLevel === 'full' ? 6 : 3;
    for (const laser of vfx.lasers) {
      const left = 1 - (laser.life / laser.maxLife - STRIPED_COMET_ARRIVAL_U) / 0.42;
      if (left <= 0 || left > 1) continue;
      const isH = laser.orientation === 'h';
      const tint = laser.candyColor && palette[laser.candyColor];
      const cells = isH ? metrics.cols : metrics.rows;
      const span = computeStripedActiveSpanBounds(
        laser.minIdx ?? 0, laser.maxIdx ?? cells - 1, cells, isH ? originX : originY, cellSize,
      );
      const across = isH ? originY + (laser.row + 0.5) * cellSize : originX + (laser.col + 0.5) * cellSize;
      for (const [wall, inward] of [[span.startPx, 0], [span.endPx, Math.PI]] as const) {
        drawSkyImpact(ctx, isH ? wall : across, isH ? across : wall, inward + (isH ? 0 : Math.PI / 2),
          cellSize * 0.95, left, sparks, tint?.glow ?? laser.color, tint?.light ?? '#ffffff');
      }
    }
  }

  if (layer === 'striped') return;

  // 2. Branched Fractal Electric Lightning Bolts (Magic Wand & Color Bomb unified prismatic rainbow style)
  for (const bolt of vfx.lightnings) {
    if (bolt.life < 0 || bolt.life >= bolt.maxLife) continue;
    const tint = bolt.color && palette[bolt.color];
    const sx = originX + (bolt.fromCol + 0.5) * cellSize;
    const sy = originY + (bolt.fromRow + 0.5) * cellSize;
    const widthScale = clamp(cellSize / 56, 0.75, 1.4);
    const isColorBombBolt = bolt.source === 'color-bomb';
    const boltThickness = clamp(Number.isFinite(bolt.thicknessScale) ? bolt.thicknessScale! : 1, 0.25, 2) * BOARD_BOLT_SIZE;
    const nowMs = vfx.time * 1000;
    const timeSec = vfx.time;
    const animateSparks = !vfx.reducedMotion && vfx.particleLevel !== 'off';
    const overallU = clamp(bolt.life / Math.max(0.001, bolt.maxLife), 0, 1);

    const arrivedMask: boolean[] = new Array(bolt.targets.length).fill(false);
    const targetCenters: Array<{ x: number; y: number }> = new Array(bolt.targets.length);

    for (let ti = 0; ti < bolt.targets.length; ti++) {
      const target = bolt.targets[ti];
      const tx = originX + (target.col + 0.5) * cellSize;
      const ty = originY + (target.row + 0.5) * cellSize;
      targetCenters[ti] = { x: tx, y: ty };

      const dx = target.col - bolt.fromCol;
      const dy = target.row - bolt.fromRow;
      const distance = Math.hypot(dx, dy);
      if (distance === 0) continue;
      const { launch, reach, arrival, sinceHit } = lightningTravel(bolt.life, bolt.flightDuration, distance, ti);
      if (reach <= 0) continue;

      const targetFlyDuration = Math.max(0.06, arrival - launch);
      const targetElapsed = Math.max(0, bolt.life - launch);
      const targetMaxLife = Math.max(targetFlyDuration + 0.05, bolt.maxLife - launch);
      const targetLife = Math.max(0, targetMaxLife - targetElapsed);
      if (targetLife <= 0) continue;

      // Color Bomb fires jagged multi-layer neon rainbow arcs; Magic Wand uses candy tint or rainbow fallback
      const boltColor = tint && ti % 3 !== 2 ? tint.glow : LIGHTNING_COLORS[ti % LIGHTNING_COLORS.length];
      const arrived = sinceHit >= 0;
      const accented = animateSparks && bolt.sparkTargets.has(ti);
      arrivedMask[ti] = arrived;
      const flight = clamp(targetElapsed / targetFlyDuration, 0, 1);
      const swell = 0.65 + 0.35 * (1 - Math.pow(1 - flight, 1.8));
      const boltNowMs = vfx.reducedMotion ? 0 : nowMs;

      const boltState: LightningBoltState = {
        points: [
          { x: sx, y: sy },
          { x: tx, y: ty },
        ],
        color: boltColor,
        rainbow: isColorBombBolt ? true : !tint,
        hueOffset: (bolt.hueOffset ?? 0) + ti * 52,
        seed: bolt.seed + ti * 13.7,
        flyDuration: targetFlyDuration,
        flyElapsed: targetElapsed,
        widthScale: widthScale * boltThickness * swell,
        delay: 0,
        swell: true,
        index: ti,
        needles: accented ? cellSize * 0.7 : 0,
        shakeScale: (vfx.reducedMotion ? 0.5 : LIGHTNING_SHAKE_SCALE) * BOARD_BOLT_SIZE,
        density: bolt.targets.length > 8 ? 0.82 : 1,
        impacted: arrived,
        getStart: null,
        getEnd: null,
        onImpact: null,
        life: targetLife,
        maxLife: targetMaxLife,
      };
      drawLightningBolt(ctx, boltState, boltNowMs);
      if (accented && arrived) {
        if (sinceHit < 0.22) drawNeedles(ctx, boltState, boltNowMs * 0.001);
        drawChargeOrbit(ctx, tx, ty, cellSize, sinceHit / Math.max(0.001, bolt.maxLife - arrival),
          Math.atan2(dy, dx), boltColor, vfx.particleLevel === 'full');
      }

      // Sparks kick back towards the bomb where the bolt lands
      const struck = sinceHit / 0.26;
      if (accented && struck >= 0 && struck < 1) {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        drawSkyImpact(ctx, tx, ty, Math.atan2(sy - ty, sx - tx), cellSize * 0.6, 1 - struck,
          vfx.particleLevel === 'full' && bolt.targets.length <= 14 ? 8 : 4, boltColor, tint?.light ?? '#ffffff');
        ctx.restore();
      }
    }

    // Secondary silky plasma arcs linking nearby struck targets (only on large 4+ target strikes so 3-bolt fans stay clean)
    const chainLinks =
      bolt.targets.length > 3
        ? computeColorBombChainLinks(
            bolt.targets,
            arrivedMask,
            vfx.particleLevel === 'full' ? 6 : 3,
            3.3,
          )
        : [];
    if (chainLinks.length > 0) {
      const chainFade = Math.pow(clamp(1 - overallU * 0.75, 0.15, 1), 0.7);
      for (let li = 0; li < chainLinks.length; li++) {
        const lk = chainLinks[li];
        const pA = targetCenters[lk.fromIdx];
        const pB = targetCenters[lk.toIdx];
        if (!pA || !pB) continue;
        const chainRadius = Math.max(18, Math.min(44, lk.distCells * cellSize * 0.24));
        const chainGeom = buildElectricBoltPath(
          pA.x,
          pA.y,
          pB.x,
          pB.y,
          timeSec * 1.2,
          chainRadius,
          bolt.seed + lk.seedOffset,
          0.86,
        );
        if (chainGeom.main.length >= 2) {
          const chainCol = LIGHTNING_COLORS[li % LIGHTNING_COLORS.length];
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          strokeElectricBolt(
            ctx,
            chainGeom.main,
            chainCol,
            colorWithAlpha(chainCol, 0.95),
            timeSec,
            Math.max(1.2, cellSize * 0.036) * widthScale * boltThickness,
            chainFade * 0.68,
            bolt.seed + li * 1.7,
          );
          ctx.restore();
        }
      }
    }

    // Origin convergence focal point: swirling prismatic vortex core for Color Bomb, compact mint pinpoint otherwise
    const originFade = Math.pow(clamp(1 - overallU * 0.6, 0.2, 1), 0.55);
    const originPulse = 0.92 + 0.08 * Math.sin(timeSec * 16);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.globalCompositeOperation = 'lighter';
    if (isColorBombBolt) {
      if (vfx.particleLevel !== 'off') {
        // The bomb pulls light in from around it, harder as the charge builds
        const pull = clamp(overallU * 5, 0, 1) * clamp((1 - overallU) * 8, 0, 1);
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = pull;
        const spin = vfx.reducedMotion ? 0 : timeSec;
        drawSkyVortex(ctx, 0, 0, cellSize * (0.95 + overallU * 0.4), spin);
        if (!vfx.reducedMotion) {
          drawSkyIntake(ctx, 0, 0, cellSize * (1.5 + overallU * 0.5), timeSec, RAINBOW_SPECTRUM,
            vfx.particleLevel === 'full' ? 18 : 9);
        }
        ctx.restore();
      }
      const originRadius = cellSize * 0.34 * originPulse;
      ctx.globalAlpha = originFade * 0.34;
      drawBlurredCircle(ctx, 0, 0, originRadius * 1.15, cellSize * 0.14, '#c084fc');
      ctx.globalAlpha = originFade * 0.52;
      drawBlurredCircle(ctx, 0, 0, originRadius * 0.58, cellSize * 0.08, '#5eead4');
      ctx.lineCap = 'round';
      for (let oi = 0; oi < 3; oi++) {
        const oa = timeSec * 5.2 + (oi * Math.PI * 2) / 3;
        ctx.strokeStyle = RAINBOW_SPECTRUM[(oi * 2) % RAINBOW_SPECTRUM.length];
        ctx.globalAlpha = originFade * 0.85;
        ctx.lineWidth = Math.max(1.8, cellSize * 0.042);
        ctx.beginPath();
        ctx.arc(0, 0, originRadius * 0.92, oa, oa + 0.95);
        ctx.stroke();

        const ia = -timeSec * 6.4 + (oi * Math.PI * 2) / 3 + 0.5;
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = originFade * 0.92;
        ctx.lineWidth = Math.max(1.1, cellSize * 0.022);
        ctx.beginPath();
        ctx.arc(0, 0, originRadius * 0.62, ia, ia + 0.72);
        ctx.stroke();
      }
      if (!vfx.reducedMotion) {
        const coreNeedles = computeElectricDischargeNeedles(
          0,
          0,
          Math.min(34, cellSize * 0.42 * originPulse),
          6,
          timeSec * 1.4,
          bolt.seed + 11.3,
        );
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#5eead4';
        ctx.lineWidth = Math.max(1.3, cellSize * 0.032);
        ctx.globalAlpha = originFade * 0.78;
        ctx.beginPath();
        for (let ni = 0; ni < coreNeedles.length; ni++) {
          const n = coreNeedles[ni];
          ctx.moveTo(n.p0.x, n.p0.y);
          ctx.lineTo(n.p1.x, n.p1.y);
          ctx.lineTo(n.p2.x, n.p2.y);
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(0.75, cellSize * 0.015);
        ctx.globalAlpha = originFade * 0.94;
        ctx.stroke();
      }
      ctx.rotate(timeSec * 4.8);
      ctx.globalAlpha = originFade * 0.96;
      drawCachedFourPointStar(ctx, cellSize * 0.24 * originPulse, '#fef08a');
      drawCachedFourPointStar(ctx, cellSize * 0.14 * originPulse, '#ffffff');
    } else {
      ctx.globalAlpha = originFade * 0.36;
      drawBlurredCircle(ctx, 0, 0, cellSize * 0.19 * originPulse, cellSize * 0.08, '#5eead4');
      ctx.globalAlpha = originFade * 0.62;
      drawBlurredCircle(ctx, 0, 0, cellSize * 0.095 * originPulse, cellSize * 0.045, '#ffffff');
    }
    ctx.restore();
  }

  // 3. Color Bomb Supernovas (Chromatic vortex charging collar + multi-tier prismatic detonation shockwave)
  for (const event of vfx.colorBombNovas) {
    if (event.life < 0) continue;
    const tint = event.color && palette[event.color];
    const nova = {
      ...event,
      rainbow: true,
      color: tint?.glow ?? '#06b6d4',
      mainColor: tint?.main ?? '#a855f7',
      lightColor: tint?.light ?? '#fef08a',
    };
    const u = clamp(nova.life / nova.maxLife, 0, 1);
    const easeOut = 1 - Math.pow(1 - u, 2.2);
    const fade = 1 - Math.pow(u, 1.35);
    if (fade <= 0.01) continue;
    const sCell = cellSize;
    const timeSec = vfx.time;

    ctx.save();

    if (nova.accompaniesStrike) {
      // A small whirlpool closes on each struck candy while a ring opens around it
      const spin = nova.x * 0.037 + nova.y * 0.053 + (vfx.reducedMotion ? 0 : timeSec);
      ctx.globalAlpha = Math.min(1, u * 9) * fade * 0.8;
      if (vfx.particleLevel !== 'off') drawSkyVortex(ctx, nova.x, nova.y, sCell * (0.78 - 0.34 * easeOut), spin);
      ctx.globalAlpha = fade * 0.9;
      drawSkyRing(ctx, nova.x, nova.y, sCell * (0.36 + 0.34 * easeOut), nova.color);
      ctx.restore();
      continue;
    }

    // vfx.ts supernova stack: dual counter-rotating fire wave, star-tipped spokes, staggered blast.
    // The fire wave alone carries the expanding edge: no giant shockwave ring around the bomb.
    const full = vfx.particleLevel === 'full';
    const roll = clamp(u / 0.78, 0, 1);
    const waveR = Math.min(nova.maxRadius, sCell * 3) * (0.2 + (1 - Math.pow(1 - roll, 2.4)) * 0.85);
    if (full) {
      ctx.globalAlpha = 0.92;
      drawSkyFireWave(ctx, nova.x, nova.y, waveR, 1 - roll, nova.color);
    }
    ctx.globalAlpha = 1;

    // Orbiting prismatic starburst glint ring (vivid in both pastel and dark themes)
    if (vfx.particleLevel !== 'off') {
      const glintCount = vfx.particleLevel === 'full' ? 12 : 6;
      const glints = computeSupernovaOrbitGlints(u, glintCount, nova.x * 0.03 + nova.y * 0.05);
      for (let gi = 0; gi < glints.length; gi++) {
        const g = glints[gi];
        if (g.alpha <= 0.03) continue;
        const r = Math.min(nova.maxRadius * 0.98, sCell * 2.45) * g.radiusRatio;
        const gx = nova.x + Math.cos(g.angle) * r;
        const gy = nova.y + Math.sin(g.angle) * r;
        const col = nova.rainbow
          ? gi % 3 === 0 ? nova.color : RAINBOW_SPECTRUM[gi % RAINBOW_SPECTRUM.length]
          : gi % 2 === 0 ? nova.color : nova.lightColor;
        const sz = sCell * 0.24 * g.scale;
        ctx.globalAlpha = g.alpha;
        drawSkyStar(ctx, gx, gy, sz * 1.4, g.spin, col);
      }
    }

    if (vfx.particleLevel !== 'off') {
      drawSkySpokes(ctx, nova.x, nova.y, Math.min(nova.maxRadius, sCell * 2.6), u, nova.x * 0.07 + nova.y * 0.11,
        full ? 12 : 8, nova.rainbow ? RAINBOW_SPECTRUM : [nova.color, nova.lightColor]);
    }

    // Incandescent energy core burst + staggered ripples, speed lines, lens flare & star flash
    const heart = Math.min(sCell * 1.75, nova.maxRadius * 0.72);
    ctx.globalAlpha = 0.96;
    drawSkyFireball(ctx, nova.x, nova.y, heart * 0.42, nova.x * 0.05 + u, clamp(1 - u / 0.65, 0, 1), nova.color);
    drawSkyBlast(ctx, nova.x, nova.y, heart, u, nova.color, nova.lightColor, true, full, full);

    // Kinetic counter-rotating chromatic dispersion arc crescents (zero giant full circle rings)
    if (vfx.particleLevel !== 'off') {
      const disp = computeChromaticDispersionRings(u);
      if (disp.alpha > 0.03) {
        const maxDispR = Math.min(nova.maxRadius * 0.96, sCell * 2.4);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (let ai = 0; ai < 3; ai++) {
          const baseA = disp.rotation + (ai * Math.PI * 2) / 3;
          ctx.strokeStyle = '#38bdf8';
          ctx.globalAlpha = disp.alpha * 0.76;
          ctx.lineWidth = Math.max(1.8, sCell * 0.056 * (1 - u * 0.55));
          ctx.beginPath();
          ctx.arc(nova.x, nova.y, maxDispR * disp.innerRatio, baseA, baseA + 1.05);
          ctx.stroke();

          const outerA = -disp.rotation * 1.15 + (ai * Math.PI * 2) / 3 + 0.45;
          ctx.strokeStyle = '#f472b6';
          ctx.globalAlpha = disp.alpha * 0.68;
          ctx.lineWidth = Math.max(1.4, sCell * 0.044 * (1 - u * 0.55));
          ctx.beginPath();
          ctx.arc(nova.x, nova.y, maxDispR * disp.outerRatio, outerA, outerA + 0.95);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Rainbow comets swirl outward on the shockwave, an inner set turning the other way
    if (vfx.particleLevel !== 'off') {
      const reach = Math.min(nova.maxRadius * 0.95, sCell * 2.55) * (0.18 + easeOut * 0.9);
      ctx.globalCompositeOperation = 'source-over';
      for (const [ratio, turn, count] of [[1, 1, full ? 12 : 6], [0.62, -1, full ? 6 : 0]] as const) {
        const r = reach * ratio;
        for (let i = 0; i < count; i++) {
          const a = turn * u * 2.6 + (Math.PI * 2 * i) / count + nova.x * 0.03;
          ctx.globalAlpha = Math.min(1, fade * 1.5) * (ratio === 1 ? 1 : 0.85);
          drawSkyTrail(
            ctx, nova.x + Math.cos(a) * r, nova.y + Math.sin(a) * r, a + turn * Math.PI * (0.5 - 0.14 * (1 - u)),
            r * (0.62 - u * 0.12), Math.min(sCell * 0.27, r * 0.12) * (1 - u * 0.4), RAINBOW_SPECTRUM[i % RAINBOW_SPECTRUM.length],
          );
        }
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  // 5. Match-Connection Electric Lightning Bolts linking every matched item
  for (const beam of vfx.matchBeams) {
    if (beam.points.length < 2) continue;
    const u = clamp(beam.life / beam.maxLife, 0, 1);
    const wave = computeMatchBeamWave(u);
    if (wave.alpha <= 0.01) continue;
    const sCell = cellSize;
    const timeSec = vfx.time;
    const baseSeed = ((beam.centerX * 0.17 + beam.centerY * 0.31) % 97) + (beam.isSpecialForge ? 13.7 : 3.1);
    // Flash in the candy's own colour, then clear the connection as the
    // syrup separates. The gathering sparks carry the rest of a forge.
    const linkAlpha = wave.alpha * clamp(1 - (beam.life - POP_RELEASE) / 0.09, 0, 1);
    const segments = linkAlpha > 0.01 ? buildMatchBoltSegments(beam.points, sCell) : [];
    const mainWidth = Math.max(2, sCell * 0.066 * wave.widthScale);
    const beamLight = colorWithAlpha(beam.color, 0.95);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let si = 0; si < segments.length; si++) {
      const seg = segments[si];
      const seed = baseSeed + si * 19.3;
      const bolt = buildElectricBoltPath(
        seg.ax, seg.ay, seg.bx, seg.by, timeSec, seg.length * 0.16, seed, 0.9,
      );
      strokeElectricBolt(ctx, bolt.main, beam.color, beamLight, timeSec, mainWidth, linkAlpha, seed);
      if (beam.isSpecialForge && vfx.particleLevel === 'full' && !vfx.reducedMotion) {
        for (const branch of bolt.branches) {
          strokeElectricBolt(ctx, branch, beam.color, beamLight, timeSec, mainWidth * 0.5, linkAlpha * 0.6, seed);
        }
      }
    }

    // Traveling high-voltage electric surge node racing along the connected bolt segments
    if (segments.length > 0 && !beam.isSpecialForge && !vfx.reducedMotion) {
      const segF = wave.wavePos * segments.length;
      const segIdx = Math.min(segments.length - 1, Math.floor(segF));
      const frac = segF - segIdx;
      const activeSeg = segments[segIdx];
      const sx = activeSeg.ax + (activeSeg.bx - activeSeg.ax) * frac;
      const sy = activeSeg.ay + (activeSeg.by - activeSeg.ay) * frac;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = linkAlpha * 0.96;
      drawHaloDotAt(ctx, sx, sy, sCell * 0.3, beam.color);
      drawHaloDotAt(ctx, sx, sy, sCell * 0.16, '#ffffff');
      const surgeR = sCell * 0.24;
      const surgeInner = surgeR * 0.26;
      const surgeSpin = timeSec * 7.5 + baseSeed;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      for (let vi = 0; vi < 8; vi++) {
        const vr = vi % 2 === 0 ? surgeR : surgeInner;
        const va = surgeSpin + (vi * Math.PI) / 4;
        const vx = sx + Math.cos(va) * vr;
        const vy = sy + Math.sin(va) * vr;
        if (vi === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Electric arc node flares & crisp mitered micro-discharge needles at every connected candy center
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'miter';
    ctx.miterLimit = 2.6;
    for (let ni = 0; ni < beam.points.length && linkAlpha > 0.01; ni++) {
      const p = beam.points[ni];
      ctx.globalAlpha = linkAlpha * 0.92;
      drawHaloDotAt(ctx, p.x, p.y, sCell * 0.24 * wave.widthScale, beam.color);
      drawHaloDotAt(ctx, p.x, p.y, sCell * 0.13 * wave.widthScale, '#ffffff');

      if (vfx.simplifiedParticles) continue;
      const needles = computeElectricDischargeNeedles(
        p.x,
        p.y,
        sCell * (beam.isSpecialForge ? 0.36 : 0.28),
        beam.isSpecialForge ? 4 : 3,
        timeSec * 1.15,
        baseSeed + ni * 5.7,
      );
      for (let ki = 0; ki < needles.length; ki++) {
        const nd = needles[ki];
        ctx.beginPath();
        ctx.moveTo(nd.p0.x, nd.p0.y);
        ctx.lineTo(nd.p1.x, nd.p1.y);
        ctx.lineTo(nd.p2.x, nd.p2.y);
        ctx.strokeStyle = beam.color;
        ctx.globalAlpha = linkAlpha * 0.78;
        ctx.lineWidth = Math.max(0.85, sCell * 0.034 * LIGHTNING_BOLT_THICKNESS_SCALE);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = linkAlpha * 0.94;
        ctx.lineWidth = Math.max(0.5, sCell * 0.015 * LIGHTNING_BOLT_THICKNESS_SCALE);
        ctx.stroke();
      }
    }
    ctx.restore();

    if (vfx.particleLevel !== 'off' && !vfx.reducedMotion && (!vfx.simplifiedParticles || beam.isSpecialForge)) {
      drawMatchSparks(ctx, beam, sCell, vfx.particleLevel === 'full');
    }
    if (beam.isSpecialForge) {
      // Crisp pastel-safe forge pulse with converging diamonds and snapping birth ring at SPECIAL_IMPLOSION_DURATION.
      const pulse = Math.max(0, 1 - Math.abs(beam.life - SPECIAL_IMPLOSION_DURATION) / 0.12);
      const implU = clamp(beam.life / Math.max(0.05, SPECIAL_IMPLOSION_DURATION), 0, 1);
      ctx.globalCompositeOperation = 'source-over';
      ctx.translate(beam.centerX, beam.centerY);

      if (implU < 1) {
        const gatherR = sCell * (0.92 * (1 - Math.pow(implU, 1.8)) + 0.14);
        ctx.globalAlpha = (0.35 + implU * 0.6) * wave.alpha;
        const outerSz = sCell * 0.16 * (0.7 + implU * 0.4);
        const innerSz = sCell * 0.1 * (0.7 + implU * 0.4);
        const traceDiamondAt = (cx: number, cy: number, r: number, rot: number) => {
          const waist = r * 0.28;
          ctx.beginPath();
          for (let vi = 0; vi < 8; vi++) {
            const rad = vi % 2 === 0 ? r : waist;
            const va = rot + (vi * Math.PI) / 4;
            const px = cx + Math.cos(va) * rad;
            const py = cy + Math.sin(va) * rad;
            if (vi === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        };
        for (let di = 0; di < 4; di++) {
          const ang = (Math.PI / 2) * di + implU * 1.6;
          const dx = Math.cos(ang) * gatherR;
          const dy = Math.sin(ang) * gatherR;
          ctx.fillStyle = beam.color;
          traceDiamondAt(dx, dy, outerSz, ang);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          traceDiamondAt(dx, dy, innerSz, ang);
          ctx.fill();
        }
      }

      if (pulse > 0.04) {
        ctx.strokeStyle = hexWithAlpha(beam.color, pulse * 0.86);
        ctx.lineWidth = Math.max(2, sCell * 0.072 * pulse);
        ctx.beginPath();
        ctx.arc(0, 0, sCell * (0.28 + (1 - pulse) * 0.56), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = hexWithAlpha('#ffffff', pulse * 0.94);
        ctx.lineWidth = Math.max(1.0, sCell * 0.03 * pulse);
        ctx.beginPath();
        ctx.arc(0, 0, sCell * (0.2 + (1 - pulse) * 0.4), 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.globalAlpha = wave.alpha * 0.48;
      drawBlurredCircle(ctx, 0, 0, sCell * 0.42, sCell * 0.18, beam.color);
      ctx.rotate(u * Math.PI * 1.55);
      ctx.globalAlpha = Math.max(0, pulse * 0.96);
      drawCachedFourPointStar(ctx, sCell * 0.62 * pulse, beam.color);
      drawCachedFourPointStar(ctx, sCell * 0.46 * pulse, '#ffffff');
      ctx.rotate(Math.PI / 4);
      drawCachedFourPointStar(ctx, sCell * 0.34 * pulse, beam.lightColor);
    }

    ctx.restore();
  }

  // 6. The shell opens at peak swell, between the flying pieces.
  if (vfx.particleLevel !== 'off' && !vfx.reducedMotion) {
    for (const splash of vfx.juiceSplashes) {
      const u = clamp((splash.life - POP_RELEASE) / (splash.maxLife - POP_RELEASE), 0, 1);
      if (u <= 0 || u >= 1) continue;
      drawCandySplash(ctx, splash, u, splash.jetCount ?? (vfx.particleLevel === 'full' ? 5 : 3));
    }
  }

  // 7. Blast fronts and cascade pulses
  for (const bloom of vfx.explosionBlooms) {
    if (bloom.life < 0) continue;
    const overlap = computeBloomExposure(bloom, vfx.explosionBlooms);
    const u = clamp(bloom.life / bloom.maxLife, 0, 1);
    const sCell = cellSize;

    if (bloom.explosionId !== undefined) {
      // The pooled shockwave already marks the hit radius. Track that same
      // front with curved shell fragments and leave the center clear quickly.
      const wave = clamp(bloom.life / BLAST_WAVE_DURATION, 0, 1);
      const radius = bloom.radius * computeShockwaveRippleEnvelope(wave).outerRadiusScale;
      const flash = Math.max(0, 1 - wave * 2.4);
      ctx.save();
      ctx.translate(bloom.x, bloom.y);
      ctx.globalCompositeOperation = 'source-over';
      if (flash > 0) {
        ctx.globalAlpha = overlap * flash;
        drawSkyMote(ctx, 0, 0, bloom.radius * (1.1 - flash * 0.45), bloom.color, bloom.lightColor);
        drawSugarStar(ctx, bloom.radius * flash * 0.56, bloom.lightColor, '#fff');
      }
      if (wave < 1 && vfx.particleLevel !== 'off' && !vfx.reducedMotion && !vfx.simplifiedParticles) {
        const count = vfx.particleLevel === 'full' ? 9 : 5;
        const sector = Math.PI * 2 / count;
        // The shell stays on the hit radius. Its tips peel away in sequence
        // and tumble under gravity instead of turning together like a wheel.
        const phase = bloom.x * 0.04 + bloom.y * 0.06;
        const turn = phase + 0.22 * wave * (2 - wave);
        ctx.rotate(turn);
        for (let i = 0; i < count; i++) {
          const variation = Math.sin(phase + i * 2.4);
          const long = i % 3 === 0;
          const w = sCell * (long ? 0.15 : 0.09) * (1 - wave);
          ctx.globalAlpha = (1 - wave * wave) * overlap;
          drawBurstArc(ctx, radius, w, sector * (0.4 + 0.07 * variation - 0.29 * wave), bloom.color, '#fff');

          const flight = Math.max(0, wave - 0.16 - 0.1 * variation);
          const angle = turn + i * sector;
          const fall = sCell * 0.65 * flight * flight;
          const kick = sCell * flight * (1.5 - flight);
          const x = radius + kick * (long ? 0.82 : 0.51) + fall * Math.sin(angle);
          const y = kick * variation * 0.42 + fall * Math.cos(angle);
          const tip = sCell * (long ? 0.064 : 0.047) * (1 - wave * wave);
          drawSprinkle(ctx, x, y, tip, i + flight * (4 + variation * 3), long ? '#ffbd48' : bloom.lightColor);
          ctx.rotate(sector);
        }
      }
      ctx.restore();
      continue;
    }

    if (bloom.cascadeTier !== undefined) {
      const easeOut = 1 - Math.pow(1 - u, 2.3);
      const pulse = Math.sin(Math.PI * Math.min(1, u * 1.65));
      if (pulse <= 0.01) continue;
      ctx.save();
      ctx.translate(bloom.x, bloom.y);
      ctx.globalAlpha = pulse * 0.6 * overlap;
      drawSkyGlow(ctx, 0, 0, bloom.radius * easeOut * 1.4, bloom.color);
      ctx.globalAlpha = pulse * 0.9 * overlap;
      drawSkyStar(ctx, 0, 0, sCell * (bloom.cascadeTier >= 3 ? 0.52 : 0.4) * pulse, 0.4 + u * 1.4, bloom.lightColor);
      ctx.restore();
      continue;
    }

    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = overlap;
    drawSkyBlast(ctx, bloom.x, bloom.y, bloom.radius, u, bloom.color, bloom.lightColor, false);
    ctx.restore();
  }

  if (vfx.particleLevel === 'off' || vfx.reducedMotion) return;
  // Later flourishes in a crowd stay lighter, so a chain of them does not hide the board
  const share = 1 / Math.sqrt(Math.max(1, vfx.flourishes.length / 2));
  for (const flourish of vfx.flourishes) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = share;
    drawFlourish(ctx, flourish, vfx.particleLevel === 'full');
    ctx.restore();
  }
}

type Bloom = GameVfxState['explosionBlooms'][number];

/** Share brightness only between nearby, live bursts. A spent ring can stay
 * in the pool for its debris without dimming the next hit. */
export function computeBloomExposure(bloom: Bloom, blooms: readonly Bloom[]): number {
  let energy = 1;
  for (const other of blooms) {
    if (other === bloom || other.life < 0) continue;
    const duration = other.explosionId !== undefined ? BLAST_WAVE_DURATION
      : other.cascadeTier !== undefined ? other.maxLife / 1.65 : other.maxLife;
    if (other.life >= duration) continue;
    const dx = other.x - bloom.x;
    const dy = other.y - bloom.y;
    const reach = bloom.radius + other.radius;
    if (reach <= 0) continue;
    const proximity = 1 - (dx * dx + dy * dy) / (reach * reach);
    if (proximity <= 0) continue;
    const strength = Math.min(1, other.life / 0.035, (duration - other.life) / 0.12);
    energy += proximity * proximity * strength;
  }
  return 1 / Math.sqrt(energy);
}

/** The glaze splits into arcs in the gaps between the miniature candies.
 * The slivers thin as they spread, leaving short, tumbling sprinkles. */
function drawCandySplash(
  ctx: CanvasRenderingContext2D,
  splash: GameVfxState['juiceSplashes'][number],
  u: number,
  count: number,
) {
  const t = u / 0.71;
  if (t >= 1) return;
  const { x, y, size, color, lightColor, glowColor, seed, isSpecialBurst } = splash;
  const expand = 1 - (1 - t) ** 3;
  const flash = splash.hasBlastCore ? 0 : Math.max(0, 1 - t * 2.6);
  const sector = Math.PI * 2 / count;
  const alpha = ctx.globalAlpha;
  ctx.save();
  ctx.translate(x, y);
  if (flash > 0) {
    ctx.globalAlpha = alpha * Math.sqrt(flash);
    drawSkyGlow(ctx, 0, 0, size * (0.42 + expand * 0.5), glowColor);
    ctx.save();
    ctx.rotate(Math.sin(seed) * 0.38 + t);
    drawSugarStar(ctx, size * (0.15 + 0.48 * flash), lightColor, '#fff');
    ctx.restore();
  }

  ctx.translate(0, size * t * (t * 0.42 - 0.25));
  ctx.rotate(seed + sector * 0.5);
  for (let i = 0; i < count; i++) {
    const scatter = Math.sin(seed + i * 2.4);
    const spin = scatter * t;
    const rim = size * (0.18 + expand * (0.54 + 0.11 * scatter));
    const width = size * (0.12 + scatter * 0.024) * (1 - t) ** 2;
    ctx.globalAlpha = alpha * (1 - t * t);
    drawBurstArc(ctx, rim, width, sector * (0.4 - 0.32 * t), i % 2 ? color : glowColor, '#fff');
    const reach = rim + size * (0.035 + t * (0.28 + 0.15 * scatter));
    const r = size * (isSpecialBurst ? 0.078 : 0.059) * (1 - t * 0.76);
    drawSprinkle(ctx, reach, size * spin * 0.22, r, scatter + t * 5, i % 2 ? color : '#ffb31c');
    ctx.rotate(sector);
  }
  ctx.restore();
}

/** Smaller rings stay soft; larger ones break up into a ragged shockwave. */
const RAGGED_RING_SIZE = 60;

export function drawRoyalShockwave(
  ctx: CanvasRenderingContext2D,
  p: { x: number; y: number; size: number; rotation: number; alpha: number; color: string; secondaryColor: string },
  u: number,
  simplified = false,
) {
  const safeU = clamp(u, 0, 1);
  const fade = clamp(p.alpha * (1 - safeU) ** 1.35, 0, 1);
  if (fade <= 0.015) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = Math.min(1, fade * 1.15);
  const radius = Math.max(4, p.size * computeShockwaveRippleEnvelope(safeU).outerRadiusScale);
  if (!simplified && p.size >= RAGGED_RING_SIZE) drawSkyShockwave(ctx, p.x, p.y, radius, 1 - safeU, p.color);
  else drawSkyRing(ctx, p.x, p.y, radius, p.color);
  ctx.restore();
}

function drawCascadeWave(
  ctx: CanvasRenderingContext2D,
  p: GameVfxState['particles'][number],
  wave: number,
  simplified: boolean,
) {
  const delay = 0.045 + wave * 0.065;
  if (p.life <= delay) return;
  const u = clamp((p.life - delay) / (p.maxLife - delay), 0, 1);
  const opacity = Math.min(1, u * 6) * (1 - u * u);
  drawRoyalShockwave(ctx, {
    x: p.x,
    y: p.y,
    size: p.size,
    rotation: 0,
    alpha: opacity * 0.68,
    color: p.color,
    secondaryColor: p.secondaryColor,
  }, u, simplified);
}

type PooledParticle = GameVfxState['particles'][number];

/** Pieces that cover what is behind them. Everything else is light, and is drawn on top. */
const SOLID_KINDS = new Set<PooledParticle['kind']>(['smoke-puff', 'sugar-crystal', 'candy-shard', 'crumb', 'confetti-ribbon', 'bubble']);

type CandyPicture = (key: ShatterKey) => HTMLCanvasElement | null;

export function renderRoyalParticles(ctx: CanvasRenderingContext2D, vfx: GameVfxState, pictureOf?: CandyPicture) {
  if (vfx.particleLevel === 'off' || !vfx.activeParticleCount) return;
  ctx.save();
  // Three depth passes: billowing smoke behind, solid candy debris in front, light & sparks on top.
  for (let pass = 0; pass < 3; pass++) {
    let remaining = vfx.activeParticleCount;
    for (const p of vfx.particles) {
      if (!remaining) break;
      if (!p.active) continue;
      remaining--;
      if (p.life < 0 || p.life >= p.maxLife) continue;
      const isSmoke = p.kind === 'smoke-puff';
      if (isSmoke && vfx.reducedMotion) continue;
      const isSolid = !isSmoke && SOLID_KINDS.has(p.kind);
      const particlePass = isSmoke ? 0 : isSolid ? 1 : 2;
      if (particlePass !== pass) continue;
      const u = p.life / p.maxLife;
      if (p.kind === 'shockwave-ring') {
        if (p.cascadeWave !== undefined) drawCascadeWave(ctx, p, p.cascadeWave, vfx.simplifiedParticles);
        else drawRoyalShockwave(ctx, p, u, vfx.simplifiedParticles);
      } else if (pass < 2) {
        drawSolidPiece(ctx, p, 1 - u);
      } else {
        drawLightPiece(ctx, p, 1 - u, vfx.time, vfx.reducedMotion, pictureOf);
      }
    }
  }
  ctx.restore();
}

function applyBounceSquash(ctx: CanvasRenderingContext2D, p: PooledParticle) {
  if (p.lastBounceLife === undefined) return;
  const { active, scaleX, scaleY } = computeFloorBounceSquash(p.life - p.lastBounceLife);
  if (!active) return;
  if (p.bounceSurface === 'floor') ctx.scale(scaleX, scaleY);
  else ctx.scale(scaleY, scaleX);
}

/** Soft smoke plumes, faceted crystals, glazed shards, foil ribbons, crumbs and bubbles. `left` runs from 1 down to 0. */
function drawSolidPiece(ctx: CanvasRenderingContext2D, p: PooledParticle, left: number) {
  const alpha = clamp(p.alpha * Math.min(1, left * 1.6), 0, 1);
  if (alpha <= 0.01) return;
  const edge = p.secondaryColor || '#ffffff';
  const seed = p.seed;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = alpha;
  // A short highlight traces a fast chip, then vanishes before it tumbles back down.
  if ((p.kind === 'sugar-crystal' || p.kind === 'candy-shard') && p.lastBounceLife === undefined && left > 0.5) {
    const speed = Math.hypot(p.vx, p.vy);
    const length = Math.min(p.size * 8, speed * Math.min(p.life, 0.11));
    if (length > p.size * 2) {
      const heatColor = sparkHeatColor(inferBlastTone(p.color), left, edge);
      ctx.globalAlpha = alpha * (2 * left - 1) * Math.min(1, (length / p.size - 2) * 0.4);
      drawSkyTrail(ctx, 0, 0, Math.atan2(p.vy, p.vx), length, p.size, p.color, heatColor);
      ctx.globalAlpha = alpha;
    }
  }
  applyBounceSquash(ctx, p);
  switch (p.kind) {
    case 'smoke-puff': {
      const u = 1 - left;
      const isBlast = p.explosionId > 0;
      const pose = computeSmokeState(p.size, p.alpha, u, isBlast, p.vx, p.rotation, seed);
      if (pose.opacity <= 0.01) break;
      const shape = Math.floor(Math.abs(seed * 31.7)) % SMOKE_SHAPES;
      ctx.rotate(pose.rotation);
      ctx.scale(pose.scaleX, pose.scaleY);
      ctx.globalAlpha = pose.opacity;
      drawSkySmoke(ctx, pose.radius * (isBlast ? 0.94 : 0.78), p.color, u, shape);
      break;
    }
    case 'sugar-crystal': {
      const glint = computeCrystalGlintState(p.rotation, left, seed);
      const tScale = tumbleScale(p.rotation + seed);
      const tGlint = tumbleGlint(p.rotation + seed);
      const scale = p.size * 1.32 * sparkScale(left);
      ctx.rotate(p.rotation);
      drawFacetedSugarCrystal(ctx, scale, Math.max(0.32, glint.facetScaleX * 0.6 + tScale * 0.4), p.color, edge, Math.max(glint.glintAlpha, tGlint));
      if (tGlint > 0.18 && left > 0.15) {
        ctx.globalAlpha = clamp(alpha * tGlint * 0.9, 0, 1);
        drawSkyStar(ctx, 0, -scale * 0.3, scale * (0.55 + tGlint * 0.45), seed, '#ffffff');
      }
      break;
    }
    case 'confetti-ribbon': {
      const flutter = computeRibbonFlutterState(p.life, p.rotation, seed);
      const len = p.size * 2.55 * (0.76 + left * 0.24);
      const wid = p.size * 0.88 * (0.76 + left * 0.24);
      ctx.rotate(p.rotation);
      drawFoilConfettiRibbon(ctx, len, wid, flutter.flipScaleY, flutter.waveAmp, p.color, edge, flutter.sheenAlpha);
      break;
    }
    case 'crumb': {
      const r = p.size * 1.08 * (0.72 + left * 0.28);
      ctx.rotate(p.rotation);
      drawPastryCrumb(ctx, r, seed, p.color, edge);
      break;
    }
    case 'bubble': {
      // Rising iridescent soap/gum bubbles that wobble and burst into dewdrop rings
      const bubble = computeBubbleLifeState(1 - left, p.life, seed);
      const r = p.size * 1.3 * sparkScale(Math.max(left, 0.4));
      if (bubble.bodyAlphaScale > 0.03) {
        ctx.save();
        ctx.globalAlpha = clamp(alpha * bubble.bodyAlphaScale, 0, 1);
        ctx.scale(bubble.wobbleX, bubble.wobbleY);
        drawIridescentBubble(ctx, r, p.color, edge);
        ctx.restore();
      }
      if (bubble.isPopping && bubble.popAlpha > 0.03) {
        ctx.globalAlpha = clamp(p.alpha * bubble.popAlpha, 0, 1);
        drawBubblePopBurst(ctx, r, bubble.popProgress, p.color, edge);
      }
      break;
    }
    default: {
      // candy-shard: translucent glazed hard-candy fracture shard with pseudo-3D tumble & specular edge glint
      const glint = computeCrystalGlintState(p.rotation, left, seed);
      const tScale = tumbleScale(p.rotation + seed);
      const tGlint = tumbleGlint(p.rotation + seed);
      const r = p.size * 1.24 * (0.72 + left * 0.28);
      ctx.rotate(p.rotation);
      ctx.save();
      ctx.scale(Math.max(0.22, tScale), 1);
      drawGlazedCandyShard(ctx, r, seed, p.color, edge, Math.max(glint.glintAlpha, tGlint));
      ctx.restore();
      if (tGlint > 0.2 && left > 0.12) {
        ctx.globalAlpha = clamp(alpha * tGlint * 0.92, 0, 1);
        drawSkyStar(ctx, 0, 0, r * (0.7 + tGlint * 0.55), seed, '#ffffff');
      }
    }
  }
  ctx.restore();
}

/** Streaks, glossy jelly droplets, petals, crackling micro-arcs, twinkling stars and embers. */
function drawLightPiece(
  ctx: CanvasRenderingContext2D, p: PooledParticle, left: number, time: number,
  reducedMotion: boolean, pictureOf?: CandyPicture,
) {
  const speed = Math.hypot(p.vx, p.vy);
  const heading = Math.atan2(p.vy, p.vx);
  const seed = p.seed;
  const edge = p.secondaryColor || '#ffffff';

  switch (p.kind) {
    case 'star-burst': {
      const tw = computeSparkleTwinkle(time, seed, left);
      const alpha = p.alpha * (reducedMotion ? 1 : 0.5 + tw.twinkle * 0.5);
      if (alpha <= 0.01) return;
      const r = p.size * 2.18 * sparkScale(left) * (reducedMotion ? 1 : tw.spikeScale);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = alpha * 0.65;
      drawSkyGlow(ctx, 0, 0, r * 1.6, p.color);
      // Keep the long points nearly upright. A second glint opens just
      // as the main one contracts, without consuming another pool slot.
      ctx.rotate(reducedMotion ? 0 : Math.sin(p.rotation) * 0.44);
      const echo = reducedMotion ? 0 : Math.max(0, 1 - Math.abs(left - 0.66) * 4);
      ctx.globalAlpha = alpha;
      drawSugarStar(ctx, r, p.color, edge, echo);
      ctx.restore();
      break;
    }
    case 'petal-spark': {
      const petal = computePetalFlutterState(p.life, p.rotation, seed);
      const petalAlpha = clamp(p.alpha * Math.min(1, left * 1.6), 0, 1);
      if (petalAlpha <= 0.01) return;
      const r = p.size * 1.55 * sparkScale(left);
      // Soft warm bloom behind drifting blossom petal
      ctx.globalAlpha = clamp(petalAlpha * 0.34, 0, 1);
      drawSkyGlow(ctx, p.x, p.y, r * 1.7, p.color);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = petalAlpha;
      drawBlossomPetalSpark(ctx, r, petal.tiltScaleY, p.color, edge, petal.shimmerAlpha);
      ctx.restore();
      break;
    }
    case 'glow-ember': {
      const turb = computeEmberTurbulence(time, p.life, seed);
      const flicker = emberFlicker(seed, time, reducedMotion);
      const heatColor = sparkHeatColor(inferBlastTone(p.color), left, edge !== '#ffffff' ? edge : p.color);
      const pulseFactor = reducedMotion ? 0.92 : (turb.corePulse * 0.55 + flicker * 0.45);
      const emberAlpha = clamp(p.alpha * Math.min(1, left * 1.45) * flicker, 0, 1);
      if (emberAlpha <= 0.01) return;
      ctx.globalAlpha = emberAlpha;
      if (speed > 18) {
        drawSkyTrail(ctx, p.x, p.y, heading, 8 + speed * 0.11, p.size * 0.92, p.color, heatColor);
      }
      // Crisp luminous energy orb: pinpoint white-hot core inside a vivid tight halo
      const moteR = p.size * (1.7 + left * 2.1) * (0.86 + pulseFactor * 0.2);
      drawSkyMote(ctx, p.x, p.y, moteR, p.color, heatColor);
      // Pinpoint spark star core keeps embers kinetic and sharp instead of soft dots
      if (left > 0.3) {
        ctx.globalAlpha = clamp(emberAlpha * 0.92, 0, 1);
        drawSkyStar(ctx, p.x, p.y, p.size * (1.05 + left * 0.75) * pulseFactor, seed + time * 3.2, '#ffffff');
      }
      break;
    }
    case 'jelly-droplet': {
      const bounceAge = p.lastBounceLife !== undefined ? p.life - p.lastBounceLife : undefined;
      const drop = computeDropletMotionState(p.vx, p.vy, bounceAge, left);
      const dropAlpha = clamp(p.alpha * Math.min(1, left * 1.7), 0, 1);
      if (dropAlpha <= 0.01) return;
      const r = p.size * (0.82 + left * 0.48);
      if (drop.hasBounceSplat) {
        ctx.save();
        ctx.translate(p.bounceX, p.bounceY);
        if (p.bounceSurface !== 'floor') ctx.rotate(p.bounceSurface === 'left' ? Math.PI / 2 : -Math.PI / 2);
        ctx.globalAlpha = clamp(p.alpha * drop.splatAlpha, 0, 1);
        drawDropletBounceSplat(ctx, r * 1.05, drop.splatProgress, p.color, edge);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      const candy = p.candy && pictureOf?.(p.candy);
      if (candy && !reducedMotion) {
        const size = p.size * (p.explosionId ? 3.65 : 4.55) * sparkScale(left);
        const trail = candyTrailOffset(p.vx, p.vy, p.gravity, p.drag, bounceAge ?? p.life);
        const length = Math.hypot(trail.x, trail.y);
        if (length > size * 0.6) {
          const angle = Math.atan2(-trail.y, -trail.x);
          ctx.globalAlpha = dropAlpha * 0.8;
          drawSkyTrail(ctx, 0, 0, angle, length, size * 0.34, p.color, edge);
          ctx.globalAlpha = dropAlpha;
          drawSprinkle(ctx, trail.x * 0.89, trail.y * 0.89, size * 0.095, angle, edge);
        }
        ctx.globalAlpha = dropAlpha;
        applyBounceSquash(ctx, p);
        ctx.rotate(p.rotation);
        ctx.scale(0.8 + 0.2 * Math.cos(p.rotation * 2), 1);
        ctx.drawImage(candy, -size / 2, -size / 2, size, size);
        ctx.restore();
        break;
      }
      // Only trail the distance travelled since release or the most recent rebound.
      const trail = Math.min(r * 7, speed * Math.min(0.09, bounceAge ?? p.life));
      if (trail > r * 2) {
        ctx.globalAlpha = dropAlpha * Math.min(0.65, (trail / r - 2) * 0.22);
        drawSkyTrail(ctx, 0, 0, heading, trail, r * 0.88, p.color);
      }
      ctx.globalAlpha = dropAlpha;
      applyBounceSquash(ctx, p);
      ctx.rotate(heading);
      drawGlossyJellyDroplet(ctx, r, drop.elongation, drop.tailRatio, p.color, edge, drop.meniscusAlpha);
      ctx.restore();
      break;
    }
    default: {
      // lightning-bolt / lightning-spark: cooling electric streak + crackling micro-arc + luminous mote & head star
      const tw = computeSparkleTwinkle(time, seed, left);
      const flicker = emberFlicker(seed, time, reducedMotion);
      const heatColor = sparkHeatColor(inferBlastTone(p.color), left, edge !== '#ffffff' ? edge : p.color);
      const elecAlpha = clamp(p.alpha * Math.min(1, left * 1.75) * tw.twinkle * flicker, 0, 1);
      if (elecAlpha <= 0.01) return;
      const width = p.size * (0.52 + left * 0.56);
      // Grow the filament from its source and let it collapse into a glint as it slows.
      const arcLen = Math.min(p.size * 13, speed * Math.min(p.life, 0.105)) * Math.min(1, left * 2);
      ctx.save();
      ctx.translate(p.x, p.y);
      if (arcLen > 1) {
        ctx.globalAlpha = elecAlpha * 0.74;
        drawSkyTrail(ctx, 0, 0, heading, arcLen, width * 1.25, p.color, heatColor);
        ctx.save();
        ctx.rotate(heading);
        ctx.globalAlpha = elecAlpha;
        drawElectricMicroArc(ctx, arcLen, Math.max(1.0, width * 0.48), seed + Math.floor(time * 24), p.color, heatColor);
        ctx.restore();
      }
      ctx.globalAlpha = elecAlpha * 0.86;
      drawSkyMote(ctx, 0, 0, p.size * (1.2 + left * 0.85), p.color, heatColor);
      ctx.globalAlpha = elecAlpha;
      drawSkyStar(ctx, 0, 0, p.size * 1.85 * sparkScale(left) * tw.spikeScale, p.rotation, heatColor);
      ctx.restore();
    }
  }
}
