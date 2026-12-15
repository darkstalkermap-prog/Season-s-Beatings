# Season’s Beatings

**[Play Season’s Beatings in your browser](https://darkstalkermap-prog.github.io/Season-s-Beatings/)**

**Every holiday has a score to settle.** A Slop Game Studios browser fighting game.

This is the Phase One prototype. Santa Claus and Krampus face off in Santa’s Workshop. Play against the CPU or share a keyboard and up to two standard gamepads. No accounts or services are required.

## Play

Open the standalone release file `Seasons-Beatings.html` in a browser with WebGL 2 enabled. If your device restricts local HTML, use the hosted build instead. For development, follow the instructions below.

1. Choose **Play** for a CPU opponent or **Local Versus** for two players on the same device. The studio name opens credits.
2. Select the P1 portrait. The other fighter goes to P2 or the CPU. Click **Lives** to cycle through one to five and **CPU** to change difficulty. Press **Fight!**
3. Build damage, then launch the other fighter past the stage boundaries. Each ring-out takes a life. You can still steer, jump and recover after leaving the platform. The last fighter standing wins.
4. After the match, rematch, switch fighters or return to the menu. Press Esc or Start in a fight to pause. Losing focus automatically pauses live play.

| Action | P1 | P2 | Standard gamepad |
| --- | --- | --- | --- |
| Move | A / D | ← / → | Left stick or D-pad |
| Jump, then jump again | W | ↑ | A |
| Crouch or drop through a ledge | S | ↓ | Down |
| Light attack, hold to repeat | J | Num 4 | X |
| Special | K | Num 5 | Y |
| Heavy attack | L | Num 6 | B |
| Block on the ground | U | Num 7 | LT |
| Dodge in facing direction | I | Num 8 | RT |
| Grab and automatically throw | O | Num 9 | RB |
| Ultimate at full energy | Space | Num 0 | LB + RB |
| Rising recovery | W + K | ↑ + Num 5 | A + Y |

Use **How to Play** to change keyboard bindings, including on laptops without a number pad. Select a key and press its replacement. Esc cancels. The game rejects keys assigned to either player. On supported touch devices P1 has on-screen controls. In local play one pad goes to P2, two pads map to P1 and P2 in browser slot order. Press a pad button to wake the controller. In menus use directions to navigate, A or Enter to select, B or Esc to return, and Start for the main action.

Santa resists knockback and gains bonus energy for blocking and heavy hits. His present explodes on contact or landing. Use North Pole Express to sweep across the stage. Krampus moves faster, grabs farther and gains bonus energy for consecutive hits. Infernal Charge closes gaps. Chains of Punishment strikes around him. Spot the windup and dodge to evade an ultimate. Holding guard alone will not stop it or a grab.

## Development

Use Node.js 22.12+ or 24 and npm. Tested on Node 24.22.3. In the repository root run the following commands.

```sh
npm ci
npm run dev
```

Open the development server at the address printed by Vite. In a cloud workspace use the existing checkout. To expose the dev process to a configured workspace preview, run `npm run dev -- --host 0.0.0.0`. No secret, external API, database, asset download step or environment variable is needed for the game. Audio starts on interaction. Storage is optional.

| Command | Purpose |
| --- | --- |
| `npm test` | Run input and deterministic combat tests without rendering |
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

For a website embed, use a responsive iframe, give it a title, allow fullscreen and gamepad access, and make keyboard focus obvious. Example for a same-origin deployment:

```html
<iframe src="/games/seasons-beatings/" title="Season’s Beatings"
        style="width:100%; aspect-ratio:16/9; border:0"
        allow="fullscreen; gamepad" allowfullscreen></iframe>
```

Use the single-file release for offline distribution. Browser file policies can affect storage and controllers. It embeds code and assets, so a strict hosting policy that blocks inline scripts should use the multi-file build.

See [architecture and extension guide](ARCHITECTURE.md), [development checklist](CHECKLIST.md) and [asset register](ASSETS.md).
