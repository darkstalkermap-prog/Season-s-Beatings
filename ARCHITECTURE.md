# Architecture and extension guide

## Runtime

TypeScript keeps command, fighter and event contracts explicit. Vite bundles the client and can split Three.js from the title screen. The 3D scene uses WebGL 2 with the camera looking toward a fixed XY fighting plane. Geometry in depth has no effect on collisions. DOM menus keep native text, range inputs and buttons. The browser runs all combat and synthesizes audio locally.

| Files | Responsibility |
| --- | --- |
| `src/types.ts` | Public contracts for modes, seat inputs, events and match state |
| `src/main.ts` | View transitions, lazy stage loading, countdown, fixed-step loop, pause and results |
| `src/controlSettings.ts`, `src/touchSettings.ts` | Per-device editors, live previews, conflict resolution and local reset |
| `src/input.ts`, `src/touch.ts` | Keyboard, mouse, touch and controller sampling, presets, rebinding and tap buffering |
| `src/online/pairing.ts`, `peer.ts`, `direct.ts` | Invite UI, PeerJS discovery, manual SDP codes and channel lifecycle |
| `src/online/party.ts`, `partyChannel.ts`, `lockstep.ts` | Multi-guest lobby, ready votes, per-guest channels and host-ordered simulation ticks |
| `src/online/room.ts`, `rollback.ts` | Duel lobby, message validation, simulation checkpoints, rollback, pauses, results and rematches |
| `src/sim/rules.ts` | Stage layouts, fighter stats, move timing, projectile and passive rules, landing tests |
| `src/sim/fighter.ts` | Action state, buffered control selection, steering, jump resources, physics and ledge assistance |
| `src/sim/match.ts` | Simultaneous contacts, projectiles, knockback, hit freeze, energy, stocks and winner |
| `src/sim/ai.ts` | Seeded CPU reaction intervals, attack ranges, recovery and defense |
| `src/visuals/scene.ts`, `camera.ts` | Framing, lighting, resolution scaling, shadows and world-to-HUD coordinates |
| `src/visuals/fighter.ts`, `sculpt.ts`, `fighterMaterial.ts`, `portraits.ts`, `bunnyAndFrost.ts`, `legends.ts`, `horseman.ts`, `leprechaun.ts`, `blossoms.ts`, `eternity.ts`, `harvest.ts`, `parade.ts`, `festivalDetails.ts` | Character rigs, merged geometry, movement, attack and victory poses |
| `src/visuals/arena.ts`, `workshopMesh.ts`, `workshopSky.ts` | Workshop platforms, machinery and valley texture |
| `src/visuals/dungeon.ts`, `dungeonFire.ts` | Dungeon platforms, chains, fire and embers |
| `src/visuals/kingdom.ts`, `kingdomPalace.ts`, `kingdomSky.ts` | Frozen Kingdom ice bridge and aurora |
| `src/visuals/wonderland.ts`, `wonderlandPaint.ts` | Easter Wonderland village, eggs and mushroom platforms |
| `src/visuals/holiday*.ts` | Ten home arenas with custom skies, scenery and shared ledge and deck builders |
| `src/visuals/effects.ts`, `midnightRide.ts` | Projectile models, pooled particles, attack arcs, impact and ultimate effects |
| `src/views.ts`, `selection.ts`, `players.ts`, `guide.ts`, `hud.ts`, `icons.ts`, `styles.css`, `snow.ts` | Interface, HUD, responsive layout and menu effects |
| `src/preferences.ts`, `audio.ts` | Saved settings, synthesized music and sound effects |

### Input and storage

`Controls.sample()` combines keyboard, mouse and standard gamepads into one input per local human. Touch augments P1 or the device’s own seat online. Explicit bindings override PC shortcuts. A single pad goes to P1 in solo or the selected local slot, initially P2. For two humans, two pads follow browser order. With more humans the first pads go to P3 through the last human slot. Any remaining pads go to P1 and P2. The two keyboard maps stay on P1 and P2, and P3 onward use the P1 pad profile. Menu navigation uses fixed button positions even when the gameplay layout changes. Label choices only affect prompts.

The `seasons-beatings.bindings.v2` entry stores two keymaps, mouse actions, independent controller maps, presets, dead zone and single-pad assignment. Legacy controller presets apply to both players. Touch size, opacity and handedness use `seasons-beatings.touch.v1`. Valid v1 keymaps load under Classic. Other preferences use `seasons-beatings.settings.v1`. Missing or invalid data falls back to defaults. Preferences and bindings stay on the device. Online peers exchange connection details, match settings, frame inputs and synchronization messages. Room codes are ephemeral.

### Timing and state

The simulation advances in steps of 1/60 second. Each tick consumes the human seats’ inputs and runs an independently seeded CPU for each remaining seat. Fast taps are latched, and the fighter buffers actions for six ticks. Attack startup, active interval and recovery use integer frame counts. The active interval starts at the startup count and excludes its end. A connected swing cannot repeatedly hit during that interval. Attacks lock the fighter through recovery unless interrupted by hit stun or a KO. Input can queue during the lock. Hit freeze pauses motion while accepting inputs. All contacts are gathered before resolving hits so attacks can trade. Opponent masks filter AI decisions, assisted facing, body separation, projectiles, grabs and victory checks.

The actor origin is at the feet. Y increases upward, positions are world units and velocities are units per second. Platforms check downward crossings. Hit tests use directional bounds or a radial distance. Damage raises launch speed and stun, weight reduces speed, and a momentum bonus applies to melee swings. A grounded block absorbs most damage. Throws and ultimates beat guard. Each dodge has 13 protected frames and a 38-tick cooldown. The action timer and the cooldown serve different purposes. Each life lost means 54 ticks out and then 90 ticks of protection that ends on attack. If no one survives a tick, only the finalists eliminated on that tick receive a sudden-death life at 100% damage.

`MatchOptions.stage` selects a layout from `STAGES` and defaults to `workshop`. All 14 decks use `layoutFor(stage, count)`. Deck widths are 25, 37.5 and 50 units for two, four and eight seats. Horizontal ring-out distances from center are 20, 30 and 40. Ledge X coordinates scale with deck width. Ledge heights and vertical ring-outs below y = −7 and above y = 15 stay constant. Workshop and Dungeon have two ledges at 3.05. At 5.85, the workshop has two inner ledges and the dungeon has one central platform. Frozen Kingdom places its outer ledges at 2.8, a central ledge at 3.25 and two upper ledges at 6.2. Easter Wonderland has two mushroom platforms at 3.25. Holding down skips ledges on descent outside hit stun. The CPU uses each layout for pursuit and recovery.

`SPRING` rewards Easter Bunny with up to 15% extra speed after 60 ticks of running or steering in the air. `FROSTBITE` triggers on two clean Jack Frost hits within 150 ticks, excluding throws, or one Absolute Zero. It reduces movement speed by 26% for 72 ticks, then grants 120 ticks of immunity.

`TERROR` gives the Horseman a three-second bonus after landing close hits. Each of three stacks adds 4% speed and 3% launch power. The Leprechaun blinks on the sixth dodge frame. `FORTUNE` saves one bonus per successful dodge, capped at three. Landing a heavy hit consumes those bonuses. `GOLD_TRAP` uses the projectile pool for three stationary traps. They arm after 18 ticks, last 72 ticks and disappear together on contact or evasion.

`SPECIAL_SHOTS` defines arcing presents, pumpkins, coins and eggs plus seeds, snowballs, hearts, cannon shots and straight ice shards that pass over crouching rivals. Eggpocalypse, Heartstorm and Blizzard use `VOLLEY` to launch five shots eight ticks apart. Gold Coin Barrage uses `BARRAGE` to launch three coins six ticks apart. Early hits cause a short stagger so a rival can dodge the final shot.

One render can consume multiple ticks. The loop caps catch-up at 100 ms to avoid an unbounded backlog. Stall time beyond that is discarded. Long stalls can slow play. The HUD timer reports simulation time, excluding countdown and pauses. Effects and audio consume events immediately after each simulation step, before the next step clears them. The renderer never decides hits. The menu uses a separate low-rate canvas for snow. Rematches create fresh simulation state and reset the existing stage and effects pools.

### Rendering and performance

The default follow camera tracks surviving fighters, pulling back faster than it zooms in. Full stage keeps the deck visible. The renderer projects player markers through the same 36° perspective camera. Test deck edges, both ledge tiers and offstage recoveries at narrow and wide aspect ratios.

The renderer caches unique fighter rigs by ID. It keeps one arena, adjusts its width for rematches or mode changes and disposes of its resources on venue changes. The roster viewer uses the same renderer and cached fighter as the match. It attaches the canvas to the viewer, poses the rig with an independent fighter state and disables arena effects. Starting a match reattaches the canvas to the arena and resets the rotation, camera and effects.

Static details are batched by material. The fighter rigs bend at the elbows and knees. Contoured meshes and vertex colors define clothing folds, and a material shader adds rim light and brass highlights. Tapered strokes follow the curves of hair and fur. The new fighters’ eyes use vertex colors on curved patches that follow the face in profile. The workshop sky uses a canvas texture. There are 64 reusable projectile slots, a bounded particle pool and a dynamic buffer of up to 8,192 effect quads. Shadows are inexpensive textured contacts. Low, Medium and High cap device pixel ratio at 0.65, 1 and 1.75 respectively, with a 2,160-pixel width limit. Reduced effects trim motion, glows and particles. Screen shake is independent. Use the in-game FPS counter and browser performance tools when comparing settings. Track median and slow-frame times on target GPUs during ultimates and rematches.

## Extending the prototype

### Fighters and abilities

1. Extend `FighterId` and add a stats entry to `FIGHTERS`. Use the existing attack slots for light, heavy, special, grab, recovery and ultimate. Tune reach, timing, base launch, damage growth, slope and stun together. Stats include running speed, jump impulse, weight, guard and energy bonuses.
2. Existing moves support melee, projectiles, rushes and radial bursts. For a new shape, extend the tagged move type, implement its deterministic contact test in the simulation, update movement and CPU range estimates, then add presentation hooks. Keep hit detection independent of animation. A genuinely new command needs an Input field, device maps, binding validation, a guide entry and tests.
3. Build a model with the same feet origin, roughly 2.1 units of height before accessories, facing right at rest. Drive poses from the move data. Register its factories and joint offsets in `rigs`, then wire specific poses into `createFighter`. Add selection and HUD portraits, accessible names, descriptions, sounds and effects. Selecting a fighter already assigned to the rival swaps the slots. Mirror matches would need a rig per slot.
4. Test first and last active frames, single contact, guarding, evasion, simultaneous hits, ledge recovery, energy and CPU behavior. Retune frame data before adding animation polish.

### Arenas and modes

- Extend `StageId` and `STAGES` with a new deck edge, platform ranges and blast bounds. Register a scenery factory in `scene.ts` and add the stage to selection, pause and music handling. Keep moving platforms and hazards in simulation state. Test spawn safety, collision, CPU routes and both camera modes.
- Define new mode rules in MatchOptions and implement scoring and victory inside Match. Expose options through selection, describe rules, update HUD/result labels and cover ties. `MODE_SIZE`, `isTeamMode` and `teamOf` are shared across the lobby, simulation, renderer, HUD and results. Split assigns alternating seats to each team, Together assigns the first half to team 0. Free-for-all assigns every seat its own team. The winner is a surviving seat, and all of its teammates share victory.
- For Holiday Takeover, add a shared state with owner, warning, duration and expiry. Spend the same meter as the ultimate. Add a rules switch, deterministic hazard schedule, escape windows and tests for exclusivity, cleanup and respawn safety.

### Private online play

**Discovery.** GitHub Pages serves a static client. Hosting or joining creates a secure WebSocket to PeerJS Cloud (`0.peerjs.com`). A random 60-bit room identifier in the invitation URL fragment selects one host. A guest must confirm before connecting. A duel host accepts one guest and drops the signaling connection when the ordered, reliable WebRTC channel opens. A party host retains signaling to admit several guests. The mode prefix is separate from the random key. The default ICE configuration uses Google STUN and PeerJS TURN. Relay availability is outside the game’s control. Manual pairing for duels exchanges temporary connection information using two codes and requires a direct route.

**Agreement.** Everyone checks the protocol version. Change it when introducing incompatible wire or simulation changes. The host orders lobby choices. A change of rules, picks or participants increments a revision and clears readiness. Votes are tied to the current revision. Human players occupy the first seats, followed by CPUs. A round number separates input streams. Everyone prepares the same arena and seed before the countdown. Each browser samples its P1 input map for its own simulation slot.

**Duels.** Each tick sends a frame number and an 11-bit command mask. Both simulations advance a confirmed copy from input pairs. They rebuild up to 12 more ticks from the last known remote input and correct those predictions when commands arrive. Audio and effects use confirmed events. Peers compare checksums on the initial state, every 120 confirmed ticks and the final result.

**Parties.** Each guest sends input masks to the host through a dedicated channel. Guests queue at most 24 ticks of input with a lead based on round-trip time. The host advances when it has one input from each human, then broadcasts the complete ordered row. Every device simulates the CPU seats locally. Guests verify their own echoed input and compare checksums every 120 ticks and on victory. A lagging guest can consume up to three extra ticks per render. The slowest player can delay the group. A departing guest returns the party to the lobby and frees a seat. The host can reuse the invite. A rematch requires every human’s vote.

**Boundaries.** Round and frame validation, bounded queues and heartbeat timeouts limit invalid or stalled sessions. WebRTC encrypts data in transit. The invitation is a bearer credential. Play with trusted peers. Checksums detect divergence and cannot establish player identity or rule out modified clients. A ranked mode would need authoritative results and abuse controls. Closing the host tab ends the session. The game stores no match history or online accounts.
