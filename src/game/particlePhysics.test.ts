import assert from 'node:assert/strict';
import test from 'node:test';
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
import { GameVfxState } from './renderer';
import { renderRoyalParticles } from './royalEffects';

test('candy trails rewind the flight and start over at a bounce', () => {
  const start = candyTrailOffset(120, -90, 800, 0.95, 0);
  assert.equal(Math.hypot(start.x, start.y), 0);
  // Without drag the path is a parabola, including at its apex.
  const apex = candyTrailOffset(100, 0, 800, 1, 0.05);
  assert.equal(apex.x, -5);
  assert.ok(Math.abs(apex.y - 1) < 1e-8);
  const drag = candyTrailOffset(100, 0, 800, 0.95, 0.05);
  assert.ok(drag.x < apex.x && drag.y > apex.y);
  assert.deepEqual(candyTrailOffset(100, 0, 800, 0.95, 1), candyTrailOffset(100, 0, 800, 0.95, 0.085));
});

test('a delayed droplet follows its trail at 30, 60 and 120 fps, including a long frame', () => {
  for (const drag of [1, 0.956]) {
    const sample = (fps: number) => {
      const vfx = new GameVfxState();
      vfx.spawnParticle(100, 125, 200, -175, 8, '#fff', 0.6, 'jelly-droplet',
        { gravity: 700, drag, delay: 0.035, keepAll: true });
      for (let i = 0; i < fps / 10; i++) vfx.step(1 / fps);
      return vfx.particles[0];
    };
    const ref = sample(10);
    const tail = candyTrailOffset(ref.vx, ref.vy, ref.gravity, drag, ref.life);
    assert.ok(Math.hypot(ref.x + tail.x - 100, ref.y + tail.y - 125) < 1e-8);
    for (const fps of [30, 60, 120]) {
      const p = sample(fps);
      assert.ok(Math.hypot(ref.x - p.x, ref.y - p.y) < 1e-8);
      assert.ok(Math.hypot(ref.vx - p.vx, ref.vy - p.vy) < 1e-8);
    }
  }
});

test('computeBubbleLifeState wobbles organically in flight and triggers a crisp pop-ring burst at end of life', () => {
  const mid = computeBubbleLifeState(0.4, 0.22, 1.3);
  assert.equal(mid.isPopping, false);
  assert.equal(mid.bodyAlphaScale, 1);
  assert.equal(mid.popAlpha, 0);
  assert.ok(mid.wobbleX > 0.85 && mid.wobbleX < 1.15);

  const popMid = computeBubbleLifeState(0.93, 0.55, 1.3);
  assert.equal(popMid.isPopping, true);
  assert.ok(popMid.popAlpha > 0.5);
  assert.ok(popMid.popRingScale > 1.2);
  assert.ok(popMid.bodyAlphaScale < 0.2);

  const popEnd = computeBubbleLifeState(1, 0.6, 1.3);
  assert.equal(popEnd.isPopping, true);
  assert.ok(popEnd.popAlpha < 0.05);
});

test('computeRibbonFlutterState produces bounded 3D twist, S-wave flutter, and foil sheen', () => {
  for (let i = 0; i < 20; i++) {
    const r = computeRibbonFlutterState(i * 0.04, i * 0.3, 1.1);
    assert.ok(r.flipScaleY >= 0.24 && r.flipScaleY <= 1);
    assert.ok(r.waveAmp >= -1 && r.waveAmp <= 1);
    assert.ok(r.sheenAlpha >= 0 && r.sheenAlpha <= 1);
  }
  const nanSafe = computeRibbonFlutterState(Number.NaN, Number.POSITIVE_INFINITY, Number.NaN);
  assert.ok(Number.isFinite(nanSafe.flipScaleY) && nanSafe.flipScaleY >= 0.24);
  assert.ok(Number.isFinite(nanSafe.sheenAlpha));
});

test('computeDropletMotionState stretches with velocity and emits bounded bounce splats', () => {
  const slow = computeDropletMotionState(10, 10, undefined, 0.9);
  const fast = computeDropletMotionState(300, -180, undefined, 0.9);
  assert.ok(fast.elongation > slow.elongation, 'faster droplets must elongate further');
  assert.equal(slow.hasBounceSplat, false);

  const bounced = computeDropletMotionState(80, -120, 0.05, 0.7);
  assert.equal(bounced.hasBounceSplat, true);
  assert.ok(bounced.splatAlpha > 0.2 && bounced.splatAlpha <= 1);
  assert.ok(bounced.splatProgress > 0 && bounced.splatProgress < 1);

  const expired = computeDropletMotionState(80, -120, 0.4, 0.7);
  assert.equal(expired.hasBounceSplat, false);
  assert.equal(expired.splatAlpha, 0);

  const nanSafe = computeDropletMotionState(Number.NaN, Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(nanSafe.elongation) && nanSafe.elongation >= 1);
  assert.equal(nanSafe.hasBounceSplat, false);
});

test('computeCrystalGlintState flashes sharpest at grazing facet angles and stays NaN-safe', () => {
  // Choose a rotation where cos(rotation * 1.65) is near 0 (grazing angle) vs near 1 (flat)
  const grazingRot = (Math.PI * 0.5) / 1.65;
  const grazing = computeCrystalGlintState(grazingRot, 0.85, 0);
  const flat = computeCrystalGlintState(0, 0.85, 0);
  assert.ok(grazing.glintAlpha > 0.7, `expected strong grazing glint, got ${grazing.glintAlpha}`);
  assert.equal(flat.glintAlpha, 0);
  assert.ok(grazing.facetScaleX >= 0.55 && flat.facetScaleX <= 1);

  const nanSafe = computeCrystalGlintState(Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(nanSafe.facetScaleX) && Number.isFinite(nanSafe.glintAlpha));
});

test('computePetalFlutterState, computeEmberTurbulence, and computeSparkleTwinkle return bounded finite modulation', () => {
  const petal = computePetalFlutterState(0.25, 1.2, 2.5);
  assert.ok(petal.tiltScaleY >= 0.44 && petal.tiltScaleY <= 1);
  assert.ok(petal.shimmerAlpha >= 0 && petal.shimmerAlpha <= 1);

  const ember = computeEmberTurbulence(1.4, 0.3, 4);
  assert.ok(Math.abs(ember.driftX) <= 38 && Math.abs(ember.driftY) <= 13);
  assert.ok(ember.corePulse >= 0.72 && ember.corePulse <= 1.26);

  const twinkle = computeSparkleTwinkle(2.1, 3.7, 0.65);
  assert.ok(twinkle.twinkle >= 0.5 && twinkle.twinkle <= 1);
  assert.ok(twinkle.spikeScale >= 0.8 && twinkle.spikeScale <= 1.27);
  assert.ok(Number.isFinite(twinkle.crossAngle));

  const nanEmber = computeEmberTurbulence(Number.NaN, Number.NaN, Number.NaN);
  assert.ok(Number.isFinite(nanEmber.driftX) && Number.isFinite(nanEmber.corePulse));
});

test('renderRoyalParticles renders all 13 particle kinds cleanly with balanced canvas stack and valid alpha', () => {
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  const kinds = [
    'jelly-droplet',
    'sugar-crystal',
    'candy-shard',
    'star-burst',
    'confetti-ribbon',
    'petal-spark',
    'smoke-puff',
    'lightning-bolt',
    'shockwave-ring',
    'glow-ember',
    'lightning-spark',
    'bubble',
    'crumb',
  ] as const;

  for (let i = 0; i < kinds.length; i++) {
    vfx.spawnParticle(
      120 + i * 24,
      180,
      180 - i * 20,
      -120 + i * 15,
      8,
      '#ff4d6d',
      0.6,
      kinds[i],
      { secondaryColor: '#fff1f2', keepAll: true },
    );
  }

  // Trigger a bounce on the jelly-droplet and candy-shard to test bounce splash & flash branches
  for (const p of vfx.particles) {
    if (p.active && (p.kind === 'jelly-droplet' || p.kind === 'candy-shard')) {
      p.lastBounceLife = 0.12;
    }
  }

  let depth = 0;
  let fills = 0;
  let strokes = 0;
  const grad = { addColorStop() {} };
  const ctx = new Proxy({ globalAlpha: 1, globalCompositeOperation: 'source-over' } as Record<string, unknown>, {
    get(obj, key: string) {
      if (key in obj) return obj[key];
      if (key === 'createRadialGradient' || key === 'createLinearGradient') {
        return (...args: number[]) => {
          args.forEach((v) => assert.ok(Number.isFinite(v), `${key} got ${v}`));
          return grad;
        };
      }
      return (...args: number[]) => {
        args.forEach((v) => {
          if (typeof v === 'number') assert.ok(Number.isFinite(v), `${key} got ${v}`);
        });
        if (key === 'save') depth++;
        if (key === 'restore') depth--;
        if (key === 'fill' || key === 'fillRect') fills++;
        if (key === 'stroke') strokes++;
        if (key === 'arc') assert.ok(args[2] >= 0, `arc negative radius ${args[2]}`);
        if (key === 'ellipse') assert.ok(args[2] >= 0 && args[3] >= 0, `ellipse negative radii`);
      };
    },
    set(obj, key: string, value) {
      if (key === 'globalAlpha') {
        assert.ok(typeof value === 'number' && value >= 0 && value <= 1, `alpha out of bounds: ${value}`);
      }
      obj[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;

  // Step through early, mid (post-bounce), and end-of-life (bubble pop burst)
  for (const dt of [0.15, 0.22, 0.18]) {
    vfx.step(dt);
    renderRoyalParticles(ctx, vfx);
    assert.equal(depth, 0, 'Canvas save/restore stack must remain balanced');
  }
  assert.ok(fills > 30, `Expected rich particle fill draw calls, got ${fills}`);
  assert.ok(strokes > 0, 'Rings and bubbles are stroked');
});

test('smoke-puff particles spawn at 0.5x count with 0.3s delay on obstacles and hammer hits', () => {
  const metrics = {
    rows: 8,
    cols: 8,
    cellSize: 56,
    originX: 40,
    originY: 60,
    boardWidth: 448,
    boardHeight: 448,
  };

  // Reduced particle level: 3 icing smoke puffs at 1.4s maxLife, delayed 0.3s
  const reducedVfx = new GameVfxState();
  reducedVfx.particleLevel = 'reduced';
  reducedVfx.spawnObstacleDebris(3, 3, 'icing', metrics);
  const reducedIcingSmoke = reducedVfx.particles.filter((p) => p.active && p.kind === 'smoke-puff');
  assert.equal(reducedIcingSmoke.length, 3);
  assert.ok(reducedIcingSmoke.every((p) => Math.abs(p.maxLife - 1.4) < 1e-6));
  assert.ok(reducedIcingSmoke.every((p) => p.life <= -0.3 + 1e-6 && p.alpha === 0), 'smoke puffs must stay hidden for 0.3s delay');
  reducedVfx.step(0.25, metrics);
  assert.ok(reducedIcingSmoke.every((p) => p.life < 0 && p.alpha === 0), 'smoke puffs remain hidden at t=0.25s');
  reducedVfx.step(0.1, metrics);
  assert.ok(reducedIcingSmoke.every((p) => p.life > 0 && p.alpha > 0), 'smoke puffs appear after 0.3s delay');

  // Full particle level: 7 frost smoke puffs at 1.0s maxLife on ice, delayed 0.3s
  const fullVfx = new GameVfxState();
  fullVfx.particleLevel = 'full';
  fullVfx.spawnObstacleDebris(3, 3, 'ice', metrics);
  const fullIceSmoke = fullVfx.particles.filter((p) => p.active && p.kind === 'smoke-puff');
  assert.equal(fullIceSmoke.length, 7);
  assert.ok(fullIceSmoke.every((p) => Math.abs(p.maxLife - 1.0) < 1e-6));
  assert.ok(fullIceSmoke.every((p) => p.life <= -0.3 + 1e-6));

  // Hammer strike: 2 smoke puffs at 0.92..1.16s maxLife, delayed 0.3s after smash impact
  const hammerVfx = new GameVfxState();
  hammerVfx.particleLevel = 'reduced';
  hammerVfx.spawnHammerProp(3, 3, metrics);
  hammerVfx.step(0.45, metrics);
  const hammerSmoke = hammerVfx.particles.filter((p) => p.active && p.kind === 'smoke-puff');
  assert.equal(hammerSmoke.length, 2);
  assert.ok(hammerSmoke.every((p) => p.maxLife >= 0.92 && p.maxLife <= 1.16 + 1e-6));
  assert.ok(hammerSmoke.every((p) => p.life < 0 && p.alpha === 0), 'hammer smoke puffs must wait 0.3s after impact');
  hammerVfx.step(0.32, metrics);
  assert.ok(hammerSmoke.every((p) => p.life > 0 && p.alpha > 0), 'hammer smoke puffs appear 0.3s after impact');
});


