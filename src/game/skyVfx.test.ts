import assert from 'node:assert/strict';
import test from 'node:test';
import {
  blendHexColors, computeSmokeCurlStep, computeSmokeState, drawSkyBlast, drawSkyCrystal, drawSkyDebris,
  drawSkyFireball, drawSkyFireWave, drawSkyImpact, drawSkyIntake, drawSkyMote, drawSkyRing, drawSkyScorch,
  drawSkyShockwave, drawSkySmoke, drawSkySpokes, drawSkyVortex, emberFlicker, inferBlastTone, parseColorRgb,
  skyWarmSteps, SMOKE_SHAPES, smokeAlpha, smokeShadeRamp, sparkHeatColor, sparkScale, tumbleGlint, tumbleScale, warmSkyVfx,
} from './skyVfx';

/** Records how much was drawn, and fails on any coordinate that is not a finite number. */
function mockCtx() {
  const drawn = { fills: 0, strokes: 0, depth: 0 };
  const known: Record<string, (...args: number[]) => void> = {
    fill: () => { drawn.fills++; },
    fillRect: () => { drawn.fills++; },
    stroke: () => { drawn.strokes++; },
    save: () => { drawn.depth++; },
    restore: () => { drawn.depth--; },
    arc: (_x, _y, r) => assert.ok(r >= 0),
    ellipse: (_x, _y, rx, ry) => assert.ok(rx >= 0 && ry >= 0),
  };
  const ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
    get: (obj, key: string) => key in obj ? obj[key] : (...args: number[]) => {
      args.forEach((v) => assert.ok(Number.isFinite(v), `${key} got ${v}`));
      known[key]?.(...args);
    },
    set: (obj, key: string, value) => {
      if (key === 'globalAlpha') assert.ok(value >= 0 && value <= 1, `alpha ${value}`);
      obj[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, drawn };
}

test('sparks pop in fast and then shrink away', () => {
  assert.ok(sparkScale(1) < 0.3);
  assert.ok(sparkScale(0.84) > 1.1);
  assert.ok(sparkScale(0.4) < sparkScale(0.7));
  assert.ok(sparkScale(0) > 0);
});

test('Sky blasts, pops and waves stay finite and balanced from start to finish', () => {
  for (let step = 0; step <= 20; step++) {
    const u = step / 20;
    const { ctx, drawn } = mockCtx();
    drawSkyBlast(ctx, 120, 80, 60, u, '#ef233c', '#ff8fa3', step % 2 === 0);
    ctx.globalAlpha = 1;
    drawSkyBlast(ctx, 120, 80, 40, u, '#38bdf8', '#e0f2fe', false, false);
    ctx.globalAlpha = 1;
    drawSkyFireball(ctx, 120, 80, 30, 1.7, 1 - u, '#38bdf8');
    ctx.globalAlpha = 1;
    drawSkySpokes(ctx, 120, 80, 60, u, 0.4, 12, ['#38bdf8', '#e0f2fe']);
    drawSkyScorch(ctx, 120, 80, 60, 1 - u);
    drawSkyRing(ctx, 120, 80, 4 + 40 * u, '#38bdf8');
    drawSkyShockwave(ctx, 120, 80, 10 + 80 * u, 1 - u, '#facc15');
    assert.equal(drawn.depth, 0);
    if (u > 0 && u < 0.9) assert.ok(drawn.fills > 0 && drawn.strokes > 0);
  }
});

test('intake and impact streaks stay finite and leave the canvas as they found it', () => {
  for (let step = 0; step <= 20; step++) {
    const { ctx, drawn } = mockCtx();
    ctx.globalAlpha = 0.8;
    drawSkyIntake(ctx, 100, 100, 60, step * 0.07, ['#ef233c', '#38bdf8'], 9);
    drawSkyImpact(ctx, 100, 100, Math.PI, 40, 1 - step / 20, 7, '#ef233c', '#ff8fa3');
    drawSkyFireWave(ctx, 100, 100, 10 + step * 4, 1 - step / 20, '#ef233c');
    drawSkyVortex(ctx, 100, 100, 50, step);
    assert.equal(ctx.globalAlpha, 0.8);
    assert.equal(drawn.depth, 0);
    assert.ok(drawn.fills > 0);
  }
  const { ctx, drawn } = mockCtx();
  drawSkyImpact(ctx, 100, 100, 0, 40, 0, 7, '#ef233c', '#ff8fa3');
  assert.equal(drawn.fills, 0, 'a spent impact draws nothing');
});

test('Sky fragments each draw a body and a highlight', () => {
  const { ctx, drawn } = mockCtx();
  drawSkyCrystal(ctx, 8, '#38bdf8');
  assert.equal(drawn.fills, 2);
  drawSkyDebris(ctx, 8, 0.4, '#92400e', '#fde68a');
  assert.equal(drawn.fills, 4);
  drawSkySmoke(ctx, 8, '#ffffff');
  assert.ok(drawn.fills >= 5, 'smoke draws overlapping billows');
});

test('the warm-up covers every tone in small steps and is safe without a DOM', () => {
  const tone = { main: '#ef233c', light: '#ff8fa3', glow: '#ff4d6d' };
  const steps = skyWarmSteps([tone]);
  assert.ok(steps.length > 15);
  assert.ok(skyWarmSteps([tone, { main: '#0ea5e9', light: '#7dd3fc', glow: '#38bdf8' }]).length > steps.length);
  assert.doesNotThrow(() => steps.forEach((step) => step()));
  assert.doesNotThrow(() => warmSkyVfx([tone])());
});

test('warm-up skips unused sprite families and shares work across duplicate candy colours', () => {
  const tone = { main: '#ef233c', light: '#ff8fa3', glow: '#ff4d6d' };
  const count = (level: 'full' | 'reduced' | 'low' | 'off') => skyWarmSteps([tone], level).length;
  assert.equal(count('off'), 0);
  assert.ok(count('low') > 0);
  assert.ok(count('low') < count('reduced'));
  assert.ok(count('reduced') < count('full'));
  assert.equal(skyWarmSteps([tone, tone]).length, count('full'));
});

test('layers too faint to see are not drawn, and a blast on a fire wave leaves out its widest ripple', () => {
  const arcs: number[] = [];
  const c = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
    get: (t, k) => k in t ? t[k as string] : k === 'arc' ? (_x: number, _y: number, r: number) => arcs.push(r)
      : () => ({ addColorStop() {} }),
  }) as unknown as CanvasRenderingContext2D;
  drawSkyRing(c, 0, 0, 20, '#ff0000');
  assert.deepEqual(arcs, [20]);
  c.globalAlpha = 0.02;
  drawSkyRing(c, 0, 0, 20, '#ff0000');
  assert.equal(arcs.length, 1);

  const widest = (overWave: boolean) => {
    arcs.length = 0;
    c.globalAlpha = 1;
    drawSkyBlast(c, 0, 0, 100, 0.4, '#ff0000', '#ffffff', true, true, overWave);
    return Math.max(...arcs);
  };
  assert.ok(widest(true) < widest(false));
});

test('smoke stays finite at any age and shape, and leaves the canvas opacity as it found it', () => {
  for (const u of [-1, 0, 0.2, 0.5, 0.99, 1, 2]) {
    for (const shape of [-450.7, 0, 1, 2, 3, 4, 899.3]) {
      const { ctx, drawn } = mockCtx();
      ctx.globalAlpha = 0.6;
      drawSkySmoke(ctx, 20, '#e4dff0', u, shape);
      assert.equal(ctx.globalAlpha, 0.6);
      assert.equal(drawn.fills, 4, 'one body, two shoulders and a rising crown');
      assert.equal(drawn.depth, 0);
    }
  }
  assert.equal(smokeAlpha(1), 0);
  assert.equal(smokeAlpha(0), 0);
  assert.ok(smokeAlpha(0.75) > 0.4 && smokeAlpha(0.75) <= 0.95);
});

test('smoke lifts at the crown and spreads at the shoulders as it cools', () => {
  const sample = (age: number) => {
    const { ctx } = mockCtx();
    const lobes: { x: number; y: number; opacity: number }[] = [];
    ctx.arc = (x, y) => { lobes.push({ x, y, opacity: ctx.globalAlpha }); };
    drawSkySmoke(ctx, 20, '#e4dff0', age, 2);
    return lobes;
  };
  const young = sample(0.2);
  const old = sample(0.8);
  assert.ok(old[3].y < young[3].y);
  assert.ok(old[1].x < young[1].x && old[2].x > young[2].x);
  assert.ok(old[0].opacity < young[0].opacity);
});

test('parseColorRgb handles hex, shorthand hex, rgb(), rgba(), and falls back cleanly', () => {
  assert.deepEqual(parseColorRgb('#f08'), [255, 0, 136]);
  assert.deepEqual(parseColorRgb('#e4dff0'), [228, 223, 240]);
  assert.deepEqual(parseColorRgb('rgb(12, 34, 56)'), [12, 34, 56]);
  assert.deepEqual(parseColorRgb('rgba(255, 241, 224, 0.82)'), [255, 241, 224]);
  assert.deepEqual(parseColorRgb('not-a-color'), [255, 255, 255]);
});

test('smokeShadeRamp adapts shadow hue to warm dust, cool frost, and blast lilac', () => {
  const warm = smokeShadeRamp([255, 224, 150]);
  assert.ok(warm.shadow[0] > warm.shadow[2], 'warm dust shadows stay warm instead of turning purple');
  const frost = smokeShadeRamp([224, 242, 254]);
  assert.ok(frost.shadow[2] > frost.shadow[0], 'frost shadows stay glacial blue');
  const blast = smokeShadeRamp([228, 223, 240]);
  assert.ok(blast.shadow[2] > blast.shadow[1], 'blast smoke shadows keep velvet violet depth');
  assert.ok(blast.rim[0] >= blast.lit[0] && blast.rim[1] >= blast.lit[1] && blast.rim[2] >= blast.lit[2]);
  assert.ok(SMOKE_SHAPES >= 6, 'provides 6 distinct organic cloud silhouettes');
});

test('computeSmokeState pops in smoothly, widens as it rises, and clears cleanly', () => {
  const start = computeSmokeState(20, 0.9, 0, true, 120, 0.3, 1.2);
  const peak = computeSmokeState(20, 0.9, 0.25, true, 120, 0.3, 1.2);
  const end = computeSmokeState(20, 0.9, 1, true, 120, 0.3, 1.2);
  const dust = computeSmokeState(20, 0.9, 0.1, false, -80, 0.1, 2.0);

  assert.equal(start.opacity, 0, 'fades in smoothly instead of popping');
  assert.ok(peak.opacity > 0.4 && peak.opacity <= 0.5, 'holds volume capped at 0.5 opacity near peak curl');
  assert.equal(end.opacity, 0, 'dissolves fully by end of life');
  assert.ok(start.radius < peak.radius && peak.radius < end.radius, 'expands monotonically outward');
  assert.ok(end.scaleX > start.scaleX && end.scaleY < start.scaleY, 'flattens slightly wider as it rises');
  assert.ok(start.heat > peak.heat && end.heat === 0, 'blast under-glow cools away smoothly');
  assert.equal(dust.heat, 0, 'non-blast dust carries no fire under-glow');
});

test('blendHexColors mixes candy tints softly into smoke base and clamps bounds', () => {
  assert.equal(blendHexColors('#000000', '#ffffff', 0), '#000000');
  assert.equal(blendHexColors('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(blendHexColors('#e4dff0', '#ff8fa3', -0.5), '#e4dff0');
  const rose = blendHexColors('#e4dff0', '#ff6b8b', 0.22);
  const roseRgb = parseColorRgb(rose);
  const baseRgb = parseColorRgb('#e4dff0');
  assert.ok(roseRgb[0] > baseRgb[0], 'red blast subtly warms smoke tint');
  assert.ok(roseRgb[2] < baseRgb[2], 'blue channel softens relative to base lilac');
});

test('computeSmokeCurlStep stays finite, swirls opposing puffs, and adds upward buoyancy', () => {
  const early = computeSmokeCurlStep(1.2, 0.05, 1.0, 0.4, 80, -20, 0);
  const late = computeSmokeCurlStep(1.2, 0.85, 1.0, 0.4, 0, 0, 0);
  const opposite = computeSmokeCurlStep(0, 0.1, 1.0, 0, 120, 120, 1);
  const even = computeSmokeCurlStep(0, 0.1, 1.0, 0, 120, 120, 0);
  assert.ok(Number.isFinite(early.dx) && Number.isFinite(early.dy));
  assert.ok(late.dy < -10, 'mature smoke rises with thermal buoyancy');
  assert.notEqual(even.dx, opposite.dx, 'adjacent puffs curl in opposing directions');
});

test('emberFlicker, sparkHeatColor, inferBlastTone, tumbleScale, tumbleGlint, and drawSkyMote stay bounded and crisp', () => {
  assert.equal(emberFlicker(0.3, 2.5, true), 0.88, 'reduced motion keeps embers calm');
  for (let i = 0; i < 20; i++) {
    const f = emberFlicker(i * 0.17, i * 0.13, false);
    assert.ok(f >= 0.72 && f <= 1.0, `emberFlicker bounded: ${f}`);
  }
  assert.equal(emberFlicker(Number.NaN, 1, false), 0.88);

  assert.equal(inferBlastTone('#ef233c'), 'fire');
  assert.equal(inferBlastTone('#facc15'), 'fire');
  assert.equal(inferBlastTone('#38bdf8'), 'cyan');
  assert.equal(inferBlastTone('#22c55e'), 'cyan');
  assert.equal(inferBlastTone('#a855f7'), 'violet');

  assert.equal(sparkHeatColor('fire', 0.95, '#ff6600'), '#fff9dc');
  assert.equal(sparkHeatColor('fire', 0.5, '#ff6600'), '#ff6600');
  assert.equal(sparkHeatColor('fire', 0.5, '#ffffff'), '#ffaa33');
  assert.equal(sparkHeatColor('fire', 0.1, '#ff6600'), '#dc2626');
  assert.equal(sparkHeatColor('cyan', 0.1), '#1d4ed8');
  assert.equal(sparkHeatColor('violet', 0.9), '#fdf4ff');

  for (let i = 0; i < 40; i++) {
    const rot = i * 0.35;
    const s = tumbleScale(rot);
    const g = tumbleGlint(rot);
    assert.ok(s >= 0.22 && s <= 1.0, `tumbleScale bounded: ${s}`);
    assert.ok(g >= 0 && g <= 1.0, `tumbleGlint bounded: ${g}`);
  }
  assert.ok(tumbleScale(0) > 0.95, 'flat face stays wide');
  assert.ok(tumbleGlint((Math.PI / 2) / 1.35) > 0.95, 'edge-on angle catches bright glint');

  const { ctx, drawn } = mockCtx();
  drawSkyMote(ctx, 50, 50, 12, '#38bdf8', '#f0fdff');
  drawSkyImpact(ctx, 80, 80, -Math.PI / 2, 48, 0.72, 10, '#ff7018', '#ffd682', true);
  assert.ok(drawn.fills > 0);
  assert.equal(drawn.depth, 0);
});

test('vfx.ts explosion blast draws white middle ripple, dual fire wave, and luminous core burst cleanly', () => {
  const strokeStyles: string[] = [];
  const fills: number[] = [];
  const ctx = new Proxy({ globalAlpha: 0.9, strokeStyle: '', fillStyle: '' } as Record<string, unknown>, {
    get: (obj, key: string) => key in obj ? obj[key] : (...args: number[]) => {
      args.forEach((v) => { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${key} got ${v}`); });
      if (key === 'stroke') strokeStyles.push(String(obj.strokeStyle));
      if (key === 'fill') fills.push(1);
    },
    set: (obj, key: string, value) => {
      if (key === 'globalAlpha') assert.ok((value as number) >= 0 && (value as number) <= 1, `alpha ${value}`);
      obj[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;

  drawSkyBlast(ctx, 100, 100, 80, 0.35, '#ff7018', '#ffd682', true, true, false);
  assert.ok(strokeStyles.includes('#ffffff'), 'middle ripple uses crisp white ring from vfx.ts');
  assert.ok(fills.length >= 12, 'big blast draws speed lines, lens flare, and star flash');

  strokeStyles.length = 0;
  ctx.globalAlpha = 0.75;
  drawSkyFireWave(ctx, 100, 100, 90, 0.65, '#ff7018');
  assert.equal(ctx.globalAlpha, 0.75, 'drawSkyFireWave restores globalAlpha');
  assert.equal(strokeStyles.length, 2, 'dual counter-rotating flame wave renders both layers');

  fills.length = 0;
  strokeStyles.length = 0;
  drawSkyFireball(ctx, 100, 100, 40, 0.2, 0.72, '#38bdf8');
  assert.ok(strokeStyles.length >= 1 && fills.length >= 2, 'luminous core burst draws ring, mote, and star');
});

