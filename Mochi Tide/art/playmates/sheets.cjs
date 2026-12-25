// New native 8 x 16 object pairs. Each character here is a single hardware pixel.
const fs=require('node:fs'),crypto=require('node:crypto'),{png,obj}=require('../pixels.cjs');
const imports=[],dir=__dirname+'/';
const hash=(s,alg='sha256')=>crypto.createHash(alg).update(s).digest('hex');
function sheet(key,frames,pal,options={}){
 let n=0;
 const uid=()=>hash(key+'-voyage-'+n++).slice(0,32).replace(/(.{8})(.{4}).(.{3}).(.{3})(.{12})/,'$1-$2-4$3-a$4-$5');
 const h=options.h||16,w=options.w||16,H=Math.ceil(h/16)*16,W=w*frames.length;
 const at=(i,x,y)=>frames[i]?.[y-(H-h)]?.[x]||'.';
 const filename=key+'.png';
 png(dir+filename,W,H,(x,y)=>obj[at(Math.floor(x/w),x%w,y)]);
 const patterns=new Set();
 function frame(i){
  const tiles=[];
  if(i!=null)for(let y=0;y<H;y+=16)for(let x=0;x<w;x+=8){
   let data='';for(let v=y;v<y+16;v++)for(let u=x;u<x+8;u++)data+=at(i,u,v);
   if(!/[^.]/.test(data))continue;
   patterns.add(data);
   tiles.push({id:uid(),x:x+(16-w)/2,y:H-y-16+(options.shift||0),sliceX:i*w+x,sliceY:y,flipX:false,flipY:false,palette:0,paletteIndex:data.includes("y")?3:(pal[i]??pal[0]),objPalette:'OBP0',priority:false});
  }
  return {id:uid(),tiles}
 }
 const anims=options.anims||[frames.map((_,i)=>i)];
 const animations=Array.from({length:8},(_,i)=>({id:uid(),frames:(anims[i]||[null]).map(frame)}));
 const meta={_resourceType:'sprite',id:uid(),name:key,symbol:'sprite_'+key,states:[{id:uid(),name:'',animationType:options.type||'fixed',flipLeft:!!options.type,animations}],numTiles:patterns.size,canvasOriginX:0,canvasOriginY:0,canvasWidth:w,canvasHeight:H,boundsX:1,boundsY:-6,boundsWidth:14,boundsHeight:14,...options.bounds,animSpeed:9,filename,width:W,height:H,checksum:hash(fs.readFileSync(dir+filename),'sha1')};
 fs.writeFileSync(dir+filename+'.gbsres',JSON.stringify(meta,null,2));
 imports.push({assetPath:'assets/sprites/'+filename,sourcePath:'art/playmates/'+filename,kind:'sprite',sprite:{profile:'native_metadata',metadataPath:'art/playmates/'+filename+'.gbsres',sourceSha256:hash(fs.readFileSync(dir+filename)),metadataSha256:hash(fs.readFileSync(dir+filename+'.gbsres'))}})
}
const pals=require('./pals.json');
for(const key of ['mint','sora','berry'])sheet('pal_'+key,pals[key],[0],{h:24,w:24});
const pointer=['...##########','..#wwwwwwwwww#','..#wppppppppw#','..#wpwwppwwpw#','..#wpwwwwwwpw#','..#wppwwwwppw#','..#wpppwwpppw#','..#wwwwwwwwww#','...###wwww###','.....#wwww#','......#ww#','.......##'];
const hold=['.....######','....#wwwwww#','...#wwwwwwww#','..#ww#wwww#ww#','..#ww#wwww#ww#','..#www####www#','...#wwwwwwww#','....##wwww##','......####','....p..pp..p','.....p.pp.p','.......pp'];
sheet('heartpin',[pointer,hold],[5,3]);
const duck=['..####','.#wwpp#','.#pp#p#','.#pppp##','..#pp#','.##pp##','#wppppp#','#ppwwwp#','.#pppp#','..####'];
sheet('ducktoy',[['','','',...duck],['','',...duck]],[3],{w:8,bounds:{boundsWidth:8,boundsX:4}});
fs.writeFileSync(dir+'imports.json',JSON.stringify(imports,null,2));
