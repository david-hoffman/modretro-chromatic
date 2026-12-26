"""Check the boot scene, generated assets, Deck 01 cartridge and playtest."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import struct
import subprocess
import tempfile
import zlib


ROOT = Path(__file__).resolve().parents[1]
ENGINE = Path("plugins/deck/engine")
SWAP_FRAMES = ("voss", "kern", "pyre", "vale", "grym", "back-voss")


def check_boot():
    settings = json.loads((ROOT / "project/settings.gbsres").read_text())
    files = (ROOT / "project/scenes").glob("*/scene.gbsres")
    scenes = (json.loads(p.read_text()) for p in files)
    by_id = {s["id"]: s for s in scenes}
    start = by_id[settings["startSceneId"]]
    call = r"(?m)^\s*VM_CALL_NATIVE\s+b_dw_main,\s*_dw_main\s*$"
    if not any(event["command"] == "EVENT_GBVM_SCRIPT"
               and not event["args"].get("__comment")
               and re.search(call, event["args"]["script"]) for event in start["script"]):
        raise SystemExit("Start scene must call dw_main")
    plugin = json.loads((ROOT / "plugins/deck/plugin.json").read_text())
    source = (ROOT / ENGINE / "src/dw_main.c").read_text()
    if plugin["type"] != "enginePlugin" or "void dw_main(void) OLDCALL BANKED" not in source:
        raise SystemExit("Missing deck engine plugin or native entry point")


def check_png(path, width, height):
    data = path.read_bytes()
    header = b"\x89PNG\r\n\x1a\n\x00\x00\x00\x0dIHDR" + struct.pack(">II", width, height)
    if not data.startswith(header) or not data.endswith(b"IEND\xae\x42\x60\x82"):
        raise SystemExit(f"{path}: expected a {width} x {height} PNG")
    return data


def hull_sprite(data):
    # Decode the PyBoy capture only through the 16 x 16 sprite on Hull entry.
    centre_x, centre_y = 50, 56
    if data[24:29] != b"\x08\x06\x00\x00\x00":
        raise SystemExit("Expected an 8-bit RGBA PyBoy capture for the swap test")
    offset = 33  # after IHDR
    compressed = bytearray()
    while offset < len(data):
        size, kind = struct.unpack_from(">I4s", data, offset)
        if kind == b"IDAT":
            compressed.extend(data[offset + 8:offset + 8 + size])
        offset += size + 12
    raw = zlib.decompress(compressed)
    stride = 1 + 160 * 4
    if len(raw) != 144 * stride:
        raise SystemExit("Invalid swap capture size")
    above = bytearray((centre_x + 8) * 4)
    sprite = bytearray()
    for y in range(centre_y + 8):
        start = y * stride
        mode = raw[start]
        if mode > 4:
            raise SystemExit("Invalid PNG row filter in swap capture")
        row = bytearray(raw[start + 1:start + 1 + len(above)])
        for i, value in enumerate(row):
            left = row[i - 4] if i >= 4 else 0
            up = above[i]
            if mode == 4:  # Paeth, with ties resolved left, up, then diagonal
                diagonal = above[i - 4] if i >= 4 else 0
                estimate = left + up - diagonal
                predictor = min((left, up, diagonal), key=lambda v: abs(v - estimate))
            else:
                predictor = (0, left, up, (left + up) // 2)[mode]
            row[i] = (value + predictor) & 255
        if y >= centre_y - 8:
            sprite.extend(row[(centre_x - 8) * 4:])
        above = row
    return bytes(sprite)


def byte_array(source, name):
    match = re.search(r"\buint8_t\s+" + name + r"\[\]\s*=\s*\{([^}]*)\}", source)
    if not match:
        raise SystemExit(f"Missing generated {name} array")
    return bytes(int(v, 0) for v in match[1].split(",") if v.strip())


def check_art():
    for name in ("rooms", "radar"):
        subprocess.run(["node", f"art/{name}.cjs", "--check"], cwd=ROOT, check=True)
    sources = list((ROOT / ENGINE / "src").glob("dw_rooms*.c"))
    previews = list((ROOT / "art/rooms").glob("*.png"))
    if len(sources) != 7 or len(previews) != 7:
        raise SystemExit("Expected seven room sources and previews")
    for preview in previews:
        check_png(preview, 256, 240)
    for path in sources:
        source = path.read_text()
        tiles = byte_array(source, "tiles")
        indices = byte_array(source, "map")
        attrs = byte_array(source, "attrs")
        if len(indices) != 32 * 30 or len(attrs) != len(indices):
            raise SystemExit(f"{path.name}: expected a 32 x 30 scrolling tile map and attributes")
        if len(tiles) % 16 or max(indices) >= len(tiles) // 16 or max(attrs) >= 7:
            raise SystemExit(f"{path.name}: invalid room tile or palette")

    # The remaining generators write beside their scripts. Run isolated copies.
    with tempfile.TemporaryDirectory() as directory:
        tmp = Path(directory)
        for folder in ("art", ENGINE / "src", ENGINE / "include"):
            (tmp / folder).mkdir(parents=True)
        for name in ("title", "type", "units"):
            script = Path("art") / f"{name}.cjs"
            shutil.copyfile(ROOT / script, tmp / script)
            subprocess.run(["node", str(script)], cwd=tmp, check=True)
            outputs = [ENGINE / f"include/dw_{name}.h"]
            if name != "type":
                outputs.extend([ENGINE / f"src/dw_{name}.c", Path(f"art/{name}.png")])
            for output in outputs:
                if (ROOT / output).read_bytes() != (tmp / output).read_bytes():
                    raise SystemExit(f"{output} differs from the output of {script}")
    check_png(ROOT / "art/title.png", 160, 144)
    check_png(ROOT / "art/units.png", 144, 168)
    # Each Marine has three facings and two 16 x 16 poses per facing.
    sprites = byte_array((ROOT / ENGINE / "src/dw_units.c").read_text(), "tiles")
    pose_size = 4 * 16
    for pair in range(5 * 3):
        start = pair * 2 * pose_size
        still = sprites[start:start + pose_size]
        step = sprites[start + pose_size:start + 2 * pose_size]
        if not any(still) or not any(step) or still == step:
            raise SystemExit(f"Invalid walk cycle for Marine {pair // 3}, facing {pair % 3}")
    print("Boot scene, scrolling rooms and generated art verified")


def check_cartridge(path):
    rom = path.read_bytes()
    if len(rom) < 0x150 or len(rom) != 32768 << rom[0x148]:
        raise SystemExit(f"{path.name}: incorrect cartridge size")
    if rom[0x143] != 0xC0:
        raise SystemExit(f"{path.name}: expected Game Boy Color only")
    header = -sum(byte + 1 for byte in rom[0x134:0x14D]) & 0xFF
    if header != rom[0x14D]:
        raise SystemExit(f"{path.name}: invalid header checksum")
    total = (sum(rom[:0x14E]) + sum(rom[0x150:])) & 0xFFFF
    if total != int.from_bytes(rom[0x14E:0x150], "big"):
        raise SystemExit(f"{path.name}: invalid global checksum")
    print(f"{path.name} size, colour flag and checksums verified")


def check_evidence(path, folder, *, require_swap):
    record = json.loads((folder / "inputs.json").read_text())
    if record["rom"] != hashlib.sha256(path.read_bytes()).hexdigest():
        raise SystemExit("Cartridge differs from the one used in the playtest")
    buttons = {"up", "down", "left", "right", "a", "b", "start", "select"}
    endings = {"breach": "win", "lift": "lift-win", "wipe": "reset"}
    if require_swap:
        endings["swap"] = SWAP_FRAMES[-1]
    runs = {key: value for key, value in record.items()
            if isinstance(value, dict) and "steps" in value}
    for name in endings:
        if name not in runs:
            raise SystemExit(f"Missing {name} playtest")
    for name, run in runs.items():
        frame = run["initialFrames"]
        tags, sprites = [], []
        if type(frame) is not int or frame < 0 or not run["steps"]:
            raise SystemExit(f"Invalid starting frame or empty {name} playtest")
        for held, duration, at, capture in run["steps"]:
            if (type(duration) is not int or duration <= 0 or type(at) is not int
                    or frame + duration != at or not set(held.split()) <= buttons):
                raise SystemExit(f"Invalid {name} input at frame {at}")
            frame = at
            if capture:
                data = check_png(folder / f"{capture}.png", 160, 144)
                if require_swap and name == "swap" and capture in SWAP_FRAMES:
                    tags.append(capture)
                    sprites.append(hull_sprite(data))
        if name in endings and run["steps"][-1][-1] != endings[name]:
            raise SystemExit(f"Missing final capture for {name}")
        if require_swap and name == "swap":
            if tuple(tags) != SWAP_FRAMES:
                raise SystemExit(f"Expected swap captures in order: {', '.join(SWAP_FRAMES)}")
            if len(set(sprites[:-1])) != 5 or sprites[-1] != sprites[0]:
                raise SystemExit("Expected five distinct Hull sprites and a return to Voss in place")
        print(f"{name} input history and capture files checked through frame {frame}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--source-only", action="store_true", help="skip cartridge checks")
    mode.add_argument("--archive", action="store_true", help="use the original Deck 01 cartridge and playtest")
    mode.add_argument("--v2", action="store_true", help="use the v2.1 cartridge and v2 playtest")
    args = parser.parse_args()
    check_boot()
    check_art()
    if not args.source_only:
        if args.archive:
            version, suffix = "", ""
        elif args.v2:
            version, suffix = "-v2.1", "-v2"
        else:
            version, suffix = "-v3", "-v3"
        cartridge = ROOT / f"build/Deathwatch-Deck01{version}.gbc"
        check_cartridge(cartridge)
        check_evidence(cartridge, ROOT / f"playtest{suffix}", require_swap=not (args.archive or args.v2))
