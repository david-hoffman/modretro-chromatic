// Mochi Tide | Native 160 x 144 pixel title illustration
// Run with node title.cjs to build full-color and 2bpp-source PNGs and palette map.
const {deflateSync,crc32}=require('node:zlib'), fs=require('node:fs')
const W=160,H=144
const color={w:'fffcf4',d:'392958',s:'84e8fa',l:'c0f8ff',b:'338aca',a:'31c7dc',p:'ff719d',f:'ffbdc8',g:'ffcf46'}
const palettes=['wlsd','wspd','wlab','wgsd','wfpd','wgpd','wsbd']
const canvas=()=>Array.from({length:H},()=>Array(W).fill(null))
const art=canvas()
let img=art
const dot=(x,y,c)=>{ if(x>=0&&x<W&&y>=0&&y<H)img[y][x]=c }
const rect=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,c)}
const oval=(x,y,rx,ry,c)=>{for(let j=-ry;j<=ry;j++){let dx=Math.round(rx*Math.sqrt(1-(j/(ry+.3))**2));rect(x-dx,y+j,2*dx+1,1,c)}}
const stamp=(x,y,data,k=1,flip=false)=>data.split('/').forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.')rect(x+k*(flip?row.length-1-i:i),y+k*j,k,k,c)}))
const layer=fn=>{let old=img;img=canvas();fn();let layer=img;img=old;return layer}
const paint=(layer,c=null,dy=0,r=0,dx=0)=>layer.forEach((row,y)=>row.forEach((px,x)=>{if(px){let col=typeof c==='function'?c(x,y,px):c||px;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+.01)dot(x+i+dx,y+j+dy,col)}}))
const star=(x,y,c='w',s=1)=>stamp(x-2*s,y-3*s,'..X../..X../.XXX./XXXXX/.XXX./..X../..X..'.replaceAll('X',c),s)
const glint=(x,y,c='w')=>stamp(x-1,y-1,'.X./XXX/.X.'.replaceAll('X',c))
function clouds(x,y){
 const tuft=layer(()=>{for(let [i,j,r] of [[-24,-1,6],[-12,-2,10],[1,-6,12],[14,1,8],[21,4,6]])oval(x+i,y+j,r,r,'w');rect(x-30,y+2,60,7,'w')})
 paint(tuft,'l',2);paint(tuft)
 for(let [i,j,r] of [[-20,4,10],[-5,5,8],[6,6,4],[17,5,6]])oval(x+i,y+j,r,Math.ceil(r*.45),'l')
}
rect(0,0,W,H,'s')
clouds(-9,31);clouds(164,27)
clouds(9,72);clouds(151,77)
rect(0,80,W,13,'l')
for(let [x,y] of [[31,82],[16,87],[120,83],[150,86],[56,89]])oval(x,y,10,4,'w')
rect(0,90,W,54,'a'); rect(0,91,W,1,'w')
for(let y=94;y<145;y+=10){
 for(let x=-(y%30);x<185;x+=24){
  oval(x,y,12,3,'l');oval(x,y+2,12,3,'a')
  rect(x-3,y-2,7,1,'w');rect(x+5,y+1,3,1,'l')
  rect(x-8,y+5,8,1,'b')
 }
}
for(let [x,y,r] of [[5,105,3],[30,124,3],[124,104,2],[145,114,4],[20,136,2],[119,138,2]]){
 oval(x,y,r,r,'w');oval(x,y,r-1,r-1,'a');dot(x-1,y-1,'w')
}
for(let [x,y] of [[10,8],[141,10],[23,46],[125,46],[35,59],[127,65],[47,110],[13,119],[133,134],[109,118]])star(x,y)
for(let [x,y] of [[21,13],[131,7],[17,40],[123,54],[42,57],[118,29],[147,46],[8,49],[31,34],[38,8],[103,6],[52,48],[27,65],[12,112],[10,131],[152,124],[133,113]])glint(x,y)
function jewel(x,y){
 const starlet=layer(()=>star(x,y,'g',2));paint(starlet,'w',0,2);paint(starlet,'d',0,1);paint(starlet);dot(x-1,y-1,'w');dot(x-1,y,'w')
}
jewel(25,27);jewel(135,32)
// Baby harp seal, surfacing just above the surf.
const sealHead=layer(()=>{
 const widths=[9,13,16,18,20,22,23,24,25,26,27,28,29,30,30,31,31,32,32,32,33,33,33,34,34,35,35,36,36,36,36,36,36,36,35,35,34,33,32,31,30,29,28,28,27,27,27,27,27,28,28,28,29,29,29]
 widths.forEach((w,i)=>rect(80-w,53+i,2*w+1,1,'w'))
})
paint(sealHead,'d',0,2);paint(sealHead,'l');paint(sealHead,(x,y)=>x>111&&y<93||x>104&&y>90||y>95&&x<58||y>92&&y<98&&Math.abs(x-80)>20?'l':'w')
for(let i of [-1,1]){
 let eye=80+i*15
 oval(eye,79,4,5,'d');oval(eye-1,77,1,1,'w');dot(eye+1,81,'w');dot(eye+2,81,'w')
 oval(80+i*20,87,6,3,'f')
 for(let j of [-2,1])rect(80+i*20+j,86,1,3,'p')
 for(let [x,y,w] of [[28,82,4],[32,81,6],[29,86,11],[29,89,4],[33,90,5]]){
  rect(80+i*x-(i<0?w-1:0),y,w,1,'d')
 }
 dot(80+i*7,84,'d');dot(80+i*9,83,'d');dot(80+i*9,86,'d')
}
stamp(74,80,'....ddddd..../....dwddd..../.....ddd...../......d....../d.....d.....d/dd...ddd...dd/.dd.ddddd.dd./..ddddddddd../...dddpddd.../...ddpppdd.../....dpppd..../.....ddd.....')
// Sakura tucked behind the right brow
const flower=layer(()=>{for(let [x,y] of [[101,54],[108,56],[109,63],[102,66],[96,61]])oval(x,y,5,5,'p')})
paint(flower,'d',0,2);paint(flower,'p');stamp(98,55,'........d./.......d../........../........../........../........../.........d/........../........../..........')
for(let [x,y] of [[100,53],[108,54],[109,61],[101,64],[95,59]])rect(x-1,y,3,1,'w')
oval(103,60,3,3,'d');oval(103,60,2,2,'g');dot(102,59,'w')
for(let side of [-1,1]){
 const fin=layer(()=>{
  ;[[19,104,7],[20,102,10],[22,99,13],[24,97,14],[26,96,15],[28,95,16],[30,95,16],[32,96,15],[34,97,14],[36,99,11],[38,102,8],[40,105,4]].forEach(([x,y,h])=>rect(80+side*x-(side===1?0:1),y,2,h,'w'))
 })
 paint(fin,'d',0,2);paint(fin,'l');paint(fin,(x,y)=>y>106?'l':'w')
 stamp(side<0?46:108,102,'....dd./...dd../..dd.../.dd....',1,side<0)
}
const surf=layer(()=>{
 rect(42,108,77,5,'w')
 for(let [x,y,r] of [[36,107,6],[45,110,6],[55,111,5],[62,111,6],[71,110,5],[80,110,4],[90,108,5],[100,111,6],[110,111,5],[117,109,5],[123,107,5]])oval(x,y,r,Math.ceil(r*.7),'w')
})
paint(surf,'b',3);paint(surf,'l',2);paint(surf)
for(let [x,y,w] of [[41,110,5],[57,112,7],[71,109,3],[78,112,8],[92,111,4],[110,110,8]])rect(x,y,w,1,'l')
for(let [x,y] of [[38,99],[30,104],[122,98],[129,103]])oval(x,y,2,2,'w')
// Jumping goldfish
function fish(x,y,flip){
 const shape=layer(()=>stamp(x,y,'...........ggggg../.........gggggggg./.....gg.ggwwgggggg/.....ggggwggggddgg/.....gggggggggddgg/......gggggggggggg/......gggdggggggg./......ggggdggggg../ggg...gggggggg..../.ggggggggggggg..../..ggggggg..ggg..../...gggg.........../....gggg........../....gggg........../.....ggg........../......gg..........',1,flip))
 paint(shape,'w',0,2);paint(shape,'d',0,1);paint(shape)
}
fish(12,74,false);fish(130,73,true)
for(let [x,y] of [[31,71],[128,70],[18,66],[144,65]])glint(x,y,'s')
// Chunky hand-lettered logotype
const glyphs={
 M:['1100011','1110111','1111111','1111111','1101011','1100011','1100011','1100011'],
 O:['0111110','1111111','1100011','1100011','1100011','1100011','1111111','0111110'],
 C:['0111110','1111111','1100011','1100000','1100000','1100011','1111111','0111110'],
 H:['1100011','1100011','1100011','1111111','1111111','1100011','1100011','1100011'],
 I:['11111','11111','01110','01110','01110','01110','11111','11111'],
 T:['1111111','1111111','0011100','0011100','0011100','0011100','0011100','0011100'],
 D:['1111100','1111110','1100011','1100011','1100011','1100011','1111110','1111100'],
 E:['111111','111111','110000','111110','111110','110000','111111','111111']
}
function logo(word,x,y,col,offsets){
 let shines=[]
 let base=layer(()=>{
  for(let [n,c] of [...word].entries()){
   let g=glyphs[c];let dy=y+offsets[n]
   g.forEach((row,j)=>[...row].forEach((on,i)=>{if(on==='1')rect(x+2*i,dy+2*j,2,2,col)}))
   shines.push([x+1+2*g[0].indexOf('1'),dy+1])
   x+=2*g[0].length+5
  }
 })
 paint(base,'w',2,4);paint(base,'w',0,4);paint(base,'d',2,2);paint(base,'d',0,2);paint(base,col)
 for(let [x,y] of shines){rect(x,y,3,1,'w');dot(x-1,y+1,'w')}
}
logo('MOCHI',37,5,'p',[4,1,0,1,3])
logo('TIDE',47,27,'g',[1,0,0,1])
// Seat the start prompt in a candy button.
const button=layer(()=>{rect(37,121,87,16,'w');oval(37,129,7,7,'w');oval(123,129,7,7,'w')})
paint(button,'d',2,2);paint(button,'d',0,2);paint(button,'p',1,1);paint(button)
const small={
 P:'dddd./d...d/d...d/dddd./d..../d..../d....',
 R:'dddd./d...d/d...d/dddd./d.d../d..d./d...d',
 E:'ddddd/d..../d..../dddd./d..../d..../ddddd',
 S:'.dddd/d..../d..../.ddd./....d/....d/dddd.',
 T:'ddddd/..d../..d../..d../..d../..d../..d..',
 A:'.ddd./d...d/d...d/ddddd/d...d/d...d/d...d'
}
let xpos=45
for(let c of 'PRESS START'){if(c===' '){xpos+=3;continue}stamp(xpos,125,small[c]);xpos+=7}
for(let x of [37,123])stamp(x-3,126,'.pp.pp./ppppppp/ppppppp/.ppppp./..ppp../...p...')
// Select one of seven palettes per hardware tile.
const manual=['e0f8cf','86c06c','306850','071821']
const rgb=k=>[...Buffer.from(color[k],'hex')]
const dist=(a,b)=>rgb(a).reduce((v,q,i)=>v+(q-rgb(b)[i])**2,0)*(a==='d'?100:1)
const lookup=palettes.map(p=>Object.fromEntries(Object.keys(color).map(c=>[c,[...p].sort((a,b)=>dist(a,c)-dist(b,c))[0]])))
const out=canvas(),mono=canvas(),map=[]
for(let ty=0;ty<H;ty+=8){
 let row=[]
 for(let tx=0;tx<W;tx+=8){
  let pixels=art.slice(ty,ty+8).flatMap(line=>line.slice(tx,tx+8))
  let scores=lookup.map(m=>pixels.reduce((v,c)=>v+dist(c,m[c]),0))
  let best=scores.indexOf(Math.min(...scores));row.push(best)
  pixels.forEach((c,i)=>{
   let x=tx+i%8,y=ty+(i>>3),k=lookup[best][c]
   out[y][x]=color[k];mono[y][x]=manual[palettes[best].indexOf(k)]
  })
 }
 map.push(row)
}
function be(n){let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function png(filename,src,s=1){
 const chunk=(tag,data)=>{let buf=Buffer.concat([Buffer.from(tag),data]);return Buffer.concat([be(data.length),buf,be(crc32(buf))])}
 const raw=Buffer.from(src.map(line=>('00'+line.map(hex=>hex.repeat(s)).join('')).repeat(s)).join(''),'hex')
 fs.writeFileSync(__dirname+'/'+filename+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([be(W*s),be(H*s),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]))
}
png('title',out);png('manual',mono);if(process.argv.includes('--review'))png('review',out,4)
fs.writeFileSync(__dirname+'/palette.json',JSON.stringify({palettes:palettes.map(p=>[...p].map(k=>color[k])),map},null,1)+'\n')
