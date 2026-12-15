# Development checklist · v0.2.0

## Completed for Phase One

- [x] Browser entry, title art, selection, fighter details, match setup and controls guide
- [x] Two 3D fighters with sculpted faces, jointed knees, costume details and rim lighting
- [x] Wider workshop, four pass-through ledges on two tiers, retuned movement and CPU platform pursuit
- [x] Seeded CPU at four difficulties and same-device two-player matches
- [x] Three keyboard presets, rebinding, P1 mouse shortcuts and supplementary touch controls
- [x] Two gamepad layouts, controller diagram, Xbox and PlayStation labels, adjustable dead zone and single-pad assignment
- [x] Double jump, recovery special, ledge assistance, crouch, platform drop, guard, ground and air dodge
- [x] Light, heavy, special, grab into throw, Festive Energy, two ultimates and passive bonuses
- [x] Damage-based knockback, stagger, ring-outs, lives, protected respawns and simultaneous final KO handling
- [x] 3D effects, HUD, follow and full-stage camera modes, original music, hit cues and results
- [x] Pause on focus loss, rematch, fighter select, menu return, fullscreen and local settings
- [x] Simulation, input, camera and browser tests, production website build and offline single-file generator
- [x] Architecture, controls, deployment instructions and asset register

## In development and next checks

- [ ] Human playtesting for input feel, recovery generosity, projectile pressure and CPU fairness. Test whether Easy lets a new player learn the controls and whether Expert stays readable. Beginner CPU play can be exploited by repeatedly throwing presents.
- [ ] Check physical controllers, keyboard rollover on No numpad, audio latency and touch comfort. Test both camera modes in fullscreen and embeds.
- [ ] Compare Chrome, Safari, Edge and Firefox on target devices. Verify controller access over HTTPS and direct opening of the standalone file wherever local file policy permits.
- [ ] Record frame-time distributions and peak memory on representative hardware, especially at High resolution during simultaneous attacks. Target 16.7 ms per frame and profile weak devices before adding more fighters.

## Known issues and technical limits

- No known blocking failure in the tested Chromium flow. Synthetic controller and touch tests cannot establish physical-device compatibility. The cloud browser disallows direct file navigation, so offline checks load the actual packaged HTML into a page with networking disabled.
- Requires WebGL 2. Rendering throughput varies by hardware. The 60 Hz simulation limits catch-up to six ticks per display frame after a stall. Software WebGL can run slowly. Try Low resolution and reduced effects on slower hardware.
- Only standard mapped gamepads are supported. Keyboard rollover can limit simultaneous moves. Use No numpad for shared laptop play. Browser device names can be ambiguous, so button labels have a manual override.
- Touch is experimental and P1 only. In portrait the landscape arena is letterboxed. Small screens are easier to play in landscape.
- Two fixed player slots and one instance of each model. No mirror match or additional stages. The clock counts elapsed fight time. The workshop machinery is decorative and the platforms remain fixed.
- Audio needs a user gesture. Settings and bindings persist only where browser storage is available. Local file pages and embedded contexts can limit those APIs.

## Awaiting implementation

1. **Phase Two** — independent roster choices, four-player input and camera, four more fighters, cemetery and spring arenas, charged and directional variants, Holiday Takeovers, hazards and items.
2. **Phase Three** — final animation and art passes, more environmental motion, recorded voice reactions and announcer work with rights verification.
3. **Phase Four** — training, arcade and Eternal Calendar story, teams, cosmetic progression, achievements and additional modes.
4. **Phase Five** — replay and state restoration tests, validated multiplayer server, private rooms, synchronization, rollback evaluation and matchmaking. No online service is exposed.
5. **Phase Six** — real-device performance and accessibility testing, security review, licensing and commercial review, studio site integration, player feedback and public deployment.
