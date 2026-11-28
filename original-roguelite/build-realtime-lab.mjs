import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";

// This small, dependency-free source closure uses exactly four repository JS
// modules. It is not a generic JS bundler; fail closed on unexpected imports.
const sourceFiles = [
  "prototype/src/sim-core.js",
  "prototype/src/simulation.js",
  "studio/labs/realtime-sim.js",
  "studio/labs/realtime-ui.js"
];
const source = await Promise.all(sourceFiles.map(p => readFile(p, "utf8")));
for (let i=0;i<source.length;i++) {
  const lines=[...source[i].matchAll(/^import[^\n]*\n/gm)].map(m=>m[0]);
  const expected=[0,1,2,1][i];
  if(lines.length!==expected) throw Error("Unexpected module dependency count: "+sourceFiles[i]);
}
const js=source.map(text=>text.replace(/^import[^\n]*\n/gm,"").replace(/\bexport /g,"")).join("\n\n");
if(/\b(?:import|export)\s+.*\bfrom\b|\bexport\s+(?:const|class|function)\b/m.test(js))
  throw Error("Unresolved module import/export");
new Function(js); // Parse before writing; no runtime execution or external code.
const template=await readFile("studio/labs/realtime-ab.html","utf8");
const slot="<!--LAB_SCRIPT-->";
if(template.split(slot).length!==2) throw Error("Exactly one script slot required");
const output=template.replace(slot,"<script>\n"+js.replace(/<\/script/gi,"<\\/script")+"\n</script>");
if(output.includes(slot)||/<script[^>]+src\s*=|<link[^>]+href\s*=\s*["']https?:/i.test(output))
  throw Error("Unbundled external references");
const target="dist/ASTRA_Realtime_AB_Lab.html";
await mkdir("dist",{recursive:true});
await writeFile(target,output,"utf8");
const hash=createHash("sha256").update(output).digest("hex");
console.log(JSON.stringify({target,bytes:Buffer.byteLength(output),sha256:hash,sourceFiles}));
