import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANIMATION_SPEED_SCALE,
  BOARD_ENTRY_SECONDS,
  computeBoardEntryPose,
  computeBoardWaveDelay,
  computeDragAnticipation,
  computeEntryDelayStep,
  computeFlyerArcControlPoint,
  computeFlyerFlightState,
  computeFlyerOrientationState,
  computeFlyerTwoPhaseState,
  computeLandingBounce,
  computePoppingTransform,
  computeRevertBounceState,
  computeSelectionPulse,
  computeSwapArcState,
  computeSwapHandoff,
  POP_DURATION,
  POP_RELEASE,
  stepDampedSpring,
  stepDiagonalSlide,
} from './animation';
import type { CandyPiece } from './types';

test('board entry grows from rest through a stretch to a centered, full-size landing', () => {
  const start = computeBoardEntryPose(BOARD_ENTRY_SECONDS);
  assert.equal(start.scaleX, 0);
  assert.deepEqual(computeBoardEntryPose(BOARD_ENTRY_SECONDS + 0.1), start);
  const middle = computeBoardEntryPose(BOARD_ENTRY_SECONDS / 2);
  assert.ok(middle.scaleX < middle.scaleY);
  assert.ok(start.offsetY < middle.offsetY && middle.offsetY < 0);
  assert.deepEqual(computeBoardEntryPose(0), { scaleX: 1, scaleY: 1, offsetY: 0 });
  let previous = start;
  for (let i = 1; i <= 12; i++) {
    const now = computeBoardEntryPose(BOARD_ENTRY_SECONDS - i * ANIMATION_SPEED_SCALE / 60);
    assert.ok(Math.abs(now.scaleX - previous.scaleX) < 0.15);
    assert.ok(Math.abs(now.scaleY - previous.scaleY) < 0.15);
    assert.ok(now.offsetY >= previous.offsetY);
    previous = now;
  }
});

test('the diagonal entrance keeps partial frames when the delay expires', () => {
  const remaining = BOARD_ENTRY_SECONDS + computeBoardWaveDelay(2, 4, 9, 7);
  const sample = (fps: number) => {
    let time = remaining;
    for (let frame = 0; frame < fps / 5; frame++) time = computeEntryDelayStep(time, 1 / fps);
    return computeBoardEntryPose(time);
  };
  const reference = sample(60);
  assert.ok(reference.scaleX > 0 && reference.scaleX < 1);
  for (const fps of [10, 30, 120]) {
    const pose = sample(fps);
    assert.ok(Math.abs(pose.scaleX - reference.scaleX) < 1e-9);
    assert.ok(Math.abs(pose.offsetY - reference.offsetY) < 1e-9);
  }
});

test('pop stays continuous through release and fade onset', () => {
  for (const t of [POP_RELEASE / POP_DURATION, 0.38]) {
    const before = computePoppingTransform(t - 1e-6, 0, 0);
    const after = computePoppingTransform(t + 1e-6, 0, 0);
    for (const key of ['scaleX', 'scaleY', 'alpha', 'rotation'] as const) {
      assert.ok(Math.abs(before[key] - after[key]) < 0.0001, key);
    }
  }
});

test('forge stretch follows the pull and preserves area across axes', () => {
  const right = computePoppingTransform(0.65, 0, 0, 100, 0);
  const up = computePoppingTransform(0.65, 0, 0, 0, -100);
  assert.ok(right.scaleX > right.scaleY);
  assert.equal(up.scaleY, right.scaleX);
  assert.equal(up.scaleX, right.scaleY);
  assert.equal(computePoppingTransform(0.65, 0, 0, -100, 0).rotation, -right.rotation);
});

function candy(col: number, pull: number): CandyPiece {
  return {
    id: col, row: 0, col, x: col, y: 0, color: 'red', special: 'none',
    scaleX: 1.1, scaleY: 0.92, rotation: 0.1, blastX: pull, alpha: 1, pulsePhase: 0,
  };
}

test('a swap carries the held pose into the crossing without pulling back', () => {
  const a = candy(0, 0.25);
  const b = candy(1, -0.12);
  const time = 0.25;
  const start = 0.18;
  const pickup = computeSwapHandoff(a, b, time, true, start, computeSwapArcState(start, b, a));
  const sample = (u: number) => computeSwapArcState(u, b, a, false, pickup);
  const drag = computeDragAnticipation(a, b, time);
  const pulse = computeSelectionPulse(time, a);
  const { lead, partner } = sample(start);
  assert.equal(lead.x, 0.25 + drag.leadDx);
  assert.ok(Math.abs(lead.y - pulse.bobY) < 1e-12);
  assert.equal(lead.scaleX, a.scaleX * pulse.scaleX);
  assert.equal(partner.x, 0.88 + drag.partnerDx);
  let last = lead.x;
  for (let i = 19; i <= 50; i++) {
    const x = sample(i / 100).lead.x;
    assert.ok(x > last);
    last = x;
  }
  assert.deepEqual(sample(0.5), computeSwapArcState(0.5, b, a));
  assert.equal(sample(1).lead.x, b.col);
});

test('a rejected drag starts in the held pose and rejoins the normal collision and recoil', () => {
  const a = candy(1, -0.17);
  const b = candy(0, 0.08);
  const start = 0.08;
  const bounce = computeRevertBounceState(start, a, b, 0.82);
  const handoff = computeSwapHandoff(a, b, 0, true, start, { lead: bounce.pieceA, partner: bounce.pieceB });
  const first = computeRevertBounceState(start, a, b, 0.82, handoff);
  assert.equal(first.pieceA.x, 0.83 + computeDragAnticipation(a, b, 0).leadDx);
  for (const u of [0.38, 0.7, 1]) {
    assert.deepEqual(computeRevertBounceState(u, a, b, 0.82, handoff), computeRevertBounceState(u, a, b, 0.82));
  }
});

test('reduced motion follows a direct path without banking, stretching or overshoot', () => {
  const a = { row: 1, col: 1 };
  const b = { row: 2, col: 1 };
  for (let i = 0; i <= 100; i++) {
    const { lead, partner } = computeSwapArcState(i / 100, b, a, true, undefined, true);
    for (const pose of [lead, partner]) {
      assert.equal(pose.x, 1);
      assert.ok(pose.y >= 1 && pose.y <= 2);
      assert.deepEqual([pose.scaleX, pose.scaleY, Math.abs(pose.rotation)], [1, 1, 0]);
    }
  }
});

test('landing height and diagonal travel agree across display refresh rates', () => {
  for (const fps of [30, 60, 90, 120, 144]) {
    const dt = ANIMATION_SPEED_SCALE / fps;
    let scale = 1;
    let velocity = computeLandingBounce(0.9).scaleVx;
    let peak = 1;
    let x = 0;
    let vx = 0;
    for (let i = 0; i < fps / 6; i++) {
      const step = stepDampedSpring(scale, velocity, 1, 360, 19.5, dt);
      scale = step.value;
      velocity = step.velocity;
      peak = Math.max(peak, scale);
      const slide = stepDiagonalSlide(x, 1, vx, dt);
      x = slide.x;
      vx = slide.vx;
    }
    assert.ok(Math.abs(peak - 1.17) < 0.004, `${fps} FPS, peak ${peak}`);
    assert.ok(Math.abs(x - 0.78) < 0.01, `${fps} FPS, slide ${x}`);
  }
});

test('vertical collections fan apart, roll through turns and leave the well clear until docking', () => {
  const x = 180;
  const y = 550;
  const target = 50;
  const left = computeFlyerArcControlPoint(x, y, x, target, 54, 0);
  const right = computeFlyerArcControlPoint(x, y, x, target, 54, 1);
  assert.ok(left.ctrlX < x && right.ctrlX > x);
  for (const { ctrlX, ctrlY } of [left, right]) {
    let last = 0;
    for (let i = 0; i <= 100; i++) {
      const u = i / 100;
      const flight = computeFlyerFlightState(u, x, y, ctrlX, ctrlY, x, target);
      const { rotation } = computeFlyerOrientationState('candy', flight.tangentAngle, flight.bankRotation, 0, u);
      assert.ok(Math.abs(rotation - last) < 0.04, `abrupt bank at ${u}`);
      if (u <= 0.8) assert.ok(Math.hypot(flight.x - x, flight.y - target) > 22);
      last = rotation;
    }
    assert.ok(Math.abs(last) < 1e-8);
  }
});

test('blast recoil flows into collection with continuous velocity and spin', () => {
  const spec = {
    fromX: 260, fromY: 560, toX: 175, toY: 48, ctrlX: 300, ctrlY: 28,
    cellSize: 54, kickDuration: 0.34, kickVx: 360, kickVy: -96, kickSpin: 8,
  };
  const sample = (t: number) => computeFlyerTwoPhaseState(t, 1.6, spec);
  const dt = 1e-6;
  const before = sample(spec.kickDuration - dt);
  const at = sample(spec.kickDuration);
  const after = sample(spec.kickDuration + dt);
  for (const key of ['x', 'y', 'spinAngle', 'scaleX', 'scaleY'] as const) {
    const incoming = (at[key] - before[key]) / dt;
    const outgoing = (after[key] - at[key]) / dt;
    assert.ok(Math.abs(incoming - outgoing) < 0.01, `${key}: ${incoming} to ${outgoing}`);
  }
  const end = sample(1.6);
  assert.deepEqual([end.x, end.y, end.spinAngle], [spec.toX, spec.toY, 0]);
});
