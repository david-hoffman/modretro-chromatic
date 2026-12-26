# Mochi Tide

Swim to five islands in any order. The four corner islands have ten courses between them. Seal Cottage at the top of the map is a dollhouse with no score or timer.

Play [Mochi Tide v2.5](build/Mochi%20Tide%20v2.5.gbc) on Game Boy Color or Chromatic. Open [project.gbsproj](project.gbsproj) in GB Studio to edit the game.

![The overworld](playtest/isles.png) ![Mango Marina](playtest/mango.png) ![Comet Crossing](playtest/comet.png)

Clear the first course on each corner island to earn a festival star and three blue minnows. **Return to the dock** to choose a new course or replay an old favorite. Each of the six extra courses awards a pearl and a gold fish the first time you clear it. Check **Start → Stars** on the map for progress.

Four stars start the fireworks. Press **Start** to go back to the map. When you have all six pearls, choose **Start → Finale** and stay through the heart bursts to see the encore.

## Controls

| Button | Preview key | Action |
| --- | --- | --- |
| Direction pad | Arrows | Swim, walk, or move the cursor |
| A | Z | Enter, jump, talk, confirm or interact |
| B | X | Cancel or run. Leave the cottage, grotto or cove |
| Start | Enter | Begin, open the menu, reset a puzzle, see fishing help or ask about a wish |
| Select | P | Preview capsule odds on the map or a platform course. In the cottage, dress a seal, dance with Ducky or change the lights |

Swim toward an island to see its entrance prompt. Swim away and approach again to reopen a dismissed prompt. Use **Start → Help** on the map or a platform course for controls, rolls and saving.

## Saving and continuing

Return to the map before turning off. The game saves automatically when you enter the map, finish a map purchase, leave the map wardrobe or reach the fireworks. To check that you're done, choose **Start → Save** on the map and wait for **Game saved!** On a platform course, choose **Start → Isles → Exit and save**. In the playhouse, set down your friend or undo with B before pressing B to leave.

After a restart press **Start → Continue**. You resume at the center of the map with your fish, wardrobe, equipped look, courses, stars, pearls, cottage layout, outfits, lights and wishes. Unfinished island tasks restart. A roll on a platform course saves when you return to the map. **New game** asks before replacing the single save slot. Keep your v2.4 save separate. Compatibility across releases is unverified.

## Four platform courses

Hold **A** for a high jump. Run with **B** for wide gaps. Approach solid ice and mint lifts from the side. Watch the puffers swim a lap before jumping. A hit sends you back to a nearby landing. You keep your fish and mission progress. **Start → Task** gives a clue.

- **Upper left · Peachbell Pier** — Pop two bubbles to free the pups and find the Pearl Bell in the chest. Ride the mint lifts to the upper path and meet Berry on the right. In **Mango Marina**, collect three gold stars before you reach Berry.
- **Upper right · Lantern Lagoon** — Touch three pink lamps to turn them gold and climb to Sora. The high chest is optional. In **Comet Crossing**, light four lamps and find Sora. Look for one lamp near the tide.

## Sunbeam Cove and Aurora Grotto

![The pink fishing net](playtest/net.png) ![Aurora Grotto](playtest/grotto.png)

At the **lower right**, steer the pink net onto a fish. When the net turns gold and you hear a chime, **press and hold A**. Release it between attempts. An early press briefly stalls the net. Catch a blue minnow, pink salmon and gold fish to finish each course.

1. **Sunny Bay** teaches left and right aiming.
2. **Twin Tides** adds depth. Use up and down to follow faster fish.
3. **Zigzag Reef** has diving fish and the tightest timing. Aim ahead of a turn.

At the **lower left**, turn all the crystals gold on two boards per course. **A** flips the selected crystal and its neighbors. **Star cross** flips a plus shape, **Snowflakes** flips an X and **Moonbeams** flips a 3 × 3 square. Try a corner to change fewer crystals. **Start** resets the board.

## Seal Cottage

![Trying on outfits](playtest/dressing-room.png) ![The cottage at dusk](playtest/dusk.png)

Swim to the **top center**. Press **Select** on a seal to open the dressing room. Up and down pick a seal. Left and right cycle through seven looks, including a strawberry dress, sea dragon hoodie, witch costume and festival robe. **A** keeps the whole group's outfits. **B** cancels the changes. These looks are free and separate from Mochi's capsule collection.

Press **A** to lift a friend. Follow the star and press **A** to drop. Drop onto another friend to swap places. **B** undoes a pickup. Try **Select** on Ducky for a dance or on the empty floor to switch between daylight and dusk.

Press **Start** over a friend for their wish. Mint wants a snack, Berry wants a hat, Sora needs a nap and Ducky wants bubbles. Each wish gives a fish once. You can keep playing after all four.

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
- Run `make check-mochi-tide` from the repository root to verify artwork, collisions, puzzle solutions, island connections, audio assignments and the cartridge checksum. Test gameplay in an emulator separately.
- The [v2.5 playtest](playtest/islands-v2.5.json) records the controller inputs for all ten courses, the cottage, the fireworks and encore, three paid rolls and Continue. The animation below shows native 160 × 144 emulator frames.

![Festival fireworks and six-pearl encore](playtest/fireworks-v2.5.gif)

From this folder, use the ModRetro PyBoy environment on macOS to check audio and persistence. The save test boots the cartridge a second time with only the battery memory, then compares the screens. Expect all four stars and the message “All 3 outfits!” Both tests keep player saves untouched.

```sh
py="$HOME/Library/Application Support/modretro-chromatic/toolchain/.local/pyboy-venv/bin/python"
"$py" art/audio-test.py "build/Mochi Tide v2.5.gbc" --route
"$py" art/audio-test.py "build/Mochi Tide v2.5.gbc" --loop
"$py" art/save-test.py "build/Mochi Tide v2.5.gbc" --route playtest/islands-v2.5.json
```

## Earlier builds

The [v2.4 cartridge](build/Mochi%20Tide%20v2.4.gbc) added saves and a [full playtest](playtest/islands-v2.4.json). The [v2.3 cartridge](build/Mochi%20Tide%20v2.3.gbc) added [music and sound effects](playtest/islands-v2.3.wav). The [Islands v2.2 cartridge](build/Mochi%20Tide%20Islands%20v2.2.gbc) introduced solid ice and moving lifts. The [older playtest](playtest/islands-v2.2.json) covers v2.2 and v2.3. [Islands](build/Mochi%20Tide%20Islands.gbc) is the earlier five-island build. [Mochi Tide.gbc](build/Mochi%20Tide.gbc) preserves the original two-stage game.
