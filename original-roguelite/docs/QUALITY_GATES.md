# Quality Gates — ASTRA

Gates are dependencies, not a rigid waterfall. Any contradictory evidence reopens the earliest affected gate. Passing a code check does not prove player enjoyment.

## G0 — Owner goal and boundaries
- Separate original game confirmed.
- Existing game main and CAOS remain untouched.
- Browser-first scope and acceptance dimensions recorded.

## G1 — Research and concept qualification
- Primary engine documentation read.
- At least three distinct core-mechanic hypotheses compared.
- Research claims separated from design inferences.
- Counterargument and falsifier recorded for the selected concept.

## G2 — Combat-feel prototype (implemented candidate; acceptance OPEN)
- One playable arena, one player, movement, aim, attack, dash and constellation link.
- At least two enemy behaviours with visible telegraphs.
- The player can identify why damage was taken.
- The anchor/link mechanic creates a meaningful choice.
- Start, pause, restart and run-end paths work.
- No unhandled console errors.
- Deterministic simulation tests pass.

## G3 — Visual and renderer proof
- Scene composition, silhouette, material hierarchy and telegraphs pass visual review.
- Benchmark at 30/60/100 actors.
- Desktop P95 frame time <= 16.7 ms at declared viewport/DPR on a recorded reference device.
- Draw calls, triangles, geometry and texture counts recorded.
- Ten-minute soak and repeated restart show no growing resource counts.
- If the gate fails, test PixiJS 2.5D before adding more 3D content.

## G4 — Vertical slice
- One polished arena and a short complete run.
- Three enemy archetypes, one elite/mini-boss encounter.
- At least 10 behaviourally meaningful upgrades.
- At least two distinguishable build directions.
- Win/loss/restart, settings, basic audio and save path.
- Owner can play and judge the result.

## G5 — Content production
- New enemy/arena/upgrade content follows approved templates.
- Encounter composition is fairness-tested.
- New content does not invalidate previous balance/performance gates.

## G6 — Release candidate
- Cross-browser/device matrix documented.
- Accessibility settings and input options tested.
- No P0/P1 gameplay, save, rendering or security defects.
- Performance, memory and soak tests pass.
- Build is reproducible and the release artifact is independently read back.

## Telemetry and test protocol

Every playtest records build ID, seed, device/browser, viewport, run length, damage events, death cause, upgrade choices, link activations, missed/unused actions, restart latency and qualitative player feedback. Do not infer fun from FPS or successful completion alone.

## Current execution status — 2026-11-28

- The first Three.js combat prototype shell and simulation are present under `prototype/`.
- Deterministic simulation tests and syntax checks are configured in `.github/workflows/astra-prototype.yml`.
- Historical scoped browser smoke: source `e76b9e11a157fe6ae86ac9adee0e4d41ddbbedb1`, run `46104542798`, Chromium SwiftShader WebGL2. This is not current-build, hardware, art or player acceptance. See [PROJECT_STATE.json](../PROJECT_STATE.json) for current exact evidence and unresolved gates.
- **OPEN:** exact current-build browser/offline smoke and artifact, actual core mechanic/control proof, player playtest, measured desktop frame-time/soak, mobile compatibility and visual review. G2/G3 remain unaccepted.


## Browser smoke-test scope

A Playwright Chromium smoke test is configured for an Ubuntu 24.04 runner with SwiftShader WebGL2 in CI. It checks browser module loading, WebGL2 context creation, start, movement/aim/dash/link input, renderer statistics, pause/resume and console/page errors; it uploads start/combat screenshots. This is **software-rendered browser integration coverage**, not a hardware GPU benchmark, user playtest, art-direction approval or performance pass.
