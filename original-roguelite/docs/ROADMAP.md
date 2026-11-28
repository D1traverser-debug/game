# Roadmap — Evidence-Gated

## R0 — Foundation (documented; hypotheses remain revisable)
- Recover owner goal and isolate project.
- Research engine, combat and encounter-generation alternatives.
- Define a falsifiable core-mechanic hypothesis.
- Record architecture and quality gates.

**Exit:** project branch and foundation docs exist; no claim of a playable build.

## R1 — Combat-feel prototype (current candidate; acceptance OPEN)
- Establish Three.js r187 WebGL rendering with a single low-poly arena.
- Implement movement, aim, Star Pin, anchor state, constellation link and dash.
- Implement two enemy behaviours and readable telegraphs.
- Add start/pause/restart and a short encounter.
- Add deterministic tests for simulation math and state transitions.
- Benchmark 30/60/100 actors and profile draw calls/frame time.

**Exit:** G2 and G3 evidence. If either fails, return to diagnosis before adding content. Current core-experience comparison and real artifact recovery are specified in [Studio production guide §5–6](../studio/PRODUCTION_GUIDE.md); these do not supersede the existing project gates. [PROJECT_STATE.json](../PROJECT_STATE.json) remains the native project state.

## R2 — Vertical slice
- Add third enemy archetype, elite/mini-boss and authored encounter variations.
- Add a small upgrade pool and at least two distinct build directions.
- Add a complete short run, win/loss and reward loop.
- Add audio, basic settings and save schema.
- Conduct owner playtest and revise from actual feedback.

**Exit:** G4 owner-playable build with measured performance.

## R3 — Production foundation
- Expand arena modules and biome identity.
- Add more weapons/enemies/upgrades only through approved templates.
- Add balance simulation and fairness regression cases.
- Add asset pipeline and automated build/test workflow.

## R4 — Release candidate
- Browser/device matrix, accessibility, soak, memory and performance QA.
- Reproducible build and independent artifact readback.
- Hosting and publication decision remains separate from code readiness.