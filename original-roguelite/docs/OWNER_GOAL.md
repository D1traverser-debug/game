# Owner Goal and Acceptance Contract

## Authority

The owner selected **B: create a separate original game**, independent of the existing game’s mechanics and production constraints. The owner explicitly authorized using CAOS to guide the complete project, architecture, construction, implementation, decisions, execution and verification, while explicitly prohibiting changes to CAOS itself.

## Product goal

Create a visually distinctive, polished, browser-playable original 2.5D action roguelite with:
- responsive and fair combat;
- readable enemy intent and player feedback;
- meaningful run-to-run build variation;
- deliberate map/encounter design with controlled procedural variation;
- coherent art direction, animation, sound and interface;
- measured browser performance rather than assumed performance;
- a maintainable codebase and repeatable test/release process.

The result must be a game, not just a concept document, screenshot, rendering demo or collection of disconnected systems.

## Non-negotiable boundaries

1. Do not modify the existing game's \`index.html\`, source, docs or main branch for this project.
2. Keep this project on its own development branch and under \`original-roguelite/\` until a separate repository is explicitly available or requested.
3. Do not modify CAOS, its repository, Skills, prompts, configuration, branches or release.
4. Do not treat an assistant hypothesis as an owner-approved preference.
5. Do not expand content before the core combat loop passes its acceptance gate.
6. Do not claim visual quality, browser compatibility, frame rate or playability without inspecting the actual running build.
7. Preserve failed tests and rejected options as evidence; do not overwrite history to make the project appear successful.

## Initial delivery target

The first milestone is a **combat-feel prototype**, smaller than a vertical slice:
- one playable character;
- one readable arena;
- one primary attack and one active constellation action;
- movement and a dodge/dash;
- at least two enemy behaviours;
- a short repeatable encounter;
- visible hit, damage, danger and cooldown feedback;
- a local run/reset loop.

Only after this prototype passes will the project expand toward a 4–6 minute vertical slice with three enemy archetypes, an elite encounter, a small upgrade pool and at least two distinct build directions.

## Acceptance dimensions

- **Playability:** start, play, pause, lose/win, restart; no soft-lock.
- **Control:** movement, aiming, attack and dash respond predictably.
- **Combat readability:** threat source, telegraph, hit, damage and invulnerability are distinguishable.
- **Mechanic proof:** anchor placement and constellation linking create a real tactical choice, not merely a visual effect.
- **Build identity:** upgrades change decisions or attack behaviour; raw percentage increases are supporting options, not the whole system.
- **Art coherence:** character, arena, enemies, VFX and UI belong to one visual language.
- **Performance:** measured on a stated browser/device/resolution; no unqualified FPS promise.
- **Reliability:** deterministic tests for simulation rules, no uncaught runtime errors, resource cleanup and restart correctness.
- **Owner outcome:** the owner can actually play the build and judge it; this cannot be replaced by code review or assistant self-rating.

## Explicit unknowns

Final title, protagonist identity, exact session length, final visual technique, mobile control scheme, accessibility settings, audio direction and release hosting are not yet owner-approved. Use reversible working decisions and gather evidence before locking them.