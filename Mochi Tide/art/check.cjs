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
  ['seal_cottage','playhouse']
]
const file = name => 'project/scenes/' + name
const scenes = data.map(([name]) => res(file(name) + '/scene'))
const names = new Map(scenes.map(s => [s.id,s.name]))
assert.equal(res('project/settings').startSceneId,scenes[0].id)
const edges = new Map()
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
  if (bg==='rescue') assert.deepEqual(walls,require('./rescue/peach.json').walls)
  if (bg==='ascent') {
    const match = fs.readFileSync('art/ascent/ascent.cjs','utf8').match(/const ledges=(\[.*\])/)
    const expected = Array(24*48).fill(0)
    expected.fill(15,45*24)
    for (const [x,y,n] of JSON.parse(match[1])) expected.fill(1,y*24+x,y*24+x+n)
    assert.deepEqual(walls,expected)
  }
  const entities = fs.readdirSync(file(folder),{recursive:true})
    .filter(p=>p.endsWith('.gbsres') && p!=='scene.gbsres')
    .map(p=>res(file(folder)+'/'+p.slice(0,-7)))
  const actors = entities.filter(r=>r._resourceType==='actor')
  assert(actors.length<=20)
  const links = new Set()
  function scan(event) {
    if (!event || typeof event!=='object') return
    if (event.command==='EVENT_SWITCH_SCENE') {
      const dest = event.args.sceneId
      assert(names.has(dest),'Missing destination in '+folder)
      links.add(dest)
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
for (const i of [2,3,4,5]) {
  assert(edges.get(scenes[1].id).has(scenes[i].id))
  assert(edges.get(scenes[i].id).has(scenes[1].id))
  assert(edges.get(scenes[i].id).has(scenes[6].id))
}
assert(edges.get(scenes[6].id).has(scenes[1].id))
assert(edges.get(scenes[1].id).has(scenes[7].id))
assert(edges.get(scenes[7].id).has(scenes[1].id))
console.log('Four star routes and the free play cottage connect to the overworld.')
