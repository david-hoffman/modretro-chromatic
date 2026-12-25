const fs=require('node:fs'), zlib=require('node:zlib');
function png(file,w,h,color,zoom=1){
  const u32=i=>{const a=Buffer.alloc(4);a.writeUInt32BE(i>>>0);return a};
  function chunk(key,data){
    let b=Buffer.concat([Buffer.from(key),data]), c=-1;
    for(const i of b){c^=i;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}
    return Buffer.concat([u32(data.length),b,u32(~c)])
  }
  let row=3*w*zoom+1, raw=Buffer.alloc(row*h*zoom);
  for(let y=0;y<h*zoom;y++)for(let x=0;x<w*zoom;x++){
    const hex=color(Math.floor(x/zoom),Math.floor(y/zoom));
    if(!hex||hex.length!==6)throw Error('Missing color at '+[x,y]+': '+hex);
    raw.writeUIntBE(parseInt(hex,16),y*row+1+x*3,3);
  }
  fs.writeFileSync(file,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u32(w*zoom),u32(h*zoom),Buffer.from([8,2,0,0,0])])),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]))
}
module.exports={png,bg:['e0f8cf','86c06c','306850','071821'],obj:{'.':'65ff00','#':'071821','p':'86c06c','w':'e0f8cf','y':'86c06c'}};
