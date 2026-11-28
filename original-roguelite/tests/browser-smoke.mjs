import { chromium } from "playwright";
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};
const server = createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith("/")) pathname += "index.html";
  const file = path.resolve(root, "." + pathname);
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404); res.end("Not found"); return;
  }
  res.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
  createReadStream(file).pipe(res);
});

await new Promise((resolve) => server.listen(4173, "127.0.0.1", resolve));
let browser;
const errors = [];
try {
  browser = await chromium.launch({
    headless: true,
    args: [
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--disable-dev-shm-usage"
    ]
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  page.on("pageerror", (error) => errors.push("pageerror: " + error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push("console: " + message.text());
  });

  await page.goto("http://127.0.0.1:4173/prototype/", { waitUntil: "networkidle" });
  await page.locator("#start-button").waitFor({ state: "visible" });
  const webgl2 = await page.locator("#game-canvas").evaluate((canvas) => Boolean(canvas.getContext("webgl2")));
  if (!webgl2) throw new Error("Chromium did not provide a WebGL2 context.");

  await page.screenshot({ path: "test-artifacts/astra-start.png", fullPage: true });
  await page.locator("#start-button").click();
  await page.waitForTimeout(700);
  const hudState = await page.locator("#hud").evaluate((el) => ({ className: el.className, visible: !el.classList.contains("hidden"), display: getComputedStyle(el).display }));
  const startState = await page.locator("#start-screen").evaluate((el) => ({ className: el.className, display: getComputedStyle(el).display }));
  await page.screenshot({ path: "test-artifacts/astra-after-start-debug.png", fullPage: true });
  if (!hudState.visible) throw new Error("HUD did not become visible after starting the run. HUD=" + JSON.stringify(hudState) + " START=" + JSON.stringify(startState) + " ERRORS=" + JSON.stringify(errors));

  const canvas = page.locator("#game-canvas");
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.46);
  await page.mouse.down();
  await page.waitForTimeout(250);
  await page.mouse.up();
  await page.keyboard.down("KeyD");
  await page.waitForTimeout(180);
  await page.keyboard.up("KeyD");
  await page.keyboard.press("Space");
  await page.keyboard.press("q");
  await page.waitForTimeout(400);
  await page.keyboard.press("F3");
  const debugVisible = await page.locator("#debug-stats").evaluate((el) => !el.classList.contains("hidden"));
  if (!debugVisible) throw new Error("Renderer debug statistics did not appear.");
  await page.screenshot({ path: "test-artifacts/astra-combat.png", fullPage: true });

  await page.keyboard.press("Escape");
  const paused = await page.locator("#pause-screen").evaluate((el) => !el.classList.contains("hidden"));
  if (!paused) throw new Error("Escape did not pause the run.");
  await page.locator("#resume-button").click();
  const resumed = await page.locator("#pause-screen").evaluate((el) => el.classList.contains("hidden"));
  if (!resumed) throw new Error("Resume did not close the pause screen.");

  if (errors.length) throw new Error("Browser errors:\n" + errors.join("\n"));
  console.log("ASTRA browser smoke passed: WebGL2 context, start, combat input, renderer stats, pause and resume.");

  // G3 diagnostic only: synthetic fixed population, no real-run or hardware-FPS claim.
  // Separate document and renderer from the gameplay smoke; never expose production hooks.
  await page.close();
  const benchmark = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  benchmark.on("pageerror", error => errors.push("benchmark pageerror: " + error.message));
  benchmark.on("console", message => {
    if (message.type() === "error") errors.push("benchmark console: " + message.text());
  });
  await benchmark.route("**/renderer-fixture", route => route.fulfill({
    contentType: "text/html", body: '<!doctype html><html><head><link rel="icon" href="data:,"><style>html,body{margin:0}canvas{display:block;width:100vw;height:100vh}</style></head><body><canvas id="fixture"></canvas></body></html>'
  }));
  await benchmark.goto("http://127.0.0.1:4173/renderer-fixture");
  const report = await benchmark.evaluate(async () => {
    const { Simulation } = await import("/prototype/src/simulation.js");
    const { createRenderer } = await import("/prototype/src/renderer.js");
    const canvas = document.getElementById("fixture");
    const view = createRenderer(canvas);
    const sim = new Simulation(0xA57A);
    const raf = () => new Promise(resolve => requestAnimationFrame(resolve));
    const percentile = (values, p) => {
      const sorted = [...values].sort((a,b) => a-b);
      return sorted[Math.ceil(sorted.length*p)-1];
    };
    function populate(count, cycle) {
      sim.reset();
      // Golden-angle distribution, same archetype/positions at every comparable tier.
      for (let i=0;i<count;i++) {
        const a=i*2.399963229728653, r=1.5+6.1*Math.sqrt((i+0.5)/count);
        const type=["wisp","sentry","bell"][i%3];
        sim._spawnEnemy(type,Math.cos(a)*r,Math.sin(a)*r);
        const e=sim.enemies.at(-1);
        // Unique IDs across fixture generations so reset exercises renderer cleanup.
        e.id+=cycle*10000;
        e.baseX=e.x; e.baseZ=e.z;
        if(i%5===0) {
          e.mode=type==="sentry"?"aim":"windup";
          e.targetX=0; e.targetZ=0;
        }
        for(let j=0;j<2;j++) sim.projectiles.push({
          id:cycle*10000+1000+i*2+j, owner:j?"player":"enemy",
          x:Math.cos(a+j)*r*.8,z:Math.sin(a+j)*r*.8
        });
      }
      if(count) {
        sim.anchors=[0,1,2].map(i=>({id:cycle*10000+2000+i,x:sim.enemies[i].x,z:sim.enemies[i].z}));
        sim.visualEvents=Array.from({length:12},(_,i)=>({type:i%2?"hit":"slam",x:Math.cos(i)*5,z:Math.sin(i)*5,life:.2,maxLife:.5}));
      }
    }
    async function sample(count, cycle, samples) {
      populate(count,cycle);
      const intervals=[], submits=[], calls=[];
      let previous=await raf();
      for(let i=0;i<8+samples;i++){
        const now=await raf(), t=i/60;
        for(const e of sim.enemies) {
          e.x=e.baseX+Math.sin(t*3+e.id)*.16;
          e.z=e.baseZ+Math.cos(t*3+e.id)*.16;
        }
        const before=performance.now();
        view.render(sim,t);
        const submit=performance.now()-before;
        if(i>=8) { intervals.push(now-previous); submits.push(submit); calls.push(view.stats().calls); }
        previous=now;
      }
      const stats=view.stats();
      if(sim.enemies.length!==count || sim.projectiles.length!==count*2) throw Error("Fixture population mismatch");
      if(!Number.isFinite(stats.calls)||stats.calls<=0) throw Error("Renderer emitted no draw calls");
      if([...intervals,...submits].some(v=>!Number.isFinite(v)||v<0)) throw Error("Invalid timing data");
      return {actors:count,projectiles:count*2,visualEvents:sim.visualEvents.length,samples,
        frameIntervalMs:{p50:percentile(intervals,.5),p95:percentile(intervals,.95),max:Math.max(...intervals)},
        cpuSubmitMs:{p50:percentile(submits,.5),p95:percentile(submits,.95)},
        maxDrawCalls:Math.max(...calls),...stats};
    }
    try {
      const tiers=[];
      for(const n of [30,60,100]) tiers.push(await sample(n,tiers.length+1,40));
      const recovery=[];
      for(let cycle=4;cycle<=6;cycle++) {
        await sample(30,cycle,8);
        recovery.push(await sample(0,cycle+10,8));
      }
      // Compare warmed empty scenes, not initial pre-allocation. Counts are not total GPU memory.
      const first=recovery[0], last=recovery.at(-1);
      return {schema:1,kind:"RENDER_ONLY_SYNTHETIC_DIAGNOSTIC",seed:"0xA57A",
        environment:{userAgent:navigator.userAgent,width:innerWidth,height:innerHeight,dpr:devicePixelRatio,
          backend:"Chromium SwiftShader (launch flags)",hardwareVerified:false},
        tiers,recovery,resourceGrowth:{geometries:last.geometries-first.geometries,textures:last.textures-first.textures},
        acceptance:"NOT_A_HARDWARE_PERFORMANCE_OR_SOAK_PASS"};
    } finally {view.dispose();}
  });
  const { writeFile, mkdir } = await import("node:fs/promises");
  await mkdir("test-artifacts",{recursive:true});
  await writeFile("test-artifacts/astra-renderer-benchmark.json",JSON.stringify(report,null,2)+"\n");
  console.log("ASTRA_RENDERER_DIAGNOSTIC "+JSON.stringify(report));
  await benchmark.close();
  if(errors.length) throw Error("Benchmark errors:\n"+errors.join("\n"));
  if(report.resourceGrowth.geometries>0||report.resourceGrowth.textures>0)
    throw Error("Warmed empty-scene resource counts grew across reset fixtures.");

} finally {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
