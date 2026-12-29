import { drawSkyGlow, drawSkyRing, drawSkyShockwave, drawSkyStar, drawSkyTrail } from './skyVfx';
import type { GridPos } from './types';

// Positions are measured in cells. The constant acceleration is the same
// for both halves, but their release velocities and spins are mirrored.
export function splitLockPose(side: -1 | 1, u: number) {
  return {
    x: side * 0.75 * u,
    y: -1.48 * u + 2.1 * u * u,
    rotation: side * u * 1.8,
    alpha: Math.min(1, (1 - u) * 2),
  };
}

export function sodaFlight(from: GridPos, to: GridPos, u: number) {
  const dx = to.col - from.col;
  const dy = to.row - from.row;
  const lift = dx ? 1.24 : 0.48;
  const bend = dx ? 0 : 0.72 * dy;
  return {
    x: from.col + 0.5 + dx * u + bend * u * (1 - u),
    y: from.row + 0.5 + dy * u - lift * u * (1 - u),
    angle: Math.atan2(dy - lift * (1 - 2 * u), dx + bend * (1 - 2 * u)),
  };
}

export function drawSodaJet(
  ctx: CanvasRenderingContext2D, from: GridPos, to: GridPos,
  size: number, progress: number, preview = false, simplified = false,
) {
  const t = preview ? progress : Math.min(1, progress * 1.55);
  ctx.save();
  ctx.scale(size, size);
  const start = sodaFlight(from, to, 0);
  const middle = sodaFlight(from, to, t / 2);
  const end = sodaFlight(from, to, t);
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.quadraticCurveTo(2 * middle.x - (start.x + end.x) / 2,
    2 * middle.y - (start.y + end.y) / 2, end.x, end.y);
  ctx.lineCap = 'round';
  ctx.globalAlpha *= preview ? 0.8 : Math.min(1, 3 * (1 - progress));
  ctx.strokeStyle = '#065172';
  ctx.lineWidth = preview ? 0.08 : 0.13;
  ctx.stroke();
  ctx.strokeStyle = '#6ffffb';
  ctx.lineWidth *= 0.55;
  ctx.stroke();
  ctx.restore();
  if (preview) return;
  for (let i = 0; i < 4; i++) {
    const phase = progress * 1.55 - i * 0.13;
    if (phase <= 0 || phase >= 1) continue;
    const p = sodaFlight(from, to, phase);
    ctx.save();
    ctx.translate(p.x * size, p.y * size);
    ctx.rotate(p.angle);
    drawSkyTrail(ctx, 0, 0, 0, size * (0.44 - 0.06 * i), size * (0.15 - 0.024 * i), i % 2 ? '#a5f3fc' : '#0accff');
    ctx.restore();
  }
  if (t === 1) {
    const u = (progress - 1 / 1.55) / (1 - 1 / 1.55);
    ctx.save();
    ctx.translate(end.x * size, end.y * size);
    ctx.globalAlpha *= 1 - u;
    const radius = size * (0.13 + u * 0.54);
    if (simplified) drawSkyRing(ctx, 0, 0, radius, '#67e8f9');
    else drawSkyShockwave(ctx, 0, 0, radius, 1 - u, '#67e8f9');
    drawSkyStar(ctx, 0, 0, size * 0.42 * (1 - u), u * 0.6, '#a5f3fc');
    ctx.restore();
  }
}

// A quarter starts at its own centre of mass. All four share gravity, while
// the lower pieces leave at a shallower angle and tumble more quickly.
export function shellFragmentPose(index: number, u: number) {
  const right = index === 0 || index === 3;
  const lower = index < 2;
  const side = right ? 1 : -1;
  const lift = lower ? 0.18 : 1.38;
  return {
    x: side * (0.25 + (lower ? 0.83 : 0.65) * u),
    y: (lower ? 0.25 : -0.25) - lift * u + 1.45 * u * u,
    rotation: side * (lower ? -2.3 : 1.8) * u,
    scale: 1 - 0.86 * u,
    alpha: Math.min(1, Math.max(0, (0.9 - u) * 2.35)),
  };
}

/** A glint follows the outer corner of each tumbling quarter until a chip breaks off. */
export function shellChipPose(index: number, pose: ReturnType<typeof shellFragmentPose>) {
  const a = index * Math.PI / 2 + pose.rotation + Math.PI / 4;
  return {
    x: pose.x + 0.26 * pose.scale * Math.cos(a),
    y: pose.y + 0.26 * pose.scale * Math.sin(a),
  };
}

export function shellRelease(index: number) {
  return 0.31 + index * 0.065;
}

function traceCut(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(0.5, 0.035);
  ctx.lineTo(0.24, -0.045);
  ctx.lineTo(0.16, 0.03);
  ctx.lineTo(0, 0);
  ctx.lineTo(-0.03, 0.16);
  ctx.lineTo(0.045, 0.24);
  ctx.lineTo(-0.035, 0.5);
}

// Cut the cached artwork along four matching zigzags. Turning only the clip
// keeps the stripes, bevels and highlights aligned on the first frame.
export function drawBrokenShell(
  ctx: CanvasRenderingContext2D, sprite: CanvasImageSource, size: number, u: number, edge: string, full = true,
) {
  if (u >= 0.9) return;
  for (let i = 0; i < 4; i++) {
    const pose = shellFragmentPose(i, u);
    const turn = i * Math.PI / 2;
    ctx.save();
    ctx.scale(size, size);
    ctx.translate(pose.x, pose.y);
    ctx.rotate(turn + pose.rotation);
    ctx.scale(pose.scale, pose.scale);
    ctx.translate(-0.25, -0.25);
    ctx.globalAlpha *= pose.alpha;

    traceCut(ctx);
    ctx.lineTo(0.5, 0.5);
    ctx.closePath();
    ctx.clip();
    ctx.save();
    ctx.rotate(-turn);
    ctx.drawImage(sprite, -0.5, -0.5, 1, 1);
    ctx.restore();
    traceCut(ctx);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 0.038;
    ctx.stroke();
    ctx.restore();
    if (full || i % 2 === 0) {
      const flash = 1 - Math.abs(u - shellRelease(i)) / 0.22;
      if (flash > 0) {
        const chip = shellChipPose(i, pose);
        drawSkyStar(ctx, size * chip.x, size * chip.y, size * 0.32 * flash, pose.rotation, edge);
      }
    }
  }
}

// Stretch the gum skin until it tears. Each arc recoils into a glossy bead.
export function drawGumSnap(ctx: CanvasRenderingContext2D, size: number, u: number, seed: number) {
  if (u >= 0.72) return;
  ctx.save();
  ctx.scale(size, size);
  ctx.translate(0, u * (0.5 * u - 0.29));
  ctx.lineCap = 'round';
  ctx.globalAlpha *= Math.min(1, (0.72 - u) * 3.4);
  const radius = 0.4 + u * (0.97 - 0.59 * u);
  for (let i = 0; i < 5; i++) {
    const recoil = Math.min(1, Math.max(0, (u - 0.11 - (i % 3) * 0.05) * 4.4));
    const span = Math.PI / 5 * (1 - recoil * recoil * 0.98);
    const width = 0.07 + 0.055 * recoil;
    ctx.save();
    ctx.rotate(seed + i * Math.PI * 0.4);
    ctx.beginPath();
    ctx.arc(0, 0, radius, -span, span);
    ctx.lineWidth = width + 0.035;
    ctx.strokeStyle = '#ae185d';
    ctx.stroke();
    ctx.lineWidth = width;
    ctx.strokeStyle = '#ff69ac';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius + 0.019, -span * 0.86, span * 0.5);
    ctx.lineWidth = 0.027;
    ctx.strokeStyle = '#fff4fa';
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** A soft filling squeezes out at the sides. Velocities are in cells per unit of impact progress. */
export function creamJetPose(side: number, u: number) {
  const lift = side < 0 ? 1.58 : 1.18;
  return {
    x: side * (0.32 + 1.16 * u),
    y: 0.08 - lift * u + 1.2 * u * u,
    vx: side * 1.16, vy: -lift + 2.4 * u,
  };
}

export const CREAM_RELEASE = 0.38;

/** Stretch two filaments out from the compressed layer, pinching to a drop at release. */
export function drawCreamJets(ctx: CanvasRenderingContext2D, size: number, u: number, color: string) {
  if (u >= CREAM_RELEASE) return;
  const t = u / CREAM_RELEASE;
  ctx.save();
  ctx.scale(size, size);
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const tip = creamJetPose(side, u);
    const tail = creamJetPose(side, u * t * t * t);
    const width = 0.17 * (1 - t * t);
    ctx.beginPath();
    ctx.moveTo(tail.x, tail.y);
    ctx.quadraticCurveTo((tail.x + tip.x) / 2, tip.y + 0.18 * (1 - t), tip.x, tip.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.lineWidth = width * 0.48;
    ctx.strokeStyle = '#fff9ef';
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 0.095, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(tip.x - 0.025, tip.y - 0.035, 0.036, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export const JAM_SPOKES = 9;

/** The jet and its detached droplet share the same position and tangent at separation. */
export function jamJetPose(seed: number, index: number, u: number) {
  const angle = seed + (index * Math.PI * 2) / JAM_SPOKES + 0.19 * Math.cos(index * 2.7);
  const speed = 1 + 0.24 * Math.cos(3 * angle);
  const t = u * speed;
  const reach = 0.24 + t * (1.16 - t * 0.59);
  const radialSpeed = speed * (1.16 - 1.18 * t);
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  return {
    x: dx * reach, y: dy * reach + u * (0.88 * u - 0.58),
    vx: dx * radialSpeed, vy: dy * radialSpeed + 1.76 * u - 0.58,
    angle,
  };
}

export function jamRelease(index: number) {
  return 0.22 + (index % 3) * 0.07;
}

export function drawJamSplash(ctx: CanvasRenderingContext2D, size: number, u: number, seed: number, full = true) {
  if (u >= 0.54) return;
  ctx.save();
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha *= (1 - u / 0.54) ** 2;
  drawSkyGlow(ctx, 0, 0, size * (0.4 + u * 0.5), '#ff4d7d');
  for (let i = 0; i < JAM_SPOKES; i += full ? 1 : 2) {
    const release = jamRelease(i);
    const left = Math.min(1, (release + 0.14 - u) / 0.14);
    if (left <= 0) continue;
    const p = jamJetPose(seed, i, Math.min(u, release));
    const x = size * p.x;
    const y = size * p.y;
    ctx.globalAlpha = alpha * left;
    drawSkyTrail(ctx, x, y, p.angle, size * (0.2 + u * 0.7) * left, size * 0.095 * left,
      i % 2 ? '#e70b50' : '#b10740');
    if (u >= release) continue;
    ctx.fillStyle = i % 2 ? '#fb4178' : '#d20a4e';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.086, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe5ef';
    ctx.beginPath();
    ctx.arc(x - size * 0.02, y - size * 0.033, size * 0.032, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
