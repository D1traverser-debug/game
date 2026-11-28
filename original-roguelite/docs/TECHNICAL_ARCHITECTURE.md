# Technical Architecture — ASTRA v0.1

## Runtime decision

- Three.js r187, pinned and vendored under \`vendor/\`.
- Use \`WebGLRenderer\`, not \`WebGPURenderer\`, for the first production route.
- Orthographic camera and fixed three-quarter view.
- The simulation is a 2D XZ-plane model; Three.js is a presentation layer.
- No mandatory runtime network dependency. The vendored Three.js build and its MIT license are included.

## Separation of concerns

\`\`\`
DOM / UI
  ├─ Start, pause, upgrade, result screens
  └─ Accessibility and settings
Game Application
  ├─ Input mapping
  ├─ Fixed-step simulation
  │    ├─ Player state
  │    ├─ Enemy state machines
  │    ├─ Projectiles / anchors / links
  │    ├─ Damage and status pipeline
  │    ├─ Spawn and encounter director
  │    └─ Seeded run RNG
  ├─ Data-driven content
  │    ├─ Enemy definitions
  │    ├─ Weapon definitions
  │    ├─ Upgrade definitions
  │    └─ Encounter definitions
  └─ Three.js presentation
       ├─ Static arena geometry
       ├─ Instanced repeated props
       ├─ Character / enemy models
       ├─ VFX and telegraphs
       └─ Camera / lighting
\`\`\`

Simulation entities must not own Three.js meshes. Render objects subscribe to simulation state. This permits deterministic tests and an engine fallback without rewriting combat rules.

## Simulation

- Fixed simulation step: 1/60 second.
- Render interpolation between previous and current simulation states.
- Clamp large frame deltas and cap catch-up steps to avoid a spiral of death.
- Seeded PRNG for repeatable encounter and upgrade tests.
- Collision starts with circles/segments and a spatial hash; do not add a general physics engine without a demonstrated need.
- Damage resolution is centralized: source, target, base damage, tags, modifiers, mitigation, critical/bonus effects, result event.
- Enemy behaviour uses explicit states and timers; no per-frame random decisions.
- All cooldowns, invulnerability, hit-stop and status durations use simulation time.

## Rendering and asset policy

- Merge static geometry by material where practical.
- Use \`InstancedMesh\` for repeated props and simple repeated effects.
- Reuse geometries/materials; never allocate them every frame.
- Pool projectiles, hit flashes, particles and damage numbers.
- Use one main directional light plus ambient/hemi fill for the first scene.
- Avoid dynamic shadow maps for every object; use baked/fake contact shadows initially.
- Keep post-processing off until a measured visual need justifies its cost.
- Cap render pixel ratio; do not blindly render at full devicePixelRatio on high-DPI displays.
- Track \`renderer.info.render.calls\`, triangles, geometries and textures; track CPU frame time separately.
- Explicitly dispose GPU resources when a scene or asset set is unloaded.

## Performance acceptance

The provisional desktop target is 60 FPS / P95 <= 16.7 ms on a recorded reference device. Test the same scene at 30, 60 and 100 actors, with projectile/VFX stress. Measure CPU frame time, GPU frame time where available, draw calls, triangle count, memory and long-run stability. If the Three.js route fails, test a PixiJS 8 layered 2.5D presentation while preserving the simulation contract.

## Data and save

- Content definitions are data-driven and versioned.
- Run seed and build state are serializable for bug reproduction.
- Local progression uses a versioned localStorage schema with migration and reset support.
- Do not store secrets or personal data.

## Build and delivery

- Keep the prototype runnable from a local static HTTP server.
- Vendor exact engine version and license.
- A production browser build must not depend on a developer machine's absolute paths.
- A release candidate must include a clean start, restart, pause, error-free console, measured performance and a known build identifier.