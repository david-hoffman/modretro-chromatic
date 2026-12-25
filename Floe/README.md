# Floe

![Pip on the ice](playtest/frames/title.png) ![Drift, the first puzzle](playtest/frames/drift.png) ![Flurry, the fifth puzzle](playtest/frames/flurry.png)

Guide Pip through eight ice fields. Slide over every coral fish, then **stop on the yellow flag**. Rocks and the edge of the ice stop a slide. A short tap is enough.

## Play

Open the [Game Boy Color cartridge image](build/Floe-v1.gbc) in a compatible emulator, or use the ModRetro Chromatic preview. Press A on the title and again on the rules screen. Release the controls when a board loads.

| Action | Handheld | Preview keyboard |
|---|---|---|
| Start, confirm or replay | A or Start | Z or Enter |
| Slide | Directional pad | Arrow keys |
| Undo one slide | A | Z |
| Reset this board | B | X |

Undo restores the fish you collected on that slide. It remembers up to 16 slides on the current board. The game has no timer, lives or saved progress. After the last flag, replay starts at Drift.

## Edit or rebuild

Open [project.gbsproj](project.gbsproj) in GB Studio. This build used GB Studio 4.3.2. In the ModRetro Chromatic plugin, select that file and use `web_preview` to open a playable web export. Use `rom_build` with an unused output filename under `build/` to make a cartridge image.

Each board runs its own On Init script. The Game Boy Virtual Machine (GBVM) events set up the board, move Pip, update the fish and track undo. Native sound and transition events handle feedback and scene changes. The board uses a 9 × 7 grid. Each square is 16 × 16 pixels. The top left corner of square (x, y) is (8 + 16x, 24 + 16y) pixels. Actor origins are 8 pixels lower.

The checked-in project runs without Python. The following optional tools use only Python 3's standard library. Run them from this folder.

- `python3 -B tools/solve.py` checks that every reachable state has a path to the finish. Its output contains puzzle solutions.
- `python3 -B tools/check.py` checks the project scripts, actor positions and saved test evidence.
- [tools/levels.json](tools/levels.json) defines the puzzles. Each row uses P for Pip, F for a fish, G for the flag, # for rock and . for ice.
- [tools/game.py](tools/game.py) prints the generated scene events as JSON. It does not write to the project. It relies on the current scene indices and the top-to-bottom, left-to-right order of fish actors.
- [tools/art.py](tools/art.py) generates the custom native pixel sheets and tile palette maps, including [the title art](tools/splash.py). Running it replaces those source images. It leaves GB Studio metadata untouched.

For a layout change, keep the background, tile colors, rock collision layer, fish actors and On Init events in sync. Use the updated maps from `tools/palettes.json` with the plugin's palette tools. Preserve event and actor IDs when updating scripts. The movement script checks the board data directly, so changing only the collision overlay will not move a rock.

See the [playtest report](playtest/README.md) for the tested route, screenshots and limitations.
