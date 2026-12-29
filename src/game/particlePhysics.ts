/**
 * Pure, deterministic, NaN-safe kinematic & visual modulation math for gameplay particles.
 * Decoupled from Canvas2D so every curve can be unit-tested in isolation.
 */

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return value < min ? min : value > max ? max : value;
}

export interface BubbleLifeState {
  wobbleX: number;
  wobbleY: number;
  isPopping: boolean;
  popProgress: number;
  bodyAlphaScale: number;
  popRingScale: number;
  popAlpha: number;
}

/**
 * Computes organic soap-bubble oscillation in flight plus a crisp final pop-ring mist burst
 * during the last 14% of its lifetime.
 */
export function computeBubbleLifeState(
  uRaw: number,
  lifeRaw: number,
  seedRaw = 0,
): BubbleLifeState {
  const u = clamp(uRaw, 0, 1);
  const life = Math.max(0, Number.isFinite(lifeRaw) ? lifeRaw : 0);
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;

  const wobble = Math.sin(life * 14 + seed * 3.1) * 0.095;
  const wobbleX = 1 + wobble;
  const wobbleY = 1 - wobble * 0.88;

  const popStart = 0.86;
  if (u < popStart) {
    return {
      wobbleX,
      wobbleY,
      isPopping: false,
      popProgress: 0,
      bodyAlphaScale: 1,
      popRingScale: 1,
      popAlpha: 0,
    };
  }

  const popProgress = clamp((u - popStart) / (1 - popStart), 0, 1);
  const easeOut = 1 - Math.pow(1 - popProgress, 2.2);
  return {
    wobbleX: wobbleX * (1 + popProgress * 0.14),
    wobbleY: wobbleY * (1 + popProgress * 0.14),
    isPopping: true,
    popProgress,
    bodyAlphaScale: Math.max(0, 1 - popProgress * 3.2),
    popRingScale: 1.02 + easeOut * 0.82,
    popAlpha: Math.sin(popProgress * Math.PI) * 0.95,
  };
}

export interface RibbonFlutterState {
  /** 3D helical tumble foreshortening (0.24..1.0), never collapsing to zero thickness. */
  flipScaleY: number;
  /** S-curve ribbon wave amplitude (-1..1). */
  waveAmp: number;
  /** Specular foil sheen flash when the ribbon faces the viewer (0..1). */
  sheenAlpha: number;
}

/**
 * Computes 3D helical tumble, air-flutter S-curve sway, and metallic sheen
 * for fluttering foil confetti ribbons.
 */
export function computeRibbonFlutterState(
  lifeRaw: number,
  rotationRaw: number,
  seedRaw = 0,
): RibbonFlutterState {
  const life = Math.max(0, Number.isFinite(lifeRaw) ? lifeRaw : 0);
  const rotation = Number.isFinite(rotationRaw) ? rotationRaw : 0;
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  const twist = Math.cos(life * 11.5 + rotation * 0.9 + seed * 2.3);
  const absTwist = Math.abs(twist);
  const flipScaleY = 0.24 + absTwist * 0.76;
  const waveAmp = Math.sin(life * 9.2 + seed * 3.7);
  // Metallic flash peaks sharply as the flat face sweeps through the light angle
  const sheenAlpha = clamp(Math.pow(absTwist, 3.2) * 0.92, 0, 1);
  return { flipScaleY, waveAmp, sheenAlpha };
}

export interface DropletMotionState {
  /** Velocity-proportional teardrop elongation (1.0..2.35). */
  elongation: number;
  /** Tail taper ratio (0.45..0.82). */
  tailRatio: number;
  /** Specular meniscus gleam opacity (0..1). */
  meniscusAlpha: number;
  /** True while the post-bounce crown splash halo is visible. */
  hasBounceSplat: boolean;
  /** Normalized bounce-splat progress (0..1). */
  splatProgress: number;
  /** Bounce-splat opacity (0..1). */
  splatAlpha: number;
}

/**
 * Computes speed-driven teardrop stretching and floor-bounce micro-splat halos
 * for glossy jelly & syrup droplets.
 */
export function computeDropletMotionState(
  vxRaw: number,
  vyRaw: number,
  bounceAgeRaw: number | undefined,
  leftRaw: number,
): DropletMotionState {
  const vx = Number.isFinite(vxRaw) ? vxRaw : 0;
  const vy = Number.isFinite(vyRaw) ? vyRaw : 0;
  const left = clamp(leftRaw, 0, 1);
  const speed = Math.hypot(vx, vy);
  const speedNorm = clamp(speed / 340, 0, 1);
  const elongation = 1 + speedNorm * 1.35;
  const tailRatio = 0.78 - speedNorm * 0.3;
  const meniscusAlpha = clamp((0.55 + left * 0.45) * (0.85 + speedNorm * 0.15), 0, 1);

  const splatWindow = 0.19;
  const bounceAge =
    bounceAgeRaw !== undefined && Number.isFinite(bounceAgeRaw) ? bounceAgeRaw : -1;
  if (bounceAge >= 0 && bounceAge < splatWindow) {
    const splatProgress = clamp(bounceAge / splatWindow, 0, 1);
    const splatAlpha = clamp(Math.sin((1 - splatProgress) * Math.PI * 0.5) * 0.88 * Math.min(1, left * 2.2), 0, 1);
    return {
      elongation,
      tailRatio,
      meniscusAlpha,
      hasBounceSplat: splatAlpha > 0.02,
      splatProgress,
      splatAlpha,
    };
  }

  return {
    elongation,
    tailRatio,
    meniscusAlpha,
    hasBounceSplat: false,
    splatProgress: 0,
    splatAlpha: 0,
  };
}

export interface CrystalGlintState {
  /** Horizontal foreshortening from crystal spin (0.55..1.0). */
  facetScaleX: number;
  /** Grazing-angle specular star glint opacity (0..1). */
  glintAlpha: number;
  /** Grazing glint radius multiplier (0.6..1.35). */
  glintScale: number;
}

/**
 * Computes crystal facet foreshortening and crisp grazing-angle sparkle glints
 * for tumbling sugar crystals and hard candy shards.
 */
export function computeCrystalGlintState(
  rotationRaw: number,
  leftRaw: number,
  seedRaw = 0,
): CrystalGlintState {
  const rotation = Number.isFinite(rotationRaw) ? rotationRaw : 0;
  const left = clamp(leftRaw, 0, 1);
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  const spinCos = Math.cos(rotation * 1.65 + seed * 1.7);
  const facetScaleX = 0.55 + Math.abs(spinCos) * 0.45;
  const grazing = Math.max(0, 1 - Math.abs(spinCos) * 2.35);
  const glintAlpha = clamp(grazing * Math.min(1, left * 1.65) * 0.95, 0, 1);
  const glintScale = 0.65 + grazing * 0.7;
  return { facetScaleX, glintAlpha, glintScale };
}

export interface PetalFlutterState {
  /** Gentle pitch tumble foreshortening (0.44..1.0). */
  tiltScaleY: number;
  /** Soft warm iridescence shimmer (0..1). */
  shimmerAlpha: number;
}

/**
 * Computes organic blossom-petal pitch and pastel iridescence shimmer.
 */
export function computePetalFlutterState(
  lifeRaw: number,
  rotationRaw: number,
  seedRaw = 0,
): PetalFlutterState {
  const life = Math.max(0, Number.isFinite(lifeRaw) ? lifeRaw : 0);
  const rotation = Number.isFinite(rotationRaw) ? rotationRaw : 0;
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  const wave = Math.sin(life * 8.4 + rotation * 0.7 + seed * 2.1);
  const tiltScaleY = 0.44 + (0.5 + 0.5 * wave) * 0.56;
  const shimmerAlpha = clamp(0.32 + Math.abs(Math.cos(life * 6.2 + seed)) * 0.58, 0, 1);
  return { tiltScaleY, shimmerAlpha };
}

export interface EmberTurbulence {
  /** Horizontal curl drift velocity in px/s. */
  driftX: number;
  /** Vertical buoyant ripple velocity in px/s. */
  driftY: number;
  /** Hot pinpoint core pulse multiplier (0.72..1.25). */
  corePulse: number;
}

/**
 * Dual-harmonic gentle air-curl drift and core pulse for buoyant glow embers.
 */
export function computeEmberTurbulence(
  timeRaw: number,
  lifeRaw: number,
  seedRaw = 0,
): EmberTurbulence {
  const time = Number.isFinite(timeRaw) ? timeRaw : 0;
  const life = Math.max(0, Number.isFinite(lifeRaw) ? lifeRaw : 0);
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  const driftX =
    Math.sin(time * 7.6 + seed * 1.9 + life * 3.2) * 26 +
    Math.cos(time * 13.2 + seed * 3.1) * 11;
  const driftY = Math.cos(time * 5.8 + seed * 2.4) * 12;
  const corePulse = 0.72 + (0.5 + 0.5 * Math.sin(time * 18.5 + seed * 4.3)) * 0.53;
  return { driftX, driftY, corePulse };
}

export interface SparkleTwinkleState {
  /** Twinkle alpha multiplier (0.5..1.0). */
  twinkle: number;
  /** Crisp primary spike reach multiplier (0.8..1.26). */
  spikeScale: number;
  /** Counter-rotated secondary cross angle in radians. */
  crossAngle: number;
}

/**
 * Multi-harmonic diamond sparkle twinkle for star-bursts and electric sparks.
 */
export function computeSparkleTwinkle(
  timeRaw: number,
  seedRaw: number,
  leftRaw: number,
): SparkleTwinkleState {
  const time = Number.isFinite(timeRaw) ? timeRaw : 0;
  const seed = Number.isFinite(seedRaw) ? seedRaw : 0;
  const left = clamp(leftRaw, 0, 1);
  const h1 = Math.sin(time * 24 + seed * 5.7);
  const h2 = Math.cos(time * 15.3 + seed * 3.1);
  const combined = 0.5 + 0.32 * h1 + 0.18 * h2;
  const twinkle = clamp(0.5 + combined * 0.5, 0.5, 1);
  const spikeScale = 0.8 + combined * 0.46;
  const crossAngle = Math.PI * 0.25 + (1 - left) * 0.75 + seed * 0.4;
  return { twinkle, spikeScale, crossAngle };
}


/** Integrate the same drag law as the candy trail, without allocating per particle.
 * The acceleration is constant over this step, including any local vortex pull. */
export function advanceParticleFlight(
  p: { x: number; y: number; vx: number; vy: number; drag: number; gravity: number },
  dt: number, ax = 0, ay = 0,
): void {
  const k = p.drag === 1 ? 0 : -60 * Math.log(Math.max(1e-6, p.drag));
  const travel = k < 1e-5 ? dt : -Math.expm1(-k * dt) / k;
  const fall = k < 1e-5 ? dt * dt / 2 : (dt - travel) / k;
  const decay = 1 - k * travel;
  const vertical = p.gravity + ay;
  p.x += p.vx * travel + ax * fall;
  p.y += p.vy * travel + vertical * fall;
  p.vx = p.vx * decay + ax * travel;
  p.vy = p.vy * decay + vertical * travel;
}

/** Rewind a short section of the flight from the current velocity. Drag is a
 * per-frame multiplier at 60 Hz. The tail stops at the last surface contact. */
export function candyTrailOffset(
  vx: number, vy: number, gravity: number, drag: number, timeSinceContact: number,
) {
  const t = clamp(timeSinceContact, 0, 0.085);
  const k = -60 * Math.log(clamp(drag, 0.8, 1));
  const travel = k < 1e-5 ? t : Math.expm1(k * t) / k;
  const fall = k < 1e-5 ? t * t / 2 : (travel - t) / k;
  return { x: -vx * travel, y: gravity * fall - vy * travel };
}
