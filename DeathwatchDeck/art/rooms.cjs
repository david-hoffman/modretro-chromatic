// Rebuild the seven rooms with `node art/rooms.cjs` from the game folder.
// Add --check to compare the generated files without writing to disk.
// Coordinates are world pixels, separate from the HUD window.
// The layout table at the bottom is ordered by the game's room indices.
const fs = require('node:fs'),
  z = require('node:zlib');
const color = {
  k: '070812',
  s: '141424',
  b: '212238',
  c: '343750',
  d: '505875',
  e: '798ba5',
  f: 'becfdf',
  w: 'fcf3db',
  u: '12335c',
  i: '1762a0',
  j: '42bbf7',
  t: 'a5fcff',
  o: '3c1d26',
  p: '782332',
  r: 'b32f36',
  R: 'ff4432',
  h: 'ff7d28',
  a: 'ffc342',
  y: 'ffec93',
  q: '4f3033',
  m: '955132',
  g: 'd78a39',
  n: '0c242c',
  N: '124550',
  z: '267781',
  J: '5cfcd3',
};
// Expand 5-bit hardware channels for preview. The PNG and game use the
// exact same shades, including any quantization at the dark end.
for (const a in color) color[a] = Buffer.from(color[a], 'hex').map((v) => Math.round(((v >> 3) * 255) / 31));
const checkOnly = process.argv.includes('--check');
function output(file, contents) {
  if (checkOnly) {
    if (!fs.readFileSync(file).equals(Buffer.from(contents)))
      throw Error('Regenerate ' + file + ' with node art/rooms.cjs');
  } else fs.writeFileSync(file, contents);
}

const buf = (v) => {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(v);
  return b;
};
function chunk(n, data) {
  const m = Buffer.concat([Buffer.from(n), data]);
  return Buffer.concat([buf(data.length), m, buf(z.crc32(m))]);
}
function png(rows, name) {
  const w = rows[0].length,
    h = rows.length;
  const b = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = rows[y][x];
      if (!color[c]) throw Error(c + ' ' + x + ' ' + y);
      color[c].copy(b, (w * 3 + 1) * y + 1 + x * 3);
    }
  output(
    name + '.png',
    Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      chunk('IHDR', Buffer.concat([buf(w), buf(h), Buffer.from([8, 2, 0, 0, 0])])),
      chunk('IDAT', z.deflateSync(b)),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  );
}
let screen, seed;
function start(c = 'k') {
  seed = 1187;
  screen = Array.from({ length: 240 }, () => Array(256).fill(c));
}
const rand = (n) => Math.floor((((seed = (seed * 16807) % 2147483647) - 1) / 2147483646) * n);
const put = (x, y, c) => {
  if (screen[y] && x >= 0 && x < screen[y].length && c !== '.') screen[y][x] = c;
};
function rect(x, y, w, h, c) {
  for (let r = y; r < y + h; r++) for (let i = x; i < x + w; i++) put(i, r, c);
}
function bar(x, y, w, c) {
  rect(x, y, w, 1, c);
}
function line(x, y, u, v, c) {
  const n = Math.max(1, Math.abs(u - x), Math.abs(v - y));
  for (let j = 0; j <= n; j++) put(Math.round(x + ((u - x) * j) / n), Math.round(y + ((v - y) * j) / n), c);
}
function frame(x, y, w, h, c) {
  bar(x, y, w, c);
  bar(x, y + h - 1, w, c);
  rect(x, y, 1, h, c);
  rect(x + w - 1, y, 1, h, c);
}
function stamp(x, y, s, sub = {}, flip = false) {
  for (const [j, r] of s.trim().split('\n').entries()) {
    for (let [i, c] of [...r.trim()].entries())
      put(x + (flip ? r.trim().length - i - 1 : i), y + j, sub[c] || c);
  }
}
function circle(x, y, r, c, ys = 1) {
  for (let i = 0; i < 7; i += 0.25 / r)
    put(Math.round(x + r * Math.cos(i)), Math.round(y + r * ys * Math.sin(i)), c);
}
const skull = `
..ggggg..
.gyyyyag.
gyyyyaagm
ggggaaggm
gkkgagkkm
.kkgagkk.
.ggakagg.
..ykaky..
..gkgkg..`;
function tile(x, y) {
  rect(x, y, 16, 16, 'c');
  rect(x + 1, y + 1, 15, 15, 'd');
  bar(x + 1, y + 1, 14, 'e');
  for (let a of [3, 13]) for (let b of [3, 13]) put(x + a, y + b, 'c');
  if (x % 48 == 0 && y % 32 == 0) {
    bar(x + 2, y + 1, 5, 'd');
    rect(x + 2, y + 2, 3, 1, 'e');
  }
}
function pillar(x, yt, y, w = 10) {
  let h = y - yt;
  rect(x, yt, w, h, 'k');
  rect(x + 1, yt, w - 2, h - 2, 'b');
  rect(x + 2, yt, 2, h - 2, 'd');
  rect(x + 4, yt, 1, h - 2, 's');
  rect(x + 6, yt, 1, h - 2, 'c');
  for (let b of [yt + 3, y - 9, y - 4]) {
    rect(x - 1, b, w + 2, 5, 'k');
    bar(x, b + 1, w, 'd');
    bar(x, b + 2, w, 'c');
    bar(x, b + 3, w, 'b');
    bar(x + 1, b + 1, 4, 'g');
    bar(x + 1, b + 2, 4, 'm');
    put(x + 1, b + 1, 'y');
  }
}
function hazard(x, y, w, h) {
  rect(x, y, w, h, 's');
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) if ((i + j) % 8 < 4) put(x + i, y + j, j === 0 ? 'a' : j < h - 1 ? 'g' : 'm');
}
function light(x, y) {
  rect(x - 3, y - 2, 7, 8, 'k');
  bar(x - 2, y - 1, 5, 'g');
  rect(x - 2, y, 5, 4, 'm');
  rect(x - 1, y, 3, 3, 'a');
  bar(x - 2, y + 4, 5, 'q');
  stamp(
    x - 5,
    y - 10,
    `
.....h.....
....RhR....
..h.hah....
.hRhaya.h..
.ah.awa.ah.
.wa.aya.wa.
.hw.aga.ah.
.ma.a.a.am.
..g.a.a.g..
..maayaam..`,
  );
}
function glass(x, y) {
  for (let j = 0; j < 29; j++) {
    let w = Math.min(7, Math.floor(0.9 * j));
    for (let i = -w; i <= w; i++) {
      let c =
        Math.abs(i) == w
          ? 'e'
          : Math.abs(i) == w - 1
            ? 'b'
            : Math.abs(i) == w - 2
              ? 'u'
              : i == 0 || j == 10 || j == 21
                ? 'u'
                : (Math.abs(i) + j) % 7 < 2
                  ? 't'
                  : j < 13
                    ? 'i'
                    : 'j';
      put(x + i, y + j, c);
    }
  }
  rect(x - 8, y + 28, 17, 3, 's');
  bar(x - 7, y + 28, 15, 'e');
  bar(x - 7, y + 30, 15, 'c');
}
function banner(x, y) {
  rect(x - 2, y, 18, 3, 'k');
  bar(x - 1, y + 1, 16, 'a');
  for (let i = 0; i < 14; i++) {
    let h = 30 - Math.abs(i - 7) - rand(3);
    rect(x + i, y + 2, 1, h, 'prpoprrrppoprp'[i]);
    put(x + i, y + h, 'o');
  }
  stamp(x + 2, y + 8, skull);
  bar(x + 2, y + 5, 10, 'm');
  bar(x + 2, y + 19, 10, 'g');
}
function archDoor(x, y) {
  for (let i = -21; i < 22; i++) {
    let rise = Math.floor((Math.abs(i) / 21) ** 1.3 * 11);
    let h = y - 37 + rise;
    rect(x + i, h, 1, y - h, 'k');
    for (let j = 1; j <= 9; j++) put(x + i, h + j, 'kdecbkmgqk'[j]);
    if (Math.abs(i) < 18) rect(x + i, h + 10, 1, y - h - 10, i % 6 == 0 ? 's' : i % 6 == 1 ? 'd' : 'c');
  }
  for (let i of [-19, 0, 19]) {
    rect(x + i - 2, y - 17, 5, 17, 'k');
    rect(x + i - 1, y - 17, 3, 17, 'm');
    rect(x + i - 1, y - 18, 1, 17, 'g');
  }
  rect(x - 17, y - 18, 35, 5, 'k');
  rect(x - 17, y - 17, 35, 3, 'm');
  bar(x - 17, y - 17, 35, 'g');
  for (let i = -14; i <= 14; i += 7) put(x + i, y - 16, 'y');
  circle(x, y - 16, 9, 'k');
  circle(x, y - 16, 8, 'a');
  circle(x, y - 16, 7, 'm');
  for (let j = -6; j <= 6; j++) {
    let w = Math.floor(Math.sqrt(42 - j * j));
    bar(x - w, y + j - 16, 2 * w + 1, 'k');
  }
  stamp(x - 4, y - 20, skull);
  hazard(x - 16, y - 5, 33, 4);
  for (let i of [-25, 16]) pillar(x + i, y - 27, y + 3);
}
function chain(x, y, y2) {
  for (let j = y; j < y2; j += 7)
    stamp(
      x,
      j,
      `.m.
gkg
akm
mkg
.gg
.a.
.m.`,
    );
  stamp(x - 1, y2, '.gg..\n.amm.\n.gk.g\n.agga\n..mm.');
}
function vent(x, y) {
  rect(x, y, 16, 16, 'b');
  frame(x + 1, y + 1, 14, 14, 'd');
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      let u = x + 2 + i * 3,
        v = y + 2 + j * 3;
      bar(u, v, 2, i % 2 ? 'c' : 'd');
      bar(u, v + 1, 2, (i + j) % 5 === 0 ? 'm' : 's');
    }
}
function rail(x, y) {
  rect(x, y, 16, 4, 'k');
  bar(x, y + 1, 16, 'g');
  bar(x, y + 2, 16, 'm');
  rect(x, y, 3, 10, 'k');
  rect(x + 1, y + 1, 1, 8, 'g');
  bar(x, y, 3, 'a');
}
function dread() {
  // Place the altar above the ritual circle at the north wall.
  const world = screen;
  screen = Array.from({ length: 64 }, () => Array(160).fill('.'));
  rect(61, 14, 38, 40, 'k');
  for (let i of [64, 88]) {
    rect(i, 31, 9, 21, 'd');
    frame(i, 34, 8, 17, 'b');
    for (let j = 0; j < 3; j++) rect(i + 1 + j * 3, 36, 1, 14, 'k');
  }
  for (let flip of [false, true]) {
    const panel = `......kkkkkkkkkkkkk..
.....kdddeeeeeeeeeek.
....kdcbbccccccccccdk
...kdckmmmgggggggggdk
...kckrrrRRrrrrprrrck
..kdckrppprrppprpppck
..kckggygggggggggmpck
.kdckrggggyayggggrqck
.kcckrprgggagggpppqck
.kdckrrprmmgmmrrpoock
.kcckprrrpprprpppoodk
kdcckproopprpopppoodk
kcbckmmmmmmgmgggmgmdk
kbbcdccccccccccccccdk
kcckbbbbbbbbbbbbbbbbk
.kkkeeeddeeeeeeedddk.
....kkkkkkkkkkkkkkk..`;
    const fist = `...kkkkkkkkkkkkkk...
..kedeeddddddddddkk.
.kdprprrrrppoooopck.
.kcrrRrrrprprprppbk.
kdcgggmmmmmmmmmppck.
kcbddddeeeeeeeeddbk.
kbdkkkckkkckkkckkkk.
kckfecceecceedccedk.
kskdccbddcccdcccdck.
.kcbcbbccbcbccbbcsk.
.kkbbssbbbssbbsssk..
...kkkkkkkkkkkkkk...`;
    let q = flip ? 93 : 46;
    stamp(q, 20, panel, {}, flip);
    stamp(q - 1, 40, fist, {}, flip);
    rect(q + 5, 37, 4, 4, 's');
    bar(q + 5, 37, 4, 'g');
    rect(q + 6, 38, 2, 3, 'r');
    rect(q + 6, 41, 2, 5, 'a');
  }
  rect(67, 15, 26, 34, 'k');
  frame(68, 16, 24, 31, 'e');
  frame(69, 17, 22, 29, 'b');
  rect(70, 18, 20, 26, 'd');
  rect(72, 19, 16, 25, 's');
  frame(73, 20, 14, 16, 'g');
  for (let x = 73; x <= 87; x += 2) rect(x, 37, 1, 7, 'e');
  stamp(76, 24, skull, { a: 'a', g: 'g', m: 'm' });
  bar(77, 28, 2, 't');
  bar(81, 28, 2, 't');
  for (let x of [70, 87]) rect(x, 19, 2, 24, 'e');
  bar(70, 17, 20, 'f');
  bar(70, 45, 20, 'e');
  for (let i = -1; i <= 1; i++) bar(79 - 3 * i, 47, 2, 'j');
  const local = screen;
  screen = world;
  local.forEach((row, y) => row.forEach((c, x) => put(x + 48, y, c)));
}
function bolt(pts) {
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = pts[i - 1],
      [x2, y2] = pts[i];
    line(x - 1, y, x2 - 1, y2, 'i');
    line(x + 1, y, x2 + 1, y2, 'j');
    line(x, y, x2, y2, 't');
  }
}
// Exit chevrons are drawn into the map. One convention on all four edges.
function exitMark(dir) {
  const [x, y, fx, fy] = {
    n: [127, 44, 0, -1],
    s: [127, 235, 0, 1],
    w: [4, 135, -1, 0],
    e: [251, 135, 1, 0],
  }[dir];
  const symbol = [
    'kkkkkkkkkkkkkkkk',
    'kkkkyykkkkkyykkk',
    'kkkkgyykkkyygkkk',
    'kkkkkgyykyygkkkk',
    'kkkkkkgyyygkkkkk',
    'kkkkkkkgygkkkkkk',
    'kkkkkkkkgkkkkkkk',
    'kkkkkkkkkkkkkkkk',
  ];
  symbol.forEach((row, j) =>
    [...row].forEach((c, i) => {
      const d = i - 7,
        k = j - 3;
      put(x + fx * k + Math.abs(fy) * d, y + fy * k + Math.abs(fx) * d, c);
    }),
  );
}
function strip(x, y, length, c = 'R') {
  rect(x, y, length, 5, 'k');
  bar(x + 1, y + 1, length - 2, c);
  bar(x + 2, y + 2, length - 4, c === 'R' ? 'h' : c === 'J' ? 'J' : 't');
  bar(x + 1, y + 3, length - 2, c === 'R' ? 'p' : c === 'J' ? 'z' : 'i');
}
function railing(left, right, y = 224) {
  rect(left, y, right - left, 8, 'k');
  for (let x = left; x < right; x += 16) {
    bar(x, y + 2, 16, 'c');
    bar(x, y + 3, 16, 'd');
    bar(x, y + 6, 16, 'b');
    rect(x + 2, y, 5, 8, 'k');
    rect(x + 3, y, 3, 8, 'd');
    bar(x + 3, y, 3, 'g');
  }
}
function stairs(x, y, w, h) {
  for (let i = 0; i < h; i += 4) {
    rect(x, y + i, w, 4, 'b');
    bar(x, y + i, w, 'e');
    bar(x, y + i + 1, w, 'd');
  }
}
function inlay(x, y) {
  // An etched winged reliquary, never brighter than the floor's highlight.
  for (let k of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 24 - j * 5; i++) {
        const dx = x + k * (i + 4),
          dy = y + j * 3 - Math.floor(i / 4);
        put(dx, dy, 'c');
        put(dx, dy + 1, 'e');
        put(dx, dy + 2, 'c');
      }
    }
    line(x + k * 2, y + 8, x + k * 6, y + 13, 'c');
    line(x + k * 2, y + 7, x + k * 6, y + 12, 'e');
  }
  rect(x - 4, y - 1, 9, 10, 'c');
  stamp(x - 4, y, skull, { g: 'e', m: 'd', q: 'c', a: 'e', y: 'e', k: 'c' });
}
function cargoBox(x, y) {
  rect(x, y, 16, 16, 'k');
  rect(x + 1, y + 1, 14, 14, 'm');
  bar(x + 1, y + 1, 14, 'g');
  bar(x + 1, y + 2, 14, 'g');
  frame(x + 3, y + 4, 10, 8, 'k');
  for (let i of [3, 11]) {
    rect(x + i, y + 2, 2, 12, 'k');
    rect(x + i, y + 3, 1, 8, 'g');
  }
  bar(x + 6, y + 6, 4, 'k');
  bar(x + 6, y + 8, 4, 'k');
  bar(x + 6, y + 9, 4, 'g');
  bar(x + 2, y + 14, 12, 'p');
}
function battery(x, y) {
  rect(x, y, 8, 24, 'k');
  rect(x + 1, y + 5, 6, 16, 'p');
  rect(x + 2, y + 5, 2, 16, 'R');
  rect(x + 2, y + 1, 4, 4, 'R');
  bar(x + 3, y, 2, 'h');
  rect(x + 2, y + 2, 1, 15, 'h');
  rect(x, y + 9, 8, 3, 'k');
  bar(x + 1, y + 20, 6, 'k');
  bar(x + 1, y + 22, 6, 'h');
}

// Raised objects are anchored to the same rectangles as the collision table.
// Repeated mounts on 8 pixel boundaries recycle the complete shaded object.
function deck(exits) {
  start();
  for (let y = 48; y < 224; y += 16) for (let x = 16; x < 240; x += 16) tile(x, y);
  for (const [x, side] of [
    [0, 'w'],
    [240, 'e'],
  ]) {
    for (let y = 48; y < 224; y += 16) {
      rect(x + 1, y, 14, 16, 'b');
      for (let i of [2, 8]) {
        rect(x + i, y, 5, 16, 'c');
        rect(x + i + 1, y, 2, 16, 'd');
      }
      rect(x, y, 16, 4, 'k');
      bar(x, y + 1, 16, 'd');
      bar(x + 1, y + 2, 14, 'b');
      bar(x + 2, y + 1, 3, 'g');
      bar(x + 10, y + 1, 3, 'g');
    }
    for (let y of [56, 200]) strip(x, y + 1, 16);
    if (exits.includes(side)) {
      rect(x, 112, 16, 48, 'k');
      strip(x, 112, 16, 'j');
      strip(x, 155, 16, 'j');
      for (let y = 120; y < 152; y += 4) bar(x, y, 16, 'b');
    }
  }
  railing(0, 256);
  for (let x = 0; x < 256; x += 16) {
    rect(x + 2, 232, 5, 8, 'c');
    rect(x + 3, 232, 2, 8, 'b');
    bar(x + 9, 234, 6, 'c');
  }
  if (exits.includes('s')) stairs(104, 224, 48, 16);
}
function doorway() {
  for (let x of [96, 144]) pillar(x + 2, 0, 48, 12);
  rect(112, 0, 32, 48, 'k');
  for (let i = 0; i < 5; i++) {
    line(112 + i, 16, 127, 2 + i, 'ecbdc'[i]);
    line(143 - i, 16, 128, 2 + i, 'ecbdc'[i]);
  }
  for (let y of [20, 27]) {
    strip(112, y, 8, 'j');
    strip(136, y, 8, 'j');
  }
  stairs(112, 32, 32, 16);
}
function grates() {
  for (let x of [16, 224]) for (let y of [48, 64, 96, 160, 192, 208]) vent(x, y);
}
function controls(x, y, accent = 'j') {
  rect(x + 2, y + 2, 36, 22, 'k');
  rect(x + 3, y, 33, 20, 'k');
  frame(x + 4, y + 1, 31, 18, 'd');
  rect(x + 5, y + 2, 29, 12, 'b');
  bar(x + 5, y + 1, 29, 'e');
  for (let i of [x + 6, x + 26]) {
    for (let j = 0; j < 8; j += 3) bar(i, y + 4 + j, 7, 'd');
    put(i + 1, y + 4, 'e');
    bar(i, y + 15, 6, 'c');
  }
  rect(x + 14, y + 3, 11, 9, 'k');
  strip(x + 15, y + 5, 9, accent);
  bar(x + 14, y + 13, 11, 'd');
  hazard(x + 14, y + 15, 11, 3);
}
function stanchion(x, y, holy) {
  rect(x + 2, y + 2, 21, 30, 'k');
  rect(x, y + 25, 22, 5, 'k');
  bar(x + 2, y + 26, 18, 'd');
  bar(x + 2, y + 27, 18, 'b');
  pillar(x + 3, y - 5, y + 24, 16);
  rect(x + 1, y - 4, 20, 9, 'k');
  frame(x + 2, y - 4, 18, 7, 'd');
  bar(x + 3, y - 3, 16, 'e');
  if (holy) {
    light(x + 11, y + 11);
    bar(x + 5, y + 20, 12, 'g');
  } else {
    rect(x + 7, y + 4, 8, 12, 'N');
    rect(x + 8, y + 4, 2, 11, 'z');
    rect(x + 12, y + 4, 2, 11, 'J');
    strip(x + 4, y + 18, 14, 'J');
  }
}
function hull() {
  deck('e');
  // The broken prow frames a cold world and the spires of other wrecks.
  // Distant star clusters share a small set of etched tiles.
  for (let x = 16; x < 240; x += 8) {
    put(x + 3, rand(2) * 8 + 2, 'u');
    if (x % 40 === 0) put(x + 1, 5, 't');
  }
  for (let x = 0; x < 176; x++) {
    let top = 12 + Math.floor((x - 88) ** 2 / 190);
    if (top > 42) continue;
    rect(x, top, 1, 44 - top, 'u');
    put(x, top, 't');
    put(x, top + 1, 'j');
    if (x % 2) put(x, top + 2, 'j');
    if (x % 16 < 8) put(x, top + 5, 'j');
    if ((x + 6) % 32 < 12) put(x, top + 7, 'j');
  }
  for (let x of [36, 108, 204]) stamp(x, 4, '.u.\nutu\n.j.');
  for (let x of [24, 152, 192]) {
    for (let i = 0; i < 8; i++) {
      const h = [11, 19, 15, 8, 14, 29, 23, 16][i],
        u = x + i * 4;
      rect(u + 2, 44 - h, 1, h, 'u');
      rect(u, 48 - h, 5, h - 3, 'k');
      rect(u + 4, 48 - h, 1, h - 3, 'u');
      if (h >= 13) bar(u, 49 - h, 4, 'u');
      for (let y = 50 - h; y < 44; y += 3) put(u + 1, y, 'j');
    }
  }
  for (let x of [0, 8, 232, 240]) pillar(x, 0, 48, 9);
  rect(0, 42, 256, 6, 'k');
  bar(0, 43, 256, 'e');
  bar(0, 44, 256, 'c');
  for (let i of [0, 16, 224, 240]) hazard(i, 43, 16, 4);
  for (let i of [32, 64, 80, 112, 128, 160, 176, 208]) strip(i, 43, 16, 'j');
  grates();
  for (let x of [48, 168]) for (let y of [80, 168]) controls(x, y);
  // Service walk and light pools beneath the port-side observation slats.
  for (let y of [104, 160]) {
    rect(16, y, 224, 8, 'b');
    for (let x = 16; x < 240; x += 16) {
      bar(x + 1, y + 1, 14, 'd');
      bar(x + 1, y + 6, 14, 'c');
      if (x === 48 || x === 64 || x === 176 || x === 192) hazard(x, y + 2, 16, 4);
      else bar(x + 3, y + 3, 10, 'd');
    }
  }
  for (let y of [80, 168]) {
    if (y === 80) {
      tile(16, y);
      tile(16, y + 16);
    } else {
      tile(16, 176);
      rect(16, 168, 16, 8, 'd');
    }
    rect(0, y, 16, 24, 'k');
    for (let j = 0; j < 24; j += 8) strip(0, y + j + 1, 16, 'j');
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 24; j++) {
        const h = j - (i >> 2);
        if (h < 0 || h >= 16) continue;
        const q = screen[y + j][16 + i];
        put(16 + i, y + j, q === 'c' ? 'u' : h % 7 < 4 && i < 20 ? 'j' : i < 20 ? 'u' : h % 7 < 4 ? 'e' : q);
      }
  }
  for (let y of [112, 152]) strip(0, y + 2, 16, 'R');
  // Flush steel inspection hatch inset into the middle of the walk.
  rect(96, 120, 64, 32, 'd');
  frame(96, 120, 64, 32, 'c');
  bar(97, 121, 62, 'e');
  for (let x of [99, 156]) for (let y of [123, 148]) put(x, y, 'c');
  for (let x of [104, 136])
    for (let y of [112, 152]) {
      rect(x, y, 16, 8, 'c');
      strip(x, y + 1, 16, 'j');
    }
  inlay(128, 132);
  for (let y = 124; y < 147; y++)
    for (let x = 98; x < 158; x++) {
      let c = screen[y][x];
      put(x, y, c === 'e' ? 'g' : c === 'c' ? 'b' : 'd');
    }
}
function choir() {
  deck('w');
  for (let x = 0; x < 256; x += 8) {
    rect(x + 1, 0, 5, 43, 'm');
    rect(x + 2, 0, 2, 30, 'g');
    rect(x + 2, 0, 1, 18, 'a');
    bar(x, 12, 7, 'k');
    bar(x, 13, 7, 'g');
    bar(x, 33, 7, 'k');
    bar(x + 1, 34, 5, 'g');
    bar(x + 2, 36, 3, 'k');
    bar(x + 2, 37, 3, 'k');
    bar(x, 42, 8, 'g');
    bar(x, 43, 8, 'm');
  }
  for (let x of [32, 72, 184, 224]) glass(x, 13);
  for (let x of [0, 48, 96, 144, 192, 240]) {
    pillar(x + 1, 0, 48, 14);
    light(x + 8, 44);
  }
  doorway();
  for (let x of [56, 176]) for (let y of [72, 168]) stanchion(x, y, false);
  for (let x of [16, 224])
    for (let y of [48, 80, 176, 208]) {
      rect(x, y, 16, 16, 'N');
      frame(x + 2, y + 2, 12, 12, 'z');
      frame(x + 5, y + 5, 6, 6, 'J');
    }
  rect(112, 48, 32, 176, 'N');
  for (let y = 48; y < 224; y += 8)
    for (let x of [112, 136])
      stamp(x, y, '.z....z.\n.z.JJ.z.\n.JJ..JJ.\n.z.JJ.z.\n.z....z.\n.z.zz.z.\n.z....z.\n.z....z.');
  for (let r of [21, 23, 27]) circle(128, 136, r, r === 23 ? 'J' : 'z', 0.68);
  for (let x of [32, 72, 184, 224]) {
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 9; j++) {
        if (j === 4 || (i > 8 && (i + j) % 2)) continue;
        const u = x + (x < 128 ? 1 : -1) * ((i >> 1) + j);
        if (screen[48 + i][u] === 'd') put(u, 48 + i, 'e');
      }
  }
  for (let x of [32, 192])
    for (let y of [112, 152]) {
      rect(x, y, 32, 8, 'N');
      bar(x, y + 4, 32, 'z');
      for (let i = 0; i < 32; i += 8) bar(x + i + 1, y + 4, 2, 'J');
    }
}
function nave() {
  deck('es');
  for (let x = 0; x < 256; x += 32) {
    pillar(x + 1, 0, 48, 12);
    if (x % 64 === 0) glass(x + 23, 14);
    else banner(x + 16, 9);
    light(x + 7, 42);
  }
  rect(96, 0, 64, 48, 'k');
  archDoor(128, 48);
  rect(104, 48, 48, 176, 'o');
  rect(108, 48, 40, 176, 'p');
  for (let i of [105, 149]) {
    rect(i, 48, 2, 176, 'm');
    for (let j = 48; j < 224; j += 8) stamp(i - 1, j, '.gg.\ngoog\n.go.\n..m.');
  }
  for (let x of [56, 176]) for (let y of [72, 168]) stanchion(x, y, true);
  // The paired gilded medallions sit at the ends of the carpet, well off the objective marker.
  for (let y of [80, 184]) {
    for (let r of [11, 13]) circle(128, y, r, 'm');
    stamp(124, y - 4, skull, { k: 'p', g: 'm', a: 'g', y: 'g' });
    for (let x of [112, 141]) bar(x, y, 4, 'g');
  }
  for (let x of [24, 88, 216])
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 12; j++) {
        if (j === 4 || j === 5) continue;
        const u = x + (i >> 1) + j,
          v = i + 48;
        if (screen[v][u] === 'd' && (i < 10 || (i + j) % 2)) put(u, v, 'e');
      }
  for (let x of [24, 216])
    for (let y of [80, 176]) {
      rect(x, y, 16, 16, 's');
      frame(x + 1, y + 1, 14, 14, 'm');
      stamp(x + 4, y + 4, skull);
    }
}
function cache() {
  deck('n');
  for (let x of [0, 48, 96, 144, 192, 240]) pillar(x + 2, 0, 48, 12);
  for (let x of [16, 64, 160, 208]) {
    for (let i = 0; i < 32; i += 8) battery(x + i, 12);
    hazard(x, 41, 32, 5);
  }
  doorway();
  for (let x of [0, 240]) for (let y = 48; y < 224; y += 16) cargoBox(x, y);
  for (let x of [40, 160])
    for (let y of [80, 168]) {
      rect(x + 2, y + 2, 53, 21, 'k');
      for (let i = 0; i < 48; i += 16) cargoBox(x + i + 3, y + 1);
      hazard(x + 4, y + 18, 48, 4);
    }
  grates();
  for (let x of [96, 152]) hazard(x, 112, 8, 48);
  for (let y of [112, 152]) hazard(104, y, 48, 8);
  for (let x of [32, 176])
    for (let y of [128, 136]) {
      rect(x, y, 48, 8, 'b');
      bar(x, y + 1, 48, 'd');
      bar(x, y + 4, 48, 'c');
      for (let i = 0; i < 48; i += 8) bar(x + i + 1, y + 6, 6, 'e');
    }
  for (let y of [64, 200])
    for (let x of [40, 160]) {
      rect(x, y, 56, 8, 'b');
      for (let i = 0; i < 56; i += 8) strip(x + i, y + 1, 8, 'j');
    }
}
function lift() {
  deck('sw');
  for (let x of [0, 24, 56, 184, 216, 240]) pillar(x + 3, 0, 48, 10);
  for (let x of [16, 40, 72, 176, 208, 232]) chain(x + 2, 1, 39);
  for (let x = 88; x < 168; x += 8) {
    rect(x, 0, 6, 43, 'b');
    rect(x + 1, 0, 2, 43, 'd');
  }
  for (let x of [88, 152]) {
    hazard(x, 9, 16, 4);
    for (let y of [16, 24, 32]) strip(x, y, 16);
  }
  rect(108, 4, 40, 37, 'k');
  frame(109, 5, 38, 34, 'c');
  for (let r of [13, 15]) circle(128, 22, r, 'p');
  stamp(124, 18, skull, { g: 'R', y: 'h', m: 'p', a: 'R' });
  hazard(88, 43, 80, 4);
  for (let x of [88, 160]) {
    rect(x, 48, 8, 176, 'b');
    rect(x + 2, 48, 2, 176, 'd');
    rect(x + 5, 48, 1, 176, 'd');
    for (let y = 48; y < 224; y += 16) bar(x, y + 1, 8, 'e');
  }
  for (let y of [48, 208]) for (let x of [16, 168]) hazard(x, y, 72, 5);
  for (let x of [48, 168]) for (let y of [80, 168]) controls(x, y, 'R');
  for (let y of [64, 88, 160, 184]) for (let x of [16, 224]) vent(x, y);
  for (let y of [128, 136]) {
    rect(240, y, 16, 8, 'k');
    strip(240, y + 1, 16);
  }
  for (let y of [104, 160]) hazard(96, y, 64, 5);
  for (let x of [24, 200])
    for (let y of [120, 152]) {
      rect(x, y, 32, 8, 's');
      for (let j = 0; j < 32; j += 8) strip(x + j, y + 1, 8, 'R');
    }
  inlay(128, 132);
}

// Recessed cooling fins descend beneath the catwalk. Tile boundaries are
// shared between both sides of the reactor, even around the molten rings.
function cross() {
  start();
  const heat = 'kkksssooppppprrrRRhhhahhaaaaaahhhRRRrrrppppppook';
  for (let y = 0; y < 240; y++) {
    for (let x = 0; x < 256; x++) {
      const u = x < 128 ? x : 255 - x;
      const v = (y + 48 - Math.floor((80 - u) ** 2 / 240)) % 48;
      let c = heat[v];
      if (u % 16 < 2 && v > 9 && v < 36) c = 'p';
      if (u % 16 === 4 && v > 16 && v < 24) c = 'R';
      if (u % 12 === 1 && v > 14 && v < 30) c = 'h';
      if (u % 8 === 2 && v === 7) c = 'R';
      put(x, y, c);
    }
  }
  for (let x of [4, 36, 68, 172, 204, 236]) {
    rect(x, 0, 12, 240, 'k');
    rect(x + 1, 0, 10, 240, 's');
    rect(x + 2, 0, 4, 240, 'b');
    rect(x + 1, 0, 1, 240, 'p');
    rect(x + 10, 0, 1, 240, 'p');
    for (let y = 0; y < 240; y += 32) {
      rect(x - 2, y, 16, 7, 'k');
      rect(x - 1, y + 1, 14, 4, 'b');
      bar(x, y + 1, 10, 'd');
      bar(x + 2, y + 5, 9, 'p');
      put(x + 2, y + 3, 'm');
      put(x + 7, y + 3, 'm');
    }
  }
  for (let x of [18, 50, 194, 226]) {
    chain(x, 0, x % 64 === 18 ? 62 : 38);
    chain(x, 176, x % 64 === 18 ? 235 : 213);
  }
  for (let y of [82, 170]) for (let x = 0; x < 256; x += 16) rail(x, y);
  for (let y of [88, 176]) {
    rect(0, y, 256, 8, 'k');
    hazard(0, y + 1, 256, 6);
  }
  rect(80, 0, 96, 240, 'k');
  for (let x of [80, 168]) hazard(x, 0, 8, 240);
  for (let y = 0; y < 240; y += 16) for (let x = 88; x <= 152; x += 16) vent(x, y);
  for (let y = 96; y < 176; y += 16)
    for (let x = 0; x < 256; x += 16) {
      if (x < 80 || x >= 176) vent(x, y);
      else tile(x, y);
    }
  for (let x of [80, 160])
    for (let y of [88, 168]) {
      rect(x, y, 16, 16, 'k');
      rect(x + 1, y + 1, 14, 14, 'c');
      frame(x + 2, y + 2, 12, 12, 'e');
      strip(x + 3, y + 5, 10, 'R');
    }
  for (let y = 96; y < 176; y += 8) {
    rect(248, y, 8, 8, 'k');
    rect(249, y + 1, 5, 6, 'p');
    rect(250, y + 1, 2, 5, 'R');
    bar(250, y + 2, 2, 'h');
  }
  for (let x of [96, 144])
    for (let y of [104, 152]) {
      rect(x, y, 16, 8, 'b');
      bar(x + 1, y + 2, 14, 'd');
      bar(x + 1, y + 4, 14, 'd');
    }
}

function signal() {
  deck('');
  for (let x of [0, 32, 64, 160, 192, 224]) {
    const dx = x < 128 ? x + 1 : x + 19;
    pillar(dx, 0, 48, 12);
    const gx = x < 128 ? x + 22 : x + 10;
    if (x !== 64 && x !== 160) glass(gx, 14);
    light(dx + 6, 42);
  }
  rect(88, 0, 80, 48, 'k');
  for (let x = 88; x < 168; x += 8) pillar(x, 0, 16, 8);
  // No freestanding columns in the fighting area. The stripes are inset
  // brass edges of shallow steps and the three approaches to the ritual.
  for (let x of [64, 184]) {
    rect(x, 48, 8, 176, 'b');
    rect(x + 1, 48, 2, 176, 'm');
    rect(x + 4, 48, 1, 176, 'g');
    for (let y = 48; y < 224; y += 8) bar(x + 2, y + 2, 4, 'm');
  }
  for (let x of [0, 184]) stairs(x, 104, 72, 64);
  stairs(96, 176, 64, 64);
  inlay(128, 132);
  for (let x of [32, 208])
    for (let y of [56, 192]) {
      rect(x, y, 16, 16, 's');
      frame(x + 1, y + 1, 14, 14, 'm');
      stamp(x + 4, y + 3, skull);
    }
  for (let x of [16, 224]) for (let y of [64, 176]) vent(x, y);
  for (let x = 96; x < 160; x++)
    for (let y = 48; y < 104; y++) {
      const r = Math.hypot((x - 128) * 0.8, (y - 74) * 1.1);
      if (r > 25 || (r > 21 && (x + y) % 2)) continue;
      const c = screen[y][x];
      put(x, y, c === 'c' ? 'u' : r < 16 && c !== 'e' ? 'j' : 'i');
    }
  for (let i of [14, 21, 24]) circle(128, 74, i, i === 21 ? 't' : 'j', 0.67);
  dread();
  bolt([
    [112, 31],
    [108, 40],
    [114, 45],
    [109, 55],
    [118, 61],
    [123, 76],
  ]);
  bolt([
    [139, 37],
    [150, 42],
    [145, 46],
    [152, 54],
    [141, 56],
    [139, 63],
    [131, 77],
  ]);
  bolt([
    [128, 43],
    [132, 48],
    [127, 49],
    [129, 56],
    [128, 74],
  ]);
  bolt([
    [113, 47],
    [103, 45],
    [101, 52],
    [96, 54],
  ]);
  bolt([
    [147, 45],
    [156, 38],
    [157, 32],
  ]);
}
// One independent set of 2bpp tiles per room. No flips, no deduplication
// assumptions in the renderer. BG palette 7 and tiles 192+ remain available.
const path = require('node:path');
const engine = path.resolve(__dirname, '../plugins/deck/engine');
const palettes = ['kcde', 'kpmg', 'kgay', 'kujt', 'kpRh', 'kNzJ', 'kbdg'];
// Precompute the closest shade in each palette. Weight green for perceived
// brightness. Restrict the teal cloth palette to tiles with teal source pixels.
const table = palettes.map((p) =>
  Object.fromEntries(
    Object.keys(color).map((key) => {
      const src = color[key];
      const fits = Array.from(p, (tag, index) => {
        const dst = color[tag];
        const cost = (src[0] - dst[0]) ** 2 + 1.3 * (src[1] - dst[1]) ** 2 + (src[2] - dst[2]) ** 2;
        return { tag, index, cost };
      });
      return [key, fits.sort((a, b) => a.cost - b.cost)[0]];
    }),
  ),
);
function convert(keys) {
  let best = { cost: Infinity };
  table.forEach((entries, index) => {
    const cost =
      keys.reduce((sum, key) => sum + entries[key].cost, 0) +
      (index === 5 && !keys.some((key) => 'NzJ'.includes(key)) ? 1000000 : 0);
    if (cost < best.cost) best = { index, cost, px: keys.map((key) => entries[key]) };
  });
  return best;
}
function planes(px) {
  const buffer = Buffer.alloc(16);
  px.forEach(({ index }, i) => {
    const ofs = i >> 3,
      shift = 7 - (i & 7);
    buffer[ofs * 2] |= (index & 1) << shift;
    buffer[ofs * 2 + 1] |= (index >> 1) << shift;
  });
  return buffer;
}
function cbytes(bytes, width) {
  const rows = [];
  for (let i = 0; i < bytes.length; i += width) {
    rows.push('    ' + bytes.slice(i, i + width).join(','));
  }
  return rows.join(',\n');
}
const compile = (draw, exits, id) => {
  draw();
  for (const dir of exits) exitMark(dir);
  const tiles = Array(16).fill(0),
    ids = new Map([['0'.repeat(32), 0]]),
    map = [],
    attrs = [];
  for (let y = 0; y < 240; y += 8)
    for (let x = 0; x < 256; x += 8) {
      const keys = screen.slice(y, y + 8).flatMap((row) => row.slice(x, x + 8));
      const { index, px } = convert(keys);
      const data = planes(px),
        key = data.toString('hex');
      if (!ids.has(key)) {
        ids.set(key, tiles.length / 16);
        tiles.push(...data);
      }
      map.push(ids.get(key));
      attrs.push(index);
      px.forEach(({ tag }, i) => put(x + (i & 7), y + (i >> 3), tag));
    }
  const name = draw.name;
  console.log(id, name, ids.size, 'tiles');
  if (ids.size > 192) throw new Error('Tile limit exceeded for ' + name);
  const rgb = palettes
    .map(
      (p) =>
        '    ' +
        [...p]
          .map((c) => {
            const [r, g, b] = Array.from(color[c], (v) => v >> 3);
            return 'RGB(' + [r, g, b].join(',') + ')';
          })
          .join(','),
    )
    .join(',\n');
  const code = `// ${name} generated by art/rooms.cjs
#pragma bank 255
#include <gb/gb.h>
#include <gb/cgb.h>
#include "dw_rooms.h"

static const palette_color_t colors[] = {
${rgb}
};
static const uint8_t tiles[] = {
${cbytes(tiles, 16)}
};
static const uint8_t map[] = {
${cbytes(map, 32)}
};
static const uint8_t attrs[] = {
${cbytes(attrs, 32)}
};

void dw_room_${id}(void) BANKED {
    VBK_REG = 0;
    set_bkg_data(0, ${ids.size}, tiles);
    set_bkg_tiles(0, 0, 32, 30, map);
    VBK_REG = 1;
    set_bkg_tiles(0, 0, 32, 30, attrs);
    VBK_REG = 0;
    set_bkg_palette(0, 7, colors);
}
`;
  output(path.join(engine, 'src', 'dw_rooms' + id + '.c'), code);
  png(screen, path.join(__dirname, 'rooms', name));
};
const layout = [
  [hull, 'e'],
  [choir, 'wn'],
  [nave, 'sen'],
  [cross, 'wns'],
  [cache, 'n'],
  [lift, 'sw'],
  [signal, ''],
];
layout.forEach(([draw, exits], id) => compile(draw, exits, id));
output(
  path.join(engine, 'include/dw_rooms.h'),
  `// Generated by art/rooms.cjs
#ifndef DW_ROOMS_H
#define DW_ROOMS_H
#include <gb/gb.h>
${layout.map(([draw], id) => 'void dw_room_' + id + '(void) BANKED;  // ' + draw.name).join('\n')}
#endif
`,
);
