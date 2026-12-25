// Short original Game Boy effects. Pulse 2 and noise leave the melody and bass running.
// Each .vgm contains only writes to the sound registers used by that effect.
const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')

function pulse(frames, pitch, volume, duty=1, hiss=0, texture=0) {
  return {frames,pitch,volume,duty,hiss,texture}
}
function noise(frames,hiss,texture) {
  return {frames,hiss,texture}
}
const p = pulse, n = noise;
const bank = [
  // A single quick arc. Keep repeated platform jumps light.
  ['jump', [p(1,21,4,2),p(1,26,6,2),p(1,30,7),p(1,33,6),p(1,35,4),p(2,36,2)]],
  // Three coin sizes with different drop shapes and ringing tails.
  ['minnow', [p(1,38,6),p(1,45,7),p(3,49,4)]],
  ['salmon', [p(1,31,7,2),p(2,42,8,2),p(1,39,4),p(3,48,5)]],
  ['gold', [p(1,43,6),p(3,54,7),p(1,53,3,0),p(2,59,6),p(4,58,4)]],
  ['treasure', [p(2,15,8,2,4,0x43),p(1,24,5),p(1,34,4),p(1,42,6),
                p(3,50,7),p(1,49,3,0),p(2,56,5),p(4,55,4,0)]],
  ['lantern', [p(1,23,4,2,3,0x33),p(1,31,5),p(1,39,6),p(3,44,6),p(4,45,4,0)]],
  ['pop', [p(1,51,6,2,2,0x23),p(1,39,8,2),p(1,27,6,2),p(2,18,3,2)]],
  ['roll', [p(2,18,5,2,4,0x52),p(2,23,3),p(1,28,6,2,3,0x36),
            p(2,17,4),p(1,29,5,2,3,0x44),p(2,14,4,2),p(2,25,4),p(3,20,3)]],
  ['prize', [p(1,30,6,0),p(1,38,6),p(1,44,7),p(2,47,5),p(2,46,4),
             p(1,54,7),p(3,58,6),p(4,57,4,0)]],
  ['enter', [p(1,24,4,2),p(1,30,5,2),p(2,35,5),p(3,37,3)]],
  ['star', [p(1,43,7),p(2,54,7),p(2,53,4),p(1,56,5),p(3,61,5),p(4,60,3,0)]],
  ['crystal', [p(1,49,7,2),p(2,55,5),p(3,54,3,0)]],
  ['cursor', [p(1,40,4),p(1,42,2)]],
  // Rod flick, water droplets and a sinking float.
  ['cast', [n(1,3,0x42),n(1,4,0x33),n(1,5,0x23),n(2,4,0x14),n(3,3,0x23)]],
  ['splash', [n(1,5,0x53),n(2,6,0x34),p(1,19,5,2,5,0x24),p(1,28,5,2),
              p(2,36,4,2,3,0x32),p(2,26,4,2),p(3,42,3,2)]],
  ['miss', [p(2,32,5,2),p(1,29,5,2),p(1,25,4,2),p(1,20,4),p(3,16,3)]],
  // Small, tactile sounds for the cottage.
  ['grab', [p(1,22,5,2),p(1,32,5,2),p(2,40,3)]],
  ['drop', [p(1,31,4,2),p(1,22,5,2),p(2,14,3,2)]],
  ['hat', [p(1,29,4,0,2,0x33),p(1,40,6,0),p(1,48,4),p(3,46,3)]],
  ['snack', [p(1,21,4,2,4,0x3b),p(3,13,3,2),p(1,23,5,2,4,0x2d),p(3,15,3,2)]],
  ['bath', [p(1,21,5,2,3,0x45),p(2,33,5,2),p(2,34,3),p(1,28,5,2,2,0x34),
            p(2,41,4,2),p(1,37,3),p(3,49,3)]],
  ['sleep', [n(2,2,0x56),n(3,3,0x53),n(3,4,0x52),n(3,3,0x54),n(4,2,0x64)]]
];

function effect(name) {
  assert(bank.some(([key])=>key===name),name)
  const priority = ['jump','cursor'].includes(name) ? 'low' :
    ['prize','treasure','star'].includes(name) ? 'high' : 'medium'
  const type = createHash('sha256').update('mt/sound/'+name).digest('hex').slice(0,32)
    .replace(/(.{8})(.{4}).(.{3}).(.{3})(.{12})/,'$1-$2-4$3-a$4-$5')
  return {type, priority}
}
function synth(rows) {
  const data=[]
  let ticks=0, samples=0, pulseUsed=false, noiseUsed=false
  function write(register,value){
    data.push(0xb3,register,value)
  }
  // Match one GB Studio sound tick per wait, at 256 ticks per second.
  function advance(count){
    for(let i=0;i<count;i++){
      const target=Math.round(++ticks*44100/256)
      data.push(0x61,target-samples,0)
      samples=target
    }
  }
  for(const {frames,pitch,volume,duty,hiss,texture} of rows){
    if(volume){
      assert(pitch>=0 && pitch<72)
      const hz=440*2**((pitch-33)/12) // semitones from C2
      const period=Math.round(2048-131072/hz)
      write(0x06,duty<<6)
      write(0x07,volume<<4|1)
      write(0x08,period&255)
      write(0x09,(period>>8)|128)
      pulseUsed=true
    }
    if(hiss){
      write(0x10,0x2a)
      write(0x11,hiss<<4|1)
      write(0x12,texture)
      write(0x13,128)
      noiseUsed=true
    }
    advance(frames*4)
  }
  if(pulseUsed){write(0x07,0);write(0x09,0xc0)}
  if(noiseUsed){write(0x11,0);write(0x13,0xc0)}
  advance(1)
  data.push(0x66)
  const header=Buffer.alloc(256)
  header.write('Vgm ')
  header.writeUInt32LE(header.length+data.length-4,4)
  header.writeUInt32LE(0x161,8)
  header.writeUInt32LE(samples,0x18)
  header.writeUInt32LE(header.length-0x34,0x34)
  header.writeUInt32LE(4194304,0x80)
  return Buffer.concat([header,Buffer.from(data)])
}
if(require.main===module){
  const dir=path.join(__dirname,'..','assets','sounds')
  fs.mkdirSync(dir,{recursive:true})
  for(const [name,rows] of bank){
    const filename='mochi_'+name+'.vgm'
    const meta={_resourceType:'sound',id:effect(name).type,name:'Mochi '+name,
                symbol:'sound_mochi_'+name,filename,type:'vgm'}
    const file=path.join(dir,filename)
    fs.writeFileSync(file,synth(rows))
    fs.writeFileSync(file+'.gbsres',JSON.stringify(meta,null,2)+'\n')
  }
}
module.exports=effect
