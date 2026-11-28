# Game Studio — working capability entrypoint
Status: IN_BUILD / partial capability evidence. Architecture: [domain contract](../docs/GAME_STUDIO_ARCHITECTURE.md). CAOS parent remains read-only. This is a lightweight domain entrypoint, NOT a runtime agent, installed skill, project registry or second control plane.

## Entry and task combination
1. Recover complete owner goal, corrections, exact project/revision, existing tools/knowledge and unresolved outcomes from the native project. If the task is Studio construction, this entry applies; if ASTRA or the legacy game, use that project's own README/state/tests. Never turn a temporary task into a durable project without authorization.
2. Identify the actual desired deliverable and unknowns; choose relevant capability cards below by evidence, not keywords alone. Include necessary neighboring disciplines when their omissions affect the outcome. No requirement to run irrelevant phases.
3. At every decision and action use CAOS's existing goal/competing explanation/source learning/comparison/falsifier/effect/readback/independent-result loop. Reopen the causal decision when evidence fails. Do not claim CAOS native execution merely from reading instructions.
4. Preserve decisions and failed cases in existing project evidence; use this entry only for methods that can transfer. No additional ledger. Deliver actual requested work, not a route label.

## Capability cards — first working contracts
These cards specify callable professional work boundaries. Except the scoped browser probe, they are CONTRACT_ONLY until real task results demonstrate them. The artifact can be a section of an existing file, executable change or evidence; no mandatory document proliferation.

| Capability | Input and professional method | Deliverable / independent check / escalation |
|---|---|---|
| Product / creativity | Goal, audience and platform; compare experience promises and playable precedents, scope, feasibility; challenge first concept | Falsifiable concept and acceptance clauses; playtest against alternative/control; reopen premise if experience fails |
| Game design | Desired player decisions; map controls, feedback, rules, meaningful variation, risks; use smallest playable hypothesis | Playable rule slice, input trace, failure attribution and build/encounter alternatives; compare with plain control rather than judging design prose |
| Art / technical art | Actual camera, target frame, screen scale, reference rights and performance budget; compare original authored mesh, 2D layers, procedural methods | Source asset, import/build derivative, screenshot/animation at game scale, format and cost evidence; separate asset quality from scene composition and engine overhead |
| Audio | Cue/feedback priority, device constraints and visual rhythm; audition synthesized/original/licensed assets and mixing routes | Playable cues with trigger/latency, concurrency, pause/resume and mute behavior; independent listening, no audio PASS from file existence |
| Engineering | Target delivery, platform, current code/profile and gameplay invariants; compare reuse/adapt/replace/remove/build | Working source and tests; actual build/runtime traces, profiling, rollback; don't force physics, ECS, 3D or a renderer change without need |
| Content production | Proven core loop, art direction and import constraints; author representative source asset or encounter first, validate before batch | Reproducible authoring/export, versioned source/rights, runtime import and quality budget; reject batch when exemplar fails |
| Verification | Exact artifact, user-facing scenario, negative cases, independent criteria; select real input, deterministic test, controlled screenshot, actual hardware or owner playtest as appropriate | Scoped evidence, exact hash/device, failures/unknowns; executable browser probe below. Never infer aesthetics, fun or release acceptance from tests |
| Production / continuity | Native project state, dependency risks and effect permissions; choose smallest goal-causal slice and rollback point | Real deliverable, updated native evidence, exact readback, recovery action; no parallel project ledger or unauthorized publish |

## Professional source-grounded starting points
- [Three.js Optimize Lots of Objects](https://threejs.org/manual/pages/optimize-lots-of-objects.html): mesh and draw submission overhead, merging as a candidate. Test real scene before replacing renderer.
- [Godot 3D import formats](https://docs.godotengine.org/en/latest/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html), [import configuration](https://docs.godotengine.org/en/latest/tutorials/assets_pipeline/importing_3d_scenes/import_configuration.html): source/imported derivatives and geometry/material settings. Transfer the authoring boundary, not mandatory Godot.
- [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator): actual format issue report and statistics, not appearance oracle. Use official validator rather than building a partial substitute if needed.
- [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots): fixed environment screenshot comparison; actual image review still required. Use existing installed Playwright for input/DOM checks rather than create a browser engine.
- Broader 16-tool inventory and provenance: [project research register](../docs/RESEARCH_REGISTER.md). Verify pinned tool source/license/access before integrating; no install/adoption implied.
- Knowledge promotion: original mechanism + applicability and counterexample + actual scoped result + independent transfer test. The cards are provisional and do not promote these references to universal requirements.

## Executable first capability: browser delivery evidence
Files: [browser_probe.py](browser_probe.py), [test_browser_probe.py](test_browser_probe.py). The probe takes a project-owned exercise callback, explicit scenario, actual HTML artifact, optional Chromium path/screenshot. It hashes exact input bytes; launches isolated headless Chromium in offline mode; observes requests, page/console errors and unexpected pages; runs callback; records scope and loading mode, browser, viewport, results, errors and artifact hash. No general gameplay oracle or security sandbox: only use authorized trusted local test artifacts. Callback must independently assert actual player-observable outcomes; a nonempty dictionary alone does not prove truth. Monitor scope is observed browser requests during scenario, not exhaustive network/security audit. Optional screenshot requires visual inspection.

From original-roguelite/studio, with Python and existing Playwright/Chromium:
    CHROMIUM_PATH=/usr/bin/chromium python -m unittest -v test_browser_probe.py
On Windows set CHROMIUM_PATH appropriately or use Playwright's already-installed Chromium. No automatic installs or paid tools.

Mode file requires actual file:// open, default; mode memory uses UTF-8 source in about:blank with set_content for local test fixtures only, cannot prove file:// semantics, real deployment or relative dependencies. Never bypass administrator policies. A blocked browser launch/navigation is not a game defect; preserve BLOCKED/NOT_TESTED. External requests blocked and observed during scenario are failures for an offline contract.

## Actual evidence 2026-11-28
Local Linux Chromium 144.0.7559.96 / Python Playwright 1.57.0, viewport 1280x720, DPR 1, headless. No install.
- First file:// run hit ERR_BLOCKED_BY_ADMINISTRATOR before gameplay. Alternate route-fulfilled navigation also blocked. Final direct local-memory fixture testing (no external navigation) is a distinct mode; exact file mode rechecked and returned BLOCKED with file_open NOT_TESTED.
- Actual test command above: 5 tests PASS (9.157s). Positive: input start, boundary, win, restart and no owner/hardware PASS; negative: incorrect game logic, external image request, page exception, empty result all rejected. Test is a synthetic small 2D puzzle, not a full game or independent human assessment. Same-model implementation/test design disclosed.
- Exact tested Git blob identities: browser_probe.py 28b2eef9174d451000fdb47241dc7fa54abad326; test_browser_probe.py 4df7ef77320887a7c26b993042faef920712575c. Local SHA256 respectively 6d747f501da85c710a7d77bdbcbe06e52bfbf1c5e9b6ea45007b3cc7529aa556 and 080b2e1ba1cb84f8fba0c78dd33f51dee363a5bc8a9e51cc0164e3494ee32a82.
- ASTRA source audit: existing smoke sends movement/attack inputs without asserting their gameplay effect; fixed delays are not proof the simulation advances. Keep existing smoke and diagnostic. New [ASTRA-native scenario](../tests/studio_offline_probe.py) observes real HUD clock advancement, pause stability, resume and stats text, not movement/full-run/art/performance. Source selectors checked against actual HEAD HTML/main.js. Adapter NOT_EXECUTED on actual ASTRA build; exact offline artifact unavailable locally and file navigation BLOCKED.
- Project run example (once exact artifact is available and permitted): from original-roguelite, python tests/studio_offline_probe.py dist/ASTRA_Starline_Trial.html --screenshot astra-verified.png . Do not treat memory mode as release proof.

## Next goal-causal construction
Recover exact ASTRA build/CI evidence and run the project scenario on it in a permitted browser. Then select representative authored asset proof at actual camera scale; compare with primitive control and workload, use official format validator where available. Keep other capabilities CONTRACT_ONLY until activated by task demand and verified. Test cold recovery and a distinct actual game task, not just the synthetic fixture, before stable Studio release. Reuse the same probe only if its contract fits; if it adds duplication without useful evidence, remove it. No changes to game runtime, legacy main or CAOS.
