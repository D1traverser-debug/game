# Research Register — ASTRA

Research is recorded as source → claim → limitation → transfer condition. A search result is not equivalent to full semantic study.

## Engine and rendering

### Three.js r187
- **Source:** [Three.js npm package](https://www.npmjs.com/package/three?activeTab=versions); [WebGLRenderer docs](https://threejs.org/docs/pages/WebGLRenderer.html); [InstancedMesh docs](https://threejs.org/docs/pages/InstancedMesh.html).
- **Observed:** npm reports 0.187.0 as the latest release at research time. WebGLRenderer uses WebGL 2. InstancedMesh reduces draw calls for repeated geometry/material. Renderer statistics expose calls, triangles, geometries and textures.
- **Does not prove:** our scene will reach 60 FPS or be compatible with every device.
- **Transfer:** pin r187; use WebGLRenderer; benchmark on the actual scene; keep GPU resource counts bounded.

### Three.js performance and cleanup
- **Sources:** [Optimize Lots of Objects](https://threejs.org/manual/pages/optimize-lots-of-objects.html); [How to dispose of objects](https://threejs.org/manual/pages/how-to-dispose-of-objects.html); [Responsive design](https://threejs.org/manual/pages/responsive.html).
- **Observed:** merging repeated static geometry can substantially reduce draw calls; InstancedMesh is appropriate for repeated geometry; resources require explicit disposal; full device pixel ratio is not always appropriate for heavy scenes.
- **Does not prove:** a particular draw-call budget or resolution cap is universally optimal.
- **Transfer:** merge/instance, cap pixel ratio, pool transient effects, and measure renderer.info plus frame time.

### Phaser 4
- **Source:** [Phaser 4 docs](https://phaser.io/oss/docs/); [Phaser 4 rendering concepts](https://phaser.io/tutorials/phaser-4-rendering-concepts).
- **Observed:** Phaser describes itself as a 2D HTML5 framework; its rendering architecture focuses on quads, batching, texture atlases and WebGL.
- **Does not prove:** Phaser cannot be used with a separate 3D renderer; it simply does not provide the native 3D diorama required by this concept.
- **Transfer:** keep as a 2D-game alternative, not the first renderer for this 3D scene.

### PixiJS 8
- **Source:** [Rendering](https://pixijs.com/8.x/guides/components/renderers); [Performance Tips](https://pixijs.com/8.x/guides/concepts/performance-tips).
- **Observed:** WebGL/WebGL2 is the recommended stable renderer; WebGPU is still experimental; sprite sheets, batching, object grouping and avoiding excessive filters/masks matter.
- **Does not prove:** PixiJS will outperform Three.js for our specific scene or deliver the desired spatial look without custom work.
- **Transfer:** fallback benchmark if 3D fails; preserve simulation API and present the world as layered 2D/2.5D.

### Godot 4 Web
- **Source:** [Godot web export documentation](https://docs.godotengine.org/en/latest/tutorials/export/exporting_for_web.html).
- **Observed:** Web export requires WebAssembly and WebGL 2; multithreading has cross-origin-isolation/header requirements; Forward+/Mobile renderers are not available for web export.
- **Does not prove:** Godot is unsuitable for all browser games.
- **Transfer:** viable if the product later prioritizes editor-driven content or native exports; not selected for the first browser-first proof.

### OffscreenCanvas
- **Source:** [MDN OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas).
- **Observed:** canvas rendering can run in workers, decoupling it from the DOM/main thread; support is broadly available but details vary.
- **Does not prove:** moving rendering to a worker automatically makes a game faster; the renderer/framework must support that architecture.
- **Transfer:** consider worker-based simulation or rendering only after profiling identifies main-thread contention.

## Combat and encounter design

### Tenjutsu / Dead Cells designer development logs
- **Source:** [Sébastien Bénard — Tenjutsu devlog 2](https://deepnight.net/author/deepnight/).
- **Observed:** the designer identifies weapon variety, tight controls and one-versus-many combat as core pillars; he also describes the difficulty of making procedural multi-enemy encounters readable and fair.
- **Does not prove:** those pillars are the only valid action-roguelite design or that our constellation mechanic is fun.
- **Transfer:** every enemy/upgrade must create a distinct tactical decision; combat readability is a first-class gate.

### Dead Cells procedural level design
- **Sources:** [Sébastien Bénard — Level Design of Dead Cells](https://deepnight.net/author/deepnight/); [Ars Technica War Stories](https://arstechnica.com/gaming/2019/07/war-stories-designing-dead-cells-was-a-marriage-of-man-and-machine/); [PC Games Insider interview](https://www.pcgamesinsider.biz/indie-interview/66988/how-motion-twin-stopped-dead-cells-being-just-another-roguelike-pixel-art-metroi/).
- **Observed:** Dead Cells moved toward hand-designed room chunks linked by procedural composition; enemy combinations also required fairness constraints.
- **Does not prove:** a particular room graph is correct for our arena-based game.
- **Transfer:** author encounter modules and combine them with explicit constraints; test enemy combinations.

### Spelunky generation
- **Sources:** [GameDesign.gg procedural generation guide](https://gamedesign.gg/articles/procedural-generation-for-level-designers/); [Procedural Storytelling in Game Design preview](https://api.pageplace.de/preview/DT0400.9780429948596_A36808950/preview-9780429948596_A36808950.pdf).
- **Observed:** the classic pattern establishes a guaranteed route through a room grid, then selects authored room templates and decorates variable slots.
- **Does not prove:** a 4x4 platformer grid should be copied into ASTRA.
- **Transfer:** generate valid structure first; vary authored modules second; add hazards/enemies only after spatial constraints pass.

### Readability and telegraphs
- **Source:** [Haaga-Helia study: Readability and Designing for Attributable Failure](https://www.finna.fi/Record/theseus_haagahelia.10024_900621?lng=en-gb).
- **Observed:** the study proposes measurable checks for telegraph windows, contrast, VFX occlusion, restart latency and whether players can explain their first death.
- **Does not prove:** its numeric thresholds are universal laws.
- **Transfer:** use its metrics as test prompts; establish our own values through observed playtests.

## Research coverage status

- **INVENTORIED:** sources listed above.
- **ORIGINAL_SOURCE_OPENED:** Three.js, Phaser, PixiJS, Godot and MDN documentation; developer logs and secondary level-design sources.
- **CLAIM_EXTRACTED:** renderer constraints, performance practices, encounter fairness and procedural-generation lessons.
- **SEMANTICALLY_AUDITED:** only the claims stated above; no claim is made that every source or every implementation detail has been exhaustively studied.
- **APPLIED_TO_CASE:** provisional engine, combat, encounter and quality-gate decisions recorded.
- **EXPERIMENTALLY_TESTED:** not yet.
- **OWNER_ACCEPTED:** the owner has accepted project B; no specific art or mechanic has been playtest-approved.

## Owner-shared case — 16 open-source game-development tools (2026-11-28)

- Source: [BeyondTheBoxCN exact post](https://x.com/BeyondTheBoxCN/status/2126262257667420407), [original demonstration](https://x.com/0xwhrrari/status/2125600133131665660), [exact-ID JSON mirror](https://api.fxtwitter.com/BeyondTheBoxCN/status/2126262257667420407).
- Evidence: exact post recovered through Parallel fetch and mirror ID match after ordinary web access failed. Text describes an open-source toolchain spanning engine, physics, art, level editing, audio, narrative and networking. Video frames and original long article not independently inspected. Author claims about demonstration performance are not benchmarks.
- Maturity: INVENTORIED; selected official repositories opened; transfer hypotheses only, not dependency adoption.

| Tool / upstream | ASTRA decision hypothesis |
|---|---|
| [Godot](https://github.com/godotengine/godot) | Alternative editor-driven engine; web/offline packaging and migration costs must be tested first. |
| [Godot MCP](https://github.com/Coding-Solo/godot-mcp) | Learn editor/run/debug automation pattern; cannot assume usable from current runtime or require Godot solely for MCP. |
| [Phaser](https://github.com/phaserjs/phaser) | 2D/2.5D fallback comparator; no automatic fidelity guarantee. |
| [Bevy](https://github.com/bevyengine/bevy) | Rust engine; defer due to different stack, web delivery risk and migration cost. |
| [Babylon.js](https://github.com/BabylonJS/Babylon.js) | Candidate integrated browser 3D engine; compare against Three.js under identical scene, resolution and actor workload before replacement. |
| [Rapier](https://github.com/dimforge/rapier) | Candidate if spatial collision or rigid-body needs justify it; existing circle/segment combat is not a demonstrated physics bottleneck. |
| [Jolt](https://github.com/jrouwe/JoltPhysics) | Rigid-body option; defer until actual requirement. |
| [Matter.js](https://github.com/liabru/matter-js) | 2D rigid-body option; defer unless gameplay requires it. |
| [Pixelorama](https://github.com/Orama-Interactive/Pixelorama) | Sprite art/animation authoring option for 2D fallback or sprite effects, not a mandatory pixel-art direction. |
| [Blockbench](https://github.com/JannisX11/blockbench) | High-priority authored low-poly model/animation experiment, using original assets exported to glTF. Compare in-game silhouette and cost with current primitive models. |
| [LDtk](https://github.com/deepnight/ldtk) | Study authored encounter layout/data pipeline; defer integration until multi-room scope. |
| [Howler.js](https://github.com/goldfire/howler.js) | Candidate audio playback/voice management; offline bundling, browser user-gesture, concurrency and pause/restart tests required. |
| [jsfxr](https://github.com/chr15m/jsfxr) | Candidate authoring tool for short synthesized sounds; export assets rather than adding runtime dependency by default; evaluate fit to art direction. |
| [Ink](https://github.com/inkle/ink) | Narrative branching tool; defer until narrative requirement. |
| [Colyseus](https://github.com/colyseus/colyseus) | Multiplayer backend; outside current single-player scope. |
| [Nakama](https://github.com/heroiclabs/nakama) | Online services; outside current scope. |

### Root-cause and bounded experiment
Current renderer source creates multi-mesh primitive enemy/hero models. Better rendering libraries alone do not establish authored art quality, and adding physics/networking cannot fix frame time without measurement. The useful transferable principle is to separate reusable production infrastructure from game-specific gameplay and art direction; compare reuse, custom implementation and no-change against evidence, license, offline build, maintenance and acceptance constraints.

First recover G3 diagnostic and offline artifact. Then evaluate one authored hero/enemy asset in the existing renderer against the primitive control at the actual camera scale: silhouette/readability, animation continuity, asset bytes, draw calls, triangles, P95 and offline delivery. Keep simulation/seed fixed. If no improvement or budget regression, reject or revise asset approach. If rendering remains a bottleneck, compare equivalent Babylon and layered 2D candidates; do not change multiple axes at once. Audio proof is a separate slice after visual/performance bottleneck evidence. Verify upstream licenses at pinned versions before any bundling; no installs or external runtime dependencies adopted by this entry.

Recovery lesson: direct-source transport failure is not missing evidence; use exact-ID alternate fetch, public mirror, identity match and distinguish post text from media inspection. Preserve failure evidence and do not substitute another post from the same account.
