# Season’s Beatings

**[Play Season’s Beatings in your browser](https://darkstalkermap-prog.github.io/Season-s-Beatings/)**

**Every holiday has a score to settle.** A Slop Game Studios browser fighting game.

**v0.7.0** has 14 fighters, 14 home arenas and matches for up to eight players. Pick a mode in **Play**, **Local Versus** or **Online Versus**. Every arena fits all five formats. The fighting surface, ledges and side boundaries widen together and jump heights stay the same.

[![Eight fighters on the expanded deck at Sleepy Hollow](docs/teams.jpg)](https://darkstalkermap-prog.github.io/Season-s-Beatings/)

| Mode | Fighters | Deck width | Win condition |
| --- | --- | --- | --- |
| 1v1 | 2 | Original | Outlast your rival |
| 2v2 | 4 | 1.5× | Last team with lives |
| 4P FFA | 4 | 1.5× | Last fighter standing |
| 4v4 | 8 | 2× | Last team with lives |
| 8P FFA | 8 | 2× | Last fighter standing |

Each fighter has their own lives. Allies share a color and cannot damage or grab each other. **Teams → Split** puts odd and even player numbers on opposite teams. **Together** groups the first half of the slots against the second half. Choose Together to play alongside a friend against CPUs. In a free-for-all (FFA), everyone fights for themselves.

## Play with friends online

1. Open **Online Versus**, pick the format and select **Create room**. Keep the tab open.
2. Copy the invite link and share it privately with your friends. They can also type the full room code, including the format prefix for larger matches.
3. Each friend opens the link and selects **Join room**. The host sets the arena, lives and teams. Pick different fighters. You can take a CPU’s pick by selecting its portrait.
4. Wait for everyone to join, then press **Ready up** on every device. The match starts when all connected players are ready. CPUs take any open spots in larger matches. A new player, a changed pick or changed rules clear ready votes.
5. Each player uses their own **P1** controls. Follow the **YOU** marker. Esc or Start pauses for everyone. Vote **Rematch** on all devices for another round.

[![The host and guests selecting fighters and teams in a private lobby](docs/online.jpg)](docs/online.jpg)

A party host can use the same invite for another guest after someone leaves. A departing guest returns the group to the lobby. If the host leaves or a duel ends in a disconnect, make a new room. The number in milliseconds shows network round-trip time. Players should use the same game version and browsers with WebGL 2 and WebRTC.

**Privacy and connection quality.** Anyone with the invite can claim an open seat. PeerJS Cloud coordinates setup. WebRTC encrypts traffic and can reveal network addresses to connected peers. No camera, microphone or account is needed. Some networks block WebRTC. A slow connection can delay the entire match.

**Manual connection** is available for 1v1 when the room service is unavailable. The host uses **Create code** and shares it privately. The guest pastes it, chooses **Get reply code** and sends that reply to the host. The host pastes the reply and chooses **Connect**. These codes contain temporary network details and need a direct WebRTC route.

## Solo and local play

Play in a browser or open the standalone release file `Seasons-Beatings.html` offline with WebGL 2 enabled.

1. Choose **Play** for one human player or **Local Versus** to share a device. For three or more people, connect controllers and cycle **Players** to the human count. CPUs fill unused slots.
2. In 1v1, select a portrait for P1 and use **CPU** or **P2** beneath a portrait for the rival. In larger modes, select a player slot and choose a portrait. The next slot activates automatically. Picking an already selected fighter swaps the two slots.
3. Select an arena, choose one to five lives and set CPU difficulty where available. Press **Fight!**
4. Build damage and launch rivals beyond the boundaries to take lives. Steer back, double jump and use rising recovery to get back on stage. Hold down to fall through a ledge.
5. Esc or Start pauses play. After the match, rematch, change fighters or return to the menu.

## Fighters and home arenas

The arena menu shows each stage’s platform layout and home fighter. Any fighter can play on any stage. Use **Settings → Camera** to follow the action or keep the whole deck in view.

| Fighter | Home arena | Special and play style | Ultimate |
| --- | --- | --- | --- |
| Santa Claus | [Santa’s Workshop](docs/workshop.jpg) | Lob explosive presents. Gain bonus energy on blocks and heavy hits. | North Pole Express |
| Krampus | [Krampus’s Dungeon](docs/dungeon.jpg) | Rush into grabs with Infernal Charge. Chain hits for bonus energy. | Chains of Punishment |
| Easter Bunny | [Easter Wonderland](docs/wonderland.jpg) | Gain speed as you run and lob explosive eggs. | Eggpocalypse |
| Jack Frost | [Frozen Kingdom](docs/kingdom.jpg) | Slow rivals with repeated ice hits. | Absolute Zero |
| Headless Horseman | [Sleepy Hollow](docs/teams.jpg) | Throw a Flaming Pumpkin. Close hits boost speed and launch power. | Midnight Ride |
| Leprechaun | Leprechaun’s Tavern | Fire three coins. Dodging through attacks powers up the next heavy hit. | Fool’s Fortune |
| Cupid | Cupid’s Palace | Fire Heartseeker and chase rivals with a third jump. | Heartstorm |
| Father Time | New Year’s City | Slow rivals with Pendulum and dodge more often. | Midnight Chime |
| Gingerbread Warrior | Gingerbread Village | Charge through the crowd with Sugar Rush. A block stops chip damage. | Crumb Quake |
| Grim Reaper | Haunted Cemetery | Catch foes with Scythe Sweep and heal on clean melee hits. | Last Rites |
| Mother Nature | Enchanted Grove | Lob seeds with Briar Bloom and regenerate away from combat. | Wild Garden |
| Thanksgiving Turkey | Thanksgiving Dinner | Charge with Wing Rush. Hold jump while falling to glide. | Harvest Feast |
| Snowman | Winter Mountain | Throw snowballs to slow rivals before a heavy strike. | Blizzard |
| Nutcracker | North Pole Express | Fire Cannon Shot in a straight line. Heavy hits grant extra energy. | Royal March |

### See the models up close

Select the **cube icon** on a fighter card in Play or Local Versus. Drag the fighter or use left and right to turn the model, then choose **Close-up** to compare it with the portrait. Press Esc or B / ○ to return to your picks.

| [Grim Reaper](docs/reaper.jpg) | [Mother Nature](docs/nature.jpg) |
| --- | --- |
| [![Grim Reaper’s hood and skull beside his portrait](docs/reaper.jpg)](docs/reaper.jpg) | [![Mother Nature in her flower crown](docs/nature.jpg)](docs/nature.jpg) |
| [Santa Claus](docs/santa.jpg) | [Krampus](docs/krampus.jpg) |
| [![Santa with his candy cane and embroidered coat](docs/santa.jpg)](docs/santa.jpg) | [![Krampus with curved horns and chained bells](docs/krampus.jpg)](docs/krampus.jpg) |
| [Headless Horseman](docs/horseman.jpg) | [Leprechaun](docs/leprechaun.jpg) |
| [![Headless Horseman with a glowing carved pumpkin](docs/horseman.jpg)](docs/horseman.jpg) | [![Leprechaun holding a shamrock coin](docs/leprechaun.jpg)](docs/leprechaun.jpg) |
| [Easter Bunny](docs/bunny.jpg) | [Jack Frost](docs/frost.jpg) |
| [![Easter Bunny holding a painted egg beside his portrait](docs/bunny.jpg)](docs/bunny.jpg) | [![Jack Frost casting an ice spell beside his portrait](docs/frost.jpg)](docs/frost.jpg) |

## Controls

| Action | P1 · PC + mouse | P2 | Xbox | PlayStation |
| --- | --- | --- | --- | --- |
| Move | A / D | ← / → | Left stick or D-pad | Left stick or D-pad |
| Jump, then jump again | W or Space | ↑ | A | × |
| Crouch or drop through | S | ↓ | Down | Down |
| Light attack, hold to repeat | J or left click | Num 4 | X | □ |
| Special | K or E | Num 5 | Y | △ |
| Heavy attack | L or right click | Num 6 | B | ○ |
| Block on the ground | Q | Num 7 | LT | L2 |
| Dodge in facing direction | Left Shift | Num 8 | RT | R2 |
| Grab and throw | F | Num 9 | RB | R1 |
| Ultimate at full energy | R | Num 0 | LB | L1 |
| Rising recovery | W + K or Space + E | ↑ + Num 5 | A + Y | × + △ |

Open **Settings → Controls** from the title screen or choose **Controls** after pausing with Esc or Start. You can also edit bindings from How to Play, fighter selection or a private lobby. Opening Controls in the lobby clears your ready vote. Changes save automatically in this browser when storage is available. Each online player uses their own P1 settings.

[![The controller tab with per-player layouts and a live button monitor](docs/controls.jpg)](docs/controls.jpg)

- Under **Keyboard & mouse**, select a key and press its replacement. Esc cancels. If a key is taken, choose **Swap keys** or press a different key. Assigning Space or E elsewhere removes that shortcut. Set either mouse button to jump, perform an attack or defensive action, or turn it off. Changing layouts resets both keymaps and the mouse buttons.
- **No numpad** keeps P1’s PC controls. P2 uses arrows and H, Y, U, I, O, P, N in place of Num 4, 5, 6, 7, 8, 9, 0.
- **Classic** restores U for block, I for dodge, O for grab and Space for ultimate. It disables the extra keyboard and mouse shortcuts. Previous saved bindings load under Classic.
- Under **Controller**, choose P1 or P2, select an action and press a face button, bumper or trigger to swap assignments. The on-screen diagram shows live input. You can change labels, adjust the stick dead zone or choose a preset. **Shoulder jump** swaps jump and ultimate. Both bumpers together also trigger an ultimate on the presets. A custom layout disables the combo.
- For two local players a single pad defaults to P2. Change its assignment under Controller. Two pads map to P1 and P2 in browser order. With more players, the first pads go to P3 onward using the P1 layout. Additional pads go to P1 and P2, who also have keyboard controls. Check the device under each slot. Local capacity depends on the controllers exposed by the browser. Solo and online always use the first pad.
- Under **Touch**, preview button size, opacity and which hand controls movement. Touch controls your own fighter online or P1 on a shared device. Each tab has a reset option.
- Use directions to navigate menus, Enter or A / × to select, Esc or B / ○ to return, and Start / Options for the main action.

## Development

Use Node.js 22.12+ or 24 and npm. Tested on Node 24.22.3. In the repository root run the following commands.

```sh
npm ci
npm run dev
```

Open the development server at the address printed by Vite. In a cloud workspace use the existing checkout. To expose the dev process to a configured workspace preview, run `npm run dev -- --host 0.0.0.0`. No application secrets, database or environment variables are required. Automated online pairing uses the PeerJS service from the player’s browser. Audio starts on interaction. Storage is optional.

| Command | Purpose |
| --- | --- |
| `npm test` | Run controls, camera, simulation, online room, direct pairing and rollback tests without rendering |
| `npm run build` | Type-check source, tests and configs, then produce the static site in `dist/` |
| `npm run preview` | Serve that production build locally |
| `npm run standalone` | Type-check and create `release/Seasons-Beatings.html` with embedded art, fonts, licenses, CSS and JS |
| `npm run test:browser` | Build both targets, launch a temporary preview on port 4173 and test with Playwright |
| `npx prettier --check src tests scripts` | Check formatting |

For browser tests install Chromium once using `npx playwright install chromium`, or point Playwright at an existing Chromium executable. In the supplied Linux environment use `CHROMIUM_PATH=/usr/bin/chromium npm run test:browser`. Close any existing service on your own test port before running the suite. Tests exercise the production UI, rendering, actual key events and emulated touch. The offline test loads the packaged HTML in an offline context and verifies decoded artwork, the HUD and the running clock.

The online suite uses local signaling for private duels, three-browser team matches and a full eight-player lobby with a ninth browser waiting for a free seat. It uses native WebRTC when local ICE candidates are available and reports when the runner requires a simulated data channel instead. It covers invites, combat, shared pause, results, rematch, CPU fill, team selection and guest departure. A cross-network test needs devices on separate networks.

### GitHub Pages

GitHub Pages serves the root of the main branch. After editing the game, run `npm run pages` and commit the generated root `index.html` with the sources. Keep `.nojekyll` so GitHub serves the file unchanged. Edit `src/index.html` for the development template. The root file is a self-contained copy of the standalone build.

### Deployment and embedding

Upload the **contents** of `dist/` together, preserving the directory structure, to a static HTTPS host. Serve HTML, JavaScript modules, CSS, WebP and WOFF2 with their correct MIME types. Relative URLs support deployment under a subdirectory. Let the entry document revalidate and cache hashed assets long term. Keep the license files. Test the deployed base path by starting a match, which loads the 3D code separately. Do not open the multi-file build directly with the file protocol.

For a website embed, use a responsive iframe, give it a title, allow fullscreen and gamepad access, and make keyboard focus obvious. The following iframe embeds a same-origin deployment.

```html
<iframe src="/games/seasons-beatings/" title="Season’s Beatings"
        style="width:100%; aspect-ratio:16/9; border:0"
        allow="fullscreen; gamepad" allowfullscreen></iframe>
```

Use the single-file release for offline distribution. Browser file policies can affect storage and controllers. It embeds code and assets, so a strict hosting policy that blocks inline scripts should use the multi-file build.

See [architecture and extension guide](ARCHITECTURE.md), [development checklist](CHECKLIST.md) and [asset register](ASSETS.md).
