# Asset and licensing register

## Created for this prototype

| Files | Origin and intended use |
| --- | --- |
| `docs/workshop.jpg` | In-game screenshot of Santa’s Workshop in Full stage mode for the repository overview |
| `public/art/clash.webp` | AI-generated holiday fight key art, 1672 × 941, converted to WebP for the title screen |
| `public/art/logo.webp` | AI-generated transparent Season’s Beatings logotype, 1200 × 600 WebP |
| `public/art/roster.webp` | AI-generated portrait sheet based on the project key art, two 750 × 750 portraits, Santa on the left |
| `src/visuals/fighter.ts`, `sculpt.ts` | Original procedural rigs, sculpted faces and limbs, Santa’s fur trim and gloves, Krampus’s mane, horns and moving sash, poses and lighting shader |
| `src/visuals/arena.ts`, `workshopMesh.ts`, `workshopSky.ts`, `effects.ts`, `scene.ts` | Original workshop geometry, toy railcars, bells, ledges, canvas textures, contact shadows, gifts, sleigh, chains and effects |
| `src/guide.ts`, `src/icons.ts`, `public/flake.svg`, `src/snow.ts` | Original SVG controller diagram, icons, favicon and canvas snow |
| `src/audio.ts` | Original note sequences for Workshop Waltz and Midnight March, result fanfares, synthesized combat and interface sounds. Web Audio generates all sound at runtime. No recordings, loops or samples imported |

The 3D models and scenery are playable prototype assets awaiting final art review. The character concepts draw on traditional folklore. No existing commercial game assets were used. Generated graphics and the title should receive the studio's rights, similarity and trademark review before any commercial release. This register documents provenance.

## Redistributed dependencies

| Package | Locked version | License and notice |
| --- | --- | --- |
| [Three.js](https://threejs.org/) | 0.180.0 | [MIT](public/licenses/three.txt) |
| [Barlow](https://fontsource.org/fonts/barlow) via Fontsource | 5.3.1 | [SIL Open Font License 1.1](public/licenses/barlow.txt) |
| [Barlow Condensed](https://fontsource.org/fonts/barlow-condensed) via Fontsource | 5.3.1 | [SIL Open Font License 1.1](public/licenses/barlow-condensed.txt) |
| [Bangers](https://fontsource.org/fonts/bangers) via Fontsource | 5.3.1 | [SIL Open Font License 1.1](public/licenses/bangers.txt) |

Font files ship locally with the build. Notices come from the installed packages. The hosted build retains the license directory, and the offline package embeds the notices behind links in Credits. Keep notices with distributed copies. Development tools are pinned in package-lock.json and are not needed by players.

## Asset pipeline

- Keep the main characters in the right portion of the title illustration and reserve dark space on the left. Check the portrait crop separately. Retain the logo's transparency.
- Keep portrait tiles square. Update background positions for new portraits in selection and the HUD. Update the offline asset list and decoding test when changing paths.
- Batch static geometry where possible. Test silhouettes at close range and across the full deck in both camera modes. Preserve key attack cues in reduced-effects mode.
- For new third-party work, record the source, author, version, license, permitted uses, attribution and any changes. For music, clear the composition and the specific recording separately.
