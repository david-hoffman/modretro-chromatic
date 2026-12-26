# Chromatic games

One Git repository holds all our Game Boy Color games. Each game lives in its own top-level folder. Open its project file in GB Studio or select it in the ModRetro Chromatic plugin.

| Game | Project | Playable cartridge | First snapshot |
| --- | --- | --- | --- |
| [Floe](Floe/README.md) | [GB Studio](Floe/project.gbsproj) | [Floe-v1.gbc](Floe/build/Floe-v1.gbc) | `floe/v1` |
| [Mochi Tide](Mochi%20Tide/README.md) | [GB Studio](Mochi%20Tide/project.gbsproj) | [Mochi Tide.gbc](Mochi%20Tide/build/Mochi%20Tide.gbc) | `mochi-tide/v1` |
| [Deathwatch — The Last Signal](DeathwatchDeck/README.md) | [GB Studio](DeathwatchDeck/project.gbsproj) | [Deck 01 v3](DeathwatchDeck/build/Deathwatch-Deck01-v3.gbc) | Playtest |

## Check the games

Run `make check` from this folder with Make, Python 3 and Node.js installed. These checks leave project assets intact and do not launch the emulator.

- `make check-floe` checks puzzle solvability, scene scripts, actor placements, the cartridge checksum and the recorded playtest.
- `make check-mochi-tide` checks the cartridge is present and compares the original scenes, palettes and collisions with their art plans.
- `make check-deathwatch` checks the boot event, scrolling maps, squad artwork, cartridge checksums and recorded playtests.

## Work on one game

Start from a clean working tree. For example, to work on Floe, run these commands from the repository root.

```sh
git switch -c floe/ice-physics
# Edit and playtest Floe.
make check
git add -- Floe/
git diff --cached --stat
git diff --cached --check
git commit -m "Floe: Adjust slide speed"
```

Use `git log --oneline -- "Mochi Tide/"` to see changes to one game. Each release tag points to a whole repository snapshot. To export just one game as a ZIP file without changing the working tree, run `git archive --output=../floe-v1.zip floe/v1 -- Floe/`.

## Add a game

1. Create a sibling folder such as `New Game/` with its own `project.gbsproj`, project resources, assets and README. Keep the shared Git history at the repository root.
2. Include source art, tools, licenses and any playtest evidence worth keeping. Add a game-specific check to the [Makefile](Makefile) when available.
3. Use `build/` for local exports. To track a playable cartridge, add its exact path as an exception in [.gitignore](.gitignore) and link it in the table above. Generated web players, saves, device backups and local archives stay out of Git.
4. Commit the game folder and any shared files you changed. For a tested release, use a game-specific tag such as `new-game/v1`.
