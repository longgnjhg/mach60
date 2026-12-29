import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BLAST_WAVE_DURATION,
  computeCandyContactShadow,
  computeCascadeEnergyVisuals,
  computeShockwaveRippleEnvelope,
  lightningTravel,
  POP_RELEASE,
  SPECIAL_IMPLOSION_DURATION,
} from './animation';
import { applyGraphicsPreset, updateGraphicsSetting } from './graphics';
import { collectBoardLights } from './boardLight';
import { CANDY_PALETTE, GameVfxState } from './renderer';
import { computeBloomExposure, computeMatchSpark, renderRoyalEffects, renderRoyalParticles } from './royalEffects';

const metrics = {
  cellSize: 50, originX: 20, originY: 100, rows: 7, cols: 7, boardWidth: 350, boardHeight: 350,
};

test('Battery Saver keeps the match pop and directional drops without secondary sprays', () => {
  for (const preset of ['low', 'medium', 'high'] as const) {
    const vfx = new GameVfxState();
    vfx.applyGraphicsSettings(applyGraphicsPreset(preset));
    const cells = [2, 3, 4].map(col => ({ row: 3, col }));
    const snapshot = new Map(cells.map(p => [`3,${p.col}`, { color: 'blue', special: 'none' } as const]));
    vfx.spawnMatchBeams([{ cells, color: 'blue', spawnPos: cells[1], spawnSpecial: 'none' }], metrics);
    vfx.ingestEffects(cells.map(p => ({ ...p, type: 'clear', color: 'blue' })), metrics, 0, snapshot);
    assert.equal(vfx.poppingCandies.length, 3);
    assert.equal(vfx.matchBeams.length, 1);
    assert.equal(vfx.particles.filter(p => p.active && p.kind === 'jelly-droplet').length, 6);
    assert.equal(vfx.activeParticleCount, preset === 'low' ? 6 : 17);
  }
});

test('automatic simplification clears decorations, keeps blast feedback and honors manual choices', () => {
  const vfx = new GameVfxState();
  const auto = applyGraphicsPreset('high');
  const blast = { type: 'explosion', row: 3, col: 3, color: 'red', radius: 1.6 } as const;
  vfx.spawnBoardShuffleVortex(195, 275, 175);
  vfx.ingestEffects([blast], metrics, 0);
  assert.ok(vfx.flourishes.length > 0);
  assert.ok(vfx.particles.some(p => p.active && p.kind === 'smoke-puff'));
  vfx.applyGraphicsSettings(auto, true);
  assert.equal(vfx.flourishes.length, 0);
  assert.equal(vfx.activeParticleCount, vfx.particles.filter(p => p.active).length);
  assert.ok(vfx.particles.every(p => !p.active || p.kind !== 'smoke-puff'));
  vfx.clearDynamic();
  vfx.ingestEffects([blast], metrics, 0);
  assert.equal(vfx.juiceSplashes.length, 1);
  assert.deepEqual(new Set(vfx.particles.filter(p => p.active).map(p => p.kind)),
    new Set(['shockwave-ring', 'jelly-droplet']));
  vfx.spawnObstacleDebris(3, 3, 'icing', metrics);
  assert.ok(vfx.particles.every(p => !p.active || p.kind !== 'smoke-puff'));
  vfx.applyGraphicsSettings(auto, false);
  vfx.ingestEffects([blast], metrics, 0);
  assert.ok(vfx.particles.some(p => p.active && p.kind === 'smoke-puff'));
  vfx.applyGraphicsSettings(updateGraphicsSetting(auto, 'particleLevel', 'full'), true);
  assert.equal(vfx.simplifiedParticles, false);
  vfx.applyGraphicsSettings(updateGraphicsSetting(auto, 'particleLevel', 'off'), true);
  vfx.ingestEffects([blast], metrics, 0);
  assert.equal(vfx.activeParticleCount, 0);
});

test('Battery Saver draws one soft ring at the same blast radius as a full shockwave', () => {
  const draw = (preset: 'low' | 'high') => {
    const vfx = new GameVfxState();
    vfx.applyGraphicsSettings(applyGraphicsPreset(preset));
    vfx.spawnParticle(100, 100, 0, 0, 250, '#ff4d6d', 0.5, 'shockwave-ring');
    vfx.step(0.18, metrics);
    let strokes = 0;
    let radius = 0;
    const ctx = {
      save() {}, restore() {}, beginPath() {},
      arc(_x: number, _y: number, r: number) { radius = r; },
      stroke() { strokes++; },
    } as unknown as CanvasRenderingContext2D;
    renderRoyalParticles(ctx, vfx);
    return { strokes, radius };
  };
  const low = draw('low');
  const high = draw('high');
  assert.ok(low.radius > 0);
  assert.equal(low.radius, high.radius);
  assert.equal(low.strokes, 1);
  assert.equal(high.strokes, 2);
});

test('entrance sparkles follow the wave and reduced motion skips board flashes and shake', () => {
  const vfx = new GameVfxState();
  vfx.spawnBoardEntranceSparkle(metrics);
  const sparks = vfx.particles.filter(p => p.active);
  assert.ok(sparks.length > 1);
  assert.ok(sparks[0].life > sparks[sparks.length - 1].life);

  const still = new GameVfxState();
  still.reducedMotion = true;
  still.spawnBoardEntranceSparkle(metrics);
  still.spawnBoardShuffleVortex(195, 275, 175);
  assert.equal(still.activeParticleCount, 0);
  assert.equal(still.boardFlash, 0);
  assert.equal(still.trauma, 0);
});

test('clear sparks open toward opposite tile corners and fade before the next refill', () => {
  const p = { x: 75, y: 125 };
  const sample = (t: number, direction: number) => computeMatchSpark(p, p, t, 50, direction, false);
  assert.equal(sample(0, 1).alpha, 0);
  assert.equal(sample(0.5, 1).alpha, 1);
  assert.ok(sample(0.5, 1).x > p.x && sample(0.5, -1).x < p.x);
  assert.deepEqual(sample(1, 1), { x: 100, y: 100, alpha: 0 });
  assert.deepEqual(sample(1, -1), { x: 50, y: 150, alpha: 0 });
});

test('line sparks fan across the match and bend out at both ends', () => {
  const p = { x: 0, y: 0 };
  for (const axis of ['h', 'v'] as const) {
    const along = axis === 'h' ? 'x' : 'y';
    const across = axis === 'h' ? 'y' : 'x';
    const sample = (position: number, sign: number) =>
      computeMatchSpark(p, p, 0.5, 50, sign, false, axis, position);
    assert.ok(sample(-1, 1)[along] < sample(0, 1)[along]);
    assert.ok(sample(1, 1)[along] > sample(0, 1)[along]);
    assert.ok(sample(0, 1)[across] > 0 && sample(0, -1)[across] < 0);
  }
});

test('large drops fly across each line without increasing the match budget', () => {
  for (const axis of ['h', 'v'] as const) {
    const cells = [2, 3, 4].map(n => axis === 'h' ? { row: 3, col: n } : { row: n, col: 3 });
    for (const level of ['full', 'reduced', 'off'] as const) {
      const vfx = new GameVfxState();
      vfx.particleLevel = level;
      vfx.spawnMatchBeams([{ cells, color: 'blue', spawnPos: cells[0], spawnSpecial: 'none' }], metrics);
      vfx.ingestEffects(cells.map(cell => ({ ...cell, type: 'clear', color: 'blue' })), metrics, 0);
      assert.equal(vfx.activeParticleCount, level === 'full' ? 33 : level === 'reduced' ? 17 : 0);
      const drops = vfx.particles.filter(p => p.active && p.candy);
      assert.equal(drops.length, level === 'full' ? 6 : level === 'reduced' ? 3 : 0);
      for (const p of drops) {
        const x = Math.abs(p.vx);
        const y = Math.abs(p.vy + p.gravity * 0.12);
        assert.ok(axis === 'h' ? y > 2 * x : x > 2 * y);
      }
    }
  }
});

test('forge sparks curve into the designated cell and share a single impact there', () => {
  const vfx = new GameVfxState();
  const cells = [0, 1, 2, 3].map(col => ({ row: 2, col }));
  vfx.spawnMatchBeams([{ cells, spawnPos: cells[1], spawnSpecial: 'striped-v', color: 'red' }], metrics);
  const beam = vfx.matchBeams[0];
  const target = { x: 95, y: 225 };
  for (const point of beam.points) {
    if (point.x === target.x) continue;
    const mid = computeMatchSpark(point, target, 0.5, 50, 1, true);
    assert.notEqual(mid.y, target.y);
    assert.deepEqual(computeMatchSpark(point, target, 1, 50, 1, true), { ...target, alpha: 0 });
  }

  // Track the origins of the individual sparks and the shared pulse in the canvas pass.
  const origins: { x: number; y: number }[] = [];
  const ctx = new Proxy({
    translate(x: number, y: number) { origins.push({ x, y }); },
    createRadialGradient() { return { addColorStop() {} }; },
  }, {
    get(obj, key) { return Reflect.get(obj, key) ?? (() => {}); },
  }) as unknown as CanvasRenderingContext2D;
  function renderAt(age: number, density: GameVfxState['particleLevel']) {
    origins.length = 0;
    vfx.particleLevel = density;
    beam.life = age;
    renderRoyalEffects(ctx, vfx, metrics, CANDY_PALETTE);
    // A spark's tail and twinkle share one origin
    return [...new Map(origins.map(o => [`${o.x},${o.y}`, o])).values()];
  }
  assert.deepEqual(renderAt(0.14, 'off'), [target]);
  assert.equal(renderAt(0.14, 'reduced').length, 4);
  assert.equal(renderAt(0.14, 'full').length, 7);
  assert.deepEqual(renderAt(SPECIAL_IMPLOSION_DURATION, 'full'), [target]);
  vfx.step(0.12, metrics);
  assert.equal(vfx.matchBeams.length, 0);
});

test('cascade sweep stays in phase when energy decreases during a long game', () => {
  const time = 1200.125;
  const high = computeCascadeEnergyVisuals(1, 0, time);
  const low = computeCascadeEnergyVisuals(0.24, 0, time);
  assert.equal(high.sweepPhase, low.sweepPhase);
  assert.ok(high.rimAlpha > low.rimAlpha);
  const next = computeCascadeEnergyVisuals(0.22, 0, time + 1 / 60);
  const delta = (next.sweepPhase - low.sweepPhase + 1) % 1;
  assert.ok(delta > 0 && delta < 0.025);
});

test('a clear releases its spray at peak swell, including after a delayed strike', () => {
  const vfx = new GameVfxState();
  vfx.impactDelay = 0.2;
  vfx.ingestEffects([{ type: 'clear', row: 3, col: 3, color: 'green' }], metrics, 0);
  vfx.impactDelay = 0;
  const spray = vfx.particles.filter(p => p.active);
  assert.ok(spray.length > 0);
  vfx.step(0.2 + POP_RELEASE - 0.003, metrics);
  assert.ok(spray.every(p => p.alpha === 0));
  vfx.step(0.006, metrics);
  assert.ok(spray.some(p => p.alpha > 0));
});

test('a match staggers its spray and keeps both candy tones at each density', () => {
  for (const level of ['reduced', 'full'] as const) {
    const vfx = new GameVfxState();
    vfx.particleLevel = level;
    vfx.ingestEffects([2, 3, 4].map(col => ({ type: 'clear', row: 3, col, color: 'blue' })), metrics, 0);
    assert.equal(vfx.activeParticleCount, level === 'full' ? 33 : 17);
    const drops = vfx.particles.filter(p => p.active && p.kind === 'jelly-droplet');
    assert.deepEqual(new Set(drops.map(p => p.color)), new Set([CANDY_PALETTE.blue.main, CANDY_PALETTE.blue.glow]));
    const visible = () => new Set(vfx.particles.filter(p => p.active && p.alpha > 0).map(p => p.kind));
    vfx.step(POP_RELEASE + 0.005, metrics);
    assert.deepEqual(visible(), new Set(['jelly-droplet']));
    vfx.step(0.03, metrics);
    assert.ok(visible().has('sugar-crystal') && !visible().has('star-burst'));
    vfx.step(0.03, metrics);
    assert.ok(visible().has('star-burst') && !visible().has('glow-ember'));
    vfx.step(0.04, metrics);
    assert.ok(visible().has('glow-ember'));
  }
});

test('simultaneous clears share a six-tile spray budget through twenty tiles', () => {
  for (const level of ['full', 'reduced', 'off'] as const) {
    const budget = level === 'full' ? 66 : level === 'reduced' ? 33 : 0;
    for (const count of [6, 12, 20]) {
      const vfx = new GameVfxState();
      vfx.particleLevel = level;
      vfx.ingestEffects(Array.from({ length: count }, (_, i) => ({
        type: 'clear' as const, row: Math.floor(i / metrics.cols), col: i % metrics.cols, color: 'blue' as const,
      })), metrics, 0);
      assert.equal(vfx.activeParticleCount, budget);
    }
  }
});

test('miniatures use the cleared candy artwork and respect the particle budget', () => {
  for (const level of ['off', 'reduced', 'full'] as const) {
    const vfx = new GameVfxState();
    vfx.particleLevel = level;
    const snapshot = new Map([['3,3', { color: 'purple', special: 'none' } as const]]);
    vfx.ingestEffects([{ type: 'clear', row: 3, col: 3 }], metrics, 0, snapshot);
    const miniatures = vfx.particles.filter(p => p.active && p.candy);
    assert.equal(miniatures.length, level === 'full' ? 2 : level === 'reduced' ? 1 : 0);
    assert.ok(miniatures.every(p => p.life === -POP_RELEASE && p.kind === 'jelly-droplet'));
    const picture = {} as HTMLCanvasElement;
    const draws: unknown[] = [];
    const ctx = new Proxy({
      drawImage(sprite: unknown) { draws.push(sprite); },
    }, { get(obj, key) { return Reflect.get(obj, key) ?? (() => {}); } }) as unknown as CanvasRenderingContext2D;
    vfx.step(POP_RELEASE + 0.01, metrics);
    renderRoyalParticles(ctx, vfx, key => {
      assert.deepEqual(key, snapshot.get('3,3'));
      return picture;
    });
    assert.deepEqual(draws, miniatures.map(() => picture));
  }
});

test('a blast releases miniature candies without leaving artwork on recycled particles', () => {
  const vfx = new GameVfxState();
  vfx.particleLevel = 'full';
  vfx.ingestEffects([{ type: 'explosion', row: 3, col: 3, color: 'green', radius: 1.6 }], metrics, 0);
  const index = vfx.particles.findIndex(p => p.active && p.candy?.color === 'green');
  assert.ok(index >= 0 && vfx.particles[index].explosionId > 0);
  vfx.step(1.2, metrics);
  assert.equal(vfx.activeParticleCount, 0);
  vfx.particleCursor = index;
  vfx.spawnParticle(0, 0, 0, 0, 4, '#fff', 0.3, 'jelly-droplet', { keepAll: true });
  assert.equal(vfx.particles[index].candy, undefined);
});

test('clear jets and drops interleave even after unrelated particles have advanced the pool', () => {
  for (const level of ['reduced', 'full'] as const) {
    const vfx = new GameVfxState();
    vfx.particleLevel = level;
    vfx.spawnParticle(0, 0, 0, 0, 2, '#fff', 0.5, 'crumb');
    vfx.ingestEffects([2, 3, 4].map(col => ({ type: 'clear', row: 3, col, color: 'red' })), metrics, 0);
    assert.equal(vfx.activeParticleCount - 1, level === 'full' ? 33 : 17);
    for (const splash of vfx.juiceSplashes) {
      const drops = vfx.particles.filter(p => p.active && p.kind === 'jelly-droplet' &&
        Math.hypot(p.x - splash.x, p.y - splash.y) < metrics.cellSize * 0.5);
      assert.equal(drops.length, splash.jetCount);
      assert.ok(drops.length >= 2);
      const step = 2 * Math.PI / drops.length;
      // One drop per sector, leaving the halfway angles free for syrup jets.
      drops.forEach((p, i) => {
        const a = Math.atan2(p.y - splash.y, p.x - splash.x);
        assert.ok(Math.cos(a - splash.seed - i * step) > Math.cos(step * 0.1));
      });
    }
  }
});

test('swap sparks follow each candy through horizontal and vertical crossings', () => {
  const a = { row: 3, col: 3 };
  for (const level of ['reduced', 'full'] as const) {
    for (const b of [{ row: 3, col: 4 }, { row: 2, col: 3 }]) {
      const vfx = new GameVfxState();
      vfx.particleLevel = level;
      vfx.spawnSwapArc(a, b, 'blue', 'red', metrics);
      const launch = vfx.activeParticleCount;
      const arc = vfx.swapArcs[0];
      vfx.step(0.09, metrics);
      const jets = vfx.particles.slice(launch, vfx.activeParticleCount);
      const x = (arc.ax + arc.bx) / 2;
      const y = (arc.ay + arc.by) / 2;
      for (const color of [CANDY_PALETTE.blue.glow, CANDY_PALETTE.red.glow]) {
        const fan = jets.filter(p => p.color === color);
        assert.equal(fan.length, level === 'full' ? 3 : 2);
        assert.ok(fan.some(p => p.kind === 'star-burst'));
        assert.ok(fan.some(p => p.kind === 'jelly-droplet'));
        for (const p of fan) {
          const side = color === CANDY_PALETTE.blue.glow ? 1 : -1;
          const dx = (b.row - a.row) * side;
          const dy = (b.col - a.col) * side;
          assert.ok((p.x - x) * dx + (p.y - y) * dy > 0);
          assert.ok(p.vx * dx + p.vy * dy > 0);
        }
      }
    }
  }
});

test('quiet settings suppress touch, drag, launch, crossing and landing particles', () => {
  for (const reducedMotion of [true, false]) {
    const vfx = new GameVfxState();
    vfx.particleLevel = reducedMotion ? 'full' : 'off';
    vfx.reducedMotion = reducedMotion;
    const a = { row: 3, col: 3 };
    const b = { row: 4, col: 3 };
    vfx.spawnCandyTouchSparkle(195, 275, 'blue');
    vfx.spawnDragTrailSparkle(195, 290, 0, 15, 'blue');
    vfx.spawnSwapArc(a, b, 'blue', 'red', metrics);
    vfx.step(0.1, metrics);
    vfx.spawnSwapSettleSpark(a, b, 'red', 'blue', metrics);
    assert.equal(vfx.activeParticleCount, 0);
  }
});

test('reduced motion keeps the tile flash without the moving match spray', () => {
  const vfx = new GameVfxState();
  vfx.reducedMotion = true;
  vfx.ingestEffects([{ type: 'clear', row: 3, col: 3, color: 'green' }], metrics, 0);
  assert.equal(vfx.tileFlashes.length, 1);
  assert.equal(vfx.activeParticleCount, 0);
  assert.equal(vfx.juiceSplashes.length, 0);
});

test('a splash stays on the struck surface as the drop moves away', () => {
  // Each trajectory crosses the inset board edge 10 ms after release.
  for (const [surface, x, y, vx, vy, hitX, hitY, angle] of [
    ['floor', 100, 444, 100, 200, 101, 446, 0],
    ['left', 26, 200, -200, 100, 24, 201, Math.PI / 2],
    ['right', 364, 200, 200, 100, 366, 201, -Math.PI / 2],
  ] as const) {
    for (const fps of [30, 60, 120]) {
      const vfx = new GameVfxState();
      vfx.spawnParticle(x, y, vx, vy, 8, '#fff', 0.6, 'jelly-droplet', { drag: 1, gravity: 0, keepAll: true });
      for (let i = 0; i < fps / 10; i++) vfx.step(1 / fps, metrics);
      const drop = vfx.particles[0];
      assert.equal(drop.bounceSurface, surface);
      assert.ok(Math.hypot(drop.x - hitX, drop.y - hitY) > 4);
      let origin = [0, 0, 0];
      const splashes: number[][] = [];
      const ctx = new Proxy({
        translate(x: number, y: number) { origin = [x, y, 0]; },
        rotate(a: number) { origin[2] = a; },
        ellipse(x: number, y: number) { if (x === 0 && y === 0) splashes.push([...origin]); },
      }, { get(obj, key) { return Reflect.get(obj, key) ?? (() => {}); } }) as unknown as CanvasRenderingContext2D;
      renderRoyalParticles(ctx, vfx);
      assert.equal(splashes.length, 1);
      const [sx, sy, rotation] = splashes[0];
      assert.ok(Math.hypot(sx - hitX, sy - hitY) < 1e-6);
      assert.equal(rotation, angle);
    }
  }
});

test('particles move only for the portion of a frame after release', () => {
  for (const fps of [30, 60, 120]) {
    const vfx = new GameVfxState();
    vfx.spawnParticle(140, 200, 100, 0, 7, '#fff', 0.3, 'candy-shard',
      { delay: 0.075, gravity: 0, drag: 1, keepAll: true });
    for (let i = 0; i < fps / 10; i++) vfx.step(1 / fps, metrics);
    const shard = vfx.particles.find(p => p.active)!;
    assert.ok(Math.abs(shard.x - 142.5) < 1e-6);
  }
});

test('a forge gathers the pieces before emitting a single burst from the new candy', () => {
  const vfx = new GameVfxState();
  const target = { x: 95, y: 225 };
  const snap = { color: 'red', special: 'none' } as const;
  vfx.ingestEffects([{ type: 'clear', row: 2, col: 0, color: 'red' }], metrics, 0,
    new Map([['2,0', snap]]), undefined, new Map([['2,0', target]]));
  assert.equal(vfx.poppingCandies[0].targetX, target.x);
  assert.equal(vfx.juiceSplashes.length, 0);
  assert.equal(vfx.activeParticleCount, 0);
  vfx.spawnSpecialBirthBurst(2, 1, 'red', 'striped-v', metrics, SPECIAL_IMPLOSION_DURATION);
  vfx.step(SPECIAL_IMPLOSION_DURATION - 0.01, metrics);
  const burst = vfx.particles.filter(p => p.active);
  assert.ok(burst.every(p => p.x === target.x && p.y === target.y && p.alpha === 0));
  vfx.step(0.02, metrics);
  assert.equal(vfx.poppingCandies.length, 0);
  assert.ok(burst.some(p => p.alpha > 0));
});

test('only overlapping, visible blasts share brightness and the core flashes once', () => {
  const vfx = new GameVfxState();
  vfx.ingestEffects([{ type: 'explosion', row: 2, col: 2, radius: 1.6, color: 'green' }], metrics, 0);
  assert.equal(vfx.juiceSplashes.filter(s => s.hasBlastCore).length, 1);
  const base = vfx.explosionBlooms[0];
  const exposure = (x: number, life: number) =>
    computeBloomExposure(base, [base, { ...base, x, life, explosionId: 2 }]);
  assert.equal(exposure(base.x, -0.01), 1);
  assert.equal(exposure(base.x, BLAST_WAVE_DURATION), 1);
  assert.equal(exposure(base.x + 2 * base.radius, 0.1), 1);
  const close = exposure(base.x, 0.1);
  const nearby = exposure(base.x + base.radius, 0.1);
  assert.ok(close > 0 && close < nearby && nearby < 1);
  assert.ok(exposure(base.x, BLAST_WAVE_DURATION - 0.001) > 0.99);
});

test('blast debris leaves each struck tile in a balanced fan even after unrelated emissions', () => {
  for (const density of ['full', 'reduced'] as const) {
    const vfx = new GameVfxState();
    vfx.particleLevel = density;
    vfx.spawnParticle(0, 0, 0, 0, 2, '#fff', 0.5, 'crumb');
    vfx.ingestEffects([
      { type: 'explosion', row: 3, col: 2, radius: 1.6, color: 'red' },
      { type: 'clear', row: 3, col: 3, color: 'blue' },
    ], metrics, 0);
    const fan = vfx.particles.filter(p => p.active && p.x === 195 && p.y === 275 && !p.explosionId);
    assert.equal(fan.length, density === 'full' ? 2 : 1);
    const slopes = fan.map(p => (p.vy + metrics.cellSize * 0.6) / p.vx);
    assert.ok(fan.every(p => p.vx > 0 && p.life < 0));
    if (density === 'full') assert.ok(slopes[0] * slopes[1] < 0);
    else assert.ok(Math.abs(slopes[0]) < 0.07);
  }
});

test('wrapped candy fragments launch as the first expanding rim crosses their cell', () => {
  const small = { type: 'explosion', row: 2, col: 1, radius: 1.1, color: 'green' } as const;
  const large = { ...small, col: 4, radius: 3, color: 'blue' } as const;
  const clear = { type: 'clear', row: 2, col: 2, color: 'red' } as const;
  for (const events of [[small, large, clear], [clear, large, small]]) {
    const vfx = new GameVfxState();
    vfx.ingestEffects(events, metrics, 0);
    const rim = vfx.particles.find(p => p.active && p.kind === 'shockwave-ring' && p.x === 245)!;
    const fragments = vfx.particles.filter(p => p.active && p.x === 145 && p.y === 225);
    assert.equal(rim.color, CANDY_PALETTE.blue.glow);
    assert.ok(fragments.length > 0);
    const contact = vfx.tileFlashes.find(f => f.row === 2 && f.col === 2)!.delay;
    const radius = rim.size * computeShockwaveRippleEnvelope(contact / rim.maxLife).outerRadiusScale;
    assert.ok(Math.abs(radius - 100) < 1e-6);
    vfx.step(contact - 0.001, metrics);
    assert.ok(fragments.every(p => p.alpha === 0 && p.x === 145));
    vfx.step(0.002, metrics);
    assert.ok(fragments.every(p => p.alpha > 0 && p.x < 145));
  }
});

test('compression tightens the contact shadow only at ground level', () => {
  const rest = computeCandyContactShadow(0, 1, 1);
  const airborne = computeCandyContactShadow(0.7, 1.16, 0.86);
  const impact = computeCandyContactShadow(0, 1.16, 0.86);
  assert.equal(rest.compression, 0);
  assert.equal(airborne.compression, 0);
  assert.ok(impact.compression > 0 && impact.compression <= 1);
  assert.ok(impact.radiusXScale > rest.radiusXScale && impact.radiusYScale < rest.radiusYScale);
  assert.ok(impact.alphaScale > rest.alphaScale);
});

test('striped launches keep opposing jets and a consistent wake across frame rates and densities', () => {
  for (const type of ['laser-h', 'laser-v'] as const) {
    for (const level of ['full', 'reduced'] as const) {
      for (const fps of [30, 60, 120]) {
        const vfx = new GameVfxState();
        vfx.particleLevel = level;
        vfx.impactDelay = 0.05;
        vfx.ingestEffects([{ type, row: 3, col: 3, color: 'blue' }], metrics, 0);
        vfx.impactDelay = 0;
        // Simulate a short playable span on a shaped board.
        vfx.lasers[0].minIdx = 1;
        vfx.lasers[0].maxIdx = 5;
        const jets = vfx.particles.filter(p => p.active && p.kind !== 'shockwave-ring' && p.kind !== 'star-burst');
        assert.equal(jets.length, level === 'full' ? 8 : 4);
        for (const p of jets) {
          assert.ok(jets.some(q => q.kind === p.kind && q.vx === -p.vx && q.vy === -p.vy));
        }
        const initial = vfx.activeParticleCount;
        vfx.step(0.04, metrics);
        assert.equal(vfx.activeParticleCount, initial);
        assert.ok(vfx.particles.every(p => !p.active || p.alpha === 0));
        for (let i = 0; i < fps / 10; i++) vfx.step(1 / fps, metrics);
        assert.ok(!vfx.lasers[0].edgeBurstSpawned);
        for (let i = 0; i < fps / 10; i++) vfx.step(1 / fps, metrics);
        const rings = vfx.particles.filter(p => p.active && p.kind === 'shockwave-ring');
        const axis = type === 'laser-h' ? 'x' : 'y';
        const start = type === 'laser-h' ? metrics.originX : metrics.originY;
        assert.deepEqual(rings.map(p => p[axis] - start).sort((a, b) => a - b), [52.5, 175, 297.5]);
        const wake = level === 'full' ? 12 : 6;
        const perEdge = level === 'full' ? 9 : 7;
        assert.equal(vfx.activeParticleCount, initial + wake + 2 * perEdge);
        vfx.step(0.05, metrics);
        assert.equal(vfx.activeParticleCount, initial + wake + 2 * perEdge, 'each edge fires only once');
      }
    }
  }
});

test('wrapped candy fragments start on the moving rim after the impact delay', () => {
  for (const level of ['full', 'reduced'] as const) {
    const vfx = new GameVfxState();
    vfx.particleLevel = level;
    vfx.impactDelay = 0.08;
    vfx.ingestEffects([{ type: 'explosion', row: 3, col: 3, color: 'red', radius: 1.6 }], metrics, 0);
    const burst = vfx.particles.filter(p => p.active);
    const ring = burst.find(p => p.kind === 'shockwave-ring')!;
    const chips = burst.filter(p => ['star-burst', 'candy-shard', 'sugar-crystal'].includes(p.kind));
    assert.equal(new Set(chips.map(p => p.kind)).size, 3);
    assert.ok(burst.every(p => p.life <= -0.08 && p.alpha === 0));
    for (const p of chips) {
      const age = (ring.life - p.life) / ring.maxLife;
      const r = computeShockwaveRippleEnvelope(age).outerRadiusScale * ring.size;
      assert.ok(age > 0 && age < 1);
      assert.ok(Math.abs(Math.hypot(p.x - ring.x, p.y - ring.y) - r) < 1e-6);
    }
    vfx.step(1.5, metrics);
    assert.equal(vfx.activeParticleCount, 0);
  }
});

test('special candy sprays respect particle and motion preferences', () => {
  for (const reducedMotion of [true, false]) {
    const vfx = new GameVfxState();
    vfx.particleLevel = reducedMotion ? 'full' : 'off';
    vfx.reducedMotion = reducedMotion;
    vfx.ingestEffects([
      { type: 'laser-h', row: 1, col: 1, color: 'green' },
      { type: 'explosion', row: 4, col: 3, radius: 1.6, color: 'purple' },
    ], metrics, 0);
    for (let i = 0; i < 15; i++) {
      vfx.step(1 / 60, metrics);
      assert.ok(vfx.particles.every(p => !p.active || (reducedMotion && p.kind === 'shockwave-ring')));
    }
  }
});

test('lightning lights and sparks reach each candy after the impact delay and its own flight', () => {
  const origin = { row: 0, col: 0 };
  const targets = [{ row: 0, col: 1 }, { row: 0, col: 6 }];
  for (const charged of [true, false]) {
    const vfx = new GameVfxState();
    const delay = 0.09;
    vfx.impactDelay = delay;
    if (charged) vfx.spawnChargedLightning(origin, targets, metrics, 0.5, 1, 'blue', 1, 'color-bomb');
    else vfx.ingestEffects([{ type: 'lightning', ...origin, color: 'blue', targets }], metrics, 0);
    vfx.impactDelay = 0;
    const bursts = targets.map(({ col }, index) => {
      const particles = vfx.particles.filter(p => p.active && p.x === 45 + col * 50 && p.y === 125);
      const { arrival } = lightningTravel(0, 0.5, col, index);
      assert.ok(particles.length > 0);
      assert.ok(particles.every(p => p.alpha === 0 && Math.abs(p.life + delay + arrival) < 1e-7));
      return particles;
    });
    const hits = () => collectBoardLights(vfx, metrics).filter(l => l.color === '#e879f9').map(l => l.x);
    vfx.step(delay + 0.32, metrics);
    assert.deepEqual(hits(), []);
    assert.ok(bursts.flat().every(p => p.alpha === 0));
    vfx.step(0.05, metrics);
    assert.deepEqual(hits(), [95]);
    assert.ok(bursts[0].some(p => p.alpha > 0));
    assert.ok(bursts[1].every(p => p.alpha === 0));
    vfx.step(0.18, metrics);
    assert.deepEqual(hits(), [95, 345]);
    assert.ok(bursts[1].some(p => p.alpha > 0));
  }
});

test('a board-wide charge spreads a fixed spark budget across the board at different frame rates', () => {
  const targets = Array.from({ length: 48 }, (_, i) => ({ row: Math.floor((i + 1) / 7), col: (i + 1) % 7 }));
  for (const level of ['full', 'reduced'] as const) {
    for (const fps of [30, 60, 120]) {
      const vfx = new GameVfxState();
      vfx.particleLevel = level;
      vfx.spawnChargedLightning({ row: 0, col: 0 }, targets, metrics);
      const indices = [...vfx.lightnings[0].sparkTargets];
      assert.equal(indices.length, level === 'full' ? 8 : 4);
      assert.ok(indices.some(i => targets[i].row >= 5));
      assert.ok(vfx.activeParticleCount <= (level === 'full' ? 36 : 10));
      for (let frame = 0; frame < fps; frame++) vfx.step(1 / fps, metrics);
      assert.equal(vfx.activeParticleCount, 0);
      assert.equal(vfx.lightnings.length, 1);
    }
  }
});

test('color bomb fragments sweep out from one origin while all targets receive tile feedback', () => {
  const vfx = new GameVfxState();
  const origin = { row: 0, col: 0 };
  vfx.spawnColorBombDetonation(origin, [origin, { row: 0, col: 6 }, { row: 0, col: 1 }], metrics);
  assert.equal(vfx.tileFlashes.length, 3);
  assert.equal(vfx.colorBombNovas.length, 3);
  vfx.step(0.08, metrics);
  const visible = (x: number) => vfx.colorBombNovas.some(n => n.x === x && n.life >= 0);
  assert.ok(visible(95));
  assert.ok(!visible(345));
  vfx.step(0.08, metrics);
  assert.ok(visible(345));
  vfx.step(1, metrics);
  assert.equal(vfx.colorBombNovas.length, 0);
  assert.equal(vfx.activeParticleCount, 0);
});

test('disabling particles or reducing motion preserves color bomb tile feedback without sprays', () => {
  for (const reducedMotion of [true, false]) {
    const vfx = new GameVfxState();
    vfx.reducedMotion = reducedMotion;
    vfx.particleLevel = reducedMotion ? 'full' : 'off';
    const origin = { row: 0, col: 0 };
    const targets = [{ row: 1, col: 1 }];
    vfx.spawnChargedLightning(origin, targets, metrics);
    assert.equal(vfx.lightnings[0].sparkTargets.size, 0);
    vfx.spawnColorBombDetonation(origin, targets, metrics);
    assert.equal(vfx.tileFlashes.length, 1);
    assert.equal(vfx.activeParticleCount, 0);
  }
});

const fishLaunch = { type: 'fish-launch', row: 5, col: 0, targetRow: 2, targetCol: 6, color: 'blue' } as const;

test('fish hold their takeoff spray through the crouch and leave water at each contact', () => {
  const vfx = new GameVfxState();
  vfx.ingestEffects([fishLaunch], metrics, 0);
  const fish = vfx.fishes[0];
  const takeoff = vfx.particles.filter(p => p.active);
  assert.ok(takeoff.some(p => p.kind === 'bubble'));
  assert.ok(takeoff.some(p => p.kind === 'star-burst'));
  vfx.step(0.079 * fish.maxLife, metrics);
  assert.ok(takeoff.every(p => p.alpha === 0));
  vfx.step(0.01 * fish.maxLife, metrics);
  assert.ok(takeoff.some(p => p.alpha > 0));

  vfx.step((0.42 - 0.089) * fish.maxLife, metrics);
  const ripple = vfx.flourishes[0];
  assert.equal(ripple.kind, 'splash');
  assert.equal(ripple.x, vfx.fishHopX);
  assert.ok(Math.abs(ripple.life - 0.08 * fish.maxLife) < 1e-6);
  vfx.step(0.05, metrics);
  assert.equal(vfx.fishHopX, null);
  assert.equal(vfx.flourishes[0], ripple);

  // Cross the entire last leap, including the dive, in one frame.
  vfx.step(fish.maxLife - fish.life + 0.01, metrics);
  assert.equal(vfx.fishes.length, 0);
  assert.equal(vfx.flourishes.length, 1);
  const landing = vfx.flourishes[0];
  assert.equal(landing.x, fish.toX);
  assert.equal(landing.y, fish.toY + 0.15 * metrics.cellSize);
  assert.ok(landing.r > ripple.r);
  vfx.step(1, metrics);
  assert.equal(vfx.activeParticleCount, 0);
  assert.equal(vfx.flourishes.length, 0);
});

test('fish release the same bubbles on the same arcs across frame rates and long frames', t => {
  for (const targetCol of [4, 6]) {
    for (const level of ['full', 'reduced'] as const) {
      const run = (dt: number) => {
        const vfx = new GameVfxState();
        vfx.particleLevel = level;
        const spawn = t.mock.method(vfx, 'spawnParticle');
        vfx.ingestEffects([{ ...fishLaunch, targetCol }], metrics, 0);
        const frames = Math.ceil(vfx.fishes[0].maxLife / dt);
        for (let i = 0; i < frames; i++) vfx.step(dt, metrics);
        return spawn.mock.calls.filter(call => call.arguments[7] === 'bubble')
          .map(call => call.arguments.slice(0, 6));
      };
      const reference = run(1 / 60);
      const fullCount = targetCol === 4 ? 16 : 19;
      assert.equal(reference.length, level === 'full' ? fullCount : targetCol === 4 ? 8 : 10);
      for (const dt of [1 / 30, 1 / 120, 0.25]) assert.deepEqual(run(dt), reference);
    }
  }
});

test('quiet fish retain the jump and bounce cue without trails or water sprays', () => {
  for (const reducedMotion of [true, false]) {
    const vfx = new GameVfxState();
    vfx.reducedMotion = reducedMotion;
    vfx.particleLevel = reducedMotion ? 'full' : 'off';
    vfx.ingestEffects([fishLaunch], metrics, 0);
    let cues = 0;
    for (let i = 0; i < 90; i++) {
      vfx.step(1 / 60, metrics);
      if (vfx.fishHopX !== null) cues++;
      assert.equal(vfx.activeParticleCount, 0);
      assert.equal(vfx.flourishes.length, 0);
    }
    assert.equal(cues, 2);
    assert.equal(vfx.fishes.length, 0);
  }
});

test('nearby catches share one burst per goal while reporting each collected item exactly once', () => {
  const vfx = new GameVfxState();
  vfx.ingestEffects([
    { type: 'objective-fly', row: 3, col: 1, color: 'red', objectiveId: 'red' },
    { type: 'objective-fly', row: 3, col: 2, color: 'red', objectiveId: 'red' },
    { type: 'objective-fly', row: 3, col: 3, color: 'blue', objectiveId: 'blue' },
  ], metrics, 48);
  const firstDuration = vfx.flyers[0].maxLife;
  vfx.step(firstDuration - 0.01, metrics);
  assert.equal(vfx.flyerArrivals.length, 0);
  vfx.step(0.02, metrics);
  assert.ok(Math.abs(vfx.flyerArrivals[0].life - 0.01) < 1e-8);
  vfx.step(0.18, metrics);
  assert.deepEqual(vfx.flyerArrivals.map(a => a.objectiveId), ['red', 'blue']);
  assert.deepEqual(vfx.drainArrivedObjectiveIds(), ['red', 'red', 'blue']);
  vfx.step(0.42, metrics);
  assert.equal(vfx.flyerArrivals.length, 0);
  assert.deepEqual(vfx.drainArrivedObjectiveIds(), []);
});
