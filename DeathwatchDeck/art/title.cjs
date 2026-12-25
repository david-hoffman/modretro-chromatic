// 160x144 title illustration. Run with Node 22+ to update the PNG and native tiles.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const palette = [
  ['080810', '52526b', 'b5b5bd', 'ffefce'], // steel engraving
  ['080810', '8c3121', 'e79439', 'ffe794'], // gold leaf
  ['080810', '73182a', 'de3929', 'ff9452'], // atmosphere
  ['080810', '31395a', '5a84a5', 'b5efff'], // starlight
  ['080810', '394263', 'de3929', 'ff9452'], // spires against the planet
  ['080810', '31395a', '7394ad', 'ffb54a'], // hull and lit ports
  ['080810', '184273', '318cd6', 'adffff'], // plasma
].map(p => p.map(c => [...Buffer.from(c, 'hex')].map(channel => channel >> 3)));
const screen = Array.from({length: 144}, () => new Uint8Array(160));
const attrs = new Uint8Array(20 * 18);
function ink(x, y, color) {
  if (x >= 0 && x < 160 && y >= 0 && y < 120) screen[y][x] = color;
}
function band(x, y, w, h, color) {
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) ink(x+i, y+j, color);
  }
}
function paint(x, y, pal) {
  attrs[(y >> 3) * 20 + (x >> 3)] = pal;
}
function stamp(x, y, rows) {
  rows.forEach((row, j) => [...row].forEach((c, i) => {
    if (c !== '.') ink(x+i, y+j, +c);
  }));
}

// Cut the iron letters at their final size before applying the bevel.
function wordmark() {
  const top = 8;
  let x = 5;
  function body(offset, y, w, h) { band(x+offset, top+y, w, h, 3); }
  function serif(offset) {
    body(offset,0,7,1); body(offset+1,1,5,1);
    body(offset+2,2,4,16);
    body(offset+1,18,5,1); body(offset,19,7,1);
  }
  const glyph = {
    D() {
      serif(0); body(5,0,5,2); body(9,1,3,2); body(11,2,2,2);
      body(10,3,4,14); body(11,16,2,2); body(9,17,3,2); body(5,18,5,2);
      return 14;
    },
    E() {
      serif(0); body(5,0,7,2); body(10,2,2,1); body(11,3,1,2);
      body(5,9,5,2); body(9,8,1,4);
      body(5,18,7,2); body(10,17,2,1); body(11,15,1,2);
      return 12;
    },
    A() {
      for (let j=0; j<20; j++) {
        const dx = j >> 2;
        body(5-dx,j,2,1); body(5+dx,j,4,1);
      }
      body(4,0,5,1); body(2,13,10,2); body(0,19,5,1); body(8,19,6,1);
      return 14;
    },
    T() {
      body(0,0,14,2); body(5,2,4,16); body(4,18,6,1); body(3,19,8,1);
      for (let j=2; j<5; j++) {
        body(0,j,Math.max(1,4-j),1); body(14-Math.max(1,4-j),j,Math.max(1,4-j),1);
      }
      return 14;
    },
    H() { serif(0); serif(8); body(6,9,5,2); return 15; },
    W() {
      for (let j=0; j<20; j++) {
        const dx = (j/5)|0;
        body(1+dx,j,3,1); body(15-dx,j,2,1);
        if (j >= 3) {
          const middle = ((j-3) / 5) | 0;
          body(8-middle,j,1,1); body(8+middle,j,2,1);
        }
      }
      body(0,0,7,1); body(13,0,5,1);
      return 18;
    },
    C() {
      body(0,4,4,12); body(1,2,4,16); body(3,1,3,18);
      body(4,0,8,2); body(4,18,8,2);
      body(10,1,2,2); body(11,2,1,3); body(10,17,2,2); body(11,15,1,3);
      return 12;
    },
  };
  for (const c of 'DEATHWATCH') x += glyph[c]() + 1;
  const mask = screen.map(r => r.slice());
  for (let y=top; y<top+22; y++) {
    for (let x=0; x<160; x++) {
      if (mask[y][x]) {
        const lit = !mask[y][x-1] || !mask[y-1][x];
        const bevel = !mask[y][x+1] || !mask[y+1][x];
        const fill = y < 16 ? 3 : y < 18 ? 2 : y < 19 ? 1 : y < 25 ? 2 : 3;
        ink(x, y, lit ? 3 : bevel ? 1 : fill);
      } else if (mask[y-1][x-1] || mask[y-2][x-1]) ink(x,y,1);
    }
  }

  const caps = {
    T:[31,4,4,4,4,4,4], H:[17,17,17,31,17,17,17], E:[31,16,16,30,16,16,31],
    L:[16,16,16,16,16,16,31], A:[14,17,17,31,17,17,17], S:[15,16,16,14,1,1,30],
    I:[14,4,4,4,4,4,14], G:[14,17,16,23,17,17,14], N:[17,25,21,21,19,17,17],
  };
  x = 29;
  for (const c of 'THE LAST SIGNAL') {
    caps[c]?.forEach((row,j) => {
      for (let i=0;i<5;i++) if (row & (16>>i)) ink(x+i,32+j, j<4?3:2);
    });
    x += 7;
  }
  for (const x of [5,135]) {
    band(x,35,20,1,1);
    stamp(x+8,33,['..2..','.232.','23332','.232.','..2..']);
  }
  attrs.fill(1,80,100);
}

function heavens() {
  attrs.fill(3,100);
  const stars = [[0,5],[2,6],[5,5],[10,5],[15,5],[19,5],[1,7],[4,8],[14,7],[18,7],
    [2,8],[3,9],[15,8],[18,10],[1,12],[2,13],[0,14],[4,14],[6,14],[11,14],[14,13],
    [15,14],[17,13],[19,14],[18,12]];
  for (const [x,y] of stars) {
    const s = (x+2*y)%4;
    ink(x*8+s+1,y*8+5-s,1+(s%3));
    if (s === 0) ink(x*8+6,y*8+1,2);
  }
  for (const [x,y] of [[27,51],[139,82],[125,108]]) {
    stamp(x-2,y-2,['..1..','..2..','12321','..2..','..1..']);
  }
  const X=81,Y=77,R=33;
  for(let y=40;y<116;y++) {
    for(let x=0;x<160;x++) {
      const u=x-X,v=y-Y;
      const d2=u*u+v*v;
      const orbit = v+u*0.29;
      const halo = u*u+orbit*orbit*28;
      const rim = d2>(R-1)**2;
      if (d2<=R*R) {
        // A crescent with a broken red terminator.
        const z=Math.sqrt(R*R-d2);
        const light=-.87*v+.35*u-z*.19;
        const cloud = Math.floor(v+u*.26+d2*.007+Math.sin(u*.18)*.7);
        let c=light>2?2:light>-9?1:0;
        if (light>14 && cloud%8 === 0) c=3;
        if (light<-7 && (x+y)%2===0 && !rim) c=0;
        if (rim) c=light>=0?3:1;
        if (light>19) c=3;
        if (cloud%7===0 && light<11 && light>1) c=1;
        ink(x,y,c);paint(x,y,2);
      }
      if (halo>45**2 && halo<74**2 && (orbit>0 || d2>R*R)) {
        const ring = Math.floor(Math.sqrt(halo));
        const c = ring>70 ? 2 : ring===68 ? 1 : ring>64 ? 0 : ring>54 ? 2 : ring>51 ? 3 : 1;
        if (c || d2<=R*R) {ink(x,y,c);paint(x,y,2);}
      }
    }
  }
}
function hulk() {
  // Spires interrupt the bright limb. The lower hull switches to its own
  // gunmetal / amber palette on the horizontal tile boundary at y=80.
  const towers = [
    [33,72,2],[40,67,3],[51,72,3],[57,61,2],[64,55,4],[69,63,3],
    [75,68,2],[82,63,3],[87,68,3],[95,66,2],[102,60,2],[110,70,2],
  ];
  for (const [x,top,w] of towers) {
    band(x-1,top+4,3,80-top-4,0);
    band(x-w,top+9,2*w+1,82-top-9,0);
    band(x,top,1,5,0);
    band(x-1,top+2,3,1,0);
    if (w>2) band(x-2,top+6,5,2,0);
    if (top<70) {
      band(x+1,top+8,1,73-top,1);
      band(x+2,top+11,1,70-top,0);
      band(x,top+11,1,2,3);
      ink(x,top,2);
    }
    if (top<60) {
      band(x-5,top+9,11,2,0); band(x-6,top+12,13,1,0);
      band(x-4,top+14,9,1,1);
    }
  }
  for (let y=8;y<10;y++) for(let x=4;x<=13;x++) {
    if (attrs[y*20+x]===2 && y===9) paint(x*8,y*8,4);
  }
  band(31,78,80,5,0); band(38,76,36,4,0); band(55,73,16,4,0);
  for (let x=3;x<17;x++) for (let y=10;y<13;y++) {
    if(x===3 && y===12) continue;
    paint(x*8,y*8,5);
  }
  // A stepped keel and an armoured ram.
  band(22,82,93,14,0); band(31,84,69,15,0);
  band(42,89,34,12,0); band(53,100,12,3,0);
  band(27,80,82,1,1); band(31,81,16,1,2); band(55,77,15,1,1);
  band(63,79,15,1,1); band(72,82,35,1,1);
  for(let x=31;x<99;x+=8) {
    stamp(x,83,[
      '01111100','12011010','10000010','10303010','10000010','01010010',
      '00000000','01111110','10201200','01011010','01011010','00000000',
    ]);
  }
  band(72,81,19,1,2);band(40,96,32,1,1);
  band(38,97,43,1,0);
  band(39,95,49,1,0);
  for (let x=39; x<=87; x+=8) {
    band(x,94,6,1,1); ink(x+1,94,3);ink(x+3,94,3);
  }
  stamp(50,80,[
    '..0111110..','..0100010..','..0103010..','.011000110.','01112121110','00001110000',
    '11100000111','11003330011','10030003001','00000300000','01103030110','00111111100',
    '01000000010','01011011010','01011011010','01011011010','01000000010','01111111110',
    '00001010000','..0000000..','...00100...','....010....','.....0.....',
  ]);
  // A high, raked prow lit from above and ventral antennae.
  for (let i=0;i<18;i++) {
    const x=99+i;
    const top=82-Math.max(0,i-8);
    const bot=96-Math.max(0,i-5);
    band(x,top,1,bot-top,0);
    band(x,top,1,1,top<80?1:2);
    band(x,top+2,1,2,1);
    if (i>9) ink(x,top+4,3);
    if (i<10) ink(x,bot-2,1);
  }
  band(115,73,4,2,0);band(116,73,4,1,1);
  band(109,83,20,1,1);band(115,85,7,1,1);
  stamp(100,79,[
    '............0..',
    '..1111111111000',
    '..0111111111000',
    '.00022222211000',
    '.00000111111000',
    '.00110001110000',
    '.1003300000000.',
    '.1100011100....',
    '001100010......',
    '..011010.......',
    '...0100........',
    '...00..........',
  ]);
  band(79,95,10,3,0);
  // Armour lip juts out beyond the main gun.
  for (let j=0; j<16; j++) {
    const x = 118-j;
    const y = 76+j;
    band(x,y,6,2,0);
    band(x,y,2,1,y<80 ? 3 : 2);
    band(x+1,y+1,1,1,1);
  }
  band(111,83,15,1,1);
  band(112,85,7,1,1);
  band(112,83,3,1,2);
  band(109,86,3,1,2);
  
  for (const [x,h] of [[40,7],[48,6],[57,13],[61,7],[67,9],[81,12],[87,6],[94,7]]) {
    band(x,95,1,h,0); band(x,96,1,h-1,1); band(x-1,99,3,1,0);
    if (h>10) ink(x,94+h,3);
  }
  for (let i=0;i<3;i++) for(let j=10;j<12;j++) paint(i*8,j*8,6);
  for (let j=0;j<3;j++) {
    const y=81+j*5;
    const tail = [9,2,12][j];
    band(tail,y+1,24-tail,1,1); band(15,y+1,9,1,2);
    band(18,y,6,3,2); band(21,y,3,3,3);
    band(24,y-1,7,5,0); band(25,y,6,3,1);
    band(25,y,1,3,2); band(29,y,1,3,0);
  }
}
wordmark();
heavens();
hulk();

// Compile each 8x8 cell, sharing exact patterns across palettes.
const map = [];
const tiles = [];
const seen = new Map();
for (let y=0; y<144; y+=8) for (let x=0; x<160; x+=8) {
  const cell=[];
  for(let j=0; j<8; j++) {
    let lo=0, hi=0;
    for(let i=0; i<8; i++) {
      const c=screen[y+j][x+i];
      lo=(lo<<1)|(c&1);
      hi=(hi<<1)|(c>>1);
    }
    cell.push(lo,hi);
  }
  const key=cell.join(',');
  if(!seen.has(key)) {
    seen.set(key,tiles.length/16);
    tiles.push(...cell);
  }
  map.push(seen.get(key));
}

// Preview the actual 5-bit colors, including transitions between palettes.
function int32(n) {
  const buf=Buffer.alloc(4); buf.writeUInt32BE(n); return buf;
}
function chunk(tag,bytes) {
  const data=Buffer.concat([Buffer.from(tag), bytes]);
  return Buffer.concat([int32(bytes.length), data, int32(zlib.crc32(data))]);
}
function png(scale) {
  const w=160*scale, h=144*scale;
  const pixels=Buffer.alloc(h*(3*w+1));
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
    const x=Math.floor(i/scale), y=Math.floor(j/scale);
    const pal=attrs[(y>>3)*20+(x>>3)];
    const rgb=palette[pal][screen[y][x]];
    for(let c=0;c<3;c++) pixels[j*(3*w+1)+1+i*3+c] = (rgb[c]<<3)|(rgb[c]>>2);
  }
  const header=Buffer.concat([int32(w),int32(h),Buffer.from([8,2,0,0,0])]);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',zlib.deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))]);
}
fs.writeFileSync(path.join(__dirname,'title.png'), png(1));
if(process.argv[2]) fs.writeFileSync(process.argv[2],png(5));
console.log('Title:',seen.size,'unique tiles');
if (seen.size>192) throw Error('Title overlaps sprite graphics');

const engine=path.resolve(__dirname,'../plugins/deck/engine');
function cArray(name,data,w) {
  const rows=[];
  for(let i=0;i<data.length;i+=w) rows.push('    '+data.slice(i,i+w).join(', '));
  return 'static const uint8_t '+name+'[] = {\n'+rows.join(',\n')+'\n};\n';
}
const colors=palette.map(p=>'    '+p.map(c=>'RGB('+c.join(',')+')').join(', ')).join(',\n');
fs.mkdirSync(path.join(engine,'src'), {recursive:true});
fs.mkdirSync(path.join(engine,'include'), {recursive:true});
fs.writeFileSync(path.join(engine,'include/dw_title.h'),`#ifndef DW_TITLE_H
#define DW_TITLE_H
#include <gb/gb.h>
void dw_title(void) BANKED;
#endif
`);
fs.writeFileSync(path.join(engine,'src/dw_title.c'),`// Generated by art/title.cjs.
#pragma bank 255
#include <gb/gb.h>
#include <gb/cgb.h>
#include "dw_title.h"

${cArray('tiles',tiles,16)}
${cArray('map',map,20)}
${cArray('attrs',attrs,20)}
static const palette_color_t pal[] = {
${colors}
};

void dw_title(void) BANKED {
    VBK_REG = 0;
    set_bkg_data(0, ${seen.size}, tiles);
    set_bkg_tiles(0, 0, 20, 18, map);
    VBK_REG = 1;
    set_bkg_tiles(0, 0, 20, 18, attrs);
    VBK_REG = 0;
    set_bkg_palette(0, 7, pal);
}
`);
