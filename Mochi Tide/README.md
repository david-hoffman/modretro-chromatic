# Mochi Tide

Play as Mochi, a little white seal who delivers two lost treasures before the lantern festival. This is a two-level Game Boy Color prototype. Open `project.gbsproj` in GB Studio to edit it. The playable cartridge is `build/Mochi Tide.gbc`.

![Mochi Tide](playtest/title.png) ![Mochi and Mint](playtest/pier.png) ![Lantern Lagoon](playtest/lagoon.png)

## Controls

| Game button | ModRetro preview | Action |
| --- | --- | --- |
| Left / Right | Arrow keys | Move |
| A | Z | Jump, talk, confirm, or advance text. Hold for a higher jump. |
| B | X | Run while moving, or back out of a menu |
| Start | Enter | Begin, open the pouch and outfit menu, or replay from the festival |
| Select | P | Try the capsule machine or open the completed wardrobe |

## Two errands

- **Peachbell Pier** — Mint points you toward Berry’s Pearl Bell. Jump through the floating ice near the carp windsocks. Touch the chest above the middle of the pier. Bring the bell to Berry at the far right to catch the ferry.
- **Lantern Lagoon** — Pudding has a tip for the big jumps. Follow the high ice steps after the second shrine gate. Grab the Star Lamp from the chest above the last arrow. Land beside Sora at the right end for the fireworks.

Both routes have a safe floor. Backtrack if you miss a chest. The speech balloon marks a friend you can talk to with A. The heart marks a friend waiting for your delivery. Start → Task repeats the current clue.

## Fish and costumes

Blue minnows add 1 fish, pink salmon add 2 and gold star fish add 3. Check Start → Pouch for the total. The pier has 12 pickups worth 20 fish. The lagoon has 13 worth 24. The treasure chests are separate from the fish.

A capsule costs 3 fish. Confirm the roll with A. Each roll gives a new look and equips it. The collection includes a sakura flower, a honey crown and lilac spots. Three rolls cost 9 fish in total. Change back to plain Mochi or a favorite unlock under Start → Outfit. No real money or duplicate rewards.

Start at the ending returns to the pier with your remaining fish and outfits. Powering off or resetting starts over. The game has no cartridge save feature.

## Project layout

- `project/` contains native scenes, events, actors, triggers, collision data, palettes and settings. Edit these through GB Studio.
- `assets/` contains the registered backgrounds, sprite sheets, frame, cursor and font. Manual-color background sources appear green until the scene palettes are applied.
- `art/` holds the original drawings, level plans, palette maps and authoring scripts. GB Studio runs without the scripts. Running `art/game.cjs` regenerates the original scene scripts, actors, variables and settings and will overwrite later editor changes. Use it only in a copy.
- `node art/check.cjs --final` checks the initial maps, palette assignments and collisions against their art plans.
- `playtest/` holds 160 × 144 screenshots captured from the finished cartridge with PyBoy.
- `build/festival-web/` is the final official GB Studio web export. The earlier `build/web/` export is retained for the first play session. Preview save states belong to their particular build.
