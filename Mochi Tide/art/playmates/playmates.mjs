// 24 x 24 play room cels. Space leaves the base pixel alone, "." clears it.
// The original accessories and flipper shapes identify the three seals.
import fs from 'node:fs';
import fitting from './dress-up.cjs';
import {proof} from './review.mjs';
const original=JSON.parse(fs.readFileSync(new URL('../seals/seals.json',import.meta.url)));
function pose(name,i){
 const canvas=original[name][0].map(s=>[...s]);
 function stamp(x,y,...pattern) {
  pattern.forEach((s,j)=>[...s].forEach((v,k)=>{
   if(v===' ')return;
   if(x+k<0||x+k>23||y+j<0||y+j>23)throw Error(name+' '+i+' out of range '+(x+k)+','+(y+j));
   canvas[j+y][x+k]=v;
  }))
 }
 function closed(asleep){
  for (const x of [6,15])stamp(x,11,'www','www',asleep?'#w#':'w#w',asleep?'w#w':'#w#','www');
 }
 const crown=['     #','##  #y#  ##','#y##yyy##y#','#wwyyyyyyy#',' #yypypyy#',' #yyyyyyy#','  #######'];
 if(i===1){
   if(name==='mint'){
     // Kumquat hat with the recognizable sprout above.
     stamp(4,4,'     ######','  ###yyyyyy##',' #wwyyyyyyyyy#','#wyyyyyyyyyyyy#','#yyyyyyyyyyyyy#',' #############');
     stamp(7,1,'        ##',' ##   ##pp#','#pp# #pppp#','#wpp##ppp#',' ###p####','    #');
   }
   if(name==='berry')stamp(10,1,...crown);
   if(name==='sora'){
     stamp(6,0,'.....##.....','##..#yy#..##','#y##yyyy##y#','#wwyyyyyyyy#','.#yypyyppyy#','.#yyyyyyyy#.','.##########.',' #pppyyppp#','  ########');
   }
 }
 if(i===2){
   if(name==='mint'){
     // Bunny bonnet.
     stamp(3,0,'  ##          ##',' #ww#        #ww#','#wpp#       #ppw#','#wpp#       #ppw#','#wpp#       #ppw#','#wpp#       #ppw#',' #ww#       #ww#','  ###       ###');
     stamp(8,4,'   ##',' ##yp##','#yppppy#',' ##yp##','   ##');
   }
   if(name==='berry'){
     // Cat ears behind a ribbon and two forehead stripes.
     stamp(13,1,'     ##','    #ww#','   #wpw#','  #wppw#',' #wpppw#','#wwpppw#',' #wwwww#','  #wwww#');
     stamp(3,0,' ##','#ww#','#wpw#',' ####');
     stamp(10,8,' p pp',' p p ');
   }
   if(name==='sora'){
     // Rain hat with duckbill and sailor band.
     stamp(4,0,'      ####','    ##wyyy##','   #wyyyyyyy#','  #yy#yyyy#yy#','  #yy#yyyy#yy#','  #yyy####yyy#','  #yy#pppp#yy#',' #yyyy####yyyy#','#yyyyyyyyyyyyyy#',' ##############');
   }
 }
 if(i===3){
    closed(true);
    // Draw the seal lower, curled up in a star quilt.
    for(let y=20;y>=2;y--)canvas[y]=[...canvas[y-2]];
    canvas[0].fill('.');canvas[1].fill('.');
    stamp(0,19,
     '..######wwwwwwww######..',
     '.#wwwwww#wwwwww#wwwwww#.',
     '.#pwwwww########wwwwwp#.',
     '..######ppyppypp######..',
     '....################....');
    stamp(18,0,' #### ','   #  ','  #   ',' #### ');
    stamp(19,5,' ###','  # ',' #  ','### ');
 }
 if(i===4){
    // Tiny wooden tub, whipped soap foam and floating bubbles.
    closed(false);
    stamp(0,16,
     '  ##                ##',
     ' #ww#   ##    ###  #ww#',
     '##wpw###ww####www##wwpw#',
     '#wwwwwwwwwwwwwwwwwwwwww#',
     '.######################.',
     '..#yy#yyy#yyyy#yyy#yy#..',
     '...#y#yyy#yyyy#yyy#y#...',
     '....################....');
    stamp(18,8,' ###','#wpp#','#pwp#','#ppp#',' ###');
    stamp(0,10,' ##','#ww#','#wp#',' ##');
    stamp(17,2,' ##','#ww#','#wp#',' ##');
 }
 if(i===5){
    closed(false);
    // Golden fish, tucked between the front flippers.
    stamp(0,16,
    '..#wpppwww#ww#wwwpppw#..',
    '...#wwww######wwwwww#...',
    '...#ww##wyyyyy##ww####..',
    '....##wy#yyyyyyy##yyy#..',
    '...##yyyyy#yy#yyyyyy#...',
    '..#ww##yyyyyyy##w#yyy#..',
    '..#ppw#########wpp####..',
    '...################.....');
 }
 return canvas.map(row=>row.join(''));
}
const sets={};
for(const name of ['mint','berry','sora']){
 sets[name]=Array.from({length:6},(_,i)=>pose(name,i));
 const friend = ['mint','berry','sora'].indexOf(name);
 for (let d=0;d<fitting.outfits.length;d++) sets[name].push(fitting.tailored(sets[name][0],d,friend));
 for(const f of sets[name])
 if(f.length!==24||f.some(row=>!/^[.wp#ycvgst]{24}$/.test(row)))throw Error('Bad cel');
}
fs.writeFileSync(new URL('pals.json',import.meta.url),JSON.stringify(sets,null,2)+'\n');
proof(Object.values(sets),6);
