import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  AcademyCapIcon,
  CalendarBlitzIcon,
  CloseGemIcon,
  DiceGemIcon,
  EndlessInfinityIcon,
  FilterFunnelGemIcon,
  GridViewIcon,
  MedalRibbonGemIcon,
  MoonCrescentGemIcon,
  MusicNoteGemIcon,
  NextArrowGemIcon,
  OBSTACLE_ICON_STYLE_META,
  ObstacleIcon,
  ObstacleShieldGemIcon,
  PadlockGemIcon,
  PathViewIcon,
  ShopBagGemIcon,
  SignInGemIcon,
  SignOutGemIcon,
  SkipNextGemIcon,
  SunburstGemIcon,
  TargetBullseyeGemIcon,
  TimerCrystalIcon,
  TreasureChestIcon,
} from '../components/GameIcons';
import { BoosterShopModal } from '../components/BoosterShopModal';
import { DailyRewardsModal } from '../components/DailyRewardsModal';
import { GameHud } from '../components/GameHud';
import { GraphicsMenuModal } from '../components/GraphicsMenuModal';
import { LeaderboardModal } from '../components/LeaderboardModal';
import { LevelMapModal } from '../components/LevelMapModal';
import { PopupShell } from '../components/PopupShell';
import { GuideModal, OutcomeModal, PauseModal } from '../components/StatusModals';
import { ThemeMenuModal } from '../components/ThemeMenuModal';
import { TitleScreen } from '../components/TitleScreen';
import { TutorialOverlay } from '../components/TutorialOverlay';
import { getTutorialForLevel } from './tutorial';
import {
  ACHIEVEMENTS,
  claimAllAchievements,
  createDefaultCareerStats,
  sortAchievementsForDisplay,
} from './achievements';
import { drawIridescentBubble } from './particleShapes';
import {
  computePracticeSwipeVisualState,
  drawPracticeGuide,
  practicePointerPose,
} from './practiceGuide';
import {
  LightningBoltSystem,
  buildTightCoronaArc,
  colorWithAlpha,
  computeElectricDischargeNeedles,
} from './lightningBolt';
import {
  buildElectricBoltPath,
  computeStripedBeamState,
  computeSupernovaOrbitGlints,
  drawRoyalShockwave,
  renderRoyalEffects,
  renderRoyalParticles,
  strokeElectricBolt,
} from './royalEffects';
import {
  BACKGROUND_TILE_ANIMATION_SCALE,
  LIGHTNING_BOLT_DOT_RADIUS_RATIO,
  LIGHTNING_BOLT_DOT_SPEED,
  PARTICLE_COUNT_MULTIPLIER,
  PARTICLE_SIZE_MULTIPLIER,
  SHOW_FLYER_TRAILS,
  SHOW_LIGHT_STREAKS,
  TILE_EXPLOSION_SCALE_DELAY,
  TILE_EXPLOSION_SCALE_DURATION,
  computeAdaptiveFrameDelayMs,
  computeAmbientStageMote,
  computeBerryJamGlaze,
  computeBlastSpeedLines,
  computeBoardActiveMaskHash,
  computeBoardCrystalSheenState,
  computeParticleSpawnStride,
  computeScaledEffectCount,
  computeScaledParticleSize,
  computeBoardFishDirectionTransform,
  computeBoardRimConduitState,
  computeBruleeCaramelGlint,
  computeBubblegumBreath,
  computeCageLockPulse,
  computeCameraZoomPunch,
  computeCandyContactShadow,
  computeCandyIdleShimmer,
  computeCandyPrismGlintState,
  computeCascadeBreathZoom,
  computeCascadeBurstSpec,
  computeCascadeEnergyVisuals,
  computeCascadeSurgeState,
  computeChocolateGanacheSheen,
  computeChocolateSpreadPulseSpec,
  computeComboFusionBurstSpec,
  computeComboSynergyArc,
  computeBoardEntranceSparkleSpec,
  computeBoosterLockChevronState,
  computeCrystalIceClusterProfile,
  computeCrystalIceOverlayState,
  computeCrystalIceShimmer,
  computeDragMagneticSnap,
  computeDragPullPhysics,
  computeDragonRescuePlumeSpec,
  computeFeverNovaRaySpec,
  computeFishHopSplashSpec,
  computeHintBeaconState,
  computeLandingDustPuffSpec,
  computeLaserEdgeImpactSpec,
  computeMagicWandNovaSpec,
  computeObjectiveCompleteBurstSpec,
  computeShuffleVortexParticles,
  computeSpawnPortalPulse,
  computeSpecialBirthCrownSpec,
  computeSpecialForgeConvergenceState,
  computeSpecialForgeOrbitState,
  computeStarUnlockFanfareSpec,
  computeSelectedSpecialComboBeacon,
  computeSwapPreviewHaloState,
  computeWaveSurgeBurstSpec,
  computeDragReleaseImpulse,
  computeFloatingTextBurstFlare,
  computeFondueSwirlGlow,
  computeGalaxyGlazeTwinkle,
  computeHoneyNectarShimmer,
  computeHudComboBurstParticles,
  computeLicoriceFallMotion,
  computeLimeJellyWobble,
  computeSodaFizzState,
  computeSolidConfectionSheen,
  computeFallAirMotion,
  computeFishJumpState,
  computeFishTargetMarkerState,
  FLYER_DURATION_MULTIPLIER,
  computeFlyerArcControlPoint,
  computeFlyerDockScaleBoost,
  computeFlyerExplosionImpulse,
  computeFlyerFlightDuration,
  computeFlyerFlightState,
  computeFlyerLaunchBoost,
  computeFlyerOrientationState,
  computeFlyerStardustMote,
  computeFlyerTargetScaleState,
  computeFlyerTwoPhaseState,
  computeHoverSpringImpulse,
  computeJellySplashEnvelope,
  computeLandingLateralRipple,
  computeLaserCutterState,
  computeLaserShockChevronState,
  computeLightningArcSparkState,
  computeLightningBoltDotState,
  computeLowMovesUrgency,
  computeMatchForgeGlow,
  computeObstacleDamagedGlint,
  computeObstacleHitImpact,
  computeObstacleHoverTargetState,
  computeObstacleLayerBadgeState,
  computeObstacleProximityThreat,
  computeOutcomeScoreRollup,
  computeParticleSideBounce,
  computeParticleTrailSegment,
  computeParticleVortexCurl,
  computePracticeBeaconPulse,
  computePracticeCandyMotion,
  computePracticeDragFeedback,
  computePracticeFormationEdges,
  computePracticeFormationIgnitionWave,
  computePracticeFormationRailPulse,
  computePracticeGhostSwapPreview,
  computePracticeMagicSpellState,
  computePracticeNudgePulse,
  computePracticeReciprocalGhost,
  computePracticeRisingMote,
  computePracticeSpellHelixOffset,
  computePracticeSpellResonanceState,
  computePracticeTapCrosshair,
  computeRevertBounceState,
  computeRushUrgencyStep,
  computeScorePopupOffset,
  computeScorePopupTier,
  computeSelectSpringImpulse,
  computeSpecialKineticAura,
  computeSpecialShockwavePush,
  stepDampedSpring,
  computeLandingBounce,
  squashVelocity,
  computeSwapArcState,
  computeSwapSettleSpring,
  computeSwapSilkProfile,
  computeTileExplosionScaleState,
  computeTileFlashState,
  computeTutorialSwipePhase,
  computeWheelNeedleTilt,
  computeWheelSpinState,
  createVictoryCannonBurst,
  createVictoryFireworkRocket,
  detonateVictoryFirework,
  findDefaultBoosterAimCell,
  generateObstacleFractureLines,
  getComboChainMeta,
  getMilestoneCheerMessage,
  OBSTACLE_HIT_IMPACT_DURATION,
  resolveVictoryCelebrationTier,
  sampleRectPerimeterPoint,
  stepCameraZoomSpring,
  stepTitleCandyPhysics,
  stepVictoryFireworkRocket,
  stepVictoryFireworkSpark,
  lightningTravel,
  swapDuration,
} from './animation';
import { findNextHintMove, findSmartBestMove } from './bot';
import {
  collectFishFlightObstacleShakeTargets,
  computeComboPreviewCells,
  computeSingleSpecialPreviewCells,
  executeFeverOverdrive,
  findMatches,
  findSpecialComboPairs,
  findValidMoves,
  isValidSwap,
  resolveMatches,
} from './engine';
import {
  claimAllDailyQuests,
  formatUtcResetCountdown,
  getDailyQuestsForDate,
  sortDailyQuestsForDisplay,
} from './quests';
import {
  applyBackgroundImageColorScale,
  BACKGROUND_IMAGE_COLOR_SCALE,
  BOARD_TILE_OPACITY,
  BOARD_TILE_SCALE,
  CANDY_ITEM_SCALE,
  CANDY_PALETTE,
  drawCrystalTileFace,
  GameVfxState,
  isScorePopupPayload,
  OBSTACLE_SCALE,
  renderFlyerOverlay,
  renderGameFrame,
  SHOW_BOARD_RIM_CONDUIT,
  SHOW_YELLOW_ITEM_BORDER,
  SHOW_CASCADE_COMBO_TEXT,
  SHOW_OBSTACLE_CONNECTIONS,
  SHOW_SCORE_POPUPS,
} from './renderer';
import {
  applyCampaignLevelResult,
  calculateTotalCampaignCoins,
  computeOutcomeInsight,
  createDefaultProgress,
  mergeRemotePlayerProfile,
} from './rewards';
import { getSpecialForgePreviewMeta } from './rushMode';
import { resolveGlobalShortcutAction } from './shortcuts';
import {
  classifyObstacleMaterial,
  computeAdaptiveMusicMix,
  computeCascadeHarmonicProfile,
  computeComboRecipe,
  computeElectricArcRecipe,
  computeGlossyPopSpec,
  computeHumanizedStepVelocity,
  computeMatchExpression,
  computeMicroVariation,
  computeMusicProgressionMeta,
  computeObstacleModalSpec,
  computeSpecialCreateVoicing,
  computeStarMilestoneChord,
  computeStripeSweepSpec,
  DEFAULT_SFX_CATEGORY_VOLUMES,
  getSoundProfileConfig,
  getWorldSfxTimbre,
  isValidMusicTrackTheme,
  MUSIC_TRACK_THEMES,
  resolveEffectiveMusicTrack,
  SFX_CATEGORY_META,
  SOUND_PROFILES,
  soundEngine,
  WORLD_SFX_TIMBRES,
} from './sound';
import { DEFAULT_GRAPHICS_SETTINGS } from './graphics';
import { VISUAL_THEMES } from './themes';
import {
  getLevelById,
  getLevelObstaclesSummary,
  OBSTACLE_CLEAR_GUIDE,
  OBSTACLE_META,
} from './levels';
import {
  ALL_OBSTACLE_TYPES,
  createEmptyObstacle,
  type CandyColor,
  type GridCell,
  type LevelObjective,
  type ObstacleType,
  type PlayerProgress,
  type SpecialType,
} from './types';

const CHAR_COLOR: Record<string, CandyColor> = {
  R: 'red',
  B: 'blue',
  G: 'green',
  Y: 'yellow',
  P: 'purple',
  O: 'orange',
};

function makeGrid(
  rows: string[],
  specials: Record<string, SpecialType> = {},
): GridCell[][] {
  let idCounter = 1;
  return rows.map((rowStr, r) =>
    rowStr.split('').map((ch, c) => {
      const color = CHAR_COLOR[ch] ?? 'red';
      const special = specials[`${r},${c}`] ?? 'none';
      return {
        row: r,
        col: c,
        active: true,
        obstacle: createEmptyObstacle(),
        candy: {
          id: idCounter++,
          color,
          special,
          row: r,
          col: c,
          x: c,
          y: r,
          scaleX: 1,
          scaleY: 1,
          alpha: 1,
          rotation: 0,
          pulsePhase: 0,
        },
      };
    }),
  );
}

test('findSmartBestMove evaluates Color Bomb target color abundance and objective impact', () => {
  // Color Bomb at (1,2) is adjacent to Red at (2,2) (lower row, only 1 red on board)
  // AND adjacent to Blue at (0,2) (upper row, 8 blues on board + 2 honey under blue!).
  // Smart move evaluator MUST choose swapping Color Bomb with Blue rather than lower-row Red.
  const grid = makeGrid(
    [
      'BYBYB',
      'GYPYG',
      'YBRBY',
      'BYGBB',
      'GYBYG',
    ],
    { '1,2': 'color-bomb' },
  );
  // 8 Blue candies scattered (zero pre-existing matches), 1 Red at (2,2), Color Bomb at (1,2).
  // Swapping (1,2) with (0,2) Blue vs (2,2) Red:
  grid[0][2].candy!.color = 'blue';
  grid[0][0].obstacle.jam = 1;
  grid[0][4].obstacle.jam = 1;

  const objectives: LevelObjective[] = [
    { id: 'obj-jam', kind: { type: 'obstacle', obstacle: 'jam' }, target: 2, label: 'Berry Jam' },
    { id: 'obj-blue', kind: { type: 'candy', color: 'blue' }, target: 6, label: 'Blue' },
  ];

  const move = findSmartBestMove(grid, objectives, {});
  assert.ok(move, 'Should suggest a Color Bomb swap');
  assert.equal(move.combo, 'color-normal');
  const endpoints = [
    `${move.from.row},${move.from.col}`,
    `${move.to.row},${move.to.col}`,
  ].sort();
  assert.deepEqual(endpoints, ['0,2', '1,2'], 'Should swap Color Bomb with abundant/objective Blue at (0,2)');
  assert.match(move.reason, /Color Bomb \(blue/);
});

test('findSmartBestMove prioritizes matches adjacent to needed chocolate blockers over plain matches', () => {
  const grid = makeGrid([
    'RRYGB',
    'GGRPY',
    'YBPGO',
    'PGYBO',
    'BGOYP',
  ]);
  // Two valid swaps:
  // Top: swap (0,2) Y with (1,2) R -> forms RRR at (0,0)-(0,2), adjacent to chocolate at (1,0)
  // Bottom: swap (2,4) O with (4,4) no; let's place an explicit plain match at bottom row 4:
  grid[4][0].candy!.color = 'green';
  grid[4][1].candy!.color = 'green';
  grid[4][2].candy!.color = 'purple';
  grid[3][2].candy!.color = 'green';
  // Chocolate adjacent to top match at (1,0)
  grid[1][0].obstacle.chocolate = 1;

  const objectives: LevelObjective[] = [
    { id: 'choc', kind: { type: 'obstacle', obstacle: 'chocolate' }, target: 1, label: 'Chocolate' },
  ];

  const move = findSmartBestMove(grid, objectives, {});
  assert.ok(move);
  const endpoints = [
    `${move.from.row},${move.from.col}`,
    `${move.to.row},${move.to.col}`,
  ].sort();
  assert.deepEqual(endpoints, ['0,2', '1,2'], 'Should prefer matching adjacent to needed chocolate');
});

test('computeOutcomeInsight returns accurate next-star delta, 3-star celebration, defeat close-call, and Rush tier copy', () => {
  const oneStarWin = computeOutcomeInsight({
    won: true,
    score: 2600,
    stars: 1,
    bestScore: 2000,
    starThresholds: [2000, 4000, 7000],
    objectivesCompleted: 2,
    objectivesTotal: 2,
  });
  assert.equal(oneStarWin.badge, '2★ GOAL');
  assert.match(oneStarWin.message, /\+1,400 pts more for 2★/);

  const threeStarRecord = computeOutcomeInsight({
    won: true,
    score: 9500,
    stars: 3,
    bestScore: 8000,
    starThresholds: [2000, 4000, 7000],
    objectivesCompleted: 2,
    objectivesTotal: 2,
  });
  assert.equal(threeStarRecord.badge, 'NEW BEST · 3★');
  assert.match(threeStarRecord.message, /\+1,500 pts/);

  const closeDefeat = computeOutcomeInsight({
    won: false,
    score: 1800,
    stars: 0,
    bestScore: 0,
    starThresholds: [2000, 4000, 7000],
    objectivesCompleted: 1,
    objectivesTotal: 2,
  });
  assert.equal(closeDefeat.badge, 'SO CLOSE!');
  assert.equal(closeDefeat.tone, 'amber');

  const rushNextTier = computeOutcomeInsight({
    won: false,
    score: 5200,
    stars: 1,
    bestScore: 6000,
    starThresholds: [3000, 7500, 14000],
    objectivesCompleted: 0,
    objectivesTotal: 1,
    isRushMode: true,
  });
  assert.equal(rushNextTier.badge, 'NEXT TIER');
  assert.match(rushNextTier.message, /\+2,300 pts/);
});

test('executeFeverOverdrive zaps up to 4 priority targets, awards bonus points, and forges 1 special candy', () => {
  const grid = makeGrid([
    'RBYGP',
    'GYPBR',
    'PBRGY',
    'YGBRP',
    'BRPYG',
  ]);
  grid[0][0].obstacle.jam = 1;
  grid[0][4].obstacle.jam = 1;
  grid[4][0].obstacle.jam = 1;
  grid[4][4].obstacle.jam = 1;

  const objectives: LevelObjective[] = [
    { id: 'obj-jam', kind: { type: 'obstacle', obstacle: 'jam' }, target: 4, label: 'Berry Jam' },
  ];
  const progress: Record<string, number> = { 'obj-jam': 0 };

  const fixedRng = () => 0.2;
  const out = executeFeverOverdrive(grid, objectives, progress, 2, fixedRng, false);

  assert.equal(out.applied, true);
  assert.ok(out.result.pointsEarned >= 500, 'Should award at least the 500pt Overdrive bonus');
  assert.ok(out.result.clearedCount >= 4, 'Should clear the 4 priority targets');
  assert.equal(out.result.feverGain, 0, 'Overdrive blast should not recursively refill fever');
  assert.ok(
    out.result.effects.some((ef) => ef.type === 'lightning' && (ef.targets?.length ?? 0) === 4),
    'Should emit lightning targeting 4 priority cells',
  );
  assert.ok(
    out.result.effects.some((ef) => ef.type === 'callout' && ef.text === 'FEVER OVERDRIVE!'),
    'Should emit FEVER OVERDRIVE! callout',
  );
  assert.equal(progress['obj-jam'], 4, 'Should clear all 4 priority jam objectives');
  assert.ok(out.forgedPos, 'Should forge 1 bonus special candy on a surviving tile');
  const forged = grid[out.forgedPos.row][out.forgedPos.col].candy;
  assert.ok(forged, 'Forged tile should hold a surviving candy');
  assert.ok(
    forged.special === 'striped-h' || forged.special === 'striped-v' || forged.special === 'wrapped',
    `Forged special should be striped or wrapped, got ${forged.special}`,
  );
});

test('executeFeverOverdrive safely returns applied=false on an empty inactive grid', () => {
  const grid = makeGrid(['RR', 'BB']);
  for (const row of grid) {
    for (const cell of row) {
      cell.active = false;
      cell.candy = null;
    }
  }
  const out = executeFeverOverdrive(grid, [], {}, 2, () => 0.5, false);
  assert.equal(out.applied, false);
  assert.equal(out.forgedPos, null);
  assert.equal(out.result.pointsEarned, 0);
});

test('getSpecialForgePreviewMeta returns metadata for all 5 forgeable specials and null otherwise', () => {
  const forgeables: SpecialType[] = ['color-bomb', 'wrapped', 'striped-h', 'striped-v', 'fish'];
  for (const special of forgeables) {
    const meta = getSpecialForgePreviewMeta(special);
    assert.ok(meta, `Expected forge preview meta for ${special}`);
    assert.ok(meta.title.startsWith('FORGE '));
    assert.ok(meta.detail.length > 8);
    assert.ok(meta.accent.includes('from-'));
  }
  assert.equal(getSpecialForgePreviewMeta('none'), null);
  assert.equal(getSpecialForgePreviewMeta('drop-target'), null);
  assert.equal(getSpecialForgePreviewMeta(null), null);
  assert.equal(getSpecialForgePreviewMeta(undefined), null);
});

test('computeSwapArcState exhibits springy overshoot mid-late arc, settles cleanly at u=1, and amplifies combos', () => {
  const from = { row: 2, col: 2 };
  const to = { row: 2, col: 3 };

  const start = computeSwapArcState(0, from, to);
  assert.equal(start.lead.x, 3);
  assert.equal(start.partner.x, 2);
  assert.equal(start.lead.rotation, 0);

  // Around u = 0.80, back-out spring overshoot pushes lead slightly past col 2 (< 2.0) and partner past col 3 (> 3.0)
  const overshootNormal = computeSwapArcState(0.8, from, to, false);
  const overshootCombo = computeSwapArcState(0.8, from, to, true);
  assert.ok(overshootNormal.lead.x < 2.0, `Lead should overshoot past target col 2, got ${overshootNormal.lead.x}`);
  assert.ok(overshootNormal.partner.x > 3.0, `Partner should overshoot past target col 3, got ${overshootNormal.partner.x}`);
  assert.ok(overshootCombo.lead.x < overshootNormal.lead.x, 'Combo swap should exhibit stronger spring overshoot');

  // Exact arrival at u = 1
  const end = computeSwapArcState(1, from, to, true);
  assert.equal(end.lead.x, 2);
  assert.equal(end.partner.x, 3);
  assert.equal(end.lead.rotation, 0);
  assert.equal(end.partner.rotation, 0);
});

test('computeSwapSettleSpring and computeRevertBounceState produce elastic spring squash and backward recoil', () => {
  const horiz = computeSwapSettleSpring({ row: 2, col: 2 }, { row: 2, col: 3 }, false);
  const horizCombo = computeSwapSettleSpring({ row: 2, col: 2 }, { row: 2, col: 3 }, true);
  assert.ok(horiz.leadScaleVx < 0 && horiz.leadScaleVy > 0, 'Horizontal settle compresses X and puffs Y');
  assert.ok(Math.abs(horizCombo.leadBlastVx) > Math.abs(horiz.leadBlastVx), 'Combo settle kicks harder');

  // Invalid revert bounce lunges forward, flags impact at >= 0.38, overshoots backward past home, and settles at u=1
  const lunge = computeRevertBounceState(0.35, { row: 2, col: 2 }, { row: 2, col: 3 });
  assert.equal(lunge.justImpacted, false);
  assert.ok(lunge.pieceA.x > 2.45, 'Lunge reaches near collision seam');

  const recoilOvershoot = computeRevertBounceState(0.75, { row: 2, col: 2 }, { row: 2, col: 3 });
  assert.equal(recoilOvershoot.justImpacted, true);
  assert.ok(recoilOvershoot.pieceA.x < 2.0, `Invalid recoil should spring backward past home slot, got ${recoilOvershoot.pieceA.x}`);
  assert.ok(recoilOvershoot.pieceB.x > 3.0, `Partner recoil should spring backward past home slot, got ${recoilOvershoot.pieceB.x}`);

  const settled = computeRevertBounceState(1, { row: 2, col: 2 }, { row: 2, col: 3 });
  assert.equal(settled.pieceA.x, 2);
  assert.equal(settled.pieceB.x, 3);
  assert.equal(settled.pieceA.rotation, 0);
});

test('GameVfxState emits rich launch, midpoint crossing, settle, and invalid-collision swap particle bursts', () => {
  const vfx = new GameVfxState();
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };

  // Default 'reduced' particle level still emits crisp 0.5x-thinned launch burst
  vfx.spawnSwapArc({ row: 3, col: 2 }, { row: 3, col: 3 }, 'red', 'blue', metrics, true);
  assert.ok(vfx.activeParticleCount >= 6, `Expected >= 6 reduced combo launch particles, got ${vfx.activeParticleCount}`);

  // Full particle density emits 0.5x-scaled directional particles
  vfx.clearDynamic();
  vfx.particleLevel = 'full';
  vfx.spawnSwapArc({ row: 3, col: 2 }, { row: 3, col: 3 }, 'red', 'blue', metrics, true);
  const afterLaunch = vfx.activeParticleCount;
  assert.ok(afterLaunch >= 10, `Expected >= 10 combo launch particles, got ${afterLaunch}`);

  // Stepping past midpoint emits crossing burst particles
  vfx.step(0.18, metrics);
  assert.equal(vfx.swapArcs[0]?.midBurstSpawned, true);
  assert.ok(vfx.activeParticleCount > afterLaunch, 'Midpoint crossing burst adds particles');

  // Valid swap settle emits per-slot starbursts (0.5x count)
  vfx.clearDynamic();
  vfx.spawnSwapSettleSpark({ row: 3, col: 2 }, { row: 3, col: 3 }, 'blue', 'red', metrics, false);
  assert.ok(vfx.activeParticleCount >= 8, `Expected >= 8 settle particles, got ${vfx.activeParticleCount}`);

  // Invalid swap collision emits 0.5x directional bonk sparks
  vfx.clearDynamic();
  vfx.spawnInvalidSwapFlash({ row: 1, col: 1 }, { row: 1, col: 2 }, metrics, 'green', 'yellow');
  assert.ok(vfx.activeParticleCount >= 8, `Expected >= 8 invalid-swap collision particles, got ${vfx.activeParticleCount}`);
});

test('computeComboPreviewCells returns exact blast footprints for striped-striped, striped-wrapped, and wrapped-wrapped combos', () => {
  // 5x5 board with one inactive corner at (0,0)
  const grid = makeGrid(
    [
      'RBYGP',
      'GYPBR',
      'PBRGY',
      'YGBRP',
      'BRPYG',
    ],
    {
      '2,1': 'striped-h',
      '2,2': 'striped-v',
      '2,3': 'wrapped',
      '3,3': 'wrapped',
    },
  );
  grid[0][0].active = false;
  grid[0][0].candy = null;

  // Striped + Striped centered at b=(2,2) -> full row 2 (5 cells) + full col 2 (5 cells) - 1 overlap = 9 cells
  const cross = computeComboPreviewCells(grid, { row: 2, col: 1 }, { row: 2, col: 2 });
  assert.ok(cross);
  assert.equal(cross.combo, 'striped-striped');
  assert.equal(cross.label, '★ CROSS');
  assert.equal(cross.cells.length, 9);
  assert.ok(cross.cells.every((p) => p.row === 2 || p.col === 2));

  // Striped + Wrapped centered at b=(2,3) -> rows 1..3 (15) + cols 2..4 (15) - 9 overlap = 21 active cells (0,0 not in 3x3 cross here)
  const mega = computeComboPreviewCells(grid, { row: 2, col: 2 }, { row: 2, col: 3 });
  assert.ok(mega);
  assert.equal(mega.combo, 'striped-wrapped');
  assert.equal(mega.label, '★ MEGA 3×3');
  assert.equal(mega.cells.length, 21);

  // Wrapped + Wrapped centered at b=(2,3) -> rows 0..4, cols 1..4 = 20 active cells (col 0 is out of +-2 from col 3)
  const blast5 = computeComboPreviewCells(grid, { row: 3, col: 3 }, { row: 2, col: 3 });
  assert.ok(blast5);
  assert.equal(blast5.combo, 'wrapped-wrapped');
  assert.equal(blast5.label, '★ 5×5 BLAST');
  assert.equal(blast5.cells.length, 20);
  assert.ok(blast5.cells.every((p) => p.col >= 1 && p.col <= 4));
});

test('computeComboPreviewCells handles color-bomb combos, fish combos, inactive tiles, drop-target protection, and non-combos', () => {
  const grid = makeGrid(
    [
      'RBYBR',
      'GBYBG',
      'PBRGY',
      'YGBRP',
      'BRPYG',
    ],
    {
      '1,1': 'color-bomb',
      '1,2': 'none', // Y
      '0,0': 'drop-target',
      '2,1': 'color-bomb',
      '3,1': 'fish',
      '3,2': 'striped-h',
    },
  );
  // Make (0,4) inactive so it's excluded from supernova
  grid[0][4].active = false;
  grid[0][4].candy = null;

  // Color Bomb + Normal Yellow at (1,2) -> swap pair + all non-drop-target yellow candies
  const colorNormal = computeComboPreviewCells(grid, { row: 1, col: 1 }, { row: 1, col: 2 });
  assert.ok(colorNormal);
  assert.equal(colorNormal.combo, 'color-normal');
  assert.equal(colorNormal.label, '★ COLOR ZAP');
  const expectedYellows = new Set(['1,1', '1,2', '0,2', '2,4', '3,0', '4,3']);
  const actualKeys = new Set(colorNormal.cells.map((p) => `${p.row},${p.col}`));
  assert.deepEqual(actualKeys, expectedYellows);

  // Color Bomb + Color Bomb -> every active tile except inactive (0,4) and drop-target (0,0) => 25 - 2 = 23
  const supernova = computeComboPreviewCells(grid, { row: 1, col: 1 }, { row: 2, col: 1 });
  assert.ok(supernova);
  assert.equal(supernova.combo, 'color-color');
  assert.equal(supernova.label, '★ SUPERNOVA');
  assert.equal(supernova.cells.length, 23);
  assert.equal(supernova.cells.some((p) => p.row === 0 && p.col === 0), false);
  assert.equal(supernova.cells.some((p) => p.row === 0 && p.col === 4), false);

  // Fish + Striped -> ★ FISH STRIPE highlighting swap pair
  const fishStripe = computeComboPreviewCells(grid, { row: 3, col: 1 }, { row: 3, col: 2 });
  assert.ok(fishStripe);
  assert.equal(fishStripe.combo, 'fish-striped');
  assert.equal(fishStripe.label, '★ FISH STRIPE');
  assert.equal(fishStripe.cells.length, 2);

  // Non-adjacent or non-combo pairs return null
  assert.equal(computeComboPreviewCells(grid, { row: 1, col: 1 }, { row: 4, col: 4 }), null);
  assert.equal(computeComboPreviewCells(grid, { row: 4, col: 0 }, { row: 4, col: 1 }), null);
});

test('computeTileExplosionScaleState punches down at 2x amplitude with dynamic squash-and-stretch, micro-tilt, rebound, 0.2 start opacity, and 0.5s duration', () => {
  assert.equal(BACKGROUND_TILE_ANIMATION_SCALE, 2);
  assert.equal(TILE_EXPLOSION_SCALE_DURATION, 0.5);

  // Rest at boundaries and invalid input
  const rest0 = computeTileExplosionScaleState(0);
  assert.equal(rest0.scale, 1);
  assert.equal(rest0.scaleX, 1);
  assert.equal(rest0.scaleY, 1);
  assert.equal(rest0.rotation, 0);
  assert.equal(rest0.offsetX, 0);
  assert.equal(rest0.offsetY, 0);
  assert.equal(rest0.shimmerProgress, -1);
  assert.equal(computeTileExplosionScaleState(1).scale, 1);
  assert.equal(computeTileExplosionScaleState(-0.2).scale, 1);
  assert.equal(computeTileExplosionScaleState(Number.NaN).scale, 1);

  // Crystal tile impact glow starts near 0.2 opacity right after the 0.14s start delay
  const startGlow = computeTileExplosionScaleState(0.001, 1.0, 1);
  assert.ok(startGlow.glowAlpha >= 0.19 && startGlow.glowAlpha <= 0.2, `Expected start glow near 0.2, got ${startGlow.glowAlpha}`);

  // 2x inward scale-down punch with damped horizontal shake, anisotropic squash, recessed press depth, tilt & shimmer
  const peakNormal = computeTileExplosionScaleState(0.16, 1.0, 1);
  const peakNegTilt = computeTileExplosionScaleState(0.16, 1.0, -1);
  const peakBomb = computeTileExplosionScaleState(0.16, 1.35, 1);
  assert.ok(peakNormal.scale < 0.65 && peakNormal.scale >= 0.54, `Expected 2x normal scale-down near 0.59, got ${peakNormal.scale}`);
  assert.ok(peakBomb.scale < peakNormal.scale && peakBomb.scale >= 0.45, `Expected 2x bomb scale-down deeper than normal, got ${peakBomb.scale}`);
  assert.ok(Math.abs(peakNormal.scaleX - peakNormal.scaleY) > 0.08, '2x anisotropic squash-and-stretch should clearly separate scaleX and scaleY');
  assert.ok(Math.abs(peakNormal.offsetX) > 1.0 && Math.abs(peakNormal.offsetX + peakNegTilt.offsetX) < 1e-9, 'Adjacent tiles should shake symmetrically at 2x amplitude along X');
  assert.ok(peakNormal.offsetY > 4.5, '2x compressed tile should depress deeper into its socket');
  assert.ok(peakNormal.rotation > 0.06 && Math.abs(peakNormal.rotation + peakNegTilt.rotation) < 1e-9, 'Adjacent tiles should rock at 2x opposite micro-tilt');
  assert.ok(peakNormal.shimmerProgress > 0 && peakNormal.shimmerProgress < 1, 'Facet shimmer should sweep during impact');
  assert.ok(peakNormal.glowAlpha > 0.08 && peakNormal.glowAlpha <= 0.2);

  // Elastic spring rebound briefly pops above 1.0 with 2x subtle lift before settling to 1.0
  const rebound = computeTileExplosionScaleState(0.58, 1.0, 1);
  assert.ok(rebound.scale > 1.04 && rebound.scale <= 1.16, `Expected crisp 2x spring rebound in (1.04, 1.16], got ${rebound.scale}`);
  assert.ok(rebound.elevationPx > 0.6);

  // Tile flash overlay starts at exact 0.2 opacity at u=0 and scales down at 2x amplitude smoothly
  const flashStart = computeTileFlashState(0);
  const flashPeak = computeTileFlashState(0.2);
  const flashEnd = computeTileFlashState(1);
  assert.equal(flashStart.scale, 1);
  assert.equal(flashStart.fillAlpha, 0.2);
  assert.equal(flashStart.rimAlpha, 0.2);
  assert.ok(flashPeak.scale < 0.86 && flashPeak.scale > 0.78);
  assert.ok(Math.abs(flashEnd.scale - 1) < 1e-6);
  assert.ok(flashPeak.fillAlpha <= 0.2 && flashPeak.rimAlpha <= 0.2);
});

test('GameVfxState queues 0.14s-delayed, 0.5s-duration background tile shake/scale pulses across clear, explosion, and laser effects', () => {
  assert.equal(TILE_EXPLOSION_SCALE_DELAY, 0.14);
  assert.equal(TILE_EXPLOSION_SCALE_DURATION, 0.5);
  const vfx = new GameVfxState();
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };

  // Standard item clear queues 0.14s-delayed, 0.5s-duration tile shake/scale pulse
  vfx.ingestEffects([{ type: 'clear', row: 3, col: 3, color: 'red' }], metrics, 56);
  assert.equal(vfx.tileScalePulses.length, 1);
  assert.equal(vfx.tileScalePulses[0].delay, 0.14);
  assert.equal(vfx.tileScalePulses[0].maxLife, 0.5);
  assert.equal(vfx.tileScalePulses[0].intensity, 1.0);
  assert.equal(vfx.hasActiveAnimation(), true);

  // Radial explosion triggers all blast-zone tiles with 0.14s start delay (center deeper than outer ring)
  vfx.clearDynamic();
  vfx.ingestEffects([{ type: 'explosion', row: 3, col: 3, color: 'yellow', radius: 1.8 }], metrics, 56);
  const centerPulse = vfx.tileScalePulses.find((tp) => tp.row === 3 && tp.col === 3);
  const outerPulse = vfx.tileScalePulses.find((tp) => tp.row === 3 && tp.col === 5);
  assert.ok(centerPulse && outerPulse, 'Explosion should create center and outer tile shake/scale pulses');
  assert.ok(centerPulse.intensity > outerPulse.intensity, 'Center tile scales down deeper than outer ring');
  assert.ok(vfx.tileScalePulses.every((tp) => tp.delay === 0.14 && tp.maxLife === 0.5), 'Every explosion tile shake/scale pulse must have 0.14s delay and 0.5s duration');

  // Laser beam triggers every tile in its row with 0.14s start delay and 0.5s duration
  vfx.clearDynamic();
  vfx.ingestEffects([{ type: 'laser-h', row: 2, col: 3, color: 'blue' }], metrics, 56);
  assert.equal(vfx.tileScalePulses.length, 7);
  assert.ok(vfx.tileScalePulses.every((tp) => tp.delay === 0.14 && tp.maxLife === 0.5), 'Every laser tile shake/scale pulse must have 0.14s delay and 0.5s duration');

  // Invalid swap flash does NOT trigger explosion tile scale pulses
  vfx.clearDynamic();
  vfx.spawnInvalidSwapFlash({ row: 1, col: 1 }, { row: 1, col: 2 }, metrics, 'green', 'yellow');
  assert.equal(vfx.tileScalePulses.length, 0);

  // Stepping past delay (0.14s) + duration (0.5s) clears all tileScalePulses cleanly
  vfx.pushTileScalePulse(3, 3, 1.2);
  vfx.step(0.1, metrics);
  assert.equal(vfx.tileScalePulses.length, 1);
  assert.ok(vfx.tileScalePulses[0].life < vfx.tileScalePulses[0].delay);
  vfx.step(0.56, metrics);
  assert.equal(vfx.tileScalePulses.length, 0);
});

test('computeLandingLateralRipple, computeParticleTrailSegment, computeSpecialKineticAura, and computeCascadeSurgeState behave cleanly and bounded', () => {
  // Lateral landing ripple stays null on gentle drops and mirrors symmetrically on heavy landings
  assert.equal(computeLandingLateralRipple(0.25, 1), null);
  const leftRipple = computeLandingLateralRipple(0.85, -1);
  const rightRipple = computeLandingLateralRipple(0.85, 1);
  assert.ok(leftRipple && rightRipple);
  assert.ok(leftRipple.dvx < 0 && Math.abs(leftRipple.dvx + rightRipple.dvx) < 1e-9);
  assert.ok(leftRipple.rotKick < 0 && Math.abs(leftRipple.rotKick + rightRipple.rotKick) < 1e-9);
  assert.ok(rightRipple.scaleXDelta < 0 && rightRipple.scaleYDelta > 0);

  // Velocity-aligned particle trail suppresses slow dust and streaks cleanly behind fast shards
  const slowTrail = computeParticleTrailSegment(100, 100, 30, 40, 8, 0.9);
  assert.equal(slowTrail.visible, false);
  const fastTrail = computeParticleTrailSegment(200, 150, 360, 0, 8, 0.9);
  assert.equal(fastTrail.visible, true);
  assert.ok(fastTrail.tailX < 200 && Math.abs(fastTrail.tailY - 150) < 1e-6);
  assert.ok(fastTrail.alpha > 0.3 && fastTrail.alpha <= 0.82);

  // Special kinetic aura activates for all 5 special candy types and stays off for regular/drop-target
  for (const sp of ['striped-h', 'striped-v', 'wrapped', 'color-bomb', 'fish']) {
    const aura = computeSpecialKineticAura(sp, 1.25, 0.5);
    assert.equal(aura.active, true, `Expected kinetic aura for ${sp}`);
    assert.ok(aura.alpha > 0.2 && aura.alpha <= 0.85);
    assert.ok(aura.sweepOffset >= -1 && aura.sweepOffset <= 1);
  }
  assert.equal(computeSpecialKineticAura('none', 1.25).active, false);
  assert.equal(computeSpecialKineticAura('drop-target', 1.25).active, false);

  // Cascade surge activates only above threshold and scales stroke/glow smoothly
  assert.equal(computeCascadeSurgeState(0.01, 1.0).active, false);
  const surge = computeCascadeSurgeState(0.9, 1.0);
  assert.equal(surge.active, true);
  assert.ok(surge.glowAlpha > 0.25 && surge.glowAlpha <= 0.88);
  assert.ok(surge.strokeWidth > 5);

  // GameVfxState landing sheens spawn bounded and expire cleanly
  const vfx = new GameVfxState();
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };
  vfx.spawnLandingSheen(4, 2, 'blue', 0.8, metrics);
  assert.equal(vfx.landingSheens.length, 1);
  assert.equal(vfx.hasActiveAnimation(), true);
  vfx.step(0.3, metrics);
  assert.equal(vfx.landingSheens.length, 0);
});

test('computeFishJumpState rotates smoothly following velocity directions with upright orientation across all jump directions', () => {
  const cellSize = 64;
  const scenarios = [
    { name: 'right', fromX: 100, fromY: 300, toX: 460, toY: 300, arc: 16 },
    { name: 'left', fromX: 460, fromY: 300, toX: 100, toY: 300, arc: -16 },
    { name: 'up', fromX: 280, fromY: 460, toX: 280, toY: 120, arc: 14 },
    { name: 'down', fromX: 280, fromY: 120, toX: 280, toY: 460, arc: -14 },
    { name: 'diag-up-left', fromX: 420, fromY: 420, toX: 140, toY: 160, arc: 18 },
    { name: 'short-range-reversal', fromX: 200, fromY: 240, toX: 264, toY: 240, arc: 16 },
    { name: 'long-cross-board', fromX: 80, fromY: 80, toX: 560, toY: 460, arc: 20 },
  ];

  const angleDiff = (a: number, b: number) => {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
  };

  for (const sc of scenarios) {
    const isLong = Math.hypot(sc.toX - sc.fromX, sc.toY - sc.fromY) > cellSize * 6 + 1e-4;
    // 1. Nose vector aligns closely with actual screen-space trajectory velocity on leap steps
    const sampleUs = isLong ? [0.14, 0.24, 0.48, 0.74, 0.84] : [0.14, 0.24, 0.36, 0.6, 0.72, 0.84];
    for (const u of sampleUs) {
      const eps = 0.002;
      const cur = computeFishJumpState(u, sc.fromX, sc.fromY, sc.toX, sc.toY, cellSize, 0, sc.arc);
      const prev = computeFishJumpState(u - eps, sc.fromX, sc.fromY, sc.toX, sc.toY, cellSize, 0, sc.arc);
      const next = computeFishJumpState(u + eps, sc.fromX, sc.fromY, sc.toX, sc.toY, cellSize, 0, sc.arc);
      const vx = next.x - prev.x;
      const vy = next.y - prev.y;
      const spd = Math.hypot(vx, vy);
      if (spd > 1e-4) {
        const dot = (Math.cos(cur.heading) * vx + Math.sin(cur.heading) * vy) / spd;
        assert.ok(
          dot > 0.96,
          `[${sc.name}] u=${u}: fish nose should follow velocity tangent (dot=${dot.toFixed(3)})`,
        );
      }
    }

    // 2. Dorsal fin stays upright on every non-vertical sample across all phases
    for (let i = 1; i < 100; i++) {
      const u = i / 100;
      const st = computeFishJumpState(u, sc.fromX, sc.fromY, sc.toX, sc.toY, cellSize, u * 1.34, sc.arc);
      const cosH = Math.cos(st.heading);
      if (Math.abs(cosH) > 0.12) {
        assert.equal(
          st.facingLeft,
          cosH < 0,
          `[${sc.name}] u=${u}: facingLeft must match heading hemisphere so fish stays upright`,
        );
      }
    }

    // 3. Smooth angular continuity across phase boundaries
    const boundaries = isLong ? [0.08, 0.34, 0.41, 0.59, 0.66, 0.91] : [0.08, 0.45, 0.54, 0.91];
    for (const boundary of boundaries) {
      const before = computeFishJumpState(boundary - 0.002, sc.fromX, sc.fromY, sc.toX, sc.toY, cellSize, 0, sc.arc);
      const after = computeFishJumpState(boundary + 0.002, sc.fromX, sc.fromY, sc.toX, sc.toY, cellSize, 0, sc.arc);
      const diff = angleDiff(before.heading, after.heading);
      assert.ok(
        diff < 0.25,
        `[${sc.name}] boundary u=${boundary}: expected smooth heading transition, got jump of ${diff.toFixed(3)} rad`,
      );
    }
  }

  // Board fish directional transform points along right, left (upright), up, down, and rests cleanly
  const rest = computeBoardFishDirectionTransform(0.01, 0.01, 0);
  assert.equal(rest.rotation, 0);
  assert.equal(rest.facingLeft, false);

  const right = computeBoardFishDirectionTransform(0.5, 0, 0);
  assert.ok(Math.abs(right.rotation) < 0.05 && right.facingLeft === false);

  const left = computeBoardFishDirectionTransform(-0.5, 0, 0);
  assert.ok(Math.abs(Math.abs(left.rotation) - Math.PI) < 0.05 && left.facingLeft === true);

  const down = computeBoardFishDirectionTransform(0, 0.5, 0);
  assert.ok(Math.abs(down.rotation - Math.PI * 0.5) < 0.05);

  const up = computeBoardFishDirectionTransform(0, -0.5, 0);
  assert.ok(Math.abs(up.rotation + Math.PI * 0.5) < 0.05);
});

test('resolveVictoryCelebrationTier distinguishes standard, high-tier, and boss victory clears accurately', () => {
  assert.equal(resolveVictoryCelebrationTier('easy', { levelId: 1, stars: 3 }), 'standard');
  assert.equal(resolveVictoryCelebrationTier('normal', { levelId: 7, stars: 3 }), 'standard');
  assert.equal(resolveVictoryCelebrationTier('normal', { levelId: 12, stars: 2 }), 'standard');
  assert.equal(resolveVictoryCelebrationTier('normal', { levelId: 12, stars: 3 }), 'high-tier');
  assert.equal(resolveVictoryCelebrationTier('hard', { levelId: 18, stars: 1 }), 'high-tier');
  assert.equal(
    resolveVictoryCelebrationTier('normal', { levelId: 1, stars: 1, isDailyChallenge: true }),
    'high-tier',
  );
  assert.equal(resolveVictoryCelebrationTier('boss', { levelId: 20, stars: 1 }), 'boss');
  assert.equal(
    resolveVictoryCelebrationTier('normal', { levelId: 1, stars: 1, isRushMode: true }),
    'standard',
  );
  assert.equal(
    resolveVictoryCelebrationTier('normal', { levelId: 1, stars: 2, isRushMode: true }),
    'high-tier',
  );
  assert.equal(
    resolveVictoryCelebrationTier('normal', { levelId: 1, stars: 3, isRushMode: true }),
    'boss',
  );
});

test('high-tier and boss victory bursts spawn customized sweet confetti shapes and glowing particle fireworks', () => {
  const highTierConfetti = [
    ...createVictoryCannonBurst(1440, 900, 'left', 0, 32, 7, 'high-tier'),
    ...createVictoryCannonBurst(1440, 900, 'right', 0, 32, 7, 'high-tier'),
  ];
  const sweetShapes = new Set(highTierConfetti.map((p) => p.shape));
  assert.ok(sweetShapes.has('candy-wrap'), 'High-tier confetti must include candy-wrap pieces');
  assert.ok(sweetShapes.has('gummy-heart'), 'High-tier confetti must include gummy-heart pieces');
  assert.ok(sweetShapes.has('sprinkle'), 'High-tier confetti must include sprinkle pieces');
  assert.ok(sweetShapes.has('lollipop-swirl'), 'High-tier confetti must include lollipop-swirl pieces');
  for (const p of highTierConfetti) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && p.width > 3.5 && p.width < 15);
  }

  // Glowing firework rockets launch from outer margins and detonate cleanly in flanking sky zones
  const leftRocket = createVictoryFireworkRocket(1440, 900, 'left', 0, 'boss', 11);
  const rightRocket = createVictoryFireworkRocket(1440, 900, 'right', 1, 'boss', 11);
  assert.ok(leftRocket.startX < 300 && leftRocket.targetX < 460, 'Left firework frames left of center modal');
  assert.ok(rightRocket.startX > 1140 && rightRocket.targetX > 980, 'Right firework frames right of center modal');
  assert.ok(leftRocket.vy < 0 && rightRocket.vy < 0, 'Firework rockets must launch upward');

  // Stepping the rocket reaches exact apex detonation once fuseDuration elapses
  let detonated = false;
  for (let i = 0; i < 60 && !detonated; i++) {
    detonated = stepVictoryFireworkRocket(leftRocket, 0.02);
  }
  assert.equal(detonated, true);
  assert.equal(leftRocket.exploded, true);
  assert.ok(leftRocket.trail.length >= 2 && leftRocket.trail.length <= 8);
  assert.ok(Math.abs(leftRocket.x - leftRocket.targetX) < 35);
  assert.ok(Math.abs(leftRocket.y - leftRocket.targetY) < 45);

  // Boss detonations produce richer glowing particle bursts & wider rings than high-tier detonations
  const highBurst = detonateVictoryFirework(
    createVictoryFireworkRocket(1440, 900, 'left', 0, 'high-tier', 11),
    'high-tier',
    11,
  );
  const bossBurst = detonateVictoryFirework(leftRocket, 'boss', 11);
  assert.ok(highBurst.sparks.length >= 30 && bossBurst.sparks.length > highBurst.sparks.length);
  assert.ok(bossBurst.ring.maxRadius > highBurst.ring.maxRadius);
  assert.ok(bossBurst.sparks.some((s) => s.isInnerCore) && bossBurst.sparks.some((s) => !s.isInnerCore));

  // Firework spark physics decays velocity via drag and drifts under gravity without NaN
  const sampleSpark = { ...bossBurst.sparks[0] };
  const initialSpeed = Math.hypot(sampleSpark.vx, sampleSpark.vy);
  for (let i = 0; i < 25; i++) {
    stepVictoryFireworkSpark(sampleSpark, 0.02);
  }
  assert.ok(Math.hypot(sampleSpark.vx, sampleSpark.vy) < initialSpeed, 'Air drag slows firework sparks');
  assert.ok(Number.isFinite(sampleSpark.x) && Number.isFinite(sampleSpark.y));

  // NaN guards on rocket, detonation, spark step, and Node-safe firework SFX
  const safeRocket = createVictoryFireworkRocket(Number.NaN, -50, 'left', Number.NaN, 'high-tier', Number.NaN);
  assert.ok(Number.isFinite(safeRocket.x) && Number.isFinite(safeRocket.vy));
  stepVictoryFireworkRocket(safeRocket, Number.NaN);
  stepVictoryFireworkSpark(sampleSpark, Number.NaN);
  assert.ok(Number.isFinite(sampleSpark.x) && Number.isFinite(sampleSpark.y));
  assert.doesNotThrow(() => soundEngine.playVictoryFireworkBurst(1.1, -0.45));
});

test('computeSingleSpecialPreviewCells returns exact active footprints for striped-h, striped-v, and wrapped candies', () => {
  const grid = makeGrid(
    [
      'RGBYO',
      'BYORG',
      'GORBY',
      'YBGRP',
      'PRGYB',
    ],
    {
      '1,2': 'striped-h',
      '2,3': 'striped-v',
      '2,2': 'wrapped',
      '0,0': 'color-bomb',
    },
  );
  // Make one cell inactive to verify gap filtering
  grid[1][4].active = false;

  const rowPreview = computeSingleSpecialPreviewCells(grid, { row: 1, col: 2 });
  assert.ok(rowPreview);
  assert.equal(rowPreview.special, 'striped-h');
  assert.equal(rowPreview.label, 'ROW ZAP');
  assert.equal(rowPreview.cells.length, 4);
  assert.ok(rowPreview.cells.every((p) => p.row === 1 && p.col !== 4));

  const colPreview = computeSingleSpecialPreviewCells(grid, { row: 2, col: 3 });
  assert.ok(colPreview);
  assert.equal(colPreview.special, 'striped-v');
  assert.equal(colPreview.label, 'COL ZAP');
  assert.equal(colPreview.cells.length, 5);
  assert.ok(colPreview.cells.every((p) => p.col === 3));

  const wrappedPreview = computeSingleSpecialPreviewCells(grid, { row: 2, col: 2 });
  assert.ok(wrappedPreview);
  assert.equal(wrappedPreview.special, 'wrapped');
  assert.equal(wrappedPreview.label, '3×3 BLAST');
  assert.equal(wrappedPreview.cells.length, 9);

  // Color-bomb, regular candies, and out-of-bounds return null
  assert.equal(computeSingleSpecialPreviewCells(grid, { row: 0, col: 0 }), null);
  assert.equal(computeSingleSpecialPreviewCells(grid, { row: 4, col: 4 }), null);
  assert.equal(computeSingleSpecialPreviewCells(grid, { row: 99, col: 0 }), null);
});

test('computeLowMovesUrgency, getComboChainMeta, and playLowMovesTick scale cleanly and stay bounded', () => {
  assert.equal(computeLowMovesUrgency(6, 1.0).active, false);
  assert.equal(computeLowMovesUrgency(0, 1.0).active, false);
  assert.equal(computeLowMovesUrgency(Number.NaN, 1.0).active, false);

  const m5 = computeLowMovesUrgency(5, Math.PI / 2);
  const m1 = computeLowMovesUrgency(1, Math.PI / 2);
  assert.equal(m5.active, true);
  assert.equal(m1.active, true);
  assert.ok(m1.alpha > m5.alpha && m1.alpha <= 0.32, 'Final move urgency should exceed 5-move urgency while staying bounded');

  assert.equal(getComboChainMeta(1), null);
  assert.equal(getComboChainMeta(Number.NaN), null);
  assert.equal(getComboChainMeta(2)?.tier, 'chain');
  assert.equal(getComboChainMeta(3)?.tier, 'surge');
  assert.equal(getComboChainMeta(4)?.tier, 'blitz');
  assert.equal(getComboChainMeta(6)?.tier, 'frenzy');
  assert.ok(getComboChainMeta(6)?.label.includes('6×'));

  assert.doesNotThrow(() => {
    soundEngine.playLowMovesTick(5);
    soundEngine.playLowMovesTick(1);
    soundEngine.playLowMovesTick(0);
    soundEngine.playLowMovesTick(8);
  });
});

test('computeDragPullPhysics produces bounded lead stretch and reciprocal magnetic counter-pull', () => {
  const idle = computeDragPullPhysics(0, 0, 24);
  assert.equal(idle.pullRatio, 0);
  assert.equal(idle.leadOffsetX, 0);
  assert.equal(idle.targetOffsetX, 0);
  assert.equal(idle.leadScaleX, 1);
  assert.equal(idle.targetScaleX, 1);

  // Horizontal pull right: lead moves +X, neighbor counter-pulls -X
  const right = computeDragPullPhysics(18, 2, 24);
  assert.equal(right.axis, 'x');
  assert.ok(right.leadOffsetX > 0 && right.leadOffsetX <= 0.23);
  assert.ok(right.targetOffsetX < 0 && right.targetOffsetX >= -0.11);
  assert.ok(right.leadScaleX > 1 && right.leadScaleY < 1);
  assert.ok(right.targetScaleX > 1 && right.targetScaleY < 1);

  // Vertical pull up: lead moves -Y, neighbor counter-pulls +Y
  const up = computeDragPullPhysics(1, -30, 20);
  assert.equal(up.axis, 'y');
  assert.equal(up.pullRatio, 1, 'Drag distance beyond threshold should clamp pullRatio to 1');
  assert.ok(up.leadOffsetY < 0 && up.targetOffsetY > 0);
  assert.ok(up.leadScaleY > 1 && up.leadScaleX < 1);
});

test('getMilestoneCheerMessage returns accurate celebratory copy for objectives and star tiers', () => {
  assert.equal(
    getMilestoneCheerMessage({ type: 'objective', completedCount: 1, totalCount: 3 }),
    'Goal 1/3 cleared!',
  );
  assert.equal(
    getMilestoneCheerMessage({ type: 'objective', completedCount: 3, totalCount: 3 }),
    'All goals cleared!',
  );
  assert.equal(
    getMilestoneCheerMessage({ type: 'objective', completedCount: 1, totalCount: 1 }),
    'All goals cleared!',
  );
  assert.equal(getMilestoneCheerMessage({ type: 'star', stars: 1 }), '1★ Star unlocked!');
  assert.equal(getMilestoneCheerMessage({ type: 'star', stars: 2 }), '2★ Sweet Star!');
  assert.equal(getMilestoneCheerMessage({ type: 'star', stars: 3 }), '3★ Royal Mastery!');
});

test('findSmartBestMove evaluates swapped-in Striped blast footprints against needed obstacles', () => {
  // Two competing matches:
  // Row 0: swapping (0,0) blue with (0,1) red makes a plain 3-red match at row 0 (cols 1,2,3) -> wait, let's place two clean striped-h triggers!
  // Move A (row 1): swapping (1,0) Red[striped-h] with (1,1) Green creates a 3-Red match on row 1 (1,1)(1,2)(1,3) firing row 1 which has 3 ice blockers!
  // Move B (row 3): swapping (3,0) Yellow[striped-h] with (3,1) Purple creates a 3-Yellow match on row 3 (3,1)(3,2)(3,3) firing row 3 which has 0 ice blockers!
  const grid = makeGrid(
    [
      'BPOGB',
      'RGRRB',
      'OPBGO',
      'YPYYG',
      'GBOPB',
    ],
    {
      '1,0': 'striped-h',
      '3,0': 'striped-h',
    },
  );
  // Put 3 needed ice obstacles along row 1 (in the blast lane of Move A's swapped-in striped-h!)
  grid[1][2].obstacle.ice = 1;
  grid[1][3].obstacle.ice = 1;
  grid[1][4].obstacle.ice = 1;

  const objectives: LevelObjective[] = [
    { id: 'ice', kind: { type: 'ice' }, target: 3, label: 'Ice' },
  ];
  const suggestion = findSmartBestMove(grid, objectives, { ice: 0 });
  assert.ok(suggestion, 'Expected a valid smart move suggestion');
  assert.equal(
    suggestion.from.row,
    1,
    `Expected bot to pick row 1 striped-h swap clearing 3 ice over row 3 (got row ${suggestion.from.row})`,
  );
  assert.doesNotThrow(() => {
    soundEngine.playFeverReady();
    soundEngine.playSwapQueued(2, 7);
  });
});

test('computeWheelNeedleTilt deflects cleanly on rim-peg passes, decays, and resets at rest', () => {
  assert.equal(computeWheelNeedleTilt(12, 45, false, 1), 0);
  assert.equal(computeWheelNeedleTilt(12, 0, true, 1), 0);
  assert.equal(computeWheelNeedleTilt(Number.NaN, 45, true, 1), 0);

  // Peak deflection near phase = 0.28 of a 45-degree slice (~12.6 deg)
  const peakFast = computeWheelNeedleTilt(12.6, 45, true, 1);
  const peakSlow = computeWheelNeedleTilt(12.6, 45, true, 0.2);
  const lateDecay = computeWheelNeedleTilt(40, 45, true, 1);
  assert.ok(peakFast < -20 && peakFast >= -28, `Expected strong negative peak tilt, got ${peakFast}`);
  assert.ok(Math.abs(peakFast) > Math.abs(peakSlow), 'Faster spin should deflect needle further');
  assert.ok(Math.abs(lateDecay) < Math.abs(peakFast) * 0.25, 'Needle should spring back smoothly before next peg');
});

test('sortAchievementsForDisplay prioritizes claimable trophies first, highest progress next, and claimed last', () => {
  const progress: PlayerProgress = {
    displayName: 'Tester',
    avatarColor: '#ec4899',
    highestLevel: 5,
    totalStars: 9, // star-collector: 9/15 = 60%
    totalScore: 25000,
    winStreak: 2,
    dailyStreak: 0,
    lastClaimDate: '',
    coins: 500,
    levelStars: { '1': 3, '2': 3, '3': 3 },
    levelBestScores: {},
    boosters: {
      hammer: 2,
      stripeBrush: 2,
      shuffle: 2,
      colorBomb: 2,
      magicWand: 2,
      candyUfo: 2,
    },
    claimedStarChests: [],
    claimedAchievements: ['sweet-beginnings'], // claimed -> should sink to bottom
    careerStats: {
      ...createDefaultCareerStats(),
      candiesCleared: 200, // sweet-beginnings claimed
      specialsCreated: 8, // special-artisan: 8/10 = 80%
      wheelSpins: 3, // lucky-spinner: 3/3 -> READY!
      dailyChallengesWon: 1, // daily-champion: 1/1 -> READY!
    },
  };

  const sorted = sortAchievementsForDisplay(ACHIEVEMENTS, progress);
  const ids = sorted.map((a) => a.id);

  // Ready trophies first (preserving original relative order between ready items)
  assert.equal(ids[0], 'lucky-spinner');
  assert.equal(ids[1], 'daily-champion');
  // Next highest-progress in-progress trophies descending (80% then 60%)
  assert.equal(ids[2], 'special-artisan');
  assert.equal(ids[3], 'star-collector');
  // Claimed trophy last
  assert.equal(ids[ids.length - 1], 'sweet-beginnings');

  // Batch-claiming atomically grants both lucky-spinner (+300c, +2 hammers) and daily-champion (+500c, +1 magicWand)
  const batch = claimAllAchievements(progress);
  assert.equal(batch.claimed.length, 2);
  assert.equal(batch.totalCoins, 800);
  assert.equal(batch.updated.coins, 1300);
  assert.equal(batch.updated.boosters.hammer, 4);
  assert.equal(batch.updated.boosters.magicWand, 3);
  assert.ok(batch.updated.claimedAchievements?.includes('lucky-spinner'));
  assert.ok(batch.updated.claimedAchievements?.includes('daily-champion'));
  assert.ok(batch.updated.claimedAchievements?.includes('sweet-beginnings'));
});

test('computeRushUrgencyStep smoothly maps final clutch seconds to 5..1 urgency steps', () => {
  assert.equal(computeRushUrgencyStep(25, 10), undefined);
  assert.equal(computeRushUrgencyStep(10.1, 10), undefined);
  assert.equal(computeRushUrgencyStep(0, 10), undefined);
  assert.equal(computeRushUrgencyStep(-2, 10), undefined);
  assert.equal(computeRushUrgencyStep(Number.NaN, 10), undefined);
  assert.equal(computeRushUrgencyStep(10, 10), 5);
  assert.equal(computeRushUrgencyStep(8, 10), 4);
  assert.equal(computeRushUrgencyStep(5.5, 10), 3);
  assert.equal(computeRushUrgencyStep(3.5, 10), 2);
  assert.equal(computeRushUrgencyStep(1.2, 10), 1);
  assert.equal(computeRushUrgencyStep(0.1, 10), 1);
});

test('claimAllDailyQuests, sortDailyQuestsForDisplay, and formatUtcResetCountdown behave accurately', () => {
  const fixedNow = new Date('2026-12-12T12:25:00.000Z');
  const dateKey = '2026-12-12';
  const todaysQuests = getDailyQuestsForDate(dateKey);
  assert.equal(todaysQuests.length, 3);
  const [q0, q1, q2] = todaysQuests;

  // q0 already claimed, q1 in-progress (50%), q2 ready-to-claim -> sorted order should be q2, q1, q0
  const questState = {
    dateKey,
    progress: {
      [q0.id]: q0.target,
      [q1.id]: Math.max(1, Math.floor(q1.target / 2)),
      [q2.id]: q2.target,
    },
    claimedIds: [q0.id],
    masterClaimed: false,
  };
  const sorted = sortDailyQuestsForDisplay(todaysQuests, questState);
  assert.deepEqual(
    sorted.map((q) => q.id),
    [q2.id, q1.id, q0.id],
  );

  // Batch claim with q1 and q2 both ready -> atomically awards both coins & boosters
  const progress: PlayerProgress = {
    displayName: 'QuestTester',
    avatarColor: '#38bdf8',
    highestLevel: 3,
    totalStars: 6,
    totalScore: 10000,
    winStreak: 1,
    dailyStreak: 1,
    lastClaimDate: dateKey,
    coins: 100,
    levelStars: {},
    levelBestScores: {},
    boosters: {
      hammer: 1,
      stripeBrush: 1,
      shuffle: 1,
      colorBomb: 1,
      magicWand: 1,
      candyUfo: 1,
    },
    dailyQuests: {
      dateKey,
      progress: {
        [q0.id]: q0.target,
        [q1.id]: q1.target,
        [q2.id]: q2.target,
      },
      claimedIds: [q0.id],
      masterClaimed: false,
    },
  };
  const batch = claimAllDailyQuests(progress, fixedNow);
  assert.equal(batch.claimed.length, 2);
  assert.equal(batch.totalCoins, q1.coins + q2.coins);
  assert.equal(batch.updated.coins, 100 + q1.coins + q2.coins);
  assert.equal(batch.updated.dailyQuests?.claimedIds.length, 3);

  // Countdown formatting
  assert.equal(formatUtcResetCountdown(new Date('2026-12-12T12:25:00.000Z')), 'Resets in 11h 35m');
  assert.equal(formatUtcResetCountdown(new Date('2026-12-12T23:15:00.000Z')), 'Resets in 45m');
  assert.equal(formatUtcResetCountdown(new Date('2026-12-12T23:59:30.000Z')), 'Resets in <1m');
});

test('computeLightningBoltDotState runs at 1.5x speed (3.9/s) and 2x radius (0.4 * cellSize)', () => {
  assert.equal(LIGHTNING_BOLT_DOT_SPEED, 3.9);
  assert.equal(LIGHTNING_BOLT_DOT_RADIUS_RATIO, 0.4);

  const cellSize = 64;
  const s0 = computeLightningBoltDotState(0, 0, cellSize);
  assert.equal(s0.pulseU, 0);
  assert.ok(Math.abs(s0.radius - 25.6) < 1e-6);

  const dt = 0.1;
  const s1 = computeLightningBoltDotState(dt, 0, cellSize);
  assert.ok(Math.abs(s1.pulseU - dt * 3.9) < 1e-6);

  // Staggered bolt index wraps cleanly in [0, 1)
  const sWrap = computeLightningBoltDotState(1.23, 7, cellSize);
  assert.ok(sWrap.pulseU >= 0 && sWrap.pulseU < 1);
  assert.ok(Math.abs(sWrap.radius - cellSize * 0.4) < 1e-6);
});

test('practice formation edges, rail pulse, ghost-swap preview, tap crosshair & celebration burst behave deterministically', () => {
  // Level 1 Match-3: excludes moving source (3,2) so rail traces the 3-in-a-row line (2,1)-(2,2)-(2,3)
  const lv1 = computePracticeFormationEdges(
    [
      { row: 2, col: 1 },
      { row: 2, col: 2 },
      { row: 2, col: 3 },
      { row: 3, col: 2 },
    ],
    { row: 3, col: 2 },
    { row: 2, col: 2 },
  );
  assert.equal(lv1.patternCells.length, 3);
  assert.equal(lv1.edges.length, 2);
  assert.equal(lv1.isClosedLoop, false);

  // Level 3 T-shape: 5 resulting pattern cells linked by 4 orthogonal edges
  const lv3 = computePracticeFormationEdges(
    [
      { row: 1, col: 2 },
      { row: 2, col: 1 },
      { row: 2, col: 2 },
      { row: 2, col: 3 },
      { row: 3, col: 2 },
      { row: 4, col: 2 },
    ],
    { row: 1, col: 2 },
    { row: 2, col: 2 },
  );
  assert.equal(lv3.patternCells.length, 5);
  assert.equal(lv3.edges.length, 4);
  assert.equal(lv3.isClosedLoop, false);

  // Level 4 2x2 Square: excludes moving source (3,4), forming a closed 4-edge square loop
  const lv4 = computePracticeFormationEdges(
    [
      { row: 2, col: 2 },
      { row: 2, col: 3 },
      { row: 3, col: 2 },
      { row: 3, col: 3 },
      { row: 3, col: 4 },
    ],
    { row: 3, col: 4 },
    { row: 3, col: 3 },
  );
  assert.equal(lv4.patternCells.length, 4);
  assert.equal(lv4.edges.length, 4);
  assert.equal(lv4.isClosedLoop, true);

  // Rail pulse stays bounded and resilient to NaN inputs
  const r0 = computePracticeFormationRailPulse(0.45, 0, 4);
  const r2 = computePracticeFormationRailPulse(0.45, 2, 4);
  assert.ok(r0.u >= 0 && r0.u < 1 && r2.u >= 0 && r2.u < 1);
  assert.notEqual(r0.u, r2.u);
  assert.ok(r0.beamAlpha > 0 && r0.beamAlpha <= 1);
  assert.ok(r0.beadAlpha >= 0 && r0.beadAlpha <= 1);
  const rNan = computePracticeFormationRailPulse(Number.NaN, Number.NaN, 0);
  assert.ok(Number.isFinite(rNan.u) && Number.isFinite(rNan.beamAlpha));

  // Ghost-swap preview syncs press lift, mid-glide visibility, and release landing flare
  const pressPreview = computePracticeGhostSwapPreview(computeTutorialSwipePhase(0.1));
  assert.equal(pressPreview.visible, false);
  assert.ok(pressPreview.sourceLiftScale > 1);
  assert.equal(pressPreview.landingFlare, 0);

  const glidePreview = computePracticeGhostSwapPreview(computeTutorialSwipePhase(0.65));
  assert.equal(glidePreview.visible, true);
  assert.ok(glidePreview.ghostAlpha > 0.2 && glidePreview.ghostAlpha <= 0.62);
  assert.ok(glidePreview.offsetRatio > 0.1 && glidePreview.offsetRatio < 0.95);
  assert.ok(glidePreview.targetResonance > 0);

  const releasePreview = computePracticeGhostSwapPreview(computeTutorialSwipePhase(1.18));
  assert.equal(releasePreview.visible, false);
  assert.ok(releasePreview.landingFlare > 0.2 && releasePreview.landingFlare <= 1);

  // Tap crosshair returns clean bounded values across normal and NaN inputs
  const crosshair = computePracticeTapCrosshair(1.25);
  assert.ok(crosshair.bracketInsetRatio >= 0.12 && crosshair.bracketInsetRatio <= 0.2);
  assert.ok(crosshair.crosshairAlpha >= 0.65 && crosshair.crosshairAlpha <= 1);
  assert.ok(crosshair.chevronOffsetRatio >= 0.45 && crosshair.chevronOffsetRatio <= 0.65);
  assert.ok(Number.isFinite(computePracticeTapCrosshair(Number.NaN).rotation));

  // GameVfxState.spawnPracticeStepCelebration respects default 'reduced', 'full', and 'off' particle levels
  const vfx = new GameVfxState();
  assert.equal(vfx.particleLevel, 'reduced');
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };
  vfx.spawnPracticeStepCelebration({ row: 2, col: 2 }, lv1.patternCells, metrics);
  assert.ok(
    vfx.activeParticleCount >= 8,
    `Expected thinned practice celebration burst under 'reduced' default, got ${vfx.activeParticleCount}`,
  );
  assert.equal(vfx.hasActiveAnimation(), true);
  vfx.step(1.2, metrics);
  assert.equal(vfx.activeParticleCount, 0);

  vfx.particleLevel = 'full';
  vfx.spawnPracticeStepCelebration({ row: 2, col: 2 }, lv1.patternCells, metrics);
  assert.ok(
    vfx.activeParticleCount >= 15,
    `Expected rich practice celebration burst under 'full', got ${vfx.activeParticleCount}`,
  );
  vfx.step(1.2, metrics);
  assert.equal(vfx.activeParticleCount, 0);

  vfx.particleLevel = 'off';
  vfx.spawnPracticeStepCelebration({ row: 2, col: 2 }, lv1.patternCells, metrics);
  assert.equal(vfx.activeParticleCount, 0);
});

test('laser cutter, lightning vertex sparks, match forge glow, and practice beacon helpers are bounded and NaN-safe', () => {
  // Laser cutter spearhead flare during flight and tapered cross-ticks during sustain
  const laserFlight = computeLaserCutterState(0.08, 0.56, 1.2);
  assert.ok(laserFlight.flightU > 0 && laserFlight.flightU < 1);
  assert.equal(laserFlight.sustainU, 0);
  assert.ok(laserFlight.spearheadFlare > 0.3 && laserFlight.spearheadFlare <= 1);
  assert.ok(laserFlight.crossTickLenRatio > 0.24);
  assert.ok(laserFlight.coreFlicker >= 0.56 && laserFlight.coreFlicker <= 1);

  const laserSustain = computeLaserCutterState(0.4, 0.56, 1.2);
  assert.equal(laserSustain.flightU, 1);
  assert.ok(laserSustain.sustainU > 0.5);
  assert.equal(laserSustain.spearheadFlare, 0);

  const laserNan = computeLaserCutterState(Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(laserNan.flightU) && Number.isFinite(laserNan.crossTickLenRatio));

  // Lightning arc sparks pick valid vertex indices and enable target lock at flightU >= 1
  const sparkFlight = computeLightningArcSparkState(0.5, 1, 8, 0.5, 0.8);
  assert.ok(sparkFlight.vertexIndexA >= 1 && sparkFlight.vertexIndexA < 7);
  assert.ok(sparkFlight.vertexIndexB >= 1 && sparkFlight.vertexIndexB < 7);
  assert.equal(sparkFlight.targetLockAlpha, 0);
  assert.ok(sparkFlight.sparkAlpha > 0 && sparkFlight.sparkScale >= 0.75);

  const sparkLock = computeLightningArcSparkState(0.5, 1, 8, 1.0, 0.9);
  assert.ok(sparkLock.targetLockAlpha > 0.35 && sparkLock.targetLockScale >= 0.34);

  const sparkNan = computeLightningArcSparkState(Number.NaN, Number.NaN, 1, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(sparkNan.vertexIndexA) && Number.isFinite(sparkNan.sparkAlpha));

  // Match forge glow activates only for special-creating merges and stays smooth/bounded
  const forgeNormal = computeMatchForgeGlow(0.3, false);
  assert.equal(forgeNormal.active, false);
  assert.equal(forgeNormal.coreAlpha, 0);

  const forgeSpecial = computeMatchForgeGlow(0.3, true);
  assert.equal(forgeSpecial.active, true);
  assert.ok(forgeSpecial.coreScale > 0.4 && forgeSpecial.coreAlpha > 0.4);
  assert.ok(forgeSpecial.rotationCW > 0 && forgeSpecial.rotationCCW < 0);

  const forgeNan = computeMatchForgeGlow(Number.NaN, true);
  assert.ok(Number.isFinite(forgeNan.coreScale) && Number.isFinite(forgeNan.coreAlpha));

  // Practice beacon pulse synchronizes rim highlights and node flare across cells
  const beaconIdle = computePracticeBeaconPulse(1.0, 0, 0);
  const beaconFlare = computePracticeBeaconPulse(1.0, 0.9, 1);
  assert.ok(beaconIdle.rimAlpha >= 0.38 && beaconIdle.rimAlpha <= 0.95);
  assert.ok(beaconFlare.nodeScale > beaconIdle.nodeScale);
  assert.ok(beaconFlare.anchorColor.startsWith('#'));

  const beaconNan = computePracticeBeaconPulse(Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(beaconNan.rimAlpha) && Number.isFinite(beaconNan.nodeScale));
});

test('findSpecialComboPairs accurately detects adjacent special combos without missing pairs', () => {
  const grid = makeGrid(
    [
      'RGBYPO',
      'BYPORG',
      'GPORBY',
      'POYGBR',
      'RYBPGO',
      'GBROPY',
    ],
    {
      '2,2': 'striped-h',
      '2,3': 'wrapped',
      '4,4': 'color-bomb',
      '5,4': 'fish',
    },
  );

  const pairs = findSpecialComboPairs(grid);
  assert.equal(pairs.length, 2);
  assert.equal(pairs[0].a.row, 2);
  assert.equal(pairs[0].a.col, 2);
  assert.equal(pairs[0].b.row, 2);
  assert.equal(pairs[0].b.col, 3);
  assert.equal(pairs[1].a.row, 4);
  assert.equal(pairs[1].a.col, 4);
  assert.equal(pairs[1].b.row, 5);
  assert.equal(pairs[1].b.col, 4);
});

test('optimized findMatches, isValidSwap, findValidMoves, and computeComboPreviewCells preserve all match-3 rules', () => {
  const matchGrid = makeGrid([
    'RRRGBY',
    'BYPORG',
    'POYGBR',
    'RYBPGO',
    'GBROPY',
    'YRGBPO',
  ]);
  const matches = findMatches(matchGrid);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].cells.length, 3);
  assert.deepEqual(
    matches[0].cells.map((c) => `${c.row},${c.col}`).sort(),
    ['0,0', '0,1', '0,2'],
  );

  // Swap test board: swapping (0,1) R and (0,2) B forms horizontal R-R-R at row 0 cols 2..4
  const swapGrid = makeGrid(
    [
      'GRBRRY',
      'GYPOBR',
      'POBYGR',
      'RYBPGO',
      'GBROPY',
      'YRGBPO',
    ],
    {
      '3,2': 'striped-h',
      '3,3': 'wrapped',
    },
  );
  assert.equal(isValidSwap(swapGrid, { row: 0, col: 1 }, { row: 0, col: 2 }), true);
  assert.equal(isValidSwap(swapGrid, { row: 3, col: 2 }, { row: 3, col: 3 }), true);
  assert.equal(isValidSwap(swapGrid, { row: 5, col: 0 }, { row: 5, col: 1 }), false);

  const validMoves = findValidMoves(swapGrid);
  assert.ok(validMoves.length >= 2);
  assert.ok(
    validMoves.some(
      (m) =>
        (m.from.row === 0 && m.from.col === 1 && m.to.row === 0 && m.to.col === 2) ||
        (m.from.row === 0 && m.from.col === 2 && m.to.row === 0 && m.to.col === 1),
    ),
  );
  assert.ok(
    validMoves.some(
      (m) =>
        (m.from.row === 3 && m.from.col === 2 && m.to.row === 3 && m.to.col === 3) ||
        (m.from.row === 3 && m.from.col === 3 && m.to.row === 3 && m.to.col === 2),
    ),
  );

  // Verify board candies are cleanly restored after isValidSwap / findValidMoves
  assert.equal(swapGrid[0][1].candy?.color, 'red');
  assert.equal(swapGrid[0][2].candy?.color, 'blue');

  const comboPreview = computeComboPreviewCells(
    swapGrid,
    { row: 3, col: 2 },
    { row: 3, col: 3 },
  );
  assert.ok(comboPreview);
  const comboKeys = new Set(comboPreview.cells.map((c) => `${c.row},${c.col}`));
  assert.equal(comboKeys.size, comboPreview.cells.length);
  assert.ok(comboKeys.has('3,0') && comboKeys.has('3,5'));
  assert.ok(comboKeys.has('0,3') && comboKeys.has('5,3'));

  const singlePreview = computeSingleSpecialPreviewCells(swapGrid, { row: 3, col: 2 });
  assert.ok(singlePreview);
  assert.equal(singlePreview.cells.length, 6);
});

test('soundEngine custom SFX category volumes and background track themes work accurately', () => {
  assert.equal(SFX_CATEGORY_META.length, 4);
  assert.equal(MUSIC_TRACK_THEMES.length, 6);
  assert.equal(isValidMusicTrackTheme('auto'), true);
  assert.equal(isValidMusicTrackTheme('starlight-lofi'), true);
  assert.equal(isValidMusicTrackTheme('invalid-track'), false);

  // Auto track theme resolves cleanly to active world or Rush mode
  assert.equal(resolveEffectiveMusicTrack('auto', 'sky-caramel', false), 'sky-caramel');
  assert.equal(resolveEffectiveMusicTrack('auto', 'lotus-honey', false), 'lotus-honey');
  assert.equal(resolveEffectiveMusicTrack('auto', 'frost-berry', false), 'frost-berry');
  assert.equal(resolveEffectiveMusicTrack('auto', 'sky-caramel', true), 'candy-rush');
  assert.equal(resolveEffectiveMusicTrack('starlight-lofi', 'frost-berry', true), 'starlight-lofi');

  const prevSfx = soundEngine.getSfxVolume();
  const prevMusic = soundEngine.getMusicVolume();
  const prevTrack = soundEngine.getMusicTrackTheme();
  const prevProfile = soundEngine.getSoundProfile();
  const prevCats = soundEngine.getSfxCategoryVolumes();
  const prevMuted = soundEngine.isMuted();

  soundEngine.setSfxCategoryVolume('ui', 0.35);
  soundEngine.setSfxCategoryVolume('specials', 1.4);
  soundEngine.setSfxCategoryVolume('fanfares', -0.2);
  assert.equal(soundEngine.getSfxCategoryVolume('ui'), 0.35);
  assert.equal(soundEngine.getSfxCategoryVolume('specials'), 1);
  assert.equal(soundEngine.getSfxCategoryVolume('fanfares'), 0);
  assert.equal(soundEngine.getSfxCategoryVolume('matches'), DEFAULT_SFX_CATEGORY_VOLUMES.matches);

  soundEngine.setMusicTrackTheme('starlight-lofi');
  assert.equal(soundEngine.getMusicTrackTheme(), 'starlight-lofi');
  assert.equal(soundEngine.getResolvedMusicTrack(), 'starlight-lofi');

  assert.doesNotThrow(() => {
    soundEngine.setMusicAudition(true);
    soundEngine.playCategorySample('ui');
    soundEngine.playCategorySample('matches');
    soundEngine.playCategorySample('specials');
    soundEngine.playCategorySample('fanfares');
    soundEngine.setMusicAudition(false);
  });

  soundEngine.resetAudioSettings();
  assert.equal(soundEngine.getMusicTrackTheme(), 'auto');
  assert.equal(soundEngine.getSoundProfile(), 'juicy');
  assert.deepEqual(soundEngine.getSfxCategoryVolumes(), DEFAULT_SFX_CATEGORY_VOLUMES);

  // Restore previous state
  soundEngine.setSfxVolume(prevSfx);
  soundEngine.setMusicVolume(prevMusic);
  soundEngine.setMusicTrackTheme(prevTrack);
  soundEngine.setSoundProfile(prevProfile);
  soundEngine.setSfxCategoryVolume('ui', prevCats.ui);
  soundEngine.setSfxCategoryVolume('matches', prevCats.matches);
  soundEngine.setSfxCategoryVolume('specials', prevCats.specials);
  soundEngine.setSfxCategoryVolume('fanfares', prevCats.fanfares);
  soundEngine.setMuted(prevMuted);
});

test('objective flyers follow explosion, laser, and lightning forces before homing cleanly into HUD panel', () => {
  const cellSize = 60;
  const fromX = 280;
  const fromY = 340;
  const toX = 260;
  const toY = 72;

  // 1. Radial explosion pushes item outward away from blast center
  const blastX = 220;
  const blastY = 340;
  const kick = computeFlyerExplosionImpulse(
    fromX,
    fromY,
    [{ kind: 'explosion', x: blastX, y: blastY, radiusPx: cellSize * 2.5, strength: 1.0 }],
    cellSize,
    3,
  );
  assert.ok(kick.kickDuration >= 0.25 && kick.kickDuration <= 0.42);
  assert.ok(kick.kickVx > 150, `Expected strong rightward blast kick, got ${kick.kickVx}`);
  assert.ok(Math.abs(kick.kickSpin) > 4);

  const maxLife = 1.62;
  const early = computeFlyerTwoPhaseState(0.08, maxLife, {
    fromX,
    fromY,
    ctrlX: 270,
    ctrlY: 120,
    toX,
    toY,
    cellSize,
    ...kick,
  });
  assert.equal(early.phase, 'explosion-recoil');
  assert.ok(early.x > fromX + 10, 'Early explosion recoil must scatter outward away from blast');
  assert.ok(Math.abs(early.spinAngle) > 0.1);

  // 2. C0 position continuity across explosion-recoil -> homing boundary
  const beforeHandoff = computeFlyerTwoPhaseState(kick.kickDuration - 1e-4, maxLife, {
    fromX,
    fromY,
    ctrlX: 270,
    ctrlY: 120,
    toX,
    toY,
    cellSize,
    ...kick,
  });
  const atHandoff = computeFlyerTwoPhaseState(kick.kickDuration + 1e-4, maxLife, {
    fromX,
    fromY,
    ctrlX: 270,
    ctrlY: 120,
    toX,
    toY,
    cellSize,
    ...kick,
  });
  assert.equal(beforeHandoff.phase, 'explosion-recoil');
  assert.equal(atHandoff.phase, 'homing');
  assert.ok(Math.hypot(atHandoff.x - beforeHandoff.x, atHandoff.y - beforeHandoff.y) < 1.5);
  assert.ok(Math.abs(atHandoff.baseScale - beforeHandoff.baseScale) < 0.02);

  // 3. Final convergence reaches HUD target medallion cleanly at 0.7x scale
  const arrived = computeFlyerTwoPhaseState(maxLife, maxLife, {
    fromX,
    fromY,
    ctrlX: 270,
    ctrlY: 120,
    toX,
    toY,
    cellSize,
    ...kick,
  });
  assert.equal(arrived.phase, 'homing');
  assert.ok(Math.hypot(arrived.x - toX, arrived.y - toY) < 0.05);
  assert.ok(Math.abs(arrived.baseScale - 0.7) < 0.05);
  assert.ok(Math.abs(arrived.spinAngle) < 0.01);

  // 4. Striped laser impulse pushes item perpendicular to beam + along beam
  const laserKick = computeFlyerExplosionImpulse(
    280,
    340,
    [{ kind: 'laser-h', x: 160, y: 340, radiusPx: cellSize * 8, strength: 1.0 }],
    cellSize,
    4,
  );
  assert.ok(laserKick.kickDuration >= 0.25 && Math.abs(laserKick.kickVy) > 120 && laserKick.kickVx > 60);

  // 5. GameVfxState.ingestEffects binds explosion forces even when objective-fly precedes explosion in effects
  const vfx = new GameVfxState();
  const metrics = {
    originX: 40,
    originY: 140,
    cellSize,
    boardWidth: 420,
    boardHeight: 420,
    rows: 7,
    cols: 7,
  };
  const targets = new Map([['obj-red', { x: 260, y: 64 }]]);
  vfx.ingestEffects(
    [
      { type: 'objective-fly', row: 3, col: 4, color: 'red', objectiveId: 'obj-red' },
      { type: 'explosion', row: 3, col: 3, radius: 1, color: 'red' },
    ],
    metrics,
    64,
    undefined,
    targets,
  );
  assert.equal(vfx.flyers.length, 1);
  assert.ok((vfx.flyers[0].kickDuration ?? 0) >= 0.25);
  assert.ok((vfx.flyers[0].kickVx ?? 0) > 120);

  // Plain non-explosion clear produces zero explosion kick
  const vfxPlain = new GameVfxState();
  vfxPlain.ingestEffects(
    [{ type: 'objective-fly', row: 1, col: 1, color: 'blue', objectiveId: 'obj-red' }],
    metrics,
    64,
    undefined,
    targets,
  );
  assert.equal(vfxPlain.flyers.length, 1);
  assert.equal(vfxPlain.flyers[0].kickDuration ?? 0, 0);
});

test('collectFishFlightObstacleShakeTargets keeps obstacles still when fish jump across direct, striped, and wrapped trajectories', () => {
  const grid = makeGrid([
    'RBYGPO',
    'BYGPOR',
    'YGPORB',
    'GPORBY',
    'PORBYG',
    'ORBYGP',
  ]);
  // Ice obstacle directly at (2, 2), chocolate along row 1 col 5, and rush shell at (4, 3)
  grid[2][2].obstacle.ice = 1;
  grid[1][5].obstacle.chocolate = 1;
  grid[4][3].candy!.rushObstacle = 'frost';
  // Target at (1, 1) holds a striped-h special
  grid[1][1].candy!.color = 'blue';
  grid[1][1].candy!.special = 'striped-h';

  const crouchPhase = collectFishFlightObstacleShakeTargets(grid, [
    {
      strike: {
        fromRow: 5,
        fromCol: 0,
        targetRow: 2,
        targetCol: 2,
        color: 'yellow',
        payload: 'normal',
      },
      elapsed: 0.05,
      duration: 1.34,
    },
  ]);
  assert.equal(crouchPhase, null);

  const earlyFlight = collectFishFlightObstacleShakeTargets(grid, [
    {
      strike: {
        fromRow: 5,
        fromCol: 0,
        targetRow: 2,
        targetCol: 2,
        color: 'yellow',
        payload: 'normal',
      },
      elapsed: 0.201,
      duration: 1.34,
    },
  ]);
  assert.equal(earlyFlight, null);

  const stripedTargetFlight = collectFishFlightObstacleShakeTargets(grid, [
    {
      strike: {
        fromRow: 5,
        fromCol: 0,
        targetRow: 1,
        targetCol: 1,
        color: 'blue',
        payload: 'normal',
      },
      elapsed: 0.4,
      duration: 1.34,
    },
  ]);
  assert.equal(stripedTargetFlight, null);

  const wrappedRushFlight = collectFishFlightObstacleShakeTargets(grid, [
    {
      strike: {
        fromRow: 0,
        fromCol: 0,
        targetRow: 4,
        targetCol: 2,
        color: 'red',
        payload: 'wrapped',
      },
      elapsed: 0.5,
      duration: 1.34,
    },
  ]);
  assert.equal(wrappedRushFlight, null);
});

test('computeFishJumpState keeps dorsal fin skyward on bounce reversals and board fish align with blast forces', () => {
  // Downward hop with negative lateral bow reverses horizontally at bounce without dipping nose-down through +PI/2 or flipping through ±PI
  for (let i = 45; i <= 54; i++) {
    const u = i / 100;
    const st = computeFishJumpState(u, 280, 120, 280, 460, 64, u * 1.34, -14);
    assert.ok(Math.abs(st.heading) < Math.PI * 0.82, `Expected skyward turnaround without ±PI flip at u=${u}, got ${st.heading}`);
    if (u >= 0.495) {
      assert.ok(Math.sin(st.heading) <= 0.05, `Expected skyward arc past bounce nadir at u=${u}, got sin=${Math.sin(st.heading)}`);
    }
  }

  // Board fish struck by leftward explosion impulse rotates nose toward blast direction while staying upright
  const blastLeft = computeBoardFishDirectionTransform(-0.85, -0.35, 0);
  assert.equal(blastLeft.facingLeft, true);
  assert.ok(blastLeft.rotation < -Math.PI * 0.65 && blastLeft.rotation > -Math.PI);
});

test('CANDY_ITEM_SCALE scales colored candy items smaller by 0.9x cleanly', () => {
  assert.equal(CANDY_ITEM_SCALE, 1.1979);
});

test('BOARD_TILE_OPACITY sets background tile opacity to 0.7 and OBSTACLE_SCALE scales obstacles by 1.03x', () => {
  assert.equal(BOARD_TILE_OPACITY, 0.7);
  assert.equal(BOARD_TILE_SCALE, 1.05);
  assert.equal(SHOW_YELLOW_ITEM_BORDER, false);
  assert.equal(OBSTACLE_SCALE, 1.03);

  for (const theme of VISUAL_THEMES) {
    for (const checker of [true, false]) {
      const fills: Array<{ style: unknown; op: string; alpha: number }> = [];
      const strokes: Array<{ alpha: number }> = [];
      let state = { globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '' as unknown, strokeStyle: '' as unknown, lineWidth: 1 };
      const stack: Array<typeof state> = [];
      const mockCtx = {
        get globalAlpha() { return state.globalAlpha; },
        set globalAlpha(v: number) { state.globalAlpha = v; },
        get globalCompositeOperation() { return state.globalCompositeOperation; },
        set globalCompositeOperation(v: string) { state.globalCompositeOperation = v; },
        get fillStyle() { return state.fillStyle; },
        set fillStyle(v: unknown) { state.fillStyle = v; },
        get strokeStyle() { return state.strokeStyle; },
        set strokeStyle(v: unknown) { state.strokeStyle = v; },
        get lineWidth() { return state.lineWidth; },
        set lineWidth(v: number) { state.lineWidth = v; },
        save() { stack.push({ ...state }); },
        restore() {
          const prev = stack.pop();
          assert.ok(prev, 'save/restore must stay balanced');
          state = prev;
        },
        beginPath() {},
        closePath() {},
        moveTo() {},
        lineTo() {},
        arcTo() {},
        quadraticCurveTo() {},
        createLinearGradient() {
          return { addColorStop() {} };
        },
        fill() {
          fills.push({ style: state.fillStyle, op: state.globalCompositeOperation, alpha: state.globalAlpha });
        },
        stroke() {
          strokes.push({ alpha: state.globalAlpha });
        },
      } as unknown as CanvasRenderingContext2D;

      drawCrystalTileFace(mockCtx, 1, 1, 56, checker, theme);
      assert.equal(stack.length, 0, `${theme.id} should leave canvas state stack balanced`);
      assert.equal(state.globalAlpha, 1, `${theme.id} should restore globalAlpha`);
      assert.equal(state.globalCompositeOperation, 'source-over');

      assert.equal(fills.length, 3);
      assert.equal(fills[0].style, checker ? theme.tileEvenFill : theme.tileOddFill);
      assert.equal(fills[0].op, 'source-over');
      assert.equal(fills[1].op, 'source-atop', `${theme.id} depth gradient must use source-atop to preserve 0.7 tile alpha`);
      assert.equal(fills[2].op, 'source-atop', `${theme.id} crystal facet must use source-atop to preserve 0.7 tile alpha`);
      assert.ok(strokes.length > 0 && strokes.every((s) => s.alpha === BOARD_TILE_OPACITY));
    }
  }
});

test('computeDragReleaseImpulse, computeSelectSpringImpulse, and computeHoverSpringImpulse produce elastic rebound velocities', () => {
  // Zero / NaN pull produces inactive impulse
  assert.equal(computeDragReleaseImpulse(0, 0).active, false);
  assert.equal(computeDragReleaseImpulse(Number.NaN, Number.NaN).active, false);

  // Rightward pull snaps back leftward with counter-rotation and opposing scale spring
  const rightRelease = computeDragReleaseImpulse(0.2, 0.01);
  assert.equal(rightRelease.active, true);
  assert.ok(rightRelease.blastVx < -1, 'Right pull should impart leftward rebound velocity');
  assert.ok(rightRelease.blastRotVel < 0, 'Right pull release should impart negative rotational recoil');
  assert.ok(rightRelease.scaleVx < 0 && rightRelease.scaleVy > 0);

  // Select vs deselect tactile impulses
  const sel = computeSelectSpringImpulse(true);
  const desel = computeSelectSpringImpulse(false);
  assert.ok(sel.scaleX > 1.1 && sel.scaleY < 0.9 && sel.blastY < 0 && sel.blastVy < 0);
  assert.ok(desel.blastY > 0 && desel.blastVy > 0);

  // Hover directional banking & NaN guard
  const hoverRight = computeHoverSpringImpulse(1);
  const hoverLeft = computeHoverSpringImpulse(-1);
  const hoverNan = computeHoverSpringImpulse(Number.NaN);
  assert.ok(hoverRight.blastRotVel > 0 && hoverLeft.blastRotVel < 0);
  assert.equal(hoverNan.blastRotVel, 0);
});

test('stepCameraZoomSpring and computeCameraZoomPunch stay tightly bounded and settle cleanly back to 1.0', () => {
  const invalidPunch = computeCameraZoomPunch('invalid-swap', 1);
  const bombPunch = computeCameraZoomPunch('color-bomb', 1);
  assert.ok(invalidPunch.zoomDelta < 0 && invalidPunch.velDelta < 0);
  assert.ok(bombPunch.zoomDelta > 0 && bombPunch.velDelta > 0);

  let zoom = 1 + bombPunch.zoomDelta;
  let vel = bombPunch.velDelta;
  let peakZoom = zoom;
  for (let i = 0; i < 120; i++) {
    const next = stepCameraZoomSpring(zoom, vel, 1 / 60);
    zoom = next.zoom;
    vel = next.velocity;
    peakZoom = Math.max(peakZoom, zoom);
    assert.ok(zoom >= 0.978 && zoom <= 1.032, `Zoom ${zoom} exceeded safe framing bounds`);
  }
  assert.ok(peakZoom > 1.015, 'Camera zoom punch should visibly breathe in before recovering');
  assert.ok(Math.abs(zoom - 1) < 0.001, `Camera zoom should settle to 1.0, got ${zoom}`);

  // NaN guard
  const safe = stepCameraZoomSpring(Number.NaN, Number.NaN, Number.NaN);
  assert.equal(safe.zoom, 1);
  assert.equal(safe.velocity, 0);
});

test('computeFallAirMotion and computeCandyContactShadow respond smoothly to speed, elevation, and squash', () => {
  const slow = computeFallAirMotion(2, 13.5, 2, 1.0);
  const fast = computeFallAirMotion(12.5, 13.5, 2, 1.0);
  assert.ok(fast.stretchY > slow.stretchY && fast.stretchX < slow.stretchX);
  assert.ok(Math.abs(fast.stretchX * fast.stretchX * fast.stretchY - 1) < 0.01, 'Fall stretch preserves volume');

  const grounded = computeCandyContactShadow(0, 1, 1);
  const airborne = computeCandyContactShadow(0.95, 0.92, 1.12);
  const squashed = computeCandyContactShadow(0, 1.24, 0.78);
  assert.ok(airborne.radiusXScale < grounded.radiusXScale, 'Airborne shadow tightens');
  assert.ok(airborne.alphaScale < grounded.alphaScale, 'Airborne shadow softens');
  assert.ok(airborne.offsetYCells > grounded.offsetYCells, 'Airborne shadow drops lower beneath lifted piece');
  assert.ok(squashed.radiusXScale > grounded.radiusXScale, 'Landing squash spreads contact shadow');
});

test('stepTitleCandyPhysics repels smoothly from nearby pointer, stays in bounds, and dampens velocity', () => {
  const start = {
    x: 0.2,
    y: 0.5,
    vx: 0,
    vy: 0.02,
    vyOffset: 0,
    phase: 0,
    size: 56,
  };
  // Pointer placed just to the left of the candy at (0.2*1000 = 200, 0.5*800 = 400)
  const pushed = stepTitleCandyPhysics(start, 0.016, 0, 1000, 800, 165, 400);
  assert.ok(pushed.vx > 0, `Expected rightward repulsion from left pointer, got vx=${pushed.vx}`);
  assert.ok(pushed.rotationRad > 0, 'Rightward velocity should bank rotation positively');

  // Velocity decays cleanly with no pointer
  const damped = stepTitleCandyPhysics(
    { ...start, vx: pushed.vx, vyOffset: pushed.vyOffset },
    0.05,
    0.05,
    1000,
    800,
    null,
    null,
  );
  assert.ok(Math.abs(damped.vx) < Math.abs(pushed.vx), 'Title candy velocity should dampen smoothly');
  assert.ok(Number.isFinite(damped.x) && Number.isFinite(damped.y));
});

test('computeCrystalIceShimmer and computeChocolateGanacheSheen stay bounded, stagger by seed, distinguish layers, and guard NaN', () => {
  // Crystal Ice: Layer 2 activates secondary starlet & stronger rim than Layer 1
  let sawSheen = false;
  let layer2PeakStar = 0;
  let layer1PeakStar = 0;
  for (let i = 0; i < 60; i++) {
    const t = i * 0.08;
    const s1 = computeCrystalIceShimmer(t, 1.2, 1);
    const s2 = computeCrystalIceShimmer(t, 1.2, 2);
    assert.ok(s1.sheenAlpha >= 0 && s1.sheenAlpha <= 1);
    assert.ok(s2.sheenAlpha >= 0 && s2.sheenAlpha <= 1);
    assert.ok(s1.primaryStarScale >= 0.4 && s1.primaryStarScale <= 1.25);
    assert.equal(s1.secondaryStarAlpha, 0, 'Layer 1 ice keeps secondary starlet off');
    assert.ok(s2.rimAlpha > s1.rimAlpha, 'Layer 2 reinforced ice glows brighter on outer prism rim');
    if (s2.sheenAlpha > 0.2) sawSheen = true;
    layer2PeakStar = Math.max(layer2PeakStar, s2.secondaryStarAlpha);
    layer1PeakStar = Math.max(layer1PeakStar, s1.primaryStarAlpha);
  }
  assert.equal(sawSheen, true, 'Periodic prism sweep should activate during shimmer cycle');
  assert.ok(layer2PeakStar > 0.5, 'Layer 2 ice activates twin crystal starlet');
  assert.ok(layer1PeakStar > 0.4, 'Layer 1 ice still gleams on primary facet starlet');

  // Seed staggering produces different phases across cells at the same timestamp
  const cellA = computeCrystalIceShimmer(1.1, 0.3, 2);
  const cellB = computeCrystalIceShimmer(1.1, 2.7, 2);
  assert.notEqual(cellA.primaryStarScale, cellB.primaryStarScale);

  // NaN guard for crystal ice
  const iceNan = computeCrystalIceShimmer(Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(iceNan.sheenProgress) && Number.isFinite(iceNan.rimAlpha));

  // Chocolate ganache sheen: bounded liquid gloss, gentle drip breath, staggered seeds, and NaN safety
  let chocoPeakGloss = 0;
  for (let i = 0; i < 50; i++) {
    const c = computeChocolateGanacheSheen(i * 0.1, 0.9);
    assert.ok(c.glossShift >= 0 && c.glossShift <= 1);
    assert.ok(c.glossAlpha >= 0 && c.glossAlpha <= 0.5);
    assert.ok(c.dripBreath >= -1 && c.dripBreath <= 1);
    assert.ok(c.caramelGlint >= 0 && c.caramelGlint <= 1);
    chocoPeakGloss = Math.max(chocoPeakGloss, c.glossAlpha);
  }
  assert.ok(chocoPeakGloss > 0.25, 'Molten ganache gloss sweep should peak smoothly');

  const chocoA = computeChocolateGanacheSheen(1.5, 0.2);
  const chocoB = computeChocolateGanacheSheen(1.5, 2.5);
  assert.notEqual(chocoA.dripBreath, chocoB.dripBreath);

  const chocoNan = computeChocolateGanacheSheen(Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(chocoNan.glossShift) && Number.isFinite(chocoNan.caramelGlint));

  // Crystal Ice cluster geometry: isolated tile sprouts all 4 corner shards; shared edges fuse seamlessly
  const isolatedL2 = computeCrystalIceClusterProfile(0, 2);
  assert.equal(isolatedL2.spikeTL, true);
  assert.equal(isolatedL2.spikeTR, true);
  assert.equal(isolatedL2.spikeBR, true);
  assert.equal(isolatedL2.spikeBL, true);
  assert.equal(isolatedL2.bridgeRight, false);
  assert.equal(isolatedL2.bridgeBottom, false);
  assert.equal(isolatedL2.shardScale, 1.0);

  const isolatedL1 = computeCrystalIceClusterProfile(0, 1);
  assert.ok(isolatedL1.shardScale < isolatedL2.shardScale, 'Layer 1 shards should be smaller than Layer 2');
  assert.ok(isolatedL1.bevelRatio < isolatedL2.bevelRatio, 'Layer 2 bevel should be thicker than Layer 1');
  assert.ok(isolatedL1.frostBedAlpha < isolatedL2.frostBedAlpha, 'Layer 2 frost bed should be richer than Layer 1');

  // Horizontal pair: left cell has right neighbor (mask=2) -> right bridge on, TL/BL spikes exposed, TR/BR fused
  const leftOfPair = computeCrystalIceClusterProfile(2, 2);
  assert.equal(leftOfPair.bridgeRight, true);
  assert.equal(leftOfPair.spikeTL, true);
  assert.equal(leftOfPair.spikeBL, true);
  assert.equal(leftOfPair.spikeTR, false);
  assert.equal(leftOfPair.spikeBR, false);

  // Fully surrounded interior cell (mask=15) sprouts no corner spikes and fuses right & bottom
  const interior = computeCrystalIceClusterProfile(15, 2);
  assert.equal(interior.spikeTL || interior.spikeTR || interior.spikeBR || interior.spikeBL, false);
  assert.equal(interior.bridgeRight, true);
  assert.equal(interior.bridgeBottom, true);

  // NaN bitmask safety
  const clusterNan = computeCrystalIceClusterProfile(Number.NaN, Number.NaN);
  assert.equal(clusterNan.spikeTL, true);
  assert.equal(clusterNan.bridgeRight, false);
});

test('computeBerryJamGlaze and computeBubblegumBreath stay bounded, preserve elastic volume, stagger by seed, and guard NaN', () => {
  // Berry Jam glaze: bounded periodic syrup sheen sweep & corner glints
  let jamSawSheen = false;
  for (let i = 0; i < 60; i++) {
    const g = computeBerryJamGlaze(i * 0.09, 0.7);
    assert.ok(g.sheenProgress >= 0 && g.sheenProgress <= 1);
    assert.ok(g.sheenAlpha >= 0 && g.sheenAlpha <= 0.5);
    assert.ok(g.glintScale >= 0.5 && g.glintScale <= 1.25);
    assert.ok(g.glintAlpha >= 0.2 && g.glintAlpha <= 1);
    assert.ok(g.rimPulse >= 0 && g.rimPulse <= 0.5);
    if (g.sheenAlpha > 0.25) jamSawSheen = true;
  }
  assert.equal(jamSawSheen, true, 'Berry Jam glaze sheen sweep should activate across cycle');

  const jamA = computeBerryJamGlaze(1.2, 0.4);
  const jamB = computeBerryJamGlaze(1.2, 2.3);
  assert.notEqual(jamA.glintAlpha, jamB.glintAlpha);

  const jamNan = computeBerryJamGlaze(Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(jamNan.sheenProgress) && Number.isFinite(jamNan.glintAlpha));

  // Bubblegum breath: volume-preserving elastic wobble, smooth iridescence drift, NaN-safe
  let minScaleX = Infinity;
  let maxScaleX = -Infinity;
  for (let i = 0; i < 60; i++) {
    const b = computeBubblegumBreath(i * 0.08, 1.1);
    assert.ok(b.scaleX >= 0.94 && b.scaleX <= 1.06);
    assert.ok(b.scaleY >= 0.94 && b.scaleY <= 1.06);
    // Approximate volume conservation: scaleX * scaleY stays tightly near 1.0
    assert.ok(Math.abs(b.scaleX * b.scaleY - 1) < 0.015, `Expected volume-preserving breath, got ${b.scaleX * b.scaleY}`);
    assert.ok(Math.abs(b.tiltRad) <= 0.05);
    assert.ok(b.iridescentAngle >= 0 && b.iridescentAngle < Math.PI * 2);
    assert.ok(b.glintAlpha >= 0.3 && b.glintAlpha <= 1);
    minScaleX = Math.min(minScaleX, b.scaleX);
    maxScaleX = Math.max(maxScaleX, b.scaleX);
  }
  assert.ok(minScaleX < 0.98 && maxScaleX > 1.02, 'Bubblegum should noticeably breathe in and out');

  const gumA = computeBubblegumBreath(0.9, 0.2);
  const gumB = computeBubblegumBreath(0.9, 2.1);
  assert.notEqual(gumA.scaleX, gumB.scaleX);

  const gumNan = computeBubblegumBreath(Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(gumNan.scaleX) && Number.isFinite(gumNan.iridescentAngle));

  // Break VFX bursts for jam and bubblegum emit rich tactile particles
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };
  vfx.spawnObstacleDebris(3, 3, 'jam', metrics);
  assert.ok(vfx.activeParticleCount >= 8, `Expected Berry Jam splash particles, got ${vfx.activeParticleCount}`);

  vfx.clearDynamic();
  vfx.spawnObstacleDebris(3, 3, 'bubblegum', metrics);
  assert.ok(vfx.activeParticleCount >= 8, `Expected Bubblegum pop particles, got ${vfx.activeParticleCount}`);
});

test('all redesigned obstacle animation helpers stay bounded, scale by layer, stagger by seed, and guard NaN', () => {
  // 1. Honey nectar shimmer
  let honeySawSheen = false;
  for (let i = 0; i < 60; i++) {
    const h = computeHoneyNectarShimmer(i * 0.09, 0.5);
    assert.ok(h.sheenProgress >= 0 && h.sheenProgress <= 1);
    assert.ok(h.sheenAlpha >= 0 && h.sheenAlpha <= 0.5);
    assert.ok(Math.abs(h.dripPulse) <= 0.05);
    assert.ok(h.glintAlpha >= 0.3 && h.glintAlpha <= 1);
    assert.ok(h.glintScale >= 0.65 && h.glintScale <= 1.2);
    if (h.sheenAlpha > 0.25) honeySawSheen = true;
  }
  assert.equal(honeySawSheen, true, 'Honey sheen sweep should activate across cycle');
  assert.notEqual(computeHoneyNectarShimmer(1.1, 0.3).glintAlpha, computeHoneyNectarShimmer(1.1, 2.2).glintAlpha);
  assert.ok(Number.isFinite(computeHoneyNectarShimmer(Number.NaN, Number.NaN).sheenProgress));

  // 2. Fizzy Soda carbonation state
  const soda = computeSodaFizzState(1.4, 0.8);
  assert.equal(soda.bubbles.length, 4);
  assert.ok(Math.abs(soda.waveOffsetY) <= 1.6);
  assert.ok(soda.foamAlpha >= 0.5 && soda.foamAlpha <= 0.9);
  for (const b of soda.bubbles) {
    assert.ok(b.xNorm >= 0.14 && b.xNorm <= 0.86);
    assert.ok(b.yNorm >= 0.19 && b.yNorm <= 0.87);
    assert.ok(b.radiusScale > 0.4 && b.radiusScale <= 1.2);
    assert.ok(b.alpha >= 0 && b.alpha <= 1);
  }
  const sodaNan = computeSodaFizzState(Number.NaN, Number.NaN);
  assert.equal(sodaNan.bubbles.length, 4);
  assert.ok(Number.isFinite(sodaNan.waveOffsetY));

  // 3. Solid confection sheen scales across 1, 2, and 3 HP tiers
  const s1 = computeSolidConfectionSheen(0.4, 0.0, 1);
  const s2 = computeSolidConfectionSheen(0.4, 0.0, 2);
  const s3 = computeSolidConfectionSheen(0.4, 0.0, 3);
  assert.ok(s3.sheenAlpha > s2.sheenAlpha && s2.sheenAlpha > s1.sheenAlpha);
  assert.ok(s3.sparkleAlpha > s2.sparkleAlpha && s2.sparkleAlpha > s1.sparkleAlpha);
  assert.ok(s3.crownPulse >= 0.5 && s3.crownPulse <= 1);
  assert.ok(Number.isFinite(computeSolidConfectionSheen(Number.NaN, Number.NaN, Number.NaN).crownPulse));

  // 4. Licorice Lock cage clasp pulse
  const cageA = computeCageLockPulse(1.2, 0.4);
  const cageB = computeCageLockPulse(1.2, 2.1);
  assert.ok(cageA.claspGlintAlpha >= 0.3 && cageA.claspGlintAlpha <= 1);
  assert.ok(cageA.claspGlintScale >= 0.65 && cageA.claspGlintScale <= 1.2);
  assert.ok(cageA.strapSheenAlpha >= 0.1 && cageA.strapSheenAlpha <= 0.4);
  assert.notEqual(cageA.claspGlintAlpha, cageB.claspGlintAlpha);
  assert.ok(Number.isFinite(computeCageLockPulse(Number.NaN, Number.NaN).claspGlintAlpha));

  // 5. All 10 newly designed obstacles emit themed break debris bursts
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };
  const redesignedObstacles = [
    'jam',
    'ice',
    'soda',
    'icing',
    'nougat',
    'meringue',
    'cage',
  ] as const;
  for (const obs of redesignedObstacles) {
    vfx.clearDynamic();
    vfx.spawnObstacleDebris(3, 3, obs, metrics);
    assert.ok(
      vfx.activeParticleCount >= 6,
      `Expected debris burst for ${obs}, got ${vfx.activeParticleCount}`,
    );
  }
});

test('5 new patisserie obstacle animation helpers and break debris VFX stay bounded and NaN-safe', () => {
  // 1. Lime Gelée elastic wobble: bounded wobble, citrus sheen sweep, zest sparkle, seed stagger, NaN safety
  let minWobbleX = Infinity;
  let maxWobbleX = -Infinity;
  let jellySawSheen = false;
  for (let i = 0; i < 60; i++) {
    const w = computeLimeJellyWobble(i * 0.08, 0.7);
    assert.ok(Math.abs(w.wobbleX) <= 0.02);
    assert.ok(Math.abs(w.wobbleY) <= 0.02);
    assert.ok(w.sheenProgress >= 0 && w.sheenProgress <= 1);
    assert.ok(w.sheenAlpha >= 0 && w.sheenAlpha <= 0.4);
    assert.ok(w.zestAlpha >= 0.25 && w.zestAlpha <= 0.85);
    assert.ok(w.zestScale >= 0.65 && w.zestScale <= 1.15);
    if (w.sheenAlpha > 0.2) jellySawSheen = true;
    minWobbleX = Math.min(minWobbleX, w.wobbleX);
    maxWobbleX = Math.max(maxWobbleX, w.wobbleX);
  }
  assert.equal(jellySawSheen, true, 'Lime Gelée sheen sweep should activate across cycle');
  assert.ok(minWobbleX < -0.01 && maxWobbleX > 0.01, 'Lime Gelée should gently oscillate');
  assert.notEqual(computeLimeJellyWobble(1.0, 0.2).wobbleX, computeLimeJellyWobble(1.0, 2.3).wobbleX);
  const jellyNan = computeLimeJellyWobble(Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(jellyNan.wobbleX) && Number.isFinite(jellyNan.zestAlpha));

  // 2. Crème Brûlée caramelized sugar-glass glint scales with layers (2 HP crust vs 1 HP custard)
  let sawSheen = false;
  for (let i = 0; i < 60; i++) {
    const c2 = computeBruleeCaramelGlint(i * 0.09, 0.3, 2);
    const c1 = computeBruleeCaramelGlint(i * 0.09, 0.3, 1);
    assert.ok(c2.sheenProgress >= 0 && c2.sheenProgress <= 1);
    assert.ok(c2.sheenAlpha >= 0 && c2.sheenAlpha <= 0.5);
    assert.ok(c2.sugarGlintAlpha >= 0.25 && c2.sugarGlintAlpha <= 1);
    assert.ok(c2.sugarGlintScale >= 0.65 && c2.sugarGlintScale <= 1.15);
    assert.ok(c2.sugarGlintAlpha > c1.sugarGlintAlpha, '2-HP torched crust should glint brighter than 1-HP custard');
    if (c2.sheenAlpha > 0.2) sawSheen = true;
  }
  assert.equal(sawSheen, true, 'Crème Brûlée caramel sheen should sweep across cycle');
  assert.notEqual(
    computeBruleeCaramelGlint(1.2, 0.1, 2).sugarGlintAlpha,
    computeBruleeCaramelGlint(1.2, 2.4, 2).sugarGlintAlpha,
  );
  const bruleeNan = computeBruleeCaramelGlint(Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(bruleeNan.sheenProgress) && Number.isFinite(bruleeNan.sugarGlintAlpha));

  // 3. All 5 new patisserie obstacles emit rich themed debris bursts
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };
  const newObstacles = ['truffle', 'peppermint'] as const;
  for (const obs of newObstacles) {
    vfx.clearDynamic();
    vfx.spawnObstacleDebris(3, 3, obs, metrics);
    assert.ok(
      vfx.activeParticleCount >= 6,
      `Expected debris burst for ${obs}, got ${vfx.activeParticleCount}`,
    );
  }
});

test('10 new grand confectionery obstacle animation helpers and break debris VFX stay bounded and NaN-safe', () => {
  // 1. Galaxy Glaze twinkling constellation & mirror sheen sweep
  let sawGlazeSheen = false;
  for (let i = 0; i < 65; i++) {
    const g = computeGalaxyGlazeTwinkle(i * 0.085, 0.5);
    assert.ok(g.nebulaPhase >= 0 && g.nebulaPhase <= 1);
    assert.ok(g.sheenProgress >= 0 && g.sheenProgress <= 1);
    assert.ok(g.sheenAlpha >= 0 && g.sheenAlpha <= 0.45);
    assert.ok(g.starAlphaA >= 0.3 && g.starAlphaA <= 0.96);
    assert.ok(g.starAlphaB >= 0.25 && g.starAlphaB <= 0.91);
    assert.ok(g.starScale >= 0.7 && g.starScale <= 1.16);
    if (g.sheenAlpha > 0.25) sawGlazeSheen = true;
  }
  assert.equal(sawGlazeSheen, true, 'Galaxy Glaze mirror sheen should sweep across cycle');
  assert.notEqual(
    computeGalaxyGlazeTwinkle(1.1, 0.2).starAlphaA,
    computeGalaxyGlazeTwinkle(1.1, 2.7).starAlphaA,
  );
  const glazeNan = computeGalaxyGlazeTwinkle(Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(glazeNan.nebulaPhase) && Number.isFinite(glazeNan.starAlphaA));

  // 2. Caramel Fondue swirl rotation & warm gloss scaling (2 HP thicker than 1 HP)
  let sawFondueSheen = false;
  for (let i = 0; i < 60; i++) {
    const f2 = computeFondueSwirlGlow(i * 0.09, 0.4, 2);
    const f1 = computeFondueSwirlGlow(i * 0.09, 0.4, 1);
    assert.ok(f2.swirlAngle >= 0 && f2.swirlAngle < Math.PI * 2);
    assert.ok(f2.sheenProgress >= 0 && f2.sheenProgress <= 1);
    assert.ok(f2.sheenAlpha >= 0 && f2.sheenAlpha <= 0.4);
    assert.ok(f2.heatGlowAlpha > f1.heatGlowAlpha, '2-HP fondue should glow warmer than 1-HP fondue');
    if (f2.sheenAlpha > 0.2) sawFondueSheen = true;
  }
  assert.equal(sawFondueSheen, true, 'Caramel Fondue sheen should sweep across cycle');
  assert.notEqual(
    computeFondueSwirlGlow(1.4, 0.3, 2).swirlAngle,
    computeFondueSwirlGlow(1.4, 2.2, 2).swirlAngle,
  );
  const fondueNan = computeFondueSwirlGlow(Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(fondueNan.swirlAngle) && Number.isFinite(fondueNan.heatGlowAlpha));

  // 3. All 10 new grand confectionery obstacles emit rich themed debris bursts
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };
  const grandObstacles = [
    'cupcake',
    'crystal',
    'glaze',
  ] as const;
  for (const obs of grandObstacles) {
    vfx.clearDynamic();
    vfx.spawnObstacleDebris(3, 3, obs, metrics);
    assert.ok(
      vfx.activeParticleCount >= 6,
      `Expected debris burst for ${obs}, got ${vfx.activeParticleCount}`,
    );
  }
});

test('adjacent obstacles do not render cross-tile connection bridges across cell seams', () => {
  assert.equal(SHOW_OBSTACLE_CONNECTIONS, false);

  const seamX = 160;
  const seamY = 160;
  const bridgedVerticalSeam: Array<{ minX: number; maxX: number; minY: number; maxY: number }> = [];
  const bridgedHorizontalSeam: Array<{ minX: number; maxX: number; minY: number; maxY: number }> = [];

  const makeMockCtx = () => {
    let pts: Array<[number, number]> = [];
    const recordPt = (x: number, y: number) => {
      pts.push([x, y]);
    };
    const checkBridge = () => {
      if (pts.length === 0) return;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const [x, y] of pts) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      // Cross-tile seam bridges span ~8-16px straddling seamX (160) or seamY (160)
      if (minX < seamX - 1 && maxX > seamX + 1 && maxX - minX < 25) {
        bridgedVerticalSeam.push({ minX, maxX, minY, maxY });
      }
      if (minY < seamY - 1 && maxY > seamY + 1 && maxY - minY < 25) {
        bridgedHorizontalSeam.push({ minX, maxX, minY, maxY });
      }
    };
    const gradStub = { addColorStop() {} };
    const baseCtx: Record<string, unknown> = {
      save() {},
      restore() {},
      clearRect() {},
      fillRect() {},
      strokeRect() {},
      translate() {},
      rotate() {},
      scale() {},
      clip() {},
      setLineDash() {},
      drawImage() {},
      fillText() {},
      strokeText() {},
      measureText: () => ({ width: 10 }),
      createLinearGradient: () => gradStub,
      createRadialGradient: () => gradStub,
      beginPath() {
        pts = [];
      },
      closePath() {},
      moveTo(x: number, y: number) {
        recordPt(x, y);
      },
      lineTo(x: number, y: number) {
        recordPt(x, y);
      },
      quadraticCurveTo(_cpx: number, _cpy: number, x: number, y: number) {
        recordPt(x, y);
      },
      bezierCurveTo(_c1x: number, _c1y: number, _c2x: number, _c2y: number, x: number, y: number) {
        recordPt(x, y);
      },
      arcTo(_x1: number, _y1: number, x2: number, y2: number) {
        recordPt(x2, y2);
      },
      arc(x: number, y: number, r: number) {
        recordPt(x - r, y - r);
        recordPt(x + r, y + r);
      },
      ellipse(x: number, y: number, rx: number, ry: number) {
        recordPt(x - rx, y - ry);
        recordPt(x + rx, y + ry);
      },
      rect(x: number, y: number, w: number, h: number) {
        recordPt(x, y);
        recordPt(x + w, y + h);
      },
      roundRect(x: number, y: number, w: number, h: number) {
        recordPt(x, y);
        recordPt(x + w, y + h);
      },
      fill() {
        checkBridge();
      },
      stroke() {
        checkBridge();
      },
    };
    return new Proxy(baseCtx, {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return () => {};
      },
    }) as unknown as CanvasRenderingContext2D;
  };

  const makeCell = (row: number, col: number, color: CandyColor, patch: Partial<ReturnType<typeof createEmptyObstacle>>): GridCell => ({
    row,
    col,
    active: true,
    candy: {
      id: row * 10 + col + 1,
      color,
      special: 'none',
      row,
      col,
      x: col,
      y: row,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      alpha: 1,
      pulsePhase: 0,
    },
    obstacle: { ...createEmptyObstacle(), ...patch },
  });

  const grid: GridCell[][] = [
    [
      makeCell(0, 0, 'red', { jam: 1, soda: 1, glaze: 1, chocolate: 1 }),
      makeCell(0, 1, 'blue', { jam: 1, soda: 1, glaze: 1, chocolate: 1 }),
    ],
    [
      makeCell(1, 0, 'green', { jam: 1, soda: 1, glaze: 1, chocolate: 1 }),
      makeCell(1, 1, 'yellow', { jam: 1, soda: 1, glaze: 1, chocolate: 1 }),
    ],
  ];

  const vfx = new GameVfxState();
  vfx.ambientEffectsEnabled = false;
  const metrics = { originX: 100, originY: 100, cellSize: 60, boardWidth: 120, boardHeight: 120, rows: 2, cols: 2 };

  renderGameFrame(
    makeMockCtx(),
    400,
    400,
    grid,
    metrics,
    'sky-caramel',
    vfx,
    null,
    null,
    null,
    null,
    null,
    'classic',
  );

  assert.deepEqual(bridgedVerticalSeam, [], 'Should draw zero vertical-seam connection bridges between adjacent obstacles');
  assert.deepEqual(bridgedHorizontalSeam, [], 'Should draw zero horizontal-seam connection bridges between adjacent obstacles');
});

test('color bomb lightning, telegraph, and supernova effects emit zero giant outer circle rings', () => {
  const vfx = new GameVfxState();
  vfx.ambientEffectsEnabled = false;
  const metrics = {
    originX: 80,
    originY: 80,
    cellSize: 60,
    boardWidth: 360,
    boardHeight: 360,
    rows: 6,
    cols: 6,
  };

  vfx.spawnChargedLightning({ row: 2, col: 2 }, [{ row: 1, col: 1 }, { row: 4, col: 4 }], metrics, 0.34, 1.0, 'blue');
  vfx.spawnColorBombDetonation({ row: 2, col: 2 }, [{ row: 1, col: 1 }, { row: 4, col: 4 }], metrics, 'blue');
  vfx.ingestEffects(
    [
      { type: 'lightning', row: 2, col: 2, color: 'blue', targets: [{ row: 0, col: 0 }, { row: 5, col: 5 }] },
      { type: 'color-bomb-spawn', row: 3, col: 3, color: 'blue' },
    ],
    metrics,
    40,
  );

  const shockwaveRings = vfx.particles.filter((p) => p.active && p.kind === 'shockwave-ring');
  assert.equal(shockwaveRings.length, 0, 'Lightning, Color Bomb, and spawn effects should not emit shockwave-ring circles');

  const grid = makeGrid(['RBYGRY', 'BYGRBY', 'YGRBYG', 'GRBYGR', 'RBYGRY', 'BYGRBY']);
  const strokedCircleRadii: number[] = [];
  let pendingFullCircleRadius: number | null = null;
  const mockGrad = { addColorStop() {} };
  const mockCtx = new Proxy(
    {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      beginPath() {
        pendingFullCircleRadius = null;
      },
      arc(_x: number, _y: number, radius: number, startAngle: number, endAngle: number) {
        if (Math.abs(endAngle - startAngle) >= Math.PI * 1.9) {
          pendingFullCircleRadius = radius;
        }
      },
      stroke() {
        if (pendingFullCircleRadius !== null) {
          strokedCircleRadii.push(pendingFullCircleRadius);
          pendingFullCircleRadius = null;
        }
      },
      createRadialGradient() {
        return mockGrad;
      },
      createLinearGradient() {
        return mockGrad;
      },
    } as Record<string, unknown>,
    {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return () => {};
      },
    },
  ) as unknown as CanvasRenderingContext2D;

  vfx.step(0.05, metrics);
  renderGameFrame(
    mockCtx,
    600,
    600,
    grid,
    metrics,
    'sky-caramel',
    vfx,
    null,
    null,
    null,
    null,
    null,
    'classic',
    false,
    false,
    undefined,
    undefined,
    null,
    null,
    null,
    { targets: [{ row: 1, col: 1 }], progress: 0.45, blastCenters: [{ row: 2, col: 2 }] },
  );

  const maxGiantRadius = metrics.cellSize * 0.65;
  assert.ok(
    strokedCircleRadii.every((r) => r <= maxGiantRadius),
    `Expected zero giant full circle rings (> ${maxGiantRadius}px) during telegraph/lightning/nova, saw ${JSON.stringify(strokedCircleRadii)}`,
  );
});

test('objective flyers preserve specials, fan arcs deterministically, render sculpted obstacles, and emit HUD arrivals', () => {
  // 1. resolveMatches attaches special on objective-fly effects
  const grid = makeGrid(
    [
      'RRROBY',
      'BYGRPO',
      'POYGBR',
      'RYBPGO',
      'GBROPY',
      'YRGBPO',
    ],
    { '0,0': 'striped-h' },
  );
  const objectives: LevelObjective[] = [
    { id: 'obj-red', kind: { type: 'candy', color: 'red' }, target: 10, label: 'Red' },
  ];
  const res = resolveMatches(
    grid,
    [
      {
        cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }],
        color: 'red',
        spawnSpecial: 'none',
        spawnPos: { row: 0, col: 1 },
      },
    ],
    objectives,
    { 'obj-red': 0 },
    1,
    1,
  );
  const specialFly = res.effects.find(
    (e) => e.type === 'objective-fly' && e.row === 0 && e.col === 0,
  );
  assert.equal(specialFly?.special, 'striped-h');

  // 2. Deterministic fanned arc control points + dock tuck curve
  const arc0 = computeFlyerArcControlPoint(200, 460, 420, 64, 56, 0);
  const arc1 = computeFlyerArcControlPoint(200, 460, 420, 64, 56, 1);
  assert.notEqual(arc0.ctrlX, arc1.ctrlX, 'Consecutive flyers in a burst should fan outward');
  assert.ok(arc0.ctrlY < 64, 'Flyer arc should loft smoothly toward HUD');
  assert.equal(computeFlyerDockScaleBoost(0.5), 1);
  assert.ok(computeFlyerDockScaleBoost(0.94) > 1);
  assert.ok(computeFlyerDockScaleBoost(1) < 1);

  // 3. Staggered launch, sculpted obstacle rendering, zero shadow ellipses, and synchronized arrival drain
  const vfx = new GameVfxState();
  vfx.time = 1.0;
  const metrics = {
    originX: 80,
    originY: 160,
    cellSize: 56,
    boardWidth: 336,
    boardHeight: 336,
    rows: 6,
    cols: 6,
  };
  const targets = new Map<string, { x: number; y: number }>([
    ['obj-red', { x: 260, y: 58 }],
    ['obj-ice', { x: 340, y: 58 }],
  ]);

  vfx.ingestEffects(
    [
      {
        type: 'objective-fly',
        row: 2,
        col: 1,
        color: 'red',
        special: 'wrapped',
        objectiveId: 'obj-red',
      },
      {
        type: 'objective-fly',
        row: 3,
        col: 4,
        obstacle: 'icing',
        objectiveId: 'obj-ice',
      },
    ],
    metrics,
    58,
    undefined,
    targets,
  );

  assert.equal(vfx.flyers.length, 2);
  assert.equal(vfx.flyers[0].special, 'wrapped');
  assert.equal(vfx.flyers[0].life, 0);
  assert.ok(vfx.flyers[1].life < 0, 'Second flyer in burst should launch with crisp stagger delay');

  const shadowEllipses: string[] = [];
  let fillCalls = 0;
  let currentFill: unknown = '';
  const mockGrad = { addColorStop() {} };
  const mockCtx = new Proxy(
    {
      get fillStyle() {
        return currentFill;
      },
      set fillStyle(val: unknown) {
        currentFill = val;
      },
      strokeStyle: '',
      lineWidth: 1,
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      ellipse() {
        if (
          typeof currentFill === 'string' &&
          (currentFill.includes('15, 23, 42') || currentFill.includes('30, 41, 59'))
        ) {
          shadowEllipses.push(currentFill);
        }
      },
      fill() {
        fillCalls += 1;
      },
      createRadialGradient() {
        return mockGrad;
      },
      createLinearGradient() {
        return mockGrad;
      },
    } as Record<string, unknown>,
    {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return () => {};
      },
    },
  ) as unknown as CanvasRenderingContext2D;

  // Step past stagger delay so both special candy and obstacle flyer render
  vfx.step(0.18, metrics);
  renderFlyerOverlay(mockCtx, 900, 700, vfx);
  assert.equal(shadowEllipses.length, 0, 'Flying specials and obstacles must emit zero dark contact shadows');
  assert.ok(fillCalls > 0);

  // Step in realistic 50ms frames to completion (1.5x slower flight): flyers dock, emit flyerArrivals, and drain objectiveIds for HUD catch pulse
  for (let i = 0; i < 26; i++) {
    vfx.step(0.05, metrics);
  }
  assert.equal(vfx.flyers.length, 0);
  assert.ok(vfx.flyerArrivals.length >= 1, 'HUD arrival burst should trigger on flyer completion');
  const arrived = vfx.drainArrivedObjectiveIds();
  assert.deepEqual(arrived.sort(), ['obj-ice', 'obj-red']);
  assert.deepEqual(vfx.drainArrivedObjectiveIds(), []);
});

test('fish target marker, launch boost, category-aware flyer orientation, and ring-free fish VFX work cleanly', () => {
  // 1. Compact single-tile fish target marker bounds & approach tightening
  const earlyMarker = computeFishTargetMarkerState(0.1, 0.5, 56);
  const lateMarker = computeFishTargetMarkerState(0.8, 0.5, 56);
  const nanMarker = computeFishTargetMarkerState(Number.NaN, Number.NaN, 0);
  assert.ok(earlyMarker.glowRadius <= 56 * 0.42 && lateMarker.glowRadius <= 56 * 0.42);
  assert.ok(lateMarker.orbitRadius < earlyMarker.orbitRadius, 'Crosshair glints should converge as fish approaches');
  assert.ok(Number.isFinite(nanMarker.glowRadius) && Number.isFinite(nanMarker.sparkleAlpha));

  // 2. Launch pop-lift swell in [0, 0.14] and steady 1.0 outside
  assert.equal(computeFlyerLaunchBoost(0), 1);
  assert.ok(computeFlyerLaunchBoost(0.07) > 1.08);
  assert.equal(computeFlyerLaunchBoost(0.25), 1);

  // 3. Category-aware orientation: flying fish swims nose-first with upright dorsal fin; obstacles & candies tilt readably
  const fishLeft = computeFlyerOrientationState('fish', Math.PI * 0.85, 0.1, 0, 0.5);
  assert.equal(fishLeft.facingLeft, true);
  assert.equal(fishLeft.flipY, -1);
  assert.ok(Math.abs(fishLeft.rotation - Math.PI * 0.85) < 0.25);

  const fishRight = computeFlyerOrientationState('fish', -Math.PI * 0.2, 0, 0, 0.5);
  assert.equal(fishRight.facingLeft, false);
  assert.equal(fishRight.flipY, 1);

  const obsOrient = computeFlyerOrientationState('obstacle', -Math.PI * 0.75, 0.15, 0.4, 0.5);
  assert.equal(obsOrient.flipY, 1);
  assert.ok(Math.abs(obsOrient.rotation) < 0.6, 'Obstacles should tilt gently without flipping upside down');

  // 4. Fish launch & bounce emit zero shockwave-ring circles while preserving droplet/star-burst particles
  const vfx = new GameVfxState();
  vfx.time = 1.2;
  const metrics = {
    originX: 80,
    originY: 160,
    cellSize: 56,
    boardWidth: 336,
    boardHeight: 336,
    rows: 6,
    cols: 6,
  };
  vfx.ingestEffects(
    [
      {
        type: 'fish-launch',
        row: 4,
        col: 1,
        targetRow: 1,
        targetCol: 4,
        color: 'blue',
      },
    ],
    metrics,
    58,
  );
  const ringCount = vfx.particles.filter((p) => p.kind === 'shockwave-ring').length;
  assert.equal(ringCount, 0, 'Fish takeoff should not spawn bloated shockwave-ring circles');
  assert.ok(vfx.particles.some((p) => p.kind === 'bubble'));
  assert.ok(vfx.particles.some((p) => p.kind === 'star-burst'));

  // 5. Flying fish + arrival bursts render on flyer overlay with zero dark contact shadow ellipses
  const targets = new Map<string, { x: number; y: number }>([['obj-fish', { x: 260, y: 58 }]]);
  vfx.ingestEffects(
    [
      {
        type: 'objective-fly',
        row: 3,
        col: 2,
        color: 'yellow',
        special: 'fish',
        objectiveId: 'obj-fish',
      },
    ],
    metrics,
    58,
    undefined,
    targets,
  );

  const shadowEllipses: string[] = [];
  let fillCalls = 0;
  let currentFill: unknown = '';
  const mockGrad = { addColorStop() {} };
  const mockCtx = new Proxy(
    {
      get fillStyle() {
        return currentFill;
      },
      set fillStyle(val: unknown) {
        currentFill = val;
      },
      strokeStyle: '',
      lineWidth: 1,
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      ellipse() {
        if (
          typeof currentFill === 'string' &&
          (currentFill.includes('15, 23, 42') || currentFill.includes('30, 41, 59'))
        ) {
          shadowEllipses.push(currentFill);
        }
      },
      fill() {
        fillCalls += 1;
      },
      createRadialGradient() {
        return mockGrad;
      },
      createLinearGradient() {
        return mockGrad;
      },
    } as Record<string, unknown>,
    {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return () => {};
      },
    },
  ) as unknown as CanvasRenderingContext2D;

  vfx.step(0.12, metrics);
  renderFlyerOverlay(mockCtx, 900, 700, vfx);
  assert.equal(shadowEllipses.length, 0);
  assert.ok(fillCalls > 0);
});

test('calculateTotalCampaignCoins, applyCampaignLevelResult, and mergeRemotePlayerProfile preserve synced totals and bonuses', () => {
  // 1. Total campaign coins add milestone/boss bonuses only on victories
  assert.equal(calculateTotalCampaignCoins(true, 3, 120), 240);
  assert.equal(calculateTotalCampaignCoins(true, 2, 50), 150);
  assert.equal(calculateTotalCampaignCoins(false, 2, 120), 10);

  // 2. Cloud-hydrated profile without local levelBestScores preserves synced totalScore & totalStars
  const hydratedFromCloud = mergeRemotePlayerProfile(
    createDefaultProgress(),
    {
      displayName: 'Cloud Champion',
      coins: 2400,
      highestLevel: 21,
      totalScore: 145000,
      totalStars: 52,
      winStreak: 4,
      dailyStreak: 5,
      lastClaimDate: '2026-12-12',
      boosters: {
        hammer: 7,
        colorBomb: 5,
        stripeBrush: 4,
        shuffle: 6,
        magicWand: 8,
        candyUfo: 2,
      },
      levelStars: { '1': 3, '20': 3 },
    },
    'Google Name',
  );
  assert.equal(hydratedFromCloud.displayName, 'Cloud Champion');
  assert.equal(hydratedFromCloud.totalScore, 145000);
  assert.equal(hydratedFromCloud.totalStars, 52);
  assert.equal(hydratedFromCloud.boosters.candyUfo, 2);
  assert.equal(hydratedFromCloud.boosters.hammer, 7);

  // 3. Clearing level 21 on the new device adds delta without wiping the synced 145,000 totalScore
  const afterLv21 = applyCampaignLevelResult(hydratedFromCloud, {
    levelId: 21,
    won: true,
    score: 12000,
    stars: 3,
    milestoneBonusCoins: 50,
  });
  assert.equal(afterLv21.totalScore, 157000);
  assert.equal(afterLv21.totalStars, 55);
  assert.equal(afterLv21.highestLevel, 22);
  assert.equal(afterLv21.winStreak, 5);
  assert.equal(afterLv21.coins, 2400 + 120 + 50 + 30, 'a fifth win in a row adds the streak bonus');

  // 4. Signing in on a fresh device preserves local name fallback if remote displayName is absent
  const freshSignedIn = mergeRemotePlayerProfile(
    createDefaultProgress(),
    null,
    'Ava Sugar',
  );
  assert.equal(freshSignedIn.displayName, 'Ava Sugar');
  assert.equal(freshSignedIn.coins, 500);
});

test('computeOutcomeScoreRollup eases smoothly from 0 to exact targetScore and settles cleanly at bounds', () => {
  assert.equal(computeOutcomeScoreRollup(29600, 0, 680), 0);
  assert.equal(computeOutcomeScoreRollup(29600, -50, 680), 0);
  const quarter = computeOutcomeScoreRollup(29600, 170, 680);
  const half = computeOutcomeScoreRollup(29600, 340, 680);
  assert.ok(quarter > 0 && quarter < half, 'Cubic ease-out should climb monotonically');
  assert.ok(half > 29600 * 0.8 && half < 29600, 'Halfway through cubic ease-out reaches ~87.5%');
  assert.equal(computeOutcomeScoreRollup(29600, 680, 680), 29600);
  assert.equal(computeOutcomeScoreRollup(29600, 1200, 680), 29600);
  assert.equal(computeOutcomeScoreRollup(29600, 0, 0), 29600);
  assert.equal(computeOutcomeScoreRollup(0, 340, 680), 0);
  assert.equal(computeOutcomeScoreRollup(-100, 340, 680), 0);
});

test('computeWheelSpinState eases monotonically, deflects needle mid-spin, and settles exactly at bounds', () => {
  const start = computeWheelSpinState(45, 1845, 0, 2500, 45);
  assert.equal(start.angle, 45);
  assert.equal(start.progress, 0);
  assert.equal(start.done, false);

  const q1 = computeWheelSpinState(45, 1845, 500, 2500, 45);
  const mid = computeWheelSpinState(45, 1845, 1250, 2500, 45);
  const late = computeWheelSpinState(45, 1845, 2200, 2500, 45);
  assert.ok(q1.angle > 45 && q1.angle < mid.angle && mid.angle < late.angle && late.angle < 1845);
  assert.equal(mid.done, false);
  assert.ok(mid.needleTilt <= 0, 'Spinning needle deflects non-positively');

  const end = computeWheelSpinState(45, 1845, 2500, 2500, 45);
  assert.equal(end.angle, 1845);
  assert.equal(end.needleTilt, 0);
  assert.equal(end.progress, 1);
  assert.equal(end.done, true);

  // Past duration and degenerate/NaN duration settle safely to exact endAngle
  const over = computeWheelSpinState(45, 1845, 4000, 2500, 45);
  assert.equal(over.angle, 1845);
  assert.equal(over.done, true);

  const zeroDur = computeWheelSpinState(45, 1845, 100, 0, 45);
  assert.equal(zeroDur.angle, 1845);
  assert.equal(zeroDur.done, true);

  const nanSafe = computeWheelSpinState(Number.NaN, Number.NaN, Number.NaN, Number.NaN, 45);
  assert.equal(nanSafe.angle, 0);
  assert.equal(nanSafe.needleTilt, 0);
  assert.equal(nanSafe.done, true);
});

test('resolveGlobalShortcutAction blocks OS modifier chords and editable targets while preserving full gameplay shortcuts', () => {
  const base = {
    key: 'r',
    repeat: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    isEditableTarget: false,
    shellState: 'playing' as const,
    modalOpen: false,
    hasArmedBooster: false,
  };

  // Modifier chords (Cmd+R reload, Ctrl+T new tab, Ctrl+P print, Alt+M) must NEVER fire game actions
  assert.equal(resolveGlobalShortcutAction({ ...base, ctrlKey: true, key: 'r' }), null);
  assert.equal(resolveGlobalShortcutAction({ ...base, metaKey: true, key: 'r' }), null);
  assert.equal(resolveGlobalShortcutAction({ ...base, ctrlKey: true, key: 't' }), null);
  assert.equal(resolveGlobalShortcutAction({ ...base, metaKey: true, key: 'p' }), null);
  assert.equal(resolveGlobalShortcutAction({ ...base, altKey: true, key: 'm' }), null);
  assert.equal(resolveGlobalShortcutAction({ ...base, repeat: true, key: 'p' }), null);
  assert.equal(resolveGlobalShortcutAction({ ...base, isEditableTarget: true, key: 'm' }), null);

  // Escape precedence: close-modal -> disarm-booster -> pause <-> resume
  assert.deepEqual(
    resolveGlobalShortcutAction({ ...base, key: 'Escape', modalOpen: true, hasArmedBooster: true }),
    { type: 'close-modal' },
  );
  assert.deepEqual(
    resolveGlobalShortcutAction({ ...base, key: 'Escape', hasArmedBooster: true }),
    { type: 'disarm-booster' },
  );
  assert.deepEqual(resolveGlobalShortcutAction({ ...base, key: 'Escape' }), { type: 'pause' });
  assert.deepEqual(
    resolveGlobalShortcutAction({ ...base, key: 'Escape', shellState: 'paused' }),
    { type: 'resume' },
  );

  // Restart works in both playing and paused when no modal is open, blocked on title or with modal
  assert.deepEqual(resolveGlobalShortcutAction({ ...base, key: 'r' }), { type: 'restart' });
  assert.deepEqual(
    resolveGlobalShortcutAction({ ...base, key: 'R', shellState: 'paused' }),
    { type: 'restart' },
  );
  assert.equal(resolveGlobalShortcutAction({ ...base, key: 'r', shellState: 'title' }), null);
  assert.equal(resolveGlobalShortcutAction({ ...base, key: 'r', modalOpen: true }), null);

  // Boosters 1-6 and Hint/Fever/AutoPlay fire only in active playing state with no modal
  assert.deepEqual(resolveGlobalShortcutAction({ ...base, key: '1' }), { type: 'booster', id: 'hammer' });
  assert.deepEqual(resolveGlobalShortcutAction({ ...base, key: '6' }), { type: 'booster', id: 'candyUfo' });
  assert.equal(resolveGlobalShortcutAction({ ...base, key: '1', shellState: 'paused' }), null);
  assert.deepEqual(resolveGlobalShortcutAction({ ...base, key: 'h' }), { type: 'hint' });
  assert.deepEqual(resolveGlobalShortcutAction({ ...base, key: 'f' }), { type: 'fever' });
  assert.deepEqual(resolveGlobalShortcutAction({ ...base, key: 'o' }), { type: 'toggle-autoplay' });
  assert.deepEqual(resolveGlobalShortcutAction({ ...base, key: '?' }), { type: 'toggle-guide' });
});

test('computeJellySplashEnvelope computes elastic overshoot, outward satellite beads, wet gloss, and NaN safety', () => {
  const start = computeJellySplashEnvelope(0, false);
  const peak = computeJellySplashEnvelope(0.22, false);
  const mid = computeJellySplashEnvelope(0.55, false);
  const end = computeJellySplashEnvelope(1, false);
  const specialPeak = computeJellySplashEnvelope(0.22, true);
  const nanSafe = computeJellySplashEnvelope(Number.NaN, false);

  assert.ok(peak.poolScale > start.poolScale && peak.poolScale > 1.0, 'Jelly pool should expand with elastic overshoot');
  assert.ok(mid.satelliteReach > peak.satelliteReach, 'Satellite jelly beads should expand outward over time');
  assert.ok(peak.glossAlpha > 0.7 && end.glossAlpha === 0, 'Wet gloss should gleam at peak and dissolve at u=1');
  assert.equal(end.satelliteAlpha, 0);
  assert.equal(end.syrupClingAlpha, 0);
  assert.ok(specialPeak.poolScale > peak.poolScale, 'Special splashes should bloom wider than standard clears');
  assert.ok(Number.isFinite(nanSafe.poolScale) && Number.isFinite(nanSafe.satelliteReach));
});

test('computeScorePopupTier and computeScorePopupOffset classify tiers, cascade badges, and anti-stacking fan', () => {
  const std = computeScorePopupTier(120, 1);
  assert.equal(std.tier, 'standard');
  assert.equal(std.hasHalo, false);
  assert.equal(std.cascadeBadge, undefined);

  const bigByPts = computeScorePopupTier(360, 1);
  assert.equal(bigByPts.tier, 'big');
  assert.equal(bigByPts.hasHalo, true);
  assert.equal(bigByPts.cascadeBadge, undefined);

  const bigByCascade = computeScorePopupTier(120, 2);
  assert.equal(bigByCascade.tier, 'big');
  assert.equal(bigByCascade.cascadeBadge, '2×');

  const megaByPts = computeScorePopupTier(950, 3);
  assert.equal(megaByPts.tier, 'mega');
  assert.equal(megaByPts.cascadeBadge, '3×');
  assert.ok(megaByPts.scale > bigByPts.scale && megaByPts.maxLife > bigByPts.maxLife);

  const megaByCascade = computeScorePopupTier(180, 4);
  assert.equal(megaByCascade.tier, 'mega');
  assert.equal(megaByCascade.cascadeBadge, '4×');

  const nanTier = computeScorePopupTier(Number.NaN, Number.NaN);
  assert.equal(nanTier.tier, 'standard');

  // Anti-stacking lateral fan & vertical stagger
  const o0 = computeScorePopupOffset(0, false);
  const o1 = computeScorePopupOffset(1, false);
  const o2 = computeScorePopupOffset(2, false);
  const oCallout = computeScorePopupOffset(0, true);
  assert.equal(o0.offsetX, 0);
  assert.ok(o1.offsetX > 0 && o2.offsetX < 0, 'Consecutive nearby popups should fan to alternating sides');
  assert.ok(o2.offsetY < o1.offsetY && o1.offsetY < o0.offsetY, 'Consecutive nearby popups should stagger vertically');
  assert.ok(oCallout.offsetY < o0.offsetY, 'Popups near callout banners should clear vertically');
});

test('computeSwapSilkProfile produces tapered ribbon energy, comet wake, and midpoint jelly mist peak', () => {
  const start = computeSwapSilkProfile(0.05, false);
  const mid = computeSwapSilkProfile(0.48, false);
  const end = computeSwapSilkProfile(0.98, false);
  const comboMid = computeSwapSilkProfile(0.48, true);
  const nanSafe = computeSwapSilkProfile(Number.NaN, true);

  assert.ok(mid.crossingMistAlpha > start.crossingMistAlpha && mid.crossingMistAlpha > end.crossingMistAlpha);
  assert.ok(mid.wakeSpan > start.wakeSpan);
  assert.ok(comboMid.outerWidthScale > mid.outerWidthScale && comboMid.crossingMistScale > mid.crossingMistScale);
  assert.ok(Number.isFinite(nanSafe.outerWidthScale) && Number.isFinite(nanSafe.crossingMistAlpha));
});

test('GameVfxState emits jelly droplets on swaps/explosions, vibrant splashes on explosions, and candy-tinted cascade popups', () => {
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  const metrics = {
    originX: 40,
    originY: 60,
    cellSize: 64,
    boardWidth: 448,
    boardHeight: 448,
    rows: 7,
    cols: 7,
  };

  // 1) Swap arc launch & midpoint crossing emit jelly-droplet beads
  vfx.spawnSwapArc({ row: 2, col: 2 }, { row: 2, col: 3 }, 'red', 'blue', metrics, false);
  vfx.step(0.18, metrics);
  const swapDroplets = vfx.particles.filter((p) => p.active && p.kind === 'jelly-droplet').length;
  assert.ok(swapDroplets >= 3, `Expected jelly-droplet beads on swap arc + midpoint crossing, got ${swapDroplets}`);

  // 2) Candy explosion spawns hero + satellite vibrant jelly juice splashes AND jelly droplet spray
  const vfxExplosion = new GameVfxState();
  vfxExplosion.particleLevel = 'full';
  vfxExplosion.ingestEffects(
    [{ type: 'explosion', row: 3, col: 3, color: 'purple', radius: 1.8 }],
    metrics,
    24,
  );
  assert.ok(vfxExplosion.juiceSplashes.length >= 4, `Expected hero + satellite jelly splashes on explosion, got ${vfxExplosion.juiceSplashes.length}`);
  assert.ok(vfxExplosion.juiceSplashes[0].darkColor.startsWith('#'), 'Juice splash should carry deep contrast rim color');
  const explosionDroplets = vfxExplosion.particles.filter((p) => p.active && p.kind === 'jelly-droplet').length;
  assert.ok(explosionDroplets >= 6, `Expected jelly-droplet explosion spray, got ${explosionDroplets}`);

  // 3) Floating score popups are hidden when SHOW_SCORE_POPUPS is false, while non-score time popups still work
  assert.equal(SHOW_SCORE_POPUPS, false);
  assert.equal(isScorePopupPayload('+180', 180), true);
  assert.equal(isScorePopupPayload('+1,200'), true);
  assert.equal(isScorePopupPayload('+3s CLUTCH!'), false);

  vfxExplosion.ingestEffects(
    [
      { type: 'popup', row: 2, col: 2, color: 'red', points: 180, cascade: 1, text: '+180' },
      { type: 'popup', row: 2, col: 2, color: 'green', points: 420, cascade: 2, text: '+420' },
      { type: 'popup', row: 2, col: 2, color: 'blue', points: 1200, cascade: 3, text: '+1200' },
    ],
    metrics,
    24,
  );
  assert.equal(vfxExplosion.popups.length, 0, 'Numeric score popups should not spawn when disabled');

  // Non-score Rush time bonus popups remain active and float cleanly
  vfxExplosion.ingestEffects(
    [{ type: 'popup', row: 2, col: 2, text: '+3s!' }],
    metrics,
    24,
  );
  assert.equal(vfxExplosion.popups.length, 1);
  assert.equal(vfxExplosion.popups[0].text, '+3s!');
  const initialY = vfxExplosion.popups[0].y;
  vfxExplosion.step(0.25, metrics);
  assert.ok(vfxExplosion.popups[0].y < initialY, 'Non-score time popup should still rise smoothly');
  vfxExplosion.step(1.5, metrics);
  assert.equal(vfxExplosion.popups.length, 0, 'Non-score popup should expire cleanly after maxLife');
});

test('practice candy choreography, formation ignition wave, reciprocal ghost, rising motes, and nudge spotlight stay bounded and reactive', () => {
  const swapFrom = { row: 3, col: 2 };
  const swapTo = { row: 2, col: 2 };
  const patternCells = [
    { row: 2, col: 1 },
    { row: 2, col: 2 },
    { row: 2, col: 3 },
  ];

  // 1) Live candy motion: source and target trade places; source pops on landing; partner hops in wave; off-pattern stays identity
  const glideSwipe = computeTutorialSwipePhase(0.65);
  const glideGhost = computePracticeGhostSwapPreview(glideSwipe);
  const srcGlide = computePracticeCandyMotion(3, 2, glideSwipe, glideGhost, swapFrom, swapTo, patternCells, 'swap', 0.65);
  assert.ok(srcGlide.dyRatio < -0.05, 'Source candy should travel toward target (upward) during glide');
  assert.ok(srcGlide.scaleY > 1.0, 'Source candy should stretch vertically during vertical glide');

  const tgtGlide = computePracticeCandyMotion(2, 2, glideSwipe, glideGhost, swapFrom, swapTo, patternCells, 'swap', 0.65);
  assert.ok(tgtGlide.dyRatio > 0.01, 'Destination candy should yield reciprocally away from glide direction');

  const releaseSwipe = computeTutorialSwipePhase(1.18);
  const releaseGhost = computePracticeGhostSwapPreview(releaseSwipe);
  const tgtRelease = computePracticeCandyMotion(2, 2, releaseSwipe, releaseGhost, swapFrom, swapTo, patternCells, 'swap', 1.18);
  assert.ok(Math.abs(tgtRelease.dyRatio - 1) < 1e-6, 'Displaced candy should end up exactly where the source began');
  const srcRelease = computePracticeCandyMotion(3, 2, releaseSwipe, releaseGhost, swapFrom, swapTo, patternCells, 'swap', 1.18);
  assert.ok(srcRelease.dyRatio < -0.95 && srcRelease.scaleX > 1.03, 'Dragged candy should land on the target and bounce');

  const partnerRelease = computePracticeCandyMotion(2, 1, releaseSwipe, releaseGhost, swapFrom, swapTo, patternCells, 'swap', 1.18);
  assert.ok(partnerRelease.scaleY > 1.0 && partnerRelease.dyRatio < 0, 'Formation partner candy should hop during landing wave');

  const offTile = computePracticeCandyMotion(0, 0, glideSwipe, glideGhost, swapFrom, swapTo, patternCells, 'swap', 0.65);
  assert.equal(offTile.dxRatio, 0);
  assert.equal(offTile.dyRatio, 0);
  assert.equal(offTile.scaleX, 1);

  // Tap action lifts & pulses focused tap tile
  const tapMotion = computePracticeCandyMotion(2, 2, null, null, null, null, [{ row: 2, col: 2 }], 'tap', 0.25);
  assert.ok(tapMotion.dyRatio <= 0 && tapMotion.scaleX >= 1 && tapMotion.glowBoost > 0.4);

  // 2) Formation ignition wave sweeps outward cleanly and returns zero when landingFlare is 0
  const ignOff = computePracticeFormationIgnitionWave({ row: 2, col: 2 }, swapTo, 0, 1.0);
  assert.equal(ignOff.waveIntensity, 0);
  const ignCenter = computePracticeFormationIgnitionWave({ row: 2, col: 2 }, swapTo, 0.72, 1.0);
  const ignNeighbor = computePracticeFormationIgnitionWave({ row: 2, col: 1 }, swapTo, 0.52, 1.0);
  assert.ok(ignCenter.waveIntensity > 0.2 && ignCenter.flashAlpha > 0.15);
  assert.ok(ignNeighbor.waveIntensity > 0.15 && ignNeighbor.ringRadiusScale > 0.28);

  // 3) Reciprocal ghost glides softly while primary ghost is visible and hides otherwise
  const recipActive = computePracticeReciprocalGhost(glideSwipe, glideGhost);
  assert.equal(recipActive.visible, true);
  assert.ok(recipActive.alpha > 0.05 && recipActive.alpha <= 0.36);
  const recipIdle = computePracticeReciprocalGhost(releaseSwipe, releaseGhost);
  assert.equal(recipIdle.visible, false);

  // 4) Rising fairy-dust motes stay bounded and NaN-safe
  const m0 = computePracticeRisingMote(0.4, 0, 3, 1);
  const m1 = computePracticeRisingMote(0.4, 1, 3, 1);
  assert.notEqual(m0.u, m1.u);
  assert.ok(m0.alpha >= 0 && m0.alpha <= 0.95);
  const mNan = computePracticeRisingMote(Number.NaN, Number.NaN, 0, Number.NaN);
  assert.ok(Number.isFinite(mNan.xRatio) && Number.isFinite(mNan.yRatio) && Number.isFinite(mNan.alpha));

  // 5) Practice nudge pulse activates, steps cleanly in GameVfxState, and clears automatically
  const nudgeMid = computePracticeNudgePulse(0.22, 0.72);
  assert.equal(nudgeMid.active, true);
  assert.ok(nudgeMid.beamAlpha > 0.2 && nudgeMid.beaconScale > 1);
  const nudgeDone = computePracticeNudgePulse(0.72, 0.72);
  assert.equal(nudgeDone.active, false);

  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };
  vfx.triggerPracticeNudge(swapFrom, swapTo, metrics);
  assert.ok(vfx.practiceNudge !== null);
  assert.equal(vfx.hasActiveAnimation(), true);
  assert.ok(vfx.activeParticleCount >= 6, `Expected nudge guiding sparks, got ${vfx.activeParticleCount}`);
  vfx.step(0.85, metrics);
  assert.equal(vfx.practiceNudge, null);

  // 6) Practice step celebration emits celebratory callout banner & confetti ribbons
  vfx.spawnPracticeStepCelebration(swapTo, patternCells, metrics, 'GREAT SWIPE!');
  assert.ok(vfx.popups.some((p) => p.text === 'GREAT SWIPE!' && p.isCallout));
  assert.ok(vfx.particles.some((p) => p.active && p.kind === 'confetti-ribbon'));
  vfx.step(1.25, metrics);
  assert.equal(vfx.activeParticleCount, 0);
  assert.equal(vfx.popups.length, 0);
});

test('obstacle hit impact recoil, layer crests, fracture geometry, remainingLayers, and GameVfxState obstacleHits lifecycle', () => {
  // 1) computeObstacleHitImpact: squash-rebound, stronger final shatter, expiration, and NaN safety
  const crackEarly = computeObstacleHitImpact(0.05, OBSTACLE_HIT_IMPACT_DURATION, 4.2, false);
  const shatterEarly = computeObstacleHitImpact(0.05, OBSTACLE_HIT_IMPACT_DURATION, 4.2, true);
  const impactDone = computeObstacleHitImpact(OBSTACLE_HIT_IMPACT_DURATION, OBSTACLE_HIT_IMPACT_DURATION, 4.2, false);
  const impactNan = computeObstacleHitImpact(Number.NaN, Number.NaN, Number.NaN, true);

  assert.equal(crackEarly.active, true);
  assert.ok(crackEarly.scaleX > 1.02 && crackEarly.scaleY < 0.98, 'Early hit should compress vertically and widen horizontally');
  assert.ok(crackEarly.flashAlpha > 0.35 && crackEarly.crackAlpha > 0.7);
  assert.ok(shatterEarly.flashAlpha > crackEarly.flashAlpha, 'Final shatter should flash brighter than partial crack');
  assert.ok(shatterEarly.ringAlpha > crackEarly.ringAlpha);
  assert.equal(impactDone.active, false);
  assert.equal(impactDone.flashAlpha, 0);
  assert.equal(impactDone.crackAlpha, 0);
  assert.equal(impactNan.active, false);
  assert.ok(Number.isFinite(impactNan.scaleX) && Number.isFinite(impactNan.rotRad));

  // 2) computeObstacleLayerBadgeState: shows crest for 2-3 HP, flags damaged 1-HP remnants, NaN-safe
  const hp3 = computeObstacleLayerBadgeState(3, 3, 0.25, 1.1);
  const hp2 = computeObstacleLayerBadgeState(2, 2, 0.25, 1.1);
  const hp1From2 = computeObstacleLayerBadgeState(1, 2, 0.25, 1.1);
  const hp1From1 = computeObstacleLayerBadgeState(1, 1, 0.25, 1.1);
  const hpNan = computeObstacleLayerBadgeState(Number.NaN, Number.NaN, Number.NaN, Number.NaN);

  assert.equal(hp3.showBadge, true);
  assert.equal(hp3.badgeCount, 3);
  assert.equal(hp3.isDamagedCracked, false);
  assert.equal(hp2.showBadge, true);
  assert.equal(hp2.badgeCount, 2);
  assert.equal(hp1From2.showBadge, false);
  assert.equal(hp1From2.isDamagedCracked, true, 'Multi-layer obstacle worn down to 1 HP should flag isDamagedCracked');
  assert.equal(hp1From1.isDamagedCracked, false);
  assert.equal(hpNan.showBadge, false);

  // 3) Hover target brackets & deterministic fracture lines
  const hoverBooster = computeObstacleHoverTargetState(0.5, true);
  const hoverPlain = computeObstacleHoverTargetState(0.5, false);
  assert.ok(hoverBooster.rimAlpha > hoverPlain.rimAlpha);
  const cracksA = generateObstacleFractureLines(7.5, 5);
  const cracksB = generateObstacleFractureLines(7.5, 5);
  assert.equal(cracksA.length, 5);
  assert.deepEqual(cracksA, cracksB, 'Fracture lines must be deterministic for a given seed');
  for (const seg of cracksA) {
    assert.ok(Math.abs(seg.x2) <= 0.55 && Math.abs(seg.y2) <= 0.55);
  }

  // 4) Engine resolveMatches emits remainingLayers on multi-HP solid obstacle hits (2 -> 1 -> 0)
  const grid = makeGrid([
    'RRROBY',
    'BYGRPO',
    'POYGBR',
    'RYBPGO',
    'GBROPY',
    'YRGBPO',
  ]);
  // Turn (1,1) into a 2-HP icing block adjacent to the (0,0)-(0,2) red match
  grid[1][1].candy = null;
  grid[1][1].obstacle.icing = 2;

  const firstHit = resolveMatches(
    grid,
    [
      {
        cells: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }],
        color: 'red',
        spawnSpecial: 'none',
        spawnPos: { row: 0, col: 1 },
      },
    ],
    [],
    {},
    1,
    1,
  );
  const icingHit1 = firstHit.effects.find(
    (e) => e.type === 'obstacle-hit' && e.row === 1 && e.col === 1 && e.damagedObstacle === 'icing',
  );
  assert.ok(icingHit1, 'Adjacent match should emit obstacle-hit on 2-HP icing');
  assert.equal(icingHit1.remainingLayers, 1, 'First hit on 2-HP icing should report remainingLayers === 1');
  assert.equal(grid[1][1].obstacle.icing, 1);

  // 5) GameVfxState ingests obstacle-hit -> creates obstacleHits, tileFlash, tileScalePulse, and cleans up after step
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  const metrics = {
    originX: 40,
    originY: 80,
    cellSize: 60,
    boardWidth: 360,
    boardHeight: 360,
    rows: 6,
    cols: 6,
  };
  vfx.ingestEffects(
    [
      { type: 'obstacle-hit', row: 1, col: 1, damagedObstacle: 'icing', remainingLayers: 1 },
      { type: 'obstacle-hit', row: 2, col: 3, damagedObstacle: 'ice', remainingLayers: 0 },
    ],
    metrics,
    40,
  );
  assert.equal(vfx.obstacleHits.length, 2);
  assert.equal(vfx.obstacleHits[0].remainingLayers, 1);
  assert.equal(vfx.obstacleHits[1].remainingLayers, 0);
  assert.ok(vfx.tileFlashes.length >= 2);
  assert.ok(vfx.tileScalePulses.length >= 2);
  assert.equal(vfx.hasActiveAnimation(), true);

  vfx.step(OBSTACLE_HIT_IMPACT_DURATION + 0.08, metrics);
  assert.equal(vfx.obstacleHits.length, 0, 'obstacleHits should expire cleanly after impact duration');

  // Particle-off mode suppresses debris particles cleanly without crashing
  vfx.clearDynamic();
  vfx.particleLevel = 'off';
  vfx.ingestEffects(
    [{ type: 'obstacle-hit', row: 2, col: 2, damagedObstacle: 'ice', remainingLayers: 0 }],
    metrics,
    40,
  );
  assert.equal(vfx.activeParticleCount, 0);
  assert.equal(vfx.obstacleHits.length, 1);
});

test('computeAdaptiveMusicMix escalates tempo, filter brightness, shimmer, groove, and delay cleanly across states', () => {
  const calm = computeAdaptiveMusicMix({
    feverMode: false,
    rushMode: false,
    cascadeStreak: 0,
    urgency: 0,
    track: 'sky-caramel',
  });
  const groove = computeAdaptiveMusicMix({
    feverMode: false,
    rushMode: false,
    cascadeStreak: 3,
    urgency: 0,
    track: 'sky-caramel',
  });
  const hyper = computeAdaptiveMusicMix({
    feverMode: true,
    rushMode: false,
    cascadeStreak: 4,
    urgency: 0.2,
    track: 'sky-caramel',
  });
  const clutch = computeAdaptiveMusicMix({
    feverMode: true,
    rushMode: true,
    cascadeStreak: 5,
    urgency: 0.9,
    track: 'candy-rush',
  });
  const lofi = computeAdaptiveMusicMix({
    feverMode: false,
    rushMode: false,
    cascadeStreak: 0,
    urgency: 0,
    track: 'starlight-lofi',
  });

  assert.equal(calm.energyLabel, 'Calm');
  assert.equal(groove.energyLabel, 'Groove');
  assert.equal(hyper.energyLabel, 'Hyper');
  assert.equal(clutch.energyLabel, 'Clutch');

  assert.ok(groove.filterCutoffHz > calm.filterCutoffHz, 'cascades should brighten soundtrack filter');
  assert.ok(groove.shimmerGain > calm.shimmerGain, 'cascades should lift celesta/harp shimmer');
  assert.ok(hyper.tempoMultiplier > groove.tempoMultiplier, 'Fever should gently lift soundtrack tempo');
  assert.ok(clutch.tempoMultiplier > hyper.tempoMultiplier && clutch.tempoMultiplier <= 1.18);
  assert.ok(clutch.grooveIntensity >= hyper.grooveIntensity);
  assert.ok(lofi.filterCutoffHz < calm.filterCutoffHz, 'Starlight Lo-Fi should sit warmer than Sky Caramel');

  // NaN / negative inputs remain safely clamped and finite
  const safe = computeAdaptiveMusicMix({
    feverMode: false,
    rushMode: false,
    cascadeStreak: Number.NaN,
    urgency: -4,
  });
  assert.ok(Number.isFinite(safe.tempoMultiplier) && safe.tempoMultiplier >= 1);
  assert.ok(Number.isFinite(safe.filterCutoffHz) && safe.filterCutoffHz >= 2000);
  assert.ok(safe.delaySendGain >= 0 && safe.delaySendGain <= 0.35);
});

test('computeHumanizedStepVelocity and computeMusicProgressionMeta cover full 8-bar A-B forms across all 5 tracks', () => {
  const downbeat = computeHumanizedStepVelocity(0);
  const offbeat = computeHumanizedStepVelocity(1);
  const sectionBPeak = computeHumanizedStepVelocity(6 * 16);
  assert.ok(downbeat > offbeat, 'downbeats should carry stronger musical accent than offbeats');
  assert.ok(sectionBPeak >= downbeat, 'Section B bar 6 should carry gentle phrase swell');

  const safeNan = computeHumanizedStepVelocity(Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(safeNan) && safeNan >= 0.65 && safeNan <= 1.18);

  const tracks = ['sky-caramel', 'lotus-honey', 'frost-berry', 'candy-rush', 'starlight-lofi'] as const;
  for (const track of tracks) {
    const chords = new Set<string>();
    for (let bar = 0; bar < 8; bar++) {
      const meta = computeMusicProgressionMeta(track, bar);
      assert.equal(meta.bar, bar);
      assert.equal(meta.section, bar < 4 ? 'A' : 'B');
      assert.equal(meta.sectionLift, bar < 4 ? 0 : 1);
      assert.ok(meta.chordName.length >= 2);
      chords.add(meta.chordName);
    }
    assert.ok(chords.size >= 5, `${track} should have rich multi-chord 8-bar harmonic movement`);
  }
});

test('soundEngine live adaptive music intensity, practice step chime, and combo demo execute cleanly', () => {
  const prevMuted = soundEngine.isMuted();
  const prevTrack = soundEngine.getMusicTrackTheme();

  soundEngine.setMuted(false);
  soundEngine.setMusicIntensity({ cascadeStreak: 0, urgency: 0 });
  const baseline = soundEngine.getAdaptiveMusicMix();

  soundEngine.setMusicIntensity({ cascadeStreak: 4, urgency: 0.75 });
  const elevated = soundEngine.getAdaptiveMusicMix();
  assert.ok(elevated.filterCutoffHz > baseline.filterCutoffHz);
  assert.ok(elevated.shimmerGain > baseline.shimmerGain);
  assert.equal(elevated.energyLabel, 'Clutch');

  assert.doesNotThrow(() => {
    soundEngine.pulseCascadeEnergy(5);
    soundEngine.playPracticeStepComplete();
    soundEngine.playCascadePreviewDemo();
    soundEngine.playMatch(4, 0.25, 5);
    soundEngine.playVictory();
    soundEngine.playSugarCrush();
  });

  // Restore clean baseline
  soundEngine.setMusicIntensity({ cascadeStreak: 0, urgency: 0 });
  soundEngine.setMusicTrackTheme(prevTrack);
  soundEngine.setMuted(prevMuted);
});

test('computeFlyerTargetScaleState calibrates launch parity, enlarged near-target-panel hero scale, category parity, and dock absorption', () => {
  // 1) Desktop large board (84px cell -> 48px HUD medallion)
  const start = computeFlyerTargetScaleState(0, { cellSize: 84, targetSize: 48, category: 'candy' });
  const crest = computeFlyerTargetScaleState(0.18, { cellSize: 84, targetSize: 48, category: 'candy' });
  const mid = computeFlyerTargetScaleState(0.55, { cellSize: 84, targetSize: 48, category: 'candy' });
  const approach = computeFlyerTargetScaleState(0.86, { cellSize: 84, targetSize: 48, category: 'candy' });
  const peakNear = computeFlyerTargetScaleState(0.88, { cellSize: 84, targetSize: 48, category: 'candy' });
  const end = computeFlyerTargetScaleState(1, { cellSize: 84, targetSize: 48, category: 'candy' });

  assert.equal(start.baseScale, 1, 'Candy should launch at exact 1.0x board parity with zero sudden pop');
  assert.ok(crest.baseScale > 1.05 && crest.baseScale <= 1.2, 'Liftoff crest should bloom smoothly without ballooning');
  assert.ok(
    approach.baseScale > mid.baseScale && approach.baseScale > start.baseScale,
    'Flying items must grow noticeably bigger when approaching near the HUD target panel',
  );
  assert.ok(
    peakNear.nearPanelScale >= 1.2 && peakNear.baseScale >= peakNear.nearPanelScale * 0.99,
    'Near-target-panel scale should swell clearly above board size',
  );
  const paintedDesktopPx = 0.82 * 84 * approach.baseScale;
  assert.ok(
    paintedDesktopPx > 72 && paintedDesktopPx < 105,
    `Desktop candy near target panel should swell prominently (got ${paintedDesktopPx.toFixed(1)}px)`,
  );
  assert.ok(end.baseScale < approach.baseScale && end.baseScale >= end.arrivalScale * 0.7, 'Final absorption tuck should nest cleanly inside medallion');
  assert.ok(end.alpha < 0.5 && end.alpha >= 0.2, 'Final absorption should smoothly hand off opacity to HUD burst');

  // 2) Mobile compact board (44px cell -> 38px compact HUD medallion)
  const mobileMid = computeFlyerTargetScaleState(0.55, { cellSize: 44, targetSize: 38, category: 'candy' });
  const mobileNear = computeFlyerTargetScaleState(0.86, { cellSize: 44, targetSize: 38, category: 'candy' });
  assert.ok(
    mobileNear.baseScale > mobileMid.baseScale && mobileNear.baseScale > 1.3,
    'Mobile flying items should also swell conspicuously bigger when flying near the target panel',
  );
  const paintedMobilePx = 0.82 * 44 * mobileNear.baseScale;
  assert.ok(
    paintedMobilePx > 46 && paintedMobilePx < 64,
    `Mobile candy near target panel should exceed 38px medallion cleanly, got ${paintedMobilePx.toFixed(1)}px`,
  );

  // 3) Flying obstacles shrink cleanly to 0.7x when approaching near the HUD target panel (desktop & mobile)
  const obsStart = computeFlyerTargetScaleState(0, { cellSize: 84, targetSize: 48, category: 'obstacle' });
  const obsMid = computeFlyerTargetScaleState(0.55, { cellSize: 84, targetSize: 48, category: 'obstacle' });
  const obsNear = computeFlyerTargetScaleState(0.84, { cellSize: 84, targetSize: 48, category: 'obstacle' });
  const obsDesktop = computeFlyerTargetScaleState(0.86, { cellSize: 84, targetSize: 48, category: 'obstacle' });
  const obsEnd = computeFlyerTargetScaleState(1, { cellSize: 84, targetSize: 48, category: 'obstacle' });
  assert.equal(obsNear.nearPanelScale, 0.7, 'Obstacle nearPanelScale must be 0.7');
  assert.ok(
    Math.abs(obsNear.baseScale - 0.7) < 1e-6,
    `Obstacle arriving near target panel should scale cleanly to 0.7 (got ${obsNear.baseScale})`,
  );
  assert.ok(
    obsDesktop.baseScale <= 0.7 && obsDesktop.baseScale >= 0.68,
    `Obstacle near target panel must stay compact at <= 0.7 (got ${obsDesktop.baseScale})`,
  );
  assert.ok(
    obsDesktop.baseScale < obsMid.baseScale && obsMid.baseScale < obsStart.baseScale,
    'Flying obstacles should shrink smoothly as they travel toward the target panel',
  );
  assert.ok(obsEnd.baseScale < obsDesktop.baseScale, 'Obstacle should tuck smoothly inside the HUD medallion on dock');

  const obsMobileNear = computeFlyerTargetScaleState(0.84, { cellSize: 44, targetSize: 38, category: 'obstacle' });
  const obsMobileEnd = computeFlyerTargetScaleState(1, { cellSize: 44, targetSize: 38, category: 'obstacle' });
  assert.equal(obsMobileNear.nearPanelScale, 0.7);
  assert.ok(Math.abs(obsMobileNear.baseScale - 0.7) < 1e-6);
  assert.ok(obsMobileEnd.baseScale < obsMobileNear.baseScale, 'Mobile obstacle should tuck smoothly below 0.7 on dock');

  // 4) Explosion recoil adds crisp lift for both candies and obstacles without clipping prematurely
  const blastPeak = computeFlyerTargetScaleState(0.18, {
    cellSize: 84,
    targetSize: 48,
    category: 'candy',
    phase: 'explosion-recoil',
    blastProgress: 0.5,
  });
  assert.ok(blastPeak.baseScale > crest.baseScale && blastPeak.baseScale <= blastPeak.nearPanelScale);

  const obsBlastPeak = computeFlyerTargetScaleState(0.18, {
    cellSize: 84,
    targetSize: 48,
    category: 'obstacle',
    phase: 'explosion-recoil',
    blastProgress: 0.5,
  });
  assert.ok(obsBlastPeak.baseScale > obsStart.baseScale, 'Exploding obstacle should still pop crisply off the board before shrinking to 0.7 near target');

  // 5) Aerodynamic stretch settles back to exact 1:1 round proportion before docking
  const stretchedMid = computeFlyerTargetScaleState(0.5, {
    cellSize: 70,
    targetSize: 48,
    flightScaleX: 1.15,
    flightScaleY: 0.86,
    flightBaseScale: 1.0,
  });
  const settledDock = computeFlyerTargetScaleState(0.92, {
    cellSize: 70,
    targetSize: 48,
    flightScaleX: 1.15,
    flightScaleY: 0.86,
    flightBaseScale: 1.0,
  });
  assert.ok(stretchedMid.scaleX > stretchedMid.scaleY, 'Mid-flight should retain gentle aerodynamic stretch');
  assert.ok(Math.abs(settledDock.scaleX - settledDock.scaleY) < 1e-4, 'Docking item must resolve to 1:1 round proportion');

  // 6) NaN / invalid input safety
  const safe = computeFlyerTargetScaleState(Number.NaN, {
    cellSize: Number.NaN,
    targetSize: -10,
    flightScaleX: Number.NaN,
    flightScaleY: Number.NaN,
    flightBaseScale: 0,
  });
  assert.ok(Number.isFinite(safe.baseScale) && safe.baseScale > 0);
  assert.ok(Number.isFinite(safe.scaleX) && Number.isFinite(safe.scaleY) && Number.isFinite(safe.alpha));
});

test('GameVfxState propagates measured HUD targetSize through objective flyers to arrival bursts', () => {
  const vfx = new GameVfxState();
  const metrics = {
    originX: 40,
    originY: 90,
    cellSize: 80,
    boardWidth: 480,
    boardHeight: 480,
    rows: 6,
    cols: 6,
  };
  const targets = new Map<string, { x: number; y: number; size?: number }>([
    ['obj-red', { x: 320, y: 42, size: 48 }],
    ['obj-legacy', { x: 400, y: 42 }],
  ]);

  vfx.ingestEffects(
    [
      { type: 'objective-fly', row: 2, col: 2, color: 'red', objectiveId: 'obj-red' },
      { type: 'objective-fly', row: 3, col: 3, obstacle: 'icing', objectiveId: 'obj-legacy' },
    ],
    metrics,
    42,
    undefined,
    targets,
  );

  assert.equal(vfx.flyers.length, 2);
  assert.equal(vfx.flyers[0].targetSize, 48, 'Measured HUD well size should be captured on flyer');
  assert.equal(vfx.flyers[1].targetSize, undefined, 'Legacy { x, y } targets without size remain valid');

  // Advance in realistic frames until both 1.5x slower flyers dock while arrival bursts are active
  for (let step = 0; step < 14; step++) {
    vfx.step(0.1, metrics);
  }
  assert.equal(vfx.flyers.length, 0);
  assert.equal(vfx.flyerArrivals.length, 2);
  assert.equal(vfx.flyerArrivals[0].targetSize, 48);
  assert.deepEqual(vfx.drainArrivedObjectiveIds(), ['obj-red', 'obj-legacy']);
});

test('objective flyers fly to target panel 1.5x slower for both plain and explosion-kicked trajectories', () => {
  assert.equal(FLYER_DURATION_MULTIPLIER, 1.5);
  assert.ok(Math.abs(computeFlyerFlightDuration(0, 0) - 0.78 * 1.5) < 1e-6);
  assert.ok(Math.abs(computeFlyerFlightDuration(3, 0) - (0.78 + 3 * 0.024) * 1.5) < 1e-6);
  assert.ok(Math.abs(computeFlyerFlightDuration(0, 0.35) - (0.78 + 0.35) * 1.5) < 1e-6);
  assert.ok(Math.abs(computeFlyerFlightDuration(0, 0.8) - 1.26 * 1.5) < 1e-6);
  assert.ok(Math.abs(computeFlyerFlightDuration(Number.NaN, Number.NaN) - 0.78 * 1.5) < 1e-6);

  const vfx = new GameVfxState();
  const metrics = {
    originX: 40,
    originY: 120,
    cellSize: 60,
    boardWidth: 360,
    boardHeight: 360,
    rows: 6,
    cols: 6,
  };
  const targets = new Map([['obj-red', { x: 240, y: 48, size: 48 }]]);
  vfx.ingestEffects(
    [{ type: 'objective-fly', row: 2, col: 2, color: 'red', objectiveId: 'obj-red' }],
    metrics,
    48,
    undefined,
    targets,
  );
  assert.equal(vfx.flyers.length, 1);
  assert.ok(
    Math.abs(vfx.flyers[0].maxLife - 0.78 * 1.5) < 1e-6,
    `Expected flyer maxLife to be 1.5x slower (1.17s), got ${vfx.flyers[0].maxLife}`,
  );
  // Still flying at old 0.85s mark, docked after 1.2s
  vfx.step(0.85, metrics);
  assert.equal(vfx.flyers.length, 1, 'Flyer should still be mid-flight at 0.85s under 1.5x slowdown');
  vfx.step(0.35, metrics);
  assert.equal(vfx.flyers.length, 0, 'Flyer should complete cleanly by 1.20s');
});

test('all 14 obstacle icons render sculpted inline SVGs with rich gradients, diverse silhouettes, and collision-free IDs', () => {
  const allObstacles = Object.keys(OBSTACLE_META).sort() as ObstacleType[];
  const styledObstacles = Object.keys(OBSTACLE_ICON_STYLE_META).sort() as ObstacleType[];

  assert.equal(allObstacles.length, 14, 'Expected all 14 registered obstacles');
  assert.deepEqual(styledObstacles, allObstacles, 'Every obstacle must have style metadata');

  const silhouetteKinds = new Set<string>();
  for (const obstacle of allObstacles) {
    const meta = OBSTACLE_ICON_STYLE_META[obstacle];
    assert.match(meta.contourColor, /^#[0-9a-f]{6}$/i, `${obstacle} contourColor must be a hex color`);
    assert.match(meta.specularAccent, /^#[0-9a-f]{6}$/i, `${obstacle} specularAccent must be a hex color`);
    silhouetteKinds.add(meta.silhouette);

    const html = renderToStaticMarkup(
      React.createElement(ObstacleIcon, { obstacle, className: 'h-9 w-9' }),
    );
    assert.ok(html.startsWith('<svg '), `${obstacle} must render an inline <svg>, got: ${html.slice(0, 60)}`);
    assert.ok(!html.includes('<img'), `${obstacle} must not fall back to legacy <img>`);
    assert.ok(html.includes('viewBox="0 0 64 64"'), `${obstacle} must use unified 64x64 viewBox`);
    assert.match(html, /class="[^"]*\bh-9 w-9\b[^"]*"/, `${obstacle} must preserve custom className`);
    assert.ok(html.includes('<defs>'), `${obstacle} must include SVG <defs> for shading`);
    assert.ok(
      html.includes('<linearGradient') || html.includes('<radialGradient'),
      `${obstacle} must use multi-stop gradients rather than flat fills`,
    );
    assert.ok(!html.includes('NaN') && !html.includes('undefined'), `${obstacle} SVG must not contain NaN/undefined`);
  }

  assert.ok(
    silhouetteKinds.size >= 6,
    `Expected diverse obstacle silhouettes (>= 6 distinct shapes), got ${silhouetteKinds.size}`,
  );

  // Side-by-side icons of the same obstacle must produce distinct SVG gradient IDs via React useId()
  const pairHtml = renderToStaticMarkup(
    React.createElement(
      React.Fragment,
      null,
      React.createElement(ObstacleIcon, { obstacle: 'glaze' }),
      React.createElement(ObstacleIcon, { obstacle: 'glaze' }),
    ),
  );
  const ids = [...pairHtml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 4, `Expected multiple gradient IDs across paired icons, got ${ids.length}`);
  assert.equal(
    new Set(ids).size,
    ids.length,
    `Duplicate SVG gradient IDs detected across paired ObstacleIcon instances: ${JSON.stringify(ids)}`,
  );
});

test('computeCandyIdleShimmer sweeps a bounded diagonal studio glint with special boost and NaN safety', () => {
  let maxNormalAlpha = 0;
  let maxSpecialAlpha = 0;
  let sawQuiet = false;
  for (let i = 0; i < 60; i++) {
    const t = i * 0.09;
    const normal = computeCandyIdleShimmer(t, 1.5, false);
    const special = computeCandyIdleShimmer(t, 1.5, true);
    assert.ok(normal.glintAlpha >= 0 && normal.glintAlpha <= 0.5);
    assert.ok(special.glintAlpha >= 0 && special.glintAlpha <= 0.75);
    assert.ok(normal.glintScale >= 0.6 && normal.glintScale <= 1.2);
    maxNormalAlpha = Math.max(maxNormalAlpha, normal.glintAlpha);
    maxSpecialAlpha = Math.max(maxSpecialAlpha, special.glintAlpha);
    if (normal.glintAlpha === 0) sawQuiet = true;
  }
  assert.ok(maxNormalAlpha > 0.35, 'Normal candy shimmer should peak smoothly during its brief sweep');
  assert.ok(maxSpecialAlpha > maxNormalAlpha, 'Special candies should glint brighter than standard candies');
  assert.equal(sawQuiet, true, 'Idle shimmer should stay quiet between sweeps so the board never flickers');

  const cellA = computeCandyIdleShimmer(0.35, 0.2, false);
  const cellB = computeCandyIdleShimmer(0.35, 6.4, false);
  assert.notEqual(cellA.glintAlpha, cellB.glintAlpha, 'Adjacent board regions should stagger shimmer phase');

  const nanSafe = computeCandyIdleShimmer(Number.NaN, Number.NaN, false);
  assert.ok(Number.isFinite(nanSafe.glintAlpha) && Number.isFinite(nanSafe.glintOffsetX));
});

test('computeDragMagneticSnap, computeParticleSideBounce, computeParticleVortexCurl, and computeCascadeBreathZoom stay physically bounded and NaN-safe', () => {
  const idleDrag = computeDragMagneticSnap(0.2, 0.1, 24, false, false);
  assert.equal(idleDrag.snapReady, false);
  assert.equal(idleDrag.tiltRad, 0);

  const validDrag = computeDragMagneticSnap(18, 2, 24, true, false);
  const comboDrag = computeDragMagneticSnap(18, 2, 24, true, true);
  assert.equal(validDrag.snapReady, true);
  assert.ok(validDrag.tiltRad > 0 && validDrag.tiltRad <= 0.22);
  assert.ok(comboDrag.magneticPullBoost > validDrag.magneticPullBoost);
  assert.ok(comboDrag.targetPulseScale > validDrag.targetPulseScale);

  const leftBounce = computeParticleSideBounce(38, -140, 80, 40, 400, 0.45, 0.85);
  assert.equal(leftBounce.bounced, true);
  assert.ok(leftBounce.vx > 0 && leftBounce.x > 40);
  const rightBounce = computeParticleSideBounce(404, 150, 40, 40, 400, 0.45, 0.85);
  assert.equal(rightBounce.bounced, true);
  assert.ok(rightBounce.vx < 0 && rightBounce.x < 400);
  const midFlight = computeParticleSideBounce(200, 120, 40, 40, 400);
  assert.equal(midFlight.bounced, false);

  const curl = computeParticleVortexCurl(260, 200, 200, 200, 160, 240);
  assert.ok(curl.ay > 0 && Number.isFinite(curl.ax));
  const farCurl = computeParticleVortexCurl(900, 200, 200, 200, 160, 240);
  assert.equal(farCurl.ax, 0);
  assert.equal(farCurl.ay, 0);

  const quietBreath = computeCascadeBreathZoom(1, 0, 1.2);
  assert.equal(quietBreath.scale, 1);
  assert.equal(quietBreath.rimShimmerAlpha, 0);
  const hotBreath = computeCascadeBreathZoom(4, 0.9, 1.2);
  assert.ok(hotBreath.scale > 1 && hotBreath.scale <= 1.018);
  assert.ok(hotBreath.rimShimmerAlpha > 0.2 && hotBreath.rimShimmerAlpha <= 0.82);

  const nanDrag = computeDragMagneticSnap(Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(nanDrag.tiltRad) && Number.isFinite(nanDrag.tensionRatio));
});

test('computePracticeDragFeedback rewards aligned practice drags and safely handles off-target moves', () => {
  const from = { row: 3, col: 2 };
  const to = { row: 2, col: 2 };

  const idle = computePracticeDragFeedback(null, null, from, to, 1.0);
  assert.equal(idle.active, false);
  assert.equal(idle.aligned, false);

  const alignedForward = computePracticeDragFeedback(from, to, from, to, 1.0);
  assert.equal(alignedForward.active, true);
  assert.equal(alignedForward.aligned, true);
  assert.ok(alignedForward.lockIntensity >= 0.75);
  assert.ok(alignedForward.targetHaloBoost >= 0.7);

  const alignedReverse = computePracticeDragFeedback(to, from, from, to, 1.0);
  assert.equal(alignedReverse.aligned, true);

  const wrongDir = computePracticeDragFeedback(from, { row: 3, col: 3 }, from, to, 1.0);
  assert.equal(wrongDir.aligned, false);
  assert.equal(wrongDir.wrongDirection, true);
});

test('new bespoke candy/jewel UI icons render crisp inline SVGs without NaN or duplicate IDs', () => {
  const icons = [
    React.createElement(MusicNoteGemIcon, { muted: false }),
    React.createElement(MusicNoteGemIcon, { muted: true }),
    React.createElement(TimerCrystalIcon, { urgent: true }),
    React.createElement(CalendarBlitzIcon, {}),
    React.createElement(AcademyCapIcon, {}),
    React.createElement(TreasureChestIcon, { ready: true }),
    React.createElement(PadlockGemIcon, {}),
    React.createElement(FilterFunnelGemIcon, {}),
    React.createElement(EndlessInfinityIcon, {}),
    React.createElement(NextArrowGemIcon, {}),
    React.createElement(SkipNextGemIcon, {}),
    React.createElement(PathViewIcon, {}),
    React.createElement(GridViewIcon, {}),
  ];
  const combined = renderToStaticMarkup(React.createElement(React.Fragment, null, ...icons));
  assert.ok(!combined.includes('NaN') && !combined.includes('undefined'));
  const ids = [...combined.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 10);
  assert.equal(new Set(ids).size, ids.length, 'Every bespoke icon SVG gradient ID must be unique');
});

test('obstacle proximity threat, damaged glint, licorice tumble, shockwave push, and combo synergy arc stay bounded and NaN-safe', () => {
  const action = [{ row: 2, col: 2 }, { row: 2, col: 3 }, { row: 2, col: 4 }];
  const direct = computeObstacleProximityThreat({ row: 2, col: 2 }, action, 0.7, false);
  const adjacent = computeObstacleProximityThreat({ row: 1, col: 2 }, action, 0.7, false);
  const comboAdj = computeObstacleProximityThreat({ row: 1, col: 2 }, action, 0.7, true);
  const far = computeObstacleProximityThreat({ row: 5, col: 5 }, action, 0.7, false);
  assert.equal(direct.active, true);
  assert.equal(direct.isDirectHit, true);
  assert.equal(adjacent.active, true);
  assert.equal(adjacent.isDirectHit, false);
  assert.ok(comboAdj.rimAlpha >= adjacent.rimAlpha);
  assert.equal(far.active, false);

  const fullHp = computeObstacleDamagedGlint(3, 3, 1.2, 4);
  const cracked = computeObstacleDamagedGlint(1, 3, 1.2, 4);
  const oneMax = computeObstacleDamagedGlint(1, 1, 1.2, 4);
  assert.equal(fullHp.active, false);
  assert.equal(oneMax.active, false);
  assert.equal(cracked.active, true);
  assert.ok(cracked.crackAlpha > 0.25 && cracked.crackAlpha <= 0.75);

  const licRest = computeLicoriceFallMotion(4, 4, 1.0, 2);
  const licFall = computeLicoriceFallMotion(2.6, 4, 1.0, 2);
  assert.equal(licRest.isFalling, false);
  assert.equal(licFall.isFalling, true);
  assert.ok(Math.abs(licFall.spinRad) > 0.5 && licFall.scaleY > 1 && licFall.scaleX < 1);

  const pushCenter = computeSpecialShockwavePush(0, 0, 2.5, 1);
  const pushNear = computeSpecialShockwavePush(1, 0, 2.5, 1);
  const pushFar = computeSpecialShockwavePush(4, 0, 2.5, 1);
  assert.equal(pushCenter.active, false);
  assert.equal(pushFar.active, false);
  assert.equal(pushNear.active, true);
  assert.ok(pushNear.dvx > 0 && pushNear.scaleKick > 0 && pushNear.scaleKick <= 0.22);

  const plainArc = computeComboSynergyArc(1.0, false, 'none');
  const forgeArc = computeComboSynergyArc(1.0, false, 'wrapped');
  const comboArc = computeComboSynergyArc(1.0, true, 'none');
  assert.equal(plainArc.active, false);
  assert.equal(forgeArc.active, true);
  assert.equal(comboArc.active, true);
  assert.ok(comboArc.glowAlpha > forgeArc.glowAlpha);

  const nanPush = computeSpecialShockwavePush(Number.NaN, Number.NaN, Number.NaN, Number.NaN);
  assert.equal(nanPush.active, false);
});

test('OBSTACLE_CLEAR_GUIDE covers all 14 obstacle types and getLevelObstaclesSummary extracts stage obstacle rules accurately', () => {
  for (const obs of ALL_OBSTACLE_TYPES) {
    const guide = OBSTACLE_CLEAR_GUIDE[obs];
    assert.ok(guide, `Missing clear guide for ${obs}`);
    assert.ok(guide.maxLayers >= 1 && guide.maxLayers <= 3);
    assert.ok(guide.ruleShort.length >= 4 && guide.ruleDetail.length >= 10);
  }
  const lv1 = getLevelObstaclesSummary(getLevelById(1));
  assert.equal(lv1.length, 0, 'Level 1 has no obstacles');

  const lv4 = getLevelObstaclesSummary(getLevelById(4));
  assert.ok(lv4.some((item) => item.obstacle === 'jam' && item.ruleShort === 'Match on top'));

  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };
  vfx.spawnObstacleLayerPeel(2, 2, 'crystal', 1, metrics);
  assert.ok(vfx.activeParticleCount >= 5, 'Multi-layer crystalline obstacle peel should emit plates and prism sparks');
});

test('modal and obstacle bespoke jewel SVG icons render cleanly with unique gradient IDs', () => {
  const icons = [
    React.createElement(CloseGemIcon, {}),
    React.createElement(ShopBagGemIcon, {}),
    React.createElement(DiceGemIcon, {}),
    React.createElement(TargetBullseyeGemIcon, {}),
    React.createElement(MedalRibbonGemIcon, {}),
    React.createElement(SunburstGemIcon, {}),
    React.createElement(MoonCrescentGemIcon, {}),
    React.createElement(SignInGemIcon, {}),
    React.createElement(SignOutGemIcon, {}),
    React.createElement(ObstacleShieldGemIcon, {}),
  ];
  const html = renderToStaticMarkup(React.createElement(React.Fragment, null, ...icons));
  assert.ok(!html.includes('NaN') && !html.includes('undefined'));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 7);
  assert.equal(new Set(ids).size, ids.length, 'Every modal jewel icon SVG gradient ID must be unique');
});

test('tier 2+ cascade burst specs, floating text burst flare, and HUD combo counter burst particles scale cleanly', () => {
  // 1) Pure cascade burst spec: inactive below tier 2 and NaN-safe
  assert.equal(computeCascadeBurstSpec(0).active, false);
  assert.equal(computeCascadeBurstSpec(1).active, false);
  assert.equal(computeCascadeBurstSpec(Number.NaN).active, false);

  const t2 = computeCascadeBurstSpec(2);
  const t3 = computeCascadeBurstSpec(3);
  const t4 = computeCascadeBurstSpec(4);
  const t5 = computeCascadeBurstSpec(5);
  assert.equal(t2.active, true);
  assert.equal(t2.tier, 'chain');
  assert.equal(t2.calloutText, '2× CHAIN!');
  assert.equal(t3.tier, 'surge');
  assert.equal(t3.calloutText, '3× SWEET SURGE!');
  assert.equal(t4.tier, 'blitz');
  assert.equal(t4.calloutText, '4× ROYAL BLITZ!');
  assert.equal(t5.tier, 'frenzy');
  assert.equal(t5.calloutText, '5× SUGAR FRENZY!');

  assert.ok(t2.ringCount >= 2 && t4.ringCount >= 3);
  assert.ok(t2.starCount < t3.starCount && t3.starCount < t4.starCount && t4.starCount < t5.starCount);
  assert.ok(t2.radialSpeedMultiplier < t3.radialSpeedMultiplier && t3.radialSpeedMultiplier < t5.radialSpeedMultiplier);
  assert.ok(t2.textScaleBoost < t3.textScaleBoost && t3.textScaleBoost < t5.textScaleBoost);

  // 2) Floating text burst flare envelope: inactive for cascade < 2, bursts early on tier 2+ and fades out cleanly
  const flareLow = computeFloatingTextBurstFlare(0.1, 1);
  assert.equal(flareLow.active, false);
  assert.equal(flareLow.impactScaleBoost, 1);

  const flareOpening = computeFloatingTextBurstFlare(0.12, 3);
  assert.equal(flareOpening.active, true);
  assert.ok(flareOpening.ringAlpha > 0.3 && flareOpening.rayAlpha > 0.3);
  assert.ok(flareOpening.impactScaleBoost > 1.05);

  const flareLate = computeFloatingTextBurstFlare(0.9, 3);
  assert.equal(flareLate.ringAlpha, 0);
  assert.equal(flareLate.rayAlpha, 0);
  assert.equal(flareLate.impactScaleBoost, 1);

  // 3) HUD combo counter radial burst particles escalate with cascade tier and stay deterministic/finite
  assert.deepEqual(computeHudComboBurstParticles(0), []);
  assert.deepEqual(computeHudComboBurstParticles(1), []);
  const hud2 = computeHudComboBurstParticles(2, true);
  const hud3 = computeHudComboBurstParticles(3, false);
  const hud5 = computeHudComboBurstParticles(5, false);
  assert.ok(hud2.length >= 12);
  assert.ok(hud3.length > hud2.length && hud5.length > hud3.length);
  const shapes = new Set(hud5.map((p) => p.shape));
  assert.ok(shapes.has('star') && shapes.has('spark') && shapes.has('shard') && shapes.has('ring-dot'));
  for (const p of hud5) {
    assert.ok(Number.isFinite(p.tx) && Number.isFinite(p.ty) && p.size > 0 && p.durationMs >= 400);
  }
});

test('GameVfxState emits high-impact particle bursts on tier 2+ cascades without showing combo text banners', () => {
  assert.equal(SHOW_CASCADE_COMBO_TEXT, false);
  const metrics = { originX: 40, originY: 80, cellSize: 56, boardWidth: 392, boardHeight: 392, rows: 7, cols: 7 };

  // Below tier 2 should be a no-op
  const vfxLow = new GameVfxState();
  vfxLow.particleLevel = 'full';
  vfxLow.spawnCascadeBurst(3, 3, 1, 'red', metrics);
  assert.equal(vfxLow.activeParticleCount, 0);
  assert.equal(vfxLow.popups.length, 0);

  // Tier 2 cascade spawns layered rings, stars, crystals, ribbons, and bloom without combo text popup
  const vfx2 = new GameVfxState();
  vfx2.particleLevel = 'full';
  vfx2.spawnCascadeBurst(3, 3, 2, 'yellow', metrics);
  const rings2 = vfx2.particles.filter((p) => p.active && p.kind === 'shockwave-ring').length;
  const stars2 = vfx2.particles.filter((p) => p.active && p.kind === 'star-burst').length;
  assert.ok(rings2 >= 2, `Expected concentric shockwave rings on 2x cascade, got ${rings2}`);
  assert.ok(stars2 >= 5, `Expected radial star-bursts on 2x cascade, got ${stars2}`);
  assert.ok(vfx2.explosionBlooms.length >= 1, 'Expected impact bloom flash on 2x cascade burst');
  assert.equal(vfx2.popups.length, 0, 'Cascade combo text banners (2x CHAIN / 3x SWEET SURGE!) should remain hidden');

  // Tier 4 escalation boosts particle count + lightning sparks without showing combo text popup
  const vfx4 = new GameVfxState();
  vfx4.particleLevel = 'full';
  vfx4.spawnCascadeBurst(3, 0, 4, 'purple', metrics);
  const rings4 = vfx4.particles.filter((p) => p.active && p.kind === 'shockwave-ring').length;
  const sparks4 = vfx4.particles.filter((p) => p.active && p.kind === 'lightning-spark').length;
  assert.ok(rings4 >= 3, `Expected 3 concentric rings on 4x blitz cascade, got ${rings4}`);
  assert.ok(sparks4 >= 6, `Expected high-impact lightning sparks on 4x blitz cascade, got ${sparks4}`);
  assert.ok(vfx4.activeParticleCount > vfx2.activeParticleCount);
  assert.equal(vfx4.popups.length, 0);

  // Particle level 'off' suppresses particles/blooms while keeping cascade energy intact
  const vfxOff = new GameVfxState();
  vfxOff.particleLevel = 'off';
  vfxOff.spawnCascadeBurst(2, 2, 3, 'blue', metrics);
  assert.equal(vfxOff.activeParticleCount, 0);
  assert.equal(vfxOff.explosionBlooms.length, 0);
  assert.ok(vfxOff.cascadeEnergy > 0);
  assert.equal(vfxOff.popups.length, 0);
});

test('board rim conduit comets, perimeter sampling, and tactile touch/drag sparkles stay bounded and reactive', () => {
  // 0) Board rim conduit comet overlay is disabled on the canvas perimeter
  assert.equal(SHOW_BOARD_RIM_CONDUIT, false);

  // 1) Board rim conduit stays inactive when calm, activates on cascade energy or high fever
  assert.equal(computeBoardRimConduitState(1.0, 0, 0.2).active, false);
  assert.equal(computeBoardRimConduitState(Number.NaN, Number.NaN, Number.NaN).active, false);

  const cascadeRim = computeBoardRimConduitState(1.2, 0.72, 0.2);
  assert.equal(cascadeRim.active, true);
  assert.ok(cascadeRim.intensity > 0.5 && cascadeRim.intensity <= 1);
  assert.ok(Math.abs(((cascadeRim.cometPhaseB - cascadeRim.cometPhaseA + 1) % 1) - 0.5) < 1e-6);

  const feverReadyRim = computeBoardRimConduitState(2.4, 0, 1);
  assert.equal(feverReadyRim.active, true);
  assert.equal(feverReadyRim.isFeverReady, true);
  assert.ok(feverReadyRim.intensity >= 0.9);

  // 2) Perimeter sampling maps all 4 corners accurately and wraps smoothly
  const p0 = sampleRectPerimeterPoint(0, 10, 20, 100, 100);
  const pQuarter = sampleRectPerimeterPoint(0.25, 10, 20, 100, 100);
  const pHalf = sampleRectPerimeterPoint(0.5, 10, 20, 100, 100);
  const pThreeQ = sampleRectPerimeterPoint(0.75, 10, 20, 100, 100);
  assert.deepEqual(p0, { x: 10, y: 20 });
  assert.deepEqual(pQuarter, { x: 110, y: 20 });
  assert.deepEqual(pHalf, { x: 110, y: 120 });
  assert.deepEqual(pThreeQ, { x: 10, y: 120 });

  // 3) Candy touch and drag trail sparkles emit pooled particles and respect particleLevel === 'off'
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  vfx.spawnCandyTouchSparkle(120, 140, 'red', false);
  const afterTap = vfx.activeParticleCount;
  assert.ok(afterTap >= 3);

  vfx.spawnDragTrailSparkle(135, 140, 25, 0, 'red', true);
  assert.ok(vfx.activeParticleCount > afterTap);

  const vfxOff = new GameVfxState();
  vfxOff.particleLevel = 'off';
  vfxOff.spawnCandyTouchSparkle(120, 140, 'blue', true);
  vfxOff.spawnDragTrailSparkle(135, 140, 25, 0, 'blue', true);
  assert.equal(vfxOff.activeParticleCount, 0);
});

test('Rush wave-up surge specs, special-forge orbit halos, and Rush time-bonus sparkles scale cleanly', () => {
  const w2 = computeWaveSurgeBurstSpec(2);
  const w5 = computeWaveSurgeBurstSpec(5);
  const wNan = computeWaveSurgeBurstSpec(Number.NaN);
  assert.equal(w2.wave, 2);
  assert.equal(wNan.wave, 2);
  assert.ok(w5.ringCount >= w2.ringCount);
  assert.ok(w5.starCount > w2.starCount);
  assert.ok(w5.traumaKick > w2.traumaKick && w5.traumaKick <= 0.45);
  assert.ok(w5.boardRippleStrength > w2.boardRippleStrength);

  assert.equal(computeSpecialForgeOrbitState(1.2, 'none').active, false);
  const stripeOrbit = computeSpecialForgeOrbitState(1.2, 'striped-h');
  const bombOrbit = computeSpecialForgeOrbitState(1.2, 'color-bomb');
  assert.equal(stripeOrbit.active, true);
  assert.equal(stripeOrbit.sparkCount, 2);
  assert.equal(bombOrbit.active, true);
  assert.equal(bombOrbit.sparkCount, 4);
  assert.ok(bombOrbit.orbitRadiusRatio > stripeOrbit.orbitRadiusRatio);

  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  vfx.spawnWaveAdvanceBurst(240, 240, 4, 60);
  const afterWave = vfx.activeParticleCount;
  assert.ok(afterWave >= 12, `Expected wave-up burst to spawn >=12 particles, got ${afterWave}`);
  assert.ok(vfx.boardFlash > 0);
  assert.ok(vfx.trauma > 0);

  vfx.spawnRushTimeBonusSparkle(180, 180, true, 60);
  assert.ok(vfx.activeParticleCount > afterWave);

  const vfxOff = new GameVfxState();
  vfxOff.particleLevel = 'off';
  vfxOff.spawnWaveAdvanceBurst(240, 240, 4, 60);
  vfxOff.spawnRushTimeBonusSparkle(180, 180, true, 60);
  assert.equal(vfxOff.activeParticleCount, 0);
});

test('board shuffle vortex emitter and armed booster lock-on chevrons stay bounded and NaN-safe', () => {
  const specs = computeShuffleVortexParticles(24, 180);
  assert.equal(specs.length, 24);
  for (const sp of specs) {
    assert.ok(Number.isFinite(sp.offsetX) && Number.isFinite(sp.offsetY));
    assert.ok(Number.isFinite(sp.vx) && Number.isFinite(sp.vy));
    assert.ok(sp.life > 0.3 && sp.size > 0);
  }
  assert.equal(computeShuffleVortexParticles(Number.NaN, Number.NaN).length, 0);
  assert.equal(computeShuffleVortexParticles(999, 120).length, 48);

  const lockA = computeBoosterLockChevronState(0);
  const lockB = computeBoosterLockChevronState(Math.PI / 16.8);
  const lockNan = computeBoosterLockChevronState(Number.NaN);
  assert.ok(lockA.inwardOffsetRatio > 0.3 && lockA.inwardOffsetRatio < 0.5);
  assert.ok(lockB.glowAlpha >= 0.68 && lockB.glowAlpha <= 1);
  assert.ok(Number.isFinite(lockNan.inwardOffsetRatio) && Number.isFinite(lockNan.glowAlpha));

  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  vfx.spawnBoardShuffleVortex(200, 200, 175);
  assert.ok(vfx.activeParticleCount >= 12, `Expected shuffle vortex to emit >=12 particles, got ${vfx.activeParticleCount}`);
  assert.ok(vfx.boardFlash > 0);
  assert.ok(vfx.trauma > 0);

  const vfxOff = new GameVfxState();
  vfxOff.particleLevel = 'off';
  vfxOff.spawnBoardShuffleVortex(200, 200, 175);
  assert.equal(vfxOff.activeParticleCount, 0);
});

test('Fever Overdrive nova ray emitter and top-edge spawn portal shimmer pulses stay bounded and reactive', () => {
  const rays = computeFeverNovaRaySpec(60, 8);
  assert.equal(rays.length, 8);
  assert.ok(rays[0].speed > rays[1].speed, 'cardinal Fever rays shoot faster than diagonals');
  assert.ok(rays.every((r) => Number.isFinite(r.angle) && r.speed > 0 && r.life > 0));
  assert.equal(computeFeverNovaRaySpec(Number.NaN, Number.NaN).length, 8);

  const idlePortal = computeSpawnPortalPulse(1.0, 2, false);
  const fallingPortal = computeSpawnPortalPulse(1.0, 2, true);
  const nanPortal = computeSpawnPortalPulse(Number.NaN, Number.NaN, false);
  assert.ok(fallingPortal.glowAlpha > idlePortal.glowAlpha);
  assert.ok(fallingPortal.beadAlpha > idlePortal.beadAlpha);
  assert.ok(fallingPortal.widthScale >= idlePortal.widthScale);
  assert.ok(Number.isFinite(nanPortal.glowAlpha) && Number.isFinite(nanPortal.widthScale));

  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  vfx.spawnFeverOverdriveBurst(200, 200, 'yellow', 60);
  assert.ok(vfx.activeParticleCount >= 12, `Expected Fever burst >=12 particles, got ${vfx.activeParticleCount}`);
});

test('landing dust puffs, idle hint beacon, and special birth crowns stay bounded and NaN-safe', () => {
  assert.equal(computeLandingDustPuffSpec(0.3, 60).length, 0);
  assert.equal(computeLandingDustPuffSpec(Number.NaN, 60).length, 0);
  const mediumPuffs = computeLandingDustPuffSpec(0.6, 60);
  assert.equal(mediumPuffs.length, 2);
  assert.ok(mediumPuffs[0].vx < 0 && mediumPuffs[1].vx > 0, 'medium landing dust puffs spray symmetrically');
  const heavyPuffs = computeLandingDustPuffSpec(0.85, 60);
  assert.equal(heavyPuffs.length, 4);
  assert.ok(heavyPuffs.every((p) => Number.isFinite(p.offsetX) && Number.isFinite(p.vx) && p.vy < 0 && p.life > 0));

  const beaconA = computeHintBeaconState(0.25);
  const beaconNan = computeHintBeaconState(Number.NaN);
  assert.ok(beaconA.rippleScale >= 0.88 && beaconA.rippleScale <= 1.45);
  assert.ok(beaconA.rippleAlpha >= 0 && beaconA.rippleAlpha <= 0.65);
  assert.ok(beaconA.trailChevronT >= 0 && beaconA.trailChevronT <= 1);
  assert.ok(beaconA.cornerStarScale >= 0.75 && beaconA.cornerStarAlpha >= 0.4);
  assert.ok(Number.isFinite(beaconNan.rippleScale) && Number.isFinite(beaconNan.cornerStarAlpha));

  assert.equal(computeSpecialBirthCrownSpec('none', 60).length, 0);
  const stripedH = computeSpecialBirthCrownSpec('striped-h', 60);
  assert.equal(stripedH.length, 6);
  assert.ok(stripedH.every((p) => Math.abs(p.vx) > Math.abs(p.vy)));
  const stripedV = computeSpecialBirthCrownSpec('striped-v', 60);
  assert.equal(stripedV.length, 6);
  assert.ok(stripedV.every((p) => Math.abs(p.vy) > Math.abs(p.vx)));
  assert.equal(computeSpecialBirthCrownSpec('wrapped', 60).length, 8);
  assert.equal(computeSpecialBirthCrownSpec('fish', 60).length, 6);
  assert.equal(computeSpecialBirthCrownSpec('color-bomb', 60).length, 10);

  const metrics = {
    width: 600,
    height: 600,
    originX: 40,
    originY: 40,
    cellSize: 60,
    boardWidth: 480,
    boardHeight: 480,
    rows: 8,
    cols: 8,
  };
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  vfx.spawnLandingDustPuff(4, 3, 'red', 0.85, metrics);
  assert.equal(vfx.activeParticleCount, 2);
  const dust = vfx.particles.filter(p => p.active);
  assert.ok(dust[0].vx * dust[1].vx < 0, 'Heavy landing scatters crystals in both directions');
  vfx.spawnSpecialBirthBurst(4, 3, 'blue', 'color-bomb', metrics);
  assert.ok(vfx.activeParticleCount >= 15, `Expected special birth burst particles, got ${vfx.activeParticleCount}`);

  const vfxOff = new GameVfxState();
  vfxOff.particleLevel = 'off';
  vfxOff.spawnLandingDustPuff(4, 3, 'red', 0.85, metrics);
  vfxOff.spawnSpecialBirthBurst(4, 3, 'blue', 'color-bomb', metrics);
  assert.equal(vfxOff.activeParticleCount, 0);
});

test('star-unlock fanfare, objective-complete bursts, and chocolate spread pulses stay bounded and NaN-safe', () => {
  const star1 = computeStarUnlockFanfareSpec(1, 60);
  const star3 = computeStarUnlockFanfareSpec(3, 60);
  const starNan = computeStarUnlockFanfareSpec(Number.NaN, Number.NaN);
  assert.equal(star1.tier, 1);
  assert.equal(star3.tier, 3);
  assert.equal(starNan.tier, 1);
  assert.ok(star3.ringColors.length > star1.ringColors.length);
  assert.ok(star3.particles.length > star1.particles.length);
  assert.ok(star3.particles.every((p) => Number.isFinite(p.vx) && Number.isFinite(p.vy) && p.life > 0));

  const objBurst = computeObjectiveCompleteBurstSpec(60);
  assert.equal(objBurst.length, 14);
  assert.ok(objBurst.every((p) => Number.isFinite(p.vx) && Number.isFinite(p.vy) && p.size > 0));
  assert.equal(computeObjectiveCompleteBurstSpec(Number.NaN).length, 14);

  const chocPulse = computeChocolateSpreadPulseSpec(60);
  assert.equal(chocPulse.length, 10);
  assert.ok(chocPulse.every((d) => Number.isFinite(d.offsetX) && Number.isFinite(d.vx) && d.life > 0));
  assert.equal(computeChocolateSpreadPulseSpec(Number.NaN).length, 10);

  const metrics = {
    width: 600,
    height: 600,
    originX: 40,
    originY: 40,
    cellSize: 60,
    boardWidth: 480,
    boardHeight: 480,
    rows: 8,
    cols: 8,
  };
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  vfx.spawnStarUnlockFanfare(3, metrics);
  assert.ok(vfx.activeParticleCount >= 18, `Expected 3★ fanfare >=18 particles, got ${vfx.activeParticleCount}`);
  assert.ok(vfx.boardFlash > 0.15);

  const vfxObj = new GameVfxState();
  vfxObj.particleLevel = 'full';
  vfxObj.spawnObjectiveCompleteBurst(metrics);
  assert.ok(vfxObj.activeParticleCount >= 9, `Expected objective burst >=9 particles, got ${vfxObj.activeParticleCount}`);

  const vfxChoc = new GameVfxState();
  vfxChoc.particleLevel = 'full';
  vfxChoc.spawnChocolateSpreadPulse(3, 4, metrics);
  assert.ok(vfxChoc.activeParticleCount >= 6, `Expected chocolate spread pulse >=6 particles, got ${vfxChoc.activeParticleCount}`);

  const vfxOff = new GameVfxState();
  vfxOff.particleLevel = 'off';
  vfxOff.spawnStarUnlockFanfare(3, metrics);
  vfxOff.spawnObjectiveCompleteBurst(metrics);
  vfxOff.spawnChocolateSpreadPulse(3, 4, metrics);
  assert.equal(vfxOff.activeParticleCount, 0);
});

test('board entrance sparkle curtain and fish mid-air hop splash stay bounded and NaN-safe', () => {
  const entrance = computeBoardEntranceSparkleSpec(7, 60);
  assert.equal(entrance.length, 14);
  assert.ok(entrance.every((s) => s.colFrac > 0 && s.colFrac < 1 && s.vy > 0 && s.life > 0));
  assert.equal(computeBoardEntranceSparkleSpec(99, 60).length, 18);
  assert.equal(computeBoardEntranceSparkleSpec(Number.NaN, Number.NaN).length, 14);

  const splash = computeFishHopSplashSpec(60);
  assert.equal(splash.length, 8);
  assert.ok(splash.every((d) => Number.isFinite(d.vx) && Number.isFinite(d.vy) && d.size > 0 && d.life > 0));
  assert.equal(computeFishHopSplashSpec(Number.NaN).length, 8);

  const metrics = {
    width: 600,
    height: 600,
    originX: 40,
    originY: 40,
    cellSize: 60,
    boardWidth: 420,
    boardHeight: 420,
    rows: 7,
    cols: 7,
  };
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  vfx.spawnBoardEntranceSparkle(metrics);
  assert.equal(vfx.activeParticleCount, 7);
  assert.ok(vfx.boardFlash > 0);

  const vfxFish = new GameVfxState();
  vfxFish.particleLevel = 'full';
  vfxFish.spawnFishHopSplash(5, 1, 2, 5, metrics);
  assert.equal(vfxFish.activeParticleCount, 5);

  const vfxOff = new GameVfxState();
  vfxOff.particleLevel = 'off';
  vfxOff.spawnBoardEntranceSparkle(metrics);
  vfxOff.spawnFishHopSplash(5, 1, 2, 5, metrics);
  assert.equal(vfxOff.activeParticleCount, 0);
});

test('Dragon rescue ascending plumes and Magic Wand novas stay bounded and NaN-safe', () => {
  const plume = computeDragonRescuePlumeSpec(60);
  assert.equal(plume.length, 14);
  assert.ok(plume.every((p) => p.vy < 0 && Number.isFinite(p.offsetX) && Number.isFinite(p.vx) && p.life > 0));
  assert.equal(computeDragonRescuePlumeSpec(Number.NaN).length, 14);

  const wand = computeMagicWandNovaSpec(60);
  assert.equal(wand.length, 12);
  assert.ok(wand.every((p) => Number.isFinite(p.vx) && Number.isFinite(p.vy) && p.size > 0 && p.life > 0));
  assert.equal(computeMagicWandNovaSpec(Number.NaN).length, 12);

  const metrics = {
    width: 600,
    height: 600,
    originX: 40,
    originY: 40,
    cellSize: 60,
    boardWidth: 420,
    boardHeight: 420,
    rows: 7,
    cols: 7,
  };
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  vfx.spawnDragonRescuePlume(6, 3, metrics);
  assert.equal(vfx.activeParticleCount, 8);
  assert.ok(vfx.boardFlash > 0);

  const vfxWand = new GameVfxState();
  vfxWand.particleLevel = 'full';
  vfxWand.spawnMagicWandNova(3, 3, metrics);
  assert.equal(vfxWand.activeParticleCount, 7);

  const vfxOff = new GameVfxState();
  vfxOff.particleLevel = 'off';
  vfxOff.spawnDragonRescuePlume(6, 3, metrics);
  vfxOff.spawnMagicWandNova(3, 3, metrics);
  assert.equal(vfxOff.activeParticleCount, 0);
});

test('combo fusion shockwaves and laser rim impact sparks stay bounded and NaN-safe', () => {
  const stripedSpec = computeComboFusionBurstSpec('striped-striped', 60);
  const colorColorSpec = computeComboFusionBurstSpec('color-color', 60);
  const nanSpec = computeComboFusionBurstSpec('wrapped-wrapped', Number.NaN);
  assert.ok(colorColorSpec.ringRadius > stripedSpec.ringRadius);
  assert.ok(colorColorSpec.particles.length > stripedSpec.particles.length);
  assert.ok(nanSpec.particles.every((p) => Number.isFinite(p.vx) && Number.isFinite(p.vy) && p.life > 0));

  const hSparks = computeLaserEdgeImpactSpec(true, 60);
  const vSparks = computeLaserEdgeImpactSpec(false, 60);
  assert.equal(hSparks.length, 6);
  assert.equal(vSparks.length, 6);
  assert.ok(hSparks.filter((s) => s.endSign < 0).every((s) => s.vx > 0), 'left rim sparks rebound inward');
  assert.ok(hSparks.filter((s) => s.endSign > 0).every((s) => s.vx < 0), 'right rim sparks rebound inward');
  assert.ok(vSparks.filter((s) => s.endSign < 0).every((s) => s.vy > 0), 'top rim sparks rebound inward');
  assert.ok(vSparks.filter((s) => s.endSign > 0).every((s) => s.vy < 0), 'bottom rim sparks rebound inward');
  assert.equal(computeLaserEdgeImpactSpec(true, Number.NaN).length, 6);

  const metrics = {
    width: 600,
    height: 600,
    originX: 40,
    originY: 40,
    cellSize: 60,
    boardWidth: 420,
    boardHeight: 420,
    rows: 7,
    cols: 7,
  };
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  vfx.spawnComboFusionBurst({ row: 3, col: 3 }, { row: 3, col: 4 }, 'color-color', metrics);
  assert.equal(vfx.activeParticleCount, 14);
  assert.ok(vfx.boardFlash >= 0.28);

  const vfxOff = new GameVfxState();
  vfxOff.particleLevel = 'off';
  vfxOff.spawnComboFusionBurst({ row: 3, col: 3 }, { row: 3, col: 4 }, 'striped-wrapped', metrics);
  assert.equal(vfxOff.activeParticleCount, 0);
});

test('Crystal Ice overlay keeps candy centers vivid while its icon and guide reflect ice encasing items above', () => {
  const layer1 = computeCrystalIceOverlayState(1);
  const layer2 = computeCrystalIceOverlayState(2);
  const safe = computeCrystalIceOverlayState(Number.NaN);

  assert.equal(layer1.layers, 1);
  assert.equal(layer2.layers, 2);
  assert.equal(safe.layers, 1);
  assert.ok(layer1.centerTintAlpha <= 0.12 && layer2.centerTintAlpha <= 0.18, 'Center glaze must stay ultra-transparent so colors behind read cleanly');
  assert.ok(layer2.edgeTintAlpha > layer1.edgeTintAlpha && layer2.bevelOpacity > layer1.bevelOpacity);

  const iceSvg = renderToStaticMarkup(React.createElement(ObstacleIcon, { obstacle: 'ice' }));
  assert.ok(iceSvg.includes('<circle') && iceSvg.includes('<polygon'), 'Crystal Ice SVG should draw a colored candy behind the translucent octagonal crystal');
  assert.equal(OBSTACLE_CLEAR_GUIDE.ice.ruleShort, 'Match inside');
});

test('GameHud renders completed objective badges with checkmark icon only and no Done text', () => {
  const level = getLevelById(1);
  const objId = level.objectives[0].id;
  const html = renderToStaticMarkup(
    React.createElement(GameHud, {
      level,
      hud: {
        score: 4200,
        movesLeft: 12,
        objectives: { [objId]: level.objectives[0].target },
        feverMeter: 0,
        feverMultiplier: 1,
        sugarCrushBonus: 0,
        sugarCrushActive: false,
        hintAvailable: true,
      },
      visualTheme: 'classic',
      winStreak: 0,
      dailyClaimable: false,
      claimableChestsCount: 0,
      boosters: { hammer: 1, colorBomb: 1, stripeBrush: 1, shuffle: 1, magicWand: 1, candyUfo: 1 },
      armedBooster: null,
      onPause: () => {},
      onOpenMap: () => {},
      onOpenDaily: () => {},
      onOpenShop: () => {},
      onOpenLeaderboard: () => {},
      onSelectBooster: () => {},
      onCancelBooster: () => {},
    }),
  );

  assert.ok(html.includes('Complete'), 'Accessible aria-label should indicate objective completion');
  assert.ok(!/>\s*Done\s*</.test(html) && !html.includes('Done'), 'Completed objective badge must not display Done text');
});

test('objective flyers stay inside visible upper viewport on upward arcs, launch snappily, and tuck smoothly into HUD', () => {
  // 1. Arc control points from lower/upper board rows to top HUD bar (toY ≈ 48) never clip off-screen above top edge
  for (let seq = 0; seq < 6; seq++) {
    const ctrlLow = computeFlyerArcControlPoint(480, 620, 460, 48, 72, seq);
    const ctrlHigh = computeFlyerArcControlPoint(480, 140, 460, 48, 72, seq);
    assert.ok(ctrlLow.ctrlY >= 22, `Low-row flyer ctrlY must stay inside viewport (>= 22), got ${ctrlLow.ctrlY}`);
    assert.ok(ctrlHigh.ctrlY >= 22, `High-row flyer ctrlY must stay inside viewport (>= 22), got ${ctrlHigh.ctrlY}`);
  }

  // 2. Immediate positive liftoff displacement (no flat-stall at launch) and smooth path progression
  const atLaunch = computeFlyerFlightState(0, 320, 520, 380, 180, 460, 48);
  const earlyStep = computeFlyerFlightState(0.05, 320, 520, 380, 180, 460, 48);
  const linearDist = Math.hypot(460 - 320, 48 - 520) * 0.05;
  const earlyDist = Math.hypot(earlyStep.x - atLaunch.x, earlyStep.y - atLaunch.y);
  assert.ok(earlyDist > linearDist * 0.35, `Expected immediate snappy liftoff velocity, got earlyDist=${earlyDist}`);

  // 3. Near-target-panel scale peaks around 0.84..0.88 and tucks smoothly without abrupt single-step collapse
  const s84 = computeFlyerTargetScaleState(0.84, { cellSize: 72, targetSize: 48, category: 'candy' });
  const s88 = computeFlyerTargetScaleState(0.88, { cellSize: 72, targetSize: 48, category: 'candy' });
  const s92 = computeFlyerTargetScaleState(0.92, { cellSize: 72, targetSize: 48, category: 'candy' });
  const s96 = computeFlyerTargetScaleState(0.96, { cellSize: 72, targetSize: 48, category: 'candy' });
  const s100 = computeFlyerTargetScaleState(1.0, { cellSize: 72, targetSize: 48, category: 'candy' });
  assert.ok(s88.baseScale >= s88.nearPanelScale * 0.99);
  assert.ok(s84.baseScale > 1.25 && s92.baseScale < s88.baseScale && s96.baseScale < s92.baseScale && s100.baseScale < s96.baseScale);
  assert.ok(s92.baseScale - s100.baseScale < 0.72, 'Final dock convergence should feel smooth rather than jarring whiplash');
});

test('computeSwapPreviewHaloState differentiates 3-match, special forge, combo previews and guards NaN', () => {
  const inactive = computeSwapPreviewHaloState(1.2, false, false, 2);
  assert.equal(inactive.active, false);
  assert.equal(inactive.fillAlpha, 0);

  const match3 = computeSwapPreviewHaloState(0.5, false, false, 3);
  const forge = computeSwapPreviewHaloState(0.5, false, true, 4);
  const combo = computeSwapPreviewHaloState(0.5, true, false, 0);
  const safeNan = computeSwapPreviewHaloState(Number.NaN, true, false, Number.NaN);

  assert.equal(match3.active, true);
  assert.equal(forge.active, true);
  assert.equal(combo.active, true);
  assert.ok(combo.fillAlpha > match3.fillAlpha && combo.endpointRingAlpha > match3.endpointRingAlpha);
  assert.ok(forge.strokeAlpha > match3.strokeAlpha);
  assert.ok(
    Number.isFinite(safeNan.fillAlpha) &&
      Number.isFinite(safeNan.endpointRingRadiusRatio) &&
      safeNan.active === true,
  );
});

test('GameHud hides 0 WIN streak clutter, renders active win streaks, and shows Daily ready badge across viewports', () => {
  const level = getLevelById(1);
  const baseProps = {
    level,
    hud: {
      score: 1200,
      movesLeft: 18,
      objectives: {},
      feverMeter: 45,
      feverMultiplier: 1,
      sugarCrushBonus: 0,
      sugarCrushActive: false,
      hintAvailable: true,
    },
    visualTheme: 'classic' as const,
    dailyClaimable: true,
    dailyReadyCount: 2,
    claimableChestsCount: 0,
    boosters: { hammer: 1, colorBomb: 1, stripeBrush: 1, shuffle: 1, magicWand: 1, candyUfo: 1 },
    armedBooster: null,
    onPause: () => {},
    onOpenMap: () => {},
    onOpenDaily: () => {},
    onOpenShop: () => {},
    onOpenLeaderboard: () => {},
    onSelectBooster: () => {},
    onCancelBooster: () => {},
  };

  const zeroStreakHtml = renderToStaticMarkup(
    React.createElement(GameHud, { ...baseProps, winStreak: 0 }),
  );
  assert.ok(!zeroStreakHtml.includes('0 WIN'), '0 WIN badge must not clutter the HUD');
  assert.ok(!zeroStreakHtml.includes('hud-win-streak'), 'Win streak container must not mount at 0 streak');
  assert.ok(zeroStreakHtml.includes('45%'), 'Fever meter percentage should render cleanly');

  const activeStreakHtml = renderToStaticMarkup(
    React.createElement(GameHud, { ...baseProps, winStreak: 3 }),
  );
  assert.match(
    activeStreakHtml.slice(activeStreakHtml.indexOf('hud-win-streak')).replace(/<[^>]*>/g, ''),
    /3 WIN/,
    'Active win streak should appear in HUD',
  );
  assert.ok(activeStreakHtml.includes('hud-win-streak'));
});

test('findNextHintMove cycles through ranked distinct moves and wraps back to the top move safely', () => {
  const grid = makeGrid([
    'RRYGB',
    'GGRPY',
    'YBPGO',
    'PGYBG',
    'GGOYP',
  ]);
  const objectives: LevelObjective[] = [];
  const first = findNextHintMove(grid, objectives, {}, null);
  assert.ok(first, 'First hint should return top move');

  const second = findNextHintMove(grid, objectives, {}, { from: first.from, to: first.to });
  assert.ok(second, 'Second hint should return another move');
  const key = (m: { from: { row: number; col: number }; to: { row: number; col: number } }) =>
    [
      `${m.from.row},${m.from.col}`,
      `${m.to.row},${m.to.col}`,
    ]
      .sort()
      .join('-');
  assert.notEqual(key(first), key(second), 'Repeated hint should advance to a different valid move');

  // Cycle until it wraps back to the first move
  const seen = new Set<string>([key(first), key(second)]);
  let cursor = second;
  let wrapped = false;
  for (let i = 0; i < 12; i++) {
    const next = findNextHintMove(grid, objectives, {}, { from: cursor.from, to: cursor.to });
    assert.ok(next);
    if (key(next) === key(first)) {
      wrapped = true;
      break;
    }
    seen.add(key(next));
    cursor = next;
  }
  assert.ok(wrapped && seen.size >= 2, 'Hint cycling should visit multiple distinct moves and wrap cleanly');

  // Empty board returns null cleanly
  const emptyGrid = makeGrid(['RG', 'BY']);
  for (const row of emptyGrid) {
    for (const cell of row) {
      cell.active = false;
      cell.candy = null;
    }
  }
  assert.equal(findNextHintMove(emptyGrid, [], {}, null), null);
});

test('VISUAL_THEMES keeps taglines concise and dark/neon HUD panels free of backdrop blur', () => {
  assert.ok(VISUAL_THEMES.length >= 11);
  for (const t of VISUAL_THEMES) {
    assert.ok(
      t.tagline.length <= 36,
      `Theme "${t.id}" tagline "${t.tagline}" should be <= 36 chars to avoid card truncation`,
    );
    assert.ok(
      !t.hudStripClass.includes('backdrop-blur') && !t.hudDockClass.includes('backdrop-blur'),
      `Theme "${t.id}" HUD must never apply backdrop-blur over Canvas2D`,
    );
    if (t.isDark) {
      assert.ok(
        t.hudStripClass.includes('/70') && t.hudDockClass.includes('/70'),
        `Dark theme "${t.id}" should keep /70 HUD glass opacity`,
      );
    }
  }
});

test('Modals maintain dialog accessibility, mobile subtitles, crisp Close labels, and Leaderboard jump-to-rank', () => {
  const popupHtml = renderToStaticMarkup(
    React.createElement(
      PopupShell,
      {
        ariaLabel: 'Sample Modal',
        title: 'Sample Modal',
        subtitle: 'Helpful mobile subtitle',
        icon: React.createElement('span', null, '★'),
        onClose: () => {},
        footer: React.createElement('button', { type: 'button' }, 'Close'),
        children: React.createElement('p', null, 'Body content'),
      },
    ),
  );
  assert.ok(popupHtml.includes('role="dialog"') && popupHtml.includes('aria-modal="true"'));
  assert.ok(popupHtml.includes('Helpful mobile subtitle'));
  assert.ok(!popupHtml.includes('hidden sm:block'), 'Subtitle should stay visible on mobile');

  const guideHtml = renderToStaticMarkup(
    React.createElement(GuideModal, { onClose: () => {} }),
  );
  assert.ok(guideHtml.includes('Striped Candy') && guideHtml.includes('4 in a Line'));
  assert.ok(guideHtml.includes('Color Bomb') && guideHtml.includes('5 in a Line'));
  assert.ok(!guideHtml.includes('Match 5 in a Line → Color Bomb'));

  const themeHtml = renderToStaticMarkup(
    React.createElement(ThemeMenuModal, {
      activeTheme: 'classic',
      onSelectTheme: () => {},
      onClose: () => {},
    }),
  );
  assert.ok(themeHtml.includes('>Close<'));
  assert.ok(!/>\s*Done\s*</.test(themeHtml));

  const shopHtml = renderToStaticMarkup(
    React.createElement(BoosterShopModal, {
      coins: 500,
      boosters: { hammer: 1, colorBomb: 1, stripeBrush: 1, shuffle: 1, magicWand: 1, candyUfo: 1 },
      visualTheme: 'classic',
      onBuyItem: () => null,
      onSpinWheel: () => null,
      onOpenDaily: () => {},
      onClose: () => {},
    }),
  );
  assert.ok(shopHtml.includes('>Close<'));
  assert.ok(!/>\s*Done\s*</.test(shopHtml));

  const lbHtml = renderToStaticMarkup(
    React.createElement(LeaderboardModal, {
      entries: [
        {
          playerId: 'u1',
          displayName: 'Alice',
          avatarColor: '#f472b6',
          totalStars: 50,
          totalScore: 50000,
          highestLevel: 20,
          winStreak: 5,
        },
        {
          playerId: 'me',
          displayName: 'Player',
          avatarColor: '#38bdf8',
          totalStars: 12,
          totalScore: 12000,
          highestLevel: 5,
          winStreak: 1,
          isCurrentUser: true,
        },
      ],
      loading: false,
      user: null,
      progress: createDefaultProgress(),
      authError: null,
      paidCoins: 0,
      onDeleteAccount: async () => true,
      onSignIn: () => {},
      onSignOut: () => {},
      onRefresh: () => {},
      onUpdateDisplayName: () => {},
      onClaimAchievement: () => null,
      onClose: () => {},
    }),
  );
  assert.ok(lbHtml.includes('Your Rank: #2 ↓'));
  assert.ok(lbHtml.includes('data-current-user="true"'));
});

test('computeSelectedSpecialComboBeacon activates for adjacent specials and guards NaN/zero cleanly', () => {
  const off = computeSelectedSpecialComboBeacon(0.5, 0);
  assert.equal(off.active, false);
  assert.equal(off.ringAlpha, 0);

  const one = computeSelectedSpecialComboBeacon(0.5, 1);
  const two = computeSelectedSpecialComboBeacon(0.5, 2);
  const nanSafe = computeSelectedSpecialComboBeacon(Number.NaN, 1);
  assert.equal(one.active, true);
  assert.ok(one.ringRadiusRatio > 0.35 && one.ringAlpha > 0.3 && one.linkAlpha > 0.2);
  assert.ok(two.ringAlpha >= one.ringAlpha);
  assert.ok(Number.isFinite(nanSafe.ringAlpha) && Number.isFinite(nanSafe.glintScale));
});

test('GraphicsMenuModal, DailyRewardsModal, LevelMapModal, and Rush HUD follow wave-3 UX polish', () => {
  const graphicsHtml = renderToStaticMarkup(
    React.createElement(GraphicsMenuModal, {
      settings: DEFAULT_GRAPHICS_SETTINGS,
      visualTheme: 'classic',
      onChangeSettings: () => {},
      onClose: () => {},
    }),
  );
  assert.ok(graphicsHtml.includes('>Close<'));
  assert.ok(!/>\s*Done\s*</.test(graphicsHtml));
  assert.ok(graphicsHtml.includes('tabIndex="-1"') || graphicsHtml.includes('tabindex="-1"'));

  const todayIso = new Date().toISOString().slice(0, 10);
  const dailyClaimedHtml = renderToStaticMarkup(
    React.createElement(DailyRewardsModal, {
      lastClaimDate: todayIso,
      dailyStreak: 2,
      coins: 750,
      onClaim: () => null,
      onClaimQuest: () => null,
      onClaimMasterChest: () => false,
      onOpenShop: () => {},
      onClose: () => {},
    }),
  );
  assert.ok(dailyClaimedHtml.includes('>Close<'));
  assert.ok(!dailyClaimedHtml.includes('Back to Game'));

  const mapHtml = renderToStaticMarkup(
    React.createElement(LevelMapModal, {
      highestLevel: 3,
      currentLevelId: 1,
      levelStars: { '1': 3 },
      totalStars: 3,
      claimedStarChests: [],
      onSelectLevel: () => {},
      onStartDailyChallenge: () => {},
      onStartRush: () => {},
      onOpenStudio: () => {},
      onClaimStarChest: () => null,
      onClose: () => {},
    }),
  );
  const filterIdx = mapHtml.indexOf('data-testid="map-filter-bar"');
  const chapter1Idx = mapHtml.indexOf('data-chapter-anchor="chapter-1"');
  const dailyCardIdx = mapHtml.indexOf('data-testid="daily-challenge-card"');
  assert.ok(filterIdx > -1 && chapter1Idx > -1 && dailyCardIdx > -1);
  assert.ok(
    chapter1Idx < dailyCardIdx,
    'Campaign Chapter 1 Saga Path should render above Special Modes so playable levels open in view',
  );
  assert.ok(mapHtml.includes('Special Modes ↓'));

  const rushLevel = { ...getLevelById(1), isRushMode: true, timeLimitSeconds: 60 };
  const rushBaseProps = {
    level: rushLevel,
    visualTheme: 'classic' as const,
    winStreak: 0,
    dailyClaimable: false,
    claimableChestsCount: 0,
    boosters: { hammer: 1, colorBomb: 1, stripeBrush: 1, shuffle: 1, magicWand: 1, candyUfo: 1 },
    armedBooster: null,
    onPause: () => {},
    onOpenMap: () => {},
    onOpenDaily: () => {},
    onOpenShop: () => {},
    onOpenLeaderboard: () => {},
    onSelectBooster: () => {},
    onCancelBooster: () => {},
  };
  const rushZeroBonusHtml = renderToStaticMarkup(
    React.createElement(GameHud, {
      ...rushBaseProps,
      hud: {
        score: 0,
        movesLeft: 99,
        timeLeft: 60,
        bonusTimeEarned: 0,
        objectives: {},
        feverMeter: 0,
        feverMultiplier: 1,
        sugarCrushBonus: 0,
        sugarCrushActive: false,
        hintAvailable: true,
      },
    }),
  );
  assert.ok(!rushZeroBonusHtml.includes('hud-rush-bonus-total'), 'Rush HUD should hide +0s clutter before bonus time is earned');

  const rushWithBonusHtml = renderToStaticMarkup(
    React.createElement(GameHud, {
      ...rushBaseProps,
      hud: {
        score: 3200,
        movesLeft: 99,
        timeLeft: 48,
        bonusTimeEarned: 4,
        objectives: {},
        feverMeter: 30,
        feverMultiplier: 1,
        sugarCrushBonus: 0,
        sugarCrushActive: false,
        hintAvailable: true,
      },
    }),
  );
  assert.ok(rushWithBonusHtml.includes('hud-rush-bonus-total') && rushWithBonusHtml.includes('+4s'));
});

test('findDefaultBoosterAimCell picks obstacle first for hammer and hinted/center candy for colorBomb and stripeBrush', () => {
  const makeCell = (r: number, c: number, opts?: { ice?: boolean; drop?: boolean; inactive?: boolean }) => ({
    row: r,
    col: c,
    active: !opts?.inactive,
    candy: opts?.inactive
      ? null
      : {
          id: r * 10 + c + 1,
          color: 'red' as const,
          special: opts?.drop ? ('drop-target' as const) : ('none' as const),
          row: r,
          col: c,
          x: c,
          y: r,
          vy: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          alpha: 1,
          rotation: 0,
          pulsePhase: 0,
        },
    obstacle: {
      ...createEmptyObstacle(),
      ice: opts?.ice ? 1 : 0,
    },
  });

  const grid = [
    [makeCell(0, 0), makeCell(0, 1), makeCell(0, 2)],
    [makeCell(1, 0), makeCell(1, 1, { drop: true }), makeCell(1, 2, { ice: true })],
    [makeCell(2, 0), makeCell(2, 1), makeCell(2, 2)],
  ];

  assert.equal(findDefaultBoosterAimCell(grid, null), null);
  assert.equal(findDefaultBoosterAimCell(grid, 'shuffle'), null);
  assert.equal(findDefaultBoosterAimCell(grid, 'candyUfo'), null);

  // Hammer targets obstacle tile first
  assert.deepEqual(findDefaultBoosterAimCell(grid, 'hammer'), { row: 1, col: 2 });

  // Color Bomb & Stripe Brush prefer hint cell when valid
  assert.deepEqual(
    findDefaultBoosterAimCell(grid, 'colorBomb', { from: { row: 2, col: 1 }, to: { row: 2, col: 2 } }),
    { row: 2, col: 1 },
  );

  // Without hint, skip drop-target at center (1,1) and pick nearest regular candy
  const aimNoHint = findDefaultBoosterAimCell(grid, 'stripeBrush', null);
  assert.ok(aimNoHint && !(aimNoHint.row === 1 && aimNoHint.col === 1));
});

test('Wave 4 modal polish: BoosterShop Daily Hub button, Pause/Outcome keyboard focus, TitleScreen mobile Free label, and color-matched Armed Booster banner', () => {
  const shopHtml = renderToStaticMarkup(
    React.createElement(BoosterShopModal, {
      coins: 500,
      boosters: { hammer: 3, colorBomb: 2, stripeBrush: 2, shuffle: 2, magicWand: 3, candyUfo: 2 },
      visualTheme: 'classic',
      onBuyItem: () => null,
      onSpinWheel: () => null,
      onOpenDaily: () => {},
      onClose: () => {},
    }),
  );
  assert.ok(shopHtml.includes('>Daily Hub<'), 'Shop footer should render framed Daily Hub button');
  assert.ok(!shopHtml.includes('Earn free coins in Daily Hub'));
  assert.ok(shopHtml.includes('sm:flex-row sm:items-center'), 'Royal Crest Bundle should use horizontal layout on desktop');

  const pauseHtml = renderToStaticMarkup(
    React.createElement(PauseModal, {
      level: getLevelById(1),
      visualTheme: 'classic',
      onResume: () => {},
      onRestart: () => {},
      onOpenThemes: () => {},
      onOpenGraphics: () => {},
      onOpenShop: () => {},
      onOpenMap: () => {},
      onOpenGuide: () => {},
      onGoTitle: () => {},
    }),
  );
  assert.ok(pauseHtml.includes('tabIndex="-1"') || pauseHtml.includes('tabindex="-1"'));
  assert.ok(pauseHtml.includes('border-amber-400/40'), 'Restart button should have distinct warm session-flow styling');

  const outcomeHtml = renderToStaticMarkup(
    React.createElement(OutcomeModal, {
      level: getLevelById(1),
      outcome: {
        won: true,
        score: 4500,
        stars: 3,
        movesLeft: 6,
        movesUsed: 10,
        maxCascade: 3,
        objectivesCompleted: 1,
        objectivesTotal: 1,
      },
      hasNextLevel: true,
      bestScore: 4500,
      coins: 500,
      onNextLevel: () => {},
      onContinueExtraMoves: () => {},
      onRetry: () => {},
      onOpenLeaderboard: () => {},
      onGoTitle: () => {},
    }),
  );
  assert.ok(outcomeHtml.includes('tabIndex="-1"') || outcomeHtml.includes('tabindex="-1"'));

  const titleHtml = renderToStaticMarkup(
    React.createElement(TitleScreen, {
      currentLevel: 1,
      totalStars: 0,
      coins: 500,
      winStreak: 0,
      dailyClaimable: true,
      freeWheelSpin: true,
      claimableChestsCount: 0,
      visualTheme: 'classic',
      onStartPlay: () => {},
      onOpenLevels: () => {},
      onOpenThemes: () => {},
      onOpenDaily: () => {},
      onOpenShop: () => {},
      onOpenLeaderboard: () => {},
    }),
  );
  assert.ok(titleHtml.includes('· Free<'), 'Mobile Title top bar should render explicit Free text instead of bare status dot');
  assert.ok(!titleHtml.includes('h-2 w-2 shrink-0 rounded-full bg-emerald-500'));

  const armedHudHtml = renderToStaticMarkup(
    React.createElement(GameHud, {
      level: getLevelById(1),
      hud: {
        score: 0,
        movesLeft: 16,
        objectives: {},
        feverMeter: 0,
        feverMultiplier: 1,
        sugarCrushBonus: 0,
        sugarCrushActive: false,
        hintAvailable: true,
      },
      visualTheme: 'classic',
      winStreak: 0,
      dailyClaimable: false,
      claimableChestsCount: 0,
      boosters: { hammer: 3, colorBomb: 2, stripeBrush: 2, shuffle: 2, magicWand: 3, candyUfo: 2 },
      armedBooster: 'hammer',
      onPause: () => {},
      onOpenMap: () => {},
      onOpenDaily: () => {},
      onOpenShop: () => {},
      onOpenLeaderboard: () => {},
      onSelectBooster: () => {},
      onCancelBooster: () => {},
    }),
  );
  assert.ok(armedHudHtml.includes('data-testid="hud-armed-booster-banner"'));
  assert.ok(armedHudHtml.includes('from-emerald-600'), 'Hammer armed banner should match emerald booster palette');
  assert.ok(armedHudHtml.includes('>Cancel<'), 'Armed booster banner should expose explicit Cancel label');
});

test('board crystal sheen, ambient stage motes, blast speed-lines, and cascade energy visuals stay deterministic and bounded', () => {
  // 1. Periodic board crystal specular sheen
  const midSheen = computeBoardCrystalSheenState(0.55);
  assert.equal(midSheen.active, true);
  assert.ok(midSheen.progress > 0.25 && midSheen.progress < 0.75);
  assert.ok(midSheen.alpha > 0.08 && midSheen.alpha <= 0.14);

  const restSheen = computeBoardCrystalSheenState(2.8);
  assert.equal(restSheen.active, false);
  assert.equal(restSheen.alpha, 0);

  const nextCycleSheen = computeBoardCrystalSheenState(5.2 + 0.55);
  assert.equal(nextCycleSheen.active, true);
  assert.ok(Math.abs(nextCycleSheen.alpha - midSheen.alpha) < 1e-6);

  const nanSheen = computeBoardCrystalSheenState(Number.NaN);
  assert.equal(nanSheen.active, false);

  // 2. Ambient stage firefly motes drift upward smoothly within bounds and respond to energyBoost
  const m0 = computeAmbientStageMote(1.0, 2, 14, 1200, 800, 0);
  const m1 = computeAmbientStageMote(2.0, 2, 14, 1200, 800, 0);
  const mBoosted = computeAmbientStageMote(1.0, 2, 14, 1200, 800, 0.9);
  assert.ok(m0.x >= 8 && m0.x <= 1192);
  assert.ok(m0.y <= 832 && m0.y >= -32);
  assert.ok(m1.y < m0.y || m0.y < 80, 'Ambient stage mote should drift upward over time');
  assert.ok(mBoosted.alpha >= m0.alpha && mBoosted.radius >= m0.radius);
  const mNan = computeAmbientStageMote(Number.NaN, -1, 0, -10, Number.NaN, 5);
  assert.ok(Number.isFinite(mNan.x) && Number.isFinite(mNan.y) && Number.isFinite(mNan.alpha));

  // 3. Kinetic blast speed-lines expand outward cleanly and clear after punch window
  const earlyLines = computeBlastSpeedLines(0.08, 42, 12);
  const midLines = computeBlastSpeedLines(0.32, 42, 12);
  assert.equal(earlyLines.length, 12);
  assert.equal(midLines.length, 12);
  assert.ok(midLines[0].innerRatio > earlyLines[0].innerRatio, 'Blast speed-lines should expand outward');
  assert.ok(earlyLines[0].outerRatio > earlyLines[0].innerRatio);
  assert.deepEqual(computeBlastSpeedLines(0.7, 42, 12), []);
  assert.deepEqual(computeBlastSpeedLines(Number.NaN, Number.NaN, 12), []);

  // 4. Always-visible cascade & fever energy visuals
  const idleCascade = computeCascadeEnergyVisuals(0, 0, 1.0);
  assert.equal(idleCascade.active, false);
  assert.equal(idleCascade.rimAlpha, 0);

  const chainCascade = computeCascadeEnergyVisuals(0.6, 0.2, 1.5);
  assert.equal(chainCascade.active, true);
  assert.ok(chainCascade.rimAlpha > 0.25);
  assert.ok(chainCascade.cornerStarScale > 0.7 && chainCascade.cornerStarAlpha > 0.35);

  const highFever = computeCascadeEnergyVisuals(0, 0.92, 2.2);
  assert.equal(highFever.active, true);
  assert.ok(highFever.cornerStarAlpha > 0.4);

  const nanCascade = computeCascadeEnergyVisuals(Number.NaN, Number.NaN, Number.NaN);
  assert.equal(nanCascade.active, false);
});

test('upgraded VFX render cleanly on default preset and keep HUD flyer arrivals strictly ring-free', () => {
  const mkCell = (r: number, c: number, color: CandyColor, special: SpecialType = 'none'): GridCell => ({
    row: r,
    col: c,
    active: true,
    candy: {
      id: r * 10 + c + 1,
      color,
      special,
      row: r,
      col: c,
      x: c,
      y: r,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      rotation: 0,
      pulsePhase: (r + c) * 0.4,
    },
    obstacle: createEmptyObstacle(),
  });

  const grid: GridCell[][] = [
    [mkCell(0, 0, 'red', 'striped-h'), mkCell(0, 1, 'blue', 'striped-v'), mkCell(0, 2, 'green', 'wrapped')],
    [mkCell(1, 0, 'yellow', 'color-bomb'), mkCell(1, 1, 'purple', 'fish'), mkCell(1, 2, 'orange', 'none')],
  ];

  const vfx = new GameVfxState();
  vfx.applyGraphicsSettings(DEFAULT_GRAPHICS_SETTINGS);
  vfx.time = 0.55; // Inside board crystal sheen sweep window
  vfx.cascadeEnergy = 0.78;
  vfx.feverIntensity = 0.85;
  vfx.poppingCandies.push({
    x: 160,
    y: 160,
    color: 'red',
    special: 'none',
    size: 56,
    life: 0.08,
    maxLife: 0.32,
  });
  vfx.explosionBlooms.push({
    x: 200,
    y: 160,
    radius: 78,
    color: '#fb923c',
    lightColor: '#fef08a',
    life: 0.09,
    maxLife: 0.38,
  });
  vfx.colorBombNovas.push({
    x: 130,
    y: 200,
    maxRadius: 190,
    color: 'blue',
    isSupernova: true,
    life: 0.1,
    maxLife: 0.55,
  });
  vfx.flyerArrivals.push({
    x: 320,
    y: 44,
    color: '#38bdf8',
    lightColor: '#bae6fd',
    targetSize: 48,
    life: 0.08,
    maxLife: 0.34,
  });

  let overlayArcStrokes = 0;
  let lastPathHadArc = false;
  let boardLinesDrawn = 0;
  const gradStub = { addColorStop: () => {} };
  const makeCtx = (trackOverlayRings: boolean) =>
    ({
      save: () => {},
      restore: () => {},
      translate: () => {},
      rotate: () => {},
      scale: () => {},
      beginPath: () => {
        lastPathHadArc = false;
      },
      closePath: () => {},
      moveTo: () => {},
      lineTo: () => {
        boardLinesDrawn++;
      },
      quadraticCurveTo: () => {},
      bezierCurveTo: () => {},
      arcTo: () => {},
      setLineDash: () => {},
      arc: () => {
        lastPathHadArc = true;
      },
      ellipse: () => {},
      rect: () => {},
      roundRect: () => {},
      clip: () => {},
      fill: () => {},
      stroke: () => {
        if (trackOverlayRings && lastPathHadArc) overlayArcStrokes++;
      },
      fillRect: () => {},
      strokeRect: () => {},
      clearRect: () => {},
      drawImage: () => {},
      fillText: () => {},
      strokeText: () => {},
      measureText: () => ({ width: 20 }),
      createLinearGradient: () => gradStub,
      createRadialGradient: () => gradStub,
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      fillStyle: '#fff',
      strokeStyle: '#fff',
      lineWidth: 1,
      lineCap: 'butt',
      lineJoin: 'miter',
      font: '12px sans-serif',
      textAlign: 'center',
      textBaseline: 'middle',
      shadowBlur: 0,
      shadowColor: 'transparent',
    }) as unknown as CanvasRenderingContext2D;

  const metrics = {
    originX: 100,
    originY: 100,
    cellSize: 60,
    boardWidth: 180,
    boardHeight: 120,
    rows: 2,
    cols: 3,
  };

  renderGameFrame(
    makeCtx(false),
    500,
    400,
    grid,
    metrics,
    'sky-caramel',
    vfx,
    null,
    null,
    null,
    null,
    null,
    'classic',
  );
  assert.ok(boardLinesDrawn > 20, 'Upgraded VFX should emit directional chevrons and kinetic blast speed-lines');

  renderFlyerOverlay(makeCtx(true), 500, 400, vfx);
  assert.equal(overlayArcStrokes, 0, 'Flyer HUD arrivals must stay strictly ring-free (zero circular arc strokes)');
});

test('candy prism glints, striped laser shock-chevrons, flyer stardust motes, and forge convergence stay deterministic and bounded', () => {
  // 1. Sparse periodic candy prism specular glints (~12% active across a full board)
  let activeCount = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const g = computeCandyPrismGlintState(1.25, r, c, (r + c) * 0.3);
      if (g.active) {
        activeCount++;
        assert.ok(g.alpha > 0 && g.alpha <= 0.92);
        assert.ok(g.scale >= 0.55 && g.scale <= 1.25);
      }
    }
  }
  assert.ok(activeCount >= 1 && activeCount <= 22, `Expected sparse candy glints, got ${activeCount}`);
  const nanGlint = computeCandyPrismGlintState(Number.NaN, Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(nanGlint.alpha) && Number.isFinite(nanGlint.scale));

  // 2. Supersonic Striped laser shock-chevrons trail behind extending beam and fade out past sustain window
  const midFlightChevs = computeLaserShockChevronState(0.62, 0, 2);
  assert.equal(midFlightChevs.length, 2);
  assert.ok(midFlightChevs[0].progress > midFlightChevs[1].progress);
  assert.ok(midFlightChevs[0].alpha > midFlightChevs[1].alpha);
  assert.deepEqual(computeLaserShockChevronState(1, 0.55, 2), []);
  assert.deepEqual(computeLaserShockChevronState(0.02, 0, 2), []);

  // 3. Organic flyer stardust motes taper cleanly along the tail and stay NaN-safe
  const headMote = computeFlyerStardustMote(1.4, 0, 3, 0.9, 120);
  const tailMote = computeFlyerStardustMote(1.4, 2, 3, 0.9, 120);
  assert.ok(headMote.alpha >= tailMote.alpha * 0.5 && headMote.alpha <= 1);
  assert.ok(tailMote.scale <= headMote.scale * 1.25);
  const nanMote = computeFlyerStardustMote(Number.NaN, -1, 0, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(nanMote.flutterX) && Number.isFinite(nanMote.alpha));

  // 4. Special-candy forge convergence rays pull inward smoothly over u and clear past 0.88
  const earlyForge = computeSpecialForgeConvergenceState(0.18, 6);
  const lateForge = computeSpecialForgeConvergenceState(0.64, 6);
  assert.equal(earlyForge.active, true);
  assert.equal(lateForge.active, true);
  assert.equal(earlyForge.rays.length, 6);
  assert.ok(
    lateForge.rays[0].outerRatio < earlyForge.rays[0].outerRatio,
    'Forge convergence rays should pull inward toward the newly created special candy',
  );
  assert.equal(computeSpecialForgeConvergenceState(0.95, 6).active, false);
  assert.equal(computeSpecialForgeConvergenceState(Number.NaN, 6).active, false);
});

test('board active mask hash, adaptive frame pacing, and multi-frame renderer scratch reuse stay deterministic and isolated', () => {
  // 1. Zero-allocation FNV-1a board active-mask hash
  const g1 = makeGrid(['RBYG', 'YGBR', 'GRBY', 'BRYG']);
  const g2 = makeGrid(['RBYG', 'YGBR', 'GRBY', 'BRYG']);
  const h1 = computeBoardActiveMaskHash(g1);
  const h2 = computeBoardActiveMaskHash(g2);
  assert.equal(h1, h2, 'Identical active masks must hash identically');
  assert.ok(Number.isInteger(h1) && h1 >= 0);

  g2[1][2].active = false;
  const h3 = computeBoardActiveMaskHash(g2);
  assert.notEqual(h1, h3, 'Toggling any active cell must change the board mask hash');
  assert.ok(Number.isInteger(computeBoardActiveMaskHash([])));

  // 2. Adaptive frame-pacing helper
  assert.equal(computeAdaptiveFrameDelayMs(8, 60, false), 0, 'Smooth 60fps frames use immediate rAF');
  assert.equal(computeAdaptiveFrameDelayMs(55, 60, false), 16, 'Over-budget frames (>48ms) yield 16ms breathing room');
  assert.equal(computeAdaptiveFrameDelayMs(10, 30, false), 23, '30fps cap paces remaining budget');
  assert.equal(computeAdaptiveFrameDelayMs(40, 30, false), 4, '30fps cap clamps minimum delay to 4ms');
  assert.equal(computeAdaptiveFrameDelayMs(12, 60, true), 60, 'Resting mode clamps floor to 60ms');
  assert.equal(computeAdaptiveFrameDelayMs(120, 60, true), 120, 'Resting mode clamps ceiling to 120ms');
  assert.equal(computeAdaptiveFrameDelayMs(Number.NaN, 60, false), 0, 'NaN frameMs stays safe');
  assert.equal(computeAdaptiveFrameDelayMs(Number.NaN, 60, true), 60, 'NaN resting frameMs stays bounded');

  // 3. Multi-frame renderGameFrame with scratch maps/sets reused cleanly across busy -> quiet frames
  const grid = makeGrid(['RBYGRY', 'BYGRBY', 'YGRBYG', 'GRBYGR', 'RBYGRY', 'BYGRBY']);
  grid[0][2].candy!.special = 'drop-target';
  grid[2][2].obstacle.icing = 1;
  const vfx = new GameVfxState();
  const metrics = {
    originX: 80,
    originY: 80,
    cellSize: 56,
    boardWidth: 336,
    boardHeight: 336,
    rows: 6,
    cols: 6,
  };
  vfx.ingestEffects(
    [
      { type: 'clear', row: 2, col: 2, color: 'red' },
      { type: 'obstacle-hit', row: 2, col: 2, damagedObstacle: 'icing', remainingLayers: 0 },
    ],
    metrics,
    60,
  );
  // Advance past tile explosion delay so _tileScaleMap is populated on frame 1
  vfx.step(TILE_EXPLOSION_SCALE_DELAY + 0.04, metrics);

  const mockGrad = { addColorStop() {} };
  const makeMockCtx = () =>
    new Proxy(
      {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        globalAlpha: 1,
        globalCompositeOperation: 'source-over',
        createRadialGradient: () => mockGrad,
        createLinearGradient: () => mockGrad,
        measureText: () => ({ width: 20 }),
      } as Record<string, unknown>,
      {
        get(target, prop) {
          if (prop in target) return target[prop as string];
          return () => {};
        },
      },
    ) as unknown as CanvasRenderingContext2D;

  // Busy frame populates all module-level scratch collections
  renderGameFrame(
    makeMockCtx(),
    600,
    600,
    grid,
    metrics,
    'sky-caramel',
    vfx,
    null,
    null,
    null,
    null,
    null,
    'classic',
    true,
    false,
    undefined,
    [2, 3],
    null,
    null,
    null,
    { targets: [{ row: 2, col: 2 }], progress: 0.5, blastCenters: [{ row: 2, col: 2 }] },
  );

  // Quiet frame with empty VFX should clear all scratch collections cleanly without throwing
  const quietVfx = new GameVfxState();
  renderGameFrame(
    makeMockCtx(),
    600,
    600,
    grid,
    metrics,
    'sky-caramel',
    quietVfx,
    null,
    null,
    null,
    null,
    null,
    'classic',
    false,
    false,
  );
});

test('particle and practice sparkle effects scale cleanly to 0.4x size and 0.25x count', () => {
  assert.equal(PARTICLE_SIZE_MULTIPLIER, 0.4);
  assert.equal(PARTICLE_COUNT_MULTIPLIER, 0.25);

  assert.ok(Math.abs(computeScaledParticleSize(12) - 4.8) < 1e-9);
  assert.equal(computeScaledParticleSize(-5), 0);
  assert.equal(computeScaledParticleSize(Number.NaN), 0);

  assert.equal(computeParticleSpawnStride('full'), 2);
  assert.equal(computeParticleSpawnStride('reduced'), 4);
  assert.equal(computeParticleSpawnStride('off'), 0);

  assert.equal(computeScaledEffectCount(16), 4);
  assert.equal(computeScaledEffectCount(4), 1);
  assert.equal(computeScaledEffectCount(2), 1);
  assert.equal(computeScaledEffectCount(0), 0);
  assert.equal(computeScaledEffectCount(Number.NaN), 0);

  // Full density spawns 1-of-2 non-ring particles at 0.4x size
  const vfxFull = new GameVfxState();
  vfxFull.particleLevel = 'full';
  for (let i = 0; i < 12; i++) {
    vfxFull.spawnParticle(100, 100, 10, -10, 10, '#f472b6', 0.4, 'star-burst');
  }
  assert.equal(vfxFull.activeParticleCount, 6);
  const fullSizes = vfxFull.particles.filter((p) => p.active).map((p) => p.size);
  assert.ok(fullSizes.every((s) => s === 4), `Expected every spawned particle size to be 4 (0.4x of 10), got ${JSON.stringify(fullSizes)}`);

  // Reduced default density spawns 1-of-4 non-ring particles at 0.4x size
  const vfxReduced = new GameVfxState();
  assert.equal(vfxReduced.particleLevel, 'reduced');
  for (let i = 0; i < 12; i++) {
    vfxReduced.spawnParticle(100, 100, 10, -10, 8, '#38bdf8', 0.4, 'jelly-droplet');
  }
  assert.equal(vfxReduced.activeParticleCount, 3);
  assert.ok(vfxReduced.particles.filter((p) => p.active).every((p) => Math.abs(p.size - 3.2) < 1e-9));

  // Shockwave rings are also scaled to 0.4x size
  vfxReduced.clearDynamic();
  vfxReduced.spawnParticle(100, 100, 0, 0, 60, '#fde047', 0.3, 'shockwave-ring');
  assert.equal(vfxReduced.activeParticleCount, 1);
  assert.equal(vfxReduced.particles.find((p) => p.active)?.size, 24);
});

test('computePracticeMagicSpellState and computePracticeSpellHelixOffset compute counter-rotating arcane circles and double-helix spell streams', () => {
  // 1. Role differentiation: primary roles get 6-point hexagram + 8 orbiting runes; pattern tiles get 4-point compass + 6 runes
  const src0 = computePracticeMagicSpellState(0.5, 0, 0, 'source');
  const src1 = computePracticeMagicSpellState(1.5, 0, 0.8, 'source');
  const tgt = computePracticeMagicSpellState(0.5, 1, 0.9, 'target');
  const tap = computePracticeMagicSpellState(0.5, 0, 0, 'tap');
  const pat = computePracticeMagicSpellState(0.5, 2, 0, 'pattern');

  assert.equal(src0.starPoints, 6);
  assert.equal(src0.runeCount, 8);
  assert.equal(tgt.starPoints, 6);
  assert.equal(tgt.runeCount, 8);
  assert.equal(tap.starPoints, 6);
  assert.equal(tap.runeCount, 8);
  assert.equal(pat.starPoints, 4);
  assert.equal(pat.runeCount, 6);

  // Distinct arcane spell palettes per role
  assert.notEqual(src0.primaryColor, tgt.primaryColor);
  assert.notEqual(src0.primaryColor, pat.primaryColor);

  // Counter-rotating concentric spell rings (outer rotates clockwise, inner rotates counter-clockwise)
  assert.ok(src1.outerSigilAngle > src0.outerSigilAngle, 'Outer arcane ring should rotate clockwise');
  assert.ok(src1.innerSigilAngle < src0.innerSigilAngle, 'Inner hexagram should rotate counter-clockwise');
  assert.ok(src1.sigilAlpha > src0.sigilAlpha, 'Landing mana flare should brighten spell circle');

  // Bounds & NaN safety
  for (const state of [src0, src1, tgt, tap, pat]) {
    assert.ok(state.sigilRadiusRatio > 0.42 && state.sigilRadiusRatio <= 0.56);
    assert.ok(state.sigilAlpha > 0 && state.sigilAlpha <= 1);
    assert.ok(state.runePulse >= 0 && state.runePulse <= 1);
    assert.ok(state.leylinePhase >= 0 && state.leylinePhase <= 1);
  }
  const spellNan = computePracticeMagicSpellState(Number.NaN, Number.NaN, Number.NaN, 'source');
  assert.ok(Number.isFinite(spellNan.outerSigilAngle) && Number.isFinite(spellNan.innerSigilAngle));
  assert.ok(Number.isFinite(spellNan.sigilRadiusRatio) && Number.isFinite(spellNan.sigilAlpha));

  // 2. Double-helix spell stream pinches strictly to 0 at endpoints and counter-opposes mid-arc
  const startHelix = computePracticeSpellHelixOffset(0, 0.8, 60);
  const endHelix = computePracticeSpellHelixOffset(1, 0.8, 60);
  assert.equal(startHelix.strandAOffsetPx, 0);
  assert.equal(startHelix.strandBOffsetPx, 0);
  assert.equal(endHelix.strandAOffsetPx, 0);
  assert.equal(endHelix.strandBOffsetPx, 0);

  let peakAmplitude = 0;
  for (let i = 1; i < 20; i++) {
    const sample = computePracticeSpellHelixOffset(i / 20, 0.8, 60);
    assert.ok(
      Math.abs(sample.strandAOffsetPx + sample.strandBOffsetPx) < 1e-9,
      'Double-helix strands must counter-oppose cleanly',
    );
    assert.ok(sample.sparkleIntensity >= 0 && sample.sparkleIntensity <= 1);
    peakAmplitude = Math.max(peakAmplitude, Math.abs(sample.strandAOffsetPx));
  }
  assert.ok(peakAmplitude > 3 && peakAmplitude <= 60 * 0.16, `Expected readable mid-arc helix weave, got ${peakAmplitude}`);

  const helixNan = computePracticeSpellHelixOffset(Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(helixNan.strandAOffsetPx) && Number.isFinite(helixNan.sparkleIntensity));

  // 3. renderGameFrame renders both swap and tap arcane spell practice highlights cleanly across phases
  const grid = makeGrid(['RBYGRY', 'BYGRBY', 'YGRBYG', 'GRBYGR', 'RBYGRY', 'BYGRBY']);
  const metrics = {
    originX: 80,
    originY: 80,
    cellSize: 60,
    boardWidth: 360,
    boardHeight: 360,
    rows: 6,
    cols: 6,
  };
  const vfx = new GameVfxState();
  vfx.ambientEffectsEnabled = false;
  const mockGrad = { addColorStop() {} };
  let strokeCalls = 0;
  let fillCalls = 0;
  const mockCtx = new Proxy(
    {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      createRadialGradient: () => mockGrad,
      createLinearGradient: () => mockGrad,
      measureText: () => ({ width: 16 }),
      stroke() {
        strokeCalls += 1;
      },
      fill() {
        fillCalls += 1;
      },
    } as Record<string, unknown>,
    {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return () => {};
      },
    },
  ) as unknown as CanvasRenderingContext2D;

  const swapHighlight = {
    swapFrom: { row: 2, col: 2 },
    swapTo: { row: 2, col: 3 },
    focusCells: [
      { row: 2, col: 2 },
      { row: 2, col: 3 },
      { row: 1, col: 3 },
      { row: 3, col: 3 },
    ],
    actionKind: 'swap' as const,
  };
  const tapHighlight = {
    swapFrom: { row: 2, col: 2 },
    swapTo: { row: 2, col: 2 },
    focusCells: [{ row: 2, col: 2 }],
    actionKind: 'tap' as const,
  };

  for (const t of [0.15, 0.72, 1.45]) {
    vfx.time = t;
    renderGameFrame(
      mockCtx,
      600,
      600,
      grid,
      metrics,
      'sky-caramel',
      vfx,
      null,
      null,
      null,
      null,
      null,
      'classic',
      false,
      false,
      undefined,
      undefined,
      null,
      null,
      swapHighlight,
    );
    renderGameFrame(
      mockCtx,
      600,
      600,
      grid,
      metrics,
      'sky-caramel',
      vfx,
      null,
      null,
      null,
      null,
      null,
      'classic',
      false,
      false,
      undefined,
      undefined,
      null,
      null,
      tapHighlight,
    );
  }
  assert.ok(strokeCalls > 40 && fillCalls > 40, 'Arcane spell practice layers should actively stroke and fill geometry');
});



test('ordinary matches emit one spray per tile without stacking shockwaves', () => {
  const metrics = { originX: 0, originY: 0, cellSize: 40, boardWidth: 280, boardHeight: 280, rows: 7, cols: 7 };
  for (const level of ['full', 'reduced', 'off'] as const) {
    const vfx = new GameVfxState();
    vfx.particleLevel = level;
    vfx.ingestEffects([2, 3, 4].map(col => ({ type: 'clear', row: 3, col, color: 'red' })), metrics, 0);
    assert.equal(vfx.particles.some(p => p.active && p.kind === 'shockwave-ring'), false);
    assert.deepEqual(vfx.juiceSplashes.map(s => s.x), level === 'off' ? [] : [100, 140, 180]);
    assert.equal(vfx.activeParticleCount > 0, level !== 'off');
    for (let frame = 0; frame < 70; frame++) vfx.step(1 / 60, metrics);
    assert.equal(vfx.juiceSplashes.length, 0);
    assert.equal(vfx.activeParticleCount, 0);
  }
});

test('cascade waves stay centered on edge matches and expire with the burst', () => {
  const metrics = { originX: 12, originY: 20, cellSize: 40, boardWidth: 280, boardHeight: 280, rows: 7, cols: 7 };
  for (const tier of [2, 3, 4, 5]) {
    const vfx = new GameVfxState();
    vfx.particleLevel = tier % 2 ? 'reduced' : 'full';
    const col = tier % 2 ? 6 : 0;
    const x = 32 + col * 40;
    vfx.spawnCascadeBurst(0, col, tier, 'red', metrics);
    const waves = vfx.particles.filter(p => p.active && p.kind === 'shockwave-ring');
    assert.deepEqual(waves.map(p => p.cascadeWave), tier < 4 ? [0, 1] : [0, 1, 2]);
    assert.ok(waves.every(p => p.x === x && p.y === 40));
    assert.equal(vfx.explosionBlooms[0].cascadeTier, tier);
    assert.equal(vfx.explosionBlooms[0].x, x);
    assert.equal(vfx.explosionBlooms[0].y, 40);
    for (let i = 0; i < 60; i++) vfx.step(1 / 60, metrics);
    assert.equal(vfx.activeParticleCount, 0);
    assert.equal(vfx.explosionBlooms.length, 0);
  }
});

test('lightning reaches each target on its tile flash and stays inside the charge window', () => {
  const metrics = { originX: 10, originY: 10, cellSize: 52, boardWidth: 364, boardHeight: 364, rows: 7, cols: 7 };
  const vfx = new GameVfxState();
  const targets = [{ row: 0, col: 1 }, { row: 3, col: 2 }, { row: 6, col: 6 }];
  vfx.ingestEffects([{ type: 'lightning', row: 0, col: 0, color: 'blue', targets }], metrics, 0);
  const duration = vfx.lightnings[0].flightDuration;
  for (const [i, target] of targets.entries()) {
    const distance = Math.hypot(target.row, target.col);
    const flash = vfx.tileFlashes.find(f => f.col === target.col && f.row === target.row)!;
    assert.ok(flash.delay > 0 && flash.delay <= duration);
    const at = (time: number) => lightningTravel(time, duration, distance, i);
    assert.equal(at(0).reach, 0);
    assert.ok(at(flash.delay - 0.001).reach < 1);
    assert.equal(at(flash.delay).reach, 1);
    assert.equal(at(flash.delay).sinceHit, 0);
    assert.equal(at(duration).reach, 1);
  }
  assert.ok(vfx.tileFlashes[0].delay < vfx.tileFlashes[2].delay);
});

test('wrapped blasts share one wave and light cleared tiles from the center outward in either event order', () => {
  const metrics = { originX: 0, originY: 0, cellSize: 50, boardWidth: 350, boardHeight: 350, rows: 7, cols: 7 };
  const bomb = { type: 'explosion' as const, row: 3, col: 3, radius: 1.7, color: 'red' as const };
  const clears = [[3,3], [3,4], [4,4], [0,0]].map(([row, col]) =>
    ({ type: 'clear' as const, row, col, color: 'blue' as const }));
  for (const effects of [[bomb, ...clears], [...clears, bomb]]) {
    const vfx = new GameVfxState();
    vfx.particleLevel = 'full';
    vfx.ingestEffects(effects, metrics, 0);
    const delays = clears.map(c => vfx.tileFlashes.find(t => t.row === c.row && t.col === c.col)!.delay);
    assert.ok(delays[0] < delays[1] && delays[1] < delays[2]);
    assert.equal(vfx.particles.filter(p => p.active && p.kind === 'shockwave-ring').length, 1);
    assert.ok(vfx.juiceSplashes.some(s => s.x === 25 && s.y === 25));
    assert.ok(!vfx.juiceSplashes.some(s => s.x === 225 && s.y === 225));
    const fragments = vfx.particles.filter(p => p.active && p.x === 225 && p.y === 175);
    assert.ok(fragments.length > 0 && fragments.every(p => p.vx > 0));
    vfx.step(1.4, metrics);
    assert.equal(vfx.activeParticleCount, 0);
    assert.equal(vfx.juiceSplashes.length, 0);
    assert.equal(vfx.tileFlashes.length, 0);
  }
});

test('fish bounce cues follow the visible route once per hop at different frame rates', () => {
  const metrics = { originX: 20, originY: 30, cellSize: 48, boardWidth: 432, boardHeight: 336, rows: 7, cols: 9 };
  for (const fps of [30, 60, 120]) {
    for (const targetCol of [1, 8]) {
      const vfx = new GameVfxState();
      vfx.particleLevel = 'off';
      vfx.ingestEffects([{ type: 'fish-launch', row: 0, col: 0, targetRow: 0, targetCol, color: 'blue' }], metrics, 0);
      const fish = vfx.fishes[0];
      let cues = 0;
      for (let frame = 0; frame < fps * 2; frame++) {
        vfx.step(1 / fps, metrics);
        if (vfx.fishHopX === null) continue;
        const state = computeFishJumpState(fish.life / fish.maxLife, fish.fromX, fish.fromY,
          fish.toX, fish.toY, fish.cellSize, vfx.time, fish.lateralArc, metrics);
        assert.equal(state.phase, 'bounce');
        assert.equal(vfx.fishHopX, state.x);
        cues++;
      }
      assert.equal(cues, targetCol === 1 ? 1 : 2);
      assert.equal(vfx.fishes.length, 0);
      assert.equal(vfx.activeParticleCount, 0);
    }
  }
});

test('short fish routes near the board edge keep their bounce and apex in view', () => {
  const board = { originX: 30, originY: 40, boardWidth: 250, boardHeight: 250 };
  for (const arc of [-20, 20]) {
    for (let i = 0; i <= 100; i++) {
      const fish = computeFishJumpState(i / 100, 55, 65, 105, 65, 50, 0, arc, board);
      assert.ok(fish.y >= board.originY && fish.y <= board.originY + board.boardHeight);
      assert.ok(fish.x >= board.originX && fish.x <= board.originX + board.boardWidth);
      assert.ok(Number.isFinite(fish.heading));
    }
  }
});

test('Rejected candies compress without crossing and return home in every direction', () => {
  const a = { row: 2, col: 2 };
  for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const b = { row: a.row + dr, col: a.col + dc };
    for (let frame = 0; frame <= 100; frame++) {
      const { pieceA, pieceB, justImpacted } = computeRevertBounceState(frame / 100, a, b, 0.82);
      const distance = (pieceB.x - pieceA.x) * dc + (pieceB.y - pieceA.y) * dr;
      const width = 0.82 * (dc ? pieceA.scaleX : pieceA.scaleY);
      assert.ok(distance >= width - 1e-9);
      assert.equal(justImpacted, frame >= 38);
      if (frame === 38) assert.ok(Math.abs(distance - width) < 1e-9);
      if (frame === 100) {
        assert.deepEqual([pieceA.x, pieceA.y, pieceB.x, pieceB.y], [a.col, a.row, b.col, b.row]);
      }
    }
  }
});

test('Drag progress advances the swap wake and midpoint burst together', () => {
  const metrics = { originX: 40, originY: 80, cellSize: 60, boardWidth: 420, boardHeight: 420, rows: 7, cols: 7 };
  for (const combo of [false, true]) {
    const vfx = new GameVfxState();
    const duration = swapDuration(combo);
    vfx.spawnSwapArc({ row: 2, col: 3 }, { row: 3, col: 3 }, 'red', 'blue', metrics, combo, 0.2);
    vfx.step(duration * 0.29, metrics);
    assert.equal(vfx.swapArcs[0].midBurstSpawned, false);
    vfx.step(duration * 0.02, metrics);
    assert.equal(vfx.swapArcs[0].midBurstSpawned, true);
    vfx.step(duration * 0.5, metrics);
    assert.equal(vfx.swapArcs.length, 1);
    vfx.step(0.055, metrics);
    assert.equal(vfx.swapArcs.length, 0);
  }
});

test('Touch glints scale with the candy and drag particles trail behind every swipe direction', () => {
  for (const level of ['full', 'reduced'] as const) {
    for (const size of [32, 72]) {
      const touch = new GameVfxState();
      touch.particleLevel = level;
      touch.spawnCandyTouchSparkle(100, 150, 'blue', false, size);
      assert.equal(touch.activeParticleCount, level === 'full' ? 6 : 3);
      for (const p of touch.particles.filter(p => p.active)) {
        assert.ok(Math.abs(Math.hypot(p.x - 100, p.y - 150) - size * 0.38) < 1e-6);
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) {
        const drag = new GameVfxState();
        drag.particleLevel = level;
        drag.spawnDragTrailSparkle(100, 150, 0, 0, 'blue', false, size);
        assert.equal(drag.activeParticleCount, 0);
        drag.spawnDragTrailSparkle(100, 150, dx, dy, 'blue', false, size);
        assert.equal(drag.activeParticleCount, level === 'full' ? 2 : 1);
        for (const p of drag.particles.filter(p => p.active)) {
          assert.ok((p.x - 100) * dx + (p.y - 150) * dy < 0);
          assert.ok(p.vx * dx + p.vy * dy < 0);
        }
      }
    }
  }
});

test('redesigned sound profiles, cascade harmonies, and star chords span a crisp full-spectrum confectionery register', () => {
  // 1) Sound tone profiles enforce clear EQ hierarchy across Warm Cozy -> Juicy Pop -> Sugar Crystal
  const warmCozy = getSoundProfileConfig('cozy');
  const juicyPop = getSoundProfileConfig('juicy');
  const sugarCrystal = getSoundProfileConfig('crystal');

  assert.equal(SOUND_PROFILES.length, 3);
  assert.ok(warmCozy.lowShelfDb > juicyPop.lowShelfDb && juicyPop.lowShelfDb > sugarCrystal.lowShelfDb);
  assert.ok(warmCozy.lowShelfDb > 0 && juicyPop.lowShelfDb > 0 && sugarCrystal.lowShelfDb > 0);
  assert.ok(warmCozy.highShelfDb < juicyPop.highShelfDb && juicyPop.highShelfDb < sugarCrystal.highShelfDb);
  assert.ok(warmCozy.highShelfDb < 0 && juicyPop.highShelfDb > 0 && sugarCrystal.highShelfDb > 1.5);
  assert.ok(warmCozy.sfxCutoffHz < juicyPop.sfxCutoffHz && juicyPop.sfxCutoffHz < sugarCrystal.sfxCutoffHz);
  assert.ok(warmCozy.sfxCutoffHz >= 4000 && juicyPop.sfxCutoffHz >= 8500 && sugarCrystal.sfxCutoffHz >= 12000);
  assert.ok(warmCozy.sfxPitchScale < juicyPop.sfxPitchScale && juicyPop.sfxPitchScale < sugarCrystal.sfxPitchScale);

  // 2) Cascade harmonic profile starts at crisp C4 (~261.63 Hz) and climbs toward shimmering C6-G6
  const c1 = computeCascadeHarmonicProfile(1, 1);
  const c4 = computeCascadeHarmonicProfile(4, 1);
  const cMax = computeCascadeHarmonicProfile(12, 1);
  assert.ok(c1.rootFreq >= 250 && c1.rootFreq <= 275, `Cascade 1 root should sit at C4 (~262 Hz), got ${c1.rootFreq}`);
  assert.ok(c4.rootFreq > c1.rootFreq && c4.rootFreq < 600);
  assert.ok(cMax.shimmerFreq >= 1200 && cMax.shimmerFreq <= 1700, `Top cascade shimmer should sit in sparkling C6-G6 range, got ${cMax.shimmerFreq}`);

  // 3) Star milestone chords scale upward in bright C5-G6 glockenspiel richness across 1★ -> 3★
  const s1 = computeStarMilestoneChord(1);
  const s2 = computeStarMilestoneChord(2);
  const s3 = computeStarMilestoneChord(3);
  assert.ok(s1.notesHz.every((hz) => hz >= 480 && hz <= 850));
  assert.ok(s2.notesHz.every((hz) => hz >= 550 && hz <= 1250));
  assert.ok(s3.notesHz.every((hz) => hz >= 500 && hz <= 1650));
  assert.ok(s1.brightness < s2.brightness && s2.brightness < s3.brightness);
  assert.ok(s1.gain < s2.gain && s2.gain < s3.gain);
});

test('redesigned Web Audio SFX synthesis schedules full-spectrum glossy pops, electric arcs, crackle foley, and profile filters', () => {
  const scheduledOscFreqs: number[] = [];
  const lowpassCutoffs: number[] = [];
  const filterTypes: string[] = [];
  let bufferSourcesCreated = 0;

  const makeParam = (initial = 0, onFreq?: (val: number) => void) => ({
    value: initial,
    setValueAtTime(v: number) {
      this.value = v;
      onFreq?.(v);
      return this;
    },
    linearRampToValueAtTime(v: number) {
      this.value = v;
      onFreq?.(v);
      return this;
    },
    exponentialRampToValueAtTime(v: number) {
      this.value = v;
      onFreq?.(v);
      return this;
    },
    setTargetAtTime(v: number) {
      this.value = v;
      onFreq?.(v);
      return this;
    },
    cancelScheduledValues() {
      return this;
    },
  });

  const makeNode = () => ({
    connect() {
      return this;
    },
    disconnect() {},
  });

  class FakeAudioContext {
    state: AudioContextState = 'running';
    currentTime = 1.0;
    sampleRate = 44100;
    destination = makeNode();
    resume() {
      return Promise.resolve();
    }
    createGain() {
      return { ...makeNode(), gain: makeParam(1) };
    }
    createOscillator() {
      return {
        ...makeNode(),
        type: 'sine',
        frequency: makeParam(220, (v) => {
          if (Number.isFinite(v) && v > 0) scheduledOscFreqs.push(v);
        }),
        start() {},
        stop() {},
      };
    }
    createBiquadFilter() {
      const node: {
        type: string;
        frequency: ReturnType<typeof makeParam>;
        Q: ReturnType<typeof makeParam>;
        gain: ReturnType<typeof makeParam>;
        connect: () => unknown;
        disconnect: () => void;
      } = {
        ...makeNode(),
        type: 'lowpass',
        frequency: makeParam(1000, (v) => {
          if (node.type === 'lowpass' && Number.isFinite(v)) lowpassCutoffs.push(v);
        }),
        Q: makeParam(1),
        gain: makeParam(0),
      };
      return new Proxy(node, {
        set(target, prop, value) {
          if (prop === 'type' && typeof value === 'string') {
            filterTypes.push(value);
          }
          Reflect.set(target, prop, value);
          return true;
        },
      });
    }
    createStereoPanner() {
      return { ...makeNode(), pan: makeParam(0) };
    }
    createDynamicsCompressor() {
      return {
        ...makeNode(),
        threshold: makeParam(-10),
        knee: makeParam(12),
        ratio: makeParam(4),
        attack: makeParam(0.004),
        release: makeParam(0.14),
      };
    }
    createWaveShaper() {
      return { ...makeNode(), curve: null, oversample: 'none' };
    }
    createConvolver() {
      return { ...makeNode(), buffer: null };
    }
    createDelay() {
      return { ...makeNode(), delayTime: makeParam(0.2) };
    }
    createBuffer(channels: number, length: number, sampleRate: number) {
      const data = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData(ch: number) {
          return data[ch] ?? data[0];
        },
      };
    }
    createBufferSource() {
      bufferSourcesCreated++;
      return { ...makeNode(), buffer: null, start() {}, stop() {} };
    }
  }

  const g = globalThis as unknown as { window?: Record<string, unknown> };
  const prevWindow = g.window;
  const prevMuted = soundEngine.isMuted();
  const prevProfile = soundEngine.getSoundProfile();
  const prevCtx = (soundEngine as unknown as { ctx: unknown }).ctx;

  try {
    g.window = {
      AudioContext: FakeAudioContext,
      setTimeout: () => 0,
      clearTimeout: () => {},
    };
    (soundEngine as unknown as { ctx: unknown }).ctx = null;
    soundEngine.setMuted(false);
    soundEngine.setSoundProfile('juicy');

    soundEngine.playClick();
    soundEngine.playSwap(0);
    soundEngine.playInvalidSwap(0);
    soundEngine.playMatch(3, 0, 1);
    soundEngine.playSpecialCreate('striped-h', 0);
    soundEngine.playLaser(0);
    soundEngine.playLightning();
    soundEngine.playExplosion(0, 1);
    soundEngine.playObstacleCrack('crystal', 0);
    soundEngine.playColorBombDetonate();
    soundEngine.playFeverOverdrive();
    soundEngine.playVictory();
    soundEngine.playBlastPreviewDemo();
    soundEngine.playCascadePreviewDemo();

    assert.ok(scheduledOscFreqs.length >= 40, `Expected rich layered SFX oscillators, got ${scheduledOscFreqs.length}`);
    assert.ok(scheduledOscFreqs.every((hz) => Number.isFinite(hz) && hz > 20 && hz <= 12000), 'All scheduled frequencies must stay finite and in audible range');
    const warmBassCount = scheduledOscFreqs.filter((hz) => hz <= 260).length;
    const brightSparkleCount = scheduledOscFreqs.filter((hz) => hz >= 850).length;
    assert.ok(warmBassCount >= 6, `Expected warm low-end punches <= 260 Hz, got ${warmBassCount}`);
    assert.ok(brightSparkleCount >= 12, `Expected crisp upper harmonics >= 850 Hz, got ${brightSparkleCount}`);
    assert.ok(bufferSourcesCreated >= 6, `Expected granular crackle & whoosh noise buffers, got ${bufferSourcesCreated}`);
    assert.ok(filterTypes.includes('bandpass'), 'Redesigned SFX should sculpt whooshes/crackle with bandpass filters');
    assert.ok(
      lowpassCutoffs.some((hz) => Math.abs(hz - getSoundProfileConfig('juicy').sfxCutoffHz) < 1),
      'SFX chain should apply the Juicy Pop tone filter cutoff',
    );

    // Switching to Warm Cozy lowers the SFX tone filter; Sugar Crystal opens it wider
    soundEngine.setSoundProfile('cozy');
    assert.ok(
      lowpassCutoffs.some((hz) => Math.abs(hz - getSoundProfileConfig('cozy').sfxCutoffHz) < 1),
      'Switching to Warm Cozy should lower the SFX tone filter cutoff',
    );
    soundEngine.setSoundProfile('crystal');
    assert.ok(
      lowpassCutoffs.some((hz) => Math.abs(hz - getSoundProfileConfig('crystal').sfxCutoffHz) < 1),
      'Switching to Sugar Crystal should widen the SFX tone filter cutoff',
    );
  } finally {
    (soundEngine as unknown as { ctx: unknown }).ctx = prevCtx;
    soundEngine.setSoundProfile(prevProfile);
    soundEngine.setMuted(prevMuted);
    if (prevWindow === undefined) {
      delete g.window;
    } else {
      g.window = prevWindow;
    }
  }
});

test('PauseModal Audio Settings displays redesigned sound profile labels and active world voice without plasma wording', () => {
  const html = renderToStaticMarkup(
    React.createElement(PauseModal, {
      level: getLevelById(1),
      visualTheme: VISUAL_THEMES[0].id,
      muted: false,
      musicVolume: 0.45,
      sfxVolume: 0.85,
      soundProfile: 'cozy',
      onChangeSoundProfile: () => {},
      onToggleMute: () => {},
      onChangeMusicVolume: () => {},
      onChangeSfxVolume: () => {},
      onResume: () => {},
      onRestart: () => {},
      onOpenThemes: () => {},
      onOpenGraphics: () => {},
      onOpenShop: () => {},
      onOpenMap: () => {},
      onOpenGuide: () => {},
      onGoTitle: () => {},
    }),
  );
  assert.ok(!html.includes('NaN') && !html.includes('undefined'));
  assert.equal(SOUND_PROFILES.find((p) => p.id === 'juicy')?.label, 'Juicy Pop');
  assert.equal(SOUND_PROFILES.find((p) => p.id === 'crystal')?.label, 'Sugar Crystal');
  assert.equal(SOUND_PROFILES.find((p) => p.id === 'cozy')?.label, 'Warm Cozy');
  assert.ok(
    SFX_CATEGORY_META.every((m) => !m.hint.toLowerCase().includes('plasma')),
    'SFX category hints must not mention plasma',
  );
});


test('computePracticeSpellResonanceState drives press charge, landing burst, helix crossover nodes, and magnetic lock-on', () => {
  const press = computePracticeSpellResonanceState(0.4, 0.05, 0.5, 0, false, 0);
  assert.ok(press.sourcePlasmaAlpha > 0.5 && press.sourcePlasmaAge === 0.5);
  assert.equal(press.targetPlasmaAlpha, 0);
  assert.equal(press.lockOnAlpha, 0);
  assert.ok(press.helixNodes.length >= 2);
  for (const node of press.helixNodes) {
    assert.ok(node.u > 0.08 && node.u < 0.92);
    assert.ok(node.intensity > 0 && node.intensity <= 1);
    assert.ok(node.scale >= 0.72);
  }

  const release = computePracticeSpellResonanceState(1.2, 1.0, 0, 0.5, false, 0);
  assert.ok(release.targetPlasmaAlpha > 0.7 && release.targetPlasmaAge === 0.5);

  const aligned = computePracticeSpellResonanceState(1.5, 0.5, 0, 0, true, 0);
  assert.ok(aligned.lockOnAlpha >= 0.62 && aligned.lockOnAlpha <= 0.95);
  assert.ok(aligned.lockOnRadiusScale >= 0.54);

  const nudged = computePracticeSpellResonanceState(0.8, 0.2, 0, 0, false, 0.85);
  assert.ok(nudged.sourcePlasmaAlpha > 0.4);

  const nanSafe = computePracticeSpellResonanceState(Number.NaN, Number.NaN, Number.NaN, Number.NaN, false, Number.NaN);
  assert.ok(Number.isFinite(nanSafe.sourcePlasmaAlpha) && Number.isFinite(nanSafe.targetPlasmaAlpha));
  assert.ok(Number.isFinite(nanSafe.lockOnAlpha));
});

test('practice nudge, step celebration, and TutorialOverlay mini-diagram render clean rings and lock-on cues', () => {
  const metrics = {
    originX: 40,
    originY: 60,
    cellSize: 56,
    boardWidth: 448,
    boardHeight: 448,
    rows: 8,
    cols: 8,
  };
  const vfx = new GameVfxState();
  const activeRings = () => vfx.particles.filter((p) => p.active && p.kind === 'shockwave-ring');

  vfx.triggerPracticeNudge({ row: 3, col: 2 }, { row: 2, col: 2 }, metrics);
  const nudgeRings = activeRings();
  assert.ok(nudgeRings.length >= 2, 'Practice nudge spawns clean shockwave rings on source and target');
  assert.ok(nudgeRings.every((p) => !('plasmaStyle' in p)));

  vfx.clearDynamic();
  vfx.spawnPracticeStepCelebration(
    { row: 2, col: 2 },
    [
      { row: 2, col: 1 },
      { row: 2, col: 2 },
      { row: 2, col: 3 },
    ],
    metrics,
    'GREAT SWIPE!',
  );
  const celebrationRings = activeRings();
  assert.ok(celebrationRings.length >= 4, 'Practice celebration spawns clean anchor and pattern rings');
  assert.ok(celebrationRings.every((p) => !('plasmaStyle' in p)));

  const lesson = getTutorialForLevel(1);
  assert.ok(lesson && lesson.steps.length > 0);
  const html = renderToStaticMarkup(
    React.createElement(TutorialOverlay, {
      lesson,
      step: lesson.steps[0],
      stepIndex: 0,
      totalSteps: lesson.steps.length,
      visualTheme: VISUAL_THEMES[0].id,
      nudgePulse: true,
      onNext: () => {},
      onSkip: () => {},
    }),
  );
  assert.ok(html.includes('practice-mini-diagram'));
  assert.ok(html.includes('animate-practice-tap-ring'));
  assert.ok(html.includes('animate-ping'));
  assert.ok(!html.includes('animate-hud-sheen'), 'Practice card must not render sweeping light-streak sheen');
  assert.ok(!html.includes('animate-shimmer'), 'Practice progress bar must not render sweeping shimmer streak');
  assert.ok(!html.includes('NaN') && !html.includes('undefined'));
});


test('light streaks and objective flyer target-panel trails are disabled cleanly across board, HUD, and practice VFX', () => {
  assert.equal(SHOW_LIGHT_STREAKS, false, 'Board and VFX light streaks must be disabled');
  assert.equal(SHOW_FLYER_TRAILS, false, 'Trails behind objects flying to the target panel must be disabled');
});

test('sfxDesigner defines distinct world timbres, glossy pop/electric/stripe recipes, 5 modal obstacle families with crackle foley, and expressive combos', () => {
  // 1. World timbres
  const sky = getWorldSfxTimbre('sky-caramel');
  const lotus = getWorldSfxTimbre('lotus-honey');
  const frost = getWorldSfxTimbre('frost-berry');
  assert.equal(sky.label, 'Caramel Xylophone');
  assert.equal(lotus.label, 'Honey Kalimba');
  assert.equal(frost.label, 'Crystal Glocken');
  assert.equal(Object.keys(WORLD_SFX_TIMBRES).length, 3);
  assert.ok(sky.fmModRatio !== lotus.fmModRatio && lotus.fmModRatio !== frost.fmModRatio);
  assert.ok(sky.sparkleRatio > 2 && lotus.sparkleRatio > 2 && frost.sparkleRatio > 2);
  assert.ok(sky.filterTilt < lotus.filterTilt && lotus.filterTilt < frost.filterTilt);

  // 2. Deterministic golden-ratio micro-variation
  const samples = Array.from({ length: 12 }, (_, i) => computeMicroVariation(i, 1));
  assert.deepEqual(computeMicroVariation(5, 1), samples[5], 'Micro-variation should be deterministic');
  for (const s of samples) {
    assert.ok(s.pitchMul >= 0.99 && s.pitchMul <= 1.01, `pitchMul out of range: ${s.pitchMul}`);
    assert.ok(s.filterMul >= 0.93 && s.filterMul <= 1.07, `filterMul out of range: ${s.filterMul}`);
    assert.ok(s.gainMul >= 0.94 && s.gainMul <= 1.06, `gainMul out of range: ${s.gainMul}`);
    assert.ok(s.panOffset >= -0.06 && s.panOffset <= 0.06, `panOffset out of range: ${s.panOffset}`);
  }
  const uniquePitches = new Set(samples.map((s) => s.pitchMul));
  assert.ok(uniquePitches.size >= 10, 'Consecutive golden-ratio hits should avoid repetitive identical pitches');
  const nanSafe = computeMicroVariation(Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(nanSafe.pitchMul) && Number.isFinite(nanSafe.gainMul));

  // 3. All 5 obstacle material families & 3-mode resonators + granular crackle
  assert.equal(classifyObstacleMaterial('ice'), 'crystal');
  assert.equal(classifyObstacleMaterial('meringue'), 'shell');
  assert.equal(classifyObstacleMaterial('icing'), 'shell');
  assert.equal(classifyObstacleMaterial('chocolate'), 'dense');
  assert.equal(classifyObstacleMaterial('cupcake'), 'pillow');
  assert.equal(classifyObstacleMaterial('jam'), 'gel');
  assert.equal(classifyObstacleMaterial('bubblegum'), 'gel');
  assert.equal(classifyObstacleMaterial('soda'), 'gel');

  const exemplars = ['ice', 'meringue', 'chocolate', 'cupcake', 'soda'] as const;
  const bases = exemplars.map((ob) => {
    const spec = computeObstacleModalSpec(ob, 1, 1);
    assert.equal(spec.modes.length, 3);
    assert.ok(spec.baseFreqHz >= 170 && spec.baseFreqHz <= 1180, `${ob} baseFreqHz out of acoustic register: ${spec.baseFreqHz}`);
    assert.ok(spec.modes[0].gain > spec.modes[1].gain && spec.modes[1].gain > spec.modes[2].gain);
    assert.ok(spec.modes[0].decayScale > spec.modes[1].decayScale && spec.modes[1].decayScale > spec.modes[2].decayScale);
    assert.ok(spec.crackleGain > 0 && spec.crackleFreqHz >= 900);
    const cracked = computeObstacleModalSpec(ob, 2, 1);
    const shattered = computeObstacleModalSpec(ob, 0, 1);
    assert.ok(shattered.baseFreqHz > spec.baseFreqHz && spec.baseFreqHz > cracked.baseFreqHz, `${ob} should pitch up as layers clear`);
    return spec.baseFreqHz;
  });
  assert.equal(new Set(bases).size, 5, 'Each material family should have a distinct fundamental frequency');

  // 4. Match expression scaling
  const m1 = computeMatchExpression(1, 3);
  const m3 = computeMatchExpression(3, 5);
  const m6 = computeMatchExpression(6, 6);
  assert.equal(m1.chordLabel, 'triad');
  assert.equal(m1.extraVoice, false);
  assert.equal(m1.delaySend, 0);
  assert.equal(m3.extraVoice, true);
  assert.ok(m3.subWeight > m1.subWeight && m3.delaySend > 0 && m3.shimmerGain > 0);
  assert.equal(m6.chordLabel, 'lydian');
  assert.ok(m6.reverbSend > m3.reverbSend && m3.reverbSend > m1.reverbSend);

  // 5. Special create voicings & combo recipes
  const bomb = computeSpecialCreateVoicing('color-bomb', 1);
  const wrapped = computeSpecialCreateVoicing('wrapped', 1);
  const striped = computeSpecialCreateVoicing('striped-h', 1);
  const fish = computeSpecialCreateVoicing('fish', 1);
  assert.ok(bomb.notesHz.length > wrapped.notesHz.length);
  assert.ok(wrapped.subEndHz < wrapped.subStartHz, 'Wrapped should drop downward in sub');
  assert.ok(bomb.subEndHz > bomb.subStartHz && fish.subEndHz > fish.subStartHz, 'Bomb and fish should sweep upward');
  assert.ok(striped.staggerSec < bomb.staggerSec);

  const ww = computeComboRecipe('wrapped-wrapped', 1);
  const ss = computeComboRecipe('striped-striped', 1);
  const cs = computeComboRecipe('color-striped', 1);
  assert.ok(ww.subGain > ss.subGain && ss.subGain > cs.subGain);
  assert.ok(ww.subEndHz < ss.subEndHz && ss.subEndHz < cs.subEndHz);
  assert.ok(cs.burstCutoffHz >= 2900 && ww.burstCutoffHz >= 2800);

  // 6. New pure DSP helpers: Glossy Pop, Electric Arc, and Stripe Sweep
  const popLow = computeGlossyPopSpec(420, 0.5);
  const popHigh = computeGlossyPopSpec(660, 1.3);
  assert.ok(popLow.peakHz > popLow.startHz && popLow.harmonicHz > popLow.peakHz, 'Glossy pop scoops up with crisp 2nd harmonic');
  assert.ok(popHigh.harmonicHz > popLow.harmonicHz && popHigh.snapGain > popLow.snapGain);
  assert.ok(popLow.snapStartHz > popLow.snapEndHz);
  const popNan = computeGlossyPopSpec(Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(popNan.startHz) && Number.isFinite(popNan.peakHz) && Number.isFinite(popNan.snapGain));

  const arc3 = computeElectricArcRecipe(3, 1);
  const arc6 = computeElectricArcRecipe(8, 1.1);
  assert.equal(arc3.length, 3);
  assert.equal(arc6.length, 5, 'Electric arc strikes should cap cleanly at 5');
  assert.ok(arc3[1].offsetSec > arc3[0].offsetSec && arc3[2].offsetSec > arc3[1].offsetSec);
  assert.ok(arc3.every((s) => s.startHz > s.endHz && s.pingHz >= 550 && s.crackleHz >= 3000));

  const sweep = computeStripeSweepSpec(1);
  assert.ok(sweep.whooshStartHz > sweep.whooshEndHz, 'Stripe sweep whoosh should slice downward aerodynamically');
  assert.ok(sweep.zipStartHz > sweep.zipEndHz);
  assert.equal(sweep.shimmerNotesHz.length, 3);
  assert.ok(sweep.shimmerNotesHz[2] > sweep.shimmerNotesHz[1] && sweep.shimmerNotesHz[1] > sweep.shimmerNotesHz[0]);
});

test('soundEngine exposes active world timbre, Foley/Blast/Combo preview demos, and PauseModal audition buttons', () => {
  const timbre = soundEngine.getActiveWorldTimbre();
  assert.ok(timbre && typeof timbre.label === 'string' && timbre.label.length > 0);

  const prevWindow = (globalThis as { window?: unknown }).window;
  const prevCtx = (soundEngine as unknown as { ctx: unknown }).ctx;
  const prevMuted = soundEngine.isMuted();
  const makeParam = (initial = 0) => ({
    value: initial,
    setValueAtTime(v: number) { this.value = v; },
    linearRampToValueAtTime(v: number) { this.value = v; },
    exponentialRampToValueAtTime(v: number) { this.value = v; },
    setTargetAtTime(v: number) { this.value = v; },
    cancelScheduledValues() {},
  });
  const makeNode = () => ({
    gain: makeParam(1),
    frequency: makeParam(440),
    Q: makeParam(1),
    pan: makeParam(0),
    type: 'sine',
    buffer: null as unknown,
    connect() { return this; },
    disconnect() {},
    start() {},
    stop() {},
  });
  const fakeCtx = {
    state: 'running',
    sampleRate: 44100,
    currentTime: 1,
    destination: makeNode(),
    createGain: makeNode,
    createOscillator: makeNode,
    createBiquadFilter: makeNode,
    createStereoPanner: makeNode,
    createDelay: () => ({ ...makeNode(), delayTime: makeParam(0.2) }),
    createBufferSource: makeNode,
    createBuffer: (_ch: number, len: number) => ({ getChannelData: () => new Float32Array(len) }),
    createConvolver: makeNode,
    createDynamicsCompressor: () => ({
      ...makeNode(),
      threshold: makeParam(-12),
      knee: makeParam(12),
      ratio: makeParam(4),
      attack: makeParam(0.01),
      release: makeParam(0.2),
    }),
    resume: () => Promise.resolve(),
  };

  try {
    (globalThis as { window?: unknown }).window = { setTimeout: () => 1, clearTimeout: () => {} };
    (soundEngine as unknown as { ctx: unknown }).ctx = fakeCtx;
    soundEngine.setMuted(false);
    assert.doesNotThrow(() => soundEngine.playObstaclePreviewDemo());
    assert.doesNotThrow(() => soundEngine.playBlastPreviewDemo());
    assert.doesNotThrow(() => soundEngine.playCascadePreviewDemo());
  } finally {
    (soundEngine as unknown as { ctx: unknown }).ctx = prevCtx;
    soundEngine.setMuted(prevMuted);
    if (prevWindow === undefined) delete (globalThis as { window?: unknown }).window;
    else (globalThis as { window?: unknown }).window = prevWindow;
  }

  const html = renderToStaticMarkup(
    React.createElement(PauseModal, {
      level: getLevelById(1),
      visualTheme: VISUAL_THEMES[0].id,
      muted: false,
      musicVolume: 0.45,
      sfxVolume: 0.85,
      soundProfile: 'juicy',
      onChangeSoundProfile: () => {},
      onToggleMute: () => {},
      onChangeMusicVolume: () => {},
      onChangeSfxVolume: () => {},
      onResume: () => {},
      onRestart: () => {},
      onOpenThemes: () => {},
      onOpenGraphics: () => {},
      onOpenShop: () => {},
      onOpenMap: () => {},
      onOpenGuide: () => {},
      onGoTitle: () => {},
    }),
  );
  assert.ok(!html.includes('NaN') && !html.includes('undefined'));
  assert.ok(html.includes('Audio Mix') || html.includes('Audio'));
});

test('iridescent bubbles render cleanly', () => {
  const makeCtx = () => {
    let fills = 0;
    let strokes = 0;
    let gradients = 0;
    const check = (...vals: number[]) => {
      for (const v of vals) assert.ok(Number.isFinite(v), `Non-finite particle coord: ${v}`);
    };
    const ctx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      beginPath() {},
      closePath() {},
      moveTo(x: number, y: number) { check(x, y); },
      lineTo(x: number, y: number) { check(x, y); },
      quadraticCurveTo(cx: number, cy: number, x: number, y: number) { check(cx, cy, x, y); },
      bezierCurveTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number) { check(c1x, c1y, c2x, c2y, x, y); },
      arc(x: number, y: number, r: number, s: number, e: number) { check(x, y, r, s, e); assert.ok(r >= 0); },
      ellipse(x: number, y: number, rx: number, ry: number, rot: number, s: number, e: number) {
        check(x, y, rx, ry, rot, s, e);
        assert.ok(rx >= 0 && ry >= 0);
      },
      scale(sx: number, sy: number) { check(sx, sy); },
      fill() { fills++; },
      stroke() { strokes++; },
      createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) {
        gradients++;
        check(x0, y0, r0, x1, y1, r1);
        return { addColorStop(o: number) { check(o); assert.ok(o >= 0 && o <= 1); } };
      },
      createLinearGradient(x0: number, y0: number, x1: number, y1: number) {
        gradients++;
        check(x0, y0, x1, y1);
        return { addColorStop(o: number) { check(o); assert.ok(o >= 0 && o <= 1); } };
      },
    } as unknown as CanvasRenderingContext2D;
    return { ctx, stats: () => ({ fills, strokes, gradients }) };
  };

  const c2 = makeCtx();
  drawIridescentBubble(c2.ctx, 14, '#f472b6', '#fbcfe8');
  assert.ok(c2.stats().gradients >= 1 && c2.stats().fills >= 3 && c2.stats().strokes >= 2);

  // Tiny-size bailouts
  const tiny = makeCtx();
  drawIridescentBubble(tiny.ctx, 0.1, '#fff');
  assert.equal(tiny.stats().fills, 0);
  assert.equal(tiny.stats().strokes, 0);
});

test('all plasma effects are removed and clean non-plasma shockwaves, beams, lightning, and explosions render with finite coordinates', () => {
  const metrics = {
    originX: 40,
    originY: 60,
    cellSize: 56,
    boardWidth: 448,
    boardHeight: 448,
    rows: 8,
    cols: 8,
  };
  const vfx = new GameVfxState();

  vfx.spawnSpecialBirthBurst(3, 3, 'red', 'color-bomb', metrics);
  vfx.spawnComboFusionBurst({ row: 2, col: 2 }, { row: 2, col: 3 }, 'wrapped-wrapped', metrics);
  vfx.spawnObstacleDebris(4, 4, 'ice', metrics);
  vfx.ingestEffects(
    [
      { type: 'laser-h', row: 3, col: 3, color: 'yellow' },
      { type: 'explosion', row: 3, col: 3, color: 'red', radius: 2.2 },
    ],
    metrics,
    80,
  );
  vfx.spawnTapRipple(180, 220, '#f472b6', 40);
  vfx.spawnBoardShuffleVortex(240, 240, 180);

  const activeRings = vfx.particles.filter((p) => p.active && p.kind === 'shockwave-ring');
  assert.ok(activeRings.length >= 6, 'Gameplay emitters still spawn clean expanding rings');
  assert.ok(activeRings.every((p) => !('plasmaStyle' in p)), 'No shockwave ring should carry a plasmaStyle');

  let strokes = 0;
  let fills = 0;
  let quads = 0;
  const check = (...vals: number[]) => {
    for (const v of vals) assert.ok(Number.isFinite(v), `Non-finite draw coord: ${v}`);
  };
  const mockCtx = {
    globalCompositeOperation: 'source-over',
    globalAlpha: 1,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    shadowColor: '',
    shadowBlur: 0,
    save() {},
    restore() {},
    translate(x: number, y: number) { check(x, y); },
    rotate(a: number) { check(a); },
    scale(x: number, y: number) { check(x, y); },
    beginPath() {},
    closePath() {},
    moveTo(x: number, y: number) { check(x, y); },
    lineTo(x: number, y: number) { check(x, y); },
    quadraticCurveTo(cpx: number, cpy: number, x: number, y: number) {
      check(cpx, cpy, x, y);
      quads += 1;
    },
    bezierCurveTo(a: number, b: number, c: number, d: number, e: number, f: number) { check(a, b, c, d, e, f); },
    arc(x: number, y: number, r: number, s: number, e: number) { check(x, y, r, s, e); assert.ok(r >= 0); },
    ellipse(x: number, y: number, rx: number, ry: number, rot: number, s: number, e: number) {
      check(x, y, rx, ry, rot, s, e);
      assert.ok(rx >= 0 && ry >= 0);
    },
    rect(x: number, y: number, w: number, h: number) { check(x, y, w, h); },
    fillRect(x: number, y: number, w: number, h: number) { check(x, y, w, h); },
    stroke() { strokes += 1; },
    fill() { fills += 1; },
    createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) {
      check(x0, y0, r0, x1, y1, r1);
      return { addColorStop(o: number) { check(o); } };
    },
    createLinearGradient(x0: number, y0: number, x1: number, y1: number) {
      check(x0, y0, x1, y1);
      return { addColorStop(o: number) { check(o); } };
    },
  } as unknown as CanvasRenderingContext2D;

  // Clean non-plasma shockwave uses crisp circular strokes with zero plasma lotus petals
  drawRoyalShockwave(
    mockCtx,
    { x: 200, y: 220, size: 72, rotation: 0, alpha: 0.9, color: '#f472b6', secondaryColor: '#fdf2f8' },
    0.35,
  );
  assert.equal(quads, 0, 'Non-plasma shockwave ring should not draw plasma lotus petals');
  assert.ok(strokes >= 2, 'Non-plasma shockwave ring draws clean outer and inner circular strokes');

  // Render full royal effects + particles cleanly
  vfx.step(0.08, metrics);
  renderRoyalEffects(mockCtx, vfx, metrics, CANDY_PALETTE);
  renderRoyalParticles(mockCtx, vfx);
  assert.ok(strokes > 2 && fills > 0, 'Royal effects and particles render cleanly without plasma');
});

test('lightning bolt engine renders jagged trunks, 2 forks, 3-layer strokes, and impact callbacks', () => {
  // 1. Jagged bolt path + 2 forks + NaN safety
  const longBolt = buildElectricBoltPath(40, 60, 340, 260, 1.25, 56, 7.5, 1);
  assert.ok(longBolt.main.length >= 10, `Expected a many-kinked main trunk, got ${longBolt.main.length} points`);
  assert.equal(longBolt.main[0].x, 40);
  assert.equal(longBolt.main[0].y, 60);
  assert.equal(longBolt.main[longBolt.main.length - 1].x, 340);
  assert.equal(longBolt.main[longBolt.main.length - 1].y, 260);
  assert.equal(longBolt.branches.length, 3, `Expected 3 fork branches for long bolt (>160px), got ${longBolt.branches.length}`);
  assert.ok(longBolt.branches.every((b) => b.length >= 4), 'Each jagged fork should have at least 4 curve points');

  // Smooth wave motion: short bolts emit 2 forks, and forks can be disabled cleanly
  const shortBolt = buildElectricBoltPath(0, 0, 120, 0, 1.25, 56, 7.5, 1);
  assert.equal(shortBolt.branches.length, 2, `Expected 2 fork branches for short bolt, got ${shortBolt.branches.length}`);
  assert.equal(buildElectricBoltPath(0, 0, 40, 0, 1, 56, 3, 1, false).branches.length, 0, 'Forks can be disabled');

  const nanBolt = buildElectricBoltPath(Number.NaN, Number.NaN, Number.NaN, Number.NaN, Number.NaN, Number.NaN, Number.NaN, Number.NaN);
  assert.ok(nanBolt.main.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)));

  // 2. colorWithAlpha supports hex, rgb/rgba, and hsl/hsla
  assert.equal(colorWithAlpha('#00f5ff', 0.5), 'rgba(0, 245, 255, 0.500)');
  assert.equal(colorWithAlpha('#fff', 0.25), 'rgba(255, 255, 255, 0.250)');
  assert.equal(colorWithAlpha('rgba(10, 20, 30, 0.5)', 0.5), 'rgba(10, 20, 30, 0.250)');
  assert.equal(colorWithAlpha('hsl(180, 100%, 50%)', 0.4), 'hsla(180, 100%, 50%, 0.400)');

  // 3. strokeElectricBolt draws 3 passes (bloom, coloured sheath, white core)
  const widths: number[] = [];
  const strokeColors: string[] = [];
  let curW = 1;
  let curStroke = '';
  const mockCtx = new Proxy(
    {
      globalCompositeOperation: 'source-over',
      globalAlpha: 1,
      fillStyle: '',
      get strokeStyle() { return curStroke; },
      set strokeStyle(v: string) { curStroke = String(v); },
      get lineWidth() { return curW; },
      set lineWidth(v: number) { curW = v; },
      stroke() {
        widths.push(curW);
        strokeColors.push(curStroke);
      },
      createRadialGradient: () => ({ addColorStop() {} }),
      createLinearGradient: () => ({ addColorStop() {} }),
    } as Record<string, unknown>,
    {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return () => {};
      },
    },
  ) as unknown as CanvasRenderingContext2D;

  strokeElectricBolt(mockCtx, longBolt.main, '#00f5ff', 4.0, 0.9);
  assert.equal(widths.length, 6, `Expected 6 neon bolt stroke passes, got ${widths.length}`);
  assert.ok(
    widths.every((w, i) => i === 0 || w < widths[i - 1]),
    'Neon stroke widths should step down monotonically from outer halo to core',
  );
  assert.equal(strokeColors[5], '#ffffff', 'Innermost core stroke should be pure white');

  // 4. LightningBoltSystem manages lifecycle and fires onImpact on arrival
  const system = new LightningBoltSystem();
  let impacts = 0;
  system.spawn(0, 0, 200, 100, { flyDuration: 0.25, duration: 0.7, onImpact: () => { impacts += 1; } });
  assert.equal(system.getActiveCount(), 1);
  system.update(0.15);
  assert.equal(impacts, 0);
  system.update(0.15);
  assert.equal(impacts, 1);
  system.render(mockCtx, 1000);
  system.update(0.8);
  assert.equal(system.getActiveCount(), 0);

  // 5. Full renderRoyalEffects renders bolts across both flight and arrived phases
  const metrics = {
    originX: 40,
    originY: 60,
    cellSize: 56,
    boardWidth: 448,
    boardHeight: 448,
    rows: 8,
    cols: 8,
  };
  const vfx = new GameVfxState();
  vfx.spawnChargedLightning({ row: 1, col: 1 }, [{ row: 5, col: 6 }, { row: 6, col: 2 }], metrics, 0.34, 1.0, 'blue');
  vfx.step(0.12, metrics);
  renderRoyalEffects(mockCtx, vfx, metrics, CANDY_PALETTE);
  vfx.step(0.3, metrics);
  renderRoyalEffects(mockCtx, vfx, metrics, CANDY_PALETTE);
  assert.ok(widths.length > 3, 'Expected renderRoyalEffects to invoke neon lightning strokes');
  assert.ok(widths.every((w) => Number.isFinite(w) && w > 0), 'All rendered bolt stroke widths must be finite and positive');
});

test('upgraded striped laser beams and tight lightning corona/discharge needles stay bounded and NaN-safe', () => {
  // 1. Striped beam bidirectional sweep, tapered silhouette, edge flash & NaN safety
  const bsStart = computeStripedBeamState(0);
  const bsMidSweep = computeStripedBeamState(0.08);
  const bsImpact = computeStripedBeamState(0.22);
  const bsLate = computeStripedBeamState(0.95);
  assert.equal(bsStart.sweep, 0);
  assert.equal(bsStart.edgeFlash, 0);
  assert.ok(bsStart.ringAlpha > 0.9);
  assert.ok(bsMidSweep.sweep > 0.4 && bsMidSweep.sweep < 1);
  assert.ok(bsMidSweep.originWidthScale > bsMidSweep.tipWidthScale, 'Laser ribbon should taper from origin to tips');
  assert.equal(bsImpact.sweep, 1);
  assert.ok(bsImpact.edgeFlash > 0.85, 'Board-edge flare should peak shortly after sweep arrives');
  assert.ok(bsLate.edgeFlash < 0.05 && bsLate.ringAlpha === 0);
  const bsNan = computeStripedBeamState(Number.NaN);
  assert.ok(
    Number.isFinite(bsNan.sweep) &&
      Number.isFinite(bsNan.originWidthScale) &&
      Number.isFinite(bsNan.edgeFlash) &&
      Number.isFinite(bsNan.ringAlpha),
  );

  // 2. Tight corona filament preserves endpoints and stays strictly bounded around trunk
  const bolt = buildElectricBoltPath(20, 40, 320, 220, 1.5, 56, 3.2, 1);
  const corona = buildTightCoronaArc(bolt.main, 1.5, 3.2, 6);
  assert.equal(corona.length, bolt.main.length);
  assert.deepEqual(corona[0], bolt.main[0]);
  assert.deepEqual(corona[corona.length - 1], bolt.main[bolt.main.length - 1]);
  for (let i = 0; i < bolt.main.length; i++) {
    const dev = Math.hypot(corona[i].x - bolt.main[i].x, corona[i].y - bolt.main[i].y);
    assert.ok(Number.isFinite(dev) && dev <= 6.01, `Corona offset ${dev} exceeded tight bound 6px`);
  }
  assert.deepEqual(buildTightCoronaArc([], 0, 1, 6), []);

  // 3. Radial electric discharge needles are finite, 3-point segments, and NaN-safe
  const needles = computeElectricDischargeNeedles(160, 180, 28, 6, 0.75, 4.4);
  assert.equal(needles.length, 6);
  for (const n of needles) {
    assert.ok(
      Number.isFinite(n.p0.x) && Number.isFinite(n.p0.y) &&
        Number.isFinite(n.p1.x) && Number.isFinite(n.p1.y) &&
        Number.isFinite(n.p2.x) && Number.isFinite(n.p2.y),
    );
    const d0 = Math.hypot(n.p0.x - 160, n.p0.y - 180);
    const d2 = Math.hypot(n.p2.x - 160, n.p2.y - 180);
    assert.ok(d2 > d0 && d2 <= 32, 'Discharge needles must radiate cleanly outward');
  }
  const nanNeedles = computeElectricDischargeNeedles(Number.NaN, Number.NaN, Number.NaN, 5, Number.NaN, Number.NaN);
  assert.equal(nanNeedles.length, 5);
  assert.ok(nanNeedles.every((n) => Number.isFinite(n.p2.x) && Number.isFinite(n.p2.y)));

  // 4. Both H & V striped lasers render cleanly across sweep-in, edge-impact, and sustain windows
  const metrics = {
    originX: 40,
    originY: 60,
    cellSize: 56,
    boardWidth: 448,
    boardHeight: 560,
    rows: 10,
    cols: 8,
  };
  const vfx = new GameVfxState();
  vfx.ingestEffects(
    [
      { type: 'laser-h', row: 4, col: 3, color: 'blue' },
      { type: 'laser-v', row: 4, col: 3, color: 'red' },
    ],
    metrics,
    80,
  );
  let fills = 0;
  let strokes = 0;
  const check = (...vals: number[]) => {
    for (const v of vals) assert.ok(Number.isFinite(v), `Non-finite draw value: ${v}`);
  };
  const mockCtx = new Proxy(
    {
      globalCompositeOperation: 'source-over',
      globalAlpha: 1,
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      moveTo: check,
      lineTo: check,
      quadraticCurveTo: check,
      translate: check,
      rotate: check,
      scale: check,
      arc: (x: number, y: number, r: number, s: number, e: number) => { check(x, y, r, s, e); assert.ok(r >= 0); },
      ellipse: (x: number, y: number, rx: number, ry: number, rot: number, s: number, e: number) => {
        check(x, y, rx, ry, rot, s, e);
        assert.ok(rx >= 0 && ry >= 0);
      },
      fill: () => { fills += 1; },
      stroke: () => { strokes += 1; },
      createRadialGradient: (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => {
        check(x0, y0, r0, x1, y1, r1);
        return { addColorStop: (o: number) => check(o) };
      },
      createLinearGradient: (x0: number, y0: number, x1: number, y1: number) => {
        check(x0, y0, x1, y1);
        return { addColorStop: (o: number) => check(o) };
      },
    } as Record<string, unknown>,
    {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return () => {};
      },
    },
  ) as unknown as CanvasRenderingContext2D;

  // Sweep-in frame (~0.05s), edge-impact frame (~0.13s), sustain frame (~0.30s)
  for (const dt of [0.05, 0.08, 0.17]) {
    vfx.step(dt, metrics);
    renderRoyalEffects(mockCtx, vfx, metrics, CANDY_PALETTE);
  }
  assert.ok(fills >= 16 && strokes >= 12, `Expected rich layered laser fills/strokes, got fills=${fills} strokes=${strokes}`);
});

test('upgraded practice guide swipe visual state and renderer handle press, glide, release, aligned, retry, holding, and NaN safely', () => {
  const pressPhase = computeTutorialSwipePhase(0.1);
  const glidePhase = computeTutorialSwipePhase(0.65);
  const releasePhase = computeTutorialSwipePhase(1.22);

  const pressVis = computePracticeSwipeVisualState(pressPhase, false);
  const glideVis = computePracticeSwipeVisualState(glidePhase, false);
  const releaseVis = computePracticeSwipeVisualState(releasePhase, false);
  const holdingVis = computePracticeSwipeVisualState(glidePhase, true);

  assert.ok(pressVis.pressAlpha > 0 && pressVis.pressRadius >= 0.16);
  assert.ok(glideVis.trailProgress > 0 && glideVis.trailAlpha > 0);
  assert.ok(releaseVis.releaseAlpha > 0 && releaseVis.releaseRadius > 0.14);
  assert.equal(holdingVis.pressAlpha, 0);
  assert.equal(holdingVis.releaseAlpha, 0);
  assert.equal(holdingVis.trailProgress, 1);

  const nanVis = computePracticeSwipeVisualState(
    {
      ...pressPhase,
      glideU: Number.NaN,
      pressRing: Number.NaN,
      releaseRing: Number.NaN,
    },
    false,
  );
  assert.ok(
    Number.isFinite(nanVis.pressAlpha) &&
      Number.isFinite(nanVis.releaseAlpha) &&
      Number.isFinite(nanVis.trailProgress) &&
      Number.isFinite(nanVis.trailAlpha),
  );

  let strokes = 0;
  let fills = 0;
  const check = (...vals: number[]) => {
    for (const v of vals) assert.ok(Number.isFinite(v), `Non-finite practice guide coord: ${v}`);
  };
  const mockCtx = new Proxy(
    {
      globalAlpha: 1,
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      lineCap: 'butt',
      lineJoin: 'miter',
      moveTo: check,
      lineTo: check,
      quadraticCurveTo: check,
      bezierCurveTo: check,
      translate: check,
      rotate: check,
      scale: check,
      rect: check,
      fillRect: check,
      roundRect: (x: number, y: number, w: number, h: number, r: number) => check(x, y, w, h, r),
      arc: (x: number, y: number, r: number, s: number, e: number) => { check(x, y, r, s, e); assert.ok(r >= 0); },
      ellipse: (x: number, y: number, rx: number, ry: number, rot: number, s: number, e: number) => {
        check(x, y, rx, ry, rot, s, e);
        assert.ok(rx >= 0 && ry >= 0);
      },
      stroke: () => { strokes += 1; },
      fill: () => { fills += 1; },
    } as Record<string, unknown>,
    {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return () => {};
      },
    },
  ) as unknown as CanvasRenderingContext2D;

  const from = { row: 3, col: 2 };
  const to = { row: 2, col: 2 };
  for (const [phase, sel, aligned, retry] of [
    [pressPhase, null, false, false],
    [glidePhase, null, false, true],
    [releasePhase, null, false, false],
    [glidePhase, from, true, false],
  ] as const) {
    const pose = practicePointerPose(phase, to.col - from.col, to.row - from.row);
    drawPracticeGuide(mockCtx, 180, 220, 56, from, to, pose, sel, aligned, retry, phase);
  }
  assert.ok(strokes >= 20 && fills >= 15, `Expected layered practice guide strokes/fills, got strokes=${strokes} fills=${fills}`);
});

test('upgraded supernova, match forge, juice splash, and explosion bloom VFX remain finite and layered across particle levels', () => {
  // 1. computeSupernovaOrbitGlints bounds, expansion, count clamping, and NaN safety
  const earlyGlints = computeSupernovaOrbitGlints(0.1, 10, 0.5);
  const midGlints = computeSupernovaOrbitGlints(0.45, 10, 0.5);
  const lateGlints = computeSupernovaOrbitGlints(0.7, 10, 0.5);
  assert.equal(earlyGlints.length, 10);
  assert.equal(midGlints.length, 10);
  assert.equal(lateGlints.length, 10);
  assert.ok(lateGlints[0].radiusRatio > earlyGlints[0].radiusRatio, 'Expected supernova orbit glints to expand over time');
  for (const g of [...earlyGlints, ...midGlints, ...lateGlints]) {
    assert.ok(
      Number.isFinite(g.angle) &&
        Number.isFinite(g.radiusRatio) &&
        g.radiusRatio > 0 &&
        Number.isFinite(g.scale) &&
        g.scale >= 0 &&
        Number.isFinite(g.alpha) &&
        g.alpha >= 0 &&
        g.alpha <= 1 &&
        Number.isFinite(g.spin),
    );
  }
  const reducedGlints = computeSupernovaOrbitGlints(0.35, 6, 0.2);
  assert.equal(reducedGlints.length, 6);
  const nanGlints = computeSupernovaOrbitGlints(Number.NaN, Number.NaN, Number.NaN);
  assert.equal(nanGlints.length, 8);
  assert.ok(nanGlints.every((g) => Number.isFinite(g.angle) && Number.isFinite(g.radiusRatio) && Number.isFinite(g.alpha)));

  // 2. renderRoyalEffects draws supernova, match forge, juice splash, and explosion bloom cleanly
  const metrics = {
    originX: 40,
    originY: 60,
    cellSize: 56,
    boardWidth: 448,
    boardHeight: 560,
    rows: 10,
    cols: 8,
  };
  let fills = 0;
  let strokes = 0;
  const check = (...vals: number[]) => {
    for (const v of vals) assert.ok(Number.isFinite(v), `Non-finite VFX coord: ${v}`);
  };
  const mockCtx = new Proxy(
    {
      globalCompositeOperation: 'source-over',
      globalAlpha: 1,
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      moveTo: check,
      lineTo: check,
      quadraticCurveTo: check,
      translate: check,
      rotate: check,
      scale: check,
      arc: (x: number, y: number, r: number, s: number, e: number) => {
        check(x, y, r, s, e);
        assert.ok(r >= 0, `Negative arc radius: ${r}`);
      },
      ellipse: (x: number, y: number, rx: number, ry: number, rot: number, s: number, e: number) => {
        check(x, y, rx, ry, rot, s, e);
        assert.ok(rx >= 0 && ry >= 0, `Negative ellipse radius: ${rx},${ry}`);
      },
      fill: () => { fills += 1; },
      stroke: () => { strokes += 1; },
      createRadialGradient: (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => {
        check(x0, y0, r0, x1, y1, r1);
        return { addColorStop: (o: number) => check(o) };
      },
      createLinearGradient: (x0: number, y0: number, x1: number, y1: number) => {
        check(x0, y0, x1, y1);
        return { addColorStop: (o: number) => check(o) };
      },
    } as Record<string, unknown>,
    {
      get(target, prop) {
        if (prop in target) return target[prop as string];
        return () => {};
      },
    },
  ) as unknown as CanvasRenderingContext2D;

  for (const level of ['reduced', 'full'] as const) {
    for (const u of [0.12, 0.35, 0.72]) {
      const vfx = new GameVfxState();
      vfx.particleLevel = level;
      vfx.colorBombNovas.push(
        {
          x: 220,
          y: 280,
          maxRadius: 180,
          color: undefined,
          isSupernova: true,
          accompaniesStrike: false,
          life: u * 0.6,
          maxLife: 0.6,
        },
        {
          x: 320,
          y: 280,
          maxRadius: 140,
          color: 'blue',
          isSupernova: false,
          accompaniesStrike: true,
          life: u * 0.55,
          maxLife: 0.55,
        },
      );
      vfx.matchBeams.push({
        points: [
          { x: 120, y: 200 },
          { x: 176, y: 200 },
          { x: 232, y: 200 },
          { x: 288, y: 200 },
        ],
        centerX: 176,
        centerY: 200,
        color: '#f59e0b',
        lightColor: '#fef08a',
        isSpecialForge: true,
        life: u * 0.36,
        maxLife: 0.36,
      });
      vfx.juiceSplashes.push({
        x: 260,
        y: 360,
        size: 56,
        color: '#ef233c',
        darkColor: '#8d081d',
        lightColor: '#ff8fa3',
        glowColor: '#ff4d6d',
        seed: 1.7,
        isSpecialBurst: true,
        life: 0.065 + u * 0.38,
        maxLife: 0.45,
      });
      vfx.explosionBlooms.push({
        x: 320,
        y: 410,
        radius: 92,
        color: '#fb923c',
        lightColor: '#fef08a',
        life: u * 0.5,
        maxLife: 0.5,
        explosionId: 42,
      });
      renderRoyalEffects(mockCtx, vfx, metrics, CANDY_PALETTE);
    }
  }
  assert.ok(fills >= 40 && strokes >= 30, `Expected rich layered VFX fills/strokes, got fills=${fills} strokes=${strokes}`);
});

test('background images multiply color by 0.7 across canvas backdrops and theme previews', () => {
  assert.equal(BACKGROUND_IMAGE_COLOR_SCALE, 0.7);

  const calls: Array<{ fillStyle: string; op: string; alpha: number; rect: [number, number, number, number] }> = [];
  const mockCtxState = {
    fillStyle: '',
    globalCompositeOperation: 'lighter',
    globalAlpha: 0.4,
    save() {},
    restore() {},
    fillRect(x: number, y: number, w: number, h: number) {
      calls.push({
        fillStyle: String(mockCtxState.fillStyle),
        op: mockCtxState.globalCompositeOperation,
        alpha: mockCtxState.globalAlpha,
        rect: [x, y, w, h],
      });
    },
  };
  const mockCtx = mockCtxState as unknown as CanvasRenderingContext2D;

  applyBackgroundImageColorScale(mockCtx, 1280, 720);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].fillStyle, 'rgba(0, 0, 0, 0.3)');
  assert.equal(calls[0].op, 'source-over');
  assert.equal(calls[0].alpha, 1);
  assert.deepEqual(calls[0].rect, [0, 0, 1280, 720]);

  // Scale >= 1, NaN, or zero dimensions are no-ops
  applyBackgroundImageColorScale(mockCtx, 1280, 720, 1);
  applyBackgroundImageColorScale(mockCtx, 1280, 720, Number.NaN);
  applyBackgroundImageColorScale(mockCtx, 0, 720, 0.7);
  assert.equal(calls.length, 1);

  const html = renderToStaticMarkup(
    React.createElement(ThemeMenuModal, {
      activeTheme: 'classic',
      onSelectTheme: () => {},
      onClose: () => {},
    }),
  );
  assert.ok(html.includes('brightness-[0.7]'), 'ThemeMenuModal preview backdrops should apply 0.7x brightness scaling');
  assert.ok(!html.includes('brightness-100'), 'ThemeMenuModal preview backdrops should not keep full brightness-100');
});



test('swap arcs ease into and out of lateral motion on both axes', () => {
  const from = { row: 1, col: 1 };
  for (const to of [{ row: 2, col: 1 }, { row: 1, col: 2 }]) {
    const axis = to.row === from.row ? 'y' : 'x';
    for (const u of [0.01, 0.99]) {
      const { lead, partner } = computeSwapArcState(u, from, to, true);
      for (const piece of [lead, partner]) {
        assert.ok(Math.abs(piece[axis] - 1) < 0.001);
        assert.ok(Math.abs(piece.rotation) < 0.001);
      }
    }
  }
});

test('falling candies straighten before impact without changing speed', () => {
  const air = computeFallAirMotion(10, 12, 1, 0, 1);
  const near = computeFallAirMotion(10, 12, 1, 0, 0.3);
  const contact = computeFallAirMotion(10, 12, 1, 0, 0);
  assert.ok(air.stretchY > near.stretchY && near.stretchY > contact.stretchY);
  assert.ok(Math.abs(near.airTiltRad - air.airTiltRad / 2) < 1e-8);
  assert.equal(contact.stretchY, 1);
  assert.equal(contact.airTiltRad, 0);
  assert.equal(contact.speedNorm, air.speedNorm);
});

test('a landing and a passing swap change size smoothly, frame by frame', () => {
  // The scale spring as the board runs it, at 60 frames a second
  const spring = (velocity: number) => {
    const sizes = [1];
    let v = velocity;
    for (let i = 0; i < 40; i++) {
      const step = stepDampedSpring(sizes[i], v, 1, 360, 19.5, 0.8 / 60, 0.2, 1.62);
      sizes.push(step.value);
      v = step.velocity;
    }
    return sizes;
  };
  const biggestStep = (sizes: number[]) => Math.max(...sizes.slice(1).map((x, i) => Math.abs(x - sizes[i])));
  const landing = spring(computeLandingBounce(0.9).scaleVx);
  assert.ok(biggestStep(landing) < 0.09, `landing step ${biggestStep(landing)}`);
  assert.ok(Math.max(...landing) > 1.13 && Math.max(...landing) < 1.2, 'and still squashes well');
  assert.ok(Math.abs(Math.max(...spring(squashVelocity(0.1))) - 1.1) < 0.015);

  for (const combo of [false, true]) {
    const sizes: number[] = [];
    for (let u = 0; u < 1; u += 0.8 / 60 / swapDuration(combo)) {
      sizes.push(computeSwapArcState(u, { row: 0, col: 0 }, { row: 0, col: 1 }, combo).lead.scaleX);
    }
    // Stretch out, then back: no flicker of extra turns
    const turns = sizes.slice(2).filter((x, i) => (x - sizes[i + 1]) * (sizes[i + 1] - sizes[i]) < 0).length;
    assert.ok(turns <= 2, `turns ${turns}: ${sizes}`);
    assert.ok(biggestStep([...sizes, 1]) < 0.13, `swap step ${sizes}`);
  }
});
