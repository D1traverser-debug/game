import { clamp, normalize2D, distancePointToSegmentSq, pointInTriangle, SeededRandom, spawnIntervalAt } from "./sim-core.js";

const UPGRADE_POOL = [
  { id: "prism", name: "Forked Constellation", description: "A completed link refracts to one nearby unmarked enemy." },
  { id: "gravity", name: "Gravity Well", description: "A three-point constellation slows enemies caught inside its triangle." },
  { id: "long", name: "Long Memory", description: "Star anchors persist for 2 extra seconds." },
  { id: "heavy", name: "Heavy Thread", description: "Links deal 35% more damage, but their cooldown is longer." },
  { id: "quick", name: "Quick Sketch", description: "Star Pin fires 18% faster." },
  { id: "echo", name: "Afterimage", description: "A link repeats after 0.55 seconds at reduced strength." }
];

export class Simulation {
  constructor(seed = 0xA57A) {
    this.seed = seed;
    this.rng = new SeededRandom(seed);
    this.reset();
  }

  reset() {
    this.rng = new SeededRandom(this.seed);
    this.time = 0;
    this.running = false;
    this.paused = false;
    this.ended = false;
    this.won = false;
    this.kills = 0;
    this.nextUpgradeAt = [5, 13, 22];
    this.upgradeIndex = 0;
    this.pendingUpgrade = null;
    this.upgrades = new Set();
    this.player = {
      x: 0, z: 0, hp: 100, maxHp: 100,
      speed: 5.6, attackCooldown: 0, dashCooldown: 0, dashTimer: 0,
      dashX: 0, dashZ: 1, invuln: 0, hitFlash: 0,
      damageMultiplier: 1, fireRateMultiplier: 1, anchorBonus: 0,
      linkDamageMultiplier: 1, linkCooldown: 0, lastDamageSource: ""
    };
    this.enemies = [];
    this.projectiles = [];
    this.anchors = [];
    this.linkFx = null;
    this.echoes = [];
    this.spawnTimer = 1.5;
    this.nextId = 1;
    this.visualEvents = [];
    this.lastDamageNotice = 0;
  }

  start() {
    this.reset();
    this.running = true;
    this._spawnEnemy("wisp", -5.5, -2.2);
    this._spawnEnemy("wisp", 5.8, 1.5);
    this._spawnEnemy("sentry", -1.8, 6.2);
  }

  pause(value = true) {
    if (!this.ended && !this.pendingUpgrade) this.paused = value;
  }

  step(dt, input = {}) {
    if (!this.running || this.paused || this.ended || this.pendingUpgrade) return;
    dt = Math.min(dt, 1 / 30);
    this.time += dt;
    this._updatePlayer(dt, input);
    this.lastDamageNotice = Math.max(0, this.lastDamageNotice - dt);
    this._updateProjectiles(dt);
    this._updateEnemies(dt);
    this._updateAnchors(dt);
    this._updateEchoes(dt);
    this._updateVisualEvents(dt);
    this._updateSpawns(dt);
    this._checkUpgrade();
    if (this.time + 1e-9 >= 90 && !this.ended) {
      this.ended = true;
      this.won = true;
      this.running = false;
    }
  }

  _updatePlayer(dt, input) {
    const p = this.player;
    p.attackCooldown = Math.max(0, p.attackCooldown - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hitFlash = Math.max(0, p.hitFlash - dt);
    p.linkCooldown = Math.max(0, p.linkCooldown - dt);

    const move = normalize2D(input.moveX || 0, input.moveZ || 0);
    if (input.dashPressed && p.dashCooldown <= 0) {
      const aim = normalize2D((input.aimX ?? p.x) - p.x, (input.aimZ ?? p.z) - p.z);
      const dir = Math.hypot(move.x, move.z) > 0 ? move : aim;
      p.dashX = dir.x || 0;
      p.dashZ = dir.z;
      p.dashTimer = 0.17;
      p.dashCooldown = 1.05;
      p.invuln = 0.23;
      this.visualEvents.push({ type: "dash", x: p.x, z: p.z, life: 0.25, maxLife: 0.25 });
    }

    if (p.dashTimer > 0) {
      p.x += p.dashX * 15.5 * dt;
      p.z += p.dashZ * 15.5 * dt;
    } else {
      p.x += move.x * p.speed * dt;
      p.z += move.z * p.speed * dt;
    }
    const radius = Math.hypot(p.x, p.z);
    if (radius > 8.05) {
      p.x = p.x / radius * 8.05;
      p.z = p.z / radius * 8.05;
    }

    if (input.fire && p.attackCooldown <= 0) {
      const dir = normalize2D((input.aimX ?? p.x + 1) - p.x, (input.aimZ ?? p.z) - p.z);
      if (Math.hypot(dir.x, dir.z) > 0) {
        this.projectiles.push({
          id: this.nextId++, owner: "player",
          x: p.x + dir.x * 0.55, z: p.z + dir.z * 0.55,
          vx: dir.x * 17, vz: dir.z * 17,
          life: 1.25, damage: 12 * p.damageMultiplier, radius: 0.18
        });
        p.attackCooldown = 0.32 * p.fireRateMultiplier;
      }
    }

    if (input.linkPressed && p.linkCooldown <= 0 && this.anchors.length >= 2) {
      this._connectAnchors();
    }
  }

  _updateProjectiles(dt) {
    const remaining = [];
    for (const shot of this.projectiles) {
      shot.x += shot.vx * dt;
      shot.z += shot.vz * dt;
      shot.life -= dt;
      let consumed = false;
      if (shot.owner === "player") {
        for (const enemy of this.enemies) {
          if (enemy.hp <= 0) continue;
          const dx = enemy.x - shot.x;
          const dz = enemy.z - shot.z;
          const r = enemy.radius + shot.radius;
          if (dx * dx + dz * dz <= r * r) {
            this._damageEnemy(enemy, shot.damage, shot.x, shot.z);
            this._markEnemy(enemy);
            consumed = true;
            break;
          }
        }
      } else {
        const dx = this.player.x - shot.x;
        const dz = this.player.z - shot.z;
        if (dx * dx + dz * dz < 0.48 * 0.48) {
          this._damagePlayer(shot.damage, shot.source || "projectile");
          consumed = true;
        }
      }
      if (!consumed && shot.life > 0 && Math.hypot(shot.x, shot.z) < 12) remaining.push(shot);
    }
    this.projectiles = remaining;
  }

  _updateEnemies(dt) {
    const p = this.player;
    const alive = [];
    for (const enemy of this.enemies) {
      if (enemy.hp <= 0) continue;
      enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
      enemy.attackCooldown = Math.max(0, enemy.attackCooldown - dt);
      enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
      const dx = p.x - enemy.x;
      const dz = p.z - enemy.z;
      const distance = Math.max(0.001, Math.hypot(dx, dz));
      const dirX = dx / distance;
      const dirZ = dz / distance;
      const slow = enemy.slowTimer > 0 ? 0.58 : 1;
      const speedScale = 1 + Math.min(0.18, this.time / 500);

      if (enemy.type === "wisp") {
        if (enemy.mode === "windup") {
          enemy.windup -= dt;
          if (enemy.windup <= 0) {
            const attackDistance = Math.hypot(p.x - enemy.x, p.z - enemy.z);
            if (attackDistance < 1.05) this._damagePlayer(8, "wisp");
            enemy.mode = "move";
            enemy.attackCooldown = 0.95;
            enemy.x -= dirX * 0.55;
            enemy.z -= dirZ * 0.55;
          }
        } else {
          enemy.x += dirX * enemy.speed * speedScale * slow * dt;
          enemy.z += dirZ * enemy.speed * speedScale * slow * dt;
          if (distance < 1.35 && enemy.attackCooldown <= 0) {
            enemy.mode = "windup";
            enemy.windup = 0.34;
          }
        }
      } else if (enemy.type === "sentry") {
        if (enemy.mode === "aim") {
          enemy.aimTimer -= dt;
          if (enemy.aimTimer <= 0) {
            const aim = normalize2D(enemy.targetX - enemy.x, enemy.targetZ - enemy.z);
            this.projectiles.push({
              id: this.nextId++, owner: "enemy", source: "sentry",
              x: enemy.x, z: enemy.z,
              vx: aim.x * 7.8, vz: aim.z * 7.8,
              life: 2.4, damage: 10, radius: 0.2
            });
            enemy.mode = "move";
            enemy.attackCooldown = 2.45;
          }
        } else {
          if (enemy.attackCooldown <= 0 && distance < 9) {
            enemy.mode = "aim";
            enemy.aimTimer = 0.78;
            enemy.targetX = p.x;
            enemy.targetZ = p.z;
          }
          const desired = distance > 6.4 ? 1 : distance < 4.8 ? -1 : 0;
          enemy.x += dirX * enemy.speed * desired * slow * dt;
          enemy.z += dirZ * enemy.speed * desired * slow * dt;
        }
      } else if (enemy.type === "bell") {
        if (enemy.mode === "windup") {
          enemy.windup -= dt;
          if (enemy.windup <= 0) {
            if (distance < 2.55) this._damagePlayer(17, "bell slam");
            enemy.mode = "move";
            enemy.attackCooldown = 2.9;
            this.visualEvents.push({ type: "slam", x: enemy.x, z: enemy.z, life: 0.5, maxLife: 0.5 });
          }
        } else {
          if (distance < 2.75 && enemy.attackCooldown <= 0) {
            enemy.mode = "windup";
            enemy.windup = 0.92;
          } else {
            enemy.x += dirX * enemy.speed * slow * dt;
            enemy.z += dirZ * enemy.speed * slow * dt;
          }
        }
      }
      if (enemy.hp > 0) alive.push(enemy);
    }
    this.enemies = alive;
  }

  _updateAnchors(dt) {
    for (const anchor of this.anchors) {
      anchor.life -= dt;
      if (anchor.enemyId !== null) {
        const target = this.enemies.find(e => e.id === anchor.enemyId);
        if (target) {
          anchor.x = target.x;
          anchor.z = target.z;
        } else {
          anchor.enemyId = null;
          anchor.life = Math.min(anchor.life, 0.95);
        }
      }
    }
    this.anchors = this.anchors.filter(a => a.life > 0);
    if (this.linkFx) {
      this.linkFx.life -= dt;
      if (this.linkFx.life <= 0) this.linkFx = null;
    }
  }

  _updateEchoes(dt) {
    const pending = [];
    for (const echo of this.echoes) {
      echo.timer -= dt;
      if (echo.timer <= 0) {
        this._applyLinkDamage(echo.points, echo.damage, false);
        this.visualEvents.push({ type: "echo", points: echo.points, life: 0.45, maxLife: 0.45 });
      } else pending.push(echo);
    }
    this.echoes = pending;
  }

  _updateVisualEvents(dt) {
    for (const event of this.visualEvents) event.life -= dt;
    this.visualEvents = this.visualEvents.filter(e => e.life > 0);
  }

  _updateSpawns(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0 || this.enemies.length >= 26) return;
    this.spawnTimer = spawnIntervalAt(this.time) * this.rng.range(0.82, 1.18);
    const angle = this.rng.range(0, Math.PI * 2);
    const radius = this.rng.range(8.7, 9.3);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const roll = this.rng.next();
    let type = "wisp";
    if (this.time > 16 && roll > 0.70) type = "sentry";
    if (this.time > 38 && roll > 0.86) type = "bell";
    this._spawnEnemy(type, x, z);
  }

  _spawnEnemy(type, x, z) {
    const stats = {
      wisp: { hp: 25, speed: 2.45, radius: 0.43, damage: 8 },
      sentry: { hp: 38, speed: 1.25, radius: 0.52, damage: 10 },
      bell: { hp: 78, speed: 1.15, radius: 0.68, damage: 17 }
    }[type];
    this.enemies.push({
      id: this.nextId++, type, x, z,
      hp: stats.hp, maxHp: stats.hp, speed: stats.speed, radius: stats.radius,
      damage: stats.damage, attackCooldown: this.rng.range(0.2, 1.1),
      mode: "move", aimTimer: 0, targetX: 0, targetZ: 0,
      windup: 0, hitFlash: 0, slowTimer: 0
    });
  }

  _damageEnemy(enemy, amount, x, z) {
    if (enemy.hp <= 0) return false;
    enemy.hp -= amount;
    enemy.hitFlash = 0.12;
    const away = normalize2D(enemy.x - this.player.x, enemy.z - this.player.z);
    enemy.x += away.x * 0.12;
    enemy.z += away.z * 0.12;
    this.visualEvents.push({ type: "hit", x, z, life: 0.2, maxLife: 0.2 });
    if (enemy.hp <= 0) {
      enemy.hp = 0;
      this.kills++;
      this.visualEvents.push({ type: "burst", x: enemy.x, z: enemy.z, life: 0.42, maxLife: 0.42 });
      return true;
    }
    return false;
  }

  _damagePlayer(amount, source) {
    const p = this.player;
    if (p.invuln > 0 || this.ended) return;
    p.hp = Math.max(0, p.hp - amount);
    p.invuln = 0.62;
    p.hitFlash = 0.25;
    p.lastDamageSource = source;
    this.lastDamageNotice = 1.1;
    const away = normalize2D(p.x - this._nearestThreatX(), p.z - this._nearestThreatZ());
    p.x = clamp(p.x + away.x * 0.28, -8.05, 8.05);
    p.z = clamp(p.z + away.z * 0.28, -8.05, 8.05);
    this.visualEvents.push({ type: "player-hit", x: p.x, z: p.z, life: 0.28, maxLife: 0.28 });
    if (p.hp <= 0) {
      this.ended = true;
      this.won = false;
      this.running = false;
    }
  }

  _nearestThreatX() {
    if (!this.enemies.length) return this.player.x - 1;
    return this.enemies.reduce((best, e) => Math.hypot(e.x - this.player.x, e.z - this.player.z) < Math.hypot(best.x - this.player.x, best.z - this.player.z) ? e : best, this.enemies[0]).x;
  }

  _nearestThreatZ() {
    if (!this.enemies.length) return this.player.z;
    return this.enemies.reduce((best, e) => Math.hypot(e.x - this.player.x, e.z - this.player.z) < Math.hypot(best.x - this.player.x, best.z - this.player.z) ? e : best, this.enemies[0]).z;
  }

  _markEnemy(enemy) {
    const existing = this.anchors.find(a => a.enemyId === enemy.id);
    if (existing) {
      existing.life = 4 + this.player.anchorBonus;
      return;
    }
    if (this.anchors.length >= 3) this.anchors.shift();
    this.anchors.push({
      id: this.nextId++, enemyId: enemy.id,
      x: enemy.x, z: enemy.z, life: 4 + this.player.anchorBonus
    });
  }

  _connectAnchors() {
    const points = this.anchors.map(a => ({ x: a.x, z: a.z }));
    const baseDamage = 20 * this.player.linkDamageMultiplier;
    this._applyLinkDamage(points, baseDamage, true);
    if (this.upgrades.has("echo")) {
      this.echoes.push({ points: points.map(p => ({ ...p })), timer: 0.55, damage: baseDamage * 0.55 });
    }
    this.linkFx = { points: points.map(p => ({ ...p })), life: 0.58, maxLife: 0.58 };
    this.player.linkCooldown = 2.15 + (this.upgrades.has("heavy") ? 0.45 : 0);
    this.anchors = [];
    this.visualEvents.push({ type: "link", points, life: 0.58, maxLife: 0.58 });
  }

  _applyLinkDamage(points, damage, allowPrism) {
    const segments = [];
    for (let i = 0; i < points.length - 1; i++) segments.push([points[i], points[i + 1]]);
    if (points.length === 3) segments.push([points[2], points[0]]);
    const hit = new Set();

    for (const enemy of this.enemies) {
      if (enemy.hp <= 0) continue;
      const nearLine = segments.some(([a, b]) =>
        distancePointToSegmentSq(enemy.x, enemy.z, a.x, a.z, b.x, b.z) < (enemy.radius + 0.38) ** 2
      );
      const inside = points.length === 3 && pointInTriangle(enemy.x, enemy.z, points[0], points[1], points[2]);
      if (nearLine || inside) {
        this._damageEnemy(enemy, damage * (inside && !nearLine ? 0.62 : 1), enemy.x, enemy.z);
        hit.add(enemy.id);
        if (inside && this.upgrades.has("gravity")) enemy.slowTimer = 1.8;
      }
    }

    if (allowPrism && this.upgrades.has("prism") && points.length >= 2) {
      const tip = points[points.length - 1];
      let candidate = null;
      let best = 2.8 * 2.8;
      for (const enemy of this.enemies) {
        if (enemy.hp <= 0 || hit.has(enemy.id)) continue;
        const dx = enemy.x - tip.x;
        const dz = enemy.z - tip.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < best) { best = d2; candidate = enemy; }
      }
      if (candidate) this._damageEnemy(candidate, damage * 0.7, candidate.x, candidate.z);
    }
  }

  _checkUpgrade() {
    if (this.upgradeIndex >= this.nextUpgradeAt.length) return;
    if (this.kills < this.nextUpgradeAt[this.upgradeIndex]) return;
    const available = UPGRADE_POOL.filter(u => !this.upgrades.has(u.id));
    if (!available.length) return;
    const choices = [];
    while (choices.length < Math.min(3, available.length)) {
      const choice = this.rng.pick(available);
      if (!choices.some(c => c.id === choice.id)) choices.push(choice);
    }
    this.pendingUpgrade = choices;
    this.paused = true;
    this.upgradeIndex++;
  }

  chooseUpgrade(id) {
    if (!this.pendingUpgrade) return false;
    const choice = this.pendingUpgrade.find(u => u.id === id);
    if (!choice) return false;
    this.upgrades.add(id);
    if (id === "long") this.player.anchorBonus += 2;
    if (id === "heavy") this.player.linkDamageMultiplier *= 1.35;
    if (id === "quick") this.player.fireRateMultiplier *= 0.82;
    this.pendingUpgrade = null;
    this.paused = false;
    return true;
  }
}