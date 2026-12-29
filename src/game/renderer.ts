import { collectBoardLights, drawBoardLights, drawRimLight, rimLightAt, type BoardLight } from './boardLight';
import { MAX_FLOURISHES, type Flourish, type FlourishKind } from './flourishes';
import { COLOR_BOMB_LIGHTNING_THICKNESS_SCALE, pickRandomRainbowHue } from './lightningBolt';
import {
  CREAM_RELEASE, creamJetPose, drawBrokenShell, drawCreamJets, drawGumSnap, drawJamSplash,
  drawSodaJet, JAM_SPOKES, jamJetPose, jamRelease, shellChipPose, shellFragmentPose, shellRelease, splitLockPose,
} from './obstacleMotion';
import { drawTargetFocus, drawImpactPips, type TargetGuide } from './targetGuide';
import { drawComet, drawBurstArc } from './particleShapes';
import { computeEmberTurbulence } from './particlePhysics';
import { CandyShatter } from './candyShatter';
import { BLAST_SMOKE_COLOR, blendHexColors, computeSmokeCurlStep, drawSkyCrystal, drawSkyGlow, drawSkyStar, drawSkyTrail } from './skyVfx';
import {
  computeAmbientSunbeamState,
  computeCascadeAtmosphereEnergy,
  computeSpecialPairResonance,
  computeTileCausticRipple,
} from './vfxPolish';
import {
  buildElectricBoltPath as buildRoyalElectricBoltPath,
  renderRoyalEffects,
  renderRoyalParticles,
  strokeElectricBolt as strokeRoyalElectricBolt,
} from './royalEffects';
import {
  computeStripedIdleDirectionPulse,
  computeStripedLaunchFan,
  STRIPED_COMET_ARRIVAL_U,
  STRIPED_REBOUND_START_U,
} from './stripedEffects';
import {
  computeBoosterPanelLaunchState,
  computeCalloutSheenState,
  computeHammerHeadDeform,
  computeHammerPracticalState,
  HAMMER_DURATION,
  HAMMER_STRIKE_PROGRESS,
  computeLandingContactRipple,
  computeObstaclePracticalProfile,
  computePanelLandingReticleState,
  computePanelToBoardArcControl,
  computePanelToBoardFlightState,
  computePoppingRimBurst,
  computeStripedActiveSpanBounds,
  computeStripedProjectileState,
  computeStripedItemExplosionDelay,
  computeSwapCrossingGlint,
  computeUfoPracticalState,
  computeWrappedCandyAuraState,
  MAGIC_WAND_PRISM_PALETTE,
  MAX_TOP_PANEL_FLYERS,
  selectMagicWandNovaIndices,
  SMOKE_PUFF_DELAY,
  STRIPED_CELL_RIPPLE_DELAY,
  STRIPED_ITEM_EXPLOSION_DELAY,
  STRIPED_MAX_RIPPLE_DELAY,
} from './practicalEffects';
import {
  AMBIENT_BACKDROP_MULTIPLIER,
  CLEAR_TILE_FLASH_DELAY,
  CLEAR_TILE_FLASH_DURATION,
  CLEAR_TILE_FLASH_OPACITY,
  SHOW_FLYER_TRAILS,
  SHOW_LIGHT_STREAKS,
  SPECIAL_IMPLOSION_DURATION,
  POP_DURATION,
  POP_RELEASE,
  BLAST_WAVE_DURATION,
  blastArrivalSeconds,
  computeAmbientStageMote,
  computeBerryJamGlaze,
  computeBlastSpeedLines,
  computeBoardActiveMaskHash,
  computeBoardWaveDelay,
  type ShuffleGlide,
  computeBoardCrystalSheenState,
  computeBubblegumBreath,
  computeCageLockPulse,
  computeCameraImpulse,
  computeCameraZoomPunch,
  type CameraPunchKind,
  computeCandyContactShadow,
  computeCandyIdleWave,
  computeCandyPrismGlintState,
  computeCascadeBurstSpec,
  computeCascadeEnergyVisuals,
  computeCascadeSurgeState,
  computeChocolateGanacheSheen,
  computeCrystalIceOverlayState,
  computeCrystalIceShimmer,
  computeDragAnticipation,
  computeFloatingTextBurstFlare,
  computeGalaxyGlazeTwinkle,
  computeSodaFizzState,
  computeSolidConfectionSheen,
  computeFallAirMotion,
  computeFallMotionStreak,
  MAX_FALL_VELOCITY,
  computeBoardFishDirectionTransform,
  computeBoardRimConduitState,
  computeFishJumpState,
  fishLeapWindows,
  computeFishTargetMarkerState,
  computeFlyerArcControlPoint,
  computeFlyerExplosionImpulse,
  computeFlyerFlightDuration,
  computeFlyerFlightState,
  computeFlyerOrientationState,
  computeFlyerStardustMote,
  computeFlyerTargetScaleState,
  computeFlyerTwoPhaseState,
  type FlyerBlastSource,
  type FlyerItemCategory,
  computeHintNudge,
  computeObstacleExplosionShockShake,
  computeObstacleHitImpact,
  computeObstacleHoverTargetState,
  computeObstacleLayerBadgeState,
  computeObstaclePreExplosionShake,
  computeParticleBounceStep,
  computeParticleSpawnStride,
  computePoppingTransform,
  computeScaledEffectCount,
  computeScaledParticleSize,
  PARTICLE_SIZE_MULTIPLIER,
  TILE_EXPLOSION_SCALE_DELAY,
  TILE_EXPLOSION_SCALE_DURATION,
  computeSwapPreviewHaloState,
  computeTileExplosionScaleState,
  computeTileFlashProgress,
  computeTileFlashState,
  findDefaultBoosterAimCell,
  computePracticeBeaconPulse,
  computePracticeCandyMotion,
  computePracticeFormationEdges,
  computePracticeFormationIgnitionWave,
  computePracticeFormationRailPulse,
  BOARD_DIM_LIFT_SECONDS,
  computeBoardDim,
  computePracticeGhostSwapPreview,
  computePracticeNudgePulse,
  computePracticeTapCrosshair,
  IDENTITY_PRACTICE_CANDY_MOTION,
  computeScorePopupArc,
  computeScorePopupOffset,
  computeScorePopupTier,
  computeSelectionPulse,
  computeSelectionReticleState,
  computeSpecialIdleBreath,
  computeSpecialKineticAura,
  computeWrappedPreExplosionShake,
  type ObstacleHitImpactState,
  type ObstaclePreExplosionShake,
  type WrappedPreExplosionShake,
  computeBoardEntranceSparkleSpec,
  computeBoosterLockChevronState,
  computeCandyIdleShimmer,
  computeCascadeBreathZoom,
  computeChocolateSpreadPulseSpec,
  computeComboFusionBurstSpec,
  computeComboSynergyArc,
  computeDragonRescuePlumeSpec,
  computeFeverNovaRaySpec,
  computeHintBeaconState,
  computeLandingDustPuffSpec,
  computeLaserEdgeImpactSpec,
  computeLowMovesUrgency,
  computeMagicWandNovaSpec,
  computeObjectiveCompleteBurstSpec,
  computeShuffleVortexParticles,
  computeSpawnPortalPulse,
  computeSpecialBirthCrownSpec,
  computeSpecialForgeOrbitState,
  computeStarUnlockFanfareSpec,
  computeSugarCrushStepSpec,
  computeWaveSurgeBurstSpec,
  computeObstacleDamagedGlint,
  computeObstacleProximityThreat,
  computeParticleSideBounce,
  computeParticleVortexCurl,
  computePracticeDragFeedback,
  computeTutorialSwipePhase,
  EXPLOSION_OBSTACLE_SHAKE_DURATION,
  generateObstacleFractureLines,
  OBSTACLE_HIT_IMPACT_DURATION,
  POPUP_TEXT_SCALE,
  sampleRectPerimeterPoint,
  shouldDrawCandyContactShadow,
  stepCameraZoomSpring,
  lightningTravel,
  computeSwapArcState,
  type SwapHandoff,
  swapDuration,
} from './animation';
import {
  areAdjacent,
  computeBottomActiveRows,
  computeSingleSpecialPreviewCells,
  computeTopActiveRows,
  detectCombo,
  findSpecialComboPairs,
  FISH_FLIGHT_DURATION,
  getSolidFrostObstacle,
  hasCellObstacle,
  previewSwapOutcome,
} from './engine';
import {
  DEFAULT_GRAPHICS_SETTINGS,
  type GraphicsSettings,
  type ParticleDensity,
  type PostProcessingMode,
} from './graphics';
import { OBSTACLE_CLEAR_GUIDE, OBSTACLE_META } from './levels';
import {
  FLYER_PROP_PATHS,
  getBackdropImagePath,
  getCandyIconPath,
  getLoadedSprite,
  UI_ICON_PATHS,
} from './spriteAtlas';
import { getVisualTheme } from './themes';
import { buildCellOutline, traceCellOutline, type OutlineCorner } from './cellOutline';
import { drawMoveGuide, focusedMove, type MoveGuide } from './moveGuide';
import {
  computePracticeCellPose,
  computePracticeDemo,
  computePracticeDenyGlow,
  computePracticeDenyShake,
  computePracticeWin,
  drawPracticeBlast,
  drawPracticeBurst,
  drawPracticeGuide,
  drawPracticeMatchLine,
  drawPracticeMerge,
  drawPracticeResultRays,
  drawPracticeSpotlight,
  findPracticeWinSpot,
  PRACTICE_WIN_SECONDS,
  type PracticeCellPose,
  type PracticeWin,
  practiceArrivalSquash,
  practiceBlastReach,
  practiceBlastScale,
  practicePointerPose,
} from './practiceGuide';
import { BLAST_JOLT_SECONDS, computeBlockShift, type BlastJolt } from './blastJolt';
import { computeWinHop, WIN_WAVE_SECONDS } from './winWave';
import { drawCandyLake, drawCandySky } from './candySky';
import { resolveClassicBackdropScene } from './hudFormat';
import {
  createEmptyObstacle,
  SOLID_FROST_OBSTACLES,
  type BoosterId,
  type CandyColor,
  type CandyPiece,
  type CellObstacle,
  type ComboKind,
  type GridCell,
  type GridPos,
  type LevelDispenser,
  type LevelPortal,
  type MatchGroup,
  type ObstacleType,
  type ResolutionEffect,
  type SpecialType,
  type TutorialBoardHighlight,
  type VisualThemeId,
  type WorldTheme,
} from './types';

export const SHOW_SCORE_POPUPS = false;
export const SHOW_CASCADE_COMBO_TEXT = false;
export const SHOW_BOARD_RIM_CONDUIT: boolean = false;
export const SHOW_BOARD_BORDER_EFFECTS: boolean = false;
export const SHOW_CANDY_LANDING_EFFECTS: boolean = false;
export const SHOW_CANDY_IDLE_SPARKLES: boolean = false;

export function isScorePopupPayload(text: string | undefined, points?: number): boolean {
  if (typeof points === 'number' && Number.isFinite(points) && points > 0) {
    return true;
  }
  const trimmed = text?.trim() ?? '';
  return /^\+[\d,]+$/.test(trimmed);
}

export interface BoardMetrics {
  originX: number;
  originY: number;
  cellSize: number;
  boardWidth: number;
  boardHeight: number;
  rows: number;
  cols: number;
}

type ParticleKind =
  | 'jelly-droplet'
  | 'sugar-crystal'
  | 'candy-shard'
  | 'star-burst'
  | 'confetti-ribbon'
  | 'petal-spark'
  | 'smoke-puff'
  | 'lightning-bolt'
  | 'shockwave-ring'
  | 'glow-ember'
  | 'lightning-spark'
  | 'bubble'
  | 'crumb';

// Decorative particles can be dropped without losing hit or objective feedback.
const DECORATIVE_PARTICLES = new Set<ParticleKind>([
  'smoke-puff', 'glow-ember', 'petal-spark', 'confetti-ribbon', 'bubble',
]);

function particleOpacity(kind: ParticleKind, age: number): number {
  const soft = kind === 'smoke-puff' || kind === 'bubble' || kind === 'glow-ember';
  const hold = soft ? 0.22 : 0.36;
  const fade = Math.max(0, (age - hold) / (1 - hold));
  return (soft ? Math.min(1, age / 0.18) : 1) * (1 - fade * fade * (3 - 2 * fade));
}

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  color: string;
  secondaryColor: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind: ParticleKind;
  candy?: ShatterKey;
  /** Stable through rotation and rebounds so a shard keeps its silhouette. */
  seed: number;
  rotation: number;
  vRot: number;
  explosionId: number;
  cascadeWave?: number;
  restitution?: number;
  lastBounceLife?: number;
  bounceX: number;
  bounceY: number;
  bounceSurface: 'floor' | 'left' | 'right';
  bounceCount?: number;
}

/** Interpolate the contact along the edge before reflecting the particle back inside. */
function recordParticleBounce(p: PooledParticle, surface: PooledParticle['bounceSurface'], edge: number) {
  const floor = surface === 'floor';
  const start = floor ? p.prevY : p.prevX;
  const travel = (floor ? p.y : p.x) - start;
  const t = travel === 0 ? 0 : Math.max(0, Math.min(1, (edge - start) / travel));
  p.bounceX = floor ? p.prevX + (p.x - p.prevX) * t : edge;
  p.bounceY = floor ? edge : p.prevY + (p.y - p.prevY) * t;
  p.bounceSurface = surface;
  p.lastBounceLife = p.life;
  p.bounceCount = (p.bounceCount ?? 0) + 1;
}

/** The shared sprite for broken wedges and miniature candy particles. */
export interface ShatterKey {
  color: CandyColor;
  special: SpecialType;
}

interface PoppingCandy {
  x: number;
  y: number;
  targetX?: number;
  targetY?: number;
  size: number;
  color: CandyColor;
  special: SpecialType;
  /** Breaks into wedges at peak swell, instead of shrinking away. */
  shatters?: boolean;
  life: number;
  maxLife: number;
}

interface TileFlash {
  row: number;
  col: number;
  color: string;
  life: number;
  delay: number;
  maxLife: number;
  opacity: number;
}

interface TileScalePulse {
  row: number;
  col: number;
  color: string;
  intensity: number;
  life: number;
  delay: number;
  maxLife: number;
}

interface LandingSheen {
  x: number;
  y: number;
  cellSize: number;
  color: string;
  intensity: number;
  life: number;
  maxLife: number;
}

interface ActiveLaser {
  orientation: 'h' | 'v';
  row: number;
  col: number;
  color: string;
  candyColor?: CandyColor;
  seed: number;
  life: number;
  maxLife: number;
  edgeBurstSpawned?: boolean;
  minIdx?: number;
  maxIdx?: number;
}

interface ActiveLightning {
  fromRow: number;
  fromCol: number;
  targets: GridPos[];
  color?: CandyColor;
  life: number;
  flightDuration: number;
  shakeDuration: number;
  maxLife: number;
  seed: number;
  sparkTargets: Set<number>;
  thicknessScale?: number;
  hueOffset?: number;
  source?: 'color-bomb' | 'magic-wand';
}

interface ActiveFish {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  cellSize: number;
  lateralArc: number;
  color: CandyColor;
  life: number;
  maxLife: number;
}

interface ActiveFlyer {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  ctrlX: number;
  ctrlY: number;
  cellSize: number;
  targetSize?: number;
  color: string;
  lightColor: string;
  candyColor?: CandyColor;
  special?: SpecialType;
  obstacle?: ObstacleType;
  dropTarget?: boolean;
  objectiveId?: string;
  isMoveBonus?: boolean;
  panelToBoard?: boolean;
  delay?: number;
  life: number;
  maxLife: number;
  kickVx?: number;
  kickVy?: number;
  kickSpin?: number;
  kickDuration?: number;
  blastStrength?: number;
}

interface ActiveFlyerArrival {
  objectiveId?: string;
  x: number;
  y: number;
  targetSize?: number;
  lightColor: string;
  color: string;
  isBoardLanding?: boolean;
  life: number;
  maxLife: number;
}

export interface ObstacleShakeOverlay {
  targets: GridPos[];
  progress: number; // 0..1 leading up to detonation
  blastCenters?: GridPos[];
  wrappedTargets?: GridPos[];
}

interface ActivePopup {
  x: number;
  y: number;
  vx?: number;
  floatSpeed?: number;
  text: string;
  color: string;
  candyColor?: CandyColor;
  points?: number;
  tier?: 'standard' | 'big' | 'mega';
  cascade?: number;
  cascadeBadge?: string;
  scale: number;
  life: number;
  maxLife: number;
  isCallout: boolean;
  hasHalo: boolean;
  seed: number;
}

interface ActiveColorBombNova {
  x: number;
  y: number;
  maxRadius: number;
  color?: CandyColor;
  isSupernova: boolean;
  accompaniesStrike?: boolean;
  life: number;
  maxLife: number;
}

interface ActiveToolProp {
  kind: 'hammer' | 'brush' | 'ufo';
  x: number;
  y: number;
  fromX?: number;
  fromY?: number;
  cellSize: number;
  color: string;
  /** Colour of the candy a hammer is about to break, if it has one. */
  smashColor?: CandyColor;
  targets?: Array<{ x: number; y: number }>;
  boardOriginX?: number;
  boardWidth?: number;
  life: number;
  maxLife: number;
  impactBurstSpawned?: boolean;
  fleckTimer?: number;
}

/** Fracture left on a tile by the hammer. */
interface ImpactCrack {
  x: number;
  y: number;
  cellSize: number;
  seed: number;
  life: number;
  maxLife: number;
}

interface ActiveMatchBeam {
  axis?: 'h' | 'v';
  points: Array<{ x: number; y: number }>;
  centerX: number;
  centerY: number;
  color: string;
  lightColor: string;
  isSpecialForge: boolean;
  life: number;
  maxLife: number;
}

interface ActiveSwapArc {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  colorA: string;
  colorB: string;
  glowA: string;
  glowB: string;
  cellSize: number;
  midBurstSpawned: boolean;
  handoff?: SwapHandoff;
  isCombo?: boolean;
  life: number;
  maxLife: number;
}

interface ActiveJuiceSplash {
  /** Leave unset for small after-blasts without a matching droplet spray. */
  jetCount?: number;
  x: number;
  y: number;
  size: number;
  color: string;
  darkColor: string;
  lightColor: string;
  glowColor: string;
  seed: number;
  isSpecialBurst: boolean;
  life: number;
  maxLife: number;
}

interface ActiveExplosionBloom {
  x: number;
  y: number;
  radius: number;
  color: string;
  lightColor: string;
  life: number;
  maxLife: number;
  explosionId?: number;
  cascadeTier?: number;
}

export const CANDY_PALETTE: Record<
  CandyColor,
  { main: string; light: string; dark: string; glow: string }
> = {
  red: { main: '#ef233c', light: '#ff8fa3', dark: '#8d081d', glow: '#ff4d6d' },
  orange: { main: '#f97316', light: '#fed7aa', dark: '#9a3412', glow: '#fb923c' },
  yellow: { main: '#f59e0b', light: '#fef08a', dark: '#92400e', glow: '#fbbf24' },
  green: { main: '#10b981', light: '#86efac', dark: '#065f46', glow: '#34d399' },
  blue: { main: '#0ea5e9', light: '#7dd3fc', dark: '#075985', glow: '#38bdf8' },
  purple: { main: '#9333ea', light: '#e9d5ff', dark: '#4c1d95', glow: '#c084fc' },
};

const POOL_SIZE = 1024;
// Units are cells and seconds. The candy pieces lead the burst, followed by
// the falling sugar and the lighter, slower glints.
const CLEAR_SPRAY = [
  { kind: 'jelly-droplet', count: 8, speed: 5.1, size: 0.17, gravity: 8, drag: 0.942, lag: 0, life: 0.35 },
  { kind: 'sugar-crystal', count: 4, speed: 4.2, size: 0.135, gravity: 14, drag: 0.965, lag: 0.016, life: 0.41 },
  { kind: 'star-burst', count: 4, speed: 4.5, size: 0.16, gravity: 1.2, drag: 0.925, lag: 0.048, life: 0.31 },
  { kind: 'candy-shard', count: 3, speed: 3.2, size: 0.13, gravity: 14, drag: 0.963, lag: 0.024, life: 0.42 },
  { kind: 'glow-ember', count: 3, speed: 1.7, size: 0.092, gravity: -2.5, drag: 0.955, lag: 0.09, life: 0.42 },
] as const;

export const MAX_CONCURRENT_PRACTICAL_EFFECTS = 7;
export const MAX_CONCURRENT_EXPLOSION_EFFECTS = MAX_CONCURRENT_PRACTICAL_EFFECTS;
/** How much further celebration sparkles are thrown, so they clear the candy they start on. */
const LAUNCH = 1.8;
const PRISM_KINDS = ['lightning-bolt', 'sugar-crystal', 'lightning-spark', 'star-burst'] as const;
const RAINBOW = ['#f43f5e', '#fb923c', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
const CONFETTI_COLORS = ['#fb7185', '#fb923c', '#facc15', '#34d399', '#38bdf8', '#c084fc', '#ffffff'];

interface ActiveExplosionSlot {
  id: number;
  life: number;
  maxLife: number;
}

export interface ActiveExplosionShockZone {
  row: number;
  col: number;
  reachCells: number;
  elapsed: number;
  duration: number;
}

export interface ActiveObstacleHit {
  splashFrom?: GridPos;
  row: number;
  col: number;
  obstacle: ObstacleType;
  remainingLayers: number;
  life: number;
  maxLife: number;
  seed: number;
}

function compactInPlace<T>(arr: T[], keep: (item: T) => boolean): void {
  const len = arr.length;
  if (len === 0) return;
  let write = 0;
  for (let i = 0; i < len; i++) {
    const item = arr[i];
    if (keep(item)) {
      if (write !== i) arr[write] = item;
      write++;
    }
  }
  if (write !== len) arr.length = write;
}

export class GameVfxState {
  particles: PooledParticle[] = [];
  particleCursor = 0;
  activeParticleCount = 0;
  poppingCandies: PoppingCandy[] = [];
  shatter = new CandyShatter<ShatterKey>();
  tileFlashes: TileFlash[] = [];
  tileScalePulses: TileScalePulse[] = [];
  landingSheens: LandingSheen[] = [];
  lasers: ActiveLaser[] = [];
  lightnings: ActiveLightning[] = [];
  fishes: ActiveFish[] = [];
  fishHopX: number | null = null;
  flyers: ActiveFlyer[] = [];
  flyerArrivals: ActiveFlyerArrival[] = [];
  private arrivedObjectiveIds: string[] = [];
  popups: ActivePopup[] = [];
  colorBombNovas: ActiveColorBombNova[] = [];
  toolProps: ActiveToolProp[] = [];
  blastJolts: BlastJolt[] = [];
  /** Which way the Stripe Brush would paint a cell, for its aiming preview. */
  brushAim: ((pos: GridPos) => 'striped-h' | 'striped-v') | null = null;
  impactCracks: ImpactCrack[] = [];
  /** Holds back effects spawned while it is set, for tools that take time to make contact. */
  impactDelay = 0;
  matchBeams: ActiveMatchBeam[] = [];
  flourishes: Flourish[] = [];
  swapArcs: ActiveSwapArc[] = [];
  juiceSplashes: ActiveJuiceSplash[] = [];
  explosionBlooms: ActiveExplosionBloom[] = [];
  explosionShockZones: ActiveExplosionShockZone[] = [];
  obstacleHits: ActiveObstacleHit[] = [];
  activeExplosions: ActiveExplosionSlot[] = [];
  recentBlastImpulses: Array<FlyerBlastSource & { age: number; maxAge: number }> = [];
  private nextExplosionId = 1;
  feverEmberTimer = 0;
  trauma = 0;
  kickX = 0;
  kickY = 0;
  camZoom = 1;
  camZoomVel = 0;
  cascadeEnergy = 0;
  cascadeColor = '#fde047';
  hitstop = 0;
  boardFlash = 0;
  boardFlashColor = '#ffffff';
  time = 0;
  feverIntensity = 0;
  practiceStartTime = 0;
  reducedMotion = false;
  /** Shade over the board once the last move is spent; liftLife runs while it clears again. */
  boardDim: { life: number; liftLife: number } | null = null;
  practiceWin: PracticeWin | null = null;
  /** Hop and gold light that roll over the board when the last move wins. */
  winWave: { life: number } | null = null;
  practiceNudge: {
    from: GridPos;
    to: GridPos;
    /** Candies the player tried to swap instead; they shake their heads. */
    denied: readonly GridPos[];
    life: number;
    maxLife: number;
  } | null = null;
  particleLevel: ParticleDensity = DEFAULT_GRAPHICS_SETTINGS.particleLevel;
  postProcessing: PostProcessingMode = DEFAULT_GRAPHICS_SETTINGS.postProcessing;
  screenShakeEnabled = DEFAULT_GRAPHICS_SETTINGS.screenShake;
  ambientEffectsEnabled = DEFAULT_GRAPHICS_SETTINGS.ambientEffects;
  colorblindSymbolsEnabled = DEFAULT_GRAPHICS_SETTINGS.colorblindSymbols;
  simplifiedParticles = false;
  private particleSpawnCounter = 0;
  ambientSeeds: Array<{ x: number; y: number; r: number; speed: number; phase: number }> = [];

  constructor() {
    for (let i = 0; i < POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        prevX: 0,
        prevY: 0,
        vx: 0,
        vy: 0,
        gravity: 420,
        drag: 0.98,
        size: 5,
        color: '#ffffff',
        secondaryColor: '#fef08a',
        alpha: 1,
        life: 0,
        maxLife: 0.5,
        kind: 'jelly-droplet',
        seed: 0,
        rotation: 0,
        vRot: 0,
        explosionId: 0,
        lastBounceLife: undefined,
        bounceX: 0,
        bounceY: 0,
        bounceSurface: 'floor',
        bounceCount: 0,
      });
    }
    for (let i = 0; i < 28 * AMBIENT_BACKDROP_MULTIPLIER; i++) {
      this.ambientSeeds.push({
        x: (i * 0.61803398875) % 1,
        y: (i * 0.38196601125 + 0.13) % 1,
        r: 2 + (i % 4) * 1.4,
        speed: 0.015 + (i % 5) * 0.008,
        phase: i * 1.3,
      });
    }
  }

  clearDynamic(): void {
    for (let i = 0; i < POOL_SIZE; i++) {
      this.particles[i].active = false;
    }
    this.activeParticleCount = 0;
    this.poppingCandies = [];
    this.shatter.clear();
    this.tileFlashes = [];
    this.tileScalePulses = [];
    this.landingSheens = [];
    this.lasers = [];
    this.lightnings = [];
    this.fishes = [];
    this.fishHopX = null;
    this.flyers = [];
    this.flyerArrivals = [];
    this.arrivedObjectiveIds = [];
    this.popups = [];
    this.colorBombNovas = [];
    this.toolProps = [];
    this.blastJolts = [];
    this.impactCracks = [];
    this.impactDelay = 0;
    this.matchBeams = [];
    this.flourishes = [];
    this.swapArcs = [];
    this.juiceSplashes = [];
    this.explosionBlooms = [];
    this.explosionShockZones = [];
    this.obstacleHits = [];
    this.activeExplosions = [];
    this.recentBlastImpulses = [];
    this.feverEmberTimer = 0;
    this.trauma = 0;
    this.kickX = 0;
    this.kickY = 0;
    this.camZoom = 1;
    this.camZoomVel = 0;
    this.cascadeEnergy = 0;
    this.hitstop = 0;
    this.boardFlash = 0;
    this.feverIntensity = 0;
    this.practiceNudge = null;
    this.practiceWin = null;
    this.winWave = null;
    this.boardDim = null;
  }

  startWinWave(metrics: BoardMetrics): void {
    if (this.reducedMotion) return;
    this.winWave = { life: 0 };
    const cx = metrics.originX + metrics.boardWidth * 0.5;
    const cy = metrics.originY + metrics.boardHeight * 0.5;
    const palette = ['#fde047', '#ffffff', '#fb7185', '#7dd3fc'] as const;
    // The pool thins these to the chosen particle level, and to none when particles are off.
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28;
      const speed = metrics.cellSize * (4.2 + (i % 3) * 1.3);
      this.spawnParticle(
        cx, cy, Math.cos(angle) * speed, Math.sin(angle) * speed - 40,
        5 + (i % 3) * 1.6, palette[i % palette.length], 0.75 + (i % 3) * 0.12,
        i % 2 === 0 ? 'star-burst' : 'confetti-ribbon', { gravity: 120, drag: 0.95 },
      );
    }
  }

  dimBoard(): void {
    // Without motion the shade is simply there.
    this.boardDim = { life: this.reducedMotion ? 9 : 0, liftLife: -1 };
  }

  liftBoardDim(): void {
    if (this.reducedMotion) this.boardDim = null;
    else if (this.boardDim) this.boardDim.liftLife = 0;
  }

  /** Banner text on its own, for news that is nothing to throw confetti about. */
  showQuietCallout(text: string, metrics: BoardMetrics): void {
    this.popups = this.popups.filter((p) => !p.isCallout);
    this.popups.push({
      x: metrics.originX + metrics.boardWidth * 0.5,
      y: metrics.originY + metrics.boardHeight * 0.5,
      text,
      color: '#00f5ff',
      scale: 1.12,
      life: 0,
      maxLife: 1.3,
      isCallout: true,
      hasHalo: true,
      seed: 1,
    });
  }

  applyGraphicsSettings(settings: GraphicsSettings, autoLimit = false): void {
    // Respect explicit Full and Off choices. Never persist an automatic downgrade.
    const simplify = settings.particleLevel === 'reduced' && (settings.quality === 'low' ||
      (autoLimit && settings.resolutionScale === 'auto' && settings.targetFps === 60));
    if (simplify && !this.simplifiedParticles) {
      this.flourishes.length = 0;
      for (const p of this.particles) {
        if (p.active && DECORATIVE_PARTICLES.has(p.kind)) {
          p.active = false;
          this.activeParticleCount--;
        }
      }
    }
    this.simplifiedParticles = simplify;
    this.particleLevel = settings.particleLevel;
    this.postProcessing = settings.postProcessing;
    this.screenShakeEnabled = settings.screenShake;
    this.ambientEffectsEnabled = settings.ambientEffects;
    this.colorblindSymbolsEnabled = settings.colorblindSymbols;
    if (!this.screenShakeEnabled) {
      this.trauma = 0;
      this.kickX = 0;
      this.kickY = 0;
      this.camZoom = 1;
      this.camZoomVel = 0;
    }
    if (this.particleLevel === 'off') {
      for (let i = 0; i < POOL_SIZE; i++) {
        this.particles[i].active = false;
      }
      this.activeParticleCount = 0;
      this.activeExplosions = [];
    }
  }

  kickCamera(dx: number, dy: number, traumaBoost = 0): void {
    if (!this.screenShakeEnabled) return;
    this.kickX = Math.max(-14, Math.min(14, this.kickX + dx));
    this.kickY = Math.max(-14, Math.min(14, this.kickY + dy));
    if (traumaBoost > 0) {
      this.trauma = Math.min(1, this.trauma + traumaBoost);
    }
  }

  punchCameraZoom(kind: CameraPunchKind, intensity = 1): void {
    if (!this.screenShakeEnabled) return;
    const punch = computeCameraZoomPunch(kind, intensity);
    this.camZoom = Math.max(0.978, Math.min(1.032, this.camZoom + punch.zoomDelta));
    this.camZoomVel = Math.max(-0.42, Math.min(0.42, this.camZoomVel + punch.velDelta));
  }

  pulseCascadeEnergy(cascade: number, color?: CandyColor): void {
    if (cascade < 2) return;
    const boost = Math.min(1, 0.42 + (cascade - 2) * 0.24);
    this.cascadeEnergy = Math.min(1.25, Math.max(this.cascadeEnergy, boost));
    if (color) {
      this.cascadeColor = CANDY_PALETTE[color].glow;
    }
  }

  // Space the visible glints around the rim, including at reduced density.
  spawnCandyTouchSparkle(
    x: number, y: number, candyColor: CandyColor, isSpecial = false, cellSize = 50,
  ): void {
    const stride = computeParticleSpawnStride(this.particleLevel);
    if (!stride || this.reducedMotion) return;
    const pal = CANDY_PALETTE[candyColor];
    const count = (isSpecial ? 16 : 12) / stride;
    const phase = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const angle = phase + i * Math.PI * 2 / count;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const speed = cellSize * (1.1 + Math.random() * 0.65);
      const bright = i % 3 === 0;
      this.spawnParticle(
        x + dx * cellSize * 0.38, y + dy * cellSize * 0.38,
        dx * speed - dy * cellSize * 0.48, dy * speed + dx * cellSize * 0.48 - cellSize * 0.32,
        cellSize * (bright ? 0.12 : 0.075),
        bright ? '#ffffff' : isSpecial ? '#ffe36a' : pal.light,
        0.29 + Math.random() * 0.12,
        bright ? 'star-burst' : 'sugar-crystal',
        { gravity: cellSize * 2.6, drag: 0.93, secondaryColor: isSpecial ? '#ffb52e' : pal.glow, keepAll: true },
      );
    }
  }

  spawnDragTrailSparkle(
    x: number, y: number, dx: number, dy: number, candyColor: CandyColor,
    isComboPreview = false, cellSize = 50,
  ): void {
    const distance = Math.hypot(dx, dy);
    if (this.reducedMotion || this.particleLevel === 'off' || this.simplifiedParticles || distance === 0) return;
    const pal = CANDY_PALETTE[candyColor];
    const ux = dx / distance;
    const uy = dy / distance;
    // Four attempts yield two sparks at full density and one at reduced density.
    for (let i = 0; i < 4; i++) {
      const side = (i < 2 ? -1 : 1) * (0.12 + Math.random() * 0.1);
      const speed = 0.65 + Math.random() * 0.55;
      this.spawnParticle(
        x - cellSize * (ux * 0.37 + uy * side),
        y - cellSize * (uy * 0.37 - ux * side),
        -cellSize * (ux * speed + uy * side * 2),
        -cellSize * (uy * speed - ux * side * 2),
        cellSize * (isComboPreview ? 0.1 : 0.074),
        isComboPreview ? '#ffe885' : i < 2 ? '#ffffff' : pal.light,
        0.2 + Math.random() * 0.08,
        i < 2 || isComboPreview ? 'star-burst' : 'glow-ember',
        { gravity: cellSize * 1.2, drag: 0.94, secondaryColor: pal.glow },
      );
    }
  }

  spawnCascadeTextBurst(
    x: number,
    y: number,
    cascade: number,
    metrics: BoardMetrics,
    candyColor?: CandyColor,
  ): void {
    const spec = computeCascadeBurstSpec(cascade);
    if (!spec.active) return;

    const pal = candyColor ? CANDY_PALETTE[candyColor] : null;
    this.pulseCascadeEnergy(spec.cascade, candyColor);
    this.punchCameraZoom('cascade', spec.cameraZoomIntensity);
    this.trauma = Math.min(1, this.trauma + spec.traumaImpulse);

    if (this.particleLevel === 'off') return;
    // Every spark counted here is kept, so the ring stays even at the lower setting
    const densityScale = this.particleLevel === 'reduced' ? 0.3 : 0.5;

    // Cascade light follows the match color. Reserve the full fireball for bombs.
    this.pushExplosionBloom({
      x,
      y,
      cascadeTier: spec.cascade,
      radius: metrics.cellSize * (0.45 + spec.bloomIntensity * 0.36),
      color: pal?.glow ?? spec.palette[2] ?? '#f472b6',
      lightColor: pal?.light ?? '#fef9c3',
      life: 0,
      maxLife: 0.34 + spec.bloomIntensity * 0.14,
    });

    // Each wave has its own phase; the outer ones launch after the candy pops.
    for (let r = 0; r < spec.ringCount; r++) {
      const radiusFactor = spec.ringRadiusMultiplier * (0.74 + r * 0.32);
      const hue = r === 1 ? '#ffc643' : pal?.glow ?? spec.palette[2];
      this.spawnParticle(
        x, y, 0, 0, metrics.cellSize * radiusFactor, hue,
        0.38 + r * 0.09, 'shockwave-ring',
        {
          gravity: 0,
          drag: 1,
          secondaryColor: r === 1 ? '#fff6be' : pal?.light,
          cascadeWave: r,
        },
      );
    }

    const palette = pal
      ? ['#ffffff', '#fef08a', pal.light, pal.glow, ...spec.palette.slice(2)]
      : spec.palette;
    const unit = metrics.cellSize / 52;
    const speedMul = spec.radialSpeedMultiplier * unit;
    // The pool accepts every second or fourth emission. A golden-angle sequence
    // avoids aligned rows of shards when those strides divide the burst count.
    const angleStep = Math.PI * (3 - Math.sqrt(5));
    const phase = this.time * 2.1 + spec.cascade;

    // 3) High-velocity 360-degree radial star-burst halo
    const starCount = Math.max(4, Math.round(spec.starCount * densityScale));
    for (let i = 0; i < starCount; i++) {
      const ang = phase + angleStep * i + (Math.random() - 0.5) * 0.2;
      const spd = (118 + Math.random() * 145) * speedMul;
      this.spawnParticle(
        x + Math.cos(ang) * 10,
        y + Math.sin(ang) * 6,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 36 * unit,
        5.2 + Math.random() * 3.4,
        palette[i % palette.length],
        0.46 + Math.random() * 0.22,
        'star-burst',
        { gravity: 135 * unit, drag: 0.93, secondaryColor: '#ffffff', keepAll: true },
      );
    }

    // One halo is enough to identify a cascade on a slow device.
    if (this.simplifiedParticles) return;

    // 4) Glittering sugar-crystal shards shooting outward
    const crystalCount = Math.max(3, Math.round(spec.crystalCount * densityScale));
    for (let i = 0; i < crystalCount; i++) {
      const ang = phase + angleStep * (i + 0.5) + (Math.random() - 0.5) * 0.28;
      const spd = (140 + Math.random() * 165) * speedMul;
      this.spawnParticle(
        x + (Math.random() - 0.5) * 16,
        y + (Math.random() - 0.5) * 10,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 48 * unit,
        4.4 + Math.random() * 2.8,
        palette[(i + 1) % palette.length],
        0.42 + Math.random() * 0.24,
        'sugar-crystal',
        { gravity: 225 * unit, drag: 0.94, secondaryColor: '#fef08a', keepAll: true },
      );
    }

    // 5) Foil ribbons arc upward and drift back down
    const ribbonCount = Math.max(2, Math.round(spec.ribbonCount * densityScale));
    for (let i = 0; i < ribbonCount; i++) {
      const ang = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76;
      const spd = (120 + Math.random() * 170) * speedMul;
      this.spawnParticle(
        x + (Math.random() - 0.5) * 34,
        y + (Math.random() - 0.5) * 10,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 24 * unit,
        6 + Math.random() * 3.6,
        palette[(i + 2) % palette.length],
        0.58 + Math.random() * 0.28,
        'confetti-ribbon',
        { gravity: 195 * unit, drag: 0.95, secondaryColor: '#ffffff', keepAll: true },
      );
    }

    // 6) Electric lightning sparks / glow embers for high-impact punch
    const emberCount = Math.max(2, Math.round(spec.emberCount * densityScale));
    const emberKind: ParticleKind = spec.cascade >= 3 ? 'lightning-spark' : 'glow-ember';
    for (let i = 0; i < emberCount; i++) {
      const ang = phase + angleStep * (i + 0.25) + (Math.random() - 0.5) * 0.34;
      const spd = (165 + Math.random() * 190) * speedMul;
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 18 * unit,
        3.6 + Math.random() * 2.6,
        i % 2 === 0 ? '#ffffff' : palette[(i + 3) % palette.length],
        0.34 + Math.random() * 0.18,
        emberKind,
        { gravity: 45 * unit, drag: 0.9, secondaryColor: pal?.glow ?? '#fde047', keepAll: true },
      );
    }
  }

  spawnCascadeBurst(
    row: number,
    col: number,
    cascade: number,
    color: CandyColor,
    metrics: BoardMetrics,
  ): void {
    const spec = computeCascadeBurstSpec(cascade);
    if (!spec.active) return;

    const rawCx = metrics.originX + (col + 0.5) * metrics.cellSize;
    // Only text needs an inset. Anchor the spray to the exact tile, even on an edge.
    this.spawnCascadeTextBurst(rawCx, metrics.originY + (row + 0.5) * metrics.cellSize, spec.cascade, metrics, color);

    if (!SHOW_CASCADE_COMBO_TEXT) return;

    const padX = Math.min(metrics.boardWidth * 0.28, metrics.cellSize * 1.45);
    const cx = Math.max(
      metrics.originX + padX,
      Math.min(metrics.originX + metrics.boardWidth - padX, rawCx),
    );
    const cy = Math.max(
      metrics.originY + metrics.cellSize * 0.7,
      metrics.originY + (row + 0.35) * metrics.cellSize,
    );

    // Replace previous floating cascade text popup so consecutive chain tiers escalate cleanly
    this.popups = this.popups.filter((p) => p.isCallout || (p.cascade ?? 0) < 2);
    const tier: 'big' | 'mega' = spec.cascade >= 3 ? 'mega' : 'big';
    this.popups.push({
      x: cx,
      y: cy - metrics.cellSize * 0.12,
      vx: 0,
      floatSpeed: 64 + Math.min(18, (spec.cascade - 2) * 5),
      text: spec.calloutText,
      color: spec.cascade >= 4 ? '#fff0a8' : '#fde047',
      candyColor: color,
      tier,
      cascade: spec.cascade,
      cascadeBadge: `${spec.cascade}×`,
      scale: 1.04 * spec.textScaleBoost,
      life: 0,
      maxLife: 1.06 + Math.min(0.28, (spec.cascade - 2) * 0.08),
      isCallout: false,
      hasHalo: true,
      seed: Math.random() * 100,
    });
  }

  hasActiveAnimation(): boolean {
    if (
      this.activeParticleCount > 0 ||
      this.poppingCandies.length > 0 ||
      this.shatter.wedges.length > 0 ||
      this.tileFlashes.length > 0 ||
      this.tileScalePulses.length > 0 ||
      this.landingSheens.length > 0 ||
      this.lasers.length > 0 ||
      this.lightnings.length > 0 ||
      this.fishes.length > 0 ||
      this.flyers.length > 0 ||
      this.flyerArrivals.length > 0 ||
      this.popups.length > 0 ||
      this.colorBombNovas.length > 0 ||
      this.toolProps.length > 0 ||
      this.blastJolts.length > 0 ||
      this.impactCracks.length > 0 ||
      this.matchBeams.length > 0 ||
      this.flourishes.length > 0 ||
      this.swapArcs.length > 0 ||
      this.juiceSplashes.length > 0 ||
      this.explosionBlooms.length > 0 ||
      this.explosionShockZones.length > 0 ||
      this.obstacleHits.length > 0 ||
      this.trauma > 0.01 ||
      Math.abs(this.kickX) > 0.08 ||
      Math.abs(this.kickY) > 0.08 ||
      Math.abs(this.camZoom - 1) > 0.0004 ||
      Math.abs(this.camZoomVel) > 0.004 ||
      this.cascadeEnergy > 0.02 ||
      this.boardFlash > 0.01 ||
      this.practiceNudge !== null ||
      this.practiceWin !== null ||
      this.winWave !== null ||
      this.boardDim !== null
    ) {
      return true;
    }
    return false;
  }

  drainArrivedObjectiveIds(): string[] {
    if (this.arrivedObjectiveIds.length === 0) return [];
    const out = this.arrivedObjectiveIds;
    this.arrivedObjectiveIds = [];
    return out;
  }

  getActiveExplosionCount(): number {
    return this.activeExplosions.length;
  }

  private retireExplosion(explosionId: number): void {
    compactInPlace(this.activeExplosions, (e) => e.id !== explosionId);
    compactInPlace(this.explosionBlooms, (b) => b.explosionId !== explosionId);
    if (this.activeParticleCount > 0) {
      for (let i = 0; i < POOL_SIZE; i++) {
        if (this.particles[i].active && this.particles[i].explosionId === explosionId) {
          this.particles[i].active = false;
          this.activeParticleCount--;
        }
      }
    }
  }

  /** Budget whole pairs before emission so density sampling cannot drop one arm. */
  private spawnStripedLaunch(
    x: number, y: number, cell: number, horizontal: boolean, pal: typeof CANDY_PALETTE[CandyColor],
  ): void {
    if (this.reducedMotion || this.particleLevel === 'off') return;
    this.spawnParticle(x, y, 0, 0, cell * 0.98, pal.glow, 0.34, 'shockwave-ring', {
      gravity: 0, drag: 1, secondaryColor: pal.light,
    });
    const full = this.particleLevel === 'full';
    const fan = computeStripedLaunchFan(cell, full);
    for (const spec of fan) {
      const col =
        spec.colorRole === 'pearl' ? '#ffffff'
        : spec.colorRole === 'light' ? pal.light
        : spec.colorRole === 'main' ? pal.main
        : pal.glow;
      const edge = spec.colorRole === 'pearl' ? pal.light : '#ffffff';
      for (const dir of [-1, 1]) {
        const vx = horizontal ? spec.alongSpeed * dir : spec.perpSpeed * dir;
        const vy = horizontal ? spec.perpSpeed * dir : spec.alongSpeed * dir;
        this.spawnParticle(x, y, vx, vy, spec.size, col, spec.life, spec.kind, {
          gravity: cell * spec.gravityFactor,
          drag: spec.drag,
          delay: spec.delay,
          secondaryColor: edge,
          keepAll: true,
        });
      }
    }
    // Crisp perpendicular jewel glints anchoring the origin flash
    for (const side of full ? [-1, 1] : [1]) {
      this.spawnParticle(
        x, y,
        horizontal ? 0 : side * cell * 2.35,
        horizontal ? side * cell * 2.35 : 0,
        cell * 0.16,
        pal.light,
        0.32,
        'star-burst',
        { gravity: 0, drag: 0.915, secondaryColor: '#ffffff', keepAll: true },
      );
    }
  }

  /** Emit once per distance crossed, even when one frame spans several marks. */
  private spawnStripedWake(l: ActiveLaser, previousLife: number, metrics: BoardMetrics): void {
    const from = computeStripedProjectileState(previousLife / l.maxLife).progress;
    const to = computeStripedProjectileState(l.life / l.maxLife).progress;
    const count = this.particleLevel === 'full' ? 6 : 3;
    const horizontal = l.orientation === 'h';
    const cells = horizontal ? metrics.cols : metrics.rows;
    const cell = metrics.cellSize;
    const span = computeStripedActiveSpanBounds(l.minIdx ?? 0, l.maxIdx ?? cells - 1, cells,
      horizontal ? metrics.originX : metrics.originY, cell);
    const cx = metrics.originX + (l.col + 0.5) * cell;
    const cy = metrics.originY + (l.row + 0.5) * cell;
    const tint = l.candyColor ? CANDY_PALETTE[l.candyColor] : undefined;
    const palGlow = tint?.glow ?? l.color;
    const palLight = tint?.light ?? '#ffffff';
    const palMain = tint?.main ?? l.color;
    const kinds: ParticleKind[] = ['sugar-crystal', 'confetti-ribbon', 'jelly-droplet', 'glow-ember'];
    for (let i = 0; i < count; i++) {
      const mark = (i + 0.5) / count;
      if (mark <= from || mark > to) continue;
      const kind = kinds[i % kinds.length];
      const vCone = 1.12 - mark * 0.34;
      const lateralMag = cell * (2.9 + (i % 3) * 0.68 + 0.5 * Math.sin(l.seed + i * 1.9)) * vCone;
      const lateral = (i % 2 ? -1 : 1) * lateralMag;
      const col = kind === 'glow-ember' ? '#ffffff' : i % 3 === 0 ? palLight : i % 3 === 1 ? palGlow : palMain;
      const edge = kind === 'glow-ember' ? palGlow : '#ffffff';
      const size =
        kind === 'confetti-ribbon' ? cell * 0.13
        : kind === 'jelly-droplet' ? cell * 0.115
        : kind === 'glow-ember' ? cell * 0.12
        : cell * 0.145;
      for (const dir of [-1, 1]) {
        const edgePx = dir < 0 ? span.startPx : span.endPx;
        const distance = edgePx - (horizontal ? cx : cy);
        const along = distance * mark;
        const across = lateral * dir * 0.04;
        const slipSpeed = dir * Math.min(cell * 3.1, Math.abs(distance) * (0.45 + (1 - mark) * 0.85) * 3.2);
        this.spawnParticle(
          cx + (horizontal ? along : across),
          cy + (horizontal ? across : along),
          horizontal ? slipSpeed : lateral * dir,
          horizontal ? lateral * dir : slipSpeed,
          size,
          col,
          0.35 + mark * 0.13,
          kind,
          {
            gravity: cell * (kind === 'confetti-ribbon' ? 1.85 : kind === 'jelly-droplet' ? 2.4 : 0.75),
            drag: kind === 'confetti-ribbon' ? 0.915 : 0.935,
            secondaryColor: edge,
            keepAll: true,
          },
        );
      }
    }
  }

  private pushLaser(laser: ActiveLaser): void {
    compactInPlace(this.lasers, (l) => l.life < l.maxLife);
    while (this.lasers.length >= MAX_CONCURRENT_PRACTICAL_EFFECTS) {
      this.lasers.shift();
    }
    this.lasers.push(laser);
  }

  private pushLightning(bolt: Omit<ActiveLightning, 'sparkTargets'>, metrics: BoardMetrics): void {
    compactInPlace(this.lightnings, (l) => l.life < l.maxLife);
    while (this.lightnings.length >= MAX_CONCURRENT_PRACTICAL_EFFECTS) {
      this.lightnings.shift();
    }
    const limit = this.reducedMotion || this.particleLevel === 'off' ? 0 : this.particleLevel === 'full' ? 8 : 4;
    const sparkTargets = new Set(selectMagicWandNovaIndices(bolt.targets.length, limit));
    this.lightnings.push({ ...bolt, sparkTargets });
    if (!limit) return;

    const cell = metrics.cellSize;
    const sx = metrics.originX + (bolt.fromCol + 0.5) * cell;
    const sy = metrics.originY + (bolt.fromRow + 0.5) * cell;
    this.spawnPrismSpray(sx, sy, cell, bolt.seed, limit / 2, 0, 0);

    // Sample across the whole set, retaining each original index for its launch time.
    for (const index of sparkTargets) {
      const t = bolt.targets[index];
      const dx = t.col - bolt.fromCol;
      const dy = t.row - bolt.fromRow;
      const distance = Math.hypot(dx, dy);
      if (!distance) continue;
      const { arrival } = lightningTravel(0, bolt.flightDuration, distance, index);
      this.spawnPrismSpray(sx + dx * cell, sy + dy * cell, cell,
        Math.atan2(dy, dx), limit / 2, arrival, index);
    }
  }

  /** Alternate material after scaling the count so small bursts still have both light and solid pieces. */
  private spawnPrismSpray(
    x: number, y: number, cell: number, angle: number, count: number, delay: number, colorIndex: number,
  ): void {
    const colors = MAGIC_WAND_PRISM_PALETTE;
    for (let i = 0; i < count; i++) {
      const heading = angle + i * Math.PI * 2 / count;
      const kind = PRISM_KINDS[i % PRISM_KINDS.length];
      const electric = kind === 'lightning-bolt' || kind === 'lightning-spark';
      const speed = cell * (electric ? 4.5 : 2.8);
      this.spawnParticle(
        x, y, Math.cos(heading) * speed, Math.sin(heading) * speed,
        cell * (electric ? 0.105 : 0.14), colors[(colorIndex + i) % colors.length],
        electric ? 0.26 : 0.4, kind,
        { gravity: electric ? 0 : cell * 4, drag: 0.93, delay, keepAll: true },
      );
    }
  }

  private pushColorBombNova(nova: ActiveColorBombNova): void {
    compactInPlace(this.colorBombNovas, (n) => n.life < n.maxLife);
    while (this.colorBombNovas.length >= MAX_CONCURRENT_PRACTICAL_EFFECTS) {
      // Prefer evicting an accompanying target nova so the main origin supernova stays visible
      const targetIdx = this.colorBombNovas.findIndex((n) => n.accompaniesStrike);
      if (targetIdx >= 0) {
        this.colorBombNovas.splice(targetIdx, 1);
      } else {
        this.colorBombNovas.shift();
      }
    }
    this.colorBombNovas.push(nova);
  }

  private pushMatchBeam(beam: ActiveMatchBeam): void {
    compactInPlace(this.matchBeams, (b) => b.life < b.maxLife);
    while (this.matchBeams.length >= MAX_CONCURRENT_PRACTICAL_EFFECTS) {
      this.matchBeams.shift();
    }
    this.matchBeams.push(beam);
  }

  private addFlourish(
    kind: FlourishKind, x: number, y: number, r: number, colors: readonly string[], count: number, maxLife: number,
    options?: { delay?: number; angle?: number },
  ): void {
    if (this.particleLevel === 'off' || this.reducedMotion || this.simplifiedParticles) return;
    if (this.flourishes.length >= MAX_FLOURISHES) this.flourishes.shift();
    this.flourishes.push({
      kind, x, y, r, colors, count, maxLife, angle: options?.angle, life: -(this.impactDelay + (options?.delay ?? 0)),
    });
  }

  private pushExplosionBloom(bloom: ActiveExplosionBloom): void {
    compactInPlace(this.explosionBlooms, (b) => b.life < b.maxLife);
    while (this.explosionBlooms.length >= MAX_CONCURRENT_PRACTICAL_EFFECTS) {
      const nonSlotIdx = this.explosionBlooms.findIndex((b) => b.explosionId === undefined);
      if (nonSlotIdx >= 0) {
        this.explosionBlooms.splice(nonSlotIdx, 1);
      } else {
        this.explosionBlooms.shift();
      }
    }
    this.explosionBlooms.push(bloom);
  }

  private acquireExplosionSlot(): number | null {
    compactInPlace(this.activeExplosions, (e) => e.life < e.maxLife);
    if (this.activeExplosions.length >= MAX_CONCURRENT_EXPLOSION_EFFECTS) {
      const oldest = this.activeExplosions[0];
      if (!oldest || oldest.life < 0.22) {
        return null;
      }
      this.retireExplosion(oldest.id);
    }
    const id = this.nextExplosionId++;
    this.activeExplosions.push({ id, life: 0, maxLife: 1.12 });
    return id;
  }

  spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    color: string,
    maxLife: number,
    kind: ParticleKind = 'jelly-droplet',
    options?: {
      gravity?: number;
      drag?: number;
      restitution?: number;
      secondaryColor?: string;
      explosionId?: number;
      delay?: number;
      cascadeWave?: number;
      candy?: ShatterKey;
      /** The caller already scaled its count to the particle setting, so keep every one. */
      keepAll?: boolean;
    },
  ): void {
    const stride = computeParticleSpawnStride(this.particleLevel);
    if (stride === 0 || (this.simplifiedParticles && DECORATIVE_PARTICLES.has(kind))) return;
    if (kind !== 'shockwave-ring' && stride > 1 && !options?.keepAll) {
      const slot = this.particleSpawnCounter % stride;
      this.particleSpawnCounter = (this.particleSpawnCounter + 1) % stride;
      if (slot !== 0) return;
    }
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % POOL_SIZE;
    if (!p.active) {
      this.activeParticleCount++;
    }
    p.active = true;
    p.explosionId = options?.explosionId ?? 0;
    p.cascadeWave = options?.cascadeWave;
    p.candy = options?.candy;
    p.restitution = options?.restitution;
    p.lastBounceLife = undefined;
    p.bounceX = x;
    p.bounceY = y;
    p.bounceSurface = 'floor';
    p.bounceCount = 0;
    p.x = x;
    p.y = y;
    p.prevX = x;
    p.prevY = y;
    p.vx = vx;
    p.vy = vy;
    p.gravity =
      options?.gravity ??
      (kind === 'smoke-puff'
        ? -64
        : kind === 'lightning-bolt'
          ? 0
          : kind === 'glow-ember' || kind === 'bubble'
            ? -95
            : kind === 'petal-spark'
              ? 75
              : kind === 'confetti-ribbon'
                ? 190
                : kind === 'candy-shard'
                  ? 540
                  : kind === 'crumb'
                    ? 520
                    : 460);
    p.drag =
      options?.drag ??
      (kind === 'smoke-puff'
        ? 0.925
        : kind === 'lightning-bolt'
          ? 0.9
          : kind === 'confetti-ribbon'
            ? 0.94
            : kind === 'petal-spark'
              ? 0.955
              : kind === 'candy-shard'
                ? 0.968
                : 0.975);
    p.size = computeScaledParticleSize(size);
    p.color = color;
    p.secondaryColor = options?.secondaryColor ?? '#ffffff';
    p.alpha = particleOpacity(kind, 0);
    p.life = 0;
    p.maxLife = maxLife;
    p.kind = kind;
    p.rotation =
      kind === 'shockwave-ring'
        ? 0
        : kind === 'lightning-bolt' && (vx !== 0 || vy !== 0)
          ? Math.atan2(vy, vx)
          : Math.random() * Math.PI * 2;
    p.seed = p.rotation * 1.7 + maxLife * 13;
    p.vRot =
      kind === 'shockwave-ring' || kind === 'lightning-bolt'
        ? 0
        : kind === 'smoke-puff'
          ? (Math.random() - 0.5) * 1.8
          : (Math.random() - 0.5) *
            (kind === 'confetti-ribbon'
              ? 14
              : kind === 'candy-shard'
                ? 12.5
                : kind === 'petal-spark'
                  ? 11.5
                  : 9);
    p.life = -(this.impactDelay + (options?.delay ?? 0));
    if (p.life < 0) p.alpha = 0;
  }

  private spawnBlastSpray(
    x: number, y: number, cell: number, radius: number, density: number, color: CandyColor, explosionId: number,
  ): void {
    const stride = computeParticleSpawnStride(this.particleLevel);
    if (this.reducedMotion || !stride) return;
    const pal = CANDY_PALETTE[color];
    const scale = Math.max(0.35, Math.min(1, radius / 1.6));
    const phase = Math.random() * Math.PI * 2;
    // Size each fan before laying out angles. Sampling every fourth particle
    // afterwards would select the same material over and over.
    const budget = density / stride;
    const drops = Math.round(12 * budget * (0.6 + 0.4 * scale));
    const pieces = Math.round(12 * budget * (0.5 + 0.5 * scale));
    const embers = Math.round(4 * budget);
    const candy: ShatterKey = { color, special: 'none' };
    for (let i = 0; i < drops; i++) {
      const a = phase + (i + Math.random() * 0.3) * Math.PI * 2 / drops;
      const miniature = i % 2 === 0;
      const speed = cell * ((miniature ? 6 : 4) + Math.random() * 2.5) * scale;
      this.spawnParticle(
        x + Math.cos(a) * cell * 0.12, y + Math.sin(a) * cell * 0.12,
        Math.cos(a) * speed, Math.sin(a) * speed - cell * scale,
        cell * (0.14 + Math.random() * 0.12) * scale, i % 2 ? pal.glow : pal.main,
        0.5 + Math.random() * 0.22, 'jelly-droplet',
        { gravity: cell * (miniature ? 14 : 9), drag: 0.956, secondaryColor: pal.light,
          candy: miniature ? candy : undefined, explosionId, keepAll: true },
      );
    }

    if (this.simplifiedParticles) return;

    // Launch fragments where the expanding shockwave actually is at release.
    // The heavier chips fall away while the stars hang just outside the rim.
    for (let i = 0; i < pieces; i++) {
      const a = phase + (i + 0.5) * Math.PI * 2 / pieces;
      const fraction = 0.43 + 0.48 * Math.random();
      const reach = cell * radius * fraction;
      const kind = i % 3 === 0 ? 'star-burst' : i % 3 === 1 ? 'candy-shard' : 'sugar-crystal';
      const star = kind === 'star-burst';
      const speed = cell * (star ? 1.65 : 2.8 + Math.random() * 1.8) * scale;
      this.spawnParticle(
        x + Math.cos(a) * reach, y + Math.sin(a) * reach,
        Math.cos(a) * speed, Math.sin(a) * speed - cell * (star ? 0.3 : 1.1),
        cell * (0.14 + Math.random() * 0.075) * scale,
        star ? '#ffe183' : kind === 'candy-shard' ? pal.main : pal.glow,
        (star ? 0.38 : 0.5) + Math.random() * 0.16, kind,
        { delay: blastArrivalSeconds(fraction), gravity: cell * (star ? 1.5 : 9),
          drag: star ? 0.94 : 0.965, secondaryColor: star ? '#ffffff' : pal.light, explosionId, keepAll: true },
      );
    }

    for (let i = 0; i < embers; i++) {
      const a = phase + i * Math.PI * 2 / embers;
      const speed = cell * (1.6 + Math.random()) * scale;
      this.spawnParticle(
        x, y, Math.cos(a) * speed, Math.sin(a) * speed - cell * 1.4,
        cell * 0.12 * scale, i % 2 ? pal.light : '#ffcf6b', 0.64 + Math.random() * 0.16, 'glow-ember',
        { delay: 0.12 + i * 0.025, gravity: -cell * 1.5, drag: 0.95, explosionId, keepAll: true },
      );
    }
  }

  /** Smoke left by a blast: a billowing outer collar rolls outward while softer crown plumes curl upward. */
  private spawnBlastSmoke(
    x: number,
    y: number,
    cellSize: number,
    radius: number,
    density: number,
    tint: string,
    explosionId: number,
  ): void {
    if (this.reducedMotion || this.particleLevel === 'off' || this.simplifiedParticles) return;
    const full = this.particleLevel === 'full';
    const ring = Math.max(2, Math.round((full ? 7 : 4) * density * density));
    const rising = Math.max(1, Math.round((full ? 3 : 1) * density * density));
    const reach = cellSize * Math.min(2.4, radius);
    const turn = Math.random() * Math.PI * 2;
    const radiusScale = Math.min(1.28, 0.62 + radius * 0.26);
    for (let i = 0; i < ring + rising; i++) {
      const rolls = i < ring;
      const idx = rolls ? i : i - ring;
      const total = rolls ? ring : rising;
      const ang = turn + (Math.PI * 2 * idx) / total + (Math.random() - 0.5) * 0.45;
      const start = reach * (rolls ? 0.26 : 0.1);
      // Alternating hero billows and smaller satellite wisps give the collar an organic silhouette
      const isHero = rolls ? idx % 2 === 0 : idx === 0;
      const speed = rolls
        ? reach * (isHero ? 2.15 + Math.random() * 0.7 : 1.55 + Math.random() * 0.65)
        : reach * (0.32 + Math.random() * 0.34);
      const puffSize = cellSize * (rolls
        ? (isHero ? 0.64 + Math.random() * 0.26 : 0.46 + Math.random() * 0.2)
        : 0.58 + Math.random() * 0.28) * radiusScale;
      const delay = rolls ? 0.04 + (idx % 3) * 0.018 : 0.11 + idx * 0.022;
      // Keep delay + maxLife <= 1.2s so blasts always clear cleanly within a single window
      const maxLife = rolls
        ? 0.84 + Math.random() * 0.18
        : 0.88 + Math.random() * 0.14;
      // Whisper-tint each blast puff with the candy's color for cohesive, jewel-like plumes
      const puffColor = blendHexColors(BLAST_SMOKE_COLOR, tint, isHero ? 0.22 : 0.14);
      this.spawnParticle(
        x + Math.cos(ang) * start,
        y + Math.sin(ang) * start,
        Math.cos(ang) * speed,
        Math.sin(ang) * speed - (rolls ? cellSize * 0.16 : cellSize * 0.82),
        puffSize,
        puffColor,
        maxLife,
        'smoke-puff',
        {
          gravity: -cellSize * (rolls ? 0.75 : 1.25),
          drag: rolls ? 0.885 : 0.915,
          secondaryColor: tint,
          explosionId,
          delay,
          keepAll: true,
        },
      );
    }
  }

  spawnTapRipple(x: number, y: number, color = '#f472b6', size = 34): void {
    this.spawnParticle(x, y, 0, 0, size, color, 0.3, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
    });
    for (let i = 0; i < 5; i++) {
      const ang = (Math.PI * 2 * i) / 5 + Math.random() * 0.4;
      const spd = 45 + Math.random() * 55;
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 15,
        4 + Math.random() * 3,
        '#ffffff',
        0.32,
        'star-burst',
        { gravity: 60 },
      );
    }
  }

  /**
   * Triggers a Starburst Nova rose-crimson guiding pulse from `from` -> `to`
   * when a player attempts a non-guided move during a locked practice lesson.
   */
  triggerPracticeNudge(
    from: GridPos,
    to: GridPos,
    metrics: BoardMetrics,
    denied: readonly GridPos[] = [],
  ): void {
    this.practiceStartTime = this.time;
    this.practiceNudge = { from, to, denied, life: 0, maxLife: 0.72 };
    if (this.reducedMotion || this.particleLevel === 'off') return;
    const fx = metrics.originX + (from.col + 0.5) * metrics.cellSize;
    const fy = metrics.originY + (from.row + 0.5) * metrics.cellSize;
    const tx = metrics.originX + (to.col + 0.5) * metrics.cellSize;
    const ty = metrics.originY + (to.row + 0.5) * metrics.cellSize;
    this.spawnParticle(fx, fy, 0, 0, metrics.cellSize * 1.06, '#ffe4e6', 0.42, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#e11d48',
    });
    this.spawnParticle(tx, ty, 0, 0, metrics.cellSize * 0.96, '#fb7185', 0.38, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#ffe4e6',
    });
    const novaPalette = ['#f43f5e', '#fb923c', '#facc15', '#fef08a', '#ffffff'] as const;
    const sparkCount = this.particleLevel === 'reduced' ? 6 : 10;
    const dx = tx - fx;
    const dy = ty - fy;
    for (let i = 0; i < sparkCount; i++) {
      const frac = sparkCount > 1 ? i / (sparkCount - 1) : 0.5;
      const px = fx + dx * frac * 0.42;
      const py = fy + dy * frac * 0.42;
      const speedBoost = 1.65 + frac * 1.45;
      const hue = novaPalette[i % novaPalette.length];
      this.spawnParticle(
        px,
        py,
        dx * speedBoost + (i % 2 === 0 ? 14 : -14),
        dy * speedBoost - 12,
        3.8 + (i % 3) * 1.1,
        hue,
        0.36 + frac * 0.14,
        i % 3 === 0 ? 'glow-ember' : 'star-burst',
        { gravity: 28, drag: 0.93, secondaryColor: '#fef08a', keepAll: true },
      );
    }
  }

  /** Replays the demo's match light, comets and arrival ring over the player's own guided match. */
  startPracticeWin(
    target: GridPos,
    patternCells: readonly GridPos[],
    color: CandyColor,
    special: SpecialType | null,
  ): void {
    if (this.reducedMotion || this.particleLevel === 'off') return;
    const { patternCells: cells, edges } = computePracticeFormationEdges(patternCells, null, target);
    this.practiceWin = { target, cells, edges, color, special, life: 0 };
  }

  /**
   * Celebratory rose-crimson Starburst Nova shockwaves, starlets & rose-gold ribbon fountain
   * fired when a player completes an interactive practice step (guided swap or booster tap).
   */
  spawnPracticeStepCelebration(
    origin: GridPos,
    patternCells: readonly GridPos[],
    metrics: BoardMetrics,
    calloutText?: string,
  ): void {
    const ox = metrics.originX + (origin.col + 0.5) * metrics.cellSize;
    const oy = metrics.originY + (origin.row + 0.5) * metrics.cellSize;
    if (calloutText) {
      // Leave the guided match and its burst visible, even near the top row.
      const clearance = metrics.cellSize * 1.35;
      const above = oy - clearance;
      this.popups.push({
        x: ox,
        y: above >= metrics.originY + metrics.cellSize * 0.5 ? above : oy + clearance,
        vx: 0,
        floatSpeed: 54,
        text: calloutText,
        color: '#ffe4e6',
        scale: 1.08,
        life: 0,
        maxLife: 1.02,
        isCallout: true,
        tier: 'big',
        hasHalo: true,
        seed: (origin.row * 7 + origin.col * 13) % 100,
      });
    }
    if (this.reducedMotion || this.particleLevel === 'off') return;
    const ringSize = Math.max(46, metrics.cellSize * 1.32);
    const novaPalette = ['#f43f5e', '#fb7185', '#facc15', '#fef08a', '#ffffff'] as const;

    // Dual staggered rose-gold shockwave rings at the completed practice anchor
    this.spawnParticle(ox, oy, 0, 0, ringSize, '#f43f5e', 0.52, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#ffe4e6',
    });
    this.spawnParticle(ox, oy, 0, 0, ringSize * 0.86, '#facc15', 0.44, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#ffffff',
    });

    // Radiant Starburst Nova star, petal & fluttering rose-gold ribbon fountain
    // This plays once per lesson step, so it can afford more sparks than a regular match.
    const burstCount = this.particleLevel === 'reduced' ? 16 : 26;
    for (let i = 0; i < burstCount; i++) {
      const ang = (Math.PI * 2 * i) / burstCount + (i % 2 === 0 ? 0.12 : -0.12);
      const spd = 96 + (i % 4) * 44;
      const hue = novaPalette[i % novaPalette.length];
      const kind: ParticleKind =
        i % 3 === 0 ? 'confetti-ribbon' : i % 3 === 1 ? 'petal-spark' : 'star-burst';
      this.spawnParticle(
        ox,
        oy,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - (kind === 'confetti-ribbon' ? 68 : 30),
        kind === 'confetti-ribbon' ? 6.4 + (i % 3) * 1.4 : 5.2 + (i % 3) * 1.9,
        hue,
        0.54 + (i % 3) * 0.1,
        kind,
        { gravity: kind === 'confetti-ribbon' ? 135 : 115, drag: 0.94, keepAll: true },
      );
    }

    // Harmonic outward Starburst Nova ring & sparkle flourish across each cell of the mastered formation
    const seen = new Set<string>([`${origin.row},${origin.col}`]);
    for (let idx = 0; idx < patternCells.length; idx++) {
      const cell = patternCells[idx];
      const key = `${cell.row},${cell.col}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const cx = metrics.originX + (cell.col + 0.5) * metrics.cellSize;
      const cy = metrics.originY + (cell.row + 0.5) * metrics.cellSize;
      const hue = novaPalette[idx % novaPalette.length];
      this.spawnParticle(cx, cy, 0, 0, metrics.cellSize * 0.74, hue, 0.38, 'shockwave-ring', {
        gravity: 0,
        drag: 1,
        secondaryColor: '#e11d48',
      });
      for (let s = 0; s < 2; s++) {
        const sa = idx * 1.1 + s * Math.PI + 0.4;
        const spd = 38 + s * 24;
        this.spawnParticle(
          cx,
          cy,
          Math.cos(sa) * spd,
          Math.sin(sa) * spd - 22,
          4.4 + s * 1.5,
          s === 0 ? '#ffffff' : hue,
          0.44,
          s === 0 ? 'star-burst' : 'petal-spark',
          { gravity: 72, drag: 0.95, keepAll: true },
        );
      }
    }

    // Ascending rose-white & gold starlight spiral rising above the completed practice anchor
    if (this.particleLevel === 'full') {
      for (let h = 0; h < 8; h++) {
        const spiralAng = (h / 8) * Math.PI * 2;
        const radius = metrics.cellSize * (0.16 + (h % 2) * 0.14);
        this.spawnParticle(
          ox + Math.cos(spiralAng) * radius,
          oy + Math.sin(spiralAng) * radius * 0.5,
          Math.cos(spiralAng + 1.1) * 52,
          -96 - h * 14,
          4.2 + (h % 3) * 1.1,
          h % 2 === 0 ? '#ffe4e6' : '#fef08a',
          0.62 + (h % 3) * 0.08,
          h % 2 === 0 ? 'glow-ember' : 'star-burst',
          { gravity: -68, drag: 0.94, secondaryColor: '#fb7185', keepAll: true },
        );
      }
    }
    this.boardFlash = Math.max(this.boardFlash, 0.14);
    this.boardFlashColor = '#ffe4e6';
  }

  spawnSpecialFallSpark(x: number, y: number, color: CandyColor): void {
    if (this.particleLevel === 'off') return;
    const pal = CANDY_PALETTE[color];
    this.spawnParticle(
      x + (Math.random() - 0.5) * 12,
      y + (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 28,
      -26 - Math.random() * 24,
      2.8 + Math.random() * 1.8,
      Math.random() < 0.45 ? '#ffffff' : pal.light,
      0.32 + Math.random() * 0.14,
      Math.random() < 0.5 ? 'star-burst' : 'glow-ember',
      { gravity: -28, drag: 0.92, secondaryColor: pal.glow },
    );
  }

  spawnLandingPuff(_x: number, _y: number, _color: string, _intensity = 1): void {
    // Intentionally disabled: keep tile transitions crisp without landing dot particles
  }

  spawnHammerProp(
    row: number,
    col: number,
    metrics: BoardMetrics,
    launchOrigin?: { x: number; y: number } | null,
  ): void {
    const cx = metrics.originX + (col + 0.5) * metrics.cellSize;
    const cy = metrics.originY + (row + 0.5) * metrics.cellSize;
    this.toolProps.push({
      kind: 'hammer',
      x: cx,
      y: cy,
      fromX: launchOrigin && Number.isFinite(launchOrigin.x) ? launchOrigin.x : undefined,
      fromY: launchOrigin && Number.isFinite(launchOrigin.y) ? launchOrigin.y : undefined,
      cellSize: metrics.cellSize,
      color: '#f472b6',
      smashColor: this.poppingCandies.find((pc) => pc.x === cx && pc.y === cy)?.color,
      life: 0,
      maxLife: HAMMER_DURATION,
    });
  }

  spawnBrushProp(
    row: number,
    col: number,
    color: CandyColor,
    metrics: BoardMetrics,
    launchOrigin?: { x: number; y: number } | null,
  ): void {
    const cx = metrics.originX + (col + 0.5) * metrics.cellSize;
    const cy = metrics.originY + (row + 0.5) * metrics.cellSize;
    this.toolProps.push({
      kind: 'brush',
      x: cx,
      y: cy,
      fromX: launchOrigin && Number.isFinite(launchOrigin.x) ? launchOrigin.x : undefined,
      fromY: launchOrigin && Number.isFinite(launchOrigin.y) ? launchOrigin.y : undefined,
      cellSize: metrics.cellSize,
      color: CANDY_PALETTE[color].glow,
      life: 0,
      maxLife: 0.56,
    });
  }

  spawnCandyUfoFlight(
    targets: GridPos[],
    metrics: BoardMetrics,
    duration = 0.96,
    launchOrigin?: { x: number; y: number } | null,
  ): void {
    const pts = targets.map((t) => ({
      x: metrics.originX + (t.col + 0.5) * metrics.cellSize,
      y: metrics.originY + (t.row + 0.5) * metrics.cellSize,
    }));
    this.toolProps.push({
      kind: 'ufo',
      x: metrics.originX - metrics.cellSize * 0.8,
      y: metrics.originY + metrics.boardHeight * 0.25,
      fromX: launchOrigin && Number.isFinite(launchOrigin.x) ? launchOrigin.x : undefined,
      fromY: launchOrigin && Number.isFinite(launchOrigin.y) ? launchOrigin.y : undefined,
      cellSize: metrics.cellSize,
      color: '#38bdf8',
      targets: pts,
      boardOriginX: metrics.originX,
      boardWidth: metrics.boardWidth,
      life: 0,
      maxLife: duration,
    });
  }

  /**
   * Queues or refreshes a tile impact flash so overlapping cascades never stack additive whiteout.
   */
  pushTileFlash(
    row: number,
    col: number,
    color: string,
    maxLife = CLEAR_TILE_FLASH_DURATION,
    delay = CLEAR_TILE_FLASH_DELAY,
    opacity = CLEAR_TILE_FLASH_OPACITY,
  ): void {
    delay += this.impactDelay;
    const existing = this.tileFlashes.find((tf) => tf.row === row && tf.col === col);
    if (existing) {
      existing.color = color;
      existing.life = 0;
      existing.delay = delay;
      existing.maxLife = Math.max(existing.maxLife, maxLife);
      existing.opacity = opacity;
      return;
    }
    this.tileFlashes.push({ row, col, color, life: 0, delay, maxLife, opacity });
  }

  /**
   * Queues or refreshes an elastic background-tile scale pulse when an item explodes,
   * keeping one bounded pulse per cell and preserving the stronger intensity.
   */
  pushTileScalePulse(
    row: number,
    col: number,
    intensity = 1,
    delay = TILE_EXPLOSION_SCALE_DELAY,
    maxLife = TILE_EXPLOSION_SCALE_DURATION,
    color = '#ffffff',
  ): void {
    const safeIntensity = Math.max(0.5, Math.min(1.5, intensity));
    const safeDelay = Math.max(0, delay) + this.impactDelay;
    const existing = this.tileScalePulses.find((tp) => tp.row === row && tp.col === col);
    if (existing) {
      existing.intensity = Math.max(existing.intensity, safeIntensity);
      existing.delay = Math.min(existing.delay, safeDelay);
      existing.life = 0;
      existing.maxLife = Math.max(existing.maxLife, maxLife);
      existing.color = color;
      return;
    }
    this.tileScalePulses.push({
      row,
      col,
      color,
      intensity: safeIntensity,
      life: 0,
      delay: safeDelay,
      maxLife,
    });
  }

  /**
   * Emits a sleek elliptical floor-contact reflection ripple beneath heavy gravity touchdowns
   * without adding noisy dot particles.
   */
  spawnLandingSheen(
    row: number,
    col: number,
    color: CandyColor,
    impact: number,
    metrics: BoardMetrics,
  ): void {
    if (this.reducedMotion || this.particleLevel === 'off') return;
    if (this.landingSheens.length >= 24) {
      this.landingSheens.shift();
    }
    const pal = CANDY_PALETTE[color] ?? CANDY_PALETTE.yellow;
    const baseX = metrics.originX + (col + 0.5) * metrics.cellSize;
    const baseY = metrics.originY + (row + 0.5) * metrics.cellSize + metrics.cellSize * 0.31 * CANDY_ITEM_SCALE;
    const clampedImpact = Math.max(0.2, Math.min(1, impact));
    this.landingSheens.push({
      x: baseX,
      y: baseY,
      cellSize: metrics.cellSize,
      color: pal.light,
      intensity: clampedImpact,
      life: 0,
      maxLife: 0.24,
    });
  }

  /**
   * Anchors the expanding sugar arcs at the point of impact.
   */
  spawnJuiceSplash(
    x: number,
    y: number,
    size: number,
    color: CandyColor,
    isSpecialBurst = false,
    delay = 0,
  ): ActiveJuiceSplash | undefined {
    if (this.particleLevel === 'off') return;
    if (this.juiceSplashes.length >= 64) {
      this.juiceSplashes.shift();
    }
    const pal = CANDY_PALETTE[color];
    const splash = {
      x,
      y,
      size,
      color: pal.main,
      darkColor: pal.dark,
      lightColor: pal.light,
      glowColor: pal.glow,
      seed: ((x * 0.137 + y * 0.293 + this.time * 11.3) % 97) + 1,
      isSpecialBurst,
      life: -(this.impactDelay + Math.max(0, delay)),
      maxLife: isSpecialBurst ? 0.56 : 0.48,
    };
    this.juiceSplashes.push(splash);
    return splash;
  }

  /** Two mirrored fans peel away from the swap, then settle at the new rims. */
  private spawnSwapFan(
    pos: GridPos, other: GridPos, color: CandyColor, metrics: BoardMetrics, combo: boolean, landing: boolean,
  ): void {
    if (this.reducedMotion || this.particleLevel === 'off') return;
    const s = metrics.cellSize;
    const cx = metrics.originX + (pos.col + 0.5) * s;
    const cy = metrics.originY + (pos.row + 0.5) * s;
    const heading = Math.atan2(pos.row - other.row, pos.col - other.col);
    const pal = CANDY_PALETTE[color];
    const count = (this.particleLevel === 'full' ? 5 : 2) + (combo ? 1 : 0);
    const reach = landing ? 0.36 : 0.22;
    for (let i = 0; i < count; i++) {
      const fraction = i / (count - 1) - 0.5;
      const angle = heading + fraction * (landing ? 2.9 : 2.1) + (Math.random() - 0.5) * 0.16;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const star = i === 0 || (combo && i === count - 1);
      const kind = star ? 'star-burst' : i % 2 ? 'jelly-droplet' : 'sugar-crystal';
      const speed = s * (landing ? 1.2 : 2.3) * (combo ? 1.25 : 1) * (0.85 + Math.random() * 0.3);
      this.spawnParticle(
        cx + dx * s * reach, cy + dy * s * reach,
        dx * speed, dy * speed - s * 0.34,
        s * (star ? 0.135 : 0.103), star ? (combo ? '#ffce48' : pal.glow) : pal.main,
        (landing ? 0.21 : 0.28) + Math.random() * 0.07, kind,
        { gravity: s * (star ? 1 : 4), drag: 0.925, secondaryColor: star ? '#fff' : pal.light, keepAll: true },
      );
    }
  }

  /** At the crossing the two candies pass on opposite sides of the seam.
   * Use the same pose as the ribbon so each jet follows its candy's colour. */
  private spawnSwapCrossing(arc: ActiveSwapArc): void {
    if (this.reducedMotion || this.particleLevel === 'off') return;
    const s = arc.cellSize;
    const delta = { row: (arc.by - arc.ay) / s, col: (arc.bx - arc.ax) / s };
    const { lead, partner } = computeSwapArcState(0.5, delta, { row: 0, col: 0 }, arc.isCombo);
    const heading = Math.atan2(lead.y - partner.y, lead.x - partner.x);
    const count = this.particleLevel === 'reduced' ? 2 : arc.isCombo ? 4 : 3;
    for (const first of [true, false]) {
      const pose = first ? lead : partner;
      const light = first ? arc.colorA : arc.colorB;
      const glow = first ? arc.glowA : arc.glowB;
      for (let i = 0; i < count; i++) {
        const angle = heading + (first ? 0 : Math.PI) + (i / (count - 1) - 0.5) * 1.25;
        const speed = s * (arc.isCombo ? 3.7 : 2.8) * (0.85 + 0.3 * Math.random());
        const kind = i === 0 ? 'star-burst' : i === 3 ? 'petal-spark' : 'jelly-droplet';
        this.spawnParticle(
          arc.ax + pose.x * s, arc.ay + pose.y * s,
          Math.cos(angle) * speed, Math.sin(angle) * speed - s * 0.35,
          s * (i === 0 ? 0.14 : 0.115), glow, 0.27 + i * 0.026, kind,
          { gravity: s * (i === 0 ? 0.8 : 5), drag: 0.93, secondaryColor: i === 0 ? '#fff' : light, keepAll: true },
        );
      }
    }
  }

  spawnSwapArc(
    a: GridPos,
    b: GridPos,
    colorA: CandyColor,
    colorB: CandyColor,
    metrics: BoardMetrics,
    isCombo = false,
    initialProgress = 0,
    handoff?: SwapHandoff,
  ): void {
    const ax = metrics.originX + (a.col + 0.5) * metrics.cellSize;
    const ay = metrics.originY + (a.row + 0.5) * metrics.cellSize;
    const bx = metrics.originX + (b.col + 0.5) * metrics.cellSize;
    const by = metrics.originY + (b.row + 0.5) * metrics.cellSize;
    const duration = swapDuration(isCombo);
    const palA = CANDY_PALETTE[colorA];
    const palB = CANDY_PALETTE[colorB];
    this.swapArcs.push({
      ax,
      ay,
      bx,
      by,
      colorA: palA.light,
      colorB: palB.light,
      glowA: palA.glow,
      glowB: palB.glow,
      cellSize: metrics.cellSize,
      midBurstSpawned: false,
      handoff,
      isCombo,
      life: initialProgress * duration,
      maxLife: duration + 0.055,
    });

    this.spawnSwapFan(a, b, colorA, metrics, isCombo, false);
    this.spawnSwapFan(b, a, colorB, metrics, isCombo, false);
  }

  spawnSwapSettleSpark(
    a: GridPos,
    b: GridPos,
    colorAtA: CandyColor,
    colorAtB: CandyColor,
    metrics: BoardMetrics,
    isCombo = false,
  ): void {
    this.spawnSwapFan(a, b, colorAtA, metrics, isCombo, true);
    this.spawnSwapFan(b, a, colorAtB, metrics, isCombo, true);
  }

  /**
   * Spawns luminous sugar-energy ribbons linking matched candies together (intensifying on Special forges).
   */
  spawnMatchBeams(matches: MatchGroup[], metrics: BoardMetrics): void {
    for (const m of matches) {
      if (m.cells.length < 3) continue;
      const pal = CANDY_PALETTE[m.color];
      // Order cells smoothly along their primary axis so ribbons never zigzag
      const ordered = [...m.cells].sort((p1, p2) =>
        p1.row === p2.row ? p1.col - p2.col : p1.row - p2.row,
      );
      const points = ordered.map((p) => ({
        x: metrics.originX + (p.col + 0.5) * metrics.cellSize,
        y: metrics.originY + (p.row + 0.5) * metrics.cellSize,
      }));
      const centerX = metrics.originX + (m.spawnPos.col + 0.5) * metrics.cellSize;
      const centerY = metrics.originY + (m.spawnPos.row + 0.5) * metrics.cellSize;
      const isSpecialForge = m.spawnSpecial !== 'none';
      this.pushMatchBeam({
        axis: isSpecialForge ? undefined
          : ordered.every(p => p.row === ordered[0].row) ? 'h'
          : ordered.every(p => p.col === ordered[0].col) ? 'v' : undefined,
        points,
        centerX,
        centerY,
        color: pal.glow,
        lightColor: pal.light,
        isSpecialForge,
        life: 0,
        maxLife: isSpecialForge ? SPECIAL_IMPLOSION_DURATION + 0.1 : 0.25,
      });
    }
  }

  spawnObstacleDebris(
    row: number,
    col: number,
    obstacle: ObstacleType,
    metrics: BoardMetrics,
    seed = 0,
  ): void {
    if (this.reducedMotion || this.particleLevel === 'off') return;
    const s = metrics.cellSize;
    const cx = metrics.originX + (col + 0.5) * s;
    const cy = metrics.originY + (row + 0.5) * s;
    const profile = computeObstaclePracticalProfile(obstacle);
    const { puffColors, shardColors, restitution } = profile;
    const meta = OBSTACLE_META[obstacle];
    const full = this.particleLevel === 'full';
    const phase = Math.random() * Math.PI * 2;

    if (profile.emitHardShards) {
      this.spawnParticle(cx, cy, 0, 0, s * 1.25, meta.color, 0.36, 'shockwave-ring', {
        gravity: 0, drag: 1, secondaryColor: meta.lightColor,
      });
    }

    // Powder trails the first chips. Frost from a hard shell dissipates faster
    // than the billowing cream inside a soft block.
    if (profile.emitPowderPuff && !this.simplifiedParticles) {
      const count = full ? 7 : 3;
      const frost = profile.emitHardShards;
      for (let i = 0; i < count; i++) {
        const angle = phase + (Math.PI * 2 * i) / count;
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        const speedScale = i % 2 === 0 ? 1 : 0.72;
        this.spawnParticle(
          cx + dx * s * 0.16, cy + dy * s * 0.12,
          dx * s * 1.7 * speedScale, (dy * 1.3 * speedScale - 0.85) * s,
          (frost ? 0.24 : 0.34) * s, puffColors[i % puffColors.length],
          frost ? 1.0 : 1.4, 'smoke-puff',
          { gravity: -s, drag: 0.92, delay: SMOKE_PUFF_DELAY + i * 0.006, keepAll: true },
        );
      }
    }

    // The secondary spray separates from the moving material. Schedule it once,
    // so skipping the exact release frame still leaves the chip at the right age.
    const duration = OBSTACLE_HIT_IMPACT_DURATION;
    let count = full ? 15 : 6;
    const shell = profile.emitHardShards && obstacle !== 'cage';
    const cream = !profile.emitHardShards && profile.emitPowderPuff;
    if (shell) {
      for (let i = 0; i < 4; i += full ? 1 : 2) {
        const release = shellRelease(i);
        const chip = shellChipPose(i, shellFragmentPose(i, release));
        const side = Math.sign(chip.x);
        count--;
        this.spawnParticle(
          cx + chip.x * s, cy + chip.y * s, side * 2.3 * s, (i < 2 ? -0.8 : -2.7) * s,
          0.19 * s, shardColors[i % shardColors.length], 0.41, 'sugar-crystal',
          { gravity: 12 * s, drag: 0.965, delay: release * duration, restitution, secondaryColor: meta.lightColor, keepAll: true },
        );
      }
    } else if (cream) {
      for (const side of [-1, 1]) {
        const tip = creamJetPose(side, CREAM_RELEASE);
        count--;
        this.spawnParticle(
          cx + tip.x * s, cy + tip.y * s, tip.vx * s / duration, tip.vy * s / duration,
          s * 0.22, meta.color, 0.42, 'jelly-droplet',
          { gravity: 15 * s, drag: 0.957, delay: CREAM_RELEASE * duration, restitution, secondaryColor: meta.lightColor, keepAll: true },
        );
      }
    } else if (obstacle === 'jam') {
      for (let i = 0; i < JAM_SPOKES; i += full ? 1 : 2) {
        const release = jamRelease(i);
        const tip = jamJetPose(seed, i, release);
        count--;
        this.spawnParticle(
          cx + tip.x * s, cy + tip.y * s, tip.vx * s / duration, tip.vy * s / duration,
          s * (i % 2 ? 0.18 : 0.23), shardColors[i % shardColors.length], 0.46 + 0.04 * (i % 3), 'jelly-droplet',
          { gravity: 12 * s, drag: 0.973, delay: release * duration, restitution, secondaryColor: '#ffdae9', keepAll: true },
        );
      }
    }

    // Spend the rest of the per-tile budget on the initial burst.
    // Speeds and acceleration are in cells/s and cells/s² before conversion.
    for (let i = 0; i < count; i++) {
      const angle = phase + (Math.PI * 2 * (i + Math.random() * 0.38)) / count;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const speed = 2.6 + Math.random() * 3;
      const accent = i % 3 === 1;
      let kind: ParticleKind = profile.emitHardShards ? 'candy-shard' : 'crumb';
      let color = shardColors[i % shardColors.length];
      let secondaryColor = meta.lightColor;
      // A few big chunks among the chips
      let size = i % 4 === 0 ? 0.24 + Math.random() * 0.08 : 0.15 + Math.random() * 0.08;
      let start = 0.22;
      let vx = dx * speed;
      let vy = dy * speed - 2.6;
      let gravity = 13;
      let delay = 0;
      let life = 0.62 + Math.random() * 0.24;

      switch (obstacle) {
        case 'jam':
          // Tiny fruit seeds escape before the heavier drops.
          color = '#ffd35b';
          size *= 0.54;
          life = 0.38;
          break;
        case 'icing':
        case 'meringue':
        case 'cupcake':
        case 'nougat':
          // The soft layer flattens and throws crumbs horizontally.
          vx = (i % 2 ? -1 : 1) * (2.2 + Math.abs(dx) * 2.1);
          vy = -1.1 - Math.abs(dy) * 3;
          start = 0.32;
          delay = (i % 4) * 0.014;
          life = 0.46;
          break;
        case 'bubblegum':
          kind = accent ? 'confetti-ribbon' : 'bubble';
          size *= accent ? 0.78 : 1.35;
          gravity = accent ? 6 : -1.7;
          vy *= 0.65;
          start = 0.49;
          delay = 0.08;
          break;
        case 'soda':
          kind = accent ? 'star-burst' : 'bubble';
          size *= accent ? 0.6 : 1.22;
          vx *= 0.48;
          vy = -speed;
          gravity = -1.9;
          delay = i * 0.014;
          life += 0.12;
          break;
        case 'chocolate':
        case 'truffle':
          if (accent) {
            kind = obstacle === 'truffle' ? 'confetti-ribbon' : 'jelly-droplet';
            color = '#ffb42e';
            delay = 0.045;
          }
          gravity = 16;
          break;
        case 'cage':
          if (accent) {
            kind = 'lightning-spark';
            color = '#ffb623';
            secondaryColor = '#fff294';
            life = 0.4;
          }
          break;
        default:
          if (accent) {
            kind = 'sugar-crystal';
            color = meta.color;
            size *= 0.68;
          }
      }
      this.spawnParticle(
        cx + (cream ? Math.sign(vx) : dx) * s * start, cy + dy * s * (cream ? 0.13 : start), vx * s, vy * s,
        size * s, color, life, kind,
        { gravity: gravity * s, drag: 0.954, delay, restitution, secondaryColor, keepAll: true },
      );
    }
  }

  // A surviving layer only sheds a small fan of chips from the struck edge.
  spawnObstacleLayerPeel(
    row: number,
    col: number,
    obstacle: ObstacleType,
    remainingLayers: number,
    metrics: BoardMetrics,
  ): void {
    if (remainingLayers <= 0 || this.reducedMotion || this.particleLevel === 'off') return;
    const s = metrics.cellSize;
    const cx = metrics.originX + (col + 0.5) * s;
    const cy = metrics.originY + (row + 0.5) * s;
    const { emitHardShards, shardColors, restitution } = computeObstaclePracticalProfile(obstacle);
    const count = this.particleLevel === 'full' ? 5 : 3;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * (-0.88 + (0.76 * i) / (count - 1));
      const speed = (1.7 + Math.random() * 1.5) * s;
      const kind = emitHardShards ? 'sugar-crystal' : obstacle === 'jam' ? 'jelly-droplet' : 'crumb';
      this.spawnParticle(
        cx + Math.cos(angle) * s * 0.2, cy - s * 0.14,
        Math.cos(angle) * speed, Math.sin(angle) * speed,
        s * 0.13, shardColors[i % shardColors.length], 0.34, kind,
        { gravity: 10 * s, drag: 0.96, restitution, keepAll: true },
      );
    }
  }

  spawnFeverOverdriveBurst(x: number, y: number, color: CandyColor, cellSize: number): void {
    const pal = CANDY_PALETTE[color];
    this.spawnParticle(x, y, 0, 0, cellSize * 2.15, '#f59e0b', 0.56, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#fef3c7',
    });
    this.spawnParticle(x, y, 0, 0, cellSize * 1.24, '#ec4899', 0.36, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#f472b6',
    });
    const novaRays = computeFeverNovaRaySpec(cellSize, 8);
    for (const ray of novaRays) {
      this.spawnParticle(
        x,
        y,
        Math.cos(ray.angle) * ray.speed * LAUNCH,
        Math.sin(ray.angle) * ray.speed * LAUNCH,
        ray.size,
        ray.color,
        ray.life,
        'star-burst',
        { gravity: 40, drag: 0.91 },
      );
    }
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.2;
      const spd = (75 + Math.random() * 115) * LAUNCH;
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 20,
        4.2 + Math.random() * 2.8,
        i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#ffffff' : pal.light,
        0.48 + Math.random() * 0.18,
        i % 2 === 0 ? 'star-burst' : 'sugar-crystal',
        { gravity: 120, drag: 0.93 },
      );
    }
    this.boardFlash = Math.max(this.boardFlash, 0.3);
    this.boardFlashColor = '#fde047';
    this.trauma = Math.min(1, this.trauma + 0.3);
    this.addFlourish('burst', x, y, cellSize * 3, ['#f59e0b', '#ec4899', '#facc15', '#38bdf8'], 16, 0.8);
  }

  spawnWaveAdvanceBurst(x: number, y: number, wave: number, cellSize: number): void {
    const spec = computeWaveSurgeBurstSpec(wave);
    for (let r = 0; r < spec.ringCount; r++) {
      this.spawnParticle(
        x,
        y,
        0,
        0,
        cellSize * (spec.ringRadiusMultiplier - r * 0.45),
        r === 0 ? spec.primaryColor : r === 1 ? spec.secondaryColor : spec.accentColor,
        0.58 + r * 0.1,
        'shockwave-ring',
        {
          gravity: 0,
          drag: 1,
          secondaryColor: r % 2 === 0 ? '#ffffff' : spec.accentColor,
        },
      );
    }

    for (let i = 0; i < spec.starCount; i++) {
      const ang = (Math.PI * 2 * i) / spec.starCount + (Math.random() - 0.5) * 0.16;
      const spd = cellSize * (1.85 + Math.random() * 2.25) * LAUNCH;
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 16,
        4.4 + Math.random() * 3.0,
        i % 3 === 0 ? spec.primaryColor : i % 3 === 1 ? spec.accentColor : '#ffffff',
        0.52 + Math.random() * 0.24,
        'star-burst',
        { gravity: 110, drag: 0.93 },
      );
    }

    for (let i = 0; i < spec.crystalCount; i++) {
      const ang = (Math.PI * 2 * i) / spec.crystalCount + Math.PI / spec.crystalCount;
      const spd = cellSize * (1.35 + Math.random() * 1.9) * LAUNCH;
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 26,
        3.8 + Math.random() * 2.4,
        i % 2 === 0 ? spec.secondaryColor : spec.primaryColor,
        0.5 + Math.random() * 0.2,
        'sugar-crystal',
        { gravity: 185, drag: 0.94 },
      );
    }

    this.boardFlash = Math.max(this.boardFlash, spec.flashAlpha);
    this.boardFlashColor = spec.primaryColor;
    this.trauma = Math.min(1, this.trauma + spec.traumaKick);
    this.addFlourish('burst', x, y, cellSize * (2.6 + Math.min(5, wave) * 0.15),
      [spec.primaryColor, spec.secondaryColor, spec.accentColor], 14, 0.8);
  }

  spawnRushTimeBonusSparkle(x: number, y: number, isClutch: boolean, cellSize: number): void {
    const primary = isClutch ? '#fbbf24' : '#34d399';
    const secondary = isClutch ? '#f43f5e' : '#67e8f9';
    this.spawnParticle(
      x,
      y,
      0,
      0,
      cellSize * (isClutch ? 1.45 : 1.05),
      primary,
      isClutch ? 0.44 : 0.36,
      'shockwave-ring',
      {
        gravity: 0,
        drag: 1,
        secondaryColor: '#e0f2fe',
      },
    );
    const count = isClutch ? 10 : 6;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.5 + ((i / Math.max(1, count - 1)) - 0.5) * Math.PI * 1.1;
      const spd = cellSize * (0.95 + Math.random() * 1.15) * LAUNCH;
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - cellSize * 0.45,
        3.2 + Math.random() * 2.1,
        i % 2 === 0 ? primary : secondary,
        0.42 + Math.random() * 0.16,
        i % 2 === 0 ? 'star-burst' : 'sugar-crystal',
        { gravity: 95, drag: 0.93 },
      );
    }
    this.addFlourish('fountain', x, y, cellSize * (isClutch ? 1.7 : 1.2), [primary, secondary], isClutch ? 10 : 6, 0.55);
  }

  spawnBoardShuffleVortex(cx: number, cy: number, boardRadius: number): void {
    if (this.reducedMotion || this.particleLevel === 'off') return;
    const safeR = Math.max(60, boardRadius);
    this.spawnParticle(cx, cy, 0, 0, safeR * 0.96, '#38bdf8', 0.58, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#e0f2fe',
    });
    this.spawnParticle(cx, cy, 0, 0, safeR * 0.52, '#a855f7', 0.36, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#c084fc',
    });
    const specs = computeShuffleVortexParticles(24, safeR);
    for (const sp of specs) {
      this.spawnParticle(
        cx + sp.offsetX,
        cy + sp.offsetY,
        sp.vx,
        sp.vy,
        sp.size,
        sp.color,
        sp.life,
        sp.isStar ? 'star-burst' : 'sugar-crystal',
        { gravity: 35, drag: 0.92 },
      );
    }
    this.boardFlash = Math.max(this.boardFlash, 0.11);
    this.boardFlashColor = '#7dd3fc';
    this.trauma = Math.min(1, this.trauma + 0.14);
    this.addFlourish('swirl', cx, cy, safeR, RAINBOW, 30, 0.8);
  }

  spawnTitlePop(x: number, y: number, color: CandyColor): void {
    const pal = CANDY_PALETTE[color];
    this.spawnParticle(x, y, 0, 0, 48, pal.main, 0.34, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: pal.light,
    });
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.3;
      const spd = (70 + Math.random() * 120) * LAUNCH;
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 30,
        4.5 + Math.random() * 3.5,
        i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? pal.main : pal.light,
        0.48 + Math.random() * 0.2,
        i % 2 === 0 ? 'star-burst' : 'jelly-droplet',
        { gravity: 180, drag: 0.95 },
      );
    }
  }

  spawnVictoryConfetti(width: number, height: number): void {
    const count = this.particleLevel === 'full' ? 44 : 18;
    for (const dir of [1, -1]) {
      // Two cannons low at the sides, aimed up and across the middle
      const x = dir > 0 ? width * 0.04 : width * 0.96;
      const y = height * 0.72;
      this.addFlourish('fountain', x, y, height * 0.3, RAINBOW, 10, 0.8);
      for (let i = 0; i < count; i++) {
        const reach = Math.sqrt(Math.random());
        this.spawnParticle(
          x, y,
          dir * width * (0.15 + Math.random() * 1.15) * 0.9,
          -height * (0.75 + reach * 1.25),
          8 + Math.random() * 7,
          CONFETTI_COLORS[i % (CONFETTI_COLORS.length - 1)],
          1.7 + Math.random() * 0.9,
          i % 5 === 0 ? 'star-burst' : 'confetti-ribbon',
          { gravity: height * 0.62, drag: 0.968, keepAll: true, delay: Math.random() * 0.12 },
        );
      }
    }
  }

  spawnPoppingCandy(
    x: number,
    y: number,
    size: number,
    color: CandyColor,
    special: SpecialType,
    targetX?: number,
    targetY?: number,
    delay = 0,
    push?: { x: number; y: number },
  ): void {
    const shatters = targetX === undefined && this.particleLevel !== 'off' && !this.reducedMotion &&
      this.shatter.spawn({ color, special }, size, x, y, this.particleLevel === 'full', CANDY_PALETTE[color].light,
        this.impactDelay + delay + POP_RELEASE, push);
    this.poppingCandies.push({
      x,
      y,
      targetX,
      targetY,
      size,
      color,
      special,
      shatters,
      life: -(this.impactDelay + delay),
      maxLife: targetX !== undefined ? SPECIAL_IMPLOSION_DURATION : POP_DURATION,
    });
  }

  spawnInvalidSwapFlash(
    a: GridPos,
    b: GridPos,
    metrics: BoardMetrics,
    colorA?: CandyColor,
    colorB?: CandyColor,
  ): void {
    for (const pos of [a, b]) {
      this.tileFlashes.push({
        row: pos.row,
        col: pos.col,
        color: '#fb7185',
        life: 0,
        delay: 0,
        maxLife: 0.3,
        opacity: CLEAR_TILE_FLASH_OPACITY,
      });
    }
    if (this.reducedMotion || this.particleLevel === 'off') return;
    const mx = metrics.originX + ((a.col + b.col) * 0.5 + 0.5) * metrics.cellSize;
    const my = metrics.originY + ((a.row + b.row) * 0.5 + 0.5) * metrics.cellSize;
    const palA = colorA ? CANDY_PALETTE[colorA] : null;
    const palB = colorB ? CANDY_PALETTE[colorB] : null;
    // Spray directional bonk sparks mostly perpendicular to the collision seam + radial star flecks
    const seamAngle = Math.atan2(b.row - a.row, b.col - a.col) + Math.PI * 0.5;
    for (let i = 0; i < 16; i++) {
      const side = ((i >> 1) + (i >> 2)) % 2 === 0 ? 0 : Math.PI;
      const fan = ((Math.floor(i / 2) - 3.5) / 4) * 0.78 + (Math.random() - 0.5) * 0.24;
      const ang = seamAngle + side + fan;
      const spd = metrics.cellSize * (2.4 + Math.random() * 2.2);
      const kind: ParticleKind =
        i % 3 === 0 ? 'star-burst' : i % 3 === 1 ? 'jelly-droplet' : 'sugar-crystal';
      const tint =
        i % 4 === 0
          ? '#fef08a'
          : i % 4 === 1
            ? palA?.light ?? '#fda4af'
            : i % 4 === 2
              ? palB?.light ?? '#fb7185'
              : '#ffffff';
      this.spawnParticle(
        mx,
        my,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 14,
        (kind === 'star-burst' ? 4.4 : 3.6) + Math.random() * 2.4,
        tint,
        0.3 + Math.random() * 0.14,
        kind,
        { gravity: 165, drag: 0.9, secondaryColor: '#ffffff' },
      );
    }
  }

  spawnSpecialBirthBurst(
    row: number,
    col: number,
    color: CandyColor,
    special: SpecialType,
    metrics: BoardMetrics,
    delay = 0,
  ): void {
    const cx = metrics.originX + (col + 0.5) * metrics.cellSize;
    const cy = metrics.originY + (row + 0.5) * metrics.cellSize;
    const pal = CANDY_PALETTE[color];
    const ringColor = special === 'color-bomb' ? '#22d3ee' : pal.main;
    this.spawnParticle(cx, cy, 0, 0, metrics.cellSize * 1.32, ringColor, 0.4, 'shockwave-ring', {
      delay,
      gravity: 0,
      drag: 1,
      secondaryColor: pal.light,
    });
    this.boardFlash = Math.max(this.boardFlash, special === 'color-bomb' ? 0.24 : 0.13);
    this.boardFlashColor = special === 'color-bomb' ? '#f472b6' : pal.light;
    const glints = special === 'color-bomb' ? 14 : 10;
    for (let i = 0; i < glints; i++) {
      const ang = (Math.PI * 2 * i) / glints + (Math.random() - 0.5) * 0.22;
      const spd = (72 + Math.random() * 115) * LAUNCH;
      const kind: ParticleKind =
        i % 3 === 0 ? 'sugar-crystal' : i % 3 === 1 ? 'star-burst' : 'glow-ember';
      this.spawnParticle(
        cx,
        cy,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 18,
        4.2 + Math.random() * 3.2,
        i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? ringColor : pal.light,
        0.38 + Math.random() * 0.18,
        kind,
        { delay, gravity: kind === 'glow-ember' ? -60 : 55, drag: 0.92, secondaryColor: '#ffffff' },
      );
    }
    // Signature directional/radial birth flourish matched to the newly forged special
    const crownSpecs = computeSpecialBirthCrownSpec(special, metrics.cellSize);
    for (const cs of crownSpecs) {
      this.spawnParticle(
        cx,
        cy,
        cs.vx * LAUNCH,
        cs.vy * LAUNCH,
        cs.size,
        cs.color,
        cs.life,
        cs.isStar ? 'star-burst' : 'sugar-crystal',
        { delay, gravity: 45, drag: 0.91, secondaryColor: '#ffffff' },
      );
    }
    const reach = metrics.cellSize * 1.25;
    const tones = [pal.main, pal.light];
    if (special === 'striped-h' || special === 'striped-v') {
      this.addFlourish('dart', cx, cy, reach * 1.2, tones, 8, 0.5, { delay, angle: special === 'striped-h' ? 0 : Math.PI / 2 });
    } else if (special === 'color-bomb') {
      this.addFlourish('swirl', cx, cy, reach * 1.25, RAINBOW, 18, 0.65, { delay });
    } else if (special === 'fish') {
      this.addFlourish('fountain', cx, cy, reach, ['#0ea5e9', '#67e8f9', pal.main], 9, 0.55, { delay });
    } else {
      this.addFlourish('burst', cx, cy, reach, tones, 9, 0.55, { delay });
    }
  }

  spawnLandingDustPuff(
    row: number,
    col: number,
    color: CandyColor,
    impactNorm: number,
    metrics: BoardMetrics,
  ): void {
    const puffs = computeLandingDustPuffSpec(impactNorm, metrics.cellSize);
    if (puffs.length === 0) return;
    const cx = metrics.originX + (col + 0.5) * metrics.cellSize;
    const cy = metrics.originY + (row + 0.5) * metrics.cellSize;
    const pal = CANDY_PALETTE[color];
    for (let i = 0; i < puffs.length; i++) {
      // The pool samples every other emission at full density. Reverse the
      // second pair so both sides of a heavy landing retain a crystal.
      const p = puffs[i < 2 ? i : i ^ 1];
      this.spawnParticle(
        cx + p.offsetX,
        cy + p.offsetY,
        p.vx,
        p.vy,
        p.size,
        p.vx < 0 ? '#ffffff' : pal.light,
        p.life,
        'sugar-crystal',
        { gravity: 240 * metrics.cellSize / 56, drag: 0.89 },
      );
    }
  }

  spawnStarUnlockFanfare(starCount: number, metrics: BoardMetrics): void {
    const spec = computeStarUnlockFanfareSpec(starCount, metrics.cellSize);
    const cx = metrics.originX + metrics.boardWidth * 0.5;
    const cy = metrics.originY + metrics.boardHeight * 0.34;
    for (let r = 0; r < spec.ringColors.length; r++) {
      this.spawnParticle(
        cx,
        cy,
        0,
        0,
        spec.ringRadius * (0.9 + r * 0.28),
        spec.ringColors[r],
        0.46 + r * 0.1,
        'shockwave-ring',
        {
          gravity: 0,
          drag: 1,
          secondaryColor: '#e0f2fe',
        },
      );
    }
    this.boardFlash = Math.max(this.boardFlash, spec.flashAlpha);
    this.boardFlashColor = spec.flashColor;
    this.punchCameraZoom('special-birth', spec.cameraZoomIntensity);
    for (const p of spec.particles) {
      this.spawnParticle(
        cx,
        cy,
        p.vx * LAUNCH,
        p.vy * LAUNCH,
        p.size,
        p.color,
        p.life,
        p.isStar ? 'star-burst' : 'sugar-crystal',
        { gravity: 185, drag: 0.93, secondaryColor: '#ffffff' },
      );
    }
    this.addFlourish('burst', cx, cy, metrics.cellSize * (1.9 + spec.tier * 0.45),
      spec.tier === 3 ? ['#f59e0b', '#facc15', '#f472b6', '#38bdf8'] : ['#f59e0b', '#facc15'], 9 + spec.tier * 3, 0.9);
  }

  spawnObjectiveCompleteBurst(metrics: BoardMetrics): void {
    const specs = computeObjectiveCompleteBurstSpec(metrics.cellSize);
    const cx = metrics.originX + metrics.boardWidth * 0.5;
    const cy = metrics.originY + Math.max(metrics.cellSize * 1.2, metrics.boardHeight * 0.32);
    this.spawnParticle(cx, cy, 0, 0, metrics.cellSize * 1.65, '#10b981', 0.46, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#d1fae5',
    });
    this.spawnParticle(cx, cy, 0, 0, metrics.cellSize * 0.98, '#facc15', 0.3, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#fef08a',
    });
    this.boardFlash = Math.max(this.boardFlash, 0.11);
    this.boardFlashColor = '#6ee7b7';
    for (const p of specs) {
      this.spawnParticle(
        cx,
        cy,
        p.vx * LAUNCH,
        p.vy * LAUNCH,
        p.size,
        p.color,
        p.life,
        p.isStar ? 'star-burst' : 'sugar-crystal',
        { gravity: 165, drag: 0.93, secondaryColor: '#ffffff' },
      );
    }
    this.addFlourish('burst', cx, cy, metrics.cellSize * 2.3, ['#10b981', '#facc15', '#34d399'], 12, 0.8);
  }

  spawnChocolateSpreadPulse(row: number, col: number, metrics: BoardMetrics): void {
    const droplets = computeChocolateSpreadPulseSpec(metrics.cellSize);
    const cx = metrics.originX + (col + 0.5) * metrics.cellSize;
    const cy = metrics.originY + (row + 0.5) * metrics.cellSize;
    this.spawnParticle(cx, cy, 0, 0, metrics.cellSize * 1.1, '#92400e', 0.36, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#d97706',
    });
    for (const d of droplets) {
      this.spawnParticle(
        cx + d.offsetX,
        cy + d.offsetY,
        d.vx * LAUNCH,
        d.vy * LAUNCH,
        d.size * 3,
        d.color,
        d.life,
        'crumb',
        { gravity: 330, drag: 0.94, secondaryColor: '#fbbf24', keepAll: this.particleLevel === 'full' },
      );
    }
  }

  spawnBoardEntranceSparkle(metrics: BoardMetrics): void {
    if (this.reducedMotion || this.particleLevel === 'off') return;
    const specs = computeBoardEntranceSparkleSpec(metrics.cols, metrics.cellSize);
    const topY = metrics.originY + metrics.cellSize * 0.14;
    for (const sp of specs) {
      const x = metrics.originX + sp.colFrac * metrics.boardWidth;
      this.spawnParticle(
        x,
        topY,
        sp.vx,
        sp.vy,
        sp.size,
        sp.color,
        sp.life,
        sp.isStar ? 'star-burst' : 'sugar-crystal',
        {
          gravity: 150, drag: 0.93, secondaryColor: '#ffffff',
          delay: computeBoardWaveDelay(0, Math.floor(sp.colFrac * metrics.cols), metrics.rows, metrics.cols),
        },
      );
    }
    this.boardFlash = Math.max(this.boardFlash, 0.08);
    this.boardFlashColor = '#e0f2fe';
  }

  private emitFishSpray(x: number, y: number, size: number, landing: boolean, delay = 0): void {
    if (this.particleLevel === 'off' || this.reducedMotion) return;
    const full = this.particleLevel === 'full';
    const count = landing ? (full ? 8 : 4) : (full ? 5 : 3);
    const reach = size * (landing ? 1.16 : 0.9);
    const surface = y + size * 0.15;
    this.addFlourish('splash', x, surface, reach, ['#0284c7', '#67e8f9'], 8, landing ? 0.46 : 0.36, { delay });
    // Wide, low drops leave first. Narrow jets follow and break into bright tips.
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2) / Math.floor((count - 1) / 2);
      const glint = i >= count - 2;
      this.spawnParticle(
        x + side * reach * 0.16, surface,
        side * reach * (2.7 - tier * 1.5), -reach * (2.2 + tier * 2),
        reach * (glint ? 0.15 : 0.19 - tier * 0.06),
        glint ? '#e0ffff' : i % 2 ? '#38bdf8' : '#67e8f9',
        0.36 + tier * 0.12, glint ? 'star-burst' : 'jelly-droplet',
        { gravity: reach * 14, drag: 0.98, delay: delay + tier * 0.038, keepAll: true },
      );
    }
  }

  private stepFish(dt: number, metrics?: BoardMetrics): void {
    this.fishHopX = null;
    const moving = this.particleLevel !== 'off' && !this.reducedMotion;
    compactInPlace(this.fishes, fish => {
      const previous = fish.life;
      fish.life += dt;
      const { fromX, fromY, toX, toY, cellSize: cell, maxLife } = fish;
      const leaps = fishLeapWindows(Math.hypot(toX - fromX, toY - fromY), cell);
      // Sample the real route at fixed instants. A slow frame can cross several emissions.
      for (let hop = 0; hop < leaps.length; hop++) {
        const [start, end] = leaps[hop];
        if (previous >= end * maxLife || fish.life < start * maxLife) continue;
        if (moving) {
          const bridge = leaps.length === 3 && hop === 1;
          const count = (bridge ? 4 : 8) / (this.particleLevel === 'full' ? 1 : 2);
          for (let i = 0; i < count; i++) {
            const u = start + (end - start) * (i + 0.5) / count;
            const at = u * maxLife;
            if (at <= previous || at > fish.life) continue;
            const jump = computeFishJumpState(u, fromX, fromY, toX, toY, cell,
              this.time - (fish.life - at), fish.lateralArc, metrics);
            const dx = Math.cos(jump.heading);
            const dy = Math.sin(jump.heading);
            const side = i % 2 ? 1 : -1;
            const offset = cell * (side * 0.1 + jump.tailWag * 0.06);
            const glint = i % 4 === 2;
            this.spawnParticle(
              jump.x - cell * dx * 0.32 - dy * offset, jump.y - cell * dy * 0.32 + dx * offset,
              cell * (-0.46 * dx - side * dy), cell * (-0.46 * dy + side * dx - 0.32),
              cell * (glint ? 0.16 : side > 0 ? 0.14 : 0.095),
              glint ? '#ffffff' : side > 0 ? '#67e8f9' : CANDY_PALETTE[fish.color].light,
              glint ? 0.28 : 0.46, glint ? 'star-burst' : 'bubble',
              { gravity: -cell * 1.8, drag: 0.96, delay: at - previous, keepAll: true },
            );
          }
        }
        if (fish.life >= end * maxLife) {
          const landing = hop === leaps.length - 1;
          const hit = computeFishJumpState(end, fromX, fromY, toX, toY, cell, this.time, fish.lateralArc, metrics);
          if (!landing) this.fishHopX = hit.x;
          this.emitFishSpray(hit.x, hit.y, cell, landing, end * maxLife - previous);
        }
      }
      return fish.life < maxLife;
    });
  }

  spawnFishHopSplash(
    fromRow: number, fromCol: number, toRow: number, toCol: number, metrics: BoardMetrics,
  ): void {
    const x = (col: number) => metrics.originX + (col + 0.5) * metrics.cellSize;
    const y = (row: number) => metrics.originY + (row + 0.5) * metrics.cellSize;
    const jump = computeFishJumpState(0, x(fromCol), y(fromRow), x(toCol), y(toRow),
      metrics.cellSize, this.time, 0, metrics);
    this.emitFishSpray(jump.wp1X, jump.wp1Y, metrics.cellSize, false);
  }

  spawnDragonRescuePlume(row: number, col: number, metrics: BoardMetrics): void {
    const specs = computeDragonRescuePlumeSpec(metrics.cellSize);
    const cx = metrics.originX + (col + 0.5) * metrics.cellSize;
    const baseY = metrics.originY + (row + 0.82) * metrics.cellSize;
    this.spawnParticle(cx, baseY, 0, 0, metrics.cellSize * 1.4, '#10b981', 0.42, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#d1fae5',
    });
    this.boardFlash = Math.max(this.boardFlash, 0.12);
    this.boardFlashColor = '#34d399';
    this.punchCameraZoom('special-birth', 0.72);
    for (const sp of specs) {
      this.spawnParticle(
        cx + sp.offsetX,
        baseY,
        sp.vx * LAUNCH,
        sp.vy * LAUNCH,
        sp.size,
        sp.color,
        sp.life,
        sp.isStar ? 'star-burst' : 'sugar-crystal',
        { gravity: 145, drag: 0.93, secondaryColor: '#ffffff' },
      );
    }
    this.addFlourish('fountain', cx, baseY, metrics.cellSize * 3, ['#10b981', '#facc15', '#34d399', '#38bdf8'], 20, 0.95);
  }

  spawnMagicWandNova(row: number, col: number, metrics: BoardMetrics): void {
    const specs = computeMagicWandNovaSpec(metrics.cellSize);
    const cx = metrics.originX + (col + 0.5) * metrics.cellSize;
    const cy = metrics.originY + (row + 0.5) * metrics.cellSize;
    this.spawnParticle(cx, cy, 0, 0, metrics.cellSize * 1.35, '#a855f7', 0.4, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#e9d5ff',
    });
    for (const sp of specs) {
      this.spawnParticle(
        cx,
        cy,
        sp.vx * LAUNCH,
        sp.vy * LAUNCH,
        sp.size,
        sp.color,
        sp.life,
        sp.isStar ? 'star-burst' : 'sugar-crystal',
        { gravity: 155, drag: 0.91, secondaryColor: '#ffffff' },
      );
    }
    this.addFlourish('burst', cx, cy, metrics.cellSize * 1.4, ['#a855f7', '#38bdf8', '#f472b6'], 9, 0.55);
  }

  spawnComboFusionBurst(
    a: GridPos,
    b: GridPos,
    comboKind: string,
    metrics: BoardMetrics,
  ): void {
    const spec = computeComboFusionBurstSpec(comboKind, metrics.cellSize);
    const mx = metrics.originX + ((a.col + b.col) * 0.5 + 0.5) * metrics.cellSize;
    const my = metrics.originY + ((a.row + b.row) * 0.5 + 0.5) * metrics.cellSize;
    this.spawnParticle(mx, my, 0, 0, spec.ringRadius, spec.primaryColor, 0.44, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: spec.secondaryColor,
    });
    this.spawnParticle(mx, my, 0, 0, spec.ringRadius * 0.68, spec.secondaryColor, 0.34, 'shockwave-ring', {
      gravity: 0,
      drag: 1,
      secondaryColor: '#ffffff',
    });
    this.boardFlash = Math.max(this.boardFlash, spec.flashAlpha);
    this.boardFlashColor = spec.primaryColor;
    this.punchCameraZoom('combo', spec.cameraZoomIntensity);
    for (const p of spec.particles) {
      this.spawnParticle(
        mx,
        my,
        p.vx * LAUNCH,
        p.vy * LAUNCH,
        p.size,
        p.color,
        p.life,
        p.isStar ? 'star-burst' : 'sugar-crystal',
        { gravity: 120, drag: 0.92, secondaryColor: '#ffffff' },
      );
    }
    this.addFlourish('fuse', mx, my, spec.ringRadius * 1.15,
      comboKind === 'color-color' ? RAINBOW : [spec.primaryColor, spec.secondaryColor], 14, 0.7);
  }

  spawnChargedLightning(
    origin: GridPos,
    targets: GridPos[],
    metrics: BoardMetrics,
    flightDuration = 0.5,
    shakeDuration = 1.0,
    color?: CandyColor,
    thicknessScale = 1,
    source?: 'color-bomb' | 'magic-wand',
  ): void {
    const sx = metrics.originX + (origin.col + 0.5) * metrics.cellSize;
    const sy = metrics.originY + (origin.row + 0.5) * metrics.cellSize;
    this.pushLightning({
      fromRow: origin.row,
      fromCol: origin.col,
      targets,
      color,
      life: -this.impactDelay,
      flightDuration,
      shakeDuration,
      maxLife: flightDuration + shakeDuration,
      seed: Math.random() * 1000,
      thicknessScale,
      hueOffset: pickRandomRainbowHue(),
      source,
    }, metrics);
    const ringCol = color ? CANDY_PALETTE[color].glow : '#06b6d4';
    // Sustained segmented prismatic chromatic vortex framing the Color Bomb through flight + charge shake (zero solid outer circle rings)
    this.pushColorBombNova({
      x: sx,
      y: sy,
      maxRadius: metrics.cellSize * 1.48,
      color,
      isSupernova: true,
      accompaniesStrike: true,
      life: -this.impactDelay,
      maxLife: Math.min(1.55, Math.max(0.64, flightDuration + shakeDuration)),
    });
    this.boardFlash = Math.max(this.boardFlash, 0.36);
    this.boardFlashColor = ringCol;
  }

  spawnColorBombDetonation(
    origin: GridPos,
    targets: GridPos[],
    metrics: BoardMetrics,
    color?: CandyColor,
    combo?: ComboKind,
  ): void {
    const sx = metrics.originX + (origin.col + 0.5) * metrics.cellSize;
    const sy = metrics.originY + (origin.row + 0.5) * metrics.cellSize;
    const isSupernova = combo === 'color-color' || !color;
    this.recentBlastImpulses.push({
      kind: 'lightning',
      x: sx,
      y: sy,
      radiusPx: Math.max(metrics.boardWidth, metrics.boardHeight) * (isSupernova ? 0.95 : 0.72),
      strength: isSupernova ? 1.2 : 0.95,
      age: 0,
      maxAge: 0.24,
    });
    if (this.recentBlastImpulses.length > 48) {
      this.recentBlastImpulses.splice(0, this.recentBlastImpulses.length - 48);
    }
    const prismPalette = MAGIC_WAND_PRISM_PALETTE;
    const mainCol = color ? CANDY_PALETTE[color].glow : '#00f5ff';

    // Expanding multi-tier prismatic Magic Wand rainbow supernova from origin
    this.pushColorBombNova({
      x: sx,
      y: sy,
      maxRadius: Math.max(metrics.boardWidth, metrics.boardHeight) * (isSupernova ? 0.54 : 0.42),
      color,
      isSupernova: true,
      life: -this.impactDelay,
      maxLife: isSupernova ? 0.88 : 0.74,
    });

    // The central flash leads a short outward sweep. All tiles still resolve together.
    const full = this.particleLevel === 'full';
    const moving = !this.reducedMotion && this.particleLevel !== 'off';
    const cell = metrics.cellSize;
    const count = (isSupernova ? 16 : 12) / (full ? 1 : 2);
    if (moving) this.spawnPrismSpray(sx, sy, cell, Math.PI / count, count, 0, 0);
    const accents = new Set(selectMagicWandNovaIndices(targets.length, moving ? (full ? 6 : 4) : 0));
    for (const [index, t] of targets.entries()) {
      const light = prismPalette[(index + 1) % prismPalette.length];
      this.pushTileFlash(t.row, t.col, light, CLEAR_TILE_FLASH_DURATION);
      this.pushTileScalePulse(t.row, t.col, 1.18, TILE_EXPLOSION_SCALE_DELAY, TILE_EXPLOSION_SCALE_DURATION, light);
      if (!accents.has(index) || (t.row === origin.row && t.col === origin.col)) continue;
      const dx = t.col - origin.col;
      const dy = t.row - origin.row;
      const x = sx + dx * cell;
      const y = sy + dy * cell;
      const delay = Math.min(0.15, Math.hypot(dx, dy) * 0.025);
      this.pushColorBombNova({
        x, y, maxRadius: cell * 1.35, color, isSupernova: true, accompaniesStrike: true,
        life: -(this.impactDelay + delay), maxLife: 0.44,
      });
      this.spawnPrismSpray(x, y, cell, Math.atan2(dy, dx), full ? 6 : 3, delay, index);
    }

    this.trauma = Math.min(1, this.trauma + (isSupernova ? 0.82 : 0.64));
    this.hitstop = Math.max(this.hitstop, isSupernova ? 0.065 : 0.048);
    this.boardFlash = Math.max(this.boardFlash, isSupernova ? 0.54 : 0.42);
    this.boardFlashColor = mainCol;
  }

  ingestEffects(
    effects: ResolutionEffect[],
    metrics: BoardMetrics,
    hudTopY: number,
    clearedSnapshot?: Map<string, { color: CandyColor; special: SpecialType }>,
    objectiveTargets?: Map<string, { x: number; y: number; size?: number }>,
    implosionTargets?: Map<string, { x: number; y: number }>,
  ): void {
    const cellCenter = (r: number, c: number) => ({
      x: metrics.originX + (c + 0.5) * metrics.cellSize,
      y: metrics.originY + (r + 0.5) * metrics.cellSize,
    });

    const boostCount = this.feverIntensity > 0.5 ? 1.35 : 1;
    const clearCount = effects.reduce((n, eff) => n + (eff.type === 'clear' ? 1 : 0), 0);

    // Evenly sample explosion particle effects when a burst exceeds MAX_CONCURRENT_EXPLOSION_EFFECTS (7)
    const explosionIndices: number[] = [];
    const batchLasers: Array<{ orientation: 'h' | 'v'; row: number; col: number }> = [];
    for (let i = 0; i < effects.length; i++) {
      const e = effects[i];
      if (e.type === 'explosion') explosionIndices.push(i);
      else if (e.type === 'laser-h' || e.type === 'laser-v') {
        batchLasers.push({ orientation: e.type === 'laser-h' ? 'h' : 'v', row: e.row, col: e.col });
      }
    }
    let allowedExplosionSet: Set<number> | null = null;
    if (explosionIndices.length > MAX_CONCURRENT_EXPLOSION_EFFECTS) {
      allowedExplosionSet = new Set<number>();
      for (let k = 0; k < MAX_CONCURRENT_EXPLOSION_EFFECTS; k++) {
        const idx =
          explosionIndices[
            Math.floor((k * explosionIndices.length) / MAX_CONCURRENT_EXPLOSION_EFFECTS)
          ];
        allowedExplosionSet.add(idx);
      }
    }

    // Pre-collect blast forces in this batch so every objective-fly item reacts to explosions/lasers/lightning regardless of effect order
    for (let i = 0; i < effects.length; i++) {
      const be = effects[i];
      if (be.type === 'explosion') {
        const bpt = cellCenter(be.row, be.col);
        const rad = be.radius ?? 1.8;
        this.recentBlastImpulses.push({
          kind: 'explosion',
          x: bpt.x,
          y: bpt.y,
          radiusPx: metrics.cellSize * Math.max(2.35, rad * 1.55),
          strength: Math.max(0.75, Math.min(1.45, rad / 1.5)),
          age: 0,
          maxAge: 0.24,
        });
      } else if (be.type === 'laser-h' || be.type === 'laser-v') {
        const bpt = cellCenter(be.row, be.col);
        this.recentBlastImpulses.push({
          kind: be.type,
          x: bpt.x,
          y: bpt.y,
          radiusPx: Math.max(metrics.boardWidth, metrics.boardHeight),
          strength: 1,
          age: 0,
          maxAge: 0.24,
        });
      } else if (be.type === 'lightning') {
        const bpt = cellCenter(be.row, be.col);
        this.recentBlastImpulses.push({
          kind: 'lightning',
          x: bpt.x,
          y: bpt.y,
          radiusPx: Math.max(metrics.boardWidth, metrics.boardHeight) * 0.72,
          strength: 0.95,
          age: 0,
          maxAge: 0.24,
        });
      }
    }
    if (this.recentBlastImpulses.length > 48) {
      this.recentBlastImpulses.splice(0, this.recentBlastImpulses.length - 48);
    }

    // Carry fractional slots between fans so the whole match shares one
    // rounded budget, independent of the pool's sampling of unrelated effects.
    let sprayRemainder = 0.5;
    let flyerSeq = 0;
    for (let effIdx = 0; effIdx < effects.length; effIdx++) {
      const eff = effects[effIdx];
      if (eff.type === 'clear') {
        const pt = cellCenter(eff.row, eff.col);
        const key = `${eff.row},${eff.col}`;
        const snap = clearedSnapshot?.get(key);
        const color = eff.color ?? snap?.color ?? 'yellow';
        const pal = CANDY_PALETTE[color];
        const stripedDelay = computeStripedItemExplosionDelay(eff.row, eff.col, batchLasers);

        this.pushTileScalePulse(
          eff.row,
          eff.col,
          1.0,
          TILE_EXPLOSION_SCALE_DELAY + stripedDelay,
          TILE_EXPLOSION_SCALE_DURATION,
          pal.light,
        );

        // Candy swell + white flash pop (or inward forge implosion when creating a special)
        const implode = implosionTargets?.get(key);
        if (implode) {
          // The matched pieces and their sparks converge. Only the new special
          // should send fragments out, once the pieces have arrived.
          if (snap) this.spawnPoppingCandy(pt.x, pt.y, metrics.cellSize, snap.color, snap.special, implode.x, implode.y);
          this.pushTileFlash(eff.row, eff.col, pal.light, 0.24, 0.06, 0.12);
          continue;
        }

        // A blast already supplies the central spray. Redirect nearby cleared
        // candies into a small fan, independent of the resolution event order.
        if (explosionIndices.length) {
          let nearest: ResolutionEffect | undefined;
          let firstContact = Infinity;
          for (const index of allowedExplosionSet ?? explosionIndices) {
            const source = effects[index];
            const distance = Math.hypot(eff.col - source.col, eff.row - source.row);
            const fraction = distance / Math.max(0.01, source.radius ?? 1.8);
            if (fraction <= 1 && fraction < firstContact) {
              firstContact = fraction;
              nearest = source;
            }
          }
          if (nearest) {
            const delay = Math.max(blastArrivalSeconds(firstContact), stripedDelay);
            const away = Math.hypot(eff.col - nearest.col, eff.row - nearest.row) || 1;
            if (snap) {
              this.spawnPoppingCandy(
                pt.x,
                pt.y,
                metrics.cellSize,
                snap.color,
                snap.special,
                undefined,
                undefined,
                Math.max(stripedDelay, delay - POP_RELEASE),
                { x: (eff.col - nearest.col) * 2.6 / away, y: (eff.row - nearest.row) * 2.6 / away },
              );
            }
            this.pushTileFlash(eff.row, eff.col, pal.light, 0.32, delay, 0.14);
            if (firstContact > 0 && this.particleLevel !== 'off' && !this.reducedMotion) {
              const heading = Math.atan2(eff.row - nearest.row, eff.col - nearest.col);
              const unit = metrics.cellSize;
              for (let j = 0; j < 4; j++) {
                const angle = heading + (j - 1.5) * 0.26 + (Math.random() - 0.5) * 0.14;
                const speed = unit * (1.8 + Math.random() * 1.8);
                this.spawnParticle(
                  pt.x, pt.y, Math.cos(angle) * speed, Math.sin(angle) * speed - unit * 0.6,
                  unit * (0.11 + Math.random() * 0.08), j < 2 ? pal.main : pal.light,
                  0.36 + Math.random() * 0.19, j < 2 ? 'jelly-droplet' : j === 2 ? 'candy-shard' : 'sugar-crystal',
                  { delay, gravity: unit * 8, drag: 0.945, secondaryColor: pal.light },
                );
              }
            }
            continue;
          }
        }

        if (snap) this.spawnPoppingCandy(pt.x, pt.y, metrics.cellSize, snap.color, snap.special, undefined, undefined, stripedDelay);
        this.pushTileFlash(eff.row, eff.col, pal.light, CLEAR_TILE_FLASH_DURATION, CLEAR_TILE_FLASH_DELAY + stripedDelay);
        if (this.reducedMotion) continue;
        const unit = metrics.cellSize;
        const splash = this.spawnJuiceSplash(
          pt.x, pt.y, unit, color, Boolean(snap && snap.special !== 'none'), stripedDelay,
        );
        if (!splash) continue;

        // Lay out the *visible* particles, so even two drops fly to opposite
        // sides. Rotate the next material into the gaps left by the last one.
        const share = Math.max(0.3, Math.min(1, 6 / clearCount)) * boostCount;
        const density = share / computeParticleSpawnStride(this.particleLevel);
        const candy: ShatterKey = { color, special: 'none' };
        // Launch the largest drops across the match, leaving the line itself
        // clear. The syrup jets use the same phase to land between drops.
        const line = this.matchBeams.find(beam => beam.life === 0 && beam.axis &&
          beam.points.some(p => p.x === pt.x && p.y === pt.y));
        if (line) {
          const tilt = Math.sin(splash.seed) * 0.18;
          splash.seed = (line.axis === 'h' ? Math.PI / 2 : 0) + tilt;
        }
        // Shorten flights along a row or column so adjacent fans stay distinct.
        const spreadX = line?.axis === 'h' ? 0.58 : 1;
        const spreadY = line?.axis === 'v' ? 0.58 : 1;
        let phase = splash.seed;
        for (const layer of CLEAR_SPRAY) {
          // Keep the directional drops, skip the delayed glitter and fragments.
          if (this.simplifiedParticles && layer.kind !== 'jelly-droplet') continue;
          sprayRemainder += layer.count * density;
          const count = Math.floor(sprayRemainder);
          sprayRemainder -= count;
          if (layer.kind === 'jelly-droplet') splash.jetCount = Math.max(2, count);
          const star = layer.kind === 'star-burst';
          const glazed = layer.kind === 'jelly-droplet' || layer.kind === 'candy-shard';
          for (let i = 0; i < count; i++) {
            const angle = phase + (i + Math.random() * 0.12 - 0.06) * Math.PI * 2 / count;
            const dx = Math.cos(angle);
            const dy = Math.sin(angle);
            // Two opposite pieces carry the original silhouette. Keep just one
            // when a chain fills the board or the player chooses fewer particles.
            const miniature = layer.kind === 'jelly-droplet' && (i === 0 || (count >= 4 && i === Math.floor(count / 2)));
            const speed = unit * (miniature ? 6.4 : layer.speed) * (0.84 + Math.random() * 0.32);
            const gravity = miniature ? 16 : layer.gravity;
            const petal = star && i === count - 1 && count > 1 && (clearCount >= 4 || this.feverIntensity > 0.35);
            const tint = i % 2 ? pal.glow : glazed ? pal.main : pal.light;
            const particleColor = star && i === 0 ? '#ffce48' : tint;
            this.spawnParticle(
              pt.x + dx * unit * 0.16, pt.y + dy * unit * 0.16,
              dx * speed * spreadX, dy * speed * spreadY - unit * (layer.kind === 'glow-ember' ? 1 : gravity * 0.12),
              unit * layer.size * (0.85 + Math.random() * 0.3), particleColor,
              (miniature ? 0.46 : layer.life) * (0.9 + Math.random() * 0.2), petal ? 'petal-spark' : layer.kind,
              {
                delay: POP_RELEASE + stripedDelay + layer.lag + (star ? i * 0.026 : 0),
                candy: miniature ? candy : undefined, gravity: unit * gravity, drag: miniature ? 0.955 : layer.drag,
                secondaryColor: glazed ? pal.light : '#ffffff', keepAll: true,
              },
            );
          }
          phase += Math.PI * (3 - Math.sqrt(5));
        }
      } else if (eff.type === 'laser-h' || eff.type === 'laser-v') {
        const pal = eff.color ? CANDY_PALETTE[eff.color] : CANDY_PALETTE.red;
        const pt = cellCenter(eff.row, eff.col);
        const isH = eff.type === 'laser-h';
        this.pushLaser({
          orientation: isH ? 'h' : 'v',
          row: eff.row,
          col: eff.col,
          color: pal.glow,
          candyColor: eff.color,
          seed: Math.random() * 1000,
          life: this.impactDelay > 0 ? -this.impactDelay : 0,
          maxLife: 0.56,
        });

        this.spawnStripedLaunch(pt.x, pt.y, metrics.cellSize, isH, pal);

        // Outward-rippling sequential row/column candy-tinted flash & tile punch aligned with the 0.2s explosion delay
        const count = isH ? metrics.cols : metrics.rows;
        const originAxis = isH ? eff.col : eff.row;
        for (let idx = 0; idx < count; idx++) {
          const tr = isH ? eff.row : idx;
          const tc = isH ? idx : eff.col;
          const distCells = Math.abs(idx - originAxis);
          const waveDelay =
            STRIPED_ITEM_EXPLOSION_DELAY +
            Math.min(STRIPED_MAX_RIPPLE_DELAY, distCells * STRIPED_CELL_RIPPLE_DELAY);
          const flashCol = idx % 2 === 0 ? pal.glow : pal.light;
          this.pushTileFlash(tr, tc, flashCol, CLEAR_TILE_FLASH_DURATION, waveDelay);
          this.pushTileScalePulse(
            tr,
            tc,
            1.18,
            TILE_EXPLOSION_SCALE_DELAY,
            TILE_EXPLOSION_SCALE_DURATION,
            flashCol,
          );
        }

        this.kickCamera(isH ? 5.8 : 0, isH ? 0 : 5.8, 0.34);
        this.hitstop = Math.max(
          this.hitstop,
          this.impactDelay + STRIPED_ITEM_EXPLOSION_DELAY + STRIPED_MAX_RIPPLE_DELAY,
        );
        this.boardFlash = Math.max(this.boardFlash, 0.22);
        this.boardFlashColor = pal.glow;
      } else if (eff.type === 'lightning' && eff.targets && eff.targets.length > 0) {
        const origin = cellCenter(eff.row, eff.col);
        const flightDuration = 0.5;
        const boltCol = '#00f5ff';
        this.pushLightning({
          fromRow: eff.row,
          fromCol: eff.col,
          targets: eff.targets,
          color: eff.color,
          life: -this.impactDelay,
          flightDuration,
          shakeDuration: 0.55,
          maxLife: flightDuration + 0.55,
          seed: Math.random() * 1000,
          thicknessScale: eff.source === 'color-bomb' ? COLOR_BOMB_LIGHTNING_THICKNESS_SCALE : 1,
          hueOffset: pickRandomRainbowHue(),
          source: eff.source,
        }, metrics);
        this.pushColorBombNova({
          x: origin.x,
          y: origin.y,
          maxRadius: Math.max(metrics.boardWidth, metrics.boardHeight) * 0.39,
          color: eff.color,
          isSupernova: true,
          accompaniesStrike: true,
          life: -this.impactDelay,
          maxLife: 0.62,
        });
        for (const [index, t] of eff.targets.entries()) {
          const distance = Math.hypot(t.col - eff.col, t.row - eff.row);
          const { arrival } = lightningTravel(0, flightDuration, distance, index);
          const flashCol = MAGIC_WAND_PRISM_PALETTE[index % MAGIC_WAND_PRISM_PALETTE.length];
          this.pushTileFlash(t.row, t.col, flashCol, CLEAR_TILE_FLASH_DURATION, arrival);
          this.pushTileScalePulse(t.row, t.col, 1.18, TILE_EXPLOSION_SCALE_DELAY, TILE_EXPLOSION_SCALE_DURATION, flashCol);
        }
        this.trauma = Math.min(1, this.trauma + 0.58);
        this.hitstop = Math.max(this.hitstop, 0.048);
        this.boardFlash = Math.max(this.boardFlash, 0.42);
        this.boardFlashColor = boltCol;
      } else if (eff.type === 'color-bomb-spawn') {
        const pt = cellCenter(eff.row, eff.col);
        this.pushColorBombNova({
          x: pt.x,
          y: pt.y,
          maxRadius: metrics.cellSize * 2.1,
          color: eff.color,
          isSupernova: true,
          life: 0,
          maxLife: 0.54,
        });
        const spawnCols = ['#00f5ff', '#facc15', '#f472b6', '#39ff88', '#c084fc'];
        for (let i = 0; i < 16; i++) {
          const ang = (Math.PI * 2 * i) / 16;
          const spd = 115 + Math.random() * 145;
          this.spawnParticle(
            pt.x,
            pt.y,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            6.5 + Math.random() * 4,
            spawnCols[i % spawnCols.length],
            0.46 + Math.random() * 0.16,
            i % 2 === 0 ? 'lightning-spark' : 'star-burst',
            { gravity: 25, drag: 0.93 },
          );
        }
        this.boardFlash = Math.max(this.boardFlash, 0.28);
        this.boardFlashColor = '#00f5ff';
      } else if (eff.type === 'explosion') {
        const radius = eff.radius ?? 1.8;
        const reachCells = Math.max(2, Math.ceil(radius) + 1);
        if (this.explosionShockZones.length < 16) {
          this.explosionShockZones.push({
            row: eff.row,
            col: eff.col,
            reachCells,
            elapsed: 0,
            duration: EXPLOSION_OBSTACLE_SHAKE_DURATION,
          });
        }
        // 0.14s-delayed 2x background tile shake & scale-down across the explosion zone
        const blastPal = eff.color ? CANDY_PALETTE[eff.color] : CANDY_PALETTE.yellow;
        for (let dr = -reachCells; dr <= reachCells; dr++) {
          for (let dc = -reachCells; dc <= reachCells; dc++) {
            const tr = eff.row + dr;
            const tc = eff.col + dc;
            if (tr < 0 || tr >= metrics.rows || tc < 0 || tc >= metrics.cols) continue;
            const dist = Math.hypot(dr, dc);
            if (dist > reachCells + 0.25) continue;
            const pulseIntensity = Math.max(0.68, 1.38 - dist * 0.24);
            this.pushTileScalePulse(
              tr,
              tc,
              pulseIntensity,
              TILE_EXPLOSION_SCALE_DELAY,
              TILE_EXPLOSION_SCALE_DURATION,
              blastPal.light,
            );
          }
        }
        if (allowedExplosionSet && !allowedExplosionSet.has(effIdx)) continue;
        const explosionId = this.acquireExplosionSlot();
        if (explosionId === null) continue;

        const pt = cellCenter(eff.row, eff.col);
        const pal = eff.color ? CANDY_PALETTE[eff.color] : CANDY_PALETTE.yellow;
        const burstScale = Math.max(0.35, Math.min(1, radius / 1.6));

        const density = 1 / Math.sqrt(Math.min(explosionIndices.length, MAX_CONCURRENT_EXPLOSION_EFFECTS));
        this.pushExplosionBloom({
          x: pt.x,
          y: pt.y,
          radius: metrics.cellSize * radius,
          color: pal.glow,
          lightColor: pal.light,
          life: -this.impactDelay,
          maxLife: 0.58,
          explosionId,
        });

        // Lush hero jelly juice splash + orbiting vibrant fruit splatter satellites on candy explosions
        const blastColor: CandyColor = eff.color ?? 'yellow';
        this.spawnJuiceSplash(
          pt.x,
          pt.y,
          metrics.cellSize * Math.min(1.35, 0.84 + radius * 0.24),
          blastColor,
          true,
        );
        // Small after-blasts crackle round the edge as the main one cools
        const satSplashes = this.simplifiedParticles || explosionIndices.length > 1 ? 0 : this.particleLevel === 'full' ? 4 : 3;
        for (let si = 0; si < satSplashes; si++) {
          const sAng = (Math.PI * 2 * si) / satSplashes + (eff.row * 0.7 + eff.col * 1.1);
          const sDist = metrics.cellSize * radius * 0.52;
          this.spawnJuiceSplash(
            pt.x + Math.cos(sAng) * sDist,
            pt.y + Math.sin(sAng) * sDist,
            metrics.cellSize * (0.38 + 0.15 * burstScale),
            blastColor,
            false,
            0.06 + si * 0.075,
          );
        }

        if (!this.reducedMotion) {
          this.blastJolts.push({ row: eff.row, col: eff.col, radius, life: -this.impactDelay });
        }
        // Use the same palette and timing for the shock front and the shattered tiles.
        this.spawnParticle(pt.x, pt.y, 0, 0, metrics.cellSize * radius / PARTICLE_SIZE_MULTIPLIER, pal.glow, BLAST_WAVE_DURATION, 'shockwave-ring', {
          gravity: 0,
          drag: 1,
          secondaryColor: pal.light,
          explosionId,
        });

        this.spawnBlastSmoke(pt.x, pt.y, metrics.cellSize, radius, density, pal.light, explosionId);

        this.spawnBlastSpray(pt.x, pt.y, metrics.cellSize, radius, density, blastColor, explosionId);

        this.kickCamera((Math.random() - 0.5) * 7.5 * burstScale, 4.8 * burstScale, 0.62);
        this.hitstop = Math.max(this.hitstop, 0.045);
        this.boardFlash = Math.max(this.boardFlash, 0.18);
        this.boardFlashColor = pal.glow;
      } else if (
        eff.type === 'fish-launch' &&
        eff.targetRow !== undefined &&
        eff.targetCol !== undefined
      ) {
        const from = cellCenter(eff.row, eff.col);
        const to = cellCenter(eff.targetRow, eff.targetCol);
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.hypot(dx, dy);
        // Aim lateral arc inward toward board center so 3-item bounce waypoints stay over the board
        const boardCenterX = metrics.originX + metrics.boardWidth * 0.5;
        const boardCenterY = metrics.originY + metrics.boardHeight * 0.5;
        const midChordX = (from.x + to.x) * 0.5;
        const midChordY = (from.y + to.y) * 0.5;
        const perpX = dist > 0.001 ? -dy / dist : 0;
        const perpY = dist > 0.001 ? dx / dist : 1;
        const centerDot = (boardCenterX - midChordX) * perpX + (boardCenterY - midChordY) * perpY;
        const bowSign =
          Math.abs(centerDot) > 2
            ? centerDot > 0
              ? 1
              : -1
            : Math.abs(dx) < 12
              ? Math.random() < 0.5
                ? -1
                : 1
              : dx > 0
                ? -1
                : 1;
        const lateralArc =
          bowSign * Math.min(metrics.cellSize * 0.58, Math.max(metrics.cellSize * 0.22, dist * 0.12));
        const pal = CANDY_PALETTE[eff.color ?? 'yellow'];

        // Hold the spray through the crouch and release it as the tail clears the surface.
        if (!this.reducedMotion && this.particleLevel !== 'off') {
          const cell = metrics.cellSize;
          const delay = fishLeapWindows(dist, cell)[0][0] * FISH_FLIGHT_DURATION;
          const count = this.particleLevel === 'full' ? 6 : 3;
          for (let i = 0; i < count; i++) {
            const angle = (i + 0.5) * Math.PI * 2 / count;
            const glint = i % 3 === 1;
            this.spawnParticle(
              from.x, from.y + cell * 0.12,
              Math.cos(angle) * cell * 2.6, (Math.sin(angle) * 1.55 - 0.6) * cell,
              cell * (glint ? 0.16 : 0.13), glint ? '#ffffff' : i % 2 ? pal.light : '#67e8f9',
              glint ? 0.34 : 0.5, glint ? 'star-burst' : 'bubble',
              { gravity: -cell, drag: 0.95, delay, keepAll: true },
            );
          }
        }

        this.fishes.push({
          fromX: from.x,
          fromY: from.y,
          toX: to.x,
          toY: to.y,
          cellSize: metrics.cellSize,
          lateralArc,
          color: eff.color ?? 'yellow',
          life: 0,
          maxLife: FISH_FLIGHT_DURATION,
        });
      } else if (eff.type === 'objective-fly') {
        const seq = flyerSeq++;
        const from = cellCenter(eff.row, eff.col);
        const domTarget = eff.objectiveId ? objectiveTargets?.get(eff.objectiveId) : undefined;
        const toX = domTarget?.x ?? metrics.originX + metrics.boardWidth * 0.5;
        const toY = domTarget?.y ?? hudTopY;
        const obs = eff.obstacle;
        const color = obs
          ? OBSTACLE_META[obs].color
          : eff.color
            ? CANDY_PALETTE[eff.color].main
            : '#fbbf24';
        const lightColor = obs
          ? OBSTACLE_META[obs].lightColor
          : eff.color
            ? CANDY_PALETTE[eff.color].light
            : '#fef9c3';
        const kick = computeFlyerExplosionImpulse(
          from.x,
          from.y,
          this.recentBlastImpulses,
          metrics.cellSize,
          effIdx + eff.row * 7 + eff.col * 13,
        );
        const { ctrlX, ctrlY } = computeFlyerArcControlPoint(
          from.x,
          from.y,
          toX,
          toY,
          metrics.cellSize,
          seq,
        );
        const stripedDelay = computeStripedItemExplosionDelay(eff.row, eff.col, batchLasers);
        const delay = this.impactDelay + stripedDelay + Math.min(0.28, seq * 0.052);
        const maxLife = computeFlyerFlightDuration(seq, kick.kickDuration);
        this.flyers.push({
          fromX: from.x,
          fromY: from.y,
          toX,
          toY,
          ctrlX,
          ctrlY,
          cellSize: metrics.cellSize,
          targetSize: domTarget?.size,
          color,
          lightColor,
          candyColor: eff.color,
          special: eff.special,
          obstacle: obs,
          dropTarget: eff.dropTarget,
          objectiveId: eff.objectiveId,
          delay,
          life: delay > 0 ? -delay : 0,
          maxLife,
          kickVx: kick.kickVx,
          kickVy: kick.kickVy,
          kickSpin: kick.kickSpin,
          kickDuration: kick.kickDuration,
          blastStrength: kick.blastStrength,
        });
      } else if (eff.type === 'popup' && eff.text) {
        if (!SHOW_SCORE_POPUPS && isScorePopupPayload(eff.text, eff.points)) {
          continue;
        }
        const pt = cellCenter(eff.row, eff.col);
        const pts = eff.points ?? 0;
        const tierCfg = computeScorePopupTier(pts, eff.cascade ?? 1);
        const formattedText =
          pts >= 1000 && /^\+\d+$/.test(eff.text.trim())
            ? `+${pts.toLocaleString()}`
            : eff.text;
        const nearCallout = this.popups.some(
          (p) => p.isCallout && Math.abs(p.y - pt.y) < 54,
        );
        const nearbyPopups = this.popups.filter(
          (p) => !p.isCallout && Math.hypot(p.x - pt.x, p.y - pt.y) < 56,
        ).length;
        const offset = computeScorePopupOffset(nearbyPopups, nearCallout);
        const popX = pt.x + offset.offsetX;
        const popY = pt.y + offset.offsetY;
        const pal = eff.color ? CANDY_PALETTE[eff.color] : undefined;
        const cascadeLevel = eff.cascade ?? 1;
        this.popups.push({
          x: popX,
          y: popY,
          vx: offset.vx,
          floatSpeed: tierCfg.floatSpeed,
          text: formattedText,
          color:
            tierCfg.tier === 'mega'
              ? '#fff0a8'
              : tierCfg.tier === 'big'
                ? '#fde047'
                : pal?.light ?? '#ffffff',
          candyColor: eff.color,
          points: pts,
          tier: tierCfg.tier,
          cascade: cascadeLevel,
          cascadeBadge: tierCfg.cascadeBadge,
          scale: tierCfg.scale,
          life: 0,
          maxLife: tierCfg.maxLife,
          isCallout: false,
          hasHalo: tierCfg.hasHalo,
          seed: Math.random() * 100,
        });

        // High-impact cascade burst on tier 2+ floating text, or celebratory sparkle pop on big/mega scores
        if (cascadeLevel >= 2) {
          this.spawnCascadeTextBurst(popX, popY, cascadeLevel, metrics, eff.color);
        } else if (tierCfg.tier !== 'standard' && this.particleLevel !== 'off') {
          const sparkCount = tierCfg.tier === 'mega' ? 6 : 4;
          for (let si = 0; si < sparkCount; si++) {
            const sAng = (Math.PI * 2 * si) / sparkCount + (Math.random() - 0.5) * 0.35;
            const sSpd = (42 + Math.random() * 58) * (tierCfg.tier === 'mega' ? 1.25 : 1);
            this.spawnParticle(
              popX + Math.cos(sAng) * 8,
              popY + Math.sin(sAng) * 4,
              Math.cos(sAng) * sSpd,
              Math.sin(sAng) * sSpd - 34,
              (tierCfg.tier === 'mega' ? 5.2 : 4.2) + Math.random() * 2.0,
              si % 2 === 0 ? '#fef08a' : pal?.glow ?? '#ffffff',
              0.42 + Math.random() * 0.18,
              si % 3 === 0 ? 'jelly-droplet' : 'star-burst',
              { gravity: si % 3 === 0 ? 190 : -36, drag: 0.92, secondaryColor: '#ffffff' },
            );
          }
        }
      } else if (eff.type === 'obstacle-hit' && eff.damagedObstacle) {
        const remainingLayers = Math.max(0, Math.round(eff.remainingLayers ?? 0));
        const isFinalShatter = remainingLayers === 0;
        const obsMeta = OBSTACLE_META[eff.damagedObstacle];
        const stripedDelay = computeStripedItemExplosionDelay(eff.row, eff.col, batchLasers);
        const hitSeed = eff.row * 7.13 + eff.col * 11.47 + this.time * 2.3;
        const existingHit = this.obstacleHits.find(
          (h) => h.row === eff.row && h.col === eff.col,
        );
        if (existingHit) {
          // A direct match and a soda splash can break two layers in one frame.
          if (eff.splashFrom || existingHit.life > 0) existingHit.splashFrom = eff.splashFrom;
          existingHit.obstacle = eff.damagedObstacle;
          existingHit.remainingLayers = remainingLayers;
          existingHit.life = -(this.impactDelay + stripedDelay);
          existingHit.maxLife = OBSTACLE_HIT_IMPACT_DURATION;
          existingHit.seed = hitSeed;
        } else if (this.obstacleHits.length < 36) {
          this.obstacleHits.push({
            splashFrom: eff.splashFrom,
            row: eff.row,
            col: eff.col,
            obstacle: eff.damagedObstacle,
            remainingLayers,
            life: -(this.impactDelay + stripedDelay),
            maxLife: OBSTACLE_HIT_IMPACT_DURATION,
            seed: hitSeed,
          });
        }
        this.pushTileFlash(
          eff.row,
          eff.col,
          obsMeta.lightColor,
          isFinalShatter ? 0.24 : 0.18,
          CLEAR_TILE_FLASH_DELAY + stripedDelay,
        );
        this.pushTileScalePulse(
          eff.row,
          eff.col,
          isFinalShatter ? 1.13 : 1.07,
          stripedDelay,
          isFinalShatter ? 0.26 : 0.2,
          obsMeta.color,
        );
        const prevImpactDelay = this.impactDelay;
        this.impactDelay += stripedDelay;
        try {
          if (isFinalShatter) {
            this.spawnObstacleDebris(eff.row, eff.col, eff.damagedObstacle, metrics, hitSeed);
            if (this.screenShakeEnabled && !this.reducedMotion) {
              this.trauma = Math.min(1, this.trauma + 0.042);
            }
          } else {
            this.spawnObstacleLayerPeel(eff.row, eff.col, eff.damagedObstacle, remainingLayers, metrics);
          }
        } finally {
          this.impactDelay = prevImpactDelay;
        }
      } else if (eff.type === 'mystery-reveal') {
        const pt = cellCenter(eff.row, eff.col);
        const pal = eff.color ? CANDY_PALETTE[eff.color] : CANDY_PALETTE.blue;
        this.pushExplosionBloom({
          x: pt.x,
          y: pt.y,
          radius: metrics.cellSize * 1.35,
          color: '#38bdf8',
          lightColor: '#fef08a',
          life: 0,
          maxLife: 0.36,
        });
        this.pushTileFlash(eff.row, eff.col, '#7dd3fc', CLEAR_TILE_FLASH_DURATION);
        this.pushTileScalePulse(eff.row, eff.col, 1.16, TILE_EXPLOSION_SCALE_DELAY, TILE_EXPLOSION_SCALE_DURATION, '#7dd3fc');
        this.spawnParticle(pt.x, pt.y, 0, 0, metrics.cellSize * 1.32, '#f472b6', 0.44, 'shockwave-ring', {
          gravity: 0,
          drag: 1,
          secondaryColor: '#fdf2f8',
        });
        const burstColors = ['#38bdf8', '#fef08a', '#f472b6', pal.glow, '#ffffff'];
        for (let i = 0; i < 16; i++) {
          const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.25;
          const spd = 85 + Math.random() * 155;
          this.spawnParticle(
            pt.x,
            pt.y,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd - 35,
            4.2 + Math.random() * 3.4,
            burstColors[i % burstColors.length],
            0.48 + Math.random() * 0.24,
            i % 3 === 0 ? 'confetti-ribbon' : i % 2 === 0 ? 'star-burst' : 'sugar-crystal',
            { gravity: 180, drag: 0.94, secondaryColor: '#ffffff' },
          );
        }
        this.trauma = Math.min(1, this.trauma + 0.24);
      } else if (eff.type === 'callout' && eff.text) {
        const pt = cellCenter(eff.row, eff.col);
        const calloutCascade = eff.cascade ?? 0;
        // Replace any previous active callout so banner words never stack
        this.popups = this.popups.filter((p) => !p.isCallout);
        // Sit a row above the announced tile (below it near the top), so the
        // banner never hides the candy that just changed.
        const above = pt.y - metrics.cellSize * 1.1;
        const bannerY = above >= metrics.originY + metrics.cellSize * 0.4 ? above : pt.y + metrics.cellSize * 1.1;
        this.popups.push({
          x: pt.x,
          y: bannerY,
          text: eff.text,
          color: '#00f5ff',
          candyColor: eff.color,
          cascade: calloutCascade > 0 ? calloutCascade : undefined,
          scale: calloutCascade >= 2 ? 1.16 : 1.12,
          life: 0,
          maxLife: 1.16,
          isCallout: true,
          hasHalo: true,
          seed: Math.random() * 100,
        });
        if (calloutCascade >= 2) {
          this.spawnCascadeTextBurst(pt.x, pt.y, calloutCascade, metrics, eff.color);
        }
        // Celebratory confetti burst on callouts!
        for (let i = 0; i < 16; i++) {
          const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
          const spd = 140 + Math.random() * 200;
          this.spawnParticle(
            pt.x + (Math.random() - 0.5) * 90,
            pt.y,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            7 + Math.random() * 5,
            CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            0.85 + Math.random() * 0.35,
            'confetti-ribbon',
          );
        }
      }
    }
  }

  step(dt: number, metrics?: BoardMetrics): void {
    this.time += dt;
    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
    }
    this.trauma = this.screenShakeEnabled
      ? Math.max(0, this.trauma - dt * 1.85)
      : 0;
    const kickDecay = Math.exp(-15.5 * dt);
    this.kickX = Math.abs(this.kickX) < 0.05 ? 0 : this.kickX * kickDecay;
    this.kickY = Math.abs(this.kickY) < 0.05 ? 0 : this.kickY * kickDecay;
    if (this.screenShakeEnabled && (Math.abs(this.camZoom - 1) > 0.0002 || Math.abs(this.camZoomVel) > 0.002)) {
      const zStep = stepCameraZoomSpring(this.camZoom, this.camZoomVel, dt);
      this.camZoom = zStep.zoom;
      this.camZoomVel = zStep.velocity;
    } else {
      this.camZoom = 1;
      this.camZoomVel = 0;
    }
    this.cascadeEnergy = Math.max(0, this.cascadeEnergy - dt * 1.35);
    this.boardFlash = Math.max(0, this.boardFlash - dt * 3.6);
    if (this.boardDim) {
      this.boardDim.life += dt;
      if (this.boardDim.liftLife >= 0) {
        this.boardDim.liftLife += dt;
        if (this.boardDim.liftLife >= BOARD_DIM_LIFT_SECONDS) this.boardDim = null;
      }
    }
    if (this.winWave) {
      this.winWave.life += dt;
      if (this.winWave.life >= WIN_WAVE_SECONDS) this.winWave = null;
    }
    if (this.practiceWin) {
      this.practiceWin.life += dt;
      if (this.practiceWin.life >= PRACTICE_WIN_SECONDS) this.practiceWin = null;
    }
    if (this.practiceNudge) {
      this.practiceNudge.life += dt;
      if (this.practiceNudge.life >= this.practiceNudge.maxLife) {
        this.practiceNudge = null;
      }
    }

    this.stepFish(dt, metrics);

    // Update pooled particles with drag, gravity, aerodynamic flutter, vortex swirl & physical board-rail/floor bounce
    if (this.activeParticleCount > 0) {
      const boardFloorY = metrics ? metrics.originY + metrics.boardHeight - 4 : null;
      const boardMinX = metrics ? metrics.originX + 4 : null;
      const boardMaxX = metrics ? metrics.originX + metrics.boardWidth - 4 : null;
      const activeNova = this.colorBombNovas.find(n => n.life >= 0);
      const vortexCenterX = activeNova
        ? activeNova.x
        : metrics
          ? metrics.originX + metrics.boardWidth * 0.5
          : 0;
      const vortexCenterY = activeNova
        ? activeNova.y
        : metrics
          ? metrics.originY + metrics.boardHeight * 0.5
          : 0;
      const vortexStrength = activeNova
        ? 185
        : this.feverIntensity > 0.35
          ? 92 * this.feverIntensity
          : 0;
      let remaining = this.activeParticleCount;
      for (let i = 0; i < POOL_SIZE && remaining > 0; i++) {
        const p = this.particles[i];
        if (!p.active) continue;
        remaining--;
        p.life += dt;
        if (p.life < 0) continue;
        if (p.life >= p.maxLife) {
          p.active = false;
          this.activeParticleCount--;
          continue;
        }
        if (p.kind !== 'shockwave-ring') {
          // A frame can straddle the release. Move only for the active part.
          const elapsed = Math.min(dt, p.life);
          p.prevX = p.x;
          p.prevY = p.y;
          const d = p.drag === 1 ? 1 : Math.pow(p.drag, elapsed * 60);
          p.vx *= d;
          p.vy = p.vy * d + p.gravity * elapsed;
          if (vortexStrength > 0 && (p.kind === 'glow-ember' || p.kind === 'star-burst')) {
            const curl = computeParticleVortexCurl(
              p.x,
              p.y,
              vortexCenterX,
              vortexCenterY,
              vortexStrength,
            );
            p.vx += curl.ax * elapsed;
            p.vy += curl.ay * elapsed;
          }
          p.x += p.vx * elapsed;
          p.y += p.vy * elapsed;
          if (p.kind === 'glow-ember') {
            const turb = computeEmberTurbulence(this.time, p.life, i);
            p.x += turb.driftX * elapsed;
            p.y += turb.driftY * elapsed;
          } else if (p.kind === 'bubble') {
            p.x += Math.sin(this.time * 6.5 + i) * 24 * elapsed;
          } else if (p.kind === 'smoke-puff') {
            const drift = computeSmokeCurlStep(this.time, p.life, p.maxLife, p.seed, p.vx, p.vy, i);
            p.x += drift.dx * elapsed;
            p.y += drift.dy * elapsed;
          } else if (p.kind === 'confetti-ribbon') {
            p.x += Math.sin(this.time * 7.2 + i * 1.7) * 34 * elapsed;
          } else if (p.kind === 'petal-spark') {
            p.x += Math.sin(this.time * 9.4 + i * 2.1) * 42 * elapsed;
            p.y += Math.cos(this.time * 6.8 + i * 1.3) * 14 * elapsed;
          } else if (
            p.kind === 'jelly-droplet' ||
            p.kind === 'sugar-crystal' ||
            p.kind === 'candy-shard' ||
            p.kind === 'crumb'
          ) {
            const bounceRest = p.restitution ??
              (p.kind === 'candy-shard' ? 0.48 : p.kind === 'crumb' ? 0.34 : 0.44);
            if (boardFloorY !== null && p.y >= boardFloorY && p.vy > 24) {
              const impactVy = Math.abs(p.vy);
              const bounce = computeParticleBounceStep(
                p.y,
                p.vy,
                p.vx,
                boardFloorY,
                bounceRest,
                0.78,
              );
              if (bounce.bounced) {
                recordParticleBounce(p, 'floor', boardFloorY);
                p.y = bounce.y;
                p.vy = bounce.vy;
                p.vx = bounce.vx;
                p.vRot += bounce.spinKick;
                const canSpawnBounceSpark =
                  !this.simplifiedParticles && p.bounceCount === 1 &&
                  ((this.particleLevel === 'full' &&
                    impactVy > 55 &&
                    this.activeParticleCount < POOL_SIZE - 24) ||
                    (this.particleLevel === 'reduced' &&
                      impactVy > 72 &&
                      (i & 1) === 0 &&
                      this.activeParticleCount < POOL_SIZE - 48));
                if (canSpawnBounceSpark) {
                  const sparkKind: ParticleKind =
                    p.kind === 'candy-shard' || p.kind === 'sugar-crystal'
                      ? 'star-burst'
                      : 'jelly-droplet';
                  this.spawnParticle(
                    p.bounceX,
                    boardFloorY - 1,
                    p.vx * 0.35 + (Math.random() - 0.5) * 48,
                    -Math.min(125, impactVy * 0.42 + 24),
                    Math.max(2.4, p.size * 0.72),
                    sparkKind === 'star-burst' ? '#ffffff' : p.color,
                    0.2 + Math.random() * 0.1,
                    sparkKind,
                    { gravity: 380, drag: 0.94, secondaryColor: p.secondaryColor, keepAll: true },
                  );
                }
              }
            }
            if (boardMinX !== null && boardMaxX !== null) {
              const sideBounce = computeParticleSideBounce(
                p.x,
                p.vx,
                p.vy,
                boardMinX,
                boardMaxX,
                p.kind === 'crumb' && p.restitution === undefined ? 0.32 : bounceRest,
                0.86,
              );
              if (sideBounce.bounced) {
                if (p.vx < 0) recordParticleBounce(p, 'left', boardMinX);
                else recordParticleBounce(p, 'right', boardMaxX);
                p.x = sideBounce.x;
                p.vx = sideBounce.vx;
                p.vy = sideBounce.vy;
                p.vRot += sideBounce.spinKick;
              }
            }
          }
          p.rotation += p.vRot * elapsed;
        }
        p.alpha = particleOpacity(p.kind, p.life / p.maxLife);
      }
    }

    this.shatter.step(dt);
    compactInPlace(this.poppingCandies, (pc) => {
      pc.life += dt;
      return pc.life < pc.maxLife;
    });

    compactInPlace(this.tileFlashes, (tf) => {
      tf.life += dt;
      return tf.life < tf.delay + tf.maxLife;
    });

    compactInPlace(this.tileScalePulses, (tp) => {
      tp.life += dt;
      return tp.life < tp.delay + tp.maxLife;
    });

    compactInPlace(this.landingSheens, (ls) => {
      ls.life += dt;
      return ls.life < ls.maxLife;
    });

    // Lasers emit sleek candy-crystal & electric sparks along the active comet wake & synchronized board-edge rebound bursts
    compactInPlace(this.lasers, (l) => {
      const previousLife = l.life;
      l.life += dt;
      if (metrics && l.life >= 0 && l.life < l.maxLife * 0.78 && !this.reducedMotion && this.particleLevel !== 'off') {
        if (previousLife < l.maxLife * STRIPED_COMET_ARRIVAL_U) {
          this.spawnStripedWake(l, previousLife, metrics);
        }
        if (l.life >= l.maxLife * STRIPED_REBOUND_START_U && !l.edgeBurstSpawned) {
          l.edgeBurstSpawned = true;
          const unit = metrics.cellSize / 52;
          const cx = metrics.originX + (l.col + 0.5) * metrics.cellSize;
          const cy = metrics.originY + (l.row + 0.5) * metrics.cellSize;
          const edgeCount = this.particleLevel === 'full' ? 5 : 3;
          const isH = l.orientation === 'h';
          const cells = isH ? metrics.cols : metrics.rows;
          const span = computeStripedActiveSpanBounds(l.minIdx ?? 0, l.maxIdx ?? cells - 1, cells,
            isH ? metrics.originX : metrics.originY, metrics.cellSize);
          const edgeSpecs = computeLaserEdgeImpactSpec(isH, metrics.cellSize);
          for (const dir of [-1, 1]) {
            const wall = dir < 0 ? span.startPx : span.endPx;
            const ex = isH ? wall : cx;
            const ey = isH ? cy : wall;
            const inwardAng = (isH ? 0 : Math.PI / 2) + (dir > 0 ? Math.PI : 0);
            // Board-edge candy-tinted shockwave pop + crystalline & electric rebound spray (synced to comet arrival)
            const edgeTint = l.candyColor ? CANDY_PALETTE[l.candyColor] : undefined;
            const edgePrimary = edgeTint?.glow ?? l.color;
            const edgeLight = edgeTint?.light ?? '#ffffff';
            this.spawnParticle(ex, ey, 0, 0, metrics.cellSize * 0.62, edgePrimary, 0.3, 'shockwave-ring', {
              gravity: 0,
              drag: 1,
              secondaryColor: edgeLight,
            });
            for (let ei = 0; ei < edgeSpecs.length; ei++) {
              const es = edgeSpecs[ei];
              if (es.endSign !== dir) continue;
              const bolt = (isH ? es.vy : es.vx) !== 0; // angled bolts flank the central crystal
              const sparkCol = bolt ? edgePrimary : edgeLight;
              this.spawnParticle(
                ex,
                ey,
                es.vx,
                es.vy,
                es.size * unit * (bolt ? 0.78 : 1.1),
                sparkCol,
                es.life,
                bolt ? 'lightning-bolt' : 'sugar-crystal',
                { gravity: 42 * unit, drag: 0.9, secondaryColor: '#ffffff', keepAll: true },
              );
            }
            for (let ei = 0; ei < edgeCount; ei++) {
              const spread = (ei / (edgeCount - 1) - 0.5) * 1.95 + (Math.random() - 0.5) * 0.16;
              const spd = (185 + Math.random() * 140) * unit;
              const kind: ParticleKind = ei % 3 === 0 ? 'sugar-crystal' : ei % 3 === 1 ? 'star-burst' : 'confetti-ribbon';
              const sparkCol = ei % 2 === 0 ? edgePrimary : edgeLight;
              this.spawnParticle(
                ex,
                ey,
                Math.cos(inwardAng + spread) * spd,
                Math.sin(inwardAng + spread) * spd - 22 * unit,
                (kind === 'star-burst' ? 8.4 : 6.8) * unit,
                sparkCol,
                0.32 + Math.random() * 0.14,
                kind,
                { gravity: kind === 'confetti-ribbon' ? 92 * unit : 64 * unit, drag: 0.94, secondaryColor: '#ffffff', keepAll: true },
              );
            }
          }
        }
      }
      return l.life < l.maxLife;
    });

    compactInPlace(this.lightnings, (l) => {
      l.life += dt;
      return l.life < l.maxLife;
    });

    compactInPlace(this.flyerArrivals, (arr) => {
      arr.life += dt;
      return arr.life < arr.maxLife;
    });

    compactInPlace(this.flyers, (f) => {
      f.life += dt;
      if (f.life < f.maxLife) return true;

      // Start at the actual contact time within this frame. Nearby arrivals
      // at one well share a single burst, but every item still reports in.
      const age = f.life - f.maxLife;
      const isBoardLanding = Boolean(f.panelToBoard || f.isMoveBonus);
      const maxLife = isBoardLanding ? 0.46 : 0.4;
      if (f.objectiveId) this.arrivedObjectiveIds.push(f.objectiveId);
      if (age >= maxLife) return false;
      if (!isBoardLanding && f.objectiveId && this.flyerArrivals.some(
        (arr) => arr.objectiveId === f.objectiveId && Math.abs(arr.life - age) < 0.2,
      )) return false;
      this.flyerArrivals.push({
        x: f.toX,
        y: f.toY,
        objectiveId: f.objectiveId,
        targetSize: isBoardLanding ? f.cellSize : f.targetSize,
        lightColor: f.lightColor,
        color: f.color,
        isBoardLanding,
        life: age,
        maxLife,
      });
      return false;
    });

    compactInPlace(this.popups, (p) => {
      p.life += dt;
      if (!p.isCallout) {
        const u = Math.min(1, p.life / Math.max(0.01, p.maxLife));
        const speed = p.floatSpeed ?? (p.tier === 'mega' ? 68 : 58);
        p.y -= speed * (1 - 0.52 * u) * dt;
        if (p.vx) {
          p.x += p.vx * (1 - u) * dt;
        }
      }
      return p.life < p.maxLife;
    });

    compactInPlace(this.colorBombNovas, (n) => {
      n.life += dt;
      return n.life < n.maxLife;
    });

    compactInPlace(this.blastJolts, (jolt) => {
      jolt.life += dt;
      return jolt.life < BLAST_JOLT_SECONDS + 0.2;
    });

    compactInPlace(this.toolProps, (prop) => {
      prop.life += dt;
      const u = Math.min(1, prop.life / Math.max(0.01, prop.maxLife));
      if (prop.kind === 'hammer' && u >= HAMMER_STRIKE_PROGRESS && !prop.impactBurstSpawned) {
        prop.impactBurstSpawned = true;
        this.punchCameraZoom('explosion', 0.92);
        this.trauma = Math.min(1, this.trauma + 0.24);
        const unit = prop.cellSize / 52;
        const pal = prop.smashColor ? CANDY_PALETTE[prop.smashColor] : null;
        this.impactCracks.push({
          x: prop.x,
          y: prop.y,
          cellSize: prop.cellSize,
          seed: Math.random() * Math.PI * 2,
          life: 0,
          maxLife: 0.9,
        });
        this.spawnParticle(
          prop.x,
          prop.y,
          0,
          0,
          prop.cellSize * 1.18,
          prop.color || '#ec4899',
          0.32,
          'shockwave-ring',
          { gravity: 0, drag: 1, secondaryColor: '#ffffff' },
        );
        // Warm cream dust kicked out to both sides along the face of the board
        for (const side of [-1, 1]) {
          this.spawnParticle(
            prop.x + side * prop.cellSize * 0.22,
            prop.y + prop.cellSize * 0.26,
            side * (56 + Math.random() * 38) * unit,
            -16 * unit,
            (10.5 + Math.random() * 3.5) * unit,
            '#fff1e0',
            (0.46 + Math.random() * 0.12) * 2,
            'smoke-puff',
            { gravity: -36 * unit, drag: 0.89, secondaryColor: '#fde68a', delay: SMOKE_PUFF_DELAY, keepAll: true },
          );
        }
        // Heavy chunks of the smashed candy: thrown up, then falling and bouncing
        const burstCount = this.particleLevel === 'full' ? 18 : 12;
        for (let k = 0; k < burstCount; k++) {
          const ang = (Math.PI * 2 * k) / burstCount + (Math.random() - 0.5) * 0.28;
          const spd = (110 + Math.random() * 190) * unit;
          const bKind: ParticleKind =
            k % 6 === 5 ? 'star-burst' : k % 3 === 2 ? 'jelly-droplet' : 'candy-shard';
          this.spawnParticle(
            prop.x + Math.cos(ang) * 5,
            prop.y + Math.sin(ang) * 5,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd - 130 * unit,
            (bKind === 'candy-shard' ? 9 + Math.random() * 6 : 5 + Math.random() * 3.5) * unit,
            (k % 2 === 0 ? pal?.main : pal?.light) ?? (k % 2 === 0 ? prop.color : '#fef08a'),
            0.6 + Math.random() * 0.32,
            bKind,
            {
              gravity: bKind === 'star-burst' ? 140 * unit : 760 * unit,
              drag: 0.965,
              secondaryColor: pal?.light ?? '#ffffff',
              keepAll: true,
            },
          );
        }
      } else if (prop.kind === 'brush' && u > 0.08 && u < 0.86) {
        prop.fleckTimer = (prop.fleckTimer ?? 0) - dt;
        if (prop.fleckTimer <= 0) {
          prop.fleckTimer = 0.032;
          const sweep = -1 + u * 2;
          const px = prop.x + sweep * prop.cellSize * 0.72;
          const py = prop.y - Math.sin(u * Math.PI) * prop.cellSize * 0.24;
          const unit = prop.cellSize / 52;
          const isSpark = Math.random() < 0.4;
          this.spawnParticle(
            px + (Math.random() - 0.5) * 6,
            py + (Math.random() - 0.5) * 6,
            (48 + Math.random() * 75) * unit,
            (-36 + (Math.random() - 0.5) * 68) * unit,
            (3.6 + Math.random() * 2.8) * unit,
            isSpark ? '#ffffff' : prop.color || '#38bdf8',
            0.3 + Math.random() * 0.16,
            isSpark ? 'star-burst' : 'jelly-droplet',
            { gravity: isSpark ? 30 * unit : 340 * unit, drag: 0.94, secondaryColor: '#e0f2fe', keepAll: true },
          );
        }
      } else if (prop.kind === 'ufo' && u > 0.04 && u < 0.94 && this.particleLevel !== 'off') {
        prop.fleckTimer = (prop.fleckTimer ?? 0) - dt;
        if (prop.fleckTimer <= 0) {
          prop.fleckTimer = this.particleLevel === 'full' ? 0.036 : 0.06;
          const targets = prop.targets ?? [];
          const originX = prop.boardOriginX ?? prop.x;
          const boardW = prop.boardWidth ?? prop.cellSize * 7;
          const startX = originX - prop.cellSize * 1.2;
          const endX = originX + boardW + prop.cellSize * 1.2;
          const totalWp = targets.length + 2;
          const segCount = Math.max(1, totalWp - 1);
          const scaled = u * segCount;
          const segIdx = Math.min(segCount - 1, Math.floor(scaled));
          const localT = scaled - segIdx;
          const smoothT = localT * localT * (3 - 2 * localT);
          const wpAt = (idx: number) =>
            idx === 0
              ? { x: startX, y: prop.y - prop.cellSize * 0.5 }
              : idx === totalWp - 1
                ? { x: endX, y: prop.y - prop.cellSize * 0.6 }
                : { x: targets[idx - 1].x, y: targets[idx - 1].y - prop.cellSize * 0.92 };
          const p0 = wpAt(segIdx);
          const p1 = wpAt(segIdx + 1);
          const ux = p0.x + (p1.x - p0.x) * smoothT;
          const uy = p0.y + (p1.y - p0.y) * smoothT + Math.sin(u * Math.PI * 6) * 5;
          const unit = prop.cellSize / 52;
          const isCyan = Math.random() < 0.5;
          this.spawnParticle(
            ux + (Math.random() - 0.5) * prop.cellSize * 0.36,
            uy + prop.cellSize * 0.24,
            ((Math.random() - 0.5) * 44 - (p1.x - p0.x) * 0.14) * unit,
            (46 + Math.random() * 58) * unit,
            (3.2 + Math.random() * 2.4) * unit,
            isCyan ? '#67e8f9' : '#f472b6',
            0.28 + Math.random() * 0.16,
            isCyan ? 'star-burst' : 'glow-ember',
            { gravity: 24 * unit, drag: 0.93, secondaryColor: '#ffffff', keepAll: true },
          );
        }
      }
      return prop.life < prop.maxLife;
    });

    compactInPlace(this.impactCracks, (crack) => {
      crack.life += dt;
      return crack.life < crack.maxLife;
    });

    compactInPlace(this.flourishes, (f) => (f.life += dt) < f.maxLife);
    compactInPlace(this.matchBeams, (beam) => {
      beam.life += dt;
      return beam.life < beam.maxLife;
    });

    compactInPlace(this.swapArcs, (arc) => {
      if (this.hitstop <= 0) arc.life += dt;
      const u = Math.min(1, arc.life / swapDuration(!!arc.isCombo));
      if (u >= 0.5 && !arc.midBurstSpawned) {
        arc.midBurstSpawned = true;
        this.spawnSwapCrossing(arc);
      }
      return arc.life < arc.maxLife;
    });

    compactInPlace(this.juiceSplashes, (js) => {
      js.life += dt;
      return js.life < js.maxLife;
    });

    compactInPlace(this.explosionBlooms, (bloom) => {
      bloom.life += dt;
      return bloom.life < bloom.maxLife;
    });

    compactInPlace(this.explosionShockZones, (zone) => {
      zone.elapsed += dt;
      return zone.elapsed < zone.duration;
    });

    compactInPlace(this.obstacleHits, (hit) => {
      hit.life += dt;
      return hit.life < hit.maxLife;
    });

    if (this.recentBlastImpulses.length > 0) {
      compactInPlace(this.recentBlastImpulses, (b) => {
        b.age += dt;
        return b.age < b.maxAge;
      });
    }

    if (this.activeExplosions.length > 0) {
      const liveIds = new Set<number>();
      for (const b of this.explosionBlooms) {
        if (b.explosionId) liveIds.add(b.explosionId);
      }
      if (this.activeParticleCount > 0) {
        let rem = this.activeParticleCount;
        for (let i = 0; i < POOL_SIZE && rem > 0; i++) {
          const p = this.particles[i];
          if (!p.active) continue;
          rem--;
          if (p.explosionId > 0) liveIds.add(p.explosionId);
        }
      }
      compactInPlace(this.activeExplosions, (ex) => {
        ex.life += dt;
        return ex.life < ex.maxLife && liveIds.has(ex.id);
      });
    }

    // Subtle rising golden / prismatic Fever Overdrive ambient sparks around the board perimeter
    if (metrics && !this.simplifiedParticles && this.feverIntensity >= 0.4) {
      this.feverEmberTimer -= dt;
      if (this.feverEmberTimer <= 0) {
        this.feverEmberTimer = this.feverIntensity >= 0.99 ? 0.09 : 0.17;
        const side = Math.floor(Math.random() * 4);
        let ex = metrics.originX + Math.random() * metrics.boardWidth;
        let ey = metrics.originY + Math.random() * metrics.boardHeight;
        if (side === 0) ey = metrics.originY - 3;
        else if (side === 1) ey = metrics.originY + metrics.boardHeight + 3;
        else if (side === 2) ex = metrics.originX - 3;
        else ex = metrics.originX + metrics.boardWidth + 3;
        const feverColors =
          this.feverIntensity >= 0.99
            ? ['#fde047', '#f472b6', '#38bdf8', '#34d399', '#c084fc']
            : ['#fef08a', '#fbbf24', '#fb923c'];
        this.spawnParticle(
          ex,
          ey,
          (Math.random() - 0.5) * 26,
          -34 - Math.random() * 46,
          2.6 + Math.random() * 2.2,
          feverColors[Math.floor(Math.random() * feverColors.length)],
          0.65 + Math.random() * 0.35,
          Math.random() < 0.45 ? 'star-burst' : 'glow-ember',
          { gravity: -38, drag: 0.97 },
        );
      }
    }
  }

  spawnSugarCrushBurst(
    row: number,
    col: number,
    stepIndex: number,
    totalSteps: number,
    movesStart: number,
    metrics: BoardMetrics,
  ): void {
    if (this.particleLevel === 'off') return;
    const spec = computeSugarCrushStepSpec(stepIndex, totalSteps, movesStart, metrics.cellSize);
    const x = metrics.originX + (col + 0.5) * metrics.cellSize;
    const y = metrics.originY + (row + 0.5) * metrics.cellSize;
    this.pushExplosionBloom({
      x,
      y,
      radius: spec.ringRadius,
      color: spec.accentColor,
      lightColor: '#ffffff',
      life: 0,
      maxLife: 0.44,
    });
    const densityScale = this.particleLevel === 'reduced' ? 0.55 : 1;
    const sparkTotal = Math.max(4, Math.round(spec.sparkCount * densityScale));
    for (let i = 0; i < sparkTotal; i++) {
      const ang = (Math.PI * 2 * i) / sparkTotal + (Math.random() - 0.5) * 0.25;
      const spd = metrics.cellSize * (1.8 + Math.random() * 2.4) * LAUNCH;
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 24,
        5 + Math.random() * 3.4,
        i % 2 === 0 ? spec.accentColor : '#ffffff',
        0.48 + Math.random() * 0.22,
        i % 3 === 0 ? 'star-burst' : 'glow-ember',
        { gravity: 180, drag: 0.94 },
      );
    }
  }

  /** Counts currently active or queued flyers launched from the top HUD panel onto the board. */
  private countActiveTopPanelFlyers(): number {
    let count = 0;
    for (let i = 0; i < this.flyers.length; i++) {
      const f = this.flyers[i];
      if ((f.panelToBoard || f.isMoveBonus) && f.fromY <= f.toY) {
        count += 1;
      }
    }
    return count;
  }

  /**
   * Launches an end-of-level remaining Move Bonus object from the Moves counter HUD
   * onto a target candy on the board before converting it and firing striped effects.
   */
  spawnMoveBonusFlyer(
    fromX: number,
    fromY: number,
    ctrlX: number,
    ctrlY: number,
    toX: number,
    toY: number,
    candyColor: CandyColor,
    stripedType: 'striped-h' | 'striped-v',
    cellSize: number,
    flightDuration = 0.72,
  ): void {
    if (fromY <= toY && this.countActiveTopPanelFlyers() >= MAX_TOP_PANEL_FLYERS) return;
    const pal = CANDY_PALETTE[candyColor] ?? CANDY_PALETTE.yellow;
    this.flyers.push({
      fromX,
      fromY,
      toX,
      toY,
      ctrlX,
      ctrlY,
      cellSize,
      targetSize: cellSize,
      color: pal.glow,
      lightColor: pal.light,
      candyColor,
      special: stripedType,
      isMoveBonus: true,
      panelToBoard: true,
      life: 0,
      maxLife: Math.max(0.18, flightDuration),
    });
  }

  /**
   * Launches a special candy or booster item from a HUD panel / booster button
   * onto a board tile (parabolic jump from top HUD, sweeping loft from bottom dock).
   */
  spawnPanelToBoardFlyer(
    fromX: number,
    fromY: number,
    row: number,
    col: number,
    metrics: BoardMetrics,
    candyColor: CandyColor,
    special: SpecialType,
    options?: {
      duration?: number;
      delay?: number;
      index?: number;
      total?: number;
    },
  ): void {
    const toX = metrics.originX + (col + 0.5) * metrics.cellSize;
    const toY = metrics.originY + (row + 0.5) * metrics.cellSize;
    if (fromY <= toY && this.countActiveTopPanelFlyers() >= MAX_TOP_PANEL_FLYERS) return;
    const ctrl = computePanelToBoardArcControl(
      fromX,
      fromY,
      toX,
      toY,
      metrics.cellSize,
      options?.index ?? 0,
      options?.total ?? 1,
    );
    const pal = CANDY_PALETTE[candyColor] ?? CANDY_PALETTE.yellow;
    const isPrism = special === 'color-bomb';
    const delay = Math.max(0, options?.delay ?? 0);
    this.flyers.push({
      fromX,
      fromY,
      toX,
      toY,
      ctrlX: ctrl.ctrlX,
      ctrlY: ctrl.ctrlY,
      cellSize: metrics.cellSize,
      targetSize: metrics.cellSize,
      color: isPrism ? '#f59e0b' : pal.glow,
      lightColor: isPrism ? '#fef08a' : pal.light,
      candyColor,
      special,
      panelToBoard: true,
      delay,
      life: -delay,
      maxLife: Math.max(0.24, options?.duration ?? 0.48),
    });
  }
}

/** Widths kept free for the HUD and the booster dock beside the board on a phone held sideways. */
const LANDSCAPE_HUD_RAIL = 208;
const LANDSCAPE_DOCK_RAIL = 124;
/** On all but the narrowest, a lesson sits beside the board too. Keep both in step with .practice-coach in index.css. */
const LANDSCAPE_LESSON_RAIL = 156;
const LANDSCAPE_LESSON_RAIL_MIN_W = 660;

/** Matches the short-landscape media query in index.css, which moves the HUD beside the board. */
export function isShortLandscape(viewportW: number, viewportH: number): boolean {
  return viewportH <= 520 && viewportW / viewportH >= 1.3;
}

/** Bottom-of-screen lift for the bottom button dock, measured in candy item sizes. */
export const HUD_BOTTOM_OFFSET_CELL_RATIO = 0.7;

export function computeHudBottomOffset(cellSize: number): number {
  return Math.max(0, Math.round(cellSize * HUD_BOTTOM_OFFSET_CELL_RATIO));
}

export interface HudLayoutInsets {
  /** Measured bottom edge of the top HUD rail in CSS px (includes safe-area-inset-top). */
  top?: number;
  /** Measured height occupied by the bottom booster dock + bottom padding in CSS px. */
  bottom?: number;
}

export function computeBoardMetrics(
  viewportW: number,
  viewportH: number,
  rows: number,
  cols: number,
  /** Height a lesson panel needs above the booster dock, so it never covers the board. */
  lessonPanel = 0,
  /** Live measured top/bottom HUD occupied heights in CSS px so notched phones and tall HUDs never crowd the board. */
  hudInsets?: HudLayoutInsets,
): BoardMetrics {
  if (isShortLandscape(viewportW, viewportH)) {
    const left = LANDSCAPE_HUD_RAIL;
    const lessonBeside = lessonPanel > 0 && viewportW >= LANDSCAPE_LESSON_RAIL_MIN_W;
    const availW = viewportW - left - LANDSCAPE_DOCK_RAIL - (lessonBeside ? LANDSCAPE_LESSON_RAIL : 0);
    // Under the board the lesson card is narrow, so its text wraps onto one more line.
    const availH = viewportH - 16 - (lessonPanel > 0 && !lessonBeside ? lessonPanel + 16 : 0);
    const cellSize = Math.max(16, Math.floor(Math.min(availW / cols, availH / rows)));
    const boardWidth = cellSize * cols;
    const boardHeight = cellSize * rows;
    return {
      originX: Math.floor(left + (availW - boardWidth) * 0.5),
      originY: Math.floor(8 + (availH - boardHeight) * 0.5),
      cellSize,
      boardWidth,
      boardHeight,
      rows,
      cols,
    };
  }
  const isCompact = viewportW < 640;
  const defaultTopReserve = isCompact ? 136 : 152;
  const extraBottom = lessonPanel > 0 && viewportH < 700 ? 0 : isCompact ? 34 : 44;
  const defaultBottomBase = (isCompact ? 86 : 106) + extraBottom;
  const hudClearance = isCompact ? 10 : 12;
  const maxHudReserve = Math.max(160, Math.floor(viewportH * 0.42));

  const measuredTop =
    hudInsets && Number.isFinite(hudInsets.top) && (hudInsets.top as number) > 40
      ? Math.min(maxHudReserve, Math.ceil(hudInsets.top as number) + hudClearance)
      : 0;
  const topReserve = measuredTop > 0 ? Math.max(defaultTopReserve, measuredTop) : defaultTopReserve;

  const measuredBottom =
    hudInsets && Number.isFinite(hudInsets.bottom) && (hudInsets.bottom as number) > 40
      ? Math.min(maxHudReserve, Math.ceil(hudInsets.bottom as number) + hudClearance)
      : 0;
  const bottomBase = measuredBottom > 0 ? measuredBottom : defaultBottomBase;
  const bottomReserve = bottomBase + lessonPanel;
  const sidePadding = isCompact ? 10 : 36;

  const availW = Math.max(240, viewportW - sidePadding * 2);
  const availH = Math.max(180, viewportH - topReserve - bottomReserve);

  const cellSize = Math.max(16, Math.floor(Math.min(availW / cols, availH / rows, 74)));
  const boardWidth = cellSize * cols;
  const boardHeight = cellSize * rows;
  const originX = Math.floor((viewportW - boardWidth) * 0.5);
  const originY = Math.floor(topReserve + Math.max(0, availH - boardHeight) * 0.5);

  return { originX, originY, cellSize, boardWidth, boardHeight, rows, cols };
}

/** Lesson panels sit above the dock on phones and tablets, and beside the board on wide screens. */
export function lessonPanelReserve(viewportW: number): number {
  if (viewportW >= 1024) return 0;
  // From 640px the card also shows a tip, which makes it taller.
  return viewportW < 640 ? 104 : 156;
}

export function lerpBoardMetrics(from: BoardMetrics, to: BoardMetrics, uRaw: number): BoardMetrics {
  const u = Math.max(0, Math.min(1, uRaw));
  if (u >= 1) return to;
  const e = 1 - Math.pow(1 - u, 3);
  const mix = (a: number, b: number) => a + (b - a) * e;
  const cellSize = Math.round(mix(from.cellSize, to.cellSize));
  const centerX = mix(from.originX + from.boardWidth / 2, to.originX + to.boardWidth / 2);
  const centerY = mix(from.originY + from.boardHeight / 2, to.originY + to.boardHeight / 2);
  const boardWidth = cellSize * to.cols;
  const boardHeight = cellSize * to.rows;
  return {
    originX: Math.round(centerX - boardWidth / 2),
    originY: Math.round(centerY - boardHeight / 2),
    cellSize,
    boardWidth,
    boardHeight,
    rows: to.rows,
    cols: to.cols,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return;
  }
  const safeR = Number.isFinite(r) ? r : 0;
  const radius = Math.max(0, Math.min(safeR, w / 2, h / 2));
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

let cachedBgCanvas: HTMLCanvasElement | null = null;
let cachedBgKey = '';
const bokehGlowStampCache = new Map<string, HTMLCanvasElement>();

/**
 * Returns a cached 64x64 radial bokeh glow stamp for a given "r, g, b" triplet so
 * rendering dozens of luminous backdrop orbs avoids per-frame CanvasGradient creation.
 */
export function getBokehGlowStamp(rgb: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = bokehGlowStampCache.get(rgb);
  if (cached) return cached;
  const size = 64;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) return null;
  const half = size * 0.5;
  const grad = octx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${rgb}, 1)`);
  grad.addColorStop(0.55, `rgba(${rgb}, 0.38)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  octx.fillStyle = grad;
  octx.beginPath();
  octx.arc(half, half, half, 0, Math.PI * 2);
  octx.fill();
  bokehGlowStampCache.set(rgb, off);
  return off;
}

export const BACKGROUND_IMAGE_COLOR_SCALE = 0.7;

/**
 * Multiplies every RGB channel of an opaque backdrop canvas by `scale`
 * (source-over black at alpha `1 - scale` yields `C_out = scale * C_dst`).
 */
export function applyBackgroundImageColorScale(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scale: number = BACKGROUND_IMAGE_COLOR_SCALE,
): void {
  const clamped = Number.isFinite(scale) ? Math.max(0, Math.min(1, scale)) : 1;
  const darkenAlpha = 1 - clamped;
  if (darkenAlpha <= 0 || w <= 0 || h <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.fillStyle = `rgba(0, 0, 0, ${Number(darkenAlpha.toFixed(4))})`;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// Paint once into the cached scenery, behind the board and moving candies.
function lightCandyLandscape(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const glow = ctx.createRadialGradient(w * .5, h * .38, 0, w * .5, h * .38, Math.hypot(w, h) * .6);
  glow.addColorStop(0, 'rgba(255, 246, 186, .32)');
  glow.addColorStop(.55, 'rgba(255, 179, 222, .06)');
  glow.addColorStop(1, 'rgba(73, 31, 161, .42)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

/** Light behind the board, and the theme's own deeper tone at the edges to frame it. */
function lightBrightTheme(ctx: CanvasRenderingContext2D, w: number, h: number, theme: VisualThemeId) {
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.38, 0, w * 0.5, h * 0.38, Math.hypot(w, h) * 0.6);
  glow.addColorStop(0, 'rgba(255, 252, 232, 0.3)');
  glow.addColorStop(0.55, 'rgba(255, 244, 232, 0.05)');
  glow.addColorStop(1, theme === 'sunlit-citrus' ? 'rgba(214, 73, 40, 0.3)' : 'rgba(176, 44, 122, 0.28)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

function ensureStaticWorldBackdrop(
  w: number,
  h: number,
  theme: WorldTheme,
  visualTheme: VisualThemeId = 'classic',
  bgImg?: HTMLImageElement | null,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const imgTag = bgImg && bgImg.naturalWidth > 0 ? `img:${bgImg.src}` : 'proc';
  const worldKey = visualTheme === 'classic' ? theme : 'std';
  const key = `${Math.floor(w)}x${Math.floor(h)}:${visualTheme}:${worldKey}:${imgTag}`;
  if (cachedBgCanvas && cachedBgKey === key) return cachedBgCanvas;

  const off = cachedBgCanvas ?? document.createElement('canvas');
  off.width = Math.max(1, Math.floor(w));
  off.height = Math.max(1, Math.floor(h));
  const octx = off.getContext('2d', { alpha: false });
  if (!octx) return null;

  const classicScene = resolveClassicBackdropScene(visualTheme, theme);
  if (classicScene === 'candy-lake-lotus' || classicScene === 'candy-lake-frost') {
    drawCandyLake(octx, w, h, classicScene === 'candy-lake-frost');
    lightCandyLandscape(octx, w, h);
    cachedBgCanvas = off;
    cachedBgKey = key;
    return off;
  }

  if (bgImg && bgImg.naturalWidth > 0) {
    // 1. Paint a clean, curated theme base gradient first so the backdrop feels calm and balanced
    const base = octx.createLinearGradient(0, 0, 0, h);
    if (visualTheme === 'classic') {
      if (theme === 'frost-berry') {
        base.addColorStop(0, '#5a9ed8');
        base.addColorStop(0.5, '#9cd4ec');
        base.addColorStop(1, '#c8bef4');
      } else if (theme === 'lotus-honey') {
        base.addColorStop(0, '#f5d292');
        base.addColorStop(0.48, '#f6b888');
        base.addColorStop(1, '#e78282');
      } else {
        base.addColorStop(0, '#72c6f2');
        base.addColorStop(0.48, '#c5b8f2');
        base.addColorStop(1, '#f1a7cf');
      }
    } else if (visualTheme === 'sunlit-citrus') {
      base.addColorStop(0, '#f9d876');
      base.addColorStop(0.5, '#f6a868');
      base.addColorStop(1, '#ea7d66');
    } else if (visualTheme === 'sakura-breeze') {
      base.addColorStop(0, '#8cc4f6');
      base.addColorStop(0.5, '#f9c5dd');
      base.addColorStop(1, '#f49bb4');
    } else if (visualTheme === 'neon-pulse') {
      base.addColorStop(0, '#18205c');
      base.addColorStop(0.48, '#32207a');
      base.addColorStop(1, '#241b5e');
    } else if (visualTheme === 'neon-prism') {
      base.addColorStop(0, '#2a1158');
      base.addColorStop(0.5, '#4c187d');
      base.addColorStop(1, '#391568');
    } else if (visualTheme === 'neon-aurora') {
      base.addColorStop(0, '#0b3342');
      base.addColorStop(0.48, '#154e60');
      base.addColorStop(1, '#283678');
    } else if (visualTheme === 'neon-sunset') {
      base.addColorStop(0, '#3c1768');
      base.addColorStop(0.48, '#72237c');
      base.addColorStop(1, '#421a62');
    } else if (visualTheme === 'neon-circuit') {
      base.addColorStop(0, '#122768');
      base.addColorStop(0.5, '#214292');
      base.addColorStop(1, '#1a2f76');
    } else if (visualTheme === 'midnight-velvet') {
      base.addColorStop(0, '#080c1e');
      base.addColorStop(0.5, '#131d44');
      base.addColorStop(1, '#291544');
    } else if (visualTheme === 'obsidian-cocoa') {
      base.addColorStop(0, '#120806');
      base.addColorStop(0.5, '#24110a');
      base.addColorStop(1, '#3b1b0e');
    } else {
      base.addColorStop(0, '#070414');
      base.addColorStop(0.5, '#170c38');
      base.addColorStop(1, '#0d1e3e');
    }
    octx.fillStyle = base;
    octx.fillRect(0, 0, w, h);

    // 2. Composite blurred backdrop artwork at reduced opacity so candies and UI stand out cleanly
    const themeSpec = getVisualTheme(visualTheme);
    const isNeonStage = themeSpec.category === 'neon';
    const imgAlpha = isNeonStage ? 0.36 : themeSpec.isDark ? 0.28 : 0.42;

    const scale = Math.max(w / bgImg.naturalWidth, h / bgImg.naturalHeight);
    const dw = bgImg.naturalWidth * scale;
    const dh = bgImg.naturalHeight * scale;
    octx.save();
    octx.globalAlpha = imgAlpha;
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(
      bgImg,
      (w - dw) * 0.5,
      (h - dh) * 0.5,
      dw,
      dh,
    );
    octx.restore();

    // 3. Apply soft theme-specific atmospheric grading & subtle flanking details
    if (visualTheme === 'classic' && theme === 'frost-berry') {
      const frost = octx.createLinearGradient(0, 0, 0, h);
      frost.addColorStop(0, 'rgba(56, 189, 248, 0.2)');
      frost.addColorStop(0.5, 'rgba(167, 243, 208, 0.16)');
      frost.addColorStop(1, 'rgba(129, 140, 248, 0.22)');
      octx.fillStyle = frost;
      octx.fillRect(0, 0, w, h);
    } else if (visualTheme === 'classic') {
      const pastelMist = octx.createLinearGradient(0, 0, w, h);
      pastelMist.addColorStop(0, 'rgba(244, 114, 182, 0.1)');
      pastelMist.addColorStop(0.5, 'rgba(168, 85, 247, 0.12)');
      pastelMist.addColorStop(1, 'rgba(56, 189, 248, 0.1)');
      octx.fillStyle = pastelMist;
      octx.fillRect(0, 0, w, h);
    } else if (visualTheme === 'sakura-breeze') {
      const sakura = octx.createLinearGradient(0, 0, 0, h);
      sakura.addColorStop(0, 'rgba(147, 197, 253, 0.14)');
      sakura.addColorStop(0.55, 'rgba(244, 114, 182, 0.18)');
      sakura.addColorStop(1, 'rgba(251, 113, 133, 0.18)');
      octx.fillStyle = sakura;
      octx.fillRect(0, 0, w, h);
    } else if (visualTheme === 'neon-pulse') {
      // Bright electric cyan & hot-magenta luminous studio light wash over Cyber Candy Pulse
      octx.save();
      octx.globalCompositeOperation = 'screen';
      const skyLift = octx.createLinearGradient(0, 0, 0, h);
      skyLift.addColorStop(0, 'rgba(64, 152, 255, 0.24)');
      skyLift.addColorStop(0.45, 'rgba(138, 72, 245, 0.2)');
      skyLift.addColorStop(0.75, 'rgba(255, 72, 182, 0.24)');
      skyLift.addColorStop(1, 'rgba(0, 245, 255, 0.2)');
      octx.fillStyle = skyLift;
      octx.fillRect(0, 0, w, h);

      const leftBloom = octx.createRadialGradient(w * 0.14, h * 0.28, 12, w * 0.14, h * 0.28, Math.max(w, h) * 0.56);
      leftBloom.addColorStop(0, 'rgba(103, 248, 255, 0.44)');
      leftBloom.addColorStop(0.45, 'rgba(0, 229, 255, 0.18)');
      leftBloom.addColorStop(1, 'rgba(0, 229, 255, 0)');
      octx.fillStyle = leftBloom;
      octx.fillRect(0, 0, w, h);

      const rightBloom = octx.createRadialGradient(w * 0.86, h * 0.3, 12, w * 0.86, h * 0.3, Math.max(w, h) * 0.56);
      rightBloom.addColorStop(0, 'rgba(255, 118, 206, 0.42)');
      rightBloom.addColorStop(0.45, 'rgba(192, 108, 255, 0.18)');
      rightBloom.addColorStop(1, 'rgba(255, 72, 182, 0)');
      octx.fillStyle = rightBloom;
      octx.fillRect(0, 0, w, h);

      const centerHalo = octx.createRadialGradient(w * 0.5, h * 0.52, 16, w * 0.5, h * 0.52, Math.max(w, h) * 0.48);
      centerHalo.addColorStop(0, 'rgba(210, 248, 255, 0.2)');
      centerHalo.addColorStop(0.55, 'rgba(168, 85, 247, 0.1)');
      centerHalo.addColorStop(1, 'rgba(168, 85, 247, 0)');
      octx.fillStyle = centerHalo;
      octx.fillRect(0, 0, w, h);
      octx.restore();
    } else if (visualTheme === 'neon-prism') {
      // Luminous hot-pink, neon gold & mint-aqua arcade light glow over Tokyo Neon Glow
      octx.save();
      octx.globalCompositeOperation = 'screen';
      const prismLift = octx.createLinearGradient(0, 0, w, h);
      prismLift.addColorStop(0, 'rgba(255, 92, 184, 0.28)');
      prismLift.addColorStop(0.5, 'rgba(178, 92, 255, 0.22)');
      prismLift.addColorStop(1, 'rgba(255, 208, 72, 0.24)');
      octx.fillStyle = prismLift;
      octx.fillRect(0, 0, w, h);

      const pinkSun = octx.createRadialGradient(w * 0.16, h * 0.26, 12, w * 0.16, h * 0.26, Math.max(w, h) * 0.54);
      pinkSun.addColorStop(0, 'rgba(255, 130, 205, 0.46)');
      pinkSun.addColorStop(0.5, 'rgba(255, 59, 154, 0.18)');
      pinkSun.addColorStop(1, 'rgba(255, 59, 154, 0)');
      octx.fillStyle = pinkSun;
      octx.fillRect(0, 0, w, h);

      const goldAqua = octx.createRadialGradient(w * 0.85, h * 0.32, 12, w * 0.85, h * 0.32, Math.max(w, h) * 0.54);
      goldAqua.addColorStop(0, 'rgba(255, 232, 128, 0.42)');
      goldAqua.addColorStop(0.45, 'rgba(64, 245, 240, 0.2)');
      goldAqua.addColorStop(1, 'rgba(64, 245, 240, 0)');
      octx.fillStyle = goldAqua;
      octx.fillRect(0, 0, w, h);
      octx.restore();
    } else if (visualTheme === 'neon-aurora') {
      // Radiant electric-emerald, crystal-aqua & bright lilac aurora light wash
      octx.save();
      octx.globalCompositeOperation = 'screen';
      const aurLift = octx.createLinearGradient(0, 0, w, h);
      aurLift.addColorStop(0, 'rgba(72, 255, 168, 0.26)');
      aurLift.addColorStop(0.5, 'rgba(56, 236, 255, 0.22)');
      aurLift.addColorStop(1, 'rgba(196, 132, 255, 0.26)');
      octx.fillStyle = aurLift;
      octx.fillRect(0, 0, w, h);

      const limePool = octx.createRadialGradient(w * 0.18, h * 0.26, 12, w * 0.18, h * 0.26, Math.max(w, h) * 0.55);
      limePool.addColorStop(0, 'rgba(124, 255, 186, 0.44)');
      limePool.addColorStop(0.5, 'rgba(0, 235, 255, 0.18)');
      limePool.addColorStop(1, 'rgba(0, 235, 255, 0)');
      octx.fillStyle = limePool;
      octx.fillRect(0, 0, w, h);

      const violetPool = octx.createRadialGradient(w * 0.84, h * 0.68, 12, w * 0.84, h * 0.68, Math.max(w, h) * 0.54);
      violetPool.addColorStop(0, 'rgba(216, 148, 255, 0.4)');
      violetPool.addColorStop(0.5, 'rgba(56, 236, 255, 0.18)');
      violetPool.addColorStop(1, 'rgba(56, 236, 255, 0)');
      octx.fillStyle = violetPool;
      octx.fillRect(0, 0, w, h);
      octx.restore();
    } else if (visualTheme === 'neon-sunset') {
      // Radiant sunlit coral-gold, hot peach & neon mint-aqua coastal horizon light
      octx.save();
      octx.globalCompositeOperation = 'screen';
      const sunLift = octx.createLinearGradient(0, 0, 0, h);
      sunLift.addColorStop(0, 'rgba(255, 132, 186, 0.26)');
      sunLift.addColorStop(0.45, 'rgba(255, 152, 92, 0.24)');
      sunLift.addColorStop(0.8, 'rgba(255, 96, 152, 0.22)');
      sunLift.addColorStop(1, 'rgba(46, 245, 224, 0.22)');
      octx.fillStyle = sunLift;
      octx.fillRect(0, 0, w, h);

      const sunHalo = octx.createRadialGradient(w * 0.16, h * 0.44, 12, w * 0.16, h * 0.44, Math.max(w, h) * 0.56);
      sunHalo.addColorStop(0, 'rgba(255, 224, 122, 0.48)');
      sunHalo.addColorStop(0.45, 'rgba(255, 118, 86, 0.22)');
      sunHalo.addColorStop(1, 'rgba(255, 118, 86, 0)');
      octx.fillStyle = sunHalo;
      octx.fillRect(0, 0, w, h);

      const mintHalo = octx.createRadialGradient(w * 0.86, h * 0.32, 12, w * 0.86, h * 0.32, Math.max(w, h) * 0.52);
      mintHalo.addColorStop(0, 'rgba(110, 255, 236, 0.42)');
      mintHalo.addColorStop(0.5, 'rgba(56, 220, 255, 0.16)');
      mintHalo.addColorStop(1, 'rgba(56, 220, 255, 0)');
      octx.fillStyle = mintHalo;
      octx.fillRect(0, 0, w, h);
      octx.restore();
    } else if (visualTheme === 'neon-circuit') {
      // Bright luminous electric-sky & orchid PCB laser matrix light wash + glowing circuit buses
      octx.save();
      octx.globalCompositeOperation = 'screen';
      const glaze = octx.createLinearGradient(0, 0, w, h);
      glaze.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
      glaze.addColorStop(0.5, 'rgba(99, 140, 255, 0.22)');
      glaze.addColorStop(1, 'rgba(232, 121, 249, 0.26)');
      octx.fillStyle = glaze;
      octx.fillRect(0, 0, w, h);

      const cBloomL = octx.createRadialGradient(w * 0.14, h * 0.28, 12, w * 0.14, h * 0.28, Math.max(w, h) * 0.54);
      cBloomL.addColorStop(0, 'rgba(125, 224, 255, 0.44)');
      cBloomL.addColorStop(0.5, 'rgba(56, 189, 248, 0.18)');
      cBloomL.addColorStop(1, 'rgba(56, 189, 248, 0)');
      octx.fillStyle = cBloomL;
      octx.fillRect(0, 0, w, h);

      const cBloomR = octx.createRadialGradient(w * 0.86, h * 0.66, 12, w * 0.86, h * 0.66, Math.max(w, h) * 0.52);
      cBloomR.addColorStop(0, 'rgba(245, 168, 255, 0.42)');
      cBloomR.addColorStop(0.5, 'rgba(168, 85, 247, 0.16)');
      cBloomR.addColorStop(1, 'rgba(168, 85, 247, 0)');
      octx.fillStyle = cBloomR;
      octx.fillRect(0, 0, w, h);
      octx.restore();

      const traces = [
        { pts: [[0, 0.18], [0.09, 0.18], [0.14, 0.26], [0.21, 0.26]], col: 'rgba(125, 224, 255, 0.72)', glow: 'rgba(56, 189, 248, 0.3)', node: '#e0f2fe' },
        { pts: [[0, 0.38], [0.07, 0.38], [0.12, 0.46], [0.18, 0.46]], col: 'rgba(245, 174, 255, 0.68)', glow: 'rgba(232, 121, 249, 0.28)', node: '#fae8ff' },
        { pts: [[0, 0.64], [0.11, 0.64], [0.16, 0.56], [0.22, 0.56]], col: 'rgba(125, 224, 255, 0.7)', glow: 'rgba(56, 189, 248, 0.28)', node: '#e0f2fe' },
        { pts: [[0, 0.82], [0.08, 0.82], [0.14, 0.74], [0.2, 0.74]], col: 'rgba(147, 197, 253, 0.72)', glow: 'rgba(96, 165, 250, 0.28)', node: '#eff6ff' },
        { pts: [[1, 0.2], [0.91, 0.2], [0.86, 0.28], [0.79, 0.28]], col: 'rgba(245, 174, 255, 0.72)', glow: 'rgba(232, 121, 249, 0.3)', node: '#fae8ff' },
        { pts: [[1, 0.4], [0.92, 0.4], [0.87, 0.48], [0.81, 0.48]], col: 'rgba(125, 224, 255, 0.7)', glow: 'rgba(56, 189, 248, 0.28)', node: '#e0f2fe' },
        { pts: [[1, 0.66], [0.89, 0.66], [0.84, 0.58], [0.78, 0.58]], col: 'rgba(245, 174, 255, 0.68)', glow: 'rgba(232, 121, 249, 0.28)', node: '#fae8ff' },
        { pts: [[1, 0.84], [0.91, 0.84], [0.85, 0.76], [0.8, 0.76]], col: 'rgba(125, 224, 255, 0.7)', glow: 'rgba(56, 189, 248, 0.28)', node: '#e0f2fe' },
      ];
      octx.save();
      octx.lineCap = 'round';
      octx.lineJoin = 'round';
      for (const tr of traces) {
        octx.strokeStyle = tr.glow;
        octx.lineWidth = 7.5;
        octx.beginPath();
        tr.pts.forEach(([px, py], idx) => {
          if (idx === 0) octx.moveTo(px * w, py * h);
          else octx.lineTo(px * w, py * h);
        });
        octx.stroke();

        octx.strokeStyle = tr.col;
        octx.lineWidth = 2.4;
        octx.stroke();

        const [endX, endY] = tr.pts[tr.pts.length - 1];
        octx.fillStyle = tr.node;
        octx.beginPath();
        octx.arc(endX * w, endY * h, 4.4, 0, Math.PI * 2);
        octx.fill();
        octx.strokeStyle = tr.col;
        octx.lineWidth = 1.8;
        octx.beginPath();
        octx.arc(endX * w, endY * h, 8.5, 0, Math.PI * 2);
        octx.stroke();
      }
      for (let r = 1; r <= 3; r++) {
        octx.strokeStyle = `rgba(125, 224, 255, ${(0.32 - r * 0.05).toFixed(2)})`;
        octx.lineWidth = 1.8;
        octx.beginPath();
        octx.arc(0, 0, r * Math.min(w, h) * 0.14, 0, Math.PI * 0.5);
        octx.stroke();
        octx.strokeStyle = `rgba(245, 174, 255, ${(0.32 - r * 0.05).toFixed(2)})`;
        octx.beginPath();
        octx.arc(w, 0, r * Math.min(w, h) * 0.14, Math.PI * 0.5, Math.PI);
        octx.stroke();
      }
      octx.restore();
    } else if (visualTheme === 'midnight-velvet') {
      const velvet = octx.createLinearGradient(0, 0, 0, h);
      velvet.addColorStop(0, 'rgba(7, 11, 28, 0.36)');
      velvet.addColorStop(0.55, 'rgba(17, 27, 64, 0.28)');
      velvet.addColorStop(1, 'rgba(42, 19, 68, 0.36)');
      octx.fillStyle = velvet;
      octx.fillRect(0, 0, w, h);
    } else if (visualTheme === 'obsidian-cocoa') {
      const cocoa = octx.createLinearGradient(0, 0, 0, h);
      cocoa.addColorStop(0, 'rgba(14, 7, 5, 0.64)');
      cocoa.addColorStop(0.48, 'rgba(32, 15, 8, 0.52)');
      cocoa.addColorStop(1, 'rgba(46, 19, 9, 0.6)');
      octx.fillStyle = cocoa;
      octx.fillRect(0, 0, w, h);

      const hearth = octx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        16,
        w * 0.5,
        h * 0.48,
        Math.max(w, h) * 0.55,
      );
      hearth.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
      hearth.addColorStop(0.55, 'rgba(180, 83, 9, 0.07)');
      hearth.addColorStop(1, 'rgba(180, 83, 9, 0)');
      octx.fillStyle = hearth;
      octx.fillRect(0, 0, w, h);
    } else if (visualTheme === 'nebula-prism') {
      const neb = octx.createLinearGradient(0, 0, w, h);
      neb.addColorStop(0, 'rgba(88, 28, 135, 0.28)');
      neb.addColorStop(0.5, 'rgba(18, 8, 44, 0.2)');
      neb.addColorStop(1, 'rgba(192, 38, 211, 0.2)');
      octx.fillStyle = neb;
      octx.fillRect(0, 0, w, h);
    }

    // Subtle edge vignette & gentle board contrast scrim (keep neon light & bright themes clean)
    if (themeSpec.isDark && !isNeonStage) {
      const vig = octx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.22,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72,
      );
      vig.addColorStop(0, 'rgba(4, 6, 18, 0.1)');
      vig.addColorStop(0.65, 'rgba(4, 6, 18, 0.06)');
      vig.addColorStop(1, 'rgba(4, 6, 18, 0.3)');
      octx.fillStyle = vig;
      octx.fillRect(0, 0, w, h);
    }

    if (visualTheme === 'classic' && theme === 'sky-caramel') {
      drawCandySky(octx, w, h);
    } else if (themeSpec.isDark && !isNeonStage) {
      octx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      octx.fillRect(0, 0, w, h);
    }

    // Darkening turns pastels to mud, so the bright themes are lit instead.
    if (visualTheme === 'classic') lightCandyLandscape(octx, w, h);
    else if (themeSpec.isDark) applyBackgroundImageColorScale(octx, w, h);
    else lightBrightTheme(octx, w, h, visualTheme);

    cachedBgCanvas = off;
    cachedBgKey = key;
    return off;
  }

  if (visualTheme === 'neon-pulse') {
    // 1. Cyber Candy Pulse: Luminous electric-indigo sky + bright cyan/magenta synthwave horizon & laser grid
    const sky = octx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#13184a');
    sky.addColorStop(0.45, '#251a6e');
    sky.addColorStop(0.74, '#4c1878');
    sky.addColorStop(1, '#1b1448');
    octx.fillStyle = sky;
    octx.fillRect(0, 0, w, h);

    // Radiant cyan & hot-magenta horizon glow pools
    const glowL = octx.createRadialGradient(w * 0.14, h * 0.32, 10, w * 0.14, h * 0.32, Math.max(w, h) * 0.52);
    glowL.addColorStop(0, 'rgba(0, 245, 255, 0.52)');
    glowL.addColorStop(0.5, 'rgba(0, 245, 255, 0.2)');
    glowL.addColorStop(1, 'rgba(0, 245, 255, 0)');
    octx.fillStyle = glowL;
    octx.fillRect(0, 0, w, h);

    const glowR = octx.createRadialGradient(w * 0.86, h * 0.36, 10, w * 0.86, h * 0.36, Math.max(w, h) * 0.52);
    glowR.addColorStop(0, 'rgba(255, 62, 178, 0.52)');
    glowR.addColorStop(0.5, 'rgba(186, 104, 255, 0.22)');
    glowR.addColorStop(1, 'rgba(255, 42, 157, 0)');
    octx.fillStyle = glowR;
    octx.fillRect(0, 0, w, h);

    const horizonY = h * 0.72;
    const hGlow = octx.createLinearGradient(0, horizonY - 90, 0, horizonY + 80);
    hGlow.addColorStop(0, 'rgba(255, 42, 157, 0)');
    hGlow.addColorStop(0.5, 'rgba(255, 42, 157, 0.35)');
    hGlow.addColorStop(0.65, 'rgba(0, 245, 255, 0.28)');
    hGlow.addColorStop(1, 'rgba(0, 245, 255, 0)');
    octx.fillStyle = hGlow;
    octx.fillRect(0, horizonY - 90, w, 170);

    // Perspective synthwave neon laser floor grid
    octx.save();
    octx.beginPath();
    octx.rect(0, horizonY, w, h - horizonY);
    octx.clip();

    const floorBg = octx.createLinearGradient(0, horizonY, 0, h);
    floorBg.addColorStop(0, 'rgba(28, 8, 56, 0.92)');
    floorBg.addColorStop(1, 'rgba(5, 8, 26, 0.98)');
    octx.fillStyle = floorBg;
    octx.fillRect(0, horizonY, w, h - horizonY);

    // Horizontal perspective grid lines
    for (let i = 0; i <= 10; i++) {
      const frac = Math.pow(i / 10, 1.85);
      const gy = horizonY + frac * (h - horizonY);
      octx.strokeStyle = i === 0 ? 'rgba(0, 245, 255, 0.95)' : `rgba(0, 245, 255, ${(0.18 + frac * 0.45).toFixed(2)})`;
      octx.lineWidth = i === 0 ? 2.8 : 1.3;
      octx.beginPath();
      octx.moveTo(0, gy);
      octx.lineTo(w, gy);
      octx.stroke();
    }

    // Vanishing perspective rays
    const vpX = w * 0.5;
    for (let i = -9; i <= 9; i++) {
      const topX = vpX + i * (w * 0.045);
      const botX = vpX + i * (w * 0.16);
      octx.strokeStyle = i % 2 === 0 ? 'rgba(255, 42, 157, 0.48)' : 'rgba(0, 245, 255, 0.38)';
      octx.lineWidth = 1.4;
      octx.beginPath();
      octx.moveTo(topX, horizonY);
      octx.lineTo(botX, h);
      octx.stroke();
    }
    octx.restore();

    // Twin luminous neon tube arches framing left & right flanks
    const drawNeonArch = (cx: number, r: number, outerColor: string, coreColor: string) => {
      octx.save();
      octx.lineCap = 'round';
      octx.strokeStyle = outerColor;
      octx.lineWidth = 14;
      octx.beginPath();
      octx.arc(cx, horizonY, r, Math.PI, Math.PI * 2);
      octx.stroke();

      octx.strokeStyle = coreColor;
      octx.lineWidth = 3;
      octx.beginPath();
      octx.arc(cx, horizonY, r, Math.PI, Math.PI * 2);
      octx.stroke();
      octx.restore();
    };
    drawNeonArch(w * 0.08, Math.min(w, h) * 0.34, 'rgba(0, 245, 255, 0.22)', '#a5f3fc');
    drawNeonArch(w * 0.92, Math.min(w, h) * 0.34, 'rgba(255, 42, 157, 0.24)', '#fbcfe8');

    // Crisp neon micro-stars in upper sky
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 173.7) % 100) * 0.01 * w;
      const sy = ((i * 61.3) % 66) * 0.01 * h;
      const sr = i % 5 === 0 ? 1.8 : 1;
      octx.fillStyle = i % 2 === 0 ? 'rgba(103, 232, 249, 0.72)' : 'rgba(244, 114, 182, 0.68)';
      octx.beginPath();
      octx.arc(sx, sy, sr, 0, Math.PI * 2);
      octx.fill();
    }
  } else if (visualTheme === 'neon-prism') {
    // 2. Tokyo Neon Glow: Luminous orchid-plum twilight + bright neon-tube arcade motifs & bokeh city
    const bg = octx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#220b4a');
    bg.addColorStop(0.45, '#3b126b');
    bg.addColorStop(0.78, '#5c1878');
    bg.addColorStop(1, '#2d0f52');
    octx.fillStyle = bg;
    octx.fillRect(0, 0, w, h);

    // Rich neon atmospheric light blooms (rose-pink, laser-amber, mint-aqua)
    const bloom1 = octx.createRadialGradient(w * 0.16, h * 0.28, 12, w * 0.16, h * 0.28, Math.max(w, h) * 0.5);
    bloom1.addColorStop(0, 'rgba(255, 92, 184, 0.54)');
    bloom1.addColorStop(0.55, 'rgba(255, 59, 154, 0.2)');
    bloom1.addColorStop(1, 'rgba(255, 59, 154, 0)');
    octx.fillStyle = bloom1;
    octx.fillRect(0, 0, w, h);

    const bloom2 = octx.createRadialGradient(w * 0.85, h * 0.3, 12, w * 0.85, h * 0.3, Math.max(w, h) * 0.5);
    bloom2.addColorStop(0, 'rgba(255, 214, 72, 0.48)');
    bloom2.addColorStop(0.55, 'rgba(45, 236, 240, 0.22)');
    bloom2.addColorStop(1, 'rgba(45, 226, 230, 0)');
    octx.fillStyle = bloom2;
    octx.fillRect(0, 0, w, h);

    // Subtle neon skyline silhouette along lower left & right flanks
    const towers = [
      { x: 0.0, tw: 0.07, th: 0.34, trim: '#ff3b9a' },
      { x: 0.065, tw: 0.06, th: 0.44, trim: '#2de2e6' },
      { x: 0.12, tw: 0.055, th: 0.26, trim: '#ffbe0b' },
      { x: 0.825, tw: 0.055, th: 0.29, trim: '#ffbe0b' },
      { x: 0.875, tw: 0.065, th: 0.46, trim: '#ff3b9a' },
      { x: 0.935, tw: 0.07, th: 0.36, trim: '#2de2e6' },
    ];
    for (const tw of towers) {
      const bx = tw.x * w;
      const bw = tw.tw * w;
      const bh = tw.th * h;
      const by = h - bh;
      octx.fillStyle = 'rgba(13, 5, 28, 0.88)';
      octx.fillRect(bx, by, bw, bh);
      octx.strokeStyle = tw.trim;
      octx.lineWidth = 2;
      octx.beginPath();
      octx.moveTo(bx + 2, by + 2);
      octx.lineTo(bx + bw - 2, by + 2);
      octx.stroke();

      // Tiny lit neon window bands
      octx.fillStyle = 'rgba(255, 240, 250, 0.14)';
      for (let wy = by + 16; wy < h - 24; wy += 18) {
        octx.fillRect(bx + 6, wy, Math.max(8, bw - 12), 4);
      }
    }

    // Glowing neon tube Star Sign in upper-left margin
    const drawNeonTubePath = (drawFn: () => void, glowCol: string, coreCol: string) => {
      octx.save();
      octx.lineJoin = 'round';
      octx.lineCap = 'round';
      octx.strokeStyle = glowCol;
      octx.lineWidth = 11;
      octx.beginPath();
      drawFn();
      octx.stroke();

      octx.strokeStyle = coreCol;
      octx.lineWidth = 2.6;
      octx.beginPath();
      drawFn();
      octx.stroke();
      octx.restore();
    };

    const starX = w * 0.11;
    const starY = h * 0.25;
    const starR = Math.min(w, h) * 0.055;
    drawNeonTubePath(
      () => {
        for (let i = 0; i < 10; i++) {
          const ang = -Math.PI / 2 + (i * Math.PI) / 5;
          const rad = i % 2 === 0 ? starR : starR * 0.44;
          const px = starX + Math.cos(ang) * rad;
          const py = starY + Math.sin(ang) * rad;
          if (i === 0) octx.moveTo(px, py);
          else octx.lineTo(px, py);
        }
        octx.closePath();
      },
      'rgba(255, 59, 154, 0.34)',
      '#ffd1ea',
    );

    // Glowing neon tube Diamond & Ring sign in upper-right margin
    const diaX = w * 0.89;
    const diaY = h * 0.26;
    const diaR = Math.min(w, h) * 0.058;
    drawNeonTubePath(
      () => {
        octx.moveTo(diaX, diaY - diaR);
        octx.lineTo(diaX + diaR * 0.82, diaY);
        octx.lineTo(diaX, diaY + diaR);
        octx.lineTo(diaX - diaR * 0.82, diaY);
        octx.closePath();
      },
      'rgba(255, 190, 11, 0.34)',
      '#fef3c7',
    );
    drawNeonTubePath(
      () => {
        octx.arc(diaX, diaY, diaR * 1.32, 0.25, Math.PI * 1.85);
      },
      'rgba(45, 226, 230, 0.28)',
      '#cffafe',
    );

    // Warm neon bokeh orbs
    for (let i = 0; i < 16; i++) {
      const bx = ((i * 149.1) % 100) * 0.01 * w;
      const by = ((i * 83.7) % 92) * 0.01 * h;
      const br = 16 + (i % 4) * 14;
      const col = i % 3 === 0 ? '255, 59, 154' : i % 3 === 1 ? '255, 190, 11' : '45, 226, 230';
      const bk = octx.createRadialGradient(bx, by, 0, bx, by, br);
      bk.addColorStop(0, `rgba(${col}, 0.14)`);
      bk.addColorStop(1, `rgba(${col}, 0)`);
      octx.fillStyle = bk;
      octx.beginPath();
      octx.arc(bx, by, br, 0, Math.PI * 2);
      octx.fill();
    }
  } else if (visualTheme === 'neon-aurora') {
    // 3. Volt Neon Aurora: Luminous emerald-teal plasma stage + glowing hexagonal energy lattice
    const bg = octx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#082936');
    bg.addColorStop(0.45, '#0f4152');
    bg.addColorStop(0.8, '#232b68');
    bg.addColorStop(1, '#0d3444');
    octx.fillStyle = bg;
    octx.fillRect(0, 0, w, h);

    // Electric-lime + laser-aqua + ultraviolet plasma glow pools
    const p1 = octx.createRadialGradient(w * 0.16, h * 0.26, 10, w * 0.16, h * 0.26, Math.max(w, h) * 0.52);
    p1.addColorStop(0, 'rgba(86, 255, 162, 0.5)');
    p1.addColorStop(0.5, 'rgba(0, 235, 255, 0.22)');
    p1.addColorStop(1, 'rgba(0, 229, 255, 0)');
    octx.fillStyle = p1;
    octx.fillRect(0, 0, w, h);

    const p2 = octx.createRadialGradient(w * 0.84, h * 0.72, 10, w * 0.84, h * 0.72, Math.max(w, h) * 0.52);
    p2.addColorStop(0, 'rgba(204, 128, 255, 0.5)');
    p2.addColorStop(0.5, 'rgba(0, 235, 255, 0.22)');
    p2.addColorStop(1, 'rgba(0, 229, 255, 0)');
    octx.fillStyle = p2;
    octx.fillRect(0, 0, w, h);

    // Luminous hexagonal neon energy lattice along outer left & right flanks
    const hexR = 28;
    const dx = hexR * 1.5;
    const dy = hexR * Math.sqrt(3);
    octx.save();
    octx.lineWidth = 1.3;
    for (let col = -1; col <= Math.ceil(w / dx) + 1; col++) {
      const cx = col * dx;
      const edgeDist = Math.min(cx / w, (w - cx) / w);
      if (edgeDist > 0.26) continue; // Keep center playfield clean!
      const strength = Math.max(0, 1 - edgeDist / 0.26);
      for (let row = -1; row <= Math.ceil(h / dy) + 1; row++) {
        const cy = row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
        const accent = (row + col) % 5 === 0;
        octx.strokeStyle = accent
          ? `rgba(57, 255, 136, ${(0.34 * strength).toFixed(2)})`
          : `rgba(0, 229, 255, ${(0.18 * strength).toFixed(2)})`;
        octx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k;
          const hx = cx + Math.cos(ang) * (hexR - 2);
          const hy = cy + Math.sin(ang) * (hexR - 2);
          if (k === 0) octx.moveTo(hx, hy);
          else octx.lineTo(hx, hy);
        }
        octx.closePath();
        octx.stroke();
      }
    }
    octx.restore();

    // Glowing neon horizon reflection band at bottom
    const ground = octx.createLinearGradient(0, h * 0.84, 0, h);
    ground.addColorStop(0, 'rgba(57, 255, 136, 0)');
    ground.addColorStop(0.55, 'rgba(0, 229, 255, 0.16)');
    ground.addColorStop(1, 'rgba(57, 255, 136, 0.28)');
    octx.fillStyle = ground;
    octx.fillRect(0, h * 0.84, w, h * 0.16);
  } else if (visualTheme === 'neon-sunset') {
    // 4. Miami Neon Sunset: Radiant rose-violet sunset sky, sliced synthwave coral sun, chrome tide & neon palms
    const sky = octx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#311258');
    sky.addColorStop(0.44, '#601c72');
    sky.addColorStop(0.74, '#8c286c');
    sky.addColorStop(1, '#301454');
    octx.fillStyle = sky;
    octx.fillRect(0, 0, w, h);

    // Warm coral-orange sunset halo on left & cool mint-teal glow on right
    const gL = octx.createRadialGradient(w * 0.15, h * 0.54, 10, w * 0.15, h * 0.54, Math.max(w, h) * 0.52);
    gL.addColorStop(0, 'rgba(255, 152, 86, 0.56)');
    gL.addColorStop(0.55, 'rgba(255, 78, 152, 0.26)');
    gL.addColorStop(1, 'rgba(255, 46, 122, 0)');
    octx.fillStyle = gL;
    octx.fillRect(0, 0, w, h);

    const gR = octx.createRadialGradient(w * 0.86, h * 0.34, 10, w * 0.86, h * 0.34, Math.max(w, h) * 0.5);
    gR.addColorStop(0, 'rgba(64, 255, 228, 0.48)');
    gR.addColorStop(0.55, 'rgba(0, 245, 212, 0.18)');
    gR.addColorStop(1, 'rgba(0, 245, 212, 0)');
    octx.fillStyle = gR;
    octx.fillRect(0, 0, w, h);

    const horizonY = h * 0.72;

    // Sliced neon sun anchored in left horizon margin (stays clear of center board)
    const sunX = w * 0.13;
    const sunY = horizonY - Math.min(w, h) * 0.06;
    const sunR = Math.min(w, h) * 0.14;
    octx.save();
    const sunGrad = octx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
    sunGrad.addColorStop(0, '#fde047');
    sunGrad.addColorStop(0.5, '#ff6b35');
    sunGrad.addColorStop(1, '#ff2e7a');
    octx.fillStyle = sunGrad;
    octx.beginPath();
    octx.arc(sunX, sunY, sunR, Math.PI * 0.96, Math.PI * 2.04);
    octx.closePath();
    octx.fill();

    // Horizontal synthwave cutouts through lower half of sun
    octx.fillStyle = '#360c3d';
    for (let s = 0; s < 5; s++) {
      const sy = sunY - sunR * 0.15 + s * (sunR * 0.22);
      const sh = 3 + s * 2.2;
      octx.fillRect(sunX - sunR - 4, sy, sunR * 2 + 8, sh);
    }
    octx.restore();

    // Neon palm silhouettes framing outer left & right margins
    const drawNeonPalm = (baseX: number, topX: number, topY: number, scale: number) => {
      octx.save();
      octx.lineCap = 'round';
      octx.strokeStyle = 'rgba(0, 245, 212, 0.24)';
      octx.lineWidth = 10 * scale;
      octx.beginPath();
      octx.moveTo(baseX, horizonY);
      octx.quadraticCurveTo((baseX + topX) * 0.5, (horizonY + topY) * 0.48, topX, topY);
      octx.stroke();

      octx.strokeStyle = '#5eead4';
      octx.lineWidth = 2.6 * scale;
      octx.beginPath();
      octx.moveTo(baseX, horizonY);
      octx.quadraticCurveTo((baseX + topX) * 0.5, (horizonY + topY) * 0.48, topX, topY);
      octx.stroke();

      const fronds = [
        [-68, 22],
        [-58, -14],
        [-22, -38],
        [24, -36],
        [58, -10],
        [66, 24],
      ];
      for (let f = 0; f < fronds.length; f++) {
        const [fx, fy] = fronds[f];
        octx.strokeStyle = f % 2 === 0 ? 'rgba(0, 245, 212, 0.85)' : 'rgba(255, 107, 53, 0.85)';
        octx.lineWidth = 2.2 * scale;
        octx.beginPath();
        octx.moveTo(topX, topY);
        octx.quadraticCurveTo(topX + fx * 0.55 * scale, topY + (fy - 22) * scale, topX + fx * scale, topY + fy * scale);
        octx.stroke();
      }
      octx.restore();
    };
    drawNeonPalm(w * 0.05, w * 0.09, horizonY - h * 0.28, 0.9);
    drawNeonPalm(w * 0.94, w * 0.89, horizonY - h * 0.34, 1.05);

    // Chrome tide sea floor below horizon
    const sea = octx.createLinearGradient(0, horizonY, 0, h);
    sea.addColorStop(0, 'rgba(34, 9, 52, 0.94)');
    sea.addColorStop(1, 'rgba(12, 4, 24, 0.98)');
    octx.fillStyle = sea;
    octx.fillRect(0, horizonY, w, h - horizonY);

    octx.strokeStyle = 'rgba(0, 245, 212, 0.9)';
    octx.lineWidth = 2.5;
    octx.beginPath();
    octx.moveTo(0, horizonY);
    octx.lineTo(w, horizonY);
    octx.stroke();

    for (let i = 1; i <= 7; i++) {
      const frac = i / 7;
      const ry = horizonY + Math.pow(frac, 1.55) * (h - horizonY);
      const inset = w * (0.04 + (1 - frac) * 0.14);
      octx.strokeStyle = i % 2 === 0 ? 'rgba(0, 245, 212, 0.34)' : 'rgba(255, 107, 53, 0.42)';
      octx.lineWidth = 1.6;
      octx.beginPath();
      octx.moveTo(inset, ry);
      octx.lineTo(w - inset, ry);
      octx.stroke();
    }

    // Crisp sunset twilight stars
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 181.3) % 100) * 0.01 * w;
      const sy = ((i * 53.7) % 62) * 0.01 * h;
      octx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.65)' : 'rgba(94, 234, 212, 0.6)';
      octx.beginPath();
      octx.arc(sx, sy, i % 4 === 0 ? 1.7 : 1, 0, Math.PI * 2);
      octx.fill();
    }
  } else if (visualTheme === 'neon-circuit') {
    // 5. Cobalt Laser Matrix: Bright electric-cobalt sky + illuminated PCB circuit bus traces & ultraviolet light
    const bg = octx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0e1f56');
    bg.addColorStop(0.5, '#1b357d');
    bg.addColorStop(0.84, '#2f2278');
    bg.addColorStop(1, '#11245c');
    octx.fillStyle = bg;
    octx.fillRect(0, 0, w, h);

    // Cobalt & ultraviolet atmospheric blooms
    const b1 = octx.createRadialGradient(w * 0.15, h * 0.28, 12, w * 0.15, h * 0.28, Math.max(w, h) * 0.52);
    b1.addColorStop(0, 'rgba(104, 216, 255, 0.54)');
    b1.addColorStop(0.55, 'rgba(59, 152, 255, 0.24)');
    b1.addColorStop(1, 'rgba(56, 189, 248, 0)');
    octx.fillStyle = b1;
    octx.fillRect(0, 0, w, h);

    const b2 = octx.createRadialGradient(w * 0.85, h * 0.68, 12, w * 0.85, h * 0.68, Math.max(w, h) * 0.52);
    b2.addColorStop(0, 'rgba(244, 156, 255, 0.52)');
    b2.addColorStop(0.55, 'rgba(129, 120, 255, 0.24)');
    b2.addColorStop(1, 'rgba(232, 121, 249, 0)');
    octx.fillStyle = b2;
    octx.fillRect(0, 0, w, h);

    // Outer-flank PCB circuit traces + glowing junction nodes (keeping center board area clean)
    const traces = [
      { pts: [[0, 0.18], [0.09, 0.18], [0.14, 0.26], [0.21, 0.26]], col: 'rgba(56, 189, 248, 0.55)', node: '#7dd3fc' },
      { pts: [[0, 0.38], [0.07, 0.38], [0.12, 0.46], [0.18, 0.46]], col: 'rgba(232, 121, 249, 0.5)', node: '#f5d0fe' },
      { pts: [[0, 0.64], [0.11, 0.64], [0.16, 0.56], [0.22, 0.56]], col: 'rgba(56, 189, 248, 0.5)', node: '#7dd3fc' },
      { pts: [[0, 0.82], [0.08, 0.82], [0.14, 0.74], [0.2, 0.74]], col: 'rgba(96, 165, 250, 0.55)', node: '#bfdbfe' },
      { pts: [[1, 0.2], [0.91, 0.2], [0.86, 0.28], [0.79, 0.28]], col: 'rgba(232, 121, 249, 0.55)', node: '#f5d0fe' },
      { pts: [[1, 0.4], [0.92, 0.4], [0.87, 0.48], [0.81, 0.48]], col: 'rgba(56, 189, 248, 0.52)', node: '#7dd3fc' },
      { pts: [[1, 0.66], [0.89, 0.66], [0.84, 0.58], [0.78, 0.58]], col: 'rgba(232, 121, 249, 0.5)', node: '#f5d0fe' },
      { pts: [[1, 0.84], [0.91, 0.84], [0.85, 0.76], [0.8, 0.76]], col: 'rgba(56, 189, 248, 0.52)', node: '#7dd3fc' },
    ];
    octx.save();
    octx.lineCap = 'round';
    octx.lineJoin = 'round';
    for (const tr of traces) {
      octx.strokeStyle = tr.col;
      octx.lineWidth = 2.2;
      octx.beginPath();
      tr.pts.forEach(([px, py], idx) => {
        if (idx === 0) octx.moveTo(px * w, py * h);
        else octx.lineTo(px * w, py * h);
      });
      octx.stroke();

      const [endX, endY] = tr.pts[tr.pts.length - 1];
      octx.fillStyle = tr.node;
      octx.beginPath();
      octx.arc(endX * w, endY * h, 4.2, 0, Math.PI * 2);
      octx.fill();
      octx.strokeStyle = tr.col;
      octx.lineWidth = 1.6;
      octx.beginPath();
      octx.arc(endX * w, endY * h, 8, 0, Math.PI * 2);
      octx.stroke();
    }

    // Subtle concentric radar arcs in top corners
    for (let r = 1; r <= 3; r++) {
      octx.strokeStyle = `rgba(56, 189, 248, ${(0.22 - r * 0.04).toFixed(2)})`;
      octx.lineWidth = 1.4;
      octx.beginPath();
      octx.arc(0, 0, r * Math.min(w, h) * 0.14, 0, Math.PI * 0.5);
      octx.stroke();

      octx.strokeStyle = `rgba(232, 121, 249, ${(0.22 - r * 0.04).toFixed(2)})`;
      octx.beginPath();
      octx.arc(w, 0, r * Math.min(w, h) * 0.14, Math.PI * 0.5, Math.PI);
      octx.stroke();
    }
    octx.restore();
  } else if (visualTheme === 'midnight-velvet') {
    const sky = octx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#070b1a');
    sky.addColorStop(0.42, '#111b3d');
    sky.addColorStop(0.78, '#1e1642');
    sky.addColorStop(1, '#2c1545');
    octx.fillStyle = sky;
    octx.fillRect(0, 0, w, h);

    // Moonlit lunar halo + crescent moon
    const moonX = w * 0.14;
    const moonY = h * 0.19;
    const halo = octx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 150);
    halo.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
    halo.addColorStop(0.45, 'rgba(56, 189, 248, 0.14)');
    halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
    octx.fillStyle = halo;
    octx.fillRect(0, 0, w, h);

    octx.save();
    octx.fillStyle = '#fef9c3';
    octx.beginPath();
    octx.arc(moonX, moonY, 32, 0, Math.PI * 2);
    octx.fill();
    octx.fillStyle = '#0e1736';
    octx.beginPath();
    octx.arc(moonX + 12, moonY - 6, 27, 0, Math.PI * 2);
    octx.fill();
    octx.restore();

    // Crisp static night starfield
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 197.3) % 100) * 0.01 * w;
      const sy = ((i * 73.7) % 68) * 0.01 * h;
      const sr = i % 5 === 0 ? 1.9 : 1.1;
      octx.fillStyle = i % 3 === 0 ? 'rgba(186, 230, 253, 0.72)' : 'rgba(254, 249, 195, 0.65)';
      octx.beginPath();
      octx.arc(sx, sy, sr, 0, Math.PI * 2);
      octx.fill();
    }

    // Layered moonlit berry-plum hills
    octx.fillStyle = 'rgba(46, 22, 74, 0.85)';
    octx.beginPath();
    octx.moveTo(0, h);
    octx.quadraticCurveTo(w * 0.25, h * 0.73, w * 0.56, h * 0.86);
    octx.quadraticCurveTo(w * 0.82, h * 0.96, w, h * 0.77);
    octx.lineTo(w, h);
    octx.closePath();
    octx.fill();

    octx.fillStyle = 'rgba(26, 15, 52, 0.92)';
    octx.beginPath();
    octx.moveTo(0, h);
    octx.quadraticCurveTo(w * 0.2, h * 0.83, w * 0.45, h * 0.91);
    octx.quadraticCurveTo(w * 0.74, h * 1.0, w, h * 0.85);
    octx.lineTo(w, h);
    octx.closePath();
    octx.fill();
  } else if (visualTheme === 'obsidian-cocoa') {
    const bg = octx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0e0705');
    bg.addColorStop(0.4, '#1d0f0a');
    bg.addColorStop(0.75, '#2e160d');
    bg.addColorStop(1, '#431f10');
    octx.fillStyle = bg;
    octx.fillRect(0, 0, w, h);

    // Warm gilded amber hearth glow
    const hearth = octx.createRadialGradient(
      w * 0.5,
      h * 0.46,
      20,
      w * 0.5,
      h * 0.46,
      Math.max(w, h) * 0.58,
    );
    hearth.addColorStop(0, 'rgba(245, 158, 11, 0.2)');
    hearth.addColorStop(0.5, 'rgba(180, 83, 9, 0.1)');
    hearth.addColorStop(1, 'rgba(180, 83, 9, 0)');
    octx.fillStyle = hearth;
    octx.fillRect(0, 0, w, h);

    // Soft warm candlelight bokeh circles
    for (let i = 0; i < 18; i++) {
      const bx = ((i * 131.7) % 100) * 0.01 * w;
      const by = ((i * 89.3) % 88) * 0.01 * h;
      const br = 18 + (i % 4) * 14;
      const bk = octx.createRadialGradient(bx, by, 0, bx, by, br);
      bk.addColorStop(0, 'rgba(253, 224, 71, 0.12)');
      bk.addColorStop(1, 'rgba(253, 224, 71, 0)');
      octx.fillStyle = bk;
      octx.beginPath();
      octx.arc(bx, by, br, 0, Math.PI * 2);
      octx.fill();
    }

    // Sculpted dark chocolate truffle hills with golden caramel rim
    octx.fillStyle = '#24110a';
    octx.beginPath();
    octx.moveTo(0, h);
    octx.quadraticCurveTo(w * 0.28, h * 0.76, w * 0.55, h * 0.88);
    octx.quadraticCurveTo(w * 0.82, h * 0.98, w, h * 0.78);
    octx.lineTo(w, h);
    octx.closePath();
    octx.fill();
    octx.strokeStyle = 'rgba(251, 191, 36, 0.32)';
    octx.lineWidth = 3;
    octx.stroke();

    octx.fillStyle = '#170a06';
    octx.beginPath();
    octx.moveTo(0, h);
    octx.quadraticCurveTo(w * 0.22, h * 0.85, w * 0.48, h * 0.92);
    octx.quadraticCurveTo(w * 0.76, h * 1.0, w, h * 0.86);
    octx.lineTo(w, h);
    octx.closePath();
    octx.fill();
  } else if (visualTheme === 'nebula-prism') {
    const bg = octx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#05030f');
    bg.addColorStop(0.4, '#110829');
    bg.addColorStop(0.75, '#1e0b42');
    bg.addColorStop(1, '#0b1b3a');
    octx.fillStyle = bg;
    octx.fillRect(0, 0, w, h);

    // Dual cosmic nebula clouds (fuchsia + cyan)
    const neb1 = octx.createRadialGradient(w * 0.2, h * 0.28, 10, w * 0.2, h * 0.28, Math.max(w, h) * 0.42);
    neb1.addColorStop(0, 'rgba(232, 121, 249, 0.24)');
    neb1.addColorStop(0.55, 'rgba(147, 51, 234, 0.12)');
    neb1.addColorStop(1, 'rgba(147, 51, 234, 0)');
    octx.fillStyle = neb1;
    octx.fillRect(0, 0, w, h);

    const neb2 = octx.createRadialGradient(w * 0.82, h * 0.72, 10, w * 0.82, h * 0.72, Math.max(w, h) * 0.44);
    neb2.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
    neb2.addColorStop(0.55, 'rgba(16, 185, 129, 0.1)');
    neb2.addColorStop(1, 'rgba(16, 185, 129, 0)');
    octx.fillStyle = neb2;
    octx.fillRect(0, 0, w, h);

    // Dense cosmic starfield
    for (let i = 0; i < 85; i++) {
      const sx = ((i * 163.9) % 100) * 0.01 * w;
      const sy = ((i * 91.1) % 94) * 0.01 * h;
      const sr = i % 7 === 0 ? 2 : 1.1;
      octx.fillStyle =
        i % 4 === 0
          ? 'rgba(240, 171, 252, 0.82)'
          : i % 3 === 0
            ? 'rgba(125, 211, 252, 0.8)'
            : 'rgba(255, 255, 255, 0.72)';
      octx.beginPath();
      octx.arc(sx, sy, sr, 0, Math.PI * 2);
      octx.fill();
    }

    // Ringed cosmic candy planet in upper-left sky
    const px = w * 0.14;
    const py = h * 0.21;
    octx.save();
    octx.translate(px, py);
    const pg = octx.createRadialGradient(-10, -10, 4, 0, 0, 34);
    pg.addColorStop(0, '#f0abfc');
    pg.addColorStop(0.55, '#9333ea');
    pg.addColorStop(1, '#3b0764');
    octx.fillStyle = pg;
    octx.beginPath();
    octx.arc(0, 0, 30, 0, Math.PI * 2);
    octx.fill();
    octx.rotate(-0.28);
    octx.strokeStyle = 'rgba(103, 232, 249, 0.72)';
    octx.lineWidth = 4;
    octx.beginPath();
    octx.ellipse(0, 0, 54, 13, 0, 0.15, Math.PI - 0.15);
    octx.stroke();
    octx.restore();
  } else if (theme === 'sky-caramel') {
    const sky = octx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#72c9f5');
    sky.addColorStop(0.45, '#bce9fb');
    sky.addColorStop(0.78, '#f5d9eb');
    sky.addColorStop(1, '#f3b7d8');
    octx.fillStyle = sky;
    octx.fillRect(0, 0, w, h);

    octx.fillStyle = 'rgba(232, 162, 206, 0.65)';
    octx.beginPath();
    octx.moveTo(0, h);
    octx.quadraticCurveTo(w * 0.25, h * 0.72, w * 0.55, h * 0.86);
    octx.quadraticCurveTo(w * 0.8, h * 0.96, w, h * 0.78);
    octx.lineTo(w, h);
    octx.closePath();
    octx.fill();

    octx.fillStyle = 'rgba(253, 212, 232, 0.72)';
    octx.beginPath();
    octx.moveTo(0, h);
    octx.quadraticCurveTo(w * 0.18, h * 0.82, w * 0.42, h * 0.91);
    octx.quadraticCurveTo(w * 0.72, h * 1.0, w, h * 0.85);
    octx.lineTo(w, h);
    octx.closePath();
    octx.fill();
  } else if (theme === 'lotus-honey') {
    const bg = octx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#f3d499');
    bg.addColorStop(0.42, '#f9e3b8');
    bg.addColorStop(0.75, '#f6b38b');
    bg.addColorStop(1, '#e87f7c');
    octx.fillStyle = bg;
    octx.fillRect(0, 0, w, h);

    const sun = octx.createRadialGradient(
      w * 0.5,
      h * 0.44,
      20,
      w * 0.5,
      h * 0.44,
      Math.max(w, h) * 0.55,
    );
    sun.addColorStop(0, 'rgba(255, 251, 224, 0.72)');
    sun.addColorStop(0.55, 'rgba(253, 211, 134, 0.25)');
    sun.addColorStop(1, 'rgba(253, 211, 134, 0)');
    octx.fillStyle = sun;
    octx.fillRect(0, 0, w, h);

    const drawLotus = (cx: number, cy: number, scale: number) => {
      octx.save();
      octx.translate(cx, cy);
      octx.scale(scale, scale);
      for (let i = -3; i <= 3; i++) {
        octx.save();
        octx.rotate(i * 0.26);
        const pg = octx.createLinearGradient(0, 0, 0, -140);
        pg.addColorStop(0, '#d94862');
        pg.addColorStop(0.55, '#f59777');
        pg.addColorStop(1, '#fde08d');
        octx.fillStyle = pg;
        octx.beginPath();
        octx.moveTo(0, 0);
        octx.quadraticCurveTo(-48, -68, 0, -142);
        octx.quadraticCurveTo(48, -68, 0, 0);
        octx.fill();
        octx.strokeStyle = 'rgba(255, 245, 214, 0.5)';
        octx.lineWidth = 2;
        octx.stroke();
        octx.restore();
      }
      octx.restore();
    };
    drawLotus(w * 0.24, h * 1.02, Math.min(w, h) / 600);
    drawLotus(w * 0.78, h * 1.04, Math.min(w, h) / 680);
  } else {
    const bg = octx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#3b82c4');
    bg.addColorStop(0.45, '#8ecae6');
    bg.addColorStop(0.8, '#d8d2f7');
    bg.addColorStop(1, '#b8a9eb');
    octx.fillStyle = bg;
    octx.fillRect(0, 0, w, h);

    const peaks = [
      { x: w * 0.14, y: h * 0.74, w: w * 0.34, c1: '#e0f2fe', c2: '#93c5fd' },
      { x: w * 0.86, y: h * 0.72, w: w * 0.36, c1: '#ede9fe', c2: '#a5b4fc' },
      { x: w * 0.52, y: h * 0.82, w: w * 0.42, c1: '#f0f9ff', c2: '#bae6fd' },
    ];
    for (const pk of peaks) {
      const mg = octx.createLinearGradient(pk.x, pk.y, pk.x, h);
      mg.addColorStop(0, pk.c1);
      mg.addColorStop(1, pk.c2);
      octx.fillStyle = mg;
      octx.beginPath();
      octx.moveTo(pk.x - pk.w * 0.5, h);
      octx.lineTo(pk.x, pk.y);
      octx.lineTo(pk.x + pk.w * 0.5, h);
      octx.closePath();
      octx.fill();
    }
  }

  // Reduce procedural backdrop intensity consistently with blurred background images
  if (getVisualTheme(visualTheme).isDark || visualTheme === 'classic') {
    octx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    octx.fillRect(0, 0, w, h);
    applyBackgroundImageColorScale(octx, w, h);
  } else {
    lightBrightTheme(octx, w, h, visualTheme);
  }

  cachedBgCanvas = off;
  cachedBgKey = key;
  return off;
}

const worldBackdropGradCache = new WeakMap<
  CanvasRenderingContext2D,
  { key: string; map: Record<string, CanvasGradient> }
>();

function getCachedBackdropGradient(
  ctx: CanvasRenderingContext2D,
  sizeKey: string,
  name: string,
  createFn: () => CanvasGradient,
): CanvasGradient {
  let entry = worldBackdropGradCache.get(ctx);
  if (!entry || entry.key !== sizeKey) {
    entry = { key: sizeKey, map: {} };
    worldBackdropGradCache.set(ctx, entry);
  }
  let grad = entry.map[name];
  if (!grad) {
    grad = createFn();
    entry.map[name] = grad;
  }
  return grad;
}

export function drawWorldBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: WorldTheme,
  vfx: GameVfxState,
  visualTheme: VisualThemeId = 'classic',
): void {
  const t = vfx.time;
  const bgUrl = getBackdropImagePath(visualTheme, theme);
  const bgImg = getLoadedSprite(bgUrl);
  const cached = ensureStaticWorldBackdrop(w, h, theme, visualTheme, bgImg);
  if (cached) {
    ctx.drawImage(cached, 0, 0, w, h);
  } else {
    ctx.clearRect(0, 0, w, h);
  }
  if (!vfx.ambientEffectsEnabled || vfx.simplifiedParticles) {
    return;
  }

  const ambientFactor =
    vfx.particleLevel === 'full'
      ? AMBIENT_BACKDROP_MULTIPLIER
      : vfx.particleLevel === 'reduced'
        ? 2
        : 1;

  if (visualTheme === 'classic') {
    if (bgImg) {
      ctx.save();
      if (theme === 'frost-berry') {
        // Gentle drifting blurred frost crystals over the icy candy kingdom
        const frostCount = computeScaledEffectCount(16 * ambientFactor);
        for (let i = 0; i < frostCount; i++) {
          const s = vfx.ambientSeeds[i];
          const px = ((s.x + Math.sin(t * 0.5 + s.phase) * 0.03 + 1) % 1) * w;
          const py = ((s.y + t * s.speed * 0.65) % 1) * h;
          const alpha = 0.42 + 0.35 * Math.sin(t * 2.2 + s.phase);
          drawBlurredCircle(ctx, px, py, (s.r * 1.15 + 1.4) * 1.45 * PARTICLE_SIZE_MULTIPLIER, '#e0f2fe', alpha, '#ffffff', 0.32);
        }
      } else if (theme === 'lotus-honey') {
        // Warm floating blurred sunlit honey motes
        const honeyCount = computeScaledEffectCount(14 * ambientFactor);
        for (let i = 0; i < honeyCount; i++) {
          const s = vfx.ambientSeeds[i];
          const px = ((s.x + Math.sin(t * 0.45 + s.phase) * 0.025 + 1) % 1) * w;
          const py = ((s.y - t * s.speed * 0.45 + 10) % 1) * h;
          const alpha = 0.35 + 0.35 * Math.sin(t * 2 + s.phase);
          drawBlurredCircle(ctx, px, py, (s.r * 1.1 + 1.6) * 1.45 * PARTICLE_SIZE_MULTIPLIER, '#fef08a', alpha, '#ffffff', 0.3);
        }
      } else {
        // Gentle peripheral sunlit shimmer shafts using soft Gaussian radial glow (zero hard edges)
        if (!vfx.reducedMotion) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (let bi = 0; bi < 4; bi++) {
            const beam = computeAmbientSunbeamState(t, bi);
            const anchorX = (beam.xNorm + beam.swayNorm) * w;
            const anchorY = h * (0.24 + (bi % 2) * 0.12);
            const tilt = (bi % 2 === 0 ? -0.22 : 0.22);
            const shaftR = Math.max(w, h) * (0.24 + (bi % 2) * 0.06);
            ctx.save();
            ctx.translate(anchorX, anchorY);
            ctx.rotate(tilt);
            ctx.scale(0.42, 1.85);
            ctx.globalAlpha = beam.alpha * 1.15;
            drawSkyGlow(ctx, 0, 0, shaftR, '#fef08a');
            ctx.restore();
          }
          ctx.restore();
        }

        // Pearl highlights travel with the bubbles and wink as they rise.
        const bubbleCount = computeScaledEffectCount(14 * ambientFactor);
        for (let i = 0; i < bubbleCount; i++) {
          const s = vfx.ambientSeeds[i];
          const px = s.x * w + Math.sin(t * 0.65 + s.phase) * 16;
          const py = h + 20 - ((s.y + t * s.speed * 0.55) % 1) * (h + 40);
          const br = (s.r * 3.4 + 4) * PARTICLE_SIZE_MULTIPLIER;
          const glint = (0.5 + 0.5 * Math.sin(t * 2.5 + s.phase)) ** 6;
          drawBlurredRing(ctx, px, py, br, 2.4, '#ffffff', 0.58);
          ctx.lineCap = 'round';
          ctx.lineWidth = br * 0.2;
          ctx.strokeStyle = '#ffffffde';
          ctx.beginPath();
          ctx.arc(px, py, br * 0.76, 3.63, 4.34);
          ctx.stroke();
          ctx.strokeStyle = '#ffdcffb8';
          ctx.beginPath();
          ctx.arc(px, py, br * 0.84, 0.35, 1.62);
          ctx.stroke();
          ctx.lineWidth = Math.max(0.8, br * 0.12);
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.52)';
          ctx.beginPath();
          ctx.arc(px, py, br * 0.82, 2.0, 2.95);
          ctx.stroke();
          if (glint > 0.1 && vfx.particleLevel !== 'off') {
            ctx.save();
            ctx.translate(px + br * 0.72, py - br * 0.68);
            ctx.globalAlpha = glint;
            drawCachedFourPointStar(ctx, 3 + br * 0.55, '#ffffff');
            ctx.restore();
          }
        }
      }
      ctx.restore();
      return;
    }
  } else if (
    bgImg &&
    (visualTheme === 'sunlit-citrus' || visualTheme === 'sakura-breeze')
  ) {
    ctx.save();
    if (visualTheme === 'sakura-breeze') {
      ctx.fillStyle = '#fbcfe8';
    }
    const petalCount = computeScaledEffectCount(14 * ambientFactor);
    for (let i = 0; i < petalCount; i++) {
      const s = vfx.ambientSeeds[i];
      if (visualTheme === 'sunlit-citrus') {
        const px = ((s.x + Math.sin(t * 0.42 + s.phase) * 0.025 + 1) % 1) * w;
        const py = ((s.y - t * s.speed * 0.42 + 10) % 1) * h;
        const alpha = 0.36 + 0.34 * Math.sin(t * 2 + s.phase);
        drawBlurredCircle(ctx, px, py, (s.r * 1.1 + 1.6) * 1.45 * PARTICLE_SIZE_MULTIPLIER, '#fef08a', alpha, '#ffffff', 0.3);
      } else {
        const px = ((s.x + t * 0.018 + Math.sin(t * 0.7 + s.phase) * 0.025 + 1) % 1) * w;
        const py = ((s.y + t * s.speed * 0.6) % 1) * h;
        const alpha = 0.45 + 0.25 * Math.sin(t * 1.8 + s.phase);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(px, py);
        ctx.rotate(t * 0.9 + s.phase);
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          (s.r * 1.6 + 2.4) * PARTICLE_SIZE_MULTIPLIER,
          (s.r * 0.9 + 1.3) * PARTICLE_SIZE_MULTIPLIER,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
    return;
  }

  const backdropSizeKey = `${visualTheme}:${theme}:${Math.round(w)}x${Math.round(h)}`;

  if (visualTheme === 'neon-pulse') {
    // Luminous floating bokeh orbs & horizon equalizer bars (spotlight streaks disabled via SHOW_LIGHT_STREAKS)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (SHOW_LIGHT_STREAKS) {
      const sweep1 = Math.sin(t * 0.55) * 0.24;
      const beam1 = getCachedBackdropGradient(ctx, backdropSizeKey, 'npBeam1', () => {
        const g = ctx.createLinearGradient(0, 0, w * 0.52, h * 0.78);
        g.addColorStop(0, 'rgba(103, 248, 255, 0.38)');
        g.addColorStop(0.55, 'rgba(0, 245, 255, 0.14)');
        g.addColorStop(1, 'rgba(0, 245, 255, 0)');
        return g;
      });
      ctx.fillStyle = beam1;
      ctx.beginPath();
      ctx.moveTo(w * 0.04, 0);
      ctx.lineTo(w * (0.24 + sweep1), h * 0.78);
      ctx.lineTo(w * (0.44 + sweep1), h * 0.78);
      ctx.closePath();
      ctx.fill();

      const sweep2 = Math.cos(t * 0.48) * 0.24;
      const beam2 = getCachedBackdropGradient(ctx, backdropSizeKey, 'npBeam2', () => {
        const g = ctx.createLinearGradient(w, 0, w * 0.48, h * 0.78);
        g.addColorStop(0, 'rgba(255, 118, 206, 0.38)');
        g.addColorStop(0.55, 'rgba(255, 42, 157, 0.14)');
        g.addColorStop(1, 'rgba(255, 42, 157, 0)');
        return g;
      });
      ctx.fillStyle = beam2;
      ctx.beginPath();
      ctx.moveTo(w * 0.96, 0);
      ctx.lineTo(w * (0.56 + sweep2), h * 0.78);
      ctx.lineTo(w * (0.76 + sweep2), h * 0.78);
      ctx.closePath();
      ctx.fill();
    }

    // Floating luminous neon light orbs drifting across outer sky
    const neonStampCyan = getBokehGlowStamp('103, 248, 255');
    const neonStampPink = getBokehGlowStamp('255, 128, 210');
    const neonOrbCount = computeScaledEffectCount(10 * ambientFactor);
    for (let i = 0; i < neonOrbCount; i++) {
      const s = vfx.ambientSeeds[i];
      const bx = ((s.x + Math.sin(t * 0.4 + s.phase) * 0.025 + 1) % 1) * w;
      const by = ((s.y - t * s.speed * 0.55 + 10) % 1) * h;
      const br = (12 + (i % 4) * 9) * PARTICLE_SIZE_MULTIPLIER;
      const orbAlpha = (0.22 + 0.14 * Math.sin(t * 2 + s.phase)) * 1.4;
      const stamp = i % 2 === 0 ? neonStampCyan : neonStampPink;
      if (stamp) {
        ctx.globalAlpha = Math.min(1, orbAlpha);
        ctx.drawImage(stamp, bx - br, by - br, br * 2, br * 2);
      }
    }
    ctx.globalAlpha = 1;

    // Bright neon equalizer light bars in outer bottom corners
    const eqY = h * 0.72;
    for (let i = 0; i < 6; i++) {
      const bh = 20 + Math.abs(Math.sin(t * 2.4 + i * 0.85)) * 50;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(103, 248, 255, 0.56)' : 'rgba(255, 108, 198, 0.56)';
      drawRoundedRect(ctx, 16 + i * 16, eqY - bh, 9, bh, 4);
      ctx.fill();
      const bhR = 20 + Math.abs(Math.cos(t * 2.1 + i * 0.9)) * 50;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 108, 198, 0.56)' : 'rgba(103, 248, 255, 0.56)';
      drawRoundedRect(ctx, w - 25 - i * 16, eqY - bhR, 9, bhR, 4);
      ctx.fill();
    }
    ctx.restore();
  } else if (visualTheme === 'neon-prism') {
    if (SHOW_LIGHT_STREAKS) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.28 + 0.1 * Math.sin(t * 1.8);
      ctx.globalAlpha = pulse;
      const diagL = getCachedBackdropGradient(ctx, backdropSizeKey, 'nprismL', () => {
        const g = ctx.createLinearGradient(0, h * 0.08, w * 0.48, h * 0.88);
        g.addColorStop(0, 'rgba(255, 118, 200, 1)');
        g.addColorStop(0.55, 'rgba(255, 59, 154, 0.4)');
        g.addColorStop(1, 'rgba(255, 59, 154, 0)');
        return g;
      });
      ctx.fillStyle = diagL;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.26, 0);
      ctx.lineTo(w * 0.52, h);
      ctx.lineTo(w * 0.16, h);
      ctx.closePath();
      ctx.fill();

      const diagR = getCachedBackdropGradient(ctx, backdropSizeKey, 'nprismR', () => {
        const g = ctx.createLinearGradient(w, h * 0.08, w * 0.52, h * 0.88);
        g.addColorStop(0, 'rgba(255, 224, 102, 0.95)');
        g.addColorStop(0.55, 'rgba(64, 245, 240, 0.42)');
        g.addColorStop(1, 'rgba(45, 226, 230, 0)');
        return g;
      });
      ctx.fillStyle = diagR;
      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(w * 0.74, 0);
      ctx.lineTo(w * 0.48, h);
      ctx.lineTo(w * 0.84, h);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.lineCap = 'round';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 12 * ambientFactor; i++) {
        const s = vfx.ambientSeeds[i];
        const onLeft = i % 2 === 0;
        const sx = (onLeft ? 0.03 + (s.x * 0.18) : 0.79 + (s.x * 0.18)) * w;
        const sy = ((s.y + t * (0.14 + s.speed * 2.5)) % 1.15 - 0.08) * h;
        const len = 30 + (i % 3) * 18;
        ctx.strokeStyle =
          i % 3 === 0
            ? 'rgba(255, 130, 206, 0.72)'
            : i % 3 === 1
              ? 'rgba(110, 250, 255, 0.7)'
              : 'rgba(255, 224, 112, 0.68)';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (visualTheme === 'neon-aurora') {
    // Sweeping bright dual-band electric neon plasma aurora ribbons + floating luminous rings
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const aur1 = getCachedBackdropGradient(ctx, backdropSizeKey, 'naur1', () => {
      const g = ctx.createLinearGradient(0, h * 0.06, w, h * 0.48);
      g.addColorStop(0, 'rgba(86, 255, 168, 0)');
      g.addColorStop(0.24, 'rgba(110, 255, 186, 0.48)');
      g.addColorStop(0.52, 'rgba(72, 245, 255, 0.46)');
      g.addColorStop(0.8, 'rgba(216, 148, 255, 0.42)');
      g.addColorStop(1, 'rgba(181, 92, 255, 0)');
      return g;
    });
    ctx.fillStyle = aur1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.2);
    ctx.bezierCurveTo(
      w * 0.3,
      h * (0.04 + Math.sin(t * 0.65) * 0.05),
      w * 0.7,
      h * (0.34 + Math.cos(t * 0.6) * 0.05),
      w,
      h * 0.14,
    );
    ctx.lineTo(w, h * 0.38);
    ctx.bezierCurveTo(
      w * 0.68,
      h * (0.52 + Math.cos(t * 0.6) * 0.04),
      w * 0.32,
      h * (0.26 + Math.sin(t * 0.65) * 0.04),
      0,
      h * 0.42,
    );
    ctx.closePath();
    ctx.fill();

    // Floating glowing neon rings drifting gently in outer flanks
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 10 * ambientFactor; i++) {
      const s = vfx.ambientSeeds[i];
      const onLeft = i % 2 === 0;
      const rx = (onLeft ? 0.05 + s.x * 0.16 : 0.79 + s.x * 0.16) * w;
      const ry = ((s.y - t * s.speed * 0.9 + 10) % 1) * h;
      const rad = 10 + (i % 3) * 7;
      const alpha = 0.36 + 0.28 * Math.sin(t * 2.1 + s.phase);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle =
        i % 3 === 0
          ? '#6effba'
          : i % 3 === 1
            ? '#60f5ff'
            : '#d894ff';
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (visualTheme === 'neon-sunset') {
    // Shimmering chrome tide glints (sunset beam streak disabled via SHOW_LIGHT_STREAKS)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const horizonY = h * 0.72;
    if (SHOW_LIGHT_STREAKS) {
      const beam = getCachedBackdropGradient(ctx, backdropSizeKey, 'nsBeam', () => {
        const g = ctx.createLinearGradient(w * 0.13, horizonY, w * 0.48, 0);
        g.addColorStop(0, 'rgba(255, 188, 96, 0.38)');
        g.addColorStop(0.55, 'rgba(255, 118, 152, 0.16)');
        g.addColorStop(1, 'rgba(255, 107, 53, 0)');
        return g;
      });
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(w * 0.04, horizonY);
      ctx.lineTo(w * 0.26, horizonY);
      ctx.lineTo(w * (0.48 + Math.sin(t * 0.45) * 0.08), 0);
      ctx.lineTo(w * (0.26 + Math.sin(t * 0.45) * 0.08), 0);
      ctx.closePath();
      ctx.fill();
    }

    // Animated water shimmer ripples across chrome horizon
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.6;
    const rippleCount = 8 * ambientFactor;
    for (let i = 0; i < rippleCount; i++) {
      const wy = horizonY + 10 + i * ((h - horizonY - 16) / rippleCount);
      const drift = Math.sin(t * 1.4 + i * 1.1) * w * 0.04;
      const segW = w * (0.09 + (i % 3) * 0.045);
      const cx = (i % 2 === 0 ? w * 0.16 : w * 0.84) + drift;
      ctx.strokeStyle =
        i % 2 === 0 ? 'rgba(96, 255, 232, 0.62)' : 'rgba(255, 168, 104, 0.64)';
      ctx.beginPath();
      ctx.moveTo(cx - segW * 0.5, wy);
      ctx.lineTo(cx + segW * 0.5, wy);
      ctx.stroke();
    }
    ctx.restore();
  } else if (visualTheme === 'neon-circuit') {
    // Animated bright electric data pulses racing along outer circuit tracks (laser beams disabled via SHOW_LIGHT_STREAKS)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (SHOW_LIGHT_STREAKS) {
      const scanSweep = Math.sin(t * 0.55) * 0.18;
      const rayL = getCachedBackdropGradient(ctx, backdropSizeKey, 'ncRayL', () => {
        const g = ctx.createLinearGradient(0, 0, w * 0.44, h * 0.88);
        g.addColorStop(0, 'rgba(110, 220, 255, 0.34)');
        g.addColorStop(0.55, 'rgba(56, 189, 248, 0.14)');
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        return g;
      });
      ctx.fillStyle = rayL;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.16, 0);
      ctx.lineTo(w * (0.38 + scanSweep), h);
      ctx.lineTo(w * (0.14 + scanSweep), h);
      ctx.closePath();
      ctx.fill();

      const rayR = getCachedBackdropGradient(ctx, backdropSizeKey, 'ncRayR', () => {
        const g = ctx.createLinearGradient(w, 0, w * 0.56, h * 0.88);
        g.addColorStop(0, 'rgba(244, 168, 255, 0.32)');
        g.addColorStop(0.55, 'rgba(232, 121, 249, 0.12)');
        g.addColorStop(1, 'rgba(232, 121, 249, 0)');
        return g;
      });
      ctx.fillStyle = rayR;
      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(w * 0.84, 0);
      ctx.lineTo(w * (0.62 - scanSweep), h);
      ctx.lineTo(w * (0.86 - scanSweep), h);
      ctx.closePath();
      ctx.fill();
    }

    // Traveling glowing data packets along outer left/right trace rows
    const rows = [0.18, 0.38, 0.64, 0.82];
    for (let i = 0; i < rows.length; i++) {
      const p = (t * (0.45 + i * 0.08) + i * 0.25) % 1;
      const lx = p * (w * 0.21);
      const rx = w - p * (w * 0.21);
      const ly = rows[i] * h;
      const ry = (rows[i] + 0.02) * h;

      ctx.fillStyle = i % 2 === 0 ? 'rgba(186, 238, 255, 0.95)' : 'rgba(250, 208, 255, 0.95)';
      ctx.beginPath();
      ctx.arc(lx, ly, 4.4, 0, Math.PI * 2);
      ctx.arc(rx, ry, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (visualTheme === 'midnight-velvet') {
    // Twinkling lunar stardust motes floating gently across the midnight sky
    ctx.save();
    for (let i = 0; i < 18 * ambientFactor; i++) {
      const s = vfx.ambientSeeds[i];
      const px = ((s.x + Math.sin(t * 0.38 + s.phase) * 0.018 + 1) % 1) * w;
      const py = ((s.y - t * s.speed * 0.42 + 10) % 1) * h;
      const alpha = 0.24 + 0.46 * Math.abs(Math.sin(t * 1.9 + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = i % 3 === 0 ? '#fef08a' : '#bae6fd';
      ctx.beginPath();
      ctx.arc(px, py, s.r * 0.95 + 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (visualTheme === 'nebula-prism') {
    // Gentle drifting orchid & cyan nebula stardust + soft aurora shimmer
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const aur = getCachedBackdropGradient(ctx, backdropSizeKey, 'nebAur', () => {
      const g = ctx.createLinearGradient(0, h * 0.1, w, h * 0.42);
      g.addColorStop(0, 'rgba(56, 189, 248, 0)');
      g.addColorStop(0.28, 'rgba(192, 132, 252, 0.16)');
      g.addColorStop(0.58, 'rgba(232, 121, 249, 0.2)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      return g;
    });
    ctx.fillStyle = aur;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.24);
    ctx.bezierCurveTo(
      w * 0.32,
      h * (0.1 + Math.sin(t * 0.55) * 0.04),
      w * 0.68,
      h * (0.32 + Math.cos(t * 0.55) * 0.04),
      w,
      h * 0.16,
    );
    ctx.lineTo(w, h * 0.36);
    ctx.bezierCurveTo(w * 0.66, h * 0.46, w * 0.32, h * 0.28, 0, h * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (visualTheme === 'obsidian-cocoa') {
    // Warm golden caramel shimmer motes rising gently
    ctx.save();
    ctx.fillStyle = '#fbbf24';
    for (let i = 0; i < 14 * ambientFactor; i++) {
      const s = vfx.ambientSeeds[i];
      const px = ((s.x + Math.sin(t * 0.6 + s.phase) * 0.02 + 1) % 1) * w;
      const py = ((s.y - t * s.speed * 0.8 + 10) % 1) * h;
      const pulse = 0.28 + 0.42 * Math.sin(t * 2.5 + s.phase);
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(px, py, s.r * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (theme === 'sky-caramel') {
    for (let i = 0; i < 4; i++) {
      const cx = (((i * 0.29 + t * 0.007 * (i % 2 === 0 ? 1 : 0.65)) % 1.32) - 0.16) * w;
      const cy = h * (0.14 + (i % 3) * 0.11);
      const cw = 72 + (i % 3) * 28;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.arc(cx - cw * 0.42, cy + 8, cw * 0.34, 0, Math.PI * 2);
      ctx.arc(cx, cy - 4, cw * 0.46, 0, Math.PI * 2);
      ctx.arc(cx + cw * 0.44, cy + 6, cw * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
      ctx.beginPath();
      ctx.arc(cx - cw * 0.12, cy - 8, cw * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(w * 0.89, h * 0.83);
    ctx.rotate(-0.15 + Math.sin(t * 0.7) * 0.015);
    ctx.fillStyle = '#e5a45c';
    ctx.strokeStyle = '#9a5824';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-26, -20);
    ctx.lineTo(26, -20);
    ctx.lineTo(44, 140);
    ctx.lineTo(-44, 140);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(154, 88, 36, 0.35)';
    ctx.lineWidth = 1.6;
    for (let k = -1; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(-34, 10 + k * 26);
      ctx.lineTo(34, -12 + k * 26);
      ctx.moveTo(-34, -12 + k * 26);
      ctx.lineTo(34, 10 + k * 26);
      ctx.stroke();
    }

    ctx.fillStyle = '#6b2f1a';
    ctx.beginPath();
    ctx.ellipse(0, -22, 34, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-18, -12, 7, 0, Math.PI * 2);
    ctx.arc(0, -9, 8, 0, Math.PI * 2);
    ctx.arc(17, -13, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(t * 0.22);
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#9f1239';
      ctx.lineWidth = 1.6;
      drawRoundedRect(ctx, -7, -92, 14, 78, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e11d48';
      for (let s = 0; s < 4; s++) {
        ctx.fillRect(-6, -84 + s * 18, 12, 7);
      }
    }
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (theme === 'frost-berry') {
    ctx.save();
    const aur = getCachedBackdropGradient(ctx, backdropSizeKey, 'frostAur', () => {
      const g = ctx.createLinearGradient(0, h * 0.12, w, h * 0.34);
      g.addColorStop(0, 'rgba(110, 231, 183, 0)');
      g.addColorStop(0.35, 'rgba(110, 231, 183, 0.26)');
      g.addColorStop(0.65, 'rgba(192, 132, 252, 0.24)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      return g;
    });
    ctx.fillStyle = aur;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.22);
    ctx.bezierCurveTo(
      w * 0.33,
      h * (0.12 + Math.sin(t * 0.5) * 0.03),
      w * 0.66,
      h * (0.3 + Math.cos(t * 0.5) * 0.03),
      w,
      h * 0.18,
    );
    ctx.lineTo(w, h * 0.36);
    ctx.bezierCurveTo(w * 0.66, h * 0.44, w * 0.33, h * 0.26, 0, h * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

const candySpriteCache = new Map<string, HTMLCanvasElement>();

function renderCandyBaseToContext(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: CandyColor,
  special: CandyPiece['special'],
  includeShadow = true,
): void {
  const pal = CANDY_PALETTE[color];
  const r = size * 0.39;

  ctx.save();
  ctx.translate(cx, cy);

  if (includeShadow) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.86, r * 0.72, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (special === 'wrapped') {
    ctx.fillStyle = 'rgba(255, 250, 210, 0.32)';
    drawRoundedRect(ctx, -size * 0.43, -size * 0.43, size * 0.86, size * 0.86, size * 0.2);
    ctx.fill();
    if (SHOW_YELLOW_ITEM_BORDER) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  if (special === 'color-bomb') {
    const glow = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.28);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    glow.addColorStop(0.48, 'rgba(56, 189, 248, 0.42)');
    glow.addColorStop(0.75, 'rgba(250, 204, 21, 0.35)');
    glow.addColorStop(1, 'rgba(236, 72, 153, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
    ctx.fill();

    // Radiant golden outer rim
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.92)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.99, 0, Math.PI * 2);
    ctx.stroke();

    const choco = ctx.createRadialGradient(-r * 0.28, -r * 0.32, r * 0.08, 0, 0, r * 0.96);
    choco.addColorStop(0, '#9a5b3c');
    choco.addColorStop(0.45, '#451f12');
    choco.addColorStop(1, '#180904');
    ctx.fillStyle = choco;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#140602';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Soft top cocoa gloss sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.22, -r * 0.42, r * 0.36, r * 0.16, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Prismatic jewel sprinkles with rim + specular sparkle dot
    const sprinkleColors = ['#fb7185', '#facc15', '#34d399', '#38bdf8', '#c084fc', '#fef08a'];
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12;
      const dist = i % 2 === 0 ? r * 0.58 : r * 0.3;
      const sx = Math.cos(ang) * dist;
      const sy = Math.sin(ang) * dist;
      const sr = i % 2 === 0 ? r * 0.145 : r * 0.135;
      ctx.fillStyle = sprinkleColors[i % sprinkleColors.length];
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 6, 2, 0.72)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.arc(sx - sr * 0.32, sy - sr * 0.32, sr * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center incandescent rainbow core gem
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.restore();
    return;
  }

  if (special === 'fish') {
    const fishGrad = ctx.createLinearGradient(-r, -r * 0.6, r, r * 0.7);
    fishGrad.addColorStop(0, pal.light);
    fishGrad.addColorStop(0.45, pal.main);
    fishGrad.addColorStop(1, pal.dark);

    ctx.fillStyle = fishGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;

    ctx.beginPath();
    ctx.moveTo(-r * 0.35, 0);
    ctx.lineTo(-r * 0.96, -r * 0.56);
    ctx.quadraticCurveTo(-r * 0.78, 0, -r * 0.96, r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(r * 0.1, 0, r * 0.76, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.beginPath();
    ctx.ellipse(r * 0.15, -r * 0.2, r * 0.44, r * 0.14, 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.48, -r * 0.08, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(r * 0.5, -r * 0.08, r * 0.08, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (special === 'drop-target') {
    // Royal Sugar Crown — falling-down target obstacle!
    const aura = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.24);
    aura.addColorStop(0, 'rgba(254, 249, 195, 0.85)');
    aura.addColorStop(0.55, 'rgba(251, 191, 36, 0.35)');
    aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.24, 0, Math.PI * 2);
    ctx.fill();

    const crownGrad = ctx.createLinearGradient(-r * 0.8, -r * 0.8, r * 0.8, r * 0.8);
    crownGrad.addColorStop(0, '#fffbeb');
    crownGrad.addColorStop(0.32, '#fde047');
    crownGrad.addColorStop(0.74, '#f59e0b');
    crownGrad.addColorStop(1, '#b45309');

    ctx.fillStyle = crownGrad;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.88, r * 0.62);
    ctx.lineTo(-r * 0.96, -r * 0.42);
    ctx.lineTo(-r * 0.44, r * 0.04);
    ctx.lineTo(0, -r * 0.78);
    ctx.lineTo(r * 0.44, r * 0.04);
    ctx.lineTo(r * 0.96, -r * 0.42);
    ctx.lineTo(r * 0.88, r * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Velvet royal ribbon base
    ctx.fillStyle = '#e11d48';
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, -r * 0.84, r * 0.32, r * 1.68, r * 0.32, r * 0.14);
    ctx.fill();
    ctx.stroke();

    // Glossy ridge along upper crown
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.64, r * 0.22);
    ctx.lineTo(r * 0.64, r * 0.22);
    ctx.stroke();

    // Crown tip jewels (ruby, sapphire, emerald)
    const tips = [
      { x: -r * 0.96, y: -r * 0.46, fill: '#f43f5e', rad: r * 0.16 },
      { x: 0, y: -r * 0.82, fill: '#38bdf8', rad: r * 0.21 },
      { x: r * 0.96, y: -r * 0.46, fill: '#10b981', rad: r * 0.16 },
    ];
    for (const tip of tips) {
      ctx.fillStyle = tip.fill;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, tip.rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Center diamond inlay
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.18);
    ctx.lineTo(r * 0.18, r * 0.04);
    ctx.lineTo(0, r * 0.26);
    ctx.lineTo(-r * 0.18, r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    return;
  }

  if (color === 'red') {
    ctx.save();
    ctx.rotate(-0.35);
    const g = ctx.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.1, 0, 0, r * 1.15);
    g.addColorStop(0, '#ff9aa2');
    g.addColorStop(0.35, '#ef233c');
    g.addColorStop(1, '#7f081b');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.75);
    ctx.bezierCurveTo(r * 0.35, -r * 1.05, r * 0.9, -r * 0.1, r * 0.48, r * 0.75);
    ctx.bezierCurveTo(r * 0.1, r * 1.05, -r * 0.42, r * 0.72, -r * 0.34, r * 0.2);
    ctx.bezierCurveTo(-r * 0.25, -r * 0.1, -r * 0.78, -r * 0.35, -r * 0.45, -r * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 6, 20, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.beginPath();
    ctx.ellipse(r * 0.1, -r * 0.34, r * 0.18, r * 0.36, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (color === 'orange') {
    const g = ctx.createRadialGradient(-r * 0.22, -r * 0.28, r * 0.1, 0, 0, r * 1.08);
    g.addColorStop(0, '#fed7aa');
    g.addColorStop(0.35, '#fb923c');
    g.addColorStop(0.75, '#ea580c');
    g.addColorStop(1, '#9a3412');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.72, r * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(124, 45, 18, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, -r * 0.32, r * 0.2, r * 0.36, 0.45, 0, Math.PI * 2);
    ctx.fill();
  } else if (color === 'yellow') {
    const g = ctx.createRadialGradient(-r * 0.18, r * 0.1, r * 0.08, 0, r * 0.15, r * 1.1);
    g.addColorStop(0, '#fef9c3');
    g.addColorStop(0.38, '#facc15');
    g.addColorStop(0.78, '#d97706');
    g.addColorStop(1, '#92400e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.02);
    ctx.bezierCurveTo(r * 0.72, -r * 0.2, r * 0.92, r * 0.82, 0, r * 0.94);
    ctx.bezierCurveTo(-r * 0.92, r * 0.82, -r * 0.72, -r * 0.2, 0, -r * 1.02);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.2, 0, r * 0.14, r * 0.36, 0.28, 0, Math.PI * 2);
    ctx.fill();
  } else if (color === 'green') {
    // Glossy rounded-square emerald candy ring — distinct cushion-ring silhouette matching the candy-ring family
    const s = r * 0.88;
    const hs = r * 0.34;
    const traceSquircle = (half: number, ccw = false) => {
      const k = half * 0.86;
      ctx.moveTo(0, -half);
      if (!ccw) {
        ctx.bezierCurveTo(k, -half, half, -k, half, 0);
        ctx.bezierCurveTo(half, k, k, half, 0, half);
        ctx.bezierCurveTo(-k, half, -half, k, -half, 0);
        ctx.bezierCurveTo(-half, -k, -k, -half, 0, -half);
      } else {
        ctx.bezierCurveTo(-k, -half, -half, -k, -half, 0);
        ctx.bezierCurveTo(-half, k, -k, half, 0, half);
        ctx.bezierCurveTo(k, half, half, k, half, 0);
        ctx.bezierCurveTo(half, -k, k, -half, 0, -half);
      }
      ctx.closePath();
    };

    const g = ctx.createRadialGradient(-r * 0.24, -r * 0.24, r * 0.14, 0, 0, r * 1.05);
    g.addColorStop(0, '#bbf7d0');
    g.addColorStop(0.42, '#10b981');
    g.addColorStop(1, '#047857');
    ctx.fillStyle = g;
    ctx.beginPath();
    traceSquircle(s, false);
    traceSquircle(hs, true);
    ctx.fill('evenodd');

    // Crisp outer rim
    ctx.strokeStyle = 'rgba(6, 78, 59, 0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    traceSquircle(s, false);
    ctx.stroke();

    // Subtle inner cutout rim + soft emerald bevel highlight
    ctx.strokeStyle = 'rgba(6, 78, 59, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    traceSquircle(hs, false);
    ctx.stroke();

    // Glossy top-left shoulder highlight + bright sparkle dot
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = r * 0.16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.64, -s * 0.12);
    ctx.quadraticCurveTo(-s * 0.64, -s * 0.66, s * 0.16, -s * 0.66);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(s * 0.39, -s * 0.62, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (color === 'blue') {
    const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.15, 0, 0, r);
    g.addColorStop(0, '#bae6fd');
    g.addColorStop(0.45, '#0ea5e9');
    g.addColorStop(1, '#0369a1');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2, true);
    ctx.fill('evenodd');

    ctx.strokeStyle = 'rgba(7, 89, 133, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(7, 89, 133, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = r * 0.17;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, -Math.PI * 0.85, -Math.PI * 0.25);
    ctx.stroke();
  } else {
    const berries = [
      { x: 0, y: -r * 0.52, s: 0.36 },
      { x: -r * 0.44, y: -r * 0.24, s: 0.36 },
      { x: r * 0.44, y: -r * 0.24, s: 0.36 },
      { x: -r * 0.42, y: r * 0.24, s: 0.36 },
      { x: r * 0.42, y: r * 0.24, s: 0.36 },
      { x: 0, y: r * 0.54, s: 0.37 },
      { x: 0, y: 0, s: 0.4 },
    ];
    for (const b of berries) {
      const bg = ctx.createRadialGradient(
        b.x - r * 0.1,
        b.y - r * 0.12,
        r * 0.04,
        b.x,
        b.y,
        r * b.s,
      );
      bg.addColorStop(0, '#f3e8ff');
      bg.addColorStop(0.35, '#a855f7');
      bg.addColorStop(1, '#581c87');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(b.x, b.y, r * b.s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(59, 7, 100, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(b.x - r * 0.1, b.y - r * 0.12, r * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (special === 'striped-h' || special === 'striped-v') {
    const isH = special === 'striped-h';
    ctx.save();
    if (!isH) ctx.rotate(Math.PI / 2);

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.95)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -r * 0.26);
    ctx.lineTo(r * 0.78, -r * 0.26);
    ctx.moveTo(-r * 0.78, r * 0.26);
    ctx.lineTo(r * 0.78, r * 0.26);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, -r * 0.26);
    ctx.lineTo(r * 0.72, -r * 0.26);
    ctx.moveTo(-r * 0.72, r * 0.26);
    ctx.lineTo(r * 0.72, r * 0.26);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function getCandySprite(
  color: CandyColor,
  special: CandyPiece['special'],
  size: number,
  includeShadow = true,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const qSize = Math.max(32, Math.round(size / 4) * 4);
  const key = `${special === 'color-bomb' ? 'cb' : special === 'drop-target' ? 'dt' : color}:${special}:${qSize}:${includeShadow ? 1 : 0}`;
  const existing = candySpriteCache.get(key);
  if (existing) return existing;

  if (candySpriteCache.size > 160) candySpriteCache.clear();

  const scale = 2;
  const pad = Math.ceil(qSize * 0.18);
  const dim = qSize + pad * 2;
  const off = document.createElement('canvas');
  off.width = dim * scale;
  off.height = dim * scale;
  const octx = off.getContext('2d');
  if (!octx) return null;
  octx.scale(scale, scale);
  renderCandyBaseToContext(octx, dim * 0.5, dim * 0.5, qSize, color, special, includeShadow);
  candySpriteCache.set(key, off);
  return off;
}

function getEnhancedStripedSprite(
  color: CandyColor,
  orientation: 'h' | 'v',
  size: number,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const baseImg = getLoadedSprite(getCandyIconPath(color, 'none'));
  if (!baseImg) return null;

  const qSize = Math.max(32, Math.round(size / 4) * 4);
  const key = `striped3d:${color}:${orientation}:${qSize}`;
  const existing = candySpriteCache.get(key);
  if (existing) return existing;

  if (candySpriteCache.size > 180) candySpriteCache.clear();

  const scale = 2;
  const dim = qSize;
  const off = document.createElement('canvas');
  off.width = dim * scale;
  off.height = dim * scale;
  const octx = off.getContext('2d');
  if (!octx) return null;

  const pal = CANDY_PALETTE[color];
  const half = dim * 0.5;
  const drawR = dim * 0.44;

  octx.scale(scale, scale);
  // 1. Render the plump, glossy 3D base candy silhouette
  octx.drawImage(baseImg, 0, 0, dim, dim);

  // 2. Clip curved, embossed pearlescent sugar-ribbon stripes cleanly inside the candy silhouette
  octx.save();
  octx.globalCompositeOperation = 'source-atop';
  octx.translate(half, half);
  if (orientation === 'v') octx.rotate(Math.PI * 0.5);

  const stripeOffsets = [-drawR * 0.56, 0, drawR * 0.56];
  const stripeH = drawR * 0.29;

  for (const sy of stripeOffsets) {
    // Rich dark-tinted embossed groove shadow under each ribbon for crisp 3D depth on all colors
    octx.strokeStyle = pal.dark;
    octx.globalAlpha = 0.44;
    octx.lineWidth = stripeH + 2.8;
    octx.lineCap = 'round';
    octx.beginPath();
    octx.moveTo(-drawR * 1.15, sy + 1.5);
    octx.quadraticCurveTo(0, sy - drawR * 0.13 + 1.5, drawR * 1.15, sy + 1.5);
    octx.stroke();

    // Luminous curved pearlescent sugar-enamel stripe
    const ribbonGrad = octx.createLinearGradient(0, sy - stripeH * 0.72, 0, sy + stripeH * 0.72);
    ribbonGrad.addColorStop(0, '#ffffff');
    ribbonGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)');
    ribbonGrad.addColorStop(1, pal.light);

    octx.strokeStyle = ribbonGrad;
    octx.globalAlpha = 0.95;
    octx.lineWidth = stripeH;
    octx.beginPath();
    octx.moveTo(-drawR * 1.15, sy);
    octx.quadraticCurveTo(0, sy - drawR * 0.13, drawR * 1.15, sy);
    octx.stroke();

    // Fine bright cream-white specular glaze ridge along top edge of each stripe
    octx.strokeStyle = '#ffffff';
    octx.globalAlpha = 0.86;
    octx.lineWidth = Math.max(1.3, stripeH * 0.26);
    octx.beginPath();
    octx.moveTo(-drawR * 1.05, sy - stripeH * 0.25);
    octx.quadraticCurveTo(0, sy - drawR * 0.13 - stripeH * 0.25, drawR * 1.05, sy - stripeH * 0.25);
    octx.stroke();
  }

  // 3. Re-apply spherical candy-shell gloss & soft bottom rim so stripes wrap naturally under the glaze
  octx.rotate(orientation === 'v' ? -Math.PI * 0.5 : 0);
  octx.globalAlpha = 1;
  const shellGloss = octx.createRadialGradient(
    -drawR * 0.34,
    -drawR * 0.36,
    drawR * 0.05,
    -drawR * 0.2,
    -drawR * 0.2,
    drawR * 0.85,
  );
  shellGloss.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
  shellGloss.addColorStop(0.45, 'rgba(255, 255, 255, 0.14)');
  shellGloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
  octx.fillStyle = shellGloss;
  octx.beginPath();
  octx.arc(0, 0, drawR * 1.15, 0, Math.PI * 2);
  octx.fill();

  octx.restore();

  candySpriteCache.set(key, off);
  return off;
}

function getEnhancedColorBombSprite(size: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const qSize = Math.max(32, Math.round(size / 4) * 4);
  const key = `colorbomb3d:${qSize}`;
  const existing = candySpriteCache.get(key);
  if (existing) return existing;

  if (candySpriteCache.size > 180) candySpriteCache.clear();

  const scale = 2;
  const dim = qSize;
  const off = document.createElement('canvas');
  off.width = dim * scale;
  off.height = dim * scale;
  const octx = off.getContext('2d');
  if (!octx) return null;

  const half = dim * 0.5;
  const r = dim * 0.41;

  octx.scale(scale, scale);
  octx.save();
  octx.translate(half, half);

  // 1. Subtle bumpy organic chocolate-truffle outer silhouette (12 gentle truffle lobes)
  octx.beginPath();
  const lobes = 12;
  for (let i = 0; i <= 72; i++) {
    const theta = (i / 72) * Math.PI * 2;
    const bump = 1 + Math.sin(theta * lobes) * 0.045;
    const px = Math.cos(theta) * r * bump;
    const py = Math.sin(theta) * r * bump;
    if (i === 0) octx.moveTo(px, py);
    else octx.lineTo(px, py);
  }
  octx.closePath();

  // Velvety 3D Belgian dark-chocolate truffle gradient
  const chocoGrad = octx.createRadialGradient(-r * 0.3, -r * 0.32, r * 0.08, 0, 0, r * 1.08);
  chocoGrad.addColorStop(0, '#7c3f1d');
  chocoGrad.addColorStop(0.35, '#4c200b');
  chocoGrad.addColorStop(0.78, '#290e04');
  chocoGrad.addColorStop(1, '#160602');
  octx.fillStyle = chocoGrad;
  octx.fill();

  // Rich cocoa rim + warm caramel bottom bounce light
  octx.strokeStyle = '#1b0903';
  octx.lineWidth = Math.max(1.8, dim * 0.032);
  octx.stroke();

  octx.save();
  octx.clip();
  const bounce = octx.createRadialGradient(r * 0.28, r * 0.42, 1, r * 0.2, r * 0.35, r * 0.85);
  bounce.addColorStop(0, 'rgba(251, 191, 36, 0.32)');
  bounce.addColorStop(0.6, 'rgba(217, 119, 6, 0.08)');
  bounce.addColorStop(1, 'rgba(217, 119, 6, 0)');
  octx.fillStyle = bounce;
  octx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);

  // Creamy spherical top-left chocolate gloss highlight
  const gloss = octx.createRadialGradient(-r * 0.32, -r * 0.36, 1, -r * 0.25, -r * 0.3, r * 0.62);
  gloss.addColorStop(0, 'rgba(255, 245, 232, 0.42)');
  gloss.addColorStop(0.55, 'rgba(255, 237, 213, 0.1)');
  gloss.addColorStop(1, 'rgba(255, 237, 213, 0)');
  octx.fillStyle = gloss;
  octx.beginPath();
  octx.ellipse(-r * 0.24, -r * 0.34, r * 0.48, r * 0.3, -0.45, 0, Math.PI * 2);
  octx.fill();
  octx.restore();

  // 2. 16 Glossy 3D Rainbow Nonpareil Candy Sprinkles studded across the truffle sphere
  const sprinkles: Array<{
    dx: number;
    dy: number;
    sr: number;
    main: string;
    light: string;
    dark: string;
  }> = [
    // Center crown sprinkles (largest, closest to viewer)
    { dx: 0.02, dy: -0.04, sr: 0.165, main: '#ff2e63', light: '#ffb3c6', dark: '#9f1239' },
    { dx: -0.34, dy: -0.22, sr: 0.15, main: '#facc15', light: '#fef9c3', dark: '#a16207' },
    { dx: 0.36, dy: -0.2, sr: 0.15, main: '#38bdf8', light: '#e0f2fe', dark: '#0369a1' },
    { dx: -0.28, dy: 0.28, sr: 0.15, main: '#34d399', light: '#d1fae5', dark: '#065f46' },
    { dx: 0.32, dy: 0.26, sr: 0.15, main: '#e879f9', light: '#fae8ff', dark: '#86198f' },
    { dx: 0.0, dy: -0.46, sr: 0.14, main: '#fb923c', light: '#ffedd5', dark: '#9a3412' },
    { dx: 0.02, dy: 0.48, sr: 0.14, main: '#38bdf8', light: '#e0f2fe', dark: '#0369a1' },
    { dx: -0.56, dy: 0.04, sr: 0.135, main: '#e879f9', light: '#fae8ff', dark: '#86198f' },
    { dx: 0.58, dy: 0.04, sr: 0.135, main: '#facc15', light: '#fef9c3', dark: '#a16207' },
    // Outer ring accent beads
    { dx: -0.58, dy: -0.44, sr: 0.12, main: '#34d399', light: '#d1fae5', dark: '#065f46' },
    { dx: 0.56, dy: -0.44, sr: 0.12, main: '#ff2e63', light: '#ffb3c6', dark: '#9f1239' },
    { dx: -0.56, dy: 0.48, sr: 0.12, main: '#fb923c', light: '#ffedd5', dark: '#9a3412' },
    { dx: 0.56, dy: 0.48, sr: 0.12, main: '#34d399', light: '#d1fae5', dark: '#065f46' },
    { dx: -0.22, dy: -0.7, sr: 0.11, main: '#ffffff', light: '#ffffff', dark: '#94a3b8' },
    { dx: 0.26, dy: -0.68, sr: 0.11, main: '#34d399', light: '#d1fae5', dark: '#065f46' },
    { dx: -0.26, dy: 0.68, sr: 0.11, main: '#facc15', light: '#fef9c3', dark: '#a16207' },
    { dx: 0.26, dy: 0.68, sr: 0.11, main: '#ff2e63', light: '#ffb3c6', dark: '#9f1239' },
  ];

  for (const sp of sprinkles) {
    const sx = sp.dx * r;
    const sy = sp.dy * r;
    const beadR = sp.sr * r;

    // Dark recessed seat shadow on the chocolate under each candy bead
    octx.fillStyle = 'rgba(12, 4, 1, 0.58)';
    octx.beginPath();
    octx.arc(sx + 0.6, sy + 1.1, beadR * 1.08, 0, Math.PI * 2);
    octx.fill();

    // Plump 3D candy bead sphere
    const bg = octx.createRadialGradient(
      sx - beadR * 0.32,
      sy - beadR * 0.34,
      beadR * 0.1,
      sx,
      sy,
      beadR,
    );
    bg.addColorStop(0, sp.light);
    bg.addColorStop(0.5, sp.main);
    bg.addColorStop(1, sp.dark);
    octx.fillStyle = bg;
    octx.beginPath();
    octx.arc(sx, sy, beadR, 0, Math.PI * 2);
    octx.fill();

    // Crisp micro specular glint on each sprinkle
    octx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    octx.beginPath();
    octx.arc(sx - beadR * 0.32, sy - beadR * 0.32, beadR * 0.3, 0, Math.PI * 2);
    octx.fill();
  }

  octx.restore();
  candySpriteCache.set(key, off);
  return off;
}

export const CANDY_ITEM_SCALE = 1.1979;
export const BOARD_TILE_OPACITY = 0.7;
export const BOARD_TILE_SCALE = 1.05;
export const OBSTACLE_SCALE = 1.03;
export const SHOW_OBSTACLE_CONNECTIONS = false;
export const SHOW_YELLOW_ITEM_BORDER = false;

const stripedShimmerSpriteCache = new Map<string, HTMLCanvasElement>();

function getStripedShimmerBandSprite(color: CandyColor, size: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const qSize = Math.max(24, Math.round(size / 4) * 4);
  const key = `${color}:${qSize}`;
  const cached = stripedShimmerSpriteCache.get(key);
  if (cached) return cached;
  const bandLen = qSize * 0.48;
  const bandH = qSize * 0.085;
  const w = Math.max(16, Math.ceil(bandLen * 2 + 4));
  const h = Math.max(8, Math.ceil(bandH * 2 + 4));
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return null;
  const pal = CANDY_PALETTE[color];
  const grad = octx.createLinearGradient(2, 0, w - 2, 0);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(0.32, hexWithAlpha(pal.light, 0.8));
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(0.68, hexWithAlpha(pal.light, 0.8));
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  octx.fillStyle = grad;
  octx.beginPath();
  octx.ellipse(w * 0.5, h * 0.5, bandLen, bandH, 0, 0, Math.PI * 2);
  octx.fill();
  if (stripedShimmerSpriteCache.size >= 36) stripedShimmerSpriteCache.clear();
  stripedShimmerSpriteCache.set(key, off);
  return off;
}

function drawSwimmingFishSprite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  imgDim: number,
  swimPhase: number,
  swimAmp: number,
  isFlying = false,
): void {
  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  if (sw <= 0 || sh <= 0 || swimAmp <= 0.001) {
    ctx.drawImage(img, -imgDim * 0.5, -imgDim * 0.5, imgDim, imgDim);
    return;
  }

  const slices = isFlying ? 8 : 4;
  const srcSliceW = sw / slices;
  const dstSliceW = imgDim / slices;
  // Slightly overlap adjacent slices (+0.6px) to avoid subpixel hairline seams while flexing
  for (let i = 0; i < slices; i++) {
    const xFrac = (i + 0.5) / slices; // 0 = caudal tail tip (left), 1 = nose (right)
    const tailWeight = Math.pow(1 - xFrac, 1.45);
    const wave = Math.sin(swimPhase - xFrac * 3.1) * swimAmp * tailWeight;
    const dx = -imgDim * 0.5 + i * dstSliceW;
    const dy = -imgDim * 0.5 + wave * imgDim;
    ctx.drawImage(
      img,
      i * srcSliceW,
      0,
      srcSliceW,
      sh,
      dx - 0.3,
      dy,
      dstSliceW + 0.6,
      imgDim,
    );
  }
}

function drawColorblindCandyEmblem(
  ctx: CanvasRenderingContext2D,
  color: CandyColor,
  radius: number,
): void {
  const r = Math.max(4.2, radius);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.lineWidth = Math.max(2.1, r * 0.34);

  if (color === 'blue') {
    // Bold high-contrast hollow ring
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.lineWidth = Math.max(3.6, r * 0.56);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = Math.max(1.9, r * 0.28);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  if (color === 'red') {
    // Crisp Diamond
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.86, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.86, 0);
    ctx.closePath();
  } else if (color === 'yellow') {
    // 4-Point Star
    const inner = r * 0.38;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 1.05 : inner;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
  } else if (color === 'green') {
    // Upward Equilateral Triangle
    ctx.moveTo(0, -r * 0.98);
    ctx.lineTo(r * 0.94, r * 0.78);
    ctx.lineTo(-r * 0.94, r * 0.78);
    ctx.closePath();
  } else if (color === 'purple') {
    // Bold Symmetrical Plus
    const arm = r * 0.92;
    const t = r * 0.34;
    ctx.moveTo(-t, -arm);
    ctx.lineTo(t, -arm);
    ctx.lineTo(t, -t);
    ctx.lineTo(arm, -t);
    ctx.lineTo(arm, t);
    ctx.lineTo(t, t);
    ctx.lineTo(t, arm);
    ctx.lineTo(-t, arm);
    ctx.lineTo(-t, t);
    ctx.lineTo(-arm, t);
    ctx.lineTo(-arm, -t);
    ctx.lineTo(-t, -t);
    ctx.closePath();
  } else {
    // Orange: Crisp Square
    const s = r * 0.76;
    ctx.rect(-s, -s, s * 2, s * 2);
  }
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

const SHATTER_PX = 128;
const shatterPictures = new Map<string, HTMLCanvasElement>();

/** The drawn stand-in is used until the real artwork has loaded, so the two are told apart. */
const shatterKey = ({ color, special }: ShatterKey) =>
  `${color}:${special}:${getLoadedSprite(getCandyIconPath(color, special)) ? 1 : 0}`;

/** A candy's picture filling a square tile, for breaking into wedges. */
function getShatterPicture(candy: ShatterKey): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const { color, special } = candy;
  const key = shatterKey(candy);
  const made = shatterPictures.get(key);
  if (made) return made;
  const picture = document.createElement('canvas');
  picture.width = picture.height = SHATTER_PX;
  const c = picture.getContext('2d');
  if (!c) return null;
  drawGlossyCandy(c, SHATTER_PX / 2, SHATTER_PX / 2, SHATTER_PX, color, special, 0, 1, 1, 0, true);
  shatterPictures.set(key, picture);
  return picture;
}

export function drawGlossyCandy(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rawSize: number,
  color: CandyColor,
  special: CandyPiece['special'],
  time: number,
  scaleX = 1,
  scaleY = 1,
  rotation = 0,
  isFlying = false,
  swimTailPhase?: number,
  showColorblindSymbol = false,
): void {
  const size = special === 'drop-target' ? rawSize : rawSize * CANDY_ITEM_SCALE;
  const isStripedSpecial = special === 'striped-h' || special === 'striped-v';
  const enhancedStriped = isStripedSpecial
    ? getEnhancedStripedSprite(color, special === 'striped-h' ? 'h' : 'v', size)
    : null;
  const enhancedColorBomb =
    special === 'color-bomb' ? getEnhancedColorBombSprite(size) : null;
  const customImg =
    isStripedSpecial || enhancedStriped || enhancedColorBomb
      ? null
      : getLoadedSprite(getCandyIconPath(color, special));
  const drawShadow = shouldDrawCandyContactShadow(isFlying);
  const sprite =
    enhancedStriped || enhancedColorBomb || customImg
      ? null
      : getCandySprite(color, special, size, drawShadow);
  if (!enhancedStriped && !enhancedColorBomb && !customImg && !sprite) {
    renderCandyBaseToContext(ctx, cx, cy, size, color, special, drawShadow);
    return;
  }

  const pulse =
    special === 'wrapped'
      ? 1 + Math.sin(time * 7) * 0.055
      : special === 'color-bomb'
        ? 1 + Math.sin(time * 4.5 + cx * 0.02) * 0.038
        : special === 'mystery'
          ? 1 + Math.sin(time * 5.8 + (cx - cy) * 0.025) * 0.045
          : isStripedSpecial
            ? 1 + Math.sin(time * 5.2 + (cx + cy) * 0.02) * 0.025
            : 1;
  const fishSwim = special === 'fish' && !isFlying ? Math.sin(time * 4.55 + cx * 0.03) * 0.075 : 0;
  const fishFloatY = special === 'fish' && !isFlying ? Math.sin(time * 2.9 + cx * 0.04) * size * 0.03 : 0;
  const drawDim = size * 1.36;
  const imgDim =
    size *
    (special === 'color-bomb'
      ? 0.64
      : special === 'fish'
        ? 0.9
        : special === 'drop-target'
          ? 0.96
          : 0.88);

  ctx.save();
  ctx.translate(cx, cy);

  // Radiant orbiting energy & soft blurred fantasy halos for special candies
  if (special === 'mystery') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const shimmer = 0.28 + 0.16 * Math.sin(time * 6.2 + cx * 0.04);
    drawBlurredCircle(ctx, 0, 0, size * 0.52, '#38bdf8', shimmer * 0.85, '#fef08a', 0.3);
    drawBlurredRing(
      ctx,
      0,
      0,
      size * 0.36,
      Math.max(4.5, size * 0.09),
      '#c084fc',
      0.32 + 0.18 * Math.sin(time * 5.2),
    );

    for (let k = 0; k < 2; k++) {
      const a = time * 2.8 + k * Math.PI;
      ctx.save();
      ctx.translate(Math.cos(a) * size * 0.36, Math.sin(a) * size * 0.36);
      drawCachedFourPointStar(ctx, 2.8 + Math.sin(time * 7 + k) * 0.8, k === 0 ? '#fef08a' : '#7dd3fc');
      ctx.restore();
    }
    ctx.restore();
  }

  if (special === 'color-bomb' || special === 'wrapped') {
    const orbitR = size * (special === 'color-bomb' ? 0.32 : 0.44);
    const ang = time * (special === 'color-bomb' ? 3.4 : 2.3);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (special === 'color-bomb') {
      // Soft blurred rainbow halo corona + sleek rotating prismatic energy ribbons
      const breathe = 1 + Math.sin(time * 4.8 + cx * 0.02) * 0.07;
      drawBlurredCircle(ctx, 0, 0, size * 0.44 * breathe, '#ec4899', 0.34, '#fde047', 0.34);
      drawBlurredRing(
        ctx,
        0,
        0,
        size * 0.31 * breathe,
        Math.max(4.5, size * 0.085),
        '#38bdf8',
        0.44,
      );

      const prismHues = ['#ff2e63', '#facc15', '#34d399', '#38bdf8', '#e879f9'];
      ctx.lineCap = 'round';
      for (let seg = 0; seg < 5; seg++) {
        const sA = ang * 0.72 + (seg * Math.PI * 2) / 5;
        ctx.strokeStyle = prismHues[seg];
        ctx.globalAlpha = 0.76;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.31, sA, sA + 0.78);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.31, sA + 0.14, sA + 0.64);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else {
      const aura = computeWrappedCandyAuraState(time + (cx * 0.011 + cy * 0.007));
      drawBlurredCircle(ctx, 0, 0, size * 0.5, CANDY_PALETTE[color].glow, aura.glowAlpha * 0.95, '#fef08a', 0.3);

      if (SHOW_YELLOW_ITEM_BORDER) {
        // Luminous outer wrapper halo + crisp inner specular rim
        ctx.globalAlpha = aura.frameAlpha * 0.72;
        ctx.strokeStyle = CANDY_PALETTE[color].light;
        ctx.lineWidth = Math.max(2.6, size * 0.056);
        drawRoundedRect(ctx, -size * 0.455, -size * 0.455, size * 0.91, size * 0.91, size * 0.22);
        ctx.stroke();

        ctx.globalAlpha = aura.frameAlpha * 0.86;
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = Math.max(1.3, size * 0.025);
        drawRoundedRect(ctx, -size * 0.415, -size * 0.415, size * 0.83, size * 0.83, size * 0.19);
        ctx.stroke();

        // Four pulsing gold-white corner energy brackets signaling explosive 3x3 blast potential
        const bInset = size * aura.bracketInsetRatio;
        const bArm = size * aura.bracketArmRatio;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.8, size * 0.036);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = aura.bracketAlpha;
        for (const [sx, sy] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ] as const) {
          ctx.beginPath();
          ctx.moveTo(sx * (bInset - bArm), sy * bInset);
          ctx.lineTo(sx * bInset, sy * bInset);
          ctx.lineTo(sx * bInset, sy * (bInset - bArm));
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    const sparkCount = special === 'color-bomb' ? 4 : 2;
    const sparkColors = ['#fef08a', '#38bdf8', '#f472b6', '#34d399'];
    for (let k = 0; k < sparkCount; k++) {
      const a = -ang * 0.85 + (k * Math.PI * 2) / sparkCount;
      const sx = Math.cos(a) * orbitR;
      const sy = Math.sin(a) * orbitR;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(time * 4.5 + k);
      drawCachedFourPointStar(
        ctx,
        special === 'color-bomb' ? 5.6 : 4.4,
        special === 'color-bomb' ? sparkColors[k % sparkColors.length] : '#fef9c3',
      );
      drawCachedFourPointStar(ctx, special === 'color-bomb' ? 2.9 : 2.2, '#ffffff');
      ctx.restore();
    }
    ctx.restore();
  }

  if (special === 'color-bomb') {
    ctx.rotate(time * 0.45 + rotation);
  } else if (rotation !== 0 || fishSwim !== 0) {
    ctx.rotate(rotation + fishSwim);
  }

  if (special === 'drop-target') {
    const floatY = Math.sin(time * 4.2 + cx * 0.04) * 2.2;
    ctx.translate(0, floatY);
  }

  if (special === 'fish' && fishFloatY !== 0) {
    ctx.translate(0, fishFloatY);
  }

  ctx.scale(scaleX * pulse, scaleY * pulse);

  if (enhancedStriped || enhancedColorBomb || customImg) {
    // Soft grounded 3D contact shadow beneath resting board candy sprites (never on flying items)
    if (drawShadow) {
      const prevAlpha = ctx.globalAlpha;
      ctx.globalAlpha = prevAlpha * 0.38;
      drawSoftContactShadow(ctx, 0, imgDim * 0.38, imgDim * 0.36, imgDim * 0.11, '#1e1246');
      ctx.globalAlpha = prevAlpha;
    }
    if (special === 'fish' && customImg) {
      const wavePhase = swimTailPhase ?? time * 4.55 + cx * 0.03;
      const waveAmp = isFlying ? 0.12 : 0.055;
      drawSwimmingFishSprite(ctx, customImg, imgDim, wavePhase, waveAmp, isFlying);
    } else {
      ctx.drawImage(
        (enhancedStriped ?? enhancedColorBomb ?? customImg)!,
        -imgDim * 0.5,
        -imgDim * 0.5,
        imgDim,
        imgDim,
      );
    }

    // Live twinkling starlight glints across the Color Bomb's rainbow sprinkles
    if (special === 'color-bomb') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const twinkleSpots = [
        { x: -0.15, y: -0.1, phase: 0.0 },
        { x: 0.16, y: -0.09, phase: 2.1 },
        { x: -0.12, y: 0.14, phase: 4.2 },
      ];
      for (const sp of twinkleSpots) {
        const wave = Math.max(0, Math.sin(time * 5.6 + sp.phase + cx * 0.03));
        if (wave > 0.35) {
          const strength = (wave - 0.35) / 0.65;
          ctx.save();
          ctx.translate(sp.x * imgDim, sp.y * imgDim);
          ctx.rotate(time * 3 + sp.phase);
          ctx.globalAlpha = strength * 0.92;
          drawCachedFourPointStar(ctx, imgDim * 0.09 * (0.55 + 0.45 * strength), '#ffffff');
          ctx.restore();
        }
      }
      ctx.restore();
    }
  } else if (sprite) {
    ctx.drawImage(sprite, -drawDim * 0.5, -drawDim * 0.5, drawDim, drawDim);
  }

  // Subtle traveling star glints + shimmering axis energy ribbon on Striped candies (no directional arrows)
  if (isStripedSpecial) {
    const isH = special === 'striped-h';
    const phase = (time * 1.25 + (cx * 0.013 + cy * 0.017)) % 1;

    ctx.save();
    if (!isH) ctx.rotate(Math.PI * 0.5);

    ctx.globalCompositeOperation = 'lighter';
    const shimmerAlpha = 0.24 + 0.2 * Math.sin(time * 6.4 + cx * 0.03);
    const bandSprite = getStripedShimmerBandSprite(color, size);
    if (bandSprite) {
      const bandLen = size * 0.48;
      const bandH = size * 0.085;
      ctx.globalAlpha = Math.min(1, shimmerAlpha * 1.15);
      ctx.drawImage(bandSprite, -bandLen - 2, -bandH - 2, bandLen * 2 + 4, bandH * 2 + 4);
      ctx.globalAlpha = 1;
    }

    // Twin outward-sweeping crisp star glints along the blast axis
    const sweepDist = phase * size * 0.42;
    const glintFade = Math.sin(phase * Math.PI);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * sweepDist, 0);
      ctx.rotate(time * 4 + dir);
      ctx.globalAlpha = glintFade * 0.9;
      drawCachedFourPointStar(ctx, size * 0.095 * (0.65 + 0.35 * glintFade), '#ffffff');
      ctx.restore();
    }
    ctx.restore();
  }

  // Subtle traveling studio crystal glint wave across idle candies (disabled via SHOW_CANDY_IDLE_SPARKLES)
  if (SHOW_CANDY_IDLE_SPARKLES && !isFlying && special !== 'drop-target' && special !== 'color-bomb') {
    const spatialSeed = (cx + cy) / Math.max(24, size);
    const shimmer = computeCandyIdleShimmer(time, spatialSeed, special !== 'none');
    if (shimmer.glintAlpha > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = shimmer.glintAlpha;
      ctx.translate(shimmer.glintOffsetX * size, shimmer.glintOffsetY * size);
      drawCachedFourPointStar(ctx, size * 0.085 * shimmer.glintScale, '#ffffff');
      ctx.restore();
    }
  }

  // High-contrast geometric colorblind accessibility emblem on colored candies
  if (
    showColorblindSymbol &&
    special !== 'color-bomb' &&
    special !== 'drop-target' &&
    special !== 'mystery'
  ) {
    drawColorblindCandyEmblem(ctx, color, size * (special === 'none' ? 0.175 : 0.14));
  }

  ctx.restore();
}

const starStampCache = new Map<string, HTMLCanvasElement>();

function getCachedStarStamp(color: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = starStampCache.get(color);
  if (cached) return cached;
  const dim = 64;
  const half = dim / 2;
  const r = 28;
  const off = document.createElement('canvas');
  off.width = dim;
  off.height = dim;
  const octx = off.getContext('2d');
  if (!octx) return null;
  octx.translate(half, half);
  octx.fillStyle = color;
  octx.beginPath();
  octx.moveTo(0, -r);
  octx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  octx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  octx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  octx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  octx.closePath();
  octx.fill();
  if (starStampCache.size >= 64) {
    const oldest = starStampCache.keys().next().value;
    if (oldest) starStampCache.delete(oldest);
  }
  starStampCache.set(color, off);
  return off;
}

function drawCachedFourPointStar(
  ctx: CanvasRenderingContext2D,
  r: number,
  color: string,
): void {
  const stamp = getCachedStarStamp(color);
  if (stamp) {
    const size = r * (64 / 28);
    ctx.drawImage(stamp, -size * 0.5, -size * 0.5, size, size);
    return;
  }
  ctx.fillStyle = color;
  drawFourPointStar(ctx, r);
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.closePath();
  ctx.fill();
}

const IDENTITY_IDLE_WAVE = Object.freeze({ scaleX: 1, scaleY: 1, bobY: 0 });
const DARK_BOKEH_RGBS = ['56, 189, 248', '232, 121, 249', '250, 204, 21'] as const;
const LIGHT_BOKEH_RGBS = ['255, 255, 255', '254, 240, 138', '251, 207, 232'] as const;
const DARK_MOTE_COLORS = ['#67e8f9', '#f0abfc', '#fde047', '#ffffff'] as const;
const LIGHT_MOTE_COLORS = ['#ffffff', '#fef08a', '#fbcfe8', '#bae6fd'] as const;

const _textWidthCache = new Map<string, number>();
function getCachedTextWidth(ctx: CanvasRenderingContext2D, font: string, text: string): number {
  const key = `${font}|${text}`;
  const cached = _textWidthCache.get(key);
  if (cached !== undefined) return cached;
  ctx.font = font;
  const width = ctx.measureText(text).width;
  if (_textWidthCache.size >= 128) _textWidthCache.clear();
  _textWidthCache.set(key, width);
  return width;
}

type ActiveTilePulse = {
  scale: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  offsetX: number;
  offsetY: number;
  glowAlpha: number;
  shimmerProgress: number;
  elevationPx: number;
  color: string;
};

const _pulsedTileQueue: Array<{
  r: number;
  c: number;
  x: number;
  y: number;
  w: number;
  pulse: ActiveTilePulse;
}> = [];

const _obstacleShakeMap = new Map<number, ObstaclePreExplosionShake>();
const _wrappedShakeMap = new Map<number, WrappedPreExplosionShake>();
const _obstacleHitMap = new Map<
  number,
  { hit: ActiveObstacleHit; impact: ObstacleHitImpactState }
>();
const _tileScaleMap = new Map<number, ActiveTilePulse>();
const _exitColSet = new Set<number>();
const _dragonTopRowByCol = new Map<number, number>();

const _fishArcPtsScratch: Array<{ x: number; y: number }> = Array.from({ length: 24 }, () => ({ x: 0, y: 0 }));
const _flyerTrailPtsScratch: Array<{ x: number; y: number }> = Array.from({ length: 10 }, () => ({ x: 0, y: 0 }));
const _ufoWaypointsScratch: Array<{ x: number; y: number }> = [];
const _ribbonLeftX = new Float64Array(64);
const _ribbonLeftY = new Float64Array(64);
const _ribbonRightX = new Float64Array(64);
const _ribbonRightY = new Float64Array(64);

const popupPinwheelCache = new Map<string, HTMLCanvasElement>();
function getCachedPopupPinwheel(spokeCount: 8 | 12, isPastelCallout: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${spokeCount}:${isPastelCallout ? 'l' : 'd'}`;
  const existing = popupPinwheelCache.get(key);
  if (existing) return existing;
  const dim = 256;
  const half = dim * 0.5;
  const r = 122;
  const off = document.createElement('canvas');
  off.width = dim;
  off.height = dim;
  const octx = off.getContext('2d');
  if (!octx) return null;
  octx.translate(half, half);
  const rayGradEven = octx.createLinearGradient(0, 0, 0, -r);
  rayGradEven.addColorStop(0, isPastelCallout ? 'rgba(254, 240, 138, 0.48)' : 'rgba(0, 245, 255, 0.38)');
  rayGradEven.addColorStop(1, 'rgba(255, 255, 255, 0)');
  const rayGradOdd = octx.createLinearGradient(0, 0, 0, -r);
  rayGradOdd.addColorStop(0, isPastelCallout ? 'rgba(244, 114, 182, 0.42)' : 'rgba(255, 42, 157, 0.36)');
  rayGradOdd.addColorStop(1, 'rgba(255, 255, 255, 0)');
  for (let i = 0; i < spokeCount; i++) {
    octx.rotate((Math.PI * 2) / spokeCount);
    octx.fillStyle = i % 2 === 0 ? rayGradEven : rayGradOdd;
    octx.beginPath();
    octx.moveTo(0, 0);
    octx.lineTo(-r * 0.1, -r);
    octx.lineTo(r * 0.1, -r);
    octx.closePath();
    octx.fill();
  }
  popupPinwheelCache.set(key, off);
  return off;
}

interface CachedPopupSprite {
  canvas: HTMLCanvasElement;
  logicalW: number;
  logicalH: number;
  originX: number;
  originY: number;
  plaqueW: number;
  plaqueH: number;
  tailW: number;
}
const popupSpriteCache = new Map<string, CachedPopupSprite>();

function getCachedPopupSprite(params: {
  text: string;
  isCallout: boolean;
  tier: 'normal' | 'big' | 'mega';
  hasHalo: boolean;
  candyColor?: CandyColor;
  fontSize: number;
  cellSize: number;
  isPastelPopup: boolean;
}): CachedPopupSprite | null {
  if (typeof document === 'undefined') return null;
  const { text, isCallout, tier, hasHalo, candyColor, fontSize, cellSize, isPastelPopup } = params;
  const qCell = Math.round(cellSize);
  const key = `${isCallout ? 'c' : 's'}|${text}|${fontSize}|${isCallout ? qCell : 0}|${isPastelPopup ? 'l' : 'd'}|${tier}|${candyColor ?? ''}|${hasHalo ? 1 : 0}`;
  const existing = popupSpriteCache.get(key);
  if (existing) {
    // Refresh insertion order for lightweight LRU eviction
    popupSpriteCache.delete(key);
    popupSpriteCache.set(key, existing);
    return existing;
  }

  const probe = document.createElement('canvas');
  const pctx = probe.getContext('2d');
  if (!pctx) return null;

  const isMegaScore = !isCallout && tier === 'mega';
  const isBigScore = !isCallout && tier === 'big';

  let gradTop = '#ffffff';
  let gradMid = isPastelPopup ? '#fef9c3' : '#a5f3fc';
  let gradBot = isPastelPopup ? '#fbbf24' : '#00f5ff';
  let extrudeColor = isPastelPopup ? '#581238' : '#0c0626';
  let neonTubeColor = isPastelPopup ? '#fef08a' : '#00f5ff';
  let neonGlowRgba = isPastelPopup ? 'rgba(251, 191, 36, 0.56)' : 'rgba(0, 245, 255, 0.58)';

  if (isCallout) {
    gradTop = '#ffffff';
    gradMid = '#fef08a';
    gradBot = isPastelPopup ? '#fbbf24' : '#ff3b9a';
    extrudeColor = isPastelPopup ? '#6b0f3a' : '#14052c';
    neonTubeColor = isPastelPopup ? '#fef08a' : '#00f5ff';
    neonGlowRgba = isPastelPopup ? 'rgba(254, 240, 138, 0.62)' : 'rgba(255, 59, 154, 0.56)';
  } else if (isMegaScore) {
    gradTop = '#ffffff';
    gradMid = '#fef08a';
    gradBot = isPastelPopup ? '#fb7185' : '#ff2a9d';
    extrudeColor = isPastelPopup ? '#5b1037' : '#16042b';
    neonTubeColor = isPastelPopup ? '#fde047' : '#00f5ff';
    neonGlowRgba = isPastelPopup ? 'rgba(244, 63, 94, 0.55)' : 'rgba(255, 42, 157, 0.65)';
  } else if (isBigScore || hasHalo) {
    const pal = candyColor ? CANDY_PALETTE[candyColor] : null;
    gradTop = '#ffffff';
    gradMid = pal ? pal.light : '#fef08a';
    gradBot = pal ? pal.glow : '#f59e0b';
    extrudeColor = pal ? pal.dark : isPastelPopup ? '#5c183c' : '#170733';
    neonTubeColor = isPastelPopup ? '#fef08a' : pal ? pal.light : '#00f5ff';
    neonGlowRgba = pal
      ? `${pal.glow}99`
      : isPastelPopup
        ? 'rgba(251, 191, 36, 0.58)'
        : 'rgba(0, 245, 255, 0.62)';
  } else if (candyColor) {
    const pal = CANDY_PALETTE[candyColor];
    gradTop = '#ffffff';
    gradMid = pal.light;
    gradBot = pal.main;
    extrudeColor = pal.dark;
    neonTubeColor = isPastelPopup ? '#ffffff' : pal.light;
    neonGlowRgba = isPastelPopup ? `${pal.glow}8c` : `${pal.glow}aa`;
  }

  pctx.font = `700 ${fontSize}px "Fredoka", "Nunito", sans-serif`;
  const tw = pctx.measureText(text).width;
  const plaqueW = isCallout ? Math.max(qCell * 2.5, tw + qCell * 1.05) : 0;
  const plaqueH = isCallout ? fontSize * 1.54 : 0;
  const tailW = isCallout ? qCell * 0.44 : 0;

  const shadowRx = !isCallout ? Math.max(qCell * 0.68, fontSize * (text.length * 0.34 + 0.48)) : 0;
  const halfW = isCallout
    ? Math.ceil(plaqueW * 0.5 + tailW + 18)
    : Math.ceil(Math.max(tw * 0.5 + 26, shadowRx + 6));
  const halfH = isCallout
    ? Math.ceil(plaqueH * 0.5 + 18)
    : Math.ceil(fontSize * 0.95 + 14);
  const logicalW = halfW * 2;
  const logicalH = halfH * 2;
  const dpr = 2;

  const off = probe;
  off.width = logicalW * dpr;
  off.height = logicalH * dpr;
  const octx = off.getContext('2d');
  if (!octx) return null;

  octx.scale(dpr, dpr);
  octx.translate(halfW, halfH);
  octx.font = `700 ${fontSize}px "Fredoka", "Nunito", sans-serif`;
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.lineJoin = 'round';
  octx.lineCap = 'round';

  if (!isCallout) {
    const shadowGrad = octx.createRadialGradient(0, 2, 1, 0, 2, shadowRx);
    shadowGrad.addColorStop(0, isPastelPopup ? 'rgba(42, 8, 36, 0.58)' : 'rgba(6, 4, 22, 0.78)');
    shadowGrad.addColorStop(0.56, isPastelPopup ? 'rgba(64, 14, 50, 0.28)' : 'rgba(12, 8, 36, 0.4)');
    shadowGrad.addColorStop(1, 'rgba(10, 6, 26, 0)');
    octx.fillStyle = shadowGrad;
    octx.beginPath();
    octx.ellipse(0, 2, shadowRx, fontSize * 0.86, 0, 0, Math.PI * 2);
    octx.fill();
  } else {
    const pw = plaqueW;
    const ph = plaqueH;
    const pr = ph * 0.48;
    const tailDrop = 6;
    const isPastelCallout = isPastelPopup;

    const drawWing = (dir: -1 | 1) => {
      const innerX = dir * (pw * 0.5 - 10);
      const outerX = dir * (pw * 0.5 + tailW);
      const notchX = dir * (pw * 0.5 + tailW * 0.6);
      const topY = -ph * 0.35 + tailDrop;
      const botY = ph * 0.43 + tailDrop;
      const midY = (topY + botY) * 0.5;

      octx.save();
      octx.strokeStyle = isPastelCallout
        ? 'rgba(254, 240, 138, 0.52)'
        : dir === -1
          ? 'rgba(0, 245, 255, 0.48)'
          : 'rgba(255, 42, 157, 0.48)';
      octx.lineWidth = 7;
      octx.beginPath();
      octx.moveTo(innerX, topY);
      octx.lineTo(outerX, topY);
      octx.lineTo(notchX, midY);
      octx.lineTo(outerX, botY);
      octx.lineTo(innerX, botY);
      octx.closePath();
      octx.stroke();

      const wingGrad = octx.createLinearGradient(0, topY, 0, botY);
      if (isPastelCallout) {
        wingGrad.addColorStop(0, dir === -1 ? '#ec4899' : '#f59e0b');
        wingGrad.addColorStop(1, dir === -1 ? '#9f1239' : '#b45309');
      } else {
        wingGrad.addColorStop(0, '#2a0a4e');
        wingGrad.addColorStop(1, '#0d0626');
      }
      octx.fillStyle = wingGrad;
      octx.fill();

      octx.strokeStyle = isPastelCallout ? '#fef08a' : dir === -1 ? '#00f5ff' : '#ff3b9a';
      octx.lineWidth = 2.2;
      octx.stroke();

      octx.fillStyle = isPastelCallout ? 'rgba(136, 19, 55, 0.45)' : 'rgba(4, 2, 16, 0.65)';
      octx.beginPath();
      octx.moveTo(innerX, botY);
      octx.lineTo(dir * (pw * 0.5 - 2), ph * 0.42);
      octx.lineTo(innerX, ph * 0.42);
      octx.closePath();
      octx.fill();
      octx.restore();
    };
    drawWing(-1);
    drawWing(1);

    octx.save();
    octx.fillStyle = isPastelCallout ? 'rgba(88, 12, 48, 0.36)' : 'rgba(4, 3, 18, 0.64)';
    drawRoundedRect(octx, -pw * 0.5, -ph * 0.5 + 5, pw, ph, pr);
    octx.fill();

    const outerBloomGrad = octx.createLinearGradient(-pw * 0.5, 0, pw * 0.5, 0);
    if (isPastelCallout) {
      outerBloomGrad.addColorStop(0, 'rgba(251, 113, 133, 0.52)');
      outerBloomGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.65)');
      outerBloomGrad.addColorStop(1, 'rgba(168, 85, 247, 0.52)');
    } else {
      outerBloomGrad.addColorStop(0, 'rgba(0, 245, 255, 0.55)');
      outerBloomGrad.addColorStop(0.5, 'rgba(255, 42, 157, 0.55)');
      outerBloomGrad.addColorStop(1, 'rgba(0, 245, 255, 0.55)');
    }
    octx.strokeStyle = outerBloomGrad;
    octx.lineWidth = 11;
    drawRoundedRect(octx, -pw * 0.5, -ph * 0.5, pw, ph, pr);
    octx.stroke();
    octx.restore();

    const bodyGrad = octx.createLinearGradient(0, -ph * 0.5, 0, ph * 0.5);
    if (isPastelCallout) {
      bodyGrad.addColorStop(0, '#f43f5e');
      bodyGrad.addColorStop(0.48, '#db2777');
      bodyGrad.addColorStop(1, '#9d174d');
    } else {
      bodyGrad.addColorStop(0, '#130b36');
      bodyGrad.addColorStop(0.48, '#230a45');
      bodyGrad.addColorStop(1, '#090924');
    }
    octx.fillStyle = bodyGrad;
    drawRoundedRect(octx, -pw * 0.5, -ph * 0.5, pw, ph, pr);
    octx.fill();

    octx.save();
    drawRoundedRect(octx, -pw * 0.5 + 2.5, -ph * 0.5 + 2.5, pw - 5, ph - 5, Math.max(4, pr - 2.5));
    octx.clip();
    const topSheen = octx.createLinearGradient(0, -ph * 0.5, 0, 0);
    topSheen.addColorStop(0, isPastelCallout ? 'rgba(255, 255, 255, 0.42)' : 'rgba(103, 232, 249, 0.24)');
    topSheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    octx.fillStyle = topSheen;
    octx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph * 0.48);

    const botGlow = octx.createLinearGradient(0, ph * 0.1, 0, ph * 0.5);
    botGlow.addColorStop(0, 'rgba(255, 255, 255, 0)');
    botGlow.addColorStop(1, isPastelCallout ? 'rgba(254, 240, 138, 0.34)' : 'rgba(255, 42, 157, 0.28)');
    octx.fillStyle = botGlow;
    octx.fillRect(-pw * 0.5, 0, pw, ph * 0.5);
    octx.restore();

    const tubeGrad = octx.createLinearGradient(-pw * 0.5, -ph * 0.5, pw * 0.5, ph * 0.5);
    if (isPastelCallout) {
      tubeGrad.addColorStop(0, '#fef9c3');
      tubeGrad.addColorStop(0.35, '#fbbf24');
      tubeGrad.addColorStop(0.68, '#fef08a');
      tubeGrad.addColorStop(1, '#f59e0b');
    } else {
      tubeGrad.addColorStop(0, '#00f5ff');
      tubeGrad.addColorStop(0.35, '#ff3b9a');
      tubeGrad.addColorStop(0.68, '#fde047');
      tubeGrad.addColorStop(1, '#00f5ff');
    }
    octx.strokeStyle = tubeGrad;
    octx.lineWidth = 3.8;
    drawRoundedRect(octx, -pw * 0.5, -ph * 0.5, pw, ph, pr);
    octx.stroke();

    octx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    octx.lineWidth = 1.25;
    drawRoundedRect(octx, -pw * 0.5 + 1, -ph * 0.5 + 1, pw - 2, ph - 2, Math.max(4, pr - 1));
    octx.stroke();

    const studOffset = pw * 0.5 - ph * 0.42;
    for (const sDir of [-1, 1] as const) {
      octx.save();
      octx.translate(sDir * studOffset, 0);
      const studColor = isPastelCallout ? '#fef08a' : sDir === -1 ? '#00f5ff' : '#ff3b9a';
      drawBlurredCircle(octx, 0, 0, fontSize * 0.42, studColor, 0.85, '#ffffff', 0.35);
      octx.fillStyle = '#ffffff';
      drawFourPointStar(octx, Math.max(5.5, fontSize * 0.24));
      octx.restore();
    }
  }

  const depth = isCallout || isMegaScore ? 3.4 : 3.0;
  const outerNeonW = isCallout ? 10.5 : isMegaScore ? 9.6 : 8.6;
  const darkContourW = isCallout ? 5.6 : isMegaScore ? 6.6 : 6.0;

  octx.save();
  octx.strokeStyle = neonGlowRgba;
  octx.lineWidth = outerNeonW + 2.5;
  octx.strokeText(text, 0, 0);
  if (isCallout) {
    octx.strokeStyle = neonTubeColor;
    octx.lineWidth = outerNeonW - 1.5;
    octx.strokeText(text, 0, depth * 0.5);
    octx.strokeText(text, 0, 0);
  }
  octx.restore();

  octx.lineWidth = darkContourW + 1.6;
  octx.strokeStyle = extrudeColor;
  octx.strokeText(text, 0, depth);
  octx.fillStyle = extrudeColor;
  octx.fillText(text, 0, depth);
  octx.lineWidth = darkContourW;
  octx.strokeText(text, 0, 0);

  const faceGrad = octx.createLinearGradient(0, -fontSize * 0.55, 0, fontSize * 0.52);
  faceGrad.addColorStop(0, gradTop);
  faceGrad.addColorStop(0.42, gradMid);
  faceGrad.addColorStop(1, gradBot);
  octx.fillStyle = faceGrad;
  octx.fillText(text, 0, 0);

  octx.save();
  octx.beginPath();
  octx.rect(-fontSize * 8, -fontSize * 0.72, fontSize * 16, fontSize * 0.58);
  octx.clip();
  const glossGrad = octx.createLinearGradient(0, -fontSize * 0.56, 0, -fontSize * 0.04);
  glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.82)');
  glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0.04)');
  octx.fillStyle = glossGrad;
  octx.fillText(text, 0, -0.7);
  octx.restore();

  if (isMegaScore || isBigScore) {
    for (const sDir of [-1, 1] as const) {
      octx.save();
      octx.translate(sDir * (tw * 0.5 + 10), -fontSize * 0.14);
      octx.fillStyle = isPastelPopup
        ? sDir === -1
          ? '#fef08a'
          : '#fda4af'
        : sDir === -1
          ? '#00f5ff'
          : '#ff3b9a';
      drawFourPointStar(octx, isMegaScore ? 6.2 : 4.6);
      octx.fillStyle = '#ffffff';
      drawFourPointStar(octx, isMegaScore ? 3.2 : 2.3);
      octx.restore();
    }
  }

  const entry: CachedPopupSprite = {
    canvas: off,
    logicalW,
    logicalH,
    originX: halfW,
    originY: halfH,
    plaqueW,
    plaqueH,
    tailW,
  };
  if (popupSpriteCache.size >= 64) {
    const oldest = popupSpriteCache.keys().next().value;
    if (oldest) popupSpriteCache.delete(oldest);
  }
  popupSpriteCache.set(key, entry);
  return entry;
}

let cachedFeverCanvas: { key: string; canvas: HTMLCanvasElement } | null = null;
function getCachedFeverVignette(width: number, height: number, isDark: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  const key = `${w}x${h}:${isDark ? 'd' : 'l'}`;
  if (cachedFeverCanvas && cachedFeverCanvas.key === key) return cachedFeverCanvas.canvas;
  const off = cachedFeverCanvas?.canvas ?? document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return null;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxR = Math.hypot(cx, cy);
  const feverGlow = octx.createRadialGradient(cx, cy, maxR * 0.36, cx, cy, maxR);
  feverGlow.addColorStop(0, 'rgba(255, 255, 255, 0)');
  feverGlow.addColorStop(1, isDark ? 'rgba(232, 121, 249, 0.22)' : 'rgba(251, 146, 60, 0.18)');
  octx.fillStyle = feverGlow;
  octx.fillRect(0, 0, w, h);
  cachedFeverCanvas = { key, canvas: off };
  return off;
}

const portalBarSpriteCache = new Map<string, HTMLCanvasElement>();
function getCachedPortalBarSprite(tw: number, isDark: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const qW = Math.max(12, Math.round(tw));
  const key = `${qW}:${isDark ? 'd' : 'l'}`;
  const existing = portalBarSpriteCache.get(key);
  if (existing) return existing;
  const off = document.createElement('canvas');
  off.width = qW;
  off.height = 4;
  const octx = off.getContext('2d');
  if (!octx) return null;
  const grad = octx.createLinearGradient(1, 0, qW - 1, 0);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(0.5, isDark ? 'rgba(125, 211, 252, 0.58)' : 'rgba(255, 255, 255, 0.82)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  octx.strokeStyle = grad;
  octx.lineWidth = 2;
  octx.lineCap = 'round';
  octx.beginPath();
  octx.moveTo(1, 2);
  octx.lineTo(qW - 1, 2);
  octx.stroke();
  if (portalBarSpriteCache.size >= 16) portalBarSpriteCache.clear();
  portalBarSpriteCache.set(key, off);
  return off;
}

const fallWakeSpriteCache = new Map<CandyColor, HTMLCanvasElement>();
function getCachedFallWakeSprite(color: CandyColor): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const existing = fallWakeSpriteCache.get(color);
  if (existing) return existing;
  const w = 32;
  const h = 64;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return null;
  const pal = CANDY_PALETTE[color];
  const wakeGrad = octx.createLinearGradient(0, 0, 0, h);
  wakeGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  wakeGrad.addColorStop(0.55, hexWithAlpha(pal.light, 0.55));
  wakeGrad.addColorStop(1, 'rgba(255, 255, 255, 0.72)');
  octx.fillStyle = wakeGrad;
  const cx = w * 0.5;
  const sw = w * 0.44;
  octx.beginPath();
  octx.moveTo(cx - sw * 0.18, 0);
  octx.quadraticCurveTo(cx - sw, h * 0.75, cx - sw * 0.78, h);
  octx.lineTo(cx + sw * 0.78, h);
  octx.quadraticCurveTo(cx + sw, h * 0.75, cx + sw * 0.18, 0);
  octx.closePath();
  octx.fill();
  fallWakeSpriteCache.set(color, off);
  return off;
}

let cachedWarnVignette: { key: string; canvas: HTMLCanvasElement } | null = null;
function getCachedWarnVignette(width: number, height: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  const key = `${w}x${h}`;
  if (cachedWarnVignette && cachedWarnVignette.key === key) return cachedWarnVignette.canvas;
  const off = cachedWarnVignette?.canvas ?? document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return null;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const innerR = Math.min(w, h) * 0.42;
  const outerR = Math.hypot(w, h) * 0.56;
  const vig = octx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  vig.addColorStop(0, 'rgba(244, 63, 94, 0)');
  vig.addColorStop(0.68, 'rgba(244, 63, 94, 0.38)');
  vig.addColorStop(1, 'rgba(225, 29, 72, 1)');
  octx.fillStyle = vig;
  octx.fillRect(0, 0, w, h);
  cachedWarnVignette = { key, canvas: off };
  return off;
}

interface CachedTutorialFormationEntry {
  sig: string;
  focusKeys: Array<{ key: string; row: number; col: number; isPrimary: boolean; isFrom: boolean; isTo: boolean }>;
  focusMask: Set<number>;
  formation: ReturnType<typeof computePracticeFormationEdges>;
}
let cachedTutorialFormation: CachedTutorialFormationEntry | null = null;

function getCachedTutorialFormation(
  tutorialHighlight: TutorialBoardHighlight,
): CachedTutorialFormationEntry {
  const from = tutorialHighlight.swapFrom ?? null;
  const to = tutorialHighlight.swapTo ?? null;
  let sig = `${from ? `${from.row},${from.col}` : ''}|${to ? `${to.row},${to.col}` : ''}|`;
  for (let i = 0; i < tutorialHighlight.focusCells.length; i++) {
    const p = tutorialHighlight.focusCells[i];
    sig += `${p.row},${p.col};`;
  }
  if (cachedTutorialFormation && cachedTutorialFormation.sig === sig) {
    return cachedTutorialFormation;
  }
  const hasSwap = Boolean(from && to);
  const fromKey = from ? `${from.row},${from.col}` : null;
  const toKey = to ? `${to.row},${to.col}` : null;
  const seen = new Set<string>();
  const focusMask = new Set<number>();
  const focusKeys: CachedTutorialFormationEntry['focusKeys'] = [];
  const pushCell = (row: number, col: number) => {
    const key = `${row},${col}`;
    if (seen.has(key)) return;
    seen.add(key);
    focusMask.add((row << 5) | col);
    const isFrom = key === fromKey;
    const isTo = key === toKey;
    focusKeys.push({
      key,
      row,
      col,
      isFrom,
      isTo,
      isPrimary: !hasSwap || isFrom || isTo,
    });
  };
  for (let i = 0; i < tutorialHighlight.focusCells.length; i++) {
    const p = tutorialHighlight.focusCells[i];
    pushCell(p.row, p.col);
  }
  if (from) pushCell(from.row, from.col);
  if (to) pushCell(to.row, to.col);

  cachedTutorialFormation = {
    sig,
    focusKeys,
    focusMask,
    formation: computePracticeFormationEdges(tutorialHighlight.focusCells, from, to),
  };
  return cachedTutorialFormation;
}

/** Reused every frame. */
const boardLights: BoardLight[] = [];

export function renderGameFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  grid: GridCell[][],
  metrics: BoardMetrics,
  theme: WorldTheme,
  vfx: GameVfxState,
  selected: GridPos | null,
  hovered: GridPos | null,
  hint: { from: GridPos; to: GridPos } | null,
  armedBooster: BoosterId | null,
  cursor: GridPos | null,
  visualTheme: VisualThemeId = 'classic',
  hasDropObjective = false,
  lowMoves = false,
  _dispensers?: LevelDispenser[],
  exitCols?: number[],
  dragTarget: GridPos | null = null,
  bufferedSwap: { from: GridPos; to: GridPos } | null = null,
  tutorialHighlight: TutorialBoardHighlight | null = null,
  obstacleShake: ObstacleShakeOverlay | null = null,
  lowMovesCount?: number,
  motion?: {
    fallVelocities: ReadonlyMap<number, number>;
    slideVelocities: ReadonlyMap<number, number>;
    shuffleGlides?: ReadonlyMap<number, ShuffleGlide>;
    entryDelays?: ReadonlyMap<number, number>;
    swapPair?: { a: GridPos; b: GridPos; progress: number } | null;
    phase?: string;
  },
  moveGuide: MoveGuide | null = null,
  targetGuide: TargetGuide | null = null,
  portals?: LevelPortal[],
  modeAura?: 'boss-warn' | 'boss-enraged' | 'duel-bot' | 'zen',
): void {
  void _dispensers;
  const vTheme = getVisualTheme(visualTheme);

  // 1. World Backdrop (opaque cached blit overwrites viewport; headless fallback clears)
  drawWorldBackdrop(ctx, width, height, theme, vfx, visualTheme);

  // 1b. Ambient Floating Bokeh Orbs & Starlight Motes (zero-GC deterministic sky depth)
  if (vfx.ambientEffectsEnabled && !vfx.simplifiedParticles) {
    ctx.save();
    const ambientFactor =
      vfx.particleLevel === 'full'
        ? AMBIENT_BACKDROP_MULTIPLIER
        : vfx.particleLevel === 'reduced'
          ? 2
          : 1;
    const bokehRgbs = vTheme.isDark ? DARK_BOKEH_RGBS : LIGHT_BOKEH_RGBS;
    const bokehBaseAlpha = vTheme.isDark ? 0.14 : 0.22;
    const bokehCount = computeScaledEffectCount(8 * ambientFactor);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < bokehCount; i++) {
      const seed = i * 97.31 + 23.7;
      const speed = 5.5 + (i % 4) * 2.4;
      const by = height - ((vfx.time * speed + seed * 12.1) % (height + 120)) + 60;
      const baseX = ((seed * 29.3) % 100) / 100;
      const sway = Math.sin(vfx.time * (0.42 + (i % 3) * 0.15) + seed) * 26;
      const bx = baseX * width + sway;
      const br = (22 + (i % 4) * 14) * PARTICLE_SIZE_MULTIPLIER;
      const breath = 0.65 + 0.35 * Math.sin(vfx.time * 1.1 + seed);
      const stamp = getBokehGlowStamp(bokehRgbs[i % bokehRgbs.length]);
      if (stamp) {
        ctx.globalAlpha = bokehBaseAlpha * breath;
        ctx.drawImage(stamp, bx - br, by - br, br * 2, br * 2);
      }
    }
    ctx.globalCompositeOperation = 'source-over';

    const moteColors = vTheme.isDark ? DARK_MOTE_COLORS : LIGHT_MOTE_COLORS;
    const moteMaxAlpha = vTheme.isDark ? 0.74 : 0.8;
    const moteCount = computeScaledEffectCount(
      vfx.particleLevel === 'full' ? 22 : vfx.particleLevel === 'reduced' ? 14 : 8,
    );
    const stageEnergyBoost = Math.max(vfx.cascadeEnergy * 0.85, vfx.feverIntensity * 0.75);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < moteCount; i++) {
      const mote = computeAmbientStageMote(
        vfx.time,
        i,
        moteCount,
        width,
        height,
        stageEnergyBoost,
      );
      const moteR = mote.radius * PARTICLE_SIZE_MULTIPLIER;
      const col = moteColors[mote.colorIndex % moteColors.length];
      const alpha = mote.alpha * moteMaxAlpha;
      const spin = vfx.time * 0.85 + i * 1.13;
      ctx.globalAlpha = alpha * 0.5;
      drawSkyGlow(ctx, mote.x, mote.y, moteR * 4.2, col);
      ctx.globalAlpha = alpha;
      if (i % 3 === 0) {
        ctx.save();
        ctx.translate(mote.x, mote.y);
        ctx.rotate(spin);
        drawSkyCrystal(ctx, moteR * 0.95, col);
        ctx.restore();
      } else {
        drawSkyStar(ctx, mote.x, mote.y, moteR * (1.6 + mote.twinkle * 0.7), spin, col);
      }
    }

    // Soft atmospheric backdrop energy glow swelling gently on 2x+ cascades and Fever mode
    if (!vfx.reducedMotion) {
      const approxCascade = vfx.cascadeEnergy > 0.08 ? 2 + vfx.cascadeEnergy * 3 : 0;
      const atmo = computeCascadeAtmosphereEnergy(approxCascade, vfx.feverIntensity > 0.2, vfx.time);
      if (atmo.haloAlpha > 0.01) {
        const cxAtmo = width * 0.5;
        const cyAtmo = height * 0.52;
        const radAtmo = Math.max(width, height) * 0.44 * atmo.pulseScale;
        const haloColor = vfx.feverIntensity > 0.2 ? '#f472b6' : vfx.cascadeColor || '#fde047';
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = atmo.haloAlpha * (vTheme.isDark ? 0.95 : 0.72);
        drawSkyGlow(ctx, cxAtmo, cyAtmo, radAtmo, haloColor);
      }
    }
    ctx.restore();
  }

  // 1c. Escalating Atmospheric Low-Moves Peripheral Heartbeat Vignette (never obscures the board)
  if (lowMoves) {
    const urgency = computeLowMovesUrgency(
      typeof lowMovesCount === 'number' ? lowMovesCount : 3,
      vfx.time,
    );
    const edgeAlpha = urgency.active ? urgency.alpha : 0.14 + 0.1 * (0.5 + 0.5 * Math.sin(vfx.time * 5.2));
    const warnSprite = getCachedWarnVignette(width, height);
    if (warnSprite) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, edgeAlpha));
      ctx.drawImage(warnSprite, 0, 0, width, height);
      ctx.restore();
    }
  }

  // Smooth harmonic camera trauma shake + directional recoil impulse & subtle center micro-tilt
  const cameraMotion = vfx.screenShakeEnabled && !vfx.reducedMotion;
  const camImpulse = computeCameraImpulse(
    vfx.trauma,
    vfx.time,
    vfx.kickX,
    vfx.kickY,
    cameraMotion,
  );

  const cascadeBreath = computeCascadeBreathZoom(
    vfx.cascadeEnergy > 0.08 ? 2 + vfx.cascadeEnergy * 3 : 0,
    vfx.feverIntensity,
    vfx.time,
  );
  const effectiveZoom = cameraMotion ? vfx.camZoom * cascadeBreath.scale : 1;
  const hasZoom = cameraMotion && Math.abs(effectiveZoom - 1) > 0.0003;
  ctx.save();
  if (Math.abs(camImpulse.tiltRad) > 0.0002 || hasZoom) {
    const pivotX = width * 0.5;
    const pivotY = height * 0.5;
    ctx.translate(pivotX + camImpulse.offsetX, pivotY + camImpulse.offsetY);
    if (Math.abs(camImpulse.tiltRad) > 0.0002) {
      ctx.rotate(camImpulse.tiltRad);
    }
    if (hasZoom) {
      ctx.scale(effectiveZoom, effectiveZoom);
    }
    ctx.translate(-pivotX, -pivotY);
  } else if (Math.abs(camImpulse.offsetX) > 0.05 || Math.abs(camImpulse.offsetY) > 0.05) {
    ctx.translate(camImpulse.offsetX, camImpulse.offsetY);
  }

  const { originX, originY, cellSize } = metrics;
  const pad = Math.max(2, Math.floor(cellSize * 0.04));
  const boardStaticCache = ensureStaticBoardLayers(grid, cellSize, visualTheme, vTheme, theme);
  const topActiveRows = boardStaticCache ? boardStaticCache.topActiveRows : computeTopActiveRows(grid);



  // Build quick lookup for obstacles trembling before or immediately around active explosions
  _obstacleShakeMap.clear();
  const obstacleShakeMap = _obstacleShakeMap;
  const mergeObstacleShake = (key: number, nextShake: ObstaclePreExplosionShake) => {
    const prev = obstacleShakeMap.get(key);
    if (!prev) {
      obstacleShakeMap.set(key, nextShake);
      return;
    }
    if (Math.hypot(nextShake.dx, nextShake.dy) >= Math.hypot(prev.dx, prev.dy)) {
      obstacleShakeMap.set(key, {
        ...nextShake,
        pulseAlpha: Math.max(prev.pulseAlpha, nextShake.pulseAlpha),
      });
    } else if (nextShake.pulseAlpha > prev.pulseAlpha) {
      obstacleShakeMap.set(key, { ...prev, pulseAlpha: nextShake.pulseAlpha });
    }
  };

  if (obstacleShake && obstacleShake.targets.length > 0 && obstacleShake.progress > 0.001) {
    for (let i = 0; i < obstacleShake.targets.length; i++) {
      const t = obstacleShake.targets[i];
      mergeObstacleShake(
        t.row * 32 + t.col,
        computeObstaclePreExplosionShake(
          vfx.time,
          t.row,
          t.col,
          obstacleShake.progress,
          cellSize,
        ),
      );
    }
  }

  // Build quick lookup for wrapped candies trembling right before detonation
  _wrappedShakeMap.clear();
  const wrappedShakeMap = _wrappedShakeMap;
  if (obstacleShake && obstacleShake.progress > 0.001) {
    const addWrappedCandidates = (list?: GridPos[]) => {
      if (!list) return;
      for (let i = 0; i < list.length; i++) {
        const pos = list[i];
        const wCell = grid[pos.row]?.[pos.col];
        if (!wCell || !wCell.active || wCell.candy?.special !== 'wrapped') continue;
        const key = pos.row * 32 + pos.col;
        if (wrappedShakeMap.has(key)) continue;
        wrappedShakeMap.set(
          key,
          computeWrappedPreExplosionShake(
            vfx.time,
            pos.row,
            pos.col,
            obstacleShake.progress,
            cellSize,
          ),
        );
      }
    };
    addWrappedCandidates(obstacleShake.wrappedTargets);
    addWrappedCandidates(obstacleShake.blastCenters);
  }

  if (vfx.explosionShockZones.length > 0 && grid.length > 0) {
    const rowCount = grid.length;
    const colCount = grid[0]?.length ?? 0;
    for (let zi = 0; zi < vfx.explosionShockZones.length; zi++) {
      const zone = vfx.explosionShockZones[zi];
      const progress = Math.min(1, zone.elapsed / Math.max(0.01, zone.duration));
      if (progress <= 0.001 || progress >= 0.999) continue;
      const rMin = Math.max(0, zone.row - zone.reachCells);
      const rMax = Math.min(rowCount - 1, zone.row + zone.reachCells);
      const cMin = Math.max(0, zone.col - zone.reachCells);
      const cMax = Math.min(colCount - 1, zone.col + zone.reachCells);
      for (let r = rMin; r <= rMax; r++) {
        for (let c = cMin; c <= cMax; c++) {
          const cell = grid[r]?.[c];
          if (!cell || !cell.active || !hasCellObstacle(cell.obstacle)) continue;
          const dist = Math.hypot(r - zone.row, c - zone.col);
          mergeObstacleShake(
            r * 32 + c,
            computeObstacleExplosionShockShake(vfx.time, r, c, progress, cellSize, dist),
          );
        }
      }
    }
  }
  const hasObstacleShake = obstacleShakeMap.size > 0;
  _obstacleHitMap.clear();
  const obstacleHitMap = _obstacleHitMap;
  if (vfx.obstacleHits.length > 0) {
    for (let i = 0; i < vfx.obstacleHits.length; i++) {
      const hit = vfx.obstacleHits[i];
      if (hit.life < 0) continue;
      const impact = computeObstacleHitImpact(
        hit.life,
        hit.maxLife,
        hit.seed,
        hit.remainingLayers === 0,
      );
      if (impact.active) {
        obstacleHitMap.set(hit.row * 32 + hit.col, { hit, impact });
      }
    }
  }
  const hasObstacleHits = obstacleHitMap.size > 0;

  // 2. Grounded Shaped-Board Cast Shadow + Sculpted Outer Rim + 0.7-Opacity Faceted Crystal Tiles
  const showFeverAura = vfx.feverIntensity > 0.25;
  const feverAlpha = showFeverAura
    ? (0.28 + 0.18 * Math.sin(vfx.time * 6.5)) * vfx.feverIntensity
    : 0;
  const lowMovesAlpha = lowMoves ? 0.26 + 0.22 * (0.5 + 0.5 * Math.sin(vfx.time * 5.2)) : 0;
  const isCellActive = (rr: number, cc: number) =>
    rr >= 0 && rr < grid.length && cc >= 0 && cc < grid[rr].length && grid[rr][cc].active;

  // 2a-shadow. Soft grounded ambient shadow silhouette so shaped boards float cleanly above the backdrop
  if (boardStaticCache) {
    ctx.drawImage(
      boardStaticCache.shadowCanvas,
      originX - boardStaticCache.pad,
      originY - boardStaticCache.pad,
      boardStaticCache.logicalW,
      boardStaticCache.logicalH,
    );
  } else {
    ctx.save();
    const shadowOffsetY = Math.max(4, Math.round(cellSize * 0.11));
    ctx.fillStyle = vTheme.isDark ? 'rgba(2, 6, 23, 0.22)' : 'rgba(58, 16, 62, 0.12)';
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (!grid[r][c].active) continue;
        const sx = originX + c * cellSize - 1;
        const sy = originY + r * cellSize + shadowOffsetY;
        drawRoundedRect(ctx, sx, sy, cellSize + 2, cellSize + 1, 10);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  const cachedEdges = boardStaticCache?.perimeterEdges;
  const boardOutline = boardStaticCache?.outline ?? buildBoardOutline(grid, cellSize);
  const tracePerimeter = (outset: number) =>
    traceCellOutline(ctx, boardOutline, originX, originY, outset, BOARD_OUTLINE_RADIUS);

  if (showFeverAura || lowMoves || modeAura || vTheme.boardOuterGlow) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // The pre-rendered frame is always there; fever, low moves and mode auras glow on top of it
    if (boardStaticCache?.bezelCanvas) {
      ctx.drawImage(
        boardStaticCache.bezelCanvas,
        originX - boardStaticCache.pad,
        originY - boardStaticCache.pad,
        boardStaticCache.logicalW,
        boardStaticCache.logicalH,
      );
    }
    if (showFeverAura || lowMoves || modeAura || !boardStaticCache?.bezelCanvas) {
      let bezelAlpha = 1;
      if (showFeverAura) {
        if (vfx.feverIntensity >= 0.99) {
          const prismHue = (vfx.time * 120) % 360;
          const prismGrad = ctx.createLinearGradient(
            originX,
            originY,
            originX + grid[0].length * cellSize,
            originY + grid.length * cellSize,
          );
          prismGrad.addColorStop(0, `hsla(${prismHue.toFixed(0)}, 95%, 64%, ${Math.min(0.95, feverAlpha * 1.35).toFixed(2)})`);
          prismGrad.addColorStop(0.5, `hsla(${((prismHue + 120) % 360).toFixed(0)}, 95%, 66%, ${Math.min(0.95, feverAlpha * 1.35).toFixed(2)})`);
          prismGrad.addColorStop(1, `hsla(${((prismHue + 240) % 360).toFixed(0)}, 95%, 64%, ${Math.min(0.95, feverAlpha * 1.35).toFixed(2)})`);
          ctx.strokeStyle = prismGrad;
          ctx.lineWidth = 5.5;
        } else {
          ctx.strokeStyle = 'rgb(251, 191, 36)';
          ctx.lineWidth = 4.8;
          bezelAlpha = feverAlpha;
        }
      } else if (modeAura === 'boss-enraged') {
        const pulse = 0.52 + 0.44 * (0.5 + 0.5 * Math.sin(vfx.time * 6.4));
        const rageGrad = ctx.createLinearGradient(
          originX,
          originY,
          originX + grid[0].length * cellSize,
          originY + grid.length * cellSize,
        );
        rageGrad.addColorStop(0, 'rgb(244, 63, 94)');
        rageGrad.addColorStop(0.5, 'rgb(192, 38, 211)');
        rageGrad.addColorStop(1, 'rgb(251, 146, 60)');
        ctx.strokeStyle = rageGrad;
        ctx.lineWidth = 5.0;
        bezelAlpha = pulse;
      } else if (modeAura === 'boss-warn') {
        const pulse = 0.36 + 0.34 * (0.5 + 0.5 * Math.sin(vfx.time * 5.0));
        ctx.strokeStyle = 'rgb(251, 191, 36)';
        ctx.lineWidth = 4.2;
        bezelAlpha = pulse;
      } else if (modeAura === 'duel-bot') {
        const pulse = 0.42 + 0.36 * (0.5 + 0.5 * Math.sin(vfx.time * 5.6));
        ctx.strokeStyle = 'rgb(251, 113, 133)';
        ctx.lineWidth = 4.4;
        bezelAlpha = pulse;
      } else if (lowMoves) {
        ctx.strokeStyle = 'rgb(251, 113, 133)';
        ctx.lineWidth = 4.2;
        bezelAlpha = lowMovesAlpha;
      } else if (modeAura === 'zen') {
        const calm = 0.32 + 0.16 * (0.5 + 0.5 * Math.sin(vfx.time * 1.9));
        ctx.strokeStyle = 'rgb(52, 211, 153)';
        ctx.lineWidth = 3.6;
        bezelAlpha = calm;
      } else if (vTheme.boardOuterGlow) {
        if (visualTheme === 'classic') {
          const worldRimGrad = ctx.createLinearGradient(
            originX,
            originY,
            originX + grid[0].length * cellSize,
            originY + grid.length * cellSize,
          );
          if (theme === 'lotus-honey') {
            worldRimGrad.addColorStop(0, 'rgba(249, 168, 212, 0.92)');
            worldRimGrad.addColorStop(0.35, 'rgba(253, 224, 71, 0.92)');
            worldRimGrad.addColorStop(0.7, 'rgba(251, 146, 60, 0.9)');
            worldRimGrad.addColorStop(1, 'rgba(244, 114, 182, 0.94)');
          } else if (theme === 'frost-berry') {
            worldRimGrad.addColorStop(0, 'rgba(165, 243, 252, 0.92)');
            worldRimGrad.addColorStop(0.35, 'rgba(125, 211, 252, 0.92)');
            worldRimGrad.addColorStop(0.7, 'rgba(196, 181, 253, 0.92)');
            worldRimGrad.addColorStop(1, 'rgba(110, 231, 183, 0.92)');
          } else {
            worldRimGrad.addColorStop(0, 'rgba(253, 230, 138, 0.94)');
            worldRimGrad.addColorStop(0.35, 'rgba(251, 146, 60, 0.9)');
            worldRimGrad.addColorStop(0.7, 'rgba(249, 168, 212, 0.9)');
            worldRimGrad.addColorStop(1, 'rgba(253, 224, 71, 0.94)');
          }
          ctx.strokeStyle = worldRimGrad;
          ctx.lineWidth = 3.8;
        } else {
          ctx.strokeStyle = vTheme.boardOuterGlow;
          ctx.lineWidth = 3.2;
        }
      }

      // Radiant golden outer pulse when Fever Overdrive Blast is fully charged at 100%
      if (SHOW_BOARD_BORDER_EFFECTS && showFeverAura && vfx.feverIntensity >= 0.99) {
        const readyPulse = 0.55 + 0.45 * Math.sin(vfx.time * 7.2);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.24 + readyPulse * 0.28;
        ctx.strokeStyle = 'rgb(253, 224, 71)';
        ctx.lineWidth = 8.5 + readyPulse * 2.5;
        tracePerimeter(2.8);
        ctx.stroke();
        ctx.restore();
      } else if (SHOW_BOARD_BORDER_EFFECTS && modeAura === 'boss-enraged') {
        const rageHalo = 0.5 + 0.5 * Math.sin(vfx.time * 6.4);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.18 + rageHalo * 0.22;
        ctx.strokeStyle = 'rgb(244, 63, 94)';
        ctx.lineWidth = 7.5 + rageHalo * 2.2;
        tracePerimeter(2.6);
        ctx.stroke();
        ctx.restore();
      }

      // Primary crisp perimeter bezel
      ctx.globalAlpha = bezelAlpha;
      tracePerimeter(BOARD_RIM_OUTSET);
      ctx.stroke();

      // Fine inner crystal edge highlight
      ctx.globalAlpha = 1;
      ctx.strokeStyle = vTheme.isDark ? 'rgba(255, 255, 255, 0.32)' : 'rgba(255, 255, 255, 0.58)';
      ctx.lineWidth = 1.1;
      tracePerimeter(0.3);
      ctx.stroke();
    }

    // Prismatic cascade energy surge illuminating the board bezel during 2x+ chain reactions
    if (SHOW_BOARD_BORDER_EFFECTS) {
      const cascadeSurge = computeCascadeSurgeState(vfx.cascadeEnergy, vfx.time);
      if (cascadeSurge.active) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const cGrad = ctx.createLinearGradient(
          originX,
          originY,
          originX + grid[0].length * cellSize,
          originY + grid.length * cellSize,
        );
        cGrad.addColorStop(0, hexWithAlpha(vfx.cascadeColor, cascadeSurge.glowAlpha));
        cGrad.addColorStop(
          Math.max(0.12, Math.min(0.88, cascadeSurge.shimmerPhase)),
          hexWithAlpha('#ffffff', cascadeSurge.glowAlpha * 0.92),
        );
        cGrad.addColorStop(1, hexWithAlpha('#fde047', cascadeSurge.glowAlpha * 0.85));
        ctx.strokeStyle = cGrad;
        ctx.lineWidth = cascadeSurge.strokeWidth;
        tracePerimeter(2.2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Orbiting prismatic rim conduit comets + pulsing corner jewel glints (disabled via SHOW_BOARD_RIM_CONDUIT)
    if (SHOW_BOARD_RIM_CONDUIT) {
      const rimConduit = computeBoardRimConduitState(
        vfx.time,
        vfx.cascadeEnergy,
        vfx.feverIntensity,
      );
      if (rimConduit.active && grid.length > 0 && (grid[0]?.length ?? 0) > 0) {
      const rx = originX - 2;
      const ry = originY - 2;
      const rw = grid[0].length * cellSize + 4;
      const rh = grid.length * cellSize + 4;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const drawComet = (headPhase: number, headColor: string, tailColor: string) => {
        const segments = 9;
        for (let sIdx = 1; sIdx <= segments; sIdx++) {
          const frac0 = (sIdx - 1) / segments;
          const frac1 = sIdx / segments;
          const p0 = sampleRectPerimeterPoint(
            headPhase - rimConduit.tailFraction * (1 - frac0),
            rx,
            ry,
            rw,
            rh,
          );
          const p1 = sampleRectPerimeterPoint(
            headPhase - rimConduit.tailFraction * (1 - frac1),
            rx,
            ry,
            rw,
            rh,
          );
          ctx.globalAlpha = frac1 * frac1 * rimConduit.intensity * 0.78;
          ctx.strokeStyle = frac1 > 0.72 ? '#ffffff' : tailColor;
          ctx.lineWidth = 1.6 + frac1 * (rimConduit.isFeverReady ? 4.4 : 3.4);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        const head = sampleRectPerimeterPoint(headPhase, rx, ry, rw, rh);
        drawBlurredCircle(
          ctx,
          head.x,
          head.y,
          rimConduit.isFeverReady ? 14 : 11,
          headColor,
          rimConduit.intensity * 0.82,
          '#ffffff',
          rimConduit.intensity * 0.72,
        );
        ctx.save();
        ctx.translate(head.x, head.y);
        ctx.globalAlpha = rimConduit.intensity * 0.94;
        drawCachedFourPointStar(ctx, rimConduit.isFeverReady ? 7.5 : 5.8, '#ffffff');
        ctx.restore();
      };

      drawComet(rimConduit.cometPhaseA, rimConduit.primaryColor, rimConduit.secondaryColor);
      drawComet(rimConduit.cometPhaseB, rimConduit.secondaryColor, rimConduit.primaryColor);

      // Subtle corner jewel star glints when Fever Ready or high cascade energy
      if (rimConduit.cornerPulse > 0.25) {
        const corners = [
          { x: rx, y: ry },
          { x: rx + rw, y: ry },
          { x: rx + rw, y: ry + rh },
          { x: rx, y: ry + rh },
        ];
        for (let ci = 0; ci < corners.length; ci++) {
          const c = corners[ci];
          const cPulse = 0.55 + 0.45 * Math.sin(vfx.time * 6.2 + ci * 1.57);
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.globalAlpha = rimConduit.cornerPulse * cPulse * 0.72;
          drawCachedFourPointStar(
            ctx,
            (rimConduit.isFeverReady ? 8.2 : 6.2) * cPulse,
            ci % 2 === 0 ? '#fef08a' : '#ffffff',
          );
          ctx.restore();
        }
      }
      ctx.restore();
      }
    }

    ctx.restore();
  }

  // 2a-tiles. Blit cached 0.7-opacity faceted crystal board tiles when idle, or blit pre-rendered
  // single-tile sprites for resting tiles + animated draw for pulsing tiles during explosions
  _tileScaleMap.clear();
  if (vfx.tileScalePulses.length > 0) {
    for (let i = 0; i < vfx.tileScalePulses.length; i++) {
      const tp = vfx.tileScalePulses[i];
      if (tp.life < tp.delay) continue;
      const u = Math.min(1, (tp.life - tp.delay) / Math.max(0.01, tp.maxLife));
      const tileSign = (tp.row + tp.col) % 2 === 0 ? 1 : -1;
      const st = computeTileExplosionScaleState(u, tp.intensity, tileSign);
      if (
        Math.abs(st.scale - 1) > 0.002 ||
        Math.abs(st.scaleX - 1) > 0.002 ||
        Math.abs(st.offsetX) > 0.05 ||
        Math.abs(st.rotation) > 0.001 ||
        st.glowAlpha > 0.005
      ) {
        _tileScaleMap.set(tp.row * 32 + tp.col, {
          scale: st.scale,
          scaleX: st.scaleX,
          scaleY: st.scaleY,
          rotation: st.rotation,
          offsetX: st.offsetX,
          offsetY: st.offsetY,
          glowAlpha: st.glowAlpha,
          shimmerProgress: st.shimmerProgress,
          elevationPx: st.elevationPx,
          color: tp.color,
        });
      }
    }
  }
  const tileScaleMap = _tileScaleMap.size > 0 ? _tileScaleMap : null;

  const drawSingleCrystalTile = (
    r: number,
    c: number,
    x: number,
    y: number,
    w: number,
    pulse?: ActiveTilePulse,
  ) => {
    const checker = (r + c) % 2 === 0;
    // Ultra-fast 1-blit path for resting tiles when pre-rendered tile sprites exist
    if (!pulse && boardStaticCache) {
      const padT = boardStaticCache.tileSpritePad;
      ctx.drawImage(
        checker ? boardStaticCache.evenTileCanvas : boardStaticCache.oddTileCanvas,
        x - padT,
        y - padT,
        w + padT * 2,
        w + padT * 2,
      );
      return;
    }

    ctx.save();
    if (pulse) {
      const cx = x + w * 0.5;
      const cy = y + w * 0.5;
      // Soft recessed socket shadow when tile punches inward (< 1.0)
      if (pulse.scale < 0.99) {
        const depth = Math.min(1, (1 - pulse.scale) / 0.24);
        ctx.save();
        ctx.fillStyle = vTheme.isDark ? 'rgb(2, 6, 23)' : 'rgb(58, 16, 62)';
        ctx.globalAlpha = (vTheme.isDark ? 0.34 : 0.22) * depth;
        drawRoundedRect(ctx, x, y, w, w, 8);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.18 * depth;
        ctx.lineWidth = 1;
        drawRoundedRect(ctx, x + 0.5, y + 0.5, w - 1, w - 1, 8);
        ctx.stroke();
        ctx.restore();
      } else if (pulse.elevationPx > 0.2) {
        // Subtle lift shadow on elastic rebound overshoot
        ctx.save();
        ctx.fillStyle = vTheme.isDark ? 'rgba(2, 6, 23, 0.28)' : 'rgba(58, 16, 62, 0.16)';
        const shW = w * pulse.scaleX;
        const shH = w * pulse.scaleY;
        drawRoundedRect(
          ctx,
          cx - shW * 0.5,
          cy - shH * 0.5 + pulse.elevationPx * 0.5,
          shW,
          shH,
          8,
        );
        ctx.fill();
        ctx.restore();
      }
      ctx.translate(cx + pulse.offsetX, cy + pulse.offsetY);
      if (Math.abs(pulse.rotation) > 0.0005) ctx.rotate(pulse.rotation);
      ctx.scale(pulse.scaleX, pulse.scaleY);
      ctx.translate(-cx, -cy);
    }

    if (boardStaticCache) {
      const padT = boardStaticCache.tileSpritePad;
      ctx.drawImage(
        checker ? boardStaticCache.evenTileCanvas : boardStaticCache.oddTileCanvas,
        x - padT,
        y - padT,
        w + padT * 2,
        w + padT * 2,
      );
    } else {
      drawCrystalTileFace(ctx, x, y, w, checker, vTheme);
    }

    if (pulse && pulse.glowAlpha > 0.005) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(CLEAR_TILE_FLASH_OPACITY, pulse.glowAlpha);
      ctx.fillStyle = pulse.color;
      drawRoundedRect(ctx, x + 0.5, y + 0.5, w - 1, w - 1, 8);
      ctx.fill();
      ctx.globalAlpha = Math.min(CLEAR_TILE_FLASH_OPACITY, pulse.glowAlpha);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.75;
      drawRoundedRect(ctx, x + 0.5, y + 0.5, w - 1, w - 1, 8);
      ctx.stroke();

      // Dynamic diagonal crystal facet shimmer sweeping across the tile on impact (disabled via SHOW_LIGHT_STREAKS)
      if (SHOW_LIGHT_STREAKS && pulse.shimmerProgress >= 0) {
        const su = pulse.shimmerProgress;
        ctx.save();
        drawRoundedRect(ctx, x + 1, y + 1, w - 2, w - 2, 7);
        ctx.clip();
        ctx.globalAlpha = Math.sin(su * Math.PI) * CLEAR_TILE_FLASH_OPACITY;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(2.5, w * 0.15);
        const sweep = (su * 1.8 - 0.4) * w;
        ctx.beginPath();
        ctx.moveTo(x + sweep - w * 0.35, y + w);
        ctx.lineTo(x + sweep + w * 0.35, y);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  };

  if (boardStaticCache && !tileScaleMap) {
    ctx.drawImage(
      boardStaticCache.tilesCanvas,
      originX - boardStaticCache.pad,
      originY - boardStaticCache.pad,
      boardStaticCache.logicalW,
      boardStaticCache.logicalH,
    );
  } else {
    _pulsedTileQueue.length = 0;

    for (let r = 0; r < grid.length; r++) {
      const rowCells = grid[r];
      for (let c = 0; c < rowCells.length; c++) {
        if (!rowCells[c].active) continue;
        const w = (cellSize - 2) * BOARD_TILE_SCALE;
        const tileOffset = (cellSize - w) * 0.5;
        const x = originX + c * cellSize + tileOffset;
        const y = originY + r * cellSize + tileOffset;
        const tilePulse = tileScaleMap ? tileScaleMap.get(r * 32 + c) : undefined;
        if (tilePulse) {
          _pulsedTileQueue.push({ r, c, x, y, w, pulse: tilePulse });
        } else {
          drawSingleCrystalTile(r, c, x, y, w);
        }
      }
    }

    // Draw pulsing tiles in a second pass so rebounding crystal tiles layer cleanly above resting neighbors
    for (let i = 0; i < _pulsedTileQueue.length; i++) {
      const item = _pulsedTileQueue[i];
      drawSingleCrystalTile(item.r, item.c, item.x, item.y, item.w, item.pulse);
    }
  }

  // Periodic subtle diagonal crystal specular glass sheen sweeping across active board tiles (disabled via SHOW_LIGHT_STREAKS)
  if (SHOW_LIGHT_STREAKS && vfx.ambientEffectsEnabled) {
    const boardSheen = computeBoardCrystalSheenState(vfx.time);
    if (boardSheen.active) {
      const bw = metrics.boardWidth;
      const bh = metrics.boardHeight;
      const bandW = Math.max(cellSize * 1.35, bw * 0.22);
      const travelX = originX - bandW + (bw + bh * 0.45 + bandW * 2) * boardSheen.progress;
      ctx.save();
      ctx.beginPath();
      drawRoundedRect(ctx, originX, originY, bw, bh, 14);
      ctx.clip();
      ctx.globalCompositeOperation = 'lighter';
      const sheenGrad = ctx.createLinearGradient(
        travelX - bandW * 0.55,
        originY,
        travelX + bandW * 0.55,
        originY + bh * 0.42,
      );
      sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sheenGrad.addColorStop(0.42, `rgba(255, 255, 255, ${(boardSheen.alpha * 0.58).toFixed(3)})`);
      sheenGrad.addColorStop(0.5, `rgba(255, 255, 255, ${boardSheen.alpha.toFixed(3)})`);
      sheenGrad.addColorStop(0.58, `rgba(224, 242, 254, ${(boardSheen.alpha * 0.52).toFixed(3)})`);
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(originX, originY, bw, bh);
      ctx.restore();
    }
  }

  // Underlay obstacles (honey, wafer, jam, soda, chocolate base, jelly, matcha, fondue, sorbet, glaze)
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const cell = grid[r][c];
      if (!cell.active) continue;
      const obs = cell.obstacle;
      if (
        obs.jam > 0 ||
        obs.soda > 0 ||
        obs.chocolate > 0 ||
        obs.glaze > 0
      ) {
        const x = originX + c * cellSize + 1;
        const y = originY + r * cellSize + 1;
        const w = cellSize - 2;
        const underlayShake = hasObstacleShake ? obstacleShakeMap.get(r * 32 + c) : undefined;
        const underlayHit = hasObstacleHits ? obstacleHitMap.get(r * 32 + c) : undefined;
        const tilePulse = tileScaleMap ? tileScaleMap.get(r * 32 + c) : undefined;
        if (underlayShake || tilePulse || underlayHit) {
          const ucx = x + w * 0.5;
          const ucy = y + w * 0.5;
          ctx.save();
          ctx.translate(
            ucx +
              (underlayShake ? underlayShake.dx : 0) +
              (tilePulse ? tilePulse.offsetX : 0) +
              (underlayHit ? underlayHit.impact.offsetXRatio * cellSize : 0),
            ucy +
              (underlayShake ? underlayShake.dy : 0) +
              (tilePulse ? tilePulse.offsetY : 0) +
              (underlayHit ? underlayHit.impact.offsetYRatio * cellSize : 0),
          );
          const totalRot =
            (underlayShake ? underlayShake.rot : 0) +
            (tilePulse ? tilePulse.rotation : 0) +
            (underlayHit ? underlayHit.impact.rotRad : 0);
          if (Math.abs(totalRot) > 0.0005) ctx.rotate(totalRot);
          const totalScaleX =
            (tilePulse ? tilePulse.scaleX : 1) * (underlayHit ? underlayHit.impact.scaleX : 1);
          const totalScaleY =
            (tilePulse ? tilePulse.scaleY : 1) * (underlayHit ? underlayHit.impact.scaleY : 1);
          if (Math.abs(totalScaleX - 1) > 0.001 || Math.abs(totalScaleY - 1) > 0.001) {
            ctx.scale(totalScaleX, totalScaleY);
          }
          ctx.translate(-ucx, -ucy);
          drawObstacleUnderlays(ctx, x, y, w, obs, vfx.time);
          if (underlayHit) {
            drawObstacleHitImpactOverlay(
              ctx,
              x,
              y,
              w,
              underlayHit.hit,
              underlayHit.impact,
            );
          }
          if (underlayShake) {
            ctx.globalAlpha = underlayShake.pulseAlpha;
            ctx.strokeStyle = '#fb923c';
            ctx.lineWidth = 2.4;
            drawRoundedRect(ctx, x + 1, y + 1, w - 2, w - 2, 9);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          drawObstacleUnderlays(ctx, x, y, w, obs, vfx.time);
        }
      }
    }
  }

  // 2a. Living top-edge candy spawn shimmer portals (pulse brighter with crystalline star bead when candies drop in)
  const portalSprite = getCachedPortalBarSprite(cellSize * 0.64, vTheme.isDark);
  for (let c = 0; c < topActiveRows.length; c++) {
    const topR = topActiveRows[c];
    if (topR < 0) continue;
    const topCandy = grid[topR]?.[c]?.candy;
    const colFalling = Boolean(topCandy && topCandy.y < topR - 0.08);
    const portalPulse = computeSpawnPortalPulse(vfx.time, c, colFalling);
    const barW = cellSize * portalPulse.widthScale;
    const tx = originX + (c + 0.5) * cellSize - barW * 0.5;
    const ty = originY + topR * cellSize;
    ctx.save();
    ctx.globalAlpha = Math.min(1, portalPulse.glowAlpha + (colFalling ? 0.15 : 0.25));
    if (portalSprite) {
      ctx.drawImage(portalSprite, tx, ty - 1, barW, colFalling ? 5 : 4);
    } else {
      const portalGrad = ctx.createLinearGradient(tx, ty + 1, tx + barW, ty + 1);
      portalGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      portalGrad.addColorStop(
        0.5,
        colFalling
          ? 'rgba(254, 240, 138, 0.92)'
          : vTheme.isDark
            ? 'rgba(125, 211, 252, 0.65)'
            : 'rgba(255, 255, 255, 0.85)',
      );
      portalGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = portalGrad;
      ctx.lineWidth = colFalling ? 2.6 : 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ty + 1);
      ctx.lineTo(tx + barW, ty + 1);
      ctx.stroke();
    }
    if (portalPulse.beadAlpha > 0.06) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, portalPulse.beadAlpha);
      ctx.translate(originX + (c + 0.5) * cellSize, ty + 1);
      drawCachedFourPointStar(
        ctx,
        Math.max(2.6, cellSize * portalPulse.beadRadiusRatio),
        colFalling ? '#fef08a' : vTheme.isDark ? '#67e8f9' : '#ffffff',
      );
    }
    ctx.restore();
  }

  // 2b. Glowing Pink Bottom Collector Exit Markers + Active Gummi Dragon Chute Guides
  if (hasDropObjective) {
    const bottoms = boardStaticCache
      ? boardStaticCache.bottomActiveRows
      : computeBottomActiveRows(grid);
    let exitSet: Set<number> | null = null;
    if (exitCols && exitCols.length > 0) {
      _exitColSet.clear();
      for (let i = 0; i < exitCols.length; i++) _exitColSet.add(exitCols[i]);
      exitSet = _exitColSet;
    }
    const slide = ((vfx.time * 1.8) % 1) * 5;
    const exitImg = getLoadedSprite(UI_ICON_PATHS.exitIndicator);

    // Find topmost active Gummi Dragon row in each column for subtle drop-chute visual guidance
    _dragonTopRowByCol.clear();
    const dragonTopRowByCol = _dragonTopRowByCol;
    for (let r = 0; r < grid.length; r++) {
      const rowCells = grid[r];
      for (let c = 0; c < rowCells.length; c++) {
        if (rowCells[c]?.candy?.special === 'drop-target' && !dragonTopRowByCol.has(c)) {
          dragonTopRowByCol.set(c, r);
        }
      }
    }

    ctx.save();
    for (let c = 0; c < bottoms.length; c++) {
      if (exitSet && !exitSet.has(c)) continue;
      const bottomRow = bottoms[c];
      if (bottomRow < 0) continue;
      const cx = originX + (c + 0.5) * cellSize;
      const edgeY = originY + (bottomRow + 1) * cellSize;
      const baseY = edgeY + 3;
      const hasActiveDragon = dragonTopRowByCol.has(c);
      const pulse = 0.65 + 0.35 * Math.sin(vfx.time * 4.4 + c * 0.55);

      // Subtle animated chute lane shimmer from each active Gummi Dragon down to its exit gate
      if (hasActiveDragon) {
        const startRow = dragonTopRowByCol.get(c)!;
        const laneTopY = originY + (startRow + 0.5) * cellSize;
        const laneH = Math.max(cellSize * 0.5, edgeY - laneTopY);
        const laneW = cellSize * 0.44;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const chuteGrad = ctx.createLinearGradient(0, laneTopY, 0, edgeY);
        chuteGrad.addColorStop(0, 'rgba(52, 211, 153, 0.03)');
        chuteGrad.addColorStop(0.55, 'rgba(244, 114, 182, 0.09)');
        chuteGrad.addColorStop(1, 'rgba(253, 224, 71, 0.17)');
        ctx.fillStyle = chuteGrad;
        ctx.fillRect(cx - laneW * 0.5, laneTopY, laneW, laneH);

        // Soft descending guide chevron traveling down the chute
        const isImminentRescue = bottomRow - startRow <= 2;
        const guideT = (vfx.time * (isImminentRescue ? 0.95 : 0.62) + c * 0.23) % 1;
        const gy = laneTopY + guideT * Math.max(4, laneH - 10);
        const guideAlpha = Math.sin(guideT * Math.PI) * (isImminentRescue ? 0.52 : 0.28);
        ctx.strokeStyle = isImminentRescue
          ? `rgba(110, 231, 183, ${guideAlpha.toFixed(3)})`
          : `rgba(254, 240, 138, ${guideAlpha.toFixed(3)})`;
        ctx.lineWidth = isImminentRescue ? 2.6 : 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const cw = Math.min(8, cellSize * 0.16);
        ctx.beginPath();
        ctx.moveTo(cx - cw, gy - 3);
        ctx.lineTo(cx, gy + 3);
        ctx.lineTo(cx + cw, gy - 3);
        ctx.stroke();
        if (isImminentRescue) {
          const gateGlow = ctx.createRadialGradient(cx, edgeY, 2, cx, edgeY, cellSize * 0.65);
          gateGlow.addColorStop(0, `rgba(110, 231, 183, ${(0.34 * pulse).toFixed(3)})`);
          gateGlow.addColorStop(0.6, `rgba(253, 224, 71, ${(0.16 * pulse).toFixed(3)})`);
          gateGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
          ctx.fillStyle = gateGlow;
          ctx.beginPath();
          ctx.arc(cx, edgeY, cellSize * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Glowing pink/gold exit gate bar along the bottom lip of each active column
      const barW = cellSize * (hasActiveDragon ? 0.8 : 0.72);
      const barX = cx - barW * 0.5;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const auraR = Math.max(18, cellSize * (hasActiveDragon ? 0.5 : 0.42));
      drawBlurredCircle(
        ctx,
        cx,
        edgeY + 6,
        auraR,
        hasActiveDragon ? '#fde047' : '#f472b6',
        (hasActiveDragon ? 0.62 : 0.5) * pulse,
        '#ff4da6',
        0.34,
      );

      ctx.lineCap = 'round';
      ctx.globalAlpha = (hasActiveDragon ? 0.86 : 0.72) * pulse;
      ctx.strokeStyle = hasActiveDragon ? '#fbbf24' : '#f472b6';
      ctx.lineWidth = hasActiveDragon ? 5.5 : 5;
      ctx.beginPath();
      ctx.moveTo(barX, edgeY - 1);
      ctx.lineTo(barX + barW, edgeY - 1);
      ctx.stroke();

      ctx.globalAlpha = (hasActiveDragon ? 0.96 : 0.88) * pulse;
      ctx.strokeStyle = hasActiveDragon ? '#fef9c3' : '#fdf2f8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(barX + 3, edgeY - 1);
      ctx.lineTo(barX + barW - 3, edgeY - 1);
      ctx.stroke();
      ctx.restore();

      if (exitImg) {
        const ew = Math.min(30, cellSize * 0.54);
        const eh = ew;
        const bobY = baseY + Math.sin(vfx.time * 4.4 + c * 0.55) * 2.2;
        ctx.save();
        ctx.globalAlpha = 0.96;
        ctx.drawImage(exitImg, cx - ew * 0.5, bobY, ew, eh);
        ctx.restore();
        continue;
      }
      const halfW = Math.min(10, cellSize * 0.21);

      // Glowing pink downward double-chevron exit arrows fallback
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let chev = 0; chev < 2; chev++) {
        const cy = baseY + 2 + chev * 6 + slide * 0.55;
        const alpha = (chev === 0 ? 0.92 : 0.64) * pulse;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - halfW, cy);
        ctx.lineTo(cx, cy + 5.5);
        ctx.lineTo(cx + halfW, cy);
        ctx.stroke();

        ctx.strokeStyle = '#fdf2f8';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // 2c. Glowing Candy Warp Portals (exit slit on bottom of `from`, entry slit on top of `to`, with streaming warp motes)
  if (portals && portals.length > 0) {
    const nowMs = vfx.time * 1000;
    for (let idx = 0; idx < portals.length; idx++) {
      const p = portals[idx];
      const hue = p.hue ?? (idx % 2 === 0 ? '#38f2ff' : '#ff66cc');
      const pulse = 0.84 + 0.18 * Math.sin(vfx.time * 6.5 + idx * 1.4);
      const fx = originX + (p.from.col + 0.5) * cellSize;
      const fy = originY + (p.from.row + 1) * cellSize;
      const tx = originX + (p.to.col + 0.5) * cellSize;
      const ty = originY + p.to.row * cellSize;

      // Render exit & entry glowing portal slits
      for (let endIdx = 0; endIdx < 2; endIdx++) {
        const px = endIdx === 0 ? fx : tx;
        const py = endIdx === 0 ? fy : ty;
        ctx.save();
        ctx.translate(px, py);

        // Outer luminous halo
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = hue;
        ctx.globalAlpha = 0.34 * pulse;
        ctx.beginPath();
        ctx.ellipse(0, 0, cellSize * 0.58 * pulse, Math.max(7, cellSize * 0.17) * pulse, 0, 0, Math.PI * 2);
        ctx.fill();

        // Vivid portal body
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.94;
        ctx.fillStyle = hue;
        ctx.beginPath();
        ctx.ellipse(0, 0, cellSize * 0.44 * pulse, Math.max(4.5, cellSize * 0.105) * pulse, 0, 0, Math.PI * 2);
        ctx.fill();

        // Swirling dashed highlight ring inside slit
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 5]);
        ctx.lineDashOffset = (endIdx === 0 ? 1 : -1) * nowMs * 0.04;
        ctx.beginPath();
        ctx.ellipse(0, 0, cellSize * 0.35, Math.max(2.6, cellSize * 0.062), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Bright white core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, 0, cellSize * 0.22, Math.max(1.8, cellSize * 0.038), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3 staggered glowing warp motes streaming along a subtle arc from exit -> entry
      const midX = (fx + tx) * 0.5 + (idx % 2 === 0 ? cellSize * 0.28 : -cellSize * 0.28);
      const midY = (fy + ty) * 0.5;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let m = 0; m < 3; m++) {
        const dotU = (vfx.time * 0.85 + idx * 0.31 + m * 0.333) % 1;
        const inv = 1 - dotU;
        const dx = inv * inv * fx + 2 * inv * dotU * midX + dotU * dotU * tx;
        const dy = inv * inv * fy + 2 * inv * dotU * midY + dotU * dotU * ty;
        const fade = Math.sin(dotU * Math.PI);
        ctx.globalAlpha = 0.65 * fade;
        ctx.fillStyle = hue;
        ctx.beginPath();
        ctx.arc(dx, dy, Math.max(2.2, cellSize * 0.06), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.9 * fade;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(dx, dy, Math.max(1.1, cellSize * 0.03), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Tile impact flash glows on cleared cells (0.14s start delay, 0.5s pulsing crystal rim + scale + specular glint starting at 0.2 opacity)
  for (const tf of vfx.tileFlashes) {
    const u = computeTileFlashProgress(tf.life, tf.delay, tf.maxLife);
    if (u < 0) continue;
    const flash = computeTileFlashState(u, tf.opacity);
    const inset = flash.insetFactor;
    const x = originX + tf.col * cellSize + inset;
    const y = originY + tf.row * cellSize + inset;
    const dim = cellSize - inset * 2;
    const fcx = x + dim * 0.5;
    const fcy = y + dim * 0.5;
    ctx.save();
    if (Math.abs(flash.scale - 1) > 0.002) {
      ctx.translate(fcx, fcy);
      ctx.scale(flash.scale, flash.scale);
      ctx.translate(-fcx, -fcy);
    }
    const caustic = computeTileCausticRipple(u, tf.opacity);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = flash.fillAlpha * 0.52;
    ctx.fillStyle = tf.color;
    drawRoundedRect(ctx, x, y, dim, dim, 9);
    ctx.fill();

    // Soft radial backlit crystal caustic bloom centered inside the cleared cell
    if (caustic.causticBloomAlpha > 0.015) {
      ctx.globalAlpha = caustic.causticBloomAlpha * 0.65;
      drawSkyGlow(ctx, fcx, fcy, dim * 0.58, tf.color);
    }

    // Expanding inner jewel caustic refraction ring
    if (caustic.ringAlpha > 0.02) {
      ctx.globalAlpha = caustic.ringAlpha * 0.74;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.0, 2.2 * (1 - u * 0.6));
      ctx.beginPath();
      ctx.arc(fcx, fcy, dim * caustic.ringRadiusRatio, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crisp luminous outer crystal rim highlight
    ctx.globalAlpha = flash.rimAlpha * 0.68;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.2, 2.6 * (1 - u * 0.65));
    drawRoundedRect(ctx, x + 0.5, y + 0.5, dim - 1, dim - 1, 9);
    ctx.stroke();

    // Diagonal white prism glint sweeping across the cleared tile (disabled via SHOW_LIGHT_STREAKS)
    if (SHOW_LIGHT_STREAKS && flash.glintProgress >= 0) {
      const glintU = flash.glintProgress;
      ctx.save();
      drawRoundedRect(ctx, x, y, dim, dim, 9);
      ctx.clip();
      ctx.globalAlpha = (1 - glintU) * 0.62 * tf.opacity;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(3, cellSize * 0.14);
      const offset = (glintU * 1.7 - 0.35) * dim;
      ctx.beginPath();
      ctx.moveTo(x + offset - dim * 0.35, y + dim);
      ctx.lineTo(x + offset + dim * 0.35, y);
      ctx.stroke();
      ctx.restore();
    }

    // Crisp twin corner crystal star twinkles during peak flash window (bounded by tile flash opacity)
    if (u >= 0.05 && u <= 0.58) {
      const twinkleEnv = Math.sin(((u - 0.05) / 0.53) * Math.PI);
      const sx = x + dim - Math.max(7, dim * 0.16);
      const sy = y + Math.max(7, dim * 0.16);
      const arm = Math.max(3.8, dim * 0.12) * (0.65 + 0.35 * twinkleEnv);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(caustic.twinkleRotation);
      ctx.globalAlpha = Math.min(tf.opacity, twinkleEnv * tf.opacity * 0.96);
      drawCachedFourPointStar(ctx, arm, '#ffffff');
      ctx.restore();
    }
    if (caustic.secondaryTwinkleAlpha > 0.02) {
      const sx2 = x + Math.max(7, dim * 0.18);
      const sy2 = y + dim - Math.max(7, dim * 0.18);
      const arm2 = Math.max(2.8, dim * 0.09);
      ctx.save();
      ctx.translate(sx2, sy2);
      ctx.rotate(-caustic.twinkleRotation * 1.2);
      ctx.globalAlpha = Math.min(tf.opacity, caustic.secondaryTwinkleAlpha);
      drawCachedFourPointStar(ctx, arm2, '#ffffff');
      ctx.restore();
    }
    ctx.restore();
  }

  // The squash pushes out a shallow pool + dual-tone contact ripple at touchdown (disabled via SHOW_CANDY_LANDING_EFFECTS).
  if (SHOW_CANDY_LANDING_EFFECTS && !vfx.reducedMotion && vfx.particleLevel !== 'off' && vfx.landingSheens.length) {
    for (const ls of vfx.landingSheens) {
      const u = Math.min(1, ls.life / ls.maxLife);
      const fade = (1 - u * u) * ls.intensity;
      const radius = ls.cellSize * (0.22 + (1 - (1 - u) ** 3) * 0.26);
      const ripple = computeLandingContactRipple(u, ls.intensity);
      ctx.save();
      ctx.translate(ls.x, ls.y);
      ctx.globalAlpha = fade * 0.68;
      ctx.fillStyle = ls.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, ls.cellSize * 0.082 * (1 - u), 0, 0, Math.PI * 2);
      ctx.fill();

      // Expanding tactile touchdown shockwave ellipse (tinted rim + white inner sheen arc)
      if (ripple.ringAlpha > 0.02) {
        const rx = ls.cellSize * ripple.ringRxRatio;
        const ry = ls.cellSize * ripple.ringRyRatio;
        ctx.strokeStyle = ls.color;
        ctx.globalAlpha = ripple.ringAlpha * 0.78;
        ctx.lineWidth = Math.max(1.4, ls.cellSize * 0.044 * (1 - u * 0.65));
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = ripple.ringAlpha * 0.88;
        ctx.lineWidth = Math.max(0.8, ls.cellSize * 0.02 * (1 - u * 0.65));
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.88, ry * 0.84, 0, Math.PI * 0.1, Math.PI * 0.9);
        ctx.stroke();
      }

      // Snappy specular contact glint right at the bottom-center point of impact
      if (ripple.flashAlpha > 0.03) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = ripple.flashAlpha * 0.9;
        drawCachedFourPointStar(ctx, ls.cellSize * 0.14 * ripple.flashScale, '#ffffff');
        ctx.restore();
      }

      const count = vfx.particleLevel === 'full' && ls.intensity > 0.58 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const distance = ls.cellSize * (0.25 + (0.26 + i * 0.11) * u);
        const height = ls.cellSize * (0.26 - i * 0.15) * ls.intensity;
        const lift = 4 * height * u * (1 - u);
        const tilt = Math.atan2(4 * height * (2 * u - 1), ls.cellSize * 0.26);
        for (let dir = -1; dir <= 1; dir += 2) {
          ctx.save();
          ctx.translate(dir * distance, -lift);
          ctx.scale(dir, 1);
          ctx.rotate(tilt);
          ctx.globalAlpha = fade;
          const width = ls.cellSize * (i ? 0.05 : 0.078) * (1 - u * u);
          drawSkyTrail(ctx, 0, 0, 0, width * 2.6, width, i ? '#ffffff' : ls.color);
          ctx.restore();
        }
      }
      ctx.restore();
    }
  }

  // Crisp breathing jewel corner reticle on hovered playable cell for tactile pointer aiming
  if (
    hovered &&
    (!selected || hovered.row !== selected.row || hovered.col !== selected.col) &&
    grid[hovered.row]?.[hovered.col]?.active &&
    grid[hovered.row]?.[hovered.col]?.candy
  ) {
    const reticle = computeSelectionReticleState(vfx.time);
    const inset = reticle.bracketInset;
    const hx = originX + hovered.col * cellSize + inset;
    const hy = originY + hovered.row * cellSize + inset;
    const hDim = cellSize - inset * 2;
    const cornerLen = Math.max(7, cellSize * 0.2);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = vTheme.isDark ? '#7dd3fc' : '#ffffff';
    ctx.globalAlpha = (vTheme.isDark ? 0.09 : 0.22) * reticle.pulseAlpha;
    drawRoundedRect(ctx, hx, hy, hDim, hDim, 9);
    ctx.fill();

    ctx.strokeStyle = vTheme.isDark ? '#7dd3fc' : '#ffffff';
    ctx.globalAlpha = (vTheme.isDark ? 0.78 : 0.92) * reticle.pulseAlpha;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Top-left bracket
    ctx.moveTo(hx, hy + cornerLen);
    ctx.lineTo(hx, hy + 4);
    ctx.quadraticCurveTo(hx, hy, hx + 4, hy);
    ctx.lineTo(hx + cornerLen, hy);
    // Top-right bracket
    ctx.moveTo(hx + hDim - cornerLen, hy);
    ctx.lineTo(hx + hDim - 4, hy);
    ctx.quadraticCurveTo(hx + hDim, hy, hx + hDim, hy + 4);
    ctx.lineTo(hx + hDim, hy + cornerLen);
    // Bottom-right bracket
    ctx.moveTo(hx + hDim, hy + hDim - cornerLen);
    ctx.lineTo(hx + hDim, hy + hDim - 4);
    ctx.quadraticCurveTo(hx + hDim, hy + hDim, hx + hDim - 4, hy + hDim);
    ctx.lineTo(hx + hDim - cornerLen, hy + hDim);
    // Bottom-left bracket
    ctx.moveTo(hx + cornerLen, hy + hDim);
    ctx.lineTo(hx + 4, hy + hDim);
    ctx.quadraticCurveTo(hx, hy + hDim, hx, hy + hDim - 4);
    ctx.lineTo(hx, hy + hDim - cornerLen);
    ctx.stroke();

    // Subtle specular 4-point glint on upper-left corner
    ctx.save();
    ctx.translate(hx + 3, hy + 3);
    ctx.globalAlpha = 0.72 * reticle.pulseAlpha;
    drawCachedFourPointStar(ctx, 4.2 * reticle.cornerScale, '#ffffff');
    ctx.restore();
    ctx.restore();
  }

  // 2c-ii. Hammer fractures, on the tile face so refilling candies pass over them: a dark split with a bright lip, holding before it heals
  for (const crack of vfx.impactCracks) {
    const u = crack.life / crack.maxLife;
    const grow = Math.min(1, u * 9);
    const fade = u < 0.45 ? 1 : (1 - u) / 0.55;
    const r = crack.cellSize * 0.66 * grow;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let arm = 0; arm < 6; arm++) {
      const ang = crack.seed + (arm * Math.PI) / 3;
      const reach = r * (arm % 2 === 0 ? 1 : 0.68);
      const kink = ang + (arm % 2 === 0 ? 0.3 : -0.3);
      ctx.moveTo(crack.x, crack.y);
      ctx.lineTo(crack.x + Math.cos(kink) * reach * 0.55, crack.y + Math.sin(kink) * reach * 0.55);
      ctx.lineTo(crack.x + Math.cos(ang) * reach, crack.y + Math.sin(ang) * reach);
    }
    ctx.globalAlpha = fade * 0.55;
    ctx.strokeStyle = '#3b1650';
    ctx.lineWidth = Math.max(2, crack.cellSize * 0.07);
    ctx.stroke();
    ctx.translate(0, -1);
    ctx.globalAlpha = fade * 0.85;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, crack.cellSize * 0.025);
    ctx.stroke();
    ctx.restore();
  }

  // 2d. Tactile Armed-Booster Targeting Crosshair on Hovered/Cursor/Default Cell
  if (
    armedBooster &&
    (armedBooster === 'hammer' || armedBooster === 'colorBomb' || armedBooster === 'stripeBrush')
  ) {
    const aimPos = hovered ?? cursor ?? findDefaultBoosterAimCell(grid, armedBooster, hint);
    const aimCell = aimPos ? grid[aimPos.row]?.[aimPos.col] : null;
    if (aimPos && aimCell?.active && (aimCell.candy || hasCellObstacle(aimCell.obstacle))) {
      const acx = originX + (aimPos.col + 0.5) * cellSize;
      const acy = originY + (aimPos.row + 0.5) * cellSize;
      const pulse = 0.5 + 0.5 * Math.sin(vfx.time * 9.2);
      const ax = originX + aimPos.col * cellSize + 2;
      const ay = originY + aimPos.row * cellSize + 2;
      const aDim = cellSize - 4;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const aimColor =
        armedBooster === 'hammer'
          ? '#fb7185'
          : armedBooster === 'colorBomb'
            ? '#e879f9'
            : '#38bdf8';
      ctx.fillStyle =
        armedBooster === 'hammer'
          ? `rgba(251, 113, 133, ${(0.18 + pulse * 0.12).toFixed(3)})`
          : armedBooster === 'colorBomb'
            ? `rgba(232, 121, 249, ${(0.18 + pulse * 0.12).toFixed(3)})`
            : `rgba(56, 189, 248, ${(0.18 + pulse * 0.12).toFixed(3)})`;
      drawRoundedRect(ctx, ax, ay, aDim, aDim, 10);
      ctx.fill();

      ctx.strokeStyle = aimColor;
      ctx.lineWidth = 2.6 + pulse * 0.8;
      ctx.stroke();

      // Rotating precision target ring & cardinal ticks
      const ringR = cellSize * (0.31 + pulse * 0.04);
      ctx.save();
      ctx.translate(acx, acy);
      ctx.rotate(vfx.time * (armedBooster === 'colorBomb' ? 2.4 : 1.1));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 1.9;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let k = 0; k < 4; k++) {
        const ang = (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * (ringR - 4), Math.sin(ang) * (ringR - 4));
        ctx.lineTo(Math.cos(ang) * (ringR + 5), Math.sin(ang) * (ringR + 5));
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    }
  }

  // 3. Hint Highlight (shimmering golden directional bridge + animated swap chevrons + breathing tile frames)
  const hintNudge = hint ? computeHintNudge(vfx.time, hint.from, hint.to) : null;
  if (hint && hintNudge) {
    const pulse = 0.45 + 0.45 * hintNudge.intensity;
    const fx = originX + (hint.from.col + 0.5) * cellSize;
    const fy = originY + (hint.from.row + 0.5) * cellSize;
    const tx = originX + (hint.to.col + 0.5) * cellSize;
    const ty = originY + (hint.to.row + 0.5) * cellSize;
    const angle = Math.atan2(ty - fy, tx - fx);

    const isBotTelegraph = modeAura === 'duel-bot';
    const hintPrimaryColor = isBotTelegraph ? '#fb7185' : '#fef08a';
    const hintRippleColor = isBotTelegraph ? '#f43f5e' : '#fde047';

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = hintPrimaryColor;
    ctx.globalAlpha = pulse * (isBotTelegraph ? 0.62 : 0.48);
    ctx.lineWidth = Math.max(6, cellSize * 0.18);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    ctx.fillStyle = hintPrimaryColor;
    ctx.strokeStyle = hintPrimaryColor;
    ctx.lineWidth = 2.6 + hintNudge.intensity * 1.1;
    for (const p of [hint.from, hint.to]) {
      const x = originX + p.col * cellSize + 2;
      const y = originY + p.row * cellSize + 2;
      ctx.globalAlpha = pulse * (isBotTelegraph ? 0.26 : 0.18);
      drawRoundedRect(ctx, x, y, cellSize - 4, cellSize - 4, 9);
      ctx.fill();
      if (isBotTelegraph || SHOW_YELLOW_ITEM_BORDER) {
        ctx.globalAlpha = 0.38 + pulse * 0.55;
        ctx.stroke();
      }
    }

    const beacon = computeHintBeaconState(vfx.time);
    // Soft expanding golden (or rose-crimson Bot telegraph) beacon ripple around the source candy
    if (beacon.rippleAlpha > 0.04) {
      ctx.save();
      ctx.globalAlpha = beacon.rippleAlpha;
      ctx.strokeStyle = hintRippleColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(fx, fy, cellSize * 0.44 * beacon.rippleScale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const mx = (fx + tx) * 0.5;
    const my = (fy + ty) * 0.5;
    const cs = Math.max(5, cellSize * 0.12);
    for (const [chevT, alphaScale] of [
      [hintNudge.chevronT, 0.92],
      [beacon.trailChevronT, 0.48],
    ] as const) {
      const chevDist = (chevT - 0.5) * cellSize * 0.46;
      const chevAlpha = Math.sin(chevT * Math.PI) * alphaScale;
      if (chevAlpha > 0.08) {
        ctx.save();
        ctx.translate(mx + Math.cos(angle) * chevDist, my + Math.sin(angle) * chevDist);
        ctx.rotate(angle);
        ctx.globalAlpha = chevAlpha;
        ctx.strokeStyle = alphaScale > 0.7 ? '#ffffff' : hintPrimaryColor;
        ctx.lineWidth = alphaScale > 0.7 ? 2.6 : 2.0;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-cs * 0.6, -cs);
        ctx.lineTo(cs * 0.5, 0);
        ctx.lineTo(-cs * 0.6, cs);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Subtle twinkling corner stars on both hinted tiles
    if (beacon.cornerStarAlpha > 0.1) {
      for (let hi = 0; hi < 2; hi++) {
        const p = hi === 0 ? hint.from : hint.to;
        const sx = originX + (p.col + (hi === 0 ? 0.18 : 0.82)) * cellSize;
        const sy = originY + (p.row + 0.18) * cellSize;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.globalAlpha = beacon.cornerStarAlpha;
        drawCachedFourPointStar(ctx, Math.max(3.6, cellSize * 0.095) * beacon.cornerStarScale, '#ffffff');
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // 3b. Active drag-pull target preview with directional bridge & combo highlight
  if (dragTarget && selected && !moveGuide && (dragTarget.row !== selected.row || dragTarget.col !== selected.col)) {
    const tx = originX + dragTarget.col * cellSize + 2.5;
    const ty = originY + dragTarget.row * cellSize + 2.5;
    const fx = originX + (selected.col + 0.5) * cellSize;
    const fy = originY + (selected.row + 0.5) * cellSize;
    const tcx = originX + (dragTarget.col + 0.5) * cellSize;
    const tcy = originY + (dragTarget.row + 0.5) * cellSize;
    const ang = Math.atan2(tcy - fy, tcx - fx);
    const dragCombo = detectCombo(
      grid[selected.row]?.[selected.col]?.candy ?? null,
      grid[dragTarget.row]?.[dragTarget.col]?.candy ?? null,
    );
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (dragCombo) {
      const comboGrad = ctx.createLinearGradient(fx, fy, tcx, tcy);
      comboGrad.addColorStop(0, 'rgba(250, 204, 21, 0.85)');
      comboGrad.addColorStop(0.5, 'rgba(244, 114, 182, 0.92)');
      comboGrad.addColorStop(1, 'rgba(56, 189, 248, 0.88)');
      ctx.strokeStyle = comboGrad;
      ctx.lineWidth = Math.max(7, cellSize * 0.2);
    } else {
      ctx.strokeStyle = vTheme.isDark ? 'rgba(56, 189, 248, 0.55)' : 'rgba(254, 240, 138, 0.72)';
      ctx.lineWidth = Math.max(5, cellSize * 0.14);
    }
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(tcx, tcy);
    ctx.stroke();

    ctx.fillStyle = dragCombo
      ? 'rgba(250, 204, 21, 0.28)'
      : vTheme.isDark
        ? 'rgba(56, 189, 248, 0.24)'
        : 'rgba(255, 255, 255, 0.36)';
    drawRoundedRect(ctx, tx, ty, cellSize - 5, cellSize - 5, 9);
    ctx.fill();
    ctx.strokeStyle = dragCombo
      ? SHOW_YELLOW_ITEM_BORDER
        ? 'rgba(254, 240, 138, 0.98)'
        : 'rgba(255, 255, 255, 0.92)'
      : vTheme.isDark
        ? 'rgba(125, 211, 252, 0.95)'
        : 'rgba(244, 114, 182, 0.92)';
    ctx.lineWidth = dragCombo ? 3.2 : 2.6;
    ctx.stroke();

    // Crisp midpoint directional swap chevron
    const mx = (fx + tcx) * 0.5;
    const my = (fy + tcy) * 0.5;
    const cs = Math.max(4.5, cellSize * 0.11);
    ctx.translate(mx, my);
    ctx.rotate(ang);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-cs * 0.5, -cs * 0.9);
    ctx.lineTo(cs * 0.6, 0);
    ctx.lineTo(-cs * 0.5, cs * 0.9);
    ctx.stroke();
    ctx.restore();
  }

  // 3c. Live Match & Special-Forge Preview when dragging or hovering an adjacent neighbor of selected candy
  const previewPartner =
    !armedBooster && selected
      ? dragTarget && areAdjacent(selected, dragTarget)
        ? dragTarget
        : hovered && areAdjacent(selected, hovered)
          ? hovered
          : null
      : null;

  let threatActionCells: GridPos[] = [];
  let threatIsCombo = false;
  if (selected && previewPartner) {
    const preview = moveGuide
      ? focusedMove(moveGuide, previewPartner)
      : previewSwapOutcome(grid, selected, previewPartner);
    if (preview?.valid) {
      const hasSpecial = preview.spawnSpecial !== 'none';
      const haloState = computeSwapPreviewHaloState(
        vfx.time,
        preview.isCombo,
        hasSpecial,
        preview.matchedCells.length,
      );
      threatIsCombo = preview.isCombo;
      threatActionCells = preview.isCombo
        ? [selected, previewPartner]
        : preview.matchedCells;
      const synergyArc = computeComboSynergyArc(
        vfx.time,
        preview.isCombo,
        preview.spawnSpecial,
      );
      if (synergyArc.active) {
        const sfx = originX + (selected.col + 0.5) * cellSize;
        const sfy = originY + (selected.row + 0.5) * cellSize;
        const stx = originX + (previewPartner.col + 0.5) * cellSize;
        const sty = originY + (previewPartner.row + 0.5) * cellSize;
        const smx = (sfx + stx) * 0.5;
        const smy = (sfy + sty) * 0.5 - cellSize * synergyArc.arcLiftRatio;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Pulsing energy rings anchoring both synergy partner tiles
        if (haloState.endpointRingAlpha > 0.01) {
          const endR = cellSize * haloState.endpointRingRadiusRatio;
          for (const [ex, ey] of [
            [sfx, sfy],
            [stx, sty],
          ] as const) {
            ctx.strokeStyle = haloState.primaryColor;
            ctx.globalAlpha = haloState.endpointRingAlpha * 0.72;
            ctx.lineWidth = Math.max(2.2, cellSize * 0.048);
            ctx.beginPath();
            ctx.arc(ex, ey, endR, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = '#ffffff';
            ctx.globalAlpha = haloState.endpointRingAlpha * 0.45;
            ctx.lineWidth = Math.max(1.2, cellSize * 0.024);
            ctx.beginPath();
            ctx.arc(ex, ey, endR * 0.82, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        const arcGrad = ctx.createLinearGradient(sfx, sfy, stx, sty);
        arcGrad.addColorStop(0, synergyArc.primaryColor);
        arcGrad.addColorStop(0.5, synergyArc.secondaryColor);
        arcGrad.addColorStop(1, synergyArc.primaryColor);
        ctx.strokeStyle = arcGrad;
        ctx.globalAlpha = synergyArc.glowAlpha * 0.55;
        ctx.lineWidth = Math.max(6.5, cellSize * 0.14);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sfx, sfy);
        ctx.quadraticCurveTo(smx, smy, stx, sty);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = synergyArc.glowAlpha * 0.88;
        ctx.lineWidth = Math.max(1.8, cellSize * 0.036);
        ctx.stroke();

        for (let sb = 0; sb < 2; sb++) {
          const u = (synergyArc.beadPhase + sb * 0.5) % 1;
          const inv = 1 - u;
          const bx = inv * inv * sfx + 2 * inv * u * smx + u * u * stx;
          const by = inv * inv * sfy + 2 * inv * u * smy + u * u * sty;
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(vfx.time * 5.2 + sb * Math.PI);
          ctx.globalAlpha = Math.sin(u * Math.PI) * synergyArc.glowAlpha;
          drawCachedFourPointStar(
            ctx,
            Math.max(4, cellSize * 0.1) * synergyArc.pulseScale,
            sb === 0 ? synergyArc.secondaryColor : '#ffffff',
          );
          ctx.restore();
        }
        ctx.restore();
      }
      if (preview.isCombo) {
        ctx.save();
        ctx.fillStyle = haloState.primaryColor;
        ctx.strokeStyle = haloState.secondaryColor;
        ctx.lineWidth = 3.0;
        for (const pos of [selected, previewPartner]) {
          const px = originX + pos.col * cellSize + 3;
          const py = originY + pos.row * cellSize + 3;
          const pw = cellSize - 6;
          ctx.globalAlpha = haloState.fillAlpha;
          drawRoundedRect(ctx, px, py, pw, pw, 10);
          ctx.fill();
          ctx.globalAlpha = haloState.strokeAlpha;
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    if (preview?.valid && !preview.isCombo && preview.matchedCells.length >= 3) {
      const hasSpecial = preview.spawnSpecial !== 'none';
      const haloState = computeSwapPreviewHaloState(
        vfx.time,
        false,
        hasSpecial,
        preview.matchedCells.length,
      );
      ctx.save();
      ctx.fillStyle = haloState.primaryColor;
      ctx.strokeStyle = haloState.secondaryColor;
      ctx.lineWidth = hasSpecial ? 2.6 : 2.1;
      for (let mi = 0; mi < preview.matchedCells.length; mi++) {
        const pos = preview.matchedCells[mi];
        const px = originX + pos.col * cellSize + 3;
        const py = originY + pos.row * cellSize + 3;
        const pw = cellSize - 6;
        ctx.globalAlpha = haloState.fillAlpha;
        drawRoundedRect(ctx, px, py, pw, pw, 9);
        ctx.fill();
        if (SHOW_YELLOW_ITEM_BORDER || !hasSpecial) {
          ctx.globalAlpha = haloState.strokeAlpha;
          ctx.stroke();
        }

        if (vfx.particleLevel !== 'off' && haloState.cornerGlintScale > 0) {
          ctx.save();
          ctx.translate(px + pw - 5, py + 5);
          ctx.rotate(vfx.time * 3.4 + mi * 0.9);
          ctx.globalAlpha = haloState.strokeAlpha * 0.92;
          drawCachedFourPointStar(
            ctx,
            Math.max(3.2, cellSize * 0.072) * haloState.cornerGlintScale,
            hasSpecial ? '#fef08a' : '#ffffff',
          );
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (hasSpecial && preview.spawnPos) {
        const forgeOrbit = computeSpecialForgeOrbitState(vfx.time, preview.spawnSpecial);
        if (forgeOrbit.active) {
          const fcx = originX + (preview.spawnPos.col + 0.5) * cellSize;
          const fcy = originY + (preview.spawnPos.row + 0.5) * cellSize;
          const orbitR = cellSize * forgeOrbit.orbitRadiusRatio;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = forgeOrbit.ringAlpha * 0.62;
          ctx.strokeStyle = forgeOrbit.primaryColor;
          ctx.lineWidth = Math.max(1.8, cellSize * 0.042);
          ctx.setLineDash([cellSize * 0.14, cellSize * 0.1]);
          ctx.lineDashOffset = -vfx.time * 24;
          ctx.beginPath();
          ctx.arc(fcx, fcy, orbitR * forgeOrbit.ringScale, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          for (let si = 0; si < forgeOrbit.sparkCount; si++) {
            const ang = forgeOrbit.orbitAngle + (Math.PI * 2 * si) / forgeOrbit.sparkCount;
            const sx = fcx + Math.cos(ang) * orbitR;
            const sy = fcy + Math.sin(ang) * orbitR;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(ang * 1.5);
            ctx.globalAlpha = forgeOrbit.ringAlpha;
            drawCachedFourPointStar(
              ctx,
              Math.max(4, cellSize * 0.105),
              si % 2 === 0 ? forgeOrbit.secondaryColor : forgeOrbit.primaryColor,
            );
            ctx.restore();
          }
          ctx.restore();
        }
        const badgeLabel =
          preview.spawnSpecial === 'color-bomb'
            ? '★ BOMB'
            : preview.spawnSpecial === 'wrapped'
              ? '★ BLAST'
              : preview.spawnSpecial === 'fish'
                ? '★ FISH'
                : '★ STRIPE';
        const badgeFont = `800 ${Math.max(10, Math.round(cellSize * 0.19))}px "Plus Jakarta Sans", sans-serif`;
        const tw = getCachedTextWidth(ctx, badgeFont, badgeLabel) + 12;
        const bh = Math.max(17, Math.round(cellSize * 0.3));
        const bx = Math.max(
          originX + tw * 0.5 + 4,
          Math.min(originX + metrics.boardWidth - tw * 0.5 - 4, originX + (preview.spawnPos.col + 0.5) * cellSize),
        );
        const by = Math.max(
          originY + bh * 0.5 + 4,
          originY + preview.spawnPos.row * cellSize - 6,
        );
        const badgePulse = 1 + Math.sin(vfx.time * 6.2) * 0.035;
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(badgePulse, badgePulse);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
        drawRoundedRect(ctx, -tw * 0.5, -bh * 0.5 + 2, tw, bh, bh * 0.5);
        ctx.fill();
        ctx.fillStyle =
          preview.spawnSpecial === 'color-bomb'
            ? '#7e22ce'
            : preview.spawnSpecial === 'wrapped'
              ? '#d97706'
              : preview.spawnSpecial === 'fish'
                ? '#059669'
                : '#0284c7';
        drawRoundedRect(ctx, -tw * 0.5, -bh * 0.5, tw, bh, bh * 0.5);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
        drawRoundedRect(ctx, -tw * 0.44, -bh * 0.42, tw * 0.88, bh * 0.36, bh * 0.2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.lineWidth = 1.5;
        drawRoundedRect(ctx, -tw * 0.5, -bh * 0.5, tw, bh, bh * 0.5);
        ctx.stroke();
        ctx.font = badgeFont;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeLabel, 0, 0.5);
        ctx.restore();
      }
      ctx.restore();
    } else if (preview?.valid && preview.isCombo) {
      const comboZone = preview.blast;
      if (comboZone && comboZone.cells.length > 0) {
        const pulse = 0.55 + 0.45 * Math.sin(vfx.time * 10.5);
        const fillAlpha = 0.12 + pulse * 0.09;
        const strokeAlpha = 0.56 + pulse * 0.34;
        ctx.save();
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 2.1;
        for (const pos of comboZone.cells) {
          const px = originX + pos.col * cellSize + 3;
          const py = originY + pos.row * cellSize + 3;
          const pw = cellSize - 6;
          ctx.globalAlpha = fillAlpha;
          drawRoundedRect(ctx, px, py, pw, pw, 9);
          ctx.fill();
          ctx.globalAlpha = strokeAlpha;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        const comboFont = `800 ${Math.max(10, Math.round(cellSize * 0.19))}px "Plus Jakarta Sans", sans-serif`;
        const tw = getCachedTextWidth(ctx, comboFont, comboZone.label) + 14;
        const bh = Math.max(18, Math.round(cellSize * 0.31));
        const bx = Math.max(
          originX + tw * 0.5 + 4,
          Math.min(originX + metrics.boardWidth - tw * 0.5 - 4, originX + (previewPartner.col + 0.5) * cellSize),
        );
        const by = Math.max(
          originY + bh * 0.5 + 4,
          originY + previewPartner.row * cellSize - 6,
        );
        const grad = ctx.createLinearGradient(bx - tw * 0.5, by, bx + tw * 0.5, by);
        grad.addColorStop(0, '#f59e0b');
        grad.addColorStop(0.5, '#ec4899');
        grad.addColorStop(1, '#8b5cf6');
        ctx.fillStyle = grad;
        drawRoundedRect(ctx, bx - tw * 0.5, by - bh * 0.5, tw, bh, bh * 0.5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(comboZone.label, bx, by + 0.5);
        ctx.restore();
      }
    }
  } else if (!armedBooster) {
    // 3d. Single-Special Blast Footprint Preview when selecting or hovering a Striped/Wrapped candy
    const singleFocus = selected ?? hovered;
    if (singleFocus) {
      const singleZone = computeSingleSpecialPreviewCells(grid, singleFocus);
      if (singleZone && singleZone.cells.length > 0) {
        const isSelectedFocus = Boolean(
          selected && selected.row === singleFocus.row && selected.col === singleFocus.col,
        );
        const pulse = 0.55 + 0.45 * Math.sin(vfx.time * 8.5);
        const isWrapped = singleZone.special === 'wrapped';
        const fillAlpha = isWrapped
          ? (isSelectedFocus ? 0.11 : 0.06) + pulse * 0.06
          : (isSelectedFocus ? 0.1 : 0.055) + pulse * 0.055;
        const strokeAlpha = isWrapped
          ? (isSelectedFocus ? 0.56 : 0.34) + pulse * 0.24
          : (isSelectedFocus ? 0.54 : 0.32) + pulse * 0.24;
        ctx.save();
        ctx.fillStyle = isWrapped ? '#fb923c' : '#38bdf8';
        ctx.strokeStyle = isWrapped ? '#fdba74' : '#7dd3fc';
        ctx.lineWidth = isSelectedFocus ? 1.9 : 1.3;
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -vfx.time * 24;
        for (const pos of singleZone.cells) {
          const px = originX + pos.col * cellSize + 3.5;
          const py = originY + pos.row * cellSize + 3.5;
          const pw = cellSize - 7;
          ctx.globalAlpha = fillAlpha;
          drawRoundedRect(ctx, px, py, pw, pw, 8);
          ctx.fill();
          ctx.globalAlpha = strokeAlpha;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
        if (isSelectedFocus) {
          const tag = `⚡ ${singleZone.label} · 2× TAP`;
          const tagFont = `800 ${Math.max(10, Math.round(cellSize * 0.175))}px "Plus Jakarta Sans", sans-serif`;
          const tw = getCachedTextWidth(ctx, tagFont, tag) + 12;
          const bh = Math.max(17, Math.round(cellSize * 0.29));
          const bx = Math.max(
            originX + tw * 0.5 + 4,
            Math.min(originX + metrics.boardWidth - tw * 0.5 - 4, originX + (singleFocus.col + 0.5) * cellSize),
          );
          const by = Math.max(
            originY + bh * 0.5 + 4,
            originY + singleFocus.row * cellSize - 6,
          );
          ctx.fillStyle = isWrapped ? '#ea580c' : '#0284c7';
          drawRoundedRect(ctx, bx - tw * 0.5, by - bh * 0.5, tw, bh, bh * 0.5);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tag, bx, by + 0.5);
        }
        ctx.restore();
      }
    }
  }

  if (bufferedSwap) {
    const pulse = 0.55 + 0.45 * Math.sin(vfx.time * 14);
    const fx = originX + (bufferedSwap.from.col + 0.5) * cellSize;
    const fy = originY + (bufferedSwap.from.row + 0.5) * cellSize;
    const tx = originX + (bufferedSwap.to.col + 0.5) * cellSize;
    const ty = originY + (bufferedSwap.to.row + 0.5) * cellSize;
    const midX = (fx + tx) * 0.5;
    const midY = (fy + ty) * 0.5;
    const ang = Math.atan2(ty - fy, tx - fx);
    ctx.save();
    const fillRgba = vTheme.isDark
      ? `rgba(34, 211, 238, ${(0.12 + pulse * 0.08).toFixed(3)})`
      : `rgba(250, 204, 21, ${(0.16 + pulse * 0.09).toFixed(3)})`;
    const strokeRgba = vTheme.isDark
      ? `rgba(103, 232, 249, ${(0.65 + pulse * 0.32).toFixed(3)})`
      : SHOW_YELLOW_ITEM_BORDER
        ? `rgba(254, 240, 138, ${(0.75 + pulse * 0.25).toFixed(3)})`
        : `rgba(255, 255, 255, ${(0.75 + pulse * 0.25).toFixed(3)})`;
    ctx.fillStyle = fillRgba;
    ctx.strokeStyle = strokeRgba;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -vfx.time * 32;
    for (const pos of [bufferedSwap.from, bufferedSwap.to]) {
      drawRoundedRect(
        ctx,
        originX + pos.col * cellSize + 3,
        originY + pos.row * cellSize + 3,
        cellSize - 6,
        cellSize - 6,
        9,
      );
      ctx.fill();
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Directional swap bridge + animated chevron arrow
    ctx.strokeStyle = strokeRgba;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    const arrowShift = Math.sin(vfx.time * 16) * (cellSize * 0.06);
    ctx.save();
    ctx.translate(midX + Math.cos(ang) * arrowShift, midY + Math.sin(ang) * arrowShift);
    ctx.rotate(ang);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-4, -5.5);
    ctx.lineTo(-1.5, 0);
    ctx.lineTo(-4, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Compact NEXT pill clamped inside board frame
    const tag = 'NEXT';
    ctx.font = `900 ${Math.max(9, Math.round(cellSize * 0.16))}px "Plus Jakarta Sans", sans-serif`;
    const tw = ctx.measureText(tag).width + 10;
    const bh = Math.max(15, Math.round(cellSize * 0.24));
    const bx = Math.max(
      originX + tw * 0.5 + 4,
      Math.min(originX + metrics.boardWidth - tw * 0.5 - 4, midX),
    );
    const by = Math.max(
      originY + bh * 0.5 + 4,
      Math.min(originY + metrics.boardHeight - bh * 0.5 - 4, midY - cellSize * 0.34),
    );
    ctx.fillStyle = vTheme.isDark ? '#0284c7' : '#d97706';
    drawRoundedRect(ctx, bx - tw * 0.5, by - bh * 0.5, tw, bh, bh * 0.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, bx, by + 0.5);
    ctx.restore();
  }

  // 3e. Under-Candy Interactive Practice Formation Rail & Illuminated Tile Pedestals
  // Shared practice choreography state so under-candy channels, live candies, and foreground cues stay frame-locked
  const hasPracticeSpotlight = Boolean(
    tutorialHighlight &&
      (tutorialHighlight.focusCells.length > 0 ||
        (tutorialHighlight.swapFrom && tutorialHighlight.swapTo)),
  );
  const activePracticeCache =
    hasPracticeSpotlight && tutorialHighlight ? getCachedTutorialFormation(tutorialHighlight) : null;
  // A new lesson and a retry both start at the pickup, independent of the
  // title-screen clock. Pause the demonstration as soon as the player takes over.
  const practiceTime = vfx.reducedMotion ? 0.22 : Math.max(0, vfx.time - vfx.practiceStartTime);
  const dragFeedback = tutorialHighlight?.swapFrom && tutorialHighlight.swapTo
    ? computePracticeDragFeedback(selected, dragTarget, tutorialHighlight.swapFrom, tutorialHighlight.swapTo, practiceTime)
    : null;
  const activePracticeSwipe = dragFeedback
    ? computeTutorialSwipePhase(selected ? 0 : practiceTime)
    : null;
  const activePracticeGhost = activePracticeSwipe
    ? computePracticeGhostSwapPreview(activePracticeSwipe)
    : null;
  // The demonstration only plays while the player's hands are off the board.
  const practiceDemo =
    activePracticeSwipe && !selected && !vfx.reducedMotion ? computePracticeDemo(practiceTime) : null;
  const practiceCarrying = practiceDemo !== null && (activePracticeSwipe?.glideU ?? 0) > 0;
  const practiceBlast = tutorialHighlight?.blast ?? null;
  const activePracticeNudge = vfx.practiceNudge
    ? computePracticeNudgePulse(vfx.practiceNudge.life, vfx.practiceNudge.maxLife)
    : null;

  // Placed directly beneath the candies so rose-crimson Starburst Nova vortices & stepping pearls
  // illuminate focused practice tiles cleanly without obscuring candy artwork.
  if (hasPracticeSpotlight && tutorialHighlight && activePracticeCache) {
    const preLandingFlare = activePracticeGhost?.landingFlare ?? 0;
    const preFormation = activePracticeCache.formation;
    const nudgeBoost = activePracticeNudge?.active ? activePracticeNudge.spotlightBoost : 0;

    ctx.save();
    // Cohesive glass-pearl formation cushions with top bevel & crisp role-distinct frames
    for (let fi = 0; fi < activePracticeCache.focusKeys.length; fi++) {
      const entry = activePracticeCache.focusKeys[fi];
      const { row: rr, col: cc, isPrimary, isFrom, isTo } = entry;
      if (!grid[rr]?.[cc]?.active) continue;
      const ignition = computePracticeFormationIgnitionWave(
        { row: rr, col: cc },
        tutorialHighlight.swapTo ?? null,
        preLandingFlare,
        practiceTime,
      );
      const tx = originX + cc * cellSize + 2;
      const ty = originY + rr * cellSize + 2;
      const tw = cellSize - 4;
      const pulse = 0.5 + 0.5 * Math.sin(practiceTime * 4.2 + fi * 0.65);
      const tileAlpha = Math.min(
        0.64,
        (isFrom ? 0.36 : isTo ? 0.32 : 0.24) + pulse * 0.08 + preLandingFlare * 0.14 + ignition.flashAlpha * 0.18 + nudgeBoost * 0.14,
      );
      const tileGrad = ctx.createLinearGradient(tx, ty, tx, ty + tw);
      if (dragFeedback?.aligned && (isFrom || isTo)) {
        tileGrad.addColorStop(0, `rgba(52, 211, 153, ${Math.min(0.68, tileAlpha + 0.1).toFixed(3)})`);
        tileGrad.addColorStop(1, `rgba(16, 185, 129, ${(tileAlpha * 0.72).toFixed(3)})`);
      } else if (isFrom) {
        tileGrad.addColorStop(0, `rgba(251, 113, 133, ${tileAlpha.toFixed(3)})`);
        tileGrad.addColorStop(1, `rgba(225, 29, 72, ${(tileAlpha * 0.92).toFixed(3)})`);
      } else if (isTo) {
        tileGrad.addColorStop(0, `rgba(254, 240, 138, ${(tileAlpha * 0.92).toFixed(3)})`);
        tileGrad.addColorStop(1, `rgba(244, 63, 94, ${(tileAlpha * 0.85).toFixed(3)})`);
      } else {
        tileGrad.addColorStop(0, `rgba(251, 113, 133, ${(tileAlpha * 0.9).toFixed(3)})`);
        tileGrad.addColorStop(1, `rgba(225, 29, 72, ${(tileAlpha * 0.78).toFixed(3)})`);
      }
      ctx.fillStyle = tileGrad;
      drawRoundedRect(ctx, tx, ty, tw, tw, 10);
      ctx.fill();

      // The candy to pick up really glows, as the lesson text promises.
      if (isFrom && !practiceCarrying) {
        const glow = grid[rr][cc].candy;
        const light = glow ? CANDY_PALETTE[glow.color].light : '#fef08a';
        drawBlurredCircle(
          ctx, tx + tw * 0.5, ty + tw * 0.5, cellSize * (0.66 + pulse * 0.1),
          '#fde047', 0.62 + pulse * 0.3, light, 0.4,
        );
      }

      // Subtle inner rose-pearl bevel border unifying the highlighted practice tiles
      ctx.strokeStyle = dragFeedback?.aligned && (isFrom || isTo)
        ? `rgba(167, 243, 208, ${Math.min(0.96, 0.72 + pulse * 0.2).toFixed(3)})`
        : isPrimary
          ? `rgba(255, 241, 242, ${Math.min(0.94, 0.62 + pulse * 0.2 + preLandingFlare * 0.2).toFixed(3)})`
          : `rgba(253, 164, 175, ${Math.min(0.84, 0.44 + pulse * 0.18 + preLandingFlare * 0.22).toFixed(3)})`;
      ctx.lineWidth = isPrimary ? 2.2 : 1.5;
      ctx.stroke();

      // Crisp corner royal brackets around source / target swap handles
      if (isFrom || isTo) {
        const bLen = Math.max(7, cellSize * 0.17);
        const pad = 2.5;
        ctx.save();
        ctx.strokeStyle = dragFeedback?.aligned
          ? '#a7f3d0'
          : isFrom
            ? SHOW_YELLOW_ITEM_BORDER
              ? '#fef08a'
              : '#ffffff'
            : '#ffe4e6';
        ctx.lineWidth = Math.max(2.0, cellSize * 0.042);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const lx = tx + pad;
        const rx = tx + tw - pad;
        const ty0 = ty + pad;
        const by0 = ty + tw - pad;
        ctx.beginPath();
        ctx.moveTo(lx, ty0 + bLen); ctx.lineTo(lx, ty0); ctx.lineTo(lx + bLen, ty0);
        ctx.moveTo(rx - bLen, ty0); ctx.lineTo(rx, ty0); ctx.lineTo(rx, ty0 + bLen);
        ctx.moveTo(lx, by0 - bLen); ctx.lineTo(lx, by0); ctx.lineTo(lx + bLen, by0);
        ctx.moveTo(rx - bLen, by0); ctx.lineTo(rx, by0); ctx.lineTo(rx, by0 - bLen);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;

    // Discrete rose-gold conduits connecting pattern cells underneath candies (pastel-safe source-over + star pearls)
    // The rail joins candies, so it leaves the board while the demonstration has cleared them.
    // The farthest candies come back last, so the rail waits for them too.
    const railShown = !practiceDemo ||
      Math.min(practiceDemo.matchScale, computePracticeCellPose(practiceTime, 4, null).scaleX) > 0.5;
    if (railShown && preFormation.edges.length > 0 && vfx.particleLevel !== 'off') {
      ctx.save();
      const railSurge = 1 + preLandingFlare * 0.55 + nudgeBoost * 0.35;

      for (let ei = 0; ei < preFormation.edges.length; ei++) {
        const edge = preFormation.edges[ei];
        const ax = originX + (edge.a.col + 0.5) * cellSize;
        const ay = originY + (edge.a.row + 0.5) * cellSize;
        const bx = originX + (edge.b.col + 0.5) * cellSize;
        const by = originY + (edge.b.row + 0.5) * cellSize;
        const railPulse = computePracticeFormationRailPulse(practiceTime, ei, preFormation.edges.length);
        const edx = bx - ax;
        const edy = by - ay;

        // Animated electric lightning bolt linking pattern cells cleanly
        const boltColor = preLandingFlare > 0.35 ? '#facc15' : '#f43f5e';
        const railBolt = buildRoyalElectricBoltPath(
          ax,
          ay,
          bx,
          by,
          practiceTime,
          Math.max(16, cellSize * 0.42),
          19.7 + ei * 11.3,
          0.78,
          true,
        );
        ctx.globalCompositeOperation = 'source-over';
        strokeRoyalElectricBolt(
          ctx,
          railBolt.main,
          boltColor,
          Math.max(1.8, cellSize * 0.056) * Math.min(1.35, railSurge),
          Math.min(0.96, 0.78 * railSurge),
        );
        for (let bi = 0; bi < railBolt.branches.length; bi++) {
          strokeRoyalElectricBolt(
            ctx,
            railBolt.branches[bi],
            boltColor,
            Math.max(1.0, cellSize * 0.03),
            Math.min(0.8, 0.56 * railSurge),
          );
        }

        const beadX = ax + edx * railPulse.u;
        const beadY = ay + edy * railPulse.u;
        const beadR = Math.max(3.4, cellSize * 0.072) * railPulse.beadScale * (1 + preLandingFlare * 0.28);
        ctx.globalAlpha = 1;
        drawBlurredCircle(ctx, beadX, beadY, beadR * 1.45, boltColor, railPulse.beadAlpha * 0.62, '#ffffff', 0.34);
      }

      // Luminous ignition anchors & expanding shock rings under each pattern cell
      if (preFormation.patternCells.length > 0) {
        for (let pi = 0; pi < preFormation.patternCells.length; pi++) {
          const pc = preFormation.patternCells[pi];
          const pcx = originX + (pc.col + 0.5) * cellSize;
          const pcy = originY + (pc.row + 0.5) * cellSize;
          const beacon = computePracticeBeaconPulse(practiceTime, preLandingFlare, pi);
          const ignition = computePracticeFormationIgnitionWave(
            pc,
            tutorialHighlight.swapTo ?? null,
            preLandingFlare,
            practiceTime,
          );
          const nodeR = Math.max(3.2, cellSize * 0.078) * beacon.nodeScale * (1 + ignition.starBurstScale * 0.44);

          if (ignition.flashAlpha > 0.08 || preLandingFlare > 0.1) {
            const ringIntensity = Math.max(ignition.flashAlpha, preLandingFlare * 0.65);
            ctx.save();
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = ignition.waveIntensity > 0.35 ? '#facc15' : '#fb7185';
            ctx.globalAlpha = Math.min(0.88, ringIntensity * 0.8);
            ctx.lineWidth = Math.max(1.6, cellSize * 0.042);
            ctx.beginPath();
            ctx.arc(pcx, pcy, cellSize * (0.28 + (1 - ringIntensity) * 0.18), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          ctx.save();
          ctx.translate(pcx, pcy);
          ctx.rotate(practiceTime * 1.6 + pi * 0.6);
          ctx.globalAlpha = Math.min(1, beacon.nodeAlpha * 0.78 + ignition.flashAlpha * 0.28);
          drawCachedFourPointStar(ctx, nodeR * 1.55, ignition.waveIntensity > 0.35 ? '#facc15' : '#f43f5e');
          ctx.globalAlpha = Math.min(1, beacon.nodeAlpha * 0.96 + ignition.flashAlpha * 0.2);
          drawCachedFourPointStar(ctx, nodeR * 0.86, '#ffffff');
          ctx.restore();

          if (preLandingFlare > 0.04) {
            drawBlurredCircle(
              ctx,
              pcx,
              pcy,
              cellSize * (0.4 + (1 - preLandingFlare) * 0.12),
              '#f43f5e',
              preLandingFlare * 0.28,
              '#fef08a',
              0.24,
            );
          }
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Swap paths run under the candies, using the same clock and pose as the board.
  if (vfx.particleLevel !== 'off' && !vfx.reducedMotion) {
    for (const arc of vfx.swapArcs) drawSwapWake(ctx, arc, vfx.particleLevel === 'full');
  }

  const winWave = vfx.winWave;
  const winCenterRow = (grid.length - 1) / 2;
  const winCenterCol = ((grid[0]?.length ?? 1) - 1) / 2;
  if (winWave) {
    ctx.save();
    ctx.fillStyle = '#fde047';
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (!grid[r][c].active) continue;
        const { glow } = computeWinHop(winWave.life, Math.hypot(r - winCenterRow, c - winCenterCol));
        if (glow <= 0.01) continue;
        ctx.globalAlpha = glow * 0.6;
        drawRoundedRect(ctx, originX + c * cellSize + 2, originY + r * cellSize + 2, cellSize - 4, cellSize - 4, 9);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  const practiceWin = vfx.practiceWin;
  const winState = practiceWin ? computePracticeWin(practiceWin.life) : null;
  const winSpot = practiceWin ? findPracticeWinSpot(grid, practiceWin.target, practiceWin.special) : null;
  if (practiceWin?.special && winState && winSpot) {
    // Behind the candies, so the new special stays crisp on top of its sunburst.
    drawPracticeResultRays(
      ctx, originX + (winSpot.col + 0.5) * cellSize, originY + (winSpot.row + 0.5) * cellSize,
      cellSize * 1.3, winState.rays, vfx.time,
    );
  }

  // Striped candy beams run behind items and stay clipped strictly inside the active board interior.
  const clipToTiles = () => {
    ctx.beginPath();
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (!grid[r][c]?.active) continue;
        const left = isCellActive(r, c - 1) ? 0 : 1.5;
        const top = isCellActive(r - 1, c) ? 0 : 1.5;
        const right = isCellActive(r, c + 1) ? 0 : 1.5;
        const bottom = isCellActive(r + 1, c) ? 0 : 1.5;
        ctx.rect(
          originX + c * cellSize + left,
          originY + r * cellSize + top,
          cellSize - left - right,
          cellSize - top - bottom,
        );
      }
    }
    ctx.clip();
  };

  // Light from beams, blasts and breaking candies falls on the tiles around them, under the beams.
  // Left out for reduced motion, where the board should not flash.
  const lights =
    vfx.particleLevel === 'off' || vfx.reducedMotion ? [] : collectBoardLights(vfx, metrics, boardLights);
  if (lights.length > 0) {
    ctx.save();
    clipToTiles();
    drawBoardLights(ctx, lights, metrics);
    ctx.restore();
  }

  if (vfx.lasers.length > 0) {
    for (const laser of vfx.lasers) {
      if (laser.minIdx === undefined || laser.maxIdx === undefined) {
        if (laser.orientation === 'h') {
          const rowCells = grid[laser.row];
          if (rowCells) {
            let minC = laser.col;
            let maxC = laser.col;
            for (let c = 0; c < rowCells.length; c++) {
              if (rowCells[c]?.active) {
                minC = Math.min(minC, c);
                maxC = Math.max(maxC, c);
              }
            }
            laser.minIdx = minC;
            laser.maxIdx = maxC;
          }
        } else {
          let minR = laser.row;
          let maxR = laser.row;
          for (let r = 0; r < grid.length; r++) {
            if (grid[r]?.[laser.col]?.active) {
              minR = Math.min(minR, r);
              maxR = Math.max(maxR, r);
            }
          }
          laser.minIdx = minR;
          laser.maxIdx = maxR;
        }
      }
    }
    ctx.save();
    clipToTiles();
    renderRoyalEffects(ctx, vfx, metrics, CANDY_PALETTE, 'striped');
    ctx.restore();
  }

  // 4. Candies (draw selected last so it lifts cleanly above neighbors)
  let topRenderCandy: {
    candy: CandyPiece;
    r: number;
    c: number;
    scale: number;
    isSelected: boolean;
  } | null = null;

  // Draw the moving pair after its neighbours, with the held candy on top
  // in all four directions. A rejected swap keeps the original slots.
  const pair = motion?.swapPair;
  const exchanging = motion?.phase === 'swapping';
  const moving = pair ? (exchanging ? [pair.a, pair.b] : [pair.b, pair.a]) : null;
  const lift = pair && exchanging && !vfx.reducedMotion ? Math.sin(pair.progress * Math.PI) ** 2 : 0;
  for (let row = 0; row < grid.length + (moving ? 1 : 0); row++) {
    const overlay = row === grid.length ? moving : null;
    const count = overlay ? overlay.length : grid[row].length;
    for (let col = 0; col < count; col++) {
      const r = overlay ? overlay[col].row : row;
      const c = overlay ? overlay[col].col : col;
      if (!overlay && pair && (
        (r === pair.a.row && c === pair.a.col) || (r === pair.b.row && c === pair.b.col)
      )) continue;
      const cell = grid[r][c];
      if (!cell.active) continue;

      // Solid Multi-Layer Swirl Frosting (icing) & Falling Licorice Swirl (licorice)
      if (!cell.candy) {
        const cellX = originX + c * cellSize;
        const cellY = originY + r * cellSize;
        const isBlockHovered = hovered?.row === r && hovered?.col === c && armedBooster === 'hammer';

        const solidShake = hasObstacleShake ? obstacleShakeMap.get(r * 32 + c) : undefined;
        const solidHit = hasObstacleHits ? obstacleHitMap.get(r * 32 + c) : undefined;
        const solidThreat =
          threatActionCells.length > 0
            ? computeObstacleProximityThreat({ row: r, col: c }, threatActionCells, vfx.time, threatIsCombo)
            : null;
        const hasThreat = solidThreat !== null && solidThreat.active;
        const blastShift = vfx.blastJolts.length > 0 ? computeBlockShift(vfx.blastJolts, r, c) : null;
        const solidFrost = getSolidFrostObstacle(cell);
        if (solidFrost) {
          const layers = cell.obstacle[solidFrost];
          const maxLayers = OBSTACLE_CLEAR_GUIDE[solidFrost].maxLayers;
          const dmgGlint = computeObstacleDamagedGlint(layers, maxLayers, vfx.time, r * 7.3 + c * 11.9);
          if (solidShake || solidHit || hasThreat || blastShift) {
            const scx = cellX + cellSize * 0.5;
            const scy = cellY + cellSize * 0.5;
            ctx.save();
            ctx.translate(
              scx +
                (solidShake ? solidShake.dx : 0) +
                (solidHit ? solidHit.impact.offsetXRatio * cellSize : 0) +
                (blastShift ? blastShift.dx * cellSize : 0) +
                (hasThreat ? solidThreat.dxRatio * cellSize : 0),
              scy +
                (solidShake ? solidShake.dy : 0) +
                (solidHit ? solidHit.impact.offsetYRatio * cellSize : 0) +
                (blastShift ? blastShift.dy * cellSize : 0) +
                (hasThreat ? solidThreat.dyRatio * cellSize : 0),
            );
            const totalRot =
              (solidShake ? solidShake.rot : 0) +
              (solidHit ? solidHit.impact.rotRad : 0) +
              (blastShift ? blastShift.rot : 0) +
              (hasThreat ? solidThreat.rotRad : 0);
            if (Math.abs(totalRot) > 0.0005) ctx.rotate(totalRot);
            if (solidHit) {
              ctx.scale(solidHit.impact.scaleX, solidHit.impact.scaleY);
            }
            ctx.translate(-scx, -scy);
            drawSolidFrostBlocker(ctx, solidFrost, cellX, cellY, cellSize, layers, vfx.time);
            if (dmgGlint.active) {
              ctx.save();
              ctx.globalAlpha = dmgGlint.crackAlpha * 0.65;
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
              ctx.lineWidth = 1.25;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(cellX + cellSize * 0.26, cellY + cellSize * 0.24);
              ctx.lineTo(cellX + cellSize * 0.48, cellY + cellSize * 0.49);
              ctx.lineTo(cellX + cellSize * 0.72, cellY + cellSize * 0.36);
              ctx.moveTo(cellX + cellSize * 0.48, cellY + cellSize * 0.49);
              ctx.lineTo(cellX + cellSize * 0.6, cellY + cellSize * 0.76);
              ctx.stroke();
              ctx.restore();
            }
            if (solidHit) {
              drawObstacleHitImpactOverlay(
                ctx,
                cellX + 2,
                cellY + 2,
                cellSize - 4,
                solidHit.hit,
                solidHit.impact,
              );
            }
            if (solidShake) {
              ctx.strokeStyle = `rgba(251, 146, 60, ${solidShake.pulseAlpha.toFixed(2)})`;
              ctx.lineWidth = 2.6;
              drawRoundedRect(ctx, cellX + 2, cellY + 2, cellSize - 4, cellSize - 4, 9);
              ctx.stroke();
            } else if (hasThreat) {
              ctx.save();
              ctx.globalAlpha = solidThreat.rimAlpha;
              ctx.strokeStyle = solidThreat.rimColor;
              ctx.lineWidth = 2.4;
              drawRoundedRect(ctx, cellX + 2.5, cellY + 2.5, cellSize - 5, cellSize - 5, 9);
              ctx.stroke();
              ctx.restore();
            }
            ctx.restore();
          } else {
            drawSolidFrostBlocker(ctx, solidFrost, cellX, cellY, cellSize, layers, vfx.time);
            if (dmgGlint.active) {
              ctx.save();
              ctx.globalAlpha = dmgGlint.crackAlpha * 0.62;
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
              ctx.lineWidth = 1.25;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(cellX + cellSize * 0.26, cellY + cellSize * 0.24);
              ctx.lineTo(cellX + cellSize * 0.48, cellY + cellSize * 0.49);
              ctx.lineTo(cellX + cellSize * 0.72, cellY + cellSize * 0.36);
              ctx.moveTo(cellX + cellSize * 0.48, cellY + cellSize * 0.49);
              ctx.lineTo(cellX + cellSize * 0.6, cellY + cellSize * 0.76);
              ctx.stroke();
              ctx.restore();
            }
          }
        }

        if (cell.obstacle.ice > 0) {
          drawCrystalIceOverlay(ctx, cellX, cellY, cellSize, cell.obstacle.ice, vfx.time);
          if (cell.obstacle.ice >= 2) {
            drawUnderlayLayerCrest(
              ctx,
              cellX + 1,
              cellY + 1,
              cellSize - 2,
              cell.obstacle,
              vfx.time,
              r * 11 + c * 17,
            );
          }
        }
        if (isBlockHovered && (solidFrost !== null || cell.obstacle.ice > 0)) {
          drawObstacleTargetBrackets(ctx, cellX, cellY, cellSize, vfx.time, true);
        }
        continue;
      }

      const candy = cell.candy;
      const glide = motion?.shuffleGlides?.get(candy.id);
      const entering = motion?.entryDelays?.has(candy.id);
      const inTransit = overlay || glide || entering;
      const isSelected = !inTransit && selected?.row === r && selected?.col === c;
      const isHovered = !inTransit && hovered?.row === r && hovered?.col === c && !isSelected;

      if (isSelected) {
        topRenderCandy = {
          candy,
          r,
          c,
          scale: 1.12 + Math.sin(vfx.time * 8.5) * 0.045,
          isSelected: true,
        };
        continue;
      }



      const blastOffX = (candy.blastX ?? 0) * cellSize;
      const blastOffY = (candy.blastY ?? 0) * cellSize;

      let hintOffX = 0;
      let hintOffY = 0;
      let hintScale = 1;
      let hintTilt = 0;
      if (hint && hintNudge) {
        if (hint.from.row === r && hint.from.col === c) {
          hintOffX = hintNudge.fromDx * cellSize;
          hintOffY = hintNudge.fromDy * cellSize;
          hintScale = 1 + hintNudge.scaleBoost;
          hintTilt = hintNudge.tilt;
        } else if (hint.to.row === r && hint.to.col === c) {
          hintOffX = hintNudge.toDx * cellSize;
          hintOffY = hintNudge.toDy * cellSize;
          hintScale = 1 + hintNudge.scaleBoost;
          hintTilt = -hintNudge.tilt;
        }
      }

      let dragOffX = 0;
      let dragOffY = 0;
      let dragScale = 1;
      let dragTilt = 0;
      if (dragTarget && selected && dragTarget.row === r && dragTarget.col === c) {
        const ant = computeDragAnticipation(selected, dragTarget, vfx.time);
        dragOffX = ant.partnerDx * cellSize;
        dragOffY = ant.partnerDy * cellSize;
        dragScale = ant.partnerScale;
        dragTilt = ant.partnerTilt;
      }

      const hoverLift = isHovered && !armedBooster ? -cellSize * 0.025 : 0;
      const hoverScale = isHovered && !armedBooster ? 1.048 : 1;

      const practiceMotion =
        hasPracticeSpotlight &&
        !selected &&
        !vfx.reducedMotion &&
        tutorialHighlight &&
        activePracticeCache &&
        activePracticeCache.focusMask.has((r << 5) | c) &&
        Math.abs(candy.y - r) < 0.03 &&
        Math.abs(candy.x - c) < 0.03
          ? computePracticeCandyMotion(
              r,
              c,
              activePracticeSwipe,
              activePracticeGhost,
              tutorialHighlight.swapFrom ?? null,
              tutorialHighlight.swapTo ?? null,
              activePracticeCache.formation.patternCells,
              tutorialHighlight.actionKind ?? 'swap',
              practiceTime,
            )
          : IDENTITY_PRACTICE_CANDY_MOTION;
      // Shrinks a candy for the lesson demo, or slightly once the shade reaches its row.
      let cueScale = vfx.boardDim
        ? 1 - 0.09 * computeBoardDim(vfx.boardDim.life, vfx.boardDim.liftLife, r, grid.length)
        : 1;
      let denyOffX = 0;
      let cuePose: PracticeCellPose | null = null;
      if (practiceDemo && activePracticeCache && activePracticeCache.focusMask.has((r << 5) | c)) {
        const { swapFrom, swapTo } = tutorialHighlight ?? {};
        // The dragged candy is drawn above the board, on its way to the target.
        if (practiceCarrying && swapFrom?.row === r && swapFrom.col === c) continue;
        if (!swapTo) {
          cueScale = practiceDemo.matchScale;
        } else if (swapTo.row === r && swapTo.col === c) {
          cueScale = practiceBlast?.cells.some((p) => p.row === swapFrom?.row && p.col === swapFrom.col)
            ? Math.min(practiceDemo.matchScale, practiceDemo.displacedScale)
            : practiceDemo.displacedScale;
        } else {
          const dx = swapTo.col - c;
          const dy = swapTo.row - r;
          // Effects off means no comets, so the candies shrink in place rather than fly alone.
          const pulledIn = tutorialHighlight?.resultSpecial && vfx.particleLevel !== 'off';
          cuePose = computePracticeCellPose(practiceTime, Math.abs(dx) + Math.abs(dy), pulledIn ? { dx, dy } : null);
        }
      } else if (practiceDemo && practiceBlast?.cells.some((p) => p.row === r && p.col === c)) {
        cueScale = practiceBlastScale(practiceDemo.burstU, practiceBlastReach(practiceBlast, r, c));
      }
      if (vfx.practiceNudge && !vfx.reducedMotion) {
        for (const cell of vfx.practiceNudge.denied) {
          if (cell.row === r && cell.col === c) {
            denyOffX = computePracticeDenyShake(vfx.practiceNudge.life) * cellSize;
          }
        }
      }

      const winHop = winWave
        ? computeWinHop(winWave.life, Math.hypot(r - winCenterRow, c - winCenterCol))
        : null;
      const wrappedShake = wrappedShakeMap.get(r * 32 + c);
      const breath = computeSpecialIdleBreath(vfx.time, r, c, inTransit ? 'none' : candy.special);
      const idleWave =
        !inTransit && candy.special === 'none' && Math.abs(candy.y - r) < 0.02
          ? computeCandyIdleWave(vfx.time, r, c)
          : IDENTITY_IDLE_WAVE;
      const cx =
        originX +
        (candy.x + 0.5) * cellSize +
        blastOffX +
        hintOffX +
        dragOffX +
        (practiceMotion.dxRatio + (cuePose?.dx ?? 0)) * cellSize +
        denyOffX +
        (wrappedShake?.dx ?? 0);
      const cy =
        originY +
        (candy.y + 0.5) * cellSize +
        blastOffY +
        hintOffY +
        dragOffY +
        (practiceMotion.dyRatio + (cuePose?.dy ?? 0)) * cellSize +
        (breath.bobY + idleWave.bobY) * cellSize +
        hoverLift -
        (winHop?.lift ?? 0) * cellSize +
        (wrappedShake?.dy ?? 0);

      if (isHovered && !armedBooster) {
        ctx.save();
        ctx.strokeStyle = vTheme.isDark
          ? 'rgba(165, 243, 252, 0.45)'
          : 'rgba(255, 255, 255, 0.68)';
        ctx.lineWidth = 1.8;
        drawRoundedRect(
          ctx,
          originX + c * cellSize + pad + 1,
          originY + r * cellSize + pad + 1,
          cellSize - (pad + 1) * 2,
          cellSize - (pad + 1) * 2,
          9,
        );
        ctx.stroke();
        ctx.restore();
      }

      if (isHovered && armedBooster) {
        const hx = originX + (c + 0.5) * cellSize;
        const hy = originY + (r + 0.5) * cellSize;
        ctx.save();
        drawBlurredCircle(ctx, hx, hy, cellSize * 0.56, '#fb7185', 0.34, '#fda4af', 0.28);
        drawRoundedRect(
          ctx,
          originX + c * cellSize + pad,
          originY + r * cellSize + pad,
          cellSize - pad * 2,
          cellSize - pad * 2,
          9,
        );
        ctx.strokeStyle = 'rgba(251, 113, 133, 0.85)';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        if (SHOW_YELLOW_ITEM_BORDER) {
          // Crisp tactical corner reticle when aiming an armed single-target booster
          const rx = originX + c * cellSize + pad + 3;
          const ry = originY + r * cellSize + pad + 3;
          const rw = cellSize - (pad + 3) * 2;
          const corner = Math.max(7, cellSize * 0.18);
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          // Top-left
          ctx.moveTo(rx, ry + corner);
          ctx.lineTo(rx, ry);
          ctx.lineTo(rx + corner, ry);
          // Top-right
          ctx.moveTo(rx + rw - corner, ry);
          ctx.lineTo(rx + rw, ry);
          ctx.lineTo(rx + rw, ry + corner);
          // Bottom-left
          ctx.moveTo(rx, ry + rw - corner);
          ctx.lineTo(rx, ry + rw);
          ctx.lineTo(rx + corner, ry + rw);
          // Bottom-right
          ctx.moveTo(rx + rw - corner, ry + rw);
          ctx.lineTo(rx + rw, ry + rw);
          ctx.lineTo(rx + rw, ry + rw - corner);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Smoothly materialize candies emerging from this column's own top active portal
      // so falling pieces never float over empty inactive corners of shaped boards
      const colTopRow = topActiveRows[c] >= 0 ? topActiveRows[c] : 0;
      // Only incoming refills should fade or clip at the column entrance.
      const aboveTop = overlay || glide ? 0 : colTopRow - candy.y;
      const dropAlpha = aboveTop > 0.15 ? Math.max(0, Math.min(1, 1 - (aboveTop - 0.15) * 1.15)) : 1;
      if (dropAlpha <= 0.02 || candy.scaleX <= 0.04 || candy.scaleY <= 0.04 || cueScale <= 0.04) continue;

      const needsTopClip = aboveTop > 0.02;
      const needsAlpha = dropAlpha < 0.99;
      if (needsTopClip || needsAlpha) {
        ctx.save();
        if (needsTopClip) {
          ctx.beginPath();
          ctx.rect(
            originX + c * cellSize - cellSize * 0.15,
            originY + colTopRow * cellSize - 2,
            cellSize * 1.3,
            metrics.boardHeight + cellSize * 2,
          );
          ctx.clip();
        }
        if (needsAlpha) {
          ctx.globalAlpha = dropAlpha;
        }
      }

      const isCagedDragon = candy.special === 'drop-target' && cell.obstacle.cage > 0;
      const lockedDragonImg = isCagedDragon ? getLoadedSprite(UI_ICON_PATHS.dropTargetLocked) : null;

      // Soft grounded contact shadow that responds dynamically to elevation, vertical bounce & landing squash
      if (aboveTop <= 0.1 && !isCagedDragon) {
        const itemScale = candy.special === 'drop-target' ? 1 : CANDY_ITEM_SCALE;
        // A glide's height follows its arc even when traveling up the board.
        const elevationCells = overlay
          ? lift * (col === 1 ? 0.95 : 0.14)
          : glide ? (1 - candy.scaleX) * 4
          : Math.max(0, r - candy.y) - (candy.blastY ?? 0) - breath.bobY - idleWave.bobY +
            (isHovered && !armedBooster ? 0.08 : 0) + (winHop?.lift ?? 0);
        const contactShadow = (overlay && exchanging) || glide || entering
          ? computeCandyContactShadow(elevationCells, 1, 1)
          : computeCandyContactShadow(elevationCells, candy.scaleX, candy.scaleY);
        const shadowSize = entering ? candy.scaleX : 1;
        const shadowY = originY + (candy.y + 0.5) * cellSize + blastOffY * 0.38 +
          hintOffY + dragOffY + (practiceMotion.dyRatio + (cuePose?.dy ?? 0)) * cellSize +
          cellSize * contactShadow.offsetYCells * itemScale;
        const rx = cellSize * 0.28 * itemScale * hintScale * cueScale * (cuePose?.scaleX ?? 1) * contactShadow.radiusXScale * shadowSize;
        const ry = cellSize * 0.078 * itemScale * cueScale * (cuePose?.scaleY ?? 1) * contactShadow.radiusYScale * shadowSize;
        ctx.save();
        ctx.globalAlpha = dropAlpha * (vTheme.isDark ? 0.36 : 0.18) * contactShadow.alphaScale * shadowSize;
        drawSoftContactShadow(ctx, cx, shadowY, rx, ry, vTheme.isDark ? '#020617' : '#1e1246');
        // Reflected candy colour hugs the floor during compression and lifts
        // with the spring. No separate landing particles or animation timer.
        if (contactShadow.compression > 0 && !vfx.reducedMotion && vfx.particleLevel !== 'off') {
          ctx.globalAlpha = dropAlpha * contactShadow.compression * 0.84;
          ctx.strokeStyle = CANDY_PALETTE[candy.color].light;
          ctx.lineWidth = Math.max(1, cellSize * 0.035);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.ellipse(cx, shadowY, rx, ry * 0.72, 0, 0.18, Math.PI - 0.18);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Apply the airborne pose only while drawing. Feeding it back into the
      // scale spring would leave the candy stretched as it hits the floor.
      const vy = motion?.fallVelocities.get(candy.id);
      const air = vy && !vfx.reducedMotion
        ? computeFallAirMotion(vy, MAX_FALL_VELOCITY, c, vfx.time, Math.abs(r - candy.y))
        : null;
      // Orient the wake along the instantaneous velocity, including diagonal refills (disabled via SHOW_LIGHT_STREAKS).
      const streak = computeFallMotionStreak(candy.y, r, candy.scaleY, motion ? vy ?? 0 : undefined);
      if (SHOW_LIGHT_STREAKS && streak.alpha > 0.04 && !isCagedDragon && vfx.particleLevel !== 'off') {
        const vx = motion?.slideVelocities.get(candy.id) ?? 0;
        const wake = getCachedFallWakeSprite(candy.color);
        // Keep the tail out of the next candy in a tightly packed column.
        const above = grid[r - 1]?.[c]?.candy;
        const gap = above && Math.abs(above.x - candy.x) < 0.65
          ? Math.max(0, candy.y - above.y - 0.65)
          : 1;
        const length = Math.min(gap, streak.lengthCells) * cellSize;
        const width = cellSize * 0.42;
        ctx.save();
        ctx.beginPath();
        const top = originY + colTopRow * cellSize;
        ctx.rect(originX, top, metrics.boardWidth, originY + metrics.boardHeight - top);
        ctx.clip();
        ctx.translate(cx, cy);
        ctx.rotate(-Math.atan2(vx, vy ?? 1));
        ctx.globalAlpha *= streak.alpha;
        if (wake) {
          ctx.drawImage(wake, -width / 2, -length - cellSize * 0.24, width, length);
        }
        if (vfx.particleLevel === 'full') {
          ctx.translate(cellSize * 0.22, -cellSize * 0.26);
          drawComet(ctx, 0, -length * 0.88, cellSize * 0.037, CANDY_PALETTE[candy.color].light);
          ctx.translate(-cellSize * 0.44, 0);
          drawComet(ctx, 0, -length * 0.58, cellSize * 0.025, '#fff');
        }
        ctx.restore();
      }

      const finalScaleX =
        candy.scaleX *
        (air?.stretchX ?? 1) *
        hintScale *
        dragScale *
        hoverScale *
        breath.scaleX *
        idleWave.scaleX *
        practiceMotion.scaleX *
        (winHop?.scaleX ?? 1) *
        cueScale *
        (cuePose?.scaleX ?? 1) *
        (wrappedShake?.scale ?? 1);
      const finalScaleY =
        candy.scaleY *
        (air?.stretchY ?? 1) *
        hintScale *
        dragScale *
        hoverScale *
        breath.scaleY *
        idleWave.scaleY *
        practiceMotion.scaleY *
        (winHop?.scaleY ?? 1) *
        cueScale *
        (cuePose?.scaleY ?? 1) *
        (wrappedShake?.scale ?? 1);
      const rushShake =
        candy.rushObstacle && hasObstacleShake ? obstacleShakeMap.get(r * 32 + c) : undefined;
      const cageShake =
        isCagedDragon && hasObstacleShake ? obstacleShakeMap.get(r * 32 + c) : undefined;
      const itemShake = cageShake ?? rushShake;
      if (isCagedDragon && lockedDragonImg) {
        const dSize = cellSize * 0.94 * OBSTACLE_SPRITE_SCALE;
        ctx.save();
        ctx.translate(cx + (itemShake?.dx ?? 0), cy + (itemShake?.dy ?? 0));
        if (itemShake) ctx.rotate(itemShake.rot);
        ctx.scale(finalScaleX, finalScaleY);
        ctx.drawImage(lockedDragonImg, -dSize * 0.5, -dSize * 0.5, dSize, dSize);
        ctx.restore();
      } else {
        const baseRotation =
          candy.rotation +
          (glide ? Math.sign(c - glide.from.x || glide.from.y - r) * (1 - candy.scaleX) : 0) +
          (air && !motion?.slideVelocities.has(candy.id) ? air.airTiltRad : 0) +
          hintTilt +
          dragTilt +
          breath.tilt +
          practiceMotion.tiltRad +
          (wrappedShake?.rot ?? 0) +
          (itemShake?.rot ?? 0);
        let drawRotation = baseRotation;
        let drawScaleY = finalScaleY;
        if (candy.special === 'fish') {
          const blastMotionDx =
            Math.abs(candy.blastVx ?? 0) > 0.08
              ? (candy.blastVx ?? 0) * 0.055
              : (candy.blastX ?? 0);
          const blastMotionDy =
            Math.abs(candy.blastVy ?? 0) > 0.08
              ? (candy.blastVy ?? 0) * 0.055
              : (candy.blastY ?? 0);
          const moveDx = c - candy.x + dragOffX / cellSize + blastMotionDx;
          const moveDy = r - candy.y + dragOffY / cellSize + blastMotionDy;
          const fishDir = computeBoardFishDirectionTransform(moveDx, moveDy, baseRotation);
          drawRotation = fishDir.rotation;
          if (fishDir.facingLeft) {
            drawScaleY = -finalScaleY;
          }
        }
        drawGlossyCandy(
          ctx,
          cx + (itemShake?.dx ?? 0),
          cy + (itemShake?.dy ?? 0),
          cellSize,
          candy.color,
          candy.special,
          vfx.time,
          finalScaleX,
          drawScaleY,
          drawRotation,
          false,
          undefined,
          vfx.colorblindSymbolsEnabled,
        );

        const rim = lights.length > 0 ? rimLightAt(lights, cx, cy, cellSize) : null;
        const lit = rim && getShatterPicture(candy);
        if (rim && lit) {
          ctx.save();
          ctx.translate(cx + (itemShake?.dx ?? 0), cy + (itemShake?.dy ?? 0));
          ctx.rotate(drawRotation);
          ctx.scale(finalScaleX, drawScaleY);
          // A fish facing left is drawn upside down after turning, so its light is mirrored too
          const angle = (rim.angle - drawRotation) * Math.sign(drawScaleY || 1);
          drawRimLight(ctx, lit, shatterKey(candy), { ...rim, angle }, cellSize);
          ctx.restore();
        }

        // Sparse periodic jewel specular glint catching the glossy upper shoulder of resting candies (disabled via SHOW_CANDY_IDLE_SPARKLES)
        if (SHOW_CANDY_IDLE_SPARKLES && vfx.ambientEffectsEnabled && candy.special === 'none' && aboveTop <= 0.1) {
          const glint = computeCandyPrismGlintState(vfx.time, r, c, candy.pulsePhase);
          if (glint.active) {
            const gx = cx + cellSize * glint.offsetXRatio;
            const gy = cy + cellSize * glint.offsetYRatio;
            const glintR = Math.max(2.6, cellSize * 0.088) * glint.scale;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.translate(gx, gy);
            ctx.rotate(glint.rotation);
            ctx.globalAlpha = glint.alpha * 0.92;
            drawCachedFourPointStar(ctx, glintR, '#ffffff');
            ctx.globalAlpha = glint.alpha * 0.56;
            drawCachedFourPointStar(ctx, glintR * 1.32, CANDY_PALETTE[candy.color]?.light ?? '#fef08a');
            ctx.restore();
          }
        }

        // Living kinetic micro-aura on Special Candies (orbiting prismatic motes, axis shimmer streaks, dual heat rings, buoyant bubbles)
        const specialAura = computeSpecialKineticAura(candy.special, vfx.time, candy.pulsePhase);
        if (specialAura.active && aboveTop <= 0.1) {
          const pal = CANDY_PALETTE[candy.color] ?? CANDY_PALETTE.yellow;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.translate(cx, cy);
          if (candy.special === 'color-bomb') {
            const orbitR = cellSize * 0.38;
            // Subtle breathing prismatic core bloom + halo ring (fixed hex palette for 100% sprite cache hits)
            const prismHue = (vfx.time * 110 + candy.pulsePhase * 40) % 360;
            const corePulse = 0.85 + 0.15 * Math.sin(vfx.time * 6.2 + candy.pulsePhase);
            const prismCoreHexes = ['#38bdf8', '#f472b6', '#fde047', '#a855f7'];
            const prismCoreHex = prismCoreHexes[Math.floor((vfx.time * 2.2 + candy.pulsePhase) % prismCoreHexes.length)];
            drawBlurredCircle(
              ctx,
              0,
              0,
              cellSize * 0.44 * corePulse,
              prismCoreHex,
              specialAura.alpha * 0.32,
              '#ffffff',
              0.26,
            );
            ctx.globalAlpha = specialAura.alpha * 0.45;
            ctx.strokeStyle = `hsl(${prismHue.toFixed(0)}, 95%, 70%)`;
            ctx.lineWidth = 1.65;
            ctx.beginPath();
            ctx.arc(0, 0, orbitR * (0.9 + 0.1 * Math.sin(vfx.time * 5 + candy.pulsePhase)), 0, Math.PI * 2);
            ctx.stroke();

            // 3 counter-phased prismatic orbiting jewel stars with trailing glow motes
            const orbColors = ['#38bdf8', '#fef08a', '#f472b6'];
            const orbX0 = Math.cos(specialAura.orbitAngle) * orbitR;
            const orbY0 = Math.sin(specialAura.orbitAngle) * orbitR;
            const orbX1 = Math.cos(specialAura.orbitAngle + (Math.PI * 2) / 3) * orbitR;
            const orbY1 = Math.sin(specialAura.orbitAngle + (Math.PI * 2) / 3) * orbitR;
            const arcFlicker = Math.max(0, Math.sin(vfx.time * 13 + candy.pulsePhase * 3.1));
            if (arcFlicker > 0.35) {
              const midJ = Math.sin(vfx.time * 24 + candy.pulsePhase) * cellSize * 0.08;
              ctx.globalAlpha = specialAura.alpha * (arcFlicker - 0.35) * 0.95;
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.25;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(orbX0, orbY0);
              ctx.lineTo((orbX0 + orbX1) * 0.5 + midJ, (orbY0 + orbY1) * 0.5 - midJ);
              ctx.lineTo(orbX1, orbY1);
              ctx.stroke();
            }

            for (let oi = 0; oi < 3; oi++) {
              const ang = specialAura.orbitAngle + (oi * Math.PI * 2) / 3;
              const ox = Math.cos(ang) * orbitR;
              const oy = Math.sin(ang) * orbitR;
              const trailAng = ang - 0.34;
              ctx.globalAlpha = specialAura.alpha * 0.42;
              ctx.strokeStyle = orbColors[oi];
              ctx.lineWidth = 1.9;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.arc(0, 0, orbitR, trailAng, ang);
              ctx.stroke();

              ctx.save();
              ctx.translate(ox, oy);
              ctx.rotate(ang * 1.5);
              ctx.globalAlpha = specialAura.alpha;
              drawCachedFourPointStar(ctx, Math.max(3.8, cellSize * 0.105), orbColors[oi]);
              drawCachedFourPointStar(ctx, Math.max(1.9, cellSize * 0.052), '#ffffff');
              ctx.restore();
            }
          } else if (candy.special === 'wrapped') {
            const haloR = cellSize * 0.37 * specialAura.ringScale;
            // Warm pulsing inner explosive energy bloom behind the volatile wrapper rings
            drawBlurredCircle(
              ctx,
              0,
              0,
              haloR * 1.24,
              pal.light,
              specialAura.alpha * 0.34,
              '#fef08a',
              0.38,
            );
            // Outer warm breathing wrapper halo + crisp inner pulse ring
            ctx.globalAlpha = specialAura.alpha * 0.6;
            ctx.strokeStyle = pal.light;
            ctx.lineWidth = 1.85;
            ctx.beginPath();
            ctx.arc(0, 0, haloR, 0, Math.PI * 2);
            ctx.stroke();

            ctx.globalAlpha = specialAura.alpha * 0.36;
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.arc(0, 0, haloR * 1.12, 0, Math.PI * 2);
            ctx.stroke();

            // Twin counter-orbiting volatile sparks along the wrapper rim
            for (let wi = 0; wi < 2; wi++) {
              const wang = specialAura.orbitAngle * 1.2 + wi * Math.PI;
              ctx.save();
              ctx.translate(Math.cos(wang) * haloR, Math.sin(wang) * haloR);
              ctx.rotate(wang);
              ctx.globalAlpha = specialAura.alpha * 0.9;
              drawCachedFourPointStar(ctx, Math.max(2.8, cellSize * 0.078), wi === 0 ? '#ffffff' : '#fef08a');
              ctx.restore();
            }
          } else if (candy.special === 'striped-h' || candy.special === 'striped-v') {
            const isH = candy.special === 'striped-h';
            const span = cellSize * 0.36;
            const pos = specialAura.sweepOffset * span;
            const glintAlpha = (1 - Math.abs(specialAura.sweepOffset)) * specialAura.alpha * 0.96;
            const idlePulse = computeStripedIdleDirectionPulse(vfx.time, candy.pulsePhase);
            const pulse = 0.5 + 0.5 * Math.sin(vfx.time * 5.2 + candy.pulsePhase);

            // Soft candy-tinted axis luminance bloom
            drawBlurredCircle(
              ctx,
              0,
              0,
              cellSize * 0.37,
              pal.glow,
              specialAura.alpha * (0.24 + 0.14 * pulse),
              '#ffffff',
              0.3,
            );

            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            const traceChevronWave = (waveProgress: number, halfSpanScale: number) => {
              const tip = cellSize * (0.19 + waveProgress * 0.23);
              const halfSpan = cellSize * (0.11 + (1 - waveProgress) * 0.055) * halfSpanScale;
              const back = tip - cellSize * 0.095;
              ctx.beginPath();
              if (isH) {
                ctx.moveTo(back, -halfSpan);
                ctx.quadraticCurveTo(tip + cellSize * 0.025, 0, back, halfSpan);
                ctx.moveTo(-back, -halfSpan);
                ctx.quadraticCurveTo(-(tip + cellSize * 0.025), 0, -back, halfSpan);
              } else {
                ctx.moveTo(-halfSpan, back);
                ctx.quadraticCurveTo(0, tip + cellSize * 0.025, halfSpan, back);
                ctx.moveTo(-halfSpan, -back);
                ctx.quadraticCurveTo(0, -(tip + cellSize * 0.025), halfSpan, -back);
              }
            };

            // Dual staggered outward-breathing directional sugar-silk chevron waves (crystal clear H vs V read)
            const waves: Array<{ p: number; a: number; s: number }> = [
              { p: idlePulse.waveA, a: idlePulse.alphaA, s: 1.05 },
              { p: idlePulse.waveB, a: idlePulse.alphaB * 0.78, s: 0.88 },
            ];
            for (const w of waves) {
              if (w.a <= 0.04) continue;
              traceChevronWave(w.p, w.s);
              ctx.globalAlpha = specialAura.alpha * w.a * 0.42;
              ctx.strokeStyle = pal.dark;
              ctx.lineWidth = Math.max(3.2, cellSize * 0.076);
              ctx.stroke();

              ctx.globalAlpha = specialAura.alpha * w.a * 0.86;
              ctx.strokeStyle = pal.glow;
              ctx.lineWidth = Math.max(2.2, cellSize * 0.05);
              ctx.stroke();

              ctx.globalAlpha = specialAura.alpha * w.a * 0.96;
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = Math.max(1.1, cellSize * 0.023);
              ctx.stroke();
            }

            // Traveling satin specular glaze shimmer across the blast axis
            if (idlePulse.glazeAlpha > 0.04) {
              const gPos = idlePulse.glazeSweep * cellSize * 0.28;
              const gx = isH ? gPos : 0;
              const gy = isH ? 0 : gPos;
              ctx.save();
              ctx.translate(gx, gy);
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = specialAura.alpha * idlePulse.glazeAlpha * 0.88;
              drawCachedFourPointStar(ctx, Math.max(3.2, cellSize * 0.1), pal.light);
              drawCachedFourPointStar(ctx, Math.max(1.8, cellSize * 0.056), '#ffffff');
              ctx.restore();
            }

            // Cohesive pearlescent sugar-silk filament breathing gently along the blast axis
            const arcPulse = 0.45 + 0.55 * Math.abs(Math.sin(vfx.time * 4.6 + candy.pulsePhase));
            const arcSpan = cellSize * 0.285;
            ctx.beginPath();
            if (isH) {
              ctx.moveTo(-arcSpan, 0);
              ctx.lineTo(arcSpan, 0);
            } else {
              ctx.moveTo(0, -arcSpan);
              ctx.lineTo(0, arcSpan);
            }
            ctx.strokeStyle = pal.glow;
            ctx.globalAlpha = specialAura.alpha * arcPulse * 0.46;
            ctx.lineWidth = Math.max(2.4, cellSize * 0.054);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.globalAlpha = specialAura.alpha * arcPulse * 0.84;
            ctx.lineWidth = Math.max(0.95, cellSize * 0.02);
            ctx.stroke();

            if (glintAlpha > 0.04) {
              if (SHOW_LIGHT_STREAKS) {
                ctx.globalAlpha = glintAlpha * 0.52;
                ctx.strokeStyle = pal.light;
                ctx.lineWidth = Math.max(2.0, cellSize * 0.048);
                ctx.beginPath();
                if (isH) {
                  ctx.moveTo(-span * 0.92, 0);
                  ctx.lineTo(span * 0.92, 0);
                } else {
                  ctx.moveTo(0, -span * 0.92);
                  ctx.lineTo(0, span * 0.92);
                }
                ctx.stroke();
              }

              // Dual opposing traveling pearlescent starlight glints along the stripe axis
              for (const sign of [-1, 1] as const) {
                const gx = isH ? pos * sign : 0;
                const gy = isH ? 0 : pos * sign;
                ctx.save();
                ctx.translate(gx, gy);
                ctx.globalAlpha = glintAlpha * (sign === 1 ? 0.98 : 0.8);
                drawCachedFourPointStar(ctx, Math.max(3.2, cellSize * 0.092), sign === 1 ? '#ffffff' : pal.light);
                ctx.restore();
              }
            }
          } else if (candy.special === 'fish') {
            // Dual buoyant iridescent water bubbles + aqua starlight glint gently rising around the fish
            for (let bi = 0; bi < 2; bi++) {
              const phase = (vfx.time * 1.45 + candy.pulsePhase + bi * 0.5) % 1;
              const bx = Math.sin(vfx.time * 3.6 + bi * 2.4 + candy.pulsePhase) * cellSize * 0.24 + (bi === 0 ? -cellSize * 0.14 : cellSize * 0.16);
              const by = cellSize * (0.26 - phase * 0.58);
              const bFade = Math.sin(phase * Math.PI);
              const br = Math.max(2, cellSize * (0.042 + bi * 0.014) * (0.7 + 0.4 * bFade));
              ctx.globalAlpha = specialAura.alpha * bFade * 0.82;
              ctx.strokeStyle = '#e0f2fe';
              ctx.lineWidth = 1.1;
              ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
              ctx.beginPath();
              ctx.arc(bx, by, br, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            const fishSpark = Math.max(0, Math.sin(vfx.time * 5.2 + candy.pulsePhase * 1.9));
            if (fishSpark > 0.25) {
              ctx.save();
              ctx.translate(cellSize * 0.22, -cellSize * 0.19);
              ctx.rotate(vfx.time * 1.6);
              ctx.globalAlpha = specialAura.alpha * fishSpark * 0.88;
              drawCachedFourPointStar(ctx, Math.max(2.6, cellSize * 0.078), '#bae6fd');
              drawCachedFourPointStar(ctx, Math.max(1.3, cellSize * 0.038), '#ffffff');
              ctx.restore();
            }
          }
          ctx.restore();
        }

        // Endless Rush Tumbling Obstacle Candy coat (cached crystal shell + animated glint)
        if (candy.rushObstacle === 'frost') {
          const half = cellSize * 0.41;
          const glintPulse = 0.72 + 0.28 * Math.sin(vfx.time * 5.2 + candy.id * 0.7);
          const frostSprite = getCachedObstacleSprite('rush-frost', cellSize, (octx, sw) => {
            const h = sw * 0.41;
            const cut = h * 0.42;
            octx.save();
            octx.translate(sw * 0.5, sw * 0.5);
            octx.beginPath();
            octx.moveTo(-h + cut, -h);
            octx.lineTo(h - cut, -h);
            octx.lineTo(h, -h + cut);
            octx.lineTo(h, h - cut);
            octx.lineTo(h - cut, h);
            octx.lineTo(-h + cut, h);
            octx.lineTo(-h, h - cut);
            octx.lineTo(-h, -h + cut);
            octx.closePath();
            const iceGrad = octx.createLinearGradient(-h, -h, h, h);
            iceGrad.addColorStop(0, 'rgba(224, 242, 254, 0.42)');
            iceGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.22)');
            iceGrad.addColorStop(1, 'rgba(14, 165, 233, 0.38)');
            octx.fillStyle = iceGrad;
            octx.fill();
            octx.lineWidth = Math.max(2, sw * 0.042);
            octx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
            octx.stroke();
            octx.beginPath();
            octx.moveTo(-h * 0.62, -h * 0.34);
            octx.lineTo(-h * 0.2, -h * 0.72);
            octx.moveTo(h * 0.22, h * 0.68);
            octx.lineTo(h * 0.65, h * 0.26);
            octx.lineWidth = Math.max(1.4, sw * 0.028);
            octx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            octx.lineCap = 'round';
            octx.stroke();
            octx.restore();
          });
          if (frostSprite) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(finalScaleX * OBSTACLE_SCALE, finalScaleY * OBSTACLE_SCALE);
            ctx.drawImage(frostSprite, -cellSize * 0.5, -cellSize * 0.5, cellSize, cellSize);
            ctx.restore();
          }
          ctx.save();
          ctx.translate(cx - half * OBSTACLE_SCALE * 0.66, cy - half * OBSTACLE_SCALE * 0.62);
          ctx.globalAlpha = 0.9 * glintPulse;
          drawCachedFourPointStar(ctx, cellSize * 0.13 * OBSTACLE_SCALE * glintPulse, '#e0f2fe');
          ctx.restore();
          ctx.save();
          ctx.translate(cx + half * OBSTACLE_SCALE * 0.68, cy + half * OBSTACLE_SCALE * 0.58);
          ctx.globalAlpha = 0.85 * glintPulse;
          drawCachedFourPointStar(ctx, cellSize * 0.1 * OBSTACLE_SCALE * glintPulse, '#38bdf8');
          ctx.restore();
        } else if (candy.rushObstacle === 'caramel') {
          const caramelSprite = getCachedObstacleSprite('rush-caramel', cellSize, (octx, sw) => {
            const h = sw * 0.41;
            const rad = sw * 0.15;
            octx.save();
            octx.translate(sw * 0.5, sw * 0.5);
            octx.beginPath();
            octx.roundRect(-h, -h, h * 2, h * 2, rad);
            octx.fillStyle = 'rgba(245, 158, 11, 0.16)';
            octx.fill();
            octx.lineWidth = Math.max(2.6, sw * 0.055);
            octx.strokeStyle = '#92400e';
            octx.stroke();
            octx.lineWidth = Math.max(1.5, sw * 0.03);
            octx.strokeStyle = '#fde68a';
            octx.stroke();
            octx.lineCap = 'round';
            octx.beginPath();
            octx.moveTo(-h * 0.72, -h * 0.72);
            octx.lineTo(h * 0.72, h * 0.72);
            octx.moveTo(h * 0.72, -h * 0.72);
            octx.lineTo(-h * 0.72, h * 0.72);
            octx.lineWidth = Math.max(4.4, sw * 0.1);
            octx.strokeStyle = '#78350f';
            octx.stroke();
            octx.lineWidth = Math.max(2.8, sw * 0.064);
            octx.strokeStyle = '#f59e0b';
            octx.stroke();
            octx.lineWidth = Math.max(1.1, sw * 0.022);
            octx.strokeStyle = '#fef3c7';
            octx.stroke();
            const sealR = sw * 0.125;
            octx.beginPath();
            octx.arc(0, 0, sealR, 0, Math.PI * 2);
            octx.fillStyle = '#fbbf24';
            octx.fill();
            octx.lineWidth = Math.max(1.5, sw * 0.03);
            octx.strokeStyle = '#78350f';
            octx.stroke();
            octx.beginPath();
            octx.arc(-sealR * 0.26, -sealR * 0.26, sealR * 0.34, 0, Math.PI * 2);
            octx.fillStyle = 'rgba(255, 255, 255, 0.75)';
            octx.fill();
            octx.restore();
          });
          if (caramelSprite) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(finalScaleX * OBSTACLE_SCALE, finalScaleY * OBSTACLE_SCALE);
            ctx.drawImage(caramelSprite, -cellSize * 0.5, -cellSize * 0.5, cellSize, cellSize);
            ctx.restore();
          }
        }
      }

      if (needsTopClip || needsAlpha) {
        ctx.restore();
      }

      // Overlay obstacles (translucent Crystal Ice, chocolate drip, bubblegum, licorice lock cage) rendered above candies
      const obsOv = cell.obstacle;
      if (obsOv.ice > 0 || obsOv.chocolate > 0 || obsOv.bubblegum > 0 || obsOv.cage > 0) {
        const overlayShake = hasObstacleShake ? obstacleShakeMap.get(r * 32 + c) : undefined;
        const overlayHit = hasObstacleHits ? obstacleHitMap.get(r * 32 + c) : undefined;
        const overlayThreat =
          threatActionCells.length > 0
            ? computeObstacleProximityThreat({ row: r, col: c }, threatActionCells, vfx.time, threatIsCombo)
            : null;
        const hasOverlayThreat = overlayThreat !== null && overlayThreat.active;
        const obsCellX = originX + c * cellSize;
        const obsCellY = originY + r * cellSize;
        if (overlayShake || overlayHit || hasOverlayThreat) {
          const ocx = obsCellX + cellSize * 0.5;
          const ocy = obsCellY + cellSize * 0.5;
          ctx.save();
          ctx.translate(
            ocx +
              (overlayShake ? overlayShake.dx : 0) +
              (overlayHit ? overlayHit.impact.offsetXRatio * cellSize : 0) +
              (hasOverlayThreat ? overlayThreat.dxRatio * cellSize : 0),
            ocy +
              (overlayShake ? overlayShake.dy : 0) +
              (overlayHit ? overlayHit.impact.offsetYRatio * cellSize : 0) +
              (hasOverlayThreat ? overlayThreat.dyRatio * cellSize : 0),
          );
          const totalRot =
            (overlayShake ? overlayShake.rot : 0) +
            (overlayHit ? overlayHit.impact.rotRad : 0) +
            (hasOverlayThreat ? overlayThreat.rotRad : 0);
          if (Math.abs(totalRot) > 0.0005) ctx.rotate(totalRot);
          if (overlayHit) {
            ctx.scale(overlayHit.impact.scaleX, overlayHit.impact.scaleY);
          }
          ctx.translate(-ocx, -ocy);
          drawObstacleOverlays(
            ctx,
            obsCellX,
            obsCellY,
            cellSize,
            obsOv,
            vfx.time,
            Boolean(isCagedDragon && lockedDragonImg),
          );
          if (overlayHit) {
            drawObstacleHitImpactOverlay(
              ctx,
              obsCellX + 2,
              obsCellY + 2,
              cellSize - 4,
              overlayHit.hit,
              overlayHit.impact,
            );
          }
          if (overlayShake) {
            ctx.globalAlpha = overlayShake.pulseAlpha;
            ctx.strokeStyle = '#fdba74';
            ctx.lineWidth = 2.4;
            drawRoundedRect(ctx, obsCellX + 2, obsCellY + 2, cellSize - 4, cellSize - 4, 9);
            ctx.stroke();
          } else if (hasOverlayThreat) {
            ctx.globalAlpha = overlayThreat.rimAlpha;
            ctx.strokeStyle = overlayThreat.rimColor;
            ctx.lineWidth = 2.3;
            drawRoundedRect(ctx, obsCellX + 2.5, obsCellY + 2.5, cellSize - 5, cellSize - 5, 9);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          drawObstacleOverlays(
            ctx,
            obsCellX,
            obsCellY,
            cellSize,
            obsOv,
            vfx.time,
            Boolean(isCagedDragon && lockedDragonImg),
          );
        }
      }

      if (obsOv.ice >= 2) {
        drawUnderlayLayerCrest(
          ctx,
          originX + c * cellSize + 1,
          originY + r * cellSize + 1,
          cellSize - 2,
          obsOv,
          vfx.time,
          r * 11 + c * 17,
        );
      }

      if (
        armedBooster === 'hammer' &&
        hovered?.row === r &&
        hovered?.col === c &&
        hasCellObstacle(cell.obstacle)
      ) {
        drawObstacleTargetBrackets(
          ctx,
          originX + c * cellSize,
          originY + r * cellSize,
          cellSize,
          vfx.time,
          true,
        );
      }

    }
  }

  // 4b. Crackling Electric Lightning Bolts connecting adjacent combinable Special Candies
  const comboLinks = findSpecialComboPairs(grid);
  if (comboLinks.length > 0) {
    const pulse = 0.55 + 0.45 * Math.sin(vfx.time * 7.2);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let li = 0; li < comboLinks.length; li++) {
      const link = comboLinks[li];
      const ca = grid[link.a.row]?.[link.a.col]?.candy;
      const cb = grid[link.b.row]?.[link.b.col]?.candy;
      if (!ca || !cb) continue;
      const ax = originX + (ca.x + 0.5) * cellSize;
      const ay = originY + (ca.y + 0.5) * cellSize;
      const bx = originX + (cb.x + 0.5) * cellSize;
      const by = originY + (cb.y + 0.5) * cellSize;
      const comboBolt = buildRoyalElectricBoltPath(
        ax,
        ay,
        bx,
        by,
        vfx.time,
        Math.max(18, cellSize * 0.46),
        31.4 + li * 13.7,
        0.72,
        true,
      );
      strokeRoyalElectricBolt(
        ctx,
        comboBolt.main,
        '#facc15',
        Math.max(2.0, cellSize * 0.056),
        0.78 + pulse * 0.2,
      );
      for (let bi = 0; bi < comboBolt.branches.length; bi++) {
        strokeRoyalElectricBolt(
          ctx,
          comboBolt.branches[bi],
          '#38bdf8',
          Math.max(1.1, cellSize * 0.03),
          0.56 + pulse * 0.24,
        );
      }
      const mx = (ax + bx) * 0.5;
      const my = (ay + by) * 0.5;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.88;
      drawBlurredCircle(ctx, mx, my, Math.max(5, cellSize * 0.14), '#fde047', 0.65, '#ffffff', 0.42);
      ctx.restore();
    }
    ctx.restore();
  }

  // 4c. Crackling Electric Combo-Ready Anticipation Bridge when hovering a combinable neighbor of selected candy
  if (selected && hovered && !armedBooster && areAdjacent(selected, hovered)) {
    const selCandy = grid[selected.row]?.[selected.col]?.candy ?? null;
    const hovCandy = grid[hovered.row]?.[hovered.col]?.candy ?? null;
    if (detectCombo(selCandy, hovCandy)) {
      const sx = originX + (selected.col + 0.5) * cellSize;
      const sy = originY + (selected.row + 0.5) * cellSize;
      const hx = originX + (hovered.col + 0.5) * cellSize;
      const hy = originY + (hovered.row + 0.5) * cellSize;
      const mx = (sx + hx) * 0.5;
      const my = (sy + hy) * 0.5;
      const glow = 0.68 + 0.32 * Math.sin(vfx.time * 13);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.44 * glow;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = Math.max(9, cellSize * 0.24);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      const bridgeGeom = buildRoyalElectricBoltPath(
        sx,
        sy,
        hx,
        hy,
        vfx.time,
        cellSize,
        42.7,
        0.55,
        true,
      );
      strokeRoyalElectricBolt(
        ctx,
        bridgeGeom.main,
        '#06b6d4',
        Math.max(2.4, cellSize * 0.068),
        0.94 * glow,
      );
      for (let bi = 0; bi < bridgeGeom.branches.length; bi++) {
        strokeRoyalElectricBolt(
          ctx,
          bridgeGeom.branches[bi],
          '#06b6d4',
          Math.max(1.3, cellSize * 0.036),
          0.68 * glow,
        );
      }

      // Blazing midpoint clash star & halo
      drawBlurredCircle(ctx, mx, my, cellSize * (0.26 + 0.06 * glow), '#38bdf8', 0.72 * glow, '#ffffff', 0.48);
      ctx.translate(mx, my);
      ctx.rotate(vfx.time * 6.5);
      ctx.globalAlpha = glow;
      drawCachedFourPointStar(ctx, cellSize * 0.22 * glow, '#fef08a');
      ctx.rotate(Math.PI * 0.25);
      drawCachedFourPointStar(ctx, cellSize * 0.14 * glow, '#ffffff');
      ctx.restore();
    }
  }

  // Draw selected candy on top with expressive elastic levitation, harmonic jelly breathing & radiant frame
  if (topRenderCandy) {
    const { candy, r, c } = topRenderCandy;
    const selPulse = computeSelectionPulse(vfx.time, dragTarget ? candy : undefined);
    const pulse = selPulse.glowAlpha;
    const scx = originX + (c + 0.5) * cellSize;
    const scy = originY + (r + 0.5) * cellSize;
    const palette = CANDY_PALETTE[candy.color];
    drawBlurredCircle(ctx, scx, scy, cellSize * 0.68, palette.glow, 0.38 + pulse * 0.22, '#fffac2', 0.42);

    // Optional yellow selection corner brackets (hidden when SHOW_YELLOW_ITEM_BORDER is false)
    ctx.save();
    ctx.translate(scx, scy);
    if (SHOW_YELLOW_ITEM_BORDER) {
      ctx.lineCap = 'round';
      const edge = cellSize * 0.46;
      const inset = cellSize * (0.18 + pulse * 0.055);
      for (let corner = 0; corner < 4; corner++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(edge - inset, edge);
        ctx.arcTo(edge, edge, edge, edge - inset, Math.max(0, cellSize * 0.15));
        ctx.lineTo(edge, edge - inset);
        ctx.strokeStyle = '#bb681c';
        ctx.lineWidth = cellSize * 0.081;
        ctx.stroke();
        ctx.strokeStyle = '#fff49c';
        ctx.lineWidth = cellSize * 0.052;
        ctx.stroke();
      }
    }
    if (vfx.particleLevel !== 'off') {
      ctx.globalCompositeOperation = 'lighter';
      const count = vfx.particleLevel === 'full' ? 6 : 3;
      for (let i = 0; i < count; i++) {
        const phase = (vfx.time * 0.85 + i / count) % 1;
        const angle = vfx.time * 1.9 + i * 2 * Math.PI / count;
        const radius = cellSize * (0.43 + phase * 0.13);
        const light = Math.sin(phase * Math.PI) ** 2;
        ctx.save();
        ctx.translate(Math.cos(angle) * radius, Math.sin(angle) * radius);
        ctx.rotate(angle * 0.5);
        ctx.globalAlpha = light;
        drawCachedFourPointStar(ctx, cellSize * (0.035 + light * 0.066), '#fffacb');
        ctx.restore();
      }
    }
    ctx.restore();

    const dragAnt =
      dragTarget && selected && selected.row === r && selected.col === c
        ? computeDragAnticipation(selected, dragTarget, vfx.time)
        : null;
    const selWrappedShake = wrappedShakeMap.get(r * 32 + c);
    const cx =
      originX +
      (candy.x + 0.5) * cellSize +
      (candy.blastX ?? 0) * cellSize +
      (dragAnt ? dragAnt.leadDx * cellSize : 0) +
      (selWrappedShake?.dx ?? 0);
    const cy =
      originY +
      (candy.y + 0.5) * cellSize +
      (candy.blastY ?? 0) * cellSize +
      (dragAnt ? dragAnt.leadDy * cellSize : 0) +
      (selWrappedShake?.dy ?? 0);

    // Keep the faces of both candies clear as they approach one another.
    if (dragAnt && dragTarget && vfx.particleLevel !== 'off') {
      const dx = dragTarget.col - c;
      const dy = dragTarget.row - r;
      ctx.save();
      ctx.translate(scx + dx * cellSize * 0.5, scy + dy * cellSize * 0.5);
      ctx.rotate(Math.atan2(dy, dx));
      ctx.globalCompositeOperation = 'lighter';
      for (const side of [-1, 1]) {
        const shimmer = 0.5 + side * 0.5 * Math.sin(vfx.time * 10);
        ctx.save();
        ctx.translate(0, side * cellSize * (0.34 + shimmer * 0.045));
        ctx.globalAlpha = dragAnt.tetherAlpha * (0.6 + shimmer * 0.4);
        drawCachedFourPointStar(ctx, cellSize * (0.069 + shimmer * 0.052), '#fff7bc');
        ctx.restore();
      }
      ctx.restore();
    }

    // Soft elevated drop shadow beneath the levitating selected candy for 3D depth
    const liftedItemScale = candy.special === 'drop-target' ? 1 : CANDY_ITEM_SCALE;
    ctx.save();
    ctx.fillStyle = vTheme.isDark ? 'rgba(2, 6, 23, 0.44)' : 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy + cellSize * 0.37 * liftedItemScale,
      cellSize * 0.31 * liftedItemScale * candy.scaleX * selPulse.scaleX,
      cellSize * 0.11 * liftedItemScale * Math.min(1.15, candy.scaleY * selPulse.scaleY),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();

    drawGlossyCandy(
      ctx,
      cx,
      cy + selPulse.bobY * cellSize,
      cellSize,
      candy.color,
      candy.special,
      vfx.time,
      candy.scaleX * selPulse.scaleX * (selWrappedShake?.scale ?? 1),
      candy.scaleY * selPulse.scaleY * (selWrappedShake?.scale ?? 1),
      candy.rotation + selPulse.tilt + (dragAnt?.leadTilt ?? 0) + (selWrappedShake?.rot ?? 0),
      false,
      undefined,
      vfx.colorblindSymbolsEnabled,
    );
    const cell = grid[r][c];
    const selObs = cell.obstacle;
    if (selObs.ice > 0 || selObs.chocolate > 0 || selObs.bubblegum > 0 || selObs.cage > 0) {
      const selShake = hasObstacleShake ? obstacleShakeMap.get(r * 32 + c) : undefined;
      const selCellX = originX + c * cellSize;
      const selCellY = originY + r * cellSize;
      if (selShake) {
        const scx = selCellX + cellSize * 0.5;
        const scy = selCellY + cellSize * 0.5;
        ctx.save();
        ctx.translate(scx + selShake.dx, scy + selShake.dy);
        ctx.rotate(selShake.rot);
        ctx.translate(-scx, -scy);
        drawObstacleOverlays(ctx, selCellX, selCellY, cellSize, selObs, vfx.time, false);
        ctx.restore();
      } else {
        drawObstacleOverlays(ctx, selCellX, selCellY, cellSize, selObs, vfx.time, false);
      }
      if (selObs.ice >= 2) {
        drawUnderlayLayerCrest(
          ctx,
          selCellX + 1,
          selCellY + 1,
          cellSize - 2,
          selObs,
          vfx.time,
          r * 11 + c * 17,
        );
      }
    }
  }

  // 4a-synergy. Magnetic prismatic shimmer arcs linking adjacent special candies to highlight combo swaps
  if (vfx.particleLevel !== 'off' && !vfx.reducedMotion) {
    const isComboSpecial = (sp: CandyPiece['special']): boolean =>
      sp === 'striped-h' || sp === 'striped-v' || sp === 'wrapped' || sp === 'color-bomb' || sp === 'fish';
    ctx.save();
    ctx.lineCap = 'round';
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const cellA = grid[r][c];
        const candA = cellA?.candy;
        if (!cellA?.active || !candA || !isComboSpecial(candA.special) || cellA.obstacle.cage > 0) continue;
        if (Math.abs(candA.x - c) > 0.25 || Math.abs(candA.y - r) > 0.25) continue;
        const ax = originX + (c + 0.5) * cellSize;
        const ay = originY + (r + 0.5) * cellSize;
        for (const [nr, nc] of [[r, c + 1], [r + 1, c]] as const) {
          const cellB = grid[nr]?.[nc];
          const candB = cellB?.candy;
          if (!cellB?.active || !candB || !isComboSpecial(candB.special) || cellB.obstacle.cage > 0) continue;
          if (Math.abs(candB.x - nc) > 0.25 || Math.abs(candB.y - nr) > 0.25) continue;
          const bx = originX + (nc + 0.5) * cellSize;
          const by = originY + (nr + 0.5) * cellSize;
          const isCbPair = candA.special === 'color-bomb' || candB.special === 'color-bomb';
          const res = computeSpecialPairResonance(vfx.time, r * 3.1 + c * 5.7 + nr + nc, isCbPair);
          if (!res.active) continue;
          const mx = (ax + bx) * 0.5;
          const my = (ay + by) * 0.5;
          const isHoriz = nr === r;
          const bendPx = res.bendRatio * cellSize;
          const ctrlX = mx + (isHoriz ? 0 : bendPx);
          const ctrlY = my + (isHoriz ? bendPx : 0);
          const arcColor = isCbPair
            ? '#f472b6'
            : CANDY_PALETTE[candA.color]?.glow ?? '#fef08a';

          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = res.alpha * 0.45;
          ctx.strokeStyle = arcColor;
          ctx.lineWidth = Math.max(2.6, cellSize * 0.068);
          ctx.beginPath();
          ctx.moveTo(ax + (bx - ax) * 0.18, ay + (by - ay) * 0.18);
          ctx.quadraticCurveTo(ctrlX, ctrlY, bx - (bx - ax) * 0.18, by - (by - ay) * 0.18);
          ctx.stroke();

          ctx.globalAlpha = res.alpha * 0.88;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1.0, cellSize * 0.026);
          ctx.stroke();

          // Midpoint synergy diamond star beckoning the combo swap
          const bt = res.beadProgress;
          const inv = 1 - bt;
          const px = inv * inv * ax + 2 * inv * bt * ctrlX + bt * bt * bx;
          const py = inv * inv * ay + 2 * inv * bt * ctrlY + bt * bt * by;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(res.starRotation);
          ctx.globalAlpha = res.alpha * 0.92;
          drawCachedFourPointStar(ctx, Math.max(3.6, cellSize * 0.11 * res.starScale), isCbPair ? '#fef08a' : arcColor);
          drawCachedFourPointStar(ctx, Math.max(2.0, cellSize * 0.06 * res.starScale), '#ffffff');
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }

  // 4a-telegraph. Compact single-tile imploding charge-up glow + converging motes at impending blast centers
  if (obstacleShake && obstacleShake.blastCenters && obstacleShake.blastCenters.length > 0 && obstacleShake.progress > 0.001) {
    const p = Math.max(0, Math.min(1, obstacleShake.progress));
    const easeIn = p * p;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const center of obstacleShake.blastCenters) {
      const bx = originX + (center.col + 0.5) * cellSize;
      const by = originY + (center.row + 0.5) * cellSize;
      drawBlurredCircle(ctx, bx, by, cellSize * (0.28 + 0.14 * p), '#fb923c', 0.22 + 0.36 * p, '#fef08a', 0.34);

      const sparkleR = cellSize * Math.max(0.16, 0.42 - easeIn * 0.22);
      // 4 converging suction sparkles spiraling inward within the charged tile
      for (let ci = 0; ci < 4; ci++) {
        const cAng = vfx.time * 5.2 + ci * (Math.PI * 0.5) + p * 1.4;
        const sx = bx + Math.cos(cAng) * sparkleR;
        const sy = by + Math.sin(cAng) * sparkleR;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(cAng);
        ctx.globalAlpha = 0.35 + p * 0.6;
        drawCachedFourPointStar(ctx, Math.max(2.6, cellSize * (0.068 + p * 0.042)), '#ffffff');
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // A brief contact glow stays behind the pieces, with the centre of the
  // cleared tile unobstructed once the material has separated.
  if (hasObstacleHits) {
    for (const { hit, impact } of obstacleHitMap.values()) {
      if (impact.ringAlpha <= 0.02) continue;
      const meta = OBSTACLE_META[hit.obstacle];
      drawBlurredCircle(
        ctx,
        originX + (hit.col + 0.5) * cellSize,
        originY + (hit.row + 0.5) * cellSize,
        Math.max(8, cellSize * 0.5 * impact.ringScale),
        meta.color,
        impact.ringAlpha * 0.46,
        meta.lightColor,
        0.32,
      );
    }
  }

  // 4b. Popping Candy Elastic Swell + Special-Forge Implosion + Rim Ring + Emissive Flash Bursts!
  vfx.shatter.draw(ctx, getShatterPicture, vfx.particleLevel === 'full');
  for (const pc of vfx.poppingCandies) {
    if (pc.shatters && pc.life >= POP_RELEASE) continue;
    const u = Math.max(0, pc.life / pc.maxLife);
    const tr = computePoppingTransform(u, pc.x, pc.y, pc.targetX, pc.targetY);
    const popScale = (tr.scaleX + tr.scaleY) * 0.5;
    ctx.save();
    ctx.globalAlpha = tr.alpha;
    drawGlossyCandy(
      ctx,
      tr.x,
      tr.y,
      pc.size,
      pc.color,
      pc.special,
      vfx.time,
      tr.scaleX,
      tr.scaleY,
      tr.rotation,
    );
    // Keep the candy readable during anticipation. A glaze tension rim + brittle fracture ticks
    // snap right at rupture, while special-forge implosions draw magnetic curved suction filaments.
    const pal = CANDY_PALETTE[pc.color];
    const rimBurst = computePoppingRimBurst(u, pc.targetX !== undefined && pc.targetY !== undefined);
    if (rimBurst.active && vfx.particleLevel !== 'off') {
      if (rimBurst.forgePullAlpha > 0.02 && pc.targetX !== undefined && pc.targetY !== undefined) {
        const forgeBolt = buildRoyalElectricBoltPath(
          tr.x,
          tr.y,
          pc.targetX,
          pc.targetY,
          vfx.time,
          Math.max(14, pc.size * 0.45),
          (pc.x * 0.13 + pc.y * 0.19) % 73,
          0.85,
          true,
        );
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        strokeRoyalElectricBolt(
          ctx,
          forgeBolt.main,
          pal.glow,
          Math.max(1.8, pc.size * 0.062 * rimBurst.forgePullAlpha),
          rimBurst.forgePullAlpha * 0.94,
        );
        for (let bi = 0; bi < forgeBolt.branches.length; bi++) {
          strokeRoyalElectricBolt(
            ctx,
            forgeBolt.branches[bi],
            pal.glow,
            Math.max(1.0, pc.size * 0.032 * rimBurst.forgePullAlpha),
            rimBurst.forgePullAlpha * 0.68,
          );
        }
        ctx.restore();
      } else {
        if (rimBurst.crackAlpha > 0.02) {
          const seedAng = (pc.x * 0.07 + pc.y * 0.11) % (Math.PI * 2);
          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.lineCap = 'round';
          for (let ci = 0; ci < 3; ci++) {
            const ang = seedAng + (ci * Math.PI * 2) / 3;
            const r0 = pc.size * rimBurst.crackInnerRatio;
            const r1 = pc.size * rimBurst.crackOuterRatio;
            const x0 = tr.x + Math.cos(ang) * r0;
            const y0 = tr.y + Math.sin(ang) * r0;
            const x1 = tr.x + Math.cos(ang) * r1;
            const y1 = tr.y + Math.sin(ang) * r1;
            ctx.strokeStyle = pal.main;
            ctx.globalAlpha = rimBurst.crackAlpha * 0.78;
            ctx.lineWidth = Math.max(2.0, pc.size * 0.056);
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();

            ctx.strokeStyle = '#ffffff';
            ctx.globalAlpha = rimBurst.crackAlpha * 0.95;
            ctx.lineWidth = Math.max(0.9, pc.size * 0.024);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }
    if (u < 0.62) {
      const flashFade = 1 - u / 0.62;
      ctx.globalCompositeOperation = 'lighter';
      if (pc.targetX === undefined) {
        const glint = Math.sin(Math.PI * u / 0.62);
        const r = pc.size * popScale;
        ctx.save();
        ctx.translate(tr.x + (u - 0.38) * r * 0.63, tr.y - r * 0.24);
        ctx.rotate(-0.22 + u * 0.82);
        ctx.globalAlpha = glint * 0.85;
        drawCachedFourPointStar(ctx, r * 0.14, '#fffbea');
        ctx.restore();
      } else if (SHOW_LIGHT_STREAKS && pc.targetY !== undefined) {
        ctx.strokeStyle = pal.glow;
        ctx.globalAlpha = flashFade * 0.76;
        ctx.lineWidth = Math.max(1.6, 3.4 * flashFade);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tr.x, tr.y);
        ctx.lineTo(pc.targetX, pc.targetY);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Shade rolling over the board once the last move is spent
  if (vfx.boardDim) {
    ctx.save();
    ctx.fillStyle = vTheme.isDark ? '#07020f' : '#26123f';
    for (let r = 0; r < grid.length; r++) {
      const dim = computeBoardDim(vfx.boardDim.life, vfx.boardDim.liftLife, r, grid.length);
      if (dim <= 0.01) continue;
      ctx.globalAlpha = dim * 0.58;
      for (let c = 0; c < grid[r].length; c++) {
        if (!grid[r][c]?.active) continue;
        ctx.fillRect(originX + c * cellSize, originY + r * cellSize, cellSize, cellSize);
      }
    }
    ctx.restore();
  }

  // Keyboard / Armed Booster targeting reticle + live tactical blast previews
  const reticleCell = armedBooster
    ? hovered ?? cursor ?? findDefaultBoosterAimCell(grid, armedBooster, hint)
    : cursor;
  if (reticleCell && grid[reticleCell.row]?.[reticleCell.col]?.active) {
    const rx = originX + reticleCell.col * cellSize;
    const ry = originY + reticleCell.row * cellSize;
    const rcx = rx + cellSize * 0.5;
    const rcy = ry + cellSize * 0.5;
    ctx.save();
    if (armedBooster) {
      const pulse = 0.55 + 0.45 * Math.sin(vfx.time * 8);
      ctx.globalCompositeOperation = 'lighter';

      // Booster-specific tactical blast preview overlay
      if (armedBooster === 'magicWand') {
        // Full row + column cross-blast preview lanes
        ctx.globalAlpha = 0.18 + pulse * 0.14;
        ctx.fillStyle = '#f472b6';
        for (let c = 0; c < grid[reticleCell.row].length; c++) {
          if (!grid[reticleCell.row][c]?.active) continue;
          const tx = originX + c * cellSize + 2;
          drawRoundedRect(ctx, tx, ry + 2, cellSize - 4, cellSize - 4, 8);
          ctx.fill();
        }
        ctx.fillStyle = '#c084fc';
        for (let r = 0; r < grid.length; r++) {
          if (!grid[r]?.[reticleCell.col]?.active) continue;
          const ty = originY + r * cellSize + 2;
          drawRoundedRect(ctx, rx + 2, ty, cellSize - 4, cellSize - 4, 8);
          ctx.fill();
        }
        ctx.globalAlpha = 0.5 + pulse * 0.35;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -vfx.time * 42;
        ctx.beginPath();
        ctx.moveTo(originX, rcy);
        ctx.lineTo(originX + metrics.boardWidth, rcy);
        ctx.moveTo(rcx, originY);
        ctx.lineTo(rcx, originY + metrics.boardHeight);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      } else if (armedBooster === 'stripeBrush') {
        // Color-matched blast-lane preview with animated outward-streaming chevrons
        const paintsRow = vfx.brushAim?.(reticleCell) !== 'striped-v';
        const lineLength = paintsRow ? grid[reticleCell.row].length : grid.length;
        const hoveredCandyColor = grid[reticleCell.row][reticleCell.col]?.candy?.color;
        const aimPal = hoveredCandyColor ? CANDY_PALETTE[hoveredCandyColor] : CANDY_PALETTE.blue;
        ctx.globalAlpha = 0.18 + pulse * 0.12;
        ctx.fillStyle = aimPal.glow;
        let minActive = lineLength;
        let maxActive = -1;
        for (let i = 0; i < lineLength; i++) {
          const lr = paintsRow ? reticleCell.row : i;
          const lc = paintsRow ? i : reticleCell.col;
          if (!grid[lr][lc]?.active) continue;
          minActive = Math.min(minActive, i);
          maxActive = Math.max(maxActive, i);
          drawRoundedRect(ctx, originX + lc * cellSize + 2, originY + lr * cellSize + 2, cellSize - 4, cellSize - 4, 8);
          ctx.fill();
        }
        if (maxActive >= minActive) {
          const startPx = (paintsRow ? originX : originY) + minActive * cellSize + 4;
          const endPx = (paintsRow ? originX : originY) + (maxActive + 1) * cellSize - 4;
          ctx.globalAlpha = 0.65 + pulse * 0.25;
          ctx.strokeStyle = aimPal.light;
          ctx.lineWidth = 2.4;
          ctx.setLineDash([7, 7]);
          ctx.lineDashOffset = -vfx.time * 42;
          ctx.beginPath();
          ctx.moveTo(paintsRow ? startPx : rcx, paintsRow ? rcy : startPx);
          ctx.lineTo(paintsRow ? endPx : rcx, paintsRow ? rcy : endPx);
          ctx.stroke();
          ctx.setLineDash([]);

          // Animated twin directional preview chevrons streaming outward from the target cell
          const originAxisPx = paintsRow ? rcx : rcy;
          const chevSpan = Math.max(5.5, cellSize * 0.14);
          const stepPx = cellSize * 0.9;
          const flowOffset = ((vfx.time * cellSize * 1.45) % stepPx + stepPx) % stepPx;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (const dir of [-1, 1] as const) {
            const maxDist = dir > 0 ? endPx - originAxisPx : originAxisPx - startPx;
            for (let d = flowOffset + cellSize * 0.35; d < maxDist - chevSpan; d += stepPx) {
              const distNorm = d / Math.max(1, maxDist);
              const chevA = (1 - distNorm * 0.55) * (0.68 + pulse * 0.24);
              const ax = paintsRow ? originAxisPx + dir * d : rcx;
              const ay = paintsRow ? rcy : originAxisPx + dir * d;
              ctx.beginPath();
              if (paintsRow) {
                ctx.moveTo(ax - dir * chevSpan, ay - chevSpan);
                ctx.lineTo(ax, ay);
                ctx.lineTo(ax - dir * chevSpan, ay + chevSpan);
              } else {
                ctx.moveTo(ax - chevSpan, ay - dir * chevSpan);
                ctx.lineTo(ax, ay);
                ctx.lineTo(ax + chevSpan, ay - dir * chevSpan);
              }
              ctx.globalAlpha = chevA * 0.72;
              ctx.strokeStyle = aimPal.dark;
              ctx.lineWidth = 4.2;
              ctx.stroke();
              ctx.globalAlpha = chevA;
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2.0;
              ctx.stroke();
            }
          }
        }
        ctx.globalAlpha = 1;
      } else if (armedBooster === 'colorBomb') {
        // Electric lightning tethers from hovered cell to every matching-color candy
        const hoveredColor = grid[reticleCell.row][reticleCell.col]?.candy?.color;
        if (hoveredColor) {
          const pal = CANDY_PALETTE[hoveredColor];
          for (let r = 0; r < grid.length; r++) {
            for (let c = 0; c < grid[r].length; c++) {
              if (r === reticleCell.row && c === reticleCell.col) continue;
              const cand = grid[r][c]?.candy;
              if (!cand || cand.color !== hoveredColor || cand.special === 'drop-target') continue;
              const tx = originX + (c + 0.5) * cellSize;
              const ty = originY + (r + 0.5) * cellSize;
              const tetherBolt = buildRoyalElectricBoltPath(
                rcx,
                rcy,
                tx,
                ty,
                vfx.time,
                Math.max(18, cellSize * 0.42),
                r * 13.7 + c * 7.3,
                0.78,
                false,
              );
              strokeRoyalElectricBolt(
                ctx,
                tetherBolt.main,
                pal.glow,
                Math.max(1.4, cellSize * 0.034),
                0.48 + pulse * 0.34,
              );
              ctx.globalAlpha = 0.78;
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.arc(tx, ty, 3.2 + pulse * 1.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.globalAlpha = 1;
        }
      } else if (armedBooster === 'hammer') {
        // Impact highlight glow on single targeted cell
        ctx.globalAlpha = 0.22 + pulse * 0.16;
        ctx.fillStyle = '#fb7185';
        drawRoundedRect(ctx, rx + 2, ry + 2, cellSize - 4, cellSize - 4, 9);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.translate(rcx, rcy);
      ctx.rotate(vfx.time * 2.4);
      ctx.strokeStyle =
        armedBooster === 'magicWand'
          ? '#e879f9'
          : armedBooster === 'stripeBrush'
            ? '#38bdf8'
            : armedBooster === 'colorBomb'
              ? '#facc15'
              : '#fb7185';
      ctx.lineWidth = 2.8;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, cellSize * 0.44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.2;
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI * 0.5);
        ctx.beginPath();
        ctx.moveTo(cellSize * 0.34, 0);
        ctx.lineTo(cellSize * 0.49, 0);
        ctx.stroke();
      }

      // 4 converging glowing corner-lock chevrons breathing inward on the target tile
      const lockState = computeBoosterLockChevronState(vfx.time);
      ctx.rotate(-vfx.time * 2.4 + lockState.rotationPulse);
      ctx.globalAlpha = lockState.glowAlpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, cellSize * 0.045);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const chevOff = cellSize * lockState.inwardOffsetRatio;
      const chevLen = cellSize * lockState.chevronSizeRatio;
      for (let corner = 0; corner < 4; corner++) {
        ctx.save();
        ctx.rotate(corner * (Math.PI * 0.5) + Math.PI * 0.25);
        ctx.beginPath();
        ctx.moveTo(chevOff + chevLen * 0.45, -chevLen * 0.55);
        ctx.lineTo(chevOff - chevLen * 0.2, 0);
        ctx.lineTo(chevOff + chevLen * 0.45, chevLen * 0.55);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      const kPulse = 0.5 + 0.5 * Math.sin(vfx.time * 6.5);
      const bx = rx + 2.5;
      const by = ry + 2.5;
      const bw = cellSize - 5;
      const cornerLen = Math.max(8, cellSize * 0.22);
      ctx.globalAlpha = vTheme.isDark ? 0.68 + kPulse * 0.28 : 0.76 + kPulse * 0.24;
      ctx.strokeStyle = vTheme.isDark
        ? '#67e8f9'
        : SHOW_YELLOW_ITEM_BORDER
          ? '#fef08a'
          : 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      // Top-left bracket
      ctx.moveTo(bx, by + cornerLen);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + cornerLen, by);
      // Top-right bracket
      ctx.moveTo(bx + bw - cornerLen, by);
      ctx.lineTo(bx + bw, by);
      ctx.lineTo(bx + bw, by + cornerLen);
      // Bottom-left bracket
      ctx.moveTo(bx, by + bw - cornerLen);
      ctx.lineTo(bx, by + bw);
      ctx.lineTo(bx + cornerLen, by + bw);
      // Bottom-right bracket
      ctx.moveTo(bx + bw - cornerLen, by + bw);
      ctx.lineTo(bx + bw, by + bw);
      ctx.lineTo(bx + bw, by + bw - cornerLen);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4c. Practice foreground uses the same clock and formation as the candy motion.
  if (tutorialHighlight && activePracticeCache) {
    const cachedTut = activePracticeCache;

    ctx.save();
    // Soft deep-plum scrim over non-focused tiles so rose-white Starburst Nova focus rings shine cleanly
    if (tutorialHighlight.dimNonFocus && cachedTut.focusMask.size > 0) {
      ctx.fillStyle = vTheme.isDark ? 'rgba(16, 5, 24, 0.62)' : 'rgba(38, 10, 32, 0.42)';
      const denied = vfx.practiceNudge?.denied ?? [];
      const denyGlow = vfx.practiceNudge ? computePracticeDenyGlow(vfx.practiceNudge.life) : 0;
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          if (!grid[r][c]?.active) continue;
          if (cachedTut.focusMask.has((r << 5) | c)) continue;
          const dx = originX + c * cellSize + 1;
          const dy = originY + r * cellSize + 1;
          const refused = denyGlow > 0 && denied.some((cell) => cell.row === r && cell.col === c);
          ctx.globalAlpha = refused ? 1 - denyGlow : 1;
          drawRoundedRect(ctx, dx, dy, cellSize - 2, cellSize - 2, 8);
          ctx.fill();
          if (refused) {
            ctx.globalAlpha = denyGlow;
            ctx.strokeStyle = '#fb7185';
            ctx.lineWidth = Math.max(2, cellSize * 0.05);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    // Clean practice foreground markers (zero plasma effects)
    for (let fi = 0; fi < cachedTut.focusKeys.length; fi++) {
      const fk = cachedTut.focusKeys[fi];
      const rr = fk.row;
      const cc = fk.col;
      if (!grid[rr]?.[cc]?.active) continue;
      const isPrimaryHandle = fk.isPrimary;
      const fcx = originX + (cc + 0.5) * cellSize;
      const fcy = originY + (rr + 0.5) * cellSize;

      // Crisp royal-reticle tap target & hovering gem pointer (source-over for pastel + dark clarity)
      if (tutorialHighlight.actionKind === 'tap' && isPrimaryHandle) {
        const crosshair = computePracticeTapCrosshair(practiceTime);
        const rippleU = (practiceTime * 0.95) % 1;
        const rippleFade = Math.pow(1 - rippleU, 1.35);
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';

        // Dual expanding target ripples encircling the candy to tap
        ctx.strokeStyle = '#f43f5e';
        ctx.globalAlpha = rippleFade * 0.86;
        ctx.lineWidth = Math.max(2.2, cellSize * 0.056);
        ctx.beginPath();
        ctx.arc(fcx, fcy, cellSize * (0.28 + rippleU * 0.34), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#fef08a';
        ctx.globalAlpha = rippleFade * 0.92;
        ctx.lineWidth = Math.max(1.2, cellSize * 0.026);
        ctx.beginPath();
        ctx.arc(fcx, fcy, cellSize * (0.2 + rippleU * 0.26), 0, Math.PI * 2);
        ctx.stroke();

        // 4 rotating royal corner reticle brackets hugging the tap target
        ctx.save();
        ctx.translate(fcx, fcy);
        ctx.rotate(crosshair.rotation * 0.35);
        const rRad = cellSize * (0.41 + 0.03 * Math.sin(practiceTime * 5.2));
        const bTick = Math.max(5.5, cellSize * 0.13);
        ctx.strokeStyle = '#9f1239';
        ctx.lineWidth = Math.max(3.6, cellSize * 0.088);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let bi = 0; bi < 4; bi++) {
          ctx.save();
          ctx.rotate((Math.PI / 2) * bi);
          ctx.beginPath();
          ctx.moveTo(rRad - bTick, -rRad);
          ctx.lineTo(rRad, -rRad);
          ctx.lineTo(rRad, -rRad + bTick);
          ctx.stroke();
          ctx.restore();
        }
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = Math.max(1.6, cellSize * 0.038);
        for (let bi = 0; bi < 4; bi++) {
          ctx.save();
          ctx.rotate((Math.PI / 2) * bi);
          ctx.beginPath();
          ctx.moveTo(rRad - bTick, -rRad);
          ctx.lineTo(rRad, -rRad);
          ctx.lineTo(rRad, -rRad + bTick);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // Hovering faceted rose-gold diamond pointer bobbing above the tap target
        const chevY = fcy - cellSize * crosshair.chevronOffsetRatio;
        const crystalW = Math.max(7.2, cellSize * 0.15);
        const crystalH = Math.max(11, cellSize * 0.24);
        ctx.save();
        ctx.translate(fcx, chevY);
        drawBlurredCircle(ctx, 0, 0, crystalH * 0.78, '#f43f5e', 0.56, '#fef08a', 0.35);
        ctx.fillStyle = '#f43f5e';
        ctx.globalAlpha = 0.98;
        ctx.beginPath();
        ctx.moveTo(0, crystalH * 0.64);
        ctx.lineTo(crystalW * 0.72, -crystalH * 0.08);
        ctx.lineTo(0, -crystalH * 0.56);
        ctx.lineTo(-crystalW * 0.72, -crystalH * 0.08);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#881337';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Crisp sunlit upper-left gem facet
        ctx.fillStyle = '#ffe4e6';
        ctx.beginPath();
        ctx.moveTo(0, -crystalH * 0.48);
        ctx.lineTo(-crystalW * 0.58, -crystalH * 0.08);
        ctx.lineTo(0, crystalH * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Crisp 4-point rose-gold center star bobbing gently on tap target
        const bob = Math.sin(practiceTime * 6.5) * 3.0;
        const tapOrbR = Math.max(8.5, cellSize * 0.17);
        drawBlurredCircle(ctx, fcx, fcy + bob, tapOrbR * 1.15, '#f43f5e', 0.6, '#ffe4e6', 0.38);
        ctx.save();
        ctx.translate(fcx, fcy + bob);
        ctx.rotate(practiceTime * 2.4);
        ctx.globalAlpha = 0.98;
        drawCachedFourPointStar(ctx, tapOrbR * 1.02, '#e11d48');
        drawCachedFourPointStar(ctx, tapOrbR * 0.78, '#ffffff');
        ctx.restore();
        ctx.restore();
      }
    }

    const { swapFrom: from, swapTo: to } = tutorialHighlight;
    if (from && to && activePracticeSwipe && dragFeedback) {
      const x = originX + (from.col + 0.5) * cellSize;
      const y = originY + (from.row + 0.5) * cellSize;
      const dx = to.col - from.col;
      const dy = to.row - from.row;
      const phase = activePracticeSwipe;
      const piece = grid[from.row]?.[from.col]?.candy;
      const pose = practicePointerPose(phase, dx, dy);
      // The dragged candy rides under the fingertip, lands, then clears with its new neighbors.
      if (piece && practiceDemo && practiceCarrying && practiceDemo.matchScale > 0.04) {
        const ride = computePracticeCandyMotion(
          from.row, from.col, phase, activePracticeGhost, from, to,
          cachedTut.formation.patternCells, 'swap', practiceTime,
        );
        const arc = Math.sin(phase.glideU * Math.PI);
        const lift = 1 + 0.14 * arc;
        if (arc > 0.02) {
          // The shadow drops away as the candy is lifted over its neighbor.
          ctx.save();
          ctx.globalAlpha = 0.34 * arc;
          ctx.fillStyle = '#1e0b2e';
          ctx.beginPath();
          ctx.ellipse(
            x + ride.dxRatio * cellSize, y + (ride.dyRatio + 0.3 + 0.12 * arc) * cellSize,
            cellSize * 0.32, cellSize * 0.12, 0, 0, Math.PI * 2,
          );
          ctx.fill();
          ctx.restore();
        }
        drawGlossyCandy(
          ctx,
          x + ride.dxRatio * cellSize,
          y + (ride.dyRatio - 0.06 * arc) * cellSize,
          cellSize,
          piece.color,
          piece.special,
          practiceTime,
          ride.scaleX * lift * practiceDemo.matchScale,
          ride.scaleY * lift * practiceDemo.matchScale,
          ride.tiltRad,
          true,
          undefined,
          vfx.colorblindSymbolsEnabled,
        );
      }

      // Light each partner in order of distance from the landing cell with dual-rim bevels
      // and crisp corner sparkle stars so matches pop on pastel and dark themes alike.
      const locked = dragFeedback.aligned;
      if (locked || (phase.releaseRing > 0 && phase.releaseRing < 1)) {
        for (const cell of cachedTut.formation.patternCells) {
          const distance = Math.abs(cell.col - to.col) + Math.abs(cell.row - to.row);
          const age = (phase.releaseRing - distance * 0.09) / 0.66;
          const strength = locked ? 1 : age > 0 && age < 1 ? Math.sin(Math.PI * age) : 0;
          if (strength <= 0) continue;
          const cx = originX + cell.col * cellSize;
          const cy = originY + cell.row * cellSize;
          ctx.save();
          ctx.globalAlpha = strength;
          if (locked || SHOW_YELLOW_ITEM_BORDER) {
            ctx.strokeStyle = locked ? '#047857' : '#b45309';
            ctx.lineWidth = Math.max(3.6, cellSize * 0.105);
            drawRoundedRect(ctx, cx + 2, cy + 2, cellSize - 4, cellSize - 4, 10);
            ctx.stroke();
            ctx.strokeStyle = locked ? '#34d399' : '#fde047';
            ctx.lineWidth = Math.max(2.0, cellSize * 0.058);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(0.9, cellSize * 0.022);
            ctx.stroke();
          }
          if (vfx.particleLevel !== 'off') {
            ctx.translate(cx + cellSize * 0.86, cy + cellSize * 0.14);
            ctx.rotate(practiceTime * 3.2 + distance * 0.9);
            drawCachedFourPointStar(ctx, cellSize * 0.2 * strength, locked ? '#34d399' : '#f59e0b');
            drawCachedFourPointStar(ctx, cellSize * 0.14 * strength, '#ffffff');
          }
          ctx.restore();
        }
      }

      if (practiceBlast) {
        // Shown while a finger is on the board too, so the player sees what the swap will hit.
        const tint = practiceDemo
          ? phase.glideU * practiceDemo.cueAlpha * (practiceDemo.burstU > 0 ? 0 : 1)
          : selected ? (dragFeedback.aligned ? 1 : 0.5) : 0.6;
        drawPracticeBlast(
          ctx, originX, originY, cellSize, practiceBlast, tint, practiceDemo?.burstU ?? 0,
          CANDY_PALETTE[practiceBlast.color].main,
          (r, c) => CANDY_PALETTE[grid[r]?.[c]?.candy?.color ?? practiceBlast.color].main,
          vfx.particleLevel !== 'off', practiceTime,
        );
      }

      // Payoff: the matched candies light up, burst, and stream into the special this lesson teaches.
      if (piece && practiceDemo) {
        if (!practiceBlast && vfx.particleLevel !== 'off') {
          drawPracticeMatchLine(
            ctx, originX, originY, cellSize, cachedTut.formation.edges,
            practiceDemo.flashU, CANDY_PALETTE[piece.color].main, to,
          );
        }
        if (practiceDemo.burstU > 0 && !practiceBlast && vfx.particleLevel !== 'off') {
          for (const cell of cachedTut.formation.patternCells) {
            const distance = Math.abs(cell.col - to.col) + Math.abs(cell.row - to.row);
            const burstU = (practiceDemo.burstU - distance * 0.08) / (1 - distance * 0.08);
            drawPracticeBurst(
              ctx,
              originX + (cell.col + 0.5) * cellSize,
              originY + (cell.row + 0.5) * cellSize,
              cellSize, burstU, CANDY_PALETTE[piece.color].main, cell.row * 3 + cell.col,
            );
          }
        }
        const result = tutorialHighlight.resultSpecial;
        if (result && practiceDemo.resultScale > 0.04) {
          const rx = originX + (to.col + 0.5) * cellSize;
          const ry = originY + (to.row + 0.5) * cellSize;
          if (vfx.particleLevel !== 'off') {
            drawPracticeResultRays(ctx, rx, ry, cellSize, practiceDemo.resultScale, practiceTime);
          }
          const grow = 1.16 * practiceDemo.resultScale;
          const squash = practiceArrivalSquash(practiceDemo.arriveU);
          drawGlossyCandy(
            ctx, rx, ry, cellSize, piece.color, result, practiceTime,
            grow * (1 + squash), grow * (1 - squash), 0, true,
          );
        }
        if (result && vfx.particleLevel !== 'off') {
          drawPracticeMerge(
            ctx, originX, originY, cellSize, cachedTut.formation.patternCells, to,
            practiceDemo.mergeU, practiceDemo.arriveU, CANDY_PALETTE[piece.color].main,
          );
        }
      }

      drawPracticeGuide(
        ctx, x, y, cellSize, from, to, pose, selected, locked,
        !!activePracticeNudge?.active, phase, practiceDemo?.cueAlpha ?? 1,
      );
      if (activePracticeNudge?.active && !vfx.reducedMotion) {
        drawPracticeSpotlight(ctx, x, y, cellSize, activePracticeNudge.ringProgress);
      }
    }
    ctx.restore();
  }

  if (practiceWin && winState && winSpot) {
    const winColor = CANDY_PALETTE[practiceWin.color].main;
    drawPracticeMatchLine(ctx, originX, originY, cellSize, practiceWin.edges, winState.flashU, winColor, practiceWin.target);
    if (practiceWin.special) {
      const { target } = practiceWin;
      drawPracticeMerge(
        ctx, originX, originY, cellSize,
        practiceWin.cells.filter((p) => p.row !== target.row || p.col !== target.col),
        winSpot, winState.mergeU, winState.arriveU, winColor,
      );
    }
  }

  if (targetGuide) drawTargetFocus(ctx, metrics, targetGuide, vfx.reducedMotion ? 0 : vfx.time);
  if (moveGuide) {
    drawMoveGuide(ctx, metrics, moveGuide, previewPartner, vfx.time, vfx.reducedMotion);
  }
  renderRoyalEffects(ctx, vfx, metrics, CANDY_PALETTE, 'overlay');

  // Keep surviving layers readable above the debris, then fade at rest.
  for (const hit of vfx.obstacleHits) {
    const u = hit.life / hit.maxLife;
    if (u < 0) continue;
    ctx.save();
    ctx.translate(originX, originY);
    if (!vfx.reducedMotion && vfx.particleLevel !== 'off') {
      if (hit.splashFrom) drawSodaJet(ctx, hit.splashFrom, hit, cellSize, u);
      if (hit.remainingLayers === 0) {
        ctx.translate((hit.col + 0.5) * cellSize, (hit.row + 0.5) * cellSize);
        drawObstacleBreak(ctx, hit, cellSize, u, vfx.time, vfx.particleLevel === 'full');
      }
    }
    if (hit.remainingLayers <= 0) {
      ctx.restore();
      continue;
    }
    const lift = vfx.reducedMotion ? 0 : 0.1 * Math.sin(Math.PI * u);
    ctx.scale(cellSize, cellSize);
    ctx.globalAlpha = Math.max(0, Math.min(1, (1 - u) * 4));
    drawImpactPips(ctx, hit.col + 0.5, hit.row + 0.15 - lift, hit.remainingLayers, true);
    ctx.restore();
  }

  // 7. Jelly fish take two or three leaps depending on the target distance.
  for (const fish of vfx.fishes) {
    const u = Math.min(1, fish.life / fish.maxLife);
    const jump = computeFishJumpState(
      u,
      fish.fromX,
      fish.fromY,
      fish.toX,
      fish.toY,
      cellSize,
      vfx.time,
      fish.lateralArc,
      metrics,
    );
    const pal = CANDY_PALETTE[fish.color];
    const leaps = fishLeapWindows(Math.hypot(fish.toX - fish.fromX, fish.toY - fish.fromY), cellSize);
    const diveStart = leaps[leaps.length - 1][1];
    const dive = Math.min(1, Math.max(0, (u - diveStart) / (1 - diveStart)));
    const sink = 1 - dive * dive * (3 - 2 * dive);

    // 7a. Ground-plane shadow gliding beneath the fish (shrinks high at each hop apex, tightens on bounce & landing)
    ctx.save();
    ctx.globalAlpha = jump.shadowAlpha * sink;
    ctx.fillStyle = 'rgb(8, 20, 42)';
    ctx.beginPath();
    ctx.ellipse(
      jump.shadowX,
      jump.shadowY,
      cellSize * 0.34 * jump.shadowScale,
      cellSize * 0.14 * jump.shadowScale,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();

    // 7b. Compact single-tile aqua beacon, converging crosshair glints, 2-hop comet arc ribbon, & crisp bounce/splash bursts
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const marker = computeFishTargetMarkerState(u, vfx.time, cellSize);
    drawBlurredCircle(
      ctx,
      fish.toX,
      fish.toY,
      marker.glowRadius,
      '#38bdf8',
      marker.glowAlpha * sink,
      '#e0f2fe',
      0.35,
    );
    for (let g = 0; g < 4; g++) {
      const ang = marker.orbitAngle + (g * Math.PI) / 2;
      ctx.save();
      ctx.translate(
        fish.toX + Math.cos(ang) * marker.orbitRadius,
        fish.toY + Math.sin(ang) * marker.orbitRadius,
      );
      ctx.rotate(ang + vfx.time * 2.5);
      ctx.globalAlpha = marker.sparkleAlpha * sink;
      drawCachedFourPointStar(
        ctx,
        Math.max(2.6, cellSize * 0.085 * marker.sparkleScale),
        g % 2 === 0 ? '#ffffff' : pal.light,
      );
      ctx.restore();
    }

    // Start a fresh wake after each rebound so it cannot cut across the turn.
    if (jump.phase === 'leap' && vfx.particleLevel !== 'off' && !vfx.reducedMotion) {
      const full = vfx.particleLevel === 'full';
      const arcSamples = full ? 12 : 7;
      const [start, end] = leaps.find(([, hit]) => u < hit)!;
      const arcSpan = Math.min(u - start, full ? 0.17 : 0.12);
      ctx.globalAlpha = Math.min(1, (end - u) / 0.055);
      ctx.globalCompositeOperation = 'source-over';
      for (let s = 0; s <= arcSamples; s++) {
        const frac = s / arcSamples;
        const wu = Math.max(start, u - (1 - frac) * arcSpan);
        const sample = computeFishJumpState(
          wu,
          fish.fromX,
          fish.fromY,
          fish.toX,
          fish.toY,
          cellSize,
          vfx.time,
          fish.lateralArc,
          metrics,
        );
        _fishArcPtsScratch[s].x = sample.x;
        _fishArcPtsScratch[s].y = sample.y;
      }
      drawTaperedCometRibbon(ctx, _fishArcPtsScratch, cellSize * 0.17, '#008ed6', 0.8, 0, arcSamples + 1);
      drawTaperedCometRibbon(ctx, _fishArcPtsScratch, cellSize * 0.08, '#95faff', 0.96, 0, arcSamples + 1);
      if (full) {
        drawTaperedCometRibbon(ctx, _fishArcPtsScratch, cellSize * 0.026, '#ffffff', 0.95, 0, arcSamples + 1);
      }
    }

    ctx.restore();

    // Fold into the splash instead of vanishing at full size on the last frame.
    const swimWavePhase = u * Math.PI * 10 + jump.tailWag * 0.48;
    drawGlossyCandy(
      ctx,
      jump.x,
      jump.y,
      cellSize * 0.96,
      fish.color,
      'fish',
      vfx.time,
      jump.scaleX * sink,
      (jump.facingLeft ? -1 : 1) * jump.scaleY * sink,
      jump.heading,
      true,
      swimWavePhase,
    );
  }
  // Note: Flying objective target items render on the z-20 overlay canvas via renderFlyerOverlay() so HUD stays behind them!

  // 9. Pooled candy particles
  renderVfxParticles(ctx, vfx, cellSize);

  // 10. Theme-Harmonized Callout Banners & Non-Score Popups (score popups gated by SHOW_SCORE_POPUPS)
  for (const pop of vfx.popups) {
    if (!SHOW_SCORE_POPUPS && !pop.isCallout && isScorePopupPayload(pop.text, pop.points)) {
      continue;
    }
    const progress = Math.min(1, pop.life / pop.maxLife);
    const popArc = computeScorePopupArc(progress, pop.isCallout || pop.tier === 'mega');
    const burstFlare = computeFloatingTextBurstFlare(progress, pop.cascade ?? 0);
    const alpha = popArc.alpha;
    const sx = popArc.scaleX * burstFlare.impactScaleBoost;
    const sy = popArc.scaleY * burstFlare.impactScaleBoost;

    const tiltDir = pop.seed % 2 < 1 ? -1 : 1;
    const tilt = tiltDir * (pop.isCallout ? 0.024 : 0.058) * Math.max(0, 1 - progress * 2.2);
    const isMegaScore = !pop.isCallout && pop.tier === 'mega';
    const isBigScore = !pop.isCallout && pop.tier === 'big';
    const isPastelPopup = !vTheme.isDark;

    const fontSize = pop.isCallout
      ? Math.round(cellSize * 0.48)
      : isMegaScore
        ? Math.round(cellSize * 0.56)
        : isBigScore
          ? Math.round(cellSize * 0.5)
          : Math.round(cellSize * 0.45);

    const popupSprite = getCachedPopupSprite({
      text: pop.text,
      isCallout: pop.isCallout,
      tier: pop.tier === 'big' || pop.tier === 'mega' ? pop.tier : 'normal',
      hasHalo: Boolean(pop.hasHalo),
      candyColor: pop.candyColor,
      fontSize,
      cellSize,
      isPastelPopup,
    });

    ctx.save();
    ctx.globalAlpha = alpha;
    const popupFont = `700 ${fontSize}px "Fredoka", "Nunito", sans-serif`;

    // Measure callout width and apply responsive auto-fit so wings NEVER clip on any screen
    const popupScale = POPUP_TEXT_SCALE;
    let drawX = pop.x;
    let fitScale = 1;
    let plaqueW = 0;
    let plaqueH = 0;
    let tailW = 0;
    if (pop.isCallout) {
      if (popupSprite) {
        plaqueW = popupSprite.plaqueW;
        plaqueH = popupSprite.plaqueH;
        tailW = popupSprite.tailW;
      } else {
        const textW = getCachedTextWidth(ctx, popupFont, pop.text);
        plaqueW = Math.max(cellSize * 2.5, textW + cellSize * 1.05);
        plaqueH = fontSize * 1.54;
        tailW = cellSize * 0.44;
      }
      const totalNaturalW = (plaqueW + tailW * 2 + 16) * pop.scale * popupScale;
      const maxAllowedW = Math.min(width - 24, metrics.boardWidth + cellSize * 0.7);
      if (totalNaturalW > maxAllowedW) {
        fitScale = Math.max(0.68, maxAllowedW / totalNaturalW);
      }
      const halfSpan = (totalNaturalW * fitScale) * 0.5 + 8;
      drawX = Math.max(halfSpan, Math.min(width - halfSpan, originX + metrics.boardWidth * 0.5));
    } else if ((pop.cascade ?? 0) >= 2) {
      const textW = popupSprite ? popupSprite.logicalW : getCachedTextWidth(ctx, popupFont, pop.text) + cellSize * 0.9;
      const naturalW = textW * pop.scale * popupScale;
      const maxAllowedW = Math.min(width - 24, metrics.boardWidth * 0.92);
      if (naturalW > maxAllowedW) {
        fitScale = Math.max(0.72, maxAllowedW / naturalW);
      }
      const halfSpan = (naturalW * fitScale) * 0.5 + 14;
      drawX = Math.max(
        originX + Math.min(halfSpan, metrics.boardWidth * 0.46),
        Math.min(originX + metrics.boardWidth - Math.min(halfSpan, metrics.boardWidth * 0.46), pop.x),
      );
    }
    ctx.translate(drawX, pop.y);

    // Theme-Matched Starburst Rays & Orbiting Sparkles behind callouts & big/mega scores
    const isPastelCallout = !vTheme.isDark;
    if (pop.hasHalo || pop.isCallout || burstFlare.active) {
      const auraR =
        (pop.isCallout ? cellSize * 1.75 * fitScale : isMegaScore ? cellSize * 1.15 : cellSize * 0.9) *
        Math.min(1.24, sx) *
        popupScale;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';

      // High-impact tier 2+ cascade burst flare: crisp expanding dual-rim contour (pastel & dark safe)
      if (burstFlare.active) {
        const flarePal = pop.candyColor ? CANDY_PALETTE[pop.candyColor] : null;
        if (burstFlare.ringAlpha > 0.01) {
          const ringRx = auraR * burstFlare.ringRadiusFactor * 1.15;
          const ringRy = auraR * burstFlare.ringRadiusFactor * 0.62;
          ctx.save();
          ctx.globalAlpha = alpha * burstFlare.ringAlpha;
          ctx.strokeStyle = flarePal ? flarePal.glow : isPastelCallout ? '#f43f5e' : '#00f5ff';
          ctx.lineWidth = Math.max(2.6, (1 - burstFlare.ringProgress) * 9.5);
          ctx.beginPath();
          ctx.ellipse(0, 0, ringRx, ringRy, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1.2, (1 - burstFlare.ringProgress) * 3.6);
          ctx.beginPath();
          ctx.ellipse(0, 0, ringRx * 0.94, ringRy * 0.94, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (SHOW_LIGHT_STREAKS && burstFlare.rayAlpha > 0.01) {
          const burstRays = (pop.cascade ?? 2) >= 4 ? 14 : 10;
          const rayLen = auraR * burstFlare.rayScale * 1.25;
          ctx.save();
          ctx.globalAlpha = alpha * burstFlare.rayAlpha;
          ctx.rotate(pop.seed + vfx.time * 1.9);
          for (let ri = 0; ri < burstRays; ri++) {
            ctx.rotate((Math.PI * 2) / burstRays);
            const rLen = ri % 2 === 0 ? rayLen : rayLen * 0.72;
            const rW = ri % 2 === 0 ? auraR * 0.095 : auraR * 0.06;
            const rayGrad = ctx.createLinearGradient(0, 0, 0, -rLen);
            rayGrad.addColorStop(0, '#ffffff');
            rayGrad.addColorStop(
              0.42,
              ri % 2 === 0 ? '#fef08a' : flarePal?.glow ?? (isPastelCallout ? '#f472b6' : '#38bdf8'),
            );
            rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = rayGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-rW, -rLen);
            ctx.lineTo(rW, -rLen);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (SHOW_LIGHT_STREAKS && (pop.isCallout || isMegaScore)) {
        const spokeCount: 8 | 12 = pop.isCallout ? 12 : 8;
        const pinwheel = getCachedPopupPinwheel(spokeCount, isPastelCallout);
        ctx.save();
        ctx.rotate(vfx.time * (pop.isCallout ? 0.95 : 1.4) + pop.seed);
        if (pinwheel) {
          ctx.drawImage(pinwheel, -auraR, -auraR, auraR * 2, auraR * 2);
        } else {
          const rayGradEven = ctx.createLinearGradient(0, 0, 0, -auraR);
          rayGradEven.addColorStop(
            0,
            isPastelCallout ? 'rgba(254, 240, 138, 0.48)' : 'rgba(0, 245, 255, 0.38)',
          );
          rayGradEven.addColorStop(1, 'rgba(255, 255, 255, 0)');
          const rayGradOdd = ctx.createLinearGradient(0, 0, 0, -auraR);
          rayGradOdd.addColorStop(
            0,
            isPastelCallout ? 'rgba(244, 114, 182, 0.42)' : 'rgba(255, 42, 157, 0.36)',
          );
          rayGradOdd.addColorStop(1, 'rgba(255, 255, 255, 0)');

          for (let r = 0; r < spokeCount; r++) {
            ctx.rotate((Math.PI * 2) / spokeCount);
            ctx.fillStyle = r % 2 === 0 ? rayGradEven : rayGradOdd;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-auraR * 0.1, -auraR);
            ctx.lineTo(auraR * 0.1, -auraR);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }

      const auraPal = pop.candyColor ? CANDY_PALETTE[pop.candyColor] : null;
      drawBlurredCircle(
        ctx,
        0,
        0,
        auraR,
        auraPal ? auraPal.glow : isPastelCallout ? '#f472b6' : '#00f5ff',
        isPastelCallout ? 0.48 : 0.44,
        auraPal ? auraPal.light : isPastelCallout ? '#fef08a' : '#ffffff',
        0.36,
      );

      // Orbiting 4-point celebratory sparkles (sunlit gold/rose/pearl on light themes, cyan/magenta/gold on dark)
      const sparkCount = pop.isCallout ? 8 : (pop.cascade ?? 0) >= 2 ? Math.min(8, 4 + (pop.cascade ?? 2)) : isMegaScore ? 5 : 3;
      for (let i = 0; i < sparkCount; i++) {
        const ang = pop.seed + vfx.time * 2.8 + (i * Math.PI * 2) / sparkCount;
        const rx = auraR * (pop.isCallout ? 1.05 : 0.78);
        const ry = auraR * (pop.isCallout ? 0.44 : 0.52);
        const spx = Math.cos(ang) * rx;
        const spy = Math.sin(ang) * ry;
        const spSize =
          (pop.isCallout ? 7.2 : isMegaScore ? 6.2 : 5.0) *
          popupScale *
          (0.65 + 0.35 * Math.sin(vfx.time * 10 + i * 2));
        const sparkCol = isPastelCallout
          ? i % 3 === 0
            ? '#ffffff'
            : i % 3 === 1
              ? '#fef08a'
              : auraPal?.light ?? '#fda4af'
          : i % 3 === 0
            ? auraPal?.light ?? '#00f5ff'
            : i % 3 === 1
              ? '#ff3b9a'
              : '#fef08a';
        ctx.save();
        ctx.translate(spx, spy);
        drawCachedFourPointStar(ctx, spSize, sparkCol);
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.rotate(tilt);
    ctx.scale(pop.scale * fitScale * sx * popupScale, pop.scale * fitScale * sy * popupScale);

    if (popupSprite) {
      ctx.drawImage(
        popupSprite.canvas,
        -popupSprite.originX,
        -popupSprite.originY,
        popupSprite.logicalW,
        popupSprite.logicalH,
      );
      // Dock a crisp tilted cascade multiplier badge (e.g. 2×, 3×) next to chain-reaction score popups
      if (!pop.isCallout && pop.cascadeBadge) {
        const badgePal = pop.candyColor ? CANDY_PALETTE[pop.candyColor] : null;
        const badgeFontPx = Math.max(12, Math.round(fontSize * 0.48));
        const bx = popupSprite.originX * 0.56 + 6;
        const by = -fontSize * 0.46;
        const bw = badgeFontPx * (pop.cascadeBadge.length * 0.72 + 0.9);
        const bh = badgeFontPx * 1.24;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(0.14);
        ctx.fillStyle = badgePal ? badgePal.dark : '#581238';
        drawRoundedRect(ctx, -bw * 0.5, -bh * 0.5 + 1.5, bw, bh, bh * 0.48);
        ctx.fill();
        const pillGrad = ctx.createLinearGradient(0, -bh * 0.5, 0, bh * 0.5);
        pillGrad.addColorStop(0, '#fef08a');
        pillGrad.addColorStop(1, badgePal ? badgePal.glow : '#f59e0b');
        ctx.fillStyle = pillGrad;
        drawRoundedRect(ctx, -bw * 0.5, -bh * 0.5, bw, bh, bh * 0.48);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.font = `800 ${badgeFontPx}px "Fredoka", "Nunito", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#3b0764';
        ctx.fillText(pop.cascadeBadge, 0, 0.5);
        ctx.restore();
      }
      if (pop.isCallout) {
        const pw = plaqueW;
        const ph = plaqueH;
        const pr = ph * 0.48;
        const sheen = computeCalloutSheenState(pop.maxLife - pop.life);
        if (SHOW_LIGHT_STREAKS || sheen.active) {
          ctx.save();
          drawRoundedRect(ctx, -pw * 0.5 + 2.5, -ph * 0.5 + 2.5, pw - 5, ph - 5, Math.max(4, pr - 2.5));
          ctx.clip();
          const sweepX = sheen.active
            ? -pw * 0.72 + sheen.progress * (pw * 1.44)
            : (-0.7 + progress * 1.9) * pw;
          const sweepAlpha = sheen.active
            ? sheen.alpha
            : isPastelCallout
              ? 0.38
              : 0.3;
          const sweepGrad = ctx.createLinearGradient(sweepX - 28, -ph * 0.5, sweepX + 28, ph * 0.5);
          sweepGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          sweepGrad.addColorStop(0.5, `rgba(255, 255, 255, ${sweepAlpha.toFixed(3)})`);
          sweepGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = sweepGrad;
          ctx.beginPath();
          ctx.moveTo(sweepX - 18, -ph * 0.6);
          ctx.lineTo(sweepX + 18, -ph * 0.6);
          ctx.lineTo(sweepX - 6, ph * 0.6);
          ctx.lineTo(sweepX - 42, ph * 0.6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    } else {
      // Direct canvas fallback when offscreen 2D canvas is unavailable (e.g. headless Node tests)
      let gradTop = '#ffffff';
      let gradMid = isPastelPopup ? '#fef9c3' : '#a5f3fc';
      let gradBot = isPastelPopup ? '#fbbf24' : '#00f5ff';
      let extrudeColor = isPastelPopup ? '#581238' : '#0c0626';
      let neonTubeColor = isPastelPopup ? '#fef08a' : '#00f5ff';
      let neonGlowRgba = isPastelPopup ? 'rgba(251, 191, 36, 0.56)' : 'rgba(0, 245, 255, 0.58)';

      if (pop.isCallout) {
        gradTop = '#ffffff';
        gradMid = '#fef08a';
        gradBot = isPastelPopup ? '#fbbf24' : '#ff3b9a';
        extrudeColor = isPastelPopup ? '#6b0f3a' : '#14052c';
        neonTubeColor = isPastelPopup ? '#fef08a' : '#00f5ff';
        neonGlowRgba = isPastelPopup ? 'rgba(254, 240, 138, 0.62)' : 'rgba(255, 59, 154, 0.56)';
      } else if (isMegaScore) {
        gradTop = '#ffffff';
        gradMid = '#fef08a';
        gradBot = isPastelPopup ? '#fb7185' : '#ff2a9d';
        extrudeColor = isPastelPopup ? '#5b1037' : '#16042b';
        neonTubeColor = isPastelPopup ? '#fde047' : '#00f5ff';
        neonGlowRgba = isPastelPopup ? 'rgba(244, 63, 94, 0.55)' : 'rgba(255, 42, 157, 0.65)';
      } else if (isBigScore || pop.hasHalo) {
        gradTop = '#ffffff';
        gradMid = '#fef08a';
        gradBot = '#f59e0b';
        extrudeColor = isPastelPopup ? '#5c183c' : '#170733';
        neonTubeColor = isPastelPopup ? '#fef08a' : '#00f5ff';
        neonGlowRgba = isPastelPopup ? 'rgba(251, 191, 36, 0.58)' : 'rgba(0, 245, 255, 0.62)';
      } else if (pop.candyColor) {
        const pal = CANDY_PALETTE[pop.candyColor];
        gradTop = '#ffffff';
        gradMid = pal.light;
        gradBot = pal.glow;
        extrudeColor = isPastelPopup ? '#4c1134' : '#0e0726';
        neonTubeColor = isPastelPopup ? '#ffffff' : pal.glow;
        neonGlowRgba = isPastelPopup ? `${pal.glow}80` : `${pal.glow}99`;
      }

      if (!pop.isCallout) {
        const shadowRx = Math.max(cellSize * 0.68, fontSize * (pop.text.length * 0.34 + 0.48));
        const shadowGrad = ctx.createRadialGradient(0, 2, 1, 0, 2, shadowRx);
        shadowGrad.addColorStop(0, isPastelPopup ? 'rgba(68, 16, 52, 0.44)' : 'rgba(6, 4, 22, 0.72)');
        shadowGrad.addColorStop(0.58, isPastelPopup ? 'rgba(88, 20, 64, 0.18)' : 'rgba(12, 8, 36, 0.34)');
        shadowGrad.addColorStop(1, 'rgba(10, 6, 26, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(0, 2, shadowRx, fontSize * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = popupFont;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (pop.isCallout) {
        const pw = plaqueW;
        const ph = plaqueH;
        const pr = ph * 0.48;
        const tailDrop = 6;

        const drawBannerWing = (dir: -1 | 1) => {
          const innerX = dir * (pw * 0.5 - 10);
          const outerX = dir * (pw * 0.5 + tailW);
          const notchX = dir * (pw * 0.5 + tailW * 0.6);
          const topY = -ph * 0.35 + tailDrop;
          const botY = ph * 0.43 + tailDrop;
          const midY = (topY + botY) * 0.5;

          ctx.save();
          ctx.strokeStyle = isPastelCallout
            ? 'rgba(254, 240, 138, 0.52)'
            : dir === -1
              ? 'rgba(0, 245, 255, 0.48)'
              : 'rgba(255, 42, 157, 0.48)';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(innerX, topY);
          ctx.lineTo(outerX, topY);
          ctx.lineTo(notchX, midY);
          ctx.lineTo(outerX, botY);
          ctx.lineTo(innerX, botY);
          ctx.closePath();
          ctx.stroke();

          const wingGrad = ctx.createLinearGradient(0, topY, 0, botY);
          if (isPastelCallout) {
            wingGrad.addColorStop(0, dir === -1 ? '#ec4899' : '#f59e0b');
            wingGrad.addColorStop(1, dir === -1 ? '#9f1239' : '#b45309');
          } else {
            wingGrad.addColorStop(0, '#2a0a4e');
            wingGrad.addColorStop(1, '#0d0626');
          }
          ctx.fillStyle = wingGrad;
          ctx.fill();

          ctx.strokeStyle = isPastelCallout ? '#fef08a' : dir === -1 ? '#00f5ff' : '#ff3b9a';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          ctx.fillStyle = isPastelCallout ? 'rgba(136, 19, 55, 0.45)' : 'rgba(4, 2, 16, 0.65)';
          ctx.beginPath();
          ctx.moveTo(innerX, botY);
          ctx.lineTo(dir * (pw * 0.5 - 2), ph * 0.42);
          ctx.lineTo(innerX, ph * 0.42);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };
        drawBannerWing(-1);
        drawBannerWing(1);

        ctx.save();
        ctx.fillStyle = isPastelCallout ? 'rgba(88, 12, 48, 0.36)' : 'rgba(4, 3, 18, 0.64)';
        drawRoundedRect(ctx, -pw * 0.5, -ph * 0.5 + 5, pw, ph, pr);
        ctx.fill();

        const outerBloomGrad = ctx.createLinearGradient(-pw * 0.5, 0, pw * 0.5, 0);
        if (isPastelCallout) {
          outerBloomGrad.addColorStop(0, 'rgba(251, 113, 133, 0.52)');
          outerBloomGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.65)');
          outerBloomGrad.addColorStop(1, 'rgba(168, 85, 247, 0.52)');
        } else {
          outerBloomGrad.addColorStop(0, 'rgba(0, 245, 255, 0.55)');
          outerBloomGrad.addColorStop(0.5, 'rgba(255, 42, 157, 0.55)');
          outerBloomGrad.addColorStop(1, 'rgba(0, 245, 255, 0.55)');
        }
        ctx.strokeStyle = outerBloomGrad;
        ctx.lineWidth = 11;
        drawRoundedRect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, pr);
        ctx.stroke();
        ctx.restore();

        const bodyGrad = ctx.createLinearGradient(0, -ph * 0.5, 0, ph * 0.5);
        if (isPastelCallout) {
          bodyGrad.addColorStop(0, '#f43f5e');
          bodyGrad.addColorStop(0.48, '#db2777');
          bodyGrad.addColorStop(1, '#9d174d');
        } else {
          bodyGrad.addColorStop(0, '#130b36');
          bodyGrad.addColorStop(0.48, '#230a45');
          bodyGrad.addColorStop(1, '#090924');
        }
        ctx.fillStyle = bodyGrad;
        drawRoundedRect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, pr);
        ctx.fill();

        // Top candy-glass highlight ribbon + entrance diagonal specular sheen sweep
        ctx.save();
        drawRoundedRect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, pr);
        ctx.clip();
        ctx.fillStyle = isPastelCallout ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.14)';
        drawRoundedRect(ctx, -pw * 0.46, -ph * 0.44, pw * 0.92, ph * 0.34, pr * 0.55);
        ctx.fill();
        const sheen = computeCalloutSheenState(pop.maxLife - pop.life);
        if (sheen.active) {
          const sx = -pw * 0.72 + sheen.progress * (pw * 1.44);
          const sw = Math.max(22, pw * 0.24);
          const sheenGrad = ctx.createLinearGradient(sx - sw, 0, sx + sw, 0);
          sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
          sheenGrad.addColorStop(0.5, `rgba(255,255,255,${sheen.alpha.toFixed(3)})`);
          sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sheenGrad;
          ctx.beginPath();
          ctx.moveTo(sx - sw * 0.7, -ph * 0.6);
          ctx.lineTo(sx + sw * 0.9, -ph * 0.6);
          ctx.lineTo(sx + sw * 0.25, ph * 0.6);
          ctx.lineTo(sx - sw * 1.35, ph * 0.6);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        const tubeGrad = ctx.createLinearGradient(-pw * 0.5, -ph * 0.5, pw * 0.5, ph * 0.5);
        if (isPastelCallout) {
          tubeGrad.addColorStop(0, '#fef9c3');
          tubeGrad.addColorStop(0.35, '#fbbf24');
          tubeGrad.addColorStop(0.68, '#fef08a');
          tubeGrad.addColorStop(1, '#f59e0b');
        } else {
          tubeGrad.addColorStop(0, '#00f5ff');
          tubeGrad.addColorStop(0.35, '#ff3b9a');
          tubeGrad.addColorStop(0.68, '#fde047');
          tubeGrad.addColorStop(1, '#00f5ff');
        }
        ctx.strokeStyle = tubeGrad;
        ctx.lineWidth = 3.8;
        drawRoundedRect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, pr);
        ctx.stroke();

        const studOffset = pw * 0.5 - ph * 0.42;
        for (const sDir of [-1, 1] as const) {
          ctx.save();
          ctx.translate(sDir * studOffset, 0);
          const studColor = isPastelCallout ? '#fef08a' : sDir === -1 ? '#00f5ff' : '#ff3b9a';
          drawBlurredCircle(ctx, 0, 0, fontSize * 0.42, studColor, 0.85, '#ffffff', 0.35);
          drawCachedFourPointStar(ctx, Math.max(5.5, fontSize * 0.24), '#ffffff');
          ctx.restore();
        }
      }

      const depth = pop.isCallout ? 3.0 : isMegaScore ? 3.0 : 2.5;
      const outerNeonW = pop.isCallout ? 10.5 : isMegaScore ? 10.2 : 9.2;
      const darkContourW = pop.isCallout ? 5.6 : isMegaScore ? 5.6 : 5.0;

      ctx.save();
      ctx.strokeStyle = neonGlowRgba;
      ctx.lineWidth = outerNeonW + 3.5;
      ctx.strokeText(pop.text, 0, 0);
      ctx.strokeStyle = neonTubeColor;
      ctx.lineWidth = outerNeonW - 1.5;
      ctx.strokeText(pop.text, 0, depth * 0.5);
      ctx.strokeText(pop.text, 0, 0);
      ctx.restore();

      ctx.lineWidth = darkContourW + 1.2;
      ctx.strokeStyle = extrudeColor;
      ctx.strokeText(pop.text, 0, depth);
      ctx.fillStyle = extrudeColor;
      ctx.fillText(pop.text, 0, depth);
      ctx.lineWidth = darkContourW;
      ctx.strokeText(pop.text, 0, 0);

      const faceGrad = ctx.createLinearGradient(0, -fontSize * 0.55, 0, fontSize * 0.52);
      faceGrad.addColorStop(0, gradTop);
      faceGrad.addColorStop(0.46, gradMid);
      faceGrad.addColorStop(1, gradBot);
      ctx.fillStyle = faceGrad;
      ctx.fillText(pop.text, 0, 0);

      if (isMegaScore || isBigScore) {
        const tw = getCachedTextWidth(ctx, popupFont, pop.text);
        for (const sDir of [-1, 1] as const) {
          ctx.save();
          ctx.translate(sDir * (tw * 0.5 + 10), -fontSize * 0.14);
          const starCol = isPastelPopup
            ? sDir === -1
              ? '#fef08a'
              : '#fda4af'
            : sDir === -1
              ? '#00f5ff'
              : '#ff3b9a';
          drawCachedFourPointStar(ctx, isMegaScore ? 6.2 : 4.6, starCol);
          drawCachedFourPointStar(ctx, isMegaScore ? 3.2 : 2.3, '#ffffff');
          ctx.restore();
        }
      }
    }

    ctx.restore();
  }

  // 11. Subtle Chromatic Impact Bloom on Heavy Power-Up Blasts (always-on lightweight sprite blit; richer in bloom/cinematic)
  if (vfx.boardFlash > 0.01) {
    const bx = originX + metrics.boardWidth * 0.5;
    const by = originY + metrics.boardHeight * 0.5;
    const br = Math.max(metrics.boardWidth, metrics.boardHeight) * 0.72;
    const flashMult =
      vfx.postProcessing === 'cinematic'
        ? 0.38
        : vfx.postProcessing === 'bloom'
          ? 0.26
          : 0.17;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    drawBlurredCircle(
      ctx,
      bx,
      by,
      br,
      vfx.boardFlashColor,
      vfx.boardFlash * flashMult,
      '#ffffff',
      0.36,
    );
    if (vfx.boardFlash > 0.16) {
      drawBlurredCircle(
        ctx,
        bx,
        by,
        br * 0.38,
        '#ffffff',
        (vfx.boardFlash - 0.16) * (flashMult * 0.85),
        vfx.boardFlashColor,
        0.48,
      );
    }
    ctx.restore();
  }

  const cascadeVis = computeCascadeEnergyVisuals(vfx.cascadeEnergy, vfx.feverIntensity, vfx.time);
  const rimAlpha = Math.max(
    cascadeBreath.rimShimmerAlpha * (vfx.postProcessing !== 'off' ? 1 : 0.72),
    cascadeVis.rimAlpha * (vfx.postProcessing !== 'off' ? 1 : 0.78),
  );
  if (SHOW_BOARD_BORDER_EFFECTS && (cascadeVis.active || rimAlpha > 0.04) && vfx.particleLevel !== 'off') {
    // Move a diagonal band of light over the actual cell boundary, including
    // cutouts. The intersection with each exposed edge is a moving highlight.
    const span = metrics.boardWidth + metrics.boardHeight;
    const front = (cascadeVis.active ? cascadeVis.sweepPhase : cascadeBreath.rimPhase) * span;
    const extent = cellSize * 1.6;
    const sx = originX + front * 0.5;
    const sy = originY + front * 0.5;
    const primary = vfx.cascadeColor || '#fde047';
    const accent = vfx.feverIntensity > 0.4 ? '#f472b6' : '#38bdf8';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const rim = ctx.createLinearGradient(sx - extent, sy - extent, sx + extent, sy + extent);
    rim.addColorStop(0, hexWithAlpha(primary, 0));
    rim.addColorStop(0.36, hexWithAlpha(primary, rimAlpha));
    rim.addColorStop(0.5, hexWithAlpha('#ffffff', rimAlpha));
    rim.addColorStop(0.64, hexWithAlpha(accent, rimAlpha));
    rim.addColorStop(1, hexWithAlpha(accent, 0));
    ctx.strokeStyle = rim;
    tracePerimeter(3);
    ctx.lineWidth = 9;
    ctx.globalAlpha = 0.28;
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.globalAlpha = 1;
    ctx.stroke();

    if (cascadeVis.active && cachedEdges) {
      const radius = Math.max(7, cellSize * 0.26) * cascadeVis.cornerStarScale;
      for (const e of cachedEdges) {
        const d = front - e.x1 - e.y1;
        if (d < 0 || d >= cellSize) continue;
        const x = originX + e.x1 + (e.nx ? 3 * e.nx : d);
        const y = originY + e.y1 + (e.ny ? 3 * e.ny : d);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(vfx.time * 2.4);
        ctx.globalAlpha = cascadeVis.cornerStarAlpha;
        drawBlurredCircle(ctx, 0, 0, radius * 1.9, primary, 0.65);
        drawCachedFourPointStar(ctx, radius, accent);
        drawCachedFourPointStar(ctx, radius * 0.68, '#ffffff');
        ctx.restore();
      }
    }
    ctx.restore();
  }

  ctx.restore();

  // 12. Screen-Space Post-Processing Pass (Zero-Readback Studio Bloom + Cached Vignette + Urgency/Fever Radiance)
  renderPostProcessingPass(ctx, width, height, vfx, visualTheme, lowMoves, lowMovesCount);
}

let cachedPostCanvas: HTMLCanvasElement | null = null;
let cachedPostKey = '';

function ensureCachedPostOverlay(
  width: number,
  height: number,
  postMode: 'bloom' | 'cinematic',
  isDark: boolean,
  isNeon = false,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  const key = `${w}x${h}:${postMode}:${isDark ? 'd' : 'l'}:${isNeon ? 'n' : 's'}`;
  if (cachedPostCanvas && cachedPostKey === key) return cachedPostCanvas;

  const off = cachedPostCanvas ?? document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return null;

  octx.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  const cy = h * 0.5;
  const innerR = Math.min(w, h) * 0.38;
  const outerR = Math.hypot(cx, cy);

  // Soft edge vignette framing for depth and board focus (keep neon stages bright & airy)
  const edgeAlpha = isNeon
    ? postMode === 'cinematic'
      ? 0.07
      : 0.04
    : postMode === 'cinematic'
      ? isDark
        ? 0.34
        : 0.14
      : isDark
        ? 0.2
        : 0.08;
  const vig = octx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(
    1,
    isNeon
      ? `rgba(28, 16, 68, ${edgeAlpha})`
      : isDark
        ? `rgba(2, 6, 23, ${edgeAlpha})`
        : `rgba(88, 28, 72, ${edgeAlpha})`,
  );
  octx.fillStyle = vig;
  octx.fillRect(0, 0, w, h);

  // Pre-baked cinematic studio airlight lift over playfield center (zero per-frame gradient allocations)
  if (postMode === 'cinematic' || isNeon) {
    const liftR = Math.min(w, h) * 0.62;
    const lift = octx.createRadialGradient(cx, h * 0.48, 8, cx, h * 0.48, liftR);
    const liftAlpha = isNeon ? 0.14 : isDark ? 0.075 : 0.06;
    lift.addColorStop(
      0,
      isNeon
        ? `rgba(186, 240, 255, ${liftAlpha})`
        : isDark
          ? `rgba(125, 211, 252, ${liftAlpha})`
          : `rgba(255, 248, 230, ${liftAlpha})`,
    );
    lift.addColorStop(1, 'rgba(255, 255, 255, 0)');
    octx.fillStyle = lift;
    octx.fillRect(0, 0, w, h);
  }

  cachedPostCanvas = off;
  cachedPostKey = key;
  return off;
}

export function renderPostProcessingPass(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  vfx: GameVfxState,
  visualTheme: VisualThemeId = 'classic',
  lowMoves = false,
  lowMovesCount?: number,
): void {
  if (width <= 0 || height <= 0) return;
  const vTheme = getVisualTheme(visualTheme);
  const postActive = vfx.postProcessing !== 'off';

  // Fever Overdrive perimeter aura (cached vignette blit — subtle & crisp even when postProcessing is 'off')
  if (vfx.feverIntensity > 0.2) {
    const feverScale = postActive ? 1 : 0.62;
    const feverSprite = getCachedFeverVignette(width, height, vTheme.isDark);
    if (feverSprite) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = vfx.feverIntensity * feverScale;
      ctx.drawImage(feverSprite, 0, 0, width, height);
      ctx.restore();
    } else {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxR = Math.hypot(cx, cy);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const feverGlow = ctx.createRadialGradient(cx, cy, maxR * 0.36, cx, cy, maxR);
      feverGlow.addColorStop(0, 'rgba(255, 255, 255, 0)');
      feverGlow.addColorStop(
        1,
        vTheme.isDark
          ? `rgba(232, 121, 249, ${(0.22 * vfx.feverIntensity * feverScale).toFixed(3)})`
          : `rgba(251, 146, 60, ${(0.18 * vfx.feverIntensity * feverScale).toFixed(3)})`,
      );
      ctx.fillStyle = feverGlow;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  if (vfx.postProcessing === 'off') return;

  // Subtle peripheral urgency heartbeat vignette on final moves / final Rush seconds (cached vignette)
  if (lowMoves) {
    const urgency = computeLowMovesUrgency(
      typeof lowMovesCount === 'number' ? lowMovesCount : 3,
      vfx.time,
    );
    const alpha = urgency.active ? urgency.alpha * 0.72 : 0.07 + (0.5 + 0.5 * Math.sin(vfx.time * 5.2)) * 0.1;
    const warnSprite = getCachedWarnVignette(width, height);
    if (warnSprite) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.drawImage(warnSprite, 0, 0, width, height);
      ctx.restore();
    }
  }

  // Blit cached vignette framing overlay (zero per-frame gradient allocations)
  const cachedOverlay = ensureCachedPostOverlay(
    width,
    height,
    vfx.postProcessing,
    vTheme.isDark,
    vTheme.category === 'neon',
  );
  if (cachedOverlay) {
    ctx.drawImage(cachedOverlay, 0, 0, width, height);
  }
}

export function renderVfxParticles(
  ctx: CanvasRenderingContext2D,
  vfx: GameVfxState,
  _cellSize = 56,
): void {
  renderRoyalParticles(ctx, vfx, getShatterPicture);
}

interface BoardPerimeterEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  nx: number;
  ny: number;
}

interface CachedBoardLayers {
  rows: number;
  cols: number;
  qCell: number;
  visualTheme: VisualThemeId;
  levelTheme: 'sky-caramel' | 'lotus-honey' | 'frost-berry';
  maskHash: number;
  pad: number;
  logicalW: number;
  logicalH: number;
  tileSpritePad: number;
  shadowCanvas: HTMLCanvasElement;
  tilesCanvas: HTMLCanvasElement;
  evenTileCanvas: HTMLCanvasElement;
  oddTileCanvas: HTMLCanvasElement;
  bezelCanvas: HTMLCanvasElement | null;
  perimeterEdges: BoardPerimeterEdge[];
  outline: OutlineCorner[][];
  topActiveRows: number[];
  bottomActiveRows: number[];
}

/** Corner radius of the board silhouette at zero outset, matched to the tile corners. */
const BOARD_OUTLINE_RADIUS = 9;
const BOARD_RIM_WIDTH = 5.4;
const BOARD_RIM_OUTSET = 2.9;

function buildBoardOutline(grid: GridCell[][], cellSize: number): OutlineCorner[][] {
  return buildCellOutline(grid.flat().filter((cell) => cell.active), cellSize);
}

export function drawCrystalTileFace(
  tctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  checker: boolean,
  vTheme: ReturnType<typeof getVisualTheme>,
): void {
  tctx.save();
  tctx.fillStyle = checker ? vTheme.tileEvenFill : vTheme.tileOddFill;
  drawRoundedRect(tctx, x, y, w, w, 8);
  tctx.fill();

  // Keep interior crystal shading strictly within the tile's 0.7 alpha channel
  // so gradients and facet highlights never stack opacity above BOARD_TILE_OPACITY.
  tctx.save();
  tctx.globalCompositeOperation = 'source-atop';

  // Shade each tile as a shallow well: darker under its top edge, lit along the bottom
  const depthGrad = tctx.createLinearGradient(x, y, x, y + w);
  if (vTheme.isDark) {
    depthGrad.addColorStop(0, 'rgba(2, 6, 23, 0.3)');
    depthGrad.addColorStop(0.22, 'rgba(2, 6, 23, 0.06)');
    depthGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
    depthGrad.addColorStop(1, 'rgba(255, 255, 255, 0.09)');
  } else {
    depthGrad.addColorStop(0, 'rgba(30, 12, 74, 0.26)');
    depthGrad.addColorStop(0.2, 'rgba(30, 12, 74, 0.06)');
    depthGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.02)');
    depthGrad.addColorStop(1, 'rgba(255, 255, 255, 0.2)');
  }
  tctx.fillStyle = depthGrad;
  drawRoundedRect(tctx, x + 0.5, y + 0.5, w - 1, w - 1, 7.5);
  tctx.fill();

  // Even lift on alternate tiles keeps the checker readable without a hard facet line
  tctx.globalAlpha = BOARD_TILE_OPACITY;
  tctx.fillStyle = checker ? 'rgba(255, 255, 255, 0.07)' : 'rgba(255, 255, 255, 0.02)';
  drawRoundedRect(tctx, x + 0.5, y + 0.5, w - 1, w - 1, 7.5);
  tctx.fill();
  tctx.restore();

  // Light catches the lower lip of the well
  tctx.globalAlpha = BOARD_TILE_OPACITY;
  tctx.strokeStyle = vTheme.isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.34)';
  tctx.lineWidth = 1;
  tctx.beginPath();
  tctx.moveTo(x + 8, y + w - 1.5);
  tctx.lineTo(x + w - 8, y + w - 1.5);
  tctx.stroke();

  tctx.strokeStyle = vTheme.tileBorderStroke;
  tctx.lineWidth = 1;
  drawRoundedRect(tctx, x, y, w, w, 8);
  tctx.stroke();
  tctx.restore();
}

let cachedBoardLayers: CachedBoardLayers | null = null;

function ensureStaticBoardLayers(
  grid: GridCell[][],
  cellSize: number,
  visualTheme: VisualThemeId,
  vTheme: ReturnType<typeof getVisualTheme>,
  levelTheme: 'sky-caramel' | 'lotus-honey' | 'frost-berry' = 'sky-caramel',
): CachedBoardLayers | null {
  if (typeof document === 'undefined' || grid.length === 0) return null;
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  if (cols === 0) return null;
  const qCell = Math.round(cellSize * 2) / 2;
  const maskHash = computeBoardActiveMaskHash(grid);
  if (
    cachedBoardLayers &&
    cachedBoardLayers.rows === rows &&
    cachedBoardLayers.cols === cols &&
    cachedBoardLayers.qCell === qCell &&
    cachedBoardLayers.visualTheme === visualTheme &&
    cachedBoardLayers.levelTheme === levelTheme &&
    cachedBoardLayers.maskHash === maskHash
  ) {
    return cachedBoardLayers;
  }

  const shadowOffsetY = Math.max(4, Math.round(cellSize * 0.11));
  const pad = Math.ceil(shadowOffsetY + 12);
  const logicalW = Math.ceil(cols * cellSize + pad * 2);
  const logicalH = Math.ceil(rows * cellSize + pad * 2);
  const scale = 2;

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = logicalW * scale;
  shadowCanvas.height = logicalH * scale;
  const sctx = shadowCanvas.getContext('2d');

  const tilesCanvas = document.createElement('canvas');
  tilesCanvas.width = logicalW * scale;
  tilesCanvas.height = logicalH * scale;
  const tctx = tilesCanvas.getContext('2d');

  const tileSpritePad = 1;
  const tileW = Math.max(4, (cellSize - 2) * BOARD_TILE_SCALE);
  const tileOffset = (cellSize - tileW) * 0.5;
  const tileOverhang = Math.max(0, -tileOffset);
  const tileLogicalSpan = Math.max(4, tileW + tileSpritePad * 2);
  const evenTileCanvas = document.createElement('canvas');
  evenTileCanvas.width = Math.max(1, Math.ceil(tileLogicalSpan * scale));
  evenTileCanvas.height = Math.max(1, Math.ceil(tileLogicalSpan * scale));
  const ectx = evenTileCanvas.getContext('2d');

  const oddTileCanvas = document.createElement('canvas');
  oddTileCanvas.width = evenTileCanvas.width;
  oddTileCanvas.height = evenTileCanvas.height;
  const octx = oddTileCanvas.getContext('2d');

  if (!sctx || !tctx || !ectx || !octx) return null;

  const tileScaleX = evenTileCanvas.width / tileLogicalSpan;
  const tileScaleY = evenTileCanvas.height / tileLogicalSpan;
  ectx.scale(tileScaleX, tileScaleY);
  drawCrystalTileFace(ectx, tileSpritePad, tileSpritePad, tileW, true, vTheme);
  octx.scale(tileScaleX, tileScaleY);
  drawCrystalTileFace(octx, tileSpritePad, tileSpritePad, tileW, false, vTheme);

  const outline = buildBoardOutline(grid, cellSize);

  sctx.scale(scale, scale);
  // Soft two-tier grounded board pedestal shadow (ambient bloom + tighter contact lip)
  sctx.fillStyle = vTheme.isDark ? 'rgba(2, 6, 23, 0.32)' : 'rgba(58, 16, 62, 0.16)';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c].active) continue;
      const sx = pad + c * cellSize - 3;
      const sy = pad + r * cellSize + shadowOffsetY + 2;
      drawRoundedRect(sctx, sx, sy, cellSize + 6, cellSize + 4, 12);
      sctx.fill();
    }
  }
  sctx.fillStyle = vTheme.isDark ? 'rgba(2, 6, 23, 0.42)' : 'rgba(88, 20, 72, 0.22)';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c].active) continue;
      const sx = pad + c * cellSize - 1;
      const sy = pad + r * cellSize + Math.max(2, Math.round(shadowOffsetY * 0.55));
      drawRoundedRect(sctx, sx, sy, cellSize + 2, cellSize + 1, 10);
      sctx.fill();
    }
  }

  // Clear the shadow inside the board so it never darkens the translucent tiles
  sctx.save();
  sctx.globalCompositeOperation = 'destination-out';
  sctx.fillStyle = '#000';
  traceCellOutline(sctx, outline, pad, pad, tileOverhang, BOARD_OUTLINE_RADIUS);
  sctx.fill();
  sctx.restore();

  // Fill the small gaps where rounded tile corners meet, so the backdrop does not sparkle through
  const groutCanvas = document.createElement('canvas');
  groutCanvas.width = shadowCanvas.width;
  groutCanvas.height = shadowCanvas.height;
  const gctx = groutCanvas.getContext('2d');
  if (gctx) {
    gctx.scale(scale, scale);
    gctx.fillStyle = vTheme.tileEvenFill;
    traceCellOutline(gctx, outline, pad, pad, tileOverhang, BOARD_OUTLINE_RADIUS);
    gctx.fill();
    gctx.globalCompositeOperation = 'destination-out';
    gctx.fillStyle = '#000';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!grid[r][c].active) continue;
        drawRoundedRect(
          gctx,
          pad + c * cellSize + tileOffset,
          pad + r * cellSize + tileOffset,
          tileW,
          tileW,
          8,
        );
        gctx.fill();
      }
    }
    sctx.drawImage(groutCanvas, 0, 0, logicalW, logicalH);
  }

  tctx.scale(scale, scale);
  const perimeterEdges: BoardPerimeterEdge[] = [];
  const activeAt = (r: number, c: number) =>
    r >= 0 && r < rows && c >= 0 && c < cols && Boolean(grid[r][c]?.active);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c].active) continue;
      const rx = c * cellSize;
      const ry = r * cellSize;
      if (!activeAt(r - 1, c)) {
        perimeterEdges.push({ x1: rx, y1: ry, x2: rx + cellSize, y2: ry, nx: 0, ny: -1 });
      }
      if (!activeAt(r + 1, c)) {
        perimeterEdges.push({ x1: rx, y1: ry + cellSize, x2: rx + cellSize, y2: ry + cellSize, nx: 0, ny: 1 });
      }
      if (!activeAt(r, c - 1)) {
        perimeterEdges.push({ x1: rx, y1: ry, x2: rx, y2: ry + cellSize, nx: -1, ny: 0 });
      }
      if (!activeAt(r, c + 1)) {
        perimeterEdges.push({ x1: rx + cellSize, y1: ry, x2: rx + cellSize, y2: ry + cellSize, nx: 1, ny: 0 });
      }

      const x = pad + rx + tileOffset;
      const y = pad + ry + tileOffset;
      const checker = (r + c) % 2 === 0;
      tctx.drawImage(
        checker ? evenTileCanvas : oddTileCanvas,
        x - tileSpritePad,
        y - tileSpritePad,
        tileLogicalSpan,
        tileLogicalSpan,
      );
    }
  }

  // Pre-render the 3-layer static outer bezel so normal frames draw it with 1 blit
  let bezelCanvas: HTMLCanvasElement | null = null;
  if (vTheme.boardOuterGlow && perimeterEdges.length > 0) {
    bezelCanvas = document.createElement('canvas');
    bezelCanvas.width = logicalW * scale;
    bezelCanvas.height = logicalH * scale;
    const bctx = bezelCanvas.getContext('2d');
    if (bctx) {
      bctx.scale(scale, scale);
      bctx.lineCap = 'round';
      bctx.lineJoin = 'round';

      const traceCached = (outset: number) =>
        traceCellOutline(bctx, outline, pad, pad, outset + tileOverhang, BOARD_OUTLINE_RADIUS);

      // Grounding outer bevel lip so the board cleanly separates from bright skies & dark backdrops
      bctx.strokeStyle = vTheme.isDark ? 'rgba(2, 6, 23, 0.68)' : 'rgba(91, 20, 74, 0.28)';
      bctx.lineWidth = 8;
      traceCached(3.6);
      bctx.stroke();

      if (visualTheme === 'classic') {
        const worldRimGrad = bctx.createLinearGradient(
          pad,
          pad,
          pad + cols * cellSize,
          pad + rows * cellSize,
        );
        if (levelTheme === 'lotus-honey') {
          worldRimGrad.addColorStop(0, 'rgba(249, 168, 212, 0.96)');
          worldRimGrad.addColorStop(0.32, 'rgba(253, 224, 71, 0.96)');
          worldRimGrad.addColorStop(0.68, 'rgba(251, 146, 60, 0.94)');
          worldRimGrad.addColorStop(1, 'rgba(244, 114, 182, 0.96)');
        } else if (levelTheme === 'frost-berry') {
          worldRimGrad.addColorStop(0, 'rgba(165, 243, 252, 0.96)');
          worldRimGrad.addColorStop(0.34, 'rgba(125, 211, 252, 0.96)');
          worldRimGrad.addColorStop(0.68, 'rgba(196, 181, 253, 0.96)');
          worldRimGrad.addColorStop(1, 'rgba(110, 231, 183, 0.95)');
        } else {
          worldRimGrad.addColorStop(0, 'rgba(253, 230, 138, 0.96)');
          worldRimGrad.addColorStop(0.32, 'rgba(251, 146, 60, 0.94)');
          worldRimGrad.addColorStop(0.68, 'rgba(249, 168, 212, 0.95)');
          worldRimGrad.addColorStop(1, 'rgba(253, 224, 71, 0.96)');
        }
        bctx.strokeStyle = worldRimGrad;
        bctx.lineWidth = BOARD_RIM_WIDTH;
      } else {
        bctx.strokeStyle = vTheme.boardOuterGlow;
        bctx.lineWidth = BOARD_RIM_WIDTH;
      }

      traceCached(BOARD_RIM_OUTSET);
      bctx.stroke();

      // Round the rim like a sugar tube: shaded inner side, bright highlight along the crest
      bctx.strokeStyle = vTheme.isDark ? 'rgba(2, 6, 23, 0.34)' : 'rgba(112, 26, 92, 0.24)';
      bctx.lineWidth = 1.8;
      traceCached(1.2);
      bctx.stroke();

      bctx.strokeStyle = vTheme.isDark ? 'rgba(255, 255, 255, 0.58)' : 'rgba(255, 255, 255, 0.9)';
      bctx.lineWidth = 1.5;
      traceCached(BOARD_RIM_OUTSET + 0.9);
      bctx.stroke();
    } else {
      bezelCanvas = null;
    }
  }

  cachedBoardLayers = {
    rows,
    cols,
    qCell,
    visualTheme,
    levelTheme,
    maskHash,
    pad,
    logicalW,
    logicalH,
    tileSpritePad,
    shadowCanvas,
    tilesCanvas,
    evenTileCanvas,
    oddTileCanvas,
    bezelCanvas,
    perimeterEdges,
    outline,
    topActiveRows: computeTopActiveRows(grid),
    bottomActiveRows: computeBottomActiveRows(grid),
  };
  return cachedBoardLayers;
}

const hexRgbCache = new Map<string, [number, number, number]>();
const blurredCircleSpriteCache = new Map<string, HTMLCanvasElement>();
const blurredRingSpriteCache = new Map<string, HTMLCanvasElement>();

function parseHexRgb(hex: string): [number, number, number] {
  const cached = hexRgbCache.get(hex);
  if (cached) return cached;
  let rgb: [number, number, number] = [255, 255, 255];
  if (hex.startsWith('#') && (hex.length === 7 || hex.length === 4)) {
    const full =
      hex.length === 4
        ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
        : hex;
    const r = parseInt(full.slice(1, 3), 16);
    const g = parseInt(full.slice(3, 5), 16);
    const b = parseInt(full.slice(5, 7), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      rgb = [r, g, b];
    }
  }
  if (hexRgbCache.size > 256) hexRgbCache.clear();
  hexRgbCache.set(hex, rgb);
  return rgb;
}

function getBlurredCircleSprite(
  color: string,
  coreColor: string,
  coreRatio: number,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const qCore = Math.round(coreRatio * 10) / 10;
  const key = `${color}|${coreColor}|${qCore}`;
  const existing = blurredCircleSpriteCache.get(key);
  if (existing) return existing;
  if (blurredCircleSpriteCache.size > 160) blurredCircleSpriteCache.clear();

  const dim = 64;
  const half = dim * 0.5;
  const off = document.createElement('canvas');
  off.width = dim;
  off.height = dim;
  const octx = off.getContext('2d');
  if (!octx) return null;
  const grad = octx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, hexWithAlpha(coreColor, 1));
  grad.addColorStop(qCore, hexWithAlpha(color, 0.78));
  grad.addColorStop(Math.min(0.82, qCore + 0.36), hexWithAlpha(color, 0.3));
  grad.addColorStop(1, hexWithAlpha(color, 0));
  octx.fillStyle = grad;
  octx.fillRect(0, 0, dim, dim);
  blurredCircleSpriteCache.set(key, off);
  return off;
}

function getBlurredRingSprite(
  color: string,
  innerNorm: number,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const qInner = Math.max(0.02, Math.min(0.92, Math.round(innerNorm * 16) / 16));
  const key = `${color}|${qInner}`;
  const existing = blurredRingSpriteCache.get(key);
  if (existing) return existing;
  if (blurredRingSpriteCache.size > 160) blurredRingSpriteCache.clear();

  const dim = 128;
  const half = dim * 0.5;
  const off = document.createElement('canvas');
  off.width = dim;
  off.height = dim;
  const octx = off.getContext('2d');
  if (!octx) return null;
  const grad = octx.createRadialGradient(half, half, half * qInner, half, half, half);
  grad.addColorStop(0, hexWithAlpha(color, 0));
  grad.addColorStop(0.28, hexWithAlpha(color, 0.35));
  grad.addColorStop(0.5, hexWithAlpha(color, 1));
  grad.addColorStop(0.72, hexWithAlpha(color, 0.35));
  grad.addColorStop(1, hexWithAlpha(color, 0));
  octx.fillStyle = grad;
  octx.fillRect(0, 0, dim, dim);
  blurredRingSpriteCache.set(key, off);
  return off;
}

/**
 * Draws a Gaussian-feathered blurred circular glow using a cached offscreen radial sprite
 * (zero per-frame gradient allocations in browser, seamless gradient fallback in Node).
 */
function drawBlurredCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
  coreColor: string = '#ffffff',
  coreRatio = 0.25,
): void {
  const safeR = Math.max(1.2, radius);
  const a = Math.max(0, Math.min(1, alpha));
  if (a <= 0.005) return;
  const clampedCore = Math.max(0.05, Math.min(0.65, coreRatio));
  const sprite = getBlurredCircleSprite(color, coreColor, clampedCore);
  if (sprite) {
    const prevAlpha = ctx.globalAlpha;
    ctx.globalAlpha = prevAlpha * a;
    ctx.drawImage(sprite, x - safeR, y - safeR, safeR * 2, safeR * 2);
    ctx.globalAlpha = prevAlpha;
    return;
  }
  const grad = ctx.createRadialGradient(x, y, 0, x, y, safeR);
  grad.addColorStop(0, hexWithAlpha(coreColor, a));
  grad.addColorStop(clampedCore, hexWithAlpha(color, a * 0.78));
  grad.addColorStop(Math.min(0.82, clampedCore + 0.36), hexWithAlpha(color, a * 0.3));
  grad.addColorStop(1, hexWithAlpha(color, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, safeR, 0, Math.PI * 2);
  ctx.fill();
}

/** Soft-edged floor shadow under a candy: one blit of a cached sprite, or a plain ellipse without a DOM. */
function drawSoftContactShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
): void {
  const sprite = getBlurredCircleSprite(color, color, 0.4);
  if (sprite) {
    // The feathered edge needs a wider footprint to read at the same size
    ctx.drawImage(sprite, x - rx * 1.3, y - ry * 1.5, rx * 2.6, ry * 3);
    return;
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws a dreamy feathered blurred circular ring using a cached offscreen ring sprite
 * whose inner and outer edges both fade smoothly to 0 alpha.
 */
function drawBlurredRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  blurSpread: number,
  color: string,
  alpha: number,
): void {
  const a = Math.max(0, Math.min(1, alpha));
  if (a <= 0.005 || radius <= 0.5) return;
  const spread = Math.max(2.2, blurSpread);
  const innerR = Math.max(0.25, radius - spread);
  const outerR = radius + spread;
  const sprite = getBlurredRingSprite(color, innerR / outerR);
  if (sprite) {
    const prevAlpha = ctx.globalAlpha;
    ctx.globalAlpha = prevAlpha * a;
    ctx.drawImage(sprite, x - outerR, y - outerR, outerR * 2, outerR * 2);
    ctx.globalAlpha = prevAlpha;
    return;
  }
  const grad = ctx.createRadialGradient(x, y, innerR, x, y, outerR);
  grad.addColorStop(0, hexWithAlpha(color, 0));
  grad.addColorStop(0.28, hexWithAlpha(color, a * 0.35));
  grad.addColorStop(0.5, hexWithAlpha(color, a));
  grad.addColorStop(0.72, hexWithAlpha(color, a * 0.35));
  grad.addColorStop(1, hexWithAlpha(color, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, outerR, 0, Math.PI * 2);
  ctx.fill();
}

const hexAlphaCache = new Map<string, string>();

function hexWithAlpha(hex: string, alpha: number): string {
  const qAlpha = Math.round(Math.max(0, Math.min(1, alpha)) * 32);
  const key = `${hex}:${qAlpha}`;
  const cached = hexAlphaCache.get(key);
  if (cached) return cached;
  const [r, g, b] = parseHexRgb(hex);
  const a = (qAlpha / 32).toFixed(3);
  const res = `rgba(${r}, ${g}, ${b}, ${a})`;
  if (hexAlphaCache.size >= 256) {
    const oldest = hexAlphaCache.keys().next().value;
    if (oldest) hexAlphaCache.delete(oldest);
  }
  hexAlphaCache.set(key, res);
  return res;
}

const swapTrailA = Array.from({ length: 10 }, () => ({ x: 0, y: 0 }));
const swapTrailB = Array.from({ length: 10 }, () => ({ x: 0, y: 0 }));

function drawSwapWake(ctx: CanvasRenderingContext2D, arc: ActiveSwapArc, full: boolean): void {
  const duration = swapDuration(!!arc.isCombo);
  const head = Math.min(1, arc.life / duration);
  const tail = Math.max(0, (arc.life - 0.085) / duration);
  const a = { row: 0, col: 0 };
  const b = { row: (arc.by - arc.ay) / arc.cellSize, col: (arc.bx - arc.ax) / arc.cellSize };
  for (let i = 0; i < swapTrailA.length; i++) {
    const u = tail + (head - tail) * i / (swapTrailA.length - 1);
    const pose = computeSwapArcState(u, b, a, arc.isCombo, arc.handoff);
    swapTrailA[i].x = arc.ax + pose.lead.x * arc.cellSize;
    swapTrailA[i].y = arc.ay + pose.lead.y * arc.cellSize;
    swapTrailB[i].x = arc.ax + pose.partner.x * arc.cellSize;
    swapTrailB[i].y = arc.ay + pose.partner.y * arc.cellSize;
  }
  const width = arc.cellSize * (arc.isCombo ? 0.21 : 0.14);
  const fade = Math.min(1, (arc.maxLife - arc.life) / 0.055);
  ctx.save();
  ctx.globalAlpha *= fade;
  // A pair of narrow streams with beads peeling off along the outside
  // of the turn. Sample the same path as the candies, independent of FPS.
  const mx = (arc.ax + arc.bx) * 0.5;
  const my = (arc.ay + arc.by) * 0.5;
  for (const first of [true, false]) {
    const trail = first ? swapTrailA : swapTrailB;
    const tint = first ? arc.glowA : arc.glowB;
    const light = first ? arc.colorA : arc.colorB;
    drawTaperedCometRibbon(ctx, trail, width, tint, 0.86);
    drawTaperedCometRibbon(ctx, trail, width * 0.4, light, 0.98);
    drawTaperedCometRibbon(ctx, trail, width * 0.14, '#fff', 0.94);
    for (let i = 1; i < trail.length - 2; i += full ? 2 : 4) {
      const point = trail[i];
      const r = width * (0.15 + i * 0.035) * Math.min(1, head * 4);
      const offset = (i % 4 === 1 ? 0.21 : 0.36) * Math.sin(head * Math.PI);
      const x = point.x + (point.x - mx) * offset;
      const y = point.y + (point.y - my) * offset;
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x - r * 0.16, y - r * 0.2, r * 0.53, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const cross = computeSwapCrossingGlint(head, !!arc.isCombo);
  if (cross.active) {
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.atan2(arc.by - arc.ay, arc.bx - arc.ax) + (head - 0.5) * 3);
    ctx.globalAlpha = fade * cross.alpha;
    const radius = arc.cellSize * cross.ringRadiusRatio;
    drawBurstArc(ctx, radius, width * 0.52, 1.1, arc.glowA, '#fff');
    ctx.rotate(Math.PI);
    drawBurstArc(ctx, radius, width * 0.52, 1.1, arc.glowB, '#fff');

    ctx.rotate(cross.rotation);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade * cross.alpha * 0.94;
    drawCachedFourPointStar(ctx, arc.cellSize * cross.starRadiusRatio * 1.32, arc.glowA);
    ctx.rotate(Math.PI / 4);
    drawCachedFourPointStar(ctx, arc.cellSize * cross.starRadiusRatio * 0.95, arc.glowB);
    ctx.rotate(-Math.PI / 4);
    drawCachedFourPointStar(ctx, arc.cellSize * cross.starRadiusRatio, '#ffffff');
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Renders a silky-smooth gradient-filled tapered comet ribbon with zero joint beading.
 */
function drawTaperedCometRibbon(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  headHalfWidth: number,
  color: string,
  headAlpha: number,
  startIdx = 0,
  ptCount = pts.length - startIdx,
): void {
  const n = Math.min(ptCount, pts.length - startIdx, _ribbonLeftX.length);
  if (n < 2) return;
  const tail = pts[startIdx];
  const lastIdx = startIdx + n - 1;
  const head = pts[lastIdx];
  if (Math.hypot(head.x - tail.x, head.y - tail.y) < 1.5) return;

  let headTx = 1;
  let headTy = 0;

  for (let i = 0; i < n; i++) {
    const prev = pts[startIdx + Math.max(0, i - 1)];
    const cur = pts[startIdx + i];
    const next = pts[startIdx + Math.min(n - 1, i + 1)];
    let tx = next.x - prev.x;
    let ty = next.y - prev.y;
    const tLen = Math.hypot(tx, ty) || 1;
    tx /= tLen;
    ty /= tLen;
    if (i === n - 1) {
      headTx = tx;
      headTy = ty;
    }
    const nx = -ty;
    const ny = tx;

    const frac = i / (n - 1);
    const halfW = headHalfWidth * Math.pow(frac, 1.45);
    _ribbonLeftX[i] = cur.x + nx * halfW;
    _ribbonLeftY[i] = cur.y + ny * halfW;
    _ribbonRightX[i] = cur.x - nx * halfW;
    _ribbonRightY[i] = cur.y - ny * halfW;
  }

  const headAngle = Math.atan2(headTy, headTx);
  ctx.beginPath();
  ctx.moveTo(_ribbonLeftX[0], _ribbonLeftY[0]);
  for (let i = 1; i < n; i++) {
    ctx.lineTo(_ribbonLeftX[i], _ribbonLeftY[i]);
  }
  ctx.arc(head.x, head.y, headHalfWidth, headAngle + Math.PI * 0.5, headAngle - Math.PI * 0.5, true);
  for (let i = n - 1; i >= 0; i--) {
    ctx.lineTo(_ribbonRightX[i], _ribbonRightY[i]);
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
  grad.addColorStop(0, hexWithAlpha(color, 0));
  grad.addColorStop(0.32, hexWithAlpha(color, headAlpha * 0.2));
  grad.addColorStop(0.7, hexWithAlpha(color, headAlpha * 0.62));
  grad.addColorStop(1, hexWithAlpha(color, headAlpha));
  ctx.fillStyle = grad;
  ctx.fill();
}

function drawObstacleBreak(
  ctx: CanvasRenderingContext2D, hit: ActiveObstacleHit, cellSize: number, u: number, time: number, full: boolean,
): void {
  const { obstacle, seed } = hit;
  if (obstacle === 'bubblegum') return drawGumSnap(ctx, cellSize, u, seed);
  if (obstacle === 'jam') return drawJamSplash(ctx, cellSize, u, seed, full);
  if (obstacle === 'soda') return;
  if (obstacle === 'cage') {
    // Keep the original lock artwork aligned at impact, then shear along
    // its clasp and let the two pieces fall independently.
    for (const side of [-1, 1] as const) {
      const pose = splitLockPose(side, u);
      ctx.save();
      ctx.translate(pose.x * cellSize, pose.y * cellSize);
      ctx.rotate(pose.rotation);
      ctx.globalAlpha *= pose.alpha;
      ctx.beginPath();
      ctx.moveTo(0.06 * cellSize, -cellSize);
      ctx.lineTo(-0.06 * cellSize, cellSize);
      ctx.lineTo(side * cellSize, cellSize);
      ctx.lineTo(side * cellSize, -cellSize);
      ctx.clip();
      drawLicoriceCageOverlay(ctx, -0.5 * cellSize, -0.5 * cellSize, cellSize, time);
      ctx.restore();
    }
    return;
  }

  const hard = computeObstaclePracticalProfile(obstacle).emitHardShards;
  const press = u / 0.32;
  if (!hard) {
    drawCreamJets(ctx, cellSize, u, OBSTACLE_META[obstacle].color);
    if (press >= 1) return;
  }
  const sprite = getCachedObstacleSprite(`break:${obstacle}`, cellSize, (octx, size) => {
    drawFlyingObstacleItem(octx, size / 2, size / 2, size, obstacle, 0, 1, 1, 0);
  });
  if (!sprite) return;
  if (hard) {
    drawBrokenShell(ctx, sprite, cellSize, u, OBSTACLE_META[obstacle].lightColor, full);
  } else {
    // Compress the last layer of frosting as the cream escapes sideways.
    ctx.globalAlpha *= 1 - press * press;
    ctx.scale(1 + 0.25 * press, 1 - 0.76 * press);
    ctx.drawImage(sprite, -cellSize / 2, -cellSize / 2, cellSize, cellSize);
  }
}

function drawFlyingObstacleItem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  obstacle: ObstacleType,
  time: number,
  scaleX: number,
  scaleY: number,
  rotation: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scaleX, scaleY);
  const half = size * 0.5;
  if (SOLID_FROST_OBSTACLES.includes(obstacle)) {
    drawSolidFrostBlocker(ctx, obstacle, -half, -half, size, 1, time);
  } else if (obstacle === 'cage') {
    drawLicoriceCageOverlay(ctx, -half, -half, size, time);
  } else {
    const obs = createEmptyObstacle();
    obs[obstacle] = 1;
    drawObstacleUnderlays(ctx, -half, -half, size, obs, time);
    drawObstacleOverlays(ctx, -half, -half, size, obs, time, true);
  }
  if (typeof document === 'undefined') {
    const r = size * 0.34;
    ctx.fillStyle = OBSTACLE_META[obstacle].color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.4, size * 0.045);
    drawRoundedRect(ctx, -r, -r, r * 2, r * 2, r * 0.38);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders flying objective target items on a dedicated z-20 overlay canvas
 * ABOVE the z-10 HUD panel so the panel UI sits cleanly behind flying items.
 */
export function renderFlyerOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  vfx: GameVfxState,
): void {
  ctx.clearRect(0, 0, width, height);
  if (vfx.flyers.length === 0 && vfx.flyerArrivals.length === 0 && vfx.toolProps.length === 0) return;

  for (const fly of vfx.flyers) {
    if (fly.life < 0) continue;
    const maxLife = Math.max(0.01, fly.maxLife);
    const u = Math.min(1, fly.life / maxLife);
    const baseSize = Math.max(32, fly.cellSize || 52);
    const isPanelToBoard = Boolean(fly.panelToBoard || fly.isMoveBonus);
    // With reduced motion, acknowledge the collection at the well itself.
    if (vfx.reducedMotion && !isPanelToBoard) continue;
    const isFromTopPanel = isPanelToBoard && fly.fromY <= fly.toY;
    const hasKick = !isPanelToBoard && (fly.kickDuration ?? 0) > 0.001;

    let hx: number;
    let hy: number;
    let tangentAngle: number;
    let bankRotation: number;
    let spinAngle = 0;
    let trailAlpha: number;
    let flightPhase: 'explosion-recoil' | 'homing' = 'homing';
    let drawScaleX: number;
    let drawScaleY: number;
    let drawBaseScale: number;
    let drawAlpha: number;
    let panelAltitude = 0;
    let panelGlow = 0;

    if (isPanelToBoard) {
      const pFlight = computePanelToBoardFlightState(
        u,
        fly.fromX,
        fly.fromY,
        fly.ctrlX,
        fly.ctrlY,
        fly.toX,
        fly.toY,
        baseSize,
      );
      hx = pFlight.x;
      hy = pFlight.y;
      tangentAngle = pFlight.tangentAngle;
      bankRotation = pFlight.bankRotation;
      trailAlpha = isFromTopPanel ? 0 : pFlight.trailAlpha;
      drawScaleX = pFlight.scaleX;
      drawScaleY = pFlight.scaleY;
      drawBaseScale = pFlight.baseScale;
      drawAlpha = pFlight.alpha;
      panelAltitude = pFlight.altitude;
      panelGlow = isFromTopPanel ? 0 : pFlight.glowIntensity;
    } else {
      const flight = hasKick
        ? computeFlyerTwoPhaseState(fly.life, maxLife, {
            fromX: fly.fromX,
            fromY: fly.fromY,
            ctrlX: fly.ctrlX,
            ctrlY: fly.ctrlY,
            toX: fly.toX,
            toY: fly.toY,
            cellSize: baseSize,
            kickVx: fly.kickVx,
            kickVy: fly.kickVy,
            kickSpin: fly.kickSpin,
            kickDuration: fly.kickDuration,
          })
        : {
            ...computeFlyerFlightState(
              u,
              fly.fromX,
              fly.fromY,
              fly.ctrlX,
              fly.ctrlY,
              fly.toX,
              fly.toY,
            ),
            phase: 'homing' as const,
            spinAngle: 0,
            blastProgress: 1,
          };
      hx = flight.x;
      hy = flight.y;
      tangentAngle = flight.tangentAngle;
      bankRotation = flight.bankRotation;
      spinAngle = flight.spinAngle;
      trailAlpha = flight.trailAlpha;
      flightPhase = flight.phase;
      const flyerCategory: FlyerItemCategory = fly.dropTarget
        ? 'drop-target'
        : fly.obstacle
          ? 'obstacle'
          : fly.special === 'fish'
            ? 'fish'
            : 'candy';
      const targetScale = computeFlyerTargetScaleState(u, {
        cellSize: baseSize,
        targetSize: fly.targetSize,
        category: flyerCategory,
        phase: flight.phase,
        blastProgress: flight.blastProgress,
        flightScaleX: flight.scaleX,
        flightScaleY: flight.scaleY,
        flightBaseScale: flight.baseScale,
      });
      drawScaleX = targetScale.scaleX;
      drawScaleY = targetScale.scaleY;
      drawBaseScale = targetScale.baseScale;
      drawAlpha = targetScale.alpha;
    }

    // Beat 1: Launch burst at origin (clean takeoff ring for top-panel jumps, ejection burst for bottom dock)
    if (vfx.particleLevel !== 'off') {
      if (isFromTopPanel && u < 0.16) {
        const lu = u / 0.16;
        const lEase = 1 - Math.pow(1 - lu, 2.2);
        const lFade = Math.max(0, 1 - lu);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const ringR = baseSize * (0.2 + lEase * 0.34);
        ctx.strokeStyle = fly.lightColor;
        ctx.globalAlpha = lFade * 0.72;
        ctx.lineWidth = Math.max(1.4, baseSize * 0.052 * lFade);
        ctx.beginPath();
        ctx.arc(fly.fromX, fly.fromY, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (isPanelToBoard && !isFromTopPanel && u < 0.24) {
        const lu = u / 0.24;
        const lEase = 1 - Math.pow(1 - lu, 2.2);
        const lFade = Math.max(0, 1 - lu);
        const launchAngle = Math.atan2(fly.ctrlY - fly.fromY, fly.ctrlX - fly.fromX);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Luminous panel-badge ejection halo
        drawBlurredCircle(
          ctx,
          fly.fromX,
          fly.fromY,
          baseSize * (0.28 + lEase * 0.34),
          fly.lightColor,
          lFade * 0.72,
          '#ffffff',
          0.45,
        );
        // Expanding crisp panel-launch energy ring
        const ringR = baseSize * (0.22 + lEase * 0.44);
        ctx.strokeStyle = fly.lightColor;
        ctx.globalAlpha = lFade * 0.82;
        ctx.lineWidth = Math.max(1.6, baseSize * 0.065 * lFade);
        ctx.beginPath();
        ctx.arc(fly.fromX, fly.fromY, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // Directional ejection sparks popping out along launch trajectory
        const sparkCount = vfx.particleLevel === 'full' ? 4 : 2;
        for (let si = 0; si < sparkCount; si++) {
          const spread = (si - (sparkCount - 1) * 0.5) * 0.42;
          const ang = launchAngle + spread;
          const dist = baseSize * (0.16 + lEase * (0.56 + (si % 2) * 0.16));
          const sx = fly.fromX + Math.cos(ang) * dist;
          const sy = fly.fromY + Math.sin(ang) * dist;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(ang + lu * 1.4);
          ctx.globalAlpha = lFade * 0.92;
          drawCachedFourPointStar(ctx, Math.max(2.6, baseSize * 0.11 * lFade), si % 2 === 0 ? '#ffffff' : '#fef08a');
          ctx.restore();
        }
        ctx.translate(fly.fromX, fly.fromY);
        ctx.rotate(lu * 1.35);
        ctx.globalAlpha = lFade * 0.9;
        drawCachedFourPointStar(ctx, Math.max(4, baseSize * (0.18 + (1 - lu) * 0.14)), '#ffffff');
        ctx.restore();
      } else if (!isPanelToBoard && u < 0.16) {
        const lu = u / 0.16;
        const lFade = Math.max(0, 1 - lu);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        drawBlurredCircle(
          ctx,
          fly.fromX,
          fly.fromY,
          baseSize * (0.24 + lu * 0.2),
          fly.lightColor,
          lFade * 0.56,
          '#ffffff',
          0.38,
        );
        ctx.translate(fly.fromX, fly.fromY);
        ctx.rotate(lu * 0.9);
        ctx.globalAlpha = lFade * 0.78;
        drawCachedFourPointStar(ctx, Math.max(3, baseSize * (0.14 + (1 - lu) * 0.1)), '#ffffff');
        ctx.restore();
      }
    }

    // Beat 1.5: Contracting board target lock-on reticle (panel-to-board) OR subtle HUD catch beacon
    if (vfx.particleLevel !== 'off') {
      if (isPanelToBoard) {
        const reticle = computePanelLandingReticleState(u, baseSize);
        if (reticle.visible) {
          const isFull = vfx.particleLevel === 'full';
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          // Warm luminous tile landing pad anticipation glow
          drawBlurredCircle(
            ctx,
            fly.toX,
            fly.toY,
            baseSize * 0.58,
            fly.color,
            reticle.padAlpha * (isFull ? 1 : 0.75),
            '#fef08a',
            0.35,
          );
          // Contracting outer target lock-on ring
          ctx.strokeStyle = fly.lightColor;
          ctx.globalAlpha = reticle.ringAlpha * 0.82;
          ctx.lineWidth = Math.max(1.8, baseSize * 0.055);
          ctx.beginPath();
          ctx.arc(fly.toX, fly.toY, reticle.ringRadius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = reticle.ringAlpha * 0.65;
          ctx.lineWidth = Math.max(1, baseSize * 0.024);
          ctx.beginPath();
          ctx.arc(fly.toX, fly.toY, Math.max(2, reticle.ringRadius * 0.88), 0, Math.PI * 2);
          ctx.stroke();

          // Four rotating diamond corner brackets snapping tight around the destination tile
          ctx.translate(fly.toX, fly.toY);
          ctx.rotate(reticle.bracketRotation);
          const br = reticle.bracketRadius;
          const arm = Math.max(4, baseSize * 0.14);
          ctx.strokeStyle = '#fef08a';
          ctx.globalAlpha = reticle.ringAlpha * 0.9;
          ctx.lineWidth = Math.max(1.6, baseSize * 0.046);
          ctx.lineCap = 'round';
          for (let ci = 0; ci < 4; ci++) {
            const ang = (ci * Math.PI) / 2 + Math.PI * 0.25;
            ctx.save();
            ctx.rotate(ang);
            ctx.beginPath();
            ctx.moveTo(br - arm * 0.55, -arm * 0.55);
            ctx.lineTo(br, 0);
            ctx.lineTo(br - arm * 0.55, arm * 0.55);
            ctx.stroke();
            ctx.restore();
          }

          if (reticle.lockFlash > 0.02) {
            ctx.rotate(-reticle.bracketRotation * 1.4);
            ctx.globalAlpha = reticle.lockFlash * 0.85;
            drawCachedFourPointStar(ctx, baseSize * (0.18 + reticle.lockFlash * 0.16), '#ffffff');
          }
          ctx.restore();
        }
      } else if (u > 0.62 && u < 0.96) {
        const cu = (u - 0.62) / 0.34;
        const pulse = Math.sin(cu * Math.PI);
        const wellScale = Math.max(0.72, Math.min(1.15, (fly.targetSize ?? 46) / 48));
        const isFull = vfx.particleLevel === 'full';
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        drawBlurredCircle(
          ctx,
          fly.toX,
          fly.toY,
          (16 + pulse * 10) * wellScale,
          fly.lightColor,
          pulse * (isFull ? 0.36 : 0.26),
          '#ffffff',
          0.4,
        );
        ctx.translate(fly.toX, fly.toY);
        ctx.rotate(vfx.time * 2.4 + cu * 0.9);
        ctx.globalAlpha = pulse * (isFull ? 0.48 : 0.32);
        drawCachedFourPointStar(ctx, (10 + pulse * 5) * wellScale, '#ffffff');
        ctx.restore();
      }
    }

    // Beat 2: Tapered comet wake + trailing starlight motes behind flying item (disabled for top-panel jumps)
    if ((SHOW_FLYER_TRAILS || (isPanelToBoard && !isFromTopPanel)) && vfx.particleLevel !== 'off' && trailAlpha > 0.04 && u > 0.015) {
      const isFull = vfx.particleLevel === 'full';
      const trailSamples = isPanelToBoard ? (isFull ? 9 : 6) : isFull ? 7 : 5;
      const stepDt = (isPanelToBoard ? (isFull ? 0.028 : 0.036) : isFull ? 0.03 : 0.036) * maxLife;
      for (let s = 0; s < trailSamples; s++) {
        const sampleLife = Math.max(0, fly.life - (trailSamples - 1 - s) * stepDt);
        const sampleU = Math.max(0, Math.min(1, sampleLife / maxLife));
        const pt = isPanelToBoard
          ? computePanelToBoardFlightState(
              sampleU,
              fly.fromX,
              fly.fromY,
              fly.ctrlX,
              fly.ctrlY,
              fly.toX,
              fly.toY,
              baseSize,
            )
          : hasKick
            ? computeFlyerTwoPhaseState(sampleLife, maxLife, {
                fromX: fly.fromX,
                fromY: fly.fromY,
                ctrlX: fly.ctrlX,
                ctrlY: fly.ctrlY,
                toX: fly.toX,
                toY: fly.toY,
                cellSize: baseSize,
                kickVx: fly.kickVx,
                kickVy: fly.kickVy,
                kickSpin: fly.kickSpin,
                kickDuration: fly.kickDuration,
              })
            : computeFlyerFlightState(
                sampleU,
                fly.fromX,
                fly.fromY,
                fly.ctrlX,
                fly.ctrlY,
                fly.toX,
                fly.toY,
              );
        _flyerTrailPtsScratch[s].x = pt.x;
        _flyerTrailPtsScratch[s].y = pt.y;
      }
      const headHaloFade = !isPanelToBoard && u > 0.82 ? Math.max(0.28, 1 - ((u - 0.82) / 0.18) * 0.72) : 1;
      const ribbonBoost = isPanelToBoard ? 1.24 : 1;
      ctx.save();
      // Crisp colored outer wake so trails stay vivid over both dark board tiles and bright pastel HUD sky
      drawTaperedCometRibbon(
        ctx,
        _flyerTrailPtsScratch,
        Math.max(4, baseSize * (isFull ? 0.16 : 0.125) * drawBaseScale * ribbonBoost),
        flightPhase === 'explosion-recoil' ? '#f59e0b' : fly.color,
        trailAlpha * (isPanelToBoard ? (isFull ? 0.56 : 0.44) : isFull ? 0.44 : 0.36),
        0,
        trailSamples,
      );
      ctx.globalCompositeOperation = 'lighter';
      drawTaperedCometRibbon(
        ctx,
        _flyerTrailPtsScratch,
        Math.max(3.2, baseSize * (isFull ? 0.115 : 0.092) * drawBaseScale * ribbonBoost),
        flightPhase === 'explosion-recoil' ? '#fef08a' : isPanelToBoard ? '#fef08a' : fly.lightColor,
        trailAlpha * (isPanelToBoard ? (isFull ? 0.64 : 0.5) : isFull ? 0.54 : 0.44),
        0,
        trailSamples,
      );
      const innerStart = isFull ? 2 : 1;
      drawTaperedCometRibbon(
        ctx,
        _flyerTrailPtsScratch,
        Math.max(2, baseSize * 0.062 * drawBaseScale * ribbonBoost),
        '#ffffff',
        trailAlpha * (isPanelToBoard ? (isFull ? 0.86 : 0.7) : isFull ? 0.78 : 0.64),
        innerStart,
        trailSamples - innerStart,
      );
      // Soft luminous glow aura hugging the flying item head
      drawBlurredCircle(
        ctx,
        hx,
        hy,
        baseSize * (isPanelToBoard ? 0.44 : u > 0.82 ? 0.3 : 0.34) * drawBaseScale,
        fly.lightColor,
        (isPanelToBoard ? (isFull ? 0.52 : 0.38) * Math.max(0.4, panelGlow) : (isFull ? 0.38 : 0.28) * Math.max(0.22, trailAlpha)) *
          headHaloFade,
        '#ffffff',
        0.38,
      );
      // Twinkling organic fairy-dust starlets spiraling behind the flying item
      const starletCount = isPanelToBoard ? (isFull ? 7 : 4) : isFull ? 5 : 3;
      for (let sp = 1; sp <= starletCount; sp++) {
        const idx = Math.max(0, trailSamples - 1 - Math.min(trailSamples - 1, sp));
        const tp = _flyerTrailPtsScratch[idx];
        const mote = computeFlyerStardustMote(
          vfx.time,
          sp - 1,
          starletCount,
          trailAlpha,
          fly.fromX * 0.37 + fly.fromY * 0.19,
        );
        const spiralOffset = isPanelToBoard
          ? Math.sin(u * Math.PI * 5 + sp * 1.4) * baseSize * 0.09
          : 0;
        const starR = Math.max(2.2, baseSize * (isPanelToBoard ? 0.102 : 0.088) * mote.scale * drawBaseScale);
        ctx.save();
        ctx.translate(
          tp.x + mote.flutterX * drawBaseScale + spiralOffset,
          tp.y + mote.flutterY * drawBaseScale,
        );
        ctx.rotate(mote.rotation);
        ctx.globalAlpha = mote.alpha;
        drawCachedFourPointStar(ctx, starR, sp === 1 ? '#ffffff' : sp % 2 === 0 ? fly.lightColor : '#fef08a');
        ctx.restore();
      }
      ctx.restore();
    }

    // Subtle 3D altitude shadow projected beneath jumping/soaring panel-to-board items so jump height reads crisply
    if (isPanelToBoard && panelAltitude > 0.04) {
      const shadowY = isFromTopPanel
        ? hy + baseSize * (0.2 + panelAltitude * 0.62)
        : hy + baseSize * (0.14 + panelAltitude * 0.44);
      const shadowRx = baseSize * (isFromTopPanel ? 0.36 - panelAltitude * 0.11 : 0.34 - panelAltitude * 0.08);
      const shadowRy = shadowRx * 0.42;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
      ctx.globalAlpha = (1 - panelAltitude * 0.45) * drawAlpha;
      ctx.beginPath();
      ctx.ellipse(hx, shadowY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Flying objective items ALWAYS pass isFlying = true so NO contact shadow is drawn on the candy itself
    const applyDockFade = drawAlpha < 0.999;
    if (applyDockFade) {
      ctx.save();
      ctx.globalAlpha = drawAlpha;
    }
    if (fly.dropTarget) {
      const orient = computeFlyerOrientationState(
        'drop-target',
        tangentAngle,
        bankRotation,
        spinAngle,
        u,
      );
      drawGlossyCandy(
        ctx,
        hx,
        hy,
        baseSize,
        'yellow',
        'drop-target',
        vfx.time,
        drawScaleX,
        drawScaleY,
        orient.rotation,
        true,
      );
    } else if (fly.candyColor && !fly.obstacle) {
      const isFlyingFish = fly.special === 'fish';
      const orient = computeFlyerOrientationState(
        isFlyingFish ? 'fish' : 'candy',
        tangentAngle,
        bankRotation,
        spinAngle,
        u,
      );
      const swimWavePhase = isFlyingFish ? u * Math.PI * 6.5 + vfx.time * 4.5 : undefined;
      drawGlossyCandy(
        ctx,
        hx,
        hy,
        baseSize,
        fly.candyColor,
        fly.special ?? 'none',
        vfx.time,
        drawScaleX,
        orient.flipY * drawScaleY,
        orient.rotation,
        true,
        swimWavePhase,
      );
    } else if (fly.obstacle) {
      const orient = computeFlyerOrientationState(
        'obstacle',
        tangentAngle,
        bankRotation,
        spinAngle,
        u,
      );
      drawFlyingObstacleItem(
        ctx,
        hx,
        hy,
        baseSize * drawBaseScale,
        fly.obstacle,
        vfx.time,
        drawScaleX / Math.max(0.01, drawBaseScale),
        drawScaleY / Math.max(0.01, drawBaseScale),
        orient.rotation,
      );
    } else {
      const orient = computeFlyerOrientationState(
        'candy',
        tangentAngle,
        bankRotation,
        spinAngle,
        u,
      );
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(orient.rotation);
      ctx.scale(drawScaleX / Math.max(0.01, drawBaseScale), drawScaleY / Math.max(0.01, drawBaseScale));
      const r = baseSize * 0.32 * drawBaseScale;
      ctx.fillStyle = fly.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.4, 2.6 * drawBaseScale);
      drawRoundedRect(ctx, -r, -r, r * 2, r * 2, r * 0.45);
      ctx.fill();
      ctx.stroke();

      drawCachedFourPointStar(ctx, r * 0.65, fly.lightColor);
      ctx.restore();
    }
    if (applyDockFade) {
      ctx.restore();
    }
  }

  // Beat 3: Synchronized arrival starbursts (tactile tile shock-ring for board landings, jewel flash for HUD docks)
  if (vfx.particleLevel !== 'off') {
    const isFull = vfx.particleLevel === 'full';
    for (const arr of vfx.flyerArrivals) {
      const au = Math.min(1, arr.life / Math.max(0.01, arr.maxLife));
      const easeA = 1 - Math.pow(1 - au, 2.3);
      const fadeA = Math.max(0, 1 - au);
      const wellScale = Math.max(0.72, Math.min(1.35, (arr.targetSize ?? 46) / 48));
      if (vfx.reducedMotion && !arr.isBoardLanding) {
        ctx.save();
        drawBlurredCircle(ctx, arr.x, arr.y, 21 * wellScale, arr.lightColor,
          0.35 * Math.sin(au * Math.PI) ** 2);
        ctx.restore();
        continue;
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawBlurredCircle(
        ctx,
        arr.x,
        arr.y,
        (arr.isBoardLanding ? 18 + easeA * 18 : 13 + easeA * 10) * wellScale,
        arr.lightColor,
        fadeA * (arr.isBoardLanding ? 0.78 : 0.68),
        '#ffffff',
        0.5,
      );

      // Tactile expanding touchdown shockwave ring when a panel item lands on a board tile
      if (arr.isBoardLanding) {
        const ringR = (14 + easeA * 34) * wellScale;
        ctx.strokeStyle = arr.color;
        ctx.globalAlpha = fadeA * 0.85;
        ctx.lineWidth = Math.max(1.8, 4.2 * fadeA * wellScale);
        ctx.beginPath();
        ctx.arc(arr.x, arr.y, ringR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#fef08a';
        ctx.globalAlpha = fadeA * 0.92;
        ctx.lineWidth = Math.max(1.1, 2.1 * fadeA * wellScale);
        ctx.beginPath();
        ctx.arc(arr.x, arr.y, ringR * 0.8, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.translate(arr.x, arr.y);
      // Radial catch-spark needles snapping outward on target dock (disabled via SHOW_LIGHT_STREAKS)
      if (SHOW_LIGHT_STREAKS && au < 0.62) {
        const catchLines = computeBlastSpeedLines(au * 0.88, arr.x * 0.17 + arr.y * 0.11, 4);
        if (catchLines.length > 0) {
          ctx.save();
          ctx.lineCap = 'round';
          for (let ci = 0; ci < catchLines.length; ci++) {
            const cl = catchLines[ci];
            const ca = Math.cos(cl.angle);
            const sa = Math.sin(cl.angle);
            const r0 = (6 + 10 * cl.innerRatio) * wellScale;
            const r1 = (11 + 17 * cl.outerRatio) * wellScale;
            ctx.strokeStyle = ci % 2 === 0 ? '#ffffff' : arr.lightColor;
            ctx.globalAlpha = cl.alpha * fadeA * 0.94;
            ctx.lineWidth = Math.max(1.3, 2.5 * cl.widthScale * wellScale);
            ctx.beginPath();
            ctx.moveTo(ca * r0, sa * r0);
            ctx.lineTo(ca * r1, sa * r1);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      const moteCount = arr.isBoardLanding ? (isFull ? 10 : 6) : isFull ? 8 : 5;
      for (let sp = 0; sp < moteCount; sp++) {
        const ang = (sp * Math.PI * 2) / moteCount + 0.35 + au * 0.45;
        const reach = arr.isBoardLanding ? (sp % 2 === 0 ? 28 : 20) : sp % 2 === 0 ? 18 : 13;
        const dist = (6 + easeA * reach) * wellScale;
        drawBlurredCircle(
          ctx,
          Math.cos(ang) * dist,
          Math.sin(ang) * dist,
          Math.max(1.8, (sp % 2 === 0 ? 4.6 : 3.4) * fadeA * wellScale),
          sp % 2 === 0 ? '#fef08a' : arr.lightColor,
          fadeA * 0.92,
          '#ffffff',
          0.42,
        );
      }
      ctx.save();
      ctx.rotate(au * 1.45);
      ctx.globalAlpha = fadeA * 0.92;
      drawCachedFourPointStar(ctx, (arr.isBoardLanding ? 14 : 10.5 + fadeA * 12) * wellScale, arr.lightColor);
      ctx.restore();
      ctx.save();
      ctx.rotate(-au * 1.2 + Math.PI * 0.25);
      ctx.globalAlpha = fadeA * 0.98;
      drawCachedFourPointStar(ctx, ((arr.isBoardLanding ? 11 : 8) + fadeA * 10.5) * wellScale, '#ffffff');
      ctx.restore();
      ctx.restore();
    }
  }

  // Animated flying booster props (Candy UFO, Lollipop Hammer, Stripe Brush)
  for (const prop of vfx.toolProps) {
    const u = Math.min(1, prop.life / Math.max(0.01, prop.maxLife));
    const hasLaunchOrigin =
      typeof prop.fromX === 'number' &&
      Number.isFinite(prop.fromX) &&
      typeof prop.fromY === 'number' &&
      Number.isFinite(prop.fromY);

    if (prop.kind === 'hammer') {
      const img = getLoadedSprite(FLYER_PROP_PATHS.hammer);
      const dim = prop.cellSize * 1.42;
      // Wind-up (0..0.32), smash down (0.32..0.52), elastic bounce & fade (0.52..1)
      let angle = -0.35;
      let offsetY = -prop.cellSize * 0.35;
      let scale = 1;
      let alpha = 1;
      if (u < 0.32) {
        const k = u / 0.32;
        angle = 0.25 + k * 0.72;
        offsetY = -prop.cellSize * (0.28 + k * 0.42);
        scale = 0.8 + k * 0.28;
      } else if (u < 0.52) {
        const k = (u - 0.32) / 0.2;
        angle = 0.97 - k * 1.55;
        offsetY = -prop.cellSize * (0.7 - k * 0.78);
        scale = 1.08 + Math.sin(k * Math.PI) * 0.16;
      } else {
        const k = (u - 0.52) / 0.48;
        angle = -0.58 + k * 0.35;
        offsetY = prop.cellSize * 0.08 - k * prop.cellSize * 0.35;
        scale = 1.04 - k * 0.22;
        alpha = Math.max(0, 1 - k * 1.15);
      }

      const readyX = prop.x + prop.cellSize * 0.18;
      const readyY = prop.y + offsetY;
      let drawX = readyX;
      let drawY = readyY;

      if (hasLaunchOrigin && u < 0.32) {
        const launch = computeBoosterPanelLaunchState(
          u,
          prop.fromX!,
          prop.fromY!,
          readyX,
          prop.y - prop.cellSize * 0.7,
          prop.cellSize,
          0.32,
        );
        drawX = launch.x;
        drawY = launch.y;
        scale *= launch.scale;
        angle += launch.angleOffset;

        // Luminous dock launch ring + swooping pink-gold comet trail from Booster Dock button
        if (vfx.particleLevel !== 'off') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          if (launch.progress < 0.65) {
            const lf = 1 - launch.progress / 0.65;
            ctx.strokeStyle = prop.color || '#f472b6';
            ctx.globalAlpha = lf * 0.85;
            ctx.lineWidth = Math.max(1.8, prop.cellSize * 0.065 * lf);
            ctx.beginPath();
            ctx.arc(prop.fromX!, prop.fromY!, prop.cellSize * (0.24 + (1 - lf) * 0.42), 0, Math.PI * 2);
            ctx.stroke();
          }
          const trailCount = 6;
          for (let s = 0; s < trailCount; s++) {
            const su = Math.max(0, u - (trailCount - 1 - s) * 0.035);
            const pt = computeBoosterPanelLaunchState(
              su,
              prop.fromX!,
              prop.fromY!,
              readyX,
              prop.y - prop.cellSize * 0.7,
              prop.cellSize,
              0.32,
            );
            _flyerTrailPtsScratch[s].x = pt.x;
            _flyerTrailPtsScratch[s].y = pt.y;
          }
          drawTaperedCometRibbon(
            ctx,
            _flyerTrailPtsScratch,
            Math.max(4, prop.cellSize * 0.16),
            prop.color || '#f472b6',
            launch.trailAlpha * 0.62,
            0,
            trailCount,
          );
          drawTaperedCometRibbon(
            ctx,
            _flyerTrailPtsScratch,
            Math.max(2, prop.cellSize * 0.07),
            '#ffffff',
            launch.trailAlpha * 0.84,
            1,
            trailCount - 1,
          );
          ctx.restore();
        }
      }

      const prac = computeHammerPracticalState(u);
      if (prac.showSwingArc && prac.arcAlpha > 0.01) {
        // Practical curved motion-smear arc trailing the hammer smash
        ctx.save();
        ctx.translate(prop.x + prop.cellSize * 0.14, prop.y - prop.cellSize * 0.18);
        const arcR = prop.cellSize * 0.78;
        ctx.lineCap = 'round';
        ctx.strokeStyle = prop.color || '#f472b6';
        ctx.globalAlpha = prac.arcAlpha * 0.58;
        ctx.lineWidth = Math.max(4, prop.cellSize * 0.2);
        ctx.beginPath();
        ctx.arc(0, 0, arcR, prac.arcStartAngle, prac.arcEndAngle, false);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = prac.arcAlpha * 0.82;
        ctx.lineWidth = Math.max(1.8, prop.cellSize * 0.068);
        ctx.beginPath();
        ctx.arc(0, 0, arcR * 1.03, prac.arcStartAngle + 0.12, prac.arcEndAngle, false);
        ctx.stroke();
        ctx.restore();
      }
      if (prac.craterRingAlpha > 0.01 || prac.impactFlash > 0.01) {
        // Expanding ground impact crater ring + crisp 4-point strike flash
        ctx.save();
        ctx.translate(prop.x, prop.y + prop.cellSize * 0.04);
        const cr = prop.cellSize * 0.88 * prac.craterRingScale;
        if (prac.craterRingAlpha > 0.01 && cr > 2) {
          ctx.strokeStyle = prop.color || '#ec4899';
          ctx.globalAlpha = prac.craterRingAlpha * 0.8;
          ctx.lineWidth = Math.max(2, prop.cellSize * 0.082 * prac.craterRingAlpha);
          ctx.beginPath();
          ctx.ellipse(0, 0, cr, cr * 0.62, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#fde047';
          ctx.globalAlpha = prac.craterRingAlpha * 0.68;
          ctx.lineWidth = Math.max(1.4, prop.cellSize * 0.044 * prac.craterRingAlpha);
          ctx.beginPath();
          ctx.ellipse(0, 0, cr * 1.18, cr * 0.74, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = prac.craterRingAlpha * 0.92;
          ctx.lineWidth = Math.max(1, prop.cellSize * 0.032 * prac.craterRingAlpha);
          ctx.beginPath();
          ctx.ellipse(0, 0, cr * 0.86, cr * 0.52, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (prac.impactFlash > 0.02) {
          const flR = prop.cellSize * (0.26 + prac.impactFlash * 0.48);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = prac.impactFlash * 0.56;
          drawSkyGlow(ctx, 0, 0, flR * 1.5, prop.color || '#f472b6');
          ctx.globalAlpha = prac.impactFlash * 0.94;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          for (let si = 0; si < 8; si++) {
            const ang = (si * Math.PI) / 4;
            const r = si % 2 === 0 ? flR : flR * 0.26;
            const sx = Math.cos(ang) * r;
            const sy = Math.sin(ang) * r;
            if (si === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.closePath();
          ctx.fill();
          // Radial candy-star burst sparks radiating from the lollipop smash point
          const sparkDist = prop.cellSize * (0.34 + (1 - prac.impactFlash) * 0.68);
          for (let sp = 0; sp < 6; sp++) {
            const a = (sp * Math.PI * 2) / 6 + 0.25;
            ctx.save();
            ctx.translate(Math.cos(a) * sparkDist, Math.sin(a) * sparkDist * 0.72);
            ctx.rotate(a);
            ctx.globalAlpha = prac.impactFlash * 0.9;
            drawCachedFourPointStar(ctx, Math.max(3, prop.cellSize * 0.11 * prac.impactFlash), sp % 2 === 0 ? '#fef08a' : '#ffffff');
            ctx.restore();
          }
        }
        ctx.restore();
      }

      const deform = computeHammerHeadDeform(u);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(drawX, drawY);
      ctx.rotate(angle);
      ctx.scale(scale * deform.scaleX, scale * deform.scaleY);
      if (img) {
        ctx.drawImage(img, -dim * 0.5, -dim * 0.5, dim, dim);
      } else {
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.arc(0, 0, dim * 0.26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (prop.kind === 'brush') {
      const img = getLoadedSprite(FLYER_PROP_PATHS.brush);
      const dim = prop.cellSize * 1.38;
      const entryX = prop.x - prop.cellSize * 0.72;
      const entryY = prop.y;
      const launchEndU = hasLaunchOrigin ? 0.28 : 0;

      if (hasLaunchOrigin && u < launchEndU) {
        const launch = computeBoosterPanelLaunchState(
          u,
          prop.fromX!,
          prop.fromY!,
          entryX,
          entryY,
          prop.cellSize,
          launchEndU,
        );
        if (vfx.particleLevel !== 'off') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          if (launch.progress < 0.7) {
            const lf = 1 - launch.progress / 0.7;
            ctx.strokeStyle = prop.color;
            ctx.globalAlpha = lf * 0.85;
            ctx.lineWidth = Math.max(1.8, prop.cellSize * 0.06 * lf);
            ctx.beginPath();
            ctx.arc(prop.fromX!, prop.fromY!, prop.cellSize * (0.22 + (1 - lf) * 0.4), 0, Math.PI * 2);
            ctx.stroke();
          }
          const trailCount = 6;
          for (let s = 0; s < trailCount; s++) {
            const su = Math.max(0, u - (trailCount - 1 - s) * 0.032);
            const pt = computeBoosterPanelLaunchState(
              su,
              prop.fromX!,
              prop.fromY!,
              entryX,
              entryY,
              prop.cellSize,
              launchEndU,
            );
            _flyerTrailPtsScratch[s].x = pt.x;
            _flyerTrailPtsScratch[s].y = pt.y;
          }
          drawTaperedCometRibbon(
            ctx,
            _flyerTrailPtsScratch,
            Math.max(4, prop.cellSize * 0.16),
            prop.color,
            launch.trailAlpha * 0.65,
            0,
            trailCount,
          );
          drawTaperedCometRibbon(
            ctx,
            _flyerTrailPtsScratch,
            Math.max(2, prop.cellSize * 0.068),
            '#ffffff',
            launch.trailAlpha * 0.85,
            1,
            trailCount - 1,
          );
          ctx.restore();
        }
        ctx.save();
        ctx.translate(launch.x, launch.y);
        ctx.rotate(-0.45 + launch.angleOffset);
        ctx.scale(launch.scale, launch.scale);
        if (img) {
          ctx.drawImage(img, -dim * 0.5, -dim * 0.5, dim, dim);
        }
        ctx.restore();
      } else {
        const strokeU = launchEndU > 0 ? Math.min(1, (u - launchEndU) / (1 - launchEndU)) : u;
        const sweep = -1 + strokeU * 2; // -1 -> +1 across the tile
        const px = prop.x + sweep * prop.cellSize * 0.72;
        const py = prop.y - Math.sin(strokeU * Math.PI) * prop.cellSize * 0.24;
        const alpha =
          !hasLaunchOrigin && strokeU < 0.15
            ? strokeU / 0.15
            : strokeU > 0.75
              ? Math.max(0, (1 - strokeU) / 0.25)
              : 1;

        // Glowing neon paint ribbon behind the brush stroke
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.75;
        const startX = prop.x - prop.cellSize * 0.65;
        const startY = prop.y + 4;
        const ribbonGrad = ctx.createLinearGradient(
          prop.x - prop.cellSize * 0.75,
          prop.y,
          px,
          py,
        );
        ribbonGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        ribbonGrad.addColorStop(0.6, prop.color);
        ribbonGrad.addColorStop(1, '#ffffff');
        ctx.strokeStyle = ribbonGrad;
        ctx.lineWidth = prop.cellSize * 0.22;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(px, py);
        ctx.stroke();

        // Glossy specular paint beads dotted along the fresh wet stripe
        for (let bi = 1; bi <= 3; bi++) {
          const t = bi / 4;
          const bx = startX + (px - startX) * t;
          const by = startY + (py - startY) * t + Math.sin(strokeU * 14 + bi * 2.3) * prop.cellSize * 0.08;
          ctx.fillStyle = bi === 3 ? '#ffffff' : prop.color;
          ctx.globalAlpha = alpha * (0.45 + 0.35 * t);
          ctx.beginPath();
          ctx.arc(bx, by, prop.cellSize * (0.045 + 0.02 * t), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(px, py);
        ctx.rotate(-0.45 + Math.sin(strokeU * Math.PI * 2) * 0.22);
        if (img) {
          ctx.drawImage(img, -dim * 0.5, -dim * 0.5, dim, dim);
        }
        ctx.restore();
      }
    } else if (prop.kind === 'ufo') {
      const img = getLoadedSprite(FLYER_PROP_PATHS.ufo);
      const targets = prop.targets ?? [];
      const originX = prop.boardOriginX ?? prop.x;
      const boardW = prop.boardWidth ?? prop.cellSize * 7;
      const startX = hasLaunchOrigin ? prop.fromX! : originX - prop.cellSize * 1.2;
      const startY = hasLaunchOrigin ? prop.fromY! : prop.y - prop.cellSize * 0.5;
      const endX = originX + boardW + prop.cellSize * 1.2;

      // Thruster ignition burst at the bottom UFO booster button on liftoff
      if (hasLaunchOrigin && vfx.particleLevel !== 'off' && u < 0.24) {
        const lu = u / 0.24;
        const lFade = Math.max(0, 1 - lu);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        drawBlurredCircle(
          ctx,
          startX,
          startY,
          prop.cellSize * (0.32 + lu * 0.38),
          '#38bdf8',
          lFade * 0.72,
          '#f0abfc',
          0.42,
        );
        ctx.strokeStyle = '#67e8f9';
        ctx.globalAlpha = lFade * 0.86;
        ctx.lineWidth = Math.max(1.8, prop.cellSize * 0.065 * lFade);
        ctx.beginPath();
        ctx.arc(startX, startY, prop.cellSize * (0.24 + lu * 0.48), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Smoothly visit each target along an undulating cosmic saucer path
      const totalWaypoints = targets.length + 2;
      while (_ufoWaypointsScratch.length < totalWaypoints) {
        _ufoWaypointsScratch.push({ x: 0, y: 0 });
      }
      _ufoWaypointsScratch[0].x = startX;
      _ufoWaypointsScratch[0].y = startY;
      for (let ti = 0; ti < targets.length; ti++) {
        _ufoWaypointsScratch[ti + 1].x = targets[ti].x;
        _ufoWaypointsScratch[ti + 1].y = targets[ti].y - prop.cellSize * 0.92;
      }
      _ufoWaypointsScratch[totalWaypoints - 1].x = endX;
      _ufoWaypointsScratch[totalWaypoints - 1].y = prop.y - prop.cellSize * 0.6;
      const segCount = Math.max(1, totalWaypoints - 1);
      const scaled = u * segCount;
      const segIdx = Math.min(segCount - 1, Math.floor(scaled));
      const localT = scaled - segIdx;
      const smoothT = localT * localT * (3 - 2 * localT);
      const p0 = _ufoWaypointsScratch[segIdx];
      const p1 = _ufoWaypointsScratch[segIdx + 1];
      const ux = p0.x + (p1.x - p0.x) * smoothT;
      const uy = p0.y + (p1.y - p0.y) * smoothT + Math.sin(u * Math.PI * 6) * 5;
      const bankAngle = Math.max(-0.24, Math.min(0.24, (p1.x - p0.x) * 0.0008));

      const ufoPrac = computeUfoPracticalState(u, vfx.time);
      // Shimmering cyan-magenta tractor beams + animated descending scanline rings onto locked target cells
      for (let ti = 0; ti < targets.length; ti++) {
        const t = targets[ti];
        const beamPeak = (ti + 1) / segCount;
        const distT = Math.abs(u - beamPeak);
        if (distT < 0.24) {
          const beamAlpha = (1 - distT / 0.24) * 0.72;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const coneGrad = ctx.createLinearGradient(ux, uy + 10, t.x, t.y + prop.cellSize * 0.35);
          coneGrad.addColorStop(0, hexWithAlpha('#67e8f9', beamAlpha * 0.95));
          coneGrad.addColorStop(0.55, hexWithAlpha('#e879f9', beamAlpha * 0.65));
          coneGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.moveTo(ux - prop.cellSize * 0.16, uy + prop.cellSize * 0.12);
          ctx.lineTo(ux + prop.cellSize * 0.16, uy + prop.cellSize * 0.12);
          ctx.lineTo(t.x + prop.cellSize * 0.48, t.y + prop.cellSize * 0.34);
          ctx.lineTo(t.x - prop.cellSize * 0.48, t.y + prop.cellSize * 0.34);
          ctx.closePath();
          ctx.fill();

          // Descending luminous tractor-beam scanline rings
          for (const scanT of ufoPrac.scanlinePositions) {
            const sx = ux + (t.x - ux) * scanT;
            const sy = uy + prop.cellSize * 0.12 + (t.y + prop.cellSize * 0.34 - (uy + prop.cellSize * 0.12)) * scanT;
            const scanRx = prop.cellSize * (0.16 + 0.32 * scanT);
            const scanRy = scanRx * 0.26;
            ctx.strokeStyle = scanT < 0.5 ? '#a5f3fc' : '#f5d0fe';
            ctx.globalAlpha = beamAlpha * Math.sin(scanT * Math.PI) * 0.95;
            ctx.lineWidth = Math.max(1.2, prop.cellSize * 0.036);
            ctx.beginPath();
            ctx.ellipse(sx, sy, scanRx, scanRy, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Glowing target drop ring + luminous abduction crystal core
          ctx.strokeStyle = '#7dd3fc';
          ctx.globalAlpha = beamAlpha;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(t.x, t.y, prop.cellSize * (0.34 + (1 - beamAlpha) * 0.16), 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#f0abfc';
          ctx.globalAlpha = beamAlpha * 0.78;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(t.x, t.y, prop.cellSize * (0.48 + (1 - beamAlpha) * 0.22), 0, Math.PI * 2);
          ctx.stroke();

          ctx.save();
          ctx.translate(t.x, t.y);
          ctx.rotate(vfx.time * 4.5 + ti);
          ctx.globalAlpha = beamAlpha * 0.92;
          drawCachedFourPointStar(ctx, prop.cellSize * 0.22, '#ffffff');
          ctx.restore();
          ctx.restore();
        }
      }

      // Draw Candy UFO saucer with luminous under-glow + flickering dual plasma thruster plumes
      const ufoW = prop.cellSize * 1.72;
      const ufoH = prop.cellSize * 1.18;
      ctx.save();
      ctx.translate(ux, uy);
      ctx.rotate(bankAngle);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawBlurredCircle(ctx, 0, 4, ufoW * 0.52, '#ec4899', 0.52, '#67e8f9', 0.4);
      // Dual practical thruster flames reacting to flight flicker & saucer bank
      const flameH = prop.cellSize * 0.34 * ufoPrac.thrusterFlameScale;
      const flameW = prop.cellSize * 0.13;
      for (const side of [-1, 1]) {
        const tx = side * ufoW * 0.2;
        const ty = ufoH * 0.18;
        ctx.globalAlpha = ufoPrac.thrusterAlpha * 0.85;
        ctx.fillStyle = side < 0 ? '#67e8f9' : '#f472b6';
        ctx.beginPath();
        ctx.moveTo(tx - flameW, ty);
        ctx.lineTo(tx + flameW, ty);
        ctx.lineTo(tx - bankAngle * flameH * 0.9, ty + flameH);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = ufoPrac.thrusterAlpha;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(tx - flameW * 0.48, ty);
        ctx.lineTo(tx + flameW * 0.48, ty);
        ctx.lineTo(tx - bankAngle * flameH * 0.55, ty + flameH * 0.62);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      if (img) {
        ctx.drawImage(img, -ufoW * 0.5, -ufoH * 0.5, ufoW, ufoH);
      } else {
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.ellipse(0, 0, ufoW * 0.4, ufoH * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#67e8f9';
        ctx.beginPath();
        ctx.arc(0, -ufoH * 0.08, ufoW * 0.22, Math.PI, 0);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}



const obstacleTileSpriteCache = new Map<string, HTMLCanvasElement>();

function getCachedObstacleSprite(
  key: string,
  logicalSize: number,
  drawFn: (octx: CanvasRenderingContext2D, size: number) => void,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const qSize = Math.max(16, Math.round(logicalSize));
  const fullKey = `${key}:${qSize}`;
  const existing = obstacleTileSpriteCache.get(fullKey);
  if (existing) return existing;

  const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.round(qSize * dpr));
  off.height = Math.max(1, Math.round(qSize * dpr));
  const octx = off.getContext('2d');
  if (!octx) return null;
  octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawFn(octx, qSize);

  if (obstacleTileSpriteCache.size >= 340) {
    const oldest = obstacleTileSpriteCache.keys().next().value;
    if (oldest) obstacleTileSpriteCache.delete(oldest);
  }
  obstacleTileSpriteCache.set(fullKey, off);
  return off;
}

function drawObstacleUnderlays(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  obstacle: CellObstacle,
  time: number,
): void {


  // 3. Artisanal Wild Berry Jam Preserve (cached royal blackberry-raspberry glaze + swirled coulis + golden berry pips)
  if (obstacle.jam > 0) {
    const sprite = getCachedObstacleSprite('jam-preserve-v3', w, (octx, sw) => {
      const ix = 1;
      const iy = 1;
      const iw = sw - 2;
      const r = Math.max(9.5, iw * 0.21);
      const midX = ix + iw * 0.5;
      const midY = iy + iw * 0.5;

      octx.save();
      // Subtle grounded blackberry-wine syrup shadow
      octx.fillStyle = 'rgba(74, 4, 46, 0.36)';
      drawRoundedRect(octx, ix + 0.8, iy + 1.6, iw, iw, r);
      octx.fill();

      // Organic softly scalloped berry-jam preserve silhouette
      const traceJamPuddle = (inset: number) => {
        const px = ix + inset;
        const py = iy + inset;
        const pw = iw - inset * 2;
        const cr = Math.max(6, r - inset);
        const swell = Math.max(1.3, pw * 0.032);
        octx.beginPath();
        octx.moveTo(px + cr, py);
        octx.quadraticCurveTo(px + pw * 0.32, py - swell * 0.35, px + pw * 0.52, py + swell * 0.35);
        octx.quadraticCurveTo(px + pw * 0.74, py - swell * 0.3, px + pw - cr, py);
        octx.quadraticCurveTo(px + pw, py, px + pw, py + cr);
        octx.quadraticCurveTo(px + pw + swell * 0.3, py + pw * 0.34, px + pw - swell * 0.35, py + pw * 0.56);
        octx.quadraticCurveTo(px + pw + swell * 0.3, py + pw * 0.76, px + pw, py + pw - cr);
        octx.quadraticCurveTo(px + pw, py + pw, px + pw - cr, py + pw);
        octx.quadraticCurveTo(px + pw * 0.68, py + pw + swell * 0.3, px + pw * 0.48, py + pw - swell * 0.35);
        octx.quadraticCurveTo(px + pw * 0.26, py + pw + swell * 0.3, px + cr, py + pw);
        octx.quadraticCurveTo(px, py + pw, px, py + pw - cr);
        octx.quadraticCurveTo(px - swell * 0.3, py + pw * 0.68, px + swell * 0.35, py + pw * 0.46);
        octx.quadraticCurveTo(px - swell * 0.3, py + pw * 0.24, px, py + cr);
        octx.quadraticCurveTo(px, py, px + cr, py);
        octx.closePath();
      };

      traceJamPuddle(0.6);
      octx.clip();

      // Rich royal raspberry-blackberry preserve body (distinct plum-magenta tone so red candies pop cleanly in front)
      const jg = octx.createRadialGradient(
        ix + iw * 0.34,
        iy + iw * 0.28,
        iw * 0.04,
        midX,
        midY,
        iw * 0.78,
      );
      jg.addColorStop(0, '#f472b6');
      jg.addColorStop(0.32, '#db2777');
      jg.addColorStop(0.7, '#831843');
      jg.addColorStop(1, '#4a044e');
      octx.fillStyle = jg;
      octx.fillRect(ix, iy, iw, iw);

      // Soft warm rose-pearl translucent center cushion for strong figure-ground separation behind all candies
      const centerGlow = octx.createRadialGradient(
        midX,
        midY - iw * 0.03,
        iw * 0.05,
        midX,
        midY,
        iw * 0.4,
      );
      centerGlow.addColorStop(0, 'rgba(255, 232, 244, 0.46)');
      centerGlow.addColorStop(0.62, 'rgba(249, 168, 212, 0.2)');
      centerGlow.addColorStop(1, 'rgba(249, 168, 212, 0)');
      octx.fillStyle = centerGlow;
      octx.fillRect(ix, iy, iw, iw);

      // Hand-swirled berry coulis ribbons framing the perimeter corners (always visible around the candy)
      octx.lineCap = 'round';
      octx.strokeStyle = 'rgba(74, 4, 78, 0.44)';
      octx.lineWidth = Math.max(3.6, iw * 0.075);
      octx.beginPath();
      octx.arc(midX, midY, iw * 0.37, Math.PI * 0.14, Math.PI * 0.86);
      octx.stroke();
      octx.beginPath();
      octx.arc(midX, midY, iw * 0.37, Math.PI * 1.12, Math.PI * 1.88);
      octx.stroke();

      // Luminous berry-rose swirl ridge highlight paired with deep blackberry fold
      octx.strokeStyle = 'rgba(253, 213, 234, 0.62)';
      octx.lineWidth = Math.max(2.1, iw * 0.045);
      octx.beginPath();
      octx.arc(midX - 0.8, midY - 0.8, iw * 0.365, Math.PI * 1.08, Math.PI * 1.82);
      octx.stroke();

      octx.strokeStyle = 'rgba(244, 114, 182, 0.5)';
      octx.lineWidth = Math.max(1.8, iw * 0.038);
      octx.beginPath();
      octx.arc(midX + 0.6, midY + 0.6, iw * 0.37, Math.PI * 0.16, Math.PI * 0.78);
      octx.stroke();

      // Thick glossy wet-syrup upper meniscus rim & top-left specular pills
      const topRim = octx.createLinearGradient(ix, iy, ix, iy + iw * 0.24);
      topRim.addColorStop(0, 'rgba(255, 241, 248, 0.56)');
      topRim.addColorStop(1, 'rgba(255, 241, 248, 0)');
      octx.fillStyle = topRim;
      octx.fillRect(ix, iy, iw, iw * 0.24);

      octx.fillStyle = 'rgba(255, 245, 250, 0.86)';
      octx.beginPath();
      octx.ellipse(ix + iw * 0.27, iy + iw * 0.115, iw * 0.15, iw * 0.038, -0.14, 0, Math.PI * 2);
      octx.fill();
      octx.beginPath();
      octx.ellipse(ix + iw * 0.11, iy + iw * 0.26, iw * 0.035, iw * 0.085, -0.18, 0, Math.PI * 2);
      octx.fill();
      octx.fillStyle = 'rgba(252, 231, 243, 0.78)';
      octx.beginPath();
      octx.arc(ix + iw * 0.47, iy + iw * 0.105, Math.max(1.5, iw * 0.026), 0, Math.PI * 2);
      octx.fill();

      // Authentic golden-amber teardrop raspberry/blackberry seeds tucked cleanly in the outer corners
      const seeds: Array<[number, number, number]> = [
        [0.165, 0.175, -0.55],
        [0.835, 0.175, 0.62],
        [0.17, 0.83, 0.52],
        [0.83, 0.825, -0.6],
        [0.865, 0.46, 0.18],
        [0.14, 0.54, -0.22],
      ];
      const seedRx = Math.max(1.75, iw * 0.035);
      const seedRy = Math.max(1.1, iw * 0.022);
      for (const [sxR, syR, rot] of seeds) {
        const sx = ix + iw * sxR;
        const sy = iy + iw * syR;
        octx.save();
        octx.translate(sx, sy);
        octx.rotate(rot);
        octx.fillStyle = 'rgba(74, 4, 78, 0.72)';
        octx.beginPath();
        octx.ellipse(0.45, 0.7, seedRx * 1.12, seedRy * 1.15, 0, 0, Math.PI * 2);
        octx.fill();
        octx.fillStyle = '#fde047';
        octx.beginPath();
        octx.ellipse(0, 0, seedRx, seedRy, 0, 0, Math.PI * 2);
        octx.fill();
        octx.fillStyle = '#fefce8';
        octx.beginPath();
        octx.ellipse(-seedRx * 0.25, -seedRy * 0.2, seedRx * 0.45, seedRy * 0.42, 0, 0, Math.PI * 2);
        octx.fill();
        octx.restore();
      }

      // Warm raspberry-pink lower-right internal bounce arc
      octx.strokeStyle = 'rgba(249, 168, 212, 0.76)';
      octx.lineWidth = Math.max(1.5, iw * 0.032);
      octx.beginPath();
      octx.moveTo(ix + iw * 0.68, iy + iw * 0.93);
      octx.quadraticCurveTo(ix + iw * 0.87, iy + iw * 0.88, ix + iw * 0.93, iy + iw * 0.68);
      octx.stroke();
      octx.restore();

      // Rich blackberry-plum outer contour + glossy berry-pink inner bevel lip
      octx.strokeStyle = '#4a044e';
      octx.lineWidth = 2.0;
      traceJamPuddle(0.6);
      octx.stroke();

      octx.strokeStyle = 'rgba(251, 207, 232, 0.84)';
      octx.lineWidth = 1.25;
      traceJamPuddle(2.1);
      octx.stroke();
    });
    if (sprite) {
      ctx.drawImage(sprite, x, y, w, w);
    }

    // Living silky fruit-preserve gloss sweep & corner syrup starlet twinkle
    const glaze = computeBerryJamGlaze(time, x * 0.09 + y * 0.07);
    if (SHOW_LIGHT_STREAKS && glaze.sheenAlpha > 0.015) {
      ctx.save();
      drawRoundedRect(ctx, x + 2, y + 2, w - 4, w - 4, Math.max(8, w * 0.19));
      ctx.clip();
      const sx = x - w * 0.35 + glaze.sheenProgress * w * 1.7;
      const sheenGrad = ctx.createLinearGradient(sx - w * 0.18, y, sx + w * 0.18, y + w * 0.65);
      sheenGrad.addColorStop(0, 'rgba(255, 241, 248, 0)');
      sheenGrad.addColorStop(0.5, `rgba(255, 241, 248, ${(glaze.sheenAlpha * 0.78).toFixed(3)})`);
      sheenGrad.addColorStop(1, 'rgba(255, 241, 248, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(x, y, w, w);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(x + w * 0.17, y + w * 0.14);
    ctx.globalAlpha = glaze.glintAlpha * 0.72;
    drawCachedFourPointStar(ctx, Math.max(2.1, w * 0.052) * glaze.glintScale, '#fdf2f8');
    ctx.restore();
  }

  // 4. Artisanal Effervescent Mint-Turquoise Fizzy Soda Pool (cached lagoon depth + frothy foam collar + live rising carbonation)
  if (obstacle.soda > 0) {
    const baseSprite = getCachedObstacleSprite('soda-pool-v3', w, (octx, sw) => {
      const ix = 1;
      const iy = 1;
      const iw = sw - 2;
      const r = Math.max(9.5, iw * 0.2);

      octx.save();
      drawRoundedRect(octx, ix, iy, iw, iw, r);
      octx.clip();

      // 4a. Luminous sparkling aqua-mint soda liquid body (distinctly teal-emerald vs Crystal Ice's sky-sapphire)
      const sg = octx.createLinearGradient(ix, iy, ix, iy + iw);
      sg.addColorStop(0, '#99f6e4');
      sg.addColorStop(0.24, '#2dd4bf');
      sg.addColorStop(0.62, '#06b6d4');
      sg.addColorStop(1, '#115e59');
      octx.fillStyle = sg;
      octx.fillRect(ix, iy, iw, iw);

      // 4b. Soft translucent caustic shimmer pools near bottom & sides
      const caustic = octx.createRadialGradient(
        ix + iw * 0.34,
        iy + iw * 0.72,
        2,
        ix + iw * 0.48,
        iy + iw * 0.65,
        iw * 0.56,
      );
      caustic.addColorStop(0, 'rgba(204, 251, 241, 0.42)');
      caustic.addColorStop(0.55, 'rgba(45, 212, 191, 0.12)');
      caustic.addColorStop(1, 'rgba(17, 94, 89, 0)');
      octx.fillStyle = caustic;
      octx.fillRect(ix, iy, iw, iw);

      // 4c. Frothy carbonated white foam scallops hugging top rim
      octx.fillStyle = 'rgba(240, 253, 250, 0.84)';
      octx.beginPath();
      octx.moveTo(ix, iy);
      octx.lineTo(ix + iw, iy);
      octx.lineTo(ix + iw, iy + iw * 0.13);
      octx.quadraticCurveTo(ix + iw * 0.84, iy + iw * 0.2, ix + iw * 0.68, iy + iw * 0.13);
      octx.quadraticCurveTo(ix + iw * 0.5, iy + iw * 0.21, ix + iw * 0.32, iy + iw * 0.13);
      octx.quadraticCurveTo(ix + iw * 0.16, iy + iw * 0.19, ix, iy + iw * 0.13);
      octx.closePath();
      octx.fill();

      // Tiny foam beads tucked in the meniscus collar
      octx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      const foamDots: Array<[number, number, number]> = [
        [0.18, 0.11, 2.2],
        [0.34, 0.13, 1.7],
        [0.52, 0.12, 2.3],
        [0.72, 0.13, 1.8],
        [0.85, 0.1, 2.0],
      ];
      for (const [fx, fy, fr] of foamDots) {
        octx.beginPath();
        octx.arc(ix + iw * fx, iy + iw * fy, Math.max(1.2, fr * (iw / 58)), 0, Math.PI * 2);
        octx.fill();
      }

      // 4d. Glossy vertical soda-glass reflection ribbon along left flank
      const glassGrad = octx.createLinearGradient(ix + 2, iy, ix + iw * 0.18, iy);
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
      glassGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      octx.fillStyle = glassGrad;
      octx.fillRect(ix + 2, iy + iw * 0.14, iw * 0.16, iw * 0.72);

      octx.restore();

      // 4e. Crisp teal-emerald outer rim + frosty aqua inner rim
      octx.strokeStyle = 'rgba(204, 251, 241, 0.9)';
      octx.lineWidth = 1.4;
      drawRoundedRect(octx, ix + 1.8, iy + 1.8, iw - 3.6, iw - 3.6, Math.max(7, r - 1.5));
      octx.stroke();

      octx.strokeStyle = '#0f766e';
      octx.lineWidth = 2.0;
      drawRoundedRect(octx, ix + 0.5, iy + 0.5, iw - 1, iw - 1, r);
      octx.stroke();
    });
    if (baseSprite) {
      ctx.drawImage(baseSprite, x, y, w, w);
    }

    // Living sparkling carbonation wave crest + glossy ringed rising bubbles
    const cellSeed = x * 0.083 + y * 0.097;
    const fizz = computeSodaFizzState(time, cellSeed);
    ctx.save();
    const ix = x + 1.5;
    const iy = y + 1.5;
    const iw = w - 3;
    const waveY = iy + iw * 0.21 + fizz.waveOffsetY;

    ctx.strokeStyle = `rgba(240, 253, 250, ${fizz.foamAlpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, iw * 0.032);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ix + iw * 0.11, waveY);
    ctx.bezierCurveTo(
      ix + iw * 0.34,
      waveY - 3.2,
      ix + iw * 0.66,
      waveY + 2.8,
      ix + iw * 0.89,
      waveY - 0.8,
    );
    ctx.stroke();

    for (const b of fizz.bubbles) {
      if (b.alpha <= 0.03) continue;
      const bx = ix + iw * b.xNorm;
      const by = iy + iw * b.yNorm;
      const br = Math.max(1.4, iw * 0.048 * b.radiusScale);
      ctx.globalAlpha = b.alpha;
      ctx.fillStyle = 'rgba(207, 250, 254, 0.36)';
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = Math.max(0.9, br * 0.38);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bx - br * 0.32, by - br * 0.32, Math.max(0.65, br * 0.3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Artisanal Molded Belgian Chocolate Square (cached 3D sculpted beveled cocoa tablet + embossed royal crest + caramel trim)
  if (obstacle.chocolate > 0) {
    const sprite = getCachedObstacleSprite('chocolate-base-v3', w, (octx, sw) => {
      const ix = 1;
      const iy = 1;
      const iw = sw - 2;
      const bevel = Math.max(7, iw * 0.195);
      const radius = Math.max(8, iw * 0.18);
      const midX = ix + iw * 0.5;
      const midY = iy + iw * 0.5;

      octx.save();
      // Grounded dark cocoa drop shadow
      octx.fillStyle = 'rgba(20, 5, 1, 0.42)';
      drawRoundedRect(octx, ix + 1, iy + 2, iw, iw, radius);
      octx.fill();

      drawRoundedRect(octx, ix, iy, iw, iw, radius);
      octx.clip();

      // Deep velvety tempered dark-cocoa core
      octx.fillStyle = '#2b0d03';
      octx.fillRect(ix, iy, iw, iw);

      // Sculpted 4-facet Belgian chocolate bar bevels (warm toasted cocoa top/left, rich espresso right/bottom)
      const topGrad = octx.createLinearGradient(ix, iy, ix, iy + bevel);
      topGrad.addColorStop(0, '#eeaa6c');
      topGrad.addColorStop(0.35, '#bc6331');
      topGrad.addColorStop(1, '#7a3514');
      octx.fillStyle = topGrad;
      octx.beginPath();
      octx.moveTo(ix, iy);
      octx.lineTo(ix + iw, iy);
      octx.lineTo(ix + iw - bevel, iy + bevel);
      octx.lineTo(ix + bevel, iy + bevel);
      octx.closePath();
      octx.fill();

      const leftGrad = octx.createLinearGradient(ix, iy, ix + bevel, iy);
      leftGrad.addColorStop(0, '#c66d38');
      leftGrad.addColorStop(0.55, '#8f431b');
      leftGrad.addColorStop(1, '#63290c');
      octx.fillStyle = leftGrad;
      octx.beginPath();
      octx.moveTo(ix, iy);
      octx.lineTo(ix + bevel, iy + bevel);
      octx.lineTo(ix + bevel, iy + iw - bevel);
      octx.lineTo(ix, iy + iw);
      octx.closePath();
      octx.fill();

      const rightGrad = octx.createLinearGradient(ix + iw - bevel, iy, ix + iw, iy);
      rightGrad.addColorStop(0, '#542009');
      rightGrad.addColorStop(0.62, '#331104');
      rightGrad.addColorStop(1, '#1b0701');
      octx.fillStyle = rightGrad;
      octx.beginPath();
      octx.moveTo(ix + iw, iy);
      octx.lineTo(ix + iw, iy + iw);
      octx.lineTo(ix + iw - bevel, iy + iw - bevel);
      octx.lineTo(ix + iw - bevel, iy + bevel);
      octx.closePath();
      octx.fill();

      const botGrad = octx.createLinearGradient(ix, iy + iw - bevel, ix, iy + iw);
      botGrad.addColorStop(0, '#441806');
      botGrad.addColorStop(0.58, '#280c02');
      botGrad.addColorStop(1, '#140401');
      octx.fillStyle = botGrad;
      octx.beginPath();
      octx.moveTo(ix, iy + iw);
      octx.lineTo(ix + bevel, iy + iw - bevel);
      octx.lineTo(ix + iw - bevel, iy + iw - bevel);
      octx.lineTo(ix + iw, iy + iw);
      octx.closePath();
      octx.fill();

      // Carved corner miter ridges + warm specular highlight along top-left miter
      octx.strokeStyle = 'rgba(22, 6, 1, 0.56)';
      octx.lineWidth = 1.3;
      octx.beginPath();
      octx.moveTo(ix + 1.5, iy + 1.5);
      octx.lineTo(ix + bevel, iy + bevel);
      octx.moveTo(ix + iw - 1.5, iy + 1.5);
      octx.lineTo(ix + iw - bevel, iy + bevel);
      octx.moveTo(ix + 1.5, iy + iw - 1.5);
      octx.lineTo(ix + bevel, iy + iw - bevel);
      octx.moveTo(ix + iw - 1.5, iy + iw - 1.5);
      octx.lineTo(ix + iw - bevel, iy + iw - bevel);
      octx.stroke();

      // Deep recessed confectioner's tray groove
      const cx0 = ix + bevel;
      const cy0 = iy + bevel;
      const cw = iw - bevel * 2;
      octx.strokeStyle = 'rgba(18, 5, 1, 0.8)';
      octx.lineWidth = 2.4;
      drawRoundedRect(octx, cx0 - 0.8, cy0 - 0.8, cw + 1.6, cw + 1.6, 6);
      octx.stroke();

      // Velvety dark-cocoa inner pillow face with subtle warm center radial sheen
      const centerGrad = octx.createRadialGradient(
        midX - cw * 0.18,
        midY - cw * 0.18,
        1,
        midX,
        midY,
        cw * 0.78,
      );
      centerGrad.addColorStop(0, '#8d431e');
      centerGrad.addColorStop(0.55, '#59230b');
      centerGrad.addColorStop(1, '#2c0d03');
      octx.fillStyle = centerGrad;
      drawRoundedRect(octx, cx0, cy0, cw, cw, 5.5);
      octx.fill();

      // Embossed Belgian cocoa rosette diamond crest at center
      const dR = cw * 0.28;
      octx.fillStyle = '#4c1c07';
      octx.beginPath();
      octx.moveTo(midX, midY - dR);
      octx.lineTo(midX + dR * 1.12, midY);
      octx.lineTo(midX, midY + dR);
      octx.lineTo(midX - dR * 1.12, midY);
      octx.closePath();
      octx.fill();

      octx.fillStyle = 'rgba(253, 214, 168, 0.36)';
      octx.beginPath();
      octx.moveTo(midX, midY - dR);
      octx.lineTo(midX, midY);
      octx.lineTo(midX - dR * 1.12, midY);
      octx.closePath();
      octx.fill();

      octx.fillStyle = 'rgba(20, 5, 1, 0.5)';
      octx.beginPath();
      octx.moveTo(midX + dR * 1.12, midY);
      octx.lineTo(midX, midY + dR);
      octx.lineTo(midX, midY);
      octx.closePath();
      octx.fill();

      // Inner top-left bevel highlight & bottom-right trench shadow
      octx.strokeStyle = 'rgba(255, 228, 192, 0.68)';
      octx.lineWidth = 1.4;
      octx.beginPath();
      octx.moveTo(cx0 + 1.8, cy0 + cw - 3.5);
      octx.lineTo(cx0 + 1.8, cy0 + 4.2);
      octx.quadraticCurveTo(cx0 + 1.8, cy0 + 1.2, cx0 + 4.8, cy0 + 1.2);
      octx.lineTo(cx0 + cw - 3.5, cy0 + 1.2);
      octx.stroke();

      // Sunlit tempered cocoa-butter top rim sheen bar
      octx.fillStyle = 'rgba(255, 240, 216, 0.56)';
      drawRoundedRect(octx, ix + 6, iy + 2, iw - 12, 3.2, 1.8);
      octx.fill();
      octx.restore();

      // Deep crisp espresso outer border so chocolate blocks stand out cleanly on light & dark boards
      octx.strokeStyle = '#1b0701';
      octx.lineWidth = 2.2;
      drawRoundedRect(octx, ix + 0.5, iy + 0.5, iw - 1, iw - 1, radius - 0.5);
      octx.stroke();
    });
    if (sprite) {
      ctx.drawImage(sprite, x, y, w, w);
    }
  }





  // 7e. Midnight Stardust Galaxy Glaze Underlay (mirror-finish indigo nebula + animated gold/cyan constellation stars)
  if (obstacle.glaze > 0) {
    const sprite = getCachedObstacleSprite('galaxy-glaze-v1', w, (octx, sw) => {
      const ix = 1;
      const iy = 1;
      const iw = sw - 2;
      const r = Math.max(9, iw * 0.22);

      octx.save();
      drawRoundedRect(octx, ix, iy, iw, iw, r);
      octx.clip();

      // Deep midnight-indigo to ultraviolet mirror glaze base
      const gg = octx.createLinearGradient(ix, iy, ix + iw, iy + iw);
      gg.addColorStop(0, '#1e1b4b');
      gg.addColorStop(0.36, '#4338ca');
      gg.addColorStop(0.7, '#7e22ce');
      gg.addColorStop(1, '#0f172a');
      octx.fillStyle = gg;
      octx.fillRect(ix, iy, iw, iw);

      // Luminous cyan-magenta nebula ribbon swirl across tile
      const neb = octx.createRadialGradient(
        ix + iw * 0.66,
        iy + iw * 0.34,
        iw * 0.04,
        ix + iw * 0.56,
        iy + iw * 0.44,
        iw * 0.56,
      );
      neb.addColorStop(0, 'rgba(56, 189, 248, 0.58)');
      neb.addColorStop(0.45, 'rgba(232, 121, 249, 0.34)');
      neb.addColorStop(1, 'rgba(30, 27, 75, 0)');
      octx.fillStyle = neb;
      octx.fillRect(ix, iy, iw, iw);

      // Fine stardust & 24k gold-leaf flecks
      const stars: Array<[number, number, number, string]> = [
        [0.22, 0.26, 0.025, '#e0f2fe'],
        [0.78, 0.24, 0.028, '#fef08a'],
        [0.64, 0.74, 0.024, '#f0abfc'],
        [0.24, 0.76, 0.026, '#bae6fd'],
        [0.48, 0.18, 0.018, '#ffffff'],
        [0.82, 0.56, 0.02, '#fde047'],
      ];
      for (const [sx, sy, sr, sc] of stars) {
        octx.fillStyle = sc;
        octx.beginPath();
        octx.arc(ix + iw * sx, iy + iw * sy, Math.max(1.1, iw * sr), 0, Math.PI * 2);
        octx.fill();
      }

      // Mirror-glaze studio dome specular curve
      octx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      octx.beginPath();
      octx.ellipse(ix + iw * 0.31, iy + iw * 0.18, iw * 0.17, iw * 0.046, -0.34, 0, Math.PI * 2);
      octx.fill();
      octx.restore();

      octx.strokeStyle = '#312e81';
      octx.lineWidth = 2.2;
      drawRoundedRect(octx, ix + 0.5, iy + 0.5, iw - 1, iw - 1, r);
      octx.stroke();
      octx.strokeStyle = 'rgba(165, 180, 252, 0.75)';
      octx.lineWidth = 1.25;
      drawRoundedRect(octx, ix + 2.8, iy + 2.8, iw - 5.6, iw - 5.6, Math.max(6, r - 2));
      octx.stroke();
    });
    if (sprite) ctx.drawImage(sprite, x, y, w, w);
    const gal = computeGalaxyGlazeTwinkle(time, x * 0.089 + y * 0.127);
    if (SHOW_LIGHT_STREAKS && gal.sheenAlpha > 0.01) {
      ctx.save();
      drawRoundedRect(ctx, x + 2, y + 2, w - 4, w - 4, Math.max(9, w * 0.22));
      ctx.clip();
      const offset = -w * 0.78 + gal.sheenProgress * w * 2.35;
      const sg = ctx.createLinearGradient(x + offset - w * 0.18, y, x + offset + w * 0.18, y + w);
      sg.addColorStop(0, 'rgba(199, 210, 254, 0)');
      sg.addColorStop(0.5, `rgba(224, 231, 255, ${gal.sheenAlpha.toFixed(3)})`);
      sg.addColorStop(1, 'rgba(199, 210, 254, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(x, y, w, w);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(x + w * 0.77, y + w * 0.23);
    ctx.globalAlpha = gal.starAlphaA;
    drawCachedFourPointStar(ctx, Math.max(2.2, w * 0.056) * gal.starScale, '#fef08a');
    ctx.restore();
    ctx.save();
    ctx.translate(x + w * 0.24, y + w * 0.76);
    ctx.globalAlpha = gal.starAlphaB;
    drawCachedFourPointStar(ctx, Math.max(1.9, w * 0.044), '#7dd3fc');
    ctx.restore();
  }

  // Crystal Ice renders above candies inside drawObstacleOverlays so candies appear visibly encased inside translucent ice.
}

const OBSTACLE_SPRITE_SCALE = 1.2 * OBSTACLE_SCALE;

function drawSolidIcingBlock(
  ctx: CanvasRenderingContext2D,
  cellX: number,
  cellY: number,
  cellSize: number,
  layers: number,
  time: number,
): void {
  const tier = layers >= 3 ? 3 : layers === 2 ? 2 : 1;
  const sprite = getCachedObstacleSprite(`icing-frosting-v5:${tier}`, cellSize, (octx, sw) => {
    const pad = Math.max(2, sw * 0.045);
    const ix = pad;
    const iy = pad;
    const iw = sw - pad * 2;
    const cx = sw * 0.5;
    const cy = sw * 0.5;
    const r = Math.max(8, iw * 0.24);

    // Grounded soft confection shadow
    octx.fillStyle = 'rgba(80, 7, 36, 0.28)';
    drawRoundedRect(octx, ix + 1, iy + 2.8, iw, iw, r);
    octx.fill();

    // Base frosted cupcake cushion (Tier 3 = rich royal rose-cream, Tier 2 = sculpted strawberry buttercream, Tier 1 = chipped blush-vanilla icing)
    const baseGrad = octx.createRadialGradient(
      ix + iw * 0.34,
      iy + iw * 0.26,
      iw * 0.06,
      cx,
      cy,
      iw * 0.74,
    );
    if (tier === 3) {
      baseGrad.addColorStop(0, '#fff5f9');
      baseGrad.addColorStop(0.38, '#fbcfe8');
      baseGrad.addColorStop(0.78, '#f472b6');
      baseGrad.addColorStop(1, '#be185d');
    } else if (tier === 2) {
      baseGrad.addColorStop(0, '#fff5f8');
      baseGrad.addColorStop(0.42, '#fbcfe8');
      baseGrad.addColorStop(0.8, '#f472b6');
      baseGrad.addColorStop(1, '#be185d');
    } else {
      baseGrad.addColorStop(0, '#fff8fa');
      baseGrad.addColorStop(0.45, '#fde8f0');
      baseGrad.addColorStop(0.8, '#f3c1d7');
      baseGrad.addColorStop(1, '#ce7ea4');
    }
    octx.fillStyle = baseGrad;
    drawRoundedRect(octx, ix, iy, iw, iw, r);
    octx.fill();

    // Crisp outer frosting contour
    octx.strokeStyle = tier === 3 ? '#831843' : tier === 2 ? '#9d174d' : '#9d4b72';
    octx.lineWidth = Math.max(2, sw * 0.038);
    octx.stroke();

    // Sculpted buttercream piped rosette petals (6 lush flutes for Tier 3, 5 sculpted flutes for Tier 2, chipped buttercream glaze for Tier 1)
    if (tier >= 2) {
      const petals = tier === 3 ? 6 : 5;
      const outerR = iw * (tier === 3 ? 0.39 : 0.36);
      const midR = iw * (tier === 3 ? 0.25 : 0.22);

      // Grounded scalloped berry-rose shadow beneath the piped dome
      octx.fillStyle = tier === 3 ? 'rgba(131, 24, 67, 0.3)' : 'rgba(157, 23, 77, 0.26)';
      octx.beginPath();
      octx.arc(cx + 0.5, cy + iw * 0.045, outerR * 1.05, 0, Math.PI * 2);
      octx.fill();

      // Piped swirl cream body
      const swirlGrad = octx.createRadialGradient(
        cx - iw * 0.1,
        cy - iw * 0.12,
        iw * 0.03,
        cx,
        cy,
        outerR,
      );
      swirlGrad.addColorStop(0, '#ffffff');
      swirlGrad.addColorStop(0.56, tier === 3 ? '#fce7f3' : '#fde8f2');
      swirlGrad.addColorStop(1, tier === 3 ? '#ec4899' : '#f472b6');
      octx.fillStyle = swirlGrad;
      octx.beginPath();
      for (let k = 0; k < petals; k++) {
        const a0 = (Math.PI * 2 * k) / petals - Math.PI / 2;
        const aMid = a0 + Math.PI / petals;
        const a1 = a0 + (Math.PI * 2) / petals;
        const px0 = cx + Math.cos(a0) * outerR;
        const py0 = cy + Math.sin(a0) * outerR;
        const cpx = cx + Math.cos(aMid) * (outerR * 1.14);
        const cpy = cy + Math.sin(aMid) * (outerR * 1.14);
        const px1 = cx + Math.cos(a1) * outerR;
        const py1 = cy + Math.sin(a1) * outerR;
        if (k === 0) octx.moveTo(px0, py0);
        octx.quadraticCurveTo(cpx, cpy, px1, py1);
      }
      octx.closePath();
      octx.fill();
      octx.strokeStyle = 'rgba(157, 23, 77, 0.34)';
      octx.lineWidth = 1.25;
      octx.stroke();

      // Sculpted piped swirl ridge shadows + creamy highlight strokes
      octx.lineCap = 'round';
      for (let k = 0; k < petals; k++) {
        const a = (Math.PI * 2 * k) / petals - Math.PI / 2;
        octx.strokeStyle = tier === 3 ? 'rgba(157, 23, 77, 0.44)' : 'rgba(190, 24, 93, 0.4)';
        octx.lineWidth = Math.max(2.2, iw * 0.056);
        octx.beginPath();
        octx.moveTo(cx, cy);
        octx.quadraticCurveTo(
          cx + Math.cos(a + 0.65) * midR,
          cy + Math.sin(a + 0.65) * midR,
          cx + Math.cos(a) * outerR * 0.94,
          cy + Math.sin(a) * outerR * 0.94,
        );
        octx.stroke();

        octx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        octx.lineWidth = Math.max(1.3, iw * 0.028);
        octx.beginPath();
        octx.moveTo(cx - 0.6, cy - 0.8);
        octx.quadraticCurveTo(
          cx + Math.cos(a + 0.56) * (midR * 0.92) - 0.6,
          cy + Math.sin(a + 0.56) * (midR * 0.92) - 0.8,
          cx + Math.cos(a) * outerR * 0.82 - 0.5,
          cy + Math.sin(a) * outerR * 0.82 - 0.6,
        );
        octx.stroke();
      }

      // Central whipped peak + jewel sugar pearl (Tier 3 gets golden pearl & 4 pastel dragees)
      if (tier === 3) {
        const pearls: Array<[number, number, string]> = [
          [0.24, 0.24, '#fef08a'],
          [0.76, 0.24, '#bae6fd'],
          [0.24, 0.76, '#a7f3d0'],
          [0.76, 0.76, '#fef08a'],
        ];
        for (const [px, py, pCol] of pearls) {
          octx.fillStyle = pCol;
          octx.beginPath();
          octx.arc(ix + iw * px, iy + iw * py, Math.max(2, iw * 0.048), 0, Math.PI * 2);
          octx.fill();
          octx.strokeStyle = 'rgba(157, 23, 77, 0.58)';
          octx.lineWidth = 0.9;
          octx.stroke();
        }
        // Center royal gold sugar dragee
        const cg = octx.createRadialGradient(cx - 1.5, cy - 1.5, 0.5, cx, cy, iw * 0.11);
        cg.addColorStop(0, '#fffbeb');
        cg.addColorStop(0.55, '#fde047');
        cg.addColorStop(1, '#d97706');
        octx.fillStyle = cg;
        octx.beginPath();
        octx.arc(cx, cy, Math.max(3.5, iw * 0.095), 0, Math.PI * 2);
        octx.fill();
        octx.strokeStyle = '#92400e';
        octx.lineWidth = 1.1;
        octx.stroke();
      } else {
        // Tier 2 center glossy strawberry-cream pearl dollop
        const cg2 = octx.createRadialGradient(cx - 1.2, cy - 1.2, 0.4, cx, cy, iw * 0.09);
        cg2.addColorStop(0, '#ffffff');
        cg2.addColorStop(0.55, '#fbcfe8');
        cg2.addColorStop(1, '#db2777');
        octx.fillStyle = cg2;
        octx.beginPath();
        octx.arc(cx, cy, Math.max(3.2, iw * 0.082), 0, Math.PI * 2);
        octx.fill();
        octx.strokeStyle = '#9d174d';
        octx.lineWidth = 1.1;
        octx.stroke();
      }
    } else {
      // Tier 1: Softly chipped 1-layer blush-vanilla buttercream swirl with delicate corner bite & sugar-crumb polish
      octx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      octx.lineWidth = 1.5;
      drawRoundedRect(octx, ix + 2.4, iy + 2.4, iw - 4.8, iw - 4.8, Math.max(6, r - 2));
      octx.stroke();

      // Warm toasted wafer-biscuit corner peek where top frosting layer chipped away
      octx.fillStyle = '#f5d0a9';
      octx.beginPath();
      octx.moveTo(ix + iw * 0.66, iy + iw * 0.86);
      octx.quadraticCurveTo(ix + iw * 0.78, iy + iw * 0.72, ix + iw * 0.88, iy + iw * 0.68);
      octx.lineTo(ix + iw * 0.88, iy + iw * 0.84);
      octx.quadraticCurveTo(ix + iw * 0.88, iy + iw * 0.88, ix + iw * 0.83, iy + iw * 0.88);
      octx.closePath();
      octx.fill();
      octx.strokeStyle = 'rgba(154, 52, 18, 0.34)';
      octx.lineWidth = 1;
      octx.stroke();

      // Soft melted 4-flute single-tier buttercream swirl cushion (cohesive with Tier 2 & 3 rosettes)
      const padR = iw * 0.33;
      octx.fillStyle = 'rgba(157, 23, 77, 0.16)';
      octx.beginPath();
      octx.arc(cx + 0.5, cy + iw * 0.038, padR * 1.03, 0, Math.PI * 2);
      octx.fill();

      const remGrad = octx.createRadialGradient(cx - iw * 0.09, cy - iw * 0.1, iw * 0.03, cx, cy, padR);
      remGrad.addColorStop(0, '#ffffff');
      remGrad.addColorStop(0.58, '#fdf2f8');
      remGrad.addColorStop(1, '#f472b6');
      octx.fillStyle = remGrad;
      octx.beginPath();
      for (let k = 0; k < 4; k++) {
        const a0 = (Math.PI * 2 * k) / 4 - Math.PI / 4;
        const aMid = a0 + Math.PI / 4;
        const a1 = a0 + Math.PI / 2;
        const px0 = cx + Math.cos(a0) * padR * 0.9;
        const py0 = cy + Math.sin(a0) * padR * 0.9;
        const cpx = cx + Math.cos(aMid) * (padR * 1.1);
        const cpy = cy + Math.sin(aMid) * (padR * 1.1);
        const px1 = cx + Math.cos(a1) * padR * 0.9;
        const py1 = cy + Math.sin(a1) * padR * 0.9;
        if (k === 0) octx.moveTo(px0, py0);
        octx.quadraticCurveTo(cpx, cpy, px1, py1);
      }
      octx.closePath();
      octx.fill();
      octx.strokeStyle = 'rgba(190, 24, 93, 0.32)';
      octx.lineWidth = 1.15;
      octx.stroke();

      // Delicate creamy piped swirl ridges (4 soft curves)
      octx.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        const a = (Math.PI * 2 * k) / 4 - Math.PI / 4;
        octx.strokeStyle = 'rgba(190, 24, 93, 0.28)';
        octx.lineWidth = Math.max(1.7, iw * 0.042);
        octx.beginPath();
        octx.moveTo(cx, cy);
        octx.quadraticCurveTo(
          cx + Math.cos(a + 0.62) * (padR * 0.56),
          cy + Math.sin(a + 0.62) * (padR * 0.56),
          cx + Math.cos(a) * padR * 0.86,
          cy + Math.sin(a) * padR * 0.86,
        );
        octx.stroke();

        octx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        octx.lineWidth = Math.max(1.0, iw * 0.022);
        octx.beginPath();
        octx.moveTo(cx - 0.5, cy - 0.6);
        octx.quadraticCurveTo(
          cx + Math.cos(a + 0.54) * (padR * 0.52) - 0.5,
          cy + Math.sin(a + 0.54) * (padR * 0.52) - 0.6,
          cx + Math.cos(a) * padR * 0.74 - 0.4,
          cy + Math.sin(a) * padR * 0.74 - 0.5,
        );
        octx.stroke();
      }

      // Single delicate curved icing hairline crack along lower-right rim (natural fracture, not an X-slash)
      octx.lineJoin = 'round';
      octx.strokeStyle = 'rgba(157, 23, 77, 0.48)';
      octx.lineWidth = Math.max(1.5, iw * 0.03);
      octx.beginPath();
      octx.moveTo(ix + iw * 0.61, iy + iw * 0.82);
      octx.quadraticCurveTo(ix + iw * 0.68, iy + iw * 0.68, ix + iw * 0.82, iy + iw * 0.6);
      octx.stroke();
      octx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      octx.lineWidth = Math.max(0.9, iw * 0.018);
      octx.beginPath();
      octx.moveTo(ix + iw * 0.6, iy + iw * 0.8);
      octx.quadraticCurveTo(ix + iw * 0.67, iy + iw * 0.66, ix + iw * 0.81, iy + iw * 0.58);
      octx.stroke();

      // Tiny glossy blush center dollop + two crisp frosted sugar crumbs
      const cg1 = octx.createRadialGradient(cx - 0.8, cy - 0.8, 0.3, cx, cy, iw * 0.068);
      cg1.addColorStop(0, '#ffffff');
      cg1.addColorStop(0.65, '#fce7f3');
      cg1.addColorStop(1, '#f472b6');
      octx.fillStyle = cg1;
      octx.beginPath();
      octx.arc(cx, cy, Math.max(2.4, iw * 0.062), 0, Math.PI * 2);
      octx.fill();

      octx.fillStyle = '#fff1f2';
      octx.strokeStyle = 'rgba(157, 23, 77, 0.42)';
      octx.lineWidth = 0.8;
      octx.beginPath();
      octx.arc(ix + iw * 0.24, iy + iw * 0.74, Math.max(1.6, iw * 0.032), 0, Math.PI * 2);
      octx.fill();
      octx.stroke();
      octx.beginPath();
      octx.arc(ix + iw * 0.74, iy + iw * 0.32, Math.max(1.4, iw * 0.026), 0, Math.PI * 2);
      octx.fill();
      octx.stroke();
    }

    // Soft top specular buttercream sheen
    octx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    octx.beginPath();
    octx.ellipse(ix + iw * 0.34, iy + iw * 0.16, iw * 0.18, iw * 0.062, -0.22, 0, Math.PI * 2);
    octx.fill();
  });

  if (sprite) {
    ctx.drawImage(sprite, cellX, cellY, cellSize, cellSize);
  }

  const pad = Math.max(2, cellSize * 0.045);
  const ix = cellX + pad;
  const iy = cellY + pad;
  const iw = cellSize - pad * 2;
  const r = Math.max(8, iw * 0.24);
  const sheen = computeSolidConfectionSheen(time, cellX * 0.067 + cellY * 0.109, tier);

  ctx.save();
  if (tier >= 3) {
    ctx.strokeStyle = `rgba(250, 204, 21, ${sheen.crownPulse.toFixed(3)})`;
    ctx.lineWidth = 2.3;
    drawRoundedRect(ctx, ix + 1.5, iy + 1.5, iw - 3, iw - 3, Math.max(6, r - 1));
    ctx.stroke();
  }
  if (SHOW_LIGHT_STREAKS && sheen.sheenAlpha > 0.01) {
    ctx.save();
    drawRoundedRect(ctx, ix, iy, iw, iw, r);
    ctx.clip();
    const offset = -iw * 0.75 + sheen.sheenProgress * iw * 2.3;
    const sg = ctx.createLinearGradient(ix + offset - iw * 0.2, iy, ix + offset + iw * 0.2, iy + iw);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, `rgba(255,255,255,${sheen.sheenAlpha.toFixed(3)})`);
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(ix, iy, iw, iw);
    ctx.restore();
  }
  if (tier >= 2) {
    ctx.save();
    ctx.translate(ix + iw * 0.24, iy + iw * 0.2);
    ctx.globalAlpha = sheen.sparkleAlpha * 0.75;
    drawCachedFourPointStar(ctx, Math.max(2, cellSize * 0.052) * sheen.sparkleScale, tier === 3 ? '#fef08a' : '#ffffff');
    ctx.restore();
    drawFrostLayerBadge(
      ctx,
      ix,
      iy,
      iw,
      cellSize,
      tier,
      tier === 3 ? '#be185d' : '#db2777',
      tier === 3 ? '#fef08a' : '#fce7f3',
    );
  }
  ctx.restore();
}

function drawFrostLayerBadge(
  ctx: CanvasRenderingContext2D,
  ix: number,
  iy: number,
  iw: number,
  cellSize: number,
  layers: number,
  bgColor: string,
  ringColor: string,
): void {
  const badgeState = computeObstacleLayerBadgeState(layers, 3, 0, ix * 0.07 + iy * 0.11);
  if (!badgeState.showBadge) return;
  const br = Math.max(7.5, cellSize * 0.155);
  const bx = ix + iw - br - 1.5;
  const by = iy + iw - br - 1.5;

  ctx.save();
  // Grounded drop shadow so crest separates cleanly over light or dark frostings
  ctx.fillStyle = 'rgba(15, 23, 42, 0.44)';
  ctx.beginPath();
  ctx.arc(bx + 0.5, by + 1.4, br + 0.8, 0, Math.PI * 2);
  ctx.fill();

  // Jewel-cut bevelled enamel fill
  const grad = ctx.createRadialGradient(
    bx - br * 0.34,
    by - br * 0.36,
    br * 0.12,
    bx,
    by,
    br * 1.15,
  );
  grad.addColorStop(0, ringColor);
  grad.addColorStop(0.32, bgColor);
  grad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fill();

  // High-contrast outer bezel + bright inner facet ring
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.lineWidth = 2.1;
  ctx.stroke();
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(bx, by, Math.max(2, br - 0.9), 0, Math.PI * 2);
  ctx.stroke();

  // Glossy top studio specular crescent
  ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
  ctx.beginPath();
  ctx.ellipse(bx - br * 0.12, by - br * 0.42, br * 0.52, br * 0.24, -0.22, 0, Math.PI * 2);
  ctx.fill();

  // Crisp readable layer numeral with dark micro-outline
  const fontSize = Math.max(10, Math.round(cellSize * 0.215));
  ctx.font = `800 ${fontSize}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fillText(String(badgeState.badgeCount), bx + 0.6, by + 1.2);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(badgeState.badgeCount), bx, by + 0.4);
  ctx.restore();
}

/**
 * Compact faceted top-right armor crest for multi-layer underlays (2-HP Ice, Wafer, Custard,
 * Fondue, Sorbet) tucked cleanly outside the candy center so HP is unmistakable at a glance.
 */
function drawUnderlayLayerCrest(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  obstacle: CellObstacle,
  time: number,
  seed: number,
): void {
  let maxLayer = 0;
  let accentBg = '#0284c7';
  let accentRing = '#e0f2fe';

  if (obstacle.ice >= 2 && obstacle.ice > maxLayer) {
    maxLayer = obstacle.ice;
    accentBg = '#0284c7';
    accentRing = '#e0f2fe';
  }

  const state = computeObstacleLayerBadgeState(maxLayer, 2, time, seed);
  if (!state.showBadge) return;

  const r = Math.max(6.2, w * 0.135);
  const cx = x + w - r - 1.5;
  const cy = y + r + 1.5;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(state.pulseScale, state.pulseScale);

  // Crisp faceted diamond armor crest
  const drawDiamond = (rad: number) => {
    ctx.beginPath();
    ctx.moveTo(0, -rad);
    ctx.lineTo(rad * 0.96, 0);
    ctx.lineTo(0, rad);
    ctx.lineTo(-rad * 0.96, 0);
    ctx.closePath();
  };

  ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.save();
  ctx.translate(0.5, 1.3);
  drawDiamond(r + 0.8);
  ctx.fill();
  ctx.restore();

  const grad = ctx.createLinearGradient(-r, -r, r, r);
  grad.addColorStop(0, accentRing);
  grad.addColorStop(0.38, accentBg);
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  drawDiamond(r);
  ctx.fill();

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = accentRing;
  ctx.lineWidth = 1.1;
  drawDiamond(Math.max(2, r - 1));
  ctx.stroke();

  if (state.shimmerAlpha > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = state.shimmerAlpha * 0.65;
    ctx.fillStyle = '#ffffff';
    drawDiamond(r * 0.66);
    ctx.fill();
    ctx.restore();
  }

  const fontSize = Math.max(8.5, Math.round(w * 0.175));
  ctx.font = `800 ${fontSize}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.fillText(String(state.badgeCount), 0.5, 0.9);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(state.badgeCount), 0, 0.3);
  ctx.restore();
}

/**
 * Renders crisp specular impact wash and radiating crystalline fracture crack lines
 * across a freshly struck obstacle tile.
 */
function drawObstacleHitImpactOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  hit: ActiveObstacleHit,
  impact: ObstacleHitImpactState,
): void {
  const cx = x + w * 0.5;
  const cy = y + w * 0.5;
  const obsMeta = OBSTACLE_META[hit.obstacle];
  if (hit.remainingLayers === 0) return;

  ctx.save();
  // 1. Specular strike flash clipped cleanly to the tile silhouette
  if (impact.flashAlpha > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = impact.flashAlpha * 0.34;
    drawRoundedRect(ctx, x, y, w, w, Math.max(6, w * 0.18));
    const fg = ctx.createRadialGradient(cx, cy, w * 0.05, cx, cy, w * 0.62);
    fg.addColorStop(0, '#ffffff');
    fg.addColorStop(0.55, obsMeta.lightColor);
    fg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = fg;
    ctx.fill();
    ctx.restore();
  }

  // 2. Radiating jagged crystalline fracture web
  if (impact.crackAlpha > 0.02 && computeObstaclePracticalProfile(hit.obstacle).emitHardShards) {
    const lines = generateObstacleFractureLines(hit.seed, 4);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Deep crack shadow groove so fracture reads sharply on bright white/pastel frosting
    ctx.globalAlpha = impact.crackAlpha * 0.72;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = Math.max(2.0, w * 0.048);
    ctx.beginPath();
    for (const seg of lines) {
      ctx.moveTo(cx + seg.x1 * w, cy + seg.y1 * w);
      ctx.lineTo(cx + seg.mx * w, cy + seg.my * w);
      ctx.lineTo(cx + seg.x2 * w, cy + seg.y2 * w);
    }
    ctx.stroke();

    // Luminous crystalline inner crack gleam
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = impact.crackAlpha * 0.94;
    ctx.strokeStyle = obsMeta.lightColor;
    ctx.lineWidth = Math.max(1.2, w * 0.026);
    ctx.beginPath();
    for (const seg of lines) {
      ctx.moveTo(cx + seg.x1 * w, cy + seg.y1 * w);
      ctx.lineTo(cx + seg.mx * w, cy + seg.my * w);
      ctx.lineTo(cx + seg.x2 * w, cy + seg.y2 * w);
    }
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Tactile corner reticle brackets & rim highlight when aiming an armed booster at an obstacle tile.
 */
function drawObstacleTargetBrackets(
  ctx: CanvasRenderingContext2D,
  cellX: number,
  cellY: number,
  cellSize: number,
  time: number,
  isArmedBooster: boolean,
): void {
  const target = computeObstacleHoverTargetState(time, isArmedBooster);
  const inset = cellSize * target.bracketInsetRatio;
  const x0 = cellX + inset;
  const y0 = cellY + inset;
  const x1 = cellX + cellSize - inset;
  const y1 = cellY + cellSize - inset;
  const arm = Math.max(7, cellSize * 0.22);

  ctx.save();
  // Soft inner danger/target rim
  ctx.globalAlpha = target.rimAlpha * 0.36;
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x0, y0, x1 - x0, y1 - y0, 8);
  ctx.stroke();

  // Crisp 4-corner reticle brackets with high-contrast backing
  const strokeBrackets = (color: string, width: number, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Top-left
    ctx.moveTo(x0, y0 + arm);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x0 + arm, y0);
    // Top-right
    ctx.moveTo(x1 - arm, y0);
    ctx.lineTo(x1, y0);
    ctx.lineTo(x1, y0 + arm);
    // Bottom-right
    ctx.moveTo(x1, y1 - arm);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1 - arm, y1);
    // Bottom-left
    ctx.moveTo(x0 + arm, y1);
    ctx.lineTo(x0, y1);
    ctx.lineTo(x0, y1 - arm);
    ctx.stroke();
  };

  strokeBrackets('rgba(15, 23, 42, 0.72)', 4.2, target.rimAlpha * 0.85);
  strokeBrackets('#fb7185', 2.4, target.rimAlpha);
  ctx.restore();
}

function drawSolidFrostBlocker(
  ctx: CanvasRenderingContext2D,
  obstacle: ObstacleType,
  cellX: number,
  cellY: number,
  cellSize: number,
  layers: number,
  time: number,
): void {
  const ocx = cellX + cellSize * 0.5;
  const ocy = cellY + cellSize * 0.5;
  ctx.save();
  ctx.translate(ocx, ocy);
  ctx.scale(OBSTACLE_SCALE, OBSTACLE_SCALE);
  ctx.translate(-ocx, -ocy);
  try {
  if (obstacle === 'icing') {
    drawSolidIcingBlock(ctx, cellX, cellY, cellSize, layers, time);
    return;
  }

  const pad = Math.max(2, cellSize * 0.045);
  const ix = cellX + pad;
  const iy = cellY + pad;
  const iw = cellSize - pad * 2;
  const radius = Math.max(7, iw * 0.2);
  const tier = obstacle === 'meringue' ? (layers >= 3 ? 3 : layers === 2 ? 2 : 1) : layers >= 2 ? 2 : 1;
  const sheen = computeSolidConfectionSheen(time, cellX * 0.073 + cellY * 0.101, tier);




  if (obstacle === 'nougat') {
    // 4. Artisanal Berry-Lavender Torrone Nougat Brick studded with ruby cranberries, emerald pistachios & almonds
    const sprite = getCachedObstacleSprite(`nougat-torrone-v4:${tier}`, cellSize, (octx, sw) => {
      const sp = Math.max(2, sw * 0.045);
      const sx = sp;
      const sy = sp;
      const side = sw - sp * 2;
      const scx = sw * 0.5;
      const scy = sw * 0.5;
      const r = Math.max(8, side * 0.2);

      // Grounded plum shadow
      octx.fillStyle = 'rgba(59, 7, 100, 0.32)';
      drawRoundedRect(octx, sx + 1, sy + 2.8, side, side, r);
      octx.fill();

      // Rich berry-plum outer nougat wrapper crust
      const ng = octx.createLinearGradient(sx, sy, sx, sy + side);
      if (tier >= 2) {
        ng.addColorStop(0, '#f3e8ff');
        ng.addColorStop(0.24, '#c084fc');
        ng.addColorStop(0.76, '#9333ea');
        ng.addColorStop(1, '#581c87');
      } else {
        ng.addColorStop(0, '#faf5ff');
        ng.addColorStop(0.35, '#d8b4fe');
        ng.addColorStop(0.8, '#a855f7');
        ng.addColorStop(1, '#6b21a8');
      }
      octx.fillStyle = ng;
      drawRoundedRect(octx, sx, sy, side, side, r);
      octx.fill();

      octx.save();
      drawRoundedRect(octx, sx, sy, side, side, r);
      octx.clip();

      // Creamy whipped honey-lavender almond Torrone interior slab
      const slabPadX = side * 0.085;
      const slabPadY = side * 0.155;
      const slabGrad = octx.createLinearGradient(sx, sy + slabPadY, sx, sy + side - slabPadY);
      slabGrad.addColorStop(0, '#fff7ed');
      slabGrad.addColorStop(0.48, '#f3e8ff');
      slabGrad.addColorStop(1, '#d8b4fe');
      octx.fillStyle = slabGrad;
      drawRoundedRect(
        octx,
        sx + slabPadX,
        sy + slabPadY,
        side - slabPadX * 2,
        side - slabPadY * 2,
        Math.max(5, r * 0.55),
      );
      octx.fill();

      // Subtle diagonal artisanal nougat-cut grain lines inside slab
      octx.strokeStyle = 'rgba(126, 34, 206, 0.11)';
      octx.lineWidth = 1.2;
      octx.beginPath();
      octx.moveTo(sx + slabPadX + side * 0.12, sy + slabPadY + 2);
      octx.lineTo(sx + slabPadX + 2, sy + slabPadY + side * 0.24);
      octx.moveTo(sx + side - slabPadX - 2, sy + side - slabPadY - side * 0.24);
      octx.lineTo(sx + side - slabPadX - side * 0.16, sy + side - slabPadY - 2);
      octx.stroke();

      // Crisp wafer-paper rim around Torrone bar
      octx.strokeStyle = 'rgba(126, 34, 206, 0.46)';
      octx.lineWidth = 1.4;
      drawRoundedRect(
        octx,
        sx + slabPadX,
        sy + slabPadY,
        side - slabPadX * 2,
        side - slabPadY * 2,
        Math.max(5, r * 0.55),
      );
      octx.stroke();

      // Shaped artisanal inclusions: ruby cranberries, emerald pistachio halves, toasted golden almonds
      const drawNut = (
        nx: number,
        ny: number,
        rx: number,
        ry: number,
        rot: number,
        fillTop: string,
        fillBot: string,
        rim: string,
      ) => {
        const px = sx + side * nx;
        const py = sy + side * ny;
        octx.save();
        octx.translate(px, py);
        octx.rotate(rot);
        // Embedded pocket shadow
        octx.fillStyle = 'rgba(88, 28, 135, 0.3)';
        octx.beginPath();
        octx.ellipse(0.7, 1.25, rx + 0.85, ry + 0.85, 0, 0, Math.PI * 2);
        octx.fill();

        const ig = octx.createLinearGradient(-rx, -ry, rx, ry);
        ig.addColorStop(0, fillTop);
        ig.addColorStop(1, fillBot);
        octx.fillStyle = ig;
        octx.beginPath();
        octx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        octx.fill();
        octx.strokeStyle = rim;
        octx.lineWidth = 1.05;
        octx.stroke();

        // Tiny glossy fruit/nut specular
        octx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        octx.beginPath();
        octx.ellipse(-rx * 0.32, -ry * 0.32, rx * 0.32, ry * 0.26, 0, 0, Math.PI * 2);
        octx.fill();
        octx.restore();
      };

      const unit = side * 0.098;
      // Ruby dried cranberries
      drawNut(0.3, 0.34, unit * 0.92, unit * 0.76, -0.3, '#fb7185', '#be123c', '#881337');
      drawNut(0.69, 0.64, unit * 0.88, unit * 0.74, 0.4, '#fb7185', '#be123c', '#881337');
      // Emerald pistachio halves
      drawNut(0.67, 0.35, unit * 1.05, unit * 0.62, 0.55, '#86efac', '#15803d', '#14532d');
      drawNut(0.32, 0.66, unit * 1.0, unit * 0.58, -0.5, '#86efac', '#15803d', '#14532d');
      // Golden roasted almond sliver in center
      drawNut(0.5, 0.5, unit * 1.1, unit * 0.64, -0.2, '#fde68a', '#b45309', '#78350f');

      // Glossy top-edge lavender sugar glaze highlight
      octx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      drawRoundedRect(octx, sx + side * 0.16, sy + side * 0.05, side * 0.68, side * 0.075, 3);
      octx.fill();

      // 1 HP crumbly diagonal Torrone split fracture
      if (tier === 1) {
        octx.strokeStyle = 'rgba(88, 28, 135, 0.82)';
        octx.lineWidth = 2.1;
        octx.lineCap = 'round';
        octx.lineJoin = 'round';
        octx.beginPath();
        octx.moveTo(sx + side * 0.18, sy + side * 0.78);
        octx.lineTo(scx - side * 0.04, scy + side * 0.04);
        octx.lineTo(scx + side * 0.08, scy - side * 0.06);
        octx.lineTo(sx + side * 0.82, sy + side * 0.22);
        octx.stroke();

        octx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        octx.lineWidth = 1.0;
        octx.beginPath();
        octx.moveTo(sx + side * 0.19, sy + side * 0.77);
        octx.lineTo(scx - side * 0.03, scy + side * 0.03);
        octx.lineTo(sx + side * 0.83, sy + side * 0.21);
        octx.stroke();
      }
      octx.restore();

      // Deep royal-plum border
      octx.strokeStyle = '#581c87';
      octx.lineWidth = 2.2;
      drawRoundedRect(octx, sx, sy, side, side, r);
      octx.stroke();
    });
    if (sprite) ctx.drawImage(sprite, cellX, cellY, cellSize, cellSize);

    ctx.save();
    ctx.translate(ix + iw * 0.26, iy + iw * 0.22);
    ctx.globalAlpha = sheen.sparkleAlpha * 0.66;
    drawCachedFourPointStar(ctx, Math.max(1.9, cellSize * 0.048) * sheen.sparkleScale, '#faf5ff');
    ctx.restore();
    drawFrostLayerBadge(ctx, ix, iy, iw, cellSize, layers, '#7e22ce', '#f3e8ff');
    return;
  }

  if (obstacle === 'meringue') {
    // 5. Royal Emerald-Mint Fluted Meringue Rosette Crown (3 HP -> 2 HP -> 1 HP sculpted meringue tiers)
    const sprite = getCachedObstacleSprite(`meringue-rosette-v3:${tier}`, cellSize, (octx, sw) => {
      const sp = Math.max(2, sw * 0.045);
      const sx = sp;
      const sy = sp;
      const side = sw - sp * 2;
      const scx = sw * 0.5;
      const scy = sw * 0.5;
      const r = Math.max(8, side * 0.22);

      // Grounded botanical shadow
      octx.fillStyle = 'rgba(6, 78, 59, 0.32)';
      drawRoundedRect(octx, sx + 1, sy + 2.8, side, side, r);
      octx.fill();

      // Botanical emerald-mint cushion base
      const mg = octx.createRadialGradient(
        sx + side * 0.36,
        sy + side * 0.3,
        side * 0.06,
        scx,
        scy,
        side * 0.74,
      );
      if (tier === 3) {
        mg.addColorStop(0, '#ecfdf5');
        mg.addColorStop(0.44, '#34d399');
        mg.addColorStop(0.82, '#059669');
        mg.addColorStop(1, '#064e3b');
      } else if (tier === 2) {
        mg.addColorStop(0, '#f0fdf4');
        mg.addColorStop(0.5, '#6ee7b7');
        mg.addColorStop(0.84, '#10b981');
        mg.addColorStop(1, '#047857');
      } else {
        mg.addColorStop(0, '#ffffff');
        mg.addColorStop(0.56, '#a7f3d0');
        mg.addColorStop(0.86, '#34d399');
        mg.addColorStop(1, '#059669');
      }
      octx.fillStyle = mg;
      drawRoundedRect(octx, sx, sy, side, side, r);
      octx.fill();
      octx.strokeStyle = tier === 3 ? '#064e3b' : '#047857';
      octx.lineWidth = 2.2;
      octx.stroke();

      // Sculpted star-tip piped meringue rosette dome (8 flutes on Tier 3, 6 flutes on Tier 2, cracked shell on Tier 1)
      if (tier >= 2) {
        const flutes = tier === 3 ? 8 : 6;
        const outerR = side * (tier === 3 ? 0.39 : 0.34);
        const innerR = side * (tier === 3 ? 0.25 : 0.21);

        // Soft meringue dome drop shadow
        octx.fillStyle = 'rgba(6, 78, 59, 0.28)';
        octx.beginPath();
        octx.arc(scx, scy + side * 0.04, outerR * 1.03, 0, Math.PI * 2);
        octx.fill();

        // Scalloped star-tip piped meringue silhouette
        const domeGrad = octx.createRadialGradient(
          scx - side * 0.1,
          scy - side * 0.12,
          side * 0.03,
          scx,
          scy,
          outerR,
        );
        domeGrad.addColorStop(0, '#ffffff');
        domeGrad.addColorStop(0.58, '#d1fae5');
        domeGrad.addColorStop(1, '#34d399');
        octx.fillStyle = domeGrad;
        octx.beginPath();
        for (let k = 0; k < flutes; k++) {
          const a0 = (Math.PI * 2 * k) / flutes - Math.PI / 2;
          const aMid = a0 + Math.PI / flutes;
          const a1 = a0 + (Math.PI * 2) / flutes;
          const x0 = scx + Math.cos(a0) * outerR;
          const y0 = scy + Math.sin(a0) * outerR;
          const cx0 = scx + Math.cos(aMid) * (outerR * 0.78);
          const cy0 = scy + Math.sin(aMid) * (outerR * 0.78);
          const x1 = scx + Math.cos(a1) * outerR;
          const y1 = scy + Math.sin(a1) * outerR;
          if (k === 0) octx.moveTo(x0, y0);
          octx.quadraticCurveTo(cx0, cy0, x1, y1);
        }
        octx.closePath();
        octx.fill();

        // Crisp fluted piping valleys & crisp toasted-sugar white ridges
        octx.lineCap = 'round';
        for (let k = 0; k < flutes; k++) {
          const a = (Math.PI * 2 * k) / flutes - Math.PI / 2;
          octx.strokeStyle = 'rgba(4, 120, 87, 0.34)';
          octx.lineWidth = Math.max(1.8, side * 0.044);
          octx.beginPath();
          octx.moveTo(scx, scy);
          octx.quadraticCurveTo(
            scx + Math.cos(a + 0.5) * innerR,
            scy + Math.sin(a + 0.5) * innerR,
            scx + Math.cos(a) * outerR * 0.94,
            scy + Math.sin(a) * outerR * 0.94,
          );
          octx.stroke();

          octx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
          octx.lineWidth = Math.max(1.1, side * 0.025);
          octx.beginPath();
          octx.moveTo(scx - 0.5, scy - 0.7);
          octx.quadraticCurveTo(
            scx + Math.cos(a + 0.42) * innerR * 0.9 - 0.5,
            scy + Math.sin(a + 0.42) * innerR * 0.9 - 0.7,
            scx + Math.cos(a) * outerR * 0.84 - 0.4,
            scy + Math.sin(a) * outerR * 0.84 - 0.5,
          );
          octx.stroke();
        }

        // Crown centerpiece finial (Tier 3 royal gold-mint pearl, Tier 2 crisp snowy peak)
        if (tier === 3) {
          const finGrad = octx.createRadialGradient(scx - 1.5, scy - 1.5, 0.5, scx, scy, side * 0.12);
          finGrad.addColorStop(0, '#fffbeb');
          finGrad.addColorStop(0.55, '#fde047');
          finGrad.addColorStop(1, '#b45309');
          octx.fillStyle = finGrad;
          octx.beginPath();
          octx.arc(scx, scy, Math.max(3.6, side * 0.1), 0, Math.PI * 2);
          octx.fill();
          octx.strokeStyle = '#064e3b';
          octx.lineWidth = 1.2;
          octx.stroke();
        } else {
          octx.fillStyle = '#ecfdf5';
          octx.beginPath();
          octx.arc(scx, scy, Math.max(3, side * 0.075), 0, Math.PI * 2);
          octx.fill();
          octx.strokeStyle = '#047857';
          octx.lineWidth = 1.1;
          octx.stroke();
        }
      } else {
        // Tier 1: fragile baked mint-meringue crust with crisp snap cracks
        octx.strokeStyle = 'rgba(236, 253, 245, 0.78)';
        octx.lineWidth = 1.5;
        octx.beginPath();
        octx.arc(scx, scy, side * 0.25, 0.4, Math.PI * 1.75);
        octx.stroke();

        octx.lineCap = 'round';
        octx.lineJoin = 'round';
        octx.strokeStyle = 'rgba(6, 78, 59, 0.8)';
        octx.lineWidth = 2.0;
        octx.beginPath();
        octx.moveTo(sx + side * 0.2, sy + side * 0.24);
        octx.lineTo(scx - side * 0.02, scy + side * 0.04);
        octx.lineTo(sx + side * 0.78, sy + side * 0.74);
        octx.moveTo(scx - side * 0.02, scy + side * 0.04);
        octx.lineTo(sx + side * 0.3, sy + side * 0.8);
        octx.stroke();

        octx.strokeStyle = 'rgba(236, 253, 245, 0.94)';
        octx.lineWidth = 1.0;
        octx.beginPath();
        octx.moveTo(sx + side * 0.21, sy + side * 0.23);
        octx.lineTo(scx - side * 0.01, scy + side * 0.03);
        octx.lineTo(sx + side * 0.79, sy + side * 0.73);
        octx.stroke();
      }
    });
    if (sprite) ctx.drawImage(sprite, cellX, cellY, cellSize, cellSize);

    ctx.save();
    if (tier >= 3) {
      ctx.strokeStyle = `rgba(250, 204, 21, ${sheen.crownPulse.toFixed(3)})`;
      ctx.lineWidth = 2.3;
      drawRoundedRect(ctx, ix + 1.5, iy + 1.5, iw - 3, iw - 3, Math.max(6, radius * 0.92));
      ctx.stroke();
    }
    if (SHOW_LIGHT_STREAKS && sheen.sheenAlpha > 0.01) {
      ctx.save();
      drawRoundedRect(ctx, ix, iy, iw, iw, radius);
      ctx.clip();
      const offset = -iw * 0.75 + sheen.sheenProgress * iw * 2.3;
      const sg = ctx.createLinearGradient(ix + offset - iw * 0.2, iy, ix + offset + iw * 0.2, iy + iw);
      sg.addColorStop(0, 'rgba(236,253,245,0)');
      sg.addColorStop(0.5, `rgba(255,255,255,${sheen.sheenAlpha.toFixed(3)})`);
      sg.addColorStop(1, 'rgba(236,253,245,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(ix, iy, iw, iw);
      ctx.restore();
    }
    if (tier >= 2) {
      ctx.translate(ix + iw * 0.24, iy + iw * 0.22);
      ctx.globalAlpha = sheen.sparkleAlpha * 0.8;
      drawCachedFourPointStar(ctx, Math.max(2, cellSize * 0.052) * sheen.sparkleScale, tier === 3 ? '#fef08a' : '#ecfdf5');
    }
    ctx.restore();
    drawFrostLayerBadge(ctx, ix, iy, iw, cellSize, layers, '#047857', '#fef08a');
    return;
  }


  if (obstacle === 'truffle') {
    // 7. Royal Gold-Leaf Espresso Truffle (fluted bronze patisserie cup + velvet cocoa dome + 24k gold ribbons)
    const sprite = getCachedObstacleSprite(`truffle-gold-v1:${tier}`, cellSize, (octx, sw) => {
      const sp = Math.max(2, sw * 0.045);
      const side = sw - sp * 2;
      const scx = sw * 0.5;
      const scy = sw * 0.5;
      const cupR = side * 0.47;
      const domeR = side * 0.39;

      // Grounded espresso shadow
      octx.fillStyle = 'rgba(20, 6, 1, 0.36)';
      octx.beginPath();
      octx.arc(scx + 1, scy + 2.6, cupR, 0, Math.PI * 2);
      octx.fill();

      // Crimped 16-flute metallic gold-bronze patisserie paper cup
      const cupGrad = octx.createRadialGradient(scx - side * 0.14, scy - side * 0.16, side * 0.1, scx, scy, cupR);
      cupGrad.addColorStop(0, '#fde047');
      cupGrad.addColorStop(0.62, '#b45309');
      cupGrad.addColorStop(1, '#451a03');
      octx.fillStyle = cupGrad;
      octx.beginPath();
      const flutes = 16;
      for (let i = 0; i <= flutes * 2; i++) {
        const ang = (Math.PI * 2 * i) / (flutes * 2);
        const rad = i % 2 === 0 ? cupR : cupR * 0.9;
        const px = scx + Math.cos(ang) * rad;
        const py = scy + Math.sin(ang) * rad;
        if (i === 0) octx.moveTo(px, py);
        else octx.lineTo(px, py);
      }
      octx.closePath();
      octx.fill();
      octx.strokeStyle = '#290d02';
      octx.lineWidth = 1.8;
      octx.stroke();

      // Velvety dark-espresso ganache truffle sphere
      const domeGrad = octx.createRadialGradient(
        scx - domeR * 0.3,
        scy - domeR * 0.32,
        domeR * 0.06,
        scx,
        scy,
        domeR * 1.05,
      );
      domeGrad.addColorStop(0, '#92400e');
      domeGrad.addColorStop(0.32, '#5c210a');
      domeGrad.addColorStop(0.72, '#3b1204');
      domeGrad.addColorStop(1, '#1a0701');
      octx.fillStyle = domeGrad;
      octx.beginPath();
      octx.arc(scx, scy, domeR, 0, Math.PI * 2);
      octx.fill();

      octx.save();
      octx.beginPath();
      octx.arc(scx, scy, domeR, 0, Math.PI * 2);
      octx.clip();

      if (tier >= 2) {
        // 3 sweeping diagonal 24k gold-leaf confectionery ganache drizzle ribbons
        const goldGrad = octx.createLinearGradient(scx - domeR, scy - domeR, scx + domeR, scy + domeR);
        goldGrad.addColorStop(0, '#fef9c3');
        goldGrad.addColorStop(0.48, '#facc15');
        goldGrad.addColorStop(1, '#b45309');
        octx.strokeStyle = goldGrad;
        octx.lineWidth = Math.max(2.6, side * 0.062);
        octx.lineCap = 'round';
        for (const offset of [-0.46, 0, 0.46]) {
          octx.beginPath();
          octx.moveTo(scx - domeR * 0.95, scy + domeR * (offset - 0.38));
          octx.quadraticCurveTo(
            scx,
            scy + domeR * (offset + 0.14),
            scx + domeR * 0.95,
            scy + domeR * (offset + 0.38),
          );
          octx.stroke();
        }

        // Gleaming edible 24k gold-flake crown medallion at center
        octx.fillStyle = '#fef08a';
        octx.beginPath();
        octx.moveTo(scx, scy - domeR * 0.28);
        octx.lineTo(scx + domeR * 0.2, scy - domeR * 0.04);
        octx.lineTo(scx + domeR * 0.06, scy + domeR * 0.24);
        octx.lineTo(scx - domeR * 0.18, scy + domeR * 0.08);
        octx.closePath();
        octx.fill();
        octx.strokeStyle = '#92400e';
        octx.lineWidth = 1;
        octx.stroke();
      } else {
        // 1 HP cracked cocoa dome revealing glowing molten amber hazelnut-praline heart
        octx.fillStyle = '#f59e0b';
        octx.beginPath();
        octx.moveTo(scx - domeR * 0.62, scy + domeR * 0.22);
        octx.lineTo(scx - domeR * 0.14, scy - domeR * 0.12);
        octx.lineTo(scx + domeR * 0.22, scy - domeR * 0.48);
        octx.lineTo(scx + domeR * 0.56, scy - domeR * 0.18);
        octx.lineTo(scx + domeR * 0.16, scy + domeR * 0.14);
        octx.lineTo(scx - domeR * 0.28, scy + domeR * 0.44);
        octx.closePath();
        octx.fill();

        octx.strokeStyle = '#fef08a';
        octx.lineWidth = 1.6;
        octx.lineJoin = 'round';
        octx.beginPath();
        octx.moveTo(scx - domeR * 0.62, scy + domeR * 0.22);
        octx.lineTo(scx - domeR * 0.14, scy - domeR * 0.12);
        octx.lineTo(scx + domeR * 0.56, scy - domeR * 0.18);
        octx.stroke();
      }

      // Warm cocoa top-left specular crescent
      octx.fillStyle = 'rgba(255, 247, 237, 0.34)';
      octx.beginPath();
      octx.ellipse(scx - domeR * 0.32, scy - domeR * 0.36, domeR * 0.34, domeR * 0.15, -0.5, 0, Math.PI * 2);
      octx.fill();
      octx.restore();

      // Deep espresso dome rim
      octx.strokeStyle = '#140601';
      octx.lineWidth = 2.0;
      octx.beginPath();
      octx.arc(scx, scy, domeR, 0, Math.PI * 2);
      octx.stroke();
    });
    if (sprite) ctx.drawImage(sprite, cellX, cellY, cellSize, cellSize);

    ctx.save();
    ctx.translate(ix + iw * 0.3, iy + iw * 0.24);
    ctx.globalAlpha = sheen.sparkleAlpha * 0.85;
    drawCachedFourPointStar(ctx, Math.max(2.1, cellSize * 0.055) * sheen.sparkleScale, '#fef08a');
    ctx.restore();
    drawFrostLayerBadge(ctx, ix, iy, iw, cellSize, layers, '#78350f', '#fef08a');
    return;
  }

  if (obstacle === 'peppermint') {
    // 8. Royal Spun Crimson-Ivory Starlight Peppermint Pinwheel Disk (3 HP -> 2 HP -> 1 HP)
    const sprite = getCachedObstacleSprite(`peppermint-swirl-v1:${tier}`, cellSize, (octx, sw) => {
      const sp = Math.max(2, sw * 0.042);
      const side = sw - sp * 2;
      const scx = sw * 0.5;
      const scy = sw * 0.5;
      const outerR = side * 0.47;
      const diskR = side * 0.415;

      // Grounded ruby shadow
      octx.fillStyle = 'rgba(127, 29, 29, 0.32)';
      octx.beginPath();
      octx.arc(scx + 1, scy + 2.6, outerR, 0, Math.PI * 2);
      octx.fill();

      // Outer spun-sugar crystal glass collar (full radiant rim at 3 HP, thinner frosted rim on 2/1 HP)
      const rimGrad = octx.createRadialGradient(scx - outerR * 0.25, scy - outerR * 0.25, outerR * 0.2, scx, scy, outerR);
      if (tier === 3) {
        rimGrad.addColorStop(0, '#ffffff');
        rimGrad.addColorStop(0.75, '#fecaca');
        rimGrad.addColorStop(1, '#dc2626');
      } else {
        rimGrad.addColorStop(0, '#fff5f5');
        rimGrad.addColorStop(0.8, '#fca5a5');
        rimGrad.addColorStop(1, '#b91c1c');
      }
      octx.fillStyle = rimGrad;
      octx.beginPath();
      octx.arc(scx, scy, outerR, 0, Math.PI * 2);
      octx.fill();
      octx.strokeStyle = '#7f1d1d';
      octx.lineWidth = 2.0;
      octx.stroke();

      // Crisp ivory-white spun peppermint base disc
      octx.fillStyle = '#ffffff';
      octx.beginPath();
      octx.arc(scx, scy, diskR, 0, Math.PI * 2);
      octx.fill();

      // Clipped 6-blade curved crimson-ruby pinwheel stripes
      octx.save();
      octx.beginPath();
      octx.arc(scx, scy, diskR, 0, Math.PI * 2);
      octx.clip();

      const blades = 6;
      const bladeGrad = octx.createRadialGradient(scx, scy, diskR * 0.08, scx, scy, diskR);
      bladeGrad.addColorStop(0, '#ef4444');
      bladeGrad.addColorStop(0.65, '#dc2626');
      bladeGrad.addColorStop(1, '#991b1b');
      octx.fillStyle = bladeGrad;
      for (let b = 0; b < blades; b++) {
        const a0 = (Math.PI * 2 * b) / blades;
        const a1 = a0 + Math.PI / blades;
        const cpA0 = a0 + 0.42;
        const cpA1 = a1 + 0.42;
        octx.beginPath();
        octx.moveTo(scx, scy);
        octx.quadraticCurveTo(
          scx + Math.cos(cpA0) * diskR * 0.62,
          scy + Math.sin(cpA0) * diskR * 0.62,
          scx + Math.cos(a0) * diskR * 1.06,
          scy + Math.sin(a0) * diskR * 1.06,
        );
        octx.arc(scx, scy, diskR * 1.06, a0, a1);
        octx.quadraticCurveTo(
          scx + Math.cos(cpA1) * diskR * 0.62,
          scy + Math.sin(cpA1) * diskR * 0.62,
          scx,
          scy,
        );
        octx.closePath();
        octx.fill();
      }

      // Glossy 3D hard-candy glass dome shading + upper specular window
      const domeShade = octx.createRadialGradient(scx - diskR * 0.28, scy - diskR * 0.3, diskR * 0.05, scx, scy, diskR);
      domeShade.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
      domeShade.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
      domeShade.addColorStop(1, 'rgba(127, 29, 29, 0.28)');
      octx.fillStyle = domeShade;
      octx.fillRect(scx - diskR, scy - diskR, diskR * 2, diskR * 2);

      // Center spun-sugar ruby-white gem button
      octx.fillStyle = '#fff5f5';
      octx.beginPath();
      octx.arc(scx, scy, Math.max(3.4, diskR * 0.2), 0, Math.PI * 2);
      octx.fill();
      octx.strokeStyle = '#b91c1c';
      octx.lineWidth = 1.4;
      octx.stroke();

      // Bright hard-candy studio crescent highlight
      octx.fillStyle = 'rgba(255, 255, 255, 0.86)';
      octx.beginPath();
      octx.ellipse(scx - diskR * 0.26, scy - diskR * 0.38, diskR * 0.34, diskR * 0.13, -0.45, 0, Math.PI * 2);
      octx.fill();

      // Tier 2 hairline candy crack / Tier 1 dramatic cleaved split
      if (tier <= 2) {
        octx.strokeStyle = 'rgba(127, 29, 29, 0.86)';
        octx.lineWidth = tier === 1 ? 2.4 : 1.7;
        octx.lineCap = 'round';
        octx.lineJoin = 'round';
        octx.beginPath();
        octx.moveTo(scx - diskR * 0.72, scy - diskR * 0.46);
        octx.lineTo(scx - diskR * 0.06, scy + diskR * 0.04);
        octx.lineTo(scx + diskR * 0.74, scy + diskR * 0.5);
        if (tier === 1) {
          octx.moveTo(scx - diskR * 0.06, scy + diskR * 0.04);
          octx.lineTo(scx - diskR * 0.38, scy + diskR * 0.76);
          octx.moveTo(scx + diskR * 0.14, scy - diskR * 0.06);
          octx.lineTo(scx + diskR * 0.62, scy - diskR * 0.58);
        }
        octx.stroke();

        octx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
        octx.lineWidth = 1.1;
        octx.beginPath();
        octx.moveTo(scx - diskR * 0.7, scy - diskR * 0.48);
        octx.lineTo(scx - diskR * 0.04, scy + diskR * 0.02);
        octx.lineTo(scx + diskR * 0.75, scy + diskR * 0.48);
        octx.stroke();
      }
      octx.restore();

      // Inner crystal-candy bevel ring
      octx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
      octx.lineWidth = 1.4;
      octx.beginPath();
      octx.arc(scx, scy, diskR, 0, Math.PI * 2);
      octx.stroke();
    });
    if (sprite) ctx.drawImage(sprite, cellX, cellY, cellSize, cellSize);

    ctx.save();
    if (tier >= 3) {
      ctx.strokeStyle = `rgba(254, 202, 202, ${sheen.crownPulse.toFixed(3)})`;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(cellX + cellSize * 0.5, cellY + cellSize * 0.5, iw * 0.485, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (tier >= 2) {
      ctx.translate(ix + iw * 0.25, iy + iw * 0.22);
      ctx.globalAlpha = sheen.sparkleAlpha * 0.84;
      drawCachedFourPointStar(ctx, Math.max(2.1, cellSize * 0.054) * sheen.sparkleScale, '#ffffff');
    }
    ctx.restore();
    drawFrostLayerBadge(ctx, ix, iy, iw, cellSize, layers, '#b91c1c', '#fee2e2');
  } else if (obstacle === 'cupcake') {
    // 12. Royal Cherry Cupcake (3 HP pleated teal liner + 3-tier lavender-rose swirl + ruby cherry crown)
    const tier = Math.max(1, Math.min(3, layers));
    const sprite = getCachedObstacleSprite(`royal-cupcake-v1:${tier}`, cellSize, (octx, sw) => {
      const scx = sw * 0.5;
      const baseTop = sw * 0.53;
      const baseBot = sw * 0.88;
      const topHalfW = sw * 0.34;
      const botHalfW = sw * 0.25;

      // Grounded shadow
      octx.fillStyle = 'rgba(13, 38, 38, 0.26)';
      octx.beginPath();
      octx.ellipse(scx, baseBot + sw * 0.02, botHalfW * 1.15, sw * 0.06, 0, 0, Math.PI * 2);
      octx.fill();

      // Striped royal-teal pleated baking liner
      const linerGrad = octx.createLinearGradient(scx - topHalfW, baseTop, scx + topHalfW, baseBot);
      linerGrad.addColorStop(0, '#5eead4');
      linerGrad.addColorStop(0.5, '#0d9488');
      linerGrad.addColorStop(1, '#115e59');
      octx.fillStyle = linerGrad;
      octx.beginPath();
      octx.moveTo(scx - topHalfW, baseTop);
      octx.lineTo(scx + topHalfW, baseTop);
      octx.lineTo(scx + botHalfW, baseBot);
      octx.lineTo(scx - botHalfW, baseBot);
      octx.closePath();
      octx.fill();
      octx.strokeStyle = '#134e4a';
      octx.lineWidth = 2.0;
      octx.stroke();

      // Pleat stripes
      octx.strokeStyle = 'rgba(204, 251, 241, 0.55)';
      octx.lineWidth = 1.4;
      for (let i = -2; i <= 2; i++) {
        octx.beginPath();
        octx.moveTo(scx + (topHalfW * i) / 2.8, baseTop + 2);
        octx.lineTo(scx + (botHalfW * i) / 2.8, baseBot - 2);
        octx.stroke();
      }

      if (tier === 1) {
        // 1 HP: Exposed golden vanilla sponge dome
        const sponge = octx.createRadialGradient(scx - sw * 0.08, baseTop - sw * 0.08, sw * 0.04, scx, baseTop, topHalfW);
        sponge.addColorStop(0, '#fef3c7');
        sponge.addColorStop(0.7, '#f59e0b');
        sponge.addColorStop(1, '#b45309');
        octx.fillStyle = sponge;
        octx.beginPath();
        octx.ellipse(scx, baseTop, topHalfW * 1.04, sw * 0.16, 0, Math.PI, Math.PI * 2);
        octx.closePath();
        octx.fill();
        octx.strokeStyle = '#92400e';
        octx.lineWidth = 1.9;
        octx.stroke();
      } else {
        // 2-3 HP: Piped lavender-rose buttercream swirl tiers
        const frostGrad = octx.createLinearGradient(scx, sw * 0.16, scx, baseTop + sw * 0.04);
        frostGrad.addColorStop(0, '#fdf2f8');
        frostGrad.addColorStop(0.45, '#f472b6');
        frostGrad.addColorStop(1, '#db2777');
        octx.fillStyle = frostGrad;
        octx.strokeStyle = '#9d174d';
        octx.lineWidth = 1.9;
        // Lower frosting cushion
        octx.beginPath();
        octx.ellipse(scx, baseTop - sw * 0.03, topHalfW * 1.12, sw * 0.145, 0, 0, Math.PI * 2);
        octx.fill();
        octx.stroke();
        // Mid swirl tier
        octx.beginPath();
        octx.ellipse(scx, baseTop - sw * 0.16, topHalfW * 0.82, sw * 0.125, 0, 0, Math.PI * 2);
        octx.fill();
        octx.stroke();
        if (tier >= 3) {
          // Upper peaked spire + glossy ruby maraschino cherry crown!
          octx.beginPath();
          octx.ellipse(scx, baseTop - sw * 0.27, topHalfW * 0.48, sw * 0.095, 0, 0, Math.PI * 2);
          octx.fill();
          octx.stroke();
          // Cherry stem
          octx.strokeStyle = '#15803d';
          octx.lineWidth = 1.8;
          octx.lineCap = 'round';
          octx.beginPath();
          octx.moveTo(scx + sw * 0.02, sw * 0.15);
          octx.quadraticCurveTo(scx + sw * 0.12, sw * 0.06, scx + sw * 0.16, sw * 0.09);
          octx.stroke();
          // Ruby cherry orb
          const cg = octx.createRadialGradient(scx - sw * 0.03, sw * 0.15, sw * 0.01, scx, sw * 0.18, sw * 0.09);
          cg.addColorStop(0, '#fecdd3');
          cg.addColorStop(0.4, '#ef4444');
          cg.addColorStop(1, '#991b1b');
          octx.fillStyle = cg;
          octx.beginPath();
          octx.arc(scx, sw * 0.18, sw * 0.082, 0, Math.PI * 2);
          octx.fill();
          octx.strokeStyle = '#7f1d1d';
          octx.lineWidth = 1.5;
          octx.stroke();
        }
        // Highlight gleam on frosting
        octx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        octx.lineWidth = 2.0;
        octx.lineCap = 'round';
        octx.beginPath();
        octx.arc(scx - sw * 0.08, baseTop - sw * 0.05, topHalfW * 0.65, Math.PI * 1.15, Math.PI * 1.55);
        octx.stroke();
      }
    });
    if (sprite) ctx.drawImage(sprite, cellX, cellY, cellSize, cellSize);
    drawFrostLayerBadge(ctx, ix, iy, iw, cellSize, layers, '#0f766e', '#ccfbf1');
  } else if (obstacle === 'crystal') {
    // 14. Amethyst Rock Candy Crystal Cluster (3 HP faceted prismatic quartz-sugar spires)
    const tier = Math.max(1, Math.min(3, layers));
    const sprite = getCachedObstacleSprite(`rock-candy-v1:${tier}`, cellSize, (octx, sw) => {
      const scx = sw * 0.5;
      const baseY = sw * 0.86;

      // Grounded shadow
      octx.fillStyle = 'rgba(46, 16, 101, 0.3)';
      octx.beginPath();
      octx.ellipse(scx, baseY + sw * 0.01, sw * 0.34, sw * 0.075, 0, 0, Math.PI * 2);
      octx.fill();

      const drawPrism = (
        cx: number,
        cy: number,
        halfW: number,
        height: number,
        tilt: number,
        light: string,
        mid: string,
        dark: string,
      ) => {
        octx.save();
        octx.translate(cx, cy);
        octx.rotate(tilt);
        // Full crystal silhouette
        octx.beginPath();
        octx.moveTo(0, -height);
        octx.lineTo(halfW, -height * 0.68);
        octx.lineTo(halfW * 0.88, 0);
        octx.lineTo(-halfW * 0.88, 0);
        octx.lineTo(-halfW, -height * 0.68);
        octx.closePath();
        const pg = octx.createLinearGradient(-halfW, -height, halfW, 0);
        pg.addColorStop(0, light);
        pg.addColorStop(0.5, mid);
        pg.addColorStop(1, dark);
        octx.fillStyle = pg;
        octx.fill();

        // Bright left refraction facet
        octx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        octx.beginPath();
        octx.moveTo(0, -height);
        octx.lineTo(0, 0);
        octx.lineTo(-halfW * 0.88, 0);
        octx.lineTo(-halfW, -height * 0.68);
        octx.closePath();
        octx.fill();

        // Crisp prismatic border
        octx.strokeStyle = '#3b0764';
        octx.lineWidth = 1.9;
        octx.lineJoin = 'round';
        octx.beginPath();
        octx.moveTo(0, -height);
        octx.lineTo(halfW, -height * 0.68);
        octx.lineTo(halfW * 0.88, 0);
        octx.lineTo(-halfW * 0.88, 0);
        octx.lineTo(-halfW, -height * 0.68);
        octx.closePath();
        octx.stroke();

        // Center ridge glint
        octx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        octx.lineWidth = 1.3;
        octx.beginPath();
        octx.moveTo(0, -height * 0.94);
        octx.lineTo(0, -height * 0.14);
        octx.stroke();
        octx.restore();
      };

      if (tier >= 2) {
        drawPrism(scx - sw * 0.18, baseY, sw * 0.14, sw * 0.52, -0.32, '#e0f2fe', '#818cf8', '#4338ca');
      }
      if (tier >= 3) {
        drawPrism(scx + sw * 0.19, baseY, sw * 0.14, sw * 0.56, 0.3, '#f5d0fe', '#c084fc', '#6b21a8');
      }
      drawPrism(
        scx,
        baseY + sw * 0.01,
        sw * 0.18,
        tier === 1 ? sw * 0.52 : sw * 0.72,
        0,
        '#f5f3ff',
        '#8b5cf6',
        '#4c1d95',
      );
    });
    if (sprite) ctx.drawImage(sprite, cellX, cellY, cellSize, cellSize);
    ctx.save();
    ctx.translate(ix + iw * 0.52, iy + iw * 0.18);
    ctx.globalAlpha = sheen.sparkleAlpha * 0.92;
    drawCachedFourPointStar(ctx, Math.max(2.2, cellSize * 0.06) * sheen.sparkleScale, '#ffffff');
    ctx.restore();
    drawFrostLayerBadge(ctx, ix, iy, iw, cellSize, layers, '#6d28d9', '#ede9fe');
  }
  } finally {
    ctx.restore();
  }
}

function drawLicoriceCageOverlay(
  ctx: CanvasRenderingContext2D,
  cellX: number,
  cellY: number,
  cellSize: number,
  time = 0,
): void {
  const sprite = getCachedObstacleSprite('cage-v3', cellSize, (octx, sw) => {
    const pad = Math.max(3, sw * 0.062);
    const ix = pad;
    const iy = pad;
    const iw = sw - pad * 2;
    const cx = sw * 0.5;
    const cy = sw * 0.5;
    const barW = Math.max(3.8, sw * 0.078);
    const r = Math.max(6, iw * 0.14);

    octx.lineCap = 'round';
    octx.lineJoin = 'round';

    const drawTwistedRope = (x0: number, y0: number, x1: number, y1: number) => {
      // Soft contact shadow underneath strap
      octx.strokeStyle = 'rgba(2, 6, 23, 0.45)';
      octx.lineWidth = barW + 2.6;
      octx.beginPath();
      octx.moveTo(x0, y0 + 1.4);
      octx.lineTo(x1, y1 + 1.4);
      octx.stroke();

      // Deep midnight licorice outer core
      octx.strokeStyle = '#090d16';
      octx.lineWidth = barW + 1.4;
      octx.beginPath();
      octx.moveTo(x0, y0);
      octx.lineTo(x1, y1);
      octx.stroke();

      // Glossy violet-slate licorice rope body
      octx.strokeStyle = '#312e81';
      octx.lineWidth = barW * 0.68;
      octx.beginPath();
      octx.moveTo(x0, y0);
      octx.lineTo(x1, y1);
      octx.stroke();

      // Braided helical licorice highlight segments along the rope
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy);
      const nx = -dy / Math.max(1, len);
      const ny = dx / Math.max(1, len);
      const segments = 6;
      octx.strokeStyle = 'rgba(199, 210, 254, 0.72)';
      octx.lineWidth = Math.max(1.1, barW * 0.24);
      for (let s = 0; s < segments; s++) {
        const t0 = (s + 0.18) / segments;
        const t1 = (s + 0.62) / segments;
        octx.beginPath();
        octx.moveTo(x0 + dx * t0 + nx * barW * 0.16, y0 + dy * t0 + ny * barW * 0.16);
        octx.lineTo(x0 + dx * t1 - nx * barW * 0.14, y0 + dy * t1 - ny * barW * 0.14);
        octx.stroke();
      }
    };

    // Diagonal twisted licorice X-straps
    drawTwistedRope(ix + 2, iy + 2, ix + iw - 2, iy + iw - 2);
    drawTwistedRope(ix + iw - 2, iy + 2, ix + 2, iy + iw - 2);

    // Outer sculpted licorice lock frame
    octx.strokeStyle = 'rgba(2, 6, 23, 0.44)';
    octx.lineWidth = barW + 2.2;
    drawRoundedRect(octx, ix, iy + 1.2, iw, iw, r);
    octx.stroke();

    octx.strokeStyle = '#090d16';
    octx.lineWidth = barW + 1.1;
    drawRoundedRect(octx, ix, iy, iw, iw, r);
    octx.stroke();

    octx.strokeStyle = '#3730a3';
    octx.lineWidth = barW * 0.56;
    drawRoundedRect(octx, ix, iy, iw, iw, r);
    octx.stroke();

    octx.strokeStyle = 'rgba(224, 231, 255, 0.48)';
    octx.lineWidth = Math.max(1, barW * 0.2);
    drawRoundedRect(octx, ix + 0.6, iy - 0.5, iw - 1.2, iw - 1.2, r);
    octx.stroke();

    // 4 gleaming brass corner rivets pinning the licorice straps
    const rivetR = Math.max(2.2, sw * 0.044);
    const corners: Array<[number, number]> = [
      [ix + 2.5, iy + 2.5],
      [ix + iw - 2.5, iy + 2.5],
      [ix + 2.5, iy + iw - 2.5],
      [ix + iw - 2.5, iy + iw - 2.5],
    ];
    for (const [rx, ry] of corners) {
      octx.fillStyle = '#090d16';
      octx.beginPath();
      octx.arc(rx, ry, rivetR + 1.1, 0, Math.PI * 2);
      octx.fill();
      const rg = octx.createRadialGradient(rx - rivetR * 0.3, ry - rivetR * 0.3, 0.4, rx, ry, rivetR);
      rg.addColorStop(0, '#fef08a');
      rg.addColorStop(0.55, '#f59e0b');
      rg.addColorStop(1, '#92400e');
      octx.fillStyle = rg;
      octx.beginPath();
      octx.arc(rx, ry, rivetR, 0, Math.PI * 2);
      octx.fill();
    }

    // Compact centerpiece royal-gold confectionery padlock clasp (leaves trapped candy unmistakable)
    const rr = Math.max(5.2, sw * 0.115);
    octx.fillStyle = 'rgba(2, 6, 23, 0.55)';
    octx.beginPath();
    octx.arc(cx, cy + 1.2, rr + 1.8, 0, Math.PI * 2);
    octx.fill();

    // Obsidian outer bezel
    octx.fillStyle = '#0f172a';
    octx.beginPath();
    octx.arc(cx, cy, rr + 1.4, 0, Math.PI * 2);
    octx.fill();

    // Brushed gold medallion face
    const lockGrad = octx.createRadialGradient(cx - rr * 0.32, cy - rr * 0.32, 1, cx, cy, rr);
    lockGrad.addColorStop(0, '#fffbeb');
    lockGrad.addColorStop(0.4, '#fde047');
    lockGrad.addColorStop(0.82, '#d97706');
    lockGrad.addColorStop(1, '#78350f');
    octx.fillStyle = lockGrad;
    octx.beginPath();
    octx.arc(cx, cy, rr, 0, Math.PI * 2);
    octx.fill();

    // Crisp miniature keyhole icon inside medallion
    octx.fillStyle = '#1e1b4b';
    octx.beginPath();
    octx.arc(cx, cy - rr * 0.16, rr * 0.26, 0, Math.PI * 2);
    octx.fill();
    octx.beginPath();
    octx.moveTo(cx - rr * 0.14, cy - rr * 0.08);
    octx.lineTo(cx + rr * 0.14, cy - rr * 0.08);
    octx.lineTo(cx + rr * 0.22, cy + rr * 0.44);
    octx.lineTo(cx - rr * 0.22, cy + rr * 0.44);
    octx.closePath();
    octx.fill();
  });

  const lcx = cellX + cellSize * 0.5;
  const lcy = cellY + cellSize * 0.5;
  ctx.save();
  ctx.translate(lcx, lcy);
  ctx.scale(OBSTACLE_SCALE, OBSTACLE_SCALE);
  ctx.translate(-lcx, -lcy);
  if (sprite) {
    ctx.drawImage(sprite, cellX, cellY, cellSize, cellSize);
  }

  // Subtle living metallic gleam on the padlock shoulder
  const pulse = computeCageLockPulse(time, cellX * 0.079 + cellY * 0.123);
  ctx.save();
  ctx.translate(cellX + cellSize * 0.45, cellY + cellSize * 0.44);
  ctx.globalAlpha = pulse.claspGlintAlpha * 0.72;
  drawCachedFourPointStar(ctx, Math.max(2, cellSize * 0.048) * pulse.claspGlintScale, '#fef08a');
  ctx.restore();
  ctx.restore();
}

function drawObstacleOverlays(
  ctx: CanvasRenderingContext2D,
  cellX: number,
  cellY: number,
  cellSize: number,
  obstacle: CellObstacle,
  time: number,
  skipCageSpriteHandled = false,
): void {
  // 4b. Translucent Faceted Crystal Ice Overlay (encases items above them while keeping candy colors crystal-clear)
  if (obstacle.ice > 0) {
    drawCrystalIceOverlay(ctx, cellX, cellY, cellSize, obstacle.ice, time);
  }

  // 5. Lush Melted Belgian Chocolate Ganache Crown, Dipped Collar & Piped Caramel Lace
  if (obstacle.chocolate > 0) {
    const dripSprite = getCachedObstacleSprite('chocolate-drip-v3', cellSize, (octx, sw) => {
      const dx = 1;
      const dy = 1;
      const dw = sw - 2;
      const radius = Math.max(8, dw * 0.18);

      octx.save();
      drawRoundedRect(octx, dx, dy, dw, dw, radius);
      octx.clip();

      // 5a. Chocolate-dipped lower corner collar hugging the bottom of the tile
      const botDipGrad = octx.createLinearGradient(dx, dy + dw * 0.72, dx, dy + dw);
      botDipGrad.addColorStop(0, '#6e2e10');
      botDipGrad.addColorStop(0.55, '#421605');
      botDipGrad.addColorStop(1, '#200801');
      octx.fillStyle = botDipGrad;
      octx.beginPath();
      octx.moveTo(dx, dy + dw * 0.78);
      octx.quadraticCurveTo(dx + dw * 0.14, dy + dw * 0.76, dx + dw * 0.24, dy + dw * 0.89);
      octx.quadraticCurveTo(dx + dw * 0.5, dy + dw * 0.94, dx + dw * 0.76, dy + dw * 0.89);
      octx.quadraticCurveTo(dx + dw * 0.86, dy + dw * 0.76, dx + dw, dy + dw * 0.78);
      octx.lineTo(dx + dw, dy + dw);
      octx.lineTo(dx, dy + dw);
      octx.closePath();
      octx.fill();
      octx.strokeStyle = 'rgba(24, 7, 1, 0.84)';
      octx.lineWidth = 1.25;
      octx.stroke();

      // 5b. Soft contact drop shadow below the melted top ganache cascade
      octx.fillStyle = 'rgba(18, 5, 1, 0.5)';
      octx.beginPath();
      octx.moveTo(dx, dy + 2.5);
      octx.lineTo(dx + dw, dy + 2.5);
      octx.lineTo(dx + dw, dy + dw * 0.24);
      octx.bezierCurveTo(
        dx + dw * 0.94,
        dy + dw * 0.37,
        dx + dw * 0.8,
        dy + dw * 0.35,
        dx + dw * 0.75,
        dy + dw * 0.2,
      );
      octx.bezierCurveTo(
        dx + dw * 0.69,
        dy + dw * 0.1,
        dx + dw * 0.61,
        dy + dw * 0.12,
        dx + dw * 0.56,
        dy + dw * 0.25,
      );
      octx.bezierCurveTo(
        dx + dw * 0.5,
        dy + dw * 0.38,
        dx + dw * 0.4,
        dy + dw * 0.35,
        dx + dw * 0.35,
        dy + dw * 0.19,
      );
      octx.bezierCurveTo(
        dx + dw * 0.3,
        dy + dw * 0.09,
        dx + dw * 0.22,
        dy + dw * 0.11,
        dx + dw * 0.17,
        dy + dw * 0.27,
      );
      octx.bezierCurveTo(
        dx + dw * 0.12,
        dy + dw * 0.37,
        dx + dw * 0.04,
        dy + dw * 0.32,
        dx,
        dy + dw * 0.22,
      );
      octx.closePath();
      octx.fill();

      // 5c. Thick glossy melted dark-chocolate ganache cap cascading over the top edge
      const dripGrad = octx.createLinearGradient(dx, dy, dx, dy + dw * 0.36);
      dripGrad.addColorStop(0, '#c86e37');
      dripGrad.addColorStop(0.28, '#873a16');
      dripGrad.addColorStop(0.72, '#4a1a07');
      dripGrad.addColorStop(1, '#260b02');
      octx.fillStyle = dripGrad;
      octx.beginPath();
      octx.moveTo(dx, dy);
      octx.lineTo(dx + dw, dy);
      octx.lineTo(dx + dw, dy + dw * 0.21);
      octx.bezierCurveTo(
        dx + dw * 0.94,
        dy + dw * 0.34,
        dx + dw * 0.8,
        dy + dw * 0.32,
        dx + dw * 0.75,
        dy + dw * 0.17,
      );
      octx.bezierCurveTo(
        dx + dw * 0.69,
        dy + dw * 0.07,
        dx + dw * 0.61,
        dy + dw * 0.09,
        dx + dw * 0.56,
        dy + dw * 0.22,
      );
      octx.bezierCurveTo(
        dx + dw * 0.5,
        dy + dw * 0.35,
        dx + dw * 0.4,
        dy + dw * 0.32,
        dx + dw * 0.35,
        dy + dw * 0.16,
      );
      octx.bezierCurveTo(
        dx + dw * 0.3,
        dy + dw * 0.06,
        dx + dw * 0.22,
        dy + dw * 0.08,
        dx + dw * 0.17,
        dy + dw * 0.24,
      );
      octx.bezierCurveTo(
        dx + dw * 0.12,
        dy + dw * 0.34,
        dx + dw * 0.04,
        dy + dw * 0.29,
        dx,
        dy + dw * 0.19,
      );
      octx.closePath();
      octx.fill();

      octx.strokeStyle = 'rgba(22, 6, 1, 0.88)';
      octx.lineWidth = 1.4;
      octx.stroke();

      // 5d. Hand-piped golden-caramel confectioner drizzle lace with espresso drop shadow
      const traceCaramelLace = (ox: number, oy: number) => {
        octx.beginPath();
        octx.moveTo(dx + dw * 0.56 + ox, dy + dw * 0.045 + oy);
        octx.quadraticCurveTo(dx + dw * 0.72 + ox, dy + dw * 0.115 + oy, dx + dw * 0.9 + ox, dy + dw * 0.065 + oy);
        octx.moveTo(dx + dw * 0.65 + ox, dy + dw * 0.11 + oy);
        octx.quadraticCurveTo(dx + dw * 0.81 + ox, dy + dw * 0.175 + oy, dx + dw * 0.96 + ox, dy + dw * 0.14 + oy);
        octx.moveTo(dx + dw * 0.08 + ox, dy + dw * 0.89 + oy);
        octx.quadraticCurveTo(dx + dw * 0.17 + ox, dy + dw * 0.95 + oy, dx + dw * 0.27 + ox, dy + dw * 0.94 + oy);
        octx.stroke();
      };
      octx.lineCap = 'round';
      octx.strokeStyle = 'rgba(24, 7, 1, 0.74)';
      octx.lineWidth = Math.max(2.1, dw * 0.042);
      traceCaramelLace(0.5, 1.1);

      const caramelGrad = octx.createLinearGradient(dx + dw * 0.56, dy, dx + dw, dy + dw * 0.22);
      caramelGrad.addColorStop(0, '#fef3c7');
      caramelGrad.addColorStop(0.55, '#fcd34d');
      caramelGrad.addColorStop(1, '#f59e0b');
      octx.strokeStyle = caramelGrad;
      octx.lineWidth = Math.max(1.45, dw * 0.03);
      traceCaramelLace(0, 0);

      // 5e. Liquid cocoa-butter specular pills on every plump ganache droplet belly
      octx.fillStyle = 'rgba(255, 244, 224, 0.9)';
      const glints: Array<[number, number, number, number]> = [
        [dx + dw * 0.105, dy + dw * 0.215, dw * 0.044, dw * 0.022],
        [dx + dw * 0.455, dy + dw * 0.22, dw * 0.048, dw * 0.023],
        [dx + dw * 0.845, dy + dw * 0.215, dw * 0.044, dw * 0.022],
      ];
      for (const [gx, gy, rx, ry] of glints) {
        octx.beginPath();
        octx.ellipse(gx, gy, rx, ry, -0.26, 0, Math.PI * 2);
        octx.fill();
      }

      // Warm toasted-caramel rim reflection arc on lower-right corner
      octx.strokeStyle = 'rgba(254, 215, 170, 0.76)';
      octx.lineWidth = Math.max(1.6, dw * 0.036);
      octx.lineCap = 'round';
      octx.beginPath();
      octx.moveTo(dx + dw * 0.72, dy + dw * 0.945);
      octx.quadraticCurveTo(dx + dw * 0.87, dy + dw * 0.885, dx + dw * 0.945, dy + dw * 0.73);
      octx.stroke();
      octx.restore();
    });
    if (dripSprite) {
      ctx.drawImage(dripSprite, cellX, cellY, cellSize, cellSize);
    }

    // Silky animated liquid-gloss sheen gliding across the molten ganache cap
    const sheen = computeChocolateGanacheSheen(time, cellX * 0.07 + cellY * 0.05);
    const dx = cellX + 1.5;
    const dy = cellY + 1.5;
    const dw = cellSize - 3;
    ctx.save();
    drawRoundedRect(ctx, dx, dy, dw, dw * 0.26, Math.max(7, dw * 0.16));
    ctx.clip();
    const gx = dx - dw * 0.25 + sheen.glossShift * dw * 1.45;
    const glossGrad = ctx.createLinearGradient(gx - dw * 0.16, dy, gx + dw * 0.16, dy + dw * 0.26);
    glossGrad.addColorStop(0, 'rgba(255, 240, 214, 0)');
    glossGrad.addColorStop(0.5, `rgba(255, 240, 214, ${(sheen.glossAlpha * 0.85).toFixed(3)})`);
    glossGrad.addColorStop(1, 'rgba(255, 240, 214, 0)');
    ctx.fillStyle = glossGrad;
    ctx.fillRect(dx, dy, dw, dw * 0.26);
    ctx.restore();

    // Subtle warm caramel-gold shimmer highlight dot on top-right ganache curve
    ctx.save();
    ctx.translate(dx + dw * 0.86, dy + dw * 0.14);
    ctx.globalAlpha = sheen.caramelGlint * 0.72;
    drawCachedFourPointStar(ctx, Math.max(2.2, dw * 0.055), '#fde68a');
    ctx.restore();
  }

  // 6. Iridescent Inflated Bubblegum Orb (optically clear center membrane + taut candy-pink outer wall + soap-film rainbow rim + clinging mini-bubble + elastic breathing)
  if (obstacle.bubblegum > 0) {
    const bubbleSprite = getCachedObstacleSprite('bubblegum-v3', cellSize, (octx, sw) => {
      const cx = sw * 0.5;
      const cy = sw * 0.5;
      const br = sw * 0.445;

      // Grounded warm fuchsia rim drop shadow so the inflated bubble lifts dimensionally off the board
      octx.save();
      octx.fillStyle = 'rgba(131, 24, 67, 0.26)';
      octx.beginPath();
      octx.ellipse(cx, cy + br * 0.14, br * 0.96, br * 0.9, 0, 0, Math.PI * 2);
      octx.fill();

      // Main inflated translucent bubblegum dome: ultra-clear center so enclosed candy reads effortlessly,
      // thickening smoothly into an elastic glossy bubblegum-pink wall at the perimeter
      const bg = octx.createRadialGradient(
        cx - br * 0.22,
        cy - br * 0.24,
        br * 0.08,
        cx,
        cy,
        br,
      );
      bg.addColorStop(0, 'rgba(255, 250, 253, 0.11)');
      bg.addColorStop(0.46, 'rgba(249, 168, 212, 0.16)');
      bg.addColorStop(0.72, 'rgba(244, 114, 182, 0.54)');
      bg.addColorStop(0.9, 'rgba(236, 72, 153, 0.84)');
      bg.addColorStop(1, 'rgba(157, 23, 77, 0.92)');
      octx.fillStyle = bg;
      octx.beginPath();
      octx.arc(cx, cy, br, 0, Math.PI * 2);
      octx.fill();

      // Clip interior for delicate thin-film soap-bubble iridescence crescents & skylight reflections
      octx.save();
      octx.beginPath();
      octx.arc(cx, cy, br - 0.8, 0, Math.PI * 2);
      octx.clip();

      // Prismatic thin-film interference arcs tucked cleanly along the inner bubble rim
      octx.lineCap = 'round';
      octx.strokeStyle = 'rgba(103, 232, 249, 0.58)';
      octx.lineWidth = Math.max(2.6, br * 0.115);
      octx.beginPath();
      octx.arc(cx, cy, br * 0.86, -Math.PI * 0.34, Math.PI * 0.08);
      octx.stroke();

      octx.strokeStyle = 'rgba(233, 213, 255, 0.64)';
      octx.lineWidth = Math.max(2.4, br * 0.105);
      octx.beginPath();
      octx.arc(cx, cy, br * 0.86, Math.PI * 0.62, Math.PI * 1.04);
      octx.stroke();

      octx.strokeStyle = 'rgba(253, 230, 138, 0.46)';
      octx.lineWidth = Math.max(2.0, br * 0.085);
      octx.beginPath();
      octx.arc(cx, cy, br * 0.84, Math.PI * 0.16, Math.PI * 0.48);
      octx.stroke();

      // Warm lower-right magenta-rose caustic crescent bounce light
      octx.strokeStyle = 'rgba(253, 242, 248, 0.76)';
      octx.lineWidth = Math.max(2.2, br * 0.095);
      octx.beginPath();
      octx.arc(cx, cy, br * 0.78, Math.PI * 0.12, Math.PI * 0.44);
      octx.stroke();

      // Sculpted curved studio skylight reflection window on top-left dome shoulder
      octx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      octx.lineWidth = Math.max(3.1, br * 0.145);
      octx.beginPath();
      octx.arc(cx, cy, br * 0.74, -Math.PI * 0.84, -Math.PI * 0.49);
      octx.stroke();

      // Secondary crisp specular highlight pill + pearly pinpoint dot
      octx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      octx.beginPath();
      octx.arc(cx - br * 0.67, cy - br * 0.14, Math.max(1.8, br * 0.075), 0, Math.PI * 2);
      octx.fill();

      octx.fillStyle = 'rgba(255, 241, 248, 0.86)';
      octx.beginPath();
      octx.ellipse(cx + br * 0.42, cy + br * 0.44, br * 0.125, br * 0.07, -0.68, 0, Math.PI * 2);
      octx.fill();

      octx.fillStyle = 'rgba(251, 207, 232, 0.78)';
      octx.beginPath();
      octx.arc(cx - br * 0.44, cy + br * 0.56, Math.max(1.6, br * 0.068), 0, Math.PI * 2);
      octx.fill();
      octx.restore();

      // Crisp elastic dark-berry contour outline + luminous cotton-candy inner meniscus ring
      octx.strokeStyle = 'rgba(131, 24, 67, 0.84)';
      octx.lineWidth = 2.0;
      octx.beginPath();
      octx.arc(cx, cy, br, 0, Math.PI * 2);
      octx.stroke();

      octx.strokeStyle = 'rgba(255, 235, 246, 0.95)';
      octx.lineWidth = 1.45;
      octx.beginPath();
      octx.arc(cx, cy, br - 1.35, 0, Math.PI * 2);
      octx.stroke();

      // Playful clinging mini bubblegum bubble tucked snugly on the upper-right rim for iconic silhouette
      const mbx = cx + br * 0.68;
      const mby = cy - br * 0.64;
      const mbr = Math.max(3.4, br * 0.175);
      const mGrad = octx.createRadialGradient(mbx - mbr * 0.3, mby - mbr * 0.3, 0.5, mbx, mby, mbr);
      mGrad.addColorStop(0, '#ffffff');
      mGrad.addColorStop(0.38, '#fbcfe8');
      mGrad.addColorStop(0.8, '#ec4899');
      mGrad.addColorStop(1, '#9d174d');
      octx.fillStyle = mGrad;
      octx.beginPath();
      octx.arc(mbx, mby, mbr, 0, Math.PI * 2);
      octx.fill();
      octx.strokeStyle = 'rgba(131, 24, 67, 0.85)';
      octx.lineWidth = 1.15;
      octx.stroke();
      octx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      octx.beginPath();
      octx.arc(mbx - mbr * 0.3, mby - mbr * 0.32, Math.max(1.0, mbr * 0.28), 0, Math.PI * 2);
      octx.fill();
      octx.restore();
    });
    if (bubbleSprite) {
      const breath = computeBubblegumBreath(time, cellX * 0.08 + cellY * 0.06);
      const bcx = cellX + cellSize * 0.5;
      const bcy = cellY + cellSize * 0.5;
      ctx.save();
      ctx.translate(bcx, bcy);
      ctx.rotate(breath.tiltRad);
      ctx.scale(breath.scaleX * OBSTACLE_SCALE, breath.scaleY * OBSTACLE_SCALE);
      ctx.drawImage(bubbleSprite, -cellSize * 0.5, -cellSize * 0.5, cellSize, cellSize);

      // Slow drifting iridescent soap-film glint arc orbiting the elastic bubble rim
      const br = cellSize * 0.445;
      ctx.strokeStyle = `rgba(224, 242, 254, ${(breath.glintAlpha * 0.55).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.5, cellSize * 0.032);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, br * 0.88, breath.iridescentAngle, breath.iridescentAngle + 0.65);
      ctx.stroke();

      // Subtle gleaming 4-point bubble sparkle on the upper-left skylight curve
      ctx.translate(-br * 0.52, -br * 0.54);
      ctx.globalAlpha = breath.glintAlpha * 0.85;
      drawCachedFourPointStar(ctx, Math.max(2.2, cellSize * 0.06), '#ffffff');
      ctx.restore();
    }
  }

  // 7. Licorice Lock X-Cage over trapped candies (caged Gummi Dragons use dragon-locked.png directly)
  if (obstacle.cage > 0 && !skipCageSpriteHandled) {
    drawLicoriceCageOverlay(ctx, cellX, cellY, cellSize, time);
  }
}

function drawCrystalIceOverlay(
  ctx: CanvasRenderingContext2D,
  cellX: number,
  cellY: number,
  cellSize: number,
  layers: number,
  time: number,
): void {
  const overlayState = computeCrystalIceOverlayState(layers);
  const isThick = overlayState.layers >= 2;
  const iceKey = `crystal-ice-overlay-v5:${overlayState.layers}`;
  const sprite = getCachedObstacleSprite(iceKey, cellSize, (octx, sw) => {
    const ix = 1.5;
    const iy = 1.5;
    const iw = sw - 3;
    const r = Math.max(8, iw * 0.17);
    const bevel = Math.max(5.5, iw * (isThick ? 0.185 : 0.14));

    octx.save();
    drawRoundedRect(octx, ix, iy, iw, iw, r);
    octx.clip();

    // 1. Optical clear-center radial glass glaze so items behind remain crisp & vivid
    const paneGrad = octx.createRadialGradient(
      ix + iw * 0.5,
      iy + iw * 0.48,
      iw * 0.08,
      ix + iw * 0.5,
      iy + iw * 0.5,
      iw * 0.72,
    );
    paneGrad.addColorStop(0, `rgba(236, 254, 255, ${overlayState.centerTintAlpha.toFixed(3)})`);
    paneGrad.addColorStop(0.56, `rgba(125, 211, 252, ${(overlayState.centerTintAlpha * 1.45).toFixed(3)})`);
    paneGrad.addColorStop(1, `rgba(2, 132, 199, ${overlayState.edgeTintAlpha.toFixed(3)})`);
    octx.fillStyle = paneGrad;
    octx.fillRect(ix, iy, iw, iw);

    // 2. Sculpted 4-plane translucent perimeter bevels tapering cleanly to clear glass toward center
    const bevAlpha = overlayState.bevelOpacity;
    const topFacet = octx.createLinearGradient(ix, iy, ix, iy + bevel);
    topFacet.addColorStop(0, `rgba(255, 255, 255, ${(0.88 * bevAlpha).toFixed(3)})`);
    topFacet.addColorStop(1, 'rgba(186, 230, 253, 0)');
    octx.fillStyle = topFacet;
    octx.beginPath();
    octx.moveTo(ix, iy);
    octx.lineTo(ix + iw, iy);
    octx.lineTo(ix + iw - bevel, iy + bevel);
    octx.lineTo(ix + bevel, iy + bevel);
    octx.closePath();
    octx.fill();

    const leftFacet = octx.createLinearGradient(ix, iy, ix + bevel, iy);
    leftFacet.addColorStop(0, `rgba(224, 242, 254, ${(0.74 * bevAlpha).toFixed(3)})`);
    leftFacet.addColorStop(1, 'rgba(125, 211, 252, 0)');
    octx.fillStyle = leftFacet;
    octx.beginPath();
    octx.moveTo(ix, iy);
    octx.lineTo(ix + bevel, iy + bevel);
    octx.lineTo(ix + bevel, iy + iw - bevel);
    octx.lineTo(ix, iy + iw);
    octx.closePath();
    octx.fill();

    const rightFacet = octx.createLinearGradient(ix + iw - bevel, iy, ix + iw, iy);
    rightFacet.addColorStop(0, 'rgba(56, 189, 248, 0)');
    rightFacet.addColorStop(1, `rgba(3, 105, 161, ${(0.68 * bevAlpha).toFixed(3)})`);
    octx.fillStyle = rightFacet;
    octx.beginPath();
    octx.moveTo(ix + iw, iy);
    octx.lineTo(ix + iw, iy + iw);
    octx.lineTo(ix + iw - bevel, iy + iw - bevel);
    octx.lineTo(ix + iw - bevel, iy + bevel);
    octx.closePath();
    octx.fill();

    const botFacet = octx.createLinearGradient(ix, iy + iw - bevel, ix, iy + iw);
    botFacet.addColorStop(0, 'rgba(14, 165, 233, 0)');
    botFacet.addColorStop(1, `rgba(12, 74, 110, ${(0.76 * bevAlpha).toFixed(3)})`);
    octx.fillStyle = botFacet;
    octx.beginPath();
    octx.moveTo(ix, iy + iw);
    octx.lineTo(ix + bevel, iy + iw - bevel);
    octx.lineTo(ix + iw - bevel, iy + iw - bevel);
    octx.lineTo(ix + iw, iy + iw);
    octx.closePath();
    octx.fill();

    // 3. Sculpted Corner Glacier Prisms hugging the outer corners outside the candy silhouette
    const pAlpha = overlayState.prismOpacity;
    const cSpan = iw * (isThick ? 0.29 : 0.23);

    octx.fillStyle = `rgba(255, 255, 255, ${(0.82 * pAlpha).toFixed(3)})`;
    octx.beginPath();
    octx.moveTo(ix, iy);
    octx.lineTo(ix + cSpan, iy);
    octx.lineTo(ix + cSpan * 0.48, iy + cSpan * 0.48);
    octx.lineTo(ix, iy + cSpan);
    octx.closePath();
    octx.fill();

    octx.fillStyle = `rgba(221, 214, 254, ${(0.64 * pAlpha).toFixed(3)})`;
    octx.beginPath();
    octx.moveTo(ix + iw, iy);
    octx.lineTo(ix + iw - cSpan, iy);
    octx.lineTo(ix + iw - cSpan * 0.46, iy + cSpan * 0.46);
    octx.lineTo(ix + iw, iy + cSpan);
    octx.closePath();
    octx.fill();

    octx.fillStyle = `rgba(186, 230, 253, ${(0.64 * pAlpha).toFixed(3)})`;
    octx.beginPath();
    octx.moveTo(ix, iy + iw);
    octx.lineTo(ix, iy + iw - cSpan * 0.9);
    octx.lineTo(ix + cSpan * 0.46, iy + iw - cSpan * 0.46);
    octx.lineTo(ix + cSpan * 0.9, iy + iw);
    octx.closePath();
    octx.fill();

    octx.fillStyle = `rgba(125, 211, 252, ${(0.68 * pAlpha).toFixed(3)})`;
    octx.beginPath();
    octx.moveTo(ix + iw, iy + iw);
    octx.lineTo(ix + iw - cSpan, iy + iw);
    octx.lineTo(ix + iw - cSpan * 0.48, iy + iw - cSpan * 0.48);
    octx.lineTo(ix + iw, iy + iw - cSpan);
    octx.closePath();
    octx.fill();

    // 4. Crisp diagonal glass refraction streaks gliding across the crystal surface
    const streakGrad = octx.createLinearGradient(ix, iy, ix + iw * 0.72, iy + iw * 0.72);
    streakGrad.addColorStop(0, `rgba(255, 255, 255, ${(overlayState.streakAlpha * 1.15).toFixed(3)})`);
    streakGrad.addColorStop(0.55, `rgba(236, 254, 255, ${(overlayState.streakAlpha * 0.65).toFixed(3)})`);
    streakGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    octx.fillStyle = streakGrad;
    octx.beginPath();
    octx.moveTo(ix + iw * 0.08, iy + iw * 0.42);
    octx.lineTo(ix + iw * 0.42, iy + iw * 0.08);
    octx.lineTo(ix + iw * 0.58, iy + iw * 0.08);
    octx.lineTo(ix + iw * 0.08, iy + iw * 0.58);
    octx.closePath();
    octx.fill();

    octx.fillStyle = `rgba(224, 242, 254, ${(overlayState.streakAlpha * 0.78).toFixed(3)})`;
    octx.beginPath();
    octx.moveTo(ix + iw * 0.6, iy + iw * 0.92);
    octx.lineTo(ix + iw * 0.92, iy + iw * 0.6);
    octx.lineTo(ix + iw * 0.92, iy + iw * 0.72);
    octx.lineTo(ix + iw * 0.72, iy + iw * 0.92);
    octx.closePath();
    octx.fill();

    // 5. Crisp crystal miter lines + Layer 2 inner collar & diamond studs vs Layer 1 shoulder cracks
    octx.strokeStyle = 'rgba(255, 255, 255, 0.76)';
    octx.lineWidth = isThick ? 1.4 : 1.1;
    octx.beginPath();
    octx.moveTo(ix + 1, iy + 1);
    octx.lineTo(ix + bevel, iy + bevel);
    octx.moveTo(ix + iw - 1, iy + 1);
    octx.lineTo(ix + iw - bevel, iy + bevel);
    octx.moveTo(ix + 1, iy + iw - 1);
    octx.lineTo(ix + bevel, iy + iw - bevel);
    octx.moveTo(ix + iw - 1, iy + iw - 1);
    octx.lineTo(ix + iw - bevel, iy + iw - bevel);
    octx.stroke();

    if (isThick) {
      const outerCollarW = iw - bevel * 2 + 1;
      if (outerCollarW > 1) {
        octx.strokeStyle = 'rgba(224, 242, 254, 0.88)';
        octx.lineWidth = 1.7;
        drawRoundedRect(octx, ix + bevel - 0.5, iy + bevel - 0.5, outerCollarW, outerCollarW, Math.min(6, outerCollarW / 2));
        octx.stroke();
      }

      const innerCollarW = iw - bevel * 2 - 3;
      if (innerCollarW > 1) {
        octx.strokeStyle = 'rgba(14, 116, 144, 0.45)';
        octx.lineWidth = 1.05;
        drawRoundedRect(octx, ix + bevel + 1.5, iy + bevel + 1.5, innerCollarW, innerCollarW, Math.min(5, innerCollarW / 2));
        octx.stroke();
      }

      const stud = Math.max(2.5, iw * 0.045);
      const studOffsets: Array<[number, number]> = [
        [ix + bevel, iy + bevel],
        [ix + iw - bevel, iy + bevel],
        [ix + bevel, iy + iw - bevel],
        [ix + iw - bevel, iy + iw - bevel],
      ];
      for (const [sx, sy] of studOffsets) {
        octx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        octx.beginPath();
        octx.moveTo(sx, sy - stud);
        octx.lineTo(sx + stud, sy);
        octx.lineTo(sx, sy + stud);
        octx.lineTo(sx - stud, sy);
        octx.closePath();
        octx.fill();
      }

      octx.fillStyle = 'rgba(240, 249, 255, 0.58)';
      octx.beginPath();
      octx.moveTo(ix + iw * 0.16, iy + iw - 1);
      octx.quadraticCurveTo(ix + iw * 0.34, iy + iw - bevel * 0.6, ix + iw * 0.5, iy + iw - bevel * 0.3);
      octx.quadraticCurveTo(ix + iw * 0.68, iy + iw - bevel * 0.64, ix + iw * 0.84, iy + iw - 1);
      octx.closePath();
      octx.fill();
    } else {
      const traceShoulderCracks = (ox: number, oy: number) => {
        octx.beginPath();
        octx.moveTo(ix + iw * 0.08 + ox, iy + iw * 0.84 + oy);
        octx.lineTo(ix + iw * 0.25 + ox, iy + iw * 0.74 + oy);
        octx.lineTo(ix + iw * 0.34 + ox, iy + iw * 0.82 + oy);
        octx.moveTo(ix + iw * 0.25 + ox, iy + iw * 0.74 + oy);
        octx.lineTo(ix + iw * 0.19 + ox, iy + iw * 0.58 + oy);

        octx.moveTo(ix + iw * 0.91 + ox, iy + iw * 0.16 + oy);
        octx.lineTo(ix + iw * 0.75 + ox, iy + iw * 0.25 + oy);
        octx.lineTo(ix + iw * 0.68 + ox, iy + iw * 0.17 + oy);
        octx.moveTo(ix + iw * 0.75 + ox, iy + iw * 0.25 + oy);
        octx.lineTo(ix + iw * 0.82 + ox, iy + iw * 0.39 + oy);
        octx.stroke();
      };
      octx.lineCap = 'round';
      octx.lineJoin = 'round';
      octx.strokeStyle = 'rgba(12, 74, 110, 0.58)';
      octx.lineWidth = 1.75;
      traceShoulderCracks(0.4, 0.7);

      octx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      octx.lineWidth = 1.1;
      traceShoulderCracks(-0.3, -0.4);
    }

    octx.restore();

    // 6. Crisp sapphire outer crystal rim + bright glass inner highlight edge
    octx.strokeStyle = isThick ? '#0369a1' : 'rgba(7, 89, 133, 0.84)';
    octx.lineWidth = Math.max(1.8, iw * overlayState.rimWidthFactor);
    drawRoundedRect(octx, ix, iy, iw, iw, r);
    octx.stroke();

    octx.strokeStyle = isThick ? 'rgba(255, 255, 255, 0.96)' : 'rgba(224, 242, 254, 0.9)';
    octx.lineWidth = isThick ? 1.6 : 1.2;
    drawRoundedRect(octx, ix + 1.4, iy + 1.4, iw - 2.8, iw - 2.8, Math.max(6, r - 1.2));
    octx.stroke();
  });

  if (sprite) {
    ctx.drawImage(sprite, cellX, cellY, cellSize, cellSize);
  }

  // Living crystal shimmer pass: periodic diagonal prism glint + twinkling frost starlets above the glass
  const ix = cellX + 2;
  const iy = cellY + 2;
  const iw = cellSize - 4;
  const shimmer = computeCrystalIceShimmer(time, cellX * 0.08 + cellY * 0.06, layers);

  if (SHOW_LIGHT_STREAKS && shimmer.sheenAlpha > 0.02) {
    ctx.save();
    drawRoundedRect(ctx, ix, iy, iw, iw, Math.max(7, iw * 0.16));
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    const sweepOffset = -iw * 0.45 + shimmer.sheenProgress * iw * 1.9;
    const bandW = iw * 0.24;
    ctx.fillStyle = `rgba(224, 242, 254, ${(shimmer.sheenAlpha * 0.72).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(ix + sweepOffset, iy - 2);
    ctx.lineTo(ix + sweepOffset + bandW, iy - 2);
    ctx.lineTo(ix + sweepOffset + bandW - iw * 0.55, iy + iw + 2);
    ctx.lineTo(ix + sweepOffset - iw * 0.55, iy + iw + 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Primary upper-right crystal corner starlet
  ctx.save();
  ctx.translate(ix + iw - 7, iy + 7);
  ctx.globalAlpha = shimmer.primaryStarAlpha;
  drawCachedFourPointStar(ctx, 2.5 + shimmer.primaryStarScale * 2.4, '#ffffff');
  ctx.restore();

  // Secondary lower-left crystal starlet on Thick Layer-2 Crystal Ice
  if (shimmer.secondaryStarAlpha > 0.02) {
    ctx.save();
    ctx.translate(ix + 7.5, iy + iw - 7.5);
    ctx.globalAlpha = shimmer.secondaryStarAlpha;
    drawCachedFourPointStar(ctx, 1.9 + shimmer.secondaryStarScale * 2.0, '#bae6fd');
    ctx.restore();
  }
}
