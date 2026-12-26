// Puffer patrol. The route and the safe landing spot are in 8px tiles.
module.exports = function patrol({actor,ev,num,seq,wait,sound,position},key,points) {
  const [x,y,endX,endY,safeX,safeY] = points
  if (x===endX && y===endY) throw Error('Empty puffer route: '+key)
  // Actor updates loop on their own. Ignore other actors during motion so
  // touching the seal triggers the hit script instead of blocking the patrol.
  const swim = (tx,ty) => ev('ACTOR_MOVE_TO',{
    actorId:'$self$',x:num(tx),y:num(ty),units:'tiles',moveType:'diagonal',
    collideWith:[],lockDirection:[]
  })
  const route = [swim(endX,endY),wait(6),swim(x,y),wait(6)]
  const zero = engineFieldKey => ev('ENGINE_FIELD_SET',{engineFieldKey,value:num(0)})
  // Teleport before any waits. Clear jump momentum and detach from lifts.
  // The two blinks fit inside the engine's 20-frame hit protection.
  const blink = () => [ev('ACTOR_HIDE',{actorId:'player'}),wait(3),ev('ACTOR_SHOW',{actorId:'player'})]
  const hit = [
    sound('miss'),zero('plat_vel_x'),zero('plat_vel_y'),
    ev('PLATFORMER_STATE_SET',{state:'fall'}),
    position('player',num(safeX),num(safeY)),
    ...blink(),wait(3),...blink()
  ]
  return actor(key,'puffer',x,y,hit,'1','Prickly puffer',{
    moveSpeed:0.5, animSpeed:7,
    updateScript:seq(key+'/swim/'+points.join('/'),route)
  })
}
