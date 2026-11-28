# Decision Record — ASTRA

This is a concise, inspectable record of material decisions, alternatives, evidence, falsifiers and status. It is not a transcript of hidden reasoning.

## D-001 — Isolate the original game

- **Status:** ACCEPTED
- **Decision:** Work on branch \`original-roguelite/foundation\`, with all new material under \`original-roguelite/\`.
- **Evidence:** Owner selected a new original game rather than continuing the existing game's mechanics. The branch was created from main commit \`cef566ae3e4fc2050077f8f211b3741982b21c4a\`.
- **Alternatives:** Modify existing game in place; create a separate repository; create an isolated branch and directory.
- **Why selected:** Existing repo write permissions are available; a branch isolates work from main and preserves the existing game. A dedicated repository remains a later split option.
- **Falsifier:** Any change to main or the original game's files; any requirement that cannot be isolated in the branch.
- **Rollback:** Delete the branch; main remains unchanged.

## D-002 — Select a core game hypothesis, not a full content plan

- **Status:** PROVISIONAL / TEST REQUIRED
- **Decision:** Working concept **ASTRA**: a floating-observatory action roguelite built around marking enemies with star anchors and connecting them into damaging constellation lines/areas.
- **Alternatives compared:**
  - **Orbitweaver / Starline:** mark targets, connect moving anchors, shape combat space.
  - **Verdant Circuit:** plant seeds and grow temporary battlefield geometry.
  - **Echo Duel:** attacks create delayed echoes that replay after a time offset.
- **Heuristic comparison (1–5; not empirical):**

| Criterion | Weight | Starline | Verdant | Echo |
|---|---:|---:|---:|---:|
| Immediate action readability | 20% | 4 | 3 | 3 |
| Build variation potential | 20% | 5 | 4 | 4 |
| Visual identity | 15% | 5 | 4 | 4 |
| Prototype feasibility | 15% | 4 | 3 | 2 |
| Skill expression | 15% | 5 | 4 | 4 |
| Browser performance headroom | 15% | 4 | 4 | 4 |
| **Weighted score** | **100%** | **4.45** | **3.65** | **3.50** |

- **Why selected:** Starline combines active aiming, target selection, spatial positioning and visible build modifiers. Its core mechanic can be tested with very few assets.
- **Counterargument:** Moving anchors and multiple line effects may create visual clutter, and the mechanic may be slower or less satisfying than direct weapon combat.
- **Falsifier:** In a short playable test, players cannot understand the mark/link loop without explanation, ignore the constellation action, or find it less satisfying than a plain attack/dash baseline.
- **Rollback:** Replace the core mechanic before content production; do not preserve it merely because code has been written.

## D-003 — Provisional renderer and engine route

- **Status:** CONDITIONAL / BENCHMARK REQUIRED
- **Decision:** Prototype with **Three.js r187, WebGLRenderer, orthographic camera** for a real 3D diorama with a 2D-plane combat simulation.
- **Alternatives:**
  - **Phaser 4:** mature browser-first 2D game framework; not a native 3D renderer.
  - **PixiJS 8:** production-oriented 2D GPU renderer; WebGL is recommended, WebGPU remains experimental. Better fallback if 2D layered art wins.
  - **Three.js:** best match for a true low-poly 2.5D scene; rendering is flexible but game systems and performance discipline must be built by us.
  - **Godot 4 Web:** full editor/engine, but web export requires WebAssembly and WebGL 2; web threading has deployment-header constraints and the web renderer is not the engine's full desktop renderer.
- **Evidence:** Phaser describes itself as a 2D framework; PixiJS recommends WebGL for production; Three.js WebGLRenderer uses WebGL 2 and supports instancing/statistics; Godot documents web export constraints. See research register.
- **Why selected:** The visual premise depends on spatial depth, an orthographic miniature environment and low-poly 3D props. Three.js is the closest fit without a heavyweight game-engine export pipeline.
- **Counterargument:** The user's previous Three.js browser experience was laggy. A correct engine choice does not guarantee a fast game.
- **Required benchmark:** fixed camera; one arena; player; 30/60/100 moving actors; projectiles; links; VFX; browser frame-time and renderer statistics. Compare target scene against a PixiJS layered 2.5D fallback if Three.js misses the gate.
- **Falsifier:** sustained frame-time exceeds budget on the reference desktop, draw calls or GPU memory grow without bound, or the 3D art does not improve perceived quality enough to justify complexity.
- **Rollback:** move to PixiJS 8 layered 2.5D; retain the gameplay simulation API.

## D-004 — Separate simulation from rendering

- **Status:** ACCEPTED AS ARCHITECTURE HYPOTHESIS
- **Decision:** Simulate combat on an XZ plane with fixed timestep; render the result in Three.js.
- **Why:** Game rules must be testable without a renderer and remain reusable if the rendering engine changes.
- **Falsifier:** Measured complexity shows the abstraction introduces more defects/cost than it removes.
- **Rollback:** simplify interfaces without coupling combat rules to scene objects.

## D-005 — Hybrid encounter generation

- **Status:** ACCEPTED AS DESIGN RULE
- **Decision:** Hand-author arena modules and encounter patterns; use seeded constrained composition for route variation and enemy mixes.
- **Evidence:** Dead Cells' lead designer described moving away from meaningless fully random layouts toward hand-designed rooms connected by an algorithm; enemy combinations also require fairness constraints. Spelunky's generation demonstrates establishing a solvable path before decorating template rooms.
- **Falsifier:** Hand-authored modules become repetitive or constrained generation cannot produce enough valid combinations.
- **Rollback:** expand the authored module library before loosening constraints.

## D-006 — Prove combat before content scale

- **Status:** ACCEPTED
- **Decision:** First milestone is a compact combat-feel prototype. Do not build a large upgrade tree, multiple biomes or long meta-progression before its core loop passes.
- **Evidence:** Developer postmortems stress distinct weapon behaviour, responsive controls and readable one-versus-many combat; the current project has no empirical proof of this mechanic yet.
- **Falsifier:** The small prototype does not expose the actual risks; then enlarge only the test needed to isolate them.
- **Rollback:** return to the earliest failed design or technical gate.

## D-007 — Initial performance guardrails

- **Status:** PROPOSED / NOT MEASURED
- **Desktop target:** 60 FPS, P95 frame time <= 16.7 ms at 1920x1080 CSS viewport, DPR capped at 1.25 for the first test.
- **Initial stress cases:** 30 / 60 / 100 moving actors, 100 / 250 / 500 active projectiles/effects, repeated restart and 10-minute soak.
- **Initial renderer guardrails:** <= 120 draw calls in the combat scene, bounded geometry/texture counts, no per-frame geometry/material creation, no unbounded allocations.
- **Important:** These are project acceptance targets, not claims about achieved performance or universal hardware guarantees. Record actual device, browser, GPU, resolution and run length.

## D-008 — Build upgrades around behaviour changes

- **Status:** PROVISIONAL
- **Decision:** Prioritize modifiers that change constellation geometry or combat decisions (fork, pull, echo, slow, burst) over a large list of flat stat bonuses.
- **Falsifier:** Players cannot distinguish builds in blind clips or the modifiers do not change the best tactical decision.
- **Rollback:** reduce the pool and redesign modifiers; do not inflate numbers to fake variety.