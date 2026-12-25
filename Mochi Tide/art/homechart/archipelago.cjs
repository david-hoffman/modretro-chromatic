// Mochi Tide | Native 160 x 144 pixel archipelago illustration
// Run with node archipelago.cjs to build full-color and 2bpp-source PNGs and palette map.
const {deflateSync,crc32}=require('node:zlib'), fs=require('node:fs')
const W=160,H=144
const color={w:'fffcf4',d:'352952',s:'9af8fe',a:'35cedf',b:'3287c1',p:'ffafcd',r:'f04d77',g:'ffd05a',l:'8de574',m:'63cf5d',u:'ad73ec'}
const palettes=['wsab','wabd','wprd','wgrd','ward','wlad','wsub']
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
// Sunlight on the Sound
rect(0,0,W,H,'a')
for(let j=0;j<18;j++){
 for(let i=0;i<6;i++){
   let x=28*i+(j*19)%27-9,y=8*j+(3*i+j)%5
   if((i*3+j)%4===0)stamp(x,y,'s...s...s/.sss.sss.')
   else if((i+j)%3===0)stamp(x,y,'.....ss/..sss..')
   else rect(x,y,3,1,'s')
 }
}
for(let [x,y] of [[7,22],[72,11],[146,62],[62,85],[10,87],[100,133],[154,112],[88,47],[54,68],[107,75],[136,5],[83,108],[6,133]])star(x,y)
for(let [x,y] of [[83,6],[11,56],[24,74],[48,80],[61,25],[106,48],[149,83],[31,5],[76,126],[15,115],[39,134],[93,94],[120,69]])glint(x,y)
// Pearl buoys meet at the open crossing
for(let [sx,sy] of [[-1,-1],[-1,1],[1,-1],[1,1]]){
 for(let [dx,dy] of [[12,8],[19,12],[26,16],[33,21]]){
  let x=80+dx*sx,y=72+dy*sy
  stamp(x-2,y-2,'.bbb./bwwwb/bwswb/bwwwb/.bbb.')
 }
}
function island(cx,cy){
 const edge=layer(()=>{
   let widths=[14,17,19,21,22,23,24,25,25,25,26,26,26,26,25,24,23,22,21,19,16,13,9]
   widths.forEach((r,i)=>rect(cx-r,cy-11+i,r*2+1,1,'w'))
 })
 paint(edge,'s',6,3);paint(edge,'w',6,2);paint(edge,'b',5,1);paint(edge,'s',4,1)
 for(let [i,y,k] of [[-25,2,2],[-21,7,3],[-15,10,1],[-11,11,2],[-6,12,2],[2,12,3],[9,11,1],[16,9,2],[20,7,2],[23,5,1]]){
   rect(cx+i,cy+y,k,3,'b');rect(cx+i+1,cy+y,1,3,'a')
 }
 paint(edge,'b',0,1);paint(edge,'s');paint(edge,(x,y)=>y-cy>9||Math.abs(x-cx)>24?'s':'w')
 for(let i of [-1,1]){
  stamp(cx+(i===-1?-26:15),cy+10,'...ss.../swwwwss./.ss...ww',1,i===1)
  stamp(cx+(i===-1?-31:28),cy+4,'..w/sws/.s.',1,i===1)
 }
}
island(32,36);island(128,36);island(32,116);island(128,116)
// Peachbell Pier
function cherry(x,y,k){
 const canopy=layer(()=>{
   for(let [i,j,r] of [[-9,-8,6],[-8,-14,5],[0,-17,7],[8,-14,6],[12,-8,5],[5,-6,6],[-2,-6,5]])oval(x+i,y+j,r,r,'r')
 })
 const trunk=layer(()=>stamp(x-7,y-7,'dddd.......ddd./.dddd....dddd../..dddd..dddd.../...ddddddd...../....ddddd....../.....dddd....../.....dddd....../....dddddd...../..dddddddddd.../dddd...dd..ddd.'))
 paint(trunk)
 paint(canopy,'d',0,1);paint(canopy)
 for(let [i,j,r] of [[-10,-10,4],[-8,-14,5],[0,-17,6],[8,-14,5],[12,-9,4],[4,-8,5],[-2,-10,6]])oval(x+i,y+j,r,r,'p')
 for(let [i,j] of [[-3,-18],[8,-14],[-10,-11],[1,-9]])stamp(x+i-2,y+j-2,'..w../.www./wwrww/.www./..w..')
 for(let [i,j] of [[-6,-11],[4,-14],[12,-10],[-3,-6],[7,-8],[-9,-16],[2,-20]])rect(x+i,y+j,2,1,'w')
}
rect(25,31,5,6,'d');rect(24,37,3,1,'d');rect(29,36,3,1,'d');cherry(27,31)
for(let [x,y] of [[14,37],[18,39],[32,38],[47,31],[39,35],[45,33],[22,43]])stamp(x,y,'pp./.rr')
for(let y=38;y<=50;y+=4){rect(34,y,13,5,'d');rect(35,y+1,11,3,'g');rect(35,y+1,10,1,'w')}
for(let x of [32,45])for(let y of [37,48])stamp(x,y,'.dd./dwwd/dddd/dggd/dggd/dddd')
for(let x of [47])stamp(x,31,'.rr../rwwr./.rrr./..d.d/..dd./..d..')
// Lantern Lagoon
const torii=layer(()=>{
 for(let i of [-1,1]){
  let x=128+12*i
  rect(x-2,15,5,25,'r');rect(x-1,16,1,20,'w')
  rect(x-3,35,7,5,'d');rect(x-3,36,7,1,'r')
 }
 rect(110,22,37,3,'r');rect(109,12,39,5,'r');rect(107,11,4,4,'r');rect(146,11,4,4,'r')
 rect(107,10,43,2,'d');rect(106,9,4,2,'d');rect(147,9,4,2,'d')
 rect(108,12,41,1,'w');rect(114,16,28,6,'w');rect(114,16,5,6,'r');rect(138,16,5,6,'r');rect(126,15,5,10,'d');rect(127,17,3,5,'g')
})
paint(torii,'d',0,1);paint(torii);rect(110,21,37,1,'d');rect(115,16,1,5,'w');rect(139,16,1,5,'w')
for(let x of [108,148])stamp(x-3,24,'...d.../..ddd../.ddddd./drrrrrd/drwggrd/drwggrd/drgggrd/drrrrrd/.ddddd./..ddd../...r.../...r...')
for(let [y,w] of [[37,9],[40,13],[43,17]]){rect(128-(w>>1),y,w,2,'d');rect(128-(w>>1),y,w-2,1,'g')}
for(let [x,y] of [[113,42],[142,42]])glint(x,y,'b')
// Aurora Crystals
function crystal(x,y,h,w){
 let shard=layer(()=>{
  for(let j=0;j<h;j++){
   let r=Math.min(w,Math.round(j*.7))
   rect(x-r,y-h+j,2*r+1,1,'b');rect(x-r,y-h+j,r+1,1,'s');rect(x-r+1,y-h+j,1,1,'w')
   if(j>=h-4)rect(x-r,y-h+j,r+1,1,'u')
  }
 })
 paint(shard,'b',0,1);paint(shard)
}
crystal(18,116,20,5);crystal(28,112,27,6);crystal(40,112,22,6);crystal(47,118,17,4)
for(let [x,y] of [[16,97],[31,90],[42,96],[46,108]])star(x,y,'w')
const cave=layer(()=>{oval(32,118,12,12,'b');rect(20,118,25,6,'b')})
paint(cave,'w',0,2);paint(cave)
oval(32,119,8,9,'d');rect(24,119,17,5,'d')
for(let [x,y] of [[22,111],[27,107],[31,106],[35,107],[39,109]])stamp(x,y,'www/.sw/.s./.s.')
star(33,116,'s');dot(29,119,'w');dot(37,113,'w');crystal(13,119,9,2);crystal(49,120,7,2)
for(let x of [17,42])glint(x,123,'u')
// Tropical strand
oval(128,114,22,7,'g')
for(let j=0;j<21;j++){let x=116+Math.floor(j*j/62);rect(x,96+j,5,1,'d');if(j%4)rect(x+1,96+j,2,1,'g')}
const leaves=layer(()=>{
 for(let side of [-1,1]){
  for(let j=0;j<14;j++){
   let h=Math.floor(j*j/16)-j+1
   rect(117+j*side,94+h,1,5,'m');rect(117+j*side,94+h,1,2,'l')
   if(j<10){rect(117+j*side,96+Math.floor(j*j/14),1,4,'m');rect(117+j*side,96+Math.floor(j*j/14),1,2,'l')}
  }
 }
 stamp(113,85,'mlm.....ll/.mlm...lm./.mlmm.llm./..mlmllm../...mllm.../....mm....')
})
paint(leaves,'d',0,1);paint(leaves);stamp(111,92,'.dd...d....d./...dd.d..dd../.....dddd....')
rect(117,99,4,5,'d');rect(118,101,2,2,'w');for(let x of [115,119]){oval(x,98,2,2,'d');dot(x,97,'g')}
rect(138,104,2,15,'d')
const parasol=layer(()=>{
 for(let i=0;i<10;i++){
   let r=Math.round(12*Math.sqrt(1-((9-i)/9)**2))
   rect(139-r,99+i,2*r+1,1,'r');rect(139-(r>>1),99+i,r,1,'w');rect(139-(r>>2),99+i,(r>>1)+1,1,'r')
 }
 for(let j=-2;j<=2;j++)oval(139+j*5,108,2,2,j%2?'w':'r')
})
paint(parasol,'d',0,1);paint(parasol)
stamp(126,116,'..rrwwrrwwrrwwrr./.rrwwrrwwrrwwrr../rrwwrrwwrrwwrr...')
for(let x of [111,116,142])stamp(x,113,'..w./.www/..w.')
// Heart cottage on a little floe. Keep the four outer islands unchanged.
rect(69,4,16,10,'a')
stamp(86,1,'.ww..ww./wwwwwww./.www..../..w.....')
const floe=layer(()=>{
  const widths=[10,13,15,16,17,17,18,18,18,17,17,16,14,12,9]
  widths.forEach((r,i)=>rect(80-r,24+i,r*2,1,'w'))
})
paint(floe,'w',5,1); paint(floe,'b',4,1); paint(floe,'s',4)
for(let [x,y] of [[64,34],[68,37],[73,38],[83,39],[90,37],[95,35]]){
  rect(x,y,2,3,'b');rect(x+2,y,1,3,'a')
}
paint(floe,'b',0,1);paint(floe)
stamp(60,35,'..s./.sww/sww./.ss.')
stamp(96,35,'.s../wws./.wws/.ss.')
// Cream seal facade and rose scalloped awning
rect(68,20,24,13,'d')
rect(69,21,22,11,'w')
rect(69,31,22,1,'p')
rect(86,8,5,11,'d');rect(87,9,3,10,'r')
stamp(85,7,'ddddddd/dwwwwwd/drrrrrd/ddddddd')
const roof=layer(()=>{
  for(let j=0;j<13;j++){
    const half=Math.min(15,4+j)
    rect(80-half,9+j,2*half,1,'r')
    rect(81-half,9+j,2*half-2,1,'p')
  }
  for(let i=0;i<6;i++)oval(67+5*i,21,2,1,'r')
})
paint(roof,'d',0,1);paint(roof)
for(let i=0;i<6;i++)rect(66+5*i,20,3,1,'w')
stamp(73,6,'..dddd..dddd../.dwwwwddwwwwd./dwrrrrwwrrrrwd/dwrwrrrrrrrrwd/dwrwrrrrrrrrwd/dwrrrrrrrrrrwd/.dwrrrrrrrrwd./..dwrrrrrrwd.../...dwrrrrwd..../....dwrrwd...../.....dwwd....../......dd.......')
stamp(71,24,'ddd..........ddd/dwd..........dwd/ddd....dd....ddd/.d....dddd....d./......d..d....../.....d.dd.d.....')
rect(70,28,3,1,'p');rect(87,28,3,1,'p')
stamp(76,30,'..dddd../.dwwwwd./dwrrrrwd/drrrwrrd/drrrrrrd/dddddddd')
// Select one of seven palettes per hardware tile.
const manual=['e0f8cf','86c06c','306850','071821']
const rgb=k=>[...Buffer.from(color[k],'hex')]
const dist=(a,b)=>rgb(a).reduce((v,q,i)=>v+(q-rgb(b)[i])**2,0)*(a==='d'?100:a==='a'?5:1)
const lookup=palettes.map(p=>Object.fromEntries(Object.keys(color).map(c=>[c,[...p].sort((a,b)=>dist(a,c)-dist(b,c))[0]])))
const out=canvas(),mono=canvas(),map=[]
for(let ty=0;ty<H;ty+=8){
 let row=[]
 for(let tx=0;tx<W;tx+=8){
  let pixels=art.slice(ty,ty+8).flatMap(line=>line.slice(tx,tx+8))
  let scores=lookup.map(m=>pixels.reduce((v,c)=>v+dist(c,m[c]),0))
  let best=scores.indexOf(Math.min(...scores))
  if(ty===48&&(tx===32||tx===40))best=3
  if(ty===120&&tx>=104&&tx<152)best=0
  row.push(best)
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
png('manual',mono);png('review',out,4)
fs.writeFileSync(__dirname+'/palette.json',JSON.stringify({palettes:palettes.map(p=>[...p].map(k=>color[k])),map},null,1)+'\n')
