# ASTRA — Original Action Roguelite

**Working codename:** ASTRA  
**Project status:** Foundation / pre-production  
**Development branch:** `original-roguelite/foundation`  
**Parent governance:** CAOS principles applied read-only. The CAOS system, repository, prompts, branches, Skills and configuration are out of scope and must not be modified.

ASTRA is a separate, browser-first original 2.5D action roguelite. It is not a remake, reskin, or continuation of the existing game project. The existing `main` branch and its game files remain untouched.

## Current product hypothesis

A fixed-camera, low-poly diorama action game in which the player marks enemies with star anchors and links those anchors into damaging constellations. The player must move, aim, read enemy tells and decide when to connect the marked targets.

The working art direction is a floating observatory: pale stone, patinated teal metal, warm brass, deep indigo, prism light and layered floating islands. This is a testable direction, not final owner-approved art.

## Current decisions

- Browser-first, desktop controls first; mobile is a later compatibility target.
- Three.js r187 + WebGLRenderer is the provisional 3D renderer, gated by an actual performance and visual benchmark.
- Simulation and rendering are separate. The combat simulation runs on a fixed timestep in the XZ plane.
- The first proof is a small combat-feel prototype, not a content-heavy vertical slice.
- Hand-authored arena modules are composed by constrained procedural rules; no unconstrained random level generation.

## Usable independent game design proof

[ASTRA real-time A/B trial (single-file HTML)](dist/ASTRA_Realtime_AB_Lab.html) is a fully bundled, offline, directly openable mechanic experiment with three combat hypotheses and three encounter layouts. It was rebuilt byte-for-byte from the source and tested with Node and Chromium (including real file:// loading), but **is not the final ASTRA game and has no human fun/visual acceptance**. For current evidence see [native project state](PROJECT_STATE.json).

The [private Game Studio ChatGPT Skill](https://chatgpt.com/plugins/plugins_6b0a9e6f45048191bf2672dccf1c0c7b) v0.1.0 was created and package contents read back; the user must connect it before relying on it in a new chat. CAOS remains the single cognition parent, and no native all-action selection/effect hook was claimed.

## Project navigation

- [Game Studio domain architecture (proposed, not runtime-validated)](docs/GAME_STUDIO_ARCHITECTURE.md)
- [Game Studio capability entrypoint and validation evidence](studio/README.md)
- [Owner goal and acceptance](docs/OWNER_GOAL.md)
- [Decision record](docs/DECISION_RECORD.md)
- [Game design](docs/GAME_DESIGN.md)
- [Technical architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Quality gates](docs/QUALITY_GATES.md)
- [Research register](docs/RESEARCH_REGISTER.md)
- [Roadmap](docs/ROADMAP.md)
- [Project state](PROJECT_STATE.json)

## Run locally

From the repository root, serve the project over HTTP (ES modules do not run reliably from file://):

```bash
cd original-roguelite
python -m http.server 8000
```

Open `http://localhost:8000/prototype/`. No runtime CDN or external font request is required. Node.js 22+ is used for deterministic simulation tests:

```bash
npm test
```

## Run status

The first browser combat prototype is implemented on this branch. It is **not yet declared accepted or performance-verified**. The current gate remains G2 implementation/verification; browser playtest and measured device evidence are still required.