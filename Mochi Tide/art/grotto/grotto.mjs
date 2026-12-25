// Aurora Grotto • native 160×144 pixels / seven four-shade palettes.
import fs from 'node:fs';
import {deflateSync,crc32} from 'node:zlib';
const palettes=[
 ['e6faff','bda3fc','725ac1','2a224e'], // ice bezel
 ['c5ffed','6af2d2','437fbb','282755'], // green aurora
 ['fce9fd','e49cff','865fc9','282755'], // lilac aurora
 ['cafff7','59d8fc','4e6cbd','281e4e'], // crystal
 ['fff4ff','ffaedc','a254bf','281e4e'], // rose crystal
 ['f0fbff','a9dcff','7160bc','281e4e'], // sleeping seal
 ['9ad8ff','806adc','453881','201845']  // cave rock
];
const manual=[0xe0f8cf,0x86c06c,0x306850,0x071821];
let pixels=Array.from({length:144},()=>Array(160).fill(3));
let map=Array.from({length:18},()=>Array(20).fill(6));
function pal(x,y,w,h,p){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j][i]=p}
function put(x,y,c){if(x>=0&&x<160&&y>=0&&y<144)pixels[y][x]=c}
function rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c)}
function line(x1,y1,x2,y2,c){
 let d=Math.max(1,Math.abs(x1-x2),Math.abs(y2-y1));
 for(let i=0;i<=d;i++)put(Math.round(x1+(x2-x1)*i/d),Math.round(y1+(y2-y1)*i/d),c);
}
function poly(c,...v){
 for(let y=Math.max(0,Math.min(...v.map(p=>p[1])));y<=Math.min(143,Math.max(...v.map(p=>p[1])));y++){
   let pts=[];
   for(let i=0;i<v.length;i++){
     let [x1,y1]=v[i],[x2,y2]=v[(i+1)%v.length];
     if(y>=Math.min(y1,y2)&&y<Math.max(y1,y2))pts.push(x1+(x2-x1)*(y-y1)/(y2-y1))
   }
   pts.sort((a,b)=>a-b);
   for(let i=0;i<pts.length;i+=2)line(Math.round(pts[i]),y,Math.round(pts[i+1]),y,c);
 }
 for(let i=0;i<v.length;i++)line(...v[i],...v[(i+1)%v.length],c);
}
function stamp(x,y,rows){
 rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(v!=='.')put(x+i,y+j,Number(v))}))
}
function star(x,y,big=false){
 if(big)stamp(x-3,y-3,['...1...','...0...','..101..','1000001','..101..','...0...','...1...']);
 else stamp(x-1,y-1,['.1.','101','.1.']);
}
// Northern lights behind the sockets. Long threads of light curl into two arcs.
pal(3,0,14,3,1);pal(3,0,3,3,2);pal(11,0,4,3,2);
for(let x=10;x<150;x++){
 let arc=Math.round(12+5*Math.sin((x-21)/13)+2*Math.cos(x/6));
 let long=Math.round((3+5*Math.sin(x/4)**2+2*Math.sin(x/11)**2));
 for(let dy=-long;dy<=2;dy++){
   let lit=dy===0||dy===1||dy>=-long/2 && (x%4<=2);
   put(x,arc+dy,lit?1:2)
 }
 if(x%11===1)line(x,arc-5,x,arc,0);
 if(x%7===0)put(x,arc+1,0); if(x%9===0)line(x,arc-9,x,arc-3,2);
}
for(let x=0;x<160;x++){
 let y=Math.floor(22-3*Math.sin(x/16)**2);
 line(x,y,x,25,2)
}
for (let [x,y,b] of [[46,5,1],[55,11],[92,6],[105,10,1],[119,5],[78,16,1],[23,49,1],[136,58,1],[25,74],[13,66],[149,83],[142,40],[8,54],[26,60],[154,69],[141,72]])star(x,y,b)
for(let [x,y] of [[33,10],[39,4],[53,4],[74,13],[91,13],[110,5],[115,12],[129,4],[139,33],[22,36],[8,58],[19,55],[144,51],[154,62],[18,76],[22,67],[137,79]])put(x,y,0)
// Stalactites and faceted entrance.
function arch(flip){
 const X=x=>flip?159-x:x;
 function shape(c,...pts){poly(c,...pts.map(([x,y])=>[X(x),y]))}
 shape(3,[0,0],[51,0],[42,4],[37,6],[29,17],[22,24],[17,29],[12,47],[6,49],[5,73],[0,81]);
 shape(2,[0,0],[42,0],[37,6],[30,7],[29,14],[24,18],[20,18],[16,29],[10,32],[6,47],[0,50]);
 shape(1,[39,0],[33,5],[25,5],[30,3]);
 shape(3,[0,2],[30,0],[21,6],[18,13],[11,17],[5,26],[0,26]);
 shape(1,[6,38],[11,25],[14,25],[12,32],[9,35]);
 shape(2,[0,31],[5,39],[3,51],[0,60]);
 for(const [x,y,w,h] of [[21,9,4,26],[29,4,2,18],[14,20,2,21],[4,31,2,32],[36,2,2,8]]){
   let H=flip?Math.floor(h*.77):h;
   shape(2,[x-w,y],[x+w,y],[x+1,y+H-4],[x,y+H]);
   shape(1,[x,y+4],[x+w,y],[x,y+H-2]);
   line(X(x),y+8,X(x),y+H-4,0)
 }
}
arch(false);arch(true);
// Frosted bridge. Keep 4px of neutral space outside each socket for the cursor.
pal(4,3,12,12,0);
function round(x,y,w,h,r,c){
 for(let j=0;j<h;j++){
   let cut=Math.max(0,r-Math.min(j,h-j-1));
   rect(x+cut,y+j,w-2*cut,1,c)
 }
}
round(28,20,104,104,7,3);
round(29,21,102,102,7,2);
round(30,22,100,100,7,1);
round(31,23,98,98,7,3);
round(32,24,96,96,6,2);
for(let x of [48,80,112])for(let y of [40,72,104]){
 round(x-13,y-13,26,27,5,3);
 round(x-12,y-12,24,25,5,1);
 round(x-12,y-12,24,23,5,2);
 round(x-11,y-11,22,22,4,1);
 round(x-10,y-10,20,20,4,3);
 line(x-6,y-11,x,y-11,0);
 line(x-10,y-8,x-8,y-10,0);
 line(x-11,y-6,x-11,y-2,0);
 line(x+4,y+10,x+6,y+10,0);
 put(x+10,y+6,0);
}
for(let x of [64,96])for(let y of [56,88])stamp(x-3,y-3,['..11..','.1331.','130031','130031','.1331.','..11..']);
for(let x of [64,96]){
 for(let y of [40,72,104])rect(x-2,y-1,4,2,1);
 for(let y of [56,88])for(let k of [48,80,112])rect(k-1,y-2,2,4,1);
}
// Mirror pool
pal(3,16,14,2,1);pal(9,16,6,2,2);
rect(0,125,160,2,2);rect(0,127,160,1,1);
for(let i=0;i<24;i++){
 let x=(i*i*7+i*66+12)%130+10,y=128+((i*7+5)%16);
 rect(x,y,3+(i*5)%12,1,i%6===0?1:2);
}
// Prismatic crystals along the side walls.
pal(0,10,4,8,3);pal(16,9,4,9,4);
pal(0,13,2,5,4);pal(18,14,2,4,3);
function gem(x,y,w,h,lean){
 let left=[x-w,y],right=[x+w,y],point=[x+lean,y-h];
 let a=[x+lean-w,y-h+w+3],b=[x+lean+w,y-h+w+1],mid=[x+lean+1,y-h+2*w+2];
 poly(3,[left[0]-1,y],[a[0]-1,a[1]],[point[0],point[1]-2],[b[0]+1,b[1]],[right[0]+1,y]);
 poly(1,left,a,point,b,right);
 poly(2,mid,b,right,[x-1,y]);
 poly(0,a,point,mid);
 line(...point,...b,0);line(...a,...left,0);line(...mid,x,y-1,1);
 line(a[0]+3,a[1]+9,a[0]+6,a[1]+6,0);
}
gem(5,127,6,45,0);gem(16,132,7,57,6);gem(23,135,5,30,3);
gem(9,136,6,32,-7);gem(18,137,4,19,-2);
gem(151,122,7,49,-1);gem(143,131,6,44,-4);gem(152,134,7,39,6);
gem(143,136,6,24,4);gem(135,133,4,18,-2);
for(let x of [-2,8,19,27,132,144,156]){
 let y=134+Math.abs(x%5);
 round(x-7,y,16,10,3,3);
 line(x-4,y,x+4,y,2);line(x-7,y+3,x-4,y,2);
}
for (let [x,y,b] of [[13,91,1],[25,108],[3,123],[29,84],[143,96,1],[154,114,1],[136,104],[151,69],[55,132],[103,137]])star(x,y,b);
// Napping seal.
pal(8,15,4,3,5);
stamp(65,121,[
'..........3333333333',
'........33000000000033',
'.......3000000000000003',
'......300000000000000003',
'.....30000000000000000003',
'....3000000000000000000003',
'....3000000000000000000003',
'....3000000000000000000003',
'....3000000333000000333003',
'33..3000000000003300000003',
'303.3000011100003300001113',
'30033000000000030030000003',
'3000300000000000330000003',
'330003000003300000000003',
'30000000003000030000003',
'3110000000030000300003',
'.33311111111311131133',
'....333333333333333'
]);
function number(n){let r=Buffer.alloc(4);r.writeUInt32BE(n);return r}
function chunk(t,bytes){let raw=Buffer.concat([Buffer.from(t),bytes]);return Buffer.concat([number(bytes.length),raw,number(crc32(raw))])}
function png(name,z,color){
  let height=144*z,width=160*z,d=Buffer.alloc(height*(3*width+1));
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    let xx=Math.floor(x/z),yy=Math.floor(y/z),p=pixels[yy][xx];
    let c=color?parseInt(palettes[map[yy>>3][xx>>3]][p],16):manual[p];
    d.writeUIntBE(c,y*(3*width+1)+1+3*x,3);
  }
  fs.writeFileSync(new URL(name,import.meta.url),Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([number(width),number(height),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(d)),chunk('IEND',Buffer.alloc(0))]))
}
png('manual.png',1,false);png('review.png',4,true);
fs.writeFileSync(new URL('palette.json',import.meta.url),JSON.stringify({palettes,map},null,1)+'\n');
