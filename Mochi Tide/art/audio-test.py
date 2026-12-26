"""Headless audio smoke test. Uses the ModRetro PyBoy environment (includes NumPy).

py="$HOME/Library/Application Support/modretro-chromatic/toolchain/.local/pyboy-venv/bin/python"
"$py" art/audio-test.py "build/Mochi Tide v2.5.gbc" --route --sample
"""
import argparse
import io
import json
from pathlib import Path
import wave

import numpy as np
from pyboy import PyBoy

ROOT = Path(__file__).resolve().parents[1]
ROUTE = ROOT / "playtest/islands-v2.5.json"
RATE = 24000


def inputs(sequence):
    for part in sequence.split(","):
        keys, duration = part.split()
        if keys.startswith("."):
            yield {keys[1:]}, 3
            keys = "-"
        yield set() if keys == "-" else set(keys.split("+")), int(duration)


def main():
    cli = argparse.ArgumentParser(description="Check title and map audio in a built cartridge.")
    cli.add_argument("rom", type=Path)
    cli.add_argument("--route", nargs="?", type=Path, const=ROUTE, metavar="JSON",
                     help="also replay all sections in the supplied or default Islands route")
    cli.add_argument("--sample", action="store_true", help="write build/preview-audio.wav")
    cli.add_argument("--loop", action="store_true", help="check the title over its full 32-second cycle")
    args = cli.parse_args()
    route = json.loads((args.route or ROUTE).read_text())
    # In-memory cartridge prevents loading or overwriting the player's save.
    gb = PyBoy(io.BytesIO(args.rom.read_bytes()), window="null", cgb=True, sound_emulated=True,
               sound_volume=100, sound_sample_rate=RATE, log_level="ERROR")
    gb.set_emulation_speed(0)
    held = set()
    frames, sections = [], {}
    # All our effect pulses have an envelope period of 1. The music uses 2 to 5.
    effects = []

    def play(keys, duration):
        for button in sorted(held - keys):
            gb.button_release(button)
        for button in sorted(keys - held):
            gb.button_press(button)
        held.clear()
        held.update(keys)
        for _ in range(duration):
            if not gb.tick(1, False, True):
                raise RuntimeError("Emulation stopped prematurely")
            # PyBoy 2.7.0 raw_buffer_head is a byte count, not stereo sample pairs.
            sound = gb.sound
            pcm = np.frombuffer(sound.raw_buffer, dtype=np.int8, count=sound.raw_buffer_head)
            frames.append(pcm.reshape(-1, 2).copy())
            effects.append(gb.memory[0xff17] & 0x0f == 1)

    try:
        boot = list(inputs(route["boot"]))
        if boot[0][0] or boot[0][1] < 130 or "start" not in boot[1][0]:
            cli.error("expected a title wait of >=130 frames followed by Start")
        if args.loop:
            boot[0] = (set(), boot[0][1] + 60 * 34)
        for keys, duration in boot:
            play(keys, duration)
        start = boot[0][1]
        # Skip the system startup jingle, the title confirmation and map introduction.
        sections["Title"] = (96, start)
        if args.loop:
            sections["Second lap"] = (start - 100, start)
        sections["Start"] = (start + 1, start + 11)
        map_start = len(frames) - 16
        if args.route:
            sections["Overworld"] = (map_start, len(frames) + 20)
            for name, sequence in route["route"].items():
                first = len(frames)
                for keys, duration in inputs(sequence):
                    play(keys, duration)
                sections[name] = (first, len(frames))
        else:
            play(set(), 180)
            sections["Overworld"] = (map_start, len(frames))
    finally:
        gb.stop(save=False)

    failed = []
    for name, (first, last) in sections.items():
        segment = frames[first:last]
        # Reject DC and isolated blips. Test channel variation within each frame.
        active = sum(bool(len(f)) and f.std(axis=0).max() >= 0.5 for f in segment)
        print(f"{name:12} frames {first+1:5}-{last:<5}  active {active}/{len(segment)}")
        if active < len(segment) // 3:
            failed.append(name)
    for name in ("Start", "Night", "Comet", "Pier", "Pup", "Mango", "Cottage", "Wishes",
                 "Grotto", "Snowflakes", "Moonbeams", "Cove", "Fireworks", "Twin Tides",
                 "Zigzag Reef", "Encore", "End"):
        if name in sections:
            first, last = sections[name]
            hits = sum(effects[first:last])
            print(f"{name:12} effects active on {hits} frames")
            if hits == 0:
                failed.append(name + " effects")
    if args.sample:
        path = ROOT / "build/preview-audio.wav"
        path.parent.mkdir(exist_ok=True)
        with wave.open(str(path), "wb") as out:
            out.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
            for f in frames[96:]:
                out.writeframesraw((f.astype("<i2") * 256).tobytes())
        print(path)
    if failed:
        raise SystemExit("Insufficient audio in " + ", ".join(failed))


if __name__ == "__main__":
    main()
