// Draw native 24 x 24 cells. Stamps use spaces for unchanged pixels.
import fs from 'node:fs';
import {proof} from './proof.mjs';
function canvas() {return Array.from({length:24},()=>Array(24).fill('.'))}
function draw(buf,x,y,pattern){
  pattern.forEach((row,j)=>Array.from(row).forEach((p,i)=>{
    if (p===' ')return;
    if (x+i<0 || x+i>23 || y+j<0 || y+j>23) throw Error([x+i,y+j]);
    buf[y+j][x+i]=p;
  }));
}
const body = [
'.........########.......',
'.......##wwwwwwww##.....',
'......#wwwwwwwwwwww#....',
'.....#wwwwwwwwwwwwww#...',
'....#wwwwwwwwwwwwwwww#..',
'....#wwwwwwwwwwwwwwww#..',
'...#wwwwwwwwwwwwwwwwww#.',
'...#wwwwwwwwwwwwwwwwww#.',
'...#wwwwwwwwwwwwwwwwww#.',
'...#wwwwwwwwwwwwwwwwww#.',
'...#wwwwwwwwwwwwwwwwww#.',
'...#wwwwwwwwwwwwwwwww#..',
'...#wwwwwwwwwwwwwwwww#..',
'...#wwwwwwwwwwwwwwww#...',
'...#wwwwwwwwwwwwwwww#...',
'....#wwwwwwwwwwwwww#....',
'.....#pwwwwwwwwwww#.....',
'......##pppppppp##......',
'........########........',
];
const tails = [
 [16,['.##','.#w#','.#ww#','##www#','#wwwwww','#ppwwwww','.###pppp','....####']],
 [17,['.##','.#w#','.#ww#','##www#','#wwwwww','#ppppppp','.#######']],
 [14,['.##','.#w#','.#ww#','.#www#','##wwww','#wwwww','#ppwww','.##ppww','...##ppp','.....###']],
 [15,['.##','.#w#','.#ww#','##www#','#wwwww','#ppwww','.##pww','...##ppp','.....###']],
 [17,['.##','.#w#','.#ww#','##www#','#wwwwww','#ppppppp','.#######']],
 [13,['.##','.#w#','.#ww#','.#www#','##wwww','#wwwww','#ppwww','.##ppw','...#pp','....##','......##']],
];
const paws = [
 [7,18,['##  #','#wwww#',' #www#','  #pp#','   ##']],
 [8,19,['##  #','#wwww#',' #www#','  #pp#','   ##']],
 [8,18,['##  #','#wwww##',' #wwwww#','  #pppp#','   ####']],
 [5,18,['  ##  #',' #wwww#','#wwww#','#ppp#',' ###']],
 [5,17,['  ##  #',' #wwww#','#wwww#','#ppp#',' ###']],
 [6,17,['##   #','#wwwww#',' #wwww#','  ###p#','     #']],
];
function hero(pose,hat) {
 let a=canvas();
 let dy=[0,1,0,1,-1,0][pose];
 let torso = body.map((row,i)=>i>1&&i<16?row.replace('#w','.#'):row);
 if (dy===1) torso.splice(13,1);
 if (dy===-1) torso.splice(12,0,torso[12]);
 draw(a,0,5+dy,torso);
 draw(a,0,...tails[pose]);
 draw(a,...paws[pose]);
 if (pose===1) draw(a,9,12+dy,['###      ###']);
 else draw(a,9,10+dy,[' ##      ## ','#w#      #w#','###      ###',' ##      ##']);
 if (pose===5) draw(a,13,13+dy,[' ###','  #',' ###',' #p#','  #']);
 else draw(a,13,13+dy,[' ###','  #','# # #',' # #']);
 // Extend the far flipper in flight.
 if (pose===4) draw(a,19,16,['  ##',' #ww#',' www#',' #pp#','  ##']);
 if (pose===5) draw(a,18,18,['  ##',' www#',' www#',' #pp#','  ##']);
 draw(a,6,14+dy,[' ppp',' ppp']);
 draw(a,19,14+dy,['pp','pp']);
 draw(a,2,14+dy,['  ##','      ','  ###']);
 draw(a,21,14+dy,[' ##','   ',' ##']);
 if (hat==='crown') draw(a,7,1+dy,['     #','##  #y#  ##','#y##yyy##y#','#wwyyyyyyy#',' #yypyyyp#',' #yyyyyyy#','  #######']);
 if (hat==='sakura') draw(a,4,2+dy,['   ###','  #wwp#','##wpppp##','#wppyypp#','#pppyypp#',' #ppppp#',' #pp#pp#','  ## ##']);
 if (hat==='spots') draw(a,6,6+dy,['     pp  pp','   p ppp  p','  pp  pp','  pp     pp','p','p']);
 return a.map(row=>row.join(''))
}
const sets = {};
for (const hat of ['mochi','sakura','crown','spots']) sets[hat]=Array.from({length:6},(_,k)=>hero(k,hat));
function friend(name,blink) {
 let a=canvas();
 const face=[
 '........########........',
 '......##wwwwwwww##......',
 '.....#wwwwwwwwwwww#.....',
 '....#wwwwwwwwwwwwww#....',
 '...#wwwwwwwwwwwwwwww#...',
 '..#wwwwwwwwwwwwwwwwww#..',
 '..#wwwwwwwwwwwwwwwwww#..',
 '..#wwwwwwwwwwwwwwwwww#..',
 '..#wwwwwwwwwwwwwwwwww#..',
 '..#wwwwwwwwwwwwwwwwww#..',
 '..#wwwwwwwwwwwwwwwwww#..',
 '...#wwwwwwwwwwwwwwww#...',
 '...#wwwwwwwwwwwwwwww#...',
 '....#wwwwwwwwwwwwww#....',
 '....#wwwwwwwwwwwwww#....',
 '....#wwwwwwwwwwwwww#....',
 '.....##pppppppppp##.....',
 '.......##########.......',
 ];
 draw(a,0,6,face);
 draw(a,1,18,['   ##  #','  #wwww#',' #wwww#','#wwww#','#ppp#',' ###']);
 draw(a,15,18,['#  ##','#wwww#',' #wwww#','  #wwww#','   #ppp#','    ###']);
 draw(a,0,15,['##  ppp          ppp  ##','    ppp          ppp',' ##                  ##']);
 draw(a,9,14,['  ##','  ##',' #  #','  ##']);
 if(blink)draw(a,6,13,[' #        #','# #      # #']);
 else draw(a,6,11,[' ##      ## ','#w#      #w#','###      ###',' ##      ## ']);
 if(name==='berry')draw(a,1,3,[' ##     ##','#wp#   #wp#','#wpp###ppp#','#ppp#y#ppp#','#ppp###ppp#',' ###   ###']);
 if(name==='mint')draw(a,6,1,['         ##','  ##   ##pp#',' #pp# #pppp#',' #wpp##ppp#','  ###p####','     #'])
 if(name==='pudding')draw(a,5,0,['      ##','     #pp#','   #######','  #ppppppp#','  #wppypyy#',' #wyyyyyyyy#',' #yyyyyyyyy#','  #########']);
 if(name==='sora')draw(a,6,1,['  ########',' #wwwwwwww#','#wwwwyywwww#','#wwwwyywwww#',' #pppppppp#',' #pppyyppp#','  ########']);
 return a.map(row=>row.join(''))
}
for (const name of ['berry','mint','pudding','sora'])sets[name]=[friend(name,false),friend(name,true)];
for(const frames of Object.values(sets)) for(const frame of frames) if(frame.length!==24||frame.some(row=>!/^[.#wpy]{24}$/.test(row)))throw Error('Unexpected dimensions');
fs.writeFileSync(new URL('./seals.json',import.meta.url),JSON.stringify(sets,null,2)+'\n');
proof([...Object.values(sets).slice(0,4),Object.values(sets).slice(4).flat()],5);
