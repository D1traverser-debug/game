import { RealtimeTrial, LAB_SEED, LAB_SECONDS } from "./realtime-sim.js";
const $=id=>document.getElementById(id);
const canvas=$("field"),ctx=canvas.getContext("2d",{alpha:false});
if(!ctx)throw Error("Canvas2D required");
const W=canvas.width,H=canvas.height,DT=1/60;
const PX=Math.min((W-80)/20,(H-80)/20),C={x:W/2,y:H/2};
const screen=(x,z)=>({x:C.x+x*PX,y:C.y+z*PX});
const world=(x,y)=>({x:(x-C.x)/PX,z:(y-C.y)/PX});
const variantLabels={direct16:"A · DIRECT 16",current:"B · STARLINE",commitment:"C · COMMITMENT"};
const layoutLabels={cluster:"密集阵型",mixed:"混合阵型",sparse:"分散阵型"};
let selected="current",layout="cluster",sim=null,active=false,reported=false;
let accumulator=0,prev=performance.now();
const keys=new Set();
const input={moveX:0,moveZ:0,aimX:4,aimZ:0,fire:false,dashPressed:false,linkPressed:false};
const results=new Map();

function syncButtons(){
  document.querySelectorAll("[data-variant]").forEach(button=>{
    button.setAttribute("aria-pressed",String(button.dataset.variant===selected));
    button.disabled=active;
  });
  $("layout").disabled=active;
  $("mode-label").textContent=variantLabels[selected];
  $("layout-label").textContent=layoutLabels[layout];
  const score=results.get(layout);
  $("scores").textContent=score ? ["direct16","current","commitment"].map(k=>{
    const r=score[k];return r?variantLabels[k]+": "+r.kills+" 击杀 / "+r.hp+" HP / "+r.links+" 连线" : variantLabels[k]+": 尚未试玩";
  }).join("\n"):"尚无结果。";
}
function resetInput(){
  keys.clear(); input.fire=false;input.dashPressed=false;input.linkPressed=false;
  input.moveX=0;input.moveZ=0;input.aimX=4;input.aimZ=0;
}
function curtain(title,detail,button){
  $("curtain-title").textContent=title;
  $("curtain-detail").textContent=detail;
  $("play").textContent=button;
  $("curtain").hidden=false;
}
function begin(){
  sim=new RealtimeTrial(LAB_SEED,selected,layout);
  sim.start();
  active=true;reported=false;accumulator=0;prev=performance.now();
  resetInput();syncButtons();syncHud();$("curtain").hidden=true;
  canvas.focus({preventScroll:true});
}
function finish(){
  if(reported||!sim)return;
  reported=true;active=false;
  const result={kills:sim.kills,hp:Math.ceil(sim.player.hp),
    links:sim.metrics.links,shots:sim.metrics.shots,
    time:+sim.time.toFixed(1),unmarked:sim.metrics.unmarkedLinkHits};
  const previous=results.get(layout)||{};previous[selected]=result;results.set(layout,previous);
  syncButtons();
  curtain(sim.won?"试炼完成":"试炼失败",
    `击杀 ${result.kills} · 剩余生命 ${result.hp} · 连线 ${result.links} · 射击 ${result.shots}。不同模式的操作时机、移动轨迹和技能选择会改变结果；请比较体验而非只看击杀。`,
    "再试一次");
}
function togglePause(){
  if(!sim||sim.ended)return;
  const next=!sim.paused;
  sim.pause(next);
  if(next){
    input.fire=false;keys.clear();input.moveX=0;input.moveZ=0;
    curtain("暂停","游戏计时已暂停。返回后继续同一回合。","继续试玩");
  }else{
    accumulator=0;prev=performance.now();$("curtain").hidden=true;
    canvas.focus({preventScroll:true});
  }
}
document.querySelectorAll("[data-variant]").forEach(button=>button.addEventListener("click",()=>{
  if(active)return;
  selected=button.dataset.variant;syncButtons();
}));
$("layout").addEventListener("change",()=>{
  if(active)return;layout=$("layout").value;syncButtons();
});
$("play").addEventListener("click",()=>{
  if(sim&&sim.paused){togglePause();return}
  begin();
});
$("restart").addEventListener("click",begin);
$("pause").addEventListener("click",togglePause);
$("stop").addEventListener("click",()=>{
  if(!sim||sim.ended)return;
  sim=null;active=false;reported=false;accumulator=0;
  resetInput();syncButtons();
  curtain("已退出当前回合","未完成的回合不会记入结果。可以重新选择方案或阵型。","开始试玩");
});
function syncMove(){
  input.moveX=Number(keys.has("KeyD"))-Number(keys.has("KeyA"));
  input.moveZ=Number(keys.has("KeyS"))-Number(keys.has("KeyW"));
}
window.addEventListener("keydown",e=>{
  if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();
  if(e.code==="Escape"){if(active)togglePause();return}
  if(!sim||!active||sim.paused||sim.ended)return;
  if(e.code==="KeyQ"&&!e.repeat)input.linkPressed=true;
  if(e.code==="Space"&&!e.repeat)input.dashPressed=true;
  keys.add(e.code);syncMove();
});
window.addEventListener("keyup",e=>{keys.delete(e.code);syncMove()});
const aimAt=e=>{
  const rect=canvas.getBoundingClientRect();
  const p=world((e.clientX-rect.left)/rect.width*W,(e.clientY-rect.top)/rect.height*H);
  input.aimX=p.x;input.aimZ=p.z;
};
canvas.addEventListener("pointermove",aimAt);
canvas.addEventListener("pointerdown",e=>{
  if(!active||!sim||sim.paused||sim.ended||e.button!==0)return;
  aimAt(e);input.fire=true;canvas.setPointerCapture?.(e.pointerId);
});
window.addEventListener("pointerup",e=>{if(e.button===0)input.fire=false});
canvas.addEventListener("pointercancel",()=>{input.fire=false});
window.addEventListener("blur",()=>{input.fire=false;keys.clear();syncMove();if(active&&sim&&!sim.paused&&!sim.ended)togglePause()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&active&&sim&&!sim.paused&&!sim.ended)togglePause()});

function line(x1,z1,x2,z2,color,width=2){
  const a=screen(x1,z1),b=screen(x2,z2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
}
function disc(x,z,r,color){
  const p=screen(x,z);ctx.beginPath();ctx.arc(p.x,p.y,r*PX,0,2*Math.PI);
  ctx.fillStyle=color;ctx.fill();
}
function ring(x,z,r,color,width=2){
  const p=screen(x,z);ctx.beginPath();ctx.arc(p.x,p.y,r*PX,0,2*Math.PI);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function drawArena(){
  ctx.fillStyle="#0b1e2a";ctx.fillRect(0,0,W,H);
  const g=ctx.createRadialGradient(C.x,C.y,35,C.x,C.y,PX*9);
  g.addColorStop(0,"#1d3944");g.addColorStop(1,"#091b28");ctx.fillStyle=g;
  ctx.beginPath();ctx.arc(C.x,C.y,8.08*PX,0,2*Math.PI);ctx.fill();
  ctx.strokeStyle="#5c8a8b";ctx.lineWidth=3;ctx.stroke();
  ctx.strokeStyle="#2d4d59";ctx.lineWidth=1;
  for(let n=-8;n<=8;n+=2){
    const lim=Math.sqrt(Math.max(0,8*8-n*n));
    line(n,-lim,n,lim,"#294853",1);line(-lim,n,lim,n,"#294853",1);
  }
  for(let i=0;i<42;i++){
    const a=i*2.39996,r=8.6+(i%3)*.1,p=screen(r*Math.cos(a),r*Math.sin(a));
    ctx.fillStyle="#486774";ctx.fillRect(p.x,p.y,2,2);
  }
}
function drawEntities(){
  if(!sim)return;
  if(sim.linkFx){
    const pts=sim.linkFx.points;
    ctx.globalAlpha=Math.max(0,Math.min(1,sim.linkFx.life*3));
    for(let i=1;i<pts.length;i++)line(pts[i-1].x,pts[i-1].z,pts[i].x,pts[i].z,"#93fdf1",6);
    if(pts.length===3)line(pts[2].x,pts[2].z,pts[0].x,pts[0].z,"#93fdf1",6);
    ctx.globalAlpha=1;
  }
  for(const a of sim.anchors){
    ring(a.x,a.z,.72,"#7bfae5",3);
    disc(a.x,a.z,.13,"#b2ffe9");
  }
  for(const e of sim.enemies){
    const color=e.type==="wisp"?"#c6a5ff":e.type==="sentry"?"#ffb589":"#f3d77e";
    const p=screen(e.x,e.z),r=Math.max(10,e.radius*PX);
    ctx.save();ctx.translate(p.x,p.y);
    if(e.type==="sentry"){ctx.rotate(Math.PI/4);ctx.fillStyle=color;ctx.fillRect(-r*.7,-r*.7,r*1.4,r*1.4)}
    else{ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill()}
    ctx.restore();
    if(e.mode==="windup")ring(e.x,e.z,e.type==="bell"?2.55:1.35,"#ff696c",3);
    if(e.mode==="aim")line(e.x,e.z,e.targetX,e.targetZ,"#ff7674",2);
    ctx.fillStyle="#172431";ctx.fillRect(p.x-r,p.y-r-9,r*2,4);
    ctx.fillStyle="#8ae8d3";ctx.fillRect(p.x-r,p.y-r-9,r*2*Math.max(0,e.hp/e.maxHp),4);
  }
  for(const p of sim.projectiles)disc(p.x,p.z,p.owner==="player"?.16:.2,p.owner==="player"?"#9bfdec":"#ff8c8c");
  const p=sim.player,angle=Math.atan2(input.aimZ-p.z,input.aimX-p.x),v=screen(p.x,p.z);
  if(p.invuln>0&&Math.floor(sim.time*18)%2===0)ctx.globalAlpha=.55;
  ctx.save();ctx.translate(v.x,v.y);ctx.rotate(angle);
  ctx.fillStyle="#e9f8dc";ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(-14,-12);ctx.lineTo(-7,0);ctx.lineTo(-14,12);ctx.closePath();ctx.fill();
  ctx.restore();ctx.globalAlpha=1;
  ring(p.x,p.z,.62,p.dashCooldown<=0?"#8fe9dc":"#526772",2);
  const target=screen(input.aimX,input.aimZ);ctx.strokeStyle="#98dfda";ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(target.x,target.y,8,0,2*Math.PI);ctx.stroke();
  ctx.beginPath();ctx.moveTo(target.x-14,target.y);ctx.lineTo(target.x+14,target.y);ctx.moveTo(target.x,target.y-14);ctx.lineTo(target.x,target.y+14);ctx.stroke();
}
function syncHud(){
  $("clock").textContent=(LAB_SECONDS-(sim?.time??0)).toFixed(1);
  $("hp").textContent=sim?Math.ceil(sim.player.hp):100;
  $("kills").textContent=sim?.kills??0;
  $("shots").textContent=sim?.metrics.shots??0;
  $("anchors").textContent=sim?.anchors.length??0;
  $("links").textContent=sim?.metrics.links??0;
  $("notice").textContent=sim?.paused?"已暂停 · 按 Esc 继续":
    sim?.ended?"试炼已结束 · 右侧可切换模式": "WASD 移动 · 鼠标瞄准 · 左键射击 · Space 闪避 · Q 连线 · Esc 暂停";
}
function frame(now){
  let dt=Math.min(.1,(now-prev)/1000);prev=now;
  if(active&&sim&&!sim.paused&&!sim.ended){
    accumulator+=dt;let n=0;
    while(accumulator>=DT&&n<5){
      sim.step(DT,input);input.dashPressed=false;input.linkPressed=false;
      accumulator-=DT;n++;
    }
    if(n===5)accumulator=Math.min(accumulator,DT);
    if(sim.ended)finish();
  }
  drawArena();drawEntities();syncHud();
  requestAnimationFrame(frame);
}
syncButtons();requestAnimationFrame(frame);
