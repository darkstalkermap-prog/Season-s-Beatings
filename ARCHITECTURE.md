# Architecture and extension guide

## Runtime

TypeScript keeps command, fighter and event contracts explicit. Vite bundles the client and can split Three.js from the title screen. The 3D scene uses WebGL 2 with the camera looking toward a fixed XY fighting plane. Geometry in depth has no effect on collisions. DOM menus keep native text, range inputs and buttons. The browser runs all combat and synthesizes audio locally.

| Files | Responsibility |
| --- | --- |
| `src/types.ts` | Public contracts, two-player input tuple, events and match state |
| `src/main.ts` | View transitions, lazy stage loading, countdown, fixed-step loop, pause and results |
| `src/input.ts`, `src/touch.ts` | Keyboard, mouse, touch and controller sampling, presets, rebinding and tap buffering |
| `src/sim/rules.ts` | Arena constants, frame data, physical stats, energy bonuses and landing tests |
| `src/sim/fighter.ts` | Action state, buffered control selection, steering, jump resources, physics and ledge assistance |
| `src/sim/match.ts` | Simultaneous contacts, projectiles, knockback, hit freeze, energy, stocks and winner |
| `src/sim/ai.ts` | Seeded CPU reaction intervals, attack ranges, recovery and defense |
| `src/visuals/scene.ts`, `camera.ts` | Framing, lighting, resolution scaling, shadows and world-to-HUD coordinates |
| `src/visuals/fighter.ts`, `sculpt.ts` | Character rigs, merged geometry, movement, attack and victory poses |
| `src/visuals/arena.ts`, `workshopMesh.ts`, `workshopSky.ts` | Scenery, platform visuals, moving machinery and generated valley texture |
| `src/visuals/effects.ts` | Projectile models, pooled particles, attack arcs, impact and ultimate effects |
| `src/views.ts`, `guide.ts`, `hud.ts`, `icons.ts`, `styles.css`, `snow.ts` | Interface, HUD, responsive layout and menu effects |
| `src/preferences.ts`, `audio.ts` | Saved settings, synthesized music and sound effects |

### Input and storage

`Controls.sample()` combines keyboard, mouse and standard gamepads into two inputs. Touch augments P1. Explicit bindings override PC shortcuts. A single pad goes to P1 in solo or the selected local slot, initially P2. Two pads follow browser order. Menu navigation uses fixed button positions even when the gameplay layout changes. Label choices only affect prompts.

The `seasons-beatings.bindings.v2` entry stores both keymaps, presets, dead zone and single-pad assignment. Valid v1 keymaps load under Classic. Other preferences use `seasons-beatings.settings.v1`. Missing or invalid data falls back to defaults. The game sends no personal information or match telemetry.

### Timing and state

The simulation advances in steps of 1/60 second. Each tick samples two complete boolean inputs. Fast taps are latched, and the fighter buffers actions for six ticks. Attack startup, active interval and recovery use integer frame counts. The active interval starts at the startup count and excludes its end. A connected swing cannot repeatedly hit during that interval. Attacks lock the fighter through recovery unless interrupted by hit stun or a KO. Input can queue during the lock. Hit freeze pauses motion while accepting inputs. Both melee contacts are gathered before resolving hits so attacks can trade.

The actor origin is at the feet. Y increases upward, positions are world units and velocities are units per second. Platforms check downward crossings. Hit tests use directional bounds or a radial distance. Damage raises launch speed and stun, weight reduces speed, and a momentum bonus applies to melee swings. A grounded block absorbs most damage. Throws and ultimates beat guard. Each dodge has 13 protected frames and a 38-tick cooldown. The action timer and the cooldown serve different purposes. Each life lost means 54 ticks out and then 90 ticks of protection that ends on attack. A simultaneous final KO grants both a sudden-death life at 100% damage.

The deck is 25 units wide. Ring-outs occur beyond x = ±20, below y = −7 or above y = 15. Four one-way ledges sit at heights 3.05 and 5.85. Holding down bypasses them on descent outside hit stun. Jumps and rising recoveries limit their own ascent near the ceiling. Hit launches can still cross it. The CPU aims inside each platform and can use a second jump to reach the high tier.

One render can consume multiple ticks. The loop caps catch-up at 100 ms to avoid an unbounded backlog. Stall time beyond that is discarded. Long stalls can slow play. The HUD timer reports simulation time, excluding countdown and pauses. Effects and audio consume events immediately after each simulation step, before the next step clears them. The renderer never decides hits. The menu uses a separate low-rate canvas for snow. Rematches create fresh simulation state and reset the existing stage and effects pools.

### Rendering and performance

The default follow camera tracks both fighters, pulling back faster than it zooms in. Full stage keeps the deck visible. The renderer projects player markers through the same 36° perspective camera. Test deck edges, both ledge tiers and offstage recoveries at narrow and wide aspect ratios.

Static details are batched by material. The fighter rigs bend at the elbows and knees. Contoured meshes and vertex colors define clothing folds, and a material shader adds rim light and brass highlights. The sky is painted once to a canvas and mapped into the scene. There are four reusable projectile slots, a bounded particle pool and a dynamic buffer of up to 2,048 effect quads. Shadows are inexpensive textured contacts. Low, Medium and High cap device pixel ratio at 0.65, 1 and 1.75 respectively, with a 2,160-pixel width limit. Reduced effects trim motion, glows and particles. Screen shake is independent. Use the in-game FPS counter and browser performance tools when comparing settings. Track median and slow-frame times on target GPUs during ultimates and rematches.

## Extending the prototype

### Fighters and abilities

1. Extend `FighterId` and add a stats entry to `FIGHTERS`. Use the existing attack slots for light, heavy, special, grab, recovery and ultimate. Tune reach, timing, base launch, damage growth, slope and stun together. Stats include running speed, jump impulse, weight, guard and energy bonuses.
2. Existing action shapes support melee, presents, rushes and radial bursts. For a new shape, extend the tagged move type, implement its deterministic contact test in the simulation, update movement and CPU range estimates, then add presentation hooks. Keep hit detection independent of animation. A genuinely new command needs an Input field, device maps, binding validation, a guide entry and tests.
3. Build a model with the same feet origin, roughly 2.1 units of height before accessories, facing right at rest. Drive poses from the move data. Register the model in Stage. Add portraits, accessible names, move descriptions, sounds and effects. The prototype assigns the opposite fighter automatically. Replace the two-entry selection and rival map with independent player choices as the roster expands. Use one rig per player slot if allowing mirror matches.
4. Test first and last active frames, single contact, guarding, evasion, simultaneous hits, ledge recovery, energy and CPU behavior. Retune frame data before adding animation polish.

### Arenas and modes

- Start a new arena with edge positions, one-way platform ranges, blast bounds and safe spawn points. Move the current shared STAGE constant into per-match configuration when supporting multiple layouts. Pass the same data to collision, AI, renderer, camera and HUD. Keep moving platforms and hazards in tick state, with separate cosmetic meshes. Match the stage factory’s root and update interface. Test clipping at both camera extremes.
- Define new mode rules in MatchOptions and implement scoring and victory inside Match. Expose options through selection, describe rules, update HUD/result labels and cover ties. A four-player mode needs input routing, explicit per-player rigs, generalized target/pair selection, team filters, camera framing, UI layout and performance testing. The existing match deliberately has two slots.
- For Holiday Takeover, add a shared state with owner, warning, duration and expiry. Spend the same meter as the ultimate. Add a rules switch, deterministic hazard schedule, escape windows and tests for exclusivity, cleanup and respawn safety.

### Future online play

There is no network transport in this build. The platform-independent Match accepts input frames and a seed, which allows reproducible local tests. To add online play, first record versioned frame logs and hashes. Define snapshot/restore for every mutable field including input buffers, CPU seed, projectile slots, timers, pending throws and hit freeze. Validate consistency across browser engines. A future authoritative Node service should validate participant slots, input ranges, timing and rate, and derive outcomes from simulation. Introduce private lobbies over authenticated WSS before matchmaking. Test jitter, dropped packets, reconnects, desync detection and bounded rollback. Reconcile audiovisual events to avoid double playback. Avoid trusting client-reported damage or wins.
