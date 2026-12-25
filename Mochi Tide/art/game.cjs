// Builds the initial native GB Studio event trees. Open project.gbsproj to edit.
const fs=require('node:fs'),{createHash}=require('node:crypto');
process.chdir(__dirname+'/..');
const read=p=>JSON.parse(fs.readFileSync(p+'.gbsres')), write=(p,v)=>fs.writeFileSync(p+'.gbsres',JSON.stringify(v,null,2)+'\n');
const spr=k=>read('assets/sprites/'+k+'.png').id;
const palette=(prefix,n=7)=>Array.from({length:n},(_,i)=>read('project/palettes/'+prefix+'_'+(i+1)).id);
const obj=palette('seal',8), paths=['start','peachbell_pier','lantern_lagoon','festival','mochi_isles','aurora_grotto','sunbeam_cove','seal_cottage'].map(s=>'project/scenes/'+s),sc=paths.map(s=>read(s+'/scene'));
function uid(key){return createHash('sha256').update('mt/'+key).digest('hex').slice(0,32).replace(/(.{8})(.{4}).(.{3}).(.{3})(.{12})/,'$1-$2-4$3-a$4-$5')}
function rle(arr){let ret='';for(let i=0;i<arr.length;){const value=arr[i],a=i;while(i<arr.length&&arr[i]===value)i++;ret+=value.toString(16).padStart(2,'0')+(i-a).toString(16)+'+'}return ret}
const cfg=read('project/settings');
const ui=read('project/palettes/peach_cream').id;
cfg.defaultUIPaletteId=ui;cfg.defaultBackgroundPaletteIds[7]=ui;
cfg.defaultFontId=uid('mochi font');
write('assets/fonts/mochi.png',{...read('assets/fonts/bench-mono.png'),id:cfg.defaultFontId,name:'Mochi',symbol:'font_mochi',filename:'mochi.png'});
fs.writeFileSync('assets/fonts/mochi.json',JSON.stringify({name:'Mochi',mapping:{}})+'\n');
cfg.defaultPlayerSprites.ADVENTURE=cfg.defaultPlayerSprites.TOPDOWN=cfg.defaultPlayerSprites.PLATFORM=spr('mochi');cfg.defaultSpritePaletteIds=obj;cfg.startDirection='right';cfg.startAnimSpeed=7;cfg.colorCorrection='none';write('project/settings',cfg);
let variables=['Fish purse','Treasure found','Wearing','Sakura unlocked','Crown unlocked','Spots unlocked','Menu choice','Capsule roll','Outfits found','Festival count','Help shown','Wardrobe choice','Pier star','Lagoon star','Grotto star','Cove star','Stars earned','Mission count','Spare','On map',...Array.from({length:9},(_,i)=>'Crystal '+(i+1)),'Cursor X','Cursor Y','Lit crystals','Puzzle round','Fish X','Swimming left','Cast held','Catch count','Last catch','Pull timer','Map visit','Hand X','Hand Y','Picked up','Room visited',...['Mint','Berry','Sora','Duck'].flatMap(k=>[k+' X',k+' Y',k+' style'])].map((name,i)=>({id:String(i),name,symbol:'var_'+name.toLowerCase().replaceAll(' ','_')}));
write('project/variables',{...read('project/variables'),variables});
const ev=(s,args={},children)=>({command:'EVENT_'+s,args,...(children?{children}:{})});
const num=value=>({type:'number',value}), variable=i=>({type:'variable',value:String(i)});
function seq(key,events){
 let slot=0;
 return events.map(({audioKey,...e})=>{const ref=key+'/'+(audioKey||slot++)+'/'+e.command;return {...e,id:uid(ref),...(!e.children?{}:{children:Object.fromEntries(Object.entries(e.children).map(([k,v])=>[k,seq(ref+k,v)]))})}})
}
const when=(v,n,t,f=[],op='eq')=>ev('IF',{condition:{type:op,valueA:variable(v),valueB:num(n)}},{true:t,false:f});
const set=(v,value)=>ev('SET_VALUE',{variable:String(v),value:num(value)});
const add=(v,value)=>ev('VARIABLE_MATH',{vectorX:String(v),other:'val',operation:value>0?'add':'sub',value:Math.abs(value),clamp:true});
const say=(text,position='top')=>ev('TEXT',{text,position,speedIn:-3,speedOut:-3});
const effect=require('./effects.cjs');
const sound=name=>ev('SOUND_PLAY_EFFECT',effect(name));
const score=['pearl_skiff','kite_day','paper_moon','star_parade','pearl_skiff','glass_cave','lemonade','warm_socks'];
const equip=i=>ev('PLAYER_SET_SPRITE',{spriteSheetId:spr(['mochi','sakura','crown','spots'][i])});
const spawns=[[9,9],[4,14],[4,44],[9,9],[9,9],[9,9],[4,8],[1,8]];
const go=i=>ev('SWITCH_SCENE',{sceneId:sc[i].id,x:num(spawns[i][0]),y:num(spawns[i][1]),direction:'right',fadeSpeed:2});
const on=(button,events)=>ev('SET_INPUT_SCRIPT',{input:[button],override:true},{true:events});
const menu=(...options)=>ev('MENU',{variable:'6',items:options.length,cancelOnLastOption:true,cancelOnB:true,layout:'menu',...Object.fromEntries(options.map((s,i)=>['option'+(i+1),s]))});
const labels=['Mochi','Sakura','Crown','Spots'];
const swim=ev('ACTOR_SET_STATE',{actorId:'player',spriteStateId:'Swim',loopAnim:true});
const wear=i=>[set(2,i),equip(i),when(19,1,[swim]),sound('hat')];
const closet=[ev('MENU',{...menu(...labels,'Back').args,variable:'11'}),when(11,1,wear(0)),...[1,2,3].map(i=>when(11,i+1,[when(i+2,1,wear(i),[say('Still locked!\nSelect to roll.')])]))];
const award=i=>[set(i+2,1),add(8,1),...wear(i),say(['','Sakura bloom!\nPetal soft.','Honey crown!\nRoyal fluff.','Lilac spots!\nDot, dot, dot.'][i])];
const roll=i=>when(i+2,0,award(i),[when(i%3+3,0,award(i%3+1),award((i+1)%3+1))]);
const wait=t=>ev('WAIT',{units:'frames',frames:num(t)});
const capsule=actorId=>{
 const show=ev('ACTOR_SHOW',{actorId}),hide=ev('ACTOR_HIDE',{actorId});
 const pose=i=>ev('ACTOR_SET_FRAME',{actorId,frame:num(i)});
 const pop=[show,pose(0),sound('roll'),wait(7),pose(1),wait(6),pose(0),wait(5),pose(1),wait(5),pose(2),sound('prize'),wait(19),hide];
 return [when(8,3,[say('All 3 are yours!\nPick a look.'),...closet],[
 when(0,3,[
   ev('CHOICE',{variable:'6',trueText:'Roll - 3 fish',falseText:'Maybe later'}),
   when(6,1,[add(0,-3),ev('VARIABLE_MATH',{vectorX:'7',operation:'set',other:'rnd',minValue:1,maxValue:3}),...pop,when(7,1,[roll(1)],[when(7,2,[roll(2)],[roll(3)])])])
 ],[say('Fish: $00$ / 3\nFind more for\na capsule!')],'gte')
])];
};
const hide=[ev('ACTOR_COLLISIONS_DISABLE',{actorId:'$self$'}),ev('ACTOR_HIDE',{actorId:'$self$'})];
// The same equipment is worn at sea and on land. At sea the up/down
// directions reuse the horizontal paddling frames, not the climbing slot.
for(const key of ['mochi','crown','sakura','spots']){
 const file='assets/sprites/'+key+'.png',meta=read(file);
 if(!meta.states.some(a=>a.name==='Swim')){
   const state=structuredClone(meta.states[0]);state.name='Swim';state.animationType='horizontal_movement';
   const ids=o=>{if(!o||typeof o!=='object')return;if(o.id)o.id=uid('water/'+o.id);Object.values(o).forEach(ids)};
   ids(state);meta.states.push(state);write(file,meta);
 }
}
const one=(key,t,f=[])=>ev('IF_INPUT',{input:[key]},{true:t,false:f});
const waitKey=(...input)=>ev('AWAIT_INPUT',{input});
const loop=events=>ev('LOOP',{}, {true:events});
const comparison=(type,a,b)=>({type,valueA:a,valueB:b});
const inc=(v,step)=>ev('SET_VALUE',{variable:String(v),value:comparison(step>0?'add':'sub',variable(v),num(Math.abs(step)))});
const position=(actorId,x,y)=>ev('ACTOR_SET_POSITION',{actorId,x,y,units:'tiles'});
const setFrame=(actorId,i)=>ev('ACTOR_SET_FRAME',{actorId,frame:num(i)});
const noCollision=actorId=>ev('ACTOR_COLLISIONS_DISABLE',{actorId});
const vanish=actorId=>ev('ACTOR_HIDE',{actorId});
const quick=ev('TEXT_SET_ANIMATION_SPEED',{speedIn:0,speedOut:0,speed:1,allowFastForward:true});
const savedLook=[1,2,3].map(j=>when(2,j,[equip(j)]));
const controls=say('A jump or chat\nB run  Start bag\nSelect capsule');
const mapHelp=say('Swim to an isle!\nA enter  B pass\n4 stars = show!');
const pouch=[say('Fish: $00$\nOutfits: $08$/3\nSelect to roll.'),say('Blue  +1 fish\nPink  +2 fish\nGold  +3 fish')];
const prompts=['Pier rescue','Lantern climb','Crystal puzzle','Reef fishing'];
const prompt=(variable,a,b)=>ev('CHOICE',{variable:String(variable),trueText:a,falseText:b});
const finish=(slot,reason)=>[
  sound('star'),say(reason),
  when(12+slot,0,[set(12+slot,1),add(16,1),add(0,3),say('Island star!\nStars: $16$ / 4\nBonus: 3 fish')],[say('Welcome back!\nStars: $16$ / 4')]),
  when(16,4,[when(9,0,[set(9,1),go(3)])]),go(4)
];
const sky=(n,w,h=18)=>Array(w*h).fill(n);
const writeScene=(index,events)=>{
 const s=sc[index],key=['logo','peach','luna','ending','map','ice','bay','house'][index];
 const audio=[ev('MUSIC_PLAY',{musicId:read('assets/music/'+score[index]+'.uge').id})];
 if(s.type==='PLATFORM'){
   audio.push(ev('SET_PLATFORMER_CALLBACK_SCRIPT',{event:'jumpStart'},{script:[sound('jump')]}))
 }
 // Use a separate ID space for new init events to retain existing script IDs.
 s.script=[...seq('audio/'+key,audio),...seq(key,events)];
 write(paths[index]+'/scene',s)
};
function zone(index,bg,prefix,type,coords){
 const s=sc[index],dir=paths[index],asset=read('assets/backgrounds/'+bg+'.png');
 Object.assign(s,{x:coords[0],y:coords[1],type,backgroundId:asset.id,width:asset.width,height:asset.height,paletteIds:[...palette(prefix),ui],spritePaletteIds:obj,playerSpriteSheetId:spr('mochi')});
 s.collisions=rle(sky(0,s.width,s.height));
 const slug=['title','peach','luna','ending','map','ice','bay','house'][index];
 let count=0,ntrig=0;
 const id=k=>uid('actor_'+slug+'_'+k);
 function actor(k,key,x,y,script=[],group='',label=k,extra={}){
  const symbol='actor_'+slug+'_'+k;
  const a={_resourceType:'actor',id:id(k),_index:count++,symbol,prefabId:'',name:label,coordinateType:'tiles',x,y,frame:0,animate:true,spriteSheetId:spr(key),paletteId:'',direction:'right',moveSpeed:1,animSpeed:15,isPinned:false,persistent:false,collisionGroup:group,collisionExtraFlags:[],prefabScriptOverrides:{},script:seq(symbol,script),startScript:[],updateScript:[],hit1Script:[],hit2Script:[],hit3Script:[],...extra};
  if(k==='capsule'){a.animate=false;a.isPinned=true;a.animSpeed=255}
  if(count>20)throw Error('Too many actors in '+dir);
  fs.mkdirSync(dir+'/actors',{recursive:true});write(dir+'/actors/'+k,a);
  return a.id
 }
 function trigger(key,name,x,y,width,height,events){
  const symbol='trigger_'+slug+'_'+key;
  fs.mkdirSync(dir+'/triggers',{recursive:true});
  write(dir+'/triggers/'+key,{_resourceType:'trigger',id:uid(symbol),_index:ntrig++,symbol,prefabId:'',name,x,y,width,height,prefabScriptOverrides:{},script:seq(symbol,events),leaveScript:[]})
 }
 function tools(isMap,task){
   const box=actor('capsule','capsule',9,9,[],'','Lucky capsule');
   const bag=[menu('Pouch','Outfit',isMap?'Stars':'Task','Help',isMap?'Finale':'Isles','Back'),
     when(6,1,pouch),when(6,2,closet),when(6,3,task),when(6,4,[isMap?mapHelp:controls]),
     when(6,5,isMap?[when(16,4,[go(3)],[say('Earn 4 stars\nfor fireworks!\nStars: $16$ / 4')])]:
     [prompt(6,'Exit to isles','Keep playing'),when(6,1,[go(4)])])];
   return [quick,set(19,isMap?1:0),vanish(box),...savedLook,...(isMap?[swim]:[]),on('select',capsule(box)),on('start',bag)]
 }
 return {s,dir,actor,trigger,id,tools}
}
writeScene(0,[waitKey('start','a'),ev('RNG_SEED'),sound('enter'),go(4)]);
writeScene(3,[waitKey('start'),sound('enter'),go(4)]);
// Four short pearl trails leave the open water at the center of the map.
{
 const {s,actor,trigger,tools}=zone(4,'homechart','archipelago','ADVENTURE',[-248,0]);
 const events=tools(true,[say('Stars: $16$ / 4\nStar badges mark\ncleared islands.')]);
 const border=sky(0,20);
 for(let y=0;y<18;y++)for(let x=0;x<20;x++)if(!x||!y||x===19||y===17)border[y*20+x]=15;
 s.collisions=rle(border);
 for(const [i,dest] of [1,2,5,6].entries()){
   const left=i%2===0,high=i<2;
   const badge=actor('badge'+i,'merit',left?1:17,high?2:12,[],'',prompts[i]+' star');
   events.push(noCollision(badge),when(12+i,0,[vanish(badge)]));
   trigger('dock'+i,prompts[i],left?1:13,high?1:12,6,5,[
     sound('enter'),prompt(6,prompts[i],'Swim on'),when(6,1,[set(32,0),go(dest)])
   ])
 }
 trigger('cottage','Seal Cottage',8,1,4,4,[sound('enter'),prompt(6,'Seal playhouse','Swim on'),when(6,1,[go(7)])]);
 events.push(when(39,0,[set(39,1),mapHelp]));
 writeScene(4,events)
}
// Use the same ice geometry for the painted ledges and the collision grid.
const ledges=require("./ascent/ledges.json");
const tower={walls:sky(0,24,48),friends:[[1,44,'pudding'],[20,4,'sora']],chest:[12,4],
 fish:[[10,44,1],[18,44,2],[11,40,1],[15,38,2],[11,31,1],[7,29,2],[9,22,1],[16,21,2],[19,18,1],[12,13,3],[8,11,1],[10,4,2]]};
tower.walls.fill(15,45*24);
for(const [x,y,w] of ledges)tower.walls.fill(15,y*24+x,y*24+x+w);
const day=require('./rescue/peach.json');
// Keep explicit tile palettes on the decorative layers. Never assign one
// full rectangular palette behind a foreground shape.
for(const [name,prefix] of [['rescue','peach'],['ascent','ascent']]){
 const plan=require('./'+name+'/palette.json');
 const asset='assets/backgrounds/'+name+'.png';
 const bg=read(asset);
 if(plan.map.flat().length!==bg.width*bg.height)throw Error(name+' dimensions');
 const colors=rle(plan.map.flat());
 write(asset,{...bg,tileColors:colors});
 fs.copyFileSync('art/'+name+'/manual.png',asset);
 for(const [i,colors] of plan.palettes.entries()){
  const file='project/palettes/'+prefix+'_'+(i+1),pal=read(file);
  const next=colors.map(c=>c.toUpperCase());
  if(next.join()!==pal.colors.join())write(file,{...pal,colors:next});
 }
}
for(const i of [1,2]){
 const night=i===2,L=night?tower:day;
 const {s,actor,id,trigger,tools}=zone(i,night?'ascent':'rescue',night?'ascent':'peach','PLATFORM',night?[240,264]:[240,0]);
 s.collisions=rle(L.walls);
 const tip=night?'Light 3 pink\nlamps. Then see\nSora at the top.':'Free both pups\nfrom bubbles.\nFind the bell!';
 const task=night?[say('Lamps: $17$ / 3\nTouch pink ones.\nClimb to Sora!')]:[say('Pups: $17$ / 2\nPearl Bell: $01$/1\nFind Berry!')];
 const events=tools(false,task);
 events.push(set(17,0),set(1,0),say(night?'Lantern Lagoon\nLight 3 lamps.\nClimb to Sora!':'Peachbell Pier\nRescue 2 pups +\nfind the bell!'),when(10,0,[set(10,1),controls]));
 for(const [n,[x,y,v]] of L.fish.entries()){
   const key=['','minnow','salmon','starfish'][v];
   actor('fish_'+n,key,x,y,[...hide,add(0,v),sound(['','minnow','salmon','gold'][v])],'1',key+' +'+v)
 }
 actor('chest','chest',...L.chest,[...hide,set(1,1),sound('treasure'),...(night?[add(0,5),say('Star cache!\n5 bonus fish!','bottom')]:[say('Pearl Bell!\nPups free: $17$/2','bottom')])],'1',night?'Star cache':'Pearl Bell');
 const [a,b]=L.friends;
 actor(a[2],a[2],a[0],a[1],[say(night?'Pudding: Jump up\naround the ice!\nHold A to soar!':'Mint: Jump from\nthe sides! Ride\nthe green lifts.'),say(tip)],'',night?'Pudding':'Mint');
 const hint=night?[say('Sora: $17$ of 3!\nLight the pink\nlamps below me.')]:[say('Berry: Missing\na pup? Look up\nby the lifts!'),...task];
 const clear=night?finish(1,'Sora: The sky\nis glowing! Make\na wish, Mochi.'):finish(0,'Berry: My pups!\nAnd my bell!\nDing, ding!');
 const ending=[when(17,night?3:2,night?clear:[when(1,1,clear,[say('Berry: My bell!\nTry the chest\nby the kites.')])],hint)];
 actor(b[2],b[2],b[0],b[1],ending,'',night?'Sora':'Berry');
 trigger('arrival',night?'Find Sora':'Reunite the family',b[0]-1,b[1],s.width-b[0]+1,1,ending);
 function lift(k,x,y,x2,y2){
   const move=(x,y)=>ev('ACTOR_MOVE_TO',{actorId:'$self$',x:num(x),y:num(y),units:'tiles',moveType:'horizontal',collideWith:[],lockDirection:[]});
   actor(k,'raft',x,y,[],'','Mint ice lift',{collisionExtraFlags:['solid'],animate:false,moveSpeed:.5,updateScript:seq(k,[wait(18),move(x2,y2),wait(18),move(x,y)])})
 }
 if(night){
  for(const [n,[x,y]] of [[19,36],[3,27],[4,9]].entries()){
    actor('lamp'+n,'beacon',x,y,[noCollision('$self$'),setFrame('$self$',1),add(17,1),sound('lantern'),say('Light!  $17$ of 3\n'+(n===2?'Sora is above!':'Keep climbing!'),'bottom')],'1','Sky lantern '+(n+1),{animate:false,animSpeed:255})
  }
  lift('fish_12',1,41,1,34)
 }else{
  for(const [n,[x,y]] of [[17,7],[63,4]].entries())actor('pup'+n,'pup',x,y,[...hide,add(17,1),sound('pop'),when(17,1,[say('Pop! One free!\nOne pup to go.','bottom')],[say('Both pups safe!\nBack to Berry!','bottom')])],'1','Bubble pup '+(n+1));
  lift('ferry',23,4,34,4);lift('pup_lift',59,11,59,7)
 }
 writeScene(i,events)
}
// Aurora Grotto. Dark crystals turn gold and vice versa in a plus shape.
// Each initial board is made by playing a known set of taps from all gold.
{
 const {s,actor,id}=zone(5,'grotto','grotto','TOPDOWN',[-496,262]);
 s.playerSpriteSheetId=spr('focus');
 const col=i=>5+4*(i%3),row=i=>5+4*Math.floor(i/3),cells=Array.from({length:9},(_,i)=>i);
 const around=i=>cells.filter(j=>Math.abs(col(i)-col(j))+Math.abs(row(i)-row(j))<=4);
 const setup=taps=>{
  let count=0;
  const steps=cells.flatMap(i=>{
    const v=1-(taps.filter(j=>around(j).includes(i)).length%2);count+=v;
    return [set(20+i,v),setFrame(id('gem'+i),v)]
  });
  return [...steps,set(31,count)]
 };
 const events=[quick,set(29,9),set(30,9)];
 for(const i of cells){
  actor('gem'+i,'crystal',col(i),row(i),[],'','Crystal '+(i+1),{animate:false,animSpeed:255});
  events.push(noCollision(id('gem'+i)))
 }
 const where=i=>comparison('and',comparison('eq',variable(29),num(col(i))),comparison('eq',variable(30),num(row(i))));
 const turn=cells.map(i=>{
   const nearby=around(i).map(where).reduce((a,b)=>comparison('or',a,b));
   const change=v=>[set(20+i,v),setFrame(id('gem'+i),v),inc(31,v?1:-1)];
   return ev('IF',{condition:nearby},{true:[when(20+i,0,change(1),change(0))],false:[]})
 });
 const move=(key,v,d)=>one(key,[when(v,d>0?13:5,[inc(v,d),sound('cursor')],[],'ne')]);
 const reset=[go(5)];
 events.push(when(32,0,setup([4]),setup([0,4,8])),
    when(32,0,[say('Make all gold!\nA flips a gem +\nits neighbors.'),say('Arrows to aim\nStart: reset\nB: back to map')],[say('Last pattern!\nMake all 9 gold.')]),
    loop([waitKey('a','b','left','right','up','down','start'),one('b',[go(4)]),one('start',reset),
      move('left',29,-4),move('right',29,4),move('up',30,-4),move('down',30,4),
      position('player',variable(29),variable(30)),
      one('a',[sound('crystal'),...turn,when(31,9,[wait(15),when(32,0,[set(32,1),sound('star'),go(5)],finish(2,'The cave glows!\nSweet dreams,\nlittle seal.'))])]),wait(1)]));
 writeScene(5,events)
}
// Fishing. One pull per press. The three fish swim at increasing speeds.
{
 const {actor,id}=zone(6,'cove','cove','TOPDOWN',[-250,262]);
 actor('pole','rod',8,8,[],'','Bamboo rod',{animate:false});
 actor('bob','float',11,10,[],'','Bobber',{animate:false,animSpeed:255});
 const fish=['minnow','salmon','starfish'].map((key,i)=>actor('catch'+i,key,1,13,[],'',key));
 const pull=[set(35,1),setFrame(id('bob'),2),set(38,6),
   when(33,74,[when(33,102,[sound('splash'),set(37,1)],[sound('miss')],'lte')],[sound('miss')],'gte')];
 const round=(target,i)=>[
   set(33,8),set(34,0),set(37,0),set(38,0),set(35,0),setFrame(id('bob'),0),ev('ACTOR_SHOW',{actorId:target}),{...sound('cast'),audioKey:'cast'+i},
   ev('LOOP_WHILE',{condition:comparison('eq',variable(37),num(0))},{true:[
    one('b',[go(4)]),one('a',[when(35,0,pull)],[set(35,0)]),
    when(38,0,[inc(38,-1),when(38,0,[setFrame(id('bob'),0)])],[],'gt'),
    ev('ACTOR_SET_POSITION',{actorId:target,x:variable(33),y:num(104),units:'pixels'}),
    when(33,140,[set(34,1)],[],'gte'),when(33,8,[set(34,0)],[],'lte'),
    when(34,0,[inc(33,i+2)],[inc(33,-i-2)]),wait(2)]}),
   position(target,num(11),num(10)),wait(12),position(target,num(11),num(7)),wait(16),vanish(target),
   add(0,i+1),add(36,1),say(['Blue minnow! +1\nNext: salmon.','Pink salmon! +2\nLast: gold!','Gold fish! +3\nA full basket!'][i])];
 writeScene(6,[quick,...savedLook,set(36,0),...fish.map(vanish),say('Reel with A when\na fish is under\nthe float. B map'),...fish.flatMap(round),...finish(3,'A feast for the\nwhole island!')])
}
// Seal Cottage is free play. Positions and hats are kept for the whole
// session. A carried friend has a temporary position until it is dropped.
{
 const {s,actor}=zone(7,'playhouse','playhouse','TOPDOWN',[-496,0]);
 s.playerSpriteSheetId=spr('heartpin');
 const px=(actorId,x,y)=>ev('ACTOR_SET_POSITION',{actorId,x,y,units:'pixels'});
 const copy=(dest,src)=>ev('SET_VALUE',{variable:String(dest),value:variable(src)});
 const at=(x,y,t)=>ev('IF',{condition:comparison('and',comparison('eq',variable(x),variable(40)),comparison('eq',variable(y),variable(41)))},{true:t,false:[]});
 const cast=[['Mint','pal_mint',12,88],['Berry','pal_berry',52,120],['Sora','pal_sora',92,88],['Ducky','ducktoy',132,120]]
  .map(([name,key,x,y],i)=>({
    id:actor(key,key,Math.floor(x/8),y/8,[],'',name,{animate:false,animSpeed:255}),
    slot:i+1,x:44+i*3,y:45+i*3,hat:46+i*3,start:[x,y]
  }));
 const frame=(p)=>ev('ACTOR_SET_FRAME',{actorId:p.id,frame:variable(p.hat)});
 const dress=p=>[inc(p.hat,1),when(p.hat,3,[set(p.hat,0)]),frame(p),sound('hat')];
 const help=[say('A pick up / drop\nArrows to move\nB back to sea'),
   say('Drop by fridge,\ntub, hats or bed!\nSelect: new hat')];
 const place=(p,react=false)=>{
   const rest=[px(p.id,variable(p.x),variable(p.y))];
   if(p.slot===4)return [...rest,setFrame(p.id,0)];
   return [...rest,frame(p),when(p.y,56,[
       when(p.x,12,[setFrame(p.id,5),...(react?[sound('snack')]:[])]),
       when(p.x,52,[setFrame(p.id,4),...(react?[sound('bath')]:[])]),
       ...(react?[when(p.x,92,dress(p))]:[]),
       when(p.x,132,[setFrame(p.id,3),...(react?[sound('sleep')]:[])])])]
 };
 const grab=cast.map(p=>at(p.x,p.y,[set(42,p.slot),sound('grab'),setFrame('player',1),frame(p)]));
 const drop=cast.map(p=>when(42,p.slot,[
   ...cast.filter(o=>o!==p).map(o=>at(o.x,o.y,[copy(o.x,p.x),copy(o.y,p.y),...place(o)])),
   copy(p.x,40),copy(p.y,41),sound('drop'),...place(p,true),set(42,0),setFrame('player',0)
 ]));
 const move=(key,v,d,bound)=>one(key,[when(v,bound,[inc(v,d)],[],'ne')]);
 const showHand=()=>px('player',variable(40),comparison('sub',variable(41),num(26)));
 const refresh=[showHand(),...cast.map(p=>when(42,p.slot,[px(p.id,variable(40),comparison('sub',variable(41),num(4)))]))];
 const select=cast.slice(0,3).map(p=>when(42,p.slot,dress(p),[when(42,0,[at(p.x,p.y,dress(p))])]));
 writeScene(7,[quick,set(42,0),set(40,12),set(41,88),setFrame('player',0),showHand(),
   when(43,0,cast.flatMap(p=>[set(p.x,p.start[0]),set(p.y,p.start[1]),set(p.hat,0)])),
   ...cast.flatMap(p=>[noCollision(p.id),...place(p)]),
   when(43,0,[set(43,1),...help]),
   loop([waitKey('up','down','left','right','a','b','select','start'),
     one('b',[go(4)]),one('start',help),
     move('left',40,-40,12),move('right',40,40,132),move('up',41,-32,56),move('down',41,32,120),
     one('a',[when(42,0,grab,drop)]),one('select',select),...refresh,wait(1)])
 ]);
}
