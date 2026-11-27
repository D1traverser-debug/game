# External Professional Game & Interactive 3D Case Studies

**Project:** The Spell Brigade browser recreation · **Register captured:** 2026-11-27 · **Status:** RESEARCH_ONLY / NOT_ADOPTED

This is a project-local reference register for **owner-shared professional examples**. It is separate from [original-game fidelity sources](../REFERENCE_RESEARCH.md); examples do **not** replace requirements, game source evidence, architecture decisions, or release acceptance. The GitHub `main` HTML baseline and the more recent conversation-delivered local HTML prototypes are different artifacts. Research-only changes do not update either.

| ID | Case | Original links | Main learning | Adoption |
|---|---|---|---|---|
| CASE-001 | [Cloud Pass — Meng To](cloud-pass.md) | [X post](https://x.com/MengTo/status/2125995984400654658) · [ThreeUI](https://threeui.com/cloud-pass) · [open-source Skills](https://github.com/MengTo/Skills) | Fisheye lens, depth parallax, finite recycled scenes, instanced ambient effects | Candidate; not integrated |
| CASE-002 | [EBB — Tesana](ebb.md) | [X post shared by owner](https://x.com/Rubzem/status/2126114910073749797) · [game](https://ebb.tesana.com/) | Cohesive stylized 3D, form-driven level interaction, strongly bounded scope | Candidate; not integrated |

## Required evidence semantics

- **SOURCE_READ:** original post text supplied by owner, live site metadata, or open-source implementation directly inspected. Cite the exact URL and, where possible, file blob SHA.
- **OBSERVED:** a fact directly visible in accessible page HTML/metadata or a successful controlled browser run. Page availability is not proof of gameplay/performance.
- **INFERENCE / TRANSFER_HYPOTHESIS:** an interpretation that must **not** be treated as a demonstrated performance or visual result.
- **NOT_TESTED:** browser GPU performance, exact full code for closed-source demos, user playtest, fidelity to The Spell Brigade, and integration with this repository's game.

## Procedure for newly shared cases

1. Preserve both the **original URL** and any official demo/source; never substitute an unrelated repost.
2. Inspect the original implementation, demonstration, tests, license, and time/version when obtainable; distinguish direct evidence from commentary.
3. Extract mechanisms and **their counterexamples**, not just the visual style or benchmark claim.
4. Map potential use to this project's actual constraints: one hero, one map, browser, offline single-HTML final build, original source fidelity, performance and combat readability.
5. Admit a proposed technique only after an isolated same-scene comparison with a seeded combat fixture, captured frame-time/draw-call/memory evidence and interaction checks.
6. Once a candidate is tested, record the actual verdict, linked commit/fixture, rejected options and rollback in existing project governance documents. Do **not** mark a case ADOPTED merely because this research note exists.

**Copyright/licensing:** link and paraphrase external references. Do not copy third-party artwork, music, game binaries or proprietary source. MengTo/Skills declares an MIT license (retain the required notice if its code is actually reused); a demo's source/assets are not automatically MIT-licensed because related Skills are.
