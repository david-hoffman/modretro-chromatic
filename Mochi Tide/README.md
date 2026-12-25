# Mochi Tide

Mochi can swim to five islands in any order. The four corner islands each award a festival star. The cottage at the top of the map is a place to play with seals, with no score or timer.

Play [Mochi Tide v2.3](build/Mochi%20Tide%20v2.3.gbc) on Game Boy Color or [listen to a 36-second emulator recording](playtest/islands-v2.3.wav). Open [project.gbsproj](project.gbsproj) in GB Studio to edit the game.

The [Islands v2.2 cartridge](build/Mochi%20Tide%20Islands%20v2.2.gbc) introduced solid ice and moving lifts. [Islands](build/Mochi%20Tide%20Islands.gbc) is the earlier five-island build. [Mochi Tide.gbc](build/Mochi%20Tide.gbc) preserves the original two-stage game.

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

## Sound

Seven original tracks loop on the cartridge. The title theme carries into the overworld. Each island and the fireworks have their own tune. The 22 sound effects include a rising note when Mochi jumps, different chimes for each fish and a splash when you make a catch. Try giving a seal a bath or putting it to bed.

GB Studio uses the tracker songs in `assets/music/` and the sound effects in `assets/sounds/`. Their sources are `art/music.cjs`, `art/tracker.cjs` and `art/effects.cjs`. Effects use channels 2 and 4 so the melody and bass can keep playing.

## Editing and testing

- Native scenes, scripts, collisions, and variables live in `project/`. Artwork and metadata live in `assets/`. The green source images use scene palettes.
- `art/` contains hand-authored pixel sources and game generation scripts. The game runs without these scripts. Test `art/game.cjs` in a separate copy because it rewrites native resources.
- Run `make check-mochi-tide` from the repository root to verify artwork, palettes, collisions, island connections and sound assignments. Test actual gameplay in a fresh cartridge build.
- `playtest/` contains native 160 × 144 emulator screenshots. Original release screenshots remain alongside the Islands screens. The [v2.2 emulator route](playtest/islands-v2.2.json) records the input sequence for a full playthrough.

From this folder, use the ModRetro PyBoy environment on macOS to check audio across the full route and through a second lap of the title music. Both tests use an in-memory cartridge and leave saves alone.

```sh
py="$HOME/Library/Application Support/modretro-chromatic/toolchain/.local/pyboy-venv/bin/python"
"$py" art/audio-test.py "build/Mochi Tide v2.3.gbc" --route
"$py" art/audio-test.py "build/Mochi Tide v2.3.gbc" --loop
```
