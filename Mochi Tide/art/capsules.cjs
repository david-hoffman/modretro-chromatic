// Eight equally likely tickets. Fish favor one look while it is still locked.
// The same table drives the preview and the two comparison thresholds.
const fish = [
  {id:0, name:'blue', cost:3, look:'Sakura'},
  {id:56, name:'pink', cost:2, look:'Crown'},
  {id:57, name:'gold', cost:1, look:'Spots'}
]
function tickets(owned, favorite) {
  const left=fish.map((_,i)=>i).filter(i=>!owned[i])
  if(!left.length) throw Error('The wardrobe is complete')
  return fish.map((_,i)=>{
    if(owned[i]) return 0
    if(left.length===1) return 8
    if(owned[favorite]) return 4
    return i===favorite ? 6 : 2/(left.length-1)
  })
}

function shop({ev,when,set,add,say,menu,prompt,sound,wear,closet,wait,num,variable,comparison,save,actorId,isMap,inventory}) {
  const pose=i=>ev('ACTOR_SET_FRAME',{actorId,frame:num(i)})
  const pop=[ev('ACTOR_SHOW',{actorId}),pose(0),sound('roll'),wait(7),pose(1),wait(6),
    pose(0),wait(5),pose(1),wait(5),pose(2),sound('prize'),wait(19),ev('ACTOR_HIDE',{actorId})]
  const prize=['Sakura bloom!\nPetal soft.','Honey crown!\nRoyal fluff.','Lilac spots!\nDot, dot, dot.']
  const award=i=>[set(i+2,1),add(8,1),...wear(i),say(prize[i-1]+'\nNow wearing it!')]
  const preview=(favorite,owned=[])=>{
    const i=owned.length
    if(i<3) {
      // The outer completion check excludes the all-owned path.
      if(i===2 && owned.every(Boolean)) return preview(favorite,[...owned,false])
      return [when(3+i,1,preview(favorite,[...owned,true]),preview(favorite,[...owned,false]))]
    }
    const w=tickets(owned,favorite)
    const odds=fish.map(({look},j)=>look.padEnd(8)+(w[j] ? (w[j]*12.5+'%').padStart(6) : ' owned')).join('\n')
    return [set(59,w[0]),set(60,w[0]+w[1]),say(odds)]
  }
  const options=fish.map(({cost,name,look})=>(cost+' '+name).padEnd(8)+look)
  const choices=fish.map(({id,cost,name},i)=>when(58,i+1,[
    ...preview(i),
    when(id,cost,[
      prompt(61,'Pay '+cost+' '+name,'No thanks'),
      when(61,1,[add(id,-cost),set(62,1)])
    ],[say('Need '+cost+' '+name+'.\nYou have $'+String(id).padStart(2,'0')+'$.\nTry the cove!')],'gte')
  ]))
  const below=(limit,yes,no)=>ev('IF',{condition:comparison('lt',variable(7),variable(limit))},{true:yes,false:no})
  const menuArgs=menu(...options,'Back').args
  // Compare offers without replaying the introduction or spending a fish.
  const browse=ev('LOOP_WHILE',{condition:comparison('ne',variable(58),num(0))},{true:[
    ev('MENU',{...menuArgs,layout:'dialogue',variable:'58'}),...choices,
    when(62,1,[set(58,0)])
  ]})
  return [when(8,3,[say('All 3 are yours!\nPick a look.'),...closet,...(isMap?[save]:[])],[
    when(63,0,[set(63,1),say('Trade fish for\na new outfit.\nNo repeats!'),
      say('Pick a fish to\nsee prize odds.\nB backs out.')]),
    inventory,set(62,0),set(58,1),browse,
    when(62,1,[
      ev('VARIABLE_MATH',{vectorX:'7',operation:'set',other:'rnd',minValue:0,maxValue:7}),
      ...pop,below(59,award(1),[below(60,award(2),award(3))]),...(isMap?[save]:[])
    ])
  ])]
}
module.exports={fish,tickets,shop}
