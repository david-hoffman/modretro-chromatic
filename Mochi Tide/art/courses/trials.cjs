// New island routes are native scenes, with their own backgrounds, palettes,
// collision, goal actors and enemy lanes. They share Mochi's ordinary controls.
const trials=require('./coast.cjs')
function resources({uid,paths,sc,read,write,rle,fs}){
 for(const [j,t] of trials.entries()){
  const {key,name,width}=t,dir='project/scenes/'+key,i=8+j
  paths.push(dir)
  fs.mkdirSync(dir,{recursive:true})
  sc.push({...sc[1],id:uid('trial/'+key),_index:i,name,symbol:'scene_'+key,script:[]})
  const plan=require('./'+key+'/palette.json')
  const asset='assets/backgrounds/'+key+'.png'
  fs.copyFileSync('art/courses/'+key+'/manual.png',asset)
  write(asset,{...read('assets/backgrounds/rescue.png'),name,filename:key+'.png',
    id:uid('bg/'+key),symbol:'bg_'+key,width,imageWidth:width*8,tileColors:rle(plan.map.flat())})
  plan.palettes.forEach((colors,n)=>{
    const label=name+' '+(n+1)
    write('project/palettes/'+key+'_'+(n+1),{_resourceType:'palette',id:uid('tint/'+key+'/'+n),
       name:label,colors,defaultName:label,defaultColors:colors})
  })
 }
}
function scenes({zone,writeScene,seq,rle,set,add,when,say,ev,num,go,hide,noCollision,setFrame,
  wait,sound,finish,earn,patrol}){
 for(const [j,t] of trials.entries()){
  const {key,name,goals,width}=t,i=8+j
  const {s,actor,trigger,tools}=zone(i,key,key,'PLATFORM',[965,270*j])
  s.collisions=rle(require('./'+key+'/palette.json').walls)
  const task=[say(j?'Lamps $17$/4\nOne is down by\nthe tide.':'Gold stars $17$/3\nJump from the\nmint ledges!')]
  const events=tools(false,task)
  events.push(set(17,0),say(name+'\n'+(j?'Light 4 lamps.\nFind Sora.':'Get 3 gold stars\nand find Berry.')))
  for(const [n,[x,y,v]] of t.bonus.entries()){
    const item=['','minnow','salmon','starfish'][v]
    actor('bonus_'+n,item,x,y,[...hide,...earn(v),sound(['','minnow','salmon','gold'][v])],'1',item+' +1')
  }
  goals.forEach(([x,y],n)=>{
    const touch=j?[noCollision('$self$'),setFrame('$self$',1),sound('lantern')]:[...hide,sound('star')]
    actor('mark_'+n,j?'beacon':'merit',x,y,[...touch,add(17,1),when(17,goals.length,
     [say(j?'Lights aglow!\nGo to Sora!':'All three!\nGo to Berry!','bottom')])],
     '1',(j?'Lamp ':'Sun star ')+(n+1),j?{animate:false,animSpeed:255}:{})
  })
  t.dangers.forEach((points,n)=>patrol(actor,'spike_'+n,points))
  const moving=j?[[18,6,23,6],[43,5,49,5]]:[[20,5,26,5],[31,5,37,5]]
  moving.forEach(([x,y,tx,ty],n)=>{
    const move=(u,v)=>ev('ACTOR_MOVE_TO',{actorId:'$self$',x:num(u),y:num(v),units:'tiles',
      moveType:'horizontal',collideWith:[],lockDirection:[]})
    actor('raft_'+n,'raft',x,y,[],'','Mint ice lift',{collisionExtraFlags:['solid'],animate:false,
      moveSpeed:.5,updateScript:seq(key+'/raft/'+n,[wait(20),move(tx,ty),wait(20),move(x,y)])})
  })
  const finishX=width-4,finishY=t.ground.at(-1)[1]-1
  const reward=finish(j,j?'Sora: The comet\nfound its way\nhome!':'Berry: A pocket\nfull of sunshine\nfor me?')
  const arrival=[when(17,goals.length,reward,task)]
  actor('friend',j?'sora':'berry',finishX,finishY,arrival,'',j?'Sora':'Berry')
  trigger('arrival','Home stretch',finishX-1,finishY,5,1,arrival)
  writeScene(i,events)
 }
}
module.exports={resources,scenes}
