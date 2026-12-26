// Run with node DeathwatchDeck/art/units.cjs. Icons below are the editable source.
// . transparent, # ink, o surface, + highlight. One slot per 8x16 object.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const assert = require('node:assert/strict');

const palettes = [
  ['080818', '5088c8', 'd0f8ff'], // Voss / crystal
  ['180820', 'a07840', 'ffe850'], // Kern
  ['180818', 'f86028', 'fff8b0'], // Pyre
  ['100820', '1850e8', 'fff8f0'], // Vale / healing
  ['000818', '309878', 'a0ffb0'], // Grym
  ['200828', 'a058c8', 'ffb8e8'], // brood
  ['281020', 'ff6010', 'fff048'], // fire, selection, psyker
  ['180820', 'f03068', 'ffe8c8'], // elite, danger
];

const frames = [];
function art(id, palette, pixels) {
  const rows = pixels.trim().split('\n');
  const width = id < 152 ? 16 : id < 172 ? 8 : 24;
  assert.equal(rows.length, 16, 'Height of ' + id);
  rows.forEach((row, i) => {
    assert.equal(row.length, width, id + ' row ' + i + ' ' + row);
    assert.match(row, /^[.#o+]+$/);
  });
  frames.push({ id, palette, width, rows });
}

// A one-pixel shoulder drop and alternating boot contact give the armour
// weight. Keep identity marks and weapons attached to each unique torso.
const feet = [
  [`
..#++o###+oo#...
.#ooo##.#ooo#...
#+ooo#..#ooo+#..
######..######..`, `
.#oo+##.#++o#...
.#####..#ooo+#..
........######..`],
  [`
..#ooo####ooo#..
..#oo+#..#+oo#..
.#oooo#..#oooo#.
.######..######.`, `
..#o######++o#..
..####...#ooo+#.
.........######.`],
  [`
..#ooo#..#ooo#..
..#o#o#..#o#o#..
.#oo+o#..#o+oo#.
.######..######.`, `
..#ooo#..#oo#...
.#oo+o#..####...
.######.........`]
];
function marine(role, ...poses) {
  assert.equal(poses.length, 3);
  poses.forEach((pose, direction) => {
    const top = pose.trim();
    const tile = role * 24 + direction * 8;
    const moving = top.split('\n');
    // Advance the exposed teeth and roll the cannon highlight on each step.
    if (role === 1 && direction === 0) moving[10] = '.#ooo###+#+#+#+#';
    if (role === 4 && direction === 0) {
      moving[7] = '#oooooo##o#oooo#';
      moving[9] = '.#o+oo#oo#+++++#';
    }
    // Vale's white boots distinguish the medic even partly behind another unit.
    const [stand, step] = feet[direction].map(boots =>
      role === 3 ? boots.replace(/[o+]/g, c => c === 'o' ? '+' : 'o') : boots);
    art(tile, role, top + stand);
    art(tile + 4, role, '................\n' + moving.join('\n') + step);
  });
}

// Voss. Cobalt arch, ivory face cage, command chevrons and twin bolt ports.
marine(0, `
....#######.....
..##++ooooo#....
.#oo########....
.##+++o#+++#....
#+oooo#+++++#...
#o+o+o#######...
#oo+oo#o+o++#...
#o###o##########
#ooooo#++ooo#++#
.#####oo##oo####
.#ooo###########
..##o##o#oo#....
`, `
....########....
...#++oooooo#...
..############..
.#++#++++++#++#.
#+oo#o++++o#oo+#
#+o+########+o+#
#o+o#++++++#o+o#
#ooo##o##o##ooo#
.##########o+o#.
.#o#++oo#oo#oo#.
.#o#o##o#oo####.
..##oooo####o#..
`, `
...........###..
....#######o+#..
...#++oooooo##..
..############..
.#++#o+oo+o#++#.
#+oo#oooooo#oo+#
#+o+##oooo##+o+#
#o+o#oo##oo#o+o#
#ooo#oo##oo#ooo#
.###o##oo##o###.
.#o#o#o##o#o#o#.
.###o######o###.
`);

// Kern. Studded helm, split brass gorget and bright serrated chainfist.
marine(1, `
....##.##.......
..##++#++##.....
.#oo++++ooo#....
.#oo#oooo##.....
.#######+++#....
#+++o##o####....
#o#o#o#o+#o#....
#ooooo#########.
#o#o#o#o+++++++#
.#####+oooooooo#
.#ooo##+#+#+#+#.
..####o#o###....
`, `
...##..##..##...
..#++##++##++#..
..#oooo++oooo#..
.##o#oooooo#o##.
#++###+##+###++#
#o#o#oooooo#o#o#
#ooo##+oo+##ooo#
#o#o#o####o#####
.###oo#++#o#+oo+
.#oo##oooo##+oo#
.#o+#o####o#+oo+
..##o#oooo##+oo#
`, `
...........#o+#.
...##..##..#+o#.
..#++##++###o+#.
..#oooo++oo#+o#.
.###o##oo##o##..
#++##oo++oo##++#
#o#o#o####o#o#o#
#ooo#ooo+oo#ooo#
#o#o#oo+ooo#o#o#
.###o##++##o###.
.#oo#o#oo#o#oo#.
..##o######o##..
`);

// Pyre. Twin tall fuel cylinders, striped hose and flared pilot nozzle.
marine(2, `
.###.###........
#+o##+o####.....
#oo##oo#++o#....
#++##++##oo#....
#oo####o####....
#o#++oo#+++#..##
#o#o#oo#o#o###o#
#o#oooo####o#++#
###+++#o#o#o#o+#
.#o###o#o#o##+o#
.#o#++########o#
..##oo#++#oo#.##
`, `
..###......###..
.#++o######o++#.
.#ooo#+ooo#ooo#.
.#+++######+++#.
.###o#oooo#o###.
#++o##+##+##o++#
#o#o#o#++#o#o#o#
#ooo#o#oo#o#ooo#
#+++########+++#
.###o#++++#o###.
.#o#o#+##+#o#o#.
.####o++++o####.
`, `
..####....####..
.#+++o####+++o#.
.#oooo#++#oooo#.
.#oooo####oooo#.
.#++++#oo#++++#.
##oooo#++#oooo##
+#+ooo####+ooo#+
o#+ooo#oo#+ooo#o
o#oooo#oo#oooo#o
##++++####++++##
.#oooo#++#oooo#.
..####oooo####..
`);

// Vale. White trauma plates with a cobalt cross on every facing.
marine(3, `
...........#....
...########+....
..#+++++++##....
.#######+++#....
#++oo++#o+++#...
#++oo++######...
#+oooo+#++o+#...
#+oooo+########.
#++oo++#o++o#++#
.######o+##o####
.#+++#o########.
..##++#oo#+#....
`, `
......####......
....##++++##....
...#+++oo+++#...
.###+++oo+++###.
#++#+oooooo+#++#
#++#+oooooo+#++#
#++#+++oo+++#++#
.##############.
.####o++++o####.
.#++#o####o#++#.
.#++##++++##++#.
..###o####o###..
`, `
......####......
....##++++##....
...#++++++++#...
.##############.
#++#++++++++#++#
#++#+++oo+++#++#
#++#+oooooo+#++#
#++#+oooooo+#++#
.###+++oo+++###.
.#o#++++++++#o#.
.#++########++#.
..###oooooo###..
`);

// Grym. Broad vented shoulders, compact sight and exposed rotary barrels.
marine(4, `
...########.....
.##++o++o++#....
#oo##o##o##o#...
###########o#...
#++++oo#+++#....
#o#o#oo#####....
#o#o#oo#o+o#####
#oooooo##o#++++#
.######oo#######
.#o+oo#oo#ooooo#
.##o##o#o#######
..###o##o#ooooo#
`, `
.##############.
#++o++oooo++o++#
#oo#oo#oo#oo#oo#
################
#+++#o++++o#+++#
#o#o########o#o#
#o#o#oo++oo#o#o#
#ooo########ooo#
.###o#++++#o###.
.#oo#o#oo#o#oo#.
.#o+#+#++#+#+o#.
.###o#o##o#o###.
`, `
..###.....#####.
.#+o#######o+o#.
##+o#######o+o##
#oo##o+oo+o##oo#
####oooooooo####
#+++#o#oo#o#+++#
#o#o#o#oo#o#o#o#
#o#o#o#oo#o#o#o#
#ooo#oooooo#ooo#
.###o######o###.
.#o#o#++++#o#o#.
.###o######o###.
`);

// The low forked jaw and hooked forelimbs distinguish the pack from the squad.
art(128, 5, `
................
.........#..#...
......###+##o#..
....##+oo+ooo#..
..#+++ooo#oooo#.
.+++++oo#o#o#o#.
#++#oo##oo#o#o#.
.##++#o#o##o##o#
.+#+#o##o##o#.+#
..##oo#o+#o+#...
.##oo#o+#.#+#...
#+oo#o+#..#o+#..
#+##++#...####..
#.#++#..........
..#+#...........
..#.............
`);

art(132, 5, `
.........#..#...
......###+##o#..
....##+oo+ooo#..
..#+++ooo#oooo#.
.+++++oo#o#o#o#.
#++#oo##oo#o#o#.
.##++#o#o##o##o#
.+#+#o##o##o##+#
..##oo#o+#.###..
.#o+##oo#.#o+#..
#++#.#oo#.#++#..
#+#..#+o#..##...
#....#++#.......
.....#+#........
.....#..........
................
`);

art(136, 7, `
.#.......##..#..
#+#..####+###o#.
#+###++oo+oo+o#.
#oo++ooo#oo#oo#.
.##ooo##o##ooo#.
##o++++#oo#o#oo#
#+#o##+##o#o#oo#
.#+##+#oo##o#o##
.##++##o#oo##o#.
.#ooo##oo+##o+#.
..###oo++#.#oo#.
.##+++o##..###o#
#++##++#..#o#.+#
#+#.#+#...#+#.#.
#...+#....#++#..
....#.....####..
`);

art(140, 7, `
................
.#.......##..#..
#+#..####+###o#.
#+###++oo+oo+o#.
#oo++ooo#oo#oo#.
.##ooo##o##ooo#.
##o++++#oo#o#oo#
#+#o##+##o#o#oo#
.#+##+#oo##o#o##
.##++##o#oo##o#.
.#ooo##oo+##oo#.
..#####o+#.###+#
.#++##o+#.#oo##.
#+##.#+#..#+#...
#...#++#.#++#...
....###..###....
`);

art(144, 6, `
.............+..
....####....+o+.
...#++++#..+o#o+
..#+oooo+#..+o+.
..#oo###o#...o..
..#o#++##o#..#..
...#oooo##..#o#.
..#+#++#oo##+o#.
..#oo##o#oo##o#.
.#oo#+#oo##..#..
.#o#oo#oo#...o..
..##o+#oo#...o..
..#ooo#oo#...o..
.#oo+o#ooo#..o..
.#o+oo#ooo#..#..
.##########.....
`);

art(148, 6, `
................
.............+..
....####....+o+.
...#++++#..+o#o+
..#+oooo+#..+o+.
..#oo###o#...o..
..#o#++##o#..#..
...#oooo##..#o#.
..#+#++#oo##+o#.
..#oo##o#oo##o#.
.#oo#+#oo##..#..
.#o#oo#oo#...o..
..##o+#oo#...o..
..#ooo#ooo#..o..
.#oo+o#oooo#.#..
.###########....
`);

art(152, 6, `
........
........
........
........
........
........
........
........
........
........
########
#++++++#
.#++++#.
..#++#..
...##...
........
`);

art(154, 6, `
........
........
........
.....o..
..o.o...
.o++o...
o++++oo.
+++++++o
+++++oo.
oo++o...
.o.oo...
....o...
.....o..
........
........
........
`);

art(156, 7, `
........
........
........
...##...
.##oo##.
#oo##oo#
#o#..#o#
#o.oo.o#
#o.oo.o#
#o#..#o#
#oo##oo#
.##oo##.
...##...
........
........
........
`);

art(158, 0, `
........
...##...
..#++#..
.#+++o#.
#+o++oo#
#+o++oo#
#+o++oo#
#oo++oo#
#oo++oo#
#oo+ooo#
.#o+oo#.
.#o+oo#.
..#oo#..
...##...
........
........
`);

// Short cross pulse, bolt, vertically licking flame and sealed med-kit.
art(160, 3, `
........
........
........
........
..####..
..#++#..
###++###
#++++++#
#++++++#
###++###
..#++#..
..####..
........
........
........
........
`);

art(162, 6, `
........
........
........
........
........
........
....oo..
oo+++++o
oo+++++o
....oo..
........
........
........
........
........
........
`);

art(164, 6, `
.....o..
....oo..
....o...
...oo...
.o.ooo..
.o.ooo.o
.ooooo.o
oo+ooooo
oo+ooooo
oo++o+oo
o+++++oo
o++++++o
oo++++oo
.oo++oo.
..oooo..
........
`);

art(166, 3, `
........
........
..####..
.#++++#.
########
#++oo++#
#++oo++#
#+oooo+#
#+oooo+#
#++oo++#
#++oo++#
#++++++#
########
........
........
........
`);

// Off-screen contacts point east and south. Mirror for west and north.
art(168, 7, `
........
........
........
........
.##.....
.#o#....
.#oo#...
.#ooo#..
.#ooo#..
.#oo#...
.#o#....
.##.....
........
........
........
........
`);
art(170, 7, `
........
........
........
........
........
########
#oooooo#
.#oooo#.
..#oo#..
...##...
........
........
........
........
........
........
`);

// Alpha faces left. Two rows of three objects meet at the actor's centre.
art(172, 7, `
...............#.....#..
..........#...#+#..##o#.
...#.....#+#.#+o###oo#..
..#+#....#o##+oo#ooo#...
..#+o#..##ooooo#ooo##.#.
..#++###++oooooo#oo###o#
...#o+++++ooo##o#ooooo#.
....##++oo###o#oo#oo##..
....#oo###++##o##+#oo#..
...#++#######o##+++oo#..
..#++oo#+##oo##++ooooo#.
...##+#++#oo##oo##oo#o#.
....#+#+#oo##oo#++#oo#o#
.#...#.#oo#oo##++oo#o#o#
#+###..###oo#++oo##oo#o#
#+#++####oo#++oo#oo##o#.
`);
art(178, 7, `
#.+#o++++##++oo#oo#oo#..
...##ooooo++oo#oo#oo#o#.
..#++######oo#oo##o#o#o#
.#+##..#oo#######oo#.##o
#+#...#oo#..#o##oo#...##
#....#oo#....#oo#o#.....
....#oo#.....#oo##o#....
...#+o#.....#++o#.##....
..#+++#....#++++#.......
..#####....######.......
........................
........................
........................
........................
........................
........................
`);

// Pair upper and lower 8x8 tiles for each 8x16 object, left before right.
const symbols = '.#o+';
const bytes = [];
for (const { width, rows, id } of frames) {
  // Leave 120..127 unused to align the creature set with bank 1 tile 128.
  if (id === 128) bytes.push(...Array(8 * 16).fill(0));
  assert.equal(bytes.length, id * 16);
  for (let left = 0; left < width; left += 8) {
    for (const row of rows) {
      let lo = 0, hi = 0;
      for (const pixel of row.slice(left, left + 8)) {
        const value = symbols.indexOf(pixel);
        lo = (lo << 1) | (value & 1);
        hi = (hi << 1) | (value >> 1);
      }
      bytes.push(lo, hi);
    }
  }
}
assert.equal(bytes.length, 184 * 16);
const rgb = hex => [...Buffer.from(hex, 'hex')].map(channel => channel >> 3);
const engine = path.resolve(__dirname, '../plugins/deck/engine');
const paletteRows = palettes.map(colors =>
  '    0, ' + colors.map(color => 'RGB(' + rgb(color).join(', ') + ')').join(', ') + ',');
const byteRows = [];
for (let start = 0; start < bytes.length; start += 16) {
  const tile = bytes.slice(start, start + 16);
  byteRows.push('    ' + tile.map(b => '0x' + b.toString(16).padStart(2, '0')).join(',') + ',');
}
fs.writeFileSync(path.join(engine, 'include/dw_units.h'), `// Generated by art/units.cjs
#ifndef DW_UNITS_H
#define DW_UNITS_H
#include <gb/gb.h>
// 24 consecutive tiles per role: side, down, up, each still then walking.
void dw_units(void) BANKED;
#endif
`);
fs.writeFileSync(path.join(engine, 'src/dw_units.c'), `// Generated by art/units.cjs
#pragma bank 255
#include <gb/gb.h>
#include <gb/cgb.h>
#include "dw_units.h"

static const palette_color_t pals[] = {
${paletteRows.join('\n')}
};

static const uint8_t tiles[] = {
${byteRows.join('\n')}
};

void dw_units(void) BANKED {
    VBK_REG = 0;
    set_sprite_data(192, 64, tiles);
    VBK_REG = 1;
    set_sprite_data(192, 56, tiles + 64 * 16);
    set_sprite_data(128, 56, tiles + 128 * 16);
    VBK_REG = 0;
    set_sprite_palette(0, 8, pals);
}
`);

// Preview the decoded tile bytes on slate so dark outlines are visible.
function uint32(n) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(n);
  return bytes;
}
function chunk(name, data) {
  const payload = Buffer.concat([Buffer.from(name), data]);
  return Buffer.concat([uint32(data.length), payload, uint32(zlib.crc32(payload))]);
}
function previewOrigin(id) {
  if (id >= 172) return [116, id === 172 ? 136 : 152];
  if (id >= 152) return [5 + (id - 152) / 2 * 11, 148];
  const pose = id < 128 ? id / 4 : 30 + (id - 128) / 4;
  return [(pose % 6) * 24 + 4, Math.floor(pose / 6) * 23 + 4];
}
function sheet(scale) {
  const width = 144 * scale, height = 168 * scale;
  const stride = 1 + width * 3;
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const offset = y * stride + 1;
    pixels.fill(Buffer.from('565b77', 'hex'), offset, offset + width * 3);
  }
  for (const {id, width, rows, palette} of frames) {
    const [x0, y0] = previewOrigin(id);
    assert(x0 + width <= 144 && y0 + rows.length <= 168);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < width; x++) {
        const i = id * 16 + (x >> 3) * 32 + y * 2;
        const shift = 7 - (x & 7);
        const color = ((bytes[i] >> shift) & 1) | (((bytes[i + 1] >> shift) & 1) << 1);
        assert.equal(symbols[color], rows[y][x]);
        if (!color) continue;
        const ink = Buffer.from(rgb(palettes[palette][color - 1]).map(n => (n << 3) | (n >> 2)));
        for (let dy = 0; dy < scale; dy++) {
          const offset = ((y0 + y) * scale + dy) * stride + 1 + (x0 + x) * 3 * scale;
          pixels.fill(ink, offset, offset + scale * 3);
        }
      }
    }
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([uint32(width), uint32(height), Buffer.from([8,2,0,0,0])])),
    chunk('IDAT', zlib.deflateSync(pixels)),
    chunk('IEND', Buffer.alloc(0))
  ]);
}
fs.writeFileSync(path.join(__dirname, 'units.png'), sheet(1));
if (process.argv.includes('--zoom')) process.stdout.write(sheet(8));
