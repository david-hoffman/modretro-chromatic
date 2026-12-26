// The puffers telegraph their next big breath by squeezing their eyes shut.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {png,obj}=require('../pixels.cjs');
const digest=(v,a='sha256')=>crypto.createHash(a).update(v).digest('hex');
const id=k=>digest('mochi tide/puffer/'+k).slice(0,32).replace(/(.{8})(.{4}).(.{3}).(.{3})(.{12})/,'$1-$2-4$3-a$4-$5');
const palette=['FFFBE6','FF545E','E33D67','391D41']
const name='Puffer coral'
const colors={_resourceType:'palette',id:id('palette'),name,colors:palette,defaultName:name,defaultColors:palette}
fs.writeFileSync(__dirname+'/puffer_palette.gbsres',JSON.stringify(colors,null,2)+'\n')
function pose(size,dy=0,blink=false){
 const body=[
 [ "........","........","...#...#","...##.##","...#p#pp","..#ppppp","..#ppppp",".##ppppp",".#wppppp",".##pppp#","..#pww#w","...#www#","...##www","...#.###","........","........"],
 [ ".......#","..#...##","..##.##p","..#p#ppp","..#ppppp",".#pppppp",".#pppppp","##pppppp","#wppppp#","##pwww#w",".#wwwww#","..#wwwww","..##www#","..#p###.","..#.....","........"],
 [ ".#.....#",".##...##",".#p###wp","..#ppppp",".#pwpppp",".#pppppp","##pppppp","#wpppppp","#wppppp#","##pwww#w",".#wwwww#",".#wwwwww","..#wwwww",".#p##www",".##..###",".#......"]
 ][size].slice()
 const y=[6,5,5][size],x=[3,2,2][size]
 const pupil=blink?['#pp','p##','#pp']:['#pp','w##','w##']
 for(let j=0;j<3;j++)body[y+j]=body[y+j].slice(0,x)+pupil[j]+body[y+j].slice(x+3)
 return body.map((_,i)=>{const r=body[i-dy]||'........';assert.equal(r.length,8);return [...r,...[...r].reverse()]})
}
const artwork=[pose(0,1),pose(0),pose(0,1,true),pose(1),pose(2),pose(2,0,true)]
const order=[0,1,2,3,4,5,4,3]
const filename='puffer.png',file=__dirname+'/../../assets/sprites/'+filename;
const pixel=(x,y)=>artwork[Math.floor(x/16)][y][x%16]
const width=16*artwork.length
png(file,width,16,(x,y)=>obj[pixel(x,y)])
const animations=Array.from({length:8},(_,i)=>({id:id('anim'+i),frames:(i===0?order:[null]).map((a,f)=>({
 id:id('frame/'+i+'/'+f),tiles:a===null?[]:[0,8].map(x=>({id:id('tile/'+f+'/'+x),x,y:0,sliceX:a*16+x,sliceY:0,flipX:false,flipY:false,palette:0,paletteIndex:7,objPalette:'OBP0',priority:false}))
}))}))
const sprite={_resourceType:'sprite',id:id('sheet'),name:'puffer',symbol:'sprite_puffer',filename,width,height:16,checksum:digest(fs.readFileSync(file),'sha1'),numTiles:artwork.length,canvasOriginX:0,canvasOriginY:0,canvasWidth:16,canvasHeight:16,boundsX:1,boundsY:-6,boundsWidth:14,boundsHeight:14,animSpeed:7,states:[{id:id('state'),name:'',animationType:'fixed',flipLeft:false,animations}]}
fs.writeFileSync(file+'.gbsres',JSON.stringify(sprite,null,2)+'\n')
const paint={'.':'83DEF6',w:palette[0],p:palette[1],'#':palette[3]}
png(__dirname+'/proof.png',width,16,(x,y)=>paint[pixel(x,y)],8)
