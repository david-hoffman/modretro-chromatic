# Mochi Tide

Mochi can swim to five islands in any order. The four corner islands each award a festival star. The cottage at the top of the map is a place to play with seals, with no score or timer.

Play [Mochi Tide v2.4](build/Mochi%20Tide%20v2.4.gbc) on Game Boy Color. Open [project.gbsproj](project.gbsproj) in GB Studio to edit the game.

The [v2.3 cartridge](build/Mochi%20Tide%20v2.3.gbc) added [music and sound effects](playtest/islands-v2.3.wav). The [Islands v2.2 cartridge](build/Mochi%20Tide%20Islands%20v2.2.gbc) introduced solid ice and moving lifts. [Islands](build/Mochi%20Tide%20Islands.gbc) is the earlier five-island build. [Mochi Tide.gbc](build/Mochi%20Tide.gbc) preserves the original two-stage game.

![The overworld](playtest/isles.png) ![The cottage](playtest/cottage.png) ![The grotto](playtest/grotto.png)

## Controls

| Button | Preview key | Action |
| --- | --- | --- |
| Direction pad | Arrows | Swim, walk, or move the cursor |
| A | Z | Enter, jump, talk, confirm or interact |
| B | X | Cancel or run. Leave the cottage, grotto or cove |
| Start | Enter | Begin, open the menu, reset a puzzle or ask about a playhouse wish |
| Select | P | Preview capsule odds on the map or a platform course. Change hats or start a dance in the playhouse |

Swim toward an island to see its entrance prompt. Swim away and approach again to reopen a dismissed prompt. Jump onto the ice and lifts from beside them. Hold A for height. On either platform course, Start → Task gives a clue. Use Start → Help on the map or a platform course for controls, rolls and saving.

## Saving and continuing

Return to the map before turning off. The game saves automatically when you enter the map, finish a map purchase, leave the map wardrobe or reach the fireworks. To check that you're done, choose **Start → Save** on the map and wait for **Game saved!** On a platform course, choose **Start → Isles → Exit and save**. In the playhouse, set down your friend or undo with B before pressing B to leave.

After a restart press **Start → Continue**. You resume at the center of the map with your fish, wardrobe, equipped look, island stars, playhouse layout, hats and wishes. Unfinished island tasks restart. A roll on a platform course saves when you return to the map. One save slot belongs to this build. **New game** asks before replacing it. Earlier versions had no in-game save to import.

## Where to go

- **Top center · Seal Cottage** — Press A to lift a friend. Follow the star and press A to drop. Drop onto another friend to swap places. Press B to undo a pickup. Press Start over a friend for their wish. Select changes a seal's hat or lets Ducky lead a dance. Mint wants a snack, Berry wants a hat, Sora needs a nap and Ducky wants bubbles. Each wish gives a fish once. You can keep playing after all four.
- **Upper left · Peachbell Pier** — Pop the two bubbles to free the pups and find the Pearl Bell in the chest. Ride the mint lifts to the upper path. Meet Berry on the far right.
- **Upper right · Lantern Lagoon** — Climb the floating ice to the moon. Touch the three pink lamps to light them gold and reach Sora at the top. The high chest is optional. Take a couple of steps toward the next ledge before jumping. Hold A for high jumps and get a running start for wide gaps.
- **Lower left · Aurora Grotto** — Turn both crystal boards gold. A toggles the selected gem and its neighbors above, below, left and right. Start resets the current board.
- **Lower right · Sunbeam Cove** — Tap A as each fish swims under the float. Catch the minnow, salmon and gold fish. Each swims a little faster. Misses cost nothing.

The first clear of a corner island awards one star and three blue minnows. All four stars unlock the fireworks. Press Start at the ending to return to the map. Choose Start → Finale to watch again.

## Capsule rolls

Each catch adds one fish of its color. Check **Start → Fish** for your counts. Press **Select**, pick an offer, and read the odds before confirming payment. Press **B** at the payment prompt to compare another offer for free.

| Cost per roll | Favored outfit | Chance with all three locked |
| --- | --- | --- |
| 3 blue minnows | Sakura Bloom | 75% |
| 2 pink salmon | Honey Crown | 75% |
| 1 gold fish | Lilac Spots | 75% |

The other two outfits start at 12.5% each. With two left, the odds are 75% and 25% if your favorite is still locked, or 50% each if you own it. The last outfit is guaranteed. Three paid rolls complete the collection. A win equips the new look immediately. Choose **Start → Outfit** to switch for free. Once all three are yours, Select opens the wardrobe.

![Mint's wish star](playtest/wish.png) ![Blue fish odds](playtest/odds.png) ![After Continue](playtest/continued.png)

## Sound

Seven original tracks loop on the cartridge. The title theme carries into the overworld. Each island and the fireworks have their own tune. The 22 sound effects include a rising note when Mochi jumps, different chimes for each fish and a splash when you make a catch. Try giving a seal a bath or putting it to bed.

GB Studio uses the tracker songs in `assets/music/` and the sound effects in `assets/sounds/`. Their sources are `art/music.cjs`, `art/tracker.cjs` and `art/effects.cjs`. Effects use channels 2 and 4 so the melody and bass can keep playing.

## Editing and testing

- Native scenes, scripts, collisions, and variables live in `project/`. Artwork and metadata live in `assets/`. The green source images use scene palettes.
- `art/` contains hand-authored pixel sources and game generation scripts. The game runs without these scripts. Test `art/game.cjs` in a separate copy because it rewrites native resources.
- Run `make check-mochi-tide` from the repository root to verify artwork, palettes, collisions, island connections and sound assignments. Test actual gameplay in a fresh cartridge build.
- `playtest/` contains native 160 × 144 emulator screenshots and input sequences. The [v2.4 route](playtest/islands-v2.4.json) covers five islands, four wishes, fireworks, cancelling a purchase, paying once in each fish color, and restarting with Continue. The [older route](playtest/islands-v2.2.json) covers v2.2 and v2.3.

From this folder, use the ModRetro PyBoy environment on macOS to check audio and persistence. The save test boots the cartridge a second time with only the battery memory, then compares the screens. Expect all four stars and the message “All 3 outfits!” Both tests keep player saves untouched.

```sh
py="$HOME/Library/Application Support/modretro-chromatic/toolchain/.local/pyboy-venv/bin/python"
"$py" art/audio-test.py "build/Mochi Tide v2.4.gbc" --route
"$py" art/audio-test.py "build/Mochi Tide v2.4.gbc" --loop
"$py" art/save-test.py "build/Mochi Tide v2.4.gbc" --route playtest/islands-v2.4.json
```
