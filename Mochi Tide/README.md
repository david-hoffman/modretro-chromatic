# Mochi Tide

Mochi can swim to five islands in any order. The four corner islands each award a festival star. The cottage at the top of the map is a place to play with seals, with no score or timer.

Open [project.gbsproj](project.gbsproj) in GB Studio to edit the game. The [Islands v2.2 cartridge](build/Mochi%20Tide%20Islands%20v2.2.gbc) is the tested Game Boy Color build with solid ice and moving lifts. [Islands](build/Mochi%20Tide%20Islands.gbc) is the earlier five-island build. [Mochi Tide.gbc](build/Mochi%20Tide.gbc) preserves the original two-stage game.

![The overworld](playtest/isles.png) ![The cottage](playtest/cottage.png) ![The grotto](playtest/grotto.png)

## Controls

| Button | Preview key | Action |
| --- | --- | --- |
| Direction pad | Arrows | Swim, walk, or move the cursor |
| A | Z | Enter, jump, talk, confirm or interact |
| B | X | Cancel or run. Leave the cottage, grotto or cove |
| Start | Enter | Begin, open your bag, reset a puzzle or read cottage controls |
| Select | P | Roll a capsule on the map or in a platform level. Change a hat in the cottage |

Swim toward an island to see its entrance prompt. Swim away and approach again to reopen a dismissed prompt. Jump onto the ice and lifts from beside them. Hold A for height. On either platform course, use Start → Isles to return to the map. Start → Task gives a clue. Your fish, outfits, badges and cottage setup stay with you between visits. Exiting an unfinished course restarts its task. Resetting the cartridge clears the session.

## Where to go

- **Top center · Seal Cottage** — Pick up Mint, Berry, Sora or the duck with A. Use the arrows and press A to drop. Drop one friend onto another to trade places. Bring a seal to the fridge for a snack, the tub for bubbles, the wardrobe for a new hat, or the bed for a nap. Use Select over a friend to change their hat. Press Start for help.
- **Upper left · Peachbell Pier** — Pop the two bubbles to free the pups and find the Pearl Bell in the chest. Ride the mint lifts to the upper path. Meet Berry on the far right.
- **Upper right · Lantern Lagoon** — Climb the floating ice to the moon. Touch the three pink lamps to light them gold and reach Sora at the top. The high chest is optional. Take a couple of steps toward the next ledge before jumping. Hold A for high jumps and get a running start for wide gaps.
- **Lower left · Aurora Grotto** — Turn both crystal boards gold. A toggles the selected gem and its neighbors above, below, left and right. Start resets the current board.
- **Lower right · Sunbeam Cove** — Tap A as each fish swims under the float. Catch the minnow, salmon and gold fish. Each swims a little faster. Misses cost nothing.

The first clear of a corner island awards one star and three bonus fish. All four stars unlock the fireworks. Press Start at the ending to return to the map. Choose Start → Finale to watch again.

## Costumes

Minnows are worth 1 fish, salmon 2 and gold fish 3. Three fish buy one random, unowned costume. The sakura bloom, honey crown and lilac spots cost 9 fish altogether. Start → Outfit lets you equip an unlocked costume. Cottage dress-up is free.

## Editing and testing

- Native scenes, scripts, collisions, and variables live in `project/`. Artwork and metadata live in `assets/`. The green source images use scene palettes.
- `art/` contains hand-authored pixel sources and game generation scripts. The game runs without these scripts. Test `art/game.cjs` in a separate copy because it rewrites native resources.
- Run `make check-mochi-tide` from the repository root to verify artwork, palettes, collisions, and island connections. Test actual gameplay in a fresh cartridge build.
- `playtest/` contains native 160 × 144 emulator screenshots. Original release screenshots remain alongside the Islands screens. The [v2.2 emulator route](playtest/islands-v2.2.json) records the input sequence for a full playthrough.
