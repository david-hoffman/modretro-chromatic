// Sunbeam Cove. Rebuild these three GB Studio sprites with node art/cove/tackle.cjs.
const fs=require('node:fs'),{createHash}=require('node:crypto'),{png,obj}=require('../pixels.cjs')
const hash=(s,alg='sha256')=>createHash(alg).update(s).digest('hex')
const sheet = (name,frames,palettes) => {
  const w=frames[0][0].length,h=frames[0].length,H=Math.ceil(h/16)*16
  const base=__dirname+'/../../assets/sprites/'+name+'.png'
  const at=(i,x,y)=>frames[i]?.[y-(H-h)]?.[x]||'.'
  png(base,w*frames.length,H,(x,y)=>obj[at(Math.floor(x/w),x%w,y)])
  let index=0
  const id=()=>hash('cove/'+name+'/'+index++).slice(0,32).replace(/(.{8})(.{4}).(.{3}).(.{3})(.{12})/,'$1-$2-4$3-a$4-$5')
  const patterns=new Set()
  const cells=frames.map((_,i)=>{
    const tiles=[]
    for(let y=0;y<H;y+=16)for(let x=0;x<w;x+=8){
      let data=''
      for(let a=0;a<16;a++)for(let b=0;b<8;b++)data+=at(i,x+b,y+a)
      if(!/[^.]/.test(data))continue
      patterns.add(data)
      tiles.push({id:id(),x:x+(16-w)/2,y:H-y-16+(16-h)/2,
        sliceX:i*w+x,sliceY:y,flipX:false,flipY:false,palette:0,
        paletteIndex:palettes[i],objPalette:'OBP0',priority:false})
    }
    return {id:id(),tiles}
  })
  const animations=Array.from({length:8},(_,i)=>({id:id(),frames:i?[{id:id(),tiles:[]}]:cells}))
  const meta={_resourceType:'sprite',id:id(),name,symbol:'sprite_'+name,
    states:[{id:id(),name:'',animationType:'fixed',flipLeft:false,animations}],
    numTiles:patterns.size,canvasOriginX:0,canvasOriginY:0,canvasWidth:w,canvasHeight:H,
    boundsX:1,boundsY:-6,boundsWidth:14,boundsHeight:14,animSpeed:9,filename:name+'.png',
    width:w*frames.length,height:H,checksum:hash(fs.readFileSync(base),'sha1')}
  fs.writeFileSync(base+'.gbsres',JSON.stringify(meta,null,2)+'\n')
}
const grid=(w,h,pixel)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>pixel(x,y)).join(''))
const hoops=[0,1,2].map(state=>{
  // Four curved corners keep even a darting fish visible. Gold locks together.
  const frame=grid(24,24,(x,y)=>{
    const a=Math.min(x,23-x),b=Math.min(y,23-y)
    const d=Math.hypot(11.5-a,11.5-b)
    if(d>=12.25 || d<9 || state!==1&&Math.max(a,b)>8)return '.'
    if(d>11.4 || d<9.8)return '#'
    return ((a===3||b===3)&&state!==2)||x+y<9?'w':'p'
  })
  const badge=state===1?['..####..','.#wppw#.','#wp##pw#','#wppppw#','#wp##pw#','.#w##w#.','..####..']:
              state===2?['.##..##.','#ww##ww#','.#wwww#.','..#ww#..','.#wwww#.','#ww##ww#','.##..##.']:[]
  badge.forEach((s,y)=>frame[y]=frame[y].slice(0,8)+s+frame[y].slice(16))
  return frame
})
const meter=[0,1,2,3].map(score=>{
  const full=['.##.##.','#wp#pp#','#ppppp#','#ppppp#','.#ppp#.','..#p#..','...#...']
  const empty=['.##.##.','#ww#ww#','#wwwww#','#wwwww#','.#www#.','..#w#..','...#...']
  return grid(32,16,(x,y)=>{
    const i=Math.floor((x-3)/9), j=(x-3)%9
    const mark=(i<score?full:empty)[y-4]?.[j]
    if(mark&&mark!=='.')return mark
    const a=Math.min(x,31-x),b=Math.min(y,15-y)
    if(b<1||a+b<5)return '.'
    if(b===1||a===0||a+b===5)return '#'
    return b===2&&y>8?'p':'w'
  })
})
const bubble=['........','...###..','..#wwp#.','..#wpp#.','..#ppp#.','...###..','........','........']
sheet('pearl_hoop',hoops,[5,3,5])
sheet('catch_meter',meter,[0,0,0,0])
sheet('line_bead',[bubble],[6])
const pal={'.':'31c7dc','#':'382345',w:'fff9ed',p:'ff7992'}
png(__dirname+'/tackle.png',132,44,(x,y)=>{
 const i=Math.floor(x/32)
 const c=y<24?(i===3?bubble[y-8]?.[x%32-8]:hoops[i]?.[y]?.[x%32]):meter[i]?.[y-27]?.[x%32]
 return c==='p'&&i===1&&y<24?'ffbf28':pal[c||'.']
},6)
