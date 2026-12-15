# Development checklist · v0.6.0

## Current playable build

- [x] Title screen, six-fighter selection for either slot, four stages, match options and controls guide
- [x] 3D models and portraits for Santa Claus, Krampus, Easter Bunny, Jack Frost, Headless Horseman and Leprechaun
- [x] Rotating model viewer with close-up, portrait comparison and move tips for all six fighters
- [x] Santa’s Workshop with four ledges and Krampus’s Dungeon with three ledges, chains, embers and its own music
- [x] New Santa and Krampus sculpts, glowing pumpkin rider and embroidered Leprechaun, with individual poses and effects
- [x] Frozen Kingdom with a palace and animated aurora, Easter Wonderland with burrows and painted eggs, two new themes
- [x] Private online 1v1, invite link and code, manual pairing, lobby, ready checks and shared pause
- [x] Input prediction and bounded rollback, state checks, latency display, disconnect handling and bilateral rematch
- [x] Seeded CPU at four difficulties and same-device two-player matches
- [x] Control settings in the main menu, pause and lobby with keyboard swaps, configurable mouse actions, and touch preview, size, opacity and mirroring
- [x] Independent P1 and P2 controller mappings, two presets, live controller diagram, Xbox and PlayStation labels, adjustable dead zone and single-pad assignment
- [x] Double jump, recovery special, ledge assistance, crouch, platform drop, guard, ground and air dodge
- [x] Light, heavy, special, grab into throw, Festive Energy, six ultimates and fighter passives
- [x] Damage-based knockback, stagger, ring-outs, lives, protected respawns and simultaneous final KO handling
- [x] 3D effects, HUD, follow and full-stage camera modes, original music, hit cues and results
- [x] Local pause on focus loss and online pause when a tab is hidden, rematch, fighter select, menu return, fullscreen and local settings
- [x] Simulation, input, camera and browser tests, production website build and offline single-file generator
- [x] Architecture, controls, deployment instructions and asset register

## In development and next checks

- [ ] Verify PeerJS Cloud invites and relayed connectivity across separate home and mobile networks. Check latency and mobile backgrounding. Repeat on mixed browser engines.
- [ ] Playtest all 15 pairings on all four stages with human players. Check egg volleys, frost resistance, recovery and CPU pursuit across the dungeon’s central ledge. Repeated presents can overwhelm a beginner CPU.
- [ ] Check physical controllers, keyboard rollover on No numpad, audio latency and touch comfort. Test both camera modes in fullscreen and embeds.
- [ ] Compare Chrome, Safari, Edge and Firefox on target devices. Verify controller access over HTTPS and direct opening of the standalone file wherever local file policy permits.
- [ ] Record frame-time distributions and peak memory on representative hardware, especially at High resolution during simultaneous attacks. Target 16.7 ms per frame and profile weak devices before adding more fighters.

## Known issues and technical limits

- No known blocking failure in the tested Chromium flow. Synthetic controller and touch tests cannot establish physical-device compatibility. The cloud browser disallows direct file navigation, so offline checks load the actual packaged HTML into a page with networking disabled.
- Online play is for two trusted friends. Room discovery depends on PeerJS Cloud. Direct codes require an accessible WebRTC route. Restrictive networks can prevent a connection. The game pauses prediction after 12 unconfirmed ticks. A disconnected pair needs to make a new room.
- Public matchmaking, rankings, server adjudication and automatic reconnection are unavailable. The managed Chromium test used simulated channel delivery. Separate loopback WebRTC tests covered the two signaling paths using local endpoints.
- Requires WebGL 2. Rendering throughput varies by hardware. The 60 Hz simulation limits catch-up to six ticks per display frame after a stall. Software WebGL can run slowly. Try Low resolution and reduced effects on slower hardware.
- Only standard mapped gamepads are supported. Keyboard rollover can limit simultaneous moves. Use No numpad for shared laptop play. Browser device names can be ambiguous, so button labels have a manual override.
- Touch is experimental. It controls the local fighter online and P1 on a shared device. In portrait the landscape arena is letterboxed. Small screens are easier to play in landscape.
- Two players per match, each with a different fighter. The clock counts elapsed fight time. Platforms stay fixed. Workshop machinery and dungeon flames are decorative.
- Audio needs a user gesture. Settings and bindings persist only where browser storage is available. Local file pages and embedded contexts can limit those APIs.

## Awaiting implementation

1. **Phase Two** — four-player input and camera, cemetery and tavern arenas, charged and directional variants, Holiday Takeovers, hazards and items.
2. **Phase Three** — final animation and art passes, more environmental motion, recorded voice reactions and announcer work with rights verification.
3. **Phase Four** — training, arcade and Eternal Calendar story, teams, cosmetic progression, achievements and additional modes.
4. **Phase Five** — replays, reconnection, service monitoring, authoritative game server, cross-network playtests and public matchmaking.
5. **Phase Six** — real-device performance and accessibility testing, security review, licensing and commercial review, studio site integration, player feedback and public deployment.
