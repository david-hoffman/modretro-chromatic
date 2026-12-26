# Deathwatch — The Last Signal

**Deck 01 · Scrolling Game Boy Color demo · v3**

[Cartridge](build/Deathwatch-Deck01-v3.gbc) · [GB Studio project](project.gbsproj) · [Original concept](CONCEPT.md) · [Playtest inputs](playtest-v3/inputs.json)

Deploy one of five Deathwatch Terminators at a time. Press **Select** (**P** in the browser) to swap the active Marine in place. Each keeps his own armour, ammunition and weapon cooldown. Secure the crystal, pull a stranded psyker out of the Choir and send a distress signal. You can lose brothers and still finish the mission.

| Hull | Auspex | Reactor | Vault |
| --- | --- | --- | --- |
| ![Arrival](playtest-v3/hull.png) | ![Contacts and goal](playtest-v3/auspex.png) | ![Crossfire](playtest-v3/cross.png) | ![Alpha](playtest-v3/signal.png) |

## First run

Tap **A** at the title and again at the briefing. Follow the centre aisle east to the blue crystal. Press **B** when you see `B USE`. Clear the Hull, then press **B** at the east door. In the Choir, find the robed psyker near the north end, press **B** to rescue her and clear the way north to the Nave.

| Chromatic | Browser | Action |
| --- | --- | --- |
| D-pad | Arrows | Walk and face north, south, east or west. |
| A | Z | Hold to fire. At contact range or with an empty gun, swing at nearby enemies on all sides. |
| B | X | Pickups, rescues and exits take priority. Elsewhere, Vale can heal the roster. |
| Select | P | Cycle through living Marines at the same position and facing. |
| Start | Enter | Pause on the auspex radar. Use Select or Left/Right to change pages. Press Start, A or B to resume. |
| Up or Down, then A | Arrows, then Z | Choose a rank reward. Release fire before confirming. |

### Read the room

The gold triangle marks your active Marine. Switching keeps the camera steady and any shots in flight continue on their original path. Face a threat before firing. Each shot aims at the nearest enemy in a forward cone, then travels in a straight line. Walls stop rounds. Firing down an empty lane still costs ammo.

The bottom panel shows armour, weapon, ammo, rank, experience points (XP) and squad size. Vale sees `KITS` in place of `TEAM`. `FOES` includes enemies still to arrive. The name after `>` on the third row is the next Marine. An available **B** action takes that space. The bottom row gives directions to the objective.

Red arrows point to enemies off screen. A flashing contact is still emerging. **Move clear of the four acid markers** before they close in.

Press **Start** to pause and check three pages.

1. **Auspex** shows the full room with brackets around the current view. Gold marks you, red dots mark enemies and purple diamonds mark objectives. Hollow contacts are emerging. Outward arrows show exits.
2. **Deck** highlights your room in gold. A `+` marks a cleared room.
3. **Team** lists each Marine's armour and ammo, your upgrades and Vale's remaining kits when space allows.

### Choose your route

- **North from the Nave** cuts the gate to the Vault. The breach gives the swarm a southern entrance, and you miss the extra XP and supplies.
- **East from the Nave** leads to the reactor crossing (`CROSS`). Go north to the lift or detour south to the cache. Use the supplies to restore all survivors' armour and ammo and refill your three medkits. Return north through the crossing, then head west from the lift. The gate stays sealed.
- **In the Vault** cover the psyker until the signal reaches 100% and kill the Alpha. Some enemies head straight for the psyker. Hits on her cost your active Marine armour. Stay close enough to intercept them.

### Build a squad

Voss carries a bolter. Kern's chainfist swings faster and hits harder. Pyre's short-range flamer burns groups and leaves fire on the floor. Grym's assault cannon fires heavy rounds in quick succession. When a Marine falls, the next survivor takes his place. The rescued psyker still follows you.

Vale starts with three medkits. **B HEAL** spends one kit to restore up to two armour points to every wounded survivor. A healthy team spends nothing. Clearing a room partially refills ammo and, if Vale survives, restores one armour point to the active Marine.

Kills and pickups earn XP. Ranks cost 6, 10, 14 and then 4 more XP each time. Choose one of three random rewards per rank. Each can stack twice. A plus sign marks an existing perk.

| Upgrade | Effect per pick |
| --- | --- |
| Piercing Rounds | One extra point of damage per shot or melee hit. |
| Rapid Cycler | Shorter attack cooldown. |
| Ceramite | One more current and maximum armour per survivor. |
| Blood Oath | Recover armour every fourth kill, then every second kill. |
| Munitions | Refill everyone's ammo now and improve room resupply. |
| Overwatch | Your active suit fires a free bolt at nearby threats, including behind you. A second pick fires more often. |
| Servo Stride | Faster movement. |
| Concussion | Longer stun on ordinary enemies. |
| Wide Arc | Longer melee reach. |

The map stays fixed so you can learn it. Enemy entries and reward choices vary. Runs roll Fast Brood, Acid Rain or Iron Brood. A wipe resets rank, upgrades, casualties and route choices. The best kill count lasts until the cartridge resets. There is no permanent upgrade currency or save file.

## Build and verify

This fan demo uses an original squad and encounters. Its large concept illustrations are reference material. The actual cartridge uses native pixel art and synthesized effects.

Open [project.gbsproj](project.gbsproj) in GB Studio and export a Game Boy Color cartridge. Keep test builds under a fresh name in `build/`. The scene canvas shows the boot scene, which calls the [native game loop](plugins/deck/engine/src/dw_main.c) once.

Each of the seven rooms measures 256 × 240 pixels. A 160 × 112 view scrolls above a fixed 32-pixel panel. Keep the [room art](art/rooms.cjs), [movement and collisions](plugins/deck/engine/src/dw_move.c), [radar terrain](art/radar.cjs) and [auspex](plugins/deck/engine/src/dw_scan.c) in sync. The engine separates [combat](plugins/deck/engine/src/dw_fight.c), [sprites](plugins/deck/engine/src/dw_sprites.c) and [panels](plugins/deck/engine/src/dw_draw.c).

Run `make check-deathwatch` from the repository root to verify the boot event, generated graphics, cartridge checksums and saved playtest files. This check does not launch an emulator.

### Cartridge playtest

I tested [Deathwatch-Deck01-v3.gbc](build/Deathwatch-Deck01-v3.gbc) in PyBoy. Each run in [inputs.json](playtest-v3/inputs.json) begins at boot. The log records buttons, elapsed frames, cumulative frames and capture names. Both routes use identical inputs through the Nave.

| Test | Observed result |
| --- | --- |
| Select at Hull entry | [Voss](playtest-v3/voss.png), [Kern](playtest-v3/kern.png), [Pyre](playtest-v3/pyre.png), [Vale](playtest-v3/vale.png), [Grym](playtest-v3/grym.png) and [back to Voss](playtest-v3/back-voss.png). The automated check compares the 16 × 16 sprite at the same position in all six frames. |
| Swap after scrolling | [Voss facing north](playtest-v3/north.png) and [Kern in the same spot](playtest-v3/kern-north.png). After [Grym fell](playtest-v3/fallen.png), Select [skipped him](playtest-v3/skip-fallen.png). |
| Medic and weapons | Vale [healed](playtest-v3/healing.png) Kern from [2](playtest-v3/wounded.png) to [4 armour](playtest-v3/healed.png). Pyre fired [into an empty room](playtest-v3/fired.png) and [ignited the floor](playtest-v3/flame.png). |
| North gate | [Signal sent](playtest-v3/win.png) at rank 7 with 55 kills and 5 survivors. |
| Reactor, cache and lift | [Full resupply](playtest-v3/restocked.png), then [signal sent](playtest-v3/lift-win.png) at rank 9 with 87 kills and 5 survivors. |
| Wipe and restart | [Rank 2](playtest-v3/rank-two.png), [squad lost](playtest-v3/lost.png), then a [fresh run](playtest-v3/redeploy.png) with [all five alive and no upgrades](playtest-v3/reset.png). |

The browser uses a separate GB Studio web export. A short blank screen can appear during transitions. Physical Chromatic performance and sound quality are unverified.

The [five-on-screen demo](build/Deathwatch-Deck01-v2.1.gbc) and [first demo](build/Deathwatch-Deck01.gbc) retain their original playtests. From the repository root, check them with `python3 -B DeathwatchDeck/tools/check.py --v2` or `python3 -B DeathwatchDeck/tools/check.py --archive`.
