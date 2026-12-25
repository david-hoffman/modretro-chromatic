// Run with node DeathwatchDeck/art/units.cjs. Icons below are the editable source.
// . transparent, # ink, o surface, + highlight. One slot per 8x16 object.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const assert = require('node:assert/strict');

const palettes = [
  ['080818', '8898b8', 'fff8d8'], // lead, ivory
  ['080818', '4888a0', '98f8ff'], // support, glacier
  ['080818', 'b06848', 'ffe898'], // heavy, brass
  ['200828', 'a058c8', 'ffb8e8'], // pack
  ['180820', 'f03068', 'ffe8c8'], // elite
  ['100818', 'c88848', 'fff0a8'], // pilgrim
  ['381020', 'ff4818', 'fff028'], // arrow, muzzle, contact
  ['101850', '18b0e0', 'b8ffff'], // crystal
];

const frames = [];
function art(id, palette, pixels) {
  const rows = pixels.trim().split('\n');
  const width = id < 248 ? 16 : 8;
  assert.equal(id, 192 + frames.reduce((n, f) => n + f.width / 4, 0));
  assert.equal(rows.length, 16, 'Height of ' + id);
  rows.forEach((row, i) => {
    assert.equal(row.length, width, id + ' row ' + i + ' ' + row);
    assert.match(row, /^[.#o+]+$/);
  });
  frames.push({ id, palette, width, rows });
}

// Forward visor and wedge-shaped pauldron. Leave the muzzle on the midline.
art(192, 0, `
....#######.....
..##++ooooo#....
.#oo########....
.##+++o#+++#....
#+oooo#+++++#...
#o#o#o#######...
#oo+oo#o+o++#...
#o###o##########
#ooooo#++ooo#++#
.#####oo##oo####
.#ooo###########
..##o##o#oo#....
..#++o###+oo#...
.#ooo##.#ooo#...
#+ooo#..#ooo+#..
######..######..
`);

art(196, 0, `
................
....#######.....
..##++ooooo#....
.#oo########....
.##+++o#+++#....
#+oooo#+++++#...
#o#o#o#######...
#oo+oo#o+o++#...
#o###o##########
#ooooo#++ooo#++#
.#####oo##oo####
.#ooo###########
..#oo###ooo#....
.#oo+##.#++o#...
.#####..#ooo+#..
........######..
`);

art(200, 0, `
....########....
...#++oooooo#...
..############..
.#++#++++++#++#.
#+oo#o++++o#oo+#
#o#o########o#o#
#o+o#++++++#o+o#
#ooo##o##o##ooo#
.##########o+o#.
.#o#++oo#oo#oo#.
.#o#o##o#oo####.
..##oooo####o#..
..#o####o#ooo#..
..#oo+#..#+oo#..
.#oooo#..#oooo#.
.######..######.
`);

art(204, 0, `
................
....########....
...#++oooooo#...
..############..
.#++#++++++#++#.
#+oo#o++++o#oo+#
#o#o########o#o#
#o+o#++++++#o+o#
#ooo##o##o##ooo#
.##########o+o#.
.#o#++oo#oo#oo#.
.#o#o##o#oo####.
..##oooo##ooo#..
..#o######++o#..
..####...#ooo+#.
.........######.
`);

art(208, 0, `
...........###..
....#######o+#..
...#++oooooo##..
..############..
.#++#o+oo+o#++#.
#+oo#oooooo#oo+#
#o#o##oooo##o#o#
#o+o#oo##oo#o+o#
#ooo#oo##oo#ooo#
.###o##oo##o###.
.#o#o#o##o#o#o#.
.###o######o###.
..#ooo#..#ooo#..
..#o#o#..#o#o#..
.#oo+o#..#o+oo#.
.######..######.
`);

art(212, 0, `
................
...........###..
....#######o+#..
...#++oooooo##..
..############..
.#++#o+oo+o#++#.
#+oo#oooooo#oo+#
#o#o##oooo##o#o#
#o+o#oo##oo#o+o#
#ooo#oo##oo#ooo#
.###o##oo##o###.
.#o#o#o##o#o#o#.
.###o######o###.
..#ooo#..#oo#...
.#oo+o#..####...
.######.........
`);

art(216, 1, `
..##............
..#+######......
..#ooo+ooo#.....
.###oo#####.....
#++o##o+++#.....
#oooo######.....
#o++o#oo++#.....
#oooo###########
.#####o++ooo#oo#
.#oo#oo##oo#####
.#######o##.....
..#ooo#####.....
..#++o##oo#.....
.#ooo#.#ooo#....
.#oo+#.#ooo+#...
.#####.######...
`);

art(220, 2, `
...#######......
..#oo+oooo#.....
.####o#####.....
#+++o#o+++#.....
#oo#oo#####.....
#o#+#o#o++#.....
#oo#oo##########
#ooooo#oo#+++++#
.#####oo#o######
.#ooo####o#oooo#
.##o#++#########
..#oo##o+o#.....
.#ooo####oo#....
.#ooo#..#oo#....
#ooo+#..#ooo+#..
######..######..
`);

// The low forked jaw and hooked forelimbs distinguish the pack from the squad.
art(224, 3, `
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

art(228, 3, `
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

art(232, 4, `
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

art(236, 4, `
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

art(240, 5, `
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

art(244, 5, `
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

art(248, 6, `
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

art(250, 6, `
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

art(252, 6, `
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

art(254, 7, `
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

// Pair upper and lower 8x8 tiles for each 8x16 object, left before right.
const symbols = '.#o+';
const bytes = [];
for (const { width, rows, id } of frames) {
  assert.equal(bytes.length, (id - 192) * 16);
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
assert.equal(bytes.length, 64 * 16);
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
function sheet(scale) {
  const width = 96 * scale, height = 96 * scale;
  const stride = 1 + width * 3;
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const offset = y * stride + 1;
    pixels.fill(Buffer.from('565b77', 'hex'), offset, offset + width * 3);
  }
  for (const {id, width, rows, palette} of frames) {
    const start = (id - 192) * 4;
    const x0 = ((start % 64) / 16) * 24 + 4;
    const y0 = Math.floor(start / 64) * 24 + 4;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < width; x++) {
        const i = (id - 192) * 16 + (x >> 3) * 32 + y * 2;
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
