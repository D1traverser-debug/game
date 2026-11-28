import test from "node:test";
import assert from "node:assert/strict";
import { RealtimeTrial, encounterPlan, LAB_SECONDS } from "../studio/labs/realtime-sim.js";

const DT=1/60;
function configured(variant="current") {
  const s=new RealtimeTrial(7,variant,"sparse");
  s.start(); s.plan=[]; s.cursor=0; s.enemies=[];
  for(const [x,z] of [[-3,3],[3,3],[0,3],[0,-3]]) {
    s._spawnEnemy("bell",x,z);
    const e=s.enemies.at(-1); e.speed=0; e.attackCooldown=1e6;
  }
  return s;
}
function shoot(s,e) {
  s.step(DT,{fire:true,aimX:e.x,aimZ:e.z});
  for(let i=0;i<24;i++)s.step(DT,{});
}
test("same seed/layout produces the same encounter across modes",()=>{
  for(const layout of ["cluster","sparse","mixed"]) {
    const expected=encounterPlan(123,layout);
    const traces=["direct16","current","commitment"].map(mode=>{
      const s=new RealtimeTrial(123,mode,layout);s.start();
      s.player.invuln=1e6; // This test isolates plan and 30s termination.
      for(let i=0;i<1800&&!s.ended;i++)s.step(DT,{});
      assert.equal(s.time,LAB_SECONDS);
      assert.equal(s.ended,true);
      assert.equal(s.won,true);
      return s.spawnTrace;
    });
    for(const trace of traces)assert.deepEqual(trace,expected);
  }
});
test("real projectiles, marking, line damage and unmarked midpoint",()=>{
  for(const mode of ["direct16","current","commitment"]) {
    const s=configured(mode);const e=s.enemies.slice();
    shoot(s,e[0]);shoot(s,e[1]);
    const base=mode==="direct16"?62:66;
    assert.deepEqual(e.map(x=>x.hp),[base,base,78,78]);
    assert.equal(s.anchors.length,mode==="direct16"?0:2);
    s.step(DT,{linkPressed:true});
    if(mode==="direct16") {
      assert.deepEqual(e.map(x=>x.hp),[62,62,78,78]);
      assert.equal(s.metrics.links,0);
    } else {
      assert.deepEqual(e.map(x=>x.hp),[46,46,58,78]);
      assert.equal(s.metrics.links,1);
      assert.equal(s.metrics.unmarkedLinkHits,1);
      assert.equal(s.anchors.length,0);
      const n=s.metrics.shots;
      s.step(DT,{fire:true,aimX:e[3].x,aimZ:e[3].z});
      assert.equal(s.metrics.shots-n,mode==="commitment"?0:1);
    }
  }
});
test("expired marks and insufficient marks cannot activate Q",()=>{
  const s=configured("current");const e=s.enemies.slice();
  s.step(DT,{linkPressed:true});assert.equal(s.metrics.links,0);
  shoot(s,e[0]);shoot(s,e[1]);assert.equal(s.anchors.length,2);
  for(let i=0;i<250;i++)s.step(DT,{});
  assert.equal(s.anchors.length,0);
  s.step(DT,{linkPressed:true});assert.equal(s.metrics.links,0);
});
test("invalid experiment variants and layout are rejected",()=>{
  assert.throws(()=>new RealtimeTrial(7,"unknown","cluster"));
  assert.throws(()=>encounterPlan(7,"unknown"));
});
test("stopped trial never processes another input",()=>{
  const s=configured("current");
  s.running=false;s.ended=true;const hp=s.enemies[0].hp;
  s.step(DT,{fire:true,aimX:-3,aimZ:3,linkPressed:true});
  assert.equal(s.metrics.shots,0);assert.equal(s.enemies[0].hp,hp);
});
