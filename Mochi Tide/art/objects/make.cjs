const {png,obj}=require('../pixels.cjs'), fs=require('node:fs'), crypto=require('node:crypto');
const seals=require('../seals/seals.json');
const dir=__dirname+'/';
const hash=(s,alg='sha256')=>crypto.createHash(alg).update(s).digest('hex');
function uuid(s){return hash(s).slice(0,32).replace(/(.{8})(.{4}).(.{3}).(.{3})(.{12})/,'$1-$2-4$3-a$4-$5')}
seals.capsule=require('./capsule.cjs');
const colors={capsule:5,mochi:0,spots:4,sakura:0,crown:0,berry:5,mint:1,pudding:0,sora:2,minnow:6,salmon:5,starfish:3,chest:3};
const icons={
 minnow:['......##','....##pp##....#','..##pwwwpp#..#p#','.#wpppppppp##pp#','.#w#ppppwppppp#','.#wwwwwwwwp##pp#','..##wwwww##..#p#','....#####.....#'],
 salmon:['.......###','.....##pp#','...##wpppp##..##','..#wpwppwppp##p#','.#pppwppwpppppp#','.#p#pppppppppp#','.#wwwwwwwwpp##p#','..##wwwww###..##','....##pp#','......##'],
 starfish:['.......#','......#p#....w','.....#pp#...www','...##wwpp##..w','..#wppppppp#..##','.#wpppwppppp##p#','.#p#pwwwpppppp#','.#ppppwppppp##p#','..#wwwwwwwp#..##','...##wwpp##','.....#pp#','......##'],
 chest:['......w.....w...','.....www......w.','..###.w.######..','.#ww########ww#.','#wppp#pppp#pppw#','#wppp#pppp#pppp#','#pppp#pppp#pppp#','######wwww######','#wwww#w##w#wwww#','#p###ww##ww###p#','#p#pp#wwww#pp#p#','#p#ppp####ppp#p#','#p#pppppppppp#p#','#ww##########ww#','.##############.','................']
};
for(const [key,arr] of Object.entries(icons)){
 seals[key]=[0,1].map(f=>Array.from({length:16},(_,y)=>(arr[y-(key==='chest'?0:Math.floor((16-arr.length)/2)+f)]||'').padEnd(16,'.').split('').map((a,x)=>key==='chest'&&f&&y<=1?(x===3||x===10?'w':'.'):a).join('')));
}
const imports=[];
for(const [key,frames] of Object.entries(seals)){
 let n=0;const id=()=>uuid(key+'-mochi-'+n++),player=frames.length===6, small=frames[0].length===16, W=small?16:24,H=small?16:32;
 const layers=frames.some(f=>f.some(s=>s.includes('y')))?2:1;
 const pixel=(i,x,y,l)=>{const a=frames[i][y-(H-W)]?.[x]||'.';return l?(a==='y'?'y':'.'):(a==='y'?'.':a)};
 const filename=key+'.png',width=W*frames.length,height=H*layers;
 png(dir+filename,width,height,(x,y)=>obj[pixel(Math.floor(x/W),x%W,y%H,Math.floor(y/H))]);
 const tiles=new Set();
 function frame(i){
  const list=[];
  if(i!=null)for(let l=0;l<layers;l++)for(let y=0;y<H;y+=16)for(let x=0;x<W;x+=8){
   let bits='';for(let a=0;a<16;a++)for(let b=0;b<8;b++)bits+=pixel(i,x+b,y+a,l);
   if(!/[^.]/.test(bits))continue;tiles.add(bits);
   list.push({id:id(),x:x+(16-W)/2,y:H-y-16,sliceX:i*W+x,sliceY:y+H*l,flipX:false,flipY:false,palette:0,paletteIndex:l?3:colors[key],objPalette:'OBP0',priority:false});
  }
  return {id:id(),tiles:list}
 }
 let anims=player?[[0,0,0,0,0,0,0,0,0,1],[null],[4,4,4,5,5,5],[null],[2,3],[null],[2,3],[null]]:[small?[0,1]:[0,0,0,0,0,0,0,0,1]];
 if(key==="capsule")anims=[[0,1,2]];
 const animations=Array.from({length:8},(_,i)=>({id:id(),frames:(anims[i]||[null]).map(frame)}));
 let meta={_resourceType:'sprite',id:id(),name:key[0].toUpperCase()+key.slice(1),symbol:'sprite_'+key,states:[{id:id(),name:'',animationType:player?'platform_player':'fixed',flipLeft:player,animations}],numTiles:tiles.size,canvasOriginX:0,canvasOriginY:0,canvasWidth:W,canvasHeight:H,boundsX:small?1:0,boundsY:small?-6:-10,boundsWidth:small?14:16,boundsHeight:small?14:18,animSpeed:player?7:15,filename,width,height,checksum:hash(fs.readFileSync(dir+filename),'sha1')};
 fs.writeFileSync(dir+filename+'.gbsres',JSON.stringify(meta,null,2));
 imports.push({assetPath:'assets/sprites/'+filename,sourcePath:'art/objects/'+filename,kind:'sprite',sprite:{profile:'native_metadata',metadataPath:'art/objects/'+filename+'.gbsres',sourceSha256:hash(fs.readFileSync(dir+filename)),metadataSha256:hash(fs.readFileSync(dir+filename+'.gbsres'))}})
}
fs.writeFileSync(dir+'imports.json',JSON.stringify(imports,null,2))
