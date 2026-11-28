import {chromium} from "playwright";
import {pathToFileURL} from "node:url";
import path from "node:path";
import {mkdir} from "node:fs/promises";
const browser=await chromium.launch({headless:true,args:["--enable-webgl","--ignore-gpu-blocklist","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,offline:true});
 const page=await context.newPage(), errors=[], network=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
 await page.goto(pathToFileURL(path.resolve("dist/ASTRA_Starline_Trial.html")).href);
 await page.locator("#start-button").click();
 await page.waitForTimeout(900);
 if(!await page.locator("#hud").isVisible())throw Error("Offline HUD did not open");
 await page.keyboard.down("KeyD");await page.waitForTimeout(250);await page.keyboard.up("KeyD");
 await page.keyboard.press("Space");
 await page.mouse.move(740,370);await page.mouse.down();await page.waitForTimeout(250);await page.mouse.up();
 await page.keyboard.press("F3");
 await mkdir("test-artifacts",{recursive:true});
 await page.screenshot({path:"test-artifacts/astra-offline-combat.png"});
 await page.keyboard.press("Escape");
 if(!await page.locator("#pause-screen").isVisible())throw Error("Offline pause failed");
 await page.locator("#resume-button").click();
 if(errors.length||network.length)throw Error(JSON.stringify({errors,network}));
 console.log("OFFLINE_FILE_SMOKE_PASS: start, movement input, fire, dash, pause, resume; no HTTP requests or page errors");
}finally{await browser.close();}