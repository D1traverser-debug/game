import test from "node:test";
import assert from "node:assert/strict";
import { clamp, normalize2D, distancePointToSegmentSq, pointInTriangle, SeededRandom, spawnIntervalAt, formatTime } from "../prototype/src/sim-core.js";

test("clamp bounds values", () => {
  assert.equal(clamp(5, 0, 3), 3);
  assert.equal(clamp(-2, 0, 3), 0);
  assert.equal(clamp(2, 0, 3), 2);
});

test("normalize2D returns a unit vector and handles zero", () => {
  const v = normalize2D(3, 4);
  assert.ok(Math.abs(Math.hypot(v.x, v.z) - 1) < 1e-10);
  assert.deepEqual(normalize2D(0, 0), { x: 0, z: 0 });
});

test("point-to-segment distance handles interior, endpoint and degenerate segments", () => {
  assert.equal(distancePointToSegmentSq(1, 1, 0, 0, 2, 0), 1);
  assert.equal(distancePointToSegmentSq(3, 0, 0, 0, 2, 0), 1);
  assert.equal(distancePointToSegmentSq(2, 0, 1, 1, 1, 1), 2);
});

test("pointInTriangle includes interior and boundary but rejects exterior", () => {
  const a = { x: 0, z: 0 }, b = { x: 4, z: 0 }, c = { x: 0, z: 4 };
  assert.equal(pointInTriangle(1, 1, a, b, c), true);
  assert.equal(pointInTriangle(0, 0, a, b, c), true);
  assert.equal(pointInTriangle(4, 4, a, b, c), false);
});

test("seeded random is reproducible", () => {
  const a = new SeededRandom(12345);
  const b = new SeededRandom(12345);
  assert.deepEqual(Array.from({ length: 8 }, () => a.next()), Array.from({ length: 8 }, () => b.next()));
});

test("spawn pressure increases but has a lower bound", () => {
  assert.ok(spawnIntervalAt(60) < spawnIntervalAt(0));
  assert.ok(Math.abs(spawnIntervalAt(1000) - 1.2) < 1e-9);
});

test("time formatting is stable", () => {
  assert.equal(formatTime(0), "00:00");
  assert.equal(formatTime(65.9), "01:05");
});
test("degenerate triangle never contains arbitrary points", () => {
  const a = { x: 0, z: 0 }, b = { x: 1, z: 1 }, c = { x: 2, z: 2 };
  assert.equal(pointInTriangle(50, -20, a, b, c), false);
});
