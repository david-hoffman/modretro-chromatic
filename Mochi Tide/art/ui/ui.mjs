// Mochi Tide • full-width cell font. Each two hex digits draw one row,
// from the leftmost (0x20) to rightmost (0x01) pixel in a 6px-wide glyph.
import fs from 'node:fs';
import {deflateSync,crc32} from 'node:zlib';
const glyphs = {
 A:'0c1e33333f3333', B:'3e33333e33333e', C:'1e33303030331e',
 D:'3c36333333363c', E:'3f30303e30303f', F:'3f30303e303030',
 G:'1e33303733331e', H:'3333333f333333', I:'1e0c0c0c0c0c1e',
 J:'0f06060636361c', K:'3333363c363333', L:'3030303030303f',
 M:'63777f6b636363', N:'333b3b37373333', O:'1e33333333331e',
 P:'3e33333e303030', Q:'1e33333337361d', R:'3e33333e363333',
 S:'1f30301e03033e', T:'3f0c0c0c0c0c0c', U:'3333333333331e',
 V:'33333333331e0c', W:'6363636b7f7736', X:'33331e0c1e3333',
 Y:'3333331e0c0c0c', Z:'3f03060c18303f',
 a:'00001e031f331f', b:'30303e3333333e', c:'00001e3330331e',
 d:'03031f3333331f', e:'00001e333f301e', f:'0e18183e181818',
 g:'00001f33331f033e', h:'30303e33333333', i:'0c001c0c0c0c1e',
 j:'06000e060606361c', k:'303033363c3633', l:'180c0c0c0c0c06',
 m:'0000767f6b6363', n:'00003e33333333', o:'00001e3333331e',
 p:'00003e33333e3030', q:'00001f33331f0303', r:'0000363b303030',
 s:'00001f301e033e', t:'00183e18181b0e', u:'0000333333331f',
 v:'00003333331e0c', w:'000063636b7f36', x:'0000331e0c1e33',
 y:'00003333331f033e', z:'00003f060c183f',
 0:'1e33333733331e',1:'0c1c0c0c0c0c1e',2:'1e3303060c183f',
 3:'3e03031e03033e',4:'060e1e363f0606',5:'3f30303e03033e',
 6:'1e30303e33331e',7:'3f0303060c0c0c',8:'1e33331e33331e',
 9:'1e33331f03031e',
 ' ':'00','!':'0c0c0c0c0c000c','"':'121212','#':'12123f123f1212',
 '$':'0c1f301e033e0c','%':'3133060c183323','&':'1c361c1d36331d',
 "'":'0c0c08','(':'060c1818180c06',')':'180c0606060c18',
 '*':'000c2d1e2d0c','+':'000c0c3f0c0c',',':'00000000000c0c18',
 '-':'0000003e','.':'00000000000c0c','/':'0103060c183020',
 ':':'00000c0c000c0c',';':'00000c0c000c0c18','<':'03060c180c0603',
 '=':'00003f003f','>':'30180c060c1830','?':'1e3303060c000c',
 '@':'1e213d352e201e','[':'1e18181818181e','\\':'2030180c060301',
 ']':'1e06060606061e','^':'0c1e33','_':'0000000000003f',
 '`':'180c','{':'0e0c0c180c0c0e','|':'0c0c0c0c0c0c0c',
 '}':'1c0c0c060c0c1c','~':'00001926'
};
function number(n){let r=Buffer.alloc(4);r.writeUInt32BE(n);return r}
function chunk(t,bytes){let raw=Buffer.concat([Buffer.from(t),bytes]);return Buffer.concat([number(bytes.length),raw,number(crc32(raw))])}
const source = [0xe0f8cf,0x86c06c,0x306850,0x071821];
const displayed=[0xfff9ed,0xffb0c7,0xed668e,0x382853];
const canvas=(w,h)=>Array.from({length:h},()=>Array(w).fill(0));
function png(name,pixels,colors=source,z=1){
  let height=pixels.length*z,width=pixels[0].length*z;
  let d=Buffer.alloc(height*(3*width+1));
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    let c=pixels[Math.floor(y/z)][Math.floor(x/z)];
    d.writeUIntBE(colors[c],y*(3*width+1)+1+3*x,3);
  }
  fs.writeFileSync(new URL(name,import.meta.url),Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([number(width),number(height),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(d)),chunk('IEND',Buffer.alloc(0))]))
}
function glyph(target,c,x,y) {
 let rows=Buffer.from(glyphs[c]??glyphs['?'],'hex');
 if (rows.length>8||rows.some(b=>b>127))throw Error(c);
 const wide=rows.some(b=>b>63);
 for(let i=0;i<rows.length;i++)for(let j=0;j<(wide?7:6);j++)
   target[y+i][x+j+(wide?0:1)]=(rows[i]&((wide?64:32)>>j))?3:0;
}
const font=canvas(128,112);
for(let i=0;i<224;i++){
 const c=String.fromCharCode(i+32);
 if(i<95 && !(c in glyphs)) throw Error('Missing '+c);
 glyph(font,c,8*(i%16),8*Math.floor(i/16));
}
png('font.png',font);
const corner=[
 '33333333',
 '31333333',
 '33221111',
 '33210000',
 '33100000',
 '33100000',
 '33100000',
 '33100000'
].map(r=>Array.from(r,Number));
const frame=canvas(24,24);
for(let i=0;i<24;i++)for(let j=0;j<24;j++){
 const x=Math.min(j,23-j,7),y=Math.min(i,23-i,7);
 const shade=corner[y][x];
 frame[i][j]=shade===1 && i>16?2:shade;
}
png('frame.png',frame);
const cursor=[
 '00000000',
 '03300330',
 '30233223',
 '31222223',
 '03222230',
 '00322300',
 '00033000',
 '00000000'
].map(r=>Array.from(r,Number));
png('cursor.png',cursor);
function demo(lines) {
 const dialog=canvas(160,(lines.length+2)*8);
 for(let i=0;i<dialog.length;i++)for(let j=0;j<160;j++) {
   const sx=j<8?j:j>=152?j-136:8+j%8;
   const sy=i<8?i:i>=dialog.length-8?i+24-dialog.length:8+i%8;
   dialog[i][j]=frame[sy][sx];
 }
 lines.forEach((line,y)=>Array.from(line).forEach((c,x)=>{
    if(c==='♥')cursor.forEach((r,i)=>r.forEach((p,j)=>dialog[8+8*y+i][8+8*x+j]=p));
    else glyph(dialog,c,8+8*x,8+8*y);
 }));
 return dialog;
}
png('dialog.png',demo(['Mochi! I lost my','golden fish...','♥ I can help!']),displayed,4);
png('letters.png',font.slice(0,48),displayed,4);
