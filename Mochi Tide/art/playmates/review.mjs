import fs from 'node:fs';
import {deflateSync,crc32} from 'node:zlib';
const colors = {'.':'8DD9E9', '#':'342040', 'w':'FFFDF2', 'p':'FF83A1', 'y':'FFC037', 'c':'FFA1CC','g':'89F5C9','v':'E58BD8','s':'A0D8FF','t':'94EFFC'};
function number(n){let r=Buffer.alloc(4);r.writeUInt32BE(n);return r}
function chunk(t,bytes){let raw=Buffer.concat([Buffer.from(t),bytes]);return Buffer.concat([number(bytes.length),raw,number(crc32(raw))])}
export function proof(sets,z=6){
  let height=sets.length*26*z,width=Math.max(...sets.map(s=>s.length))*26*z;
  let d = Buffer.alloc(height*(3*width+1))
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    let xx=Math.floor(x/z), yy=Math.floor(y/z);
    let color = sets[Math.floor(yy/26)]?.[Math.floor(xx/26)]?.[yy%26-1]?.[xx%26-1]||'.';
    d.writeUIntBE(parseInt(colors[color],16),y*(3*width+1)+1+3*x,3)
  }
  fs.writeFileSync(new URL('./review.png',import.meta.url),Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([number(width),number(height),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(d)),chunk('IEND',Buffer.alloc(0))]))
}
