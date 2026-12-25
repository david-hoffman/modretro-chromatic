const fs=require('node:fs'),z=require('node:zlib');
const color={
 k:'070812',s:'141424',b:'212238',c:'343750',d:'505875',e:'798ba5',f:'becfdf',w:'fcf3db',
 u:'12335c',i:'1762a0',j:'42bbf7',t:'a5fcff',
 o:'3c1d26',p:'782332',r:'b32f36',R:'ff4432',h:'ff7d28',a:'ffc342',y:'ffec93',
 q:'4f3033',m:'955132',g:'d78a39',l:'442259',v:'733f92',V:'b279d9',x:'dc669d',X:'ffb5bc',
 n:'0c242c',N:'124550',z:'267781',J:'5cfcd3'
}
for(const a in color)color[a]=Buffer.from(color[a],'hex')
const buf=v=>{const b=Buffer.alloc(4);b.writeUInt32BE(v);return b}
function chunk(n,data){
 const m=Buffer.concat([Buffer.from(n),data]);return Buffer.concat([buf(data.length),m,buf(z.crc32(m))])
}
function png(rows,name,scale=1) {
 let w=rows[0].length*scale,h=rows.length*scale;
 const b=Buffer.alloc(h*(1+w*3));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let c=rows[Math.floor(y/scale)][Math.floor(x/scale)]
  if(!color[c])throw Error(c+' '+x+' '+y);color[c].copy(b,(w*3+1)*y+1+x*3);
 }
 fs.writeFileSync(name+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([buf(w),buf(h),Buffer.from([8,2,0,0,0])])),chunk('IDAT',z.deflateSync(b)),chunk('IEND',Buffer.alloc(0))]));
}
let screen,seed;
function start(c='k',W=160,H=144){seed=1187;screen=Array.from({length:H},()=>Array(W).fill(c))}
const rand=n=>Math.floor((((seed=seed*16807%2147483647)-1)/2147483646)*n);
const put=(x,y,c)=>{if(screen[y]&&x>=0&&x<screen[y].length&&c!=='.')screen[y][x]=c}
function rect(x,y,w,h,c){for(let r=y;r<y+h;r++)for(let i=x;i<x+w;i++)put(i,r,c)}
function bar(x,y,w,c){rect(x,y,w,1,c)}
function line(x,y,u,v,c){const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));for(let j=0;j<=n;j++)put(Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n),c)}
function frame(x,y,w,h,c){bar(x,y,w,c);bar(x,y+h-1,w,c);rect(x,y,1,h,c);rect(x+w-1,y,1,h,c)}
function stamp(x,y,s,sub={},flip=false){for (const [j,r] of s.trim().split('\n').entries()){for(let [i,c] of [...r.trim()].entries())put(x+(flip?r.trim().length-i-1:i),y+j,sub[c]||c)}}
function shade(x,y,w,h,c){for(let v=y;v<y+h;v++)for(let i=x;i<x+w;i++)if((v+i)%2===0)put(i,v,c)}
function circle(x,y,r,c,ys=1){for(let i=0;i<7;i+=.25/r)put(Math.round(x+r*Math.cos(i)),Math.round(y+r*ys*Math.sin(i)),c)}
const skull=`
..ggggg..
.gyyyyag.
gyyyyaagm
gyyaaaggm
ggkkgkkgm
.akkgkkm.
..ggkgg..
..amgmg..
..gmqmm..`
function tile(x,y,hi=false){
 rect(x,y,16,16,'c');rect(x+1,y+1,15,15,'d')
 bar(x+1,y+1,14,hi?'f':'e')
 rect(x+1,y+2,1,13,hi?'e':'d')
 for(let a of [3,13])for(let b of [3,13])put(x+a,y+b,'c')
 if(x%48==0&&y%32==0){bar(x+2,y+1,5,'d');rect(x+2,y+2,3,1,'e')}
 if(hi)shade(x+4,y+4,6,6,'e')
}
function pillar(x,yt,y,w=10){
 let h=y-yt;rect(x,yt,w,h,'k')
 rect(x+1,yt,w-2,h-2,'b');rect(x+2,yt,2,h-2,'d');rect(x+4,yt,1,h-2,'s');rect(x+6,yt,1,h-2,'c')
 for(let b of [yt+3,y-9,y-4]){
  rect(x-1,b,w+2,5,'k');bar(x,b+1,w,'d');bar(x,b+2,w,'c');bar(x,b+3,w,'b')
  bar(x+1,b+1,4,'g');bar(x+1,b+2,4,'m');put(x+1,b+1,'y')
 }
}
function hazard(x,y,w,h){rect(x,y,w,h,'s');for(let j=0;j<h;j++)for(let i=0;i<w;i++)if((i+j)%8<4)put(x+i,y+j,j===0?'a':j<h-1?'g':'m')}
function light(x,y){
 rect(x-3,y-2,7,8,'k')
 bar(x-2,y-1,5,'g');rect(x-2,y,5,4,'m');rect(x-1,y,3,3,'a');bar(x-2,y+4,5,'q')
 stamp(x-5,y-10,`
.....h.....
....RhR....
..h.hah....
.hRhaya.h..
.ah.awa.ah.
.wa.aya.wa.
.hw.aga.ah.
.ma.a.a.am.
..g.a.a.g..
..maayaam..`)
}
function glass(x,y){
 for(let j=0;j<29;j++){
  let w=Math.min(7,Math.floor(0.9*j))
  for(let i=-w;i<=w;i++){
   let c=Math.abs(i)==w?'e':Math.abs(i)==w-1?'b':Math.abs(i)==w-2?'u':(i==0||j==10||j==21)?'u':(Math.abs(i)+j)%7<2?'t':(j<13?'i':'j')
   put(x+i,y+j,c)
  }
 }
 rect(x-8,y+28,17,3,'s');bar(x-7,y+28,15,'e');bar(x-7,y+30,15,'c')
}
function banner(x,y){
 rect(x-2,y,18,3,'k');bar(x-1,y+1,16,'a')
 for(let i=0;i<14;i++){
  let h=30-Math.abs(i-7)-rand(3)
  rect(x+i,y+2,1,h,'prpoprrrppoprp'[i])
  put(x+i,y+h,'o')
 }
 stamp(x+2,y+8,skull);bar(x+2,y+5,10,'m');bar(x+2,y+19,10,'g')
}
function archDoor(x,y){
 for(let i=-21;i<22;i++){
  let rise=Math.floor((Math.abs(i)/21)**1.3*11)
  let h=y-37+rise
  rect(x+i,h,1,y-h,'k')
  for(let j=1;j<=9;j++)put(x+i,h+j,'kdecbkmgqk'[j])
  if(Math.abs(i)<18)rect(x+i,h+10,1,y-h-10,i%6==0?'s':i%6==1?'d':'c')
 }
 for(let i of [-19,0,19]){
  rect(x+i-2,y-17,5,17,'k');rect(x+i-1,y-17,3,17,'m');rect(x+i-1,y-18,1,17,'g')
 }
 rect(x-17,y-18,35,5,'k');rect(x-17,y-17,35,3,'m');bar(x-17,y-17,35,'g')
 for(let i=-14;i<=14;i+=7)put(x+i,y-16,'y')
 circle(x,y-16,9,'k');circle(x,y-16,8,'a');circle(x,y-16,7,'m')
 for(let j=-6;j<=6;j++){let w=Math.floor(Math.sqrt(42-j*j));bar(x-w,y+j-16,2*w+1,'k')}
 stamp(x-4,y-20,skull)
 hazard(x-16,y-5,33,4)
 for(let i of [-25,16])pillar(x+i,y-27,y+3)
}
function nave(){
 start()
 for(let y=32;y<144;y+=16)for(let x=0;x<160;x+=16)tile(x,y)
 rect(60,42,40,102,'o');rect(64,42,32,102,'p')
 for(let i of [61,97]){
  rect(i,42,2,102,'m')
  for(let j=48;j<144;j+=8)stamp(i-1,j,'.gg.\ngoog\n.go.\n..m.')
 }
 for(let x=0;x<160;x++){
  for(let y=46;y<86;y++){
   let d=(Math.min(x,159-x)-20)-(y-46)*.52
   if(d>0&&d<12&&!(d>3&&d<6)&&y<72){
    if(screen[y][x]=='d'&&(y<64||(x+y)%2))put(x,y,y<51?'j':'e')
   }
  }
 }
 rect(0,0,160,48,'s');bar(0,47,160,'k');bar(0,45,160,'c')
 archDoor(80,48)
 for(const m of [0,1]){
  glass(m?138:21,15);banner(m?113:33,16)
  for(const x of [1,26,47])pillar(m?150-x:x,11,53)
  light(m?140:19,49);light(m?108:51,50)
  rect(m?145:0,54,15,90,'k')
  for(let i of [54,101]){
   let x=m?144:0
   rect(x,i,16,16,'b')
   pillar(x+3,i-7,i+11)
   rect(x,i+8,16,4,'k');bar(x,i+9,16,'e')
   if(i===101){rect(x,i+12,16,33,'s');pillar(x+6,i+12,i+44)}
  }
  for(let i of [64,100]){let x=m?144:13;rect(x-1,i-1,5,6,'k');rect(x,i,3,4,'R');rect(x+1,i,1,4,'y')}
  if(!m)pillar(2,60,110,12)
  light(m?139:20,124)
 }
}
function chain(x,y,y2){
 for(let j=y;j<y2;j+=7)stamp(x,j,`.m.
gkg
akm
mkg
.gg
.a.
.m.`)
 stamp(x-1,y2,'.gg..\n.amm.\n.gk.g\n.agga\n..mm.')
}
function vent(x,y){
 rect(x,y,16,16,'b')
 frame(x+1,y+1,14,14,'d')
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  let u=x+2+i*3,v=y+2+j*3
  bar(u,v,2,i%2?'c':'d')
  bar(u,v+1,2,(i+j)%5===0?'m':'s')
 }
}
function heat(){
 for(let i=-1;i<5;i++){
  let h=i*39+9
  for(let x=0;x<160;x++){
   let a=Math.round((x-79)**2*.004)
   let o=h+a
   const rr='kkksoooppprrRhhahhhRRRrrppppooqkoosskkk'
   for(let v=0;v<39;v++){
    let c=rr[v];if(x%11<2&&v<22)c=v>10?'p':'o'
    if(v<6&&x%11>6)c='o'
    put(x,v+o,c)
   }
  }
 }
 for(let x of [2,27,125,150]){
  rect(x,0,8,144,'k');rect(x+1,0,6,144,'s');rect(x+2,0,3,144,'b');rect(x<80?x+6:x+1,0,1,144,'p')
  for(let y=-5;y<144;y+=30){
   rect(x-2,y,12,7,'k');rect(x-1,y+1,10,4,'b');bar(x,y+1,7,'c');bar(x+2,y+5,6,'p')
   put(x+2,y+3,'m');put(x+5,y+3,'m')
  }
 }
 for(let i=0;i<88;i++)put(rand(160),rand(144),'Rhagg'[rand(5)])
 for(let [x,y,h] of [[16,2,31],[40,11,39],[117,9,30],[143,1,41],[18,102,129],[44,96,140],[121,98,123],[137,98,136]])chain(x,y,h)
}
function rail(x,y) {
 rect(x,y,16,4,'k');bar(x,y+1,16,'g');bar(x,y+2,16,'m');rect(x,y,3,10,'k');rect(x+1,y+1,1,8,'g')
 bar(x,y,3,'a')
}
function cross(){
 start()
 heat()
 for(let i of [46,94]){
  rect(0,i,160,11,'k');rect(0,i+3,160,5,'b');bar(0,i+4,160,'d')
  hazard(0,i+3,160,5)
  for(let x=0;x<160;x+=16)rail(x,i-4)
 }
 rect(54,0,52,144,'k')
 for(let i of [56,96]){hazard(i,0,8,144);rect(i===56?56:103,0,1,144,'m')}
 for(let j=-8;j<160;j+=16){
  vent(64,j);vent(80,j)
 }
 for(let x=0;x<160;x+=16)for(let y=56;y<=88;y+=16)if(x>=48&&x<112)tile(x,y);else vent(x,y)
 for(let i of [0,112]){
  hazard(i,99,48,4)
  for(let x=i;x<i+48;x+=16)rail(x,96)
 }
 for(let i of [50,102])for(let j of [45,96]){
  rect(i,j,8,10,'k');rect(i+1,j+1,6,8,'c');frame(i+1,j+1,6,5,'e');bar(i+2,j+2,4,'g');bar(i+2,j+3,4,'y')
 }
}
function dread(){
 rect(61,14,38,40,'k')
 for(let i of [64,88]){
  rect(i,31,9,21,'d');frame(i,34,8,17,'b')
  for(let j=0;j<3;j++)rect(i+1+j*3,36,1,14,'k')
 }
 for(let flip of [false,true]){
  const panel=`......kkkkkkkkkkkkk..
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
....kkkkkkkkkkkkkkk..`
  const fist=`...kkkkkkkkkkkkkk...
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
...kkkkkkkkkkkkkk...`
  let q=flip?93:46
  stamp(q,20,panel,{},flip)
  stamp(q-1,40,fist,{},flip)
  rect(q+5,37,4,4,'s');bar(q+5,37,4,'g');rect(q+6,38,2,3,'r');rect(q+6,41,2,5,'a')
 }
 rect(67,15,26,34,'k');frame(68,16,24,31,'e');frame(69,17,22,29,'b')
 rect(70,18,20,26,'d');rect(72,19,16,25,'s');frame(73,20,14,16,'g')
 for(let x=73;x<=87;x+=2)rect(x,37,1,7,'e')
 stamp(76,24,skull,{a:'a',g:'g',m:'m'});bar(77,28,2,'t');bar(81,28,2,'t')
 for(let x of [70,87])rect(x,19,2,24,'e')
 bar(70,17,20,'f');bar(70,45,20,'e')
 for(let i=-1;i<=1;i++)bar(79-3*i,47,2,'j')
}
function bolt(pts){
 for(let i=1;i<pts.length;i++){let [x,y]=pts[i-1],[x2,y2]=pts[i];line(x-1,y,x2-1,y2,'i');line(x+1,y,x2+1,y2,'j');line(x,y,x2,y2,'t')}
}
function signal(){
 start('s')
 for(let x=0;x<=144;x+=16)for(let y=48;y<144;y+=16)tile(x,y)
 for(let y=53;y<144;y++){
  let edge=4
  if(y<=111)bar(28+edge,y,104-edge*2,'c')
  for(let i=0;i<2;i++){
   let n=i?134-edge:26+edge
   if(y<110){
    bar(n-1,y,4,'k');bar(n,y,2,'m');put(n,y,'a')
    if(y%4==0){bar(i?n+4:0,y,28,'b');bar(i?n+4:0,y+1,28,'e')}
   }
  }
 }
 for(let y=110;y<144;y+=4){bar(56,y,48,'c');bar(56,y+1,48,'e');bar(56,y+2,48,'d')}
 for(let x=32;x<128;x+=16)for(let y=48;y<=96;y+=16){
  if(x>=48&&x<112||y===64||y===80)tile(x,y)
 }
 for(let x=49;x<112;x++)for(let y=44;y<92;y++){
  let r=Math.hypot((x-80)*.8,(y-64)*1.1)
  if(r>25)continue
  if(r>21&&(x+y)%2)continue
  let c=screen[y][x]
  put(x,y,c=='c'?'u':r<16&&c!='e'?'j':'i')
 }
 for(let i of [14,21,24])circle(80,64,i,i==21?'t':'j',.67)
 for(let i=0;i<10;i++)pillar(i*16+2,16,48,12)
 for(let i of [8,136])glass(i+8,15)
 for(let x of [2,34,114,146]){pillar(x,35,56);light(x+5,50)}
 for(let x of [32,112]){pillar(x,105,124,13);light(x+6,106)}
 for(let x of [48,104])pillar(x,112,145,8)
 dread()
 bolt([[64,31],[60,40],[66,45],[61,55],[70,61],[75,66]])
 bolt([[91,37],[102,42],[97,46],[104,54],[93,56],[91,63],[83,67]])
 bolt([[80,43],[84,48],[79,49],[81,56],[80,64]])
 bolt([[65,47],[55,45],[53,52],[48,54]])
 bolt([[99,45],[108,38],[109,32]])
}

// Exit chevrons are drawn into the map. One convention on all four edges.
function exitMark(dir) {
 const [x,y,fx,fy]={
  n:[79,43,0,-1], s:[79,122,0,1], w:[6,79,-1,0], e:[153,79,1,0]
 }[dir]
 const stroke=(v,h,c)=> {
  for(let d=-6;d<=6;d++) {
   const k=v-Math.abs(d)
   for(let j=0;j<h;j++)put(x+fx*(k-j)+fy*d,y+fy*(k-j)+fx*d,c)
  }
 }
 stroke(4,6,'k');stroke(3,3,'g');stroke(3,2,'y')
}
function deck(){
 start()
 for(let y=32;y<144;y+=16)for(let x=0;x<160;x+=16)tile(x,y)
 rect(0,0,160,42,'s')
}
function hull(){
 deck()
}
function choir(){
 deck()
}
function cache(){
 deck()
}
function lift(){
 deck()
}

// One independent set of 2bpp tiles per room. No flips, no deduplication
// assumptions in the renderer. BG palette 7 and tiles 182+ remain available.
const path=require('node:path')
const engine=path.resolve(__dirname,'../plugins/deck/engine')
const palettes=['kcde','kpmg','kgay','kujt','kpRh','kNzJ','kbdg']
const table=palettes.map(p=>Object.fromEntries(Object.keys(color).map(key=>{
 const src=color[key]
 const fits=Array.from(p,(tag,index)=>{
   const dst=color[tag]
   const cost=(src[0]-dst[0])**2+1.3*(src[1]-dst[1])**2+(src[2]-dst[2])**2
   return {tag,index,cost}
 })
 return [key,fits.sort((a,b)=>a.cost-b.cost)[0]]
})))
function convert(keys) {
 let best={cost:Infinity}
 table.forEach((entries,index)=>{
   const cost=keys.reduce((sum,key)=>sum+entries[key].cost,0)+(index===5&&!keys.some(key=>'NzJ'.includes(key))?1000000:0)
   if(cost<best.cost) best={index,cost,px:keys.map(key=>entries[key])}
 })
 return best
}
function planes(px){
 const buffer=Buffer.alloc(16)
 px.forEach(({index},i)=>{
  const ofs=i>>3, shift=7-(i&7)
  buffer[ofs*2]|=(index&1)<<shift
  buffer[ofs*2+1]|=(index>>1)<<shift
 })
 return buffer
}
function cbytes(bytes,width) {
 const rows=[]
 for(let i=0;i<bytes.length;i+=width){
   rows.push('    '+bytes.slice(i,i+width).join(','))
 }
 return rows.join(',\n')
}
const compile=(draw,exits,id)=>{
 draw()
 for(const dir of exits)exitMark(dir)
 rect(0,0,160,16,'k')
 rect(0,128,160,16,'k')
 const tiles=[], ids=new Map(), map=[], attrs=[]
 for(let y=0;y<144;y+=8)for(let x=0;x<160;x+=8){
   const keys=screen.slice(y,y+8).flatMap(row=>row.slice(x,x+8))
   const {index,px}=convert(keys)
   const data=planes(px), key=data.toString('hex')
   if(!ids.has(key)){
     ids.set(key,tiles.length/16)
     tiles.push(...data)
   }
   map.push(ids.get(key))
   attrs.push(index)
   px.forEach(({tag},i)=>put(x+(i&7),y+(i>>3),tag))
 }
 const name=draw.name
 console.log(id,name,ids.size,'tiles')
 if(ids.size>182)throw new Error('Tile limit exceeded for '+name)
 const rgb=palettes.map(p=>'    '+[...p].map(c=>{
  const [r,g,b]=Array.from(color[c],v=>v>>3)
  return 'RGB('+[r,g,b].join(',')+')'
 }).join(',')).join(',\n')
 const code=`// ${name} generated by art/rooms.cjs
#pragma bank 255
#include <gb/gb.h>
#include <gb/cgb.h>
#include "dw_rooms.h"

static const palette_color_t colors[] = {
${rgb}
};
static const uint8_t tiles[] = {
${cbytes(tiles,16)}
};
static const uint8_t map[] = {
${cbytes(map,20)}
};
static const uint8_t attrs[] = {
${cbytes(attrs,20)}
};

void dw_room_${id}(void) BANKED {
    VBK_REG = 0;
    set_bkg_data(0, ${ids.size}, tiles);
    set_bkg_tiles(0, 0, 20, 18, map);
    VBK_REG = 1;
    set_bkg_tiles(0, 0, 20, 18, attrs);
    VBK_REG = 0;
    set_bkg_palette(0, 7, colors);
}
`
 fs.writeFileSync(path.join(engine,'src','dw_rooms'+id+'.c'),code)
 png(screen,path.join(__dirname,'rooms',name))
}
const layout=[
 [hull,'e'],[choir,'wn'],[nave,'sen'],[cross,'wns'],[cache,'n'],[lift,'sw'],[signal,'']
]
layout.forEach(([draw,exits],id)=>compile(draw,exits,id))
fs.writeFileSync(path.join(engine,'include/dw_rooms.h'),`// Generated by art/rooms.cjs
#ifndef DW_ROOMS_H
#define DW_ROOMS_H
#include <gb/gb.h>
${layout.map(([draw],id)=>'void dw_room_'+id+'(void) BANKED;  // '+draw.name).join('\n')}
#endif
`)
