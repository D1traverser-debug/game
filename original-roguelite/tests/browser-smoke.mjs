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
} finally {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
