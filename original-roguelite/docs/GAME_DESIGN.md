# ASTRA — Game Design v0.1

## One-sentence pitch

A lone cartographer fights through a shattered celestial observatory, marking dangerous creatures with star anchors and drawing constellations between them to turn enemy formations into the player's weapon.

## Genre and camera

- Single-player, browser-first 2.5D action roguelite.
- Fixed three-quarter orthographic camera; no free camera rotation in combat.
- The combat plane is XZ; height is used for silhouettes, animation and scene depth, not for complex platform physics.
- Desktop keyboard + mouse first. Controller and mobile controls are later gates.

## Design pillars

1. **Draw the fight.** Target selection and constellation geometry turn enemy positions into an offensive tool.
2. **Fair danger, not visual noise.** Every high-threat enemy action has a readable tell, a clear active frame and a punish/reposition opportunity.
3. **Builds change behaviour.** A run changes how anchors and links work, not merely how much damage a projectile deals.
4. **A world worth looking at.** Each arena is a handcrafted miniature with a strong silhouette, material hierarchy and restrained effects.

## Core combat loop

1. Move to manage distance and line geometry.
2. Aim and fire a Star Pin at a target.
3. A successful hit places a temporary anchor on that enemy.
4. Mark a second or third target; the marked enemies become moving vertices.
5. Press the constellation action to connect the anchors.
6. Lines cut through enemies along their path; three anchors can enclose a triangular pulse zone.
7. Dash to escape a telegraph, reposition or exploit a build modifier.
8. Collect a reward and choose a behaviour-changing upgrade.

The prototype must test whether this loop is understandable and satisfying. It is not yet a proven design.

## Input hypothesis

| Input | Action | Design intent |
|---|---|---|
| WASD | Move | Continuous spatial control |
| Mouse | Aim | Explicit target selection |
| Left mouse | Star Pin | Place an anchor through accurate hits |
| Space | Dash | Reposition with a short defensive window |
| Q | Connect | Consume available anchors and trigger the constellation |
| Esc | Pause | Pause and access settings |

The input map is a working default, not a final owner preference.

## Anchor rules — initial tuning hypothesis

- Maximum active anchors: 3.
- Anchor duration: 4.0 seconds.
- Star Pin base cooldown: 0.32 seconds.
- Connect requires at least 2 live anchors.
- Two anchors create a line strike; three create a triangle and area pulse.
- Connecting consumes all current anchors.
- When a marked enemy dies, its anchor remains at the death position briefly rather than disappearing without feedback.
- A new anchor beyond the cap replaces the oldest anchor.
- These values are initial hypotheses and must be tuned from playtests and combat telemetry.

## Enemy roster hypothesis

| Archetype | Role | Tell | Player response |
|---|---|---|---|
| Wisp | Fast flanker / pressure | Short body compression and directional lunge cue | Move, dash, mark it while it commits |
| Lens Sentry | Ranged lane control | Visible aiming beam and charge-up | Break line, dash, or use a link to interrupt |
| Bell Golem | Slow area denial | Ground ring expands before a heavy slam | Leave the marked radius; punish recovery |

Do not add variants until each base enemy is readable and creates a distinct decision.

## Build identities — initial candidates

- **Conductor:** links fork or chain to nearby targets.
- **Gravitas:** links pull targets toward the line/triangle centre and reward grouping.
- **Afterimage:** a completed constellation repeats after a delay at reduced strength.

A build is considered distinct only if it changes target priority, positioning, timing or risk—not merely DPS.

## Run structure hypothesis

A full run may use a short sequence of authored arenas connected by route choices. The first combat-feel prototype uses one arena only. The first vertical slice may use one biome, a short route and a mini-boss. Session length is not locked until playtest evidence exists.

## Narrative and world

The observatory once charted paths between stars. A fracture has turned its instruments into living geometry. The protagonist is a cartographer, not a chosen warrior; the central fantasy is reading and redrawing the battlefield.

Keep narrative subordinate to action until the core loop works.

## Art direction hypothesis

- Floating observatory diorama: broken astrolabe rings, pale stone, patinated teal metal, warm brass, prism glass, cloud layers and distant islands.
- Palette: twilight indigo, jade/teal, pale limestone and restrained amber/gold.
- Low-poly 3D forms with hand-painted tonal variation; avoid plastic-looking uniform materials.
- Fixed orthographic camera, strong value grouping, readable floor plane and silhouettes.
- Enemy telegraphs use shape/motion as well as color so danger is not color-only.
- Effects should emphasize action; they must not obscure player/enemy silhouettes or ground telegraphs.
- No heavy full-screen post-processing in the first prototype.

## Out of scope for first prototype

Multiple biomes, full meta-progression, crafting, online features, procedural boss generation, dozens of upgrades, large narrative campaign, monetization and mobile-first controls.