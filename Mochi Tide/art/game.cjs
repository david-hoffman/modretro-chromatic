// Builds the initial native GB Studio event trees. Open project.gbsproj to edit.
const fs=require('node:fs'),{createHash}=require('node:crypto');
process.chdir(__dirname+'/..');
const read=p=>JSON.parse(fs.readFileSync(p+'.gbsres')), write=(p,v)=>fs.writeFileSync(p+'.gbsres',JSON.stringify(v,null,2)+'\n');
const spr=k=>read('assets/sprites/'+k+'.png').id;
const palette=(prefix,n=7)=>Array.from({length:n},(_,i)=>read('project/palettes/'+prefix+'_'+(i+1)).id);
const obj=palette('seal',8), paths=['start','peachbell_pier','lantern_lagoon','festival'].map(s=>'project/scenes/'+s),sc=paths.map(s=>read(s+'/scene'));
function uid(key){return createHash('sha256').update('mt/'+key).digest('hex').slice(0,32).replace(/(.{8})(.{4}).(.{3}).(.{3})(.{12})/,'$1-$2-4$3-a$4-$5')}
function rle(arr){let ret='';for(let i=0;i<arr.length;){const value=arr[i],a=i;while(i<arr.length&&arr[i]===value)i++;ret+=value.toString(16).padStart(2,'0')+(i-a).toString(16)+'+'}return ret}
const cfg=read('project/settings');
const ui=read('project/palettes/peach_cream').id;
cfg.defaultUIPaletteId=ui;cfg.defaultBackgroundPaletteIds[7]=ui;
cfg.defaultFontId=uid('mochi font');
write('assets/fonts/mochi.png',{...read('assets/fonts/bench-mono.png'),id:cfg.defaultFontId,name:'Mochi',symbol:'font_mochi',filename:'mochi.png'});
fs.writeFileSync('assets/fonts/mochi.json',JSON.stringify({name:'Mochi',mapping:{}})+'\n');
cfg.defaultPlayerSprites.PLATFORM=spr('mochi');cfg.defaultSpritePaletteIds=obj;cfg.startDirection='right';cfg.startAnimSpeed=7;cfg.colorCorrection='none';write('project/settings',cfg);
let variables=['Fish purse','Treasure found','Wearing','Sakura unlocked','Crown unlocked','Spots unlocked','Menu choice','Capsule roll','Outfits found','Festival count','Help shown','Wardrobe choice'].map((name,i)=>({id:String(i),name,symbol:'var_'+name.toLowerCase().replaceAll(' ','_')}));
write('project/variables',{...read('project/variables'),variables});
const ev=(s,args={},children)=>({command:'EVENT_'+s,args,...(children?{children}:{})});
const num=value=>({type:'number',value}), variable=i=>({type:'variable',value:String(i)});
function seq(key,events){
 return events.map((e,i)=>{const ref=key+'/'+i+'/'+e.command;return {...e,id:uid(ref),...(!e.children?{}:{children:Object.fromEntries(Object.entries(e.children).map(([k,v])=>[k,seq(ref+k,v)]))})}})
}
const when=(v,n,t,f=[],op='eq')=>ev('IF',{condition:{type:op,valueA:variable(v),valueB:num(n)}},{true:t,false:f});
const set=(v,value)=>ev('SET_VALUE',{variable:String(v),value:num(value)});
const add=(v,value)=>ev('VARIABLE_MATH',{vectorX:String(v),other:'val',operation:value>0?'add':'sub',value:Math.abs(value),clamp:true});
const say=(text,position='top')=>ev('TEXT',{text,position,speedIn:-3,speedOut:-3});
const ping=(frequency=880,duration=.08)=>ev('SOUND_PLAY_EFFECT',{type:'tone',frequency,duration,wait:false,priority:'medium'});
const equip=i=>ev('PLAYER_SET_SPRITE',{spriteSheetId:spr(['mochi','sakura','crown','spots'][i])});
const go=i=>ev('SWITCH_SCENE',{sceneId:sc[i].id,x:num(2),y:num(14),direction:'right',fadeSpeed:2});
const on=(button,events)=>ev('SET_INPUT_SCRIPT',{input:[button],override:true},{true:events});
const menu=(...options)=>ev('MENU',{variable:'6',items:options.length,cancelOnLastOption:true,cancelOnB:true,layout:'menu',...Object.fromEntries(options.map((s,i)=>['option'+(i+1),s]))});
const labels=['Mochi','Sakura','Crown','Spots'];
const wear=i=>[set(2,i),equip(i),ping(1200)];
const closet=[ev('MENU',{...menu(...labels,'Back').args,variable:'11'}),when(11,1,wear(0)),...[1,2,3].map(i=>when(11,i+1,[when(i+2,1,wear(i),[say('Still locked!\nSelect to roll.')])]))];
const award=i=>[set(i+2,1),add(8,1),...wear(i),say(['','Sakura bloom!\nPetal soft.','Honey crown!\nRoyal fluff.','Lilac spots!\nDot, dot, dot.'][i])];
const roll=i=>when(i+2,0,award(i),[when(i%3+3,0,award(i%3+1),award((i+1)%3+1))]);
const wait=t=>ev('WAIT',{units:'frames',frames:num(t)});
const capsule=actorId=>{
 const show=ev('ACTOR_SHOW',{actorId}),hide=ev('ACTOR_HIDE',{actorId});
 const pose=i=>ev('ACTOR_SET_FRAME',{actorId,frame:num(i)});
 const pop=[show,pose(0),ping(530),wait(7),pose(1),wait(6),pose(0),wait(5),pose(1),wait(5),pose(2),ping(1050),wait(19),hide];
 return [when(8,3,[say('All 3 are yours!\nPick a look.'),...closet],[
 when(0,3,[
   ev('CHOICE',{variable:'6',trueText:'Roll - 3 fish',falseText:'Maybe later'}),
   when(6,1,[add(0,-3),ev('VARIABLE_MATH',{vectorX:'7',operation:'set',other:'rnd',minValue:1,maxValue:3}),...pop,when(7,1,[roll(1)],[when(7,2,[roll(2)],[roll(3)])])])
 ],[say('Fish: $00$ / 3\nFind more for\na capsule!')],'gte')
])];
};
const hide=[ev('ACTOR_COLLISIONS_DISABLE',{actorId:'$self$'}),ev('ACTOR_HIDE',{actorId:'$self$'})];
sc[0].paletteIds=[...palette('title'),'default-ui'];sc[0].collisions=rle(Array(360).fill(0));
sc[0].script=seq('logo',[ev('AWAIT_INPUT',{input:['start','a']}),ev('RNG_SEED'),ping(),go(1)]);
write(paths[0]+'/scene',sc[0]);
for(let i=1;i<=2;i++){
 const night=i===2,name=night?'luna':'peach',L=require('./coast/'+name+'.json'),s=sc[i],dir=paths[i];
 const item=night?'Star Lamp':'Pearl Bell',friend=night?'Sora':'Berry';
 const hunt=night?'Climb the last\nice steps for\nthe Star Lamp.':'Find the bell\nin the chest\nabove the pier.';
 const help=say('A jump or chat\nB run  Start bag\nSelect capsule');
 const capsuleId=uid('actor_'+name+'_capsule');
 s.paletteIds=[...palette(name),'default-ui'];s.paletteIds[7]=ui;s.spritePaletteIds=obj;s.collisions=rle(L.walls);
 s.script=seq(name,[ev('TEXT_SET_ANIMATION_SPEED',{speedIn:0,speedOut:0,speed:1,allowFastForward:true}),ev('ACTOR_HIDE',{actorId:capsuleId}),set(1,0),...[1,2,3].map(j=>when(2,j,[equip(j)])),
  on('select',capsule(capsuleId)),
  on('start',[menu('Pouch','Outfit','Task','Help','Back'),when(6,1,[say('Fish: $00$\nOutfits: $08$/3\nSelect to roll.'),say('Blue  +1 fish\nPink  +2 fish\nGold  +3 fish')]),when(6,2,closet),when(6,3,[when(1,0,[say(hunt)],[say('Take the\n'+item+' to\n'+friend+' on right!')])]),when(6,4,[help])]),
  ...(night?[say('Lantern Lagoon\nSora needs the\nStar Lamp!')]:[when(10,0,[set(10,1),say('Peachbell Pier\nFind the bell\nfor Berry!   [A]'),help])])
 ]);
 write(dir+'/scene',s);
 fs.mkdirSync(dir+'/actors',{recursive:true});
 let count=0;
 function actor(k,key,x,y,script,group='',label=k){
  let sym='actor_'+name+'_'+k;
  let a={_resourceType:'actor',id:uid(sym),_index:count++,symbol:sym,prefabId:'',name:label,coordinateType:'tiles',x,y,frame:0,animate:true,spriteSheetId:spr(key),paletteId:'',direction:'right',moveSpeed:1,animSpeed:key==='chest'?11:15,isPinned:false,persistent:false,collisionGroup:group,collisionExtraFlags:[],prefabScriptOverrides:{},script:seq(sym,script),startScript:[],updateScript:[],hit1Script:[],hit2Script:[],hit3Script:[]};
  if(k==='capsule'){a.animate=false;a.isPinned=true;a.animSpeed=255}
  write(dir+'/actors/'+k,a)
 }
 actor('capsule','capsule',9,9,[],'','Lucky capsule');
 for(const [n,[x,y,v]] of L.fish.entries()){
   const key=['','minnow','salmon','starfish'][v];
   actor('fish_'+n,key,x,y,[...hide,add(0,v),ping([0,940,1240,1540][v])],'1',key+' +'+v)
 }
 actor('chest','chest',...L.chest,[...hide,set(1,1),ping(1450,.19),say(item+'!\nGo right to\n'+friend+'!','bottom')],'1',item);
 const [a,b]=L.friends;
 actor(a[2],a[2],a[0],a[1],[say(night?'Pudding here!\nHold A to hop\nhigher.':'Hi, I am Mint!\nBerry lost her\nPearl Bell.'),say(hunt)],'',night?'Pudding':'Mint');
 const win=night?[say('Sora: My lamp!\nLook up, Mochi!\nMake a wish!'),add(9,1),go(3)]:
 [say('Berry: My bell!\nDing, ding!\nLast ferry!'),say('Hop aboard for\nthe lantern\nfestival!'),go(2)];
 const ending=[when(1,1,[ping(1100,.2),...win],[say('I am '+friend+'!\nPlease find my\n'+item+'.'),say(hunt)])];
 actor(b[2],b[2],b[0],b[1],ending,'',friend);
 const triggerKey='trigger_'+name+'_arrival';
 fs.mkdirSync(dir+'/triggers',{recursive:true});
 write(dir+'/triggers/arrival',{_resourceType:'trigger',id:uid(triggerKey),_index:0,symbol:triggerKey,prefabId:'',name:'Meet '+friend,x:b[0]-1,y:b[1],width:L.W-b[0]+1,height:1,prefabScriptOverrides:{},script:seq(triggerKey,ending),leaveScript:[]});
}
sc[3].paletteIds=[...palette('ending'),'default-ui'];sc[3].collisions=rle(Array(360).fill(0));
sc[3].script=seq('ending',[ev('AWAIT_INPUT',{input:['start']}),ping(),go(1)]);
write(paths[3]+'/scene',sc[3]);
