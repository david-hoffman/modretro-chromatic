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
   tiles.push({id:uid(),x:x+(16-w)/2,y:H-y-16+(options.shift||0),sliceX:i*w+x,sliceY:y,flipX:false,flipY:false,palette:0,paletteIndex:pal[i]??pal[0],objPalette:'OBP0',priority:false});
  }
  return {id:uid(),tiles}
 }
 const anims=options.anims||[frames.map((_,i)=>i)];
 const animations=Array.from({length:8},(_,i)=>({id:uid(),frames:(anims[i]||[null]).map(frame)}));
 const meta={_resourceType:'sprite',id:uid(),name:key,symbol:'sprite_'+key,states:[{id:uid(),name:'',animationType:options.type||'fixed',flipLeft:!!options.type,animations}],numTiles:patterns.size,canvasOriginX:0,canvasOriginY:0,canvasWidth:w,canvasHeight:H,boundsX:1,boundsY:-6,boundsWidth:14,boundsHeight:14,...options.bounds,animSpeed:9,filename,width:W,height:H,checksum:hash(fs.readFileSync(dir+filename),'sha1')};
 fs.writeFileSync(dir+filename+'.gbsres',JSON.stringify(meta,null,2));
 imports.push({assetPath:'assets/sprites/'+filename,sourcePath:'art/voyage/'+filename,kind:'sprite',sprite:{profile:'native_metadata',metadataPath:'art/voyage/'+filename+'.gbsres',sourceSha256:hash(fs.readFileSync(dir+filename)),metadataSha256:hash(fs.readFileSync(dir+filename+'.gbsres'))}})
}
const star=['.......##','......#ww#','......#wp#','.....#wppp#','.####wppppp####','#wwwwpppppppppp#','#wppppppppppppp#','.#ppp#pppp#ppp#','..#pp#pppp#pp#','...#pppppppp#','...#pppppppp#','..#pppp##pppp#','..#pp##..##pp#','..###......###'];
sheet('merit',[star,['',...star]],[3]);
const dim=['','.....######','....#pppppp#','...#p######p#','..#p#......#p#','.#p#........#p#','.#p#........#p#','..#p#......#p#','...#p#....#p#','....#p#..#p#','.....#p##p#','......#pp#','.......##'];
const gem=['','.....######','....#wwwwpp#','...#wwpwwppp#','..#wwpwwppppp#','.#wwpwwwwppppp#','.#pppwwwpppppp#','..#pppwpppppp#','...#ppwppppp#','....#pppppp#','.....#pppp#','......#pp#','.......##'];
sheet('crystal',[dim,gem],[2,3]);
const cursor=Array.from({length:24},(_,y)=>Array.from({length:24},(_,x)=>{
 const i=Math.min(x,23-x),j=Math.min(y,23-y);
 if(i>7||j>7||i+j>8||Math.min(i,j)>3)return '.';
 return i+j<2||i===0||j===0||i===3&&j>=3||j===3&&i>=3?'#':(Math.min(i,j)===1?'w':'p')
}).join(''));
sheet('focus',[cursor],[5],{w:24,h:24,shift:-4});
const lamp=['....########','...#wwwwwwww#','....########','...#ppwppppp#','..#ppwwpppppp#','..#ppwwpppppp#','..#ppwppppppp#','..#ppwppppppp#','..#pppppppppp#','...#pppppppp#','....########','....#wwwwww#','.....######','.......##','......#pp#','......#pp#'];
sheet('beacon',[lamp,lamp.map((s,i)=>i>3&&i<10?s.replace('ppppp','wwwww'):s)],[5,3]);
const pup=['.........######','......###wwwwww###','....##wwwwwwwwwwww##','...#wwwppppppppppppp#','..#wwpppppppppppppppp#','..#wppppp######pppppp#','.#wwppp##wwwwww##ppppp#','.#wwpp#wwwwwwwwww#pppp#','#wwpp#wwwwwwwwwwww#pppp#','#wwpp#ww##wwww##ww#pppp#','#wpp#www#wwwwww#www#ppp#','#ppp#www##w##w##www#ppp#','#ppp#wppwww##wwwppw#ppp#','#ppp#wwwww#ww#wwwww#ppp#','. #pp#wwwwwwwwwwwwww#pp#'.replace(' ',''),'.#pp#ww#wwwwwwww#ww#pp#','..#pp##wwwwwwwwww##pp#','..#pppp##########pppp#','...#pppppppppppppppw#','....##ppppppppppww##','......###pppppp###','.........######'];
sheet('pup',[['','',...pup],['',...pup]],[6],{w:24,h:24,bounds:{boundsX:0,boundsY:-12,boundsWidth:16,boundsHeight:20}});
const lift=['','','','','','','','########################','#wwwwwwwwwwwwwwwwwwwwww#','#wppppppppppppppppppppw#','#wp#pppp#pppppp#pppp#pw#','.##wwppppp#ww#pppppww##','...##################','.....#ppp#....#ppp#','......###......###'];
sheet('raft',[lift],[1],{w:24,bounds:{boundsX:-4,boundsY:-1,boundsWidth:24,boundsHeight:7}});
const float=['.......#','.......#','.......#','......###','.....#www#','....#wwppp#','....#wpppp#','....#######','....#wwwww#','.....#www#','.ww...###...ww','...www...www','......www'];
sheet('float',[float,['',...float],['.....w...w','..w..w...w..w','...w.......w','.......#','......###','.....#ppp#','....#wwppp#','....#######','..ww#wwwww#ww','....wwwwwww','......www']],[5]);
const line=Array.from({length:32},()=>Array(48).fill('.'));
for(let x=1;x<47;x++){
 let y=x<24?17-Math.round(x*.66):1+Math.round(29*((x-24)/22)**2);
 for(let j=0;j<(x>33?3:2);j++)if(y+j<32)line[y+j][x]=x<24?(j?'#':'p'):j===0?'#':'w';
}
sheet('rod',[line.map(r=>r.join(''))],[7],{w:48,h:32});
fs.writeFileSync(dir+'imports.json',JSON.stringify(imports,null,2));
