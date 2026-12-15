# Season’s Beatings

**[Play Season’s Beatings in your browser](https://darkstalkermap-prog.github.io/Season-s-Beatings/)**

**Every holiday has a score to settle.** A Slop Game Studios browser fighting game.

**v0.3.0** adds Easter Bunny, Jack Frost and Krampus’s Dungeon. Pick any two different fighters and play against the CPU or a local rival. Share a keyboard and mouse or connect up to two standard gamepads. No account required.

[![Easter Bunny and Jack Frost facing off in Krampus’s Dungeon](docs/dungeon.jpg)](https://darkstalkermap-prog.github.io/Season-s-Beatings/)

## Play

Open the standalone release file `Seasons-Beatings.html` in a browser with WebGL 2 enabled. If your device restricts local HTML, use the hosted build instead. For development, follow the instructions below.

1. Choose **Play** for a CPU opponent or **Local Versus** for two players on the same device. The studio name opens credits.
2. Select a portrait for **P1**. Use **CPU** or **P2** beneath a portrait to pick your rival. Choosing a fighter already on the other side swaps the two.
3. Select **Santa’s Workshop** or **Krampus’s Dungeon**, set one to five lives and choose the CPU difficulty in solo play. Press **Fight!**
4. Build up your rival’s damage, then launch them past the arena boundaries. A ring-out costs one life. Steer back, double jump and use rising recovery to get back on stage. Last fighter standing wins.
5. Esc or Start pauses a fight. Losing focus also pauses play. After the match, rematch, change fighters or return to the menu.

[Santa’s Workshop](docs/workshop.jpg) has four ledges in two tiers. In the dungeon, fight for the high central ledge above two lower platforms. Hold down while falling to pass through. Under **Settings → Camera**, choose **Follow fighters** (default) for a closer view or **Full stage** to keep the whole deck in view.

## Fighters

| Fighter | Play style | Ultimate |
| --- | --- | --- |
| Santa Claus | Resist knockback, earn bonus energy on blocks and heavy hits, and lob explosive presents. | North Pole Express charges across the deck. |
| Krampus | Close the gap with Infernal Charge, grab from farther away and chain hits for bonus energy. | Chains of Punishment strikes nearby rivals. |
| Easter Bunny | Keep moving to build speed. Jump high and toss explosive eggs, but watch out for knockback. | Eggpocalypse launches five eggs in a volley. |
| Jack Frost | Fire straight ice shards and slow your rival with repeated ice hits. | Absolute Zero unleashes a chilling burst around Jack. |

### See the models up close

Open the **cube icon** on any fighter card. Drag the fighter or use left and right to turn the model, then choose **Close-up** to compare it with the portrait. Press Esc or B / ○ to return to your picks.

| [Easter Bunny](docs/bunny.jpg) | [Jack Frost](docs/frost.jpg) |
| --- | --- |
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

Open **How to Play** to adjust controls. Settings persist when browser storage is available.

- Under **PC controls**, select a key and press its replacement. Esc cancels. Both players need distinct keys. Assigning Space or E elsewhere removes that shortcut. Changing presets resets both players’ bindings.
- **No numpad** keeps P1’s PC controls. P2 uses arrows and H, Y, U, I, O, P, N in place of Num 4, 5, 6, 7, 8, 9, 0.
- **Classic** restores U for block, I for dodge, O for grab and Space for ultimate. It disables the extra keyboard and mouse shortcuts. Previous saved bindings load under Classic.
- **Controller** shows the first pad’s live inputs. Press a button to connect. Choose Xbox or PlayStation labels, adjust the stick dead zone or select **Shoulder jump** to swap jump and ultimate. Both bumpers together also trigger an ultimate on either layout.
- In **Local Versus** one pad defaults to P2. Change its assignment under Controller. Two pads map to P1 and P2 in browser order. Solo always uses the first pad. Touch controls on supported devices are for P1.
- Use directions to navigate menus, Enter or A / × to select, Esc or B / ○ to return, and Start / Options for the main action.

## Development

Use Node.js 22.12+ or 24 and npm. Tested on Node 24.22.3. In the repository root run the following commands.

```sh
npm ci
npm run dev
```

Open the development server at the address printed by Vite. In a cloud workspace use the existing checkout. To expose the dev process to a configured workspace preview, run `npm run dev -- --host 0.0.0.0`. No secret, external API, database, asset download step or environment variable is needed for the game. Audio starts on interaction. Storage is optional.

| Command | Purpose |
| --- | --- |
| `npm test` | Run input, camera and deterministic combat tests without rendering |
| `npm run build` | Type-check source, tests and configs, then produce the static site in `dist/` |
| `npm run preview` | Serve that production build locally |
| `npm run standalone` | Type-check and create `release/Seasons-Beatings.html` with embedded art, fonts, licenses, CSS and JS |
| `npm run test:browser` | Build both targets, launch a temporary preview on port 4173 and test with Playwright |
| `npx prettier --check src tests scripts` | Check formatting |

For browser tests install Chromium once using `npx playwright install chromium`, or point Playwright at an existing Chromium executable. In the supplied Linux environment use `CHROMIUM_PATH=/usr/bin/chromium npm run test:browser`. Close any existing service on your own test port before running the suite. Tests exercise the production UI, rendering, actual key events and emulated touch. The offline test loads the packaged HTML in an offline context and verifies decoded artwork, the HUD and the running clock.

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
