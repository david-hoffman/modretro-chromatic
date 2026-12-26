// Seal Cottage. The room stays playable after the four optional wishes.
// Generate from art/game.cjs. Positions are pixels on a 4 by 3 grid.
module.exports = function room({
  zone, spr, writeScene, ev, num, variable, comparison, when, set, inc, say,
  sound, setFrame, noCollision, vanish, quick, go, one, loop, waitKey, wait, earn
}) {
  const {s, actor} = zone(7, 'playhouse', 'playhouse', 'TOPDOWN', [-496, 0]);
  s.playerSpriteSheetId = spr('heartpin');
  const X = 40, Y = 41, held = 42, visited = 43, total = 74, occupant = 75;
  const seat = 100, editing = 104, lights = 105;
  const kitchen = 12, bath = 52, closet = 92, bed = 132, top = 56;
  const cast = [
    ['Mint',  'pal_mint',  12,  88, kitchen, 'a snack',   'Fridge', 1, 'Mint: Yum yum!'],
    ['Berry', 'pal_berry', 52, 120, closet,  'a new hat', 'Hats',   2, 'Berry: Ta-da!'],
    ['Sora',  'pal_sora',  92,  88, bed,     'a nap',     'Bed',    1, 'Sora: Zzz...'],
    ['Ducky', 'ducktoy',  132, 120, bath,    'bubbles',   'Tub',    3, 'Ducky: Quack!']
  ].map(([name,key,x,y,goal,wish,station,kind,cheer],i) => ({
    name, goal, wish, station, kind, cheer, start:[x,y], slot:i+1,
    x:44+i*3, y:45+i*3, hat:46+i*3, done:70+i,
    id:actor(key,key,Math.floor(x/8),y/8,[],'',name,{animate:false,animSpeed:255})
  }));
  const seals = cast.slice(0,3), duck = cast[3];
  const hint = actor('wish','merit',1,1,[],'','Wish star');
  const px = (actorId,x,y) => ev('ACTOR_SET_POSITION',{actorId,x,y,units:'pixels'});
  const copy = (to,from) => ev('SET_VALUE',{variable:String(to),value:variable(from)});
  const above = (y,d) => comparison('sub',variable(y),num(d));
  const at = (p,events) => ev('IF',{condition:comparison('and',
    comparison('eq',variable(p.x),variable(X)),comparison('eq',variable(p.y),variable(Y))
  )},{true:events,false:[]});
  const style = p => ev('ACTOR_SET_FRAME',{actorId:p.id,frame:variable(p.hat)});
  // Frames 3, 4 and 5 are the nap, bath and snack. Never equip those.
  const change = (v,delta) => delta>0
    ? [inc(v,1),when(v,3,[set(v,6)]),when(v,10,[set(v,0)])]
    : [when(v,0,[set(v,10)]),inc(v,-1),when(v,5,[set(v,2)])];
  const dress = p => [...change(p.hat,1),style(p),sound('hat')];
  const settle = cast.flatMap(p => [
    px(p.id,variable(p.x),variable(p.y)),style(p),
    ...(p===duck ? [when(p.y,top,[when(p.x,bath,[setFrame(p.id,1)])])] : [
      when(p.y,top,[
        when(p.x,kitchen,[setFrame(p.id,5)]),
        when(p.x,bath,[setFrame(p.id,4)]),
        when(p.x,bed,[setFrame(p.id,3)])
      ])
    ])
  ]);
  const showHand = px('player',variable(X),above(Y,26));
  // Only the carried sprite follows the cursor. Its saved coordinates remain
  // the origin for a swap or B undo until the player confirms the new spot.
  const refresh = [showHand,set(occupant,0),...cast.flatMap(p => [
    at(p,[set(occupant,p.slot)]),
    when(held,p.slot,[px(p.id,variable(X),above(Y,5))])
  ])];
  const intro = [
    say('A lift or drop\nArrows move\nB undo or leave'),
    say('Select: dress up\nStar: drop here!\nStart for hints')
  ];
  const advice = p => when(p.done,0,[
    say(p.name+' wants\n'+p.wish+'!\nTry: '+p.station)
  ],[say(p.name+' is happy!\nWishes: $74$/4\nPlay anywhere!')]);
  const help = [
    when(held,0,[
      when(occupant,0,[say('Wishes: $74$/4\nPick up a pal.\nFollow the star!')]),
      ...cast.map(p=>when(occupant,p.slot,[advice(p)])),
      say('Select: dress up\nDuck: dance!\nFloor: lights')
    ],[
      ...cast.map(p=>when(held,p.slot,[advice(p)])),
      say('A drop or swap\nB put back\nSelect: dress up')
    ])
  ];
  const empty = [sound('cursor'),when(Y,top,
    cast.map(p=>when(X,p.goal,[say(p.station+'\nLift a friend.\nDrop them here!')])),
    [say('Open spot!\nA lifts a pal.\nA here to drop.')])];
  const grab = [
    when(occupant,0,empty),
    ...cast.map(p=>when(occupant,p.slot,[
      set(held,p.slot),sound('grab'),setFrame('player',1),style(p),
      when(p.done,0,[px(hint,num(p.goal),num(10)),ev('ACTOR_SHOW',{actorId:hint})])
    ]))
  ];
  // Ducky conducts a wave. If lifted, Ducky stays in the player's hand.
  const bounce = p => [
    px(p.id,variable(p.x),above(p.y,7)),wait(5),
    px(p.id,variable(p.x),variable(p.y))
  ];
  const dance = [
    sound('splash'),setFrame(duck.id,1),
    ...seals.flatMap((p,i)=>[sound(['minnow','salmon','gold'][i]),...bounce(p)]),
    sound('pop'),when(held,duck.slot,[
      px(duck.id,variable(X),above(Y,13)),wait(5),px(duck.id,variable(X),above(Y,5))
    ],bounce(duck)),setFrame(duck.id,0)
  ];
  // The fitting room borrows the rug for the runway. Each seal has a
  // separate draft. Only A writes to the three saved style variables.
  const show = actorId => ev('ACTOR_SHOW',{actorId});
  const preview = p => 100+p.slot;
  const display = seals.flatMap((p,i) => [
    ev('ACTOR_SET_FRAME',{actorId:p.id,frame:variable(preview(p))}),
    when(seat,p.slot,[px('player',num(24+48*i),num(57))])
  ]);
  const cycle = d => [
    ...seals.map(p=>when(seat,p.slot,change(preview(p),d))),sound('hat')
  ];
  const outfitHelp = ev('TEXT',{
    text:'Left/right: look\nUp/down: pal\nA wear  B cancel',
    position:'bottom', minHeight:5, maxHeight:5, textHeight:3,
    speedIn:-3,speedOut:-3,closeWhen:'notModal'
  });
  const fitting = [
    copy(seat,occupant),set(editing,1),vanish(hint),setFrame('player',0),
    ...seals.flatMap((p,i)=>[
      copy(preview(p),p.hat),px(p.id,num(24+48*i),num(84))
    ]),
    px(duck.id,num(132),num(51)),sound('enter'),
    ev('TEXT_SET_ANIMATION_SPEED',{speedIn:0,speedOut:0,speed:0,allowFastForward:true}),
    outfitHelp,
    ev('LOOP_WHILE',{condition:comparison('eq',variable(editing),num(1))},{true:[
      ...display,
      waitKey('a','b','left','right','up','down'),
      one('b',[set(editing,0),sound('drop')],[
        one('a',[...seals.map(p=>copy(p.hat,preview(p))),set(editing,0),sound('prize')],[
          one('left',cycle(-1)),
          one('right',cycle(1)),
          one('up',[inc(seat,-1),when(seat,0,[set(seat,3)]),sound('cursor')]),
          one('down',[inc(seat,1),when(seat,4,[set(seat,1)]),sound('cursor')])
        ])
      ]),wait(1)
    ]}),
    ev('DIALOGUE_CLOSE_NONMODAL',{speed:-3}),quick,...settle,
    // Select is also available while carrying a seal. Restore the wish
    // marker and lifted pose without changing the saved grid location.
    ...seals.map(p=>when(held,p.slot,[
      setFrame('player',1),style(p),when(p.done,0,[show(hint)])
    ]))
  ];
  // Select on open floor toggles a persistent day/dusk palette. Reserve UI slot 7.
  const fs = require('node:fs');
  const night = Array.from({length:7},(_,i)=>JSON.parse(fs.readFileSync(
    __dirname+'/../../project/palettes/cottage_dusk_'+(i+1)+'.gbsres'
  )).id);
  const light = slots => ev('PALETTE_SET_BACKGROUND',Object.fromEntries(
    [...slots,'keep'].map((id,i)=>['palette'+i,id])
  ));
  const dusk = light(night), day = light(Array(7).fill('restore'));
  const toggle = [when(lights,0,[set(lights,1),dusk,sound('sleep')],[set(lights,0),day,sound('lantern')])];
  const select = [
    // Select never picks up a second friend underneath a carried one.
    when(held,0,[],[copy(occupant,held)]),
    when(occupant,0,toggle,[when(occupant,duck.slot,dance,fitting)])
  ];
  const award = p => [
    set(p.done,1),inc(total,1),set(occupant,p.slot),...earn(p.kind),sound('prize'),
    say(p.cheer+'\n'+['','Blue fish!','Pink fish!','Gold fish!'][p.kind]+'\nWishes: $74$/4')
  ];
  const swap = cast.map(p=>when(held,p.slot,[
    ...cast.filter(o=>o!==p).map(o=>when(occupant,o.slot,[copy(o.x,p.x),copy(o.y,p.y)])),
    copy(p.x,X),copy(p.y,Y)
  ]));
  const drop = [
    ...swap,vanish(hint),setFrame('player',0),...settle,sound('drop'),wait(4),
    // A swap gives the displaced friend a bounce at its new position.
    ...cast.map(p=>when(occupant,p.slot,[when(held,p.slot,[],[sound('pop'),...bounce(p)])])),
    // Reuse the occupant slot until the cursor is refreshed next turn.
    set(occupant,0),
    when(Y,top,[
      when(X,kitchen,[sound('snack')]),
      when(X,bath,[sound('bath')]),
      when(X,closet,[...seals.map(p=>when(held,p.slot,dress(p))),when(held,duck.slot,[sound('pop')])]),
      when(X,bed,[sound('sleep')])
    ]),
    ...cast.map(p=>when(held,p.slot,[
      ...bounce(p),
      when(Y,top,[when(X,p.goal,[when(p.done,0,award(p))])])
    ])),
    set(held,0),
    when(occupant,0,[],[when(total,4,[
      ...dance,say('All wishes met!\nSelect on Ducky\nto dance again!')
    ])])
  ];
  const back = [when(held,0,[go(4)],[
    ...cast.map(p=>when(held,p.slot,[copy(X,p.x),copy(Y,p.y)])),
    set(held,0),setFrame('player',0),vanish(hint),...settle,sound('drop')
  ])];
  const move = (key,v,d,limit) => one(key,[when(v,limit,[inc(v,d),sound('cursor')],[],'ne')]);
  const arrows = [
    move('left',X,-40,12),move('right',X,40,132),
    move('up',Y,-32,56),move('down',Y,32,120)
  ];
  // Prioritize actions over a held direction. In particular, a tap used to
  // dismiss a hint must not also pick up or drop the friend underneath it.
  const input = one('b',back,[
    one('start',help,[
      one('select',select,[
        one('a',[when(held,0,grab,drop)],arrows)
      ])
    ])
  ]);
  writeScene(7,[
    quick,set(held,0),set(X,12),set(Y,88),setFrame('player',0),showHand,
    noCollision(hint),vanish(hint),when(lights,1,[dusk]),
    when(visited,0,cast.flatMap(p=>[set(p.x,p.start[0]),set(p.y,p.start[1]),set(p.hat,0)])),
    ...cast.map(p=>noCollision(p.id)),...settle,
    when(visited,0,[set(visited,1),...intro]),
    loop([...refresh,waitKey('up','down','left','right','a','b','select','start'),input,wait(1)])
  ]);
};
