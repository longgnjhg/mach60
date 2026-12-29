import { COLOR_BOMB_LIGHTNING_THICKNESS_SCALE } from '../game/lightningBolt';
import { buildTargetGuide, type TargetGuide } from '../game/targetGuide';
import { buildMoveGuide, type MoveGuide } from '../game/moveGuide';
import {
  mapClientPointToCell,
  measureHudLayoutInsets,
  needsCanvasResize,
  resolveCanvasViewportBox,
} from '../game/viewport';
import React, { useEffect, useImperativeHandle, useRef } from 'react';
import {
  AMBIENT_BACKDROP_MULTIPLIER,
  ANIMATION_SPEED_SCALE,
  BOARD_ENTRY_SECONDS,
  computeAutoPlayDelay,
  computeBoardEntryPose,
  computeBoardWaveDelay,
  computeColumnCompressionWave,
  computeDragMagneticSnap,
  computeDragPullPhysics,
  computeDragReleaseImpulse,
  computeDragTargetCell,
  computeEntryDelayStep,
  computeHoverSpringImpulse,
  computeLandingBounce,
  squashVelocity,
  computeLandingLateralRipple,
  computeNeighborRipple,
  computeRevertBounceState,
  computeRushUrgencyStep,
  computeScaledEffectCount,
  computeSelectSpringImpulse,
  computeSpecialShockwavePush,
  computeSugarCrushStepSpec,
  computeSwapArcState,
  computeSwapHandoff,
  type SwapHandoff,
  computeShuffleGlide,
  computeSwapSettleSpring,
  planShuffleGlides,
  SHUFFLE_GLIDE_SECONDS,
  type ShuffleGlide,
  swapDuration,
  PARTICLE_SIZE_MULTIPLIER,
  POP_RELEASE,
  scaleAnimationDt,
  stepDampedSpring,
  stepDiagonalSlide,
  stepGravityFall,
  stepTitleCandyPhysics,
  SUGAR_CRUSH_POINTS_PER_MOVE,
  WRAPPED_PRE_EXPLOSION_SHAKE_DURATION,
  SPECIAL_IMPLOSION_DURATION,
} from '../game/animation';
import { findNextHintMove, findSmartBestMove } from '../game/bot';
import {
  applyBooster,
  applyGravityAndRefill,
  refillFinishedBoard,
  applyWinStreakBonuses,
  areAdjacent,
  areObjectivesComplete,
  calculateStars,
  canDetonateSingleSpecial,
  chooseBrushStripe,
  collectFishFlightObstacleShakeTargets,
  collectObstaclesNearExplosion,
  computeExplosionImpulses,
  computeFeverMultiplier,
  createBoard,
  detectCombo,
  detonateSingleSpecial,
  executeFeverOverdrive,
  FISH_FLIGHT_DURATION,
  findHintMove,
  findMatches,
  findValidMoves,
  isSwappableCell,
  isValidSwap,
  previewComboLightningTargets,
  previewSwapOutcome,
  resolveCombo,
  resolveDropTargets,
  resolveFishStrikes,
  resolveMatches,
  selectCandyUfoTargets,
  selectMagicWandTargets,
  shuffleBoard,
  spreadChocolateAfterTurn,
  swapCandiesInPlace,
  reservePieceIds,
} from '../game/engine';
import type { BoardSnapshot } from '../game/heldRun';
import type { GameplayQuestDelta } from '../game/quests';
import {
  DEFAULT_GRAPHICS_SETTINGS,
  getEffectiveDpr,
  type GraphicsSettings,
} from '../game/graphics';
import { FrameGovernor } from '../game/frameGovernor';
import {
  computeImpactHitstop,
  computeKeyboardCursorStep,
  computeSmartFrameDelayMs,
} from '../game/gameFeel';
import {
  evaluateDynamicRushTimeBonus,
  type ForgeableSpecialType,
  getRushWaveForScore,
  RUSH_DURATION_SECONDS,
  RUSH_MAX_TIME_SECONDS,
  seedInitialRushTumblingObstacles,
  type RushTimeBonusInput,
  type RushTumbleSpawnConfig,
} from '../game/rushMode';
import {
  collectSugarCrushStripedBlastCells,
  HAMMER_STRIKE_DELAY,
  computeSugarCrushFlightPlan,
  MAX_TOP_PANEL_FLYERS,
  type SugarCrushMoveFlightItem,
} from '../game/practicalEffects';
import {
  type BoardMetrics,
  CANDY_PALETTE,
  computeBoardMetrics,
  computeHudBottomOffset,
  lerpBoardMetrics,
  lessonPanelReserve,
  drawGlossyCandy,
  drawWorldBackdrop,
  GameVfxState,
  getBokehGlowStamp,
  type ObstacleShakeOverlay,
  renderFlyerOverlay,
  renderGameFrame,
  renderPostProcessingPass,
  renderVfxParticles,
  SHOW_CANDY_LANDING_EFFECTS,
} from '../game/renderer';
import { warmSkyVfx } from '../game/skyVfx';
import { practiceWinCallout } from '../game/practiceGuide';
import {
  canQueueSwap, findCandy, findCandyAtPoint, locateQueuedSwap, queueSwap, stepHurry, type QueuedSwap,
} from '../game/swapQueue';
import type { ComebackSpecial } from '../game/comeback';
import { WIN_WAVE_SECONDS } from '../game/winWave';
import { isNearMiss, summarizeGoals, type GoalResult } from '../game/runSummary';
import { colToStereoPan, soundEngine } from '../game/sound';
import { getSpriteLoadVersion, preloadCoreSprites } from '../game/spriteAtlas';
import {
  findHighlightCellsForStep,
  isStepAllowedSwap,
  PRAISE_SECONDS,
  findSpecialShot,
  hasSpecialOnBoard,
  previewSpecialShot,
  type SpecialShot,
  type TutorialStep,
} from '../game/tutorial';
import {
  applyBossLicoriceCurse,
  BOSS_ATTACK_INTERVAL,
  BOSS_HEAVY_HIT_DAMAGE,
  BOSS_MAX_HP,
  computeBossComboBurstDamage,
  computeBossMatchDamage,
  evaluateDuelOutcome,
  getBossCurseCount,
  isBossEnraged,
  nextBossCurseCounter,
  pickBossThrows,
  pickDuelBotMove,
  type DuelOutcome,
  type DuelTurnOwner,
} from '../game/sugarModes';
import type {
  BoosterId,
  CandyColor,
  ComboKind,
  GameShellState,
  GridCell,
  GridPos,
  LevelConfig,
  MatchGroup,
  PendingFishStrike,
  ResolutionEffect,
  SpecialType,
  SugarGameMode,
  TutorialBoardHighlight,
  VisualThemeId,
} from '../game/types';

export type TutorialCanvasEvent =
  /** The right move just landed; the board is still settling. */
  | { type: 'swap-landed' }
  | { type: 'swap-completed'; from: GridPos; to: GridPos; isCombo: boolean; firedSpecial: boolean }
  /** The swap that fires the lesson's special right now, or null when the board has none. */
  | { type: 'special-shot'; shot: SpecialShot | null }
  /** The special the lesson is about went off some other way, such as in a chain. */
  | { type: 'special-gone' }
  | { type: 'booster-used'; booster: BoosterId; target: GridPos | null }
  | { type: 'locked-move-blocked' };

export interface HudSnapshot {
  score: number;
  movesLeft: number;
  objectives: Record<string, number>;
  feverMeter: number;
  feverMultiplier: number;
  sugarCrushBonus: number;
  sugarCrushActive: boolean;
  hintAvailable: boolean;
  timeLeft?: number;
  bonusTimeEarned?: number;
  rushWave?: number;
  rushWaveTitle?: string;
  rushScoreMultiplier?: number;
  rushWaveProgressPct?: number;
  rushObstaclesCleared?: number;
  rushLastBonus?: { seconds: number; reason: string; isClutch: boolean; seq: number } | null;
  activeCascade?: number;
  comboPreview?: ComboKind | null;
  forgePreview?: ForgeableSpecialType | null;
  sugarMode?: SugarGameMode;
  bossHp?: number;
  bossMaxHp?: number;
  bossTurnCounter?: number;
  bossHitSeq?: number;
  bossEnraged?: boolean;
  /** A combo landed this turn: his curse starts counting from the top. */
  bossStunned?: boolean;
  duelTurn?: DuelTurnOwner;
  duelYouScore?: number;
  duelBotScore?: number;
  duelLastGain?: { owner: DuelTurnOwner; points: number; seq: number } | null;
}

export interface RunOutcome {
  won: boolean;
  score: number;
  stars: number;
  movesUsed: number;
  movesLeft: number;
  maxCascade: number;
  objectivesCompleted: number;
  objectivesTotal: number;
  isRushMode?: boolean;
  bonusTimeEarned?: number;
  rushWaveReached?: number;
  rushObstaclesCleared?: number;
  /** The part of a Rush run's moves that Auto made, 0..1. */
  autoShare?: number;
  sugarCrushBonus?: number;
  sugarMode?: SugarGameMode;
  bossHpRemaining?: number;
  bossMaxHp?: number;
  duelYouScore?: number;
  duelBotScore?: number;
  duelResult?: DuelOutcome;
  goals?: GoalResult[];
}

export interface GameCanvasHandle {
  resetLevel: (level: LevelConfig) => void;
  addExtraMoves: (amount: number) => void;
  /** The run as it stands, for keeping across a trip to the web checkout. */
  snapshotRun: () => BoardSnapshot;
  /** Puts a kept run back on a board of the same level. False if it does not fit. */
  restoreRun: (snapshot: BoardSnapshot) => boolean;
  requestHint: () => boolean;
  triggerInstantBooster: (booster: BoosterId) => boolean;
  triggerFeverBlast: () => boolean;
  getFirstValidMove: () => { from: GridPos; to: GridPos } | null;
  finishZenSession: () => void;
  shuffleZenBoard: () => boolean;
}

interface GameCanvasProps {
  shellState: GameShellState;
  modalOpen: boolean;
  level: LevelConfig;
  visualTheme: VisualThemeId;
  graphicsSettings?: GraphicsSettings;
  winStreak: number;
  /** Specials given at the start of a try that follows several losses in a row. */
  comeback?: readonly ComebackSpecial[];
  armedBooster: BoosterId | null;
  autoPlay?: boolean;
  onAutoPlayInterrupt?: () => void;
  onHudChange: (snapshot: HudSnapshot) => void;
  onBoosterConsumed: (booster: BoosterId) => void;
  onBoosterCancel: () => void;
  onRunFinished: (outcome: RunOutcome) => void;
  onGameplayQuestEvent?: (delta: GameplayQuestDelta) => void;
  tutorialStep?: TutorialStep | null;
  spotlightedObjectiveId?: string | null;
  targetIndex?: number;
  onTargetGuide?: (guide: TargetGuide | null) => void;
  onTutorialEvent?: (event: TutorialCanvasEvent) => void;
  /** Keeps the board clear of the coach's spot while the finish banner is there. */
  lessonBannerOpen?: boolean;
}

type BoardPhase =
  | 'idle'
  | 'swapping'
  | 'reverting'
  | 'lightning-charge'
  | 'ufo-flight'
  | 'fish-flight'
  | 'explosion-telegraph'
  | 'resolving'
  | 'falling'
  | 'sugar-crush'
  | 'losing'
  | 'winning'
  | 'ended';

interface PendingSugarCrushFlightItem extends SugarCrushMoveFlightItem {
  color: CandyColor;
  launched: boolean;
  landed: boolean;
  detonated: boolean;
}

/** How long the Color Bomb takes to fly from its button to the board. */
const BOMB_FLIGHT_SECONDS = 0.44;

interface PendingSugarCrush {
  movesStart: number;
  totalSteps: number;
  stepIndex: number;
  timer: number;
  bonusAcc: number;
  candidates: GridPos[];
  stage: 'flying' | 'detonating' | 'settling';
  elapsed: number;
  flightItems: PendingSugarCrushFlightItem[];
  detonateDelay: number;
  detonateInterval: number;
  detonateIndex: number;
}

interface PendingUfo {
  targets: GridPos[];
  elapsed: number;
  duration: number;
  beamedCount: number;
  onDetonate: () => void;
}

interface PendingLightning {
  origin: GridPos;
  targets: GridPos[];
  elapsed: number;
  flightDuration: number;
  shakeDuration: number;
  radiusCells: number;
  onDetonate: () => void;
}

interface PendingFish {
  strike: PendingFishStrike;
  elapsed: number;
  duration: number;
}

interface PendingExplosion {
  blastCenters: GridPos[];
  shakeTargets: GridPos[];
  wrappedTargets?: GridPos[];
  elapsed: number;
  duration: number;
  onDetonate: () => void;
}

interface TitleCandy {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vyOffset: number;
  size: number;
  color: CandyColor;
  special: 'none' | 'striped-h' | 'striped-v' | 'fish' | 'wrapped';
  phase: number;
}

function snapshotBoardCandies(
  grid: GridCell[][],
): Map<string, { color: CandyColor; special: SpecialType }> {
  const map = new Map<string, { color: CandyColor; special: SpecialType }>();
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const piece = grid[r][c].candy;
      if (piece) {
        map.set(`${r},${c}`, { color: piece.color, special: piece.special });
      }
    }
  }
  return map;
}

function buildSpecialImplosionMap(
  matches: MatchGroup[],
  metrics: BoardMetrics,
): Map<string, { x: number; y: number }> {
  const map = new Map<string, { x: number; y: number }>();
  for (const m of matches) {
    if (m.spawnSpecial === 'none') continue;
    const tx = metrics.originX + (m.spawnPos.col + 0.5) * metrics.cellSize;
    const ty = metrics.originY + (m.spawnPos.row + 0.5) * metrics.cellSize;
    for (const pos of m.cells) {
      if (pos.row === m.spawnPos.row && pos.col === m.spawnPos.col) continue;
      map.set(`${pos.row},${pos.col}`, { x: tx, y: ty });
    }
  }
  return map;
}

export const GameCanvas = React.forwardRef<GameCanvasHandle, GameCanvasProps>(
  function GameCanvas(
    {
      shellState,
      modalOpen,
      level,
      visualTheme,
      graphicsSettings = DEFAULT_GRAPHICS_SETTINGS,
      winStreak,
      comeback,
      armedBooster,
      autoPlay = false,
      onAutoPlayInterrupt,
      onHudChange,
      onBoosterConsumed,
      onBoosterCancel,
      onRunFinished,
      onGameplayQuestEvent,
      tutorialStep = null,
      lessonBannerOpen = false,
      spotlightedObjectiveId = null,
      targetIndex = 0,
      onTargetGuide,
      onTutorialEvent,
    },
    ref,
  ) {
    const [governor] = React.useState(() => new FrameGovernor());
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const flyerCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const resizeFnRef = useRef<(() => void) | null>(null);
    const wakeLoopRef = useRef<(() => void) | null>(null);
    const propsRef = useRef({
      shellState,
      modalOpen,
      level,
      visualTheme,
      graphicsSettings,
      winStreak,
      comeback,
      armedBooster,
      autoPlay,
      onAutoPlayInterrupt,
      onHudChange,
      onBoosterConsumed,
      onBoosterCancel,
      onRunFinished,
      onGameplayQuestEvent,
      tutorialStep,
      lessonBannerOpen,
      spotlightedObjectiveId,
      targetIndex,
      onTargetGuide,
      onTutorialEvent,
    });
    propsRef.current = {
      shellState,
      modalOpen,
      level,
      visualTheme,
      graphicsSettings,
      winStreak,
      comeback,
      armedBooster,
      autoPlay,
      onAutoPlayInterrupt,
      onHudChange,
      onBoosterConsumed,
      onBoosterCancel,
      onRunFinished,
      onGameplayQuestEvent,
      tutorialStep,
      lessonBannerOpen,
      spotlightedObjectiveId,
      targetIndex,
      onTargetGuide,
      onTutorialEvent,
    };

    const simRef = useRef<{
      grid: GridCell[][];
      fallVelocities: Map<number, number>;
      slideVelocities: Map<number, number>;
      scaleVelocities: Map<number, { vx: number; vy: number }>;
      /** Seconds until each arriving candy touches down, including its stagger. */
      entryDelays: Map<number, number>;
      shuffleGlides: Map<number, ShuffleGlide>;
      /** What a booster sets off once it reaches the board, and the seconds until then. */
      pendingImpact: { wait: number; hiddenCandyId?: number; land: () => void } | null;
      metrics: BoardMetrics;
      vfx: GameVfxState;
      phase: BoardPhase;
      phaseTimer: number;
      selected: GridPos | null;
      hovered: GridPos | null;
      cursor: GridPos | null;
      cursorFromPointer: boolean;
      /** The board is laid out to leave room for the lesson panel. */
      lessonLayout: boolean;
      /** Board growing back to full size once a lesson closes. */
      layoutGlide: { from: BoardMetrics; to: BoardMetrics; time: number } | null;
      dragStart: { cell: GridPos; candyId: number | undefined; x: number; y: number } | null;
      dragTarget: GridPos | null;
      queuedSwap: QueuedSwap | null;
      /** Speed of the board: above 1 while a queued swap waits for it to settle. */
      hurry: number;
      swapPair: {
        a: GridPos;
        b: GridPos;
        progress: number;
        isCombo: boolean;
        handoff?: SwapHandoff;
        rejectFlashed?: boolean;
      } | null;
      pendingLightning: PendingLightning | null;
      pendingUfo: PendingUfo | null;
      pendingFish: PendingFish[];
      pendingExplosion: PendingExplosion | null;
      pendingSugarCrush: PendingSugarCrush | null;
      sugarCrushBonus: number;
      sugarCrushMovesStart: number | null;
      score: number;
      earnedStars: number;
      movesLeft: number;
      movesTotal: number;
      objectives: Record<string, number>;
      cascade: number;
      maxCascade: number;
      feverMeter: number;
      feverOverdriveArmed: boolean;
      idleTime: number;
      hint: { from: GridPos; to: GridPos } | null;
      timeLeft: number;
      bonusTimeEarned: number;
      rushWave: number;
      rushObstaclesCleared: number;
      /** Swaps made this run, and how many of them Auto made. */
      swapsMade: number;
      autoSwapsMade: number;
      rushLastBonus: { seconds: number; reason: string; isClutch: boolean; seq: number } | null;
      rushBonusSeq: number;
      lastTickSec: number;
      comboPreview: ComboKind | null;
      forgePreview: ForgeableSpecialType | null;
      botDelay: number;
      botQueued: { from: GridPos; to: GridPos } | null;
      lastTrailPos: { x: number; y: number } | null;
      titleCandies: TitleCandy[];
      titlePointer: { x: number; y: number } | null;
      levelId: number;
      dispenserCounts: Record<number, number>;
      viewportW: number;
      viewportH: number;
      chocolateDamagedThisTurn: boolean;
      turnMoveExecuted: boolean;
      completedObjectiveIds: Set<string>;
      physicsActive: boolean;
      gridVersion: number;
      cachedObjectivesSnapshot: Record<string, number>;
      lastObjectivesLevelId: number;
      cachedDropLevel: LevelConfig | null;
      cachedHasDropObjective: boolean;
      cachedHighlightStep: TutorialStep | null;
      cachedHighlightGridVersion: number;
      cachedHighlightResult: TutorialBoardHighlight | null;
      cachedObjectiveCoords: Map<string, { x: number; y: number; size?: number }> | null;
      cachedObjectiveCoordsLevel: LevelConfig | null;
      cachedObjectiveCoordsW: number;
      cachedObjectiveCoordsH: number;
      cachedObjectiveCoordsCount: number;
      bossHp: number;
      bossMaxHp: number;
      bossTurnCounter: number;
      bossHitSeq: number;
      bossEnraged: boolean;
      bossStunned: boolean;
      duelTurn: DuelTurnOwner;
      duelYouScore: number;
      duelBotScore: number;
      duelLastGain: { owner: DuelTurnOwner; points: number; seq: number } | null;
      duelGainSeq: number;
      duelBotTimer: number;
      duelBotMove: { from: GridPos; to: GridPos } | null;
    }>({
      grid: (() => {
        const initialGrid = createBoard(level);
        if (level.isRushMode) seedInitialRushTumblingObstacles(initialGrid);
        return initialGrid;
      })(),
      fallVelocities: new Map(),
      slideVelocities: new Map(),
      scaleVelocities: new Map(),
      entryDelays: new Map(),
      shuffleGlides: new Map(),
      pendingImpact: null,
      metrics: computeBoardMetrics(1280, 800, level.rows, level.cols),
      vfx: new GameVfxState(),
      phase: 'idle',
      phaseTimer: 0,
      selected: null,
      hovered: null,
      cursor: null,
      cursorFromPointer: false,
      lessonLayout: false,
      layoutGlide: null,
      dragStart: null,
      dragTarget: null,
      queuedSwap: null,
      hurry: 1,
      swapPair: null,
      pendingLightning: null,
      pendingUfo: null,
      pendingFish: [],
      pendingExplosion: null,
      pendingSugarCrush: null,
      sugarCrushBonus: 0,
      sugarCrushMovesStart: null,
      score: 0,
      earnedStars: 0,
      movesLeft: level.moves,
      movesTotal: level.moves,
      objectives: {},
      cascade: 0,
      maxCascade: 1,
      feverMeter: 0,
      feverOverdriveArmed: true,
      idleTime: 0,
      hint: null,
      timeLeft: level.isRushMode ? level.rushDurationSeconds ?? RUSH_DURATION_SECONDS : 0,
      bonusTimeEarned: 0,
      rushWave: 1,
      rushObstaclesCleared: 0,
      swapsMade: 0,
      autoSwapsMade: 0,
      rushLastBonus: null,
      rushBonusSeq: 0,
      lastTickSec: 11,
      comboPreview: null,
      forgePreview: null,
      botDelay: 0,
      botQueued: null,
      lastTrailPos: null,
      titleCandies: [],
      titlePointer: null,
      levelId: level.id,
      dispenserCounts: {},
      viewportW: 1280,
      viewportH: 800,
      chocolateDamagedThisTurn: false,
      turnMoveExecuted: false,
      completedObjectiveIds: new Set(),
      physicsActive: true,
      gridVersion: 1,
      cachedObjectivesSnapshot: {},
      lastObjectivesLevelId: -1,
      cachedDropLevel: null,
      cachedHasDropObjective: false,
      cachedHighlightStep: null,
      cachedHighlightGridVersion: -1,
      cachedHighlightResult: null,
      cachedObjectiveCoords: null,
      cachedObjectiveCoordsLevel: null,
      cachedObjectiveCoordsW: 0,
      cachedObjectiveCoordsH: 0,
      cachedObjectiveCoordsCount: -1,
      bossHp: level.bossMaxHp ?? BOSS_MAX_HP,
      bossMaxHp: level.bossMaxHp ?? BOSS_MAX_HP,
      bossTurnCounter: BOSS_ATTACK_INTERVAL,
      bossHitSeq: 0,
      bossEnraged: false,
      bossStunned: false,
      duelTurn: 'you',
      duelYouScore: 0,
      duelBotScore: 0,
      duelLastGain: null,
      duelGainSeq: 0,
      duelBotTimer: 0,
      duelBotMove: null,
    });

    const getCachedHasDropObjective = (curLvl: LevelConfig): boolean => {
      const s = simRef.current;
      if (s.cachedDropLevel !== curLvl) {
        s.cachedDropLevel = curLvl;
        s.cachedHasDropObjective = curLvl.objectives.some((o) => o.kind.type === 'drop');
      }
      return s.cachedHasDropObjective;
    };

    // Taps and swipes also park the keyboard cursor so arrow keys carry on from there, but its
    // brackets only help keyboard players and booster aiming.
    const visibleCursor = (): GridPos | null => {
      const s = simRef.current;
      return s.cursorFromPointer && !propsRef.current.armedBooster ? null : s.cursor;
    };

    const getCachedTutorialHighlight = (
      step: TutorialStep | null | undefined,
      grid: GridCell[][],
    ): TutorialBoardHighlight | null => {
      const s = simRef.current;
      const normalizedStep = step ?? null;
      if (
        s.cachedHighlightStep !== normalizedStep ||
        s.cachedHighlightGridVersion !== s.gridVersion
      ) {
        s.cachedHighlightStep = normalizedStep;
        s.cachedHighlightGridVersion = s.gridVersion;
        s.cachedHighlightResult = findHighlightCellsForStep(normalizedStep, grid);
      }
      return s.cachedHighlightResult;
    };

    const getObjectiveTargetCoords = (): Map<string, { x: number; y: number; size?: number }> => {
      const s = simRef.current;
      const curLvl = propsRef.current.level;
      if (
        s.cachedObjectiveCoords &&
        s.cachedObjectiveCoords.size > 0 &&
        s.cachedObjectiveCoordsLevel === curLvl &&
        s.cachedObjectiveCoordsCount === curLvl.objectives.length &&
        s.cachedObjectiveCoordsW === s.viewportW &&
        s.cachedObjectiveCoordsH === s.viewportH
      ) {
        return s.cachedObjectiveCoords;
      }
      const map = new Map<string, { x: number; y: number; size?: number }>();
      if (typeof document === 'undefined') return map;
      const nodes = document.querySelectorAll<HTMLElement>('[data-objective-id]');
      nodes.forEach((el) => {
        const id = el.dataset.objectiveId;
        if (!id) return;
        // The boss icon flinches on a hit. Its wrapper stays at the true destination.
        const well = id !== 'boss-hp' && el.firstElementChild instanceof HTMLElement ? el.firstElementChild : el;
        const rect = well.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          map.set(id, {
            x: rect.left + rect.width * 0.5,
            y: rect.top + rect.height * 0.5,
            size: Math.min(rect.width, rect.height),
          });
        }
      });
      if (map.size > 0) {
        s.cachedObjectiveCoords = map;
        s.cachedObjectiveCoordsLevel = curLvl;
        s.cachedObjectiveCoordsW = s.viewportW;
        s.cachedObjectiveCoordsH = s.viewportH;
        s.cachedObjectiveCoordsCount = curLvl.objectives.length;
      }
      return map;
    };

    const getHudElementCenter = (
      testIds: ReadonlyArray<string>,
      fallback?: { x: number; y: number },
    ): { x: number; y: number } | null => {
      if (typeof document !== 'undefined') {
        for (const id of testIds) {
          const el = document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
          }
        }
      }
      return fallback ?? null;
    };

    const emitObstacleSounds = (effects: ResolutionEffect[], cols: number) => {
      const hits: Array<{
        obstacle: import('../game/types').ObstacleType;
        col: number;
        remainingLayers?: number;
      }> = [];
      for (const ef of effects) {
        // The objective flyer is a visual receipt for the same hit.
        if (ef.type === 'obstacle-hit' && ef.damagedObstacle) {
          hits.push({ obstacle: ef.damagedObstacle, col: ef.col, remainingLayers: ef.remainingLayers });
        }
      }
      if (hits.length > 0) {
        soundEngine.playObstacleBurst(hits, cols);
      }
    };

    const markChocolateDamaged = (effects: ResolutionEffect[]) => {
      const s = simRef.current;
      if (effects.some((ef) => ef.damagedObstacle === 'chocolate' || ef.obstacle === 'chocolate')) {
        s.chocolateDamagedThisTurn = true;
      }
    };

    const checkNewlyCompletedObjectives = () => {
      const s = simRef.current;
      const curLvl = propsRef.current.level;
      if (curLvl.objectives.length <= 1 || curLvl.isRushMode || s.phase === 'ended') return;
      let anyNew = false;
      for (const obj of curLvl.objectives) {
        if (s.completedObjectiveIds.has(obj.id)) continue;
        const done =
          obj.kind.type === 'score'
            ? s.score >= obj.target
            : (s.objectives[obj.id] ?? 0) >= obj.target;
        if (done) {
          s.completedObjectiveIds.add(obj.id);
          anyNew = true;
        }
      }
      if (anyNew && !areObjectivesComplete(curLvl.objectives, s.objectives, s.score)) {
        soundEngine.playTargetComplete();
        s.vfx.spawnObjectiveCompleteBurst(s.metrics);
        s.vfx.ingestEffects(
          [
            {
              type: 'callout',
              row: Math.max(1.2, curLvl.rows * 0.32),
              col: (curLvl.cols - 1) * 0.5,
              text: 'TARGET CLEAR!',
            },
          ],
          s.metrics,
          52,
        );
        // Subtle celebratory jelly pop across upper-board candies
        s.physicsActive = true;
        const maxRow = Math.min(s.grid.length, Math.ceil(curLvl.rows * 0.6));
        for (let r = 0; r < maxRow; r++) {
          for (let c = 0; c < s.grid[r].length; c++) {
            const candy = s.grid[r][c]?.candy;
            if (!candy) continue;
            const prev = s.scaleVelocities.get(candy.id);
            s.scaleVelocities.set(candy.id, {
              vx: (prev?.vx ?? 0) + 1.35,
              vy: (prev?.vy ?? 0) - 1.35,
            });
            candy.blastVy = (candy.blastVy ?? 0) - 0.85;
          }
        }
      }
    };

    const kickScaleSpring = (id: number, vxDelta: number, vyDelta: number) => {
      const { scaleVelocities } = simRef.current;
      const prev = scaleVelocities.get(id);
      scaleVelocities.set(id, {
        vx: (prev?.vx ?? 0) + vxDelta,
        vy: (prev?.vy ?? 0) + vyDelta,
      });
    };

    /** Squashes a candy by this much, over a few frames. */
    const squashCandy = (id: number, x: number, y: number) => {
      const { scaleVelocities } = simRef.current;
      const prev = scaleVelocities.get(id);
      scaleVelocities.set(id, { vx: squashVelocity(x, prev?.vx), vy: squashVelocity(y, prev?.vy) });
    };

    /** Works out the push `kick` gives the candies now, and returns a function that gives it to them. */
    const holdKick = (kick: () => void) => {
      const { grid, scaleVelocities, vfx } = simRef.current;
      const pieces = grid.flat().flatMap(({ candy }) => (candy ? [candy] : []));
      const read = () => pieces.map((piece) => {
        const scale = scaleVelocities.get(piece.id);
        return [piece.blastVx ?? 0, piece.blastVy ?? 0, piece.blastRotVel ?? 0, scale?.vx ?? 0, scale?.vy ?? 0];
      });
      const push = (values: number[][], sign: number) => pieces.forEach((piece, i) => {
        const [x, y, spin, sx, sy] = values[i];
        if (!(x || y || spin || sx || sy)) return;
        piece.blastVx = (piece.blastVx ?? 0) + sign * x;
        piece.blastVy = (piece.blastVy ?? 0) + sign * y;
        piece.blastRotVel = (piece.blastRotVel ?? 0) + sign * spin;
        kickScaleSpring(piece.id, sign * sx, sign * sy);
      });
      const before = read();
      const { camZoom, camZoomVel } = vfx;
      kick();
      const kicks = read().map((values, i) => values.map((value, k) => value - before[i][k]));
      const zoom = vfx.camZoom - camZoom;
      const zoomVel = vfx.camZoomVel - camZoomVel;
      push(kicks, -1);
      vfx.camZoom = camZoom;
      vfx.camZoomVel = camZoomVel;
      return () => {
        push(kicks, 1);
        vfx.camZoom += zoom;
        vfx.camZoomVel += zoomVel;
        simRef.current.physicsActive = true;
      };
    };

    const applyExplosionForcesToGrid = (effects: ResolutionEffect[]) => {
      const s = simRef.current;
      s.physicsActive = true;
      const rows = s.grid.length;
      const cols = s.grid[0]?.length ?? 0;

      for (const eff of effects) {
        if (eff.type === 'explosion') {
          s.vfx.punchCameraZoom('explosion', Math.min(1.35, 0.72 + (eff.radius ?? 1.7) * 0.22));
          const impulses = computeExplosionImpulses(
            s.grid,
            eff.row,
            eff.col,
            eff.radius ?? 1.7,
            3, // x3 forces to items around explosion!
          );
          for (const imp of impulses) {
            const piece = s.grid[imp.row]?.[imp.col]?.candy;
            if (!piece || piece.id !== imp.id) continue;
            piece.blastVx = (piece.blastVx ?? 0) + imp.dvx;
            piece.blastVy = (piece.blastVy ?? 0) + imp.dvy;
            piece.blastRotVel = (piece.blastRotVel ?? 0) + imp.dRotVel;
            squashCandy(piece.id, imp.scaleKick * 1.18, -imp.scaleKick * 0.73);
          }
        } else if (eff.type === 'laser-h' || eff.type === 'laser-v') {
          // Perpendicular acoustic wake rattling candies flanking the laser corridor
          const isH = eff.type === 'laser-h';
          for (const side of [-1, 1] as const) {
            const limit = isH ? cols : rows;
            for (let idx = 0; idx < limit; idx++) {
              const r = isH ? eff.row + side : idx;
              const c = isH ? idx : eff.col + side;
              const piece = s.grid[r]?.[c]?.candy;
              if (!piece || Math.abs(piece.y - r) > 0.15) continue;
              const distAlong = isH ? Math.abs(c - eff.col) : Math.abs(r - eff.row);
              const falloff = Math.max(0.45, 1 - distAlong * 0.08);
              if (isH) {
                piece.blastVy = (piece.blastVy ?? 0) + side * 2.55 * falloff;
                piece.blastRotVel = (piece.blastRotVel ?? 0) + (idx % 2 === 0 ? 1 : -1) * 0.85 * falloff;
                squashCandy(piece.id, 0.12 * falloff, -0.11 * falloff);
              } else {
                piece.blastVx = (piece.blastVx ?? 0) + side * 2.55 * falloff;
                piece.blastRotVel = (piece.blastRotVel ?? 0) + side * 0.95 * falloff;
                squashCandy(piece.id, -0.11 * falloff, 0.12 * falloff);
              }
            }
          }
        } else if (eff.type === 'lightning') {
          s.vfx.punchCameraZoom('color-bomb', 1);
          // Radial electromagnetic recoil around Color Bomb origin + subtle neighbor jolt near strike cells
          const originImpulses = computeExplosionImpulses(s.grid, eff.row, eff.col, 2.3, 1.85);
          for (const imp of originImpulses) {
            const piece = s.grid[imp.row]?.[imp.col]?.candy;
            if (!piece || piece.id !== imp.id) continue;
            piece.blastVx = (piece.blastVx ?? 0) + imp.dvx;
            piece.blastVy = (piece.blastVy ?? 0) + imp.dvy;
            piece.blastRotVel = (piece.blastRotVel ?? 0) + imp.dRotVel;
            kickScaleSpring(piece.id, imp.scaleKick * 5.2, -imp.scaleKick * 5.2);
          }
          const lightningTargets: GridPos[] | undefined = eff.targets;
          if (lightningTargets && lightningTargets.length > 0) {
            const limit = Math.min(lightningTargets.length, 10);
            for (let ti = 0; ti < limit; ti++) {
              const strikePos: GridPos = lightningTargets[ti];
              for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
                const nr = strikePos.row + dr;
                const nc = strikePos.col + dc;
                const neighbor = s.grid[nr]?.[nc]?.candy;
                if (!neighbor || Math.abs(neighbor.y - nr) > 0.15) continue;
                neighbor.blastVx = (neighbor.blastVx ?? 0) + dc * 1.35;
                neighbor.blastVy = (neighbor.blastVy ?? 0) + dr * 1.35;
                neighbor.blastRotVel = (neighbor.blastRotVel ?? 0) + dc * 0.55;
                kickScaleSpring(neighbor.id, 1.2, -1.2);
              }
            }
          }
        } else if (
          eff.type === 'mystery-reveal' ||
          (eff.type === 'obstacle-hit' && (eff.remainingLayers ?? 0) === 0)
        ) {
          const isMystery = eff.type === 'mystery-reveal';
          const radius = isMystery ? 2.1 : 1.65;
          const strength = isMystery ? 0.92 : 0.62;
          const rMin = Math.max(0, eff.row - 2);
          const rMax = Math.min(rows - 1, eff.row + 2);
          const cMin = Math.max(0, eff.col - 2);
          const cMax = Math.min(cols - 1, eff.col + 2);
          for (let nr = rMin; nr <= rMax; nr++) {
            for (let nc = cMin; nc <= cMax; nc++) {
              const neighbor = s.grid[nr]?.[nc]?.candy;
              if (!neighbor || Math.abs(neighbor.y - nr) > 0.18) continue;
              const push = computeSpecialShockwavePush(nc - eff.col, nr - eff.row, radius, strength);
              if (!push.active) continue;
              neighbor.blastVx = (neighbor.blastVx ?? 0) + push.dvx;
              neighbor.blastVy = (neighbor.blastVy ?? 0) + push.dvy;
              neighbor.blastRotVel = (neighbor.blastRotVel ?? 0) + push.rotVel;
              kickScaleSpring(neighbor.id, push.scaleKick * 4.8, -push.scaleKick * 4.8);
            }
          }
        }
      }
    };

    const emitQuestDeltaFromEffects = (
      effects: ResolutionEffect[],
      cascade: number,
      specialsCreated = 0,
      isCombo = false,
    ) => {
      let candiesCleared = 0;
      let obstaclesCleared = 0;
      for (const ef of effects) {
        if (ef.type === 'clear') candiesCleared += 1;
        if (ef.obstacle) obstaclesCleared += 1;
      }
      const highCascades = cascade >= 3 ? 1 : 0;
      const combosTriggered = isCombo ? 1 : 0;
      if (
        candiesCleared > 0 ||
        obstaclesCleared > 0 ||
        specialsCreated > 0 ||
        combosTriggered > 0 ||
        highCascades > 0
      ) {
        propsRef.current.onGameplayQuestEvent?.({
          candiesCleared,
          obstaclesCleared,
          specialsCreated,
          combosTriggered,
          highCascades,
          maxCascade: cascade,
        });
      }
    };

    const emitHud = () => {
      const s = simRef.current;
      const curLvl = propsRef.current.level;
      const nowStars = calculateStars(s.score, curLvl.starThresholds);
      if (nowStars > s.earnedStars && propsRef.current.shellState === 'playing' && s.phase !== 'ended') {
        s.earnedStars = nowStars;
        soundEngine.playStarEarned(nowStars);
        const label =
          nowStars >= 3 ? '★★★ 3 STARS!' : nowStars === 2 ? '★★ 2 STARS!' : '★ 1 STAR!';
        s.vfx.ingestEffects(
          [{ type: 'callout', row: 2.2, col: (curLvl.cols - 1) * 0.5, text: label }],
          s.metrics,
          52,
        );
        // Tiered golden/prismatic starlight fanfare + radial celebration bounce across the board
        s.vfx.spawnStarUnlockFanfare(nowStars, s.metrics);
        s.physicsActive = true;
        const centerR = curLvl.rows * 0.34;
        const centerC = (curLvl.cols - 1) * 0.5;
        const bounceStrength = 1.2 + nowStars * 0.45;
        for (let r = 0; r < s.grid.length; r++) {
          for (let c = 0; c < s.grid[r].length; c++) {
            const candy = s.grid[r][c]?.candy;
            if (!candy) continue;
            const dist = Math.hypot(r - centerR, c - centerC);
            const falloff = Math.max(0.35, 1 - dist * 0.11);
            const prev = s.scaleVelocities.get(candy.id);
            s.scaleVelocities.set(candy.id, {
              vx: (prev?.vx ?? 0) + bounceStrength * falloff,
              vy: (prev?.vy ?? 0) - bounceStrength * falloff,
            });
            candy.blastVy = (candy.blastVy ?? 0) - 0.9 * falloff * (1 + nowStars * 0.25);
          }
        }
      }
      s.vfx.feverIntensity = s.feverMeter / 100;
      soundEngine.setFeverMode(s.feverMeter >= 65);
      const musicUrgency =
        s.phase === 'losing' || s.phase === 'winning' || s.phase === 'ended' || s.phase === 'sugar-crush' || curLvl.sugarMode === 'zen'
          ? 0
          : curLvl.isRushMode
            ? Math.max(0, Math.min(1, (18 - s.timeLeft) / 15))
            : s.movesLeft <= 5
              ? Math.max(0, Math.min(1, (6 - s.movesLeft) / 5))
              : 0;
      soundEngine.setMusicIntensity({ urgency: musicUrgency });
      const rushWaveState = curLvl.isRushMode ? getRushWaveForScore(s.score) : null;
      let objChanged = s.lastObjectivesLevelId !== curLvl.id;
      if (!objChanged) {
        for (const k in s.objectives) {
          if (s.objectives[k] !== s.cachedObjectivesSnapshot[k]) {
            objChanged = true;
            break;
          }
        }
      }
      if (objChanged) {
        s.lastObjectivesLevelId = curLvl.id;
        s.cachedObjectivesSnapshot = { ...s.objectives };
      }
      propsRef.current.onHudChange({
        score: s.score,
        movesLeft: s.movesLeft,
        objectives: s.cachedObjectivesSnapshot,
        feverMeter: Math.round(s.feverMeter),
        feverMultiplier: computeFeverMultiplier(s.feverMeter),
        sugarCrushBonus: s.sugarCrushBonus,
        sugarCrushActive: s.phase === 'sugar-crush',
        hintAvailable: s.hint !== null,
        timeLeft: curLvl.isRushMode ? s.timeLeft : undefined,
        bonusTimeEarned: curLvl.isRushMode ? s.bonusTimeEarned : undefined,
        rushWave: rushWaveState?.wave,
        rushWaveTitle: rushWaveState?.title,
        rushScoreMultiplier: rushWaveState?.scoreMultiplier,
        rushWaveProgressPct: rushWaveState?.progressPct,
        rushObstaclesCleared: curLvl.isRushMode ? s.rushObstaclesCleared : undefined,
        rushLastBonus: curLvl.isRushMode ? s.rushLastBonus : undefined,
        activeCascade: s.phase === 'idle' || s.phase === 'ended' ? 0 : s.cascade,
        comboPreview: s.comboPreview,
        forgePreview: s.forgePreview,
        sugarMode: curLvl.sugarMode,
        bossHp: curLvl.sugarMode === 'boss' ? s.bossHp : undefined,
        bossMaxHp: curLvl.sugarMode === 'boss' ? s.bossMaxHp : undefined,
        bossTurnCounter: curLvl.sugarMode === 'boss' ? s.bossTurnCounter : undefined,
        bossHitSeq: curLvl.sugarMode === 'boss' ? s.bossHitSeq : undefined,
        bossEnraged: curLvl.sugarMode === 'boss' ? s.bossEnraged : undefined,
        bossStunned: curLvl.sugarMode === 'boss' ? s.bossStunned : undefined,
        duelTurn: curLvl.sugarMode === 'duel' ? s.duelTurn : undefined,
        duelYouScore: curLvl.sugarMode === 'duel' ? s.duelYouScore : undefined,
        duelBotScore: curLvl.sugarMode === 'duel' ? s.duelBotScore : undefined,
        duelLastGain: curLvl.sugarMode === 'duel' ? s.duelLastGain : undefined,
      });
    };

    const refreshComboPreview = (
      overrideFrom?: GridPos | null,
      overrideTo?: GridPos | null,
    ) => {
      const s = simRef.current;
      let nextCombo: ComboKind | null = null;
      let nextForge: ForgeableSpecialType | null = null;
      const from = overrideFrom !== undefined ? overrideFrom : s.selected;
      const to = overrideTo !== undefined ? overrideTo : s.hovered;

      if (
        s.phase === 'idle' &&
        !propsRef.current.armedBooster &&
        from &&
        to &&
        areAdjacent(from, to) &&
        isSwappableCell(s.grid[from.row]?.[from.col]) && isSwappableCell(s.grid[to.row]?.[to.col]) &&
        isStepAllowedSwap(propsRef.current.tutorialStep ?? null, from, to)
      ) {
        const cA = s.grid[from.row]?.[from.col]?.candy ?? null;
        const cB = s.grid[to.row]?.[to.col]?.candy ?? null;
        nextCombo = detectCombo(cA, cB);
        if (!nextCombo) {
          const preview = previewSwapOutcome(s.grid, from, to);
          if (
            preview.valid &&
            (preview.spawnSpecial === 'color-bomb' ||
              preview.spawnSpecial === 'wrapped' ||
              preview.spawnSpecial === 'striped-h' ||
              preview.spawnSpecial === 'striped-v' ||
              preview.spawnSpecial === 'fish')
          ) {
            nextForge = preview.spawnSpecial;
          }
        }
      }
      if (nextCombo !== s.comboPreview || nextForge !== s.forgePreview) {
        const prevCombo = s.comboPreview;
        const prevForge = s.forgePreview;
        s.comboPreview = nextCombo;
        s.forgePreview = nextForge;
        if ((nextCombo && nextCombo !== prevCombo) || (nextForge && nextForge !== prevForge)) {
          soundEngine.playComboPreview();
        }
        emitHud();
      }
    };

    const getRushTumbleConfig = (curLvl: LevelConfig): RushTumbleSpawnConfig | undefined => {
      if (!curLvl.isRushMode) return undefined;
      const waveState = getRushWaveForScore(simRef.current.score);
      return {
        spawnChance: waveState.spawnChance,
        maxOnBoard: waveState.maxOnBoard,
        obstaclePool: waveState.obstaclePool,
      };
    };

    const grantRushTimeBonus = (
      input: RushTimeBonusInput,
      focusPos?: GridPos,
      suppressStandardSound = false,
    ) => {
      const s = simRef.current;
      const curLvl = propsRef.current.level;
      if (!curLvl.isRushMode || s.phase === 'ended' || s.timeLeft <= 0) return;
      const evalRes = evaluateDynamicRushTimeBonus({
        ...input,
        timeLeftSeconds: input.timeLeftSeconds ?? s.timeLeft,
        wave: input.wave ?? s.rushWave,
      });
      if (evalRes.seconds <= 0) return;
      s.timeLeft = Math.min(RUSH_MAX_TIME_SECONDS, s.timeLeft + evalRes.seconds);
      s.bonusTimeEarned = Math.round((s.bonusTimeEarned + evalRes.seconds) * 10) / 10;
      s.rushBonusSeq += 1;
      s.rushLastBonus = {
        seconds: evalRes.seconds,
        reason: evalRes.reason,
        isClutch: evalRes.isClutch,
        seq: s.rushBonusSeq,
      };
      if (Math.ceil(s.timeLeft) > s.lastTickSec) {
        s.lastTickSec = Math.ceil(s.timeLeft) + 1;
      }
      if (evalRes.isClutch) {
        soundEngine.playClutchTimeBonus();
      } else if (!suppressStandardSound) {
        soundEngine.playTimeBonus();
      }
      const row = focusPos?.row ?? 2.4;
      const col = focusPos?.col ?? (curLvl.cols - 1) * 0.5;
      const bonusX = s.metrics.originX + (col + 0.5) * s.metrics.cellSize;
      const bonusY = s.metrics.originY + (row + 0.5) * s.metrics.cellSize;
      s.vfx.spawnRushTimeBonusSparkle(bonusX, bonusY, evalRes.isClutch, s.metrics.cellSize);
      const popupLabel = evalRes.reason
        ? `+${evalRes.seconds}s ${evalRes.reason}${evalRes.reason.endsWith('!') ? '' : '!'}`
        : `+${evalRes.seconds}s!`;
      s.vfx.ingestEffects(
        [{ type: 'popup', row, col, text: popupLabel }],
        s.metrics,
        52,
      );
    };

    const commitResolutionScoreAndRush = (
      basePoints: number,
      effects: ResolutionEffect[],
      bonusInput?: Omit<RushTimeBonusInput, 'tumblingObstaclesCleared' | 'timeLeftSeconds' | 'wave'>,
      focusPos?: GridPos,
    ) => {
      const s = simRef.current;
      const curLvl = propsRef.current.level;
      if (basePoints > 0) {
        if (curLvl.isRushMode) {
          const waveMult = getRushWaveForScore(s.score).scoreMultiplier;
          s.score += Math.round(basePoints * waveMult);
        } else if (curLvl.sugarMode === 'duel') {
          s.duelGainSeq += 1;
          if (s.duelTurn === 'bot') {
            s.duelBotScore += basePoints;
            s.duelLastGain = { owner: 'bot', points: basePoints, seq: s.duelGainSeq };
          } else {
            s.duelYouScore += basePoints;
            s.score = s.duelYouScore;
            s.duelLastGain = { owner: 'you', points: basePoints, seq: s.duelGainSeq };
          }
        } else {
          s.score += basePoints;
        }
      }
      if (curLvl.sugarMode === 'boss' && s.bossHp > 0) {
        let clearedCells = 0;
        for (let i = 0; i < effects.length; i++) {
          if (effects[i].type === 'clear') clearedCells += 1;
        }
        const comboBonus = bonusInput?.isCombo ? computeBossComboBurstDamage(s.bossEnraged) : 0;
        const bossDamage = computeBossMatchDamage(clearedCells, Math.max(1, s.cascade)) + comboBonus;
        if (bossDamage > 0) {
          s.bossHp = Math.max(0, s.bossHp - bossDamage);
          s.bossHitSeq += 1;
          soundEngine.playBossHit(bossDamage >= BOSS_HEAVY_HIT_DAMAGE);
          if (!s.vfx.reducedMotion && s.vfx.particleLevel !== 'off') {
            s.vfx.ingestEffects(
              pickBossThrows(effects), s.metrics, 52, undefined, getObjectiveTargetCoords(),
            );
          }
          if (bonusInput?.isCombo && !s.bossStunned && s.bossHp > 0) {
            s.bossStunned = true;
            s.vfx.showQuietCallout('KING STUNNED!', s.metrics);
          }
          const dmgRow = focusPos?.row ?? 1.5;
          const dmgCol = focusPos?.col ?? (curLvl.cols - 1) * 0.5;
          s.vfx.ingestEffects(
            [
              {
                type: 'popup',
                row: dmgRow,
                col: dmgCol,
                text: bonusInput?.isCombo ? `CRUSH -${bossDamage} HP!` : `-${bossDamage} HP`,
              },
            ],
            s.metrics,
            52,
          );
          if (!s.bossEnraged && isBossEnraged(s.bossHp, s.bossMaxHp)) {
            s.bossEnraged = true;
            soundEngine.playBossEnrage();
            s.vfx.trauma = Math.min(1, s.vfx.trauma + 0.55);
            s.vfx.kickCamera(0, 7.2, 0.28);
            const bx = s.metrics.originX + s.metrics.boardWidth * 0.5;
            const by = s.metrics.originY + s.metrics.boardHeight * 0.42;
            s.vfx.spawnTapRipple(bx, by, '#f43f5e', s.metrics.boardWidth * 0.56);
            s.vfx.ingestEffects(
              [
                {
                  type: 'callout',
                  row: 2.0,
                  col: (curLvl.cols - 1) * 0.5,
                  text: 'KING ENRAGED!',
                },
              ],
              s.metrics,
              52,
            );
          }
        }
      }
      if (!curLvl.isRushMode) return;

      let tumblingCleared = 0;
      for (const ef of effects) {
        if (ef.rushObstacleCleared) tumblingCleared += 1;
      }
      if (tumblingCleared > 0) {
        s.rushObstaclesCleared += tumblingCleared;
      }

      const hasBonusTrigger =
        tumblingCleared > 0 ||
        Boolean(bonusInput?.isCombo) ||
        Boolean(bonusInput?.feverOverdrive) ||
        (bonusInput?.spawnedSpecials?.length ?? 0) > 0 ||
        (bonusInput?.cascade ?? 0) >= 3;
      if (hasBonusTrigger) {
        grantRushTimeBonus(
          {
            ...bonusInput,
            tumblingObstaclesCleared: tumblingCleared,
          },
          focusPos,
        );
      }

      const nextWave = getRushWaveForScore(s.score);
      if (nextWave.wave > s.rushWave) {
        s.rushWave = nextWave.wave;
        soundEngine.playWaveAdvance(nextWave.wave);
        const centerRow = (curLvl.rows - 1) * 0.5;
        const centerCol = (curLvl.cols - 1) * 0.5;
        const wcx = s.metrics.originX + (centerCol + 0.5) * s.metrics.cellSize;
        const wcy = s.metrics.originY + (centerRow + 0.5) * s.metrics.cellSize;
        s.vfx.spawnWaveAdvanceBurst(wcx, wcy, nextWave.wave, s.metrics.cellSize);
        // Playful radial spring ripple across all active candies on the 7×7 grid
        s.physicsActive = true;
        const rippleRadius = Math.max(curLvl.rows, curLvl.cols) * 0.72;
        for (let r = 0; r < s.grid.length; r++) {
          for (let c = 0; c < (s.grid[r]?.length ?? 0); c++) {
            const piece = s.grid[r]?.[c]?.candy;
            if (!piece || Math.abs(piece.y - r) > 0.25) continue;
            const push = computeSpecialShockwavePush(c - centerCol, r - centerRow, rippleRadius, 0.78);
            if (!push.active) continue;
            piece.blastVx = (piece.blastVx ?? 0) + push.dvx;
            piece.blastVy = (piece.blastVy ?? 0) + push.dvy;
            piece.blastRotVel = (piece.blastRotVel ?? 0) + push.rotVel;
            const prevVel = s.scaleVelocities.get(piece.id);
            s.scaleVelocities.set(piece.id, {
              vx: (prevVel?.vx ?? 0) + push.scaleKick * 4.4,
              vy: (prevVel?.vy ?? 0) - push.scaleKick * 4.4,
            });
          }
        }
        s.vfx.ingestEffects(
          [
            {
              type: 'callout',
              row: 1.6,
              col: centerCol,
              text: `WAVE ${nextWave.wave} · ${nextWave.scoreMultiplier}×!`,
            },
          ],
          s.metrics,
          52,
        );
        grantRushTimeBonus(
          { waveUpBonusSec: nextWave.waveClearBonusSec, wave: nextWave.wave },
          { row: 2.6, col: centerCol },
          true,
        );
      }
    };

    const addFever = (gain: number) => {
      if (gain <= 0) return;
      const s = simRef.current;
      const prev = s.feverMeter;
      s.feverMeter = Math.min(100, s.feverMeter + gain);
      s.vfx.feverIntensity = s.feverMeter / 100;
      soundEngine.setFeverMode(s.feverMeter >= 65);
      if (prev < 100 && s.feverMeter >= 100) {
        const centerRow = Math.floor(s.grid.length / 2);
        const centerCol = Math.floor((s.grid[0]?.length ?? 7) / 2);
        const cx = s.metrics.originX + (centerCol + 0.5) * s.metrics.cellSize;
        const cy = s.metrics.originY + (centerRow + 0.5) * s.metrics.cellSize;
        soundEngine.playFeverReady();
        s.vfx.spawnFeverOverdriveBurst(cx, cy, 'yellow', s.metrics.cellSize);
        s.vfx.spawnTapRipple(cx, cy, '#fef08a', s.metrics.cellSize * 2.1);
        s.vfx.ingestEffects(
          [
            {
              type: 'callout',
              row: Math.max(0.8, centerRow - 0.6),
              col: centerCol,
              text: window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
                ? 'FEVER READY! [F]'
                : 'FEVER READY!',
            },
          ],
          s.metrics,
          52,
        );
        if (s.feverOverdriveArmed) {
          s.feverOverdriveArmed = false;
          grantRushTimeBonus({ feverOverdrive: true }, { row: centerRow, col: centerCol });
        }
      }
    };

    const primeBoardWaveEntry = (grid: GridCell[][]) => {
      const s = simRef.current;
      s.physicsActive = true;
      s.gridVersion += 1;
      s.entryDelays.clear();
      s.shuffleGlides.clear();
      const rows = grid.length;
      const cols = grid[0]?.length ?? 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const piece = grid[r][c].candy;
          if (!piece) continue;
          piece.x = c;
          piece.y = r;
          piece.scaleX = piece.scaleY = s.vfx.reducedMotion ? 1 : 0;
          piece.blastX = 0;
          piece.blastY = 0;
          piece.blastVx = 0;
          piece.blastVy = 0;
          s.fallVelocities.delete(piece.id);
          s.scaleVelocities.delete(piece.id);
          if (!s.vfx.reducedMotion) {
            s.entryDelays.set(piece.id, BOARD_ENTRY_SECONDS + computeBoardWaveDelay(r, c, rows, cols));
          }
        }
      }
    };

    /** Runs a shuffle and sends every candy from where its color was to where it is now. */
    const glideShuffle = <T,>(grid: GridCell[][], shuffle: () => T): T => {
      const s = simRef.current;
      const pieces = grid.flat().flatMap((cell) =>
        cell.candy && cell.candy.special === 'none' && isSwappableCell(cell) ? [cell.candy] : [],
      );
      const look = () => pieces.map(({ row, col, color }) => ({ row, col, color }));
      const before = look();
      const result = shuffle();
      s.gridVersion += 1;
      s.physicsActive = true;
      if (s.vfx.reducedMotion) return result;
      const after = look();
      if (after.every(({ color }, i) => color === before[i].color)) return result;
      const rows = grid.length;
      const cols = grid[0]?.length ?? 0;
      s.shuffleGlides.clear();
      planShuffleGlides(before, after).forEach((from, i) => {
        const piece = pieces[i];
        s.entryDelays.delete(piece.id);
        piece.blastX = piece.blastY = piece.blastVx = piece.blastVy = 0;
        piece.scaleX = piece.scaleY = 1;
        s.scaleVelocities.delete(piece.id);
        const wait = computeBoardWaveDelay(piece.row, piece.col, rows, cols) * 0.5;
        if (from) {
          piece.x = from.col;
          piece.y = from.row;
          if (from.row === piece.row && from.col === piece.col) return;
          s.shuffleGlides.set(piece.id, { from: { x: from.col, y: from.row }, time: -wait });
        } else {
          piece.scaleX = piece.scaleY = 0;
          s.entryDelays.set(piece.id, BOARD_ENTRY_SECONDS + wait);
        }
      });
      return result;
    };

    const playBoardMatch = (group: MatchGroup, clearedCount: number) => {
      const { metrics, cascade, hurry } = simRef.current;
      const pan = colToStereoPan(group.spawnPos.col, metrics.cols);
      soundEngine.playMatch(cascade, pan, clearedCount, {
        pans: group.cells.map(({ col }) => colToStereoPan(col, metrics.cols)),
        releaseSec: POP_RELEASE / (ANIMATION_SPEED_SCALE * hurry),
      });
      return pan;
    };

    const triggerSpecialBirthBloom = (matches: MatchGroup[]) => {
      const s = simRef.current;
      s.physicsActive = true;
      for (const m of matches) {
        if (m.spawnSpecial === 'none') {
          // Subtle tactile gelatin micro-ripple radiating to immediate resting neighbors on every match
          if (m.cells.length > 0) {
            let sumR = 0;
            let sumC = 0;
            for (const cell of m.cells) {
              sumR += cell.row;
              sumC += cell.col;
            }
            const cr = sumR / m.cells.length;
            const cc = sumC / m.cells.length;
            const minR = Math.max(0, Math.floor(cr - 2));
            const maxR = Math.min(s.grid.length - 1, Math.ceil(cr + 2));
            const minC = Math.max(0, Math.floor(cc - 2));
            const maxC = Math.min((s.grid[0]?.length ?? 1) - 1, Math.ceil(cc + 2));
            for (let r = minR; r <= maxR; r++) {
              for (let c = minC; c <= maxC; c++) {
                const neighbor = s.grid[r]?.[c]?.candy;
                if (!neighbor || Math.abs(neighbor.y - r) > 0.05) continue;
                const imp = computeNeighborRipple(c - cc, r - cr, 1.85, 0.34);
                if (!imp) continue;
                neighbor.blastVx = (neighbor.blastVx ?? 0) + imp.dvx;
                neighbor.blastVy = (neighbor.blastVy ?? 0) + imp.dvy;
                neighbor.blastRotVel = (neighbor.blastRotVel ?? 0) + imp.rotKick;
                squashCandy(neighbor.id, imp.scaleKick, -imp.scaleKick * 0.8);
              }
            }
          }
          continue;
        }
        const piece = s.grid[m.spawnPos.row]?.[m.spawnPos.col]?.candy;
        if (!piece) continue;
        piece.scaleX = 0.34;
        piece.scaleY = 0.34;
        s.scaleVelocities.set(piece.id, { vx: 9.2, vy: 9.2 });
        s.vfx.spawnSpecialBirthBurst(
          m.spawnPos.row,
          m.spawnPos.col,
          piece.color,
          piece.special,
          s.metrics,
          SPECIAL_IMPLOSION_DURATION,
        );
        // Subtle tactile jelly shockwave rippling outward from forged Special Candy
        const rippleForce =
          m.spawnSpecial === 'color-bomb' || m.spawnSpecial === 'wrapped' ? 1.7 : 1.15;
        const impulses = computeExplosionImpulses(
          s.grid,
          m.spawnPos.row,
          m.spawnPos.col,
          1.95,
          rippleForce,
        );
        for (const imp of impulses) {
          const neighbor = s.grid[imp.row]?.[imp.col]?.candy;
          if (!neighbor || neighbor.id !== imp.id || neighbor.id === piece.id) continue;
          neighbor.blastVx = (neighbor.blastVx ?? 0) + imp.dvx * 0.65;
          neighbor.blastVy = (neighbor.blastVy ?? 0) + imp.dvy * 0.65;
          neighbor.blastRotVel = (neighbor.blastRotVel ?? 0) + imp.dRotVel * 0.5;
          squashCandy(neighbor.id, imp.scaleKick * 0.45, -imp.scaleKick * 0.28);
        }
      }
    };

    const computeLiveBoardMetrics = (
      w: number,
      h: number,
      rows: number,
      cols: number,
      lessonPanel = 0,
    ): BoardMetrics => {
      let insets = measureHudLayoutInsets(w, h);
      let metrics = computeBoardMetrics(w, h, rows, cols, lessonPanel, insets);
      if (typeof document !== 'undefined') {
        const nextBottomOffset = `${computeHudBottomOffset(metrics.cellSize)}px`;
        const prevOffset = document.documentElement.style.getPropertyValue('--hud-bottom-offset');
        if (prevOffset !== nextBottomOffset) {
          document.documentElement.style.setProperty('--hud-bottom-offset', nextBottomOffset);
          const updatedInsets = measureHudLayoutInsets(w, h);
          if (updatedInsets) {
            insets = updatedInsets;
            metrics = computeBoardMetrics(w, h, rows, cols, lessonPanel, updatedInsets);
          }
        }
        // Lesson cards rest on the dock (.practice-coach in index.css), wherever it ends up.
        if (insets?.bottom) {
          document.documentElement.style.setProperty('--hud-dock-top', `${Math.ceil(insets.bottom)}px`);
        }
      }
      return metrics;
    };

    const resetSimulation = (nextLevel: LevelConfig, explicitStart = false) => {
      const s = simRef.current;
      s.levelId = nextLevel.id;
      s.dispenserCounts = {};
      s.grid = createBoard(nextLevel);
      if (nextLevel.isRushMode) {
        seedInitialRushTumblingObstacles(s.grid);
      }
      s.fallVelocities.clear();
      s.slideVelocities.clear();
      s.scaleVelocities.clear();
      s.entryDelays.clear();
      s.shuffleGlides.clear();
      s.pendingImpact = null;
      s.lessonLayout = false;
      s.layoutGlide = null;
      s.metrics = computeLiveBoardMetrics(s.viewportW, s.viewportH, nextLevel.rows, nextLevel.cols);
      s.vfx.clearDynamic();
      s.vfx.reducedMotion = typeof window !== 'undefined' &&
        !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      s.phase = 'falling';
      s.phaseTimer = 0;
      s.selected = null;
      s.hovered = null;
      s.dragStart = null;
      s.swapPair = null;
      s.pendingLightning = null;
      s.pendingUfo = null;
      s.pendingFish = [];
      s.pendingExplosion = null;
      s.pendingSugarCrush = null;
      s.sugarCrushBonus = 0;
      s.sugarCrushMovesStart = null;
      s.score = 0;
      s.earnedStars = 0;
      s.movesLeft = nextLevel.moves;
      s.movesTotal = nextLevel.moves;
      s.objectives = {};
      for (const obj of nextLevel.objectives) s.objectives[obj.id] = 0;
      s.cascade = 0;
      s.maxCascade = 1;
      const initialFever = (() => {
        if (typeof window === 'undefined') return 0;
        const raw = new URLSearchParams(window.location.search).get('fever');
        if (!raw) return 0;
        const parsed = Number(raw);
        return Number.isFinite(parsed) ? Math.max(0, Math.min(100, Math.round(parsed))) : 0;
      })();
      s.feverMeter = initialFever;
      s.feverOverdriveArmed = initialFever < 100;
      s.vfx.feverIntensity = initialFever / 100;
      s.idleTime = 0;
      s.hint = null;
      s.timeLeft = nextLevel.isRushMode
        ? nextLevel.rushDurationSeconds ?? RUSH_DURATION_SECONDS
        : 0;
      s.bonusTimeEarned = 0;
      s.rushWave = 1;
      s.rushObstaclesCleared = 0;
      s.swapsMade = 0;
      s.autoSwapsMade = 0;
      s.rushLastBonus = null;
      s.lastTickSec = 11;
      s.comboPreview = null;
      s.forgePreview = null;
      s.botDelay = computeAutoPlayDelay(Boolean(nextLevel.isRushMode));
      s.botQueued = null;
      s.lastTrailPos = null;
      s.dragTarget = null;
      s.queuedSwap = null;
      s.chocolateDamagedThisTurn = false;
      s.turnMoveExecuted = false;
      s.completedObjectiveIds = new Set();
      s.physicsActive = true;
      s.gridVersion += 1;
      s.cachedHighlightStep = null;
      s.cachedHighlightGridVersion = -1;
      s.bossMaxHp = nextLevel.bossMaxHp ?? BOSS_MAX_HP;
      s.bossHp = s.bossMaxHp;
      s.bossTurnCounter = BOSS_ATTACK_INTERVAL;
      s.bossHitSeq = 0;
      s.bossEnraged = false;
      s.bossStunned = false;
      s.duelTurn = 'you';
      s.duelYouScore = 0;
      s.duelBotScore = 0;
      s.duelLastGain = null;
      s.duelGainSeq = 0;
      s.duelBotTimer = 0;
      s.duelBotMove = null;
      pendingTutorialSwapRef.current = null;
      lastFiredStepRef.current = null;
      landedStepRef.current = null;
      comebackPendingRef.current = true;

      primeBoardWaveEntry(s.grid);
      if (explicitStart) {
        s.vfx.spawnBoardEntranceSparkle(s.metrics);
      }
      emitHud();
      wakeLoopRef.current?.();
    };

    /** The step whose special has already been reported as used, so it is only reported once. */
    const lastFiredStepRef = useRef<TutorialStep | null>(null);
    /** The swap step just finished: hides its guide until React hands over the next step. */
    const landedStepRef = useRef<TutorialStep | null>(null);
    /** True from a fresh board until its comeback specials, if any, are handed out. */
    const comebackPendingRef = useRef(false);
    const pendingTutorialSwapRef = useRef<{
      from: GridPos;
      to: GridPos;
      isCombo: boolean;
      /** Set when the swap fires the special the lesson is about. */
      shot: SpecialShot | null;
      /** Color of the candy the lesson asked the player to move. */
      color: CandyColor;
      celebrated?: boolean;
    } | null>(null);

    const openingHint = (level: LevelConfig) => {
      const s = simRef.current;
      const move = level.openingMove;
      // A booster can change the opening board without spending a move.
      if (!move || s.movesLeft !== level.moves || s.score > 0) return null;
      return isValidSwap(s.grid, move.from, move.to) ? move : null;
    };

    /** The swap the lesson is showing: fixed for "swap" steps, found on the board for the rest. */
    const lessonSwap = () => {
      const step = propsRef.current.tutorialStep;
      if (step?.action !== 'swap' && step?.action !== 'use-special') return null;
      const shown = getCachedTutorialHighlight(step, simRef.current.grid);
      return shown?.swapFrom && shown.swapTo ? { from: shown.swapFrom, to: shown.swapTo } : null;
    };

    const isGuidedCandy = (cell: GridPos) => {
      const move = lessonSwap();
      return !!move && [move.from, move.to].some((p) => p.row === cell.row && p.col === cell.col);
    };

    // Some swaps resolve without a settle frame. Celebrate once on either path,
    // always at the match anchor even when the player swipes in reverse.
    const celebratePracticeSwap = (swap: NonNullable<typeof pendingTutorialSwapRef.current>) => {
      const step = propsRef.current.tutorialStep;
      if (!step || swap.celebrated) return;
      const { shot } = swap;
      if (step.action !== 'swap' && !shot) return;
      swap.celebrated = true;
      propsRef.current.onTutorialEvent?.({ type: 'swap-landed' });
      const s = simRef.current;
      if (shot) {
        const { origin, special } = shot.blast;
        s.vfx.spawnPracticeStepCelebration(
          origin, shot.match, s.metrics,
          special === 'wrapped' ? 'DOUBLE BOOM!' : special === 'color-bomb' ? 'COLOR ZAP!' : 'LINE BLAST!',
        );
        soundEngine.playPracticeCue('land', colToStereoPan(origin.col, s.metrics.cols));
        return;
      }
      const anchor = step.swapTo ?? swap.to;
      const pattern = step.focusCells?.filter(
        cell => cell.row !== step.swapFrom?.row || cell.col !== step.swapFrom.col,
      ) ?? [swap.from, swap.to];
      const made = step.visual.type === 'special' ? step.visual.special : null;
      s.vfx.spawnPracticeStepCelebration(
        anchor, pattern, s.metrics, swap.isCombo ? 'MEGA COMBO!' : practiceWinCallout(made),
      );
      // A combo sets off its own blast; only a plain match needs its line drawn.
      if (!swap.isCombo) s.vfx.startPracticeWin(anchor, pattern, swap.color, made);
      soundEngine.playPracticeCue('land', colToStereoPan(anchor.col, s.metrics.cols));
    };

    const startSwap = (a: GridPos, b: GridPos, initialProgress = 0) => {
      const s = simRef.current;
      if (s.phase !== 'idle') return;
      if (!areAdjacent(a, b)) return;
      if (s.shuffleGlides.size > 0) {
        // Its candies are still on their way to these cells.
        s.queuedSwap = queueSwap(s.grid, a, b);
        return;
      }
      const cellA = s.grid[a.row]?.[a.col];
      const cellB = s.grid[b.row]?.[b.col];
      if (!isSwappableCell(cellA) || !isSwappableCell(cellB) || !cellA.candy || !cellB.candy) return;

      const activeStep = propsRef.current.tutorialStep;
      if (!isStepAllowedSwap(activeStep, a, b)) {
        s.selected = null;
        s.dragTarget = null;
        s.queuedSwap = null;
        s.comboPreview = null;
        s.forgePreview = null;
        soundEngine.playPracticeCue(
          'retry', colToStereoPan(b.col, s.metrics.cols),
          colToStereoPan(activeStep?.swapFrom?.col ?? a.col, s.metrics.cols),
        );
        if (activeStep?.swapFrom && activeStep?.swapTo) {
          s.cursor = activeStep.swapFrom;
          s.vfx.triggerPracticeNudge(activeStep.swapFrom, activeStep.swapTo, s.metrics, [a, b]);
        }
        propsRef.current.onTutorialEvent?.({ type: 'locked-move-blocked' });
        return;
      }

      const held = s.selected?.row === a.row && s.selected.col === a.col;
      const dragging = s.dragTarget?.row === b.row && s.dragTarget.col === b.col;
      s.selected = null;
      s.dragTarget = null;
      s.queuedSwap = null;
      s.comboPreview = null;
      s.forgePreview = null;
      s.hint = null;
      s.idleTime = 0;

      const combo = detectCombo(cellA.candy, cellB.candy);
      const valid = isValidSwap(s.grid, a, b);

      const seededProgress = Number.isFinite(initialProgress)
        ? Math.max(0, Math.min(0.22, initialProgress))
        : 0;
      const progress = valid ? seededProgress : seededProgress * 0.55;
      let handoff: SwapHandoff | undefined;
      if (held) {
        const bounce = valid ? null : computeRevertBounceState(progress, a, b, 0.82, undefined, s.vfx.reducedMotion);
        const start = bounce
          ? { lead: bounce.pieceA, partner: bounce.pieceB }
          : computeSwapArcState(progress, b, a, combo !== null, undefined, s.vfx.reducedMotion);
        handoff = computeSwapHandoff(cellA.candy, cellB.candy, s.vfx.time, dragging, progress, start);
      }
      // The arc now owns the pose, including any pull that was held on release.
      for (const candy of [cellA.candy, cellB.candy]) {
        s.entryDelays.delete(candy.id);
        candy.blastX = candy.blastY = candy.blastVx = candy.blastVy = candy.blastRotVel = 0;
        s.scaleVelocities.delete(candy.id);
      }
      soundEngine.playSwap(colToStereoPan((a.col + b.col) * 0.5, s.metrics.cols), {
        dx: b.col - a.col,
        dy: b.row - a.row,
        durationSec: swapDuration(combo !== null) / (ANIMATION_SPEED_SCALE * s.hurry),
        progress: seededProgress,
        rejected: !valid,
      });
      if (valid) {
        const colorA = cellA.candy.color;
        const colorB = cellB.candy.color;
        const shot = activeStep?.action === 'use-special' && activeStep.focusSpecial
          ? previewSpecialShot(s.grid, a, b, activeStep.focusSpecial)
          : null;
        swapCandiesInPlace(s.grid, a, b);
        s.gridVersion += 1;
        s.physicsActive = true;
        s.vfx.spawnSwapArc(a, b, colorA, colorB, s.metrics, combo !== null, progress, handoff);
        s.turnMoveExecuted = true;
        s.swapsMade += 1;
        s.chocolateDamagedThisTurn = false;
        s.phase = 'swapping';
        s.swapPair = { a, b, progress, isCombo: combo !== null, handoff };
        const guided = activeStep?.swapFrom;
        const color = guided?.row === b.row && guided.col === b.col ? colorB : colorA;
        pendingTutorialSwapRef.current = { from: a, to: b, isCombo: combo !== null, shot, color };
      } else {
        s.physicsActive = true;
        s.phase = 'reverting';
        s.swapPair = { a, b, progress, isCombo: false, handoff };
      }
      wakeLoopRef.current?.();
    };

    const canQueue = () => {
      const s = simRef.current;
      const level = propsRef.current.level;
      return canQueueSwap(s.phase, {
        duel: level.sugarMode === 'duel',
        limitedMoves: !level.isRushMode && level.sugarMode !== 'zen',
        movesLeft: s.movesLeft,
      });
    };

    /** Swaps now, or as soon as the board has settled. */
    const requestSwap = (a: GridPos, b: GridPos, initialProgress = 0) => {
      const s = simRef.current;
      if (s.phase === 'idle') {
        startSwap(a, b, initialProgress);
        return;
      }
      s.selected = null;
      s.dragTarget = null;
      s.queuedSwap = canQueue() ? queueSwap(s.grid, a, b) : null;
      if (s.queuedSwap) soundEngine.playSwapQueued(b.col, s.metrics.cols);
      wakeLoopRef.current?.();
    };

    const executeBoosterAt = (booster: BoosterId, target: GridPos | null): boolean => {
      const s = simRef.current;
      if (s.phase !== 'idle') return false;
      const lvl = propsRef.current.level;
      const mult = computeFeverMultiplier(s.feverMeter);

      // Candy UFO swoops across the board, beams 3 Wrapped Bombs onto priority cells, then detonates all 3!
      if (booster === 'candyUfo') {
        const chosen = selectCandyUfoTargets(s.grid, lvl.objectives, s.objectives, Math.random, 3);
        if (chosen.length === 0) return false;

        propsRef.current.onBoosterConsumed(booster);
        s.selected = null;
        s.comboPreview = null;
        s.hint = null;
        s.idleTime = 0;

        const duration = 0.96;
        const ufoOrigin = getHudElementCenter(['booster-candyUfo', 'bottom-hud-dock'], {
          x: s.metrics.originX + s.metrics.boardWidth * 0.82,
          y: s.metrics.originY + s.metrics.boardHeight + s.metrics.cellSize * 0.85,
        });
        s.vfx.spawnCandyUfoFlight(chosen, s.metrics, duration, ufoOrigin);
        soundEngine.playUfoSwoop();
        s.phase = 'ufo-flight';
        s.pendingUfo = {
          targets: chosen,
          elapsed: 0,
          duration,
          beamedCount: 0,
          onDetonate: () => {
            const curLvl = propsRef.current.level;
            const beforeSnap = snapshotBoardCandies(s.grid);
            const { result } = applyBooster(
              s.grid,
              'candyUfo',
              null,
              curLvl.objectives,
              s.objectives,
              computeFeverMultiplier(s.feverMeter),
              Math.random,
              chosen,
              true,
            );
            commitResolutionScoreAndRush(result.pointsEarned, result.effects, { isCombo: true }, chosen[0]);
            addFever(result.feverGain);
            s.vfx.ingestEffects(
              result.effects,
              s.metrics,
              52,
              beforeSnap,
              getObjectiveTargetCoords(),
            );
            applyExplosionForcesToGrid(result.effects);
            emitQuestDeltaFromEffects(result.effects, 2, chosen.length, true);
            soundEngine.playExplosion(colToStereoPan(chosen[0].col, curLvl.cols), 1.2);
            if (result.effects.some((ef) => ef.type === 'mystery-reveal')) {
              const mEff = result.effects.find((ef) => ef.type === 'mystery-reveal')!;
              soundEngine.playMysteryPop(colToStereoPan(mEff.col, curLvl.cols));
            }
            markChocolateDamaged(result.effects);
            checkNewlyCompletedObjectives();
            emitObstacleSounds(result.effects, curLvl.cols);

            s.cascade = 1;
            if (result.pendingFishStrikes && result.pendingFishStrikes.length > 0) {
              soundEngine.playFishLaunch();
              for (const strike of result.pendingFishStrikes) {
                s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
              }
              s.phase = 'fish-flight';
            } else {
              const moved = applyGravityAndRefill(
                s.grid,
                curLvl,
                Math.random,
                curLvl.objectives,
                s.objectives,
                s.dispenserCounts,
                getRushTumbleConfig(curLvl),
              );
              s.phase = moved ? 'falling' : 'resolving';
              s.phaseTimer = 0.1;
            }
            emitHud();
          },
        };
        emitHud();
        return true;
      }

      // Magic Wand launches slow-flying lightning bolts -> a short plasma shake -> simultaneous explosions!
      if (booster === 'magicWand') {
        const chosen = selectMagicWandTargets(s.grid, lvl.objectives, s.objectives, Math.random, 3);
        if (chosen.length === 0) return false;

        propsRef.current.onBoosterConsumed(booster);
        s.selected = null;
        s.hint = null;
        s.idleTime = 0;

        const origin: GridPos = { row: (lvl.rows - 1) * 0.5, col: (lvl.cols - 1) * 0.5 };
        const flightDuration = 0.5;
        // Long enough to see the targets crackle, and over before the bolts have faded
        const shakeDuration = 0.5;

        s.vfx.spawnChargedLightning(origin, chosen, s.metrics, flightDuration, shakeDuration);
        soundEngine.playLightning();
        s.phase = 'lightning-charge';
        s.pendingLightning = {
          origin,
          targets: chosen,
          elapsed: 0,
          flightDuration,
          shakeDuration,
          radiusCells: 0,
          onDetonate: () => {
            const curLvl = propsRef.current.level;
            const beforeSnap = snapshotBoardCandies(s.grid);
            const { result } = applyBooster(
              s.grid,
              'magicWand',
              null,
              curLvl.objectives,
              s.objectives,
              computeFeverMultiplier(s.feverMeter),
              Math.random,
              chosen,
              true,
            );
            commitResolutionScoreAndRush(result.pointsEarned, result.effects, undefined, chosen[0]);
            addFever(result.feverGain);
            s.vfx.ingestEffects(
              result.effects,
              s.metrics,
              52,
              beforeSnap,
              getObjectiveTargetCoords(),
            );
            s.vfx.hitstop = Math.max(s.vfx.hitstop, 0.04);
            s.vfx.punchCameraZoom('explosion', 1.02);
            s.vfx.trauma = Math.min(1, s.vfx.trauma + 0.28);
            s.physicsActive = true;
            for (const pos of chosen) {
              s.vfx.spawnMagicWandNova(pos.row, pos.col, s.metrics);
              for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
                const adj = s.grid[pos.row + dr]?.[pos.col + dc]?.candy;
                if (!adj) continue;
                const imp = computeNeighborRipple(dc, dr, 2.0, 0.78);
                if (!imp) continue;
                adj.blastVx = (adj.blastVx ?? 0) + imp.dvx;
                adj.blastVy = (adj.blastVy ?? 0) + imp.dvy;
                adj.blastRotVel = (adj.blastRotVel ?? 0) + imp.rotKick;
              }
            }
            applyExplosionForcesToGrid(result.effects);
            emitQuestDeltaFromEffects(result.effects, 1, 0, false);
            soundEngine.playExplosion(colToStereoPan(chosen[0].col, curLvl.cols), 1.1);
            markChocolateDamaged(result.effects);
            checkNewlyCompletedObjectives();
            emitObstacleSounds(result.effects, curLvl.cols);

            s.cascade = 1;
            if (result.pendingFishStrikes && result.pendingFishStrikes.length > 0) {
              soundEngine.playFishLaunch();
              for (const strike of result.pendingFishStrikes) {
                s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
              }
              s.phase = 'fish-flight';
            } else {
              const moved = applyGravityAndRefill(
                s.grid,
                curLvl,
                Math.random,
                curLvl.objectives,
                s.objectives,
                s.dispenserCounts,
                getRushTumbleConfig(curLvl),
              );
              s.phase = moved ? 'falling' : 'resolving';
              s.phaseTimer = 0.1;
            }
            emitHud();
          },
        };
        emitHud();
        return true;
      }

      const beforeSnap = snapshotBoardCandies(s.grid);
      const apply = () => applyBooster(
        s.grid,
        booster,
        target,
        lvl.objectives,
        s.objectives,
        mult,
        Math.random,
        undefined,
        true,
      );
      const { applied, result } = booster === 'shuffle' ? glideShuffle(s.grid, apply) : apply();
      if (!applied) return false;

      propsRef.current.onBoosterConsumed(booster);
      const activeBoosterStep = propsRef.current.tutorialStep;
      if (activeBoosterStep?.action === 'apply-booster' && target) {
        s.vfx.spawnPracticeStepCelebration(
          target,
          activeBoosterStep.focusCells ?? [target],
          s.metrics,
          'NICE SMASH!',
        );
        soundEngine.playTargetComplete();
      }
      propsRef.current.onTutorialEvent?.({
        type: 'booster-used',
        booster,
        target,
      });
      s.selected = null;
      s.comboPreview = null;
      s.forgePreview = null;
      s.hint = null;
      s.idleTime = 0;

      commitResolutionScoreAndRush(result.pointsEarned, result.effects, undefined, target ?? undefined);
      addFever(result.feverGain);
      // The hammer has a wind-up, so what it breaks must not react until it lands.
      s.vfx.impactDelay = booster === 'hammer' && target ? HAMMER_STRIKE_DELAY : 0;
      // Painting a stripe fires nothing, so it must not draw the beam that the
      // engine lists for it: a blast that clears no candy reads as a misfire.
      const shownEffects =
        booster === 'stripeBrush'
          ? result.effects.filter((ef) => ef.type !== 'laser-h' && ef.type !== 'laser-v')
          : result.effects;
      s.vfx.ingestEffects(shownEffects, s.metrics, 52, beforeSnap, getObjectiveTargetCoords());
      const strikes = booster === 'hammer' && target;
      if (!strikes) applyExplosionForcesToGrid(shownEffects);
      emitQuestDeltaFromEffects(
        result.effects,
        1,
        booster === 'stripeBrush' || booster === 'colorBomb' ? 1 : 0,
        false,
      );

      markChocolateDamaged(result.effects);
      checkNewlyCompletedObjectives();

      if (booster === 'hammer') {
        const pan = target ? colToStereoPan(target.col, lvl.cols) : 0;
        if (target) {
          const hammerOrigin = getHudElementCenter(['booster-hammer', 'bottom-hud-dock'], {
            x: s.metrics.originX + s.metrics.boardWidth * 0.35,
            y: s.metrics.originY + s.metrics.boardHeight + s.metrics.cellSize * 0.85,
          });
          s.vfx.spawnHammerProp(target.row, target.col, s.metrics, hammerOrigin);
          s.vfx.impactDelay = 0;
          // Hold gravity until contact, plus a short freeze on the hit itself.
          s.vfx.hitstop = Math.max(s.vfx.hitstop, HAMMER_STRIKE_DELAY + 0.036);
          // Radial spring shockwave pushing neighboring candies away from the hammer strike
          const push = holdKick(() => {
            applyExplosionForcesToGrid(shownEffects);
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const adj = s.grid[target.row + dr]?.[target.col + dc]?.candy;
                if (!adj) continue;
                const imp = computeNeighborRipple(dc, dr, 2.2, 0.92);
                if (!imp) continue;
                adj.blastVx = (adj.blastVx ?? 0) + imp.dvx;
                adj.blastVy = (adj.blastVy ?? 0) + imp.dvy;
                adj.blastRotVel = (adj.blastRotVel ?? 0) + imp.rotKick;
                squashCandy(adj.id, imp.scaleKick, -imp.scaleKick * 0.85);
              }
            }
          });
          // Everything the hit sets off is seen and heard as the mallet lands, not at the tap
          s.pendingImpact = {
            wait: HAMMER_STRIKE_DELAY,
            land: () => {
              push();
              soundEngine.playExplosion(pan, 0.9);
              if (result.effects.some((ef) => ef.type === 'mystery-reveal')) soundEngine.playMysteryPop(pan);
              emitObstacleSounds(result.effects, lvl.cols);
            },
          };
        }
        soundEngine.playBoosterUse('hammer', pan);
      } else if (booster === 'stripeBrush') {
        const pan = target ? colToStereoPan(target.col, lvl.cols) : 0;
        soundEngine.playBoosterUse('stripeBrush', pan);
        if (target) {
          const painted = s.grid[target.row]?.[target.col]?.candy;
          if (painted) {
            const brushOrigin = getHudElementCenter(['booster-stripeBrush', 'bottom-hud-dock'], {
              x: s.metrics.originX + s.metrics.boardWidth * 0.55,
              y: s.metrics.originY + s.metrics.boardHeight + s.metrics.cellSize * 0.85,
            });
            s.vfx.spawnBrushProp(target.row, target.col, painted.color, s.metrics, brushOrigin);
            painted.scaleX = 0.36;
            painted.scaleY = 0.36;
            s.scaleVelocities.set(painted.id, { vx: 8.4, vy: 8.4 });
            s.vfx.spawnSpecialBirthBurst(target.row, target.col, painted.color, painted.special, s.metrics);
          }
        }
      } else if (booster === 'colorBomb') {
        if (target) {
          const painted = s.grid[target.row]?.[target.col]?.candy;
          if (painted) {
            const bombOrigin = getHudElementCenter(['booster-colorBomb', 'bottom-hud-dock'], {
              x: s.metrics.originX + s.metrics.boardWidth * 0.45,
              y: s.metrics.originY + s.metrics.boardHeight + s.metrics.cellSize * 0.85,
            });
            if (bombOrigin) {
              s.vfx.spawnPanelToBoardFlyer(
                bombOrigin.x,
                bombOrigin.y,
                target.row,
                target.col,
                s.metrics,
                painted.color,
                'color-bomb',
                { duration: BOMB_FLIGHT_SECONDS },
              );
            }
            // Reveal the bomb on the flyer's clock, independent of the opening wave.
            s.entryDelays.delete(painted.id);
            painted.scaleX = painted.scaleY = 0;
            s.pendingImpact = {
              wait: bombOrigin ? BOMB_FLIGHT_SECONDS : 0,
              hiddenCandyId: painted.id,
              land: () => {
                painted.scaleX = painted.scaleY = s.vfx.reducedMotion ? 1 : 0.36;
                if (!s.vfx.reducedMotion) s.scaleVelocities.set(painted.id, { vx: 9.4, vy: 9.4 });
                soundEngine.playSpecialCreate('color-bomb');
                s.vfx.punchCameraZoom('color-bomb', 0.85);
                s.vfx.spawnSpecialBirthBurst(target.row, target.col, painted.color, painted.special, s.metrics);
                s.physicsActive = true;
                for (let dr = -1; dr <= 1; dr++) {
                  for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue;
                    const adj = s.grid[target.row + dr]?.[target.col + dc]?.candy;
                    if (!adj) continue;
                    const imp = computeNeighborRipple(dc, dr, 2.0, 0.62);
                    if (!imp) continue;
                    adj.blastVx = (adj.blastVx ?? 0) + imp.dvx;
                    adj.blastVy = (adj.blastVy ?? 0) + imp.dvy;
                  }
                }
              },
            };
          }
        }
      } else if (booster === 'shuffle') {
        soundEngine.playShuffle();
        s.vfx.spawnBoardShuffleVortex(
          s.metrics.originX + s.metrics.boardWidth * 0.5,
          s.metrics.originY + s.metrics.boardHeight * 0.5,
          Math.max(s.metrics.boardWidth, s.metrics.boardHeight) * 0.5,
        );
      } else {
        soundEngine.playMatch(3);
      }

      s.cascade = 1;
      if (result.pendingFishStrikes && result.pendingFishStrikes.length > 0) {
        soundEngine.playFishLaunch();
        for (const strike of result.pendingFishStrikes) {
          s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
        }
        s.phase = 'fish-flight';
      } else {
        const moved = applyGravityAndRefill(
          s.grid,
          lvl,
          Math.random,
          lvl.objectives,
          s.objectives,
          s.dispenserCounts,
          getRushTumbleConfig(lvl),
        );
        s.phase = moved ? 'falling' : 'resolving';
        s.phaseTimer = 0.08;
      }
      emitHud();
      return true;
    };

    const executeFeverBlast = (): boolean => {
      const s = simRef.current;
      const curLvl = propsRef.current.level;
      if (propsRef.current.shellState !== 'playing' || propsRef.current.modalOpen) return false;
      if (s.phase !== 'idle') return false;
      if (s.feverMeter < 100) return false;
      if (propsRef.current.tutorialStep?.lockOtherMoves) return false;

      const beforeSnap = snapshotBoardCandies(s.grid);
      const mult = computeFeverMultiplier(s.feverMeter);
      const { applied, result, forgedPos } = executeFeverOverdrive(
        s.grid,
        curLvl.objectives,
        s.objectives,
        mult,
        Math.random,
        true,
      );
      if (!applied) return false;

      s.selected = null;
      s.dragStart = null;
      s.dragTarget = null;
      s.queuedSwap = null;
      s.comboPreview = null;
      s.forgePreview = null;
      s.hint = null;
      s.idleTime = 0;

      // Spend Overdrive charge down to 25% momentum so player keeps hot streak energy
      s.feverMeter = 25;
      s.feverOverdriveArmed = true;
      s.vfx.feverIntensity = 0.25;
      soundEngine.setFeverMode(false);

      commitResolutionScoreAndRush(
        result.pointsEarned,
        result.effects,
        { isCombo: true, feverOverdrive: true },
        forgedPos ?? undefined,
      );
      s.vfx.ingestEffects(result.effects, s.metrics, 52, beforeSnap, getObjectiveTargetCoords());
      applyExplosionForcesToGrid(result.effects);
      emitQuestDeltaFromEffects(result.effects, 2, forgedPos ? 1 : 0, true);
      markChocolateDamaged(result.effects);
      checkNewlyCompletedObjectives();

      const cx = s.metrics.originX + s.metrics.boardWidth * 0.5;
      const cy = s.metrics.originY + s.metrics.boardHeight * 0.5;
      s.vfx.spawnFeverOverdriveBurst(cx, cy, 'yellow', s.metrics.cellSize);
      s.vfx.punchCameraZoom('combo', 1.12);
      // Elastic outward spring ripple across surviving candies on Fever Overdrive
      s.physicsActive = true;
      const feverOriginRow = forgedPos ? forgedPos.row : (curLvl.rows - 1) * 0.5;
      const feverOriginCol = forgedPos ? forgedPos.col : (curLvl.cols - 1) * 0.5;
      const feverRippleRadius = Math.max(curLvl.rows, curLvl.cols) * 0.78;
      for (let r = 0; r < s.grid.length; r++) {
        for (let c = 0; c < (s.grid[r]?.length ?? 0); c++) {
          const piece = s.grid[r]?.[c]?.candy;
          if (!piece || Math.abs(piece.y - r) > 0.25) continue;
          const push = computeSpecialShockwavePush(
            c - feverOriginCol,
            r - feverOriginRow,
            feverRippleRadius,
            0.85,
          );
          if (!push.active) continue;
          piece.blastVx = (piece.blastVx ?? 0) + push.dvx;
          piece.blastVy = (piece.blastVy ?? 0) + push.dvy;
          piece.blastRotVel = (piece.blastRotVel ?? 0) + push.rotVel;
          const prevVel = s.scaleVelocities.get(piece.id);
          s.scaleVelocities.set(piece.id, {
            vx: (prevVel?.vx ?? 0) + push.scaleKick * 4.6,
            vy: (prevVel?.vy ?? 0) - push.scaleKick * 4.6,
          });
        }
      }

      if (forgedPos) {
        const forgedCandy = s.grid[forgedPos.row]?.[forgedPos.col]?.candy;
        if (forgedCandy) {
          const feverOrigin = getHudElementCenter(['hud-fever-btn', 'hud-fever-bar'], {
            x: s.metrics.originX + s.metrics.boardWidth * 0.35,
            y: Math.max(48, s.metrics.originY - s.metrics.cellSize * 0.85),
          });
          if (feverOrigin) {
            s.vfx.spawnPanelToBoardFlyer(
              feverOrigin.x,
              feverOrigin.y,
              forgedPos.row,
              forgedPos.col,
              s.metrics,
              forgedCandy.color,
              forgedCandy.special,
              { duration: 0.56 },
            );
          }
          forgedCandy.scaleX = 0.34;
          forgedCandy.scaleY = 0.34;
          s.scaleVelocities.set(forgedCandy.id, { vx: 9.2, vy: 9.2 });
          s.vfx.spawnSpecialBirthBurst(
            forgedPos.row,
            forgedPos.col,
            forgedCandy.color,
            forgedCandy.special,
            s.metrics,
          );
        }
      }

      soundEngine.playFeverOverdrive();
      soundEngine.playExplosion(0, 1.15);
      emitObstacleSounds(result.effects, curLvl.cols);

      s.cascade = 1;
      if (result.pendingFishStrikes && result.pendingFishStrikes.length > 0) {
        soundEngine.playFishLaunch();
        for (const strike of result.pendingFishStrikes) {
          s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
        }
        s.phase = 'fish-flight';
      } else {
        const moved = applyGravityAndRefill(
          s.grid,
          curLvl,
          Math.random,
          curLvl.objectives,
          s.objectives,
          s.dispenserCounts,
          getRushTumbleConfig(curLvl),
        );
        s.phase = moved ? 'falling' : 'resolving';
        s.phaseTimer = 0.08;
      }
      emitHud();
      return true;
    };

    useImperativeHandle(ref, () => ({
      resetLevel: (nextLevel: LevelConfig) => resetSimulation(nextLevel, true),
      snapshotRun: () => {
        const s = simRef.current;
        return structuredClone({
          grid: s.grid,
          score: s.score,
          earnedStars: s.earnedStars,
          movesLeft: s.movesLeft,
          movesTotal: s.movesTotal,
          objectives: s.objectives,
          completedObjectiveIds: [...s.completedObjectiveIds],
          maxCascade: s.maxCascade,
          feverMeter: s.feverMeter,
          feverOverdriveArmed: s.feverOverdriveArmed,
          dispenserCounts: s.dispenserCounts,
          bossHp: s.bossHp,
          bossTurnCounter: s.bossTurnCounter,
          bossEnraged: s.bossEnraged,
          duelTurn: s.duelTurn,
          duelYouScore: s.duelYouScore,
          duelBotScore: s.duelBotScore,
          turnMoveExecuted: s.turnMoveExecuted,
          chocolateDamagedThisTurn: s.chocolateDamagedThisTurn,
          bossStunned: s.bossStunned,
        });
      },
      restoreRun: ({ completedObjectiveIds, ...snapshot }) => {
        const s = simRef.current;
        const { level: curLvl, shellState } = propsRef.current;
        // The level may have changed under an update since the run was kept.
        if (snapshot.grid.length !== curLvl.rows || snapshot.grid[0]?.length !== curLvl.cols) {
          return false;
        }
        comebackPendingRef.current = false;
        Object.assign(s, snapshot, { completedObjectiveIds: new Set(completedObjectiveIds) });
        s.entryDelays.clear();
        s.shuffleGlides.clear();
        reservePieceIds(Math.max(0, ...s.grid.flat().map((cell) => cell.candy?.id ?? 0)));
        // A run that was still going settles anything left in mid-air.
        s.phase = shellState === 'gameover' ? 'ended' : 'falling';
        s.gridVersion += 1;
        s.physicsActive = true;
        if (s.phase === 'ended') s.vfx.dimBoard();
        emitHud();
        wakeLoopRef.current?.();
        return true;
      },
      addExtraMoves: (amount: number) => {
        const s = simRef.current;
        if (amount <= 0) return;
        s.movesLeft += amount;
        s.movesTotal += amount;
        s.phase = 'idle';
        s.idleTime = 0;
        s.selected = null;
        s.hint = null;
        const cx = s.metrics.originX + s.metrics.boardWidth * 0.5;
        const cy = s.metrics.originY + s.metrics.boardHeight * 0.5;
        s.vfx.liftBoardDim();
        s.vfx.spawnFeverOverdriveBurst(cx, cy, 'yellow', s.metrics.cellSize);
        s.vfx.ingestEffects(
          [
            {
              type: 'callout',
              row: (propsRef.current.level.rows - 1) * 0.5,
              col: (propsRef.current.level.cols - 1) * 0.5,
              text: `+${amount} MOVES!`,
            },
          ],
          s.metrics,
          52,
        );
        soundEngine.playReward();
        emitHud();
        wakeLoopRef.current?.();
      },
      requestHint: () => {
        const s = simRef.current;
        if (s.phase !== 'idle') return false;
        if (propsRef.current.level.sugarMode === 'duel' && s.duelTurn === 'bot') return false;
        const guided = lessonSwap();
        s.selected = null;
        s.dragTarget = null;
        s.dragStart = null;
        refreshComboPreview();
        if (guided) {
          s.hint = null;
          s.cursor = guided.from;
          s.vfx.triggerPracticeNudge(guided.from, guided.to, s.metrics);
          wakeLoopRef.current?.();
          return true;
        }
        const curLvl = propsRef.current.level;
        const suggested = (!s.hint ? openingHint(curLvl) : null) ??
          findNextHintMove(s.grid, curLvl.objectives, s.objectives, s.hint) ??
          findHintMove(s.grid);
        if (!suggested) return false;
        s.hint = { from: suggested.from, to: suggested.to };
        s.idleTime = 4.5;
        const fromX = s.metrics.originX + (suggested.from.col + 0.5) * s.metrics.cellSize;
        const fromY = s.metrics.originY + (suggested.from.row + 0.5) * s.metrics.cellSize;
        const toX = s.metrics.originX + (suggested.to.col + 0.5) * s.metrics.cellSize;
        const toY = s.metrics.originY + (suggested.to.row + 0.5) * s.metrics.cellSize;
        s.vfx.spawnTapRipple(fromX, fromY, '#fef08a', s.metrics.cellSize * 0.78);
        s.vfx.spawnTapRipple(toX, toY, '#fef08a', s.metrics.cellSize * 0.78);
        const fromCandy = s.grid[suggested.from.row]?.[suggested.from.col]?.candy;
        const toCandy = s.grid[suggested.to.row]?.[suggested.to.col]?.candy;
        if (fromCandy && toCandy) {
          s.vfx.spawnSwapArc(
            suggested.from,
            suggested.to,
            fromCandy.color,
            toCandy.color,
            s.metrics,
            false,
          );
        }
        soundEngine.playCandySelect(suggested.from.col, s.metrics.cols);
        emitHud();
        wakeLoopRef.current?.();
        return true;
      },
      triggerInstantBooster: (booster: BoosterId) => {
        if (propsRef.current.level.sugarMode === 'duel' && simRef.current.duelTurn === 'bot') return false;
        const res = executeBoosterAt(booster, null);
        if (res) wakeLoopRef.current?.();
        return res;
      },
      triggerFeverBlast: () => {
        if (propsRef.current.level.sugarMode === 'duel' && simRef.current.duelTurn === 'bot') return false;
        const res = executeFeverBlast();
        if (res) wakeLoopRef.current?.();
        return res;
      },
      getFirstValidMove: () => {
        const m = findHintMove(simRef.current.grid);
        return m ? { from: m.from, to: m.to } : null;
      },
      finishZenSession: () => {
        const s = simRef.current;
        const curLvl = propsRef.current.level;
        if (curLvl.sugarMode !== 'zen' || s.phase === 'ended') return;
        s.phase = 'ended';
        soundEngine.setMusicIntensity({ cascadeStreak: 0, urgency: 0 });
        soundEngine.playVictory();
        s.vfx.spawnVictoryConfetti(s.viewportW, s.viewportH);
        emitHud();
        propsRef.current.onRunFinished({
          won: true,
          score: s.score,
          stars: Math.max(1, calculateStars(s.score, curLvl.starThresholds)),
          movesUsed: 0,
          movesLeft: s.movesLeft,
          maxCascade: s.maxCascade,
          objectivesCompleted: 1,
          objectivesTotal: 1,
          sugarMode: 'zen',
        });
      },
      shuffleZenBoard: () => {
        const s = simRef.current;
        const curLvl = propsRef.current.level;
        if (curLvl.sugarMode !== 'zen' || s.phase !== 'idle') return false;
        glideShuffle(s.grid, () => shuffleBoard(s.grid));
        s.selected = null;
        s.hint = null;
        s.gridVersion += 1;
        s.physicsActive = true;
        soundEngine.playZenShuffle();
        s.vfx.spawnBoardShuffleVortex(
          s.metrics.originX + s.metrics.boardWidth * 0.5,
          s.metrics.originY + s.metrics.boardHeight * 0.5,
          Math.max(s.metrics.boardWidth, s.metrics.boardHeight) * 0.5,
        );
        s.vfx.ingestEffects(
          [
            {
              type: 'callout',
              row: (curLvl.rows - 1) * 0.5,
              col: (curLvl.cols - 1) * 0.5,
              text: 'FRESH BLOOM!',
            },
          ],
          s.metrics,
          52,
        );
        emitHud();
        wakeLoopRef.current?.();
        return true;
      },
    }));

    const levelKey = `${level.id}|${level.sugarMode ?? ''}|${level.dailyDateKey ?? ''}|${level.customLevelId ?? ''}|${level.isRushMode ? level.name : ''}|${level.moves}|${level.layout.join('/')}`;
    // Paint the blast sprites ahead of time, so the first one does not stutter
    const warmLevel = graphicsSettings.quality === 'low' && graphicsSettings.particleLevel === 'reduced'
      ? 'low' : graphicsSettings.particleLevel;
    useEffect(() => warmSkyVfx(Object.values(CANDY_PALETTE), warmLevel), [warmLevel]);

    useEffect(() => {
      resetSimulation(level);
    }, [levelKey]);

    useEffect(() => {
      simRef.current.vfx.applyGraphicsSettings(graphicsSettings, governor.limitParticles);
      resizeFnRef.current?.();
    }, [graphicsSettings]);

    useEffect(() => {
      if (spotlightedObjectiveId) {
        const s = simRef.current;
        s.hint = null;
        s.idleTime = 0;
        s.selected = null;
        s.dragTarget = null;
        s.dragStart = null;
        s.botQueued = null;
        refreshComboPreview();
      }
    }, [spotlightedObjectiveId]);

    useEffect(() => {
      wakeLoopRef.current?.();
    }, [shellState, modalOpen, armedBooster, tutorialStep, autoPlay, spotlightedObjectiveId, targetIndex]);

    // Re-sync board vertical centering once GameHud mounts or changes height for a new level (e.g. 10x8, Boss, Duel).
    useEffect(() => {
      if (shellState !== 'playing') return;
      let raf1 = 0;
      let raf2 = 0;
      const timer = window.setTimeout(() => {
        resizeFnRef.current?.();
      }, 140);
      raf1 = requestAnimationFrame(() => {
        resizeFnRef.current?.();
        raf2 = requestAnimationFrame(() => {
          resizeFnRef.current?.();
        });
      });
      return () => {
        if (raf1) cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
        window.clearTimeout(timer);
      };
    }, [shellState, level.id, level.rows, level.cols]);

    useEffect(() => {
      const canvas = canvasRef.current;
      const flyerCanvas = flyerCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      const flyerCtx = flyerCanvas?.getContext('2d') ?? null;
      if (!ctx) return;

      preloadCoreSprites();
      const s = simRef.current;

      // Seed ambient floating title candies strictly in outer thirds
      const colors: CandyColor[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
      const specials: TitleCandy['special'][] = ['none', 'none', 'striped-h', 'fish', 'striped-v'];
      s.titleCandies = Array.from({ length: 12 }, (_, i) => {
        const isLeft = i % 2 === 0;
        const lane = isLeft
          ? 0.06 + ((i * 0.05) % 0.19)
          : 0.76 + ((i * 0.05) % 0.18);
        return {
          x: lane,
          y: (i * 0.16) % 1,
          vx: 0,
          vy: 0.016 + (i % 4) * 0.007,
          vyOffset: 0,
          size: 46 + (i % 3) * 12,
          color: colors[i % colors.length],
          special: specials[i % specials.length],
          phase: i * 0.9,
        };
      });

      const drawTitleBokeh = () => {
        if (!s.vfx.ambientEffectsEnabled || s.vfx.simplifiedParticles) return;
        const stamps = [
          getBokehGlowStamp('103, 232, 249'),
          getBokehGlowStamp('240, 171, 252'),
          getBokehGlowStamp('254, 240, 138'),
        ];
        const titleFactor =
          s.vfx.particleLevel === 'full'
            ? AMBIENT_BACKDROP_MULTIPLIER
            : s.vfx.particleLevel === 'reduced'
              ? 2
              : 1;
        const titleBokehCount = computeScaledEffectCount(9 * titleFactor);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < titleBokehCount; i++) {
          const seed = i * 81.7 + 19.3;
          const bx =
            (((seed * 31.1) % 100) / 100) * s.viewportW +
            Math.sin(s.vfx.time * 0.45 + seed) * 24;
          const by =
            s.viewportH -
            ((s.vfx.time * (6 + (i % 4) * 2.5) + seed * 11) % (s.viewportH + 120)) +
            60;
          const br = (28 + (i % 4) * 18) * PARTICLE_SIZE_MULTIPLIER;
          const alpha = 0.1 + 0.05 * Math.sin(s.vfx.time * 1.2 + seed);
          const stamp = stamps[i % 3];
          if (stamp) {
            ctx.globalAlpha = alpha;
            ctx.drawImage(stamp, bx - br, by - br, br * 2, br * 2);
          }
        }
        ctx.restore();
      };

      let lastRenderedSignature = '';

      const renderSceneImmediate = () => {
        const state = propsRef.current.shellState;
        const curLevel = propsRef.current.level;
        const curTheme = propsRef.current.visualTheme;
        if (state === 'title') {
          drawWorldBackdrop(
            ctx,
            s.viewportW,
            s.viewportH,
            curLevel.world,
            s.vfx,
            curTheme,
          );
          drawTitleBokeh();
          for (const tc of s.titleCandies) {
            const px =
              tc.x * s.viewportW +
              (s.vfx.ambientEffectsEnabled ? Math.sin(s.vfx.time * 1.4 + tc.phase) * 18 : 0);
            const py = tc.y * s.viewportH;
            const depthNorm = Math.max(0, Math.min(1, (tc.size - 46) / 24));
            const gentleRot = s.vfx.ambientEffectsEnabled
              ? Math.sin(s.vfx.time * 1.1 + tc.phase) * 0.22
              : 0;
            const breath = s.vfx.ambientEffectsEnabled
              ? 1 + Math.sin(s.vfx.time * 1.65 + tc.phase) * 0.045
              : 1;
            ctx.save();
            ctx.globalAlpha = 0.72 + depthNorm * 0.22;
            drawGlossyCandy(
              ctx,
              px,
              py,
              tc.size,
              tc.color,
              tc.special,
              s.vfx.time,
              breath,
              1 / (1 + (breath - 1) * 0.7),
              gentleRot,
              true,
            );
            ctx.restore();
          }
          if (s.vfx.hasActiveAnimation()) {
            renderVfxParticles(ctx, s.vfx, 56);
          }
          renderPostProcessingPass(ctx, s.viewportW, s.viewportH, s.vfx, curTheme);
        } else {
          const immediateTutorialHighlight =
            s.phase === 'idle'
              ? getCachedTutorialHighlight(propsRef.current.tutorialStep, s.grid)
              : null;
          renderGameFrame(
            ctx,
            s.viewportW,
            s.viewportH,
            s.grid,
            s.metrics,
            curLevel.world,
            s.vfx,
            s.selected,
            s.hovered,
            s.hint,
            propsRef.current.armedBooster,
            visibleCursor(),
            curTheme,
            getCachedHasDropObjective(curLevel),
            curLevel.isRushMode
              ? s.timeLeft <= 10 && s.timeLeft > 0
              : s.movesLeft <= 5 && s.phase !== 'ended',
            curLevel.dispensers,
            curLevel.exitCols,
            s.dragTarget,
            locateQueuedSwap(s.grid, s.queuedSwap),
            immediateTutorialHighlight,
            null,
            !curLevel.isRushMode && s.phase !== 'ended' ? s.movesLeft : undefined,
            s,
            null,
            null,
            curLevel.portals,
          );
        }
      };

      let canvasRectLeft = 0;
      let canvasRectTop = 0;
      let lastAppliedDpr = 1;
      let activePointerId: number | null = null;
      const readCanvasViewport = () =>
        resolveCanvasViewportBox(
          canvas.getBoundingClientRect(),
          window.innerWidth,
          window.innerHeight,
        );
      const updateCanvasRect = () => {
        const rect = canvas.getBoundingClientRect();
        canvasRectLeft = rect.left;
        canvasRectTop = rect.top;
      };

      const clearActiveDragOnResize = () => {
        if (s.dragStart) {
          const dragPiece = s.grid[s.dragStart.cell.row]?.[s.dragStart.cell.col]?.candy;
          if (dragPiece) {
            dragPiece.blastX = 0;
            dragPiece.blastY = 0;
            dragPiece.blastVx = 0;
            dragPiece.blastVy = 0;
            dragPiece.rotation = 0;
          }
        }
        if (s.dragTarget) {
          const targetPiece = s.grid[s.dragTarget.row]?.[s.dragTarget.col]?.candy;
          if (targetPiece) {
            targetPiece.blastX = 0;
            targetPiece.blastY = 0;
            targetPiece.blastVx = 0;
            targetPiece.blastVy = 0;
            targetPiece.rotation = 0;
          }
        }
        s.dragStart = null;
        s.dragTarget = null;
        s.lastTrailPos = null;
        s.hovered = null;
        s.comboPreview = null;
        s.forgePreview = null;
        activePointerId = null;
      };

      const handleResize = () => {
        const box = readCanvasViewport();
        if (box.width < 1 || box.height < 1) return;
        const dpr = getEffectiveDpr(
          window.devicePixelRatio || 1,
          propsRef.current.graphicsSettings.resolutionScale,
          governor.cap,
        );
        const w = box.width;
        const h = box.height;
        const dimensionsChanged = s.viewportW !== w || s.viewportH !== h;
        canvas.width = Math.max(1, Math.round(w * dpr));
        canvas.height = Math.max(1, Math.round(h * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (flyerCanvas && flyerCtx) {
          flyerCanvas.width = Math.max(1, Math.round(w * dpr));
          flyerCanvas.height = Math.max(1, Math.round(h * dpr));
          flyerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        canvasRectLeft = box.left;
        canvasRectTop = box.top;
        lastAppliedDpr = dpr;
        s.viewportW = w;
        s.viewportH = h;
        s.cachedObjectiveCoords = null;
        s.cachedObjectiveCoordsLevel = null;
        if (dimensionsChanged) {
          clearActiveDragOnResize();
        }
        const curLvl = propsRef.current.level;
        s.layoutGlide = null;
        s.metrics = computeLiveBoardMetrics(
          w, h, curLvl.rows, curLvl.cols, s.lessonLayout ? lessonPanelReserve(w) : 0,
        );
        lastRenderedSignature = '';
        renderSceneImmediate();
        if (dimensionsChanged) {
          wakeLoopRef.current?.();
        }
      };

      const syncViewportIfChanged = () => {
        const box = readCanvasViewport();
        if (box.width < 1 || box.height < 1) return;
        canvasRectLeft = box.left;
        canvasRectTop = box.top;
        const nextDpr = getEffectiveDpr(
          window.devicePixelRatio || 1,
          propsRef.current.graphicsSettings.resolutionScale,
          governor.cap,
        );
        if (needsCanvasResize(s.viewportW, s.viewportH, lastAppliedDpr, box, nextDpr)) {
          handleResize();
        }
      };

      s.vfx.applyGraphicsSettings(propsRef.current.graphicsSettings, governor.limitParticles);
      resizeFnRef.current = handleResize;
      handleResize();
      let resizeRafId = 0;
      const orientationTimers: number[] = [];
      const clearOrientationTimers = () => {
        while (orientationTimers.length > 0) {
          const tid = orientationTimers.pop();
          if (tid !== undefined) window.clearTimeout(tid);
        }
      };
      const scheduleResize = () => {
        if (disposed || resizeRafId) return;
        resizeRafId = requestAnimationFrame(() => {
          resizeRafId = 0;
          if (!disposed) handleResize();
        });
      };
      const scheduleOrientationSettle = () => {
        if (disposed) return;
        scheduleResize();
        clearOrientationTimers();
        for (const delayMs of [120, 320]) {
          orientationTimers.push(
            window.setTimeout(() => {
              if (!disposed) syncViewportIfChanged();
            }, delayMs),
          );
        }
      };
      const ro = new ResizeObserver(scheduleResize);
      ro.observe(document.documentElement);
      ro.observe(canvas);

      const screenToCell = (clientX: number, clientY: number): GridPos | null =>
        mapClientPointToCell(
          clientX,
          clientY,
          canvasRectLeft,
          canvasRectTop,
          s.metrics,
          (row, col) => Boolean(s.grid[row]?.[col]?.active),
        );

      const onPointerDown = (e: PointerEvent) => {
        if (propsRef.current.modalOpen) return;
        if (e.isPrimary === false && s.dragStart) return;
        syncViewportIfChanged();
        if (propsRef.current.shellState === 'title') {
          const mx = e.clientX - canvasRectLeft;
          const my = e.clientY - canvasRectTop;
          for (const tc of s.titleCandies) {
            const px = tc.x * s.viewportW + Math.sin(s.vfx.time * 1.4 + tc.phase) * 18;
            const py = tc.y * s.viewportH;
            if (Math.hypot(mx - px, my - py) <= tc.size * 0.62) {
              s.vfx.spawnTitlePop(px, py, tc.color);
              soundEngine.playMatch(2);
              // Playful radial physics shockwave nudging neighboring floating candies
              for (const other of s.titleCandies) {
                if (other === tc) continue;
                const ox = other.x * s.viewportW + Math.sin(s.vfx.time * 1.4 + other.phase) * 18;
                const oy = other.y * s.viewportH;
                const ddx = ox - px;
                const ddy = oy - py;
                const dist = Math.hypot(ddx, ddy);
                if (dist > 1 && dist < 340) {
                  const kick = 0.24 * Math.pow(1 - dist / 340, 1.3);
                  other.vx += (ddx / dist) * kick;
                  other.vyOffset += (ddy / dist) * kick;
                }
              }
              tc.y = 1.12;
              tc.vx = 0;
              tc.vyOffset = 0;
              tc.x =
                tc.x < 0.5
                  ? 0.06 + Math.random() * 0.19
                  : 0.76 + Math.random() * 0.18;
              return;
            }
          }
          return;
        }
        if (propsRef.current.shellState !== 'playing') return;
        if (propsRef.current.level.sugarMode === 'duel' && s.duelTurn === 'bot') return;
        if (s.phase === 'sugar-crush') {
          settleSugarCrushImmediately();
          return;
        }
        if (propsRef.current.autoPlay) {
          propsRef.current.onAutoPlayInterrupt?.();
        }
        let cell = screenToCell(e.clientX, e.clientY);
        if (cell && s.phase !== 'idle') {
          cell = findCandyAtPoint(
            s.grid,
            (e.clientX - canvasRectLeft - s.metrics.originX) / s.metrics.cellSize,
            (e.clientY - canvasRectTop - s.metrics.originY) / s.metrics.cellSize,
          ) ?? cell;
        }
        if (!cell) {
          s.selected = null;
          refreshComboPreview();
          return;
        }
        s.cursor = cell;
        s.cursorFromPointer = true;

        const armed = propsRef.current.armedBooster;
        if (armed && armed !== 'shuffle' && armed !== 'magicWand' && armed !== 'candyUfo') {
          executeBoosterAt(armed, cell);
          return;
        }

        if (s.phase !== 'idle') {
          // Touching the board again replaces, or calls off, the swap that was waiting.
          s.queuedSwap = null;
          if (!canQueue()) return;
        }

        const tryDetonateSelectedSpecial = (cellPos: GridPos): boolean => {
          const tappedCell = s.grid[cellPos.row]?.[cellPos.col];
          const activeStep = propsRef.current.tutorialStep;
          if (
            s.phase !== 'idle' ||
            activeStep?.lockOtherMoves ||
            !canDetonateSingleSpecial(tappedCell)
          ) {
            return false;
          }
          const curLvl = propsRef.current.level;
          s.selected = null;
          s.dragStart = null;
          s.dragTarget = null;
          s.queuedSwap = null;
          s.comboPreview = null;
          s.forgePreview = null;
          s.hint = null;
          s.idleTime = 0;
          s.turnMoveExecuted = true;
          s.chocolateDamagedThisTurn = false;
          if (!curLvl.isRushMode && curLvl.sugarMode !== 'zen') {
            s.movesLeft = Math.max(0, s.movesLeft - 1);
            if (s.movesLeft > 0 && s.movesLeft <= 5) {
              soundEngine.playLowMovesTick(s.movesLeft);
            }
          }
          s.cascade = 1;
          const runDoubleTapDetonation = () => {
            const beforeSnap = snapshotBoardCandies(s.grid);
            const res = detonateSingleSpecial(
              s.grid,
              cellPos,
              curLvl.objectives,
              s.objectives,
              s.cascade,
              computeFeverMultiplier(s.feverMeter),
              Math.random,
              true,
            );
            commitResolutionScoreAndRush(res.pointsEarned, res.effects, undefined, cellPos);
            addFever(res.feverGain);
            s.vfx.ingestEffects(res.effects, s.metrics, 52, beforeSnap, getObjectiveTargetCoords());
            applyExplosionForcesToGrid(res.effects);
            emitQuestDeltaFromEffects(res.effects, s.cascade, 0, false);
            markChocolateDamaged(res.effects);
            checkNewlyCompletedObjectives();
            const pan = colToStereoPan(cellPos.col, curLvl.cols);
            if (res.effects.some((ef) => ef.type === 'laser-h' || ef.type === 'laser-v')) {
              soundEngine.playLaser(pan);
            } else if (res.effects.some((ef) => ef.type === 'explosion')) {
              soundEngine.playExplosion(pan, 1.05);
            } else {
              soundEngine.playMatch(2, pan, res.clearedCount);
            }
            emitObstacleSounds(res.effects, curLvl.cols);
            if (res.pendingFishStrikes && res.pendingFishStrikes.length > 0) {
              soundEngine.playFishLaunch(pan);
              for (const strike of res.pendingFishStrikes) {
                s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
              }
              s.phase = 'fish-flight';
            } else {
              applyGravityAndRefill(
                s.grid,
                curLvl,
                Math.random,
                curLvl.objectives,
                s.objectives,
                s.dispenserCounts,
                getRushTumbleConfig(curLvl),
              );
              s.phase = 'falling';
              s.phaseTimer = 0.08;
            }
            emitHud();
          };

          const isWrappedDoubleTap = tappedCell.candy?.special === 'wrapped';
          const wrappedThreat = isWrappedDoubleTap
            ? collectObstaclesNearExplosion(s.grid, [
                { row: cellPos.row, col: cellPos.col, radiusCells: 1 },
              ])
            : [];
          if (isWrappedDoubleTap) {
            s.pendingExplosion = {
              blastCenters: [{ row: cellPos.row, col: cellPos.col }],
              shakeTargets: wrappedThreat,
              wrappedTargets: [{ row: cellPos.row, col: cellPos.col }],
              elapsed: 0,
              duration: WRAPPED_PRE_EXPLOSION_SHAKE_DURATION,
              onDetonate: runDoubleTapDetonation,
            };
            s.phase = 'explosion-telegraph';
            emitHud();
          } else {
            runDoubleTapDetonation();
          }
          return true;
        };

        if (s.selected) {
          if (s.selected.row === cell.row && s.selected.col === cell.col) {
            if (tryDetonateSelectedSpecial(cell)) {
              return;
            }
            const deselPiece = s.grid[cell.row]?.[cell.col]?.candy;
            if (deselPiece && s.phase === 'idle') {
              const imp = computeSelectSpringImpulse(false);
              deselPiece.scaleX = imp.scaleX;
              deselPiece.scaleY = imp.scaleY;
              deselPiece.blastY = (deselPiece.blastY ?? 0) + imp.blastY;
              deselPiece.blastVy = (deselPiece.blastVy ?? 0) + imp.blastVy;
              deselPiece.blastRotVel = (deselPiece.blastRotVel ?? 0) + imp.blastRotVel;
              s.scaleVelocities.set(deselPiece.id, { vx: imp.scaleVx, vy: imp.scaleVy });
              s.physicsActive = true;
            }
            s.selected = null;
            s.dragTarget = null;
            refreshComboPreview();
            wakeLoopRef.current?.();
            return;
          }
          if (areAdjacent(s.selected, cell)) {
            requestSwap(s.selected, cell);
            return;
          }
        }

        if (s.phase === 'idle' && !isSwappableCell(s.grid[cell.row]?.[cell.col])) {
          const lockedCell = s.grid[cell.row]?.[cell.col];
          if (lockedCell?.candy) {
            lockedCell.candy.blastVx = 5.2;
            lockedCell.candy.scaleX = 1.08;
            lockedCell.candy.scaleY = 0.92;
            s.scaleVelocities.set(lockedCell.candy.id, { vx: -1.4, vy: 1.4 });
            s.physicsActive = true;
          }
          const lx = s.metrics.originX + (cell.col + 0.5) * s.metrics.cellSize;
          const ly = s.metrics.originY + (cell.row + 0.5) * s.metrics.cellSize;
          s.vfx.spawnTapRipple(lx, ly, '#fda4af', s.metrics.cellSize * 0.52);
          soundEngine.playInvalidSwap(colToStereoPan(cell.col, s.metrics.cols));
          s.selected = null;
          s.dragTarget = null;
          refreshComboPreview();
          wakeLoopRef.current?.();
          return;
        }

        s.selected = cell;
        s.dragStart = { cell, candyId: s.grid[cell.row][cell.col].candy?.id, x: e.clientX, y: e.clientY };
        s.dragTarget = null;
        activePointerId = e.pointerId;
        if (s.phase === 'idle') {
          const piece = s.grid[cell.row][cell.col].candy;
          if (piece) {
            const imp = computeSelectSpringImpulse(true);
            piece.scaleX = imp.scaleX;
            piece.scaleY = imp.scaleY;
            piece.blastY = (piece.blastY ?? 0) + imp.blastY;
            piece.blastVy = (piece.blastVy ?? 0) + imp.blastVy;
            piece.blastRotVel = (piece.blastRotVel ?? 0) + imp.blastRotVel;
            s.scaleVelocities.set(piece.id, { vx: imp.scaleVx, vy: imp.scaleVy });
            s.physicsActive = true;
            const cx = s.metrics.originX + (cell.col + 0.5) * s.metrics.cellSize;
            const cy = s.metrics.originY + (cell.row + 0.5) * s.metrics.cellSize;
            s.vfx.spawnCandyTouchSparkle(cx, cy, piece.color, piece.special !== 'none', s.metrics.cellSize);
          }
          if (isGuidedCandy(cell)) {
            soundEngine.playPracticeCue('pickup', colToStereoPan(cell.col, s.metrics.cols));
          } else {
            soundEngine.playCandySelect(cell.col, s.metrics.cols);
          }
          refreshComboPreview();
        }
        wakeLoopRef.current?.();
      };

      const releasePieceWithSpring = (piece: {
        id: number;
        blastX?: number;
        blastY?: number;
        blastVx?: number;
        blastVy?: number;
        blastRotVel?: number;
      } | null | undefined) => {
        if (!piece) return;
        const imp = computeDragReleaseImpulse(piece.blastX ?? 0, piece.blastY ?? 0);
        if (imp.active) {
          piece.blastVx = (piece.blastVx ?? 0) + imp.blastVx;
          piece.blastVy = (piece.blastVy ?? 0) + imp.blastVy;
          piece.blastRotVel = (piece.blastRotVel ?? 0) + imp.blastRotVel;
          const prevSv = s.scaleVelocities.get(piece.id);
          s.scaleVelocities.set(piece.id, {
            vx: (prevSv?.vx ?? 0) + imp.scaleVx,
            vy: (prevSv?.vy ?? 0) + imp.scaleVy,
          });
          s.physicsActive = true;
          wakeLoopRef.current?.();
        } else {
          piece.blastX = 0;
          piece.blastY = 0;
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (propsRef.current.shellState === 'title') {
          s.titlePointer = { x: e.clientX - canvasRectLeft, y: e.clientY - canvasRectTop };
          return;
        }
        if (propsRef.current.shellState !== 'playing' || propsRef.current.modalOpen) return;
        if (s.dragStart && activePointerId !== null && e.pointerId !== activePointerId) return;
        const prevHover = s.hovered;
        const cell = screenToCell(e.clientX, e.clientY);
        const step = propsRef.current.tutorialStep;
        // Avoid drawing a second target over an unrelated candy after a retry.
        const hoverCell = cell && step?.lockOtherMoves && !propsRef.current.armedBooster &&
          !isGuidedCandy(cell) ? null : cell;
        s.hovered = hoverCell;
        if (
          s.phase === 'idle' &&
          !s.dragStart &&
          !propsRef.current.armedBooster &&
          hoverCell &&
          (prevHover?.row !== hoverCell.row || prevHover?.col !== hoverCell.col)
        ) {
          const hoveredPiece = s.grid[hoverCell.row]?.[hoverCell.col]?.candy;
          if (
            hoveredPiece &&
            Math.abs(hoveredPiece.y - hoverCell.row) < 0.04 &&
            !s.entryDelays.has(hoveredPiece.id) && !s.shuffleGlides.has(hoveredPiece.id)
          ) {
            const hDir = prevHover ? Math.sign(hoverCell.col - prevHover.col) : 0;
            const hImp = computeHoverSpringImpulse(hDir);
            hoveredPiece.scaleX = Math.max(hoveredPiece.scaleX, hImp.scaleX);
            hoveredPiece.scaleY = Math.min(hoveredPiece.scaleY, hImp.scaleY);
            hoveredPiece.blastVy = (hoveredPiece.blastVy ?? 0) + hImp.blastVy;
            hoveredPiece.blastRotVel = (hoveredPiece.blastRotVel ?? 0) + hImp.blastRotVel;
            const prevSv = s.scaleVelocities.get(hoveredPiece.id);
            s.scaleVelocities.set(hoveredPiece.id, {
              vx: (prevSv?.vx ?? 0) + hImp.scaleVx,
              vy: (prevSv?.vy ?? 0) + hImp.scaleVy,
            });
            s.physicsActive = true;
            wakeLoopRef.current?.();
          }
        }
        refreshComboPreview();
        if (propsRef.current.armedBooster) {
          s.cursor = hoverCell;
        }
        if (!s.dragStart || (s.phase !== 'idle' && !canQueue())) return;
        // The candy under the finger may have dropped since it was touched.
        if (s.dragStart.candyId !== undefined &&
          s.grid[s.dragStart.cell.row]?.[s.dragStart.cell.col]?.candy?.id !== s.dragStart.candyId) {
          const moved = findCandy(s.grid, s.dragStart.candyId);
          if (!moved) {
            s.dragStart = null;
            s.dragTarget = null;
            s.selected = null;
            return;
          }
          s.dragStart.cell = moved;
          s.selected = moved;
        }
        const dx = e.clientX - s.dragStart.x;
        const dy = e.clientY - s.dragStart.y;
        const threshold = Math.max(16, s.metrics.cellSize * 0.32);
        const dragDist = Math.hypot(dx, dy);
        const draggedPiece = s.grid[s.dragStart.cell.row]?.[s.dragStart.cell.col]?.candy;
        const resetDragTargetPull = (pos: GridPos | null) => {
          if (pos) releasePieceWithSpring(s.grid[pos.row]?.[pos.col]?.candy);
        };
        if (dragDist >= threshold) {
          const { row, col } = s.dragStart.cell;
          const prePullMag = draggedPiece
            ? Math.hypot(draggedPiece.blastX ?? 0, draggedPiece.blastY ?? 0)
            : 0;
          const handoffProgress = Math.min(0.18, prePullMag * 0.72);
          let target: GridPos;
          if (Math.abs(dx) > Math.abs(dy)) {
            target = { row, col: col + (dx > 0 ? 1 : -1) };
          } else {
            target = { row: row + (dy > 0 ? 1 : -1), col };
          }
          if (s.dragTarget && (s.dragTarget.row !== target.row || s.dragTarget.col !== target.col)) {
            resetDragTargetPull(s.dragTarget);
          }
          s.dragStart = null;
          requestSwap({ row, col }, target, handoffProgress);
          s.dragTarget = null;
        } else if (dragDist > 4) {
          const predicted = computeDragTargetCell(
            s.dragStart.cell,
            dx,
            dy,
            5,
            s.metrics.rows,
            s.metrics.cols,
          );
          const predictedCell = predicted ? s.grid[predicted.row]?.[predicted.col] : undefined;
          const nextDragTarget = predicted && isSwappableCell(predictedCell) &&
            isStepAllowedSwap(step ?? null, s.dragStart.cell, predicted) ? predicted : null;
          const targetChanged =
            (s.dragTarget?.row ?? -1) !== (nextDragTarget?.row ?? -1) ||
            (s.dragTarget?.col ?? -1) !== (nextDragTarget?.col ?? -1);
          if (targetChanged) {
            resetDragTargetPull(s.dragTarget);
            if (nextDragTarget && !propsRef.current.tutorialStep?.lockOtherMoves) {
              const preview = previewSwapOutcome(s.grid, s.dragStart.cell, nextDragTarget);
              if (preview.valid) {
                soundEngine.playTileHover(
                  nextDragTarget.col,
                  s.metrics.cols,
                  preview.isCombo || preview.spawnSpecial !== 'none',
                );
              }
            }
          }
          s.dragTarget = nextDragTarget;
          if (s.phase === 'idle') {
            refreshComboPreview(s.dragStart.cell, nextDragTarget);
          }

          if (draggedPiece && s.phase === 'idle') {
            // Elastic jelly pull + velocity-free angular tilt + magnetic snap-tension for valid matches/combos
            const pull = computeDragPullPhysics(dx, dy, threshold);
            const dragPreview = nextDragTarget
              ? previewSwapOutcome(s.grid, s.dragStart.cell, nextDragTarget)
              : null;
            const magSnap = computeDragMagneticSnap(
              dx,
              dy,
              threshold,
              Boolean(dragPreview?.valid),
              Boolean(dragPreview?.isCombo),
            );
            draggedPiece.blastX = pull.leadOffsetX * magSnap.magneticPullBoost;
            draggedPiece.blastY = pull.leadOffsetY * magSnap.magneticPullBoost;
            draggedPiece.blastVx = 0;
            draggedPiece.blastVy = 0;
            draggedPiece.scaleX = pull.leadScaleX;
            draggedPiece.scaleY = pull.leadScaleY;
            draggedPiece.rotation = magSnap.tiltRad;
            const neighborPiece = nextDragTarget
              ? s.grid[nextDragTarget.row]?.[nextDragTarget.col]?.candy
              : null;
            if (neighborPiece && neighborPiece.id !== draggedPiece.id) {
              neighborPiece.blastX = pull.targetOffsetX * magSnap.magneticPullBoost;
              neighborPiece.blastY = pull.targetOffsetY * magSnap.magneticPullBoost;
              neighborPiece.blastVx = 0;
              neighborPiece.blastVy = 0;
              neighborPiece.scaleX = pull.targetScaleX * magSnap.targetPulseScale;
              neighborPiece.scaleY = pull.targetScaleY * magSnap.targetPulseScale;
              neighborPiece.rotation = -magSnap.tiltRad * 0.45;
            }
            if (pull.pullRatio > 0.22) {
              const px = s.metrics.originX + (s.dragStart.cell.col + 0.5 + draggedPiece.blastX) * s.metrics.cellSize;
              const py = s.metrics.originY + (s.dragStart.cell.row + 0.5 + draggedPiece.blastY) * s.metrics.cellSize;
              const last = s.lastTrailPos;
              if (targetChanged || !last || Math.hypot(px - last.x, py - last.y) >= s.metrics.cellSize * 0.09) {
                s.lastTrailPos = { x: px, y: py };
                s.vfx.spawnDragTrailSparkle(
                  px,
                  py,
                  dx,
                  dy,
                  draggedPiece.color,
                  Boolean(dragPreview?.isCombo),
                  s.metrics.cellSize,
                );
              }
            }
            s.physicsActive = true;
          }
        } else {
          s.lastTrailPos = null;
          resetDragTargetPull(s.dragTarget);
          releasePieceWithSpring(draggedPiece);
          s.dragTarget = null;
          refreshComboPreview();
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        if (activePointerId !== null && e.pointerId !== activePointerId) return;
        activePointerId = null;
        if (s.dragStart) {
          const piece = s.grid[s.dragStart.cell.row]?.[s.dragStart.cell.col]?.candy;
          releasePieceWithSpring(piece);
        }
        if (s.dragTarget) {
          const targetPiece = s.grid[s.dragTarget.row]?.[s.dragTarget.col]?.candy;
          releasePieceWithSpring(targetPiece);
        }
        s.dragStart = null;
        s.dragTarget = null;
        s.lastTrailPos = null;
        refreshComboPreview();
      };

      const onPointerLeave = () => {
        s.hovered = null;
        s.titlePointer = null;
        refreshComboPreview();
      };

      const onKeyDown = (e: KeyboardEvent) => {
        if (propsRef.current.shellState !== 'playing' || propsRef.current.modalOpen) return;
        if (propsRef.current.level.sugarMode === 'duel' && s.duelTurn === 'bot') return;
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

        const key = e.key;
        if (e.target instanceof HTMLButtonElement && (key === 'Enter' || key === ' ')) return;
        if (s.phase === 'sugar-crush') {
          if (key === 'Enter' || key === ' ' || key === 'Escape') {
            e.preventDefault();
            settleSugarCrushImmediately();
          }
          return;
        }
        const cols = s.grid[0]?.length ?? 8;

        if (key === 'Escape') {
          if (propsRef.current.armedBooster) {
            e.preventDefault();
            e.stopImmediatePropagation();
            propsRef.current.onBoosterCancel();
            return;
          }
          if (s.selected) {
            e.preventDefault();
            e.stopImmediatePropagation();
            s.selected = null;
            refreshComboPreview(null, null);
            soundEngine.playClick();
            wakeLoopRef.current?.();
            return;
          }
        }

        const dirMap: Record<string, [number, number]> = {
          ArrowUp: [-1, 0],
          w: [-1, 0],
          W: [-1, 0],
          ArrowDown: [1, 0],
          s: [1, 0],
          S: [1, 0],
          ArrowLeft: [0, -1],
          a: [0, -1],
          A: [0, -1],
          ArrowRight: [0, 1],
          d: [0, 1],
          D: [0, 1],
        };

        if (dirMap[key]) {
          e.preventDefault();
          if (propsRef.current.autoPlay) {
            propsRef.current.onAutoPlayInterrupt?.();
          }
          const [dr, dc] = dirMap[key];
          const nextCursor = computeKeyboardCursorStep(s.grid, s.cursor, dr, dc);
          s.cursorFromPointer = false;
          if (!nextCursor) {
            return;
          }
          if (!s.cursor) {
            s.cursor = nextCursor;
            soundEngine.playTileHover(nextCursor.col, cols, false);
            wakeLoopRef.current?.();
            return;
          }
          if (s.selected && areAdjacent(s.selected, nextCursor)) {
            requestSwap(s.selected, nextCursor);
            s.cursor = nextCursor;
          } else {
            s.cursor = nextCursor;
            soundEngine.playTileHover(nextCursor.col, cols, false);
            refreshComboPreview(s.selected, nextCursor);
          }
          wakeLoopRef.current?.();
        } else if (key === 'Enter' || key === ' ') {
          if (!s.cursor) return;
          e.preventDefault();
          const armed = propsRef.current.armedBooster;
          if (armed && armed !== 'shuffle' && armed !== 'magicWand' && armed !== 'candyUfo') {
            executeBoosterAt(armed, s.cursor);
            return;
          }
          const cursorCell = s.grid[s.cursor.row]?.[s.cursor.col];
          if (!cursorCell || !isSwappableCell(cursorCell)) {
            return;
          }
          if (!s.selected) {
            s.selected = { ...s.cursor };
            soundEngine.playClick();
            refreshComboPreview(s.selected, s.cursor);
            wakeLoopRef.current?.();
          } else if (s.selected.row === s.cursor.row && s.selected.col === s.cursor.col) {
            // Double-Enter/Space on a selected Special Candy detonates it in place just like pointer double-tap
            const tappedCell = s.grid[s.cursor.row]?.[s.cursor.col];
            const activeStep = propsRef.current.tutorialStep;
            if (
              s.phase === 'idle' &&
              !activeStep?.lockOtherMoves &&
              canDetonateSingleSpecial(tappedCell)
            ) {
              const cellPos = { ...s.cursor };
              const curLvl = propsRef.current.level;
              s.selected = null;
              s.dragStart = null;
              s.dragTarget = null;
              s.queuedSwap = null;
              s.comboPreview = null;
              s.forgePreview = null;
              s.hint = null;
              s.idleTime = 0;
              s.turnMoveExecuted = true;
              s.chocolateDamagedThisTurn = false;
              if (!curLvl.isRushMode && curLvl.sugarMode !== 'zen') {
                s.movesLeft = Math.max(0, s.movesLeft - 1);
                if (s.movesLeft > 0 && s.movesLeft <= 5) {
                  soundEngine.playLowMovesTick(s.movesLeft);
                }
              }
              s.cascade = 1;
              const runKbDetonation = () => {
                const beforeSnap = snapshotBoardCandies(s.grid);
                const res = detonateSingleSpecial(
                  s.grid,
                  cellPos,
                  curLvl.objectives,
                  s.objectives,
                  s.cascade,
                  computeFeverMultiplier(s.feverMeter),
                  Math.random,
                  true,
                );
                commitResolutionScoreAndRush(res.pointsEarned, res.effects, undefined, cellPos);
                addFever(res.feverGain);
                s.vfx.ingestEffects(res.effects, s.metrics, 52, beforeSnap, getObjectiveTargetCoords());
                applyExplosionForcesToGrid(res.effects);
                emitQuestDeltaFromEffects(res.effects, s.cascade, 0, false);
                markChocolateDamaged(res.effects);
                checkNewlyCompletedObjectives();
                const pan = colToStereoPan(cellPos.col, curLvl.cols);
                if (res.effects.some((ef) => ef.type === 'laser-h' || ef.type === 'laser-v')) {
                  soundEngine.playLaser(pan);
                } else if (res.effects.some((ef) => ef.type === 'explosion')) {
                  soundEngine.playExplosion(pan, 1.05);
                } else {
                  soundEngine.playMatch(2, pan, res.clearedCount);
                }
                emitObstacleSounds(res.effects, curLvl.cols);
                if (res.pendingFishStrikes && res.pendingFishStrikes.length > 0) {
                  soundEngine.playFishLaunch(pan);
                  for (const strike of res.pendingFishStrikes) {
                    s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
                  }
                  s.phase = 'fish-flight';
                } else {
                  applyGravityAndRefill(
                    s.grid,
                    curLvl,
                    Math.random,
                    curLvl.objectives,
                    s.objectives,
                    s.dispenserCounts,
                    getRushTumbleConfig(curLvl),
                  );
                  s.phase = 'falling';
                  s.phaseTimer = 0.08;
                }
                emitHud();
              };
              const isWrappedDoubleTap = tappedCell.candy?.special === 'wrapped';
              const wrappedThreat = isWrappedDoubleTap
                ? collectObstaclesNearExplosion(s.grid, [
                    { row: cellPos.row, col: cellPos.col, radiusCells: 1 },
                  ])
                : [];
              if (isWrappedDoubleTap) {
                s.pendingExplosion = {
                  blastCenters: [{ row: cellPos.row, col: cellPos.col }],
                  shakeTargets: wrappedThreat,
                  wrappedTargets: [{ row: cellPos.row, col: cellPos.col }],
                  elapsed: 0,
                  duration: WRAPPED_PRE_EXPLOSION_SHAKE_DURATION,
                  onDetonate: runKbDetonation,
                };
                s.phase = 'explosion-telegraph';
                emitHud();
              } else {
                runKbDetonation();
              }
            } else {
              s.selected = null;
              refreshComboPreview();
            }
          } else if (areAdjacent(s.selected, s.cursor)) {
            startSwap(s.selected, s.cursor);
          } else {
            s.selected = { ...s.cursor };
            soundEngine.playClick();
          }
        }
        wakeLoopRef.current?.();
      };

      const onBlur = () => {
        activePointerId = null;
        s.dragStart = null;
        s.dragTarget = null;
        s.queuedSwap = null;
        s.hovered = null;
        s.comboPreview = null;
        s.forgePreview = null;
      };

      const onVisibilityChange = () => {
        if (document.hidden) {
          onBlur();
        } else {
          scheduleOrientationSettle();
        }
      };

      const screenOrientation = window.screen?.orientation;
      const visualViewport = window.visualViewport;

      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointerleave', onPointerLeave);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('blur', onBlur);
      window.addEventListener('scroll', updateCanvasRect, { passive: true });
      window.addEventListener('resize', scheduleResize);
      window.addEventListener('orientationchange', scheduleOrientationSettle);
      window.addEventListener('pageshow', scheduleOrientationSettle);
      screenOrientation?.addEventListener?.('change', scheduleOrientationSettle);
      visualViewport?.addEventListener?.('resize', scheduleResize);
      visualViewport?.addEventListener?.('scroll', updateCanvasRect);
      document.addEventListener('visibilitychange', onVisibilityChange);

      // A beat between the last candy settling and the result screen: the board dims from the
      // top, so running out of moves reads as part of the game instead of a dialog cutting in.
      const beginLoss = () => {
        const lvl = propsRef.current.level;
        s.phase = 'losing';
        s.phaseTimer = s.vfx.reducedMotion ? 0.5 : 1.15;
        s.selected = null;
        s.dragStart = null;
        s.dragTarget = null;
        s.queuedSwap = null;
        s.hint = null;
        s.vfx.dimBoard();
        s.vfx.showQuietCallout(
          lvl.sugarMode !== 'boss' && isNearMiss(summarizeGoals(lvl.objectives, s.objectives, s.score))
            ? 'SO CLOSE!'
            : 'OUT OF MOVES!',
          s.metrics,
        );
        soundEngine.setMusicIntensity({ cascadeStreak: 0 });
        soundEngine.playDefeat();
        emitHud();
      };

      // Winning with the last move has no bonus finale, so it gets a beat of its own: the board
      // cheers before the result screen covers it.
      const beginWin = () => {
        s.phase = 'winning';
        s.phaseTimer = s.vfx.reducedMotion ? 0.5 : WIN_WAVE_SECONDS;
        s.selected = null;
        s.dragStart = null;
        s.dragTarget = null;
        s.queuedSwap = null;
        s.hint = null;
        s.vfx.startWinWave(s.metrics);
        s.vfx.showQuietCallout(s.movesLeft <= 0 ? 'LAST-MOVE WIN!' : 'LEVEL CLEAR!', s.metrics);
        soundEngine.playSugarCrush();
        emitHud();
      };

      /** Turns a few candies into specials once the board has settled, so the gift is seen. */
      const giveComebackSpecials = () => {
        comebackPendingRef.current = false;
        const specials = propsRef.current.comeback ?? [];
        if (specials.length === 0 || s.score > 0 || s.movesLeft !== s.movesTotal) return;
        const placed = applyWinStreakBonuses(s.grid, [...specials]);
        if (placed.length === 0) return;
        const giftOrigin = getHudElementCenter(['hud-win-streak', 'hud-level-badge', 'hud-moves'], {
          x: s.metrics.originX + s.metrics.boardWidth * 0.5,
          y: Math.max(48, s.metrics.originY - s.metrics.cellSize * 0.85),
        });
        for (let gi = 0; gi < placed.length; gi++) {
          const { pos, color, special } = placed[gi];
          if (giftOrigin && gi < MAX_TOP_PANEL_FLYERS) {
            s.vfx.spawnPanelToBoardFlyer(
              giftOrigin.x,
              giftOrigin.y,
              pos.row,
              pos.col,
              s.metrics,
              color,
              special,
              { duration: 0.54, delay: gi * 0.11, index: gi, total: Math.min(placed.length, MAX_TOP_PANEL_FLYERS) },
            );
          }
          s.vfx.spawnSpecialBirthBurst(pos.row, pos.col, color, special, s.metrics);
        }
        s.vfx.showQuietCallout('HELPING HAND!', s.metrics);
        const last = placed[placed.length - 1];
        soundEngine.playSpecialCreate(last.special, colToStereoPan(last.pos.col, s.metrics.cols));
        s.gridVersion += 1;
        s.physicsActive = true;
      };

      const finishRun = (won: boolean) => {
        const alreadyMourned = s.phase === 'losing';
        s.phase = 'ended';
        s.pendingSugarCrush = null;
        soundEngine.setMusicIntensity({ cascadeStreak: 0, urgency: 0 });
        const lvl = propsRef.current.level;
        const stars = won ? Math.max(1, calculateStars(s.score, lvl.starThresholds)) : 0;
        const completedCount = lvl.objectives.filter((obj) =>
          obj.kind.type === 'score'
            ? s.score >= obj.target
            : (s.objectives[obj.id] ?? 0) >= obj.target,
        ).length;
        if (won) {
          soundEngine.playVictory();
          s.vfx.spawnVictoryConfetti(s.viewportW, s.viewportH);
          propsRef.current.onGameplayQuestEvent?.({ levelsWon: 1 });
        } else if (!alreadyMourned) {
          soundEngine.playDefeat();
        }
        const finalMovesLeft = s.sugarCrushMovesStart ?? s.movesLeft;
        const duelResult: DuelOutcome | undefined =
          lvl.sugarMode === 'duel' ? evaluateDuelOutcome(s.duelYouScore, s.duelBotScore) : undefined;
        emitHud();
        propsRef.current.onRunFinished({
          won,
          score: lvl.sugarMode === 'duel' ? s.duelYouScore : s.score,
          stars,
          movesUsed: Math.max(0, s.movesTotal - finalMovesLeft),
          movesLeft: finalMovesLeft,
          maxCascade: s.maxCascade,
          objectivesCompleted: lvl.sugarMode === 'boss' ? (s.bossHp <= 0 ? 1 : 0) : completedCount,
          objectivesTotal: lvl.objectives.length,
          isRushMode: lvl.isRushMode,
          bonusTimeEarned: lvl.isRushMode ? s.bonusTimeEarned : undefined,
          rushWaveReached: lvl.isRushMode ? s.rushWave : undefined,
          rushObstaclesCleared: lvl.isRushMode ? s.rushObstaclesCleared : undefined,
          autoShare: lvl.isRushMode ? s.autoSwapsMade / Math.max(1, s.swapsMade) : undefined,
          sugarCrushBonus: s.sugarCrushBonus > 0 ? s.sugarCrushBonus : undefined,
          sugarMode: lvl.sugarMode,
          bossHpRemaining: lvl.sugarMode === 'boss' ? s.bossHp : undefined,
          bossMaxHp: lvl.sugarMode === 'boss' ? s.bossMaxHp : undefined,
          duelYouScore: lvl.sugarMode === 'duel' ? s.duelYouScore : undefined,
          duelBotScore: lvl.sugarMode === 'duel' ? s.duelBotScore : undefined,
          duelResult,
          goals: summarizeGoals(lvl.objectives, s.objectives, s.score),
        });
      };

      const settleSugarCrushImmediately = () => {
        const sc = s.pendingSugarCrush;
        if (!sc) {
          if (s.phase === 'sugar-crush') finishRun(true);
          return;
        }
        const totalBonus = sc.movesStart * SUGAR_CRUSH_POINTS_PER_MOVE;
        const remainingBonus = Math.max(0, totalBonus - sc.bonusAcc);
        if (remainingBonus > 0) {
          s.score += remainingBonus;
          sc.bonusAcc += remainingBonus;
          s.sugarCrushBonus = sc.bonusAcc;
        }
        s.movesLeft = 0;
        s.pendingSugarCrush = null;
        s.vfx.flyers = s.vfx.flyers.filter((f) => !f.isMoveBonus);
        finishRun(true);
      };

      const startSugarCrush = () => {
        const movesStart = Math.max(0, s.movesLeft);
        if (movesStart <= 0) {
          finishRun(true);
          return;
        }
        const normalCandidates: GridPos[] = [];
        const specialCandidates: GridPos[] = [];
        for (let r = 0; r < s.grid.length; r++) {
          for (let c = 0; c < s.grid[r].length; c++) {
            const cellCandy = s.grid[r][c].active ? s.grid[r][c].candy : null;
            if (!cellCandy || cellCandy.special === 'drop-target') continue;
            if (cellCandy.special === 'none') {
              normalCandidates.push({ row: r, col: c });
            } else {
              specialCandidates.push({ row: r, col: c });
            }
          }
        }
        const shuffleInPlace = (arr: GridPos[]) => {
          for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
          }
        };
        shuffleInPlace(normalCandidates);
        shuffleInPlace(specialCandidates);
        const candidates = [...normalCandidates, ...specialCandidates];
        const totalSteps = Math.min(movesStart, MAX_TOP_PANEL_FLYERS);

        // Locate the Moves counter HUD pill so leftover move objects launch directly from it
        let originX = s.viewportW * 0.5;
        let originY = Math.max(44, s.metrics.originY - 62);
        if (typeof document !== 'undefined') {
          const movesEl = document.querySelector<HTMLElement>('[data-testid="hud-moves"]');
          if (movesEl) {
            const rect = movesEl.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              originX = rect.left + rect.width * 0.5;
              originY = rect.top + rect.height * 0.5;
            }
          }
        }

        const fallbackPos = {
          row: Math.floor(propsRef.current.level.rows * 0.5),
          col: Math.floor(propsRef.current.level.cols * 0.5),
        };
        const targetSpecs: Array<{ row: number; col: number; x: number; y: number; color: CandyColor }> = [];
        for (let i = 0; i < totalSteps; i++) {
          const pos = candidates.length > 0 ? candidates[i % candidates.length] : fallbackPos;
          const piece = s.grid[pos.row]?.[pos.col]?.candy;
          targetSpecs.push({
            row: pos.row,
            col: pos.col,
            x: s.metrics.originX + (pos.col + 0.5) * s.metrics.cellSize,
            y: s.metrics.originY + (pos.row + 0.5) * s.metrics.cellSize,
            color: piece?.color ?? 'yellow',
          });
        }

        const plan = computeSugarCrushFlightPlan(
          totalSteps,
          originX,
          originY,
          targetSpecs,
          s.metrics.cellSize,
        );
        const flightItems: PendingSugarCrushFlightItem[] = plan.items.map((item, idx) => ({
          ...item,
          color: targetSpecs[idx]?.color ?? 'yellow',
          launched: false,
          landed: false,
          detonated: false,
        }));

        s.selected = null;
        s.hint = null;
        s.comboPreview = null;
        s.forgePreview = null;
        s.sugarCrushMovesStart = movesStart;
        s.sugarCrushBonus = 0;
        s.pendingSugarCrush = {
          movesStart,
          totalSteps,
          stepIndex: 0,
          timer: 0.08,
          bonusAcc: 0,
          candidates,
          stage: 'flying',
          elapsed: 0,
          flightItems,
          detonateDelay: plan.detonateStartDelay,
          detonateInterval: plan.detonateInterval,
          detonateIndex: 0,
        };
        s.phase = 'sugar-crush';
        soundEngine.playSugarCrush();
        emitHud();
      };

      let lastTs = performance.now();
      let rafId = 0;
      let timerId = 0;
      let disposed = false;
      let flyerLayerDirty = false;
      const reducedMotionMql =
        typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-reduced-motion: reduce)')
          : null;
      let lastHighlight: TutorialBoardHighlight | null = null;
      let lastBlastShown = false;
      let reportedStep: TutorialStep | null = null;
      let reportedVersion = -1;
      let lastGuideHeld = false;
      let targetGuide: TargetGuide | null = null;
      let targetVersion = -1;
      let moveGuide: MoveGuide | null = null;
      let guideVersion = -1;
      let guideTarget: GridPos | undefined;
      const objectiveCatchElCache = new Map<string, HTMLElement>();
      const catchPulses = new WeakMap<HTMLElement, Animation>();

      /** Whether the last frame asked for the next one at once, so the gap shows the real speed. */
      let fullSpeed = false;
      const scheduleNext = (frameMs: number, isResting: boolean) => {
        if (disposed) return;
        const delayMs = computeSmartFrameDelayMs(
          frameMs,
          propsRef.current.graphicsSettings.targetFps,
          isResting,
          propsRef.current.modalOpen,
        );
        fullSpeed = !isResting && !propsRef.current.modalOpen && propsRef.current.graphicsSettings.targetFps === 60;
        if (delayMs > 0) {
          timerId = window.setTimeout(() => {
            timerId = 0;
            if (!disposed) rafId = requestAnimationFrame(tick);
          }, delayMs);
        } else {
          rafId = requestAnimationFrame(tick);
        }
      };

      wakeLoopRef.current = () => {
        if (disposed || timerId === 0) return;
        window.clearTimeout(timerId);
        timerId = 0;
        rafId = requestAnimationFrame(tick);
      };

      const tick = (now: number) => {
        if (disposed) return;
        if (typeof document !== 'undefined' && document.hidden) {
          lastTs = now;
          scheduleNext(140, true);
          return;
        }
        const frameStart = performance.now();
        const rawDt = (now - lastTs) / 1000;
        lastTs = now;
        const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
        // Rush keeps its pace: its medals are set for it.
        s.hurry = stepHurry(s.hurry, s.queuedSwap !== null && !propsRef.current.level.isRushMode, dt);
        const animDt = Math.min(scaleAnimationDt(dt) * s.hurry, 0.045);
        s.vfx.reducedMotion = reducedMotionMql?.matches ?? false;

        const state = propsRef.current.shellState;
        const curLevel = propsRef.current.level;
        const curTheme = propsRef.current.visualTheme;
        const gs = propsRef.current.graphicsSettings;
        if (fullSpeed && gs.resolutionScale === 'auto') {
          const limited = governor.limitParticles;
          const resize = governor.push(rawDt * 1000, window.devicePixelRatio || 1);
          if (limited !== governor.limitParticles) {
            s.vfx.applyGraphicsSettings(gs, governor.limitParticles);
          }
          if (resize) handleResize();
        }
        const renderSig = `${curTheme}|${gs.resolutionScale}|${gs.particleLevel}|${gs.postProcessing}|${gs.ambientEffects}|${gs.screenShake}|${getSpriteLoadVersion()}`;

        if (state === 'title') {
          if (propsRef.current.modalOpen && lastRenderedSignature === renderSig) {
            scheduleNext(120, true);
            return;
          }
          lastRenderedSignature = renderSig;
          s.vfx.step(animDt);
          drawWorldBackdrop(
            ctx,
            s.viewportW,
            s.viewportH,
            curLevel.world,
            s.vfx,
            curTheme,
          );
          drawTitleBokeh();
          for (const tc of s.titleCandies) {
            let gentleRot = 0;
            let scaleX = 1;
            let scaleY = 1;
            if (s.vfx.ambientEffectsEnabled) {
              const stepped = stepTitleCandyPhysics(
                tc,
                animDt,
                s.vfx.time,
                s.viewportW,
                s.viewportH,
                s.titlePointer?.x ?? null,
                s.titlePointer?.y ?? null,
              );
              tc.x = stepped.x;
              tc.y = stepped.y;
              tc.vx = stepped.vx;
              tc.vyOffset = stepped.vyOffset;
              gentleRot = stepped.rotationRad;
              scaleX = stepped.scaleX;
              scaleY = stepped.scaleY;
            }
            const px =
              tc.x * s.viewportW +
              (s.vfx.ambientEffectsEnabled ? Math.sin(s.vfx.time * 1.4 + tc.phase) * 18 : 0);
            const py = tc.y * s.viewportH;
            const depthNorm = Math.max(0, Math.min(1, (tc.size - 46) / 24));
            ctx.save();
            ctx.globalAlpha = 0.72 + depthNorm * 0.22;
            drawGlossyCandy(
              ctx,
              px,
              py,
              tc.size,
              tc.color,
              tc.special,
              s.vfx.time,
              scaleX,
              scaleY,
              gentleRot,
              true,
            );
            ctx.restore();
          }
          const hasTitleVfx = s.vfx.hasActiveAnimation();
          if (hasTitleVfx) {
            renderVfxParticles(ctx, s.vfx, 56);
          }
          renderPostProcessingPass(ctx, s.viewportW, s.viewportH, s.vfx, curTheme);
          const titleFrameMs = performance.now() - frameStart;
          scheduleNext(titleFrameMs, !s.vfx.ambientEffectsEnabled && !hasTitleVfx);
          return;
        }

        if (state === 'paused' || propsRef.current.modalOpen) {
          if (lastRenderedSignature !== renderSig) {
            lastRenderedSignature = renderSig;
            renderSceneImmediate();
          }
          scheduleNext(120, true);
          return;
        }
        lastRenderedSignature = renderSig;

        // Lessons keep their panel off the board; it grows back once the lesson is over.
        const lessonOpen = Boolean(propsRef.current.tutorialStep) || propsRef.current.lessonBannerOpen;
        if (lessonOpen !== s.lessonLayout) {
          s.lessonLayout = lessonOpen;
          const to = computeLiveBoardMetrics(
            s.viewportW, s.viewportH, curLevel.rows, curLevel.cols,
            lessonOpen ? lessonPanelReserve(s.viewportW) : 0,
          );
          if (lessonOpen || reducedMotionMql?.matches) {
            s.layoutGlide = null;
            s.metrics = to;
          } else {
            s.layoutGlide = { from: s.metrics, to, time: 0 };
          }
        }
        if (s.layoutGlide) {
          s.layoutGlide.time += dt;
          s.metrics = lerpBoardMetrics(s.layoutGlide.from, s.layoutGlide.to, s.layoutGlide.time / 0.36);
          if (s.layoutGlide.time >= 0.36) s.layoutGlide = null;
        }

        s.vfx.step(animDt, s.metrics);
        if (s.pendingImpact && (s.pendingImpact.wait -= animDt) <= 0) {
          const { land } = s.pendingImpact;
          s.pendingImpact = null;
          land();
        }
        if (s.vfx.fishHopX !== null) {
          const hopCol = (s.vfx.fishHopX - s.metrics.originX) / s.metrics.cellSize - 0.5;
          soundEngine.playFishHop(colToStereoPan(hopCol, curLevel.cols));
        }
        const simDt = s.vfx.hitstop > 0 ? 0 : animDt;

        // Sugar Rush 60s countdown clock (ticks smoothly during active play)
        if (curLevel.isRushMode && s.phase !== 'ended') {
          const prevDisplay =
            s.timeLeft <= 10 ? Math.ceil(s.timeLeft * 10) : Math.ceil(s.timeLeft);
          s.timeLeft = Math.max(0, s.timeLeft - dt);
          const nextDisplay =
            s.timeLeft <= 10 ? Math.ceil(s.timeLeft * 10) : Math.ceil(s.timeLeft);
          const wholeSec = Math.ceil(s.timeLeft);
          if (wholeSec <= 10 && wholeSec >= 1 && wholeSec < s.lastTickSec) {
            s.lastTickSec = wholeSec;
            soundEngine.playCountdownTick(wholeSec);
          }
          if (s.timeLeft <= 0 && s.phase === 'idle') {
            finishRun(s.score >= curLevel.starThresholds[0]);
            return;
          }
          if (nextDisplay !== prevDisplay) {
            emitHud();
          }
        }

        // Gravity, elastic squash, column compression and blast recovery.
        let anyFalling = false;
        let anyBlastMotion = false;
        let anyEntryAnim = false;
        let anyRotMotion = false;
        const needsPhysicsStep =
          s.physicsActive ||
          s.phase !== 'idle' ||
          s.entryDelays.size > 0 ||
          s.shuffleGlides.size > 0 ||
          s.fallVelocities.size > 0 ||
          s.slideVelocities.size > 0 ||
          s.scaleVelocities.size > 0;
        if (needsPhysicsStep) {
          const rotDecayFactor = Math.exp(-11.5 * animDt);
          const kSpring = 185;
          const cDamp = 10.5;
          const kScale = 360;
          const cScale = 19.5;
          for (const row of s.grid) {
            for (const cell of row) {
              const c = cell.candy;
              if (!c) continue;

              if (s.pendingImpact?.hiddenCandyId === c.id) {
                anyEntryAnim = true;
                continue;
              }

              const glide = s.shuffleGlides.get(c.id);
              if (glide) {
                glide.time = s.vfx.reducedMotion ? SHUFFLE_GLIDE_SECONDS : glide.time + simDt;
                const step = computeShuffleGlide(glide.time, glide.from, { x: c.col, y: c.row }, s.metrics);
                c.x = step.x;
                c.y = step.y;
                c.scaleX = c.scaleY = step.scale;
                anyEntryAnim = true;
                if (step.done) {
                  s.shuffleGlides.delete(c.id);
                  if (!s.vfx.reducedMotion) s.scaleVelocities.set(c.id, { vx: 2.6, vy: -2.2 });
                }
                continue;
              }

              // Sample the whole descent before handing off to the landing spring.
              const entryDelay = s.entryDelays.get(c.id);
              if (entryDelay !== undefined) {
                const nextDelay = s.vfx.reducedMotion ? 0 : computeEntryDelayStep(entryDelay, rawDt);
                const pose = computeBoardEntryPose(nextDelay);
                c.scaleX = pose.scaleX;
                c.scaleY = pose.scaleY;
                c.blastY = pose.offsetY;
                anyEntryAnim = true;
                if (nextDelay > 0) {
                  s.entryDelays.set(c.id, nextDelay);
                } else {
                  s.entryDelays.delete(c.id);
                  if (!s.vfx.reducedMotion) {
                    const bounce = computeLandingBounce(0.55);
                    s.scaleVelocities.set(c.id, { vx: bounce.scaleVx, vy: bounce.scaleVy });
                    c.blastVy = bounce.dipVy;
                  }
                }
                continue;
              }

              // The swap sets both poses directly. Do not accumulate spring velocity underneath it.
              const pair = s.swapPair;
              if (pair && ((pair.a.row === c.row && pair.a.col === c.col) ||
                (pair.b.row === c.row && pair.b.col === c.col))) continue;
              // A stationary finger should hold the same pose between pointer events.
              if (s.phase === 'idle' && s.dragStart && s.dragTarget &&
                (s.dragStart.candyId === c.id || (s.dragTarget.row === c.row && s.dragTarget.col === c.col))) {
                anyBlastMotion = true;
                continue;
              }
              // Recover from scale impulses independently of the airborne pose.
              const sv = s.scaleVelocities.get(c.id);
              if (
                sv ||
                Math.abs(c.scaleX - 1) > 0.003 ||
                Math.abs(c.scaleY - 1) > 0.003
              ) {
                const sxRes = stepDampedSpring(
                  c.scaleX,
                  sv?.vx ?? 0,
                  1,
                  kScale,
                  cScale,
                  animDt,
                  0.2,
                  1.62,
                );
                const syRes = stepDampedSpring(
                  c.scaleY,
                  sv?.vy ?? 0,
                  1,
                  kScale,
                  cScale,
                  animDt,
                  0.2,
                  1.62,
                );
                c.scaleX = sxRes.value;
                c.scaleY = syRes.value;
                if (sxRes.settled && syRes.settled) {
                  s.scaleVelocities.delete(c.id);
                } else {
                  s.scaleVelocities.set(c.id, { vx: sxRes.velocity, vy: syRes.velocity });
                  anyBlastMotion = true;
                }
              }

              // Spring-damped blast and landing displacement.
              let bx = c.blastX ?? 0;
              let by = c.blastY ?? 0;
              let bvx = c.blastVx ?? 0;
              let bvy = c.blastVy ?? 0;
              let brot = c.blastRotVel ?? 0;
              if (
                Math.abs(bx) > 0.002 ||
                Math.abs(by) > 0.002 ||
                Math.abs(bvx) > 0.02 ||
                Math.abs(bvy) > 0.02 ||
                Math.abs(brot) > 0.02
              ) {
                const xSpring = stepDampedSpring(bx, bvx, 0, kSpring, cDamp, animDt, -0.82, 0.82, 0.002, 0.02);
                const ySpring = stepDampedSpring(by, bvy, 0, kSpring, cDamp, animDt, -0.82, 0.82, 0.002, 0.02);
                bx = xSpring.value;
                by = ySpring.value;
                bvx = xSpring.velocity;
                bvy = ySpring.velocity;
                c.rotation += brot * animDt + bvx * 0.032 * animDt;
                brot *= Math.exp(-9.2 * animDt);
                c.blastX = bx;
                c.blastY = by;
                c.blastVx = bvx;
                c.blastVy = bvy;
                c.blastRotVel = Math.abs(brot) < 0.01 ? 0 : brot;
                if (!xSpring.settled || !ySpring.settled || Math.abs(brot) >= 0.01) {
                  anyBlastMotion = true;
                }
              } else {
                c.blastX = 0;
                c.blastY = 0;
                c.blastVx = 0;
                c.blastVy = 0;
                c.blastRotVel = 0;
              }
              if (Math.abs(c.rotation) > 0.0005) {
                c.rotation *= rotDecayFactor;
                anyRotMotion = true;
              } else if (c.rotation !== 0) {
                c.rotation = 0;
              }

              if (s.phase !== 'swapping' && s.phase !== 'reverting') {
                const dx = c.col - c.x;
                const dy = c.row - c.y;
                if (Math.abs(dx) > 0.006 || s.slideVelocities.has(c.id)) {
                  const prevSlideVx = s.slideVelocities.get(c.id) ?? 0;
                  const slide = stepDiagonalSlide(
                    c.x,
                    c.col,
                    prevSlideVx,
                    simDt,
                  );
                  c.x = slide.x;
                  if (slide.settled) {
                    s.slideVelocities.delete(c.id);
                    const slideSpeed = Math.abs(prevSlideVx);
                    if (slideSpeed > 1.6) {
                      const catchNorm = Math.min(1, slideSpeed / 12);
                      const dirSign = prevSlideVx >= 0 ? 1 : -1;
                      c.blastVx = (c.blastVx ?? 0) + dirSign * 0.045 * catchNorm;
                      c.blastRotVel = (c.blastRotVel ?? 0) - dirSign * 0.72 * catchNorm;
                      squashCandy(c.id, -0.1 * catchNorm, 0.1 * catchNorm);
                    }
                  } else {
                    s.slideVelocities.set(c.id, slide.vx);
                    if (!s.vfx.reducedMotion) {
                      c.rotation += (slide.tiltRad - c.rotation) * (1 - Math.exp(-simDt * 24));
                    }
                    anyFalling = true;
                  }
                } else {
                  c.x = c.col;
                }
                if (Math.abs(dy) > 0.008) {
                  const fall = stepGravityFall(
                    c.y,
                    c.row,
                    s.fallVelocities.get(c.id) ?? 2.8,
                    simDt,
                  );
                  c.y = fall.y;
                  if (fall.landed) {
                    s.fallVelocities.delete(c.id);
                    if (s.vfx.reducedMotion) continue;
                    const impact = fall.impactNorm * 0.9;
                    // A diagonal drop can touch down before its horizontal spring settles.
                    const contactCol = c.x;
                    const bounce = computeLandingBounce(impact);
                    // Volume-preserving tactile squash + elastic vertical micro-rebound
                    s.scaleVelocities.set(c.id, { vx: bounce.scaleVx, vy: bounce.scaleVy });
                    c.blastVy = (c.blastVy ?? 0) + bounce.dipVy;

                    // 3-tier volume-preserving elastic jelly compression wave rippling down the resting column
                    for (let offset = 1; offset <= 3; offset++) {
                      const wave = computeColumnCompressionWave(impact, offset);
                      if (!wave) continue;
                      const below = s.grid[c.row + offset]?.[c.col]?.candy;
                      // Compression travels only through pieces already in contact.
                      if (!below || Math.abs(below.y - below.row) >= 0.02 || s.entryDelays.has(below.id)) break;
                      below.blastRotVel = (below.blastRotVel ?? 0) + wave.shearRotKick;
                      squashCandy(below.id, wave.scaleXDelta, wave.scaleYDelta);
                    }
                    // Lateral gelatin shear ripple into immediate left/right neighbors on solid touchdowns
                    if (impact > 0.28) {
                      for (const dir of [-1, 1] as const) {
                        const side = s.grid[c.row]?.[c.col + dir]?.candy;
                        if (side && Math.abs(side.y - side.row) < 0.02 && !s.entryDelays.has(side.id)) {
                          const lat = computeLandingLateralRipple(impact, dir);
                          if (lat) {
                            side.blastVx = (side.blastVx ?? 0) + lat.dvx;
                            side.blastRotVel = (side.blastRotVel ?? 0) + lat.rotKick;
                            squashCandy(side.id, lat.scaleXDelta, lat.scaleYDelta);
                          }
                        }
                      }
                    }
                    if (SHOW_CANDY_LANDING_EFFECTS && impact > 0.2) {
                      s.vfx.spawnLandingSheen(c.row, contactCol, c.color, impact, s.metrics);
                    }
                    if (SHOW_CANDY_LANDING_EFFECTS && impact > 0.48 && s.phase === 'falling') {
                      s.vfx.spawnLandingDustPuff(c.row, contactCol, c.color, impact, s.metrics);
                    }
                    if (impact > 0.58 && s.phase === 'falling') {
                      s.vfx.kickCamera(0, Math.min(1.5, impact * 1.35), 0);
                    }
                  } else {
                    s.fallVelocities.set(c.id, fall.velocity);
                    if (!s.vfx.reducedMotion && c.special !== 'none' && fall.velocity > 5.5 && Math.random() < simDt * 14) {
                      const sx = s.metrics.originX + (c.x + 0.5) * s.metrics.cellSize;
                      const sy = s.metrics.originY + (c.y + 0.5) * s.metrics.cellSize;
                      s.vfx.spawnSpecialFallSpark(sx, sy, c.color);
                    }
                    anyFalling = true;
                  }
                } else {
                  c.y = c.row;
                  s.fallVelocities.delete(c.id);
                }
              }
            }
          }
          if (
            !anyFalling &&
            !anyBlastMotion &&
            !anyEntryAnim &&
            !anyRotMotion &&
            s.phase === 'idle' &&
            s.entryDelays.size === 0 &&
            s.shuffleGlides.size === 0 &&
            s.fallVelocities.size === 0 &&
            s.slideVelocities.size === 0 &&
            s.scaleVelocities.size === 0
          ) {
            s.physicsActive = false;
          }
        }

        // Phase state machine
        if (s.phase === 'swapping' && s.swapPair) {
          const swapDur = swapDuration(s.swapPair.isCombo);
          s.swapPair.progress += simDt / swapDur;
          const u = Math.min(1, s.swapPair.progress);
          const { a, b, isCombo } = s.swapPair;
          const candyAtA = s.grid[a.row][a.col].candy;
          const candyAtB = s.grid[b.row][b.col].candy;
          // Slots were exchanged at launch. Keep the picked-up piece in front.
          const arc = computeSwapArcState(u, b, a, isCombo, s.swapPair.handoff, s.vfx.reducedMotion);
          if (candyAtB) Object.assign(candyAtB, arc.lead);
          if (candyAtA) Object.assign(candyAtA, arc.partner);
          if (u >= 1) {
            const settle = computeSwapSettleSpring(b, a, isCombo);
            if (candyAtB && !s.vfx.reducedMotion) {
              candyAtB.blastVx = settle.leadBlastVx;
              candyAtB.blastVy = settle.leadBlastVy;
              s.scaleVelocities.set(candyAtB.id, { vx: settle.leadScaleVx, vy: settle.leadScaleVy });
            }
            if (candyAtA && !s.vfx.reducedMotion) {
              candyAtA.blastVx = settle.partnerBlastVx;
              candyAtA.blastVy = settle.partnerBlastVy;
              s.scaleVelocities.set(candyAtA.id, { vx: settle.partnerScaleVx, vy: settle.partnerScaleVy });
            }
            if (pendingTutorialSwapRef.current) celebratePracticeSwap(pendingTutorialSwapRef.current);
            if (!s.vfx.reducedMotion) {
              // Subtle gelatin micro-ripple radiating from the settled swap to resting neighbors
              const midRow = (a.row + b.row) * 0.5;
              const midCol = (a.col + b.col) * 0.5;
              const minR = Math.max(0, Math.floor(midRow - 1.5));
              const maxR = Math.min(s.grid.length - 1, Math.ceil(midRow + 1.5));
              const minC = Math.max(0, Math.floor(midCol - 1.5));
              const maxC = Math.min((s.grid[0]?.length ?? 1) - 1, Math.ceil(midCol + 1.5));
              for (let nr = minR; nr <= maxR; nr++) {
                for (let nc = minC; nc <= maxC; nc++) {
                  if ((nr === a.row && nc === a.col) || (nr === b.row && nc === b.col)) continue;
                  const neighbor = s.grid[nr]?.[nc]?.candy;
                  if (!neighbor || Math.abs(neighbor.y - nr) > 0.05) continue;
                  const imp = computeNeighborRipple(nc - midCol, nr - midRow, 1.8, isCombo ? 0.36 : 0.24);
                  if (!imp) continue;
                  neighbor.blastVx = (neighbor.blastVx ?? 0) + imp.dvx * 0.7;
                  neighbor.blastVy = (neighbor.blastVy ?? 0) + imp.dvy * 0.7;
                  neighbor.blastRotVel = (neighbor.blastRotVel ?? 0) + imp.rotKick * 0.65;
                  squashCandy(neighbor.id, imp.scaleKick * 0.75, -imp.scaleKick * 0.65);
                }
              }
            }
            if (candyAtA && candyAtB) {
              s.vfx.spawnSwapSettleSpark(a, b, candyAtA.color, candyAtB.color, s.metrics, isCombo);
            }
            if (!curLevel.isRushMode && curLevel.sugarMode !== 'zen') {
              s.movesLeft = Math.max(0, s.movesLeft - 1);
              if (s.movesLeft > 0 && s.movesLeft <= 5) {
                soundEngine.playLowMovesTick(s.movesLeft);
              }
            }
            s.cascade = 1;
            const pair = s.swapPair;
            s.swapPair = null;

            const beforeSnap = snapshotBoardCandies(s.grid);

            if (pair.isCombo) {
              s.vfx.punchCameraZoom('combo', 1);
              const lightningPreview = previewComboLightningTargets(
                s.grid,
                pair.a,
                pair.b,
                curLevel.objectives,
                s.objectives,
              );
              if (lightningPreview && lightningPreview.targets.length > 0) {
                // Lightning flight (0.5s) -> 1.0s shake -> simultaneous detonation!
                const flightDuration = 0.5;
                const shakeDuration = 1.0;
                s.vfx.spawnChargedLightning(
                  lightningPreview.origin,
                  lightningPreview.targets,
                  s.metrics,
                  flightDuration,
                  shakeDuration,
                  lightningPreview.color,
                  COLOR_BOMB_LIGHTNING_THICKNESS_SCALE,
                  'color-bomb',
                );
                soundEngine.playColorBombCharge(flightDuration + shakeDuration);
                s.phase = 'lightning-charge';
                s.pendingLightning = {
                  origin: lightningPreview.origin,
                  targets: lightningPreview.targets,
                  elapsed: 0,
                  flightDuration,
                  shakeDuration,
                  radiusCells: lightningPreview.combo === 'color-wrapped' ? 1 : 0,
                  onDetonate: () => {
                    const snap = snapshotBoardCandies(s.grid);
                    const res = resolveCombo(
                      s.grid,
                      pair.a,
                      pair.b,
                      curLevel.objectives,
                      s.objectives,
                      s.cascade,
                      computeFeverMultiplier(s.feverMeter),
                      Math.random,
                      true,
                    );
                    const filteredEffects = res.effects.filter((ef) => ef.type !== 'lightning');
                    commitResolutionScoreAndRush(
                      res.pointsEarned,
                      res.effects,
                      { isCombo: true },
                      lightningPreview.origin,
                    );
                    addFever(res.feverGain);
                    s.vfx.spawnColorBombDetonation(
                      lightningPreview.origin,
                      lightningPreview.targets,
                      s.metrics,
                      lightningPreview.color,
                      lightningPreview.combo,
                    );
                    s.vfx.spawnComboFusionBurst(pair.a, pair.b, lightningPreview.combo ?? 'color-single', s.metrics);
                    s.vfx.hitstop = Math.max(s.vfx.hitstop, 0.048);
                    s.vfx.ingestEffects(
                      filteredEffects,
                      s.metrics,
                      52,
                      snap,
                      getObjectiveTargetCoords(),
                    );
                    applyExplosionForcesToGrid([
                      ...filteredEffects,
                      {
                        type: 'explosion',
                        row: lightningPreview.origin.row,
                        col: lightningPreview.origin.col,
                        color: lightningPreview.color,
                        radius: 1.2,
                      },
                    ]);
                    emitQuestDeltaFromEffects(res.effects, s.cascade, 0, true);
                    soundEngine.playColorBombDetonate();
                    if (res.effects.some((ef) => ef.type === 'mystery-reveal')) {
                      soundEngine.playMysteryPop();
                    }
                    markChocolateDamaged(res.effects);
                    checkNewlyCompletedObjectives();
                    emitObstacleSounds(res.effects, curLevel.cols);
                    if (res.pendingFishStrikes && res.pendingFishStrikes.length > 0) {
                      soundEngine.playFishLaunch();
                      for (const strike of res.pendingFishStrikes) {
                        s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
                      }
                      s.phase = 'fish-flight';
                    } else {
                      applyGravityAndRefill(
                        s.grid,
                        curLevel,
                        Math.random,
                        curLevel.objectives,
                        s.objectives,
                        s.dispenserCounts,
                        getRushTumbleConfig(curLevel),
                      );
                      s.phase = 'falling';
                      s.phaseTimer = 0.1;
                    }
                    emitHud();
                  },
                };
                emitHud();
              } else {
                const activeCombo = detectCombo(
                  s.grid[pair.a.row]?.[pair.a.col]?.candy ?? null,
                  s.grid[pair.b.row]?.[pair.b.col]?.candy ?? null,
                );
                const comboPan = colToStereoPan((pair.a.col + pair.b.col) * 0.5, curLevel.cols);
                const runComboDetonation = () => {
                  const res = resolveCombo(
                    s.grid,
                    pair.a,
                    pair.b,
                    curLevel.objectives,
                    s.objectives,
                    s.cascade,
                    computeFeverMultiplier(s.feverMeter),
                    Math.random,
                    true,
                  );
                  commitResolutionScoreAndRush(
                    res.pointsEarned,
                    res.effects,
                    { isCombo: true },
                    pair.b,
                  );
                  addFever(res.feverGain);
                  s.vfx.ingestEffects(res.effects, s.metrics, 52, beforeSnap, getObjectiveTargetCoords());
                  if (activeCombo) {
                    s.vfx.spawnComboFusionBurst(pair.a, pair.b, activeCombo, s.metrics);
                  }
                  const hitstopKind =
                    activeCombo === 'color-color' ||
                    activeCombo === 'color-striped' ||
                    activeCombo === 'color-wrapped'
                      ? 'color-bomb-combo'
                      : activeCombo === 'wrapped-wrapped' || activeCombo === 'striped-wrapped'
                        ? 'wrapped-combo'
                        : 'special-combo';
                  s.vfx.hitstop = Math.max(
                    s.vfx.hitstop,
                    computeImpactHitstop(hitstopKind, s.vfx.reducedMotion),
                  );
                  s.vfx.pulseCascadeEnergy(3);
                  s.vfx.kickCamera((pair.b.col - pair.a.col) * 4.5, (pair.b.row - pair.a.row) * 4.5, 0.25);
                  applyExplosionForcesToGrid(res.effects);
                  emitQuestDeltaFromEffects(res.effects, s.cascade, 0, true);
                  if (activeCombo) soundEngine.playComboSignature(activeCombo, comboPan);
                  if (res.effects.some((ef) => ef.type === 'lightning')) soundEngine.playLightning();
                  else if (res.effects.some((ef) => ef.type === 'laser-h' || ef.type === 'laser-v'))
                    soundEngine.playLaser(comboPan);
                  else if (res.pendingFishStrikes && res.pendingFishStrikes.length > 0)
                    soundEngine.playFishLaunch(comboPan);
                  else soundEngine.playExplosion(comboPan, 1.2);
                  if (res.effects.some((ef) => ef.type === 'mystery-reveal')) {
                    soundEngine.playMysteryPop(comboPan);
                  }
                  markChocolateDamaged(res.effects);
                  checkNewlyCompletedObjectives();
                  emitObstacleSounds(res.effects, curLevel.cols);

                  if (res.pendingFishStrikes && res.pendingFishStrikes.length > 0) {
                    if (
                      res.effects.some(
                        (ef) => ef.type === 'lightning' || ef.type === 'laser-h' || ef.type === 'laser-v',
                      )
                    ) {
                      soundEngine.playFishLaunch();
                    }
                    for (const strike of res.pendingFishStrikes) {
                      s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
                    }
                    s.phase = 'fish-flight';
                  } else {
                    applyGravityAndRefill(
                      s.grid,
                      curLevel,
                      Math.random,
                      curLevel.objectives,
                      s.objectives,
                      s.dispenserCounts,
                      getRushTumbleConfig(curLevel),
                    );
                    s.phase = 'falling';
                    s.phaseTimer = 0.08;
                  }
                  emitHud();
                };

                const isWrappedCombo =
                  activeCombo === 'wrapped-wrapped' || activeCombo === 'striped-wrapped';
                const comboThreat = isWrappedCombo
                  ? collectObstaclesNearExplosion(s.grid, [
                      {
                        row: pair.b.row,
                        col: pair.b.col,
                        radiusCells: activeCombo === 'wrapped-wrapped' ? 2 : 1,
                        crossLines: activeCombo === 'striped-wrapped',
                      },
                    ])
                  : [];
                if (isWrappedCombo) {
                  const wrappedCenters = [pair.a, pair.b].filter(
                    (p) => s.grid[p.row]?.[p.col]?.candy?.special === 'wrapped',
                  );
                  s.pendingExplosion = {
                    blastCenters: [{ row: pair.b.row, col: pair.b.col }],
                    shakeTargets: comboThreat,
                    wrappedTargets:
                      wrappedCenters.length > 0 ? wrappedCenters : [{ row: pair.b.row, col: pair.b.col }],
                    elapsed: 0,
                    duration: WRAPPED_PRE_EXPLOSION_SHAKE_DURATION,
                    onDetonate: runComboDetonation,
                  };
                  s.phase = 'explosion-telegraph';
                  emitHud();
                } else {
                  runComboDetonation();
                }
              }
            } else {
              const matches = findMatches(s.grid, [pair.a, pair.b]);
              if (matches.length > 0) {
                const runMatchedResolution = () => {
                  const res = resolveMatches(
                    s.grid,
                    matches,
                    curLevel.objectives,
                    s.objectives,
                    s.cascade,
                    computeFeverMultiplier(s.feverMeter),
                    Math.random,
                    true,
                  );
                  const spawnedTypes = matches
                    .map((m) => m.spawnSpecial)
                    .filter((sp): sp is SpecialType => sp !== 'none');
                  commitResolutionScoreAndRush(
                    res.pointsEarned,
                    res.effects,
                    spawnedTypes.length > 0 ? { spawnedSpecials: spawnedTypes } : undefined,
                    matches[0].spawnPos,
                  );
                  addFever(res.feverGain);
                  const implosionMap = buildSpecialImplosionMap(matches, s.metrics);
                  s.vfx.spawnMatchBeams(matches, s.metrics);
                  s.vfx.ingestEffects(
                    res.effects,
                    s.metrics,
                    52,
                    beforeSnap,
                    getObjectiveTargetCoords(),
                    implosionMap,
                  );
                  triggerSpecialBirthBloom(matches);
                  applyExplosionForcesToGrid(res.effects);
                  if (matches.some((m) => m.spawnSpecial !== 'none')) {
                    s.vfx.pulseCascadeEnergy(2, matches[0].color);
                    s.vfx.kickCamera((pair.b.col - pair.a.col) * 3.0, (pair.b.row - pair.a.row) * 3.0, 0.14);
                    s.vfx.punchCameraZoom('special-birth', 1);
                  }
                  const matchPan = playBoardMatch(matches[0], res.clearedCount);
                  const specialsCreated = matches.filter((m) => m.spawnSpecial !== 'none').length;
                  emitQuestDeltaFromEffects(res.effects, s.cascade, specialsCreated, false);
                  const spawnedSpecial = matches.find((m) => m.spawnSpecial !== 'none');
                  if (spawnedSpecial) {
                    soundEngine.playSpecialCreate(
                      spawnedSpecial.spawnSpecial,
                      colToStereoPan(spawnedSpecial.spawnPos.col, curLevel.cols),
                    );
                  }
                  if (res.effects.some((ef) => ef.type === 'mystery-reveal')) {
                    const mEff = res.effects.find((ef) => ef.type === 'mystery-reveal')!;
                    soundEngine.playMysteryPop(colToStereoPan(mEff.col, curLevel.cols));
                  }
                  markChocolateDamaged(res.effects);
                  checkNewlyCompletedObjectives();
                  emitObstacleSounds(res.effects, curLevel.cols);
                  if (res.effects.some((ef) => ef.type === 'explosion')) soundEngine.playExplosion(matchPan);
                  if (res.effects.some((ef) => ef.type === 'laser-h' || ef.type === 'laser-v'))
                    soundEngine.playLaser(matchPan);
                  if (res.effects.some((ef) => ef.type === 'lightning')) soundEngine.playLightning();

                  if (res.pendingFishStrikes && res.pendingFishStrikes.length > 0) {
                    soundEngine.playFishLaunch();
                    for (const strike of res.pendingFishStrikes) {
                      s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
                    }
                    s.phase = 'fish-flight';
                  } else {
                    applyGravityAndRefill(
                      s.grid,
                      curLevel,
                      Math.random,
                      curLevel.objectives,
                      s.objectives,
                      s.dispenserCounts,
                      getRushTumbleConfig(curLevel),
                    );
                    s.phase = 'falling';
                    s.phaseTimer = 0.08;
                  }
                  emitHud();
                };

                const wrappedMatchCenters: GridPos[] = [];
                for (const m of matches) {
                  for (const pos of m.cells) {
                    if (s.grid[pos.row]?.[pos.col]?.candy?.special === 'wrapped') {
                      wrappedMatchCenters.push({ row: pos.row, col: pos.col });
                    }
                  }
                }
                const matchThreat =
                  wrappedMatchCenters.length > 0
                    ? collectObstaclesNearExplosion(
                        s.grid,
                        wrappedMatchCenters.map((c) => ({ row: c.row, col: c.col, radiusCells: 1 })),
                      )
                    : [];
                if (wrappedMatchCenters.length > 0) {
                  s.pendingExplosion = {
                    blastCenters: wrappedMatchCenters,
                    shakeTargets: matchThreat,
                    wrappedTargets: wrappedMatchCenters,
                    elapsed: 0,
                    duration: WRAPPED_PRE_EXPLOSION_SHAKE_DURATION,
                    onDetonate: runMatchedResolution,
                  };
                  s.phase = 'explosion-telegraph';
                  emitHud();
                } else {
                  runMatchedResolution();
                }
              } else {
                s.phase = 'idle';
                s.gridVersion += 1;
                s.physicsActive = true;
                emitHud();
              }
            }
          }
        } else if (s.phase === 'explosion-telegraph' && s.pendingExplosion) {
          s.pendingExplosion.elapsed += animDt;
          if (s.pendingExplosion.elapsed >= s.pendingExplosion.duration) {
            const detonate = s.pendingExplosion.onDetonate;
            s.pendingExplosion = null;
            detonate();
          }
        } else if (s.phase === 'lightning-charge' && s.pendingLightning) {
          s.pendingLightning.elapsed += animDt;
          const totalWait = s.pendingLightning.flightDuration + s.pendingLightning.shakeDuration;
          if (s.pendingLightning.elapsed >= totalWait) {
            const detonate = s.pendingLightning.onDetonate;
            s.pendingLightning = null;
            detonate();
          }
        } else if (s.phase === 'ufo-flight' && s.pendingUfo) {
          const ufo = s.pendingUfo;
          ufo.elapsed += animDt;
          const u = Math.min(1, ufo.elapsed / Math.max(0.05, ufo.duration));
          const segCount = ufo.targets.length + 1;
          while (ufo.beamedCount < ufo.targets.length) {
            const threshold = (ufo.beamedCount + 1) / segCount;
            if (u < threshold) break;
            const pos = ufo.targets[ufo.beamedCount];
            const piece = s.grid[pos.row]?.[pos.col]?.candy;
            if (piece && piece.special !== 'color-bomb' && piece.special !== 'drop-target') {
              piece.special = 'wrapped';
              piece.scaleX = 1.45;
              piece.scaleY = 0.72;
              s.scaleVelocities.set(piece.id, { vx: 7.5, vy: 7.5 });
              const cx = s.metrics.originX + (pos.col + 0.5) * s.metrics.cellSize;
              const cy = s.metrics.originY + (pos.row + 0.5) * s.metrics.cellSize;
              s.vfx.spawnTapRipple(cx, cy, '#67e8f9', s.metrics.cellSize * 0.95);
              s.vfx.spawnSpecialBirthBurst(pos.row, pos.col, piece.color, 'wrapped', s.metrics);
              s.vfx.kickCamera(0, 2.2, 0.08);
              s.physicsActive = true;
              for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
                const adj = s.grid[pos.row + dr]?.[pos.col + dc]?.candy;
                if (!adj) continue;
                adj.blastVx = (adj.blastVx ?? 0) + dc * 1.45;
                adj.blastVy = (adj.blastVy ?? 0) + dr * 1.45;
              }
              soundEngine.playUfoBeam(colToStereoPan(pos.col, curLevel.cols));
            }
            ufo.beamedCount += 1;
          }
          if (ufo.elapsed >= ufo.duration) {
            const detonate = ufo.onDetonate;
            s.pendingUfo = null;
            detonate();
          }
        } else if (s.phase === 'fish-flight') {
          const arrived: PendingFishStrike[] = [];
          const remaining: PendingFish[] = [];
          for (const pf of s.pendingFish) {
            pf.elapsed += animDt;
            if (pf.elapsed >= pf.duration) {
              arrived.push(pf.strike);
            } else {
              remaining.push(pf);
            }
          }
          s.pendingFish = remaining;

          if (arrived.length > 0) {
            const beforeSnap = snapshotBoardCandies(s.grid);
            const fishRes = resolveFishStrikes(
              s.grid,
              arrived,
              curLevel.objectives,
              s.objectives,
              s.cascade,
              computeFeverMultiplier(s.feverMeter),
              Math.random,
              true,
            );
            commitResolutionScoreAndRush(
              fishRes.pointsEarned,
              fishRes.effects,
              undefined,
              { row: arrived[0].targetRow, col: arrived[0].targetCol },
            );
            addFever(fishRes.feverGain);
            s.vfx.ingestEffects(fishRes.effects, s.metrics, 52, beforeSnap, getObjectiveTargetCoords());
            applyExplosionForcesToGrid(fishRes.effects);
            emitQuestDeltaFromEffects(fishRes.effects, s.cascade, 0, false);
            const fishPan = colToStereoPan(arrived[0].targetCol, curLevel.cols);
            soundEngine.playFishImpact(fishPan);
            soundEngine.playExplosion(fishPan, 0.95);
            if (fishRes.effects.some((ef) => ef.type === 'mystery-reveal')) {
              soundEngine.playMysteryPop(fishPan);
            }
            markChocolateDamaged(fishRes.effects);
            checkNewlyCompletedObjectives();
            emitObstacleSounds(fishRes.effects, curLevel.cols);
            if (fishRes.effects.some((ef) => ef.type === 'laser-h' || ef.type === 'laser-v')) {
              soundEngine.playLaser(fishPan);
            }
            if (fishRes.effects.some((ef) => ef.type === 'lightning')) {
              soundEngine.playLightning();
            }
            if (fishRes.pendingFishStrikes && fishRes.pendingFishStrikes.length > 0) {
              soundEngine.playFishLaunch();
              for (const strike of fishRes.pendingFishStrikes) {
                s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
              }
            }
            emitHud();
          }

          if (s.pendingFish.length === 0) {
            applyGravityAndRefill(
              s.grid,
              curLevel,
              Math.random,
              curLevel.objectives,
              s.objectives,
              s.dispenserCounts,
              getRushTumbleConfig(curLevel),
            );
            s.phase = 'falling';
            s.phaseTimer = 0.08;
            emitHud();
          }
        } else if (s.phase === 'reverting' && s.swapPair) {
          s.swapPair.progress += simDt / 0.28;
          const u = Math.min(1, s.swapPair.progress);
          const { a, b } = s.swapPair;
          const candyA = s.grid[a.row][a.col].candy;
          const candyB = s.grid[b.row][b.col].candy;
          const bounce = computeRevertBounceState(u, a, b, 0.82, s.swapPair.handoff, s.vfx.reducedMotion);

          if (bounce.justImpacted && !s.swapPair.rejectFlashed) {
            s.swapPair.rejectFlashed = true;
            s.vfx.spawnInvalidSwapFlash(a, b, s.metrics, candyA?.color, candyB?.color);
            s.vfx.trauma = Math.min(1, s.vfx.trauma + 0.12);
            s.vfx.punchCameraZoom('invalid-swap', 1);
            soundEngine.playInvalidSwap(colToStereoPan((a.col + b.col) * 0.5, curLevel.cols));
          }
          if (candyA) Object.assign(candyA, bounce.pieceA);
          if (candyB) Object.assign(candyB, bounce.pieceB);
          if (u >= 1) {
            // The recoil already ends at rest. Discard residual spring velocities.
            if (candyA) s.scaleVelocities.delete(candyA.id);
            if (candyB) s.scaleVelocities.delete(candyB.id);
            s.swapPair = null;
            s.phase = 'idle';
            s.gridVersion += 1;
            s.physicsActive = true;
          }
        } else if (s.phase === 'losing') {
          s.phaseTimer -= simDt;
          if (s.phaseTimer <= 0) finishRun(false);
        } else if (s.phase === 'winning') {
          s.phaseTimer -= simDt;
          if (s.phaseTimer <= 0) finishRun(true);
        } else if (s.phase === 'falling') {
          if (!anyFalling) {
            s.phaseTimer -= simDt;
            if (s.phaseTimer <= 0) {
              s.phase = 'resolving';
            }
          }
        } else if (s.phase === 'resolving') {
          const matches = findMatches(s.grid);
          if (matches.length > 0) {
            s.cascade += 1;
            s.maxCascade = Math.max(s.maxCascade, s.cascade);
            const runCascadeMatches = () => {
              const beforeSnap = snapshotBoardCandies(s.grid);
              const res = resolveMatches(
                s.grid,
                matches,
                curLevel.objectives,
                s.objectives,
                s.cascade,
                computeFeverMultiplier(s.feverMeter),
                Math.random,
                true,
              );
              const spawnedTypes = matches
                .map((m) => m.spawnSpecial)
                .filter((sp): sp is SpecialType => sp !== 'none');
              commitResolutionScoreAndRush(
                res.pointsEarned,
                res.effects,
                spawnedTypes.length > 0 || s.cascade >= 3
                  ? { spawnedSpecials: spawnedTypes, cascade: s.cascade }
                  : undefined,
                matches[0].spawnPos,
              );
              addFever(res.feverGain);
              const implosionMap = buildSpecialImplosionMap(matches, s.metrics);
              s.vfx.spawnMatchBeams(matches, s.metrics);
              s.vfx.ingestEffects(
                res.effects,
                s.metrics,
                52,
                beforeSnap,
                getObjectiveTargetCoords(),
                implosionMap,
              );
              triggerSpecialBirthBloom(matches);
              applyExplosionForcesToGrid(res.effects);
              if (s.cascade >= 2 && matches.length > 0) {
                const primary = matches[0];
                s.vfx.spawnCascadeBurst(
                  primary.spawnPos.row,
                  primary.spawnPos.col,
                  s.cascade,
                  primary.color,
                  s.metrics,
                );
                const kickY = Math.min(6.5, 2.2 + (s.cascade - 2) * 1.3);
                s.vfx.kickCamera((Math.random() - 0.5) * 3.2, kickY, Math.min(0.28, 0.08 + (s.cascade - 2) * 0.06));
              }
              const hasColorBombSpawn = matches.some((m) => m.spawnSpecial === 'color-bomb');
              const hasSpecialSpawn = matches.some((m) => m.spawnSpecial !== 'none');
              const hasExplosion = res.effects.some((ef) => ef.type === 'explosion');
              if (hasColorBombSpawn) {
                s.vfx.hitstop = Math.max(
                  s.vfx.hitstop,
                  computeImpactHitstop('color-bomb-spawn', s.vfx.reducedMotion),
                );
              } else if (hasExplosion) {
                s.vfx.hitstop = Math.max(
                  s.vfx.hitstop,
                  computeImpactHitstop('explosion', s.vfx.reducedMotion),
                );
              } else if (s.cascade >= 3) {
                s.vfx.hitstop = Math.max(
                  s.vfx.hitstop,
                  computeImpactHitstop('cascade-high', s.vfx.reducedMotion),
                );
              } else if (hasSpecialSpawn) {
                s.vfx.hitstop = Math.max(
                  s.vfx.hitstop,
                  computeImpactHitstop('special-spawn', s.vfx.reducedMotion),
                );
              }
              const cascPan = playBoardMatch(matches[0], res.clearedCount);
              if (s.cascade >= 3) {
                soundEngine.playCascadeMilestone(s.cascade, cascPan);
              }
              const specialsCreated = matches.filter((m) => m.spawnSpecial !== 'none').length;
              emitQuestDeltaFromEffects(res.effects, s.cascade, specialsCreated, false);
              const spawnedSpecial = matches.find((m) => m.spawnSpecial !== 'none');
              if (spawnedSpecial) {
                soundEngine.playSpecialCreate(
                  spawnedSpecial.spawnSpecial,
                  colToStereoPan(spawnedSpecial.spawnPos.col, curLevel.cols),
                );
              }
              if (res.effects.some((ef) => ef.type === 'mystery-reveal')) {
                const mEff = res.effects.find((ef) => ef.type === 'mystery-reveal')!;
                soundEngine.playMysteryPop(colToStereoPan(mEff.col, curLevel.cols));
              }
              markChocolateDamaged(res.effects);
              checkNewlyCompletedObjectives();
              emitObstacleSounds(res.effects, curLevel.cols);
              if (res.effects.some((ef) => ef.type === 'explosion')) soundEngine.playExplosion(cascPan);
              if (res.effects.some((ef) => ef.type === 'laser-h' || ef.type === 'laser-v'))
                soundEngine.playLaser(cascPan);
              if (res.effects.some((ef) => ef.type === 'lightning')) soundEngine.playLightning();

              if (res.pendingFishStrikes && res.pendingFishStrikes.length > 0) {
                soundEngine.playFishLaunch();
                for (const strike of res.pendingFishStrikes) {
                  s.pendingFish.push({ strike, elapsed: 0, duration: FISH_FLIGHT_DURATION });
                }
                s.phase = 'fish-flight';
              } else {
                applyGravityAndRefill(
                  s.grid,
                  curLevel,
                  Math.random,
                  curLevel.objectives,
                  s.objectives,
                  s.dispenserCounts,
                  getRushTumbleConfig(curLevel),
                );
                s.phase = 'falling';
                s.phaseTimer = 0.075;
              }
              emitHud();
            };

            const cascadeWrappedCenters: GridPos[] = [];
            for (const m of matches) {
              for (const pos of m.cells) {
                if (s.grid[pos.row]?.[pos.col]?.candy?.special === 'wrapped') {
                  cascadeWrappedCenters.push({ row: pos.row, col: pos.col });
                }
              }
            }
            const cascadeThreat =
              cascadeWrappedCenters.length > 0
                ? collectObstaclesNearExplosion(
                    s.grid,
                    cascadeWrappedCenters.map((c) => ({ row: c.row, col: c.col, radiusCells: 1 })),
                  )
                : [];
            if (cascadeWrappedCenters.length > 0) {
              s.pendingExplosion = {
                blastCenters: cascadeWrappedCenters,
                shakeTargets: cascadeThreat,
                wrappedTargets: cascadeWrappedCenters,
                elapsed: 0,
                duration: WRAPPED_PRE_EXPLOSION_SHAKE_DURATION,
                onDetonate: runCascadeMatches,
              };
              s.phase = 'explosion-telegraph';
              emitHud();
            } else {
              runCascadeMatches();
            }
          } else {
            const dropRes = resolveDropTargets(
              s.grid,
              curLevel.objectives,
              s.objectives,
              s.cascade,
              computeFeverMultiplier(s.feverMeter),
              curLevel.exitCols,
            );
            if (dropRes.clearedCount > 0) {
              commitResolutionScoreAndRush(dropRes.pointsEarned, dropRes.effects);
              addFever(dropRes.feverGain);
              s.vfx.ingestEffects(
                dropRes.effects,
                s.metrics,
                52,
                undefined,
                getObjectiveTargetCoords(),
              );
              // Ascending emerald-gold rescue plume + celebratory bounce up each rescued exit column
              s.physicsActive = true;
              const rescuedCols = new Set<number>();
              for (const ef of dropRes.effects) {
                if (ef.type === 'clear') {
                  s.vfx.spawnDragonRescuePlume(ef.row, ef.col, s.metrics);
                  rescuedCols.add(ef.col);
                }
              }
              for (const rc of rescuedCols) {
                for (let r = 0; r < s.grid.length; r++) {
                  const colCandy = s.grid[r]?.[rc]?.candy;
                  if (!colCandy) continue;
                  colCandy.blastVy = (colCandy.blastVy ?? 0) - 1.15;
                  const prev = s.scaleVelocities.get(colCandy.id);
                  s.scaleVelocities.set(colCandy.id, {
                    vx: (prev?.vx ?? 0) + 1.4,
                    vy: (prev?.vy ?? 0) - 1.4,
                  });
                }
              }
              applyExplosionForcesToGrid(dropRes.effects);
              checkNewlyCompletedObjectives();
              soundEngine.playDropCollect();
              applyGravityAndRefill(
                s.grid,
                curLevel,
                Math.random,
                curLevel.objectives,
                s.objectives,
                s.dispenserCounts,
                getRushTumbleConfig(curLevel),
              );
              s.phase = 'falling';
              s.phaseTimer = 0.12;
              emitHud();
            } else if (curLevel.isRushMode) {
              s.turnMoveExecuted = false;
              s.chocolateDamagedThisTurn = false;
              if (s.timeLeft <= 0) {
                finishRun(s.score >= curLevel.starThresholds[0]);
              } else {
                if (findValidMoves(s.grid).length === 0) {
                  glideShuffle(s.grid, () => shuffleBoard(s.grid));
                  soundEngine.playShuffle();
                  s.vfx.spawnBoardShuffleVortex(
                    s.metrics.originX + s.metrics.boardWidth * 0.5,
                    s.metrics.originY + s.metrics.boardHeight * 0.5,
                    Math.max(s.metrics.boardWidth, s.metrics.boardHeight) * 0.5,
                  );
                  s.vfx.ingestEffects(
                    [
                      {
                        type: 'callout',
                        row: (curLevel.rows - 1) * 0.5,
                        col: (curLevel.cols - 1) * 0.5,
                        text: 'AUTO SHUFFLE!',
                      },
                    ],
                    s.metrics,
                    52,
                  );
                }
                s.phase = 'idle';
                s.idleTime = 0;
                s.gridVersion += 1;
                s.physicsActive = true;
                emitHud();
              }
            } else if (curLevel.sugarMode === 'zen') {
              s.turnMoveExecuted = false;
              s.chocolateDamagedThisTurn = false;
              if (findValidMoves(s.grid).length === 0) {
                glideShuffle(s.grid, () => shuffleBoard(s.grid));
                soundEngine.playShuffle();
                s.vfx.spawnBoardShuffleVortex(
                  s.metrics.originX + s.metrics.boardWidth * 0.5,
                  s.metrics.originY + s.metrics.boardHeight * 0.5,
                  Math.max(s.metrics.boardWidth, s.metrics.boardHeight) * 0.5,
                );
                s.vfx.ingestEffects(
                  [
                    {
                      type: 'callout',
                      row: (curLevel.rows - 1) * 0.5,
                      col: (curLevel.cols - 1) * 0.5,
                      text: 'AUTO SHUFFLE!',
                    },
                  ],
                  s.metrics,
                  52,
                );
              }
              s.phase = 'idle';
              s.idleTime = 0;
              s.gridVersion += 1;
              s.physicsActive = true;
              emitHud();
            } else if (curLevel.sugarMode === 'boss') {
              if (s.bossHp <= 0) {
                s.turnMoveExecuted = false;
                s.chocolateDamagedThisTurn = false;
                if (s.movesLeft > 0) {
                  startSugarCrush();
                } else {
                  beginWin();
                }
              } else if (s.movesLeft <= 0) {
                s.turnMoveExecuted = false;
                s.chocolateDamagedThisTurn = false;
                beginLoss();
              } else {
                if (s.turnMoveExecuted) {
                  s.turnMoveExecuted = false;
                  s.chocolateDamagedThisTurn = false;
                  s.bossTurnCounter = nextBossCurseCounter(s.bossTurnCounter, s.bossStunned);
                  s.bossStunned = false;
                  if (s.bossTurnCounter <= 0) {
                    s.bossTurnCounter = BOSS_ATTACK_INTERVAL;
                    const curseCount = getBossCurseCount(s.bossHp, s.bossMaxHp);
                    const cursed = applyBossLicoriceCurse(s.grid, curseCount, Math.random);
                    if (cursed.length > 0) {
                      soundEngine.playBossAttack();
                      s.vfx.trauma = Math.min(1, s.vfx.trauma + (s.bossEnraged ? 0.58 : 0.45));
                      s.vfx.kickCamera(0, s.bossEnraged ? 7.2 : 6.2, 0.24);
                      s.physicsActive = true;
                      for (const pos of cursed) {
                        const cx = s.metrics.originX + (pos.col + 0.5) * s.metrics.cellSize;
                        const cy = s.metrics.originY + (pos.row + 0.5) * s.metrics.cellSize;
                        s.vfx.spawnTapRipple(
                          cx,
                          cy,
                          s.bossEnraged ? '#f43f5e' : '#a855f7',
                          s.metrics.cellSize * 1.15,
                        );
                        const candy = s.grid[pos.row]?.[pos.col]?.candy;
                        if (candy) {
                          candy.scaleX = 1.25;
                          candy.scaleY = 0.78;
                          s.scaleVelocities.set(candy.id, { vx: 4.8, vy: -4.8 });
                        }
                      }
                      s.vfx.ingestEffects(
                        [
                          {
                            type: 'callout',
                            row: 2.2,
                            col: (curLevel.cols - 1) * 0.5,
                            text: s.bossEnraged ? 'ENRAGED CURSE!' : 'LICORICE CURSE!',
                          },
                        ],
                        s.metrics,
                        52,
                      );
                    }
                  }
                }
                if (findValidMoves(s.grid).length === 0) {
                  glideShuffle(s.grid, () => shuffleBoard(s.grid));
                  soundEngine.playShuffle();
                  s.vfx.spawnBoardShuffleVortex(
                    s.metrics.originX + s.metrics.boardWidth * 0.5,
                    s.metrics.originY + s.metrics.boardHeight * 0.5,
                    Math.max(s.metrics.boardWidth, s.metrics.boardHeight) * 0.5,
                  );
                  s.vfx.ingestEffects(
                    [
                      {
                        type: 'callout',
                        row: (curLevel.rows - 1) * 0.5,
                        col: (curLevel.cols - 1) * 0.5,
                        text: 'AUTO SHUFFLE!',
                      },
                    ],
                    s.metrics,
                    52,
                  );
                }
                s.phase = 'idle';
                s.idleTime = 0;
                s.gridVersion += 1;
                s.physicsActive = true;
                emitHud();
              }
            } else if (curLevel.sugarMode === 'duel') {
              if (s.movesLeft <= 0) {
                s.turnMoveExecuted = false;
                s.chocolateDamagedThisTurn = false;
                const duelRes = evaluateDuelOutcome(s.duelYouScore, s.duelBotScore);
                finishRun(duelRes === 'win');
              } else {
                if (findValidMoves(s.grid).length === 0) {
                  glideShuffle(s.grid, () => shuffleBoard(s.grid));
                  soundEngine.playShuffle();
                  s.vfx.spawnBoardShuffleVortex(
                    s.metrics.originX + s.metrics.boardWidth * 0.5,
                    s.metrics.originY + s.metrics.boardHeight * 0.5,
                    Math.max(s.metrics.boardWidth, s.metrics.boardHeight) * 0.5,
                  );
                }
                if (s.turnMoveExecuted) {
                  s.turnMoveExecuted = false;
                  s.chocolateDamagedThisTurn = false;
                  s.duelTurn = s.duelTurn === 'you' ? 'bot' : 'you';
                  if (s.duelTurn === 'bot') {
                    s.duelBotTimer = 0.42;
                    s.duelBotMove = null;
                    s.selected = null;
                    s.dragStart = null;
                    s.dragTarget = null;
                    s.queuedSwap = null;
                    s.hint = null;
                    soundEngine.playBotTurn();
                  }
                }
                s.phase = 'idle';
                s.idleTime = 0;
                s.gridVersion += 1;
                s.physicsActive = true;
                emitHud();
              }
            } else if (areObjectivesComplete(curLevel.objectives, s.objectives, s.score)) {
              s.turnMoveExecuted = false;
              s.chocolateDamagedThisTurn = false;
              if (s.movesLeft > 0 && !propsRef.current.tutorialStep) {
                startSugarCrush();
              } else {
                beginWin();
              }
            } else if (s.movesLeft <= 0) {
              s.turnMoveExecuted = false;
              s.chocolateDamagedThisTurn = false;
              beginLoss();
            } else {
              // Signature Chocolate mechanic: if chocolate wasn't damaged this turn, 1 tile spreads!
              if (s.turnMoveExecuted) {
                const wasChocolateDamaged = s.chocolateDamagedThisTurn;
                s.turnMoveExecuted = false;
                s.chocolateDamagedThisTurn = false;
                if (!propsRef.current.tutorialStep) {
                  const spread = spreadChocolateAfterTurn(s.grid, wasChocolateDamaged, Math.random);
                  if (spread.spreadTo) {
                    s.vfx.ingestEffects(spread.effects, s.metrics, 52);
                    s.vfx.spawnChocolateSpreadPulse(spread.spreadTo.row, spread.spreadTo.col, s.metrics);
                    emitObstacleSounds(spread.effects, curLevel.cols);
                    // Subtle outward spring recoil on adjacent candies so chocolate encroachment feels physical
                    s.physicsActive = true;
                    const { row: sr, col: sc } = spread.spreadTo;
                    const dirs = [
                      [-1, 0],
                      [1, 0],
                      [0, -1],
                      [0, 1],
                    ] as const;
                    for (const [dr, dc] of dirs) {
                      const adjCandy = s.grid[sr + dr]?.[sc + dc]?.candy;
                      if (!adjCandy) continue;
                      adjCandy.blastVx = (adjCandy.blastVx ?? 0) + dc * 1.35;
                      adjCandy.blastVy = (adjCandy.blastVy ?? 0) + dr * 1.35;
                      const prev = s.scaleVelocities.get(adjCandy.id);
                      s.scaleVelocities.set(adjCandy.id, {
                        vx: (prev?.vx ?? 0) + (dc !== 0 ? -1.4 : 1.1),
                        vy: (prev?.vy ?? 0) + (dr !== 0 ? -1.4 : 1.1),
                      });
                    }
                  }
                }
              }
              if (findValidMoves(s.grid).length === 0) {
                glideShuffle(s.grid, () => shuffleBoard(s.grid));
                soundEngine.playShuffle();
                s.vfx.spawnBoardShuffleVortex(
                  s.metrics.originX + s.metrics.boardWidth * 0.5,
                  s.metrics.originY + s.metrics.boardHeight * 0.5,
                  Math.max(s.metrics.boardWidth, s.metrics.boardHeight) * 0.5,
                );
                s.vfx.ingestEffects(
                  [
                    {
                      type: 'callout',
                      row: (curLevel.rows - 1) * 0.5,
                      col: (curLevel.cols - 1) * 0.5,
                      text: 'AUTO SHUFFLE!',
                    },
                  ],
                  s.metrics,
                  52,
                );
              }
              s.phase = 'idle';
              s.idleTime = 0;
              s.gridVersion += 1;
              s.physicsActive = true;
              if (pendingTutorialSwapRef.current) {
                const completedSwap = pendingTutorialSwapRef.current;
                pendingTutorialSwapRef.current = null;
                celebratePracticeSwap(completedSwap);
                propsRef.current.onTutorialEvent?.({
                  type: 'swap-completed',
                  from: completedSwap.from,
                  to: completedSwap.to,
                  isCombo: completedSwap.isCombo,
                  firedSpecial: completedSwap.shot !== null,
                });
                if (propsRef.current.tutorialStep?.action === 'swap') {
                  landedStepRef.current = propsRef.current.tutorialStep;
                }
                if (completedSwap.shot) lastFiredStepRef.current = propsRef.current.tutorialStep ?? null;
              }
              emitHud();
            }
          }
        } else if (s.phase === 'sugar-crush' && s.pendingSugarCrush) {
          const sc = s.pendingSugarCrush;
          if (sc.stage === 'flying') {
            sc.elapsed += dt;
            let hudChanged = false;
            let launchedCount = 0;
            let allLanded = true;

            for (let i = 0; i < sc.flightItems.length; i++) {
              const item = sc.flightItems[i];
              if (!item.launched && sc.elapsed >= item.launchDelay) {
                item.launched = true;
                s.vfx.spawnMoveBonusFlyer(
                  item.fromX,
                  item.fromY,
                  item.ctrlX,
                  item.ctrlY,
                  item.toX,
                  item.toY,
                  item.color,
                  item.stripedType,
                  s.metrics.cellSize,
                  item.flightDuration,
                );
                soundEngine.playSwap(colToStereoPan(item.col, curLevel.cols));
                hudChanged = true;
              }
              if (item.launched) launchedCount += 1;

              if (item.launched && !item.landed && sc.elapsed >= item.launchDelay + item.flightDuration) {
                item.landed = true;
                const spec = computeSugarCrushStepSpec(
                  item.stepIndex,
                  sc.totalSteps,
                  sc.movesStart,
                  s.metrics.cellSize,
                );
                s.score += spec.stepBonus;
                sc.bonusAcc += spec.stepBonus;
                s.sugarCrushBonus = sc.bonusAcc;
                sc.stepIndex += 1;

                // Transform target candy into a Striped Candy with a snappy arrival bounce + neighbor ripple
                const landedCandy = s.grid[item.row]?.[item.col]?.candy;
                if (landedCandy && landedCandy.special !== 'drop-target') {
                  landedCandy.special = item.stripedType;
                  squashCandy(landedCandy.id, 0.28, -0.24);
                }
                s.physicsActive = true;
                for (let dr = -1; dr <= 1; dr++) {
                  for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue;
                    const adj = s.grid[item.row + dr]?.[item.col + dc]?.candy;
                    if (!adj) continue;
                    const imp = computeNeighborRipple(dc, dr, 1.85, 0.52);
                    if (!imp) continue;
                    adj.blastVx = (adj.blastVx ?? 0) + imp.dvx;
                    adj.blastVy = (adj.blastVy ?? 0) + imp.dvy;
                    adj.blastRotVel = (adj.blastRotVel ?? 0) + imp.rotKick;
                  }
                }
                s.vfx.spawnSugarCrushBurst(
                  item.row,
                  item.col,
                  item.stepIndex,
                  sc.totalSteps,
                  sc.movesStart,
                  s.metrics,
                );
                soundEngine.playSpecialCreate(
                  item.stripedType,
                  colToStereoPan(item.col, curLevel.cols),
                );
                hudChanged = true;
              }

              if (!item.landed) allLanded = false;
            }

            const nextMovesLeft = Math.max(
              0,
              Math.round(sc.movesStart * (1 - launchedCount / Math.max(1, sc.totalSteps))),
            );
            if (nextMovesLeft !== s.movesLeft) {
              s.movesLeft = nextMovesLeft;
              hudChanged = true;
            }
            if (hudChanged) emitHud();

            if (allLanded) {
              sc.stage = 'detonating';
              sc.timer = sc.detonateDelay;
            }
          } else if (sc.stage === 'settling') {
            // The results wait for the last candy to land, and a moment more
            sc.timer -= dt;
            const falling = s.grid.some((row) =>
              row.some(({ candy }) => candy && Math.abs(candy.row - candy.y) + Math.abs(candy.col - candy.x) > 0.02),
            );
            if (!falling) sc.timer = Math.min(sc.timer, 0.22);
            if (sc.timer <= 0) settleSugarCrushImmediately();
          } else {
            sc.timer -= dt;
            if (sc.timer <= 0) {
              if (sc.detonateIndex < sc.flightItems.length) {
                const item = sc.flightItems[sc.detonateIndex];
                item.detonated = true;
                const cellCandy = s.grid[item.row]?.[item.col]?.candy;
                const stripeColor = cellCandy?.color ?? item.color;

                // Protect other landed striped candies that still await their own detonation turn
                const protectedKeys = new Set<string>();
                for (let k = sc.detonateIndex + 1; k < sc.flightItems.length; k++) {
                  const pending = sc.flightItems[k];
                  if (!pending.detonated) {
                    protectedKeys.add(`${pending.row},${pending.col}`);
                  }
                }

                const blastedCells = collectSugarCrushStripedBlastCells(
                  s.grid,
                  item.row,
                  item.col,
                  item.stripedType,
                  protectedKeys,
                );
                const clearedSnapshot = new Map<
                  string,
                  { color: CandyColor; special: SpecialType }
                >();
                const blastEffects: ResolutionEffect[] = [
                  {
                    type: item.stripedType === 'striped-h' ? 'laser-h' : 'laser-v',
                    row: item.row,
                    col: item.col,
                    color: stripeColor,
                  },
                  {
                    type: 'explosion',
                    row: item.row,
                    col: item.col,
                    color: stripeColor,
                    radius: 1.75,
                  },
                ];

                for (let bi = 0; bi < blastedCells.length; bi++) {
                  const bc = blastedCells[bi];
                  clearedSnapshot.set(`${bc.row},${bc.col}`, {
                    color: bc.color,
                    special: bc.special,
                  });
                  blastEffects.push({
                    type: 'clear',
                    row: bc.row,
                    col: bc.col,
                    color: bc.color,
                  });
                  if (s.grid[bc.row]?.[bc.col]) {
                    s.grid[bc.row][bc.col].candy = null;
                  }
                }
                if (blastedCells.length > 0) {
                  s.gridVersion += 1;
                }

                s.vfx.ingestEffects(blastEffects, s.metrics, 52, clearedSnapshot);
                applyExplosionForcesToGrid(blastEffects);
                s.vfx.spawnSugarCrushBurst(
                  item.row,
                  item.col,
                  item.stepIndex,
                  sc.totalSteps,
                  sc.movesStart,
                  s.metrics,
                );
                s.vfx.kickCamera(0, 2.2, 0);
                const pan = colToStereoPan(item.col, curLevel.cols);
                soundEngine.playLaser(pan);
                soundEngine.playExplosion(pan, 0.9);
                soundEngine.playMatch(Math.min(7, 2 + sc.detonateIndex), pan);
                sc.detonateIndex += 1;
                sc.timer =
                  sc.detonateIndex >= sc.flightItems.length ? 0.38 : sc.detonateInterval;
                emitHud();
              } else {
                refillFinishedBoard(s.grid, curLevel);
                s.gridVersion += 1;
                s.physicsActive = true;
                sc.stage = 'settling';
                sc.timer = 1.3;
              }
            }
          }
        } else if (s.phase === 'idle') {
          const isDuelBotTurn = curLevel.sugarMode === 'duel' && s.duelTurn === 'bot';
          if (isDuelBotTurn) {
            s.queuedSwap = null;
            s.duelBotTimer -= dt;
            if (s.duelBotTimer <= 0) {
              if (!s.duelBotMove) {
                let botMove = pickDuelBotMove(s.grid, curLevel.objectives, s.objectives, Math.random);
                if (!botMove) {
                  glideShuffle(s.grid, () => shuffleBoard(s.grid));
                  soundEngine.playShuffle();
                  botMove = pickDuelBotMove(s.grid, curLevel.objectives, s.objectives, Math.random);
                }
                if (botMove) {
                  s.duelBotMove = botMove;
                  s.hint = botMove;
                  s.duelBotTimer = 0.38;
                  const fx = s.metrics.originX + (botMove.from.col + 0.5) * s.metrics.cellSize;
                  const fy = s.metrics.originY + (botMove.from.row + 0.5) * s.metrics.cellSize;
                  const tx = s.metrics.originX + (botMove.to.col + 0.5) * s.metrics.cellSize;
                  const ty = s.metrics.originY + (botMove.to.row + 0.5) * s.metrics.cellSize;
                  s.vfx.spawnTapRipple(fx, fy, '#f43f5e', s.metrics.cellSize * 0.9);
                  s.vfx.spawnTapRipple(tx, ty, '#f43f5e', s.metrics.cellSize * 0.9);
                  emitHud();
                } else {
                  s.duelTurn = 'you';
                  emitHud();
                }
              } else {
                const move = s.duelBotMove;
                s.duelBotMove = null;
                startSwap(move.from, move.to);
              }
            }
          } else {
          if (s.queuedSwap && s.shuffleGlides.size === 0) {
            const next = locateQueuedSwap(s.grid, s.queuedSwap);
            s.queuedSwap = null;
            if (next && !propsRef.current.armedBooster) startSwap(next.from, next.to);
          }
          if (s.phase === 'idle') {
          let idleHudDirty = false;
          if (s.feverMeter > 0 && s.feverMeter < 100) {
            const prevRounded = Math.round(s.feverMeter);
            s.feverMeter = Math.max(0, s.feverMeter - dt * 2.2);
            if (s.feverMeter < 65) {
              s.feverOverdriveArmed = true;
            }
            s.vfx.feverIntensity = s.feverMeter / 100;
            soundEngine.setFeverMode(s.feverMeter >= 65);
            if (Math.round(s.feverMeter) !== prevRounded) {
              idleHudDirty = true;
            }
          }
          // Give players time to act on a goal hint before offering a different move.
          if (!propsRef.current.spotlightedObjectiveId) s.idleTime += dt;
          const lessonStep = propsRef.current.tutorialStep;
          if (propsRef.current.autoPlay && !propsRef.current.armedBooster && (!lessonStep || lessonStep.action === 'swap' || lessonStep.action === 'use-special')) {
            if (!s.botQueued) {
              const guided = lessonSwap();
              const best = guided ?? openingHint(curLevel) ??
                findSmartBestMove(s.grid, curLevel.objectives, s.objectives) ??
                findHintMove(s.grid);
              if (best) {
                s.botQueued = { from: best.from, to: best.to };
                s.hint = guided ? null : s.botQueued;
                s.botDelay = computeAutoPlayDelay(Boolean(curLevel.isRushMode));
                idleHudDirty = true;
              }
            } else {
              s.botDelay -= dt;
              if (s.botDelay <= 0) {
                const move = s.botQueued;
                s.botQueued = null;
                const swapsBefore = s.swapsMade;
                startSwap(move.from, move.to);
                s.autoSwapsMade += s.swapsMade - swapsBefore;
                idleHudDirty = false;
              }
            }
          } else {
            s.botQueued = null;
            if (!lessonStep && !s.selected && !propsRef.current.spotlightedObjectiveId && !propsRef.current.armedBooster && s.idleTime > 4.2 && !s.hint) {
              const suggested = openingHint(curLevel) ??
                findSmartBestMove(s.grid, curLevel.objectives, s.objectives) ??
                findHintMove(s.grid);
              if (suggested) {
                s.hint = { from: suggested.from, to: suggested.to };
                idleHudDirty = true;
              }
            }
          }
          if (idleHudDirty) {
            emitHud();
          }
          }
          }
        }

        // Compute pre-explosion obstacle shake overlay
        let obstacleShake: ObstacleShakeOverlay | null = null;

        if (s.phase === 'explosion-telegraph' && s.pendingExplosion) {
          const pe = s.pendingExplosion;
          obstacleShake = {
            targets: pe.shakeTargets,
            progress: Math.min(1, pe.elapsed / Math.max(0.05, pe.duration)),
            blastCenters: pe.blastCenters,
            wrappedTargets: pe.wrappedTargets,
          };
        } else if (s.phase === 'lightning-charge' && s.pendingLightning) {
          const { targets, elapsed, flightDuration, shakeDuration, radiusCells } = s.pendingLightning;
          const totalWait = Math.max(0.1, flightDuration + shakeDuration);
          const obsTargets = collectObstaclesNearExplosion(
            s.grid,
            targets.map((t) => ({ row: t.row, col: t.col, radiusCells })),
          );
          if (obsTargets.length > 0 && elapsed >= flightDuration * 0.45) {
            obstacleShake = {
              targets: obsTargets,
              progress: Math.min(1, (elapsed - flightDuration * 0.45) / Math.max(0.05, totalWait - flightDuration * 0.45)),
              blastCenters: targets,
            };
          }
        } else if (s.phase === 'ufo-flight' && s.pendingUfo) {
          const ufo = s.pendingUfo;
          const u = Math.min(1, ufo.elapsed / Math.max(0.05, ufo.duration));
          if (u >= 0.25) {
            const activeCenters = ufo.targets.slice(0, Math.max(1, ufo.beamedCount || ufo.targets.length));
            const obsTargets = collectObstaclesNearExplosion(
              s.grid,
              ufo.targets.map((t) => ({ row: t.row, col: t.col, radiusCells: 1 })),
            );
            const hasWrappedTargets = activeCenters.some(
              (c) => s.grid[c.row]?.[c.col]?.candy?.special === 'wrapped',
            );
            if (obsTargets.length > 0 || hasWrappedTargets) {
              obstacleShake = {
                targets: obsTargets,
                progress: Math.min(1, (u - 0.25) / 0.75),
                blastCenters: activeCenters,
                wrappedTargets: activeCenters,
              };
            }
          }
        } else if (s.phase === 'fish-flight' && s.pendingFish.length > 0) {
          obstacleShake = collectFishFlightObstacleShakeTargets(s.grid, s.pendingFish);
        }

        if (
          comebackPendingRef.current && s.phase === 'idle' && !anyEntryAnim &&
          propsRef.current.shellState === 'playing' && !propsRef.current.modalOpen
        ) {
          giveComebackSpecials();
        }
        if (landedStepRef.current !== propsRef.current.tutorialStep) landedStepRef.current = null;
        const tutorialHighlight =
          s.phase === 'idle' &&
          !landedStepRef.current &&
          !anyEntryAnim &&
          propsRef.current.shellState === 'playing' &&
          !propsRef.current.modalOpen
            ? getCachedTutorialHighlight(propsRef.current.tutorialStep, s.grid)
            : null;
        // Restart the demonstration for a new step, or when the board now calls for another swap.
        if (tutorialHighlight !== lastHighlight) {
          // A follow-up demonstration waits for the praise for the last move to be read.
          const wait = tutorialHighlight?.blast && !lastBlastShown ? PRAISE_SECONDS : 0;
          s.vfx.practiceStartTime = s.vfx.time + wait;
          s.vfx.practiceNudge = null;
          lastHighlight = tutorialHighlight;
          if (tutorialHighlight) lastBlastShown = Boolean(tutorialHighlight.blast);
        }
        const specialStep = propsRef.current.tutorialStep;
        if (
          specialStep?.action === 'use-special' && specialStep.focusSpecial &&
          s.phase === 'idle' && !anyEntryAnim && propsRef.current.shellState === 'playing' &&
          lastFiredStepRef.current !== specialStep &&
          (reportedStep !== specialStep || reportedVersion !== s.gridVersion)
        ) {
          reportedStep = specialStep;
          reportedVersion = s.gridVersion;
          if (hasSpecialOnBoard(s.grid, specialStep.focusSpecial)) {
            propsRef.current.onTutorialEvent?.({
              type: 'special-shot', shot: findSpecialShot(s.grid, specialStep.focusSpecial),
            });
          } else {
            lastFiredStepRef.current = specialStep;
            propsRef.current.onTutorialEvent?.({ type: 'special-gone' });
          }
        }
        // Letting go without swapping replays the demonstration from the start.
        const guideHeld = s.selected !== null;
        if (lastGuideHeld && !guideHeld && !s.vfx.practiceNudge) s.vfx.practiceStartTime = s.vfx.time;
        lastGuideHeld = guideHeld;
        // The board is stable during selection. Cache the four possible swaps
        // until a tap, a new hint, or the next board revision changes them.
        const ready = s.phase === 'idle' && !anyEntryAnim && !propsRef.current.armedBooster;
        const canGuide = ready && !propsRef.current.tutorialStep;
        const goalId = ready && !s.selected && !propsRef.current.autoPlay
          ? propsRef.current.spotlightedObjectiveId : null;
        if (!goalId) {
          if (targetGuide) propsRef.current.onTargetGuide?.(null);
          targetGuide = null;
        } else if (targetGuide?.id !== goalId || targetVersion !== s.gridVersion) {
          const obj = curLevel.objectives.find(o => o.id === goalId);
          targetGuide = obj ? buildTargetGuide(s.grid, obj) : null;
          targetVersion = s.gridVersion;
          propsRef.current.onTargetGuide?.(canGuide ? targetGuide : null);
        }
        const hint = targetGuide && canGuide
          ? targetGuide.choices[propsRef.current.targetIndex] ?? targetGuide.choices[0] ?? null
          : s.hint;
        const source = canGuide ? s.selected ?? hint?.from : null;
        const hintTarget = s.selected ? undefined : hint?.to;
        if (!source) {
          moveGuide = null;
        } else if (moveGuide?.from !== source || guideVersion !== s.gridVersion || guideTarget !== hintTarget) {
          guideVersion = s.gridVersion;
          guideTarget = hintTarget;
          moveGuide = buildMoveGuide(s.grid, source, s.vfx.time, hintTarget);
        }
        const modeAura: 'boss-warn' | 'boss-enraged' | 'duel-bot' | 'zen' | undefined =
          s.phase === 'ended'
            ? undefined
            : curLevel.sugarMode === 'boss'
              ? s.bossEnraged
                ? 'boss-enraged'
                : s.bossTurnCounter <= 1
                  ? 'boss-warn'
                  : undefined
              : curLevel.sugarMode === 'duel' && s.duelTurn === 'bot'
                ? 'duel-bot'
                : curLevel.sugarMode === 'zen'
                  ? 'zen'
                  : undefined;
        s.vfx.brushAim =
          propsRef.current.armedBooster === 'stripeBrush'
            ? (pos) => chooseBrushStripe(s.grid, pos, curLevel.objectives, s.objectives)
            : null;
        renderGameFrame(
          ctx,
          s.viewportW,
          s.viewportH,
          s.grid,
          s.metrics,
          curLevel.world,
          s.vfx,
          s.selected,
          s.hovered,
          s.selected ? null : hint,
          propsRef.current.armedBooster,
          visibleCursor(),
          propsRef.current.visualTheme,
          getCachedHasDropObjective(curLevel),
          curLevel.isRushMode
            ? s.timeLeft <= 10 && s.timeLeft > 0
            : curLevel.sugarMode !== 'zen' && s.movesLeft <= 5 && s.phase !== 'ended' && s.phase !== 'sugar-crush',
          curLevel.dispensers,
          curLevel.exitCols,
          s.dragTarget,
          locateQueuedSwap(s.grid, s.queuedSwap),
          tutorialHighlight,
          obstacleShake,
          curLevel.isRushMode
            ? s.phase !== 'ended'
              ? computeRushUrgencyStep(s.timeLeft, 10)
              : undefined
            : curLevel.sugarMode !== 'zen' && s.phase !== 'ended' && s.phase !== 'sugar-crush'
              ? s.movesLeft
              : undefined,
          s,
          moveGuide,
          targetGuide,
          curLevel.portals,
          modeAura,
        );
        const arrivedObjectiveIds = s.vfx.drainArrivedObjectiveIds();
        if (
          arrivedObjectiveIds.length > 0 &&
          typeof document !== 'undefined' &&
          !(reducedMotionMql && reducedMotionMql.matches)
        ) {
          for (const objId of arrivedObjectiveIds) {
            let catchEl = objectiveCatchElCache.get(objId);
            if (!catchEl || !catchEl.isConnected) {
              const targetBtn = document.querySelector<HTMLElement>(
                `[data-objective-id="${CSS?.escape ? CSS.escape(objId) : objId}"]`,
              );
              const resolved =
                targetBtn?.firstElementChild instanceof HTMLElement
                  ? targetBtn.firstElementChild
                  : targetBtn;
              if (resolved) {
                objectiveCatchElCache.set(objId, resolved);
                catchEl = resolved;
              } else {
                objectiveCatchElCache.delete(objId);
                catchEl = undefined;
              }
            }
            if (!catchEl?.animate || catchPulses.get(catchEl)?.playState === 'running') continue;
            // Ease each beat individually. Independent scale leaves the last-goal
            // pulse and the boss's flinch free to animate their own transforms.
            const pulse = catchEl.animate(
              [
                { scale: '1', filter: 'brightness(1)', easing: 'ease-out' },
                { scale: '1.17 0.9', filter: 'brightness(1.23)', offset: 0.22, easing: 'ease-in-out' },
                { scale: '0.95 1.08', filter: 'brightness(1.1)', offset: 0.5, easing: 'ease-in-out' },
                { scale: '1.03 0.98', filter: 'brightness(1.03)', offset: 0.76, easing: 'ease-in-out' },
                { scale: '1', filter: 'brightness(1)' },
              ],
              { duration: 320 },
            );
            catchPulses.set(catchEl, pulse);
          }
        }
        if (flyerCtx && flyerCanvas) {
          if (
            s.vfx.flyers.length > 0 ||
            s.vfx.flyerArrivals.length > 0 ||
            s.vfx.toolProps.length > 0
          ) {
            if (!flyerLayerDirty) {
              flyerCanvas.classList.remove('invisible');
            }
            renderFlyerOverlay(flyerCtx, s.viewportW, s.viewportH, s.vfx);
            flyerLayerDirty = true;
          } else if (flyerLayerDirty) {
            flyerCtx.clearRect(0, 0, s.viewportW, s.viewportH);
            flyerCanvas.classList.add('invisible');
            flyerLayerDirty = false;
          }
        }
        const isResting =
          !curLevel.isRushMode &&
          !(curLevel.sugarMode === 'duel' && s.duelTurn === 'bot') &&
          !propsRef.current.autoPlay &&
          s.phase === 'idle' &&
          !anyFalling &&
          !anyBlastMotion &&
          !anyEntryAnim &&
          !anyRotMotion &&
          !s.hint &&
          !s.selected &&
          !tutorialHighlight && !targetGuide &&
          !s.vfx.hasActiveAnimation();
        scheduleNext(performance.now() - frameStart, isResting);
      };

      rafId = requestAnimationFrame(tick);

      return () => {
        disposed = true;
        resizeFnRef.current = null;
        wakeLoopRef.current = null;
        cancelAnimationFrame(rafId);
        if (resizeRafId) cancelAnimationFrame(resizeRafId);
        clearOrientationTimers();
        window.clearTimeout(timerId);
        ro.disconnect();
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointerleave', onPointerLeave);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('blur', onBlur);
        window.removeEventListener('scroll', updateCanvasRect);
        window.removeEventListener('resize', scheduleResize);
        window.removeEventListener('orientationchange', scheduleOrientationSettle);
        window.removeEventListener('pageshow', scheduleOrientationSettle);
        screenOrientation?.removeEventListener?.('change', scheduleOrientationSettle);
        visualViewport?.removeEventListener?.('resize', scheduleResize);
        visualViewport?.removeEventListener?.('scroll', updateCanvasRect);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        objectiveCatchElCache.clear();
      };
    }, []);

    return (
      <>
        <canvas
          ref={canvasRef}
          data-testid="game-canvas"
          aria-label="Royal Crush match-3 game board"
          className="game-canvas-in fixed inset-0 z-0 block h-full w-full cursor-pointer touch-none"
        />
        <canvas
          ref={flyerCanvasRef}
          data-testid="flyer-overlay-canvas"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 block h-full w-full invisible"
        />
      </>
    );
  },
);
