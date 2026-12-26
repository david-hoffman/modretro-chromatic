// Lantern festival. Build all of the native metasprites and stage cues with art/game.cjs.
const fs=require('node:fs'), {createHash}=require('node:crypto'), assert=require('node:assert/strict');
const {png,obj}=require('../pixels.cjs');
const sky=require('./ending.cjs'), bg=require('./palette.json');
const sheetColors=[
  ['FFFCEF','FF799D','FFAC69','FFE16A'], // plum blossom and gold
  ['FCFFFF','52ECF9','84E8FA','AE86FA'], // ice and lilac
  ['FFF8F0','FFD252','FF719D','FF7796'], // golden willow
  ['FFFFFF','6BF9BB','84E8FA','FFF085'], // sea glass
  ['FFFCF4','FF719D','FFBDCE','242045'], // pup
];
function canvas(w,h){
  const rows=Array.from({length:h},()=>Array(w).fill('.'));
  function put(x,y,ink){if(x>=0&&x<w&&y>=0&&y<h)rows[y][x]=ink}
  function stamp(x,y,pattern){pattern.split('/').forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')put(x+i,y+j,c)}))}
  return {rows,put,stamp};
}
// Launch, bloom, then drift under gravity. Opposite embers share reflected
// 8x16 hardware tiles, including across color variants of the same burst.
function fire(frame,heart=false){
  const {rows,stamp,put}=canvas(40,48)
  if(frame===0)return rows;
  if(frame<=5){
    const x=[0,18,19,21,21,19][frame],y=[0,43,36,30,26,23][frame]
    for(let j=1;j<16;j++)if(j<7||j%3===0)put(x+(j>6?(frame+j)%3-1:0),y+j,j<6?'#':'p')
    stamp(x-2,y-2,'..p../.pwp./pwwwp/.pwp./..p..')
    return rows
  }
  const step=frame-6
  function symmetric(x,y,c){
    const px=Math.round(Math.abs(x)-.5),py=Math.round(y+22)
    put(19-px,py,c);put(20+px,py,c)
  }
  const radius=[3,7,11,15,17,19,19,19,19,19][step]
  const drop=Math.max(0,step-4)
  if(!heart)for(let n=0;n<9;n++){
    const angle=(n+.5)*Math.PI/9
    const point=(r,c,z=0)=>symmetric(.5+r*Math.sin(angle),r*Math.cos(angle)+drop*drop*.41+z,c)
    const r=radius*(n%2?.89:1)
    for(let j=0;j<Math.min(r,3+step);j++){
      if(step>=5&&j%2||step>=7&&j>2||step>=8&&n%2===1||step===9&&n%3>0)continue
      point(r-j,j===0?'w':j<3?(n%2?'#':'p'):(n%2?'p':'#'))
    }
    if(step===3||step===5){point(r,'p',1);point(r,'#',-1)}
    if(step>2&&step<8){
      const a=angle+Math.PI/18
      symmetric(.5+r*.57*Math.sin(a),r*.57*Math.cos(a)+drop*drop*.4,(step+n)%3?'#':'w')
    }
  }
  if(heart)for(let n=0;n<34;n++){
    const t=n*Math.PI/33,rx=Math.sin(t)**3,ry=(-13*Math.cos(t)+5*Math.cos(2*t)+2*Math.cos(3*t)+Math.cos(4*t)-2)/16
    if(step>=6&&n%2||step===8&&n%4||step===9&&n%6)continue
    symmetric(.5+radius*rx,radius*ry+drop*drop*.4,n%6===0?'w':'p')
    if(step<7)symmetric(.5+(radius-1)*rx,(radius-1)*ry,'#')
    if(step>=3&&step<8&&n%4===0)symmetric(.5+(radius-5)*rx,(radius-5)*ry,'w')
  }
  if(step<6){
    if(heart)stamp(15,19,'.ppp..ppp./ppwwppwwpp/pppppppppp/.pppppppp./..pppppp../...pppp.../....pp....')
    else stamp(16,18,'...ww.../...ww.../..pwwp../.ppwwpp./wwwwwwww/.ppwwpp./..pwwp../...ww.../...ww...')
  }
  return rows
}
// Six pearl comets expand around a five-point star after clearing every bonus.
function pearls(step){
  const {rows,put,stamp}=canvas(40,48)
  const radius=step===0?10:16
  for(let i=0;i<6;i++){
    const angle=((step-1)/12+i/3)*Math.PI
    const x=Math.round(19.5+Math.cos(angle)*radius),y=Math.round(23+Math.sin(angle)*radius)
    if(step>0)stamp(x-2,y-2,'.ppp./pwwwp/pwwwp/#pwp#/.###.')
    else stamp(x-1,y-1,'.w./www/.w.')
  }
  const star=['.......w.......','......www......','......wpw......','.....wpppw.....','wwwwwpppppwwwww','.wpppppppppppw.','..wpppppppppw..','...wpppppppw...','....wpppppw....','...wpppppppw...','...wpppwpppw...','...wppw.wppw...','..wpww...wwpw..','..ww.......ww..']
  if(step>0)stamp(12,16,star.join('/'))
  else stamp(17,20,'..w../..w../wwwww/..w../..w..')
  return rows
}
function expression(pose){
  const {rows,stamp,put}=canvas(32,16)
  if(!pose)return rows
  for(let x of [7,25]){
    if(pose===3&&x===7)continue
    for(let i=-3;i<=3;i++)for(let j=1;j<=9;j++)put(x+i,j,'w')
    stamp(x-3,4,pose===1?'......./.#####./.......':'..###../.##.##./##...##/#.....#')
  }
  return rows
}
function love(step){
  const {rows,stamp}=canvas(16,16)
  if(step===1)stamp(6,11,'p.p/ppp/.p.')
  if(step===2)stamp(5,8,'.pp.pp./ppppppp/ppppppp/.ppppp./..ppp../...p...')
  if(step===3||step===4)stamp(3,step===3?5:2,'.ppp..ppp./ppwwpppppp/pppppppppp/pppppppppp/.pppppppp./..pppppp../...pppp.../....pp....')
  if(step===5)stamp(3,1,'.pp....pp./p........p/........../.p......p./....ww..../....ww....')
  if(step===6)stamp(2,0,'..w....w../.www..www./..w....w..')
  return rows
}
function sprite(name,source,variants,uid){
  const w=source[0][0].length,h=source[0].length,filename=name+'.png',path='assets/sprites/'+filename
  const stride=Math.min(source.length,10),width=stride*w,height=Math.ceil(source.length/stride)*h
  png(path,width,height,(x,y)=>obj[source[Math.floor(y/h)*stride+Math.floor(x/w)]?.[y%h][x%w]??'.'])
  const hash=createHash('sha1').update(fs.readFileSync(path)).digest('hex')
  const unique=new Set(),id=k=>uid('festival/'+name+'/'+k)
  function frame(i,index){
    const tiles=[]
    if(i!==null)for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=8){
      const bits=source[i].slice(y,y+16).map(row=>row.slice(x,x+8).join(''))
      if(!/[^.]/.test(bits.join('')))continue
      const xflip=bits.map(row=>[...row].reverse().join(''))
      unique.add([bits.join(''),xflip.join(''),bits.reverse().join(''),xflip.reverse().join('')].sort()[0])
      const key='frame/'+index+'/'+x+'/'+y
      tiles.push({id:id(key),x:x+(16-w)/2,y:h-y-16,sliceX:i%stride*w+x,sliceY:Math.floor(i/stride)*h+y,
       flipX:false,flipY:false,palette:0,paletteIndex:variants[index][1],objPalette:'OBP0',priority:false})
    }
    return {id:id('frame/'+index),tiles}
  }
  const animations=Array.from({length:8},(_,i)=>({id:id('animation/'+i),
    frames:i?[frame(null,'empty'+i)]:variants.map(([n],j)=>frame(n,j))}))
  const meta={_resourceType:'sprite',id:id('sprite'),name,symbol:'sprite_'+name,filename,width,height,checksum:hash,
    numTiles:unique.size,canvasWidth:w,canvasHeight:h,canvasOriginX:0,canvasOriginY:0,boundsX:1,boundsY:-6,
    boundsWidth:14,boundsHeight:14,animSpeed:255,states:[{id:id('state'),name:'',animationType:'fixed',flipLeft:false,animations}]}
  fs.writeFileSync(path+'.gbsres',JSON.stringify(meta,null,2)+'\n')
  return {meta,source,variants,w,h}
}
function sheets(uid){
  const fireworks=Array.from({length:26},(_,i)=>fire(i>=16?i-10:i,i>=16))
  for(let i=0;i<5;i++)fireworks.push(pearls(i))
  const frames=[[0,0]]
  for(let color=0;color<4;color++)for(let f=1;f<=15;f++)frames.push([f,color])
  for(let f=16;f<26;f++)frames.push([f,0])
  for(let f=16;f<26;f++)frames.push([f,1])
  for(let f=26;f<31;f++)frames.push([f,2])
  return {
    glow:sprite('hanabi',fireworks,frames,uid),
    cheer:sprite('cheer',[0,1,2,3].map(expression),[0,1,2,3].map(i=>[i,4]),uid),
    love:sprite('flutter',[0,1,2,3,4,5,6].map(love),[0,1,2,3,4,5,6].map(i=>[i,0]),uid)
  }
}
// Use a single actor's update script so the timeline stays in sync while
// the Start button remains independent of all waits and animations.
const cast={
  west:['glow',3,5], east:['glow',15,6], center:['glow',9,5],
  smile:['cheer',9,10], kissL:['love',5,8], kissR:['love',13,8]
}
function choreography(bonus=false){
  const cues=[]
  const at=(t,key,frame,sound)=>cues.push({t,key,frame,sound})
  function shell(key,t,color,heart=false){
    const lengths=[3,3,3,4,4,3,3,4,5,5,6,6,6,7,8]
    for(let f=1;f<=15;f++){
      const idx=heart&&f>5?55+f+10*color:f+15*color
      at(t,key,idx,f===6?(heart?'star':'pop'):undefined)
      t+=lengths[f-1]
    }
    at(t,key,0)
  }
  function cheer(t,pose){
    at(t,'smile',1);at(t+4,'smile',pose);at(t+30,'smile',1);at(t+34,'smile',0)
    for(const [i,key] of ['kissL','kissR'].entries())for(let j=0;j<=6;j++)at(t+4+i*8+j*5,key,(j+1)%7)
  }
  // First salute, crossing volleys, a heart, and a synchronized double finale.
  if(bonus){
    shell('west',0,0,true);shell('east',0,1,true);cheer(19,2)
    for(let i=0;i<10;i++)at(70+i*6,'center',81+[0,1,2,3,4,1,2,3,4,0][i],i===1?'prize':undefined)
    at(130,'center',0);cheer(85,3)
    return cues.sort((a,b)=>a.t-b.t)
  }
  shell('west',0,0);shell('east',29,1);cheer(39,2)
  shell('center',81,2);shell('west',110,3);cheer(135,3)
  shell('east',160,0);shell('center',201,0,true);cheer(216,2)
  shell('west',252,1);shell('east',275,2);cheer(300,3)
  shell('west',350,0);shell('east',350,3);cheer(372,2)
  shell('center',437,0,true);cheer(449,2)
  return cues.sort((a,b)=>a.t-b.t)
}
const period=530,encore=146
// Screen proof and strict checks for the 40 object and ten-per-line limits.
function inspect(assets,cues,proof){
  cues=cues.concat(choreography(true).map(c=>({...c,t:c.t+period})))
  const states=Object.fromEntries(Object.keys(cast).map(k=>[k,0]))
  const samples=[]
  let peak=0,scan=0
  let bytes=0
  for(const t of Array.from({length:period+encore},(_,i)=>i)){
    for(const c of cues)if(c.t===t)states[c.key]=c.frame
    const rows=Array(144).fill(0)
    let count=0
    const pixels=proof&&[10,30,51,60,121,153,225,236,281,380,563,621].includes(t)?sky.map(row=>[...row]):null
    for(const [key,[asset,x,y]] of Object.entries(cast)){
      const a=assets[asset],i=states[key],left=x*8+8-a.w/2,top=y*8+8-a.h
      const [frame,pal]=a.variants[i]
      for(const tile of a.meta.states[0].animations[0].frames[i].tiles){
        count++
        for(let j=0;j<16;j++)rows[y*8-8-tile.y+j]++
      }
      if(pixels)a.source[frame].forEach((r,v)=>r.forEach((c,u)=>{
        if(c!=='.')pixels[top+v][left+u]=sheetColors[pal][{w:0,p:1,'#':3}[c]]
      }))
    }
    if(pixels)samples.push(pixels)
    peak=Math.max(peak,count);scan=Math.max(scan,...rows)
  }
  const background=new Set()
  for(let y=0;y<18;y++)for(let x=0;x<20;x++){
    const p=bg.palettes[bg.map[y][x]]
    background.add(sky.slice(y*8,y*8+8).map(row=>row.slice(x*8,x*8+8).map(c=>p.indexOf(c)).join('')).join(''))
  }
  const counts=Object.values(assets).map(a=>a.meta.numTiles)
  const available=192-Math.ceil(Math.max(0,background.size-256)/2)
  console.log('Festival tiles',background.size,'sprite pairs',counts,'+4 player, limit',available,'peak',peak,scan)
  assert(background.size<=384&&counts.reduce((a,b)=>a+b,4)<=available)
  assert(peak<=40&&scan<=10,'Sprite budget exceeded')
  if(proof)png(__dirname+'/proof.png',480,576,(x,y)=>samples[Math.floor(y/144)*3+Math.floor(x/160)][y%144][x%160],2)
}
module.exports=({zone,spr,writeScene,ev,num,save,sound,go,wait,setFrame,vanish,read,write,rle,uid,seq,when})=>{
  const assets=sheets(uid), cues=choreography()
  inspect(assets,cues,process.argv.includes('--review'))
  const image='assets/backgrounds/Festival.png'
  fs.copyFileSync(__dirname+'/manual.png',image)
  write(image,{...read(image),tileColors:rle(bg.map.flat())})
  const {s,actor,id}=zone(3,'Festival','ending','TOPDOWN',[0,264])
  s.playerSpriteSheetId=spr('focus')
  s.collisions=rle(Array(360).fill(15))
  s.spritePaletteIds=[...s.spritePaletteIds]
  for(const [i,colors] of sheetColors.entries()){
    const name='Festival spark '+(i+1),pid=uid('festival/ink/'+i)
    write('project/palettes/festival_spark_'+(i+1),{_resourceType:'palette',id:pid,name,colors,defaultName:name,defaultColors:colors})
    s.spritePaletteIds[i]=pid
  }
  function script(cues,duration){
  const timeline=[]
  let clock=0,lastSound=-1
  for(const c of cues){
    if(c.t!==clock)timeline.push(wait(c.t-clock))
    clock=c.t
    timeline.push(setFrame(id(c.key),c.frame))
    if(c.sound&&c.t!==lastSound){
      timeline.push(sound(c.sound));lastSound=c.t
    }
  }
  timeline.push(wait(duration-clock))
  return timeline
  }
  const timeline=[...script(cues,period),when(90,6,script(choreography(true),encore))]
  for(const [key,[asset,x,y]] of Object.entries(cast)){
    const updateScript=key==='west'?seq('festival/show',timeline):[]
    actor(key,assets[asset].meta.name,x,y,[],'',key,{animate:false,animSpeed:255,updateScript})
  }
  const exit=ev('SET_INPUT_SCRIPT',{input:['start'],override:true},{true:[sound('enter'),go(4)]})
  writeScene(3,[vanish('player'),{...save,audioKey:'save'},exit])
}
if(require.main===module){
  process.chdir(__dirname+'/../..')
  const uid=k=>createHash('sha256').update('mt/'+k).digest('hex').slice(0,32)
    .replace(/(.{8})(.{4}).(.{3}).(.{3})(.{12})/,'$1-$2-4$3-a$4-$5')
  inspect(sheets(uid),choreography(),true)
}
