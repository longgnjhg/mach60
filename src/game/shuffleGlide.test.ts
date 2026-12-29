import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeShuffleGlide, planShuffleGlides, SHUFFLE_GLIDE_SECONDS } from './animation';
import { createBoard, findMatches, findValidMoves, shuffleBoard } from './engine';
import { getLevelById } from './levels';

test('every shuffled candy sets off from a cell of its own that held its color', () => {
  const colors = ['red', 'red', 'blue', 'green', 'blue', 'red'];
  const cells = colors.map((color, col) => ({ row: 0, col, color }));
  const after = cells.map((cell, i) => ({ ...cell, color: colors[(i + 2) % colors.length] }));
  const plan = planShuffleGlides(cells, after);
  plan.forEach((from, i) => assert.equal(colors[from!.col], after[i].color));
  assert.equal(new Set(plan.map((from) => from!.col)).size, colors.length);
});

test('a color the board did not have enough of has nowhere to come from', () => {
  const before = [{ row: 0, col: 0, color: 'red' }, { row: 0, col: 1, color: 'blue' }];
  const plan = planShuffleGlides(before, before.map((cell) => ({ ...cell, color: 'red' })));
  assert.deepEqual(plan, [{ row: 0, col: 0 }, null]);
});

test('a shuffle keeps unchanged colors in place and untangles crossing trips', () => {
  const red = (row: number, col: number) => ({ row, col, color: 'red' });
  const before = [red(0, 6), red(1, 0), red(2, 2)];
  const after = [red(0, 1), red(1, 5), red(2, 2)];
  assert.deepEqual(planShuffleGlides(before, after), [
    { row: 1, col: 0 }, { row: 0, col: 6 }, { row: 2, col: 2 },
  ]);
  assert.deepEqual(planShuffleGlides([red(2, 2)], after), [null, null, { row: 2, col: 2 }]);
});

test('opposing glides separate at mid-flight without pushing edge pieces off screen', () => {
  const board = { rows: 9, cols: 7 };
  const mid = SHUFFLE_GLIDE_SECONDS / 2;
  const left = { x: 1, y: 3 }, right = { x: 2, y: 3 };
  const forward = computeShuffleGlide(mid, left, right, board);
  const backward = computeShuffleGlide(mid, right, left, board);
  assert.ok(forward.y - backward.y >= 0.7);
  assert.equal(computeShuffleGlide(mid, left, left, board).scale, 1);
  for (const x of [0, 6]) {
    for (const y of [0, 8]) {
      const a = { x, y };
      const b = { x, y: 8 - y };
      const c = { x: 6 - x, y };
      const vertical = computeShuffleGlide(mid, a, b, board);
      const horizontal = computeShuffleGlide(mid, a, c, board);
      assert.ok(vertical.x >= -0.16 && vertical.x <= board.cols - 1 + 0.16);
      assert.ok(horizontal.y >= -0.16 && horizontal.y <= board.rows - 1 + 0.16);
    }
  }
});

test('a shuffled candy starts and ends exactly in its cells without a jump on the way', () => {
  const from = { x: 0, y: 0 };
  const to = { x: 8, y: 8 };
  assert.deepEqual(computeShuffleGlide(-0.1, from, to), { ...from, scale: 1, done: false });
  const end = computeShuffleGlide(SHUFFLE_GLIDE_SECONDS, from, to);
  assert.ok(end.done && Math.hypot(end.x - 8, end.y - 8) < 1e-9 && Math.abs(end.scale - 1) < 1e-9);
  let last = computeShuffleGlide(0, from, to);
  for (let t = 0; t < SHUFFLE_GLIDE_SECONDS; t += 0.8 / 60) {
    const now = computeShuffleGlide(t, from, to);
    // The longest way there is, at the game's 60 frames a second.
    assert.ok(Math.hypot(now.x - last.x, now.y - last.y) < 0.9);
    last = now;
  }
});

test('a shuffle keeps the colors on the board and leaves no match and at least one move', () => {
  for (let id = 1; id <= 60; id++) {
    let seed = id;
    const rng = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const grid = createBoard(getLevelById(id), rng);
    const colors = () => grid.flat().flatMap((cell) => cell.candy?.color ?? []).sort();
    const before = colors();
    for (let round = 0; round < 3; round++) {
      assert.ok(shuffleBoard(grid, rng));
      assert.deepEqual(colors(), before, `level ${id}`);
      assert.equal(findMatches(grid).length, 0, `level ${id}`);
      assert.ok(findValidMoves(grid).length > 0, `level ${id}`);
    }
  }
});
