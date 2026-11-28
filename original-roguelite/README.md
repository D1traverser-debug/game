# ASTRA — Original Action Roguelite

**Working codename:** ASTRA  
**Project status:** Foundation / pre-production  
**Development branch:** \`original-roguelite/foundation\`  
**Parent governance:** CAOS principles applied read-only. The CAOS system, repository, prompts, branches, Skills and configuration are out of scope and must not be modified.

ASTRA is a separate, browser-first original 2.5D action roguelite. It is not a remake, reskin, or continuation of the existing game project. The existing \`main\` branch and its game files remain untouched.

## Current product hypothesis

A fixed-camera, low-poly diorama action game in which the player marks enemies with star anchors and links those anchors into damaging constellations. The player must move, aim, read enemy tells and decide when to connect the marked targets.

The working art direction is a floating observatory: pale stone, patinated teal metal, warm brass, deep indigo, prism light and layered floating islands. This is a testable direction, not final owner-approved art.

## Current decisions

- Browser-first, desktop controls first; mobile is a later compatibility target.
- Three.js r187 + WebGLRenderer is the provisional 3D renderer, gated by an actual performance and visual benchmark.
- Simulation and rendering are separate. The combat simulation runs on a fixed timestep in the XZ plane.
- The first proof is a small combat-feel prototype, not a content-heavy vertical slice.
- Hand-authored arena modules are composed by constrained procedural rules; no unconstrained random level generation.

## Project navigation

- [Owner goal and acceptance](docs/OWNER_GOAL.md)
- [Decision record](docs/DECISION_RECORD.md)
- [Game design](docs/GAME_DESIGN.md)
- [Technical architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Quality gates](docs/QUALITY_GATES.md)
- [Research register](docs/RESEARCH_REGISTER.md)
- [Roadmap](docs/ROADMAP.md)
- [Project state](PROJECT_STATE.json)

## Run status

No playable build is declared in this foundation commit. A build is only considered playable after the browser test and acceptance evidence in \`docs/QUALITY_GATES.md\` are recorded.