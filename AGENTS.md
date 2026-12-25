# Working on Chromatic games

## Scope the change

- Keep one Git repository with one top-level folder per game. See the [root README](README.md) for the game list and release workflow.
- Read the target game's README and run `git status --short` first. Other games and even files in the same game may have work in progress. Preserve those edits and stage only paths or hunks you changed for this task.
- Before using the ModRetro Chromatic plugin, check its active project. Select the intended game's `project.gbsproj` before editing or building. Preserve active play sessions and recordings.

## Protect the source

- Keep GB Studio resources, asset metadata and source art together. Preserve existing resource and event IDs when editing.
- For Floe board changes, keep `tools/levels.json`, the scene scripts, fish positions, rock collisions and board art in sync. The movement script reads the board layout directly.
- `Floe/tools/art.py` replaces artwork. `Mochi Tide/art/game.cjs` rewrites game resources. Run these generators in a separate copy first and review the diff before applying changes.
- Write test builds to a fresh name inside the game's `build/` folder. Preserve tracked release cartridges and local saves. Flash hardware only when explicitly requested.

## Verify the result

- From the repository root, run `make check-floe` or `make check-mochi-tide` for the game you changed. Run `make check` for shared changes.
- For gameplay or visual changes, build the edited project and playtest the affected path in an emulator. The Make targets check files and saved evidence. They do not run the game.
- Report the build tested, the inputs and outcome, and any unverified behavior. Distinguish emulator results from checks on a physical Chromatic.
