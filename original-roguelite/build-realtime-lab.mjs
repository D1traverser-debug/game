import { build } from "esbuild";
import { readFile, writeFile, mkdir } from "node:fs/promises";

const source="studio/labs/realtime-ab.html",target="dist/ASTRA_Realtime_AB_Lab.html";
const html=await readFile(source,"utf8");
const slot="<!--LAB_SCRIPT-->";
if(html.split(slot).length!==2)throw Error("Exactly one lab script slot is required");
const bundled=await build({
  entryPoints:["studio/labs/realtime-ui.js"],bundle:true,write:false,format:"iife",
  platform:"browser",target:"es2020",minify:true,legalComments:"none"
});
if(bundled.outputFiles.length!==1)throw Error("Unexpected JS output");
const code=bundled.outputFiles[0].text.replace(/<\\/script/gi,"<\\\\/script");
const output=html.replace(slot,"<script>\n"+code+"\n</script>");
if(output.includes(slot)||/<script[^>]*\\bsrc=|<link[^>]*\\bhref=(?!["']data:)/i.test(output)) {
  throw Error("Lab HTML still references external scripts or styles");
}
await mkdir("dist",{recursive:true});
await writeFile(target,output,"utf8");
console.log("Built",target,"bytes",Buffer.byteLength(output));
