# Decision Record — ASTRA

This is a concise, inspectable record of material decisions, alternatives, evidence, falsifiers and status. It is not a transcript of hidden reasoning.

## D-001 — Isolate the original game

- **Status:** ACCEPTED
- **Decision:** Work on branch `original-roguelite/foundation`, with all new material under `original-roguelite/`.
- **Evidence:** Owner selected a new original game rather than continuing the existing game's mechanics. The branch was created from main commit `cef566ae3e4fc2050077f8f211b3741982b21c4a`.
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

## D-009 — B1 shared-simulation gameplay comparison (2026-11-28)
- **Status:** RULE_AND_SCRIPTED_DIAGNOSTIC_VERIFIED_IN_SCOPE / HUMAN_EXPERIENCE_OPEN. No production mechanic change. Follows [Studio production guide B1](../studio/PRODUCTION_GUIDE.md). The earlier static geometry lab has a separate mark action; production shot marks for free. Compare actual rules before claiming tactical value.
- **Alternatives:** direct12, direct16 (damage sensitivity, not matched power), current, commitment (0.64s firing lock after link). Considered separate mark mode, energy resource, or wind-up. Choose reversible firing lock as an experimental candidate because it changes one existing timer, does not add a new input or resource system; it may undermine flow and is not assumed better. Retain current for now rather than ship C.
- **Implementation/evidence:** [gameplay-comparison.mjs](../tests/gameplay-comparison.mjs) exact commit 5c1ddcde4af640e16acdf049593372fa8c6b40dc, blob fe538aa8b53b6ead50d8be353c9b602ceed4a953. Imports actual simulation c04d3edcef974a2b8023f7016db0cdc60dbe41fd and sim-core 8c07fe2dd59d7e0b65eeeed7a337a75f4dac27f8. Only experiment subclass overrides mark/spawn/upgrade behavior and optional shot lock; no production changes. Fixed spawn plan with separate RNG and matched prefix, no upgrades, 30s, seeds 17/41/93, clustered/sparse/mixed, nearest and spread/wait-for-three policies. 72 rows; direct policies duplicate (not 72 independent observations); no population cap in scripted plan. Same model authored fixtures and tests.
- **Execution environment:** executed exact fetched JavaScript logic in connector V8 isolate by stripping module import/export syntax and returning report instead of console logging; full committed code read back and rerun. Node ESM CLI and exact-head CI NOT_TESTED. Reproduce from project root: `node tests/gameplay-comparison.mjs > gameplay-comparison.json`. No browser/human playtest in this round.
- **Independent expected fixture:** two real shots via step() hit stationary bell targets. HP endpoints and outside target: direct12 [66,66,78,78], direct16 [62,62,78,78], current and commitment [46,46,58,78]. The unmarked midpoint took 20 only on link. Immediate shot after link is accepted for current, blocked for commitment; fresh marks expire and subsequent Q rejected. Missing link damage injected in temporary in-memory source correctly failed on independent expected HP. First additional expiry fixture failed because the preceding shot contaminated marks; separated the fixture and reran. No production defect inferred from test setup failure.
- **Nearest strategy means, 9 scripted runs per mode:** direct12 17.56 kills / 65.78 HP / 86.00 shots; direct16 27.44 / 74.78 / 80.00; current 30.00 / 68.33 / 81.44; commitment 27.11 / 66.00 / 67.22. Spread policy current 29.89 kills /71.78 HP /84.22 shots, commitment 28.56 /69.44 /72.78.
- **Layout split, nearest means (3 seeds each):** cluster kills A/B/current/commitment=14.67/32.67/40.67/35.33; sparse=18.67/19.33/19.33/19.33; mixed=19.33/30.33/30.00/26.67. Current unmarked link hits per run clustered 13.33, sparse 0, mixed .33. Mixed HP direct16 78.67 vs current 58.67. These support context-specific area value, but direct damage buff approaches or beats link on some metrics. No evidence of universal commitment improvement. Nearest and spread change both targeting and link threshold; cannot isolate those factors. Bot orbit and aim are simplistic; no held-out seed, full run, upgrade, hardware or human preference proof. Avoid selecting from average kills alone.
- **Decision:** retain current runtime as unaccepted hypothesis. Do not add firing lock to production on this evidence. Reopen D-002 if human use/understanding or matched-power control shows no unique experience. Next: use actual shared simulation in user-facing real-time comparison with equal scenario and independently observed actual input, consider matched power and isolate targeting vs link timing, add held-out layouts; obtain exact playable artifact and human preference. G2/G3/G4 and renderer evidence remain OPEN. Rollback diagnostic only to e25848e; preserve results in Git history.

## D-010 — All build decisions and effects governed by CAOS; real-time gameplay lab (2026-11-28)

**Owner correction and governing source.** The user requires CAOS to govern **all decisions, research, task selection, tool choices and execution operations of Studio construction itself**, not merely architecture documents and finished-game decisions. The existing ChatGPT `cognition-parent-chatgpt-intake` Skill and on-demand parent protocol were actually read in this turn; parent remains read-only. CAOS invocation as a Skill is a semantic interactive method, not a native per-action Host/interceptor. Automatic selection in fresh sessions, native call tracing and Host-connected effect gating remain NOT_TESTED. Do not claim universal automatic enforcement from this record.

**Root-cause review.** Previously the Studio already said “every decision via CAOS”, but user corrections show that a written rule and a retrospective justification do not reliably govern *actual* choices. Hypotheses considered: missing parent rules (contradicted by installed Skill), entry not natively selected (no first-party trace), execution lapse (supported), confusing project docs with parent authority (risk), and poor observable outcome tests (supported). Correct the *working behavior* using the existing parent rather than invent a second governance controller, repeated prompt package, or mandatory form/checklist. Counterexample: a purely declarative document change could pass text checks and still require the owner to specify the next professional step.

**Material decisions and challenges (each scoped to owner goal).**
1. **What to build**: choose an actual playable, comparative demonstration of the highest-uncertainty ASTRA mechanism rather than more abstract plans or premature content scale. Alternative: modify production combat immediately (rejected: D-009 only scripted/bot evidence), or extend the static turn-based lab (rejected: different opportunity cost and no real-time inputs). Reopen if user experience is not better, control is unfair, or the lab distracts from the complete Studio.
2. **What to reuse**: subclass the exact existing `Simulation` and use an independent seeded authored encounter plan, not a reimplementation or a new game engine. Direct16 is an *imperfect* sensitivity control, not a fully matched-damage baseline; current and commitment are hypotheses, not winner/loser. No production combat edits.
3. **Presentation choice**: lightweight Canvas2D for a reversible experiment, not the Three.js production renderer. It allows rule/control comparisons without the unresolved G3 renderer bottleneck. Counterexample: it does **not** validate production aesthetics, real 3D occlusion, visual performance or user experience in the actual shipped presentation. Test in original renderer later, before accepting G2/G3.
4. **Evidence and testing**: stable plan across variants, in-scope real `step()` attacks, marking, line damage, expiry, firing lock, death and restart; explicit negative/neighbor checks. True browser inputs in offline Chromium required beyond mocked DOM. Aborted runs must not be presented as scored outcomes; human preference remains OPEN. No green self-rating substitutes an owner-visible game.
5. **Packaging/tool choice**: reuse pinned project esbuild/Playwright and existing GitHub CI, adding an isolated gameplay-lab job rather than tying the artifact to the production renderer benchmark. Cost: another Chromium install/run on branch pushes, acceptable only while it yields independently useful playtest evidence; re-evaluate duplicate CI cost and consolidate if stable. Artifact expires after 30 days, reproducible source stays in Git.
6. **Execution and corrective loops**: a 30s spawn test originally inferred failure from death without input; corrected by making the player invulnerable *only for the fixed-plan test*, not changing gameplay. A temporary DOM mock omitted canvas dimensions; corrected the mock, then actual shot count observed. Offline builder syntax review caught an incorrectly escaped regular expression; source fixed and re-parsed before CI. No failed fixture is called a production bug. Keep re-checking the chosen testing method itself.

**Real effects and evidence.** Isolated files: `studio/labs/realtime-sim.js` and `realtime-ui.js`, `realtime-ab.html`, `build-realtime-lab.mjs`, `tests/realtime-lab.test.mjs`, `tests/realtime-browser-smoke.mjs`, and one independent `.github/workflows/astra-prototype.yml` job. The module test body was executed against exact repo Simulation bytes in a JS isolate (five cases PASS, node:test/assert approximated; native Node entry NOT_TESTED); a DOM/Canvas mock with exact simulation and UI bytes observed 2 real spawned shots, pause stability, resume, aborted-run non-scoring, variant switching. This is **not** true Chromium output. Syntax parsing of builder, sim, and UI PASS. Source content readback required after final commit. Lab packaging and Chromium run are configured but exact-head CI/artifact not independently retrieved; not PASS. These observations cannot establish fun.

**Acceptance and falsifiers.** On an authorized, actual build: start via real pointer/keyboard, shoot, pause/resume, exit without score, mode switch, stable same-seed encounter, mark/link effect, no browser exceptions or external resources; compare with direct control on two orders and held-out layouts, observe player explanations and voluntary skill use, then real ASTRA 3D acceptance. A failure returns to earliest contradicted design premise. Rollback this isolated experiment to prior baseline `073f3a4e6080507ed967679fb60542b8124babc1`; do not delete D-009 historical evidence. G2/G3 stay OPEN. Every next edit, reuse/remove/defer decision, CI remediation and report still requires the same CAOS decision/effect loops; this record is **evidence of a bounded attempt**, not a guarantee that all future decisions are mechanically intercepted.

## D-011 — Actual verified artifact and private Studio Skill (2026-11-28)

**Goal correction:** Owner rejects interim document/code submissions as completed deliverables and wants the finished, tested, usable result. Do not continue sending staged "we are planning" outputs as if deliverable. Scope this acceptance to the **isolated mechanic-lab and Studio ChatGPT Skill release**; it does not waive G2/G3, player acceptance, or prove the entire cross-genre studio.

**Decision/alternatives:** Existing unverified files and the earlier no-head Actions artifact query were insufficient. Compared (a) promise later artifact, (b) rely on historical CI, (c) assemble the self-contained executable from the project's actual simulation, independently run native tests and real browser, fix observed faults, and commit the source-reproducible artifact. Chose (c). For reusable Studio chat entry, compared docs-only/manual recall versus a small domain skill using the *existing* CAOS parent; chose one PRIVATE skills-only plugin (not a second CAOS or Host), with no automatic activation claim. No production engine rewrite, public deployment, or paid service.

**Actual effects and readback:** The committed single-file [ASTRA_Realtime_AB_Lab.html](../dist/ASTRA_Realtime_AB_Lab.html) has Git blob `a7e502665171fdd960edc95244b14c32f86801dd`, 37,919 UTF-8 bytes and SHA-256 `0d1f503b2833e17b5658ccfe20f5ee80002fb7641de2837c1c6f361cb4495675`. The original project simulation/renderer are unchanged. The revised [builder](../build-realtime-lab.mjs) uses native Node only, closes the four known local module dependencies, rejects unexpected imports, and builds exactly the committed byte sequence. A hosted isolated Node process ran `node --test tests/realtime-lab.test.mjs`: **5 tests PASS, 0 FAIL**; the same Node process ran `node build-realtime-lab.mjs`: rebuilt HTML bytes and SHA-256 matched the committed version exactly. This is stronger than the earlier V8 approximation, which remains historical evidence only.
 
Real Playwright/Chromium session (hosted sandbox): [setContent HTML] actual pointer shooting (direct3, starline2), mode and scenario selection, non-linking direct control, clock pause/resume, incomplete-run exit not counted, restart immediacy, no external HTTP requests, no page/console errors: PASS. Separate real browser **file://** navigation directly opened the standalone HTML, started via actual click, fired 3 shots through mouse, paused clock, saw no external request or runtime error: PASS. A 30,000ms virtual clock / no-input run ended legitimately in death at approximately 16.8s and recorded the result in the UI. The rendered screenshot was visually inspected as a **readable but intentionally basic 2D experimental interface**, not as finished game art. An earlier real-browser check caught stale HUD after restart; source fixed to synchronize immediately. A test attempt that reused the same page after setContent retained old script context; its harness was reset to about:blank before further runs. Both failures were traced before changing rules, rather than counted as game bugs.

**Studio Skill effect:** created owner-private `game-studio-chatgpt` v0.1.0, plugin ID `plugins_6b0a9e6f45048191bf2672dccf1c0c7b`, release `pluginrel_6b0a9e71cd5c8191b8777b5537c7e5ab` at https://chatgpt.com/plugins/plugins_6b0a9e6f45048191bf2672dccf1c0c7b . All seven package files and their contents were retrieved after creation (CAOS domain interaction, game design, production, tests, cold source recovery); PRIVATE scope confirmed. This **does not imply installed skill selection in a new conversation**: the installed skills list had not yet shown this new skill when checked. A user installation/connection remains required. Parent cognition-agent-os remains read-only.

**Remaining explicit gates:** Exact latest GitHub Actions push-run and its artifact are unavailable through the PR-only query; no CI PASS is claimed. Human user preference, true player testing, external target device, accepted ASTRA visual/audio/engine/ten-minute performance, and independent cross-game Studio transfer are NOT_TESTED/OPEN. Direct16 sensitivity is not a power-matched causal control. Owner decides if the experience meets the game goal, but model should continue technical remediation autonomously. The standalone experiment is **delivered and verified within its limited test purpose**; the overall game and Studio full capability are NOT_READY, not relabeled as finished.

**Rollback & learning:** preserve original main and ASTRA prototype. Revert the generated lab and its documentation as one unit if it adds no owner value, without rewriting historic results; revisit whether one private domain Skill reduces repeated owner correction in an actual cold chat. Do not create new CAOS controller, ledger or artifact report for each test. Every subsequent construction choice and effect still follows the existing parent decision/execute/readback loop rather than claiming native enforcement.
