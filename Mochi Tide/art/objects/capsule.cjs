// Small heart-stamped capsule. Frames 0/1 rock, frame 2 opens.
module.exports=[-1,1,0].map((d,i)=>{
 const rows=Array.from({length:24},()=>Array(24).fill('.'));
 for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){
   let radius=x*x+y*y;
   if(radius>73)continue;
   let c=radius>52?'#':y===0?'#':y<0?'w':y===1?'w':'p';
   if(y<0&&radius<=52&&(x>3||x===-5&&y<-1||y===-6))c='p';
   rows[y+12+(d?0:y<=0?-3:3)][x+11+d]=c;
 }
 const stamp=(x,y,lines)=>lines.forEach((line,j)=>[...line].forEach((c,k)=>{if(c!=='.')rows[y+j][x+k]=c}));
 if(i===2){stamp(7,7,['..##.##..','.#pp#pp#.','#pwppppp#','#ppppppp#','.#ppppp#.','..#ppp#..','...#p#...','....#....']);stamp(0,4,['.p.','pwp','.p.']);stamp(20,15,['.p.','pwp','.p.'])}
 else stamp(8+d,9,['..###..','.#####.','##wpwp#','#ppppp#','.#ppp#.','..#p#..','...#...']);
 stamp(i===1?2:18,i===1?1:3,['..w..','.wpw.','wpppw','.wpw.','..w..']);
 return rows.map(r=>r.join(''))
})
