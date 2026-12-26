// Read-only checks. Run "make check-mochi-tide" at the repository root.
const fs = require('node:fs'), assert = require('node:assert/strict')
process.chdir(__dirname + '/..')
const res = s => JSON.parse(fs.readFileSync(s + '.gbsres'))
const decode = s => [...s.matchAll(/(..)(!|[0-9a-f]+\+)/g)].flatMap(m =>
  Array(m[2] === '!' ? 1 : parseInt(m[2], 16)).fill(parseInt(m[1], 16)))
const data = [
  ['start', 'Title', 'title'],
  ['mochi_isles', 'homechart','homechart','archipelago'],
  ['peachbell_pier', 'rescue', 'rescue', 'peach'],
  ['lantern_lagoon', 'ascent'],
  ['aurora_grotto', 'grotto'],
  ['sunbeam_cove', 'cove'],
  ['festival', 'Festival', 'ending'],
  ['seal_cottage','playhouse'],
  ['mango','mango','courses/mango','mango'],
  ['comet','comet','courses/comet','comet']
]
const file = name => 'project/scenes/' + name
const scenes = data.map(([name]) => res(file(name) + '/scene'))
const names = new Map(scenes.map(s => [s.id,s.name]))
assert.equal(res('project/settings').startSceneId,scenes[0].id)
const edges = new Map()
const songs = new Set(), cues = new Set(), heard = new Set()
for (const [folder,ids,suffix] of [['music',songs,'.uge'],['sounds',cues,'.vgm']]) {
  const dir='assets/'+folder+'/'
  for (const f of fs.readdirSync(dir).filter(f=>f.endsWith(suffix))) {
    const b=fs.readFileSync(dir+f), meta=res(dir+f)
    assert.equal(meta.filename,f)
    assert(!ids.has(meta.id), 'Duplicate audio ID in '+f)
    if(folder==='music') assert.equal(b.readUInt32LE(0),6)
    else assert.equal(b.toString('ascii',0,4),'Vgm ')
    ids.add(meta.id)
  }
}
for (const [idx,[folder,bg,key=bg,prefix=key]] of data.entries()) {
  const s = scenes[idx], b = res('assets/backgrounds/' + bg + '.png')
  const plan = require('./' + key + '/palette.json')
  assert.equal(s.backgroundId,b.id)
  assert.equal(b.width,s.width)
  assert.equal(b.height,s.height)
  assert(fs.readFileSync('assets/backgrounds/' + bg + '.png').equals(fs.readFileSync('art/' + key + '/manual.png')), 'Asset mismatch: ' + key)
  assert.deepEqual(decode(b.tileColors),plan.map.flat())
  assert.equal(plan.map.flat().length,s.width*s.height)
  for (let i=0;i<7;i++) {
    const p = res('project/palettes/'+prefix+'_'+(i+1))
    assert.equal(s.paletteIds[i], p.id)
    assert.deepEqual(p.colors,plan.palettes[i].map(c=>c.toUpperCase()))
  }
  const walls = decode(s.collisions)
  assert.equal(walls.length,s.width*s.height)
  if (bg==='rescue') {
    const pier = require('./rescue/peach.json')
    assert.deepEqual(walls,pier.walls)
    for (const [x,y,n] of pier.floes) for(let i=x;i<x+n;i++){
      // The player's 18 px body needs three free tile rows below the shelf.
      for (let j=0;j<5;j++) assert.equal(walls[(y+j)*s.width+i],j<2?15:0, 'Pier at '+i+','+(y+j))
    }
  }
  if (bg==='ascent') {
    const ledges = require("./ascent/ledges.json")
    const expected = Array(24*48).fill(0)
    expected.fill(15,45*24)
    for (const [x,y,n] of ledges) expected.fill(15,y*24+x,y*24+x+n)
    for(let n=2;n<ledges.length;n++){
      const [x,y,w]=ledges[n], [px,py,pw]=ledges[n-2]
      if(x<px+pw && px<x+w)assert(py-y>=9,'Need headroom for the intervening jump')
    }
    assert.deepEqual(walls,expected)
  }
  if(plan.walls)assert.deepEqual(walls,plan.walls)
  if (s.type==='PLATFORM') assert(walls.every(v=>v===0 || v===15), 'One-way wall in '+folder)
  const entities = fs.readdirSync(file(folder),{recursive:true})
    .filter(p=>p.endsWith('.gbsres') && p!=='scene.gbsres')
    .map(p=>res(file(folder)+'/'+p.slice(0,-7)))
  const actors = entities.filter(r=>r._resourceType==='actor')
  assert(actors.length<=20)
  for(const a of actors.filter(a=>a.name==='Mint ice lift')) {
    assert.deepEqual(a.collisionExtraFlags,['solid'], 'Pass-through lift in '+folder)
  }
  const links = new Set()
  const music=s.script[0]
  assert.equal(music.command,'EVENT_MUSIC_PLAY',folder)
  assert(songs.has(music.args.musicId),'Missing song in '+folder)
  if(s.type==='PLATFORM') {
    const jump=s.script.find(e=>e.command==='EVENT_SET_PLATFORMER_CALLBACK_SCRIPT' && e.args.event==='jumpStart')
    assert.equal(jump?.children.script[0].args.type,require('./effects.cjs')('jump').type)
  }
  function scan(event) {
    if (!event || typeof event!=='object') return
    if (event.command==='EVENT_SWITCH_SCENE') {
      const dest = event.args.sceneId
      assert(names.has(dest),'Missing destination in '+folder)
      links.add(dest)
    }
    if(event.command==='EVENT_SOUND_PLAY_EFFECT'){
      assert(cues.has(event.args.type),'Missing sound in '+folder)
      heard.add(event.args.type)
    }
    Object.values(event).forEach(scan)
  }
  scan([s,entities])
  edges.set(s.id,links)
  for (const a of entities) {
    assert(a.x>=0 && a.x+(a.width||1)<=s.width && a.y>=0 && a.y+(a.height||1)<=s.height, a.name)
  }
  console.log(s.name,s.width+'x'+s.height,actors.length+' actors')
}
for (const i of [2,3,4,5,8,9]) {
  assert(edges.get(scenes[1].id).has(scenes[i].id))
  assert(edges.get(scenes[i].id).has(scenes[1].id))
  assert(edges.get(scenes[i].id).has(scenes[6].id))
}
assert(edges.get(scenes[6].id).has(scenes[1].id))
assert(edges.get(scenes[1].id).has(scenes[7].id))
assert(edges.get(scenes[7].id).has(scenes[1].id))
console.log('Four star routes, two bonus platform courses and the free play cottage connect to the overworld.')

assert.equal(new Set(scenes.map(s=>s.script[0].args.musicId)).size,7)
assert.equal(heard.size,22)
console.log('Seven tracks and 22 sound effects are connected.')

require('./check-rolls.cjs')
const map = scenes[1]
assert.equal(map.script.at(-1).command,'EVENT_SAVE_DATA','Map entry should save after setup')
const saves = [], loads = []
function collect(events) {
  for (const event of events) {
    if (event.command==='EVENT_SAVE_DATA') saves.push(event)
    if (event.command==='EVENT_LOAD_DATA') loads.push(event)
    for (const branch of Object.values(event.children || {})) collect(branch)
  }
}
for (const scene of scenes) collect(scene.script)
assert.equal(loads.length,1)
assert.equal(loads[0].args.saveSlot,0)
for (const save of saves) {
  assert.equal(save.args.saveSlot,0)
  assert.equal(save.children.load[0].args.sceneId,map.id,'Continue must return to the islands')
}
console.log('Map saves and Continue use one cartridge slot.')

// Check all six boards against every possible tap set. A tap is its own
// inverse, so 2^9 sets cover all possible solutions on a 3 by 3 board.
const {boards,initial,touched}=require('./grotto/boards.cjs')
assert.equal(boards.length,3)
for(const [i,board] of boards.entries()){
  const distances = new Map()
  for (let mask=0;mask<512;mask++) {
    const taps=Array.from({length:9},(_,j)=>j).filter(j=>mask & (1<<j))
    const key=initial(board,taps).join('')
    distances.set(key,Math.min(taps.length,distances.get(key)??Infinity))
  }
  for (const taps of board.taps) {
    const state=initial(board,taps)
    assert(distances.get(state.join(''))>=i+1,'Trivial puzzle in '+board.name)
    for (const p of taps) for (const j of touched(board,p)) state[j]^=1
    assert(state.every(Boolean))
  }
}
const actorSet=(name)=>fs.readdirSync(file(name)+'/actors').filter(p=>p.endsWith('.gbsres'))
  .map(p=>res(file(name)+'/actors/'+p.slice(0,-7)))
const puffer=res('assets/sprites/puffer.png')
for(const idx of [2,3,8,9]){
  const [folder]=data[idx],s=scenes[idx], walls=decode(s.collisions)
  const hazards=actorSet(folder).filter(a=>a.spriteSheetId===puffer.id)
  assert(hazards.length>=3)
  for(const a of hazards){
    assert.equal(a.collisionGroup,'1')
    assert(a.updateScript.filter(e=>e.command==='EVENT_ACTOR_MOVE_TO').length>=2)
    const warp=a.script.find(e=>e.command==='EVENT_ACTOR_SET_POSITION'&&e.args.actorId==='player')
    const x=warp.args.x.value,y=warp.args.y.value
    for(let u=x;u<x+2;u++)for(let v=y-2;v<=y;v++)assert.equal(walls[u+v*s.width],0,folder+' blocked landing at '+u+','+v)
  }
}
assert(actorSet('festival').some(a=>a.updateScript.filter(e=>e.command==='EVENT_ACTOR_SET_FRAME').length>150))
for(const key of ['mint','berry','sora']){
  const pal=res('assets/sprites/pal_'+key+'.png')
  assert(pal.states[0].animations[0].frames.length>=10)
}
console.log('Verified six crystal boards, four puffer routes, dress-up frames and festival cues.')

if (process.argv.includes('--final')) {
  const {createHash} = require('node:crypto')
  const replay = require('../playtest/islands-v2.5.json')
  assert.equal(replay.build, 'Mochi Tide v2.5.gbc')
  const rom = fs.readFileSync('build/' + replay.build)
  assert.equal(createHash('sha256').update(rom).digest('hex'), replay.sha256, 'The cartridge differs from the tested build')
  for (const section of ['Night', 'Comet', 'Pier', 'Pup', 'Mango', 'Cottage', 'Wishes',
    'Grotto', 'Snowflakes', 'Moonbeams', 'Cove', 'Twin Tides', 'Zigzag Reef', 'Fireworks', 'Encore', 'End']) {
    assert(replay.route[section]?.length, 'Missing replay section ' + section)
  }
  assert(replay.boot && replay.coldBoot)
  console.log('The v2.5 cartridge matches the ten-course playtest recording.')
}
