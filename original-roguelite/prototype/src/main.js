import { Simulation } from "./simulation.js";
import { createRenderer } from "./renderer.js";

const $ = (id) => document.getElementById(id);
const canvas = $("game-canvas");
const sim = new Simulation(0xA57A);
let view;
try {
  view = createRenderer(canvas);
} catch (error) {
  console.error("ASTRA could not initialize WebGL2:", error);
  const notice = document.createElement("p");
  notice.className = "screen-subtitle";
  notice.textContent = "This prototype needs a browser with WebGL 2 enabled. Update your browser or enable hardware acceleration, then reload.";
  $("start-button").disabled = true;
  $("start-button").textContent = "WEBGL 2 REQUIRED";
  $("start-button").after(notice);
  throw error;
}
const input = { moveX: 0, moveZ: 0, aimX: 1, aimZ: 0, fire: false, dashPressed: false, linkPressed: false };
const keys = new Set();
const STEP = 1 / 60;
let started = false, accumulator = 0, previous = performance.now(), elapsed = 0, lastHud = 0;
let lastDamageSource = "", debug = false;

function show(id) {
  for (const name of ["start-screen", "upgrade-screen", "pause-screen", "end-screen"]) {
    $(name).classList.toggle("hidden", name !== id);
  }
}
function setHud(visible) { $("hud").classList.toggle("hidden", !visible); }
function formatTime(value) {
  const s = Math.max(0, Math.floor(value));
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}
function startRun() {
  sim.start(); started = true; accumulator = 0; elapsed = 0; lastDamageSource = "";
  keys.clear(); input.fire=false; input.dashPressed=false; input.linkPressed=false; updateInput();
  setHud(true); show(""); $("toast").classList.add("hidden"); syncHud(true);
}
function togglePause() {
  if (!started || sim.ended || sim.pendingUpgrade) return;
  sim.pause(!sim.paused); show(sim.paused ? "pause-screen" : "");
}
function finishRun() {
  show("end-screen");
  $("end-eyebrow").textContent = sim.won ? "TRIAL COMPLETE" : "THE STARS FALL SILENT";
  $("end-title").textContent = sim.won ? "The stars align." : "The observatory claims another.";
  $("end-summary").textContent = sim.won ? "You survived the observatory." : "A constellation was left unfinished.";
  $("end-kills").textContent = String(sim.kills);
  $("end-time").textContent = formatTime(sim.time);
}
function syncHud(force = false) {
  if (!force && performance.now() - lastHud < 80) return;
  lastHud = performance.now();
  const p = sim.player;
  $("timer").textContent = formatTime(sim.time);
  $("kills").textContent = String(sim.kills);
  $("health-value").textContent = Math.ceil(p.hp) + " / " + p.maxHp;
  $("health-fill").style.width = (p.hp / p.maxHp * 100) + "%";
  $("anchor-count").textContent = sim.anchors.length + " / 3";
  $("anchor-count").style.color = sim.anchors.length >= 2 ? "#8ceee0" : "#edf2f5";
  document.querySelectorAll(".anchor-pips i").forEach((pip, i) => pip.classList.toggle("active", i < sim.anchors.length));
  $("link-state").textContent = sim.anchors.length >= 2
    ? (p.linkCooldown > 0 ? "CONSTELLATION RECHARGING" : "PRESS Q TO CONNECT")
    : "MARK TWO TARGETS · PRESS Q";
  if (p.lastDamageSource && sim.lastDamageNotice > 0) {
    lastDamageSource = p.lastDamageSource;
    $("damage-notice").textContent = "STRUCK BY " + p.lastDamageSource.toUpperCase();
  } else $("damage-notice").textContent = "";
  if (debug) {
    const s = view.stats();
    $("debug-stats").textContent = s.calls + " CALLS · " + s.triangles + " TRI · " + s.geometries + " GEO";
    $("debug-stats").classList.remove("hidden");
  } else $("debug-stats").classList.add("hidden");
}
function showUpgrades() {
  const host = $("upgrade-options"); host.replaceChildren();
  sim.pendingUpgrade.forEach((upgrade, index) => {
    const button = document.createElement("button");
    button.className = "upgrade-option"; button.type = "button";
    button.innerHTML = '<span class="number">0' + (index + 1) + ' / LAW</span><h3></h3><p></p>';
    button.querySelector("h3").textContent = upgrade.name;
    button.querySelector("p").textContent = upgrade.description;
    button.addEventListener("click", () => chooseUpgrade(upgrade.id));
    host.append(button);
  });
  show("upgrade-screen");
}
function chooseUpgrade(id) {
  if (!sim.chooseUpgrade(id)) return;
  show(""); syncHud(true);
}
function updateInput() {
  input.moveX = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);
  input.moveZ = (keys.has("KeyS") ? 1 : 0) - (keys.has("KeyW") ? 1 : 0);
}
function aimAt(event) {
  const point = view.screenToWorld(event.clientX, event.clientY);
  input.aimX = point.x; input.aimZ = point.z;
  sim.lastAimX = point.x; sim.lastAimZ = point.z;
}

window.addEventListener("keydown", (event) => {
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
  if (event.code === "F3") { debug = !debug; syncHud(true); return; }
  if (event.code === "Escape") { if (started && !sim.pendingUpgrade) togglePause(); return; }
  if (event.code === "Space" && !event.repeat) input.dashPressed = true;
  if (event.code === "KeyQ" && !event.repeat) input.linkPressed = true;
  if (/^Digit[1-3]$/.test(event.code) && sim.pendingUpgrade) {
    const option = sim.pendingUpgrade[Number(event.code.slice(-1)) - 1];
    if (option) chooseUpgrade(option.id);
  }
  keys.add(event.code); updateInput();
});
window.addEventListener("keyup", (event) => { keys.delete(event.code); updateInput(); });
window.addEventListener("blur", () => {
  keys.clear(); input.fire = false; updateInput();
  if (started && !sim.ended && !sim.pendingUpgrade) { sim.pause(true); show("pause-screen"); }
});
canvas.addEventListener("pointermove", aimAt);
canvas.addEventListener("pointerdown", (event) => {
  if (event.button === 0) { input.fire = true; aimAt(event); canvas.setPointerCapture?.(event.pointerId); }
});
canvas.addEventListener("pointerup", (event) => { if (event.button === 0) input.fire = false; });
canvas.addEventListener("pointercancel", () => { input.fire = false; });
$("start-button").addEventListener("click", startRun);
$("resume-button").addEventListener("click", togglePause);
$("restart-button").addEventListener("click", startRun);

function frame(now) {
  const dt = Math.min(0.1, (now - previous) / 1000); previous = now;
  if (started && !sim.paused && !sim.ended && !sim.pendingUpgrade) {
    accumulator += dt;
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      sim.step(STEP, input); input.dashPressed = false; input.linkPressed = false;
      accumulator -= STEP; steps++;
    }
    if (steps === 5) accumulator = Math.min(accumulator, STEP);
    elapsed += dt;
    if (sim.pendingUpgrade) showUpgrades();
    else if (sim.ended) finishRun();
    syncHud();
  }
  view.render(sim, elapsed);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.addEventListener("beforeunload", () => view.dispose());
