import { Simulation } from "../prototype/src/simulation.js";
import { SeededRandom } from "../prototype/src/sim-core.js";

function runExperiment(Simulation,SeededRandom){
  const DT=1/60, steps=1800;
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const modes=["direct12","direct16","current","commitment"];
  // Experiment adapter only. Production simulation remains unchanged.
  class Trial extends Simulation {
    constructor(seed,mode,plan){super(seed);this.mode=mode;this.plan=plan;this.cursor=0;this.trace=[];this.stats={shots:0,links:0,invalid:0,damage:0,linkDamage:0,unmarkedLinkHits:0,linkKills:0,firstLink:null};this.inLink=false}
    _updateSpawns(){while(this.cursor<this.plan.length&&this.plan[this.cursor].tick<=Math.round(this.time/DT)){const e=this.plan[this.cursor++];this._spawnEnemy(e.type,e.x,e.z);this.trace.push(e)}}
    _checkUpgrade(){} // All variants have no upgrades; fixed encounter plan isolates mechanics.
    _markEnemy(e){if(!this.mode.startsWith("direct"))super._markEnemy(e)}
    _updatePlayer(dt,input){
      if(this.mode==="direct16")this.player.damageMultiplier=16/12;
      const before=this.projectiles.length,links=this.stats.links;
      super._updatePlayer(dt,input);
      this.stats.shots+=this.projectiles.length-before;
      if(input.linkPressed&&links===this.stats.links)this.stats.invalid++;
    }
    _connectAnchors(){
      const ids=new Set(this.anchors.map(a=>a.enemyId));
      this.inLink=true;this.markedAtLink=ids;
      try{super._connectAnchors()}finally{this.inLink=false}
      if(this.mode==="commitment")this.player.attackCooldown=Math.max(this.player.attackCooldown,.64);
      this.stats.links++;
      if(this.stats.firstLink===null)this.stats.firstLink=+this.time.toFixed(3)
    }
    _damageEnemy(e,amount,x,z){
      const before=e.hp,dead=super._damageEnemy(e,amount,x,z),d=before-e.hp;
      this.stats.damage+=d;
      if(this.inLink){this.stats.linkDamage+=d;if(d>0&&!this.markedAtLink.has(e.id))this.stats.unmarkedLinkHits++;if(dead)this.stats.linkKills++}
      return dead;
    }
  }
  function planFor(seed,layout){
    const rng=new SeededRandom(seed^0x6c8e9cf5),p=[];
    for(let tick=90;tick<steps;tick+=105){
      const base=rng.range(0,Math.PI*2);
      const n=layout==="cluster"?3:layout==="mixed"?2:1;
      for(let i=0;i<n;i++){
        const a=base+(layout==="cluster"?(i-1)*.13:layout==="mixed"?i*Math.PI:0);
        p.push({tick,type:tick>900&&rng.next()>.65?"bell":rng.next()>.72?"sentry":"wisp",x:Math.cos(a)*8.8,z:Math.sin(a)*8.8});
      }
    }
    return p;
  }
  function input(sim,tick,policy,mode){
    const p=sim.player,alive=sim.enemies.filter(e=>e.hp>0);
    const dist=e=>Math.hypot(e.x-p.x,e.z-p.z);
    alive.sort((a,b)=>dist(a)-dist(b)||a.id-b.id);
    const near=alive[0],marked=new Set(sim.anchors.map(a=>a.enemyId));
    let target=near;
    if(policy==="spread"&&!mode.startsWith("direct")&&sim.anchors.length<3){
      target=alive.find(e=>!marked.has(e.id)&&dist(e)<8)||near;
    }
    const phase=tick*DT*.9,tx=5.7*Math.cos(phase),tz=5.7*Math.sin(phase);
    const dx=tx-p.x,dz=tz-p.z;
    const useLink=!mode.startsWith("direct")&&sim.player.linkCooldown<=DT&&sim.anchors.length>=(policy==="spread"?3:2);
    return {moveX:dx,moveZ:dz,aimX:target?.x??0,aimZ:target?.z??0,fire:!!target,dashPressed:!!near&&dist(near)<1.6&&p.dashCooldown<=DT,linkPressed:useLink};
  }
  function play(seed,layout,mode,policy){
    const plan=planFor(seed,layout),s=new Trial(seed,mode,plan);s.start();
    for(let tick=0;tick<steps&&!s.ended;tick++)s.step(DT,input(s,tick,policy,mode));
    check(s.trace.every((v,i)=>v===plan[i]),"spawn prefix mismatch");
    check(s.stats.damage>=s.stats.linkDamage&&s.stats.linkDamage>=0,"damage accounting");
    check(s.stats.shots>=0&&Number.isFinite(s.player.hp),"finite outcomes");
    return {seed,layout,mode,policy,kills:s.kills,hp:s.player.hp,seconds:+s.time.toFixed(3),spawned:s.trace.length,spawnTrace:JSON.stringify(s.trace),...s.stats};
  }
  // Independent expected facts from a deliberately authored input scenario.
  function fixture(mode){
    const s=new Trial(7,mode,[]);s.start();s.enemies=[];
    for(const [x,z] of [[-3,3],[3,3],[0,3],[0,-3]]){
      s._spawnEnemy("bell",x,z);let e=s.enemies.at(-1);e.speed=0;e.attackCooldown=1e6;
    }
    const targets=s.enemies.slice(),step=i=>s.step(DT,i);
    step({linkPressed:true});check(s.stats.links===0&&s.stats.invalid===1,"invalid Q activated");
    for(const e of targets.slice(0,2)){
      step({fire:true,aimX:e.x,aimZ:e.z});for(let j=0;j<24;j++)step({});
    }
    check(targets[0].hp===(mode==="direct16"?62:66)&&targets[1].hp===(mode==="direct16"?62:66),"two actual projectiles must hit");
    check(s.anchors.length===(mode.startsWith("direct")?0:2),"mark mode mismatch");
    step({linkPressed:true});
    if(mode.startsWith("direct")){check(targets[2].hp===78&&s.stats.links===0,"direct control unexpectedly linked")}
    else{
      check(targets[0].hp===46&&targets[1].hp===46&&targets[2].hp===58&&targets[3].hp===78,"line hit independent expected HP");
      check(s.stats.unmarkedLinkHits===1&&s.anchors.length===0,"line hit accounting");
      if(mode==="commitment")check(s.player.attackCooldown>=.64,"commitment lock missing");
      else check(s.player.attackCooldown===0,"baseline wrongly incurs firing lock");
    }
    const snapshot={mode,hp:targets.map(e=>e.hp),links:s.stats.links,attackCooldown:s.player.attackCooldown};
    const fired=s.stats.shots;
    step({fire:true,aimX:targets[3].x,aimZ:targets[3].z});
    check(s.stats.shots-fired===(mode==="commitment"?0:1),"actual firing opportunity differs");
    snapshot.immediateShotAfterLink=s.stats.shots-fired;
    if(!mode.startsWith("direct")){
      // Independent fresh scenario: do not let the previous firing-lock probe add marks.
      const fresh=new Trial(7,mode,[]);fresh.start();fresh.enemies=[];
      for(const [x,z] of [[-3,3],[3,3]]){
        fresh._spawnEnemy("bell",x,z);const e=fresh.enemies.at(-1);e.speed=0;e.attackCooldown=1e6;
      }
      for(const e of fresh.enemies.slice()){
        fresh.step(DT,{fire:true,aimX:e.x,aimZ:e.z});for(let j=0;j<25;j++)fresh.step(DT,{});
      }
      check(fresh.anchors.length===2,"fresh marks not observed");
      for(let j=0;j<250;j++)fresh.step(DT,{});
      check(fresh.anchors.length===0,"expired anchors retained");
      fresh.step(DT,{linkPressed:true});check(fresh.stats.links===0,"expired anchors triggered a link");
      snapshot.expiryAndInvalidLink="PASS";
    }
    return snapshot;
  }
  const fixtures=modes.map(fixture),rows=[];
  for(const seed of [17,41,93])for(const layout of ["cluster","sparse","mixed"])for(const mode of modes)for(const policy of ["nearest","spread"])rows.push(play(seed,layout,mode,policy));
  for(const seed of [17,41,93])for(const layout of ["cluster","sparse","mixed"]){
    const group=rows.filter(r=>r.seed===seed&&r.layout===layout);
    const trace=JSON.parse(group.reduce((a,b)=>a.spawned>=b.spawned?a:b).spawnTrace);
    for(const r of group)check(r.spawnTrace===JSON.stringify(trace.slice(0,r.spawned)),"paired scripted spawn prefix differs");
  }
  const summary=[];
  for(const mode of modes)for(const policy of ["nearest","spread"]){
    const g=rows.filter(r=>r.mode===mode&&r.policy===policy),avg=k=>+(g.reduce((a,r)=>a+r[k],0)/g.length).toFixed(2);
    summary.push({mode,policy,n:g.length,kills:avg("kills"),hp:avg("hp"),seconds:avg("seconds"),shots:avg("shots"),links:avg("links"),damage:avg("damage"),linkDamage:avg("linkDamage"),unmarkedLinkHits:avg("unmarkedLinkHits")});
  }
  return {schema:1,scope:"SCRIPTED_SIMULATION_DIAGNOSTIC_NOT_HUMAN_PLAYTEST",horizonSeconds:30,fixtures,summary,rows:rows.map(({spawnTrace,...r})=>r),limits:["No upgrades; fixed spawns bypass cap; short horizon","direct16 is sensitivity control, not matched power","spread targets unmarked enemies and waits for 3 anchors; not geometry-optimal","No production UI, renderer, human preference, or fun inference"]};
}

console.log(JSON.stringify(runExperiment(Simulation, SeededRandom), null, 2));
