// Tide trials. All shapes are drawn in the same tile coordinates as the
// walkable surfaces. The pale scallop is the first solid pixel on each shelf.
const fs=require('node:fs')
const {png,bg}=require('../pixels.cjs')
const trials=[
 {key:'mango',name:'Mango Marina',width:72,
 colors:['FFFDD8 FFC686 FF8E83 D26583','FFF7CB FFE08C DE6A77 FF8E83','FFF1B7 F69688 DD6B81 905183','FFFCDA FFD967 A55175 FF8E83','FFF2C5 FFCA84 FC8482 BC567F','FFFFEB B9F7C1 5ACCA6 344B60','FFF6DC FFCE82 EE8458 773D59'],
 ground:[[0,15],[17,12],[24,15],[37,13],[44,15],[59,12],[65,14]],
 shelves:[[8,10,5],[15,7,4],[24,8,5],[32,10,4],[39,7,5],[48,10,5],[55,6,4],[62,7,4]],
 goals:[[16,6],[40,6],[56,5]],bonus:[[6,14,1],[10,9,2],[22,11,1],[26,7,2],[34,9,1],[50,9,2],[63,6,1],[66,13,2]],
 dangers:[[12,14,16,14,6,14],[27,14,33,14,24,14],[44,14,48,14,41,12],[54,14,57,14,51,14]]},
 {key:'comet',name:'Comet Crossing',width:80,
 colors:['FFF9CA 9891E9 47479A 292255','FFFAEB FFD27E EEB5DF 47479A','FAD8EF 837ED4 5655AE 29295D','FFFADE FFE292 EBB0E8 47479A','FBC1FB BC88DE 7654BD 3E3379','FFFFEA AAF8FC 75A1EB 382453','FFF8DF FEC59B E68DBF 49366D'],
 ground:[[0,15],[14,13],[21,15],[32,12],[39,15],[58,13],[64,15],[73,12]],
 shelves:[[7,10,4],[13,6,5],[23,9,4],[30,6,4],[38,7,4],[45,10,4],[52,6,5],[62,8,4],[69,10,4]],
 goals:[[15,5],[24,14],[39,6],[54,5]],bonus:[[6,14,1],[8,9,2],[19,12,1],[31,5,3],[47,9,1],[62,7,3],[71,9,2]],
 dangers:[[10,14,12,14,6,14],[27,14,30,14,23,14],[42,14,46,14,38,11],[51,14,55,14,48,14],[66,14,71,14,62,12]]}
]
function render(t,night){
 const W=t.width,w=W*8,h=144,idx=new Uint8Array(w*h).fill(2)
 const walls=Array(W*18).fill(0),palettes=t.colors.map(s=>s.split(' ')),map=Array.from({length:18},()=>Array(W).fill(0))
 const put=(x,y,c)=>{if(x>=0&&x<w&&y>=0&&y<h)idx[y*w+x]=c}
 function rect(x,y,a,b,c){for(let v=y;v<y+b;v++)for(let u=x;u<x+a;u++)put(u,v,c)}
 function oval(x,y,a,b,c){for(let v=-b;v<=b;v++)for(let u=-a;u<=a;u++)if((v/b)**2+(u/a)**2<=1)put(x+u,y+v,c)}
 function area(x,y,a,b,p,c){for(let v=y;v<y+b;v++)for(let u=x;u<x+a;u++)map[v][u]=p;rect(x*8,y*8,8*a,8*b,c)}
 const stamp=(x,y,rows)=>rows.forEach((r,j)=>[...r].forEach((s,i)=>s!=='.'&&put(x+i,y+j,+s)))
 function star(x,y){stamp(x,y,['..0..','..0..','00000','..0..','..0..'])}
 // Keep each sky motif in its own clean patch of air. Palettes 1 and 3
 // share the sky blue (or salmon) exactly, including the outermost tiles.
 function glint(x,y,c=0){
   rect(x-1,y,3,1,c);rect(x,y-1,1,3,c)
 }
 function puff(x,y,k=1){
   const p=night?1:0
   for(let [a,b,r] of [[6,0,5],[14,-4,7],[22,-3,8],[31,0,6],[39,2,4]]){
     if(a>23&&!k)break
     oval(x+a,y+b,r,r,p)
   }
   const n=k?43:29
   rect(x,y+2,n,3,p);rect(x+5,y+5,n-9,2,1)
   rect(x+2,y+8,12,1,1);rect(x+n-6,y+3,9,1,p)
   if(!night){oval(x+14,y+4,6,2,1);oval(x+9,y+4,3,1,1)}
   else{rect(x+4,y+3,11,1,2);rect(x+16,y-6,4,1,0)}
 }
 for(let [x,y] of [[0,29],[122,31],[225,20],[279,43],[372,20],[493,39],[606,17]])puff(x,y)
 for(let [x,y] of [[36,46],[174,46],[274,12],[547,17]])puff(x,y,0)
 // Twin faces, one awake and the other dozing.
 for(const [tx,sleep] of [[9,0],[40,1]]){
   area(tx,0,6,6,1,3)
   const x=tx*8+23,y=24
   if(night&&sleep){
     for(let j=0;j<16;j++){
       const angle=j*Math.PI/8,dx=Math.cos(angle),dy=Math.sin(angle)
       for(let r=4;r<=21;r++){
         const a=x+Math.round(r*dx),b=y+Math.round(r*dy)
         if(r<11||r>13&&r<17)put(a,b,j%2?1:2)
         if(r===20)j%2?glint(a,b,1):put(a,b,0)
       }
     }
     star(x-2,y-2)
     continue
   }
   if(night){
     oval(x,y,18,18,1);oval(x,y-2,17,17,0)
     oval(x+6,y-6,15,15,3)
     star(x+4,y-15);star(x+11,y-4);glint(x-1,y+2,2)
     stamp(x-14,y+1,['2...2','.222.','.....','.222.'])
     for(let [a,b] of [[-19,-14],[19,-16],[12,15],[-17,15]])glint(x+a,y+b,1)
   }else{
     for(let i=0;i<12;i++){
       const t=Math.PI*i/6
       for(let r=19;r<23;r++)rect(x+Math.round(r*Math.cos(t)),y+Math.round(r*Math.sin(t)),2,2,1)
     }
     oval(x,y,16,16,1);oval(x,y-2,15,14,0)
     if(sleep)for(let d of [-8,4])stamp(x+d,y-2,['2...2','.222.'])
     else for(let d of [-7,5])stamp(x+d,y-5,['.2.','202','222','.2.'])
     rect(x-11,y+1,4,2,2);rect(x+8,y+1,4,2,2)
     stamp(x-3,y+1,['.2...2.','..222..'])
     oval(x-5,y-11,3,1,1)
   }
 }
 // Tiny schools of carp flags by day and falling stars at night.
 function streamer(tx,ty){
   const x=tx*8,y=ty*8
   area(tx,ty,6,4,3,3)
   if(night){
     for(let j=0;j<30;j++){
       let u=x+11+j,v=y+19-Math.floor(j*.5)
       if(j<26)rect(u,v,1,3,2)
       rect(u,v-1,1,1,1)
       if(j<16||j%5===1)put(u,v-2,0)
       if(j<18)put(u,v+4,1)
     }
     stamp(x+2,y+14,['......0......','.....010.....','.....010.....','....01110....','0000111110000','.01111111110.','..011211210..','...0111110...','...0111110...','..011101110..','..0100.0010..','..00.....00..'])
     star(x+36,y+15);glint(x+44,y+8,1);glint(x+6,y+6,1)
   }else{
     // Horizontal carp with an open, scalloped tail and a white eye.
     rect(x+5,y+6,1,26,2);oval(x+5,y+5,2,2,0)
     stamp(x+6,y+6,['....000000000','..0011111111100000000.......0000','.0010001111111111111100000001110','0010020010110110111111111111110','.01000011011011011011111111110','..01111110110110110111111111110','...00111111111111111100000001110','.....0000000000000000.......0000'])
     stamp(x+6,y+16,['....000000000','..002222222220000...000','.0020002222222222000220','0020020020220222222220','.0200002202202222222220','..022222202202222000220','...00000000000000...000'])
     rect(x+5,y+29,1,3,1)
   }
 }
 for(const x of [22,53])streamer(x,0)
 if(night)streamer(72,3)
 for(let x=0;x<w;x+=128)for(let [d,y] of [[4,4],[25,11],[52,5],[62,22],[37,51],[12,43],[115,51],[87,5],[61,37]]){
   const a=x+d,tx=a>>3,ty=y>>3
   if(a+2>=w||map[ty][tx]!==0||idx[y*w+a]!==2)continue
   if(y===5||y===43)star(a-2,y-2)
   else if(night)glint(a,y)
   else put(a,y,0)
 }
 if(!night)for(let [x,y] of [[28,9],[48,15],[125,8],[245,39],[353,7],[505,8],[525,14]]){
   stamp(x,y,['00.......00','3300...0033','..3300033..','....333....'])
 }
 // Wavering horizon. The main ridge is broken up by lower, rounder hills.
 area(0,7,W,5,2,night?2:1)
 const far=night?1:2
 for(let x=0;x<w;x+=128){
   for(let j=0;j<128;j++){
     const d=Math.abs(j-63)
     const y=58+Math.floor(d*.48)+Math.floor(d/9)
     rect(x+j,y,1,96-y,far)
     if(d<13)rect(x+j,y,1,Math.max(1,5+((j%7)>>1)-(d>>1)),0)
     if(d>=4&&d<17&&j>63)rect(x+j,y+3,1,3,far)
   }
   for(const [a,b,r] of [[-3,88,13],[13,86,13],[25,90,11],[116,87,15],[98,89,12]])oval(x+a,b,r,13,far)
   for(let j=0;j<128;j++){
     let y=88+Math.floor(Math.sin(j*.1)*3)
     rect(x+j,y,1,96-y,3)
     if((j%17===4||j%17===8)&&j%32<25)rect(x+j,y+3,2,1,0)
   }
 }
 function beacon(x){
   for(let j=0;j<25;j++){
     const a=5+(j>>3);rect(x-a,71+j,2*a+1,1,3);rect(x-a+1,71+j,2*a-1,1,(j>>2)%2?0:1)
   }
   rect(x-8,69,17,3,3);rect(x-5,60,11,9,3);rect(x-3,62,7,6,0)
   rect(x,63,1,5,1);rect(x-1,91,3,4,3);rect(x,75,2,3,3)
   for(let j=0;j<6;j++)rect(x-j,56+j,1+2*j,1,3)
   for(let d of [-1,1])for(let i=0;i<10;i++)rect(x+d*(8+i),65-(i>>2),1,1+(i>>1),0)
 }
 function temple(x){
   for(let j=0;j<3;j++){
     const y=64+j*11,r=9+3*j
     rect(x-r+2,y+1,2*r-3,11,3)
     for(let u=3-r;u<=r-3;u+=4)rect(x+u,y+4,2,4,0)
     for(let i=-r-3;i<=r+3;i++){
       let d=Math.min(4,Math.abs(i)>>1)-(Math.abs(i)>r?2:0)
       rect(x+i,y-5+d,1,4,3);put(x+i,y-5+d,1)
     }
   }
   rect(x,56,1,5,3);glint(x,57)
 }
 if(night){temple(28);temple(284);temple(540)}
 else {
   beacon(28);beacon(284);beacon(540)
   for(const x of [181,429]){
     rect(x,32,1,24,3);rect(x,56,1,31,3)
     stamp(x-3,43,['3333333','3000003','3311133','.31113.','..333..','...0...'])
   }
 }
 // The tide turns under a pair of curved footbridges.
 for(let x=136;x<w-56;x+=256){
   for(let j=0;j<56;j++){
     const y=76+Math.floor((j-28)**2/85)
     rect(x+j,y,1,4,3);put(x+j,y-4,3)
     if(j%5===0)rect(x+j,y-4,1,5,3)
     if(j%15===0){rect(x+j,y-10,1,7,3);rect(x+j-1,y-10,3,3,0)}
   }
 }
 // The sea is kept quiet behind the roaming puffers.
 area(0,12,W,6,4,2)
 for(let x=0;x<w;x+=64){
   rect(x,96,64,1,0);rect(x,97,64,2,1)
   for(let [a,b,n] of [[0,100,7],[9,101,8],[16,102,7],[22,101,4],[26,100,9],[42,105,11],[54,104,10],[5,111,8],[25,109,16],[42,115,7],[1,117,6]])
     rect(x+a,b,n,1,b%2?0:1)
   glint(x+22,111,0)
 }
 // Vary the calm stretches with reflections and tiny sailboats.
 for(let x=74;x<w-20;x+=128) {
   rect(x-3,99,20,1,1)
   rect(x,103,12,1,0)
   if(night) {
     for(let [a,b] of [[-1,5],[7,11],[13,7],[20,13]])glint(x+a,97+b,0)
   } else {
     stamp(x,97,['......0......','.....101.....','....11001....','...1110001...','..111100001..','.11111000001.','......0......','0000000000000','.11111111111.','...1111111...'])
   }
 }
 const shelf=(tx,ty,n,floating)=>{
   const depth=floating?2:18-ty
   area(tx,ty,n,depth,floating?5:6,2)
   for(let j=0;j<depth;j++)walls.fill(15,(ty+j)*W+tx,(ty+j)*W+tx+n)
   for(let j=0;j<n;j++){
     let x=(tx+j)*8,y=ty*8
     for(let k=8;k<8*depth;k+=8)stamp(x,y+k,((j+(k>>3))%3===0)?
       ['....11..','...1111.','..1111..','...11...','....1...','........','.......1','........']:
       ['1.......','........','........','......1.','.....1..','........','........','........'])
     stamp(x,y,['33333333','00000000','00110000','00000000','10000001','11000011','31111113','23311332'])
     if(floating){
       rect(x,y+14,8,2,3);rect(x+2,y+12,4,1,1)
       if(j===1||j===n-2)stamp(x,y+9,['...11...','..1001..','.100001.','..1001..','...11...'])
     }else{
       if(j%5===2){
         const glyph=night?['...11...','...00...','11000011','..1001..','.100001.','.011110.','........','........']:
          ['..1111..','.101101.','01100110','01100110','.011110.','..0000..','........','........']
         stamp(x,y+9,glyph)
       }
       for(let k=y+16;k<h;k+=16)if((j+2)%6===0)stamp(x,k,['...1....','..101...','...1....','........','.....11.','....1001','.....11.','........'])
     }
   }
   for(const x of [tx*8,(tx+n)*8-1])rect(x,ty*8,1,depth*8,3)
 }
 t.ground.forEach(([x,y],i)=>shelf(x,y,(t.ground[i+1]?.[0]??W)-x,false))
 t.shelves.forEach(a=>shelf(...a,true))
 const tiles=new Set()
 for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8)tiles.add(Array.from({length:8},(_,j)=>idx.slice((y+j)*w+x,(y+j)*w+x+8).join('')).join(''))
 console.log(t.name, tiles.size,'tiles')
 if(tiles.size>360)throw Error('Background tile limit')
 const dir=__dirname+'/'+t.key
 fs.mkdirSync(dir,{recursive:true})
 png(dir+'/manual.png',w,h,(x,y)=>bg[idx[y*w+x]])
 png(dir+'/preview.png',w,h,(x,y)=>palettes[map[y>>3][x>>3]][idx[y*w+x]])
 fs.writeFileSync(dir+'/palette.json',JSON.stringify({map,palettes,walls})+'\n')
}
if(require.main===module)trials.forEach(render)
module.exports=trials
