import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FrameGovernor } from './frameGovernor';

/** Runs frames whose length depends on the current cap; returns the caps it went through. */
function run(gov: FrameGovernor, frames: number, msAt: (cap: number) => number, dpr = 3): number[] {
  const caps: number[] = [gov.cap];
  for (let i = 0; i < frames; i++) if (gov.push(msAt(gov.cap), dpr)) caps.push(gov.cap);
  return caps;
}

test('a smooth device keeps the full resolution, hitches and hidden tabs included', () => {
  const gov = new FrameGovernor();
  let i = 0;
  assert.deepEqual(run(gov, 2000, () => (i++ % 10 === 0 ? 90 : i % 97 === 0 ? 5000 : 16.7)), [2]);
});

test('a slow device steps down only as far as it needs to', () => {
  assert.deepEqual(run(new FrameGovernor(), 2000, (cap) => cap * 15), [2, 1.5]);
  assert.deepEqual(run(new FrameGovernor(), 2000, (cap) => cap * 24), [2, 1.5, 1]);
});

test('one busy moment does not cost any sharpness', () => {
  const gov = new FrameGovernor();
  run(gov, 200, () => 16.7);
  run(gov, 55, () => 30);
  assert.deepEqual(run(gov, 1000, () => 16.7), [2]);
});

test('a very slow device is helped within seconds', () => {
  assert.deepEqual(run(new FrameGovernor(), 45, (cap) => cap * 70), [2, 1.5, 1]);
});

test('when fewer pixels do not help, the sharp picture comes back', () => {
  const gov = new FrameGovernor();
  assert.deepEqual(run(gov, 600, () => 33.3), [2, 1.5, 1, 2]);
  assert.equal(gov.cap, 2);
  // It tries again later, less and less often.
  assert.ok(run(gov, 9000, () => 33.3).length <= 13);
});

test('a calm board turning into a busy one does not undo the help', () => {
  const gov = new FrameGovernor();
  run(gov, 45, (cap) => cap * 25);
  assert.equal(gov.cap, 1.5);
  run(gov, 200, (cap) => cap * 40);
  assert.equal(gov.cap, 1);
});

test('a device that gets much busier halfway still ends up at the lower resolution', () => {
  const gov = new FrameGovernor();
  run(gov, 45, (cap) => cap * 25);
  assert.equal(gov.cap, 1.5);
  assert.deepEqual(run(gov, 200, (cap) => cap * 80), [1.5, 1, 2, 1]);
});

test('a screen without spare pixels is left alone', () => {
  assert.deepEqual(run(new FrameGovernor(), 1000, () => 50, 1), [2]);
  // At 1.5 device pixels the first step that changes anything is 1.
  assert.deepEqual(run(new FrameGovernor(), 1000, (cap) => (cap > 1 ? 40 : 16), 1.5), [2, 1]);
});

test('slow frames can trim particles at native 1x without resizing or reacting to a single hitch', () => {
  const gov = new FrameGovernor();
  run(gov, 32, () => 16, 1);
  run(gov, 1, () => 3000, 1);
  run(gov, 50, () => 32, 1);
  assert.equal(gov.limitParticles, false);
  assert.deepEqual(run(gov, 50, () => 32, 1), [2]);
  assert.equal(gov.limitParticles, true);
  run(gov, 200, () => 16, 1);
  assert.equal(gov.limitParticles, true);
  run(gov, 100, () => 16, 1);
  assert.equal(gov.limitParticles, false);
});

test('particles recover even during a resolution cooldown, and stay intact if resizing suffices', () => {
  const gov = new FrameGovernor();
  assert.deepEqual(run(gov, 240, () => 50), [2, 1.5, 1, 2]);
  assert.equal(gov.limitParticles, true);
  run(gov, 400, () => 16);
  assert.equal(gov.limitParticles, false);
  // A second slowdown during the same cooldown can still trim the spray.
  assert.deepEqual(run(gov, 80, () => 50), [2]);
  assert.equal(gov.limitParticles, true);
  const smooth = new FrameGovernor();
  run(smooth, 1000, cap => cap * 19);
  assert.equal(smooth.cap, 1);
  assert.equal(smooth.limitParticles, false);
});
