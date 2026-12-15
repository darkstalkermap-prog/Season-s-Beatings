# Season’s Beatings

**[Play Season’s Beatings in your browser](https://darkstalkermap-prog.github.io/Season-s-Beatings/)**

**Every holiday has a score to settle.** A Slop Game Studios browser fighting game.

**v0.6.0** brings the roster to six with **Headless Horseman** and **Leprechaun**. Santa and Krampus have new 3D sculpts. All four arenas, including **Frozen Kingdom** and **Easter Wonderland**, are available in solo, local and private online play. Use **Settings → Controls** to adjust your keyboard, mouse, controller and touch layout. No account required.

[![The host and guest choosing their fighters in a private lobby](docs/online.jpg)](https://darkstalkermap-prog.github.io/Season-s-Beatings/)

## Play with a friend online

1. [Open the game](https://darkstalkermap-prog.github.io/Season-s-Beatings/) and select **Online Versus → Create room**.
2. Choose **Copy invite link**, send it privately to one friend and leave the tab open. You can also share the 12-character room code.
3. Your friend opens the link and presses **Join room**. They can also open **Online Versus** and enter the code.
4. Choose different fighters. The host sets the stage and number of lives. Both players press **Ready up**. Changing a pick or the rules resets readiness.
5. Use your own **P1** bindings, mouse or first controller, even if you joined as P2. Look for **YOU** above your fighter. Esc or Start pauses for both players. Choose **Rematch** on both devices to play again.

The number in milliseconds shows the round-trip time between the browsers. Use an up-to-date WebRTC and WebGL 2 browser on each device. If a player leaves or the connection drops, create a fresh room. Reopen the game on both devices if versions differ.

**Connection and privacy.** Share the link only with a trusted friend. Anyone with the link or code could claim the guest slot before they do. PeerJS Cloud coordinates setup. WebRTC encrypts the match traffic and may expose network addresses to the other player. Neither player needs to share a camera or microphone. Some networks block WebRTC.

**If the room service is unavailable**, both players can choose **Online Versus → Manual connection**. The host uses **Create code** and shares it privately. The guest pastes it, chooses **Get reply code** and sends that reply back. The host pastes the reply and chooses **Connect**. These longer codes contain temporary connection details. This option needs a direct WebRTC route between the devices.

## Solo and local play

Open the standalone release file `Seasons-Beatings.html` in a browser with WebGL 2 enabled. If your device restricts local HTML, use the hosted build instead. For development, follow the instructions below.

1. Choose **Play** for a CPU opponent or **Local Versus** for two players on the same device. The studio name opens credits.
2. Select a portrait for **P1**. Use **CPU** or **P2** beneath a portrait to pick your rival. Choosing a fighter already on the other side swaps the two.
3. Choose one of the four arenas, set one to five lives and choose the CPU difficulty in solo play. Press **Fight!**
4. Build up your rival’s damage, then launch them past the arena boundaries. A ring-out costs one life. Steer back, double jump and use rising recovery to get back on stage. Last fighter standing wins.
5. Esc or Start pauses a fight. Losing focus also pauses play. After the match, rematch, change fighters or return to the menu.

## Arenas

| [Jack Frost’s Frozen Kingdom](docs/kingdom.jpg) | [Easter Bunny’s Easter Wonderland](docs/wonderland.jpg) |
| --- | --- |
| [![The snowflake bridge, castle and aurora](docs/kingdom.jpg)](docs/kingdom.jpg) | [![Spring village with painted eggs, flowers and mushroom ledges](docs/wonderland.jpg)](docs/wonderland.jpg) |
| Five ice platforms offer three routes up from the deck. Watch for rivals dropping from the high pair. | Two broad mushroom caps leave a wide central opening. Use the space underneath to dodge high attacks. |

[Santa’s Workshop](docs/workshop.jpg) has four ledges in two tiers. In [Krampus’s Dungeon](docs/dungeon.jpg), fight for the high central ledge above two lower platforms. Hold down while falling to pass through platforms. Under **Settings → Camera**, choose **Follow fighters** (default) for a closer view or **Full stage** to keep the whole deck in view.

## Fighters

| Fighter | Play style | Ultimate |
| --- | --- | --- |
| Santa Claus | Resist knockback, earn bonus energy on blocks and heavy hits, and lob explosive presents. | North Pole Express charges across the deck. |
| Krampus | Close the gap with Infernal Charge, grab from farther away and chain hits for bonus energy. | Chains of Punishment strikes nearby rivals. |
| Easter Bunny | Keep moving to build speed. Jump high and toss explosive eggs, but watch out for knockback. | Eggpocalypse launches five eggs in a volley. |
| Jack Frost | Fire straight ice shards and slow your rival with repeated ice hits. | Absolute Zero unleashes a chilling burst around Jack. |
| Headless Horseman | Lob a Flaming Pumpkin. Land close hits to build up to three temporary speed and launch bonuses. | Midnight Ride summons a spectral horse to charge across the arena. |
| Leprechaun | Throw three coins or blink past attacks. Each successful dodge adds two damage to your next heavy hit, up to six. | Fool’s Fortune plants three gold traps. Jump to avoid them. Dodging through one disarms all three. |

### See the models up close

Select the **cube icon** on a fighter card in Play or Local Versus. Drag the fighter or use left and right to turn the model, then choose **Close-up** to compare it with the portrait. Press Esc or B / ○ to return to your picks.

| [Santa Claus](docs/santa.jpg) | [Krampus](docs/krampus.jpg) |
| --- | --- |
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
- In **Local Versus** one pad defaults to P2. Change its assignment under Controller. Two pads map to P1 and P2 in browser order. Solo and online always use the first pad.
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

The online suite runs two isolated browser sessions with local signaling. It uses native WebRTC when local ICE candidates are available and reports when the runner requires a simulated data channel instead. It covers invite, combat, shared pause, results, rematch and leaving. A public signaling and cross-network test needs two devices on separate networks.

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
