# CASE-001 — Cloud Pass (Meng To)

**Captured:** 2026-11-27 · **Evidence maturity:** SOURCE_READ for public Skills; USER_SUPPLIED for original X quotation; **NOT_TESTED** for live FPS and complete proprietary demo implementation · **Decision:** RESEARCH_ONLY / NOT_ADOPTED.

## Original provenance

- Owner-shared X post: https://x.com/MengTo/status/2125995984400654658
- Interactive demonstration: https://threeui.com/cloud-pass
- ThreeUI official listing: https://threeui.com/landing-pages/cloud-pass
- Author's public repository: https://github.com/MengTo/Skills
- Open-source license checked at https://github.com/MengTo/Skills/blob/main/LICENSE (MIT; covers that repository, **not necessarily the Cloud Pass commercial demo/source/assets**).

The owner-provided post text describes an endless Three.js motorcycle ride made with GPT-6.2 Astra, using **parallax** and **fisheye** camera techniques. Treat that as attribution to the post, not as proof of the underlying application's full source or runtime properties. ThreeUI describes Cloud Pass as an endless mountain-road ride. No accurate cross-device frame-rate baseline or full standalone source has been verified.

## Primary implementation read (2026-11-27)

| Public file | Verified Git blob SHA | Mechanism |
|---|---|---|
| [scroll-fisheye-dolly-zoom/SKILL.md](https://github.com/MengTo/Skills/blob/main/agent-skills/3d/scroll-fisheye-dolly-zoom/SKILL.md) | `66f2a55873fb30e2cc0107296a7d6c69ae8a4e87` | Subject-locked camera/lens and radial sampling |
| [endless-riding-parallax/SKILL.md](https://github.com/MengTo/Skills/blob/main/agent-skills/3d/endless-riding-parallax/SKILL.md) | `86c24b2de6fe52eea44d7fe631202b6a92449e08` | Long travel counter, geometry recycling, depth parallax |
| [ride-particles-and-clouds/SKILL.md](https://github.com/MengTo/Skills/blob/main/agent-skills/3d/ride-particles-and-clouds/SKILL.md) | `f149e9d4e99ee9eb4a2f1fbd766ba223aceb151f` | Fixed pooled ambient particles, depth fade, volumetric cloud approach |

The corresponding `examples/check.mjs` scripts were also read. They assert specific mathematical invariants, **not** real browser frame-rate or combat playability.

### Technical mechanisms, not marketing shorthand

**Lens:** With width parameter `w ∈ [0,1]`, `spread = 1 + 0.72*w`, `curve = 0.30*w*w`. The technique coordinates camera distance with the FOV tangent, preserving subject scale approximately while widening the environment, then applies subject-centered radial distortion and overscan. Rebuild from a fixed base pose, not cumulatively from the previous frame. The sample coordinate uses `center + delta * (1 + curve*r²)/(1 + curve)`. This has possible postprocessing fill-rate cost.

**Parallax:** Integrate a cumulative travel station on the CPU, recycle **finite** road/verge instances outside the camera, and move distant vistas at slower apparent speed. The published finite-vista example uses `x=1.2*(1-cos(a)), z=12*sin(a)` and `a=2π*(t mod 140)/140`, joining position and velocity across a 140-second loop. This describes a **visual layout trick**, not an infinite authoritative collision/map state.

**Atmosphere:** Seed and recycle instanced particle quads. The author gives illustrative pool sizes of **920 desktop / 425 smaller devices**, with fade near wrap boundaries, a shared sun direction and transparency/depth rules. These counts are **example settings, not optimized budgets for our game**. Clouds can require expensive volumetric ray marching; no conclusion that clouds improve FPS is warranted.

## Transfer hypothesis for The Spell Brigade

**Promising, bounded uses:**
- Distant mountains, forests and ruins: slower camera-relative motion for depth without moving task/collision coordinates.
- Optional boss introduction, portal transition, or photo-mode lens: confined to non-precision combat moments; respect reduced motion.
- Instanced low-cost floating pollen / leaves with adaptive ceilings: only after measuring the actual same-encounter GPU/CPU pressure.
- Object pooling/geometry reuse in the decorative layer: may reduce allocations; must not alter deterministic enemy simulation.

**Strong counterexamples / reasons to reject:**
- A gameplay fisheye may bend the perceived enemy/projectile positions while collision/hitboxes remain unchanged, reducing combat readability and dodge accuracy.
- Infinite-road recycling cannot be applied to persistent quest positions, rewards, hitboxes, save coordinates or enemy AI without a separate authoritative world coordinate system.
- Volumetric clouds, full-screen lens passes and high particle counts can regress GPU frame time, especially on integrated GPUs and mobile.
- A cinematic ride's actor count and behavior are not comparable to hundreds of active ARPG enemies and spells.

## Proposed same-scene experiment (not performed)

Freeze the **same game rules**, seed, player position, camera route, enemy pool, projectiles, pickups and quality/resolution. Compare A: current renderer baseline, B: parallax/distant scenic layer only, C: B plus scoped cinematic lens, D: B plus capped particle pool. Capture p50/p95 CPU & GPU frame times where supported, memory, draw calls, visual occlusion and full input latency. Re-test readability for enemies at edges, projectiles, objective indicators, pause/resume, portrait/landscape and offline single-HTML build.

**Adoption gate:** Demonstrated depth/readability improvement without violating the frozen frame-time target, collision logic, offline delivery or user controls. Failure or absent performance measurements → remain `NOT_ADOPTED`.

**Reusable method candidate:** Camera motion can be decoupled from authoritative world simulation; tests must check visual continuity and combat readability independently. **Not promoted to a general CAOS method or accepted game architecture rule.**
