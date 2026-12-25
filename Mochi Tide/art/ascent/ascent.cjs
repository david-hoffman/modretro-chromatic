// Mochi Tide | Native 192 x 384 pixel ascent illustration
// Run with node ascent.cjs to build full-color and 2bpp-source PNGs and palette map.
const {deflateSync,crc32}=require('node:zlib'), fs=require('node:fs')
const W=192,H=384
const color={w:'fffbef',c:'a2f6ff',a:'55b9e5',d:'27234f',s:'bab1f6',g:'ffda62',r:'ff6578',p:'ff9ac9',m:'ae4877',l:'8462bc',b:'524896'}
const palettes=['wcad','wgpd','plbd','wgrb','wgrl','wslb','rmbd']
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
// Starlit upper sky and bands of haze
const sky=y=>y<128?'d':y<256?'b':'l'
for(let j=0;j<H;j++)rect(0,j,W,1,sky(j))
for(let [x,y] of [[0,128],[0,256]]){
 const from=sky(y-1),to=sky(y)
 for(let i=0;i<192;i+=32){
   rect(i,y-4,12,4,to);rect(i+12,y-2,6,2,to)
   rect(i+22,y,6,2,from)
   rect(i+4,y-8,5,1,to);rect(i+13,y-6,3,1,to)
 }
}
function cloud(x,y,lit,shade,accent){
 const bunch=[[7,10,7,5],[16,7,9,8],[26,6,8,6],[35,8,8,5],[42,11,5,3]]
 for(let [i,j,rx,ry] of bunch)oval(x+i,y+j,rx,ry,lit)
 for(let [i,j,rx,ry] of bunch)oval(x+i+1,y+j+2,rx,ry,shade)
 rect(x+7,y+14,33,2,shade)
 for(let [i,j] of [[10,12],[25,10],[35,13]])oval(x+i,y+j,5,2,shade)
}
function burst(cx,cy,n,rad,c,c2,phase=0){
 for(let i=0;i<n;i++){
  const theta=2*Math.PI*(i+phase)/n,dx=Math.cos(theta),dy=Math.sin(theta)
  const plot=(r,t,s=1)=>rect(cx+Math.round(r*dx),cy+Math.round(r*dy),s,s,t)
  for(let r=5;r<=rad/2;r++)plot(r,i%2?c:c2)
  for(let r=Math.floor(rad*.64);r<rad*.87;r++)plot(r,c)
  if(i%2)plot(rad+1,c2,2)
  else{plot(rad,'w');plot(rad+4,c)}
 }
 star(cx,cy,'w')
}
burst(104,34,16,22,'p','g',0)
burst(152,98,16,22,'p','g',0)
burst(67,14,8,8,'g','w',.5)
burst(171,14,8,8,'g','w',.5)
burst(91,110,8,8,'g','w',.5)
// Crescent of the pearl moon
for(let y=0;y<80;y++)for(let x=0;x<80;x++){
 let r=Math.hypot(x-36,y-44),inner=Math.hypot(x-48,y-35)
 if(r<28&&inner>=26)dot(x,y,r>26||inner<27?'w':'g')
}
for(let [x,y] of [[50,39],[28,81],[15,10],[65,52],[104,59],[178,76],[117,113],[29,100]])star(x,y,'g')
stamp(12,44,'d.....d/.d...d./..ddd../......./..pppp./..pppp.');glint(41,28);glint(58,47);glint(58,30)
cloud(40,80,'l','b','d');cloud(-8,112,'l','b','d')
cloud(152,64,'l','b','d')
for(let [x,y] of [[0,144],[32,152],[144,128],[168,136],[80,168],[-16,192],[160,184],[120,208],[24,232],[-8,224],[152,248]])cloud(x,y,'s','l','b')
for(let [x,y] of [[-8,264],[32,272],[144,280],[168,272],[64,296],[88,256],[144,312],[16,328]])cloud(x,y,'s','b','l')
// Distant paper lanterns on looping strings
function lantern(x,y){
 stamp(x-4,y,'.rrrrr../..rrr.../.rrrrr../rrrgrrr./rrgggrr./rrgwgrr./rrgwgrr./rrgggrr./rrrgrrr./.rrrrr../..rrr.../.rrrrr../...g..../...r..../...r....')
}
function string(x,y,n){
 const heights=[0,3,6,8,10,12,13,14,14,14,13,12,10,8,6,3]
 const ink=y<224?'l':'b'
 for(let i=0;i<64*n;i++)dot(x+i,y+heights[(i>>2)%16],ink)
 for(let i=0;i<n;i++){
  for(let [dx,dy] of [[12,8],[36,14],[52,8]]){
   let px=x+64*i+dx
   if(y===256&&px>=72&&px<120)continue
   if(y===312&&px>=64&&px<140)continue
   if(y===208&&px>=8&&px<56)continue
   rect(px-1,y+dy,1,6,ink)
   lantern(px,y+dy+5)
  }
 }
}
string(0,136,3);string(-32,208,4);string(0,256,3);string(-32,312,4)
// Hills and shrine silhouettes below the cloud layer
for(let x=0;x<W;x++){
 let j=345+Math.round(6*Math.sin(x*.064)+3*Math.cos(x*.16))
 rect(x,j,1,H-j,'b')
}
for(let i=0;i<12;i++){
 let x=i*16
 rect(x,349,14,11,'d')
 for(let j=0;j<3;j++)rect(x+j*4+2,353+i%3,2,2,'r')
}
const gate=layer(()=>{
 for(let x of [66,112]){
   rect(x,300,7,60,'m');rect(x+1,300,2,60,'r')
   rect(x-1,346,9,14,'d');rect(x-1,348,9,2,'m')
 }
 rect(56,312,73,5,'m');rect(56,312,73,1,'r')
 rect(50,298,85,7,'m');rect(48,296,89,5,'m');rect(46,294,93,4,'d')
 rect(43,292,10,4,'d');rect(132,292,10,4,'d')
 rect(48,298,88,1,'r');rect(88,304,9,12,'d');rect(90,305,5,8,'r')
})
paint(gate,'d',0,1);paint(gate)
for(let x of [51,133]){
 rect(x-1,302,1,17,'d')
 lantern(x,318)
}
// Repeated star tiles keep room in character memory for the scenery.
for(let y=0;y<43;y++)for(let x=0;x<24;x++){
 const i=(x*19+y*47+x*y*3)%97,px=x*8+4,py=y*8+4
 if(!art.slice(y*8,y*8+8).every(row=>row.slice(x*8,x*8+8).every(v=>v===sky(py))))continue
 if(i<7)dot(px,py,'w')
 if(i>84&&i<91)dot(px-2,py-1,py<128?'p':'s')
 if(i===10||i===46)star(px-1,py-1,py<136?'g':'p')
 if(i===56||i===73||i===71)glint(px-1,py-1)
}
// Scalloped clouds of snow. Every playable surface starts on a tile boundary.
const ledges=[[8,41,6],[16,37,6],[9,33,6],[1,29,6],[8,25,6],[17,21,6],[10,17,5],[2,13,6],[10,9,6],[17,6,7]]
function floe(tx,ty,width){
 let x=tx*8,y=ty*8
 rect(x,y,width*8,16,sky(y));rect(x,y,width*8,8,'d')
 for(let j=0;j<width;j++){
  const p=x+j*8
  stamp(p,y,'dddddddd/wwwwwwww/wwwwwwww/wwwwwwww/cwwwwwwc/ccwwwwcc/cccccccc/aaccccaa/aaaccaac/daaaaacd/.daaacd./..daadd./...ddd..')
 }
 stamp(x,y,'d..d..../dd..w.../dcw...../dcw...../dac...../dac...../dda...../ddda..../.....d../......d./.......d/........')
 stamp(x+width*8-8,y,'d..d..../dd..w.../dcw...../dcw...../dac...../dac...../dda...../ddda..../.....d../......d./.......d/........',1,true)
}
for(let ledge of ledges)floe(...ledge)
for(let [x,y,n] of ledges){
 for(let t of [0,1]){
   let px=t?8*(x+n)-1:8*x, dy=y*8
   for(let j=8;j<15;j++)for(let k=0;k<7;k++){
      let z=px+(t?-k:k)
      if(j-k>=8)dot(z,dy+j,sky(dy))
      if(j-k===7)dot(z,dy+j,'d')
   }
 }
}
for(let [x,y] of [[15,202],[81,181],[123,188],[163,160],[96,236],[144,303],[152,238],[15,98],[8,26],[67,59],[80,7],[143,8],[12,128],[37,300]])star(x,y,'w')
for(let tx=0;tx<24;tx++){
 const x=tx*8
 rect(x,360,8,24,'a')
 stamp(x,360,'dddddddd/wwwwwwww/wwwwwwww/wwwwwwww/cwwwwwwc/ccwwwwcc/cccccccc/aaccccaa/aaaaccaa/daaaaacc/ddaaaaac/dddacaaa/dddacaaa/dddaaaaa/adddaaaa/acdddaaa/accddaaa/aacdddaa/aaacddda/aaaacddd/aaaaacdd/aaaaaacd/aaaaaaad/aaaaaaaa')
 if(tx%3===0)glint(x+5,375,'w')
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
png('ascent',out);png('manual',mono);if(process.argv.includes('--review'))png('review',out,3)
fs.writeFileSync(__dirname+'/palette.json',JSON.stringify({palettes:palettes.map(p=>[...p].map(k=>color[k])),map},null,1)+'\n')
const unique=new Set()
for(let i=0;i<H;i+=8){
 for(let j=0;j<W;j+=8)unique.add(mono.slice(i,i+8).map(r=>r.slice(j,j+8).join('')).join(''))
 if(!(i%64))console.log(i,unique.size)
}
console.log('Total unique tiles',unique.size);if(unique.size>374)throw Error('Artwork exceeds tile budget')
