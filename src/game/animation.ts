import type { BoosterId, CandyPiece, GridCell, GridPos, SpecialType } from './types';

export interface HintNudgeState {
  fromDx: number;
  fromDy: number;
  toDx: number;
  toDy: number;
  scaleBoost: number;
  tilt: number;
  chevronT: number;
  intensity: number;
}

export interface PoppingTransform {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  alpha: number;
  rotation: number;
}

export const ANIMATION_SPEED_SCALE = 0.8;
export const SPECIAL_IMPLOSION_DURATION = 0.24;
export const POP_DURATION = 0.21;
const PEAK_SWELL = 0.36;
export const POP_RELEASE = POP_DURATION * PEAK_SWELL;
export const AUTO_PLAY_SPEED_SCALE = 0.5;
export const AMBIENT_BACKDROP_MULTIPLIER = 3;
export const SHOW_LIGHT_STREAKS = false;
export const SHOW_FLYER_TRAILS = false;

/**
 * Smooth monotonic scale curve for objective items flying from the board to the HUD target panel:
 * launches at exact 1.2x board item scale (u = 0) and tapers smoothly to 0.7x on arrival (u = 1).
 */
export function computeFlyerScale(uRaw: number): number {
  const u = Math.max(0, Math.min(1, uRaw));
  const ease = u * u * (3 - 2 * u);
  return 1.2 - 0.5 * ease;
}

/**
 * Scales a simulation/render frame delta by the global animation speed multiplier (default 0.8x)
 * while keeping tiny frames numerically safe.
 */
export function scaleAnimationDt(
  dt: number,
  speedScale: number = ANIMATION_SPEED_SCALE,
): number {
  const safeScale = Math.max(0.1, Math.min(2.5, speedScale));
  return Math.max(0.0005, dt * safeScale);
}

/**
 * Computes the pause (in real seconds) between Auto Play moves for the configured
 * Auto Play speed multiplier (default 0.5x = twice as relaxed and easy to follow).
 */
export function computeAutoPlayDelay(
  isRushMode: boolean,
  speedScale: number = AUTO_PLAY_SPEED_SCALE,
): number {
  const safeScale = Math.max(0.1, Math.min(2.5, speedScale));
  const baseDelay = isRushMode ? 0.22 : 0.34;
  return baseDelay / safeScale;
}

/**
 * Staggered diagonal wave delay (in seconds) for level-start and board-shuffle deal-in.
 * Keeps total wave spread brisk (~0.20s) regardless of board size.
 */
export function computeBoardWaveDelay(
  row: number,
  col: number,
  rows: number,
  cols: number,
): number {
  const maxDiag = Math.max(1, rows - 1 + (cols - 1));
  const diag = Math.max(0, row + col);
  return (diag / maxDiag) * 0.2;
}

/**
 * Advances a board deal-in entry delay using bounded wall-clock delta scaled by animation
 * speed so entrance waves glide gracefully at 0.8x and never stall half-empty on low-FPS frames.
 */
export function computeEntryDelayStep(
  delay: number,
  rawDt: number,
  speedScale: number = ANIMATION_SPEED_SCALE,
): number {
  const boundedDt = Math.min(Math.max(rawDt, 0.001), 0.14);
  const step = scaleAnimationDt(boundedDt, speedScale);
  return Math.max(0, delay - step);
}

export const BOARD_ENTRY_SECONDS = 0.16;

/** Count down to contact so a frame spanning the start of the wave keeps its elapsed time. */
export function computeBoardEntryPose(remaining: number) {
  const t = Math.max(0, Math.min(1, 1 - remaining / BOARD_ENTRY_SECONDS));
  const size = t * t * (3 - 2 * t);
  // Stretch through the descent, returning to natural proportions at touchdown.
  const stretch = 1 + 0.11 * 4 * t * (1 - t);
  return {
    scaleX: size / stretch,
    scaleY: size * stretch,
    offsetY: (size - 1) * 0.38,
  };
}

/**
 * Rhythmic directional nudge choreography for the two hinted candies.
 */
export function computeHintNudge(
  time: number,
  from: GridPos,
  to: GridPos,
): HintNudgeState {
  const period = 1.45;
  const phase = ((time % period) + period) % period;
  const u = phase / period;

  let envelope = 0;
  if (u < 0.44) {
    const t = u / 0.44;
    envelope = Math.sin(t * Math.PI);
    envelope = Math.pow(envelope, 0.82);
  } else if (u < 0.74) {
    const t = (u - 0.44) / 0.3;
    envelope = Math.sin(t * Math.PI) * 0.45;
  }

  const dx = to.col - from.col;
  const dy = to.row - from.row;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = dx / dist;
  const ny = dy / dist;
  const reach = 0.155 * envelope;

  return {
    fromDx: nx * reach + 0,
    fromDy: ny * reach + 0,
    toDx: -nx * reach + 0,
    toDy: -ny * reach + 0,
    scaleBoost: 0.092 * envelope,
    tilt: (nx !== 0 ? nx : ny) * 0.105 * envelope + 0,
    chevronT: (u * 1.35) % 1,
    intensity: envelope,
  };
}

/**
 * Disabled diagonal sheen sweep across resting candies so no practice/glint wave
 * flies from top-left to bottom-right over all items.
 */
export function computeIdleSheenProgress(
  _time: number,
  _row: number,
  _col: number,
): number {
  return -1;
}

/**
 * Computes elastic swell + optional inward implosion toward a forged Special Candy tile.
 */
export function computePoppingTransform(
  uRaw: number,
  fromX: number,
  fromY: number,
  targetX?: number,
  targetY?: number,
): PoppingTransform {
  const u = Math.max(0, Math.min(1, uRaw));
  const isImploding = targetX !== undefined && targetY !== undefined;

  if (isImploding) {
    const rawMove = u >= 1 ? 1 : u < 0.16 ? 0 : (u - 0.16) / 0.84;
    const moveT = rawMove >= 1 ? 1 : Math.pow(rawMove, 1.85);
    const x = fromX + (targetX - fromX) * moveT;
    const y = fromY + (targetY - fromY) * moveT;
    const swell =
      u < 0.26
        ? 1 + Math.sin((u / 0.26) * Math.PI * 0.5) * 0.28
        : 1.28 * Math.pow(1 - (u - 0.26) / 0.74, 1.15);
    const scale = Math.max(0.14, swell);
    // Stretch along the pull, then relax as the candy reaches the forge.
    const dx = targetX - fromX;
    const dy = targetY - fromY;
    const distance = Math.hypot(dx, dy);
    const stretch = distance ? 0.32 * Math.sin(Math.PI * moveT) : 0;
    const axis = distance ? (dx * dx - dy * dy) / (distance * distance) : 0;
    const aspect = 1 + stretch * Math.abs(axis);
    const alpha = u < 0.74 ? 1 : Math.max(0, 1 - (u - 0.74) / 0.26);
    return {
      x,
      y,
      scaleX: axis > 0 ? scale * aspect : scale / aspect,
      scaleY: axis > 0 ? scale / aspect : scale * aspect,
      alpha,
      rotation: moveT * (dx < 0 ? -0.54 : 0.54),
    };
  }

  const swellU = Math.min(1, u / PEAK_SWELL);
  const shrinkU = Math.max(0, (u - PEAK_SWELL) / (1 - PEAK_SWELL));
  const popScale =
    u < PEAK_SWELL
      ? 1 + Math.sin(swellU * Math.PI * 0.5) * 0.42
      : 1.42 * Math.pow(1 - shrinkU, 1.55);
  const fade = Math.max(0, (u - 0.38) / 0.62);
  const alpha = 1 - fade * fade * (3 - 2 * fade);
  // Reverse the squash through neutral at release without a one-frame jump.
  const wobble = 0.09 * Math.sin(swellU * Math.PI) - 0.08 * Math.sin(shrinkU * Math.PI);
  return {
    x: fromX,
    y: fromY,
    scaleX: Math.max(0.05, popScale * (1 + wobble)),
    scaleY: Math.max(0.05, popScale / (1 + wobble)),
    alpha,
    rotation: u < PEAK_SWELL ? Math.sin(swellU * Math.PI) * 0.1 : shrinkU * 0.26,
  };
}

/**
 * Smooth exponential counter roll-up for HUD score readouts.
 */
export function stepAnimatedCounter(
  current: number,
  target: number,
  dt: number,
): number {
  if (target <= current) return target;
  const diff = target - current;
  if (diff <= 1) return target;
  const safeDt = Math.max(0.001, Math.min(0.1, dt));
  const factor = 1 - Math.exp(-13 * safeDt);
  const delta = Math.max(1, Math.ceil(diff * factor));
  return Math.min(target, current + delta);
}

/**
 * Pure cubic ease-out roll-up value for end-of-run OutcomeModal score display.
 * Guarantees exact completion at elapsedMs >= durationMs or when durationMs <= 0.
 */
export function computeOutcomeScoreRollup(
  targetScore: number,
  elapsedMs: number,
  durationMs: number = 680,
): number {
  const safeTarget = Math.max(0, Math.round(targetScore));
  if (safeTarget === 0 || durationMs <= 0 || elapsedMs >= durationMs) {
    return safeTarget;
  }
  if (elapsedMs <= 0) return 0;
  const u = Math.max(0, Math.min(1, elapsedMs / durationMs));
  const eased = 1 - Math.pow(1 - u, 3);
  return Math.round(safeTarget * eased);
}

/**
 * Predicts which adjacent board cell a pointer drag gesture is aiming toward before
 * crossing the full swap threshold. Returns null if drag distance is too tiny or out of bounds.
 */
export function computeDragTargetCell(
  origin: GridPos,
  dx: number,
  dy: number,
  minPullPx: number,
  rows: number,
  cols: number,
): GridPos | null {
  const dist = Math.hypot(dx, dy);
  if (dist < Math.max(2, minPullPx)) return null;
  const target: GridPos =
    Math.abs(dx) >= Math.abs(dy)
      ? { row: origin.row, col: origin.col + (dx > 0 ? 1 : -1) }
      : { row: origin.row + (dy > 0 ? 1 : -1), col: origin.col };
  if (target.row < 0 || target.row >= rows || target.col < 0 || target.col >= cols) {
    return null;
  }
  return target;
}

export interface SpringStepResult {
  value: number;
  velocity: number;
  settled: boolean;
}

/**
 * Implicit midpoint integration keeps the bounce height consistent across refresh rates.
 * Solve for the velocity halfway through each step, then use it for both updates.
 */
export function stepDampedSpring(
  value: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
  clampMin = -Infinity,
  clampMax = Infinity,
  posEpsilon = 0.003,
  velEpsilon = 0.03,
): SpringStepResult {
  const safeDt = Math.max(0, Math.min(0.06, dt));
  const substeps = Math.max(1, Math.ceil(safeDt * 60));
  const h = safeDt / substeps;
  const halfKick = stiffness * h * 0.5;
  const divisor = 1 + (damping + halfKick) * h * 0.5;
  let x = value;
  let v = velocity;

  for (let i = 0; i < substeps; i++) {
    const midV = (v - halfKick * (x - target)) / divisor;
    x += midV * h;
    v = 2 * midV - v;
    if (x < clampMin) {
      x = clampMin;
      if (v < 0) v *= -0.25;
    } else if (x > clampMax) {
      x = clampMax;
      if (v > 0) v *= -0.25;
    }
  }

  const settled =
    Math.abs(x - target) <= posEpsilon && Math.abs(v) <= velEpsilon;
  if (settled) {
    return { value: target, velocity: 0, settled: true };
  }
  return { value: x, velocity: v, settled: false };
}

/** The board's scale spring (360, 19.5) peaks at about 1/35 of its launch speed. */
const SQUASH_PUSH = 35;
/** The hardest push, a squash of about 0.28; blasts that overlap would otherwise flatten a candy. */
const MAX_SQUASH_PUSH = 0.28 * SQUASH_PUSH;

/**
 * The scale velocity that carries a candy to `squash` over the next few frames. Setting the size
 * itself instead would show as a jump.
 */
export function squashVelocity(squash: number, velocity = 0): number {
  return Math.max(-MAX_SQUASH_PUSH, Math.min(MAX_SQUASH_PUSH, velocity + squash * SQUASH_PUSH));
}

export const MAX_FALL_VELOCITY = 13.5;

export interface GravityFallResult {
  y: number;
  velocity: number;
  landed: boolean;
  impactNorm: number;
  stretchX: number;
  stretchY: number;
}

/**
 * Arcade-tuned vertical gravity fall solver with volume-preserving velocity stretch
 * and normalized impact strength upon touchdown.
 */
export function stepGravityFall(
  currentY: number,
  targetRow: number,
  prevVelocity: number,
  dt: number,
  gravityAccel = 28.5,
  maxVelocity = MAX_FALL_VELOCITY,
): GravityFallResult {
  const dy = targetRow - currentY;
  if (Math.abs(dy) <= 0.008) {
    return {
      y: targetRow,
      velocity: 0,
      landed: false,
      impactNorm: 0,
      stretchX: 1,
      stretchY: 1,
    };
  }
  // Integrate the accelerating and terminal-speed portions separately. A drop
  // crossing the floor partway through a frame uses its speed at contact.
  const safeDt = Math.max(0, Math.min(0.06, dt));
  const baseVel = Math.min(maxVelocity, prevVelocity > 0 ? prevVelocity : 2.8);
  const accel = Math.max(0, gravityAccel);
  const accelerating = accel > 0 ? Math.min(safeDt, (maxVelocity - baseVel) / accel) : 0;
  const nextVel = baseVel + accel * accelerating;
  const stepY = nextVel * safeDt - 0.5 * accel * accelerating * accelerating;

  if (Math.abs(dy) <= stepY + 0.008 && safeDt > 0) {
    const contactSpeed = Math.sqrt(baseVel * baseVel + 2 * accel * Math.abs(dy));
    const impactNorm = Math.max(0.18, Math.min(1, contactSpeed / maxVelocity));
    return {
      y: targetRow,
      velocity: 0,
      landed: true,
      impactNorm,
      stretchX: 1,
      stretchY: 1,
    };
  }

  const stretch = Math.min(0.145, nextVel * 0.0095);
  return {
    y: currentY + Math.sign(dy) * stepY,
    velocity: nextVel,
    landed: false,
    impactNorm: 0,
    stretchX: 1 / (1 + stretch * 0.78),
    stretchY: 1 + stretch,
  };
}

export interface LandingBounceResult {
  scaleVx: number;
  scaleVy: number;
  dipVy: number;
}

/**
 * Volume-preserving touchdown jelly bounce scaled by fall impact norm [0..1]: the candy presses
 * wide and low into its cell and springs back. It only pushes, so the squash grows from the contact.
 */
export function computeLandingBounce(impactNormRaw: number): LandingBounceResult {
  const impact = Math.max(0.15, Math.min(1, impactNormRaw));
  return {
    scaleVx: squashVelocity(0.19 * impact),
    scaleVy: squashVelocity(-0.17 * impact),
    dipVy: 1.2 * impact,
  };
}

export interface NeighborRippleImpulse {
  dvx: number;
  dvy: number;
  scaleKick: number;
  rotKick: number;
}

/**
 * Gentle radial gelatin ripple transmitted to neighboring resting candies when a nearby match pops.
 */
export function computeNeighborRipple(
  dx: number,
  dy: number,
  maxRadius = 1.7,
  strength = 0.42,
): NeighborRippleImpulse | null {
  const dist = Math.hypot(dx, dy);
  if (dist < 0.05 || dist > maxRadius) return null;
  const falloff = Math.pow(1 - dist / maxRadius, 1.4) * Math.max(0, strength);
  const nx = dx / dist;
  const ny = dy / dist;
  return {
    dvx: nx * falloff * 1.85,
    dvy: ny * falloff * 1.85,
    scaleKick: falloff * 0.16,
    rotKick: nx * falloff * 0.42,
  };
}

export interface SwapArcPieceState {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
}

export interface SwapArcResult {
  lead: SwapArcPieceState;
  partner: SwapArcPieceState;
}

export interface SwapSettleSpringImpulse {
  leadScaleVx: number;
  leadScaleVy: number;
  partnerScaleVx: number;
  partnerScaleVy: number;
  leadBlastVx: number;
  leadBlastVy: number;
  partnerBlastVx: number;
  partnerBlastVy: number;
}

export function swapDuration(combo: boolean): number {
  return combo ? 0.19 : 0.165;
}

export interface SwapHandoff extends SwapArcResult {
  progress: number;
}

/** Carry the pose under the finger into the arc, including the selection lift.
 * Store differences in cell units so the same correction works for the trail. */
export function computeSwapHandoff(
  held: CandyPiece,
  other: CandyPiece,
  time: number,
  dragging: boolean,
  progress: number,
  start: SwapArcResult,
): SwapHandoff {
  const pulse = computeSelectionPulse(time, dragging ? held : undefined);
  const drag = dragging ? computeDragAnticipation(held, other, time) : null;
  return {
    progress,
    lead: {
      x: held.x + (held.blastX ?? 0) + (drag?.leadDx ?? 0) - start.lead.x,
      y: held.y + (held.blastY ?? 0) + (drag?.leadDy ?? 0) + pulse.bobY - start.lead.y,
      scaleX: held.scaleX * pulse.scaleX - start.lead.scaleX,
      scaleY: held.scaleY * pulse.scaleY - start.lead.scaleY,
      rotation: held.rotation + pulse.tilt + (drag?.leadTilt ?? 0) - start.lead.rotation,
    },
    partner: {
      x: other.x + (other.blastX ?? 0) + (drag?.partnerDx ?? 0) - start.partner.x,
      y: other.y + (other.blastY ?? 0) + (drag?.partnerDy ?? 0) - start.partner.y,
      scaleX: other.scaleX * (drag?.partnerScale ?? 1) - start.partner.scaleX,
      scaleY: other.scaleY * (drag?.partnerScale ?? 1) - start.partner.scaleY,
      rotation: other.rotation + (drag?.partnerTilt ?? 0) - start.partner.rotation,
    },
  };
}

/** Fade the displacement to zero with no change in velocity at the crossing or impact. */
function handoffWeight(u: number, start: number, end: number): number {
  const t = Math.max(0, (u - start) / (end - start));
  return 1 - t * t * (3 - 2 * t);
}

function applyHandoff(
  pose: SwapArcPieceState,
  offset: SwapArcPieceState,
  weight: number,
): void {
  pose.x += offset.x * weight;
  pose.y += offset.y * weight;
  pose.scaleX += offset.scaleX * weight;
  pose.scaleY += offset.scaleY * weight;
  pose.rotation += offset.rotation * weight;
}

/** Both cells are destinations. The lifted candy travels from partnerHome to leadHome. */
export function computeSwapArcState(
  uRaw: number,
  leadHome: GridPos,
  partnerHome: GridPos,
  isCombo = false,
  handoff?: SwapHandoff,
  reducedMotion = false,
): SwapArcResult {
  const u = Math.max(0, Math.min(1, uRaw));
  // Smooth acceleration through the crossing with a short, soft catch.
  const baseEase = u * u * (3 - 2 * u);
  const overshootAmp = reducedMotion ? 0 : isCombo ? 0.195 : 0.16;
  const catchU = Math.max(0, Math.min(1, (u - 0.5) / 0.5));
  const overshootWave = Math.sin(catchU * Math.PI) ** 2 * overshootAmp;
  const ease = u >= 1 ? 1 : baseEase + overshootWave;
  // Ease lateral movement and rotation to rest at both ends of the swap.
  const arcEnv = reducedMotion ? 0 : Math.sin(u * Math.PI) ** 2;
  const arc = arcEnv * (isCombo ? 0.38 : 0.34);
  const isHoriz = leadHome.row === partnerHome.row;
  const dirSign = Math.sign(isHoriz
    ? partnerHome.col - leadHome.col
    : partnerHome.row - leadHome.row) || 1;

  // Slight takeoff coil, then travel stretch mid-flight. The squash on arrival is the settle spring's.
  const takeoffCoil = !reducedMotion && u < 0.28 ? Math.sin((u / 0.28) * Math.PI) ** 2 * 0.05 : 0;
  const travelStretch = Math.pow(arcEnv, 1.2) * (isCombo ? 0.16 : 0.13);
  const netAxisStretch = travelStretch - takeoffCoil;

  const leadScale = 1 + arcEnv * (isCombo ? 0.22 : 0.185);
  const partnerScale = 1 - arcEnv * (isCombo ? 0.125 : 0.115);
  const whipRot = (arcEnv * (isCombo ? 0.22 : 0.185) - overshootWave * 0.65) * dirSign;

  const pose = {
    lead: {
      x: partnerHome.col + (leadHome.col - partnerHome.col) * ease + (isHoriz ? 0 : -arc * dirSign),
      y: partnerHome.row + (leadHome.row - partnerHome.row) * ease + (isHoriz ? -arc * dirSign : 0),
      scaleX: leadScale * (isHoriz ? 1 + netAxisStretch : 1 - netAxisStretch * 0.74),
      scaleY: leadScale * (isHoriz ? 1 - netAxisStretch * 0.74 : 1 + netAxisStretch),
      rotation: u >= 1 || u <= 0 ? 0 : whipRot,
    },
    partner: {
      x: leadHome.col + (partnerHome.col - leadHome.col) * ease + (isHoriz ? 0 : arc * dirSign),
      y: leadHome.row + (partnerHome.row - leadHome.row) * ease + (isHoriz ? arc * dirSign : 0),
      scaleX: partnerScale * (isHoriz ? 1 + netAxisStretch * 0.55 : 1 - netAxisStretch * 0.45),
      scaleY: partnerScale * (isHoriz ? 1 - netAxisStretch * 0.45 : 1 + netAxisStretch * 0.55),
      rotation: u >= 1 || u <= 0 ? 0 : -whipRot * 0.78,
    },
  };
  if (handoff && u < 0.5) {
    const weight = handoffWeight(u, handoff.progress, 0.5);
    applyHandoff(pose.lead, handoff.lead, weight);
    applyHandoff(pose.partner, handoff.partner, weight);
  }
  return pose;
}

/**
 * The jelly squash and nudge as a valid swap lands. The arc has just brought both candies to rest,
 * so this only pushes the springs: a new scale or offset here would show as a one-frame jump.
 */
export function computeSwapSettleSpring(
  a: GridPos,
  b: GridPos,
  isCombo = false,
): SwapSettleSpringImpulse {
  const isHoriz = a.row === b.row;
  // Candy now sitting at `a` arrived from `b`; candy at `b` arrived from `a`.
  const dirToA = isHoriz ? Math.sign(a.col - b.col) || -1 : Math.sign(a.row - b.row) || -1;
  const boost = isCombo ? 1.32 : 1.0;
  // Compress along the travel axis and puff out across it.
  const lead = 4.6 * boost;
  const partner = 3.5 * boost;
  const nudge = 1.3 * boost;

  return {
    leadScaleVx: isHoriz ? -lead * 0.78 : lead,
    leadScaleVy: isHoriz ? lead : -lead * 0.78,
    partnerScaleVx: isHoriz ? -partner * 0.78 : partner,
    partnerScaleVy: isHoriz ? partner : -partner * 0.78,
    leadBlastVx: isHoriz ? dirToA * nudge : 0,
    leadBlastVy: isHoriz ? 0 : dirToA * nudge,
    partnerBlastVx: isHoriz ? -dirToA * nudge * 0.85 : 0,
    partnerBlastVy: isHoriz ? 0 : -dirToA * nudge * 0.85,
  };
}

export const SHUFFLE_GLIDE_SECONDS = 0.44;

export interface ShuffleGlide {
  /** Where the candy sets off from, in cells. */
  from: { x: number; y: number };
  /** Seconds since the shuffle, below zero while it waits its turn. */
  time: number;
}

/**
 * Where each shuffled candy comes from. A shuffle hands the colors around and leaves the pieces in
 * their cells, so each piece is paired with a cell that held its new color, and seems to travel.
 * Null when the shuffle had to make new colors and no such cell is left.
 */
export function planShuffleGlides(
  before: ReadonlyArray<GridPos & { color: string }>,
  after: ReadonlyArray<GridPos & { color: string }>,
): Array<GridPos | null> {
  const homes = new Map<string, GridPos[]>();
  for (const { color, row, col } of before) {
    const cells = homes.get(color);
    if (cells) cells.push({ row, col });
    else homes.set(color, [{ row, col }]);
  }
  // Reserve unchanged cells first, even when a shuffle had to regenerate a color.
  const destinations = new Map<string, number[]>();
  const plan = after.map(({ color, row, col }, i) => {
    const cells = homes.get(color);
    if (!cells) return null;
    const same = cells.findIndex(p => p.row === row && p.col === col);
    if (same >= 0) return cells.splice(same, 1)[0];
    const indices = destinations.get(color);
    if (indices) indices.push(i);
    else destinations.set(color, [i]);
    return null;
  });

  // Untangle same-color paths. Each exchange strictly reduces the sum of squared
  // distances, favoring several short trips over one flight across the board.
  const cost = (from: GridPos, i: number) =>
    (from.row - after[i].row) ** 2 + (from.col - after[i].col) ** 2;
  for (const [color, indices] of destinations) {
    const cells = homes.get(color)!;
    const count = Math.min(cells.length, indices.length);
    let changed = true;
    while (changed) {
      changed = false;
      for (let a = 0; a < count; a++) {
        for (let b = a + 1; b < count; b++) {
          const i = indices[a], j = indices[b];
          if (cost(cells[a], i) + cost(cells[b], j) <= cost(cells[b], i) + cost(cells[a], j)) continue;
          [cells[a], cells[b]] = [cells[b], cells[a]];
          changed = true;
        }
      }
    }
    for (let k = 0; k < count; k++) plan[indices[k]] = cells[k];
  }
  return plan;
}

// Ease the arc back inside the rim before the sprite can reach a screen edge.
function softenGlideEdge(value: number, count: number) {
  const edge = Math.max(0, Math.min(count - 1, value));
  const excess = value - edge;
  return edge + excess / (1 + 5 * Math.abs(excess));
}

/** Opposing trips pass on separate arcs. Cap the sideways excursion on long trips. */
export function computeShuffleGlide(
  time: number,
  from: { x: number; y: number },
  to: { x: number; y: number },
  board?: { rows: number; cols: number },
): { x: number; y: number; scale: number; done: boolean } {
  const u = Math.max(0, Math.min(1, time / SHUFFLE_GLIDE_SECONDS));
  const ease = u * u * u * (u * (u * 6 - 15) + 10);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);
  const lift = distance > 0 && u < 1 ? Math.sin(ease * Math.PI) : 0;
  const bow = lift * Math.min(0.38, 0.58 / Math.max(1, distance));
  const x = from.x + dx * ease - dy * bow;
  const y = from.y + dy * ease + dx * bow;
  return {
    x: board ? softenGlideEdge(x, board.cols) : x,
    y: board ? softenGlideEdge(y, board.rows) : y,
    scale: 1 - lift * 0.14,
    done: u >= 1,
  };
}

/**
 * Expressive invalid-swap bump-and-recoil physics: brisk elastic lunge toward collision at u=0.38,
 * juicy gummy collision squash, backward spring overshoot past home slots, and damped settle to 0.
 */
export function computeRevertBounceState(
  uRaw: number,
  a: GridPos,
  b: GridPos,
  contactSpan = 0,
  handoff?: SwapHandoff,
  reducedMotion = false,
): {
  pieceA: SwapArcPieceState;
  pieceB: SwapArcPieceState;
  justImpacted: boolean;
} {
  const u = Math.max(0, Math.min(1, uRaw));
  const isHoriz = a.row === b.row;

  // Impact occurs at 38% of the motion, followed by a damped recoil.
  let reach = 0;
  let squash = 0;
  // With rendered pieces, keep the centers apart by their compressed width.
  // The default point model is also used to sample the unrestricted lunge.
  if (reducedMotion) {
    // Keep the tile feedback and let any drag settle directly back home.
    reach = 0;
  } else if (contactSpan > 0) {
    const span = Math.min(0.95, contactSpan);
    const press = Math.max(0, 1 - Math.abs(u - 0.38) / 0.18);
    const compression = press * press * (3 - 2 * press);
    squash = 0.24 * compression - 0.06 * Math.sin(Math.PI * u) * (1 - compression);
    const approach = u < 0.38 ? Math.sin(u / 0.38 * Math.PI / 2) : 1;
    const recoil = Math.min(1, Math.max(0, (u - 0.38) / 0.62));
    const separation = (1 - span * (1 - squash)) * 0.5;
    reach = separation * approach * Math.cos(recoil * Math.PI * 1.5) * (1 - recoil) ** 1.25;
  } else if (u < 0.38) {
    const t = u / 0.38;
    const accel = Math.sin(t * Math.PI * 0.5);
    reach = accel * 0.52;
    // Slight forward stretch during the lunge, transitioning into impact anticipation
    squash = -0.095 * Math.sin(t * Math.PI);
  } else {
    const t = (u - 0.38) / 0.62;
    const decay = Math.exp(-3.15 * t) * (1 - t);
    // Damped cosine completes 1.65 oscillations so pieces bounce past home (-0.12 tile) and spring back
    reach = 0.52 * Math.cos(t * Math.PI * 1.65) * decay;
    // Immediate juicy bonk squash peaking right after impact, then counter-oscillating jelly wobble
    squash = 0.255 * Math.exp(-3.6 * t) * Math.sin(t * Math.PI * 2.15 + 0.35) * (1 - t);
  }

  const wobble = reducedMotion ? 0 : Math.sin(u * Math.PI * 4.2) * Math.pow(1 - u, 1.15) * 0.21;
  const sx = isHoriz ? 1 - squash : 1 + squash * 0.82;
  const sy = isHoriz ? 1 + squash * 0.82 : 1 - squash;

  const pose = {
    pieceA: {
      x: a.col + (b.col - a.col) * reach,
      y: a.row + (b.row - a.row) * reach,
      scaleX: sx,
      scaleY: sy,
      rotation: u >= 1 ? 0 : wobble,
    },
    pieceB: {
      x: b.col + (a.col - b.col) * reach,
      y: b.row + (a.row - b.row) * reach,
      scaleX: sx,
      scaleY: sy,
      rotation: u >= 1 ? 0 : -wobble,
    },
    justImpacted: u >= 0.38,
  };
  if (handoff && !pose.justImpacted) {
    const weight = handoffWeight(u, handoff.progress, 0.38);
    applyHandoff(pose.pieceA, handoff.lead, weight);
    applyHandoff(pose.pieceB, handoff.partner, weight);
  }
  return pose;
}

export interface IdleBreathTransform {
  bobY: number;
  scaleX: number;
  scaleY: number;
  tilt: number;
}

/**
 * Subtle harmonic buoyancy & volume-preserving breathing for Special Candies & Gummi Dragons
 * so power pieces feel alive and magnetic while regular candies stay crisp and readable.
 */
export function computeSpecialIdleBreath(
  time: number,
  row: number,
  col: number,
  special: string,
): IdleBreathTransform {
  if (special === 'none') {
    return { bobY: 0, scaleX: 1, scaleY: 1, tilt: 0 };
  }
  const phase = row * 0.9 + col * 1.35;
  const speed = special === 'color-bomb' ? 3.5 : special === 'drop-target' ? 2.75 : 3.0;
  const wave = Math.sin(time * speed + phase);
  const pulse = special === 'color-bomb' ? 0.044 : special === 'wrapped' ? 0.036 : 0.028;
  return {
    bobY: Math.sin(time * (speed * 0.85) + phase + 0.6) * (special === 'drop-target' ? 0.042 : 0.026),
    scaleX: 1 + wave * pulse,
    scaleY: 1 - wave * pulse * 0.8,
    tilt:
      special === 'fish'
        ? Math.cos(time * 1.75 + phase) * 0.06
        : special === 'drop-target'
          ? Math.cos(time * 2.5 + phase) * 0.055
          : 0,
  };
}

export interface SelectionPulseState {
  scaleX: number;
  scaleY: number;
  bobY: number;
  tilt: number;
  glowAlpha: number;
  haloScale: number;
}

/**
 * Playful elastic levitation & rhythmic breathing for the currently selected candy tile.
 */
export function computeSelectionPulse(time: number, dragged?: CandyPiece): SelectionPulseState {
  // Let the finger take over from the idle animation as the pull grows.
  const pull = dragged ? Math.hypot(dragged.blastX ?? 0, dragged.blastY ?? 0) : 0;
  const floating = Math.max(0, 1 - pull / 0.24);
  const breath = Math.sin(time * 6.8) * floating;
  const bob = Math.sin(time * 5.2) * 0.048;
  return {
    scaleX: 1.085 + breath * 0.044,
    scaleY: 1.085 - breath * 0.034,
    bobY: (-0.052 + bob) * floating,
    tilt: Math.sin(time * 4.4) * 0.072 * floating,
    glowAlpha: 0.66 + 0.28 * Math.sin(time * 6.8),
    haloScale: 1.03 + 0.045 * Math.sin(time * 6.8),
  };
}

export interface FishJumpState {
  /** Visual screen X of the jumping fish */
  x: number;
  /** Visual screen Y of the jumping fish (lifted along each parabolic jump arc) */
  y: number;
  /** Ground-plane shadow X moving steadily across the board beneath the fish */
  shadowX: number;
  /** Ground-plane shadow Y moving steadily across the board beneath the fish */
  shadowY: number;
  /** Parabolic vertical jump altitude above the board plane in pixels */
  jumpHeight: number;
  /** Normalized altitude [0..1] relative to the current jump step's peak height */
  heightNorm: number;
  /** Velocity-aligned pitch angle (radians) — nose up on takeoff, level at apex, nose down on dive */
  heading: number;
  /** Energetic tail-fin flutter [-1..1] */
  tailWag: number;
  /** Whether sprite should be mirrored vertically so dorsal fin stays upright when jumping left */
  facingLeft: boolean;
  /** Stretch/squash + 3D altitude perspective zoom along body axis */
  scaleX: number;
  /** Stretch/squash + 3D altitude perspective zoom across body axis */
  scaleY: number;
  /** Ground shadow scale (shrinks as fish vaults higher) */
  shadowScale: number;
  /** Ground shadow opacity (softens as fish vaults higher) */
  shadowAlpha: number;
  /** Current jumping phase */
  phase: 'crouch' | 'leap' | 'bounce' | 'splashdown';
  /** Active jump step (1 = first hop/bridge, 2 = final approach to target) */
  hopStep: 1 | 2;
  /** Ground-plane X coordinate of the active midway bounce waypoint */
  midX: number;
  /** Ground-plane Y coordinate of the active midway bounce waypoint */
  midY: number;
  /** Step 1 landing waypoint X (3 items from start position) */
  wp1X: number;
  /** Step 1 landing waypoint Y (3 items from start position) */
  wp1Y: number;
  /** Final approach launch waypoint X (3 items from target) */
  wp2X: number;
  /** Final approach launch waypoint Y (3 items from target) */
  wp2Y: number;
}

export const FISH_STEP_DISTANCE_ITEMS = 3;
export const FISH_STEP1_TARGET_DISTANCE_ITEMS = FISH_STEP_DISTANCE_ITEMS;

const SHORT_FISH_LEAPS = [[0.08, 0.45], [0.54, 0.91]] as const;
const LONG_FISH_LEAPS = [[0.08, 0.34], [0.41, 0.59], [0.66, 0.91]] as const;

/** Normalized airborne intervals. Each gap is a turn at the water surface. */
export function fishLeapWindows(distance: number, cellSize: number) {
  return distance <= Math.max(24, cellSize) * FISH_STEP_DISTANCE_ITEMS * 2 + 1e-4
    ? SHORT_FISH_LEAPS : LONG_FISH_LEAPS;
}

function normalizeAngleRad(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a <= -Math.PI) a += Math.PI * 2;
  return a;
}

function blendAnglesShortest(fromAngle: number, toAngle: number, t: number): number {
  const delta = normalizeAngleRad(toAngle - fromAngle);
  return normalizeAngleRad(fromAngle + delta * t);
}

function isFacingLeftForAngle(angle: number, fallbackFacingLeft: boolean): boolean {
  const cosA = Math.cos(angle);
  if (Math.abs(cosA) > 0.1) return cosA < 0;
  return fallbackFacingLeft;
}

function blendBounceAngleSkyward(
  fromAngle: number,
  toAngle: number,
  t: number,
  prevLeft: boolean,
  nextLeft: boolean,
): number {
  const a0 = normalizeAngleRad(fromAngle);
  const a1 = normalizeAngleRad(toAngle);
  let delta = normalizeAngleRad(a1 - a0);
  // When reversing left <-> right on a skyward rebound, avoid dipping nose-down through +PI/2 or flipping through ±PI
  if (prevLeft !== nextLeft && Math.sin(a1) < 0) {
    const midShort = normalizeAngleRad(a0 + delta * 0.5);
    if (Math.sin(midShort) > 0.12) {
      delta = delta > 0 ? delta - Math.PI * 2 : delta + Math.PI * 2;
    }
  }
  return normalizeAngleRad(a0 + delta * t);
}

export interface BoardFishDirectionTransform {
  rotation: number;
  facingLeft: boolean;
}

/**
 * Computes smooth directional nose-follow rotation and upright horizontal flip for a Fish candy
 * while being dragged, swapped, blasted, or falling on the board. Returns neutral (0, false) at rest.
 */
export function computeBoardFishDirectionTransform(
  moveDx: number,
  moveDy: number,
  baseRotation = 0,
): BoardFishDirectionTransform {
  const mag = Math.hypot(moveDx, moveDy);
  if (mag < 0.06) {
    return { rotation: baseRotation, facingLeft: false };
  }
  const blend = Math.min(1, (mag - 0.06) / 0.24);
  const smoothBlend = blend * blend * (3 - 2 * blend);
  const targetAngle = Math.atan2(moveDy, moveDx);
  const facingLeft = Math.abs(Math.cos(targetAngle)) > 0.04 ? Math.cos(targetAngle) < 0 : moveDx < 0;
  const restAngle = facingLeft ? Math.PI : 0;
  const rotation = blendAnglesShortest(restAngle + baseRotation * (1 - smoothBlend), targetAngle, smoothBlend);
  return { rotation, facingLeft };
}

/**
 * Pure parabolic fish jump kinematics guaranteeing:
 * - Step 1 leaps 3 items (3 * cellSize) from the start position.
 * - Final Step leaps 3 items (3 * cellSize) into the target tile.
 * - When dist(start, target) <= 6 items, the circle-circle intersection places a single midway
 *   bounce waypoint simultaneously 3 items from start and 3 items from target (2-step jump).
 * - When dist(start, target) > 6 items, a crisp bridge hop links wp1 (3 items from start) and
 *   wp2 (3 items from target) within the same flight window.
 */
export function computeFishJumpState(
  uRaw: number,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  cellSize: number,
  time = 0,
  lateralArc = 0,
  board?: { originX: number; originY: number; boardWidth: number; boardHeight: number },
): FishJumpState {
  const u = Math.max(0, Math.min(1, uRaw));
  const dx = toX - fromX;
  const dy = toY - fromY;
  const dist = Math.hypot(dx, dy);
  const safeCell = Math.max(24, cellSize);

  const dirX = dist > 0.001 ? dx / dist : 1;
  const dirY = dist > 0.001 ? dy / dist : 0;
  const perpX = -dirY;
  const perpY = dirX;
  const bowSign = lateralArc < 0 ? -1 : 1;

  const stepDist = safeCell * FISH_STEP_DISTANCE_ITEMS;
  const leaps = fishLeapWindows(dist, safeCell);
  const isTwoStep = leaps.length === 2;

  let wp1X: number;
  let wp1Y: number;
  let wp2X: number;
  let wp2Y: number;

  if (isTwoStep) {
    // Exact circle intersection: mid sits 3 items from start AND 3 items from target
    const halfDist = dist * 0.5;
    const h = Math.sqrt(Math.max(0, stepDist * stepDist - halfDist * halfDist));
    wp1X = (fromX + toX) * 0.5 + perpX * bowSign * h;
    wp1Y = (fromY + toY) * 0.5 + perpY * bowSign * h;
    wp2X = wp1X;
    wp2Y = wp1Y;
  } else {
    // Long cross-board flight (> 6 items): wp1 is 3 items from start, wp2 is 3 items from target
    const fwdAngle = Math.atan2(dirY, dirX);
    const backAngle = Math.atan2(-dirY, -dirX);
    const excessItems = (dist - stepDist * 2) / safeCell;
    const latAngle = bowSign * Math.min(0.18, 0.08 + Math.max(0, 0.9 - excessItems) * 0.11);
    wp1X = fromX + Math.cos(fwdAngle + latAngle) * stepDist;
    wp1Y = fromY + Math.sin(fwdAngle + latAngle) * stepDist;
    wp2X = toX + Math.cos(backAngle - latAngle) * stepDist;
    wp2Y = toY + Math.sin(backAngle - latAngle) * stepDist;
  }

  // On short edge routes the three-cell construction can put a bounce
  // outside the playfield. Keep the landing points inside the board.
  if (board) {
    const insetX = Math.min(board.boardWidth / 2, cellSize * 0.58);
    const insetY = Math.min(board.boardHeight / 2, cellSize * 0.58);
    const boundX = (x: number) => Math.max(board.originX + insetX,
      Math.min(board.originX + board.boardWidth - insetX, x));
    const boundY = (y: number) => Math.max(board.originY + insetY,
      Math.min(board.originY + board.boardHeight - insetY, y));
    wp1X = boundX(wp1X);
    wp1Y = boundY(wp1Y);
    wp2X = boundX(wp2X);
    wp2Y = boundY(wp2Y);
  }

  const hop1Dist = Math.hypot(wp1X - fromX, wp1Y - fromY);
  const bridgeDist = Math.hypot(wp2X - wp1X, wp2Y - wp1Y);
  const hopFinalDist = Math.hypot(toX - wp2X, toY - wp2Y);

  const peakHeight1 = Math.min(
    safeCell * 1.32,
    Math.max(safeCell * 0.86, safeCell * 0.68 + hop1Dist * 0.22),
  );
  const peakHeightBridge = Math.min(
    safeCell * 1.18,
    Math.max(safeCell * 0.64, safeCell * 0.52 + bridgeDist * 0.24),
  );
  const peakHeight2 = Math.min(
    safeCell * 1.54,
    Math.max(safeCell * 1.02, safeCell * 0.8 + hopFinalDist * 0.26),
  );

  const overallFacingLeft = dx < -6 ? true : dx > 6 ? false : bowSign < 0;
  const step1Dx = wp1X - fromX;
  const bridgeDx = wp2X - wp1X;
  const step2Dx = toX - wp2X;
  const step1FacingLeft = Math.abs(step1Dx) > 4 ? step1Dx < 0 : overallFacingLeft;
  const bridgeFacingLeft = Math.abs(bridgeDx) > 4 ? bridgeDx < 0 : overallFacingLeft;
  const step2FacingLeft = Math.abs(step2Dx) > 4 ? step2Dx < 0 : overallFacingLeft;

  const evalHopPos = (
    pRaw: number,
    sx: number,
    sy: number,
    ex: number,
    ey: number,
    peakH: number,
    arcSideSign: number,
  ) => {
    const p = Math.max(0, Math.min(1, pRaw));
    const hdx = ex - sx;
    const hdy = ey - sy;
    const hdist = Math.hypot(hdx, hdy);
    const hPerpX = hdist > 0.001 ? -hdy / hdist : perpX;
    const hPerpY = hdist > 0.001 ? hdx / hdist : perpY;

    const horizT =
      p < 0.5
        ? 0.5 * Math.pow(2 * p, 0.94)
        : 1 - 0.5 * Math.pow(2 * (1 - p), 0.96);

    const heightNorm = Math.max(0, 4 * p * (1 - p));
    const desiredHeight = peakH * heightNorm;

    const hopBow = Math.sin(p * Math.PI) * Math.min(safeCell * 0.24, hdist * 0.08) * arcSideSign;
    const gx = sx + hdx * horizT + hPerpX * hopBow;
    const gy = sy + hdy * horizT + hPerpY * hopBow;
    // Compress the arc smoothly near the upper edge. The tangent sampler
    // sees the same curve, so the fish nose follows the visible trajectory.
    const clearance = board ? Math.max(0, gy - board.originY - cellSize * 0.34) : Infinity;
    const jumpHeight = board
      ? clearance * Math.tanh(desiredHeight / Math.max(0.001, clearance))
      : desiredHeight;

    return {
      x: gx,
      y: gy - jumpHeight,
      gx,
      gy,
      jumpHeight,
      heightNorm,
    };
  };

  const evalHopTangentAngle = (
    p: number,
    sx: number,
    sy: number,
    ex: number,
    ey: number,
    peakH: number,
    arcSideSign: number,
  ): { angle: number; vx: number; vy: number } => {
    const eps = 0.005;
    const p0 = Math.max(0, p - eps);
    const p1 = Math.min(1, p + eps);
    const prev = evalHopPos(p0, sx, sy, ex, ey, peakH, arcSideSign);
    const next = evalHopPos(p1, sx, sy, ex, ey, peakH, arcSideSign);
    const vx = next.x - prev.x;
    const vy = next.y - prev.y;
    const angle =
      Math.hypot(vx, vy) > 1e-5
        ? Math.atan2(vy, vx)
        : Math.atan2(ey - sy, ex - sx);
    return { angle, vx, vy };
  };

  const makeLeapFrame = (
    p: number,
    sx: number,
    sy: number,
    ex: number,
    ey: number,
    peakH: number,
    arcSideSign: number,
    fallbackLeft: boolean,
    hopStep: 1 | 2,
    midX: number,
    midY: number,
    isFinalApproach: boolean,
  ): FishJumpState => {
    const cur = evalHopPos(p, sx, sy, ex, ey, peakH, arcSideSign);
    const tan = evalHopTangentAngle(p, sx, sy, ex, ey, peakH, arcSideSign);
    const tailWag = Math.sin(p * Math.PI * (isFinalApproach ? 5.0 : 4.5) + time * (isFinalApproach ? 3.6 : 3.2));
    const facingLeft = isFacingLeftForAngle(tan.angle, fallbackLeft);
    const airZoom = (isFinalApproach ? 1.06 : 1.04) + cur.heightNorm * (isFinalApproach ? 0.28 : 0.24);
    const verticalVelocityStretch = Math.abs(1 - 2 * p) * (isFinalApproach ? 0.11 : 0.09);
    const wagEnv = Math.sin(p * Math.PI);
    const heading = normalizeAngleRad(tan.angle + (facingLeft ? 1 : -1) * tailWag * 0.04 * wagEnv);

    return {
      x: cur.x,
      y: cur.y,
      shadowX: cur.gx,
      shadowY: cur.gy + safeCell * 0.14,
      jumpHeight: cur.jumpHeight,
      heightNorm: cur.heightNorm,
      heading,
      tailWag,
      facingLeft,
      scaleX: airZoom * ((isFinalApproach ? 1.04 : 1.03) + verticalVelocityStretch),
      scaleY: airZoom * ((isFinalApproach ? 0.96 : 0.97) - verticalVelocityStretch * 0.55),
      shadowScale: Math.max(isFinalApproach ? 0.52 : 0.58, 1.0 - cur.heightNorm * (isFinalApproach ? 0.42 : 0.36)),
      shadowAlpha: Math.max(isFinalApproach ? 0.12 : 0.14, 0.36 - cur.heightNorm * (isFinalApproach ? 0.22 : 0.2)),
      phase: 'leap',
      hopStep,
      midX,
      midY,
      wp1X,
      wp1Y,
      wp2X,
      wp2Y,
    };
  };

  const makeBounceFrame = (
    b: number,
    bx: number,
    by: number,
    prevTanAngle: number,
    nextTanAngle: number,
    prevLeft: boolean,
    nextLeft: boolean,
    hopStep: 1 | 2,
  ): FishJumpState => {
    const bounceSquash = Math.sin(b * Math.PI);
    const smoothB = 0.5 - 0.5 * Math.cos(b * Math.PI);
    const blendedAngle = blendBounceAngleSkyward(
      prevTanAngle,
      nextTanAngle,
      smoothB,
      prevLeft,
      nextLeft,
    );
    const facingLeft = isFacingLeftForAngle(blendedAngle, b < 0.5 ? prevLeft : nextLeft);
    return {
      x: bx,
      y: by + safeCell * 0.07 * bounceSquash,
      shadowX: bx,
      shadowY: by + safeCell * 0.14,
      jumpHeight: 0,
      heightNorm: 0,
      heading: blendedAngle,
      tailWag: Math.sin(b * Math.PI * 2.5) * 0.95,
      facingLeft,
      scaleX: 1.04 + bounceSquash * 0.26,
      scaleY: 0.96 - bounceSquash * 0.24,
      shadowScale: 1.02 + bounceSquash * 0.18,
      shadowAlpha: 0.38,
      phase: 'bounce',
      hopStep,
      midX: bx,
      midY: by,
      wp1X,
      wp1Y,
      wp2X,
      wp2Y,
    };
  };

  // Phase 1: Pre-jump spring crouch at origin (u in [0, 0.08))
  const [start, firstHit] = leaps[0];
  if (u < start) {
    const c = u / start;
    const coilEnv = Math.sin(c * Math.PI);
    const launchTan = evalHopTangentAngle(0.005, fromX, fromY, wp1X, wp1Y, peakHeight1, bowSign);
    const launchFacingLeft = isFacingLeftForAngle(launchTan.angle, step1FacingLeft);
    const restAngle = launchFacingLeft ? Math.PI : 0;
    const smoothC = c * c * (3 - 2 * c);
    const crouchHeading = blendAnglesShortest(restAngle, launchTan.angle, smoothC);

    return {
      x: fromX - dirX * safeCell * 0.05 * coilEnv,
      y: fromY + safeCell * 0.06 * coilEnv,
      shadowX: fromX,
      shadowY: fromY + safeCell * 0.14,
      jumpHeight: 0,
      heightNorm: 0,
      heading: crouchHeading,
      tailWag: Math.sin(c * Math.PI * 2.2) * 0.85,
      facingLeft: isFacingLeftForAngle(crouchHeading, launchFacingLeft),
      scaleX: 0.9 + coilEnv * 0.18,
      scaleY: 1.04 - coilEnv * 0.16,
      shadowScale: 1.0 + coilEnv * 0.1,
      shadowAlpha: 0.36,
      phase: 'crouch',
      hopStep: 1,
      midX: wp1X,
      midY: wp1Y,
      wp1X,
      wp1Y,
      wp2X,
      wp2Y,
    };
  }

  const [nextStart, nextHit] = leaps[1];
  if (isTwoStep) {
    // 2-Step Jump: Step 1 (from -> mid) [0.08, 0.45), Bounce [0.45, 0.54), Step 2 (mid -> to) [0.54, 0.91)
    if (u < firstHit) {
      const p = (u - start) / (firstHit - start);
      return makeLeapFrame(p, fromX, fromY, wp1X, wp1Y, peakHeight1, bowSign, step1FacingLeft, 1, wp1X, wp1Y, false);
    }

    if (u < nextStart) {
      const b = (u - firstHit) / (nextStart - firstHit);
      const landTan = evalHopTangentAngle(0.995, fromX, fromY, wp1X, wp1Y, peakHeight1, bowSign);
      const reboundTan = evalHopTangentAngle(0.005, wp1X, wp1Y, toX, toY, peakHeight2, -bowSign);
      return makeBounceFrame(b, wp1X, wp1Y, landTan.angle, reboundTan.angle, step1FacingLeft, step2FacingLeft, b < 0.5 ? 1 : 2);
    }

    if (u < nextHit) {
      const p = (u - nextStart) / (nextHit - nextStart);
      return makeLeapFrame(p, wp1X, wp1Y, toX, toY, peakHeight2, -bowSign, step2FacingLeft, 2, wp1X, wp1Y, true);
    }
  } else {
    const [finalStart, finalHit] = leaps[2];
    // 3-Step Jump (> 6 items): Step 1 (3 items from start) -> Bounce 1 -> Bridge -> Bounce 2 -> Final Step (3 items to target)
    if (u < firstHit) {
      const p = (u - start) / (firstHit - start);
      return makeLeapFrame(p, fromX, fromY, wp1X, wp1Y, peakHeight1, bowSign, step1FacingLeft, 1, wp1X, wp1Y, false);
    }

    if (u < nextStart) {
      const b = (u - firstHit) / (nextStart - firstHit);
      const landTan = evalHopTangentAngle(0.995, fromX, fromY, wp1X, wp1Y, peakHeight1, bowSign);
      const reboundTan = evalHopTangentAngle(0.005, wp1X, wp1Y, wp2X, wp2Y, peakHeightBridge, -bowSign);
      return makeBounceFrame(b, wp1X, wp1Y, landTan.angle, reboundTan.angle, step1FacingLeft, bridgeFacingLeft, 1);
    }

    if (u < nextHit) {
      const p = (u - nextStart) / (nextHit - nextStart);
      return makeLeapFrame(p, wp1X, wp1Y, wp2X, wp2Y, peakHeightBridge, -bowSign, bridgeFacingLeft, 1, wp2X, wp2Y, false);
    }

    if (u < finalStart) {
      const b = (u - nextHit) / (finalStart - nextHit);
      const landTan = evalHopTangentAngle(0.995, wp1X, wp1Y, wp2X, wp2Y, peakHeightBridge, -bowSign);
      const reboundTan = evalHopTangentAngle(0.005, wp2X, wp2Y, toX, toY, peakHeight2, bowSign);
      return makeBounceFrame(b, wp2X, wp2Y, landTan.angle, reboundTan.angle, bridgeFacingLeft, step2FacingLeft, 2);
    }

    if (u < finalHit) {
      const p = (u - finalStart) / (finalHit - finalStart);
      return makeLeapFrame(p, wp2X, wp2Y, toX, toY, peakHeight2, bowSign, step2FacingLeft, 2, wp2X, wp2Y, true);
    }
  }

  // Phase 5: Final splashdown chomp & elastic water-ring impact on target tile (u in [0.91, 1.0])
  const diveStart = leaps[leaps.length - 1][1];
  const k = (u - diveStart) / (1 - diveStart);
  const finalArcSign = isTwoStep ? -bowSign : bowSign;
  const endTan = evalHopTangentAngle(0.995, wp2X, wp2Y, toX, toY, peakHeight2, finalArcSign);
  const diveAngle = endTan.angle;
  const facingLeft = isFacingLeftForAngle(diveAngle, step2FacingLeft);
  const splashSquash = Math.sin(k * Math.PI);

  return {
    x: toX,
    y: toY + safeCell * 0.05 * splashSquash,
    shadowX: toX,
    shadowY: toY + safeCell * 0.14,
    jumpHeight: 0,
    heightNorm: 0,
    heading: diveAngle,
    tailWag: Math.sin(k * Math.PI * 2.5),
    facingLeft,
    scaleX: 1.08 + splashSquash * 0.24,
    scaleY: 0.96 - splashSquash * 0.24,
    shadowScale: 1.04 + splashSquash * 0.22,
    shadowAlpha: 0.36 * (1 - k * 0.5),
    phase: 'splashdown',
    hopStep: 2,
    midX: wp2X,
    midY: wp2Y,
    wp1X,
    wp1Y,
    wp2X,
    wp2Y,
  };
}

export interface FishTargetMarkerState {
  glowRadius: number;
  glowAlpha: number;
  orbitRadius: number;
  orbitAngle: number;
  sparkleScale: number;
  sparkleAlpha: number;
}

/**
 * Computes compact single-tile aqua beacon & converging crosshair glints on a fish's target cell
 * so the destination reads clearly without bloated concentric outer rings.
 */
export function computeFishTargetMarkerState(
  uRaw: number,
  time: number,
  cellSize: number,
): FishTargetMarkerState {
  const u = Math.max(0, Math.min(1, Number.isFinite(uRaw) ? uRaw : 0));
  const t = Number.isFinite(time) ? time : 0;
  const safeCell = Number.isFinite(cellSize) && cellSize > 0 ? Math.max(24, cellSize) : 56;
  const ramp = u < 0.14 ? u / 0.14 : u > 0.9 ? Math.max(0, (1 - u) / 0.1) : 1;
  const approach = u < 0.45 ? u * 0.45 : 0.2025 + ((u - 0.45) / 0.55) * 0.7975;
  const pulse = 1 + Math.sin(t * 10) * 0.06;

  return {
    glowRadius: Math.min(safeCell * 0.38, safeCell * (0.24 + approach * 0.12) * pulse),
    glowAlpha: (0.24 + approach * 0.42) * ramp,
    orbitRadius: safeCell * (0.42 - approach * 0.16),
    orbitAngle: t * 3.8 + approach * 1.4,
    sparkleScale: (0.72 + approach * 0.48) * pulse,
    sparkleAlpha: (0.45 + approach * 0.5) * ramp,
  };
}

export interface CameraImpulseResult {
  offsetX: number;
  offsetY: number;
  tiltRad: number;
}

/**
 * Smooth multi-octave harmonic camera shake blended with directional recoil impulse and
 * subtle rotational micro-tilt so heavy combos, lasers, and explosions feel tactile without jitter.
 */
export function computeCameraImpulse(
  traumaRaw: number,
  time: number,
  kickX = 0,
  kickY = 0,
  enabled = true,
): CameraImpulseResult {
  if (!enabled) {
    return { offsetX: 0, offsetY: 0, tiltRad: 0 };
  }
  const trauma = Math.max(0, Math.min(1, traumaRaw));
  const sq = trauma * trauma;
  const amp = sq * 10.5;
  const harmonicX =
    Math.sin(time * 41.3) * 0.62 + Math.cos(time * 67.1 + 1.1) * 0.38;
  const harmonicY =
    Math.cos(time * 37.7 + 0.5) * 0.62 + Math.sin(time * 61.9 + 2.3) * 0.38;
  const harmonicRot =
    Math.sin(time * 29.4 + 0.8) * 0.7 + Math.cos(time * 47.2) * 0.3;

  const clampedKickX = Math.max(-14, Math.min(14, kickX));
  const clampedKickY = Math.max(-14, Math.min(14, kickY));

  const offsetX = amp * harmonicX + clampedKickX;
  const offsetY = amp * harmonicY + clampedKickY;
  const rawTilt = sq * 0.0085 * harmonicRot + (clampedKickX / 14) * 0.0035;
  const tiltRad = Math.max(-0.012, Math.min(0.012, rawTilt));
  return { offsetX, offsetY, tiltRad };
}

export interface FallMotionStreak {
  alpha: number;
  lengthCells: number;
}

/**
 * Computes luminous vertical motion-streak wake intensity & length behind fast-falling candies.
 */
export function computeFallMotionStreak(
  currentY: number,
  targetRow: number,
  scaleY = 1,
  velocity?: number,
): FallMotionStreak {
  const remaining = targetRow - currentY;
  if (remaining <= 0.08) return { alpha: 0, lengthCells: 0 };
  const speed = velocity === undefined
    ? (scaleY - 1) / 0.13
    : (velocity - 3) / 10.5;
  const intensity = Math.max(0, Math.min(1, speed)) * Math.min(1, (remaining - 0.08) / 0.32);
  return {
    alpha: intensity * 0.54,
    lengthCells: intensity * 0.76,
  };
}

export interface DragAnticipationState {
  leadDx: number;
  leadDy: number;
  partnerDx: number;
  partnerDy: number;
  leadTilt: number;
  partnerTilt: number;
  partnerScale: number;
  tetherAlpha: number;
}

/**
 * Magnetic drag-pull anticipation lean and silk tether pulse between a selected candy
 * and its predicted adjacent swap partner before the swap threshold commits.
 */
export function computeDragAnticipation(
  selected: GridPos,
  dragTarget: GridPos,
  time: number,
): DragAnticipationState {
  const dx = dragTarget.col - selected.col;
  const dy = dragTarget.row - selected.row;
  const pulse = 0.5 + 0.5 * Math.sin(time * 11.5);
  // The physical pull already moves both centers. Only add a slight lean.
  const leadReach = 0.02 + pulse * 0.01;
  const partnerReach = 0.012 + pulse * 0.008;
  const tiltSign = dx !== 0 ? dx : dy;
  return {
    leadDx: dx * leadReach + 0,
    leadDy: dy * leadReach + 0,
    partnerDx: -dx * partnerReach + 0,
    partnerDy: -dy * partnerReach + 0,
    leadTilt: tiltSign * (0.075 + pulse * 0.025) + 0,
    partnerTilt: -tiltSign * (0.055 + pulse * 0.02) + 0,
    partnerScale: 1.065,
    tetherAlpha: 0.45 + pulse * 0.4,
  };
}

/**
 * Smooth elastic pop-in & graceful tail taper multiplier for pooled VFX particles
 * so sparks, droplets, crystals, and confetti bloom organically over their lifetime [0..1].
 */
export function computeParticleScaleEnvelope(
  uRaw: number,
  kind: string,
): number {
  const u = Math.max(0, Math.min(1, uRaw));
  if (kind === 'shockwave-ring') return 1;
  if (kind === 'smoke-puff') {
    const easeOut = 1 - Math.pow(1 - u, 2.1);
    return 0.44 + easeOut * 1.46;
  }
  if (kind === 'lightning-bolt') {
    if (u < 0.14) {
      return 0.72 + (u / 0.14) * 0.48;
    }
    const tail = (u - 0.14) / 0.86;
    return Math.max(0.24, 1.2 * Math.pow(1 - tail, 0.85));
  }
  if (kind === 'star-burst' || kind === 'sugar-crystal') {
    if (u < 0.16) {
      const k = u / 0.16;
      return 0.25 + (1 - Math.pow(1 - k, 3)) * 0.92;
    }
    const tail = (u - 0.16) / 0.84;
    return Math.max(0.12, 1.17 * Math.pow(1 - tail, 0.72));
  }
  if (kind === 'glow-ember' || kind === 'bubble') {
    if (u < 0.2) return 0.35 + (u / 0.2) * 0.72;
    const tail = (u - 0.2) / 0.8;
    return Math.max(0.18, 1.07 * (1 - tail * 0.68));
  }
  if (kind === 'confetti-ribbon' || kind === 'petal-spark') {
    if (u < 0.14) return 0.35 + (u / 0.14) * 0.8;
    const tail = (u - 0.14) / 0.86;
    return Math.max(kind === 'petal-spark' ? 0.18 : 0.35, 1.15 * Math.pow(1 - tail, 0.65));
  }
  // jelly-droplet, crumb, lightning-spark
  if (u < 0.12) return 0.5 + (u / 0.12) * 0.62;
  const tail = (u - 0.12) / 0.88;
  return Math.max(0.16, 1.12 * Math.pow(1 - tail, 0.78));
}

export interface CandyIdleWaveState {
  scaleX: number;
  scaleY: number;
  bobY: number;
}

/**
 * Subtle harmonic diagonal jelly micro-breath across resting candies so the playfield feels
 * lush and alive without ever reducing tile readability.
 */
export function computeCandyIdleWave(
  time: number,
  row: number,
  col: number,
): CandyIdleWaveState {
  const phase = time * 1.85 - row * 0.42 - col * 0.36;
  const wave = Math.sin(phase);
  const amp = 0.013;
  return {
    scaleX: 1 + wave * amp,
    scaleY: 1 - wave * amp * 0.85,
    bobY: Math.cos(phase) * 0.0085,
  };
}

export interface TutorialSwipePhase {
  glideU: number;
  pointerAlpha: number;
  pointerScale: number;
  pressRing: number;
  releaseRing: number;
}

const BOARD_DIM_ROW_SECONDS = 0.28;
const BOARD_DIM_SWEEP_SECONDS = 0.5;
export const BOARD_DIM_LIFT_SECONDS = 0.45;

/**
 * How dark one board row is (0-1) after the last move is spent. The shade rolls down from the
 * top row, and lifts from the bottom up if the player buys more moves (liftLife >= 0).
 */
export function computeBoardDim(life: number, liftLife: number, row: number, rows: number): number {
  const place = rows > 1 ? Math.max(0, Math.min(1, row / (rows - 1))) : 0;
  const ease = (u: number) => {
    const k = Math.max(0, Math.min(1, u));
    return k * k * (3 - 2 * k);
  };
  const down = ease((life - place * BOARD_DIM_SWEEP_SECONDS) / BOARD_DIM_ROW_SECONDS);
  if (!(liftLife >= 0)) return down || 0;
  const lift = ease((liftLife - (1 - place) * 0.25) / (BOARD_DIM_LIFT_SECONDS - 0.25));
  return Math.min(down, 1 - lift) || 0;
}

/** The hand's part of the practice demonstration: press, glide, release, fade. */
export const PRACTICE_SWIPE_SECONDS = 1.48;
/** The swapped candies return home here, after the match has cleared and shown its result. */
export const PRACTICE_RESET_SECONDS = 2.5;
/** One full demonstration, ending in a short rest before it repeats. */
export const PRACTICE_DEMO_SECONDS = 3;

/**
 * Practice swipe guide: press anticipation -> silky curved glide -> release ripple -> fade out,
 * then hold on the destination while the result plays, and go home before the next loop.
 */
export function computeTutorialSwipePhase(time: number): TutorialSwipePhase {
  const cycleT = ((time % PRACTICE_DEMO_SECONDS) + PRACTICE_DEMO_SECONDS) % PRACTICE_DEMO_SECONDS;
  if (cycleT >= PRACTICE_SWIPE_SECONDS) {
    const home = cycleT >= PRACTICE_RESET_SECONDS;
    return {
      glideU: home ? 0 : 1,
      pointerAlpha: 0,
      pointerScale: 1.18,
      pressRing: 0,
      releaseRing: home ? 0 : 1,
    };
  }
  const loopT = cycleT / PRACTICE_SWIPE_SECONDS;
  if (loopT < 0.16) {
    const k = loopT / 0.16;
    const ease = 1 - Math.pow(1 - k, 2.2);
    return {
      glideU: 0,
      pointerAlpha: ease,
      pointerScale: 1.18 - 0.24 * ease,
      pressRing: k,
      releaseRing: 0,
    };
  }
  if (loopT < 0.7) {
    const raw = (loopT - 0.16) / 0.54;
    const cubic = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
    return {
      glideU: cubic,
      pointerAlpha: 1,
      pointerScale: 0.94 + Math.sin(raw * Math.PI) * 0.06,
      pressRing: 0,
      releaseRing: 0,
    };
  }
  if (loopT < 0.88) {
    const hold = (loopT - 0.7) / 0.18;
    return {
      glideU: 1,
      pointerAlpha: 1,
      pointerScale: 0.94 + hold * 0.18,
      pressRing: 0,
      releaseRing: hold,
    };
  }
  const fade = (loopT - 0.88) / 0.12;
  return {
    glideU: 1,
    pointerAlpha: Math.max(0, 1 - fade),
    pointerScale: 1.12 + fade * 0.05,
    pressRing: 0,
    releaseRing: 1,
  };
}

export interface SelectionReticleState {
  bracketInset: number;
  pulseAlpha: number;
  cornerScale: number;
  glintPhase: number;
}

/**
 * Smooth breathing reticle animation for hovered and selected candies: corner jewel brackets
 * gently breathe inward/outward while a soft specular glint orbits the tile corners.
 */
export function computeSelectionReticleState(time: number): SelectionReticleState {
  const wave = 0.5 + 0.5 * Math.sin(time * 5.2);
  return {
    bracketInset: 2.2 - wave * 1.4,
    pulseAlpha: 0.62 + wave * 0.34,
    cornerScale: 0.94 + wave * 0.14,
    glintPhase: ((time * 0.65) % 1 + 1) % 1,
  };
}

export interface HudRingGlowState {
  tipX: number;
  tipY: number;
  showTip: boolean;
  glowAlpha: number;
}

/**
 * Computes the leading-edge spark coordinate on a 48x48 SVG circular progress ring
 * (centered at 24,24 starting at 12 o'clock and sweeping clockwise).
 */
export function computeHudRingGlow(
  progressRaw: number,
  radius: number = 20,
): HudRingGlowState {
  const progress = Math.max(0, Math.min(1, progressRaw));
  const angle = -Math.PI * 0.5 + progress * Math.PI * 2;
  return {
    tipX: 24 + Math.cos(angle) * radius,
    tipY: 24 + Math.sin(angle) * radius,
    showTip: progress > 0.02 && progress < 0.995,
    glowAlpha: progress <= 0.02 ? 0 : Math.min(1, 0.55 + progress * 0.45),
  };
}

export interface BoardCascadeGlowState {
  alpha: number;
  spreadScale: number;
  hueShift: number;
}

/**
 * Computes bounded harmonic perimeter aura around the game board during active cascades
 * and Fever mode so high-energy chains feel radiant without washing out tile contrast.
 */
export function computeBoardCascadeGlow(
  cascadeEnergy: number,
  feverIntensity: number,
  time: number,
): BoardCascadeGlowState {
  const energy = Math.max(0, Math.min(1.3, cascadeEnergy));
  const fever = Math.max(0, Math.min(1.2, feverIntensity));
  const combined = Math.min(1, energy * 0.72 + fever * 0.55);
  if (combined <= 0.03) {
    return { alpha: 0, spreadScale: 1, hueShift: 0 };
  }
  const breath = 0.5 + 0.5 * Math.sin(time * 5.4);
  return {
    alpha: Math.min(0.46, combined * (0.24 + breath * 0.18)),
    spreadScale: 1 + combined * 0.045 + breath * 0.02,
    hueShift: ((time * 48) % 360 + 360) % 360,
  };
}

export interface BoardCornerGlintState {
  scale: number;
  alpha: number;
  rotation: number;
}

/**
 * Staggered jewel-star twinkle for the 4 outer corners of the game board bezel.
 */
export function computeBoardCornerGlint(
  time: number,
  cornerIndex: number,
): BoardCornerGlintState {
  const phase = time * 2.4 + cornerIndex * 1.57;
  const wave = 0.5 + 0.5 * Math.sin(phase);
  const spark = Math.pow(wave, 2.2);
  return {
    scale: 0.72 + spark * 0.58,
    alpha: 0.36 + spark * 0.58,
    rotation: time * 0.55 + cornerIndex * 0.785,
  };
}

export interface ScorePopupArcState {
  scaleX: number;
  scaleY: number;
  alpha: number;
}

export const BASE_POPUP_TEXT_SCALE = 0.5;
export const POPUP_TEXT_SCALE_MULTIPLIER = 1.5;
export const POPUP_TEXT_SCALE = BASE_POPUP_TEXT_SCALE * POPUP_TEXT_SCALE_MULTIPLIER;

/**
 * Elastic pop-in, damped micro-settle, and soft exit lift for floating score & callout popups.
 */
export function computeScorePopupArc(
  progressRaw: number,
  isHero: boolean,
): ScorePopupArcState {
  const p = Math.max(0, Math.min(1, progressRaw));
  const alpha = p < 0.12 ? p / 0.12 : p < 0.74 ? 1 : Math.max(0, 1 - (p - 0.74) / 0.26);
  if (p < 0.14) {
    const k = p / 0.14;
    const easeOut = 1 - Math.pow(1 - k, 3);
    const boost = isHero ? 0.86 : 0.8;
    return {
      scaleX: 0.36 + easeOut * boost,
      scaleY: 0.32 + easeOut * (boost - 0.02),
      alpha,
    };
  }
  if (p < 0.28) {
    const k = (p - 0.14) / 0.14;
    const peakX = isHero ? 1.22 : 1.16;
    const peakY = isHero ? 1.16 : 1.1;
    return {
      scaleX: peakX - k * (peakX - 1.0),
      scaleY: peakY - k * (peakY - 1.0),
      alpha,
    };
  }
  const settle = Math.sin((p - 0.28) * Math.PI * 2.2) * 0.024 * (1 - p);
  const tailLift = p > 0.74 ? ((p - 0.74) / 0.26) * 0.065 : 0;
  return {
    scaleX: 1.0 + settle + tailLift,
    scaleY: 1.0 - settle + tailLift,
    alpha,
  };
}

export interface DiagonalSlideResult {
  x: number;
  vx: number;
  settled: boolean;
  tiltRad: number;
}

/**
 * Physical horizontal slide solver for candies swooping diagonally around blockers.
 * Produces smooth momentum build-up, velocity-coupled banking lean, and crisp touchdown settle.
 */
export function stepDiagonalSlide(
  currentX: number,
  targetCol: number,
  prevVx: number,
  dt: number,
): DiagonalSlideResult {
  const dx = targetCol - currentX;
  if (Math.abs(dx) <= 0.006 && Math.abs(prevVx) <= 0.08) {
    return { x: targetCol, vx: 0, settled: true, tiltRad: 0 };
  }
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const res = stepDampedSpring(currentX, prevVx, targetCol, 280, 24.5, safeDt, -2, 20, 0.006, 0.08);
  const clampedTilt = Math.max(-0.22, Math.min(0.22, -res.velocity * 0.026));
  return {
    x: res.value,
    vx: res.velocity,
    settled: res.settled,
    tiltRad: res.settled ? 0 : clampedTilt,
  };
}

export interface ColumnCompressionWave {
  scaleXDelta: number;
  scaleYDelta: number;
  shearRotKick: number;
}

/**
 * 3-tier volume-preserving elastic jelly shockwave transmitted down resting candies
 * beneath a heavy landing impact.
 */
export function computeColumnCompressionWave(
  impactNormRaw: number,
  tierOffset: number,
): ColumnCompressionWave | null {
  if (tierOffset < 1 || tierOffset > 3) return null;
  const impact = Math.max(0, Math.min(1.2, impactNormRaw));
  if (impact < 0.14) return null;
  const tierGain = tierOffset === 1 ? 0.165 : tierOffset === 2 ? 0.082 : 0.036;
  const cushion = impact * tierGain;
  const velGain = tierOffset === 1 ? 1.0 : tierOffset === 2 ? 0.52 : 0.24;
  return {
    scaleXDelta: cushion,
    scaleYDelta: -cushion * 0.92,
    shearRotKick: (tierOffset % 2 === 1 ? 1 : -1) * 0.055 * impact * velGain,
  };
}

export interface ParticleBounceResult {
  y: number;
  vy: number;
  vx: number;
  bounced: boolean;
  spinKick: number;
}

/**
 * Physical board-floor rebound for heavy debris particles (sugar crystals, jelly droplets, crumbs)
 * with calibrated restitution, tangential friction, and spin impulse.
 */
export function computeParticleBounceStep(
  y: number,
  vy: number,
  vx: number,
  floorY: number,
  restitution = 0.42,
  friction = 0.78,
): ParticleBounceResult {
  if (y < floorY || vy <= 24) {
    return { y, vy, vx, bounced: false, spinKick: 0 };
  }
  const r = Math.max(0.1, Math.min(0.85, restitution));
  const f = Math.max(0.3, Math.min(0.98, friction));
  const nextVx = vx * f;
  const nextVy = -vy * r;
  const spinKick = Math.max(-12, Math.min(12, nextVx * 0.045));
  return {
    y: floorY - (y - floorY) * 0.25,
    vy: nextVy,
    vx: nextVx,
    bounced: true,
    spinKick,
  };
}

export interface PracticeRingPulseState {
  ringScale: number;
  ringAlpha: number;
  orbitAngle: number;
  sparkleAlpha: number;
}

/**
 * Staggered breathing halo & orbiting golden sparkle motion for guided tutorial/practice focus tiles.
 */
export function computePracticeRingPulse(
  time: number,
  cellIndex: number,
): PracticeRingPulseState {
  const phase = time * 4.4 + cellIndex * 0.95;
  const wave = 0.5 + 0.5 * Math.sin(phase);
  return {
    ringScale: 0.96 + wave * 0.085,
    ringAlpha: 0.58 + wave * 0.36,
    orbitAngle: time * 2.15 + cellIndex * 1.3,
    sparkleAlpha: 0.5 + 0.48 * Math.pow(wave, 1.4),
  };
}

export interface MovesUrgencyState {
  active: boolean;
  intensity: number;
  scale: number;
}

/**
 * Gentle rhythmic urgency pulse when remaining moves drop to 5 or fewer.
 */
export function computeMovesUrgencyPulse(
  movesLeft: number,
  time: number,
): MovesUrgencyState {
  if (movesLeft <= 0 || movesLeft > 5) {
    return { active: false, intensity: 0, scale: 1 };
  }
  const severity = (6 - movesLeft) / 5; // 0.2 at 5 moves -> 1.0 at 1 move
  const wave = 0.5 + 0.5 * Math.sin(time * (4.2 + severity * 2.6));
  const intensity = severity * (0.45 + 0.55 * wave);
  return {
    active: true,
    intensity: Math.min(1, intensity),
    scale: 1 + intensity * 0.065,
  };
}

/**
 * Enchanted fairy-tale jewel palette used for colorful fantasy practice halos,
 * orbiting fairy wisps, prismatic swipe ribbons, and iridescent particle accents.
 */
export const FANTASY_PRACTICE_PALETTE = [
  '#ff6ec7', // fairy rose
  '#c084fc', // amethyst lavender
  '#38bdf8', // enchanted aqua
  '#34d399', // pixie mint
  '#fde047', // starlight gold
  '#fb7185', // blossom coral
] as const;

export interface FantasyWispState {
  angle: number;
  radiusScale: number;
  sizeScale: number;
  color: string;
  alpha: number;
}

export interface FantasyPracticeAuraState {
  hueDeg: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  runeAngle: number;
  counterRuneAngle: number;
  auraScale: number;
  shimmerAlpha: number;
  wisps: [FantasyWispState, FantasyWispState, FantasyWispState];
}

/**
 * Computes colorful, living fantasy aura parameters for guided practice cells:
 * smoothly cycling jewel stops, counter-rotating arcane rune angles, and 3 staggered
 * multi-color fairy firefly wisps orbiting each highlighted tile.
 */
export function computeFantasyPracticeAura(
  time: number,
  cellIndex: number,
): FantasyPracticeAuraState {
  const paletteLen = FANTASY_PRACTICE_PALETTE.length;
  const shift = Math.floor(Math.abs(time * 0.65 + cellIndex)) % paletteLen;
  const primaryColor = FANTASY_PRACTICE_PALETTE[shift];
  const secondaryColor = FANTASY_PRACTICE_PALETTE[(shift + 2) % paletteLen];
  const accentColor = FANTASY_PRACTICE_PALETTE[(shift + 4) % paletteLen];

  const breath = 0.5 + 0.5 * Math.sin(time * 3.8 + cellIndex * 1.15);
  const hueDeg = (((time * 52 + cellIndex * 64) % 360) + 360) % 360;

  const makeWisp = (slot: number): FantasyWispState => {
    const speed = slot === 0 ? 1.85 : slot === 1 ? -1.45 : 2.35;
    const angle = time * speed + cellIndex * 1.2 + slot * ((Math.PI * 2) / 3);
    const twinkle = 0.5 + 0.5 * Math.sin(time * (6.2 + slot * 1.7) + cellIndex * 1.9 + slot * 2.1);
    return {
      angle,
      radiusScale: 0.43 + slot * 0.045 + twinkle * 0.055,
      sizeScale: 0.78 + twinkle * 0.48,
      color: FANTASY_PRACTICE_PALETTE[(cellIndex + slot * 2) % paletteLen],
      alpha: 0.55 + twinkle * 0.43,
    };
  };

  return {
    hueDeg,
    primaryColor,
    secondaryColor,
    accentColor,
    runeAngle: time * 0.95 + cellIndex * 0.7,
    counterRuneAngle: -time * 0.72 + cellIndex * 1.1,
    auraScale: 0.96 + breath * 0.08,
    shimmerAlpha: 0.52 + breath * 0.4,
    wisps: [makeWisp(0), makeWisp(1), makeWisp(2)],
  };
}

/**
 * Picks a vibrant fantasy iridescent accent hue harmonized with a seed index
 * so particle bursts sparkle with fairy-tale color depth alongside each candy's native hue.
 */
export function computeFantasyParticleColor(
  seed: number,
  time = 0,
): string {
  const idx =
    ((Math.floor(Math.abs(seed) + Math.abs(time) * 2.2) %
      FANTASY_PRACTICE_PALETTE.length) +
      FANTASY_PRACTICE_PALETTE.length) %
    FANTASY_PRACTICE_PALETTE.length;
  return FANTASY_PRACTICE_PALETTE[idx];
}

export interface LightningBoltPoint {
  x: number;
  y: number;
}

export interface LightningBoltGeometry {
  main: LightningBoltPoint[];
  branch: LightningBoltPoint[] | null;
}

/**
 * Generates a crisp, deterministic jagged zigzag lightning bolt polyline from (0, 0) to (length, 0)
 * plus an optional forked secondary branch for explosion lightning VFX.
 */
export function generateLightningBoltPath(
  length: number,
  segments = 5,
  jitter = 9,
  seed = 1,
): LightningBoltGeometry {
  const safeLen = Math.max(8, length);
  const segCount = Math.max(3, Math.min(10, Math.round(segments)));
  const main: LightningBoltPoint[] = [{ x: 0, y: 0 }];

  for (let i = 1; i < segCount; i++) {
    const t = i / segCount;
    const envelope = Math.sin(t * Math.PI);
    const wave =
      Math.sin(seed * 12.9898 + i * 4.713) * 0.68 +
      Math.cos(seed * 7.233 + i * 9.17) * 0.32;
    main.push({
      x: safeLen * t,
      y: wave * jitter * (0.55 + envelope * 0.75),
    });
  }
  main.push({ x: safeLen, y: 0 });

  // Fork a secondary miniature branch from near the midpoint for longer bolts
  let branch: LightningBoltPoint[] | null = null;
  if (safeLen >= 22 && segCount >= 4) {
    const forkIdx = Math.max(1, Math.floor(segCount * 0.45));
    const origin = main[forkIdx];
    const side = Math.sin(seed * 3.17) >= 0 ? 1 : -1;
    const branchLen = safeLen * 0.36;
    branch = [
      { x: origin.x, y: origin.y },
      {
        x: origin.x + branchLen * 0.52,
        y: origin.y + side * (jitter * 0.75 + branchLen * 0.24),
      },
      {
        x: origin.x + branchLen,
        y: origin.y + side * (jitter * 1.05 + branchLen * 0.42),
      },
    ];
  }

  return { main, branch };
}

export interface ExplosionRippleLayer {
  radiusScale: number;
  blurSpreadScale: number;
  alpha: number;
  rotation: number;
}

/**
 * Computes staggered harmonic shockwave layers for multi-band explosion and supernova blooms
 * so inner plasma flashes peak slightly ahead of wider chromatic smoke & lightning rings.
 */
export function computeExplosionRippleLayers(
  progressRaw: number,
  bandCount = 3,
): ExplosionRippleLayer[] {
  const u = Math.max(0, Math.min(1, progressRaw));
  const count = Math.max(1, Math.min(5, Math.round(bandCount)));
  const layers: ExplosionRippleLayer[] = [];

  for (let i = 0; i < count; i++) {
    const lag = i * 0.09;
    const localU = Math.max(0, Math.min(1, (u - lag * 0.5) / Math.max(0.25, 1 - lag * 0.5)));
    const easeOut = 1 - Math.pow(1 - localU, 2.35);
    const fade =
      localU < 0.14
        ? localU / 0.14
        : Math.max(0, 1 - Math.pow((localU - 0.14) / 0.86, 1.45));
    layers.push({
      radiusScale: 0.28 + easeOut * (1.02 - i * 0.1),
      blurSpreadScale: Math.max(0.28, (1 - localU * 0.55) * (1 - i * 0.12)),
      alpha: fade * (0.86 - i * 0.12),
      rotation: (i % 2 === 0 ? 1 : -1) * localU * (0.9 + i * 0.35),
    });
  }
  return layers;
}

export const PRE_EXPLOSION_OBSTACLE_SHAKE_DURATION = 0.36;

export interface ObstaclePreExplosionShake {
  dx: number;
  dy: number;
  rot: number;
  pulseAlpha: number;
}

/**
 * Pure multi-frequency tremor offset & warning rim pulse for obstacles
 * trembling right before an impending explosion hits their tile.
 */
export function computeObstaclePreExplosionShake(
  time: number,
  row: number,
  col: number,
  progressRaw: number,
  cellSize: number,
): ObstaclePreExplosionShake {
  const progress = Math.max(0, Math.min(1, progressRaw));
  if (progress <= 0.001) {
    return { dx: 0, dy: 0, rot: 0, pulseAlpha: 0 };
  }
  const safeCell = Math.max(24, cellSize);
  const ramp = 0.32 + 0.68 * Math.pow(progress, 0.85);
  const seed = row * 3.17 + col * 4.73;

  const dx =
    (Math.sin(time * 62 + seed) * 0.68 + Math.sin(time * 97 + seed * 1.9) * 0.32) *
    safeCell *
    0.072 *
    ramp;
  const dy =
    (Math.cos(time * 74 + seed * 1.37) * 0.68 + Math.cos(time * 109 + seed * 2.3) * 0.32) *
    safeCell *
    0.058 *
    ramp;
  const rot = Math.sin(time * 51 + seed * 0.85) * 0.072 * ramp;
  const pulseAlpha = Math.max(0, Math.min(1, (0.34 + 0.36 * (0.5 + 0.5 * Math.sin(time * 28 + seed))) * ramp));

  return { dx, dy, rot, pulseAlpha };
}

export const WRAPPED_PRE_EXPLOSION_SHAKE_DURATION = PRE_EXPLOSION_OBSTACLE_SHAKE_DURATION;

export interface WrappedPreExplosionShake {
  dx: number;
  dy: number;
  rot: number;
  scale: number;
  pulseAlpha: number;
}

/**
 * Pure multi-frequency tremor offset, rotational jitter, and energetic charge swell
 * for wrapped candy items shaking right before detonation.
 */
export function computeWrappedPreExplosionShake(
  time: number,
  row: number,
  col: number,
  progressRaw: number,
  cellSize: number,
): WrappedPreExplosionShake {
  const progress = Number.isFinite(progressRaw) ? Math.max(0, Math.min(1, progressRaw)) : 0;
  if (progress <= 0.001) {
    return { dx: 0, dy: 0, rot: 0, scale: 1, pulseAlpha: 0 };
  }
  const safeTime = Number.isFinite(time) ? time : 0;
  const safeCell = Number.isFinite(cellSize) && cellSize > 0 ? Math.max(24, cellSize) : 52;
  const ramp = 0.36 + 0.64 * Math.pow(progress, 0.8);
  const seed = (Number.isFinite(row) ? row : 0) * 4.13 + (Number.isFinite(col) ? col : 0) * 6.41;

  const dx =
    (Math.sin(safeTime * 78 + seed) * 0.66 + Math.sin(safeTime * 119 + seed * 1.7) * 0.34) *
    safeCell *
    0.088 *
    ramp;
  const dy =
    (Math.cos(safeTime * 86 + seed * 1.31) * 0.66 + Math.cos(safeTime * 129 + seed * 2.1) * 0.34) *
    safeCell *
    0.072 *
    ramp;
  const rot = Math.sin(safeTime * 64 + seed * 0.9) * 0.115 * ramp;
  const scale = 1 + 0.13 * Math.pow(progress, 0.72) + Math.sin(safeTime * 42 + seed) * 0.028 * ramp;
  const pulseAlpha = Math.max(
    0,
    Math.min(1, (0.38 + 0.36 * (0.5 + 0.5 * Math.sin(safeTime * 34 + seed))) * ramp),
  );

  return { dx, dy, rot, scale, pulseAlpha };
}

export const EXPLOSION_OBSTACLE_SHAKE_DURATION = 0.56;

/**
 * Computes damped seismic blast-wave shake & warm shock rim pulse for any obstacle
 * located near an active explosion, tapering with both elapsed time and radial distance.
 */
export function computeObstacleExplosionShockShake(
  time: number,
  row: number,
  col: number,
  progressRaw: number,
  cellSize: number,
  distanceCells = 1,
): ObstaclePreExplosionShake {
  const progress = Math.max(0, Math.min(1, progressRaw));
  if (progress <= 0.001 || progress >= 0.999) {
    return { dx: 0, dy: 0, rot: 0, pulseAlpha: 0 };
  }
  const safeCell = Math.max(24, cellSize);
  const attack = progress < 0.08 ? progress / 0.08 : 1;
  const decay = Math.pow(1 - progress, 1.3);
  const distFactor =
    distanceCells <= 1.5 ? 1 : Math.max(0.38, 1 - (distanceCells - 1.5) * 0.24);
  const amp = attack * decay * distFactor;
  const seed = row * 4.13 + col * 6.31;

  const dx =
    (Math.sin(time * 74 + seed) * 0.65 + Math.cos(time * 112 + seed * 1.7) * 0.35) *
    safeCell *
    0.095 *
    amp;
  const dy =
    (Math.cos(time * 82 + seed * 1.29) * 0.65 + Math.sin(time * 118 + seed * 2.1) * 0.35) *
    safeCell *
    0.08 *
    amp;
  const rot = Math.sin(time * 58 + seed * 0.92) * 0.085 * amp;
  const pulseAlpha = Math.max(0, Math.min(1, 0.72 * amp));

  return { dx, dy, rot, pulseAlpha };
}

export const EXPLOSION_SMOKE_DURATION_MULTIPLIER = 2;
export const EXPLOSION_SMOKE_SIZE_MULTIPLIER = 1;

/**
 * Resting board candies cast a grounded contact shadow, whereas flying objective items
 * traveling to the HUD target panel never render a drop/contact shadow.
 */
export function shouldDrawCandyContactShadow(isFlying: boolean): boolean {
  return !isFlying;
}

export interface FlyerFlightState {
  x: number;
  y: number;
  tangentAngle: number;
  bankRotation: number;
  baseScale: number;
  scaleX: number;
  scaleY: number;
  trailAlpha: number;
}

/** Global slow-down factor for objective items flying to the HUD target panel (1.5x slower). */
export const FLYER_DURATION_MULTIPLIER = 1.5;

/**
 * Computes total flight duration (in seconds) for an objective item flying from the board
 * to the HUD target panel, scaled by FLYER_DURATION_MULTIPLIER (1.5x slower).
 */
export function computeFlyerFlightDuration(seq: number, kickDuration = 0): number {
  const safeSeq = Number.isFinite(seq) ? Math.max(0, seq) : 0;
  const safeKick = Number.isFinite(kickDuration) ? Math.max(0, kickDuration) : 0;
  const baseDuration =
    safeKick > 0.001
      ? Math.min(1.26, 0.78 + safeKick)
      : 0.78 + Math.min(0.16, safeSeq * 0.024);
  return baseDuration * FLYER_DURATION_MULTIPLIER;
}

/**
 * Follow a quadratic arc to the HUD. An optional launch velocity in pixels
 * per second carries blast momentum into the first part of the flight.
 */
export function computeFlyerFlightState(
  uRaw: number,
  fromX: number,
  fromY: number,
  ctrlX: number,
  ctrlY: number,
  toX: number,
  toY: number,
  launch?: { vx: number; vy: number; duration: number },
): FlyerFlightState {
  const u = Math.max(0, Math.min(1, uRaw));
  // The first leg of the arc is long. Accelerate through the shorter second
  // leg so the item reaches the counter during the tuck, then stop at u = 1.
  const e = 0.5 * u * (1 + u) + 1.5 * u ** 6 * (1 - u);
  const rate = 0.5 + u + 1.5 * u ** 5 * (6 - 7 * u);
  const inv = 1 - e;
  let x = inv * inv * fromX + 2 * inv * e * ctrlX + e * e * toX;
  let y = inv * inv * fromY + 2 * inv * e * ctrlY + e * e * toY;
  let dx = 2 * (inv * (ctrlX - fromX) + e * (toX - ctrlX)) * rate;
  let dy = 2 * (inv * (ctrlY - fromY) + e * (toY - ctrlY)) * rate;

  if (launch) {
    // The uncorrected starting derivative is control minus start (rate = 0.5).
    // Add only the difference. This basis has unit slope at launch and zero
    // value and slope on arrival. Use its derivative for the heading too.
    const deltaX = launch.vx * launch.duration - (ctrlX - fromX);
    const deltaY = launch.vy * launch.duration - (ctrlY - fromY);
    const carry = u * (1 - u) ** 6;
    const carryRate = (1 - u) ** 5 * (1 - 7 * u);
    x += deltaX * carry;
    y += deltaY * carry;
    dx += deltaX * carryRate;
    dy += deltaY * carryRate;
  }
  const tangentAngle = u === 1 ? Math.atan2(toY - ctrlY, toX - ctrlX) : Math.atan2(dy, dx);

  const baseScale = computeFlyerScale(u);
  const midArc = Math.sin(u * Math.PI);
  // Subtle joyful stretch mid-flight, returning cleanly to uniform scale at u=0 and u=1
  const stretch = 1 + midArc ** 2 * 0.085;
  const scaleX = baseScale * stretch;
  const scaleY = baseScale / Math.sqrt(stretch);

  // Roll through neutral when the arc changes direction.
  const span = Math.max(1, Math.hypot(toX - fromX, toY - fromY));
  const bank = dx / Math.hypot(dx, span * 0.3);
  const bankRotation = midArc ** 2 * (bank * 0.24 + Math.sin(u * Math.PI * 2) * 0.09);

  // Trail fades in quickly on launch and dissolves cleanly before landing on HUD
  const trailAlpha =
    u < 0.08
      ? u / 0.08
      : u > 0.8
        ? Math.max(0, (1 - u) / 0.2)
        : 1;

  return {
    x,
    y,
    tangentAngle,
    bankRotation,
    baseScale,
    scaleX,
    scaleY,
    trailAlpha,
  };
}

/**
 * Computes a deterministic, graceful quadratic Bezier control point for an objective item
 * flying to the HUD target medallion, fanning multi-item bursts outward into crisp twin lanes.
 */
export function computeFlyerArcControlPoint(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  cellSize: number,
  indexInBurst = 0,
): { ctrlX: number; ctrlY: number } {
  const safeCell = Number.isFinite(cellSize) && cellSize > 0 ? Math.max(24, cellSize) : 52;
  const dx = toX - fromX;
  const dy = toY - fromY;
  const dist = Math.hypot(dx, dy);
  const idx = Math.max(0, Math.trunc(indexInBurst));

  // Fan alternating items smoothly outward when multiple items fly in one burst
  const laneRank = Math.floor(idx / 2) % 3;
  const sideBias = Math.abs(dx) > safeCell * 0.45 ? -Math.sign(dx) : -1;
  const altSign = idx % 2 === 0 ? sideBias : -sideBias;
  const lateralBow = altSign * (safeCell * (0.68 + laneRank * 0.36) + Math.min(54, dist * 0.09));

  const midX = (fromX + toX) * 0.5;
  const ctrlX = midX + lateralBow;
  // Keep control point comfortably inside the upper viewport while sweeping cleanly over the HUD medallion
  let ctrlY: number;
  if (fromY > toY + safeCell * 0.5) {
    const spanY = fromY - toY;
    const headroom = Math.max(12, toY - 22);
    const lift = Math.min(headroom, Math.max(12, Math.min(safeCell * 0.42, spanY * 0.08 + 10)));
    ctrlY = Math.max(22, toY - lift);
  } else {
    const loft = Math.max(42, Math.min(safeCell * 1.6, dist * 0.22 + safeCell * 0.45));
    ctrlY = Math.max(22, Math.min(fromY, toY) - loft * 0.55);
  }
  return { ctrlX, ctrlY };
}

/**
 * Computes crisp takeoff pop-lift scale boost when an objective item lifts off its tile.
 */
export function computeFlyerLaunchBoost(uRaw: number): number {
  const u = Math.max(0, Math.min(1, Number.isFinite(uRaw) ? uRaw : 0));
  if (u >= 0.14) return 1;
  return 1 + Math.sin((u / 0.14) * Math.PI) * 0.12;
}

/**
 * Computes subtle final-docking elastic tuck boost as the item lands inside the HUD medallion.
 */
export function computeFlyerDockScaleBoost(uRaw: number): number {
  const u = Math.max(0, Math.min(1, Number.isFinite(uRaw) ? uRaw : 0));
  if (u <= 0.86) return 1;
  const p = (u - 0.86) / 0.14;
  // Crisp micro-swell then snug tuck into the circular target well
  return 1 + Math.sin(p * Math.PI) * 0.14 - p * 0.11;
}

export type FlyerItemCategory = 'fish' | 'obstacle' | 'drop-target' | 'candy';

export interface FlyerOrientationState {
  rotation: number;
  facingLeft: boolean;
  flipY: 1 | -1;
}

/**
 * Computes clean flight rotation and upright orientation per flyer category:
 * - 'fish' swims nose-first along tangentAngle with dorsal fin kept upright (flipY)
 * - 'obstacle' & 'drop-target' tilt gracefully while staying upright and recognizable
 * - 'candy' (normal & striped/wrapped/color-bomb) adds playful arc tilt without upside-down tumble
 */
export function computeFlyerOrientationState(
  category: FlyerItemCategory,
  tangentAngle: number,
  bankRotation: number,
  spinAngle: number,
  uRaw: number,
  fallbackLeft = false,
): FlyerOrientationState {
  const u = Math.max(0, Math.min(1, Number.isFinite(uRaw) ? uRaw : 0));
  const tan = Number.isFinite(tangentAngle) ? tangentAngle : -Math.PI * 0.5;
  const bank = Number.isFinite(bankRotation) ? bankRotation : 0;
  const spin = Number.isFinite(spinAngle) ? spinAngle : 0;

  if (category === 'fish') {
    const facingLeft = isFacingLeftForAngle(tan, fallbackLeft);
    return {
      rotation: normalizeAngleRad(tan + bank * 0.25 + spin * 0.3),
      facingLeft,
      flipY: facingLeft ? -1 : 1,
    };
  }

  if (category === 'obstacle' || category === 'drop-target') {
    return {
      rotation: bank * 0.82 + spin * 0.42 + Math.sin(u * Math.PI) * 0.16,
      facingLeft: false,
      flipY: 1,
    };
  }

  return {
    rotation: bank * 1.1 + spin * 0.72 + Math.sin(u * Math.PI) ** 2 * 0.18,
    facingLeft: false,
    flipY: 1,
  };
}

export interface FlyerBlastSource {
  kind: 'explosion' | 'laser-h' | 'laser-v' | 'lightning';
  x: number;
  y: number;
  radiusPx: number;
  strength?: number;
}

export interface FlyerExplosionKick {
  kickVx: number;
  kickVy: number;
  kickSpin: number;
  kickDuration: number;
  blastStrength: number;
}

/**
 * Computes outward ballistic blast impulse for an objective target item cleared by or near
 * active explosions, striped laser corridors, or Color Bomb lightning strikes.
 */
export function computeFlyerExplosionImpulse(
  fromX: number,
  fromY: number,
  blasts: ReadonlyArray<FlyerBlastSource>,
  cellSize: number,
  seed = 0,
): FlyerExplosionKick {
  if (!blasts || blasts.length === 0) {
    return { kickVx: 0, kickVy: 0, kickSpin: 0, kickDuration: 0, blastStrength: 0 };
  }
  const safeCell = Number.isFinite(cellSize) && cellSize > 0 ? Math.max(24, cellSize) : 52;
  const scaleRatio = safeCell / 56;
  const safeSeed = Number.isFinite(seed) ? Math.abs(Math.round(seed)) : 0;

  let sumVx = 0;
  let sumVy = 0;
  let maxStrength = 0;

  for (let i = 0; i < blasts.length; i++) {
    const blast = blasts[i];
    if (!blast || !Number.isFinite(blast.x) || !Number.isFinite(blast.y)) continue;
    const baseStr = Number.isFinite(blast.strength) ? Math.max(0.1, blast.strength!) : 1;

    if (blast.kind === 'explosion') {
      const dx = fromX - blast.x;
      const dy = fromY - blast.y;
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(safeCell * 2.35, Number.isFinite(blast.radiusPx) ? blast.radiusPx : safeCell * 2.5);
      if (dist > reach) continue;
      const prox = Math.max(0.28, Math.min(1, 1 - dist / (reach * 1.18)));
      const str = baseStr * prox;
      const ang =
        dist > safeCell * 0.14
          ? Math.atan2(dy, dx)
          : (((safeSeed + i * 3) % 8) / 8) * Math.PI * 2 + 0.38;
      const spd = (285 + 165 * prox) * scaleRatio * baseStr;
      sumVx += Math.cos(ang) * spd;
      sumVy += Math.sin(ang) * spd - 68 * scaleRatio * str;
      maxStrength = Math.max(maxStrength, str);
    } else if (blast.kind === 'laser-h' || blast.kind === 'laser-v') {
      const isH = blast.kind === 'laser-h';
      const perpDist = isH ? Math.abs(fromY - blast.y) : Math.abs(fromX - blast.x);
      const reachPerp = safeCell * 1.65;
      if (perpDist > reachPerp) continue;
      const prox = Math.max(0.32, Math.min(1, 1 - perpDist / (reachPerp * 1.2)));
      const str = baseStr * 0.9 * prox;
      const perpSign =
        perpDist > 4
          ? isH
            ? Math.sign(fromY - blast.y)
            : Math.sign(fromX - blast.x)
          : (safeSeed + i) % 2 === 0
            ? 1
            : -1;
      const alongSign = isH ? (fromX >= blast.x ? 1 : -1) : fromY >= blast.y ? 1 : -1;
      const perpSpd = (230 + 130 * prox) * scaleRatio * baseStr;
      const alongSpd = (120 + 85 * prox) * scaleRatio * baseStr;
      if (isH) {
        sumVx += alongSign * alongSpd;
        sumVy += perpSign * perpSpd - 42 * scaleRatio * str;
      } else {
        sumVx += perpSign * perpSpd;
        sumVy += alongSign * alongSpd - 42 * scaleRatio * str;
      }
      maxStrength = Math.max(maxStrength, str);
    } else if (blast.kind === 'lightning') {
      const dx = fromX - blast.x;
      const dy = fromY - blast.y;
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(safeCell * 4.5, Number.isFinite(blast.radiusPx) ? blast.radiusPx : safeCell * 6);
      if (dist > reach) continue;
      const prox = Math.max(0.34, Math.min(1, 1 - dist / (reach * 1.25)));
      const str = baseStr * 0.92 * prox;
      const ang =
        dist > safeCell * 0.14
          ? Math.atan2(dy, dx)
          : (((safeSeed + i * 3) % 8) / 8) * Math.PI * 2 + 0.5;
      const spd = (220 + 135 * prox) * scaleRatio * baseStr;
      sumVx += Math.cos(ang) * spd;
      sumVy += Math.sin(ang) * spd - 55 * scaleRatio * str;
      maxStrength = Math.max(maxStrength, str);
    }
  }

  if (maxStrength <= 0.04) {
    return { kickVx: 0, kickVy: 0, kickSpin: 0, kickDuration: 0, blastStrength: 0 };
  }

  const maxSpd = 520 * scaleRatio;
  const mag = Math.hypot(sumVx, sumVy);
  if (mag > maxSpd) {
    const k = maxSpd / mag;
    sumVx *= k;
    sumVy *= k;
  }

  const spinDir = Math.abs(sumVx) > 8 ? Math.sign(sumVx) : safeSeed % 2 === 0 ? 1 : -1;
  const kickSpin = spinDir * (5.5 + Math.min(7.5, maxStrength * 6.5));
  const kickDuration = Math.min(0.42, 0.25 + maxStrength * 0.14);

  return {
    kickVx: sumVx,
    kickVy: sumVy,
    kickSpin,
    kickDuration,
    blastStrength: maxStrength,
  };
}

export interface FlyerTwoPhaseSpec {
  fromX: number;
  fromY: number;
  ctrlX: number;
  ctrlY: number;
  toX: number;
  toY: number;
  cellSize: number;
  kickVx?: number;
  kickVy?: number;
  kickSpin?: number;
  kickDuration?: number;
}

export interface FlyerTwoPhaseState extends FlyerFlightState {
  phase: 'explosion-recoil' | 'homing';
  spinAngle: number;
  blastProgress: number;
}

/**
 * Evaluates two-phase objective flyer motion:
 * - Phase 1 ('explosion-recoil'): when blasted by an explosion/laser/lightning, the target item
 *   is flung outward along damped ballistic explosion physics with gravity & spin.
 * - Phase 2 ('homing'): transitions continuously from the scattered endpoint into a tangent-steered
 *   quadratic Bezier gliding smoothly into the HUD target medallion.
 */
export function computeFlyerTwoPhaseState(
  lifeRaw: number,
  maxLifeRaw: number,
  spec: FlyerTwoPhaseSpec,
): FlyerTwoPhaseState {
  const maxLife = Math.max(0.05, Number.isFinite(maxLifeRaw) ? maxLifeRaw : 1.44);
  const life = Math.max(0, Math.min(maxLife, Number.isFinite(lifeRaw) ? lifeRaw : 0));
  const kd = Math.max(0, Math.min(maxLife * 0.6, spec.kickDuration ?? 0));

  if (kd <= 0.001) {
    const direct = computeFlyerFlightState(
      life / maxLife,
      spec.fromX,
      spec.fromY,
      spec.ctrlX,
      spec.ctrlY,
      spec.toX,
      spec.toY,
    );
    return {
      ...direct,
      phase: 'homing',
      spinAngle: 0,
      blastProgress: 1,
    };
  }

  const safeCell = Number.isFinite(spec.cellSize) && spec.cellSize > 0 ? Math.max(24, spec.cellSize) : 52;
  const kickVx = spec.kickVx ?? 0;
  const kickVy = spec.kickVy ?? 0;
  const kickSpin = spec.kickSpin ?? 0;
  const kDrag = 4.2;
  const gravity = Math.max(120, safeCell * 4.2);

  const evalBallistic = (t: number) => {
    const decayInt = (1 - Math.exp(-kDrag * t)) / kDrag;
    const expDamp = Math.exp(-kDrag * t);
    const x = spec.fromX + kickVx * decayInt;
    const y = spec.fromY + kickVy * decayInt + 0.5 * gravity * t * t * 0.55;
    const vx = kickVx * expDamp;
    const vy = kickVy * expDamp + gravity * t * 0.55;
    const spinAngle = kickSpin * ((1 - Math.exp(-2.2 * t)) / 2.2);
    return { x, y, vx, vy, spinAngle };
  };

  if (life < kd) {
    const p = life / kd;
    const b = evalBallistic(life);
    const spd = Math.hypot(b.vx, b.vy);
    const tangentAngle = spd > 0.5 ? Math.atan2(b.vy, b.vx) : -Math.PI * 0.5;
    const swell = Math.sin(p * Math.PI) ** 2;
    const baseScale = 1.2 + swell * 0.14;
    const stretch = 1 + Math.min(0.14, (spd / Math.max(120, safeCell * 6)) * 0.12) * swell;
    const scaleX = baseScale * stretch;
    const scaleY = baseScale / Math.sqrt(stretch);
    const trailAlpha = life < 0.04 ? life / 0.04 : 1;

    return {
      x: b.x,
      y: b.y,
      tangentAngle,
      bankRotation: 0,
      baseScale,
      scaleX,
      scaleY,
      trailAlpha,
      phase: 'explosion-recoil',
      spinAngle: b.spinAngle,
      blastProgress: p,
    };
  }

  const end = evalBallistic(kd);
  const duration = maxLife - kd;
  const uHoming = (life - kd) / duration;
  // Keep the assigned side of the fan relative to the new launch point.
  const flight = computeFlyerFlightState(
    uHoming,
    end.x,
    end.y,
    spec.ctrlX + (end.x - spec.fromX) * 0.5,
    spec.ctrlY,
    spec.toX,
    spec.toY,
    { vx: end.vx, vy: end.vy, duration },
  );
  const spinVelocity = kickSpin * Math.exp(-2.2 * kd);
  const spinAngle = end.spinAngle * (1 - uHoming) ** 2 * (1 + 2 * uHoming)
    + spinVelocity * duration * uHoming * (1 - uHoming) ** 6;

  return {
    ...flight,
    trailAlpha: uHoming > 0.84 ? Math.max(0, (1 - uHoming) / 0.16) : 1,
    phase: 'homing',
    spinAngle,
    blastProgress: 1,
  };
}

export interface FlyerTargetScaleInput {
  /** Board tile size in CSS pixels for the originating cell. */
  cellSize: number;
  /** Measured diameter of the destination HUD objective medallion well in CSS pixels. */
  targetSize?: number;
  /** Visual category so candies, fish, drop-targets, and obstacles normalize to the same HUD icon footprint. */
  category?: FlyerItemCategory;
  /** Active flight phase from two-phase explosion recoil vs direct homing. */
  phase?: 'explosion-recoil' | 'homing';
  /** Normalized progress within the explosion recoil phase (0..1). */
  blastProgress?: number;
  /** Optional aerodynamic X scale from computeFlyerFlightState / computeFlyerTwoPhaseState. */
  flightScaleX?: number;
  /** Optional aerodynamic Y scale from computeFlyerFlightState / computeFlyerTwoPhaseState. */
  flightScaleY?: number;
  /** Optional base scale corresponding to flightScaleX / flightScaleY. */
  flightBaseScale?: number;
}

export interface FlyerTargetScaleState {
  /** Uniform visual scale multiplier relative to cellSize. */
  baseScale: number;
  /** X scale multiplier including tapered aerodynamic velocity stretch. */
  scaleX: number;
  /** Y scale multiplier including tapered aerodynamic velocity squash. */
  scaleY: number;
  /** Smooth opacity handoff during final absorption into the HUD medallion (0..1). */
  alpha: number;
  /** Calibrated final dock scale matching the HUD objective icon diameter before tuck. */
  arrivalScale: number;
  /** Enlarged hero scale multiplier as the item flies near the target panel. */
  nearPanelScale: number;
  /** Normalized progress through the final magnetic dock & absorption beat (0..1). */
  dockProgress: number;
}

export const OBSTACLE_NEAR_TARGET_PANEL_SCALE = 0.7;

const FLYER_CATEGORY_SCALE_PROFILES: Record<
  FlyerItemCategory,
  { launchScale: number; peakLift: number; visualFill: number }
> = {
  candy: { launchScale: 1.0, peakLift: 0.16, visualFill: 0.82 },
  fish: { launchScale: 1.0, peakLift: 0.17, visualFill: 0.84 },
  'drop-target': { launchScale: 0.98, peakLift: 0.15, visualFill: 0.88 },
  obstacle: { launchScale: 0.94, peakLift: 0.13, visualFill: 0.92 },
};

/**
 * Computes calibrated, jitter-free visual scale for flying objective items traveling from
 * the game board to the HUD target panel:
 * 1. Launches at exact board parity (no abrupt jump).
 * 2. Glides along a crisp buoyant arc across the board.
 * 3. Candies, fish, and drop targets swell prominently near the HUD target panel, while
 *    flying obstacles smoothly compact down to 0.7x near the target panel so bulky tiles
 *    stay crisp and never crowd the HUD objective bar.
 * 4. Resolves aerodynamic stretch to 1:1 round proportion before docking, then smoothly
 *    tucks into the target medallion with a clean alpha handoff into the arrival burst.
 */
export function computeFlyerTargetScaleState(
  uRaw: number,
  input: FlyerTargetScaleInput,
): FlyerTargetScaleState {
  const u = Number.isFinite(uRaw) ? Math.max(0, Math.min(1, uRaw)) : 0;
  const safeCell = Number.isFinite(input.cellSize) && input.cellSize > 8 ? input.cellSize : 52;
  const safeTargetWell =
    Number.isFinite(input.targetSize) && (input.targetSize as number) > 12
      ? (input.targetSize as number)
      : 46;
  const category: FlyerItemCategory = input.category ?? 'candy';
  const isObstacle = category === 'obstacle';
  const profile = FLYER_CATEGORY_SCALE_PROFILES[category] ?? FLYER_CATEGORY_SCALE_PROFILES.candy;

  // Inner HUD <ObjectiveIcon> spans ~86% of the circular medallion well on dock
  const dockIconDiameter = safeTargetWell * 0.86;
  const arrivalScale = Math.max(
    0.42,
    Math.min(0.98, dockIconDiameter / (safeCell * profile.visualFill)),
  );

  // Candies & non-obstacles swell near the HUD target panel; obstacles compact cleanly to 0.7x
  const nearTargetDiameter = Math.max(safeCell * 1.15, safeTargetWell * 1.56);
  const nearPanelScale = isObstacle
    ? OBSTACLE_NEAR_TARGET_PANEL_SCALE
    : Math.max(
        1.12,
        Math.min(1.54, nearTargetDiameter / (safeCell * profile.visualFill)),
      );

  const launchScale = profile.launchScale;
  const launchCrest = Math.min(1.16, launchScale + profile.peakLift * 0.65);
  const midCruiseScale = isObstacle
    ? Math.max(nearPanelScale, launchScale * 0.88)
    : Math.max(launchScale * 0.96, arrivalScale * 1.08);

  const smoothstep = (edge0: number, edge1: number, x: number): number => {
    const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  let baseScale: number;
  let dockProgress = 0;
  let alpha = 1;

  if (u <= 0.18) {
    // Crisp energetic liftoff spring off the tile
    const t = u / 0.18;
    const easeOut = Math.sin(t * Math.PI * 0.5);
    baseScale = launchScale + (launchCrest - launchScale) * easeOut;
  } else if (u <= 0.48) {
    // Smooth airborne glide transition
    const t = (u - 0.18) / 0.3;
    const eased = t * t * (3 - 2 * t);
    baseScale = launchCrest + (midCruiseScale - launchCrest) * eased;
  } else if (u <= 0.84) {
    // Candies swell into hero scale; obstacles smoothly shrink to 0.7x near the HUD target panel
    const t = (u - 0.48) / 0.36;
    const eased = t * t * (3 - 2 * t);
    baseScale = midCruiseScale + (nearPanelScale - midCruiseScale) * eased;
  } else if (u <= 0.885) {
    // Buoyant apex kiss right beside/at the medallion before magnetic tuck
    dockProgress = (u - 0.84) / 0.16;
    const k = smoothstep(0.84, 0.885, u);
    baseScale = isObstacle
      ? nearPanelScale * (1 - k * 0.015)
      : nearPanelScale * (1 + Math.sin(k * Math.PI) * 0.032 - k * 0.009);
  } else {
    // Smooth magnetic dive into the HUD target medallion center
    dockProgress = (u - 0.84) / 0.16;
    const tuck = (u - 0.885) / 0.115;
    const tuckEase = tuck * tuck * (3 - 2 * tuck);
    const tuckStart = isObstacle ? nearPanelScale * 0.985 : nearPanelScale * 0.991;
    const tuckEnd = isObstacle
      ? Math.min(arrivalScale * 0.85, nearPanelScale * 0.82)
      : arrivalScale * 0.85;
    baseScale = tuckStart + (tuckEnd - tuckStart) * tuckEase;
    const fadeStart = 0.905;
    if (u > fadeStart) {
      const ft = (u - fadeStart) / (1 - fadeStart);
      alpha = Math.max(0.28, 1 - 0.72 * Math.pow(ft, 1.35));
    }
  }

  if (input.phase === 'explosion-recoil') {
    const bp = Number.isFinite(input.blastProgress)
      ? Math.max(0, Math.min(1, input.blastProgress as number))
      : 0.5;
    const recoilCap = isObstacle ? Math.max(baseScale, launchCrest + 0.055) : nearPanelScale;
    baseScale = Math.min(recoilCap, baseScale + Math.sin(bp * Math.PI) ** 2 * 0.055);
  }

  let ratioX = 1;
  let ratioY = 1;
  if (
    Number.isFinite(input.flightScaleX) &&
    Number.isFinite(input.flightScaleY) &&
    Number.isFinite(input.flightBaseScale) &&
    (input.flightBaseScale as number) > 0.01
  ) {
    const rawRx = (input.flightScaleX as number) / (input.flightBaseScale as number);
    const rawRy = (input.flightScaleY as number) / (input.flightBaseScale as number);
    const clampedRx = Math.max(0.92, Math.min(1.12, rawRx));
    const clampedRy = Math.max(0.88, Math.min(1.08, rawRy));
    const aeroFade = 1 - smoothstep(0.72, 0.88, u);
    ratioX = 1 + (clampedRx - 1) * aeroFade;
    ratioY = 1 + (clampedRy - 1) * aeroFade;
  }

  return {
    baseScale,
    scaleX: baseScale * ratioX,
    scaleY: baseScale * ratioY,
    alpha,
    arrivalScale,
    nearPanelScale,
    dockProgress,
  };
}

export interface PracticeSparkleOrbitState {
  angle: number;
  trailAngle: number;
  radiusScale: number;
  scale: number;
  alpha: number;
  color: string;
}

/**
 * Computes silky counter-harmonic orbital sparkle telemetry for tutorial practice highlights
 * and special candy aura sparkles, keeping motion lively, smooth, and bounded.
 */
export function computePracticeSparkleOrbit(
  time: number,
  index: number,
  total = 4,
): PracticeSparkleOrbitState {
  const safeTotal = Math.max(1, Math.round(total));
  const safeIdx = ((Math.round(index) % safeTotal) + safeTotal) % safeTotal;
  const dir = safeIdx % 2 === 0 ? 1 : -1;
  const speed = 1.65 + (safeIdx % 3) * 0.28;
  const phase = (safeIdx * Math.PI * 2) / safeTotal;
  const angle = phase + time * speed * dir;
  const trailAngle = angle - dir * 0.28;
  const twinkle = 0.5 + 0.5 * Math.sin(time * 7.4 + safeIdx * 2.1);
  const breathe = 0.5 + 0.5 * Math.cos(time * 3.1 + safeIdx * 1.3);

  return {
    angle,
    trailAngle,
    radiusScale: 0.43 + breathe * 0.08,
    scale: 0.68 + twinkle * 0.48,
    alpha: 0.48 + twinkle * 0.46,
    color: FANTASY_PRACTICE_PALETTE[safeIdx % FANTASY_PRACTICE_PALETTE.length],
  };
}

/**
 * Smooth harmonic pulse intensity for high-cascade chains (1x..10x+), driving subtle
 * visual breathing on combo popups and cascade blooms without jitter.
 */
export function computeComboPulseEnvelope(cascade: number, time: number): {
  intensity: number;
  scaleBoost: number;
  shimmerAlpha: number;
} {
  const tier = Math.max(0, Math.min(8, cascade - 1));
  const norm = tier / 8;
  const wave = 0.5 + 0.5 * Math.sin(time * (5.2 + norm * 3.4));
  const intensity = Math.min(1, norm * 0.82 + wave * (0.14 + norm * 0.16));
  return {
    intensity,
    scaleBoost: 1 + norm * 0.12 + wave * (0.02 + norm * 0.045),
    shimmerAlpha: Math.min(1, 0.24 + norm * 0.56 + wave * 0.2),
  };
}

export interface PracticeBracketPulseState {
  insetRatio: number;
  lengthRatio: number;
  alpha: number;
  glowScale: number;
}

/**
 * Smooth breathing corner-bracket envelope for interactive Levels 1–5 practice target tiles,
 * framing focus candies crisply without obscuring candy artwork.
 */
export function computePracticeBracketPulse(
  time: number,
  index = 0,
): PracticeBracketPulseState {
  const wave = 0.5 + 0.5 * Math.sin(time * 5.8 + index * 0.9);
  return {
    insetRatio: 0.035 + (1 - wave) * 0.04,
    lengthRatio: 0.2 + wave * 0.06,
    alpha: 0.62 + wave * 0.36,
    glowScale: 0.92 + wave * 0.22,
  };
}

export interface BeamSurgeEnvelopeState {
  primaryU: number;
  secondaryU: number;
  surgeScale: number;
  glintAlpha: number;
  starRotation: number;
}

/**
 * Dual counter-phased plasma surge kinematics for Striped Candy laser beams,
 * giving horizontal and vertical clears crisp luminous momentum.
 */
export function computeBeamSurgeEnvelope(
  time: number,
  seed = 0,
  dir = 1,
): BeamSurgeEnvelopeState {
  const dirOffset = dir > 0 ? 0.45 : 0;
  const primaryU = (((time * 3.25 + seed * 0.13 + dirOffset) % 1) + 1) % 1;
  const secondaryU = (((time * 2.15 + seed * 0.29 + dirOffset + 0.5) % 1) + 1) % 1;
  const flicker = 0.5 + 0.5 * Math.sin(time * 19 + seed * 3.1);
  return {
    primaryU,
    secondaryU,
    surgeScale: 0.88 + flicker * 0.28,
    glintAlpha: 0.55 + flicker * 0.42,
    starRotation: time * 6.4 * (dir >= 0 ? 1 : -1) + seed,
  };
}

/**
 * Computes soft landing micro-spark scale and opacity for candies touching down from tall drops.
 */
export function computeLandingMicroBurstScale(impactNormRaw: number): {
  active: boolean;
  scale: number;
  alpha: number;
} {
  const impact = Math.max(0, Math.min(1, impactNormRaw));
  if (impact < 0.55) {
    return { active: false, scale: 0, alpha: 0 };
  }
  const t = (impact - 0.55) / 0.45;
  return {
    active: true,
    scale: 0.72 + t * 0.48,
    alpha: 0.32 + t * 0.46,
  };
}

export interface PracticeRibbonPulseState {
  u: number;
  scale: number;
  alpha: number;
  color: string;
}

/**
 * Computes smooth flowing luminous comet beads traveling along the Levels 1–5 guided swap ribbon
 * from source tile to destination tile, making practice gestures instantly intuitive.
 */
export function computePracticeRibbonPulse(
  time: number,
  beadIndex: number,
  totalBeads = 3,
): PracticeRibbonPulseState {
  const safeTotal = Math.max(1, Math.round(totalBeads));
  const safeIdx = ((Math.round(beadIndex) % safeTotal) + safeTotal) % safeTotal;
  const rawU = (time * 1.12 + safeIdx / safeTotal) % 1;
  const u = rawU < 0 ? rawU + 1 : rawU;
  // Smooth ease-in-out fade at ribbon endpoints so beads emerge and dissolve seamlessly
  const edgeFade = Math.sin(u * Math.PI);
  const scale = 0.65 + edgeFade * 0.55;
  const alpha = Math.max(0, Math.min(1, 0.25 + edgeFade * 0.75));
  return {
    u,
    scale,
    alpha,
    color: FANTASY_PRACTICE_PALETTE[safeIdx % FANTASY_PRACTICE_PALETTE.length],
  };
}

export interface ShockwaveRippleEnvelope {
  outerRadiusScale: number;
  innerRadiusScale: number;
  coreRadiusScale: number;
  fade: number;
  starOrbitDelta: number;
  starScale: number;
}

const RING_START = 0.2;
const RING_TRAVEL = 0.92;
const RING_EASING = 2.35;
export const BLAST_WAVE_DURATION = 0.34;

// Invert the drawn rim's easing so neighbouring tiles break on contact.
export function blastArrivalSeconds(distanceFraction: number): number {
  const progress = Math.max(0, Math.min(1, (distanceFraction - RING_START) / RING_TRAVEL));
  return BLAST_WAVE_DURATION * (1 - Math.pow(1 - progress, 1 / RING_EASING));
}

/**
 * Triple-layer prismatic shockwave ring envelope with crisp initial punch and smooth harmonic fade.
 */
export function computeShockwaveRippleEnvelope(uRaw: number): ShockwaveRippleEnvelope {
  const u = Math.max(0, Math.min(1, uRaw));
  const easeOut = 1 - Math.pow(1 - u, RING_EASING);
  const innerEase = 1 - Math.pow(1 - u, 1.85);
  const fade = Math.max(0, 1 - u);
  return {
    outerRadiusScale: RING_START + easeOut * RING_TRAVEL,
    innerRadiusScale: 0.16 + innerEase * 0.82,
    coreRadiusScale: 0.12 + easeOut * 0.72,
    fade,
    starOrbitDelta: u * 3.35,
    starScale: Math.max(0, (1 - u * 0.85) * (0.78 + 0.28 * Math.sin(u * Math.PI))),
  };
}

/**
 * Sympathetic radial micro-bounce offset for tiles adjacent to an expanding match or blast wave.
 */
export function computeBoardRippleOffset(
  distCells: number,
  waveRadius: number,
  strength = 1,
): number {
  if (distCells <= 0.05 || strength <= 0) return 0;
  const delta = Math.abs(distCells - waveRadius);
  if (delta >= 1.15) return 0;
  const bell = Math.cos((delta / 1.15) * (Math.PI * 0.5));
  const distFalloff = 1 / (1 + distCells * 0.55);
  return Math.max(0, Math.min(1, bell * bell * distFalloff * strength));
}

export interface PracticeTileHaloState {
  scale: number;
  glowAlpha: number;
  sweepAngle: number;
  liftPx: number;
}

/**
 * Dual-role tile aura choreography for Levels 1–5 guided swaps:
 * - 'source' pulses with a warm inviting lift & rotating specular arc ("drag from here")
 * - 'target' pulses with a counter-phased converging beacon ("drop here")
 */
export function computePracticeTileHalo(
  time: number,
  role: 'source' | 'target',
): PracticeTileHaloState {
  const phase = role === 'source' ? time * 4.4 : time * 4.4 + Math.PI * 0.85;
  const wave = 0.5 + 0.5 * Math.sin(phase);
  if (role === 'source') {
    return {
      scale: 0.96 + wave * 0.14,
      glowAlpha: 0.42 + wave * 0.36,
      sweepAngle: time * 2.4,
      liftPx: wave * 3.5,
    };
  }
  return {
    scale: 1.08 - wave * 0.14,
    glowAlpha: 0.38 + wave * 0.4,
    sweepAngle: -time * 2.1,
    liftPx: 0,
  };
}

export interface StarProgressPreview {
  earnedStars: 0 | 1 | 2 | 3;
  nextStarIndex: 1 | 2 | 3 | null;
  pointsToNextStar: number;
  pct: number;
  star1Pct: number;
  star2Pct: number;
  nearNextStar: boolean;
}

/**
 * Pure star-threshold progress state for HUD meters, powering live next-star countdowns
 * and subtle golden anticipation pulses when the player is within 18% of the next star.
 */
export function computeStarProgressPreview(
  scoreRaw: number,
  thresholds: readonly [number, number, number],
): StarProgressPreview {
  const score = Math.max(0, Math.floor(scoreRaw));
  const t1 = Math.max(1, thresholds[0]);
  const t2 = Math.max(t1 + 1, thresholds[1]);
  const t3 = Math.max(t2 + 1, thresholds[2]);
  const earnedStars: 0 | 1 | 2 | 3 = score >= t3 ? 3 : score >= t2 ? 2 : score >= t1 ? 1 : 0;
  const nextStarIndex: 1 | 2 | 3 | null =
    earnedStars >= 3 ? null : ((earnedStars + 1) as 1 | 2 | 3);
  const nextThreshold = nextStarIndex ? thresholds[nextStarIndex - 1] : t3;
  const prevThreshold = earnedStars === 0 ? 0 : thresholds[earnedStars - 1];
  const pointsToNextStar = nextStarIndex ? Math.max(0, nextThreshold - score) : 0;
  const span = Math.max(1, nextThreshold - prevThreshold);
  const nearNextStar = nextStarIndex !== null && pointsToNextStar > 0 && pointsToNextStar / span <= 0.18;

  return {
    earnedStars,
    nextStarIndex,
    pointsToNextStar,
    pct: Math.min(100, Math.round((score / t3) * 100)),
    star1Pct: Math.min(96, Math.round((t1 / t3) * 100)),
    star2Pct: Math.min(96, Math.round((t2 / t3) * 100)),
    nearNextStar,
  };
}

export interface VfxNovaRaysState {
  rayCount: number;
  rotation: number;
  innerRadiusScale: number;
  outerRadiusScale: number;
  alpha: number;
}

/**
 * Rotating prismatic sunburst ray envelope for radial blooms and high-tier special blasts.
 */
export function computeVfxNovaRays(
  time: number,
  progressRaw: number,
  rayCount = 8,
): VfxNovaRaysState {
  const u = Math.max(0, Math.min(1, progressRaw));
  const easeOut = 1 - Math.pow(1 - u, 2.2);
  const fade = Math.max(0, Math.sin(u * Math.PI) * (1 - u * 0.35));
  return {
    rayCount: Math.max(4, Math.min(12, Math.round(rayCount))),
    rotation: time * 1.85 + easeOut * 0.72,
    innerRadiusScale: 0.14 + easeOut * 0.22,
    outerRadiusScale: 0.45 + easeOut * 0.95,
    alpha: Math.max(0, Math.min(1, fade)),
  };
}

export interface MatchBeamWaveState {
  forwardU: number;
  reverseU: number;
  widthScale: number;
  sparkleAlpha: number;
  forgeRingScale: number;
}

/**
 * Counter-flowing luminous energy beads & filament breathing for match connector beams
 * and special-candy forge convergence rings.
 */
export function computeMatchBeamWave(
  progressRaw: number,
  segmentIndex: number,
  isSpecialForge: boolean,
): MatchBeamWaveState {
  const safeProgress = Number.isFinite(progressRaw) ? progressRaw : 0;
  const safeIndex = Number.isFinite(segmentIndex) ? Math.trunc(segmentIndex) : 0;
  const u = Math.max(0, Math.min(1, safeProgress));
  const phaseShift = (((safeIndex % 6) + 6) % 6) * 0.17;
  const forwardU = (u * (isSpecialForge ? 1.35 : 1.75) + phaseShift) % 1;
  const reverseU = 1 - ((u * 1.45 + phaseShift * 0.8 + 0.35) % 1);
  const pulse = 0.5 + 0.5 * Math.sin((u * 3.5 + phaseShift) * Math.PI);
  const fade = u < 0.15 ? u / 0.15 : Math.max(0, 1 - Math.pow((u - 0.15) / 0.85, 1.3));
  return {
    forwardU,
    reverseU,
    widthScale: (isSpecialForge ? 1.12 : 1.0) + pulse * 0.26,
    sparkleAlpha: Math.max(0, Math.min(1, fade * (0.68 + pulse * 0.32))),
    forgeRingScale: isSpecialForge ? 0.25 + (1 - Math.pow(1 - u, 2.1)) * 0.88 : 0,
  };
}

export interface ColorBombNovaSpokeState {
  orbitAngle: number;
  orbitRadiusScale: number;
  starScale: number;
  shimmerAlpha: number;
}

/**
 * Orbiting prismatic starlet & spoke scintillation state along a Color Bomb nova shockwave rim.
 */
export function computeColorBombNovaSpoke(
  progressRaw: number,
  spokeIndex: number,
  totalSpokes: number,
): ColorBombNovaSpokeState {
  const safeProgress = Number.isFinite(progressRaw) ? progressRaw : 0;
  const safeSpokes = Number.isFinite(totalSpokes) ? totalSpokes : 8;
  const safeIdx = Number.isFinite(spokeIndex) ? Math.trunc(spokeIndex) : 0;
  const u = Math.max(0, Math.min(1, safeProgress));
  const count = Math.max(4, Math.min(16, Math.round(safeSpokes)));
  const idx = ((safeIdx % count) + count) % count;
  const easeOut = 1 - Math.pow(1 - u, 2.3);
  const direction = idx % 2 === 0 ? 1 : -1;
  const baseAngle = (Math.PI * 2 * idx) / count;
  const twinkle = 0.5 + 0.5 * Math.sin(u * Math.PI * 4 + idx * 1.35);
  const fade = u < 0.14 ? u / 0.14 : Math.max(0, 1 - Math.pow((u - 0.14) / 0.86, 1.35));
  return {
    orbitAngle: baseAngle + direction * easeOut * 1.35,
    orbitRadiusScale: 0.22 + easeOut * (idx % 2 === 0 ? 0.86 : 0.72),
    starScale: 0.55 + twinkle * 0.55,
    shimmerAlpha: Math.max(0, Math.min(1, fade * (0.6 + twinkle * 0.4))),
  };
}

export interface PracticeArcChoreographyState {
  arcLiftRatio: number;
  cornerGemScale: number;
  cornerGemAlpha: number;
  filigreeRotation: number;
  shimmerSweepU: number;
}

/**
 * Enchanted arc curvature, corner jewel diamond pulse, and filigree ring motion for
 * Levels 1–5 guided practice highlights.
 */
export function computePracticeArcChoreography(timeSec: number): PracticeArcChoreographyState {
  const t = Number.isFinite(timeSec) ? timeSec : 0;
  const breath = 0.5 + 0.5 * Math.sin(t * 3.8);
  const gemWave = 0.5 + 0.5 * Math.sin(t * 5.6 + 0.7);
  return {
    arcLiftRatio: 0.14 + breath * 0.08,
    cornerGemScale: 0.82 + gemWave * 0.34,
    cornerGemAlpha: 0.64 + gemWave * 0.34,
    filigreeRotation: t * 1.25,
    shimmerSweepU: (((t * 0.78) % 1) + 1) % 1,
  };
}

export interface PracticePointerHaloState {
  haloScale: number;
  haloAlpha: number;
  ringRotation: number;
  glintIntensity: number;
}

/**
 * Faceted crystal pointer halo & specular glint state during guided swap choreography.
 */
export function computePracticePointerHalo(
  timeSec: number,
  glideURaw: number,
): PracticePointerHaloState {
  const t = Number.isFinite(timeSec) ? timeSec : 0;
  const safeGlide = Number.isFinite(glideURaw) ? glideURaw : 0;
  const glideU = Math.max(0, Math.min(1, safeGlide));
  const motionPeak = Math.sin(glideU * Math.PI);
  const twinkle = 0.5 + 0.5 * Math.sin(t * 8.2);
  return {
    haloScale: 1.0 + motionPeak * 0.24 + twinkle * 0.08,
    haloAlpha: 0.56 + motionPeak * 0.32 + twinkle * 0.1,
    ringRotation: t * 3.1 + glideU * Math.PI * 0.75,
    glintIntensity: 0.55 + motionPeak * 0.3 + twinkle * 0.15,
  };
}

export type LeaderboardBadgeTier = 'royal-gold' | 'silver' | 'bronze' | 'standard';

export interface LeaderboardRankBadgeMeta {
  tier: LeaderboardBadgeTier;
  isTopRank: boolean;
  hasCrown: boolean;
  sparkleCount: number;
}

/**
 * Resolves the podium tier, crown presence, and shimmering particle count
 * for a leaderboard rank badge (1-indexed).
 */
export function getLeaderboardRankBadgeMeta(rankRaw: number): LeaderboardRankBadgeMeta {
  const rank = Number.isFinite(rankRaw) ? Math.floor(rankRaw) : 99;
  if (rank === 1) {
    return {
      tier: 'royal-gold',
      isTopRank: true,
      hasCrown: true,
      sparkleCount: 6,
    };
  }
  if (rank === 2) {
    return {
      tier: 'silver',
      isTopRank: true,
      hasCrown: false,
      sparkleCount: 3,
    };
  }
  if (rank === 3) {
    return {
      tier: 'bronze',
      isTopRank: true,
      hasCrown: false,
      sparkleCount: 3,
    };
  }
  return {
    tier: 'standard',
    isTopRank: false,
    hasCrown: false,
    sparkleCount: 0,
  };
}

export interface JuiceSplashLobe {
  angle: number;
  reachScale: number;
  widthScale: number;
  tipRadiusScale: number;
}

export interface JuiceSplashState {
  coreRadiusScale: number;
  ringRadiusScale: number;
  glowAlpha: number;
  syrupAlpha: number;
  lobes: JuiceSplashLobe[];
}

/**
 * Computes multi-lobed glossy candy juice splatter & additive glow aura kinematics
 * across normalized splash progress u in [0, 1].
 */
export function computeJuiceSplashState(
  uRaw: number,
  seedRaw: number,
  lobeCountRaw = 8,
): JuiceSplashState {
  const u = Number.isFinite(uRaw) ? Math.max(0, Math.min(1, uRaw)) : 0;
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  const lobeCount = Number.isFinite(lobeCountRaw)
    ? Math.max(3, Math.min(12, Math.round(lobeCountRaw)))
    : 8;

  const easeOut = 1 - Math.pow(1 - u, 2.4);
  const glowFade =
    u < 0.14 ? u / 0.14 : Math.max(0, 1 - Math.pow((u - 0.14) / 0.86, 1.15));
  const syrupFade =
    u < 0.16 ? u / 0.16 : Math.max(0, 1 - Math.pow((u - 0.16) / 0.84, 1.35));

  const lobes: JuiceSplashLobe[] = [];
  for (let i = 0; i < lobeCount; i++) {
    const hashA = Math.abs(Math.sin(seed * 12.9898 + i * 78.233)) % 1;
    const hashB = Math.abs(Math.sin(seed * 39.346 + i * 19.137)) % 1;
    const angle = (Math.PI * 2 * i) / lobeCount + (hashA - 0.5) * 0.42 + seed * 0.17;
    const lenFactor = 0.72 + hashB * 0.58;
    const widthScale = 0.12 + hashA * 0.08;
    const tipRadiusScale = (0.065 + hashB * 0.055) * (1 - u * 0.36);
    lobes.push({
      angle,
      reachScale: (0.28 + easeOut * 0.86) * lenFactor,
      widthScale,
      tipRadiusScale,
    });
  }

  return {
    coreRadiusScale: 0.24 + easeOut * 0.72,
    ringRadiusScale: 0.32 + easeOut * 1.18,
    glowAlpha: glowFade * 0.92,
    syrupAlpha: syrupFade * 0.88,
    lobes,
  };
}

export interface SwapBurstState {
  trailIntensity: number;
  crossingFlash: number;
  settleBurst: number;
}

/**
 * Computes normalized kinetic glow intensities for swap ribbons, midpoint crossing
 * sparkle flare, and slot-settle snap across swap progress u in [0, 1].
 */
export function computeSwapBurstState(uRaw: number): SwapBurstState {
  const u = Number.isFinite(uRaw) ? Math.max(0, Math.min(1, uRaw)) : 0;
  const trailIntensity = Math.sin(u * Math.PI);
  const crossingFlash = Math.exp(-Math.pow((u - 0.5) / 0.16, 2));
  const settleBurst =
    u >= 0.82 ? Math.sin(((u - 0.82) / 0.18) * Math.PI) : 0;
  return {
    trailIntensity,
    crossingFlash,
    settleBurst,
  };
}

export const CLEAR_TILE_FLASH_DELAY = 0.14;
export const CLEAR_TILE_FLASH_DURATION = 0.5;
export const CLEAR_TILE_FLASH_OPACITY = 0.2;
export const TILE_EXPLOSION_SCALE_DELAY = 0.14;
export const TILE_EXPLOSION_SCALE_DURATION = 0.5;
export const BACKGROUND_TILE_ANIMATION_SCALE = 2;

export interface TileFlashState {
  fillAlpha: number;
  rimAlpha: number;
  glintProgress: number;
  insetFactor: number;
  scale: number;
}

export interface TileExplosionScaleState {
  scale: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  offsetX: number;
  offsetY: number;
  glowAlpha: number;
  shimmerProgress: number;
  elevationPx: number;
}

/**
 * Computes a dynamic 0.14s-delayed, 2x-amplitude background crystal tile shake, scale-down punch,
 * anisotropic squash-and-stretch, micro-tilt shockwave rock, recessed press depth,
 * elastic rebound, and 0.2-start-opacity facet shimmer over a 0.5s duration when an item explodes.
 */
export function computeTileExplosionScaleState(
  uRaw: number,
  intensityRaw = 1,
  tileSign = 1,
): TileExplosionScaleState {
  if (!Number.isFinite(uRaw) || uRaw <= 0 || uRaw >= 1) {
    return {
      scale: 1,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      offsetX: 0,
      offsetY: 0,
      glowAlpha: 0,
      shimmerProgress: -1,
      elevationPx: 0,
    };
  }
  const u = Math.max(0, Math.min(1, uRaw));
  const intensity = Number.isFinite(intensityRaw)
    ? Math.max(0.5, Math.min(1.5, intensityRaw))
    : 1;
  const amp = BACKGROUND_TILE_ANIMATION_SCALE;
  const decay = Math.pow(1 - u, 2.0);
  const primaryWave = -Math.sin(u * Math.PI * 2.45);
  const punchBoost = u < 0.32 ? -0.06 * intensity * Math.sin((u / 0.32) * Math.PI) : 0;
  const delta = (0.22 * intensity * decay * primaryWave + punchBoost) * amp;
  const scale = Math.max(0.45, Math.min(1.16, 1 + delta));

  // Lively 2x anisotropic squash-and-stretch + damped horizontal tremor shake + micro-tilt rock
  const squash = 0.065 * amp * intensity * decay * Math.sin(u * Math.PI * 3.4);
  const scaleX = Math.max(0.42, Math.min(1.24, scale * (1 + squash)));
  const scaleY = Math.max(0.42, Math.min(1.24, scale * (1 - squash)));
  const sign = tileSign < 0 ? -1 : 1;
  const rotation = sign * 0.06 * amp * intensity * decay * Math.sin(u * Math.PI * 2.8);
  const offsetX = sign * 3.0 * amp * intensity * decay * Math.sin(u * Math.PI * 5.6);
  const offsetY = Math.max(0, 1 - scale) * 14;
  // Starts at 0.2 crystal opacity and decays cleanly with impact damping
  const glowAlpha = Math.max(
    0,
    Math.min(CLEAR_TILE_FLASH_OPACITY, decay * CLEAR_TILE_FLASH_OPACITY + Math.abs(delta) * 0.14),
  );
  const shimmerProgress = u < 0.65 ? u / 0.65 : -1;
  const elevationPx = Math.max(0, scale - 1) * 14;

  return {
    scale,
    scaleX,
    scaleY,
    rotation,
    offsetX,
    offsetY,
    glowAlpha,
    shimmerProgress,
    elevationPx,
  };
}

/**
 * Computes normalized progress u in [0, 1] for a delayed crystal tile flash,
 * returning -1 while the tile flash is still waiting through its 0.14s start delay.
 */
export function computeTileFlashProgress(
  elapsed: number,
  delay = CLEAR_TILE_FLASH_DELAY,
  duration = CLEAR_TILE_FLASH_DURATION,
): number {
  if (!Number.isFinite(elapsed)) return -1;
  const safeDelay = Number.isFinite(delay) ? Math.max(0, delay) : CLEAR_TILE_FLASH_DELAY;
  if (elapsed < safeDelay) return -1;
  const safeDuration = Number.isFinite(duration) ? Math.max(0.01, duration) : CLEAR_TILE_FLASH_DURATION;
  return Math.min(1, (elapsed - safeDelay) / safeDuration);
}

/**
 * Computes the 0.5-second pulsing crystal tile flash state behind cleared items
 * across normalized lifetime u in [0, 1], starting immediately at the configured
 * crystal start opacity (default 0.2) at u = 0 and decaying smoothly to 0.
 */
export function computeTileFlashState(
  uRaw: number,
  opacity = CLEAR_TILE_FLASH_OPACITY,
): TileFlashState {
  const u = Number.isFinite(uRaw) ? Math.max(0, Math.min(1, uRaw)) : 0;
  const opacityScale = Number.isFinite(opacity)
    ? Math.max(0, Math.min(1, opacity))
    : CLEAR_TILE_FLASH_OPACITY;
  const easeOut = 1 - Math.pow(1 - u, 2.2);
  const envelope = Math.max(0, 1 - Math.pow(u, 1.35));
  const flashPulse = 0.64 + 0.36 * Math.abs(Math.cos(u * Math.PI * 3.5));
  const scale =
    1 -
    0.1 *
      BACKGROUND_TILE_ANIMATION_SCALE *
      Math.sin(Math.min(1, u / 0.4) * Math.PI) *
      (1 - u * 0.4);
  return {
    fillAlpha: envelope * flashPulse * opacityScale,
    rimAlpha: envelope * (0.68 + 0.32 * flashPulse) * opacityScale,
    glintProgress: u < 0.72 ? u / 0.72 : -1,
    insetFactor: 2 - easeOut * 1.4,
    scale,
  };
}

export type VictoryCelebrationTier = 'standard' | 'high-tier' | 'boss';

export interface VictoryCelebrationContext {
  levelId?: number;
  stars?: number;
  isDailyChallenge?: boolean;
  isRushMode?: boolean;
}

/**
 * Classifies a victory clear into 'standard', 'high-tier', or 'boss' so high-tier
 * and boss clears unlock customized celebratory sweet confetti & glowing particle fireworks.
 */
export function resolveVictoryCelebrationTier(
  difficulty: 'easy' | 'normal' | 'hard' | 'boss',
  context: VictoryCelebrationContext = {},
): VictoryCelebrationTier {
  const stars = Number.isFinite(context.stars) ? Math.max(0, Math.round(context.stars as number)) : 0;
  const levelId = Number.isFinite(context.levelId) ? Math.max(1, Math.round(context.levelId as number)) : 1;

  if (difficulty === 'boss') return 'boss';
  if (context.isRushMode) {
    if (stars >= 3) return 'boss';
    if (stars >= 2) return 'high-tier';
    return 'standard';
  }
  if (difficulty === 'hard' || context.isDailyChallenge) return 'high-tier';
  if (levelId >= 10 && stars >= 3) return 'high-tier';
  return 'standard';
}

export type VictoryConfettiShape =
  | 'ribbon'
  | 'rect'
  | 'diamond'
  | 'foil-circle'
  | 'star'
  | 'candy-wrap'
  | 'gummy-heart'
  | 'sprinkle'
  | 'lollipop-swirl';

export const VICTORY_CONFETTI_PALETTE = [
  '#fde047', // brilliant gold
  '#fbbf24', // burnished gold
  '#fffbeb', // champagne shimmer
  '#ff3b9a', // royal rose
  '#38bdf8', // electric cyan
  '#34d399', // emerald mint
  '#e879f9', // candy orchid
  '#fb923c', // tangerine pop
] as const;

export const VICTORY_SWEET_CONFETTI_PALETTE = [
  '#ff4d9e', // strawberry glaze
  '#fde047', // lemon drop
  '#38bdf8', // cotton candy cyan
  '#34d399', // spearmint candy
  '#c084fc', // grape gummy
  '#fb923c', // peach taffy
  '#f43f5e', // raspberry swirl
  '#f9a8d4', // frosted pink icing
] as const;

export const VICTORY_GOLD_PALETTE = [
  '#ffffff',
  '#fffbeb',
  '#fef08a',
  '#fde047',
  '#fbbf24',
] as const;

export interface VictoryConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  secondaryColor: string;
  shape: VictoryConfettiShape;
  rot: number;
  rotSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  drag: number;
  gravity: number;
  terminalVy: number;
  flutterFreq: number;
  flutterAmp: number;
  flutterPhase: number;
  life: number;
  maxLife: number;
  isGoldFoil: boolean;
}

export interface VictoryMuzzleFlash {
  x: number;
  y: number;
  angle: number;
  life: number;
  maxLife: number;
  maxRadius: number;
}

export interface VictoryGoldSparkle {
  baseX: number;
  baseY: number;
  size: number;
  color: string;
  kind: 'star4' | 'diamond' | 'mote';
  twinkleFreq: number;
  phase: number;
  driftX: number;
  driftY: number;
  rotSpeed: number;
}

export interface VictorySparkleVisual {
  x: number;
  y: number;
  size: number;
  alpha: number;
  rotation: number;
  color: string;
  kind: 'star4' | 'diamond' | 'mote';
}

export type VictoryFireworkStyle = 'peony' | 'willow' | 'ring-star' | 'candy-bloom';

export interface VictoryFireworkPalette {
  name: string;
  core: string;
  primary: string;
  secondary: string;
  halo: string;
}

export const VICTORY_FIREWORK_PALETTES: readonly VictoryFireworkPalette[] = [
  {
    name: 'royal-gold',
    core: '#ffffff',
    primary: '#fde047',
    secondary: '#fb923c',
    halo: 'rgba(253, 224, 71, 0.55)',
  },
  {
    name: 'berry-rose',
    core: '#fff1f2',
    primary: '#ff4d9e',
    secondary: '#e879f9',
    halo: 'rgba(255, 77, 158, 0.52)',
  },
  {
    name: 'sugar-cyan',
    core: '#ecfeff',
    primary: '#22d3ee',
    secondary: '#34d399',
    halo: 'rgba(34, 211, 238, 0.52)',
  },
  {
    name: 'orchid-prism',
    core: '#faf5ff',
    primary: '#c084fc',
    secondary: '#fde047',
    halo: 'rgba(192, 132, 252, 0.52)',
  },
] as const;

export interface VictoryFireworkTrailPoint {
  x: number;
  y: number;
}

export interface VictoryFireworkRocket {
  id: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  age: number;
  fuseDuration: number;
  coreColor: string;
  color: string;
  secondaryColor: string;
  haloColor: string;
  style: VictoryFireworkStyle;
  side: 'left' | 'right';
  exploded: boolean;
  trail: VictoryFireworkTrailPoint[];
}

export interface VictoryFireworkSpark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  coreColor: string;
  haloColor: string;
  life: number;
  maxLife: number;
  drag: number;
  gravity: number;
  twinkleFreq: number;
  twinklePhase: number;
  isInnerCore: boolean;
  hasGlitterTip: boolean;
}

export interface VictoryFireworkBurstRing {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  color: string;
  secondaryColor: string;
}

export interface VictoryFireworkDetonation {
  sparks: VictoryFireworkSpark[];
  ring: VictoryFireworkBurstRing;
}

const VICTORY_FIREWORK_ROCKET_GRAVITY = 260;

function deterministicHash(seed: number, step: number): number {
  const s = Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Generates a realistic ballistic confetti cannon volley launched from the bottom-left
 * or bottom-right viewport corner, fanning across the entire screen with mixed metallic
 * gold foil ribbons, rectangles, diamonds, starlets, and customized sweet candy shapes
 * on high-tier / boss victories.
 */
export function createVictoryCannonBurst(
  widthRaw: number,
  heightRaw: number,
  side: 'left' | 'right',
  volleyIndex = 0,
  countRaw = 24,
  seedBase = 1,
  tier: VictoryCelebrationTier = 'standard',
): VictoryConfettiPiece[] {
  const width = Number.isFinite(widthRaw) && widthRaw > 0 ? Math.max(320, widthRaw) : 1280;
  const height = Number.isFinite(heightRaw) && heightRaw > 0 ? Math.max(320, heightRaw) : 800;
  const count = Number.isFinite(countRaw) ? Math.max(8, Math.min(80, Math.round(countRaw))) : 24;
  const volley = Number.isFinite(volleyIndex) ? Math.max(0, Math.round(volleyIndex)) : 0;
  const seed = (Number.isFinite(seedBase) ? seedBase : 1) + volley * 131 + (side === 'right' ? 997 : 17);
  const isSweetShowcase = tier === 'high-tier' || tier === 'boss';

  const originX = side === 'left' ? width * 0.035 : width * 0.965;
  const originY = volley % 2 === 0 ? height * 0.96 : height * 0.86;
  // Aim inward and steeply upward so trajectories cross the center & top of the full viewport
  const baseAngle = side === 'left' ? -Math.PI * 0.34 : -Math.PI * 0.66;
  const spreadRad = isSweetShowcase ? 0.62 : 0.56;
  const diagScale = Math.hypot(width * 0.72, height);

  const shapes: VictoryConfettiShape[] = isSweetShowcase
    ? [
        'candy-wrap',
        'gummy-heart',
        'sprinkle',
        'lollipop-swirl',
        'candy-wrap',
        'sprinkle',
        'gummy-heart',
        'ribbon',
        'star',
        'diamond',
      ]
    : ['ribbon', 'rect', 'diamond', 'foil-circle', 'star', 'sprinkle', 'candy-wrap'];
  const pieces: VictoryConfettiPiece[] = [];

  for (let i = 0; i < count; i++) {
    const h1 = deterministicHash(seed, i * 7 + 1);
    const h2 = deterministicHash(seed, i * 7 + 2);
    const h3 = deterministicHash(seed, i * 7 + 3);
    const h4 = deterministicHash(seed, i * 7 + 4);
    const h5 = deterministicHash(seed, i * 7 + 5);
    const h6 = deterministicHash(seed, i * 7 + 6);

    const angle = baseAngle + (h1 - 0.5) * spreadRad;
    const speed =
      diagScale *
      (0.68 + h2 * 0.86) *
      (volley === 0 ? 1.04 : volley === 1 ? 0.96 : 0.9) *
      (tier === 'boss' ? 1.05 : 1);
    const isGoldFoil = h3 < (isSweetShowcase ? 0.34 : 0.38);
    const palette = isSweetShowcase ? VICTORY_SWEET_CONFETTI_PALETTE : VICTORY_CONFETTI_PALETTE;
    const color = isGoldFoil
      ? VICTORY_GOLD_PALETTE[Math.floor(h4 * VICTORY_GOLD_PALETTE.length) % VICTORY_GOLD_PALETTE.length]
      : palette[Math.floor(h4 * palette.length) % palette.length];
    const secondaryColor = isGoldFoil
      ? '#ffffff'
      : isSweetShowcase
        ? '#fff7ed'
        : '#fef08a';
    const shape = shapes[Math.floor(h5 * shapes.length) % shapes.length];

    const isSweetShape =
      shape === 'candy-wrap' ||
      shape === 'gummy-heart' ||
      shape === 'sprinkle' ||
      shape === 'lollipop-swirl';

    let pieceW: number;
    let pieceH: number;
    if (isSweetShowcase && isSweetShape) {
      const sweetScale = tier === 'boss' ? 1.24 : 1.14;
      if (shape === 'candy-wrap') {
        pieceW = (8.8 + h6 * 3.8) * sweetScale;
        pieceH = pieceW * 0.54;
      } else if (shape === 'lollipop-swirl') {
        pieceW = (8.0 + h6 * 3.2) * sweetScale;
        pieceH = pieceW;
      } else if (shape === 'gummy-heart') {
        pieceW = (7.6 + h6 * 3.1) * sweetScale;
        pieceH = pieceW * 0.94;
      } else {
        // 'sprinkle' capsule
        pieceW = (6.8 + h6 * 2.8) * sweetScale;
        pieceH = pieceW * 0.4;
      }
    } else {
      const sizeMult = shape === 'ribbon' ? 1.15 : 1.0;
      pieceW = (3.8 + h6 * 3.8) * sizeMult;
      pieceH =
        shape === 'ribbon'
          ? pieceW * (1.55 + h2 * 0.55)
          : shape === 'sprinkle'
            ? pieceW * 0.42
            : shape === 'candy-wrap'
              ? pieceW * 0.56
              : pieceW * (0.55 + h3 * 0.45);
    }

    pieces.push({
      x: originX + (h2 - 0.5) * 18,
      y: originY + (h3 - 0.5) * 18,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      width: pieceW,
      height: pieceH,
      color,
      secondaryColor,
      shape,
      rot: h1 * Math.PI * 2,
      rotSpeed: (h2 - 0.5) * (isSweetShape ? 8.2 : 11.5),
      tiltAngle: h3 * Math.PI * 2,
      tiltSpeed: (isSweetShape ? 2.6 + h4 * 4.0 : 3.8 + h4 * 6.4) * (h5 > 0.5 ? 1 : -1),
      drag: 1.95 + h5 * 1.15,
      gravity: 340 + h6 * 150,
      terminalVy: 135 + h2 * 85,
      flutterFreq: 3.2 + h3 * 3.4,
      flutterAmp: 36 + h4 * 54,
      flutterPhase: h5 * Math.PI * 2,
      life: 0,
      maxLife: (isSweetShowcase ? 4.8 : 4.2) + h6 * 1.6,
      isGoldFoil,
    });
  }

  return pieces;
}

/**
 * Spawns a glowing firework rocket that arcs from the outer bottom viewport margin
 * into an open framing skyburst zone beside or above the victory modal card.
 */
export function createVictoryFireworkRocket(
  widthRaw: number,
  heightRaw: number,
  side: 'left' | 'right',
  salvoIndex = 0,
  tier: VictoryCelebrationTier = 'high-tier',
  seedBase = 1,
): VictoryFireworkRocket {
  const width = Number.isFinite(widthRaw) && widthRaw > 0 ? Math.max(320, widthRaw) : 1280;
  const height = Number.isFinite(heightRaw) && heightRaw > 0 ? Math.max(320, heightRaw) : 800;
  const salvo = Number.isFinite(salvoIndex) ? Math.max(0, Math.round(salvoIndex)) : 0;
  const seed =
    (Number.isFinite(seedBase) ? seedBase : 1) +
    salvo * 211 +
    (side === 'right' ? 733 : 41) +
    (tier === 'boss' ? 509 : 0);

  const h1 = deterministicHash(seed, 1);
  const h2 = deterministicHash(seed, 2);
  const h3 = deterministicHash(seed, 3);
  const h4 = deterministicHash(seed, 4);
  const h5 = deterministicHash(seed, 5);

  const isNarrow = width < 640;
  const startX = side === 'left' ? width * (0.07 + h1 * 0.1) : width * (0.83 + h1 * 0.1);
  const startY = height * 0.99;

  // Frame the central Victory Modal cleanly without detonating directly behind headline text
  const targetX = isNarrow
    ? side === 'left'
      ? width * (0.14 + h2 * 0.18)
      : width * (0.68 + h2 * 0.18)
    : side === 'left'
      ? width * (0.11 + h2 * 0.17)
      : width * (0.72 + h2 * 0.17);

  const targetY = isNarrow
    ? height * (0.08 + h3 * 0.1)
    : height * (0.15 + h3 * 0.34);

  const fuseDuration = 0.38 + h4 * 0.2;
  // Exact ballistic launch velocity so x(T)=targetX, y(T)=targetY under gravity
  const vx = (targetX - startX) / fuseDuration;
  const vy = (targetY - startY - 0.5 * VICTORY_FIREWORK_ROCKET_GRAVITY * fuseDuration * fuseDuration) / fuseDuration;

  const palette =
    VICTORY_FIREWORK_PALETTES[
      (salvo + (side === 'right' ? 2 : 0) + Math.floor(h5 * VICTORY_FIREWORK_PALETTES.length)) %
        VICTORY_FIREWORK_PALETTES.length
    ];
  const styles: VictoryFireworkStyle[] =
    tier === 'boss'
      ? ['candy-bloom', 'ring-star', 'willow', 'peony']
      : ['peony', 'candy-bloom', 'willow', 'ring-star'];
  const style = styles[(salvo + Math.floor(h1 * styles.length)) % styles.length];

  return {
    id: Math.round(seed * 1000) + salvo,
    x: startX,
    y: startY,
    prevX: startX,
    prevY: startY,
    startX,
    startY,
    targetX,
    targetY,
    vx,
    vy,
    age: 0,
    fuseDuration,
    coreColor: palette.core,
    color: palette.primary,
    secondaryColor: palette.secondary,
    haloColor: palette.halo,
    style,
    side,
    exploded: false,
    trail: [{ x: startX, y: startY }],
  };
}

/**
 * Advances a glowing firework rocket by dt seconds and returns true on the exact step
 * it reaches apex detonation.
 */
export function stepVictoryFireworkRocket(
  rocket: VictoryFireworkRocket,
  dtRaw: number,
): boolean {
  if (rocket.exploded) return false;
  const dt = Number.isFinite(dtRaw) ? Math.max(0, Math.min(0.05, dtRaw)) : 0;
  if (dt <= 0) return false;

  rocket.prevX = rocket.x;
  rocket.prevY = rocket.y;
  rocket.age += dt;
  rocket.vy += VICTORY_FIREWORK_ROCKET_GRAVITY * dt;
  rocket.x += rocket.vx * dt;
  rocket.y += rocket.vy * dt;

  rocket.trail.push({ x: rocket.x, y: rocket.y });
  if (rocket.trail.length > 8) {
    rocket.trail.shift();
  }

  if (rocket.age >= rocket.fuseDuration) {
    rocket.exploded = true;
    return true;
  }
  return false;
}

/**
 * Detonates a firework rocket into a layered multi-ring burst of glowing sparks
 * plus an expanding luminous shockwave ring.
 */
export function detonateVictoryFirework(
  rocket: VictoryFireworkRocket,
  tier: VictoryCelebrationTier = 'high-tier',
  seedBase = 1,
): VictoryFireworkDetonation {
  const isBoss = tier === 'boss';
  const seed = (Number.isFinite(seedBase) ? seedBase : 1) + rocket.id * 17;
  const outerCount = isBoss ? 40 : 28;
  const innerCount = isBoss ? 16 : 12;
  const sparks: VictoryFireworkSpark[] = [];

  const baseRadiusSpeed = isBoss ? 300 : 245;

  // Outer radiant firework canopy
  for (let i = 0; i < outerCount; i++) {
    const h1 = deterministicHash(seed, i * 11 + 1);
    const h2 = deterministicHash(seed, i * 11 + 2);
    const h3 = deterministicHash(seed, i * 11 + 3);
    const h4 = deterministicHash(seed, i * 11 + 4);

    const baseAngle = (i / outerCount) * Math.PI * 2;
    const angle = baseAngle + (h1 - 0.5) * 0.14;

    let radialMod = 0.84 + h2 * 0.34;
    if (rocket.style === 'ring-star') {
      // Sculpt a crisp 5-point glowing star bloom
      radialMod = 0.72 + 0.38 * Math.pow(0.5 + 0.5 * Math.cos(angle * 5), 1.4) + h2 * 0.1;
    } else if (rocket.style === 'willow') {
      radialMod = 0.78 + h2 * 0.42;
    } else if (rocket.style === 'candy-bloom') {
      // Alternating long & medium petal rays
      radialMod = (i % 2 === 0 ? 1.12 : 0.76) + h2 * 0.16;
    }

    const speed = baseRadiusSpeed * radialMod;
    const useSecondary = rocket.style === 'candy-bloom' ? i % 2 === 1 : h3 > 0.58;
    const sparkColor = useSecondary ? rocket.secondaryColor : rocket.color;

    sparks.push({
      x: rocket.x,
      y: rocket.y,
      prevX: rocket.x,
      prevY: rocket.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: (isBoss ? 3.4 : 2.9) + h4 * 2.2,
      color: sparkColor,
      coreColor: rocket.coreColor,
      haloColor: rocket.haloColor,
      life: 0,
      maxLife: (rocket.style === 'willow' ? 1.7 : 1.38) + h2 * 0.46,
      drag: rocket.style === 'willow' ? 1.58 + h3 * 0.42 : 2.05 + h3 * 0.6,
      gravity: rocket.style === 'willow' ? 162 + h4 * 42 : 115 + h4 * 38,
      twinkleFreq: 10 + h1 * 12,
      twinklePhase: h2 * Math.PI * 2,
      isInnerCore: false,
      hasGlitterTip: h4 > 0.34 || rocket.style === 'willow',
    });
  }

  // Inner luminous sugar-glitter core burst
  for (let i = 0; i < innerCount; i++) {
    const h1 = deterministicHash(seed + 401, i * 9 + 1);
    const h2 = deterministicHash(seed + 401, i * 9 + 2);
    const h3 = deterministicHash(seed + 401, i * 9 + 3);

    const angle = (i / innerCount) * Math.PI * 2 + (h1 - 0.5) * 0.26;
    const speed = baseRadiusSpeed * (0.36 + h2 * 0.26);
    sparks.push({
      x: rocket.x,
      y: rocket.y,
      prevX: rocket.x,
      prevY: rocket.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2.3 + h3 * 1.5,
      color: i % 2 === 0 ? '#ffffff' : rocket.secondaryColor,
      coreColor: '#ffffff',
      haloColor: rocket.haloColor,
      life: 0,
      maxLife: 0.88 + h2 * 0.34,
      drag: 2.35 + h3 * 0.48,
      gravity: 92 + h1 * 30,
      twinkleFreq: 14 + h3 * 10,
      twinklePhase: h1 * Math.PI * 2,
      isInnerCore: true,
      hasGlitterTip: true,
    });
  }

  return {
    sparks,
    ring: {
      x: rocket.x,
      y: rocket.y,
      life: 0,
      maxLife: isBoss ? 0.78 : 0.66,
      maxRadius: isBoss ? 156 : 124,
      color: rocket.color,
      secondaryColor: rocket.secondaryColor,
    },
  };
}

/**
 * Integrates one physics step for a glowing firework spark with exponential air drag,
 * gentle willow gravity droop, and trail tracking.
 */
export function stepVictoryFireworkSpark(
  spark: VictoryFireworkSpark,
  dtRaw: number,
): void {
  const dt = Number.isFinite(dtRaw) ? Math.max(0, Math.min(0.05, dtRaw)) : 0;
  if (dt <= 0) return;

  spark.prevX = spark.x;
  spark.prevY = spark.y;

  const dragFactor = Math.exp(-spark.drag * dt);
  spark.vx *= dragFactor;
  spark.vy = spark.vy * dragFactor + spark.gravity * dt;
  spark.x += spark.vx * dt;
  spark.y += spark.vy * dt;
  spark.life += dt;
}

/**
 * Integrates one physics step for a confetti piece using exponential air-drag,
 * gravity toward paper terminal velocity, sinusoidal lateral flutter, and 3D tumble.
 */
export function stepVictoryConfettiPiece(
  piece: VictoryConfettiPiece,
  dtRaw: number,
  windTimeRaw: number,
): void {
  const dt = Number.isFinite(dtRaw) ? Math.max(0, Math.min(0.05, dtRaw)) : 0;
  const windTime = Number.isFinite(windTimeRaw) ? windTimeRaw : 0;
  if (dt <= 0) return;

  const dragFactor = Math.exp(-piece.drag * dt);
  piece.vx *= dragFactor;
  piece.vy = piece.vy * dragFactor + piece.gravity * dt;
  if (piece.vy > piece.terminalVy) {
    // Smoothly approach terminal drift speed once cannon momentum decays
    piece.vy = piece.vy + (piece.terminalVy - piece.vy) * Math.min(1, dt * 3.2);
  }

  const flutterVx = Math.sin(windTime * piece.flutterFreq + piece.flutterPhase) * piece.flutterAmp;
  piece.x += (piece.vx + flutterVx) * dt;
  piece.y += piece.vy * dt;
  piece.rot += piece.rotSpeed * dt;
  piece.tiltAngle += piece.tiltSpeed * dt;
  piece.life += dt;
}

export function createVictoryMuzzleFlash(
  widthRaw: number,
  heightRaw: number,
  side: 'left' | 'right',
  volleyIndex = 0,
): VictoryMuzzleFlash {
  const width = Number.isFinite(widthRaw) && widthRaw > 0 ? widthRaw : 1280;
  const height = Number.isFinite(heightRaw) && heightRaw > 0 ? heightRaw : 800;
  const volley = Number.isFinite(volleyIndex) ? Math.max(0, Math.round(volleyIndex)) : 0;
  return {
    x: side === 'left' ? width * 0.035 : width * 0.965,
    y: volley % 2 === 0 ? height * 0.96 : height * 0.86,
    angle: side === 'left' ? -Math.PI * 0.34 : -Math.PI * 0.66,
    life: 0,
    maxLife: 0.42,
    maxRadius: Math.min(115, Math.max(60, Math.min(width, height) * 0.11)),
  };
}

/**
 * Generates full-screen shimmering celebratory gold sparkles distributed across
 * the victory backdrop and gently orbiting the central celebration zone.
 */
export function createVictoryGoldSparkles(
  widthRaw: number,
  heightRaw: number,
  countRaw = 22,
  seedBase = 29,
): VictoryGoldSparkle[] {
  const width = Number.isFinite(widthRaw) && widthRaw > 0 ? widthRaw : 1280;
  const height = Number.isFinite(heightRaw) && heightRaw > 0 ? heightRaw : 800;
  const count = Number.isFinite(countRaw) ? Math.max(6, Math.min(64, Math.round(countRaw))) : 22;
  const seed = Number.isFinite(seedBase) ? seedBase : 29;
  const sparkles: VictoryGoldSparkle[] = [];

  for (let i = 0; i < count; i++) {
    const h1 = deterministicHash(seed, i * 9 + 1);
    const h2 = deterministicHash(seed, i * 9 + 2);
    const h3 = deterministicHash(seed, i * 9 + 3);
    const h4 = deterministicHash(seed, i * 9 + 4);
    const h5 = deterministicHash(seed, i * 9 + 5);
    const h6 = deterministicHash(seed, i * 9 + 6);

    // 45% cluster gracefully in a halo around the central celebration card; 55% span full screen
    let baseX: number;
    let baseY: number;
    if (i % 9 < 4) {
      const haloAngle = h1 * Math.PI * 2;
      const haloRx = width * (0.16 + h2 * 0.24);
      const haloRy = height * (0.18 + h3 * 0.28);
      baseX = width * 0.5 + Math.cos(haloAngle) * haloRx;
      baseY = height * 0.48 + Math.sin(haloAngle) * haloRy;
    } else {
      baseX = width * (0.04 + h1 * 0.92);
      baseY = height * (0.05 + h2 * 0.9);
    }

    const kind: VictoryGoldSparkle['kind'] =
      h4 < 0.54 ? 'star4' : h4 < 0.82 ? 'diamond' : 'mote';

    sparkles.push({
      baseX,
      baseY,
      size: kind === 'mote' ? 2.2 + h5 * 2.6 : 3.8 + h5 * 5.2,
      color: VICTORY_GOLD_PALETTE[Math.floor(h6 * VICTORY_GOLD_PALETTE.length) % VICTORY_GOLD_PALETTE.length],
      kind,
      twinkleFreq: 2.1 + h3 * 2.8,
      phase: h2 * Math.PI * 2,
      driftX: (h5 - 0.5) * 24,
      driftY: -12 - h6 * 22,
      rotSpeed: (h4 - 0.5) * 1.4,
    });
  }

  return sparkles;
}

/**
 * Evaluates a gold sparkle's animated twinkle scale, opacity, subtle buoyant drift,
 * and crystalline spin at a given elapsed time (seconds).
 */
export function computeVictorySparkleVisual(
  sparkle: VictoryGoldSparkle,
  timeSecRaw: number,
  widthRaw: number,
  heightRaw: number,
): VictorySparkleVisual {
  const timeSec = Number.isFinite(timeSecRaw) ? Math.max(0, timeSecRaw) : 0;
  const width = Number.isFinite(widthRaw) && widthRaw > 0 ? widthRaw : 1280;
  const height = Number.isFinite(heightRaw) && heightRaw > 0 ? heightRaw : 800;

  const wave = 0.5 + 0.5 * Math.sin(timeSec * sparkle.twinkleFreq + sparkle.phase);
  const flare = Math.pow(wave, 1.8);

  const rawX = sparkle.baseX + Math.sin(timeSec * 0.9 + sparkle.phase) * sparkle.driftX;
  const rawY = sparkle.baseY + ((timeSec * sparkle.driftY) % Math.max(120, height * 0.25));
  const x = ((rawX % width) + width) % width;
  const y = ((rawY % height) + height) % height;

  return {
    x,
    y,
    size: sparkle.size * (0.55 + flare * 0.72),
    alpha: Math.max(0.08, Math.min(1, 0.18 + flare * 0.82)),
    rotation: sparkle.phase + timeSec * sparkle.rotSpeed,
    color: sparkle.color,
    kind: sparkle.kind,
  };
}

export interface LandingLateralRipple {
  dvx: number;
  rotKick: number;
  scaleXDelta: number;
  scaleYDelta: number;
}

/**
 * Computes lateral gelatin shear transmitted to immediate left/right neighbor candies
 * when a heavy candy touches down from a fall (dirSign = -1 for left, +1 for right).
 */
export function computeLandingLateralRipple(
  impactNormRaw: number,
  dirSign: -1 | 1,
): LandingLateralRipple | null {
  if (!Number.isFinite(impactNormRaw) || impactNormRaw <= 0.32) return null;
  const strength = Math.min(1, (impactNormRaw - 0.32) / 0.68);
  const sign = dirSign < 0 ? -1 : 1;
  return {
    dvx: sign * (0.55 + 0.95 * strength),
    rotKick: sign * (0.38 + 0.62 * strength),
    scaleXDelta: -0.035 * strength,
    scaleYDelta: 0.042 * strength,
  };
}

export interface ParticleTrailSegment {
  visible: boolean;
  tailX: number;
  tailY: number;
  width: number;
  alpha: number;
}

/**
 * Computes a velocity-aligned luminous motion trail behind fast-moving explosion shards
 * so high-speed fragments streak cleanly while slow particles stay crisp.
 */
export function computeParticleTrailSegment(
  x: number,
  y: number,
  vx: number,
  vy: number,
  size: number,
  alphaRaw: number,
): ParticleTrailSegment {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(vx) ||
    !Number.isFinite(vy) ||
    !Number.isFinite(size)
  ) {
    return { visible: false, tailX: x || 0, tailY: y || 0, width: 0, alpha: 0 };
  }
  const speed = Math.hypot(vx, vy);
  if (speed < 130 || alphaRaw <= 0.05) {
    return { visible: false, tailX: x, tailY: y, width: 0, alpha: 0 };
  }
  const speedFactor = Math.min(1, (speed - 130) / 420);
  const trailLen = Math.min(34, Math.max(5, speed * 0.042));
  const inv = 1 / speed;
  return {
    visible: true,
    tailX: x - vx * inv * trailLen,
    tailY: y - vy * inv * trailLen,
    width: Math.max(1.3, size * (0.42 + 0.32 * speedFactor)),
    alpha: Math.max(0, Math.min(0.82, alphaRaw * (0.34 + 0.44 * speedFactor))),
  };
}

export interface SpecialKineticAuraState {
  active: boolean;
  pulse: number;
  orbitAngle: number;
  sweepOffset: number;
  ringScale: number;
  alpha: number;
}

/**
 * Computes subtle living kinetic energy parameters for Special Candies resting on the board
 * so Striped, Wrapped, Color Bomb, and Fish pieces radiate tactile readable power.
 */
export function computeSpecialKineticAura(
  special: string,
  timeSecRaw: number,
  phaseRaw = 0,
): SpecialKineticAuraState {
  if (
    special !== 'striped-h' &&
    special !== 'striped-v' &&
    special !== 'wrapped' &&
    special !== 'color-bomb' &&
    special !== 'fish'
  ) {
    return { active: false, pulse: 0, orbitAngle: 0, sweepOffset: 0, ringScale: 1, alpha: 0 };
  }
  const t = Number.isFinite(timeSecRaw) ? Math.max(0, timeSecRaw) : 0;
  const phase = Number.isFinite(phaseRaw) ? phaseRaw : 0;
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.4 + phase);
  const orbitSpeed = special === 'color-bomb' ? 2.4 : special === 'fish' ? 1.85 : 1.5;
  const sweepCycle = ((t * 1.15 + phase * 0.17) % 1 + 1) % 1;
  return {
    active: true,
    pulse,
    orbitAngle: t * orbitSpeed + phase,
    sweepOffset: sweepCycle * 2 - 1, // -1 .. +1 along blast axis
    ringScale: 0.94 + pulse * 0.14,
    alpha: special === 'color-bomb' ? 0.42 + pulse * 0.36 : 0.28 + pulse * 0.32,
  };
}

export interface CascadeSurgeState {
  active: boolean;
  glowAlpha: number;
  strokeWidth: number;
  shimmerPhase: number;
}

/**
 * Evaluates board-bezel cascade surge visuals driven by GameVfxState.cascadeEnergy [0..1.25].
 */
export function computeCascadeSurgeState(
  cascadeEnergyRaw: number,
  timeSecRaw: number,
): CascadeSurgeState {
  const energy = Number.isFinite(cascadeEnergyRaw) ? Math.max(0, Math.min(1.25, cascadeEnergyRaw)) : 0;
  if (energy <= 0.03) {
    return { active: false, glowAlpha: 0, strokeWidth: 0, shimmerPhase: 0 };
  }
  const t = Number.isFinite(timeSecRaw) ? Math.max(0, timeSecRaw) : 0;
  const norm = Math.min(1, energy / 1.1);
  const ripple = 0.72 + 0.28 * Math.sin(t * 11.5);
  return {
    active: true,
    glowAlpha: Math.min(0.88, (0.24 + norm * 0.58) * ripple),
    strokeWidth: 3.4 + norm * 4.2,
    shimmerPhase: (t * 1.4) % 1,
  };
}

export interface LowMovesUrgencyState {
  active: boolean;
  /** Edge vignette peak opacity [0..0.32] */
  alpha: number;
  /** Smooth heartbeat wave [0..1] */
  pulse: number;
}

/**
 * Pure tension vignette envelope when the player is down to 5 or fewer moves in classic mode.
 * Scales smoothly in intensity and pulse tempo from 5 moves down to 1 move.
 */
export function computeLowMovesUrgency(
  movesLeft: number,
  time: number,
): LowMovesUrgencyState {
  if (!Number.isFinite(movesLeft) || movesLeft <= 0 || movesLeft > 5) {
    return { active: false, alpha: 0, pulse: 0 };
  }
  const severity = (6 - movesLeft) / 5;
  const tempo = 3.2 + severity * 2.8;
  const pulse = 0.5 + 0.5 * Math.sin(time * tempo);
  const alpha = Math.min(0.32, (0.07 + severity * 0.14) * (0.68 + 0.32 * pulse));
  return { active: true, alpha, pulse };
}

export interface ComboChainBadgeMeta {
  label: string;
  tier: 'chain' | 'surge' | 'blitz' | 'frenzy';
}

/**
 * Maps an active cascade combo count (>= 2) to a concise escalating HUD callout label and tier.
 */
export function getComboChainMeta(combo: number): ComboChainBadgeMeta | null {
  if (!Number.isFinite(combo) || combo < 2) return null;
  const c = Math.floor(combo);
  if (c === 2) return { label: '2× Chain', tier: 'chain' };
  if (c === 3) return { label: '3× Sweet Surge!', tier: 'surge' };
  if (c === 4) return { label: '4× Royal Blitz!', tier: 'blitz' };
  return { label: `${c}× Sugar Frenzy!`, tier: 'frenzy' };
}

export interface DragPullPhysicsState {
  pullRatio: number;
  axis: 'x' | 'y';
  leadOffsetX: number;
  leadOffsetY: number;
  leadScaleX: number;
  leadScaleY: number;
  targetOffsetX: number;
  targetOffsetY: number;
  targetScaleX: number;
  targetScaleY: number;
}

/**
 * Pure elastic jelly physics for pointer-drag anticipation before the swap threshold fires.
 * Returns both the dragged candy's elastic pull/stretch and the reciprocal magnetic counter-pull
 * on the adjacent target neighbor candy.
 */
export function computeDragPullPhysics(
  dx: number,
  dy: number,
  thresholdRaw: number,
): DragPullPhysicsState {
  const threshold = Number.isFinite(thresholdRaw) && thresholdRaw > 0 ? thresholdRaw : 20;
  const safeDx = Number.isFinite(dx) ? dx : 0;
  const safeDy = Number.isFinite(dy) ? dy : 0;
  const dist = Math.hypot(safeDx, safeDy);
  if (dist <= 0.001) {
    return {
      pullRatio: 0,
      axis: 'x',
      leadOffsetX: 0,
      leadOffsetY: 0,
      leadScaleX: 1,
      leadScaleY: 1,
      targetOffsetX: 0,
      targetOffsetY: 0,
      targetScaleX: 1,
      targetScaleY: 1,
    };
  }

  const rawRatio = Math.min(1, dist / threshold);
  // Ease-out quad tension so the pull feels supple early and builds resistance near commit
  const eased = 1 - (1 - rawRatio) * (1 - rawRatio);
  const leadPull = 0.23 * eased;
  const counterPull = 0.11 * eased;

  if (Math.abs(safeDx) >= Math.abs(safeDy)) {
    const sign = safeDx >= 0 ? 1 : -1;
    const cross = Math.max(-1, Math.min(1, safeDy / threshold)) * 0.055;
    return {
      pullRatio: rawRatio,
      axis: 'x',
      leadOffsetX: sign * leadPull,
      leadOffsetY: cross,
      leadScaleX: 1 + 0.13 * eased,
      leadScaleY: 1 - 0.085 * eased,
      targetOffsetX: -sign * counterPull,
      targetOffsetY: -cross * 0.4,
      targetScaleX: 1 + 0.06 * eased,
      targetScaleY: 1 - 0.045 * eased,
    };
  }

  const sign = safeDy >= 0 ? 1 : -1;
  const cross = Math.max(-1, Math.min(1, safeDx / threshold)) * 0.055;
  return {
    pullRatio: rawRatio,
    axis: 'y',
    leadOffsetX: cross,
    leadOffsetY: sign * leadPull,
    leadScaleX: 1 - 0.085 * eased,
    leadScaleY: 1 + 0.13 * eased,
    targetOffsetX: -cross * 0.4,
    targetOffsetY: -sign * counterPull,
    targetScaleX: 1 - 0.045 * eased,
    targetScaleY: 1 + 0.06 * eased,
  };
}

/**
 * Returns celebratory mascot callout copy for mid-level objective completions and star unlocks.
 */
export function getMilestoneCheerMessage(
  event:
    | { type: 'objective'; completedCount: number; totalCount: number }
    | { type: 'star'; stars: 1 | 2 | 3 },
): string {
  if (event.type === 'objective') {
    const total = Math.max(1, Math.round(event.totalCount));
    const completed = Math.max(1, Math.min(total, Math.round(event.completedCount)));
    if (completed >= total) {
      return 'All goals cleared!';
    }
    return total > 1 ? `Goal ${completed}/${total} cleared!` : 'Goal cleared!';
  }
  if (event.stars === 3) return '3★ Royal Mastery!';
  if (event.stars === 2) return '2★ Sweet Star!';
  return '1★ Star unlocked!';
}

/**
 * Pure mechanical flapper deflection (degrees) for the Lucky Sugar Wheel top pointer needle
 * as each slice divider peg passes 12 o'clock during a clockwise spin.
 */
export function computeWheelNeedleTilt(
  angleDeg: number,
  sliceDeg: number,
  spinning: boolean,
  speedNorm = 1,
): number {
  if (!spinning || !Number.isFinite(angleDeg) || !Number.isFinite(sliceDeg) || sliceDeg <= 0) {
    return 0;
  }
  const speed = Number.isFinite(speedNorm) ? Math.max(0.15, Math.min(1, speedNorm)) : 1;
  // Local progress [0..1) through the current slice passing under the 12 o'clock needle
  const mod = ((angleDeg % sliceDeg) + sliceDeg) % sliceDeg;
  const phase = mod / sliceDeg;
  // Peg strikes near phase=0, deflects needle counter-clockwise (negative degrees), then snaps back smoothly
  const deflect = phase < 0.28
    ? Math.sin((phase / 0.28) * (Math.PI * 0.5))
    : Math.exp(-((phase - 0.28) * 6.5));
  const maxTilt = 14 + speed * 14;
  return Number((-deflect * maxTilt).toFixed(2));
}

export interface WheelSpinState {
  angle: number;
  needleTilt: number;
  progress: number;
  done: boolean;
}

/**
 * Pure Lucky Wheel spin progression with power ease-out, peg-deflection needle physics,
 * and guaranteed exact final-angle settlement once elapsedMs >= durationMs.
 */
export function computeWheelSpinState(
  startAngle: number,
  endAngle: number,
  elapsedMs: number,
  durationMs: number,
  sliceDeg: number,
): WheelSpinState {
  const safeStart = Number.isFinite(startAngle) ? startAngle : 0;
  const safeEnd = Number.isFinite(endAngle) ? endAngle : safeStart;
  const safeDuration = Number.isFinite(durationMs) ? durationMs : 0;
  const safeElapsed = Number.isFinite(elapsedMs) ? elapsedMs : 0;

  if (safeDuration <= 0 || safeElapsed >= safeDuration) {
    return {
      angle: safeEnd,
      needleTilt: 0,
      progress: 1,
      done: true,
    };
  }
  if (safeElapsed <= 0) {
    return {
      angle: safeStart,
      needleTilt: computeWheelNeedleTilt(safeStart, sliceDeg, true, 1),
      progress: 0,
      done: false,
    };
  }

  const t = Math.max(0, Math.min(1, safeElapsed / safeDuration));
  const eased = 1 - Math.pow(1 - t, 3.6);
  const speedNorm = Math.pow(1 - t, 2.6);
  const angle = safeStart + (safeEnd - safeStart) * eased;
  return {
    angle,
    needleTilt: computeWheelNeedleTilt(angle, sliceDeg, true, speedNorm),
    progress: t,
    done: false,
  };
}


/**
 * Maps remaining Endless Rush clutch seconds (default 10s -> 0s) to the 5..1 urgency step
 * consumed by computeLowMovesUrgency, so Rush final seconds smoothly escalate pulse & vignette
 * intensity just like Campaign's final 5 moves.
 */
export function computeRushUrgencyStep(
  timeLeftSeconds: number,
  clutchWindowSeconds = 10,
): number | undefined {
  if (
    !Number.isFinite(timeLeftSeconds) ||
    !Number.isFinite(clutchWindowSeconds) ||
    clutchWindowSeconds <= 0 ||
    timeLeftSeconds <= 0 ||
    timeLeftSeconds > clutchWindowSeconds
  ) {
    return undefined;
  }
  const normalized = (timeLeftSeconds / clutchWindowSeconds) * 5;
  return Math.max(1, Math.min(5, Math.ceil(normalized)));
}

/** Traveling plasma dot speed along electric lightning bolts (1.5x base 2.6 cycles/sec). */
export const LIGHTNING_BOLT_DOT_SPEED = 3.9;

/** Traveling plasma dot radius ratio relative to cellSize (2x base 0.2). */
export const LIGHTNING_BOLT_DOT_RADIUS_RATIO = 0.4;

/**
 * Computes normalized path progress [0..1) and blur radius for the luminous
 * surge dot gliding along a branched electric lightning bolt.
 */
export function computeLightningBoltDotState(
  time: number,
  boltIndex: number,
  cellSize: number,
): { pulseU: number; radius: number } {
  const safeTime = Number.isFinite(time) ? time : 0;
  const safeIdx = Number.isFinite(boltIndex) ? boltIndex : 0;
  const safeCell = Number.isFinite(cellSize) && cellSize > 0 ? cellSize : 0;
  const pulseU = (((safeTime * LIGHTNING_BOLT_DOT_SPEED + safeIdx * 0.17) % 1) + 1) % 1;
  return {
    pulseU,
    radius: safeCell * LIGHTNING_BOLT_DOT_RADIUS_RATIO,
  };
}

export interface PracticeFormationEdge {
  a: GridPos;
  b: GridPos;
}

export interface PracticeFormationTopology {
  patternCells: GridPos[];
  edges: PracticeFormationEdge[];
  isClosedLoop: boolean;
}

/**
 * Extracts the resulting match-formation cells (e.g. 3-in-a-row, 4-in-a-line, L/T-shape,
 * 2x2 square, or 5-in-a-line) and deduplicated orthogonal edges connecting adjacent pattern cells.
 * When a guided swap has >= 3 focusCells, swapFrom is treated as the moving source candy and
 * excluded from the stationary resulting pattern so the rail traces the exact shape forged at swapTo.
 */
export function computePracticeFormationEdges(
  focusCells: readonly GridPos[],
  swapFrom: GridPos | null = null,
  swapTo: GridPos | null = null,
): PracticeFormationTopology {
  const dedup = new Map<string, GridPos>();
  for (const cell of focusCells) {
    if (!cell || !Number.isFinite(cell.row) || !Number.isFinite(cell.col)) continue;
    const row = Math.trunc(cell.row);
    const col = Math.trunc(cell.col);
    dedup.set(`${row},${col}`, { row, col });
  }
  if (swapTo && Number.isFinite(swapTo.row) && Number.isFinite(swapTo.col)) {
    const row = Math.trunc(swapTo.row);
    const col = Math.trunc(swapTo.col);
    dedup.set(`${row},${col}`, { row, col });
  }

  const fromKey =
    swapFrom && Number.isFinite(swapFrom.row) && Number.isFinite(swapFrom.col)
      ? `${Math.trunc(swapFrom.row)},${Math.trunc(swapFrom.col)}`
      : null;
  const toKey =
    swapTo && Number.isFinite(swapTo.row) && Number.isFinite(swapTo.col)
      ? `${Math.trunc(swapTo.row)},${Math.trunc(swapTo.col)}`
      : null;

  const excludeSource = Boolean(fromKey && toKey && fromKey !== toKey && dedup.size >= 3);
  const patternMap = new Map<string, GridPos>();
  for (const [key, pos] of dedup.entries()) {
    if (excludeSource && key === fromKey) continue;
    patternMap.set(key, pos);
  }

  const patternCells = Array.from(patternMap.values()).sort((a, b) =>
    a.row !== b.row ? a.row - b.row : a.col - b.col,
  );
  const edges: PracticeFormationEdge[] = [];
  const degree = new Map<string, number>();

  for (const cell of patternCells) {
    const key = `${cell.row},${cell.col}`;
    const neighbors = [
      { row: cell.row, col: cell.col + 1 },
      { row: cell.row + 1, col: cell.col },
    ];
    for (const nb of neighbors) {
      const nbKey = `${nb.row},${nb.col}`;
      const match = patternMap.get(nbKey);
      if (match) {
        edges.push({ a: cell, b: match });
        degree.set(key, (degree.get(key) ?? 0) + 1);
        degree.set(nbKey, (degree.get(nbKey) ?? 0) + 1);
      }
    }
  }

  const isClosedLoop =
    patternCells.length >= 4 &&
    edges.length >= patternCells.length &&
    patternCells.every((c) => (degree.get(`${c.row},${c.col}`) ?? 0) >= 2);

  return { patternCells, edges, isClosedLoop };
}

export interface PracticeFormationRailPulseState {
  u: number;
  beamAlpha: number;
  beadAlpha: number;
  beadScale: number;
  color: string;
}

/**
 * Traveling prismatic energy bead & harmonic rail glow along each formation edge
 * so guided practice shapes (3-line, 4-line, T/L, 2x2 square, 5-line) read instantly.
 */
export function computePracticeFormationRailPulse(
  timeSec: number,
  edgeIndex: number,
  totalEdges = 1,
): PracticeFormationRailPulseState {
  const t = Number.isFinite(timeSec) ? timeSec : 0;
  const safeTotal = Math.max(1, Number.isFinite(totalEdges) ? Math.round(totalEdges) : 1);
  const safeIdx = Number.isFinite(edgeIndex)
    ? ((Math.round(edgeIndex) % safeTotal) + safeTotal) % safeTotal
    : 0;
  const u = (((t * 1.05 + safeIdx / safeTotal) % 1) + 1) % 1;
  const edgeFade = Math.sin(u * Math.PI);
  const wave = 0.5 + 0.5 * Math.sin(t * 4.6 + safeIdx * 1.15);
  return {
    u,
    beamAlpha: 0.42 + wave * 0.28,
    beadAlpha: Math.max(0, Math.min(1, 0.24 + edgeFade * 0.72)),
    beadScale: 0.68 + edgeFade * 0.46,
    color: FANTASY_PRACTICE_PALETTE[safeIdx % FANTASY_PRACTICE_PALETTE.length],
  };
}

export interface PracticeGhostSwapPreviewState {
  visible: boolean;
  offsetRatio: number;
  ghostAlpha: number;
  ghostScale: number;
  sourceLiftScale: number;
  targetResonance: number;
  landingFlare: number;
}

/**
 * Syncs a sleek translucent ghost-candy glide preview & formation landing flare
 * to the 4-stage guided tutorial swipe cycle so players immediately see the candy move
 * into place and trigger the resulting match formation.
 */
export function computePracticeGhostSwapPreview(
  swipePhase: TutorialSwipePhase,
): PracticeGhostSwapPreviewState {
  const glideU = Number.isFinite(swipePhase.glideU)
    ? Math.max(0, Math.min(1, swipePhase.glideU))
    : 0;
  const pressRing = Number.isFinite(swipePhase.pressRing)
    ? Math.max(0, Math.min(1, swipePhase.pressRing))
    : 0;
  const releaseRing = Number.isFinite(swipePhase.releaseRing)
    ? Math.max(0, Math.min(1, swipePhase.releaseRing))
    : 0;

  const inGlide = glideU > 0.02 && glideU < 0.99;
  const glideEnvelope = Math.sin(glideU * Math.PI);
  const ghostAlpha = inGlide ? Math.min(0.62, 0.14 + glideEnvelope * 0.48) : 0;
  const ghostScale = inGlide ? 0.84 + glideEnvelope * 0.18 : 0.84;
  const sourceLiftScale =
    pressRing > 0 ? 1 + Math.sin(pressRing * Math.PI) * 0.09 : 1;
  const targetResonance = inGlide
    ? Math.pow(glideU, 1.4) * 0.75
    : releaseRing > 0
      ? Math.max(0, 1 - releaseRing)
      : 0;
  const landingFlare =
    releaseRing > 0 ? Math.max(0, Math.sin((1 - releaseRing) * Math.PI * 0.5)) : 0;

  return {
    visible: ghostAlpha > 0.01,
    offsetRatio: glideU,
    ghostAlpha,
    ghostScale,
    sourceLiftScale,
    targetResonance,
    landingFlare,
  };
}

export interface PracticeTapCrosshairState {
  bracketInsetRatio: number;
  crosshairAlpha: number;
  chevronOffsetRatio: number;
  ringPulse: number;
  rotation: number;
}

/**
 * Converging crystal reticle & bouncing tap-chevron choreography for guided booster tap steps.
 */
export function computePracticeTapCrosshair(timeSec: number): PracticeTapCrosshairState {
  const t = Number.isFinite(timeSec) ? timeSec : 0;
  const bounce = 0.5 + 0.5 * Math.sin(t * 6.2);
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.4 + 0.6);
  return {
    bracketInsetRatio: 0.12 + (1 - pulse) * 0.07,
    crosshairAlpha: 0.68 + pulse * 0.28,
    chevronOffsetRatio: 0.48 + bounce * 0.14,
    ringPulse: pulse,
    rotation: t * 1.4,
  };
}

export interface LaserCutterState {
  flightU: number;
  sustainU: number;
  spearheadFlare: number;
  crossTickLenRatio: number;
  coreFlicker: number;
}

/**
 * Computes crisp striped-candy laser spearhead sonic-cutter flares and harmonic core
 * energy shimmer across the beam's flight and sustain phases.
 */
export function computeLaserCutterState(
  lifeRaw: number,
  maxLifeRaw: number,
  timeSecRaw: number,
): LaserCutterState {
  const safeMax = Number.isFinite(maxLifeRaw) && maxLifeRaw > 0.01 ? maxLifeRaw : 0.56;
  const safeLife = Number.isFinite(lifeRaw) ? Math.max(0, lifeRaw) : 0;
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const flightDuration = Math.max(0.05, safeMax * 0.28);
  const flightU = Math.min(1, safeLife / flightDuration);
  const sustainU =
    flightU >= 1
      ? Math.min(1, (safeLife - flightDuration) / Math.max(0.05, safeMax - flightDuration))
      : 0;
  const spearheadFlare = flightU < 1 ? Math.sin(Math.max(0.08, flightU) * Math.PI * 0.85) : 0;
  const coreFlicker = 0.78 + 0.22 * Math.sin(t * 28);
  return {
    flightU,
    sustainU,
    spearheadFlare,
    crossTickLenRatio: flightU < 1 ? 0.24 + spearheadFlare * 0.18 : 0.16 * (1 - sustainU),
    coreFlicker,
  };
}

export interface LightningArcSparkState {
  vertexIndexA: number;
  vertexIndexB: number;
  sparkScale: number;
  sparkAlpha: number;
  targetLockScale: number;
  targetLockAlpha: number;
}

/**
 * Computes crackling radial spark vertex indices along a branched lightning bolt and
 * energized target-lock halo telemetry around charged strike cells.
 */
export function computeLightningArcSparkState(
  timeSecRaw: number,
  boltIndexRaw: number,
  pointCountRaw: number,
  flightURaw: number,
  boltAlphaRaw: number,
): LightningArcSparkState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const idx = Number.isFinite(boltIndexRaw) ? Math.trunc(boltIndexRaw) : 0;
  const pts = Number.isFinite(pointCountRaw) ? Math.max(2, Math.trunc(pointCountRaw)) : 2;
  const flightU = Number.isFinite(flightURaw) ? Math.max(0, Math.min(1, flightURaw)) : 1;
  const boltAlpha = Number.isFinite(boltAlphaRaw) ? Math.max(0, Math.min(1, boltAlphaRaw)) : 1;

  const span = Math.max(1, pts - 2);
  const step = Math.floor(t * 18 + idx * 3);
  const vertexIndexA = pts > 2 ? 1 + (((step % span) + span) % span) : 0;
  const vertexIndexB = pts > 3 ? 1 + ((((step + Math.ceil(span * 0.5)) % span) + span) % span) : pts - 1;
  const flicker = 0.5 + 0.5 * Math.sin(t * 32 + idx * 2.4);
  const lockWave = 0.5 + 0.5 * Math.sin(t * 13 + idx * 1.7);

  return {
    vertexIndexA,
    vertexIndexB,
    sparkScale: 0.75 + flicker * 0.45,
    sparkAlpha: boltAlpha * (0.58 + flicker * 0.38),
    targetLockScale: 0.34 + lockWave * 0.08,
    targetLockAlpha: flightU >= 1 ? boltAlpha * (0.46 + lockWave * 0.34) : 0,
  };
}

export interface MatchForgeGlowState {
  active: boolean;
  coreScale: number;
  coreAlpha: number;
  rotationCW: number;
  rotationCCW: number;
}

/**
 * Computes counter-rotating golden-prism starburst convergence at the spawn anchor when a
 * 4-line, T/L, 2x2, or 5-in-a-row match forges a Special Candy.
 */
export function computeMatchForgeGlow(
  uRaw: number,
  isSpecialForge: boolean,
): MatchForgeGlowState {
  if (!isSpecialForge) {
    return { active: false, coreScale: 0, coreAlpha: 0, rotationCW: 0, rotationCCW: 0 };
  }
  const u = Number.isFinite(uRaw) ? Math.max(0, Math.min(1, uRaw)) : 0;
  const rise = u < 0.32 ? u / 0.32 : 1;
  const fade = u < 0.25 ? u / 0.25 : Math.max(0, 1 - Math.pow((u - 0.25) / 0.75, 1.3));
  return {
    active: fade > 0.01,
    coreScale: 0.28 + rise * 0.55 * (1 - u * 0.25),
    coreAlpha: fade * 0.94,
    rotationCW: u * Math.PI * 1.35,
    rotationCCW: -u * Math.PI * 0.95,
  };
}

export interface PracticeBeaconPulseState {
  rimAlpha: number;
  nodeScale: number;
  nodeAlpha: number;
  anchorColor: string;
}

/**
 * Synchronizes crisp under-candy beveled rim highlights & intersection node stars
 * for guided practice tiles so pattern formations glow clearly beneath candies.
 */
export function computePracticeBeaconPulse(
  timeSecRaw: number,
  landingFlareRaw: number,
  cellIndexRaw: number,
): PracticeBeaconPulseState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const flare = Number.isFinite(landingFlareRaw) ? Math.max(0, Math.min(1, landingFlareRaw)) : 0;
  const idx = Number.isFinite(cellIndexRaw) ? Math.abs(Math.trunc(cellIndexRaw)) : 0;
  const wave = 0.5 + 0.5 * Math.sin(t * 4.8 + idx * 0.85);
  return {
    rimAlpha: Math.min(0.95, 0.38 + wave * 0.24 + flare * 0.32),
    nodeScale: 0.72 + wave * 0.24 + flare * 0.38,
    nodeAlpha: Math.min(0.96, 0.42 + wave * 0.26 + flare * 0.28),
    anchorColor: FANTASY_PRACTICE_PALETTE[idx % FANTASY_PRACTICE_PALETTE.length],
  };
}

export interface DragReleaseImpulse {
  blastVx: number;
  blastVy: number;
  blastRotVel: number;
  scaleVx: number;
  scaleVy: number;
  active: boolean;
}

/**
 * Computes an elastic spring-rebound velocity kick when an uncommitted drag is released
 * or switched to another target, replacing harsh instant snap-to-zero resets with jelly recoil.
 */
export function computeDragReleaseImpulse(
  blastXRaw: number,
  blastYRaw: number,
): DragReleaseImpulse {
  const bx = Number.isFinite(blastXRaw) ? Math.max(-0.45, Math.min(0.45, blastXRaw)) : 0;
  const by = Number.isFinite(blastYRaw) ? Math.max(-0.45, Math.min(0.45, blastYRaw)) : 0;
  const mag = Math.hypot(bx, by);
  if (mag < 0.004) {
    return { blastVx: 0, blastVy: 0, blastRotVel: 0, scaleVx: 0, scaleVy: 0, active: false };
  }
  const norm = Math.min(1, mag / 0.22);
  const horizontalBias = Math.abs(bx) >= Math.abs(by) ? 1 : -1;
  return {
    blastVx: -bx * 8.4,
    blastVy: -by * 8.4,
    blastRotVel: -bx * 6.8 + by * 1.4,
    scaleVx: -horizontalBias * (1.8 + norm * 2.4),
    scaleVy: horizontalBias * (1.8 + norm * 2.4),
    active: true,
  };
}

export interface TactileSpringImpulse {
  scaleX: number;
  scaleY: number;
  scaleVx: number;
  scaleVy: number;
  blastY: number;
  blastVy: number;
  blastRotVel: number;
}

/**
 * Computes an expressive jelly squash-lift impulse for selecting or gently deselecting a candy.
 */
export function computeSelectSpringImpulse(isSelecting: boolean): TactileSpringImpulse {
  if (isSelecting) {
    return {
      scaleX: 1.18,
      scaleY: 0.85,
      scaleVx: -2.4,
      scaleVy: 3.1,
      blastY: -0.045,
      blastVy: -1.15,
      blastRotVel: 0.55,
    };
  }
  return {
    scaleX: 1.06,
    scaleY: 0.94,
    scaleVx: -0.9,
    scaleVy: 1.05,
    blastY: 0.025,
    blastVy: 0.55,
    blastRotVel: -0.25,
  };
}

/**
 * Computes a delicate micro-pop & directional tilt impulse when the pointer glides onto a resting candy.
 */
export function computeHoverSpringImpulse(horizontalDirRaw = 0): TactileSpringImpulse {
  const dir = Number.isFinite(horizontalDirRaw)
    ? Math.max(-1, Math.min(1, horizontalDirRaw))
    : 0;
  return {
    scaleX: 1.05,
    scaleY: 0.96,
    scaleVx: -0.85,
    scaleVy: 0.95,
    blastY: -0.024,
    blastVy: -0.58,
    blastRotVel: dir * 0.55,
  };
}

export interface CameraZoomSpringState {
  zoom: number;
  velocity: number;
  settled: boolean;
}

/**
 * Integrates a tightly-clamped symplectic damped spring for camera zoom breath around 1.0.
 * Keeps zoom cleanly inside [0.978, 1.032] so the framed board never clips out of viewport.
 */
export function stepCameraZoomSpring(
  zoomRaw: number,
  velocityRaw: number,
  dtRaw: number,
  stiffness = 195,
  damping = 17.5,
): CameraZoomSpringState {
  const zoom = Number.isFinite(zoomRaw) ? zoomRaw : 1;
  const velocity = Number.isFinite(velocityRaw) ? velocityRaw : 0;
  const dt = Number.isFinite(dtRaw) ? Math.max(0, Math.min(0.05, dtRaw)) : 0;
  if (dt === 0) {
    const settled = Math.abs(zoom - 1) < 0.00025 && Math.abs(velocity) < 0.002;
    return {
      zoom: settled ? 1 : Math.max(0.978, Math.min(1.032, zoom)),
      velocity: settled ? 0 : velocity,
      settled,
    };
  }
  const accel = (1 - zoom) * stiffness - velocity * damping;
  const nextVel = velocity + accel * dt;
  const nextZoom = Math.max(0.978, Math.min(1.032, zoom + nextVel * dt));
  const settled = Math.abs(nextZoom - 1) < 0.00025 && Math.abs(nextVel) < 0.002;
  return {
    zoom: settled ? 1 : nextZoom,
    velocity: settled ? 0 : nextVel,
    settled,
  };
}

export interface CameraZoomPunch {
  zoomDelta: number;
  velDelta: number;
}

export type CameraPunchKind =
  | 'cascade'
  | 'special-birth'
  | 'combo'
  | 'explosion'
  | 'color-bomb'
  | 'invalid-swap';

/**
 * Returns calibrated elastic camera zoom & velocity impulses for major tactile gameplay moments.
 */
export function computeCameraZoomPunch(
  kind: CameraPunchKind,
  intensityRaw = 1,
): CameraZoomPunch {
  const intensity = Number.isFinite(intensityRaw)
    ? Math.max(0.25, Math.min(1.6, intensityRaw))
    : 1;
  switch (kind) {
    case 'invalid-swap':
      return { zoomDelta: -0.0045 * intensity, velDelta: -0.055 * intensity };
    case 'cascade':
      return { zoomDelta: 0.0055 * intensity, velDelta: 0.095 * intensity };
    case 'special-birth':
      return { zoomDelta: 0.0085 * intensity, velDelta: 0.135 * intensity };
    case 'combo':
      return { zoomDelta: 0.0115 * intensity, velDelta: 0.175 * intensity };
    case 'explosion':
      return { zoomDelta: 0.013 * intensity, velDelta: 0.21 * intensity };
    case 'color-bomb':
      return { zoomDelta: 0.018 * intensity, velDelta: 0.28 * intensity };
    default:
      return { zoomDelta: 0, velDelta: 0 };
  }
}

export interface FallAirMotionState {
  stretchX: number;
  stretchY: number;
  airTiltRad: number;
  speedNorm: number;
}

/**
 * Computes smooth aerodynamic stretch & micro-banking sway for falling candies so gravity
 * cascades feel fluid and weighty instead of rigid vertical translation.
 */
export function computeFallAirMotion(
  velocityRaw: number,
  maxVelocityRaw: number,
  colRaw: number,
  timeSecRaw: number,
  remainingCells = Infinity,
): FallAirMotionState {
  const vel = Number.isFinite(velocityRaw) ? Math.max(0, velocityRaw) : 0;
  const maxVel = Number.isFinite(maxVelocityRaw) && maxVelocityRaw > 0.1 ? maxVelocityRaw : MAX_FALL_VELOCITY;
  const col = Number.isFinite(colRaw) ? colRaw : 0;
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const speedNorm = Math.max(0, Math.min(1, vel / maxVel));
  // Unwind the tilt and stretch over roughly the last 60 ms before impact.
  const u = Math.min(1, Math.max(0, remainingCells) / Math.max(0.01, vel * 0.06));
  const airborne = u * u * (3 - 2 * u);
  const stretchCurve = Math.pow(speedNorm, 1.12) * airborne;
  const stretchY = 1 + stretchCurve * 0.17;
  const stretchX = 1 / Math.sqrt(stretchY);
  const swayDir = Math.sin(t * 11.5 + col * 1.45);
  const airTiltRad = swayDir * 0.042 * speedNorm * airborne;
  return {
    stretchX,
    stretchY,
    airTiltRad,
    speedNorm,
  };
}

export interface CandyContactShadowState {
  radiusXScale: number;
  radiusYScale: number;
  alphaScale: number;
  offsetYCells: number;
  compression: number;
}

/**
 * Computes elevation-aware grounded shadow geometry under each candy:
 * shadows tighten & soften when airborne/lifted and spread firmly during landing squash.
 */
export function computeCandyContactShadow(
  elevationCellsRaw: number,
  scaleXRaw: number,
  scaleYRaw: number,
): CandyContactShadowState {
  const elev = Number.isFinite(elevationCellsRaw)
    ? Math.max(-0.25, Math.min(2.2, elevationCellsRaw))
    : 0;
  const sx = Number.isFinite(scaleXRaw) ? Math.max(0.5, Math.min(1.5, scaleXRaw)) : 1;
  const sy = Number.isFinite(scaleYRaw) ? Math.max(0.5, Math.min(1.5, scaleYRaw)) : 1;
  const liftNorm = Math.max(0, Math.min(1, elev / 1.15));
  const squashSpread = Math.max(0, (sx - 1) * 0.45 + (1 - sy) * 0.25);
  // A falling piece only presses into the surface when it has reached its cell.
  const compression = Math.min(1, Math.max(0, (squashSpread - 0.025) * 10))
    * Math.max(0, 1 - elev * 8);
  const radiusXScale = Math.min(1.32, (1 - liftNorm * 0.32) * (1 + squashSpread + compression * 0.12));
  const radiusYScale = (1 - liftNorm * 0.28) * (1 - compression * 0.18);
  const alphaScale = 1 - liftNorm * 0.7 + compression * 0.58;
  const offsetYCells = 0.28 + liftNorm * 0.125;
  return { radiusXScale, radiusYScale, alphaScale, offsetYCells, compression };
}

export interface TitleCandyPhysicsInput {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vyOffset: number;
  phase: number;
  size: number;
}

export interface TitleCandyPhysicsOutput {
  x: number;
  y: number;
  vx: number;
  vyOffset: number;
  rotationRad: number;
  scaleX: number;
  scaleY: number;
}

/**
 * Integrates buoyant upward drift, gentle pointer repulsion/parallax, damped lateral recovery,
 * and velocity-coupled squash/banking for ambient floating title screen candies.
 */
export function stepTitleCandyPhysics(
  candy: TitleCandyPhysicsInput,
  dtRaw: number,
  timeSecRaw: number,
  viewportW: number,
  viewportH: number,
  pointerX: number | null,
  pointerY: number | null,
): TitleCandyPhysicsOutput {
  const dt = Number.isFinite(dtRaw) ? Math.max(0, Math.min(0.05, dtRaw)) : 0;
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const vw = Math.max(1, Number.isFinite(viewportW) ? viewportW : 1280);
  const vh = Math.max(1, Number.isFinite(viewportH) ? viewportH : 720);
  let x = Number.isFinite(candy.x) ? candy.x : 0.1;
  let y = Number.isFinite(candy.y) ? candy.y : 0.5;
  let vx = Number.isFinite(candy.vx) ? candy.vx : 0;
  let vyOffset = Number.isFinite(candy.vyOffset) ? candy.vyOffset : 0;
  const baseVy = Number.isFinite(candy.vy) ? candy.vy : 0.02;
  const phase = Number.isFinite(candy.phase) ? candy.phase : 0;

  if (pointerX !== null && pointerY !== null && Number.isFinite(pointerX) && Number.isFinite(pointerY)) {
    const px = x * vw + Math.sin(t * 1.4 + phase) * 18;
    const py = y * vh;
    const dx = px - pointerX;
    const dy = py - pointerY;
    const dist = Math.hypot(dx, dy);
    const repulseRadius = Math.max(115, candy.size * 2.4);
    if (dist > 1 && dist < repulseRadius) {
      const falloff = Math.pow(1 - dist / repulseRadius, 1.5);
      const pushAccel = 0.55 * falloff;
      vx += (dx / dist) * pushAccel * dt;
      vyOffset += (dy / dist) * pushAccel * dt;
    }
  }

  const damp = Math.exp(-3.4 * dt);
  vx *= damp;
  vyOffset *= damp;
  vx = Math.max(-0.45, Math.min(0.45, vx));
  vyOffset = Math.max(-0.45, Math.min(0.45, vyOffset));

  x += vx * dt;
  y += (-baseVy + vyOffset) * dt;

  if (y < -0.1) {
    y = 1.12;
    vx *= 0.25;
    vyOffset = 0;
  } else if (y > 1.22) {
    y = 1.12;
    vyOffset = -Math.abs(vyOffset) * 0.35;
  }
  if (x < 0.03) {
    x = 0.03;
    vx = Math.abs(vx) * 0.45;
  } else if (x > 0.97) {
    x = 0.97;
    vx = -Math.abs(vx) * 0.45;
  }

  const speed = Math.hypot(vx, vyOffset);
  const breath = 1 + Math.sin(t * 1.65 + phase) * 0.045;
  const stretch = Math.min(0.12, speed * 0.28);
  const scaleX = breath * (1 + (Math.abs(vx) >= Math.abs(vyOffset) ? stretch : -stretch * 0.6));
  const scaleY = (1 / (1 + (breath - 1) * 0.7)) * (1 + (Math.abs(vyOffset) > Math.abs(vx) ? stretch : -stretch * 0.6));
  const rotationRad = Math.sin(t * 1.1 + phase) * 0.22 + vx * 1.35;

  return {
    x,
    y,
    vx,
    vyOffset,
    rotationRad,
    scaleX,
    scaleY,
  };
}

export interface CrystalIceShimmerState {
  sheenProgress: number;
  sheenAlpha: number;
  primaryStarScale: number;
  primaryStarAlpha: number;
  secondaryStarScale: number;
  secondaryStarAlpha: number;
  rimAlpha: number;
}

/**
 * Computes periodic prismatic diagonal glint sweep & twin frost-star twinkles for Crystal Ice
 * obstacles, scaling intensity cleanly between Layer 1 (cracked) and Layer 2 (thick crystal).
 */
export function computeCrystalIceShimmer(
  timeSecRaw: number,
  cellSeedRaw: number,
  layersRaw = 1,
): CrystalIceShimmerState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const isThick = Number.isFinite(layersRaw) && layersRaw >= 2;

  // Periodic diagonal prism sheen sweeping cleanly across the crystal face every ~3.4s
  const cyclePeriod = 3.4;
  const rawPhase = (((t + seed * 0.41) % cyclePeriod) + cyclePeriod) % cyclePeriod;
  const sweepWindow = 0.85;
  const sheenProgress = rawPhase < sweepWindow ? rawPhase / sweepWindow : 1;
  const sheenEnvelope = rawPhase < sweepWindow ? Math.sin(sheenProgress * Math.PI) : 0;
  const sheenAlpha = sheenEnvelope * (isThick ? 0.56 : 0.38);

  const primaryWave = 0.5 + 0.5 * Math.sin(t * 3.8 + seed * 1.17);
  const secondaryWave = 0.5 + 0.5 * Math.sin(t * 3.1 + seed * 1.73 + 2.1);

  return {
    sheenProgress,
    sheenAlpha,
    primaryStarScale: (isThick ? 0.85 : 0.68) + primaryWave * (isThick ? 0.52 : 0.36),
    primaryStarAlpha: (isThick ? 0.56 : 0.42) + primaryWave * 0.42,
    secondaryStarScale: isThick ? 0.55 + secondaryWave * 0.42 : 0,
    secondaryStarAlpha: isThick ? 0.32 + secondaryWave * 0.44 : 0,
    rimAlpha: (isThick ? 0.24 : 0.14) + primaryWave * (isThick ? 0.18 : 0.11),
  };
}

export interface CrystalIceOverlayState {
  layers: 1 | 2;
  /** Translucent center pane tint alpha — kept low so candy colors behind stay vivid. */
  centerTintAlpha: number;
  /** Edge sapphire pane tint alpha around tile perimeter. */
  edgeTintAlpha: number;
  /** Perimeter beveled facet opacity. */
  bevelOpacity: number;
  /** Corner glacier prism opacity. */
  prismOpacity: number;
  /** Diagonal glass specular streak alpha. */
  streakAlpha: number;
  /** Outer high-contrast rim width factor relative to tile size. */
  rimWidthFactor: number;
}

/**
 * Computes optical transparency and facet contrast for Crystal Ice rendered above candies,
 * ensuring the crystalline glass shell reads clearly in front while items behind stay sharp.
 */
export function computeCrystalIceOverlayState(layersRaw = 1): CrystalIceOverlayState {
  const isThick = Number.isFinite(layersRaw) && layersRaw >= 2;
  return {
    layers: isThick ? 2 : 1,
    centerTintAlpha: isThick ? 0.14 : 0.08,
    edgeTintAlpha: isThick ? 0.56 : 0.36,
    bevelOpacity: isThick ? 0.86 : 0.64,
    prismOpacity: isThick ? 0.78 : 0.56,
    streakAlpha: isThick ? 0.24 : 0.16,
    rimWidthFactor: isThick ? 0.044 : 0.034,
  };
}

export interface ChocolateGanacheSheenState {
  glossShift: number;
  glossAlpha: number;
  dripBreath: number;
  caramelGlint: number;
}

/**
 * Computes silky, slow-rippling molten ganache specular sheen and warm caramel highlights
 * for Chocolate obstacles so clusters read as luxuriously glossy tempered Belgian chocolate.
 */
export function computeChocolateGanacheSheen(
  timeSecRaw: number,
  cellSeedRaw: number,
): ChocolateGanacheSheenState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const waveA = 0.5 + 0.5 * Math.sin(t * 2.1 + seed * 0.93);
  const waveB = 0.5 + 0.5 * Math.sin(t * 1.45 + seed * 1.37 + 1.2);
  const cyclePeriod = 4.2;
  const rawPhase = (((t + seed * 0.53) % cyclePeriod) + cyclePeriod) % cyclePeriod;
  const sweepWindow = 1.15;
  const sweepU = rawPhase < sweepWindow ? rawPhase / sweepWindow : 1;
  const sweepEnv = rawPhase < sweepWindow ? Math.sin(sweepU * Math.PI) : 0;

  return {
    glossShift: sweepU,
    glossAlpha: 0.16 + sweepEnv * 0.34,
    dripBreath: (waveA - 0.5) * 0.028,
    caramelGlint: 0.35 + waveB * 0.42,
  };
}

export interface CrystalIceClusterProfile {
  /** Exposed outer corners sprout protruding faceted crystal shards. */
  spikeTL: boolean;
  spikeTR: boolean;
  spikeBR: boolean;
  spikeBL: boolean;
  /** Shared edges fuse seamlessly into a unified crystal glacier sheet. */
  bridgeRight: boolean;
  bridgeBottom: boolean;
  /** Scale multiplier for corner crystal shards (Layer 2 thicker than Layer 1). */
  shardScale: number;
  /** Bevel frame width ratio of tile size. */
  bevelRatio: number;
  /** Translucent frozen crystal bed underlay opacity. */
  frostBedAlpha: number;
}

/**
 * Pure geometry choreography for Crystal Ice obstacles.
 * Neighbor bitmask: top=1, right=2, bottom=4, left=8.
 * Exposed outer corners sprout faceted crystal spikes while shared edges fuse seamlessly.
 */
export function computeCrystalIceClusterProfile(
  neighborMaskRaw: number,
  layersRaw = 1,
): CrystalIceClusterProfile {
  const mask = Number.isFinite(neighborMaskRaw) ? (Math.trunc(neighborMaskRaw) & 15) : 0;
  const isThick = Number.isFinite(layersRaw) && layersRaw >= 2;
  const hasTop = (mask & 1) !== 0;
  const hasRight = (mask & 2) !== 0;
  const hasBottom = (mask & 4) !== 0;
  const hasLeft = (mask & 8) !== 0;

  return {
    spikeTL: !hasTop && !hasLeft,
    spikeTR: !hasTop && !hasRight,
    spikeBR: !hasBottom && !hasRight,
    spikeBL: !hasBottom && !hasLeft,
    bridgeRight: hasRight,
    bridgeBottom: hasBottom,
    shardScale: isThick ? 1.0 : 0.72,
    bevelRatio: isThick ? 0.2 : 0.145,
    frostBedAlpha: isThick ? 0.94 : 0.74,
  };
}

export interface BerryJamGlazeState {
  sheenProgress: number;
  sheenAlpha: number;
  glintScale: number;
  glintAlpha: number;
  rimPulse: number;
}

/**
 * Computes periodic silky fruit-preserve gloss sweep and wet-syrup corner glints
 * for Berry Jam underlay tiles so jam pools read as lush, freshly spooned berry compote.
 */
export function computeBerryJamGlaze(
  timeSecRaw: number,
  cellSeedRaw: number,
): BerryJamGlazeState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const cyclePeriod = 3.8;
  const rawPhase = (((t + seed * 0.47) % cyclePeriod) + cyclePeriod) % cyclePeriod;
  const sweepWindow = 1.05;
  const sheenProgress = rawPhase < sweepWindow ? rawPhase / sweepWindow : 1;
  const sheenEnvelope = rawPhase < sweepWindow ? Math.sin(sheenProgress * Math.PI) : 0;
  const wave = 0.5 + 0.5 * Math.sin(t * 2.3 + seed * 1.13);

  return {
    sheenProgress,
    sheenAlpha: sheenEnvelope * 0.42,
    glintScale: 0.72 + wave * 0.36,
    glintAlpha: 0.34 + wave * 0.48,
    rimPulse: 0.14 + wave * 0.16,
  };
}

export interface BubblegumBreathState {
  scaleX: number;
  scaleY: number;
  tiltRad: number;
  iridescentAngle: number;
  glintAlpha: number;
}

/**
 * Computes volume-preserving elastic squash-and-stretch breathing, slow soap-film
 * iridescence drift, and glossy skylight glint pulsing for inflated Bubblegum domes.
 */
export function computeBubblegumBreath(
  timeSecRaw: number,
  cellSeedRaw: number,
): BubblegumBreathState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const primary = Math.sin(t * 2.85 + seed * 1.19);
  const secondary = Math.sin(t * 1.75 + seed * 0.73 + 0.9);
  const amp = 0.036;
  const scaleX = 1 + primary * amp;
  const scaleY = 1 / (1 + primary * amp * 0.92);
  const tiltRad = secondary * 0.042;
  const iridescentAngle = (((t * 0.48 + seed * 0.85) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const glintAlpha = 0.42 + (0.5 + 0.5 * Math.sin(t * 3.4 + seed * 1.41)) * 0.46;

  return {
    scaleX,
    scaleY,
    tiltRad,
    iridescentAngle,
    glintAlpha,
  };
}

export interface HoneyNectarShimmerState {
  sheenProgress: number;
  sheenAlpha: number;
  dripPulse: number;
  glintAlpha: number;
  glintScale: number;
}

/**
 * Computes warm sunlit liquid-amber specular sweep, slow nectar-lip breathing,
 * and golden honeycomb glints for Honey glaze tiles.
 */
export function computeHoneyNectarShimmer(
  timeSecRaw: number,
  cellSeedRaw: number,
): HoneyNectarShimmerState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const cyclePeriod = 4.1;
  const rawPhase = (((t + seed * 0.49) % cyclePeriod) + cyclePeriod) % cyclePeriod;
  const sweepWindow = 1.1;
  const sheenProgress = rawPhase < sweepWindow ? rawPhase / sweepWindow : 1;
  const sheenEnvelope = rawPhase < sweepWindow ? Math.sin(sheenProgress * Math.PI) : 0;
  const waveA = 0.5 + 0.5 * Math.sin(t * 2.15 + seed * 1.07);
  const waveB = 0.5 + 0.5 * Math.sin(t * 2.85 + seed * 1.53 + 1.1);

  return {
    sheenProgress,
    sheenAlpha: sheenEnvelope * 0.44,
    dripPulse: (waveA - 0.5) * 0.04,
    glintAlpha: 0.36 + waveB * 0.46,
    glintScale: 0.72 + waveB * 0.38,
  };
}

export interface SodaFizzBubble {
  xNorm: number;
  yNorm: number;
  radiusScale: number;
  alpha: number;
}

export interface SodaFizzState {
  waveOffsetY: number;
  foamAlpha: number;
  bubbles: SodaFizzBubble[];
}

/**
 * Computes animated sparkling liquid meniscus bob, carbonation foam shimmer,
 * and 4 staggered rising fizzy bubbles for Fizzy Soda underlay pools.
 */
export function computeSodaFizzState(
  timeSecRaw: number,
  cellSeedRaw: number,
): SodaFizzState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const waveOffsetY = Math.sin(t * 3.2 + seed * 0.91) * 1.55;
  const foamAlpha = 0.52 + 0.32 * (0.5 + 0.5 * Math.sin(t * 2.6 + seed * 1.29));

  const bubbles: SodaFizzBubble[] = [];
  const baseX = [0.22, 0.42, 0.62, 0.78];
  const speeds = [0.36, 0.48, 0.41, 0.53];
  const radii = [1.0, 0.72, 0.88, 0.64];
  for (let i = 0; i < 4; i++) {
    const phase = (((t * speeds[i] + seed * 0.23 + i * 0.29) % 1) + 1) % 1;
    const sway = Math.sin(t * (2.6 + i * 0.45) + seed + i * 1.7) * 0.045;
    const xNorm = Math.max(0.14, Math.min(0.86, baseX[i] + sway));
    // Rise from bottom (0.86) up to meniscus foam line (0.20)
    const yNorm = 0.86 - phase * 0.66;
    // Smooth fade-in at bottom and pop-fade at surface
    const fadeIn = Math.min(1, phase / 0.14);
    const fadeOut = Math.min(1, (1 - phase) / 0.18);
    const alpha = Math.max(0, Math.min(1, fadeIn * fadeOut)) * 0.9;
    const radiusScale = radii[i] * (0.82 + phase * 0.28);
    bubbles.push({ xNorm, yNorm, radiusScale, alpha });
  }

  return { waveOffsetY, foamAlpha, bubbles };
}

export interface SolidConfectionSheenState {
  sheenProgress: number;
  sheenAlpha: number;
  sparkleAlpha: number;
  sparkleScale: number;
  crownPulse: number;
}

/**
 * Computes periodic diagonal confectionery gloss sweep, crystal/sugar starlet twinkle,
 * and royal multi-HP rim pulse for sculpted solid blockers.
 */
export function computeSolidConfectionSheen(
  timeSecRaw: number,
  cellSeedRaw: number,
  layersRaw = 1,
): SolidConfectionSheenState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const layers = Number.isFinite(layersRaw) ? Math.max(1, Math.min(3, Math.round(layersRaw))) : 1;

  const cyclePeriod = 4.4;
  const rawPhase = (((t + seed * 0.57) % cyclePeriod) + cyclePeriod) % cyclePeriod;
  const sweepWindow = 1.05;
  const sheenProgress = rawPhase < sweepWindow ? rawPhase / sweepWindow : 1;
  const sheenEnv = rawPhase < sweepWindow ? Math.sin(sheenProgress * Math.PI) : 0;
  const wave = 0.5 + 0.5 * Math.sin(t * 2.9 + seed * 1.31);
  const layerBoost = layers >= 3 ? 1.0 : layers === 2 ? 0.78 : 0.52;

  return {
    sheenProgress,
    sheenAlpha: sheenEnv * 0.38 * layerBoost,
    sparkleAlpha: (0.28 + wave * 0.56) * layerBoost,
    sparkleScale: 0.68 + wave * 0.42,
    crownPulse: 0.58 + 0.36 * (0.5 + 0.5 * Math.sin(t * 3.6 + seed * 0.87)),
  };
}

export interface CageLockPulseState {
  claspGlintAlpha: number;
  claspGlintScale: number;
  strapSheenAlpha: number;
}

/**
 * Computes subtle metallic padlock gleam and licorice rope sheen for Licorice Lock cages.
 */
export function computeCageLockPulse(
  timeSecRaw: number,
  cellSeedRaw: number,
): CageLockPulseState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const waveA = 0.5 + 0.5 * Math.sin(t * 2.6 + seed * 1.13);
  const waveB = 0.5 + 0.5 * Math.sin(t * 1.9 + seed * 0.77 + 1.4);

  return {
    claspGlintAlpha: 0.34 + waveA * 0.52,
    claspGlintScale: 0.72 + waveA * 0.38,
    strapSheenAlpha: 0.14 + waveB * 0.2,
  };
}

export interface LimeJellyWobbleState {
  wobbleX: number;
  wobbleY: number;
  sheenProgress: number;
  sheenAlpha: number;
  zestAlpha: number;
  zestScale: number;
}

/**
 * Computes subtle springy gelatin wobble, citrus highlight shimmer, and lime-zest sparkle
 * for Lime Gelée underlay tiles.
 */
export function computeLimeJellyWobble(
  timeSecRaw: number,
  cellSeedRaw: number,
): LimeJellyWobbleState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const jig = Math.sin(t * 3.1 + seed * 1.43);
  const cross = Math.cos(t * 2.4 + seed * 0.91);

  const cyclePeriod = 4.6;
  const rawPhase = (((t + seed * 0.63) % cyclePeriod) + cyclePeriod) % cyclePeriod;
  const sweepWindow = 1.1;
  const sheenProgress = rawPhase < sweepWindow ? rawPhase / sweepWindow : 1;
  const sheenEnv = rawPhase < sweepWindow ? Math.sin(sheenProgress * Math.PI) : 0;
  const sparkWave = 0.5 + 0.5 * Math.sin(t * 3.3 + seed * 1.27);

  return {
    wobbleX: jig * 0.018,
    wobbleY: cross * 0.018,
    sheenProgress,
    sheenAlpha: sheenEnv * 0.36,
    zestAlpha: 0.26 + sparkWave * 0.54,
    zestScale: 0.68 + sparkWave * 0.4,
  };
}

export interface BruleeCaramelGlintState {
  sheenProgress: number;
  sheenAlpha: number;
  sugarGlintAlpha: number;
  sugarGlintScale: number;
}

/**
 * Computes torched amber sugar-glass gloss sweeps for Crème Brûlée tiles.
 * Intact 2-HP caramelized glass glints crisply; 1-HP cracked custard gleams softly.
 */
export function computeBruleeCaramelGlint(
  timeSecRaw: number,
  cellSeedRaw: number,
  layersRaw: number,
): BruleeCaramelGlintState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const layers = Number.isFinite(layersRaw) ? Math.max(1, Math.min(2, Math.round(layersRaw))) : 1;

  const cyclePeriod = 4.9;
  const rawPhase = (((t + seed * 0.59) % cyclePeriod) + cyclePeriod) % cyclePeriod;
  const sweepWindow = 1.05;
  const sheenProgress = rawPhase < sweepWindow ? rawPhase / sweepWindow : 1;
  const sheenEnv = rawPhase < sweepWindow ? Math.sin(sheenProgress * Math.PI) : 0;
  const glintWave = 0.5 + 0.5 * Math.sin(t * 2.8 + seed * 1.37);
  const boost = layers >= 2 ? 1.0 : 0.58;

  return {
    sheenProgress,
    sheenAlpha: sheenEnv * 0.4 * boost,
    sugarGlintAlpha: (0.28 + glintWave * 0.56) * boost,
    sugarGlintScale: 0.66 + glintWave * 0.42,
  };
}

export interface GalaxyGlazeTwinkleState {
  nebulaPhase: number;
  sheenProgress: number;
  sheenAlpha: number;
  starAlphaA: number;
  starAlphaB: number;
  starScale: number;
}

/**
 * Computes shimmering stardust constellation twinkles and midnight mirror-glaze sweeps
 * for Galaxy Glaze underlay tiles.
 */
export function computeGalaxyGlazeTwinkle(
  timeSecRaw: number,
  cellSeedRaw: number,
): GalaxyGlazeTwinkleState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const nebulaPhase = 0.5 + 0.5 * Math.sin(t * 1.45 + seed * 1.13);
  const cyclePeriod = 5.2;
  const rawPhase = (((t + seed * 0.71) % cyclePeriod) + cyclePeriod) % cyclePeriod;
  const sweepWindow = 1.15;
  const sheenProgress = rawPhase < sweepWindow ? rawPhase / sweepWindow : 1;
  const sheenEnv = rawPhase < sweepWindow ? Math.sin(sheenProgress * Math.PI) : 0;
  const waveA = 0.5 + 0.5 * Math.sin(t * 3.8 + seed * 1.91);
  const waveB = 0.5 + 0.5 * Math.sin(t * 3.1 + seed * 2.57 + 1.8);

  return {
    nebulaPhase,
    sheenProgress,
    sheenAlpha: sheenEnv * 0.44,
    starAlphaA: 0.3 + waveA * 0.65,
    starAlphaB: 0.25 + waveB * 0.65,
    starScale: 0.7 + waveA * 0.45,
  };
}

export interface FondueSwirlGlowState {
  swirlAngle: number;
  sheenProgress: number;
  sheenAlpha: number;
  heatGlowAlpha: number;
}

/**
 * Computes warm slow butterscotch eddy rotation and caramel gloss sweeps for
 * Caramel Fondue underlay tiles, scaling intensity between thick 2-HP and thin 1-HP pools.
 */
export function computeFondueSwirlGlow(
  timeSecRaw: number,
  cellSeedRaw: number,
  layersRaw: number,
): FondueSwirlGlowState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(cellSeedRaw) ? cellSeedRaw : 0;
  const layers = Number.isFinite(layersRaw) ? Math.max(1, Math.min(2, Math.round(layersRaw))) : 1;
  const boost = layers >= 2 ? 1.0 : 0.62;

  const swirlAngle = ((t * 0.48 + seed * 0.85) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  const cyclePeriod = 4.7;
  const rawPhase = (((t + seed * 0.67) % cyclePeriod) + cyclePeriod) % cyclePeriod;
  const sweepWindow = 1.1;
  const sheenProgress = rawPhase < sweepWindow ? rawPhase / sweepWindow : 1;
  const sheenEnv = rawPhase < sweepWindow ? Math.sin(sheenProgress * Math.PI) : 0;
  const warmth = 0.5 + 0.5 * Math.sin(t * 2.3 + seed * 1.41);

  return {
    swirlAngle,
    sheenProgress,
    sheenAlpha: sheenEnv * 0.38 * boost,
    heatGlowAlpha: (0.24 + warmth * 0.44) * boost,
  };
}

export interface JellySplashEnvelope {
  poolScale: number;
  crownScale: number;
  satelliteReach: number;
  satelliteAlpha: number;
  glossAlpha: number;
  syrupClingAlpha: number;
  dropletHaloScale: number;
}

/**
 * Computes multi-stage elastic jelly splatter kinematics across normalized splash progress u in [0, 1]:
 * rapid elastic bloom with liquid overshoot, outward flying satellite jelly beads, wet specular sheen,
 * and organic syrup cling decay.
 */
export function computeJellySplashEnvelope(
  uRaw: number,
  isSpecial = false,
): JellySplashEnvelope {
  const u = Number.isFinite(uRaw) ? Math.max(0, Math.min(1, uRaw)) : 0;
  const specialBoost = isSpecial ? 1.2 : 1.0;

  // Elastic pool expansion with liquid overshoot peaking near u = 0.22
  const poolScale =
    u < 0.22
      ? 0.28 + Math.sin((u / 0.22) * Math.PI * 0.5) * 0.86 * specialBoost
      : (1.14 - 0.16 * ((u - 0.22) / 0.78)) * specialBoost;

  const easeOut = 1 - Math.pow(1 - u, 2.35);
  const crownScale = (0.36 + easeOut * 0.96) * specialBoost;

  // Satellite micro-beads detach and fling outward beyond the fluid crown tips
  const satEase = 1 - Math.pow(1 - u, 1.9);
  const satelliteReach = (0.72 + satEase * 1.18) * specialBoost;
  const satelliteAlpha =
    u < 0.14
      ? (u / 0.14) * 0.96
      : Math.max(0, 0.96 * (1 - Math.pow((u - 0.14) / 0.86, 1.45)));

  // Wet candy gloss highlight stays crisp during peak splash then evaporates
  const glossAlpha =
    u < 0.12
      ? (u / 0.12) * 0.92
      : u < 0.74
        ? 0.92 * (1 - ((u - 0.12) / 0.62) * 0.42)
        : Math.max(0, 0.5336 * (1 - (u - 0.74) / 0.26));

  const syrupClingAlpha =
    u < 0.15
      ? (u / 0.15) * 0.92
      : Math.max(0, 0.92 * (1 - Math.pow((u - 0.15) / 0.85, 1.3)));

  const dropletHaloScale = (0.42 + easeOut * 1.16) * specialBoost;

  return {
    poolScale,
    crownScale,
    satelliteReach,
    satelliteAlpha,
    glossAlpha,
    syrupClingAlpha,
    dropletHaloScale,
  };
}

export interface ScorePopupTierConfig {
  tier: 'standard' | 'big' | 'mega';
  scale: number;
  maxLife: number;
  floatSpeed: number;
  hasHalo: boolean;
  cascadeBadge?: string;
}

/**
 * Classifies a match/explosion floating score popup into standard, big, or mega visual tiers
 * based on earned points and cascade chain depth.
 */
export function computeScorePopupTier(
  pointsRaw: number,
  cascadeRaw = 1,
): ScorePopupTierConfig {
  const points = Number.isFinite(pointsRaw) ? Math.max(0, pointsRaw) : 0;
  const cascade = Number.isFinite(cascadeRaw) ? Math.max(1, Math.floor(cascadeRaw)) : 1;
  const cascadeBadge = cascade >= 2 ? `${cascade}×` : undefined;

  if (points >= 800 || cascade >= 4) {
    return {
      tier: 'mega',
      scale: 1.36,
      maxLife: 1.24,
      floatSpeed: 68,
      hasHalo: true,
      cascadeBadge,
    };
  }
  if (points >= 300 || cascade >= 2) {
    return {
      tier: 'big',
      scale: 1.18,
      maxLife: 1.06,
      floatSpeed: 62,
      hasHalo: true,
      cascadeBadge,
    };
  }
  return {
    tier: 'standard',
    scale: 1.02,
    maxLife: 0.92,
    floatSpeed: 56,
    hasHalo: false,
    cascadeBadge,
  };
}

export interface ScorePopupOffset {
  offsetX: number;
  offsetY: number;
  vx: number;
}

/**
 * Deterministic anti-stacking lateral fan & vertical stagger so simultaneous match/explosion
 * score popups stay crisp and legible without overlapping.
 */
export function computeScorePopupOffset(
  nearbyCountRaw: number,
  nearCallout = false,
): ScorePopupOffset {
  const nearbyCount = Number.isFinite(nearbyCountRaw)
    ? Math.max(0, Math.floor(nearbyCountRaw))
    : 0;
  const baseY = nearCallout ? -52 : -10;
  const offsetY = baseY - Math.min(4, nearbyCount) * 26;
  if (nearbyCount === 0) {
    return { offsetX: 0, offsetY, vx: 0 };
  }
  const dir = nearbyCount % 2 === 1 ? 1 : -1;
  const rank = Math.ceil(nearbyCount / 2);
  const offsetX = dir * Math.min(44, 18 + (rank - 1) * 14);
  return {
    offsetX,
    offsetY,
    vx: offsetX * 0.55,
  };
}

export interface SwapSilkProfile {
  outerWidthScale: number;
  coreWidthScale: number;
  trailProgress: number;
  wakeSpan: number;
  crossingMistScale: number;
  crossingMistAlpha: number;
  dropletGlintAlpha: number;
}

/**
 * Computes kinetic silk ribbon width, tapered comet wake span, and midpoint jelly-mist flare
 * across a match-3 candy swap's normalized progress u in [0, 1].
 */
export function computeSwapSilkProfile(
  uRaw: number,
  isCombo = false,
): SwapSilkProfile {
  const u = Number.isFinite(uRaw) ? Math.max(0, Math.min(1, uRaw)) : 0;
  const comboBoost = isCombo ? 1.24 : 1.0;
  const arch = Math.sin(u * Math.PI);
  const fade = u < 0.14 ? u / 0.14 : Math.max(0, 1 - Math.pow((u - 0.14) / 0.86, 1.25));
  const crossing = Math.exp(-Math.pow((u - 0.48) / 0.17, 2));

  return {
    outerWidthScale: (0.18 + arch * 0.14) * comboBoost * Math.max(0.18, fade),
    coreWidthScale: (0.048 + arch * 0.036) * comboBoost * Math.max(0.18, fade),
    trailProgress: Math.min(1, u * 1.18),
    wakeSpan: Math.min(0.46, 0.16 + arch * 0.26),
    crossingMistScale: (0.34 + crossing * 0.52) * comboBoost,
    crossingMistAlpha: crossing * (isCombo ? 0.78 : 0.62),
    dropletGlintAlpha: fade * (0.45 + 0.55 * arch),
  };
}

export interface PracticeCandyMotionState {
  dxRatio: number;
  dyRatio: number;
  scaleX: number;
  scaleY: number;
  tiltRad: number;
  glowBoost: number;
}

export const IDENTITY_PRACTICE_CANDY_MOTION: PracticeCandyMotionState = {
  dxRatio: 0,
  dyRatio: 0,
  scaleX: 1,
  scaleY: 1,
  tiltRad: 0,
  glowBoost: 0,
};

/**
 * Choreographs live board candies during interactive practice lessons so the real candies
 * physically breathe, lean into the guided swap, react to the arriving ghost silhouette,
 * and ripple in harmonic formation sequence (3-line, 4-line, T/L, 2x2, 5-line).
 */
export function computePracticeCandyMotion(
  rowRaw: number,
  colRaw: number,
  swipePhase: TutorialSwipePhase | null,
  ghostSwap: PracticeGhostSwapPreviewState | null,
  swapFrom: GridPos | null,
  swapTo: GridPos | null,
  patternCells: readonly GridPos[],
  actionKind: 'swap' | 'tap' | 'inspect' = 'swap',
  timeSecRaw = 0,
): PracticeCandyMotionState {
  const r = Number.isFinite(rowRaw) ? Math.trunc(rowRaw) : -1;
  const c = Number.isFinite(colRaw) ? Math.trunc(colRaw) : -1;
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;

  if (swapFrom && swapTo && swipePhase && ghostSwap) {
    const dirX = Math.sign(swapTo.col - swapFrom.col);
    const dirY = Math.sign(swapTo.row - swapFrom.row);
    const isHorizontal = Math.abs(dirX) >= Math.abs(dirY);
    const glideU = Number.isFinite(swipePhase.glideU)
      ? Math.max(0, Math.min(1, swipePhase.glideU))
      : 0;
    const pressRing = Number.isFinite(swipePhase.pressRing)
      ? Math.max(0, Math.min(1, swipePhase.pressRing))
      : 0;
    const landingFlare = Number.isFinite(ghostSwap.landingFlare)
      ? Math.max(0, Math.min(1, ghostSwap.landingFlare))
      : 0;
    const targetRes = Number.isFinite(ghostSwap.targetResonance)
      ? Math.max(0, Math.min(1, ghostSwap.targetResonance))
      : 0;

    // 1. Source candy ("drag from here"): squash on press, then ride to the target and bounce
    if (r === swapFrom.row && c === swapFrom.col) {
      const pressWave = pressRing > 0 ? Math.sin(pressRing * Math.PI) : 0;
      const glideArch = glideU > 0.02 && glideU < 0.99 ? Math.sin(glideU * Math.PI) : 0;
      const idleBreath = 0.5 + 0.5 * Math.sin(t * 5.2);
      const landing = Math.sin(landingFlare * Math.PI);
      const stretch = glideArch * 0.075;
      const pressSquash = pressWave * 0.085;
      return {
        dxRatio: dirX * glideU,
        dyRatio: dirY * glideU - pressWave * 0.045 - idleBreath * 0.018,
        scaleX: 1 + (isHorizontal ? stretch : -stretch * 0.55) + pressSquash + idleBreath * 0.025 + landing * 0.13,
        scaleY: 1 + (isHorizontal ? -stretch * 0.55 : stretch) - pressSquash * 0.72 + idleBreath * 0.025 + landing * 0.13,
        tiltRad: (dirX !== 0 ? dirX : -dirY) * (glideArch * 0.13 + pressWave * 0.05),
        glowBoost: Math.min(1, 0.35 + pressWave * 0.45 + glideArch * 0.4 + landingFlare * 0.4),
      };
    }

    // 2. Destination candy: trades places by sliding back under the one being dragged
    if (r === swapTo.row && c === swapTo.col) {
      const glideArch = glideU > 0.02 && glideU < 0.99 ? Math.sin(glideU * Math.PI) : 0;
      return {
        dxRatio: -dirX * glideU,
        dyRatio: -dirY * glideU,
        scaleX: 1 - glideArch * 0.1,
        scaleY: 1 - glideArch * 0.1,
        tiltRad: -(dirX !== 0 ? dirX : -dirY) * glideArch * 0.075,
        glowBoost: Math.min(1, targetRes * 0.55 + landingFlare * 0.65),
      };
    }

    // 3. Resulting formation partner cells: staggered harmonic wave outward from swapTo
    for (let i = 0; i < patternCells.length; i++) {
      const pc = patternCells[i];
      if (pc.row === r && pc.col === c) {
        const dist = Math.abs(r - swapTo.row) + Math.abs(c - swapTo.col);
        const phaseLag = Math.min(0.6, dist * 0.16);
        const localFlare = Math.max(0, Math.min(1, (landingFlare - phaseLag * 0.45) / (1 - phaseLag * 0.45)));
        const hop = Math.sin(localFlare * Math.PI);
        const breath = 0.5 + 0.5 * Math.sin(t * 4.4 + dist * 0.75);
        return {
          dxRatio: 0,
          dyRatio: -hop * 0.052 - breath * 0.012,
          scaleX: 1 + hop * 0.085 + breath * 0.014,
          scaleY: 1 + hop * 0.095 + breath * 0.014,
          tiltRad: Math.sin(t * 3.6 + dist) * 0.025 + (c - swapTo.col) * hop * 0.035,
          glowBoost: Math.min(1, hop * 0.75 + breath * 0.2),
        };
      }
    }
  }

  // 4. Tap-target or obstacle-inspect focus cells: buoyant levitation & rhythmic invite bounce
  if (actionKind === 'tap' || actionKind === 'inspect') {
    for (let i = 0; i < patternCells.length; i++) {
      const pc = patternCells[i];
      if (pc.row === r && pc.col === c) {
        const bounce = 0.5 + 0.5 * Math.sin(t * (actionKind === 'tap' ? 6.2 : 4.2) + i * 0.7);
        const amp = actionKind === 'tap' ? 0.055 : 0.028;
        return {
          dxRatio: 0,
          dyRatio: -bounce * amp,
          scaleX: 1 + bounce * (actionKind === 'tap' ? 0.068 : 0.036),
          scaleY: 1 + (1 - bounce) * (actionKind === 'tap' ? 0.04 : 0.02),
          tiltRad: Math.sin(t * 3.4 + i) * (actionKind === 'tap' ? 0.055 : 0.025),
          glowBoost: actionKind === 'tap' ? 0.45 + bounce * 0.45 : 0.25 + bounce * 0.3,
        };
      }
    }
  }

  return IDENTITY_PRACTICE_CANDY_MOTION;
}

export interface PracticeFormationIgnitionWaveState {
  waveIntensity: number;
  ringRadiusScale: number;
  starBurstScale: number;
  flashAlpha: number;
}

/**
 * Propagates a golden-prismatic ignition wave outward from `swapTo` through each pattern cell
 * whenever the guided ghost candy arrives, visually "locking in" the resulting match shape.
 */
export function computePracticeFormationIgnitionWave(
  cell: GridPos,
  swapTo: GridPos | null,
  landingFlareRaw: number,
  timeSecRaw = 0,
): PracticeFormationIgnitionWaveState {
  const flare = Number.isFinite(landingFlareRaw) ? Math.max(0, Math.min(1, landingFlareRaw)) : 0;
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  if (flare <= 0.01) {
    return { waveIntensity: 0, ringRadiusScale: 0.32, starBurstScale: 0, flashAlpha: 0 };
  }
  const dist = swapTo
    ? Math.abs(Math.trunc(cell.row) - Math.trunc(swapTo.row)) +
      Math.abs(Math.trunc(cell.col) - Math.trunc(swapTo.col))
    : 0;
  // Wave travels outward from dist=0 -> dist=4 across the landing flare phase
  const progress = 1 - flare; // 0 at impact -> 1 as flare fades
  const arrival = Math.min(0.65, dist * 0.13);
  const local = Math.max(0, Math.min(1, (progress - arrival) / Math.max(0.25, 1 - arrival)));
  const bell = local > 0 && local < 1 ? Math.sin(local * Math.PI) : 0;
  const shimmer = 0.85 + 0.15 * Math.sin(t * 14 + dist * 1.4);
  const waveIntensity = Math.max(0, Math.min(1, bell * shimmer));
  return {
    waveIntensity,
    ringRadiusScale: 0.28 + local * 0.34,
    starBurstScale: waveIntensity * (dist === 0 ? 1.25 : 0.96),
    flashAlpha: waveIntensity * (dist === 0 ? 0.85 : 0.64),
  };
}

export interface PracticeReciprocalGhostState {
  visible: boolean;
  offsetRatio: number;
  alpha: number;
  scale: number;
}

/**
 * Delicate counter-gliding ghost silhouette for the destination candy sliding back toward
 * `swapFrom`, clearly telegraphing the two-way candy exchange while keeping the source candy hero.
 */
export function computePracticeReciprocalGhost(
  swipePhase: TutorialSwipePhase | null,
  ghostSwap: PracticeGhostSwapPreviewState | null,
): PracticeReciprocalGhostState {
  if (!swipePhase || !ghostSwap || !ghostSwap.visible) {
    return { visible: false, offsetRatio: 0, alpha: 0, scale: 0.78 };
  }
  const u = Number.isFinite(swipePhase.glideU)
    ? Math.max(0, Math.min(1, swipePhase.glideU))
    : 0;
  const env = Math.sin(u * Math.PI);
  const alpha = Math.min(0.36, env * 0.34);
  return {
    visible: alpha > 0.02,
    offsetRatio: u,
    alpha,
    scale: 0.74 + env * 0.12,
  };
}

export interface PracticeRisingMoteState {
  u: number;
  xRatio: number;
  yRatio: number;
  alpha: number;
  scale: number;
  color: string;
}

/**
 * Enchanted fairy-dust motes drifting gently upward along the perimeter of focused practice tiles.
 */
export function computePracticeRisingMote(
  timeSecRaw: number,
  moteIndexRaw: number,
  totalMotesRaw = 3,
  seedOffsetRaw = 0,
): PracticeRisingMoteState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const total = Math.max(1, Number.isFinite(totalMotesRaw) ? Math.round(totalMotesRaw) : 3);
  const idx = Number.isFinite(moteIndexRaw)
    ? ((Math.round(moteIndexRaw) % total) + total) % total
    : 0;
  const seed = Number.isFinite(seedOffsetRaw) ? seedOffsetRaw : 0;

  const u = (((t * 0.52 + idx / total + seed * 0.27) % 1) + 1) % 1;
  const fade = Math.sin(u * Math.PI);
  const side = (idx + Math.round(seed)) % 2 === 0 ? -1 : 1;
  const baseEdge = side * (0.34 + ((idx * 17) % 5) * 0.032);
  const sway = Math.sin(u * Math.PI * 2.4 + idx * 1.9 + seed) * 0.065;
  const twinkle = 0.72 + 0.28 * Math.sin(t * 9.5 + idx * 2.3 + seed);

  return {
    u,
    xRatio: baseEdge + sway,
    yRatio: 0.36 - u * 0.84,
    alpha: Math.max(0, Math.min(0.92, fade * twinkle * 0.82)),
    scale: 0.55 + fade * 0.58,
    color: FANTASY_PRACTICE_PALETTE[(idx + Math.abs(Math.trunc(seed))) % FANTASY_PRACTICE_PALETTE.length],
  };
}

export interface PracticeNudgePulseState {
  active: boolean;
  beaconScale: number;
  beamAlpha: number;
  ringProgress: number;
  spotlightBoost: number;
}

/**
 * Smooth guiding spotlight pulse envelope triggered when a player attempts a non-guided move
 * during a locked practice step, pulling attention clearly toward the active swap pair.
 */
export function computePracticeNudgePulse(
  lifeRaw: number,
  maxLifeRaw = 0.72,
): PracticeNudgePulseState {
  const maxLife = Number.isFinite(maxLifeRaw) && maxLifeRaw > 0.05 ? maxLifeRaw : 0.72;
  const life = Number.isFinite(lifeRaw) ? Math.max(0, Math.min(maxLife, lifeRaw)) : maxLife;
  if (life >= maxLife) {
    return { active: false, beaconScale: 1, beamAlpha: 0, ringProgress: 1, spotlightBoost: 0 };
  }
  const u = life / maxLife; // 0 -> 1
  const env = Math.sin(Math.min(1, u * 1.15) * Math.PI) * (1 - u * 0.35);
  const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 4);
  return {
    active: true,
    beaconScale: 1 + env * 0.24 + pulse * 0.06,
    beamAlpha: Math.max(0, Math.min(1, (1 - u) * (0.62 + pulse * 0.35))),
    ringProgress: u,
    spotlightBoost: Math.max(0, Math.min(1, (1 - u) * 0.85)),
  };
}

export const OBSTACLE_HIT_IMPACT_DURATION = 0.36;

export interface ObstacleHitImpactState {
  active: boolean;
  progress: number;
  scaleX: number;
  scaleY: number;
  offsetXRatio: number;
  offsetYRatio: number;
  rotRad: number;
  flashAlpha: number;
  crackAlpha: number;
  ringScale: number;
  ringAlpha: number;
}

/**
 * Pure volume-preserving impact recoil, specular strike flash, and crystalline fracture reveal
 * for an obstacle tile taking direct damage (crack or final shatter).
 */
export function computeObstacleHitImpact(
  lifeRaw: number,
  maxLifeRaw = OBSTACLE_HIT_IMPACT_DURATION,
  seedRaw = 0,
  isFinalShatter = false,
): ObstacleHitImpactState {
  const maxLife =
    Number.isFinite(maxLifeRaw) && maxLifeRaw > 0.04
      ? maxLifeRaw
      : OBSTACLE_HIT_IMPACT_DURATION;
  const life = Number.isFinite(lifeRaw) ? Math.max(0, lifeRaw) : maxLife;
  if (life >= maxLife) {
    return {
      active: false,
      progress: 1,
      scaleX: 1,
      scaleY: 1,
      offsetXRatio: 0,
      offsetYRatio: 0,
      rotRad: 0,
      flashAlpha: 0,
      crackAlpha: 0,
      ringScale: 1,
      ringAlpha: 0,
    };
  }
  const u = life / maxLife; // 0 -> 1
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  const gain = isFinalShatter ? 1.24 : 1.0;

  // Damped elastic squash-stretch: fast impact squash (widens X, compresses Y), then crisp rebound
  const decay = Math.exp(-5.4 * u);
  const osc = Math.sin(u * Math.PI * 3.15);
  const squash = osc * decay * 0.17 * gain;
  const scaleX = Math.max(0.76, Math.min(1.28, 1 + squash));
  const scaleY = Math.max(0.76, Math.min(1.28, 1 - squash * 0.92));

  // High-frequency damped directional impact tremor
  const joltDecay = Math.pow(1 - u, 1.85);
  const dirSign = Math.sin(seed * 4.31 + 0.7) >= 0 ? 1 : -1;
  const offsetXRatio =
    Math.sin(u * Math.PI * 5.2 + seed) * 0.068 * joltDecay * gain;
  const offsetYRatio =
    Math.cos(u * Math.PI * 4.6 + seed * 1.4) * 0.056 * joltDecay * gain;
  const rotRad =
    dirSign * Math.sin(u * Math.PI * 3.8 + seed * 0.6) * 0.095 * joltDecay * gain;

  // Crisp bright impact flash peaks immediately and decays cleanly
  const flashEnv = u < 0.12 ? u / 0.12 : Math.pow(Math.max(0, 1 - (u - 0.12) / 0.88), 2.1);
  const flashAlpha = Math.max(0, Math.min(0.95, flashEnv * (isFinalShatter ? 0.9 : 0.74)));

  // Luminous fracture lines snap in brightly, hold briefly, then fade smoothly
  const crackEnv =
    u < 0.1
      ? u / 0.1
      : u < 0.45
        ? 1
        : Math.max(0, 1 - (u - 0.45) / 0.55);
  const crackAlpha = Math.max(0, Math.min(1, crackEnv * (isFinalShatter ? 0.98 : 0.88)));

  // Expanding fracture shock ring
  const easeOut = 1 - Math.pow(1 - u, 2.4);
  const ringScale = 0.46 + easeOut * (isFinalShatter ? 0.88 : 0.64);
  const ringAlpha = Math.max(
    0,
    Math.min(0.9, Math.pow(1 - u, 1.45) * (isFinalShatter ? 0.86 : 0.62)),
  );

  return {
    active: true,
    progress: u,
    scaleX,
    scaleY,
    offsetXRatio,
    offsetYRatio,
    rotRad,
    flashAlpha,
    crackAlpha,
    ringScale,
    ringAlpha,
  };
}

export interface ObstacleLayerBadgeState {
  showBadge: boolean;
  badgeCount: number;
  isDamagedCracked: boolean;
  glintPhase: number;
  pulseScale: number;
  shimmerAlpha: number;
}

/**
 * Pure non-hue-only multi-layer HP crest & damaged-state telemetry for obstacles:
 * - layers >= 2 shows a crisp faceted corner crest (`2` / `3`) with subtle periodic jewel sheen
 * - multi-layer obstacles damaged down to `layers === 1` report `isDamagedCracked: true`
 */
export function computeObstacleLayerBadgeState(
  layersRaw: number,
  maxLayersRaw: number,
  timeSecRaw = 0,
  seedRaw = 0,
): ObstacleLayerBadgeState {
  const layers = Number.isFinite(layersRaw) ? Math.max(0, Math.round(layersRaw)) : 0;
  const maxLayers = Number.isFinite(maxLayersRaw)
    ? Math.max(layers, Math.round(maxLayersRaw))
    : Math.max(1, layers);
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;

  const showBadge = layers >= 2;
  const badgeCount = showBadge ? Math.min(3, layers) : 0;
  const isDamagedCracked = maxLayers >= 2 && layers === 1;

  // Periodic gentle jewel sheen sweep across armored multi-layer crests
  const cycle = (((t * 0.42 + seed * 0.19) % 1) + 1) % 1;
  const glintWindow = cycle < 0.28 ? cycle / 0.28 : 0;
  const shimmerAlpha = showBadge
    ? Math.max(0, Math.min(0.85, Math.sin(glintWindow * Math.PI) * 0.78))
    : 0;
  const breath = 0.5 + 0.5 * Math.sin(t * 2.8 + seed * 1.1);
  const pulseScale = showBadge ? 0.985 + breath * 0.045 : 1;

  return {
    showBadge,
    badgeCount,
    isDamagedCracked,
    glintPhase: glintWindow,
    pulseScale,
    shimmerAlpha,
  };
}

export interface ObstacleHoverTargetState {
  rimAlpha: number;
  bracketInsetRatio: number;
  glowScale: number;
  pulsePhase: number;
}

/**
 * Tactile anticipation highlight when hovering/targeting an obstacle tile with an armed booster
 * or imminent blast preview.
 */
export function computeObstacleHoverTargetState(
  timeSecRaw: number,
  isArmedBooster = false,
): ObstacleHoverTargetState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const wave = 0.5 + 0.5 * Math.sin(t * (isArmedBooster ? 7.4 : 5.2));
  return {
    rimAlpha: (isArmedBooster ? 0.66 : 0.44) + wave * (isArmedBooster ? 0.32 : 0.28),
    bracketInsetRatio: 0.055 - wave * 0.022,
    glowScale: 0.98 + wave * 0.06,
    pulsePhase: wave,
  };
}

export interface ObstacleFractureLine {
  x1: number;
  y1: number;
  mx: number;
  my: number;
  x2: number;
  y2: number;
}

/**
 * Generates deterministic normalized [-0.46, 0.46] radiating jagged fracture polylines
 * from a subtle off-center strike focal point so cracked & hit obstacles display crisp geometry.
 */
export function generateObstacleFractureLines(
  seedRaw: number,
  branchCountRaw = 4,
): ObstacleFractureLine[] {
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  const count = Math.max(
    2,
    Math.min(7, Number.isFinite(branchCountRaw) ? Math.round(branchCountRaw) : 4),
  );
  const originX = Math.sin(seed * 3.17) * 0.08;
  const originY = Math.cos(seed * 2.41) * 0.08;
  const lines: ObstacleFractureLine[] = [];

  for (let i = 0; i < count; i++) {
    const baseAngle =
      (Math.PI * 2 * i) / count +
      Math.sin(seed * 1.93 + i * 2.71) * 0.28 +
      0.32;
    const reach = 0.31 + ((Math.abs(Math.sin(seed * 5.1 + i * 3.3)) * 100) % 1) * 0.13;
    const midAngle = baseAngle + Math.sin(seed * 4.7 + i * 5.9) * 0.26;
    const midReach = reach * 0.52;
    lines.push({
      x1: originX,
      y1: originY,
      mx: originX + Math.cos(midAngle) * midReach,
      my: originY + Math.sin(midAngle) * midReach,
      x2: originX + Math.cos(baseAngle) * reach,
      y2: originY + Math.sin(baseAngle) * reach,
    });
  }
  return lines;
}

export interface CandyIdleShimmerState {
  glintAlpha: number;
  glintOffsetX: number;
  glintOffsetY: number;
  glintScale: number;
}

/**
 * Pure deterministic traveling studio-specular glint sweep across idle candies.
 * Sweeps diagonally across the board every ~4.6s so candies gleam like cut sugar jewels
 * without creating noisy per-tile flicker.
 */
export function computeCandyIdleShimmer(
  timeSecRaw: number,
  spatialSeedRaw: number,
  isSpecial = false,
): CandyIdleShimmerState {
  const timeSec = Number.isFinite(timeSecRaw) ? Math.max(0, timeSecRaw) : 0;
  const seed = Number.isFinite(spatialSeedRaw) ? spatialSeedRaw : 0;
  const period = isSpecial ? 3.2 : 4.6;
  const waveSpan = isSpecial ? 0.24 : 0.16;
  const phase = (((timeSec + seed * 0.22) % period) + period) % period;
  const norm = phase / period;
  if (norm >= waveSpan) {
    return { glintAlpha: 0, glintOffsetX: -0.18, glintOffsetY: -0.18, glintScale: 0.65 };
  }
  const u = norm / waveSpan;
  const bell = Math.sin(u * Math.PI);
  const peak = isSpecial ? 0.68 : 0.44;
  return {
    glintAlpha: bell * bell * peak,
    glintOffsetX: -0.22 + u * 0.28,
    glintOffsetY: -0.24 + u * 0.22,
    glintScale: 0.72 + bell * (isSpecial ? 0.52 : 0.36),
  };
}

export interface DragMagneticSnapState {
  tiltRad: number;
  magneticPullBoost: number;
  targetPulseScale: number;
  snapReady: boolean;
  tensionRatio: number;
}

/**
 * Tactile elastic drag tilt + magnetic snap-tension feedback when pulling
 * a candy toward an adjacent tile. Enhances valid match/combo drags with gentle magnetic pull.
 */
export function computeDragMagneticSnap(
  dxRaw: number,
  dyRaw: number,
  thresholdRaw: number,
  isValidMatch = false,
  isCombo = false,
): DragMagneticSnapState {
  const dx = Number.isFinite(dxRaw) ? dxRaw : 0;
  const dy = Number.isFinite(dyRaw) ? dyRaw : 0;
  const threshold = Number.isFinite(thresholdRaw) && thresholdRaw > 1 ? thresholdRaw : 20;
  const dist = Math.hypot(dx, dy);
  const tensionRatio = Math.max(0, Math.min(1, dist / threshold));
  if (tensionRatio < 0.05) {
    return {
      tiltRad: 0,
      magneticPullBoost: 1,
      targetPulseScale: 1,
      snapReady: false,
      tensionRatio: 0,
    };
  }
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const sign = horizontal ? (dx >= 0 ? 1 : -1) : (dy >= 0 ? 1 : -1);
  const baseTilt = sign * Math.pow(tensionRatio, 1.15) * (horizontal ? 0.145 : 0.085);
  const snapReady = isValidMatch && tensionRatio >= 0.42;
  const magneticPullBoost = isCombo
    ? 1 + tensionRatio * 0.22
    : isValidMatch
      ? 1 + tensionRatio * 0.14
      : 1;
  const targetPulseScale = isCombo
    ? 1 + tensionRatio * 0.095
    : isValidMatch
      ? 1 + tensionRatio * 0.055
      : 1;
  return {
    tiltRad: Math.max(-0.22, Math.min(0.22, baseTilt * (isCombo ? 1.18 : 1))),
    magneticPullBoost,
    targetPulseScale,
    snapReady,
    tensionRatio,
  };
}

export interface ParticleSideBounceResult {
  bounced: boolean;
  x: number;
  vx: number;
  vy: number;
  spinKick: number;
}

/**
 * Elastic soft wall rebound along the left/right board rails so high-energy candy droplets
 * and sugar crystals ricochet playfully inside the playfield border.
 */
export function computeParticleSideBounce(
  xRaw: number,
  vxRaw: number,
  vyRaw: number,
  minXRaw: number,
  maxXRaw: number,
  restitutionRaw = 0.42,
  wallFrictionRaw = 0.86,
): ParticleSideBounceResult {
  const x = Number.isFinite(xRaw) ? xRaw : 0;
  const vx = Number.isFinite(vxRaw) ? vxRaw : 0;
  const vy = Number.isFinite(vyRaw) ? vyRaw : 0;
  const minX = Number.isFinite(minXRaw) ? minXRaw : 0;
  const maxX = Number.isFinite(maxXRaw) && maxXRaw > minX ? maxXRaw : minX + 1;
  const restitution = Math.max(0.05, Math.min(0.85, Number.isFinite(restitutionRaw) ? restitutionRaw : 0.42));
  const friction = Math.max(0.4, Math.min(1, Number.isFinite(wallFrictionRaw) ? wallFrictionRaw : 0.86));

  if (x <= minX && vx < -22) {
    const newVx = Math.abs(vx) * restitution;
    return {
      bounced: true,
      x: minX + 0.5,
      vx: newVx,
      vy: vy * friction,
      spinKick: Math.max(-8, Math.min(8, (vy * 0.024) + newVx * 0.015)),
    };
  }
  if (x >= maxX && vx > 22) {
    const newVx = -Math.abs(vx) * restitution;
    return {
      bounced: true,
      x: maxX - 0.5,
      vx: newVx,
      vy: vy * friction,
      spinKick: Math.max(-8, Math.min(8, -(vy * 0.024) + newVx * 0.015)),
    };
  }
  return { bounced: false, x, vx, vy, spinKick: 0 };
}

export interface ParticleVortexCurl {
  ax: number;
  ay: number;
}

/**
 * Computes a gentle tangential vortex swirl acceleration around an energy focal point
 * (e.g., active Color Bomb nova or Fever Overdrive center) for buoyant embers & sparkles.
 */
export function computeParticleVortexCurl(
  pxRaw: number,
  pyRaw: number,
  cxRaw: number,
  cyRaw: number,
  strengthRaw: number,
  maxRadiusRaw = 240,
): ParticleVortexCurl {
  const px = Number.isFinite(pxRaw) ? pxRaw : 0;
  const py = Number.isFinite(pyRaw) ? pyRaw : 0;
  const cx = Number.isFinite(cxRaw) ? cxRaw : 0;
  const cy = Number.isFinite(cyRaw) ? cyRaw : 0;
  const strength = Number.isFinite(strengthRaw) ? strengthRaw : 0;
  const maxR = Number.isFinite(maxRadiusRaw) && maxRadiusRaw > 8 ? maxRadiusRaw : 240;
  if (Math.abs(strength) < 0.001) return { ax: 0, ay: 0 };
  const dx = px - cx;
  const dy = py - cy;
  const dist = Math.hypot(dx, dy);
  if (dist < 6 || dist > maxR) return { ax: 0, ay: 0 };
  const falloff = Math.sin((1 - dist / maxR) * Math.PI * 0.5);
  const invD = 1 / dist;
  const tx = -dy * invD;
  const ty = dx * invD;
  const mag = strength * falloff;
  return {
    ax: tx * mag - dx * invD * mag * 0.14,
    ay: ty * mag - dy * invD * mag * 0.14,
  };
}

export interface CascadeBreathZoomState {
  scale: number;
  rimShimmerAlpha: number;
  rimPhase: number;
}

/**
 * Subtle kinetic zoom breath and prismatic board-frame shimmer during 2x+ cascades
 * and Fever Overdrive, keeping board geometry sharp while amplifying chain momentum.
 */
export function computeCascadeBreathZoom(
  cascadeRaw: number,
  feverIntensityRaw: number,
  timeSecRaw: number,
): CascadeBreathZoomState {
  const cascade = Number.isFinite(cascadeRaw) ? Math.max(0, cascadeRaw) : 0;
  const fever = Number.isFinite(feverIntensityRaw)
    ? Math.max(0, Math.min(1, feverIntensityRaw))
    : 0;
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const chainBoost = cascade >= 2 ? Math.min(1, (cascade - 1) * 0.28) : 0;
  const energy = Math.max(chainBoost, fever * 0.85);
  if (energy <= 0.01) {
    return { scale: 1, rimShimmerAlpha: 0, rimPhase: 0 };
  }
  const breath = 0.5 + 0.5 * Math.sin(t * (4.6 + energy * 3.2));
  const scale = 1 + energy * (0.006 + breath * 0.009);
  return {
    scale: Math.min(1.018, scale),
    rimShimmerAlpha: Math.min(0.82, energy * (0.38 + breath * 0.36)),
    rimPhase: (((t * (0.55 + energy * 0.45)) % 1) + 1) % 1,
  };
}

export interface PracticeDragFeedbackState {
  active: boolean;
  aligned: boolean;
  wrongDirection: boolean;
  lockIntensity: number;
  targetHaloBoost: number;
  guideBeamBoost: number;
}

/**
 * Real-time interactive feedback during guided Beginner Academy practice swaps.
 * Rewards dragging the right candy toward the guided target with magnetic lock-on radiance.
 */
export function computePracticeDragFeedback(
  dragStart: GridPos | null,
  dragTarget: GridPos | null,
  expectedFrom: GridPos | null,
  expectedTo: GridPos | null,
  timeSecRaw = 0,
): PracticeDragFeedbackState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  if (!dragStart || !expectedFrom || !expectedTo) {
    return {
      active: false,
      aligned: false,
      wrongDirection: false,
      lockIntensity: 0,
      targetHaloBoost: 0,
      guideBeamBoost: 0,
    };
  }
  const startsOnPair =
    (dragStart.row === expectedFrom.row && dragStart.col === expectedFrom.col) ||
    (dragStart.row === expectedTo.row && dragStart.col === expectedTo.col);
  if (!startsOnPair) {
    return {
      active: true,
      aligned: false,
      wrongDirection: true,
      lockIntensity: 0,
      targetHaloBoost: 0.15,
      guideBeamBoost: 0.25,
    };
  }
  const matchesForward =
    dragTarget !== null &&
    dragStart.row === expectedFrom.row &&
    dragStart.col === expectedFrom.col &&
    dragTarget.row === expectedTo.row &&
    dragTarget.col === expectedTo.col;
  const matchesReverse =
    dragTarget !== null &&
    dragStart.row === expectedTo.row &&
    dragStart.col === expectedTo.col &&
    dragTarget.row === expectedFrom.row &&
    dragTarget.col === expectedFrom.col;
  const pulse = 0.5 + 0.5 * Math.sin(t * 10.5);
  if (matchesForward || matchesReverse) {
    return {
      active: true,
      aligned: true,
      wrongDirection: false,
      lockIntensity: 0.78 + pulse * 0.22,
      targetHaloBoost: 0.72 + pulse * 0.28,
      guideBeamBoost: 0.8 + pulse * 0.2,
    };
  }
  return {
    active: true,
    aligned: false,
    wrongDirection: dragTarget !== null,
    lockIntensity: 0.28,
    targetHaloBoost: 0.35 + pulse * 0.15,
    guideBeamBoost: 0.4 + pulse * 0.15,
  };
}

export interface ObstacleProximityThreatState {
  active: boolean;
  isDirectHit: boolean;
  dxRatio: number;
  dyRatio: number;
  rotRad: number;
  rimAlpha: number;
  rimColor: string;
}

/**
 * Tactile threat anticipation when a player aims a valid match or Special combo
 * directly over or orthogonally beside an obstacle tile.
 */
export function computeObstacleProximityThreat(
  obstaclePos: GridPos,
  actionCells: readonly GridPos[],
  timeSecRaw: number,
  isCombo = false,
): ObstacleProximityThreatState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  if (!actionCells || actionCells.length === 0) {
    return {
      active: false,
      isDirectHit: false,
      dxRatio: 0,
      dyRatio: 0,
      rotRad: 0,
      rimAlpha: 0,
      rimColor: '#fde047',
    };
  }
  let minManhattan = Infinity;
  for (let i = 0; i < actionCells.length; i++) {
    const cell = actionCells[i];
    const d = Math.abs(cell.row - obstaclePos.row) + Math.abs(cell.col - obstaclePos.col);
    if (d < minManhattan) minManhattan = d;
    if (minManhattan === 0) break;
  }
  if (minManhattan > 1) {
    return {
      active: false,
      isDirectHit: false,
      dxRatio: 0,
      dyRatio: 0,
      rotRad: 0,
      rimAlpha: 0,
      rimColor: '#fde047',
    };
  }
  const isDirectHit = minManhattan === 0;
  const seed = obstaclePos.row * 5.71 + obstaclePos.col * 9.13;
  const amp = isCombo ? 1.25 : isDirectHit ? 1.0 : 0.78;
  const freq = isCombo ? 26 : 21;
  const pulse = 0.5 + 0.5 * Math.sin(t * 9.5 + seed * 0.4);
  return {
    active: true,
    isDirectHit,
    dxRatio: Math.sin(t * freq + seed) * 0.013 * amp,
    dyRatio: Math.cos(t * (freq * 0.85) + seed * 1.3) * 0.011 * amp,
    rotRad: Math.sin(t * (freq * 0.7) + seed * 0.7) * 0.024 * amp,
    rimAlpha: Math.min(0.92, (isCombo ? 0.58 : isDirectHit ? 0.48 : 0.36) + pulse * 0.28),
    rimColor: isCombo ? '#f472b6' : isDirectHit ? '#fde047' : '#fb923c',
  };
}

export interface ObstacleDamagedGlintState {
  active: boolean;
  crackAlpha: number;
  glintPhase: number;
  stressPulse: number;
}

/**
 * Subtle persistent stress-hairline glint for partially damaged multi-layer obstacles
 * so players immediately distinguish weakened armor from full-HP blocks.
 */
export function computeObstacleDamagedGlint(
  remainingLayersRaw: number,
  maxLayersRaw: number,
  timeSecRaw: number,
  seedRaw = 0,
): ObstacleDamagedGlintState {
  const remaining = Number.isFinite(remainingLayersRaw) ? Math.floor(remainingLayersRaw) : 0;
  const maxLayers = Number.isFinite(maxLayersRaw) ? Math.floor(maxLayersRaw) : 1;
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  if (remaining < 1 || maxLayers < 2 || remaining >= maxLayers) {
    return { active: false, crackAlpha: 0, glintPhase: 0, stressPulse: 0 };
  }
  const damageRatio = Math.max(0.25, Math.min(1, (maxLayers - remaining) / Math.max(1, maxLayers - 1)));
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.4 + seed);
  const glintPhase = (((t * 0.52 + seed * 0.17) % 1) + 1) % 1;
  return {
    active: true,
    crackAlpha: Math.min(0.75, 0.26 + damageRatio * 0.32 + pulse * 0.12),
    glintPhase,
    stressPulse: pulse,
  };
}

export interface LicoriceFallMotionState {
  isFalling: boolean;
  spinRad: number;
  scaleX: number;
  scaleY: number;
  trailAlpha: number;
}

/**
 * Tactile tumble spin and aerodynamic vertical stretch for falling Licorice Swirls.
 */
export function computeLicoriceFallMotion(
  currentYRaw: number,
  targetRowRaw: number,
  timeSecRaw: number,
  seedRaw = 0,
): LicoriceFallMotionState {
  const currentY = Number.isFinite(currentYRaw) ? currentYRaw : 0;
  const targetRow = Number.isFinite(targetRowRaw) ? targetRowRaw : 0;
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  const gap = targetRow - currentY;
  if (gap <= 0.025) {
    return { isFalling: false, spinRad: 0, scaleX: 1, scaleY: 1, trailAlpha: 0 };
  }
  const clampedGap = Math.min(3.5, gap);
  const stretch = Math.min(0.14, clampedGap * 0.055);
  const dir = Math.sin(seed * 13.7) >= 0 ? 1 : -1;
  return {
    isFalling: true,
    spinRad: dir * (clampedGap * 2.15 + Math.sin(t * 9 + seed) * 0.12),
    scaleX: 1 - stretch * 0.65,
    scaleY: 1 + stretch,
    trailAlpha: Math.min(0.45, 0.12 + clampedGap * 0.11),
  };
}

export interface SpecialShockwavePushState {
  active: boolean;
  dvx: number;
  dvy: number;
  rotVel: number;
  scaleKick: number;
}

/**
 * Radial elastic recoil impulse imparted to resting neighbor candies when a Special
 * Candy (Wrapped, Color Bomb, Striped Combo) detonates nearby.
 */
export function computeSpecialShockwavePush(
  dxCellsRaw: number,
  dyCellsRaw: number,
  radiusCellsRaw = 2.6,
  strengthRaw = 1,
): SpecialShockwavePushState {
  const dx = Number.isFinite(dxCellsRaw) ? dxCellsRaw : 0;
  const dy = Number.isFinite(dyCellsRaw) ? dyCellsRaw : 0;
  const radius = Number.isFinite(radiusCellsRaw) ? Math.max(0.5, radiusCellsRaw) : 2.6;
  const strength = Number.isFinite(strengthRaw) ? Math.max(0, Math.min(3, strengthRaw)) : 1;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.08 || dist > radius || strength <= 0.001) {
    return { active: false, dvx: 0, dvy: 0, rotVel: 0, scaleKick: 0 };
  }
  const falloff = Math.pow(1 - dist / radius, 1.35);
  const nx = dx / dist;
  const ny = dy / dist;
  const impulse = 3.2 * strength * falloff;
  return {
    active: true,
    dvx: nx * impulse,
    dvy: ny * impulse,
    rotVel: (nx * 1.4 - ny * 0.45) * strength * falloff,
    scaleKick: Math.min(0.22, 0.14 * strength * falloff),
  };
}

export interface ComboSynergyArcState {
  active: boolean;
  glowAlpha: number;
  arcLiftRatio: number;
  beadPhase: number;
  primaryColor: string;
  secondaryColor: string;
  pulseScale: number;
}

/**
 * Glowing harmonic energy arc connecting two candies during a drag that predicts
 * either a Special Forge (4-in-line, L/T, 2x2, 5-in-line) or a Special+Special Combo.
 */
export function computeComboSynergyArc(
  timeSecRaw: number,
  isCombo: boolean,
  spawnSpecial: string = 'none',
): ComboSynergyArcState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const isForgeable =
    spawnSpecial === 'striped-h' ||
    spawnSpecial === 'striped-v' ||
    spawnSpecial === 'wrapped' ||
    spawnSpecial === 'fish' ||
    spawnSpecial === 'color-bomb';
  if (!isCombo && !isForgeable) {
    return {
      active: false,
      glowAlpha: 0,
      arcLiftRatio: 0,
      beadPhase: 0,
      primaryColor: '#67e8f9',
      secondaryColor: '#ffffff',
      pulseScale: 1,
    };
  }
  const pulse = 0.5 + 0.5 * Math.sin(t * (isCombo ? 12.5 : 9.2));
  const palette: Record<string, { primary: string; secondary: string }> = {
    combo: { primary: '#f472b6', secondary: '#fde047' },
    'color-bomb': { primary: '#c084fc', secondary: '#38bdf8' },
    wrapped: { primary: '#fb923c', secondary: '#fef08a' },
    fish: { primary: '#34d399', secondary: '#7dd3fc' },
    'striped-h': { primary: '#38bdf8', secondary: '#fde047' },
    'striped-v': { primary: '#38bdf8', secondary: '#fde047' },
  };
  const key = isCombo ? 'combo' : spawnSpecial;
  const colors = palette[key] ?? palette['striped-h'];
  return {
    active: true,
    glowAlpha: Math.min(0.95, (isCombo ? 0.62 : 0.44) + pulse * 0.28),
    arcLiftRatio: (isCombo ? 0.26 : 0.18) + pulse * 0.05,
    beadPhase: (((t * (isCombo ? 1.85 : 1.35)) % 1) + 1) % 1,
    primaryColor: colors.primary,
    secondaryColor: colors.secondary,
    pulseScale: 1 + pulse * (isCombo ? 0.16 : 0.1),
  };
}

export type CascadeBurstTier = ComboChainBadgeMeta['tier'];

export interface CascadeBurstSpec {
  active: boolean;
  cascade: number;
  tier: CascadeBurstTier | null;
  calloutText: string;
  ringCount: number;
  ringRadiusMultiplier: number;
  starCount: number;
  crystalCount: number;
  ribbonCount: number;
  emberCount: number;
  radialSpeedMultiplier: number;
  textScaleBoost: number;
  bloomIntensity: number;
  traumaImpulse: number;
  cameraZoomIntensity: number;
  palette: readonly string[];
}

const CASCADE_BURST_PALETTES: Record<CascadeBurstTier, readonly string[]> = {
  chain: ['#ffffff', '#fef08a', '#fb923c', '#f472b6', '#facc15'],
  surge: ['#ffffff', '#fde047', '#ec4899', '#38bdf8', '#fb923c'],
  blitz: ['#ffffff', '#67e8f9', '#e879f9', '#fde047', '#f43f5e'],
  frenzy: ['#ffffff', '#fef08a', '#f472b6', '#38bdf8', '#c084fc', '#34d399'],
};

/**
 * Pure escalating VFX specification for tier 2+ cascade bursts on both
 * canvas floating text callouts and radial impact particles.
 */
export function computeCascadeBurstSpec(cascadeRaw: number): CascadeBurstSpec {
  const cascade = Number.isFinite(cascadeRaw) ? Math.max(0, Math.floor(cascadeRaw)) : 0;
  if (cascade < 2) {
    return {
      active: false,
      cascade,
      tier: null,
      calloutText: '',
      ringCount: 0,
      ringRadiusMultiplier: 0,
      starCount: 0,
      crystalCount: 0,
      ribbonCount: 0,
      emberCount: 0,
      radialSpeedMultiplier: 1,
      textScaleBoost: 1,
      bloomIntensity: 0,
      traumaImpulse: 0,
      cameraZoomIntensity: 0,
      palette: [],
    };
  }

  if (cascade === 2) {
    return {
      active: true,
      cascade,
      tier: 'chain',
      calloutText: '2× CHAIN!',
      ringCount: 2,
      ringRadiusMultiplier: 1.48,
      starCount: 10,
      crystalCount: 8,
      ribbonCount: 6,
      emberCount: 6,
      radialSpeedMultiplier: 1.06,
      textScaleBoost: 1.08,
      bloomIntensity: 0.56,
      traumaImpulse: 0.11,
      cameraZoomIntensity: 0.84,
      palette: CASCADE_BURST_PALETTES.chain,
    };
  }

  if (cascade === 3) {
    return {
      active: true,
      cascade,
      tier: 'surge',
      calloutText: '3× SWEET SURGE!',
      ringCount: 2,
      ringRadiusMultiplier: 1.82,
      starCount: 14,
      crystalCount: 12,
      ribbonCount: 10,
      emberCount: 10,
      radialSpeedMultiplier: 1.24,
      textScaleBoost: 1.16,
      bloomIntensity: 0.74,
      traumaImpulse: 0.18,
      cameraZoomIntensity: 1.08,
      palette: CASCADE_BURST_PALETTES.surge,
    };
  }

  if (cascade === 4) {
    return {
      active: true,
      cascade,
      tier: 'blitz',
      calloutText: '4× ROYAL BLITZ!',
      ringCount: 3,
      ringRadiusMultiplier: 2.16,
      starCount: 18,
      crystalCount: 16,
      ribbonCount: 14,
      emberCount: 14,
      radialSpeedMultiplier: 1.42,
      textScaleBoost: 1.24,
      bloomIntensity: 0.88,
      traumaImpulse: 0.25,
      cameraZoomIntensity: 1.28,
      palette: CASCADE_BURST_PALETTES.blitz,
    };
  }

  return {
    active: true,
    cascade,
    tier: 'frenzy',
    calloutText: `${cascade}× SUGAR FRENZY!`,
    ringCount: 3,
    ringRadiusMultiplier: 2.48,
    starCount: 24,
    crystalCount: 22,
    ribbonCount: 18,
    emberCount: 20,
    radialSpeedMultiplier: 1.58,
    textScaleBoost: 1.32,
    bloomIntensity: 1,
    traumaImpulse: 0.32,
    cameraZoomIntensity: 1.46,
    palette: CASCADE_BURST_PALETTES.frenzy,
  };
}

export interface FloatingTextBurstFlare {
  active: boolean;
  ringProgress: number;
  ringAlpha: number;
  ringRadiusFactor: number;
  rayAlpha: number;
  rayScale: number;
  impactScaleBoost: number;
}

/**
 * Pure burst flare envelope for canvas floating text when a tier 2+ cascade lands.
 * Drives an expanding shockwave ring, radial flare burst, and punchy elastic impact scale
 * during the opening frames of the floating text's lifetime.
 */
export function computeFloatingTextBurstFlare(
  progressRaw: number,
  cascadeRaw: number,
): FloatingTextBurstFlare {
  const progress = Number.isFinite(progressRaw)
    ? Math.max(0, Math.min(1, progressRaw))
    : 0;
  const cascade = Number.isFinite(cascadeRaw) ? Math.floor(cascadeRaw) : 0;
  if (cascade < 2) {
    return {
      active: false,
      ringProgress: 0,
      ringAlpha: 0,
      ringRadiusFactor: 0,
      rayAlpha: 0,
      rayScale: 1,
      impactScaleBoost: 1,
    };
  }

  const tierBoost = Math.min(1, (cascade - 2) / 3);
  const flareWindow = 0.42 + tierBoost * 0.1;
  const ringProgress = Math.min(1, progress / flareWindow);
  const easedRing = 1 - Math.pow(1 - ringProgress, 3);
  const ringAlpha =
    progress < flareWindow ? (1 - ringProgress) * (0.78 + tierBoost * 0.2) : 0;
  const ringRadiusFactor = (0.62 + easedRing * (1.58 + tierBoost * 0.55));

  const rayWindow = 0.52 + tierBoost * 0.12;
  const rayProgress = Math.min(1, progress / rayWindow);
  const rayAlpha =
    progress < rayWindow ? Math.pow(1 - rayProgress, 1.4) * (0.62 + tierBoost * 0.28) : 0;
  const rayScale = 0.72 + (1 - Math.pow(1 - rayProgress, 2)) * (0.75 + tierBoost * 0.35);

  const punchWindow = 0.26;
  const impactScaleBoost =
    progress < punchWindow
      ? 1 + Math.sin((progress / punchWindow) * Math.PI) * (0.14 + tierBoost * 0.12)
      : 1;

  return {
    active: ringAlpha > 0.005 || rayAlpha > 0.005 || impactScaleBoost > 1.001,
    ringProgress,
    ringAlpha,
    ringRadiusFactor,
    rayAlpha,
    rayScale,
    impactScaleBoost,
  };
}

export type HudComboBurstShape = 'star' | 'spark' | 'shard' | 'ring-dot';

export interface HudComboBurstParticle {
  id: number;
  tx: number;
  ty: number;
  size: number;
  rotationDeg: number;
  delayMs: number;
  durationMs: number;
  color: string;
  shape: HudComboBurstShape;
}

const HUD_BURST_SHAPES: readonly HudComboBurstShape[] = [
  'star',
  'spark',
  'shard',
  'ring-dot',
];

/**
 * Deterministic radial particle burst geometry around the HUD combo counter badge
 * when landing or escalating tier 2+ cascades. Uses pure compositor transforms (`tx`, `ty`).
 */
export function computeHudComboBurstParticles(
  cascadeRaw: number,
  isPastel = false,
): HudComboBurstParticle[] {
  const spec = computeCascadeBurstSpec(cascadeRaw);
  if (!spec.active || !spec.tier) return [];

  const countByTier: Record<CascadeBurstTier, number> = {
    chain: 14,
    surge: 18,
    blitz: 22,
    frenzy: 28,
  };
  const count = countByTier[spec.tier];
  const tierIndex =
    spec.tier === 'chain' ? 0 : spec.tier === 'surge' ? 1 : spec.tier === 'blitz' ? 2 : 3;

  const palette = isPastel
    ? spec.tier === 'frenzy'
      ? ['#fef08a', '#f43f5e', '#c084fc', '#38bdf8', '#ffffff', '#fb923c']
      : spec.tier === 'blitz'
        ? ['#fef08a', '#ec4899', '#a855f7', '#ffffff', '#fb7185']
        : ['#fef08a', '#f43f5e', '#fb923c', '#ffffff', '#facc15']
    : spec.palette;

  const particles: HudComboBurstParticle[] = [];
  for (let i = 0; i < count; i++) {
    const frac = i / count;
    // Slight deterministic angular jitter so bursts feel explosive rather than rigid spokes
    const jitter = Math.sin(i * 12.9898 + spec.cascade * 7.13) * 0.14;
    const angle = frac * Math.PI * 2 + jitter;
    const wave = 0.72 + 0.44 * Math.abs(Math.sin(i * 3.71 + spec.cascade * 1.9));
    // Elliptical reach matches the wide combo ribbon pill silhouette
    const reachX = (62 + tierIndex * 18) * wave;
    const reachY = (34 + tierIndex * 10) * wave;
    const tx = Math.round(Math.cos(angle) * reachX * 10) / 10;
    const ty = Math.round((Math.sin(angle) * reachY - 4) * 10) / 10;
    const shape = HUD_BURST_SHAPES[i % HUD_BURST_SHAPES.length];
    const baseSize = shape === 'star' ? 11 : shape === 'spark' ? 9 : shape === 'shard' ? 8 : 6;
    const size = Math.round((baseSize + tierIndex * 1.1 + (i % 3) * 1.4) * 10) / 10;
    const rotationDeg = Math.round((angle * 180) / Math.PI + (i % 2 === 0 ? 45 : -45));
    const delayMs = (i % 4) * 22;
    const durationMs = Math.round(480 + (i % 5) * 48 + tierIndex * 32);
    const color = palette[i % palette.length];

    particles.push({
      id: i,
      tx,
      ty,
      size,
      rotationDeg,
      delayMs,
      durationMs,
      color,
      shape,
    });
  }
  return particles;
}

export interface BoardRimConduitState {
  active: boolean;
  intensity: number;
  cometPhaseA: number;
  cometPhaseB: number;
  tailFraction: number;
  cornerPulse: number;
  isFeverReady: boolean;
  primaryColor: string;
  secondaryColor: string;
}

/**
 * Pure orbiting prismatic energy conduit along the game board bezel during
 * active cascades or charged Fever states.
 */
export function computeBoardRimConduitState(
  timeSecRaw: number,
  cascadeEnergyRaw: number,
  feverIntensityRaw: number,
): BoardRimConduitState {
  const timeSec = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const cascadeEnergy = Number.isFinite(cascadeEnergyRaw)
    ? Math.max(0, Math.min(1.25, cascadeEnergyRaw))
    : 0;
  const feverIntensity = Number.isFinite(feverIntensityRaw)
    ? Math.max(0, Math.min(1, feverIntensityRaw))
    : 0;

  const isFeverReady = feverIntensity >= 0.99;
  const feverActive = feverIntensity >= 0.45;
  const cascadeActive = cascadeEnergy > 0.06;

  if (!cascadeActive && !feverActive) {
    return {
      active: false,
      intensity: 0,
      cometPhaseA: 0,
      cometPhaseB: 0.5,
      tailFraction: 0,
      cornerPulse: 0,
      isFeverReady: false,
      primaryColor: '#fde047',
      secondaryColor: '#f472b6',
    };
  }

  const feverNorm = feverActive ? (feverIntensity - 0.45) / 0.55 : 0;
  const intensity = Math.min(
    1,
    Math.max(cascadeEnergy * 0.88, isFeverReady ? 0.96 : feverNorm * 0.68),
  );
  const speed = 0.24 + intensity * 0.34 + (isFeverReady ? 0.14 : 0);
  const cometPhaseA = (((timeSec * speed) % 1) + 1) % 1;
  const cometPhaseB = (cometPhaseA + 0.5) % 1;
  const tailFraction = 0.055 + intensity * 0.065;
  const cornerPulse =
    (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * (isFeverReady ? 7.5 : 4.8)))) *
    intensity;

  const primaryColor = isFeverReady
    ? '#fef08a'
    : cascadeEnergy > 0.55
      ? '#67e8f9'
      : '#fde047';
  const secondaryColor = isFeverReady
    ? '#f43f5e'
    : cascadeEnergy > 0.55
      ? '#e879f9'
      : '#fb923c';

  return {
    active: true,
    intensity,
    cometPhaseA,
    cometPhaseB,
    tailFraction,
    cornerPulse,
    isFeverReady,
    primaryColor,
    secondaryColor,
  };
}

/**
 * Samples a point (x, y) at normalized perimeter progress `u` in [0, 1)
 * moving clockwise around a rectangle starting from the top-left corner.
 */
export function sampleRectPerimeterPoint(
  uRaw: number,
  x: number,
  y: number,
  w: number,
  h: number,
): { x: number; y: number } {
  const safeW = Number.isFinite(w) && w > 0 ? w : 1;
  const safeH = Number.isFinite(h) && h > 0 ? h : 1;
  const safeX = Number.isFinite(x) ? x : 0;
  const safeY = Number.isFinite(y) ? y : 0;
  const u = Number.isFinite(uRaw) ? (((uRaw % 1) + 1) % 1) : 0;
  const perim = 2 * (safeW + safeH);
  let d = u * perim;
  if (d <= safeW) return { x: safeX + d, y: safeY };
  d -= safeW;
  if (d <= safeH) return { x: safeX + safeW, y: safeY + d };
  d -= safeH;
  if (d <= safeW) return { x: safeX + safeW - d, y: safeY + safeH };
  d -= safeW;
  return { x: safeX, y: safeY + safeH - d };
}

export interface WaveSurgeBurstSpec {
  wave: number;
  ringCount: number;
  starCount: number;
  crystalCount: number;
  ringRadiusMultiplier: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  traumaKick: number;
  flashAlpha: number;
  boardRippleStrength: number;
}

const WAVE_SURGE_PALETTES: Array<[string, string, string]> = [
  ['#38bdf8', '#a5f3fc', '#fde047'], // Wave 2: Frost Cyan
  ['#c084fc', '#f472b6', '#fef08a'], // Wave 3: Prism Violet
  ['#fb923c', '#facc15', '#ffffff'], // Wave 4: Solar Amber
  ['#f43f5e', '#e879f9', '#67e8f9'], // Wave 5: Hyper Magenta
  ['#34d399', '#fde047', '#ffffff'], // Wave 6+: Nova Emerald-Gold
];

/**
 * Computes scaled chromatic shockwave, particle, and physical board-ripple parameters
 * when the player advances to a new Endless Rush wave.
 */
export function computeWaveSurgeBurstSpec(waveRaw: number): WaveSurgeBurstSpec {
  const wave = Number.isFinite(waveRaw) ? Math.max(2, Math.floor(waveRaw)) : 2;
  const tier = Math.min(5, wave - 1);
  const [primaryColor, secondaryColor, accentColor] =
    WAVE_SURGE_PALETTES[Math.min(WAVE_SURGE_PALETTES.length - 1, tier - 1)];
  return {
    wave,
    ringCount: tier >= 3 ? 3 : 2,
    starCount: Math.min(24, 10 + tier * 3),
    crystalCount: Math.min(18, 8 + tier * 2),
    ringRadiusMultiplier: 2.35 + tier * 0.28,
    primaryColor,
    secondaryColor,
    accentColor,
    traumaKick: Math.min(0.45, 0.22 + tier * 0.045),
    flashAlpha: Math.min(0.32, 0.16 + tier * 0.03),
    boardRippleStrength: Math.min(1.15, 0.65 + tier * 0.1),
  };
}

export interface SpecialForgeOrbitState {
  active: boolean;
  orbitRadiusRatio: number;
  orbitAngle: number;
  sparkCount: number;
  ringAlpha: number;
  ringScale: number;
  primaryColor: string;
  secondaryColor: string;
}

/**
 * Pure orbiting crystalline halo around the exact cell where a previewed match
 * will forge a Special Candy (Striped, Wrapped, Fish, or Color Bomb).
 */
export function computeSpecialForgeOrbitState(
  timeSecRaw: number,
  spawnSpecial: SpecialType,
): SpecialForgeOrbitState {
  if (!spawnSpecial || spawnSpecial === 'none') {
    return {
      active: false,
      orbitRadiusRatio: 0,
      orbitAngle: 0,
      sparkCount: 0,
      ringAlpha: 0,
      ringScale: 1,
      primaryColor: '#fde047',
      secondaryColor: '#ffffff',
    };
  }
  const timeSec = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const isColorBomb = spawnSpecial === 'color-bomb';
  const isWrapped = spawnSpecial === 'wrapped';
  const isFish = spawnSpecial === 'fish';

  const speed = isColorBomb ? 4.4 : isWrapped ? 3.5 : 2.9;
  const pulse = 0.5 + 0.5 * Math.sin(timeSec * (isColorBomb ? 9.2 : 6.8));

  return {
    active: true,
    orbitRadiusRatio: (isColorBomb ? 0.54 : 0.48) + pulse * 0.05,
    orbitAngle: timeSec * speed,
    sparkCount: isColorBomb ? 4 : isWrapped ? 3 : 2,
    ringAlpha: (isColorBomb ? 0.88 : 0.72) + pulse * 0.12,
    ringScale: 0.94 + pulse * 0.12,
    primaryColor: isColorBomb
      ? '#f472b6'
      : isWrapped
        ? '#fb923c'
        : isFish
          ? '#38bdf8'
          : '#fde047',
    secondaryColor: isColorBomb ? '#67e8f9' : '#ffffff',
  };
}

export interface ShuffleVortexParticleSpec {
  offsetX: number;
  offsetY: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
  isStar: boolean;
}

const SHUFFLE_VORTEX_COLORS = ['#67e8f9', '#fde047', '#f472b6', '#c084fc', '#ffffff'] as const;

/**
 * Pure deterministic spiral vortex particle emitter for board shuffles
 * (both Shuffle booster and automatic deadlock shuffles).
 */
export function computeShuffleVortexParticles(
  countRaw: number,
  boardRadiusRaw: number,
): ShuffleVortexParticleSpec[] {
  const count = Number.isFinite(countRaw) ? Math.max(0, Math.min(48, Math.floor(countRaw))) : 0;
  const boardRadius = Number.isFinite(boardRadiusRaw) && boardRadiusRaw > 8 ? boardRadiusRaw : 140;
  const out: ShuffleVortexParticleSpec[] = [];
  for (let i = 0; i < count; i++) {
    const frac = count > 1 ? i / count : 0;
    const arm = i % 3;
    const angle = frac * Math.PI * 2 + arm * ((Math.PI * 2) / 3);
    const radialDist = boardRadius * (0.16 + 0.56 * ((i * 0.6180339887) % 1));
    const offsetX = Math.cos(angle) * radialDist;
    const offsetY = Math.sin(angle) * radialDist;
    // Tangential swirl + gentle outward expansion
    const tangentialSpeed = 120 + (radialDist / boardRadius) * 145;
    const radialSpeed = 48 + frac * 70;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    out.push({
      offsetX,
      offsetY,
      vx: -sinA * tangentialSpeed + cosA * radialSpeed,
      vy: cosA * tangentialSpeed + sinA * radialSpeed,
      size: 3.4 + (i % 4) * 0.85,
      life: 0.44 + (i % 5) * 0.055,
      color: SHUFFLE_VORTEX_COLORS[i % SHUFFLE_VORTEX_COLORS.length],
      isStar: i % 2 === 0,
    });
  }
  return out;
}

export interface BoosterLockChevronState {
  inwardOffsetRatio: number;
  chevronSizeRatio: number;
  glowAlpha: number;
  rotationPulse: number;
}

/**
 * Pure breathing animation for the 4 converging corner-lock chevrons
 * around the hovered target tile when a booster is armed.
 */
export function computeBoosterLockChevronState(timeSecRaw: number): BoosterLockChevronState {
  const timeSec = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const wave = 0.5 + 0.5 * Math.sin(timeSec * 8.4);
  return {
    inwardOffsetRatio: 0.46 - wave * 0.085,
    chevronSizeRatio: 0.145 + wave * 0.025,
    glowAlpha: 0.68 + wave * 0.3,
    rotationPulse: Math.sin(timeSec * 4.2) * 0.06,
  };
}

export interface FeverNovaRayParticle {
  angle: number;
  speed: number;
  size: number;
  life: number;
  color: string;
}

const FEVER_NOVA_RAY_COLORS = ['#fef08a', '#f472b6', '#38bdf8', '#ffffff'] as const;

/**
 * Pure symmetrical starburst ray emitters for Fever Overdrive activation.
 */
export function computeFeverNovaRaySpec(
  cellSizeRaw: number,
  rayCountRaw = 8,
): FeverNovaRayParticle[] {
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const rayCount = Number.isFinite(rayCountRaw)
    ? Math.max(4, Math.min(16, Math.floor(rayCountRaw)))
    : 8;
  const out: FeverNovaRayParticle[] = [];
  for (let i = 0; i < rayCount; i++) {
    const angle = (Math.PI * 2 * i) / rayCount;
    const isCardinal = i % 2 === 0;
    out.push({
      angle,
      speed: cellSize * (isCardinal ? 4.2 : 3.25),
      size: isCardinal ? 6.2 : 4.8,
      life: isCardinal ? 0.56 : 0.48,
      color: FEVER_NOVA_RAY_COLORS[i % FEVER_NOVA_RAY_COLORS.length],
    });
  }
  return out;
}

export interface SpawnPortalPulseState {
  glowAlpha: number;
  widthScale: number;
  beadAlpha: number;
  beadRadiusRatio: number;
}

/**
 * Pure living shimmer pulse for the top-edge candy spawn portals.
 * Flashes brighter with a crystalline rim bead whenever candies are actively falling in that column.
 */
export function computeSpawnPortalPulse(
  timeSecRaw: number,
  colIndexRaw: number,
  columnFalling = false,
): SpawnPortalPulseState {
  const timeSec = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const colIndex = Number.isFinite(colIndexRaw) ? colIndexRaw : 0;
  const wave = 0.5 + 0.5 * Math.sin(timeSec * 2.8 - colIndex * 0.65);
  if (columnFalling) {
    const activeWave = 0.5 + 0.5 * Math.sin(timeSec * 11.5 + colIndex * 0.9);
    return {
      glowAlpha: 0.68 + activeWave * 0.3,
      widthScale: 0.72 + activeWave * 0.14,
      beadAlpha: 0.72 + activeWave * 0.28,
      beadRadiusRatio: 0.085 + activeWave * 0.035,
    };
  }
  return {
    glowAlpha: 0.24 + wave * 0.26,
    widthScale: 0.58 + wave * 0.1,
    beadAlpha: wave > 0.72 ? (wave - 0.72) * 1.4 : 0,
    beadRadiusRatio: 0.055 + wave * 0.015,
  };
}

export interface LandingDustPuffParticle {
  offsetX: number;
  offsetY: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
}

/**
 * Computes symmetrical low-arcing sugar-crystal micro-puffs spraying from
 * a candy's bottom contact edge on heavy gravity touchdowns.
 */
export function computeLandingDustPuffSpec(
  impactNormRaw: number,
  cellSizeRaw: number,
): LandingDustPuffParticle[] {
  const impact = Number.isFinite(impactNormRaw) ? Math.max(0, Math.min(1, impactNormRaw)) : 0;
  if (impact < 0.45) return [];
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const pairs = impact >= 0.78 ? 2 : 1;
  const out: LandingDustPuffParticle[] = [];
  for (let p = 0; p < pairs; p++) {
    const speedScale = 1 + p * 0.48;
    const vxMag = cellSize * (0.95 + impact * 0.85) * speedScale;
    const vyMag = -cellSize * (0.35 + impact * 0.42 + p * 0.16);
    const size = (2.2 + impact * 1.5) * (1 - p * 0.18);
    const life = 0.24 + impact * 0.14 + p * 0.04;
    for (const dir of [-1, 1] as const) {
      out.push({
        offsetX: dir * cellSize * (0.14 + p * 0.08),
        offsetY: cellSize * 0.34,
        vx: dir * vxMag,
        vy: vyMag,
        size,
        life,
      });
    }
  }
  return out;
}

export interface HintBeaconState {
  rippleScale: number;
  rippleAlpha: number;
  trailChevronT: number;
  cornerStarScale: number;
  cornerStarAlpha: number;
}

/**
 * Computes a gentle expanding beacon ripple, trailing dual-chevron progress,
 * and twinkling corner stars for the idle move hint highlight.
 */
export function computeHintBeaconState(timeSecRaw: number): HintBeaconState {
  const timeSec = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const cycle = (((timeSec * 0.92) % 1) + 1) % 1;
  const rippleEase = 1 - Math.pow(1 - cycle, 2.2);
  const trailChevronT = (((timeSec * 1.35 + 0.72) % 1) + 1) % 1;
  const starWave = 0.5 + 0.5 * Math.sin(timeSec * 6.8);
  return {
    rippleScale: 0.88 + rippleEase * 0.54,
    rippleAlpha: (1 - cycle) * (1 - cycle) * 0.62,
    trailChevronT,
    cornerStarScale: 0.75 + starWave * 0.48,
    cornerStarAlpha: 0.42 + starWave * 0.52,
  };
}

export interface SpecialBirthCrownParticle {
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
  isStar: boolean;
}

/**
 * Computes signature directional / radial birth flourish particles matching
 * the forged Special Candy's identity (Striped axis streaks, Wrapped diamond
 * crown, Fish ascending bubbles, or Color Bomb prismatic nova).
 */
export function computeSpecialBirthCrownSpec(
  special: SpecialType,
  cellSizeRaw: number,
): SpecialBirthCrownParticle[] {
  if (!special || special === 'none' || special === 'drop-target' || special === 'mystery') {
    return [];
  }
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const out: SpecialBirthCrownParticle[] = [];

  if (special === 'striped-h' || special === 'striped-v') {
    const horiz = special === 'striped-h';
    for (const dir of [-1, 1] as const) {
      for (let tier = 0; tier < 3; tier++) {
        const spd = cellSize * (1.8 + tier * 0.95);
        out.push({
          vx: horiz ? dir * spd : (tier - 1) * 18,
          vy: horiz ? (tier - 1) * 18 : dir * spd,
          size: 4.6 - tier * 0.65,
          life: 0.36 + tier * 0.06,
          color: tier === 0 ? '#ffffff' : '#67e8f9',
          isStar: tier !== 1,
        });
      }
    }
    return out;
  }

  if (special === 'wrapped') {
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8 + Math.PI * 0.125;
      const spd = cellSize * (i % 2 === 0 ? 2.4 : 1.75);
      out.push({
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: i % 2 === 0 ? 5.0 : 3.8,
        life: 0.42,
        color: i % 2 === 0 ? '#fde047' : '#fb923c',
        isStar: i % 2 === 0,
      });
    }
    return out;
  }

  if (special === 'fish') {
    for (let i = 0; i < 6; i++) {
      const spread = (i / 5 - 0.5) * Math.PI * 0.85;
      const ang = -Math.PI * 0.5 + spread;
      const spd = cellSize * (1.55 + (i % 2) * 0.65);
      out.push({
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3.8 + (i % 3) * 0.7,
        life: 0.44,
        color: i % 2 === 0 ? '#67e8f9' : '#34d399',
        isStar: i % 2 === 0,
      });
    }
    return out;
  }

  // Color Bomb: 10-point prismatic nova crown
  const palette = ['#f472b6', '#38bdf8', '#fde047', '#34d399', '#c084fc'];
  for (let i = 0; i < 10; i++) {
    const ang = (Math.PI * 2 * i) / 10;
    const spd = cellSize * (i % 2 === 0 ? 3.1 : 2.15);
    out.push({
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: i % 2 === 0 ? 5.4 : 4.2,
      life: 0.5,
      color: palette[i % palette.length],
      isStar: true,
    });
  }
  return out;
}

export interface StarUnlockRayParticle {
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
  isStar: boolean;
}

export interface StarUnlockFanfareSpec {
  tier: 1 | 2 | 3;
  ringColors: string[];
  ringRadius: number;
  flashAlpha: number;
  flashColor: string;
  cameraZoomIntensity: number;
  particles: StarUnlockRayParticle[];
}

/**
 * Computes tiered golden/prismatic shockwaves and starburst ray particles
 * for mid-level 1★, 2★, and 3★ score threshold celebrations.
 */
export function computeStarUnlockFanfareSpec(
  starCountRaw: number,
  cellSizeRaw: number,
): StarUnlockFanfareSpec {
  const starNum = Number.isFinite(starCountRaw) ? Math.round(starCountRaw) : 1;
  const tier: 1 | 2 | 3 = starNum >= 3 ? 3 : starNum === 2 ? 2 : 1;
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const count = 12 + tier * 6;
  const palette =
    tier === 3
      ? ['#fef08a', '#facc15', '#f472b6', '#38bdf8', '#c084fc', '#ffffff']
      : tier === 2
        ? ['#fef08a', '#fbbf24', '#fb7185', '#ffffff']
        : ['#fef08a', '#facc15', '#ffffff'];

  const particles: StarUnlockRayParticle[] = [];
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count;
    const isOuter = i % 2 === 0;
    const spd = cellSize * ((isOuter ? 2.55 : 1.75) + tier * 0.35);
    particles.push({
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - cellSize * 0.55,
      size: (isOuter ? 5.2 : 3.6) + tier * 0.45,
      life: 0.46 + tier * 0.08 + (isOuter ? 0.08 : 0),
      color: palette[i % palette.length],
      isStar: isOuter || tier === 3,
    });
  }

  return {
    tier,
    ringColors:
      tier === 3
        ? ['#fde047', '#f472b6', '#38bdf8']
        : tier === 2
          ? ['#fde047', '#fb923c']
          : ['#fde047'],
    ringRadius: cellSize * (1.45 + tier * 0.32),
    flashAlpha: 0.1 + tier * 0.045,
    flashColor: tier === 3 ? '#fef08a' : '#fde047',
    cameraZoomIntensity: 0.5 + tier * 0.22,
    particles,
  };
}

export interface ObjectiveCompleteParticle {
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
  isStar: boolean;
}

/**
 * Computes celebratory emerald-and-gold radial burst particles when an
 * individual level objective reaches 100% completion.
 */
export function computeObjectiveCompleteBurstSpec(
  cellSizeRaw: number,
): ObjectiveCompleteParticle[] {
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const palette = ['#34d399', '#fde047', '#6ee7b7', '#ffffff'];
  const out: ObjectiveCompleteParticle[] = [];
  const count = 14;
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + Math.PI * 0.07;
    const spd = cellSize * (i % 2 === 0 ? 2.3 : 1.55);
    out.push({
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - cellSize * 0.45,
      size: i % 2 === 0 ? 4.8 : 3.4,
      life: 0.48 + (i % 3) * 0.06,
      color: palette[i % palette.length],
      isStar: i % 2 === 0,
    });
  }
  return out;
}

export interface ChocolateSpreadDroplet {
  offsetX: number;
  offsetY: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
}

/**
 * Computes rich cocoa-and-caramel swirl droplets radiating from a tile newly
 * overtaken by spreading chocolate so the living obstacle reads immediately.
 */
export function computeChocolateSpreadPulseSpec(
  cellSizeRaw: number,
): ChocolateSpreadDroplet[] {
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const palette = ['#78350f', '#92400e', '#d97706', '#451a03'];
  const out: ChocolateSpreadDroplet[] = [];
  const count = 10;
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count;
    const spd = cellSize * (1.15 + (i % 2) * 0.55);
    out.push({
      offsetX: Math.cos(ang) * cellSize * 0.16,
      offsetY: Math.sin(ang) * cellSize * 0.16,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - cellSize * 0.22,
      size: 3.1 + (i % 3) * 0.85,
      life: 0.34 + (i % 2) * 0.08,
      color: palette[i % palette.length],
    });
  }
  return out;
}

export interface BoardEntranceSparkle {
  colFrac: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
  isStar: boolean;
}

/**
 * Computes a gleaming crystalline sparkle curtain cascading gently along the
 * top rim of the board when a stage opens or resets.
 */
export function computeBoardEntranceSparkleSpec(
  colsRaw: number,
  cellSizeRaw: number,
): BoardEntranceSparkle[] {
  const cols = Number.isFinite(colsRaw) ? Math.max(3, Math.min(12, Math.round(colsRaw))) : 7;
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const palette = ['#fef08a', '#67e8f9', '#f9a8d4', '#ffffff'];
  const count = Math.min(18, cols * 2);
  const out: BoardEntranceSparkle[] = [];
  for (let i = 0; i < count; i++) {
    const colFrac = (i + 0.5) / count;
    const edgeArc = 1 - Math.abs(colFrac - 0.5) * 1.4;
    out.push({
      colFrac,
      vx: (colFrac - 0.5) * cellSize * 0.65,
      vy: cellSize * (0.75 + edgeArc * 0.65),
      size: i % 2 === 0 ? 4.4 : 3.1,
      life: 0.42 + (i % 3) * 0.08,
      color: palette[i % palette.length],
      isStar: i % 2 === 0,
    });
  }
  return out;
}

export interface FishHopSplashDroplet {
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
  isStar: boolean;
}

/**
 * Computes sparkling aqua-mint splash droplets bursting from a flying Jelly
 * Fish at its mid-air hop apex.
 */
export function computeFishHopSplashSpec(cellSizeRaw: number): FishHopSplashDroplet[] {
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const palette = ['#67e8f9', '#34d399', '#e0f2fe', '#fef08a'];
  const out: FishHopSplashDroplet[] = [];
  const count = 8;
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count;
    const spd = cellSize * (i % 2 === 0 ? 1.45 : 0.95);
    out.push({
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - cellSize * 0.25,
      size: i % 2 === 0 ? 4.0 : 2.9,
      life: 0.34 + (i % 2) * 0.07,
      color: palette[i % palette.length],
      isStar: i % 4 === 0,
    });
  }
  return out;
}

export interface DragonRescuePlumeParticle {
  offsetX: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
  isStar: boolean;
}

/**
 * Computes an ascending emerald-and-gold fountain plume rising from the bottom
 * exit portal whenever a Gummi Dragon / drop ingredient is rescued.
 */
export function computeDragonRescuePlumeSpec(
  cellSizeRaw: number,
): DragonRescuePlumeParticle[] {
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const palette = ['#34d399', '#fde047', '#6ee7b7', '#ffffff', '#38bdf8'];
  const out: DragonRescuePlumeParticle[] = [];
  const count = 14;
  for (let i = 0; i < count; i++) {
    const spread = (i / (count - 1) - 0.5) * 2; // -1..1
    out.push({
      offsetX: spread * cellSize * 0.26,
      vx: spread * cellSize * (1.25 + (i % 2) * 0.45),
      vy: -cellSize * (2.6 + (1 - Math.abs(spread)) * 1.65 + (i % 3) * 0.35),
      size: i % 2 === 0 ? 4.9 : 3.5,
      life: 0.48 + (i % 3) * 0.08,
      color: palette[i % palette.length],
      isStar: i % 2 === 0,
    });
  }
  return out;
}

export interface MagicWandNovaParticle {
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
  isStar: boolean;
}

/**
 * Computes a high-voltage violet-and-cyan star nova bursting from each tile
 * struck by the Magic Wand booster.
 */
export function computeMagicWandNovaSpec(cellSizeRaw: number): MagicWandNovaParticle[] {
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const palette = ['#c084fc', '#38bdf8', '#fef08a', '#f472b6', '#ffffff'];
  const out: MagicWandNovaParticle[] = [];
  const count = 12;
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count;
    const isLong = i % 2 === 0;
    const spd = cellSize * (isLong ? 2.55 : 1.6);
    out.push({
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - cellSize * 0.2,
      size: isLong ? 5.1 : 3.5,
      life: 0.4 + (isLong ? 0.1 : 0),
      color: palette[i % palette.length],
      isStar: isLong,
    });
  }
  return out;
}

export interface ComboFusionParticle {
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
  isStar: boolean;
}

export interface ComboFusionBurstSpec {
  primaryColor: string;
  secondaryColor: string;
  ringRadius: number;
  flashAlpha: number;
  cameraZoomIntensity: number;
  particles: ComboFusionParticle[];
}

/**
 * Computes signature dual-ring fusion shockwave and radial starburst rays
 * tailored to the exact pair of Special Candies being combined.
 */
export function computeComboFusionBurstSpec(
  comboKind: string,
  cellSizeRaw: number,
): ComboFusionBurstSpec {
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  let primaryColor = '#38bdf8';
  let secondaryColor = '#fef08a';
  let ringMult = 1.85;
  let count = 16;
  let flashAlpha = 0.16;
  let cameraZoomIntensity = 0.9;

  if (comboKind === 'color-color') {
    primaryColor = '#f472b6';
    secondaryColor = '#38bdf8';
    ringMult = 2.6;
    count = 24;
    flashAlpha = 0.28;
    cameraZoomIntensity = 1.35;
  } else if (comboKind.startsWith('color-')) {
    primaryColor = '#c084fc';
    secondaryColor = '#38bdf8';
    ringMult = 2.25;
    count = 20;
    flashAlpha = 0.22;
    cameraZoomIntensity = 1.15;
  } else if (comboKind === 'wrapped-wrapped') {
    primaryColor = '#fb923c';
    secondaryColor = '#fde047';
    ringMult = 2.3;
    count = 20;
    flashAlpha = 0.22;
    cameraZoomIntensity = 1.15;
  } else if (comboKind === 'striped-wrapped') {
    primaryColor = '#f472b6';
    secondaryColor = '#fde047';
    ringMult = 2.15;
    count = 18;
    flashAlpha = 0.2;
    cameraZoomIntensity = 1.08;
  } else if (comboKind.startsWith('fish-')) {
    primaryColor = '#34d399';
    secondaryColor = '#67e8f9';
    ringMult = 1.95;
    count = 16;
    flashAlpha = 0.16;
    cameraZoomIntensity = 0.92;
  }

  const palette = [primaryColor, secondaryColor, '#ffffff'];
  const particles: ComboFusionParticle[] = [];
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count;
    const isOuter = i % 2 === 0;
    const spd = cellSize * (isOuter ? 2.85 : 1.85);
    particles.push({
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: isOuter ? 5.2 : 3.6,
      life: 0.44 + (isOuter ? 0.1 : 0),
      color: palette[i % palette.length],
      isStar: isOuter,
    });
  }

  return {
    primaryColor,
    secondaryColor,
    ringRadius: cellSize * ringMult,
    flashAlpha,
    cameraZoomIntensity,
    particles,
  };
}

export interface LaserEdgeSpark {
  endSign: -1 | 1;
  vx: number;
  vy: number;
  size: number;
  life: number;
}

/**
 * Computes rebound rim sparks spraying inward from both board edges when a
 * Striped Candy laser slices cleanly across a row or column.
 */
export function computeLaserEdgeImpactSpec(
  isHorizontal: boolean,
  cellSizeRaw: number,
): LaserEdgeSpark[] {
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const out: LaserEdgeSpark[] = [];
  for (const endSign of [-1, 1] as const) {
    for (let i = 0; i < 3; i++) {
      const fan = (i - 1) * 0.55;
      const inward = -endSign * cellSize * (1.35 + (i === 1 ? 0.65 : 0));
      const lateral = fan * cellSize * 1.4;
      out.push({
        endSign,
        vx: isHorizontal ? inward : lateral,
        vy: isHorizontal ? lateral : inward,
        size: i === 1 ? 4.4 : 3.1,
        life: 0.28 + (i === 1 ? 0.08 : 0),
      });
    }
  }
  return out;
}

export const SUGAR_CRUSH_POINTS_PER_MOVE = 250;

export interface SugarCrushStepSpec {
  stepBonus: number;
  ringRadius: number;
  sparkCount: number;
  starCount: number;
  accentColor: string;
}

/**
 * Computes per-step bonus points and celebratory burst parameters for the
 * post-win Sugar Crush leftover-moves cascade.
 */
export function computeSugarCrushStepSpec(
  stepIndexRaw: number,
  totalStepsRaw: number,
  movesStartRaw: number,
  cellSizeRaw: number,
): SugarCrushStepSpec {
  const totalSteps =
    Number.isFinite(totalStepsRaw) && totalStepsRaw > 0 ? Math.floor(totalStepsRaw) : 1;
  const stepIndex = Number.isFinite(stepIndexRaw)
    ? Math.max(0, Math.min(totalSteps - 1, Math.floor(stepIndexRaw)))
    : 0;
  const movesStart =
    Number.isFinite(movesStartRaw) && movesStartRaw > 0 ? Math.floor(movesStartRaw) : 1;
  const cellSize = Number.isFinite(cellSizeRaw) && cellSizeRaw > 8 ? cellSizeRaw : 56;
  const totalBonus = movesStart * SUGAR_CRUSH_POINTS_PER_MOVE;
  const baseStep = Math.floor(totalBonus / totalSteps);
  const stepBonus =
    stepIndex === totalSteps - 1 ? totalBonus - baseStep * (totalSteps - 1) : baseStep;
  const palette = ['#fde047', '#f472b6', '#38bdf8', '#34d399', '#c084fc', '#fb923c'];
  const u = totalSteps > 1 ? stepIndex / (totalSteps - 1) : 1;
  return {
    stepBonus,
    ringRadius: cellSize * (1.25 + u * 0.65),
    sparkCount: 10 + Math.round(u * 8),
    starCount: 6 + Math.round(u * 4),
    accentColor: palette[stepIndex % palette.length],
  };
}

export interface SwapPreviewHaloState {
  active: boolean;
  fillAlpha: number;
  strokeAlpha: number;
  endpointRingRadiusRatio: number;
  endpointRingAlpha: number;
  cornerGlintScale: number;
  primaryColor: string;
  secondaryColor: string;
}

/**
 * Computes deterministic breathing glow, endpoint halo, and corner glint
 * metrics for live swap previews (3-match, special forge, or special-special combo).
 */
export function computeSwapPreviewHaloState(
  timeRaw: number,
  isCombo: boolean,
  hasSpecialForge: boolean,
  matchCountRaw: number,
): SwapPreviewHaloState {
  const time = Number.isFinite(timeRaw) ? timeRaw : 0;
  const matchCount = Number.isFinite(matchCountRaw) ? Math.max(0, Math.floor(matchCountRaw)) : 0;
  const active = isCombo || matchCount >= 3;
  if (!active) {
    return {
      active: false,
      fillAlpha: 0,
      strokeAlpha: 0,
      endpointRingRadiusRatio: 0,
      endpointRingAlpha: 0,
      cornerGlintScale: 0,
      primaryColor: '#67e8f9',
      secondaryColor: '#e0f2fe',
    };
  }
  const pulse = 0.5 + 0.5 * Math.sin(time * (isCombo ? 11.2 : hasSpecialForge ? 9.8 : 8.6));
  const secondaryPulse = 0.5 + 0.5 * Math.cos(time * 7.4);

  if (isCombo) {
    return {
      active: true,
      fillAlpha: 0.2 + pulse * 0.12,
      strokeAlpha: 0.8 + pulse * 0.2,
      endpointRingRadiusRatio: 0.42 + pulse * 0.14,
      endpointRingAlpha: 0.56 + secondaryPulse * 0.34,
      cornerGlintScale: 0.92 + pulse * 0.34,
      primaryColor: '#fde047',
      secondaryColor: '#f472b6',
    };
  }

  if (hasSpecialForge) {
    return {
      active: true,
      fillAlpha: 0.15 + pulse * 0.11,
      strokeAlpha: 0.74 + pulse * 0.24,
      endpointRingRadiusRatio: 0.38 + pulse * 0.1,
      endpointRingAlpha: 0.44 + secondaryPulse * 0.28,
      cornerGlintScale: 0.82 + pulse * 0.28,
      primaryColor: '#facc15',
      secondaryColor: '#fef08a',
    };
  }

  return {
    active: true,
    fillAlpha: 0.12 + pulse * 0.08,
    strokeAlpha: 0.6 + pulse * 0.28,
    endpointRingRadiusRatio: 0.34 + pulse * 0.07,
    endpointRingAlpha: 0.3 + secondaryPulse * 0.2,
    cornerGlintScale: 0.68 + pulse * 0.22,
    primaryColor: '#67e8f9',
    secondaryColor: '#cffafe',
  };
}

export interface SelectedSpecialComboBeaconState {
  active: boolean;
  ringRadiusRatio: number;
  ringAlpha: number;
  linkAlpha: number;
  glintScale: number;
  primaryColor: string;
  secondaryColor: string;
}

/**
 * Pure pulsing beacon state for highlighting adjacent Special-Combo-ready neighbors
 * when the player taps/selects a Special candy on the board.
 */
export function computeSelectedSpecialComboBeacon(
  timeSeconds: number,
  partnerCount: number,
): SelectedSpecialComboBeaconState {
  const safeCount = Number.isFinite(partnerCount) ? Math.max(0, Math.floor(partnerCount)) : 0;
  if (safeCount <= 0) {
    return {
      active: false,
      ringRadiusRatio: 0,
      ringAlpha: 0,
      linkAlpha: 0,
      glintScale: 0,
      primaryColor: '#fde047',
      secondaryColor: '#f472b6',
    };
  }
  const t = Number.isFinite(timeSeconds) ? timeSeconds : 0;
  const pulse = 0.5 + 0.5 * Math.sin(t * 9.4);
  const boost = Math.min(1, 0.85 + safeCount * 0.08);
  return {
    active: true,
    ringRadiusRatio: 0.39 + pulse * 0.09,
    ringAlpha: (0.46 + pulse * 0.34) * boost,
    linkAlpha: (0.34 + pulse * 0.28) * boost,
    glintScale: 0.78 + pulse * 0.28,
    primaryColor: '#fde047',
    secondaryColor: '#f472b6',
  };
}

/**
 * Picks a deterministic default tactical aim cell when a targeted booster is armed
 * and the player has not yet hovered over the board (e.g., right after clicking a dock
 * booster button, pressing keys 1-3, or playing on a touchscreen).
 * - For `hammer`, prioritizes active obstacle tiles closest to board center.
 * - For `colorBomb` / `stripeBrush`, prefers a hinted regular candy or center-most active candy.
 */
export function findDefaultBoosterAimCell(
  grid: ReadonlyArray<ReadonlyArray<GridCell>>,
  armedBooster: BoosterId | null,
  hint?: { from: GridPos; to: GridPos } | null,
): GridPos | null {
  if (
    !armedBooster ||
    (armedBooster !== 'hammer' &&
      armedBooster !== 'colorBomb' &&
      armedBooster !== 'stripeBrush' &&
      armedBooster !== 'magicWand')
  ) {
    return null;
  }
  const rows = grid.length;
  const cols = rows > 0 ? grid[0].length : 0;
  if (rows === 0 || cols === 0) return null;

  const centerR = (rows - 1) * 0.5;
  const centerC = (cols - 1) * 0.5;
  const distScore = (r: number, c: number) => Math.hypot(r - centerR, c - centerC);

  if (armedBooster === 'hammer') {
    let bestObstacle: GridPos | null = null;
    let bestObstacleDist = Infinity;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const cell = grid[r][c];
        if (!cell?.active) continue;
        const obs = cell.obstacle;
        const hasObs =
          obs != null &&
          Object.values(obs).some((v) => typeof v === 'number' && v > 0);
        if (hasObs) {
          const d = distScore(r, c);
          if (d < bestObstacleDist) {
            bestObstacleDist = d;
            bestObstacle = { row: r, col: c };
          }
        }
      }
    }
    if (bestObstacle) return bestObstacle;
  }

  if (hint?.from) {
    const hCell = grid[hint.from.row]?.[hint.from.col];
    if (hCell?.active && hCell.candy && hCell.candy.special !== 'drop-target') {
      return { row: hint.from.row, col: hint.from.col };
    }
  }

  let bestCandy: GridPos | null = null;
  let bestCandyDist = Infinity;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const cell = grid[r][c];
      if (!cell?.active || !cell.candy) continue;
      if (armedBooster !== 'hammer' && cell.candy.special === 'drop-target') continue;
      const d = distScore(r, c);
      if (d < bestCandyDist) {
        bestCandyDist = d;
        bestCandy = { row: r, col: c };
      }
    }
  }
  return bestCandy;
}

export interface BoardCrystalSheenState {
  active: boolean;
  progress: number;
  alpha: number;
}

/**
 * Periodic diagonal crystal specular glass sweep gliding across active board tiles.
 * Sweeps gently for ~1.15s out of every 5.2s cycle so the board feels like polished jewel glass
 * without distracting from candy matching.
 */
export function computeBoardCrystalSheenState(time: number): BoardCrystalSheenState {
  const safeTime = Number.isFinite(time) ? Math.max(0, time) : 0;
  const cycle = 5.2;
  const sweepDuration = 1.15;
  const phase = safeTime % cycle;
  if (phase >= sweepDuration) {
    return { active: false, progress: 0, alpha: 0 };
  }
  const u = phase / sweepDuration;
  const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const alpha = Math.sin(u * Math.PI) * 0.135;
  return {
    active: alpha > 0.004,
    progress: eased,
    alpha,
  };
}

export interface AmbientStageMoteState {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkle: number;
  colorIndex: number;
}

/**
 * Deterministic floating prism firefly mote drifting gently upward across the arena backdrop.
 * Zero randomness or allocations per frame; brightens subtly during high cascade/fever moments.
 */
export function computeAmbientStageMote(
  time: number,
  index: number,
  total: number,
  width: number,
  height: number,
  energyBoost = 0,
): AmbientStageMoteState {
  const safeTime = Number.isFinite(time) ? Math.max(0, time) : 0;
  const safeIndex = Number.isFinite(index) ? Math.max(0, Math.floor(index)) : 0;
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.floor(total) : 1;
  const safeW = Number.isFinite(width) && width > 0 ? width : 1;
  const safeH = Number.isFinite(height) && height > 0 ? height : 1;
  const safeBoost = Number.isFinite(energyBoost) ? Math.max(0, Math.min(1, energyBoost)) : 0;

  const seed = safeIndex * 61.37 + 17.9;
  const laneFrac = ((safeIndex + 0.5) / safeTotal + ((seed * 0.173) % 0.14) - 0.07 + 1) % 1;
  const speed = 13 + (safeIndex % 5) * 4.2 + safeBoost * 7;
  const spanH = safeH + 64;
  const travel = (safeTime * speed + seed * 14.3) % spanH;
  const y = safeH + 32 - travel;
  const swayAmp = Math.min(34, safeW * 0.032) * (0.65 + (safeIndex % 3) * 0.22);
  const x = Math.max(
    8,
    Math.min(safeW - 8, laneFrac * safeW + Math.sin(safeTime * (0.62 + (safeIndex % 4) * 0.19) + seed) * swayAmp),
  );
  const twinkleWave = 0.5 + 0.5 * Math.sin(safeTime * (2.4 + (safeIndex % 3) * 0.85) + seed * 1.7);
  const twinkle = 0.24 + 0.76 * twinkleWave * twinkleWave;
  const radius = (2.8 + (safeIndex % 3) * 1.35) * (0.8 + 0.34 * twinkle + safeBoost * 0.18);
  const alpha = Math.min(0.95, (0.28 + 0.54 * twinkle) * (1 + safeBoost * 0.28));

  return {
    x,
    y,
    radius,
    alpha,
    twinkle,
    colorIndex: safeIndex % 4,
  };
}

export interface BlastSpeedLine {
  angle: number;
  innerRatio: number;
  outerRatio: number;
  widthScale: number;
  alpha: number;
}

/**
 * Deterministic radial kinetic impact speed-lines expanding outward during the early punch phase
 * of explosive blasts (Wrapped bombs, UFO blasts, Color Bomb novas, and match pop snaps).
 */
export function computeBlastSpeedLines(u: number, seed: number, count = 10): BlastSpeedLine[] {
  const safeU = Number.isFinite(u) ? u : 1;
  if (safeU <= 0.005 || safeU >= 0.56) return [];
  const safeCount = Number.isFinite(count) ? Math.max(4, Math.min(20, Math.floor(count))) : 10;
  const safeSeed = Number.isFinite(seed) ? seed : 0;

  const p = safeU / 0.56;
  const easeOut = 1 - Math.pow(1 - p, 2.4);
  const envelope = p < 0.18 ? p / 0.18 : Math.max(0, 1 - Math.pow((p - 0.18) / 0.82, 1.35));
  const lines: BlastSpeedLine[] = [];

  for (let i = 0; i < safeCount; i++) {
    const hash = Math.sin(safeSeed * 12.9898 + i * 78.233) * 43758.5453;
    const frac = hash - Math.floor(hash);
    const jitter = (frac - 0.5) * ((Math.PI * 2) / safeCount) * 0.42;
    const angle = (Math.PI * 2 * i) / safeCount + safeSeed * 0.37 + jitter;
    const isMajor = i % 2 === 0;
    const reach = isMajor ? 1.05 + frac * 0.22 : 0.74 + frac * 0.2;
    const innerRatio = 0.18 + easeOut * 0.52 * reach;
    const outerRatio = innerRatio + (0.28 + (1 - p) * 0.34) * reach;
    lines.push({
      angle,
      innerRatio,
      outerRatio,
      widthScale: (isMajor ? 1.12 : 0.76) * (0.55 + 0.45 * (1 - p)),
      alpha: Math.max(0, Math.min(1, envelope * (isMajor ? 0.94 : 0.7))),
    });
  }
  return lines;
}

export interface CascadeEnergyVisuals {
  active: boolean;
  rimAlpha: number;
  cornerStarScale: number;
  cornerStarAlpha: number;
  sweepPhase: number;
}

/**
 * Always-visible (even when post-processing is off) board perimeter radiance and corner prism
 * flare parameters driven smoothly by live cascade chain energy and Fever meter intensity.
 */
export function computeCascadeEnergyVisuals(
  cascadeEnergy: number,
  feverIntensity: number,
  time: number,
): CascadeEnergyVisuals {
  const safeCascade = Number.isFinite(cascadeEnergy) ? Math.max(0, Math.min(1, cascadeEnergy)) : 0;
  const safeFever = Number.isFinite(feverIntensity) ? Math.max(0, Math.min(1, feverIntensity)) : 0;
  const safeTime = Number.isFinite(time) ? Math.max(0, time) : 0;

  const feverDrive = Math.max(0, (safeFever - 0.45) / 0.55);
  const intensity = Math.max(safeCascade, feverDrive * 0.85);
  if (intensity <= 0.12) {
    return {
      active: false,
      rimAlpha: 0,
      cornerStarScale: 0,
      cornerStarAlpha: 0,
      sweepPhase: 0,
    };
  }

  const pulse = 0.78 + 0.22 * Math.sin(safeTime * 6.4);
  const norm = Math.min(1, (intensity - 0.12) / 0.88);
  return {
    active: true,
    rimAlpha: Math.min(0.88, (0.24 + 0.58 * norm) * pulse),
    cornerStarScale: 0.62 + 0.68 * norm * (0.85 + 0.15 * Math.sin(safeTime * 8.2)),
    cornerStarAlpha: Math.min(0.95, (0.32 + 0.62 * norm) * pulse),
    // Keep the sweep continuous even late in a run as energy decays.
    sweepPhase: (safeTime * 1.15) % 1,
  };
}

export interface CandyPrismGlintState {
  active: boolean;
  alpha: number;
  scale: number;
  rotation: number;
  offsetXRatio: number;
  offsetYRatio: number;
}

/**
 * Sparse, periodic jewel specular twinkle catching the upper-left glossy shoulder of resting candies
 * so the board shimmers like lacquered glass without visual clutter (~12% active at any instant).
 */
export function computeCandyPrismGlintState(
  time: number,
  row: number,
  col: number,
  pulsePhase = 0,
): CandyPrismGlintState {
  const safeTime = Number.isFinite(time) ? Math.max(0, time) : 0;
  const safeR = Number.isFinite(row) ? row : 0;
  const safeC = Number.isFinite(col) ? col : 0;
  const safePulse = Number.isFinite(pulsePhase) ? pulsePhase : 0;

  const period = 4.6 + ((Math.abs(safeR * 7 + safeC * 13) % 5) * 0.42);
  const offset = ((Math.abs(safeR * 1.91 + safeC * 2.73 + safePulse * 0.61) * 1.7) % period);
  const localT = (safeTime + offset) % period;
  const flashDuration = 0.58;
  if (localT >= flashDuration) {
    return { active: false, alpha: 0, scale: 0, rotation: 0, offsetXRatio: -0.18, offsetYRatio: -0.18 };
  }

  const u = localT / flashDuration;
  const env = Math.sin(u * Math.PI);
  const sharp = env * env;
  return {
    active: sharp > 0.04,
    alpha: Math.min(0.92, sharp * 0.88),
    scale: 0.55 + sharp * 0.65,
    rotation: u * 1.25 + (safeR + safeC) * 0.35,
    offsetXRatio: -0.17 + ((safeC % 2) * 0.04),
    offsetYRatio: -0.19 + ((safeR % 2) * 0.03),
  };
}

export interface LaserShockChevron {
  progress: number;
  alpha: number;
  wingScale: number;
}

/**
 * Twin supersonic Mach shock-chevrons trailing behind extending Striped Candy plasma beams
 * for unmistakably crisp high-velocity line clears.
 */
export function computeLaserShockChevronState(
  flightU: number,
  sustainU: number,
  count = 2,
): LaserShockChevron[] {
  const safeFlight = Number.isFinite(flightU) ? Math.max(0, Math.min(1, flightU)) : 1;
  const safeSustain = Number.isFinite(sustainU) ? Math.max(0, Math.min(1, sustainU)) : 1;
  if (safeSustain >= 0.42 || safeFlight <= 0.08) return [];
  const safeCount = Number.isFinite(count) ? Math.max(1, Math.min(4, Math.floor(count))) : 2;

  const sustainFade = safeFlight < 1 ? 1 : Math.max(0, 1 - safeSustain / 0.42);
  const chevrons: LaserShockChevron[] = [];
  for (let i = 0; i < safeCount; i++) {
    const lag = 0.14 + i * 0.24;
    const progress = safeFlight < 1 ? Math.max(0.08, safeFlight - lag * safeFlight) : Math.min(0.96, 0.72 + safeSustain * 0.65 - i * 0.22);
    if (progress <= 0.06 || progress >= 0.98) continue;
    const alpha = Math.max(0, Math.min(1, sustainFade * (1 - i * 0.26) * 0.88));
    chevrons.push({
      progress,
      alpha,
      wingScale: (0.28 + i * 0.07) * (0.85 + 0.25 * sustainFade),
    });
  }
  return chevrons;
}

export interface FlyerStardustMote {
  flutterX: number;
  flutterY: number;
  scale: number;
  alpha: number;
  rotation: number;
}

/**
 * Deterministic glittering fairy-dust starlet trailing flying HUD objectives with organic
 * sinusoidal flutter, twinkle pulse, and smooth tail taper.
 */
export function computeFlyerStardustMote(
  time: number,
  index: number,
  count: number,
  trailAlpha: number,
  seed = 0,
): FlyerStardustMote {
  const safeTime = Number.isFinite(time) ? Math.max(0, time) : 0;
  const safeIdx = Number.isFinite(index) ? Math.max(0, Math.floor(index)) : 0;
  const safeCount = Number.isFinite(count) && count > 0 ? Math.floor(count) : 1;
  const safeTrail = Number.isFinite(trailAlpha) ? Math.max(0, Math.min(1, trailAlpha)) : 0;
  const safeSeed = Number.isFinite(seed) ? seed : 0;

  const tailFrac = safeIdx / Math.max(1, safeCount);
  const phase = safeTime * 11.5 + safeIdx * 2.25 + safeSeed * 0.13;
  const flutterAmp = 2.8 + safeIdx * 1.45;
  const twinkle = 0.74 + 0.26 * Math.sin(safeTime * 16.5 + safeIdx * 1.9 + safeSeed);
  return {
    flutterX: Math.sin(phase) * flutterAmp,
    flutterY: Math.cos(phase * 0.82) * flutterAmp * 0.65,
    scale: Math.max(0.35, (1.06 - tailFrac * 0.52) * (0.84 + 0.22 * twinkle)),
    alpha: Math.max(0, Math.min(1, safeTrail * (0.94 - tailFrac * 0.45) * twinkle)),
    rotation: safeTime * 5.2 + safeIdx * 1.37,
  };
}

export interface SpecialForgeConvergenceRay {
  angle: number;
  outerRatio: number;
  innerRatio: number;
  alpha: number;
}

export interface SpecialForgeConvergenceState {
  active: boolean;
  crossAlpha: number;
  crossScale: number;
  rays: SpecialForgeConvergenceRay[];
}

/**
 * Inward-rushing golden convergence suction rays and diamond cross-flare pulling energy into
 * a newly forged 4-match, L/T, or 5-match Special Candy.
 */
export function computeSpecialForgeConvergenceState(
  u: number,
  rayCount = 6,
): SpecialForgeConvergenceState {
  const safeU = Number.isFinite(u) ? u : 1;
  if (safeU <= 0.01 || safeU >= 0.88) {
    return { active: false, crossAlpha: 0, crossScale: 0, rays: [] };
  }
  const safeCount = Number.isFinite(rayCount) ? Math.max(4, Math.min(12, Math.floor(rayCount))) : 6;
  const norm = safeU / 0.88;
  const pullEase = 1 - Math.pow(1 - norm, 2.1);
  const envelope = norm < 0.2 ? norm / 0.2 : Math.max(0, 1 - Math.pow((norm - 0.2) / 0.8, 1.3));
  const rays: SpecialForgeConvergenceRay[] = [];
  for (let i = 0; i < safeCount; i++) {
    const angle = (Math.PI * 2 * i) / safeCount + norm * 0.65;
    const outerRatio = Math.max(0.18, 1.08 - pullEase * 0.72);
    const innerRatio = Math.max(0.08, outerRatio - (0.34 - pullEase * 0.16));
    rays.push({
      angle,
      outerRatio,
      innerRatio,
      alpha: Math.max(0, Math.min(1, envelope * (i % 2 === 0 ? 0.92 : 0.72))),
    });
  }
  const crossPeak = Math.sin(Math.min(1, norm * 1.15) * Math.PI);
  return {
    active: true,
    crossAlpha: Math.max(0, Math.min(1, crossPeak * 0.94)),
    crossScale: 0.45 + crossPeak * 0.82,
    rays,
  };
}

/**
 * Zero-allocation deterministic numeric hash of a board's active-cell layout.
 * Used to validate static offscreen board layer caches in O(rows * cols) without building strings.
 */
export function computeBoardActiveMaskHash(
  grid: ReadonlyArray<ReadonlyArray<{ active: boolean }>>,
): number {
  let h = 2166136261 >>> 0;
  const rows = grid.length;
  h = Math.imul(h ^ rows, 16777619) >>> 0;
  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    const cols = row.length;
    h = Math.imul(h ^ cols, 16777619) >>> 0;
    let rowBits = 0;
    for (let c = 0; c < cols; c++) {
      if (row[c]?.active) {
        rowBits |= 1 << (c & 31);
      }
    }
    h = Math.imul(h ^ rowBits, 16777619) >>> 0;
  }
  return h;
}

/**
 * Computes optional setTimeout delay (ms) before scheduling the next animation frame.
 * Returns 0 when the loop should call requestAnimationFrame directly for silky 60fps pacing.
 */
export function computeAdaptiveFrameDelayMs(
  frameMs: number,
  targetFps: number,
  isResting: boolean,
): number {
  const safeFrameMs = Number.isFinite(frameMs) ? Math.max(0, frameMs) : 0;
  const safeTargetFps = Number.isFinite(targetFps) && targetFps > 0 ? targetFps : 60;
  if (isResting) {
    return Math.max(60, Math.min(120, Math.round(safeFrameMs * 1.5)));
  }
  if (safeTargetFps <= 30) {
    return Math.max(4, Math.round(33.3 - safeFrameMs));
  }
  if (safeFrameMs > 48) {
    return 16;
  }
  return 0;
}

/** Global 0.4x scale multiplier applied to particle & practice-sparkle effect sizes. */
export const PARTICLE_SIZE_MULTIPLIER = 0.4;

/** Global 0.25x count multiplier applied to particle & practice-sparkle effect counts. */
export const PARTICLE_COUNT_MULTIPLIER = 0.25;

/**
 * Scales a particle or ambient mote radius/size by PARTICLE_SIZE_MULTIPLIER (0.4x).
 * NaN-safe and non-negative.
 */
export function computeScaledParticleSize(size: number): number {
  const safe = Number.isFinite(size) ? Math.max(0, size) : 0;
  return safe * PARTICLE_SIZE_MULTIPLIER;
}

/**
 * Returns the spawn stride for pooled particles (even strides keep left/right paired
 * symmetry and material variety intact: full 1-of-2, reduced 1-of-4, off 0).
 */
export function computeParticleSpawnStride(
  particleLevel: 'full' | 'reduced' | 'off',
): number {
  if (particleLevel === 'off') return 0;
  return particleLevel === 'reduced' ? 4 : 2;
}

/**
 * Scales a discrete particle/ambient/practice effect count by PARTICLE_COUNT_MULTIPLIER (0.25x).
 */
export function computeScaledEffectCount(baseCount: number, minCount = 1): number {
  const safeBase = Number.isFinite(baseCount) ? Math.max(0, baseCount) : 0;
  if (safeBase <= 0) return 0;
  const safeMin = Number.isFinite(minCount) ? Math.max(0, Math.floor(minCount)) : 0;
  return Math.max(safeMin, Math.round(safeBase * PARTICLE_COUNT_MULTIPLIER));
}

export type PracticeSpellRole = 'source' | 'target' | 'pattern' | 'tap';

export interface PracticeMagicSpellState {
  outerSigilAngle: number;
  innerSigilAngle: number;
  runeCount: number;
  starPoints: number;
  sigilRadiusRatio: number;
  sigilAlpha: number;
  runePulse: number;
  leylinePhase: number;
  manaFlare: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export interface PracticeSpellHelixSample {
  strandAOffsetPx: number;
  strandBOffsetPx: number;
  sparkleIntensity: number;
}

/**
 * Pure deterministic arcane magic-spell circle kinematics for interactive practice highlights.
 * Drives counter-rotating sacred-geometry hexagrams, pulsing celestial runes, and enchanted
 * spell-portal breath while keeping centered candy artwork unobstructed.
 */
export function computePracticeMagicSpellState(
  timeSecRaw: number,
  cellIndexRaw: number,
  landingFlareRaw: number,
  role: PracticeSpellRole,
): PracticeMagicSpellState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const idx = Number.isFinite(cellIndexRaw) ? Math.abs(Math.trunc(cellIndexRaw)) : 0;
  const flare = Number.isFinite(landingFlareRaw) ? Math.max(0, Math.min(1, landingFlareRaw)) : 0;

  const isPrimary = role === 'source' || role === 'target' || role === 'tap';
  const breath = 0.5 + 0.5 * Math.sin(t * 3.6 + idx * 0.9);
  const runePulse = 0.5 + 0.5 * Math.sin(t * 6.4 + idx * 1.3);
  const leylinePhase = ((t * 1.45 + idx * 0.23) % 1 + 1) % 1;
  const manaFlare = Math.min(1, flare * 0.85 + breath * 0.22);

  let primaryColor = '#c084fc';
  let secondaryColor = '#fde047';
  let accentColor = '#38bdf8';

  if (role === 'source') {
    primaryColor = '#e879f9';
    secondaryColor = '#fde047';
    accentColor = '#c084fc';
  } else if (role === 'target') {
    primaryColor = '#38bdf8';
    secondaryColor = '#fde047';
    accentColor = '#a5f3fc';
  } else if (role === 'tap') {
    primaryColor = '#fde047';
    secondaryColor = '#c084fc';
    accentColor = '#38bdf8';
  }

  return {
    outerSigilAngle: t * (isPrimary ? 0.78 : 0.48) + idx * 0.45,
    innerSigilAngle: -t * (isPrimary ? 1.15 : 0.72) + idx * 0.62,
    runeCount: isPrimary ? 8 : 6,
    starPoints: isPrimary ? 6 : 4,
    sigilRadiusRatio: (isPrimary ? 0.475 : 0.435) + breath * 0.022 + flare * 0.028,
    sigilAlpha: Math.min(0.96, (isPrimary ? 0.74 : 0.52) + breath * 0.14 + flare * 0.2),
    runePulse,
    leylinePhase,
    manaFlare,
    primaryColor,
    secondaryColor,
    accentColor,
  };
}

/**
 * Evaluates intertwining double-helix mana ribbon offsets along a guided spell-cast arc
 * (u in [0, 1]), pinching smoothly into zero at the source and destination spell portals.
 */
export function computePracticeSpellHelixOffset(
  uRaw: number,
  timeSecRaw: number,
  cellSizeRaw: number,
): PracticeSpellHelixSample {
  const u = Number.isFinite(uRaw) ? Math.max(0, Math.min(1, uRaw)) : 0;
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const safeCell = Math.max(20, Number.isFinite(cellSizeRaw) ? cellSizeRaw : 56);

  const envelope = u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI);
  const amplitude = safeCell * 0.135 * envelope;
  const twistPhase = u * Math.PI * 3.0 - t * 6.2;
  const rawA = Math.sin(twistPhase) * amplitude;
  const strandAOffsetPx = rawA === 0 ? 0 : rawA;
  const strandBOffsetPx = strandAOffsetPx === 0 ? 0 : -strandAOffsetPx;

  return {
    strandAOffsetPx,
    strandBOffsetPx,
    sparkleIntensity: Math.max(0, Math.min(1, envelope * (0.55 + 0.45 * Math.cos(twistPhase * 2)))),
  };
}

export interface PracticeHelixNode {
  u: number;
  intensity: number;
  scale: number;
}

export interface PracticeSpellResonanceState {
  sourcePlasmaAlpha: number;
  sourcePlasmaAge: number;
  targetPlasmaAlpha: number;
  targetPlasmaAge: number;
  lockOnAlpha: number;
  lockOnRadiusScale: number;
  lockOnSpinAngle: number;
  helixNodes: PracticeHelixNode[];
}

/**
 * Pure deterministic practice spell-resonance kinematics synchronized with the 4-stage
 * guided swipe loop, magnetic drag alignment, and off-target practice nudges.
 * Computes plasma charge/release wave envelopes and luminous crossover nodes along
 * the intertwining double-helix swap bridge.
 */
export function computePracticeSpellResonanceState(
  timeSecRaw: number,
  glideURaw: number,
  pressRingRaw: number,
  releaseRingRaw: number,
  aligned: boolean,
  nudgeIntensityRaw = 0,
): PracticeSpellResonanceState {
  const t = Number.isFinite(timeSecRaw) ? timeSecRaw : 0;
  const glideU = Number.isFinite(glideURaw) ? Math.max(0, Math.min(1, glideURaw)) : 0;
  const pressRing = Number.isFinite(pressRingRaw) ? Math.max(0, Math.min(1, pressRingRaw)) : 0;
  const releaseRing = Number.isFinite(releaseRingRaw) ? Math.max(0, Math.min(1, releaseRingRaw)) : 0;
  const nudge = Number.isFinite(nudgeIntensityRaw) ? Math.max(0, Math.min(1, nudgeIntensityRaw)) : 0;

  // Source press-down plasma anticipation wave (builds cleanly during press phase, boosted by nudge)
  const sourcePlasmaAge = pressRing > 0 ? Math.max(0.08, Math.min(0.92, pressRing)) : nudge > 0 ? 0.35 : 0;
  const sourcePlasmaAlpha =
    pressRing > 0
      ? Math.min(0.85, Math.sin(pressRing * Math.PI) * 0.72 + nudge * 0.2)
      : nudge * 0.62;

  // Destination landing plasma ignition burst (fires when ghost candy settles into target formation)
  const targetPlasmaAge = releaseRing > 0 ? Math.max(0.08, Math.min(0.96, releaseRing)) : 0;
  const targetPlasmaAlpha =
    releaseRing > 0 ? Math.min(0.92, Math.sin(releaseRing * Math.PI) * 0.86) : 0;

  // Magnetic lock-on quantum aura when player drags onto the exact guided pair
  const lockPulse = 0.5 + 0.5 * Math.sin(t * 7.2);
  const lockOnAlpha = aligned ? 0.62 + lockPulse * 0.3 : 0;
  const lockOnRadiusScale = aligned ? 0.54 + lockPulse * 0.06 : 0.48;
  const lockOnSpinAngle = t * 2.8;

  // 3 traveling resonance beads positioned at exact double-helix crossover nodes where sin(twistPhase) == 0
  // twistPhase = u * 3*PI - t * 6.2 => crossings occur at u = (k*PI + t*6.2) / (3*PI)
  const helixNodes: PracticeHelixNode[] = [];
  const baseShift = (((t * 6.2) / (Math.PI * 3)) % (1 / 3) + 1 / 3) % (1 / 3);
  for (let k = 0; k < 3; k++) {
    const u = baseShift + k / 3;
    if (u <= 0.08 || u >= 0.92) continue;
    const envelope = Math.sin(u * Math.PI);
    const proximityToPointer = Math.exp(-Math.pow((u - glideU) / 0.24, 2));
    const intensity = Math.min(
      1,
      envelope * (0.48 + proximityToPointer * 0.38 + (aligned ? 0.24 : 0)),
    );
    helixNodes.push({
      u,
      intensity,
      scale: 0.72 + intensity * 0.55,
    });
  }

  return {
    sourcePlasmaAlpha,
    sourcePlasmaAge,
    targetPlasmaAlpha,
    targetPlasmaAge,
    lockOnAlpha,
    lockOnRadiusScale,
    lockOnSpinAngle,
    helixNodes,
  };
}

/** Stagger the launch without extending the gameplay charge window. */
export function lightningTravel(life: number, flight: number, distanceCells: number, index: number) {
  const duration = Math.max(0.001, flight);
  const launch = duration * ((index * 3) % 7) * 0.04;
  const arrival = duration * (0.58 + 0.42 * Math.min(1, distanceCells / 6));
  const t = Math.min(1, Math.max(0, (life - launch) / (arrival - launch)));
  return { launch, reach: t * (1.35 - 0.35 * t), arrival, sinceHit: life - arrival };
}
