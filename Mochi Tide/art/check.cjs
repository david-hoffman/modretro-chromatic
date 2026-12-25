const fs=require('node:fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..')
function res(s){return JSON.parse(fs.readFileSync(s+'.gbsres'))}
function decode(s){return [...s.matchAll(/(..)(!|[0-9a-f]+\+)/g)].flatMap(m=>Array(m[2]==='!'?1:parseInt(m[2],16)).fill(parseInt(m[1],16)))}
for(const [scene,bg,key] of [['start','Title','title'],['peachbell_pier','Peach','peach'],['lantern_lagoon','Luna','luna'],['festival','Festival','ending']]){
 const s=res('project/scenes/'+scene+'/scene'),b=res('assets/backgrounds/'+bg+'.png');
 const plan=require(s.type==='LOGO'?'./'+key+'/palette.json':'./coast/'+key+'.json');
 const grid=decode(b.tileColors),want=plan.slots||plan.map.flat();
 console.log(key,'tiles',grid.length,'changed',grid.filter((c,i)=>c!==want[i]).length)
 assert.equal(b.id,s.backgroundId);assert.equal(grid.length,s.width*s.height)
 if(process.argv.includes('--final')){
   assert.deepEqual(grid,want)
   for(let i=0;i<7;i++){
     const p=res('project/palettes/'+key+'_'+(i+1));assert.equal(s.paletteIds[i],p.id)
     assert.deepEqual(p.colors.map(c=>c.toUpperCase()),[plan.palettes[i]].flat().join(' ').toUpperCase().split(' '))
   }
   if(plan.walls)assert.deepEqual(decode(s.collisions),plan.walls)
   if(plan.fish)console.log(plan.fish.length,'pickups worth',plan.fish.reduce((a,f)=>a+f[2],0))
 }
}
