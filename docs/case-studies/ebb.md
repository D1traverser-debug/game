# CASE-002 — EBB (Tesana / owner-shared Rubzem link)

**Captured:** 2026-11-27 · **Evidence maturity:** OBSERVED for webpage metadata and orientation notice; owner-supplied X URL; **NOT_TESTED** for direct completed gameplay, engine internals, multi-device FPS, licensing and attribution · **Decision:** RESEARCH_ONLY / NOT_ADOPTED.

## Original provenance

- X link provided by owner: https://x.com/Rubzem/status/2126114910073749797
- Live browser game: https://ebb.tesana.com/

**Attribution guard:** `Rubzem` is the handle in the shared X URL. This register does **not** assert Rubzem is necessarily the game's original programmer or rights holder. The current live page identifies the hosting platform as **Tesana**. Do not replace the original user link with an unrelated article.

## Direct page observations

A live page fetch on 2026-11-27 returned:
- Title: **`EBB - Play on Tesana`**.
- Open Graph description (short source phrase): “A little hero made of water.” The accompanying site description enumerates **melt, freeze, float, spark, snow and bubble** and describes **34 hand-built worlds**.
- An orientation interstitial: “This game is made to play sideways” and “Play anyway”.
- The surrounding hosting UI contains standard game-page social/settings elements.

**Limits:** The 34-world and six-form count is **the site's current metadata claim**, not a verified level-by-level walkthrough; the exact input, physics, damage rules and animation pipeline were not inspected in live gameplay. A remote interactive-browser attempt timed out. Treat any earlier 4-map/14-level or very small script-size figures as version-dependent historical claims unless source and measurement are pinned. The source code and full asset license were not verified; do not call it freely reusable.

## Distinguish the design mechanism from the tech assumptions

**Supported observation:** Water-character theme, multiple named states, authored bounded worlds, landscape-first interaction.

**Transfer hypotheses, not measured facts:**
1. **Mechanic affordances:** A few recognizable states can produce different interactions with the environment instead of requiring many independent systems. Which action each form performs needs direct gameplay evidence.
2. **Cohesive stylization:** A consistent character silhouette, materials and environmental cues may communicate more effectively than raw polygon count. Whether EBB specifically uses only procedural/low-poly assets is **not verified from its current source**.
3. **Authored progression:** Short bounded challenges make a form's rule readable before combining rules, but cannot by themselves prove the pacing of an endless-survival ARPG.

**Explicit non-conclusions:** No verified EBB GPU timings, total transfer size, real-world 60 FPS across platforms, or architectural proof that `Three.js` alone causes good performance.

## Transfer hypothesis for The Spell Brigade

**Candidate A — visual language:** Make player, enemy roles, walkable regions, task affordances and element reactions distinct through silhouette, color, light and motion. Compare low-cost stylized art with current flat and current 3D presentation using identical gameplay.

**Candidate B — elemental interaction:** In a **single Verdant Meadow map**, prototype **one** temporary environment reaction (for example, a limited icy patch with an independently defined collision/hazard state), rather than expanding maps/classes or adding six forms to the hero. First verify the original-game fidelity constraint: if it invents an incompatible mechanic, keep it isolated or reject it.

**Candidate C — level teaching through objectives:** The single realm can introduce one interaction safely, then vary task layout/enemy pressure; the tutorial must be observable through actions, not only text.

**Strong counterexamples:**
- EBB is a bounded environmental puzzle experience; repeated 3D mesh actors, overlapping projectiles, XP pickups and late-wave simulation are fundamentally different bottlenecks.
- Adding environment state for every element may multiply bugs, save complexity and GPU effects; only adopt after an isolated playable test.
- A landscape-only prompt should not be copied blindly into a game promising desktop and mobile support.
- `34 hand-built worlds` would violate this project's **one realm** scope if treated as an implementation demand.

## Proposed same-scene experiment (not performed)

A/B three versions of one local combat+quest encounter: (A) current flat fallback, (B) stylized geometries/materials while preserving simulation and hitboxes, (C) B + **one** simple environment affordance. Use identical spawn seed, movement path, player stats, enemy pressure, objective, and rendering resolution. Measure player-visible target readability, task understanding, mistaken hits, CPU/GPU p50/p95, peak memory, mobile touch, loss/retry and actual offline build.

**Adoption gate:** A measurable improvement in comprehension/appearance without sacrificing movement responsiveness, frame-time budget, save integrity or original single-player-scope fidelity. If aesthetics are better but gameplay readability drops, reject or revise.

**Reusable method candidate:** Concentrate visual and interaction quality around a small number of legible systems; prove transfer in the target game, not by the source game's reputation. **Not promoted to accepted architecture or CAOS governance.**
