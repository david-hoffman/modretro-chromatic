// Mochi Tide | Native 160 x 144 pixel playhouse illustration
// Run with node playhouse.cjs to build full-color and 2bpp-source PNGs and palette map.
const {deflateSync,crc32}=require('node:zlib'), fs=require('node:fs')
const W=160,H=144
const color={w:'fffcf2',d:'4a3359',y:'ffdb59',o:'ef9753',m:'88f0da',b:'3cbbbd',h:'ffb4ce',p:'fa649b',l:'d6baff',t:'9775d4',s:'ffe0b5',f:'ffc389'}
const palettes=['wyod','wmbd','whpd','wltd','wsfo','wshp','wypd']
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
function panel(x,y,w,h,col,edge='d'){
 rect(x+1,y,w-2,h,edge);rect(x,y+1,w,h-2,edge)
 rect(x+1,y+1,w-2,h-2,col)
}
function heart(x,y,c){
 stamp(x-3,y-2,'.XX.XX./XXXXXXX/XXXXXXX/.XXXXX./..XXX../...X...'.replaceAll('X',c))
}
// Four wallpaper swatches, wainscot and a scalloped border
for(let i=0;i<4;i++){
 const x=i*40,light='ymhl'[i],mid='obpt'[i]
 rect(x,0,40,56,'w')
 for(let yy=0;yy<56;yy+=8)for(let xx=x;xx<x+40;xx+=8){
  if(i===1)rect(xx,yy,7,7,light)
  else if(i===3)rect(xx,yy,8,8,light)
  else if(i===0){rect(xx,yy,2,8,light);rect(xx,yy,8,2,light)}
  else {rect(xx,yy,4,8,light);rect(xx+1,yy+3,2,2,'w')}
 }
 rect(x,51,40,1,mid);rect(x,52,40,2,light);rect(x,54,40,2,mid)
 for(let j=0;j<5;j++){
  const cx=x+8*j+3
  oval(cx,2,4,4,mid);oval(cx,1,4,4,light);rect(cx-4,0,9,3,mid)
  rect(cx-1,2,2,1,'w')
 }
}
// Birch floorboards
for(let row=0;row<11;row++){
 const y=56+8*row
 rect(0,y,160,8,row%3===0?'f':'s');rect(0,y,160,1,'f')
 for(let x=(row%3)*16-48;x<160;x+=48){
  rect(x,y,1,8,'f');rect(x+1,y+1,13,1,'w');rect(x+1,y+1,1,6,'w')
  rect(x+21,y+5,6,1,row%3===0?'s':'f')
  rect(x+29,y+5,2,1,row%3===0?'s':'f')
  dot(x+3,y+4,'o')
 }
}
// Fridge with its door standing open to the right
panel(3,10,25,43,'y')
rect(5,11,19,1,'w')
panel(6,14,19,31,'w')
for(let y of [23,33,43]){rect(7,y,17,1,'o');rect(7,y+1,17,1,'d')}
panel(27,12,11,38,'y')
rect(29,14,7,31,'w')
for(let y of [24,36,44]){rect(29,y,7,1,'d');rect(29,y-1,7,1,'o')}
rect(14,47,5,2,'d')
rect(6,53,4,2,'d');rect(21,53,4,2,'d')
// Milk, cherries, wrapped fish, pudding and jam
stamp(8,15,'.ddd./.dpd./dwwwd/dwwwd/dpppd/dpwpd/dpppd/ddddd')
stamp(15,16,'.....d../....dd../...d.d../.ppp.pp./pwp.ppwp/ppp.pppp/.p...pp.')
stamp(8,26,'.......ddddd..../dd...ddyyyyyd.../dyd.dyywwyydyd../dyydayyyyyyyyyd./dyd.dyyyyyyyyd../dd...ddyyyyyd.../.......ddddd....'.replace('a','d'))
stamp(8,35,'..ddd../..dpd../.dwwwd./dpppppd/dpwwppd/dpppppd/ddddddd')
stamp(16,35,'..ooo../.yyyyy./.ywwyy./.yyyyy./ooyyyoo/.ooooo./..ddd..')
for(let y of [16,28,38])stamp(30,y,'.ddd./.dyd./dyyyd/dywyd/dyyyd/ddddd')
star(32,9,'w')
// Bath, chrome taps, floating foam and bubbles
panel(48,10,22,17,'m','b')
rect(50,12,18,13,'w')
rect(51,13,7,11,'m');rect(59,13,8,11,'m')
for(let x of [51,59]){rect(x,18,8,1,'w');oval(x+3,21,2,1,'w')}
stamp(44,25,'.dddddd./dbbbbbbd/dbddddbd/dbd...d./dbd...b./dbd...../dbd...../dbd...../dbd...../dbd.....')
for(let x of [47,68])stamp(x,48,'.dddd./.dbbd./.dbbd./dbbbbd/dddddd')
const tub=layer(()=>{
 for(let j=0;j<14;j++){
  let inset=Math.floor((j*j)/32)
  rect(45+inset,35+j,30-inset*2,1,j<11?'m':'b')
 }
})
paint(tub,'d',0,1);paint(tub)
panel(42,32,36,6,'w');rect(44,36,32,1,'b')
rect(47,39,3,1,'w');rect(48,40,2,1,'w')
heart(60,41,'w')
for(let [x,y,r] of [[49,32,2],[53,30,4],[58,31,3],[62,30,4],[68,32,3],[72,31,2]]){
 oval(x,y,r,r,'b');oval(x,y,r-1,r-1,'w')
}
for(let [x,y,r] of [[45,19,2],[52,23,2],[72,25,3],[75,14,2],[66,23,1],[45,12,1],[69,19,1]]){
 oval(x,y,r,r,'b');oval(x,y,r-1,r-1,'w');dot(x,y+1,'m')
}
rect(64,24,8,8,'w');stamp(64,24,'..ddd.../.dyyyd../.dydyd../ppyyyddd/..dyyyyd/..dyyyyd/..dyyyd./...ddd..')
// Wardrobe, curved cap and a satin bow
panel(84,15,32,38,'h')
panel(87,19,26,23,'w')
rect(88,22,24,1,'d')
rect(86,17,28,1,'w')
for(let x of [87,101]){
 panel(x,44,12,7,'p');rect(x+4,46,4,2,'w')
}
for(let x of [86,110])rect(x,53,4,2,'d')
let frock='.....ddd...../....d...d..../.......d...../......d....../...ddddd...../..dppwppdd.../.dpppwppppd../dppdpwpdpppd/.ddhppphddd../...dpppd...../..dhhhhhd..../..dpppppd..../.dpppwpppd.../.dpwpwpwpd.../dpppppppppd../dwwwwwwwwwd../.ddddddddd...'
stamp(88,23,frock)
stamp(100,23,frock.replaceAll('p','l').replaceAll('h','t'),1,true)
const bow=layer(()=>stamp(91,8,'.ppp.........ppp./pphpp.......pphpp/pwhhpp.....pphhwp/pwhhppppppppphhwp/phhhhpphhhpphhhhp/phhhhpphhhpphhhhp/phhhppppppppphhhp/pphpp.......pphpp/.ppp.........ppp.'))
paint(bow,'d',0,1);paint(bow)
rect(97,11,5,5,'d');rect(98,12,3,3,'h');dot(98,12,'w')
// Bed, moon mobile, tufted pillow, star quilt and carved footboard
for(let [x,y] of [[125,15],[132,10],[149,13],[155,21]]){
 rect(x,5,1,y-5,'t');star(x,y,'w')
}
oval(140,16,7,7,'t');oval(140,16,6,6,'w');oval(143,14,5,5,'l')
panel(124,25,32,27,'t')
for(let x of [124,152]){
 panel(x,24,4,31,'l')
 oval(x+1,25,3,3,'d');oval(x+1,25,2,2,'t');dot(x,24,'w')
}
panel(128,27,24,10,'w')
rect(130,28,20,1,'l');rect(130,34,20,1,'l')
rect(131,30,1,3,'l');rect(148,30,1,3,'l')
panel(123,36,34,14,'t')
rect(124,37,32,2,'w');rect(124,39,32,1,'l')
for(let x of [128,140,152])glint(x,44,'w')
for(let x of [134,146])glint(x,46,'l')
rect(125,50,30,1,'l')
// Hand-hooked round rug with a heart and stitched border
const rug=layer(()=>{
 oval(80,102,44,27,'h')
 for(let i=0;i<22;i++){
  let a=i*2*Math.PI/22
  oval(80+Math.round(42*Math.cos(a)),102+Math.round(26*Math.sin(a)),6,5,'h')
 }
})
paint(rug,'p',0,1);paint(rug)
for(let i=0;i<22;i++){
 let a=i*2*Math.PI/22
 oval(80+Math.round(43*Math.cos(a)),102+Math.round(27*Math.sin(a)),2,1,'w')
}
oval(80,102,41,25,'w');oval(80,102,39,23,'h')
for(let [x,y] of [[63,99],[99,103],[80,85],[80,119]])glint(x,y,'w')
const patch=layer(()=>stamp(73,97,'.pp.pp./ppppppp/ppppppp/.ppppp./..ppp../...p...',2))
paint(patch,'w',0,1);paint(patch);rect(76,99,3,2,'w')
for(let [x,y] of [[8,68],[9,114],[152,98],[123,67],[19,133],[146,133],[53,68],[108,137],[29,78],[136,77]]){

 stamp(x-3,y-3,'..ww.../..ww.../wwsoww./wwosww./..ww.../..ww...')
 glint(x+(x<80?6:-6),y+3,'w')
}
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
  let best=scores.indexOf(Math.min(...scores));if(tx===64&&ty===24)best=6;row.push(best)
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
png('playhouse',out);png('manual',mono);if(process.argv.includes('--review'))png('review',out,4)
fs.writeFileSync(__dirname+'/palette.json',JSON.stringify({palettes:palettes.map(p=>[...p].map(k=>color[k])),map},null,1)+'\n')
