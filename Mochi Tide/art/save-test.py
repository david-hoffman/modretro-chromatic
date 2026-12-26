"""Cold-boot a cartridge twice and check its battery-backed RAM in memory.

python art/save-test.py ROM --route playtest/islands-v2.5.json

Inputs follow art/audio-test.py. Inspect before.png and after.png to confirm
the game actually restores the expected progress after the second boot.
"""
import argparse
import json
from hashlib import sha256
from io import BytesIO
from pathlib import Path

from pyboy import PyBoy

BUTTONS = {"a", "b", "start", "select", "up", "down", "left", "right"}
BANK_SIZE = 8192


def inputs(sequence):
    steps = []
    for part in sequence.lower().split(","):
        try:
            keys, count = part.split()
            count = int(count)
        except ValueError:
            raise argparse.ArgumentTypeError(f"expected buttons and frames in {part!r}") from None
        tap = keys.startswith(".")
        buttons = set() if keys == "-" else set(keys.removeprefix(".").split("+"))
        if not buttons <= BUTTONS or count < 0 or (not tap and count == 0):
            raise argparse.ArgumentTypeError(f"invalid button or frame count in {part!r}")
        if tap:
            steps.append((buttons, 3))
            buttons = set()
        if count:
            steps.append((buttons, count))
    return steps


def boot(rom, steps, battery=None):
    # PyBoy receives no paths. It cannot discover or replace a player's save.
    gb = PyBoy(BytesIO(rom), ram_file=BytesIO(battery) if battery is not None else None,
               window="null", cgb=True, log_level="ERROR")
    ram, screenshot = BytesIO(), BytesIO()
    try:
        gb.set_emulation_speed(0)
        if battery is not None:
            # Verify every bank before the CPU can initialize or modify it.
            # PyBoy 2.7 rejects a slice ending at 0xC000. Read the last byte separately.
            for offset in range(0, len(battery), BANK_SIZE):
                bank = offset // BANK_SIZE
                actual = bytes(gb.memory[bank, 0xA000:0xBFFF]) + bytes([gb.memory[bank, 0xBFFF]])
                if actual != battery[offset:offset + BANK_SIZE]:
                    raise SystemExit(f"Cold-boot SRAM mismatch in bank {bank}")
        held = set()
        for buttons, frames in steps:
            for key in sorted(held - buttons):
                gb.button_release(key)
            for key in sorted(buttons - held):
                gb.button_press(key)
            held = buttons
            if not gb.tick(frames, render=True, sound=False):
                raise SystemExit("Emulation stopped prematurely")
        gb.screen.image.save(screenshot, format="PNG")
    finally:
        gb.stop(save=True, ram_file=ram, rtc_file=BytesIO())
    return ram.getvalue(), screenshot.getvalue()


def main():
    cli = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    cli.add_argument("rom", type=Path)
    cli.add_argument("before", nargs="?", type=inputs)
    cli.add_argument("after", nargs="?", type=inputs)
    cli.add_argument("--route", type=Path, help="Replay a full route and compare the final screens")
    cli.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[1] / "build/save-test")
    args = cli.parse_args()
    rom = args.rom.read_bytes()
    if args.route:
        if args.before or args.after:
            cli.error("Choose a route or two custom input sequences")
        route = json.loads(args.route.read_text())
        if sha256(rom).hexdigest() != route["sha256"]:
            cli.error("Cartridge differs from the route's tested build")
        args.before = inputs(", ".join([route["boot"], *route["route"].values()]))
        args.after = inputs(route["coldBoot"])
    elif not args.before or not args.after:
        cli.error("Supply --route or both input sequences")
    print(f"ROM SHA-256 {sha256(rom).hexdigest()}")
    battery, before = boot(rom, args.before)
    if not battery or not any(battery) or battery == b"\xff" * len(battery):
        raise SystemExit("Empty SRAM after the first boot. Check the save trigger and wait for it to finish.")
    updated, after = boot(rom, args.after, battery)
    print(f"Verified {len(battery)} SRAM bytes on cold boot, SHA-256 {sha256(battery).hexdigest()}")
    print(f"SRAM SHA-256 after replay {sha256(updated).hexdigest()}")
    args.output.mkdir(parents=True, exist_ok=True)
    for name, image in (("before", before), ("after", after)):
        path = args.output / f"{name}.png"
        if path.is_symlink() or (path.exists() and path.stat().st_nlink > 1):
            raise SystemExit(f"Refusing to overwrite a linked file: {path}")
        path.write_bytes(image)
        print(f"{path} SHA-256 {sha256(image).hexdigest()}")
    if args.route:
        if before != after:
            raise SystemExit("The final game screen changed across the cold boot")
        print("Identical final screens before and after Continue")


if __name__ == "__main__":
    main()
