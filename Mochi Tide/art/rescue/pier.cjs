// Manual 2-bit tile drawings. The geometry doubles as the collision plan.
const fs=require('node:fs'), {png,bg}=require('../pixels.cjs');
const levels=[
 {name:'peach',title:'Peachbell Pier',W:80,
 palettes:[
 'FFF8EF BDF6FF 83DEF6 55BDE6', // clear sky
 'FFFBF7 FFC0CF C396D7 83DEF6', // snowy ridges
 'FFFDE6 96F6EE 49CEDE 4B97D6', // waves
 'FFFCF8 A6FCF3 5DD0DF 473869', // ice
 'FFF9ED 49CEDE FF84A4 56365D', // coral
 'FFFBEF FFD06B F68776 83DEF6', // sun
 'FFFAE5 49CEDE ED916B 60375B', // wood
 ],ground:[[0,15],[20,12],[27,15],[48,13],[56,15],[72,12]],
 floes:[[9,10,5],[16,8,4],[27,9,4],[32,10,5],[39,8,6],[48,8,4],[54,6,4],[61,5,6],[67,10,4]],
 fish:[[9,14,1],[11,9,2],[23,11,1],[27,8,3],[30,14,2],[33,9,1],[46,14,1],[50,7,2],[54,5,3],[61,14,1],[68,9,2],[73,11,1]],
 chest:[41,7],friends:[[1,14,'mint'],[76,11,'berry']]}];
for(const [night,L] of levels.entries()){
 const {W,name}=L,w=W*8,h=144, px=new Uint8Array(w*h).fill(2), slots=new Uint8Array(W*18), walls=new Uint8Array(W*18);
 const pal=L.palettes.map(a=>a.split(' '));
 // For transparent art, re-map the backing pixels to the chosen tile palette
 // only on the first painted pixel of a tile. A whole empty tile is untouched.
 let overlay = null;
 const rgb = c => c.match(/../g).map(byte=>parseInt(byte,16));
 function error(a,b){const u=rgb(a),v=rgb(b);return u.reduce((n,c,j)=>n+(c-v[j])**2,0)}
 const remap=pal.map(src=>pal.map(dest=>src.map(c=>{
   const e=dest.map(d=>error(c,d));return e.indexOf(Math.min(...e));
 })));
 // Keep the contour of the lighter and darker wave bands on foreground tiles.
 for(const s of [4,6])remap[2][s]=[0,0,1,1];
 function transparent(slot,draw){
   overlay=slot;draw();overlay=null;
 }
 function zone(x,y,width,height,s){for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++)if(i>=0&&i<W&&j>=0&&j<18)slots[j*W+i]=s}
 function p(x,y,c){
   if(x<0||x>=w||y<0||y>=h)return;
   if(overlay!==null){
     const tx=x>>3,ty=y>>3,ti=ty*W+tx,prior=slots[ti];
     if(prior===1&&overlay===4&&ty===10&&(tx===20||tx===21||tx===78||tx===79)){
       px[y*w+x]=[0,3,1,2][c];return;
     }
     if(prior!==overlay){
       const map=remap[prior][overlay];
       for(let v=ty*8;v<ty*8+8;v++)for(let u=tx*8;u<tx*8+8;u++){
         const i=v*w+u;px[i]=map[px[i]];
       }
       slots[ti]=overlay;
     }
   }
   px[y*w+x]=c;
 }
 function r(x,y,a,b,c){for(let j=0;j<b;j++)for(let i=0;i<a;i++)p(x+i,y+j,c)}
 function oval(x,y,a,b,c){for(let j=-b;j<=b;j++)for(let i=-a;i<=a;i++)if(i*i*b*b+j*j*a*a<=a*a*b*b)p(x+i,y+j,c)}
 function glyph(x,y,rows){rows.forEach((s,j)=>[...s].forEach((v,i)=>{if(v!=='.')p(x+i,y+j,+v)}))}
 const glint=(x,y,c=0)=>{r(x+2,y,1,5,c);r(x,y+2,5,1,c);r(x+1,y+1,3,3,c);p(x+2,y+2,c)};
 function cloud(x,y){
   for(const [a,b,c] of [[2,0,night?1:1],[0,-1,night?3:0]]){
     for(const [t,u,v] of [[7,0,6],[15,-3,7],[23,-5,10],[33,0,7],[40,1,4]])oval(x+t,y+u+b,v,v,c);
     r(x+4,y+2+b,38,3,c);r(x-2,y+4+b,48,1,c);
     if(!night)r(x+30,y+1+b,18,2,c)
   }
 }
 for(let x=0;x<w;x+=192){
   if(!night){cloud(x+(x===576?32:3),29); cloud(x+112,17);cloud(x+(x===192?103:59),55);
      r(x+(x===576?46:17),37,15,2,1); r(x+111,24,32,1,1);r(x+101,24,7,1,1);
      for(const a of [0,9])glyph(x+59+a,18-(a?4:0),['33...33','..3.3..','...3...']);
   }else{
     cloud(x+35,47);cloud(x+145,46);
     for(const [i,j] of [[6,14],[40,6],[23,49],[63,23],[96,53],[131,12],[174,51]])glint(x+i,j);
     for(const [i,j] of [[13,35],[33,23],[54,27],[70,13],[40,52],[76,51],[123,30],[145,18],[164,45],[189,12],[90,7],[120,49]])r(x+i,j,2,2,0)
   }
 }
 for(let x=80;x<w-30;x+=320){
   zone(x/8,1,4,4,5);r(x,8,32,32,3);
   if(!night){
     for(let a=0;a<8;a++){const b=a*Math.PI/4; r(x+15+Math.round(14*Math.cos(b)),23+Math.round(14*Math.sin(b)),2,2,0)}
     oval(x+15,24,11,11,0);oval(x+15,24,10,10,1);
     glyph(x+9,21,['..22.....22..','..22.....22..','..22.....22..','.............','222.2...2.222','.....222.....']);
     r(x+10,17,4,1,0);r(x+9,18,2,1,0);
   }else{
     oval(x+15,24,13,13,1);oval(x+15,23,12,12,0);oval(x+21,18,11,11,3);
     glint(x+20,16,1); glint(x+24,25,0);r(x+10,30,3,2,1)
   }
 }
 // Distant drifting islands and snowy peaks in the haze.
 zone(0,8,W,3,1);r(0,64,w,24,night?2:3)
 for(let x=0;x<w;x+=128){
   for(let i=0;i<128;i++){
     const k=(i+24)%64, ht=Math.max(0,12-Math.floor(Math.abs(k-32)/2));
     if(ht)r(x+i,88-ht,1,ht,night?1:2);
     const b=Math.min(21,Math.floor(Math.abs(i-46)*.66)),s=67+b;
     if(s<88){ r(x+i,s,1,88-s,i>46?2:1); if(b<7+(i%8<4?2:0))r(x+i,s,1,Math.min(88-s,Math.floor(b/3)+3),0)}
   }
   for(const [t,hh] of [[4,6],[11,10],[18,5],[79,4],[87,8],[95,6],[105,10],[113,6],[123,9]]){
     for(let i=0;i<hh;i+=2)r(x+t-(i>>1),88-hh+i,i+1,2,night?3:2)
   }
   r(x+10,70,18,1,0);r(x+1,72,12,1,0);r(x+74,78,12,1,0);r(x+87,78,4,1,0)
 }
 zone(0,11,W,7,2);r(0,88,w,56,night?3:2);r(0,88,w,1,0);r(0,89,w,4,night?2:1);
 for(let x=0;x<w;x+=64){
   for(const [i,y,a,c] of [[2,90,16,0],[24,91,7,0],[10,94,12,1],[33,95,20,1],[31,97,7,0],[56,94,8,0],[2,98,6,0],[18,101,16,3],[47,100,8,0],[42,101,8,1],[34,105,22,3],[18,109,11,1],[4,112,9,0],[45,114,18,1],[23,117,18,3]]) r(x+i,y,a,1,c);
   glint(x+10,102);glint(x+54,108,1)
 }
 // Little paper lanterns above the festival, distant low-contrast clouds by day.
 if(night)for(let x=0;x<w;x+=160){
    for(let i=0;i<160;i++){let a=i%80; if((x+i)%320<80||(x+i)%320>=112)p(x+i,Math.floor(a*(80-a)/138),3)}
    for(const a of [16,56,96,136]){
      if((x+a)%320>=80 && (x+a)%320<112)continue; zone((x+a)/8,1,2,3,4); r(x+a,8,16,24,3); r(x+a+7,8,2,3,2);
      glyph(x+a+1,9,['.....2222.....','....000000....','...22222222...','..3111111113..','.310011211123.','.310011211123.','31001112111223','31001112111223','31101112111223','.311111211123.','.311111211123.','..3222222223..','...33333333...','.....0000.....','......11......','.....1111.....','.....1221.....','.....1..1.....']);
    }
 }
 // A pair of cherry trees overhang the ice on the way to the pups.
 for(const tx of [0,43]){
   const u=tx*8;
   transparent(1,()=>{
   for(let j=0;j<38;j++){const t=u+26+Math.floor(Math.sin(j/7)*3);r(t,35+j,7,1,2);r(t+2,35+j,2,1,1)}
   oval(u+30,80,23,7,1);r(u+14,72,32,2,0);r(u+20,70,20,2,0);
   for(let j=0;j<14;j++){r(u+15+j,38+j,5,1,2);r(u+42-j,36+j,4,1,2)}
   for(const [dx,dy,a,b] of [[15,35,14,8],[45,34,14,9],[30,32,16,12],[19,26,13,9],[39,23,13,9],[29,18,11,8]]){
     oval(u+dx,dy+2,a,b,2);oval(u+dx,dy-1,a,b,1);
     glyph(u+dx-6,dy-5,['.0.','020','.0.']);r(u+dx+4,dy-2,2,2,0)
   }
   })
 }
 // Ice shelf. The top row has a chocolate edge, a white cap and a scalloped underside.
 function shelf(x,y,count,float){
   zone(x,y,count,float?2:18-y,3);
   for(let i=0;i<count;i++){
     const u=(x+i)*8,v=y*8;
     if(!float){
       r(u,v,8,144-v,2);
       for(let j=y;j<18;j++){
         walls[j*W+x+i]=15;
         if(j===y)continue;
         const seed=(x+i+2*j)%5;
         if(seed===0)glyph(u,j*8,['........','....11..','...1111.','..1111..','..111...','...1....','........','........']);
         if(seed===3)glyph(u,j*8,['........','........','...11...','...11...','......1.','........','........','........']);
       }
     }else{
       walls[y*W+x+i]=walls[(y+1)*W+x+i]=15;r(u,v,8,16,3);r(u,v+6,8,8,2);glyph(u,v+9,["...11..1","..110.11",".110.112","110.1122","12212222","33333333","33333333"])
     }
     glyph(u,v,['33333333','00000000','00000000','00110000','00000000','10000001','31000013','.311113.','..3333..']);
   }
   for(let i=0;i<2;i++){
     const u=(i?x+count:x)*8-i;
     r(u,y*8+1,1,(float?16:(18-y)*8)-1,3);
     if(float){p(u+(i?-1:1),y*8+13,3);p(u+(i?-1:1),y*8+14,3);p(u+2*(i?-1:1),y*8+13,3);p(u+(i?-1:1),y*8+12,3)}
   }
 }
 L.ground.forEach(([x,y],i)=>shelf(x,y,(L.ground[i+1]?.[0]??W)-x,false));
 L.floes.forEach(a=>shelf(...a,true));
 // Pairs of coral blossoms growing through the shore.
 function flower(x,y){
   transparent(4,()=>{
   glyph(x*8,y*8,['1122111111111111','1200211111111111','1200211111111111','2000021111221111','2000021112002111','1223211120000211','1113111120000211','1113111112322111','3113111111311111','2313131111311131','1231321131311321','1123311123313211','1113213112332111','3113132111321113','2313321111311132','3233333333333323'].map(row=>row.replaceAll('1','.')))
   })
 }
 // Friendly arrow posts.
 function sign(x,y){
   transparent(6,()=>{
   const u=x*8,v=y*8;
   r(u+9,v,5,24,3);r(u+10,v+1,3,23,2);r(u+1,v+3,16,14,3);r(u+2,v+4,15,11,0);r(u+3,v+14,11,1,2);
   for(let j=0;j<7;j++){r(u+16,v+3+j,j+1,14-2*j,3);if(j<6)r(u+15,v+4+j,j+1,11-j*2,0)}
   glyph(u+5,v+6,['......22....','......222...','2222222222..','22222222222.','2222222222..','......222...','......22....'])
   })
 }
 for(const [x,y] of (night?[[0,15],[20,13],[33,15],[47,11],[63,15],[86,11]]:[[0,15],[20,12],[27,15],[45,15],[55,13],[70,15],[78,12]]))flower(x,y-2)
 for(const [x,y] of (night?[[37,13],[67,15]]:[[16,15],[36,15],[63,15]]))sign(x,y-3)
 // Koinobori windsocks and petal trails mark each approach to a treasure.
 if(!night){
   for(let x=0;x<w;x+=128){
     for(const [a,b] of [[2,12],[28,49],[75,9],[96,55],[121,40]])if(slots[(b>>3)*W+((x+a)>>3)]===0)glint(x+a,b,0)
   }
   for(const t of [30,69]){
     const u=t*8;
     transparent(5,()=>{
     r(u+5,12,2,44,0);r(u+7,12,1,44,2);oval(u+6,12,3,3,0);oval(u+6,12,2,2,1);
     for(let k=0;k<2;k++){
       const y=15+19*k,c=k?1:2,d=3-c;
       for(let q=0;q<5;q++){p(u+6+q,y+4-q,0);p(u+6+q,y+4+q,0)}
       for(let q=0;q<45-k*10;q++){
         const v=y+Math.round(1.8*Math.sin(q/7)),j=u+11+q,tail=44-k*10-q;
         let size=tail<9?7-Math.floor(tail/2):q<7?6:Math.max(3,7-Math.floor((q-7)/9));
         r(j,v+7-size,1,2*size+1,0);r(j,v+8-size,1,2*size-1,c);
         if(q>13&&tail>8&&(q%6===0||q%6===1))r(j,v+6,1,4,d);
         if(q>13&&tail>8&&q%6===2)r(j,v+7,1,2,d);
         if(tail<=4)r(j,v+7-(4-tail),1,2*(4-tail)+1,3)
       }
       oval(u+18,y+8,4,4,0);oval(u+17,y+8,2,2,3);p(u+16,y+7,0);
       r(u+12,y+2,2,12,0);r(u+23,y+11,7,2,d);r(u+24,y+13,6,1,d)
     }
     })
   }
 }else{
   for(const tx of [22,55,78]){
     const xx=tx*8,yy=48;
     zone(tx,6,5,5,1);r(xx,yy+8,40,32,2);
     for(const [x,y] of [[6,22],[30,22]]){r(xx+x,yy+y,4,18,3);r(xx+x+1,yy+y,1,18,1)}
     r(xx+2,yy+23,36,3,3);r(xx+6,yy+26,28,1,1);
     r(xx+18,yy+16,4,10,3);
     for(let j=0;j<40;j++){const k=(j<20?j:39-j),v=yy+11+Math.min(4,Math.floor(k/2));r(xx+j,v,1,4,3);r(xx+j,v,1,1,0)}
     for(const x of [11,25]){r(xx+x,yy+27,4,7,1);r(xx+x,yy+29,4,2,0)}
     glint(xx+18,yy+4)
   }
 }
 // Speech balloons indicate a conversation or a friend waiting for a delivery.
 for(const [idx,[x,y]] of L.friends.entries()){
   const u=x*8,v=(y-5)*8;
   transparent(idx===0?4:3,()=>{
   glyph(u,v,['...3333333333...','.33000000000033.','.30000000000003.','3000000000000003','3000000000000003','3000000000000003','3000000000000003','3000000000000003','3000000000000003','3000000000000003','.30000000000003.','.33000000000033.','...3333003333...','......3003......','.......33.......']);
   glyph(u+4,v+2,idx===0?['..3333..','.33..33.','.33..33.','.333333.','.33..33.','.33..33.','.33..33.']:['.33..33.','33333333','33333333','.333333.','..3333..','...33...'])
   })
 }
 let tiles=new Set();
 for(let y=0;y<18;y++)for(let x=0;x<W;x++)tiles.add(Array.from({length:8},(_,j)=>px.slice((8*y+j)*w+8*x,(8*y+j)*w+8*x+8).join('')).join(''))
 console.log(name,tiles.size,'unique tiles');
 const show=(x,y)=>pal[slots[(y>>3)*W+(x>>3)]][px[y*w+x]];
 png(__dirname+'/manual.png',w,h,(x,y)=>bg[px[y*w+x]]);
 png(__dirname+'/'+name+'-preview.png',w,h,show,2);
 L.slots=[...slots];L.walls=[...walls];fs.writeFileSync(__dirname+'/palette.json',JSON.stringify({palettes:pal,map:Array.from({length:18},(_,y)=>L.slots.slice(y*W,y*W+W))}));
 fs.writeFileSync(__dirname+'/'+name+'.json',JSON.stringify(L));
}
