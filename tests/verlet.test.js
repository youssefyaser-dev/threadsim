import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPoint, addStick, step, rope, cloth, nearestPoint, cut, totalStretch } from '../src/verlet.js';

const run = (w, n) => { for (let i = 0; i < n; i++) step(w); };

test('a free point falls under gravity', () => {
  const w = createWorld({ height: 10000 });
  const p = addPoint(w, 100, 0);
  run(w, 60);
  assert.ok(w.points[p].y > 300);
  assert.equal(w.points[p].x, 100);
});

test('pinned points never move', () => {
  const w = createWorld();
  const p = addPoint(w, 50, 50, true);
  run(w, 100);
  assert.deepEqual([w.points[p].x, w.points[p].y], [50, 50]);
});

test('the floor stops a point', () => {
  const w = createWorld({ height: 200 });
  const p = addPoint(w, 10, 0);
  run(w, 300);
  assert.equal(w.points[p].y, 200);
});

test('walls clamp x', () => {
  const w = createWorld({ gravity: 0, width: 100 });
  const p = addPoint(w, 99, 50); w.points[p].px = 80;
  run(w, 5);
  assert.ok(w.points[p].x <= 100);
});

test('a stick keeps its rest length', () => {
  const w = createWorld({ iterations: 20 });
  const a = addPoint(w, 100, 100, true), b = addPoint(w, 100, 100);
  addStick(w, a, b, 50);
  run(w, 200);
  const d = Math.hypot(w.points[a].x - w.points[b].x, w.points[a].y - w.points[b].y);
  assert.ok(Math.abs(d - 50) < 1, `length ${d}`);
});

test('a rope falls from horizontal and hangs below its pin at full length', () => {
  const w = createWorld({ iterations: 30, height: 10000 });
  const ids = rope(w, 200, 0, 400, 0, 10);
  w.sticks.forEach((s) => { s.length = 20; });
  run(w, 600);
  const last = w.points[ids[10]];
  assert.ok(last.y > 150, `y ${last.y}`);
  assert.ok(Math.abs(Math.hypot(last.x - 200, last.y) - 200) < 5);
});

test('cloth builds the expected counts', () => {
  const w = createWorld();
  cloth(w, 0, 0, 5, 4, 10, 2);
  assert.equal(w.points.length, 20);
  assert.equal(w.sticks.length, 4 * 4 + 5 * 3);
  assert.equal(w.points.filter((p) => p.pinned).length, 3);
});

test('hanging cloth settles with little stretch', () => {
  const w = createWorld({ iterations: 12 });
  cloth(w, 100, 20, 8, 6, 20, 1);
  run(w, 300);
  assert.ok(totalStretch(w) < 0.05, `stretch ${totalStretch(w)}`);
});

test('nearestPoint picks the closest within range', () => {
  const w = createWorld();
  addPoint(w, 0, 0); addPoint(w, 100, 100);
  assert.equal(nearestPoint(w, 95, 98), 1);
  assert.equal(nearestPoint(w, 500, 500), -1);
});

test('cut breaks only the crossed sticks', () => {
  const w = createWorld();
  const a = addPoint(w, 0, 0), b = addPoint(w, 10, 0), c = addPoint(w, 0, 20), d = addPoint(w, 10, 20);
  addStick(w, a, b); addStick(w, c, d);
  assert.equal(cut(w, 5, -5, 5, 5), 1);
  assert.deepEqual(w.sticks.map((s) => s.broken), [true, false]);
  assert.equal(cut(w, 5, -5, 5, 5), 0);
});

test('broken sticks stop pulling', () => {
  const w = createWorld({ gravity: 0 });
  const a = addPoint(w, 0, 0, true), b = addPoint(w, 100, 0);
  addStick(w, a, b, 10);
  w.sticks[0].broken = true;
  run(w, 10);
  assert.equal(w.points[b].x, 100);
});
