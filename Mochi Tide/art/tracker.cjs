// Small, deterministic hUGETracker v6 writer for the four Game Boy voices.
// The resulting .uge files open directly in the GB Studio music editor.
const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')

function writeSong(key, title, speed, bars) {
  assert.ok(bars.length && bars.length % 4 === 0)
  const out = Buffer.alloc(128 * 1024)
  let pos = 0
  const byte = n => {pos = out.writeUInt8(n, pos)}
  const word = n => {pos = out.writeUInt32LE(n, pos)}
  const label = s => {
    const length = Buffer.byteLength(s)
    assert.ok(length < 256)
    byte(length)
    out.write(s, pos)
    pos += 255
  }
  // Hardware length in 1/256 s. Decay is clocks per volume step at 64 Hz.
  const pulse = [
    {name:'Skipper', duty:1, volume:8, decay:2},
    {name:'Long whistle', duty:2, volume:8, decay:4},
    {name:'Music box', duty:2, volume:7, decay:3},
    {name:'Bell tail', duty:2, volume:7, decay:5},
    {name:'Quick pluck', duty:0, volume:4, decay:2, length:29},
    {name:'Echo', duty:1, volume:4, decay:3},
    {name:'Shell', duty:2, volume:5, decay:2},
  ]
  const wave = [
    {name:'Warm bass', gain:2, length:92},
    {name:'Bounce', gain:2, length:54},
    {name:'Lullaby', gain:2, length:168, shape:1},
  ]
  const noise = [
    {name:'Kick', volume:5, decay:1, length:19},
    {name:'Brush', volume:3, decay:1, length:12},
    {name:'Tick', volume:2, decay:1, length:4},
    {name:'Foam', volume:2, decay:3, length:27},
  ]
  word(6)
  label(title)
  label('Mochi Tide')
  label('Original score for Mochi Tide Islands')
  for (const [type, bank] of [pulse, wave, noise].entries()) {
    for (let i=0;i<15;i++) {
      const v = bank[i] || {}
      word(type)
      label(v.name || '')
      word(v.length ? (type === 1 ? 256 : 64) - v.length : 0)
      byte(v.length ? 1 : 0)
      byte(v.volume || 0)
      word(1) // descending envelope
      byte(v.decay || 0)
      word(0); word(0); word(0)
      byte(v.duty || 0)
      word(v.gain || 0); word(v.shape || 0)
      word(0); byte(0)
      for (let t=0;t<64;t++) {
        word(90); word(0); word(0); word(0); byte(0)
      }
    }
  }
  for(let shape=0;shape<16;shape++) for(let i=0;i<32;i++){
    const theta = Math.PI*i/16
    // A gentle second harmonic helps the bass on a handheld speaker.
    const sample = 7.5 + 6.5*Math.sin(theta) + (shape===0 ? 2*Math.sin(2*theta) : 0)
    byte(shape>1 ? 0 : Math.round(sample))
  }
  word(speed); byte(0); word(0)
  const orders = [[],[],[],[]]
  const patterns = new Map()
  for (let bar=0; bar<bars.length; bar+=4) {
    for(let ch=0;ch<4;ch++){
      const rows = bars.slice(bar,bar+4).flatMap(v=>v[ch])
      assert.equal(rows.length,64)
      const code = JSON.stringify(rows)
      if(!patterns.has(code)) patterns.set(code, patterns.size)
      orders[ch].push(patterns.get(code))
    }
  }
  word(patterns.size)
  for (const [code,index] of patterns) {
    word(index)
    for (const cell of JSON.parse(code)) {
      const [note,instrument] = cell || [90,0]
      word(note); word(instrument); word(0); word(0); byte(0)
    }
  }
  for (const order of orders) {
    word(order.length+1)
    order.forEach(word)
    word(0)
  }
  for(let i=0;i<16;i++)word(0)
  const filename = key + '.uge'
  const file = path.join(__dirname,'..','assets','music',filename)
  const id = createHash('sha256').update('mt/music/'+key).digest('hex').slice(0,32)
    .replace(/(.{8})(.{4}).(.{3}).(.{3})(.{12})/,'$1-$2-4$3-a$4-$5')
  const meta = {_resourceType:'music',id,name:title,filename,type:'uge',symbol:'song_'+key,settings:{}}
  fs.mkdirSync(path.dirname(file), {recursive:true})
  fs.writeFileSync(file, out.subarray(0,pos))
  fs.writeFileSync(file+'.gbsres', JSON.stringify(meta,null,2)+'\n')
  console.log(title, bars.length+' bars', patterns.size+' patterns')
}

module.exports = writeSong
