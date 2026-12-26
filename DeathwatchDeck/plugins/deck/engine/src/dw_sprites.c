#pragma bank 255
#include "deck.h"

static UINT8 used;

// Draw in world coordinates, clipping before narrowing to hardware coordinates.
// The window's priority masks the bottom of actors at the instrument panel.
static void piece(UINT8 x, UINT8 y, UINT8 tile, UINT8 prop) {
    INT16 sx=(INT16)x-g.camX+4, sy=(INT16)y-g.camY+8;
    if (sx<=0 || sx>=168 || sy<=0 || sy>=120 || used>=40) return;
    if(tile>=64) prop|=S_BANK;
    if(tile<128) tile=192+(tile&63);
    set_sprite_tile(used,tile);
    set_sprite_prop(used,prop);
    move_sprite(used,sx,sy);
    ++used;
}

static void actor(UINT8 x,UINT8 y,UINT8 tile,UINT8 prop) {
    UINT8 off=prop&S_FLIPX ? 2 : 0;
    piece(x-4,y,tile+off,prop);
    piece(x+4,y,tile+2-off,prop);
}

static void alpha(Mob *m, UINT8 prop) {
    UINT8 y=m->y-8-((tick>>3)&1);
    // Three 8 x 16 columns per half. Mirror the order as well as the pixels.
    for(UINT8 i=0;i<3;i++) {
        UINT8 tile=172+((prop&S_FLIPX) ? 4-2*i : 2*i);
        UINT8 x=m->x-8+8*i;
        piece(x,y,tile,prop);
        piece(x,y+16,tile+6,prop);
    }
}

static void marine(void) {
    UINT8 face=FACING, pose=g.active*24;
    if(face==SOUTH) pose+=8;
    if(face==NORTH) pose+=16;
    if (g.moving && (tick&8)) pose+=4;
    UINT8 pal=(g.hurt&4) && g.wasHit ? 7 : g.active;
    actor(SX,SY,pose,pal|(face==WEST?S_FLIPX:0));
    if (g.notice && g.healing) piece(SX,SY-12-(tick&3),160,3);
}

static void projectiles(void) {
    for(UINT8 i=0;i<2;i++) {
        Shot *b=&g.shot[i];
        if(!b->ttl) continue;
        piece(b->x,b->y,b->role==FIRE?164:162,6);
        if(b->role==FIRE) piece(b->x-b->dx,b->y-b->dy,154,6);
    }
    if(g.flash) {
        UINT8 d=g.muzzle;
        if(d==NORTH || d==SOUTH) piece(SX,d==NORTH?SY-11:SY+11,154,6);
        else piece(d==WEST?SX-11:SX+11,SY,154,6|(d==WEST?S_FLIPX:0));
    }
    if(g.blade) {
        piece(SX-10,SY,154,6|S_FLIPX);
        piece(SX+10,SY,154,6);
    }
    if(g.burn) {
        piece(g.bx-9,g.by,164,6|S_FLIPX);
        piece(g.bx,g.by-(tick&3),164,6);
        piece(g.bx+9,g.by,164,6);
    }
    if(g.sentry.ttl) piece(g.sentry.x,g.sentry.y,162,0);
}

// A small red bearing follows a contact beyond the camera. Keep these
// below actors in the hardware priority list, especially near the corners.
static void bearing(Mob *m) {
    INT16 x=(INT16)m->x-g.camX, y=(INT16)m->y-g.camY;
    if(x<0 || x>=160) {
        UINT8 v=y<7 ? 7 : y>104 ? 104 : y;
        piece(g.camX+(x<0 ? 4 : 156),g.camY+v,168,7|(x<0 ? S_FLIPX : 0));
    } else if(y<0 || y>=112) {
        piece(g.camX+(x<5 ? 5 : x>154 ? 154 : x),g.camY+(y<0 ? 4 : 108),
              170,7|(y<0 ? S_FLIPY : 0));
    }
}

void sprites(void) BANKED {
    used=0;
    piece(SX,SY-18,152,6);
    marine();
    if(g.acid) {
        UINT8 d=g.acid>12 ? 13 : 6;
        UINT8 v=g.acid>12 ? 156 : 164;
        if(g.acid>27 || (tick&6)) {
            piece(g.ax-d,g.ay,v,7); piece(g.ax+d,g.ay,v,7);
            piece(g.ax,g.ay+d,v,7); piece(g.ax,g.ay-d,v,7);
        }
    }
    if(g.pickup==PSYKER) actor(g.px,g.py,144+(tick&16?4:0),6);
    else if(g.pickup==SUPPLY) piece(g.px,g.py,166,3);
    else if(g.pickup) piece(g.px,g.py+(tick&16?1:0),158,0);
    projectiles();
    for (UINT8 j=0;j<MOBS;j++) {
        Mob *m=&g.mob[(j+(tick>>1))&3];
        if(!m->hp) continue;
        if(m->warn) {
            if(m->warn&6) piece(m->x,m->y,156,7);
        } else {
            UINT8 c=m->kind ? 7 : 5;
            if(m->hit) c=6;
            if(m->x<SX) c|=S_FLIPX;
            if(m->kind==2) alpha(m,c);
            else actor(m->x,m->y,(m->kind?136:128)+(tick&8 ? 4 : 0),c);
        }
    }
    if (g.escort) {
        if(g.room==SANCTUM) actor(128,74,(tick&32)?148:144,6);
        else actor(g.pilgrimX,g.pilgrimY,g.moving && (tick&8)?148:144,6);
    }
    for(UINT8 i=0;i<MOBS;i++) if(g.mob[i].hp) bearing(&g.mob[i]);
    while(used<40) hide_sprite(used++);
}
