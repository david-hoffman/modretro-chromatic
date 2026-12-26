// Sunbeam Cove. A round is one fish. Keep one input loop for all three
// courses so the scenery and the timing test always use the same coordinates.
module.exports = function fishing({
  zone, writeScene, ev, num, variable, comparison, when, set, inc, add, say,
  sound, setFrame, noCollision, vanish, quick, savedLook, go, one, wait, earn, finish
}) {
  const {actor}=zone(6,'cove','cove','TOPDOWN',[-250,262])
  const still={animate:false,animSpeed:255}
  const pole=actor('pole','rod',8,8,[],'','Bamboo rod',still)
  const bob=actor('bob','float',11,10,[],'','Bobber',still)
  const fish=['minnow','salmon','starfish'].map((k,i)=>actor('catch'+i,k,1,13,[],'',k))
  const net=actor('net','pearl_hoop',11,14,[],'','Pearl net',still)
  const bead=actor('bead','line_bead',11,12,[],'','Pearl on the line',still)
  const meter=actor('hearts','catch_meter',16,1,[],'','Three catches',still)
  const fx=33, left=34, held=35, count=36, caught=37, cooldown=38, course=80
  const nx=81, ny=82, fy=83, up=84, locked=85, radius=86, tipsHeld=87
  const px=(actorId,x,y)=>ev('ACTOR_SET_POSITION',{actorId,x,y,units:'pixels'})
  const show=actorId=>ev('ACTOR_SHOW',{actorId})
  const until=(v,n,steps)=>ev('LOOP_WHILE',{condition:comparison('lt',variable(v),num(n))},{true:steps})
  const midpoint=(v,anchor)=>comparison('shr',comparison('add',variable(v),num(anchor)),num(1))
  const placeNet=[px(net,variable(nx),variable(ny)),px(bead,midpoint(nx,88),midpoint(ny,80))]
  const eachFish=make=>fish.map((id,i)=>when(count,i,make(id,i)))
  const help=[
    when(course,1,[say('1  Sunny Bay\nLeft/right: aim\nthe pink net.')],
      [when(course,2,[say('2  Twin Tides\nUse all arrows!\nChange depth.')],
                     [say('3  Zigzag Reef\nUse all arrows!\nTrack the dives.')])]),
    say('Hold A on gold!\nCatch 3 fish.\nStart help B map')
  ]
  const steer=(key,v,d,limit)=>one(key,[when(v,limit,[inc(v,d)],[],d>0?'lt':'gt')])
  // Both axes bounce without random turns. Sunny Bay stays in shallow water.
  const bounce=(coord,reverse,lo,hi)=>[when(coord,lo,[set(reverse,0)],[],'lte'),
    when(coord,hi,[set(reverse,1)],[],'gte')]
  const move=(coord,reverse,speed)=>when(reverse,1,[inc(coord,-speed)],[inc(coord,speed)])
  const swim=[
    when(course,2,bounce(fx,left,14,138),[
      when(count,1,bounce(fx,left,14,54),bounce(fx,left,102,138))]),
    when(course,1,[move(fx,left,1)],[move(fx,left,2)]),
    when(course,3,[...bounce(fy,up,100,128),move(fy,up,1)]),
    ...eachFish(id=>[px(id,variable(fx),variable(fy))])
  ]
  const near=(a,b)=>comparison('lte',{type:'abs',value:comparison('sub',variable(a),variable(b))},variable(radius))
  const reset=[set(locked,0),setFrame(net,0),setFrame(bob,0)]
  const focus=ev('IF',{condition:comparison('and',near(nx,fx),near(ny,fy))},{
    true:[when(locked,0,[set(locked,1),setFrame(net,1),setFrame(bob,1),sound('cursor')])],
    false:[when(locked,1,reset)]
  })
  // Test the lock the player actually saw. Do not advance the fish first.
  const reel=one('a',[when(held,0,[set(held,1),when(cooldown,0,[
    when(locked,1,[set(caught,1),sound('splash'),setFrame(bob,2)],
                  [set(cooldown,8),setFrame(net,2),setFrame(bob,2),sound('miss')])
  ])])],[set(held,0)])
  const turn=[
    one('b',[go(4)]),
    one('start',[when(tipsHeld,0,[set(tipsHeld,1),...help,set(held,1)])],[set(tipsHeld,0)]),
    reel,
    when(caught,0,[
      steer('left',nx,-3,13),steer('right',nx,3,136),
      when(course,1,[],[steer('up',ny,-2,100),steer('down',ny,2,128)],'eq'),
      ...placeNet,...swim,
      when(cooldown,0,[focus],[inc(cooldown,-1),when(cooldown,0,reset)]),
      wait(2)
    ])
  ]
  const round=[
    ...reset,set(held,1),set(caught,0),set(cooldown,0),
    when(count,1,[set(fx,14),set(left,0),set(fy,100),set(up,0)],
                 [set(fx,138),set(left,1),set(fy,128),set(up,1)]),
    when(course,1,[set(fy,114)]),
    ...eachFish(id=>[px(id,variable(fx),variable(fy)),show(id)]),
    ...placeNet,show(bead),show(net),sound('cast'),
    until(caught,1,turn),
    vanish(bead),vanish(net),wait(7),
    ...eachFish((id,i)=>[
      px(id,num(88),num(75)),wait(6),px(id,num(65),num(44)),wait(6),
      px(id,num(42),num(39)),sound(['minnow','salmon','gold'][i]),setFrame(meter,i+1),
      ...earn(i+1),wait(13),vanish(id),setFrame(bob,0),
      say(['Blue minnow +1\nNext: pink!','Pink salmon +1\nLast: gold!','Gold fish +1\nBasket full!'][i])
    ]),
    add(count,1)
  ]
  writeScene(6,[quick,...savedLook,
    ...[pole,bob,...fish,net,bead,meter].map(noCollision),
    ...[...fish,net,bead].map(vanish),px(meter,num(130),num(11)),
    when(course,1,[set(course,1)],[],'lt'),
    set(count,0),set(tipsHeld,0),set(nx,88),set(ny,114),
    when(course,1,[set(radius,10)],[when(course,2,[set(radius,8)],[set(radius,7)])]),
    ...help,until(count,3,round),...finish(3,'A feast for the\nwhole island!')])
}
