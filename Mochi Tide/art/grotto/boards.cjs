// One pair of boards per tide. Scramble with legal taps in each rule set.
// Tiles are indexed left to right, then top to bottom.
const boards=[
 {name:'Star cross',hint:'A flips a plus\nshape (+).',taps:[[4],[0,4,8]],affects:(x,y)=>x+y<=1},
 {name:'Snowflakes',hint:'A flips a gem +\nits diagonals.',taps:[[1,6,8],[0,2,3,5]],affects:(x,y)=>x===y&&x<=1},
 {name:'Moonbeams',hint:'A flips a 3x3\nbox around you.',taps:[[0,4,6,8],[2,3,4,6,8]],affects:(x,y)=>x<=1&&y<=1}
]
const cells=Array.from({length:9},(_,i)=>i)
const touched=(b,i)=>cells.filter(j=>b.affects(Math.abs(i%3-j%3),Math.abs((i/3|0)-(j/3|0))))
const initial=(b,taps)=>cells.map(i=>1-taps.filter(j=>touched(b,i).includes(j)).length%2)
function puzzle({zone,spr,quick,set,inc,when,noCollision,ev,num,comparison,variable,go,
    position,one,sound,wait,waitKey,setFrame,say,loop,finish,writeScene}){
 const {s,actor,id}=zone(5,'grotto','grotto','TOPDOWN',[-496,262])
 s.playerSpriteSheetId=spr('focus')
 const col=i=>5+4*(i%3),row=i=>5+4*Math.floor(i/3)
 const setup=(b,n)=>{
   const state=initial(b,b.taps[n])
   return [...cells.flatMap(i=>[set(20+i,state[i]),setFrame(id('gem'+i),state[i])]),
     set(31,state.reduce((a,v)=>a+v,0)),say(b.name+' '+(n+1)+'/2\n'+b.hint),
     ...(!n?[say('Make all gold!\nStart to reset\nB to map + save')]:[])]
 }
 const events=[quick,set(29,9),set(30,9)]
 for(const i of cells){
   actor('gem'+i,'crystal',col(i),row(i),[],'','Crystal '+(i+1),{animate:false,animSpeed:255})
   events.push(noCollision(id('gem'+i)))
 }
 const where=i=>comparison('and',comparison('eq',variable(29),num(col(i))),comparison('eq',variable(30),num(row(i))))
 const turn=b=>cells.map(i=>{
   const nearby=touched(b,i).map(where).reduce((a,v)=>comparison('or',a,v))
   const change=v=>[set(20+i,v),setFrame(id('gem'+i),v),inc(31,v?1:-1)]
   return ev('IF',{condition:nearby},{true:[when(20+i,0,change(1),change(0))],false:[]})
 })
 const move=(key,v,d)=>one(key,[when(v,d>0?13:5,[inc(v,d),sound('cursor')],[],'ne')])
 events.push(...boards.map((b,i)=>when(80,i+1,[when(32,0,setup(b,0),setup(b,1))])),
   loop([waitKey('a','b','left','right','up','down','start'),one('b',[go(4)]),one('start',[go(5)]),
     move('left',29,-4),move('right',29,4),move('up',30,-4),move('down',30,4),
     position('player',variable(29),variable(30)),
     one('a',[sound('crystal'),...boards.map((b,i)=>when(80,i+1,turn(b))),
       when(31,9,[wait(15),when(32,0,[set(32,1),sound('star'),go(5)],
         finish(2,'The cave glows!\nSweet dreams,\nlittle seal.'))])]),wait(1)]))
 writeScene(5,events)
}
module.exports={boards,initial,touched,puzzle}
