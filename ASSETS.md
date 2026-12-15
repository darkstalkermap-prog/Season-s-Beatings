# Asset and licensing register

## Created for this prototype

| Files | Origin and intended use |
| --- | --- |
| `docs/controls.jpg` | In-game screenshot of the controller settings |
| `docs/online.jpg` | In-game screenshot of the private 4v4 lobby with a temporary test invite |
| `docs/workshop.jpg`, `docs/dungeon.jpg`, `docs/kingdom.jpg`, `docs/wonderland.jpg` | In-game screenshots of the four original arenas for the repository overview |
| `docs/santa.jpg`, `docs/krampus.jpg`, `docs/bunny.jpg`, `docs/frost.jpg`, `docs/horseman.jpg`, `docs/leprechaun.jpg` | In-game gallery captures of the original six fighters beside their portraits |
| `docs/teams.jpg`, `docs/reaper.jpg`, `docs/nature.jpg` | In-game 4v4 capture and two model viewer close-ups |
| `public/art/champions.webp`, `public/art/guardians.webp` | Original AI-generated 1254 × 1254 portrait sheets, four 627 × 627 tiles each. The first contains Cupid, Father Time, Gingerbread Warrior and Grim Reaper. The second contains Mother Nature, Thanksgiving Turkey, Snowman and Nutcracker. |
| `src/visuals/blossoms.ts`, `eternity.ts`, `harvest.ts`, `parade.ts`, `festivalDetails.ts` | Procedural meshes, colors, accessories and facial detail for the eight additional fighters |
| `src/visuals/holiday*.ts` | Ten original 3D arenas, platform surfaces, skies and environmental animation |
| `public/art/clash.webp` | AI-generated holiday fight key art, 1672 × 941, converted to WebP for the title screen |
| `public/art/logo.webp` | AI-generated transparent Season’s Beatings logotype, 1200 × 600 WebP |
| `public/art/roster.webp` | AI-generated portrait sheet based on the project key art, two 750 × 750 portraits, Santa on the left |
| `public/art/rivals.webp` | AI-generated portrait sheet, two 887 × 887 portraits with Easter Bunny on the left and Jack Frost on the right |
| `public/art/legends.webp` | AI-generated original portrait sheet based on both previous sheets, two 887 × 887 portraits with Headless Horseman on the left and Leprechaun on the right |
| `src/visuals/horseman.ts`, `leprechaun.ts`, `midnightRide.ts` | Procedural pumpkin carving and armor, Leprechaun face, hat and lucky coin, and animated spectral horse |
| `src/visuals/kingdom.ts`, `kingdomSky.ts`, `kingdomPalace.ts` | Ice bridge, snow, palace, valley and aurora shader |
| `src/visuals/wonderland.ts`, `wonderlandPaint.ts` | Spring village, eggs, flowering trees, mushroom ledges and drifting petals |
| `src/visuals/fighter.ts`, `legends.ts`, `sculpt.ts`, `fighterMaterial.ts` | Original procedural rigs, sculpted faces and limbs, Santa’s fur trim and gloves, Krampus’s mane, horns and moving sash, poses and lighting shader |
| `src/visuals/bunnyAndFrost.ts`, `portraits.ts` | Original procedural models, faces and poses for Easter Bunny and Jack Frost |
| `src/visuals/dungeon.ts`, `dungeonFire.ts` | Original dungeon scenery, chains, fire and ember effects |
| `src/visuals/arena.ts`, `workshopMesh.ts`, `workshopSky.ts`, `effects.ts`, `scene.ts` | Original workshop geometry, toy railcars, bells, ledges, canvas textures, contact shadows, gifts, sleigh, chains, eggs, ice shards and effects |
| `src/guide.ts`, `src/icons.ts`, `public/flake.svg`, `src/snow.ts` | Original SVG controller diagram, icons, favicon and canvas snow |
| `src/audio.ts` | Original note sequences for Workshop Waltz, Midnight March, Cinder Canticle, Aurora Glass, Sugar Meadow, The Lantern Gallop, Lucky Reel, Rosewater Waltz, Twelve Bright Bells, Icing on the Roof, Parish of Shadows, Fernsong, The Harvest Table, Summit Lights and The Polar Local. Also includes result fanfares, synthesized combat and interface sounds. Web Audio generates all sound at runtime. No recordings, loops or samples imported |

The 3D models and scenery are playable prototype assets awaiting final art review. The character concepts draw on traditional folklore. No existing commercial game assets were used. Generated graphics and the title should receive the studio's rights, similarity and trademark review before any commercial release. This register documents provenance.

## Redistributed dependencies

| Package | Locked version | License and notice |
| --- | --- | --- |
| [Three.js](https://threejs.org/) | 0.180.0 | [MIT](public/licenses/three.txt) |
| [PeerJS](https://github.com/peers/peerjs) | 1.5.5 | [MIT](public/licenses/peerjs.txt) |
| [eventemitter3](https://github.com/primus/eventemitter3) | 4.0.7 | [MIT](public/licenses/peerjs.txt) |
| [peerjs-js-binarypack](https://github.com/peers/js-binarypack) | 2.1.0 | [MIT](public/licenses/peerjs.txt) |
| [@msgpack/msgpack](https://github.com/msgpack/msgpack-javascript) | 2.8.0 | [ISC](public/licenses/peerjs.txt) |
| [webrtc-adapter](https://github.com/webrtchacks/adapter) | 9.0.6 | [BSD-3-Clause](public/licenses/peerjs.txt) |
| [sdp](https://github.com/fippo/sdp) | 3.2.3 | [MIT](public/licenses/peerjs.txt) |
| [Barlow](https://fontsource.org/fonts/barlow) via Fontsource | 5.3.1 | [SIL Open Font License 1.1](public/licenses/barlow.txt) |
| [Barlow Condensed](https://fontsource.org/fonts/barlow-condensed) via Fontsource | 5.3.1 | [SIL Open Font License 1.1](public/licenses/barlow-condensed.txt) |
| [Bangers](https://fontsource.org/fonts/bangers) via Fontsource | 5.3.1 | [SIL Open Font License 1.1](public/licenses/bangers.txt) |

PeerJS provides WebRTC data connections for online matches. Its browser module embeds eventemitter3 for events and imports peerjs-js-binarypack and @msgpack/msgpack for serialization. It also imports webrtc-adapter for browser compatibility, which uses sdp to process session descriptions. The [combined notices](public/licenses/peerjs.txt) reproduce the six package licenses and include the copyright notices from the adapter source files.

Font files ship locally with the build. Notices come from the installed packages. The hosted build retains the license directory, and the offline package embeds the notices behind links in Credits. Keep notices with distributed copies. Development tools are pinned in package-lock.json and are not needed by players.

## Asset pipeline

- Keep the main characters in the right portion of the title illustration and reserve dark space on the left. Check the portrait crop separately. Retain the logo's transparency.
- Keep portrait tiles square. Update background positions for new portraits in selection and the HUD. Update the offline asset list and decoding test when changing paths.
- Batch static geometry where possible. Test silhouettes at close range and across the full deck in both camera modes. Preserve key attack cues in reduced-effects mode.
- For new third-party work, record the source, author, version, license, permitted uses, attribution and any changes. For music, clear the composition and the specific recording separately.
