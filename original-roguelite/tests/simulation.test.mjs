import test from "node:test";
import assert from "node:assert/strict";
import { Simulation } from "../prototype/src/simulation.js";

test("run starts with a deterministic opening encounter", () => {
  const a = new Simulation(99);
  const b = new Simulation(99);
  a.start(); b.start();
  assert.equal(a.enemies.length, 3);
  assert.deepEqual(a.enemies.map(e => [e.type, e.x, e.z]), b.enemies.map(e => [e.type, e.x, e.z]));
});

test("player movement is bounded by the arena", () => {
  const sim = new Simulation();
  sim.start();
  for (let i = 0; i < 600; i++) sim.step(1 / 60, { moveX: 1, moveZ: 1, aimX: 8, aimZ: 8 });
  assert.ok(Math.hypot(sim.player.x, sim.player.z) <= 8.051);
});

test("star pins mark targets and anchor cap is three", () => {
  const sim = new Simulation();
  sim.start();
  sim.enemies = [
    { id: 100, type: "wisp", x: 0, z: 2, hp: 50, maxHp: 50, radius: 0.4, speed: 0, attackCooldown: 10, hitFlash: 0, slowTimer: 0, mode: "move" },
    { id: 101, type: "wisp", x: 2, z: 2, hp: 50, maxHp: 50, radius: 0.4, speed: 0, attackCooldown: 10, hitFlash: 0, slowTimer: 0, mode: "move" },
    { id: 102, type: "wisp", x: 4, z: 2, hp: 50, maxHp: 50, radius: 0.4, speed: 0, attackCooldown: 10, hitFlash: 0, slowTimer: 0, mode: "move" },
    { id: 103, type: "wisp", x: 6, z: 2, hp: 50, maxHp: 50, radius: 0.4, speed: 0, attackCooldown: 10, hitFlash: 0, slowTimer: 0, mode: "move" }
  ];
  sim._markEnemy(sim.enemies[0]);
  sim._markEnemy(sim.enemies[1]);
  sim._markEnemy(sim.enemies[2]);
  sim._markEnemy(sim.enemies[3]);
  assert.equal(sim.anchors.length, 3);
  assert.equal(sim.anchors.some(a => a.enemyId === 100), false);
});

test("two anchors can connect and are consumed", () => {
  const sim = new Simulation();
  sim.start();
  sim.enemies = [
    { id: 100, type: "wisp", x: 0, z: 1, hp: 50, maxHp: 50, radius: 0.4, speed: 0, attackCooldown: 10, hitFlash: 0, slowTimer: 0, mode: "move" }
  ];
  sim._markEnemy(sim.enemies[0]);
  sim._markEnemy({ id: 101, x: 2, z: 1 });
  sim._connectAnchors();
  assert.equal(sim.anchors.length, 0);
  assert.ok(sim.linkFx);
  assert.ok(sim.player.linkCooldown > 0);
});

test("upgrade modifies behaviour and cannot be selected twice", () => {
  const sim = new Simulation();
  sim.start();
  sim.pendingUpgrade = [
    { id: "quick", name: "Quick Sketch", description: "Faster fire" },
    { id: "gravity", name: "Gravity Well", description: "Slow inside triangle" }
  ];
  const before = sim.player.fireRateMultiplier;
  assert.equal(sim.chooseUpgrade("quick"), true);
  assert.ok(sim.player.fireRateMultiplier < before);
  assert.equal(sim.chooseUpgrade("quick"), false);
});

test("run ends after the trial duration", () => {
  const sim = new Simulation();
  sim.start();
  sim.enemies = [];
  sim.spawnTimer = 1000;
  for (let i = 0; i < 5400; i++) sim.step(1 / 60, {});
  assert.equal(sim.ended, true);
  assert.equal(sim.won, true);
});