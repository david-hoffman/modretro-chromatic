// Mochi Tide | Native 160 x 144 pixel ending illustration
// Run with node ending.cjs to build full-color and 2bpp-source PNGs and palette map.
const {deflateSync,crc32}=require('node:zlib'), fs=require('node:fs')
const W=160,H=144
const color={w:'fffcf4',d:'242045',s:'84e8fa',l:'b9e3f6',b:'4c53a4',a:'6062b5',p:'ff719d',f:'ffbdc8',g:'ffcf46'}
const palettes=['wlsd','wspd','wgsd','wgbd','wfpd','wgpd','wsbd']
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
rect(0,0,W,H,'d')
for(let [x,y] of [[70,21],[143,17],[111,28],[94,8],[8,5],[49,37],[104,53],[115,7],[137,55],[75,53],[6,58],[156,43],[41,58],[29,52],[155,10],[35,7],[115,36],[50,53],[11,43]])glint(x,y,'g')
for(let [x,y] of [[19,56],[55,59],[132,6],[148,46],[26,7],[104,62]])star(x,y,'g')
for(let y=0;y<70;y+=7)for(let x=(y*17+7)%19;x<160;x+=27)if(img[y][x]==='d')dot(x,y,'w')
// Indigo mountain silhouettes, harbor lights and water
for(let [x,y,r] of [[2,95,28],[25,89,22],[53,91,19],[106,91,23],[120,93,22],[160,86,20]])oval(x,y,r,16,'b')
rect(0,80,160,64,'b')
for(let x=0;x<160;x+=9){rect(x,83+x%3,3,2,'g');dot(x+4,85,'g')}
rect(0,88,160,56,'d')
for(let y=90;y<145;y+=8)for(let x=-(y%13);x<165;x+=18){
 rect(x,y,12,1,'b');rect(x+5,y+1,10,1,'b');rect(x+10,y+5,4,1,'b')
}
for(let x=5;x<160;x+=22)for(let i=0;i<8;i++)rect(x+i%3-i%4,91+4*i,4-i%3,1,'g')
function pup(x,y,pose){
 const large=pose===0
 const face=layer(()=>{
  oval(x,y,large?19:16,large?18:15,'w')
  oval(x,y+4,large?21:18,large?13:11,'w')
  rect(x-(large?17:13),y+7,large?35:27,19,'w')
  for(let i of [-1,1]){
   let h=large?12:9
   let reach=large?16:13
   for(let j=0;j<h;j++)oval(x+i*(reach+j),y+17-j,4,5,'w')
  }
 })
 paint(face,'d',0,2);paint(face,'l');paint(face,(px,py)=>py>y+20||px-x>(large?18:15)?'l':'w')
 for(let i of [-1,1]){
  let eye=x+i*(large?9:8)
  if(!pose||pose===2&&i===1){
    oval(eye,y,large?3:2,large?4:3,'d');rect(eye-1,y-2,2,2,'w');dot(eye+1,y+1,'w')
  }else {
    stamp(eye-3,y-2,'..ddd../.dd.dd./dd...dd/d.....d')
  }
  let cheek=x+i*(large?12:10)
  oval(cheek,y+5,4,2,'f')
  dot(cheek+1,y+5,'p');dot(cheek-1,y+5,'p')
  let z=x+i*(large?18:15)-(i<0?5:0)
  rect(z,y+2,6,1,'d');rect(z,y+5,6,1,'d')
  stamp(x+i*(large?17:14)-(i<0?4:0),y+10,'....d/...dd/..dd./..d../..d..',1,i<0)
  stamp(x+i*(large?24:20)-(i<0?3:0),y+8,'...l/..l.',1,i<0)
 }
 stamp(x-4,y+1,'...ddd.../....d..../d...d...d/.ddd.ddd./..ddddd../..dpppd../...dpd.../....d....')
 if(large){
  const bloom=layer(()=>{for(let [i,j] of [[-1,-4],[4,-2],[3,3],[-2,4],[-4,-1]])oval(x+14+i,y-14+j,3,3,'p')})
  paint(bloom,'d',0,1);paint(bloom)
  oval(x+14,y-14,2,2,'g');dot(x+13,y-15,'w')
 }else if(pose===1){
  stamp(x-8,y-21,'.......dd......./d......gg......d/dg....gggg....gd/dgg..gggggg..ggd/dggggggggggggggd/.dgggggppgggggd./.dddddddddddddd.')
 }else{
  stamp(x+4,y-18,'.ddd.....ddd./dpppdd.ddpppd/dpwppdddppwpd/dpppdgggdpppd/dppppdddppppd/.ddd.....ddd.')
 }
 const wave=layer(()=>{
  for(let i=-2;i<=2;i++)oval(x+i*8,y+24+(i*i)%3,7,2,'w')
 })
 paint(wave,'b',2);paint(wave,'s',1);paint(wave)
}
pup(26,81,1);pup(134,81,2);pup(80,77,0)
for(let [x,y] of [[6,77],[51,76],[105,79],[154,83],[68,106],[133,114],[45,126],[96,133]])glint(x,y,'w')
// Floating paper lanterns and their gold reflections
function lantern(x,y){
 const lamp=layer(()=>stamp(x-5,y-6,'..ddddddd../.dgggggggd./dgpppppppgd/dpgggggggpd/dpgwwwwwgpd/dpgwwwwwgpd/dpgwwwwwgpd/dpgggggggpd/dgpppppppgd/.dgggggggd./ddddddddddd'))
 paint(lamp,'d',0,1);paint(lamp)
 rect(x-7,y+6,15,1,'g');rect(x-4,y+8,7,1,'p');rect(x-1,y+10,5,1,'g')
}
for(let [x,y] of [[12,124],[34,112],[128,112],[148,128]])lantern(x,y)
for(let [x,y] of [[16,112],[144,112]])star(x,y,'g')
rect(19,121,4,5,'d')
const button=layer(()=>{rect(26,121,109,16,'w');oval(26,129,7,7,'w');oval(134,129,7,7,'w')})
paint(button,'d',2,2);paint(button,'d',0,2);paint(button,'p',1,1);paint(button)
const small={
 '!' : '..d../..d../..d../..d../..d../...../..d..',
 F:'ddddd/d..../d..../dddd./d..../d..../d....',
 M:'d...d/dd.dd/d.d.d/d.d.d/d...d/d...d/d...d',
 K:'d...d/d..d./d.d../dd.../d.d../d..d./d...d',
 H:'d...d/d...d/d...d/ddddd/d...d/d...d/d...d',
 N:'d...d/dd..d/dd..d/d.d.d/d..dd/d..dd/d...d',
 U:'d...d/d...d/d...d/d...d/d...d/d...d/.ddd.',

 O:'.ddd./d...d/d...d/d...d/d...d/d...d/.ddd.',
 L:'d..../d..../d..../d..../d..../d..../ddddd',
 Y:'d...d/d...d/.d.d./..d../..d../..d../..d..',
 P:'dddd./d...d/d...d/dddd./d..../d..../d....',
 R:'dddd./d...d/d...d/dddd./d.d../d..d./d...d',
 E:'ddddd/d..../d..../dddd./d..../d..../ddddd',
 S:'.dddd/d..../d..../.ddd./....d/....d/dddd.',
 T:'ddddd/..d../..d../..d../..d../..d../..d..',
 A:'.ddd./d...d/d...d/ddddd/d...d/d...d/d...d'
}
let xpos=48
const thanks=layer(()=>{for(let c of 'THANK YOU!'){if(c===' '){xpos+=3;continue}stamp(xpos,111,small[c]);xpos+=7}})
paint(thanks,'d',0,2);paint(thanks,'g',1);paint(thanks,'w')
xpos=40
for(let c of 'START FOR MAP'){if(c===' '){xpos+=3;continue}stamp(xpos,125,small[c]);xpos+=7}
for(let x of [26,134])stamp(x-3,126,'.pp.pp./ppppppp/ppppppp/.ppppp./..ppp../...p...')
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
png('ending',out);png('manual',mono);if(process.argv.includes('--review'))png('review',out,4)
fs.writeFileSync(__dirname+'/palette.json',JSON.stringify({palettes:palettes.map(p=>[...p].map(k=>color[k])),map},null,1)+'\n')

module.exports=out
