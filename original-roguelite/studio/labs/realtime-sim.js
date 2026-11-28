import { Simulation } from "../../prototype/src/simulation.js";
import { SeededRandom } from "../../prototype/src/sim-core.js";

// Controlled authoring experiment. Real simulation rules, no production changes.
export const LAB_SEED = 0xAC7A;
export const LAB_SECONDS = 30;
export const LAB_VARIANTS = Object.freeze(["direct16", "current", "commitment"]);
export const LAB_LAYOUTS = Object.freeze(["cluster", "sparse", "mixed"]);

export function encounterPlan(seed, layout) {
  if (!LAB_LAYOUTS.includes(layout)) throw Error("unknown layout");
  const rng = new SeededRandom(seed ^ 0x6c8e9cf5), plan = [];
  for (let time = 1.1; time < LAB_SECONDS - 1; time += 2.4) {
    const a = rng.range(0, Math.PI * 2);
    const n = layout === "cluster" ? 3 : layout === "mixed" ? 2 : 1;
    const type = time > 16 && rng.next() > .8 ? "bell" :
      time > 9 && rng.next() > .7 ? "sentry" : "wisp";
    for (let i = 0; i < n; i++) {
      const angle = a + (layout === "cluster" ? (i-1)*.14 :
        layout === "mixed" ? i*Math.PI : 0);
      plan.push({time,type,x:Math.cos(angle)*8.8,z:Math.sin(angle)*8.8});
    }
  }
  return plan;
}

export class RealtimeTrial extends Simulation {
  constructor(seed = LAB_SEED, variant = "current", layout = "cluster") {
    if (!LAB_VARIANTS.includes(variant)) throw Error("unknown variant");
    super(seed);
    this.variant = variant; this.layout = layout;
    this.plan = encounterPlan(seed,layout);
    this._resetLab();
  }
  _resetLab() {
    this.cursor = 0; this.spawnTrace = [];
    this.metrics = {shots:0,links:0,linkDamage:0,unmarkedLinkHits:0,linkWhiffs:0};
    this._linking = false; this._linkHits = 0; this._linkTargets = new Set();
  }
  start() {
    super.start();
    this.enemies = []; this.projectiles = []; this.anchors = [];
    this._resetLab();
  }
  _updateSpawns() {
    while (this.cursor < this.plan.length && this.time+1e-9>=this.plan[this.cursor].time) {
      const e=this.plan[this.cursor++];
      this._spawnEnemy(e.type,e.x,e.z);
      this.spawnTrace.push({...e});
    }
  }
  _checkUpgrade() { /* no upgrades in matched 30s comparison */ }
  _markEnemy(enemy) { if (this.variant !== "direct16") super._markEnemy(enemy); }
  _updatePlayer(dt,input) {
    if(this.variant==="direct16") this.player.damageMultiplier=16/12;
    const before=this.projectiles.filter(p=>p.owner==="player").length;
    super._updatePlayer(dt,input);
    this.metrics.shots+=this.projectiles.filter(p=>p.owner==="player").length-before;
  }
  _connectAnchors() {
    this._linking=true; this._linkHits=0;
    this._linkTargets=new Set(this.anchors.map(a=>a.enemyId));
    try { super._connectAnchors(); } finally { this._linking=false; }
    if(this.variant==="commitment") this.player.attackCooldown=Math.max(this.player.attackCooldown,.64);
    this.metrics.links++;
    if(!this._linkHits) this.metrics.linkWhiffs++;
  }
  _damageEnemy(enemy,amount,x,z) {
    const before=enemy.hp, dead=super._damageEnemy(enemy,amount,x,z);
    if(this._linking&&before>0) {
      const dealt=Math.max(0,Math.min(before,amount));
      this.metrics.linkDamage+=dealt;
      if(dealt>0) {
        this._linkHits++;
        if(!this._linkTargets.has(enemy.id)) this.metrics.unmarkedLinkHits++;
      }
    }
    return dead;
  }
  step(dt,input={}) {
    super.step(dt,input);
    if(this.running&&this.time>=LAB_SECONDS-1e-9) {
      this.time=LAB_SECONDS;this.running=false;this.ended=true;this.won=true;
    }
  }
}
