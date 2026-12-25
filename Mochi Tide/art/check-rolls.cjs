// Exercise the native shop branches as well as the source lottery.
const assert = require('node:assert/strict')
const { fish, tickets } = require('./capsules.cjs')
assert.deepEqual(fish.map(f=>[f.id,f.name,f.cost,f.look]), [
  [0,'blue',3,'Sakura'], [56,'pink',2,'Crown'], [57,'gold',1,'Spots']
])
const choices = []
const file = __dirname + '/../project/scenes/mochi_isles/scene.gbsres'
JSON.parse(require('node:fs').readFileSync(file,'utf8'), (_,event)=>{
  const c = event?.args?.condition
  if (c?.type==='eq' && c.valueA?.value==='58') choices[c.valueB.value-1] = event.children.true
  return event
})
for (const [fav,{id,cost}] of fish.entries()) {
  const [preview,pay] = choices[fav]
  const debit = pay.children.true[1].children.true[0].args
  assert.deepEqual([debit.vectorX,debit.operation,debit.value],[String(id),'sub',cost])
  assert.throws(()=>tickets([true,true,true],fav))
  for (let mask=0;mask<7;mask++) {
    const owned = fish.map((_,i)=>Boolean(mask & (1<<i)))
    const left = owned.filter(v=>!v).length
    const w = tickets(owned,fav)
    assert.equal(w.reduce((a,b)=>a+b,0),8)
    const odds = fish.map(({look},i)=>{
      const percent = owned[i] ? 0 : left===1 ? 100 : owned[fav] ? 50 : i===fav ? 75 : 25/(left-1)
      assert.equal(w[i]*12.5,percent,look+' with '+fish[fav].name+' and mask '+mask)
      return look+' '+(percent ? percent+'%' : 'owned')
    })
    let path = [preview]
    while (path[0].command==='EVENT_IF')
      path = path[0].children[owned[path[0].args.condition.valueA.value-3]]
    assert.deepEqual(path.slice(0,2).map(e=>e.args.value.value),[w[0],w[0]+w[1]])
    assert.equal(path[2].args.text.replace(/ +/g,' '),odds.join('\n'))
  }
}
console.log('All 21 capsule rolls, displayed odds and 3 prices passed.')
