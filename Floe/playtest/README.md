# Floe playtest

**Passed all eight boards and replay** in PyBoy 2.7.0 with the [Game Boy Color build](../build/Floe-v1.gbc). GB Studio 4.3.2 compiled [the project](../project.gbsproj). The plugin validated the cartridge header and reported 131,072 bytes (128 KiB).

![Title](frames/title.png) ![Rules](frames/guide.png) ![First board](frames/drift.png) ![All clear](frames/win.png)

## What was tested

| Behavior | Observed emulator frames |
|---|---|
| Pickup and undo | The fish disappeared by [317](frames/pickup.png). A restored the [starting position](frames/drift.png) and fish at [385](frames/undo.png). |
| Collision with rock | Holding right from [543](frames/inlet.png) through [561](frames/wall.png) left Pip in place. |
| Reset | B after a [pickup](frames/inletfish.png) restored Inlet at [623](frames/reset.png). |
| Goal before all pickups | Landing on the flag at [997](frames/earlyflag.png) left Shelf active. |
| Repeated undo | Two undos returned Pip to the flag at [1131](frames/twice.png) with both fish back. |
| Short input | Four frames of left followed by 64 neutral frames carried Pip to the [opposite edge](frames/tap.png). |
| Victory and replay | The [win screen](frames/win.png) appeared by frame 4996. A restarted Drift at [5055](frames/replay.png). |

The starting images and corresponding undo, reset, wall and replay images match byte for byte. The [input log](run.json) gives the exact button sets, frame counts, samples and cartridge SHA-256 digest. Start from a fresh boot, advance 160 frames and observe. For each remaining entry hold only the listed buttons for the given number of frames. An empty button list releases everything. The last observation ended at frame 5063.

## Puzzle routes

The solver checks 698 reachable states across eight boards. The minimum number of slides is 2 + 4 + 5 + 6 + 8 + 10 + 12 + 14 = **61**. The emulator run included extra moves for testing.

<details>
<summary>Show shortest solutions</summary>

R, L, U and D mean right, left, up and down.

| Board | First observed frame | Shortest route |
|---|---|---|
| [Drift](frames/drift.png) | 257 | RU |
| [Inlet](frames/inlet.png) | 543 | ULDL |
| [Shelf](frames/shelf.png) | 935 | URDLD |
| [Strait](frames/strait.png) | 1507 | LURDRU |
| [Flurry](frames/flurry.png) | 1948 | LDRURDRU |
| [Frost](frames/frost.png) | 2521 | URDRULDRDL |
| [Fjord](frames/fjord.png) | 3218 | RDLDLDRURURD |
| [Aurora](frames/aurora.png) | 4043 | LDRURULDRDLULU |

</details>

## Scope

The first build placed Pip at half the intended coordinates. The corrected build uses 32 subpixels per pixel. The same opening inputs now put Pip on the bottom row and stop him at the first rock. The plugin reported an unresolved recording lock during shutdown. Its follow-up status showed no active emulator or pending worker requests. This report uses screenshots returned directly by the emulator.

The separate browser export loaded in the built-in Chromatic player. The full run used the native cartridge above. Audio and physical hardware remain unverified. Nothing was flashed.
