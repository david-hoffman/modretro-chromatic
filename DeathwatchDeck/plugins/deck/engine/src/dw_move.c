#pragma bank 255
#include "deck.h"

// Obstacles occupy the four intersections of two machinery strips and two
// raised decks. The rest of each row and column connects to a central aisle.
typedef struct { UINT8 left, right, top, bottom; } Bounds;
static const Bounds blocks[] = {
    {48,87,80,191}, {56,79,72,199}, {56,79,72,199},
    {0,0,0,0}, {40,95,80,191}, {48,87,80,191}, {0,0,0,0}
};
static UINT8 left, right, top, bottom;

static UINT8 xwall(UINT8 x) {
    if (x>127) x=255-x;
    return x>=left && x<=right;
}
static UINT8 ywall(UINT8 y) {
    return (y>=top && y<=103) || (y>=168 && y<=bottom);
}
static UINT8 open_at(UINT8 x, UINT8 y) {
    if(x<20 || x>235 || y<52 || y>220) return 0;
    if(g.room==CROSS) return (x>=96 && x<=159) || (y>=104 && y<=167);
    return !xwall(x) || !ywall(y);
}
UINT8 passable(UINT8 x,UINT8 y) BANKED {
    return open_at(x,y);
}

static UINT8 towards(UINT8 v,UINT8 end) {
    if(v==end) return v;
    return v<end ? v+1 : v-1;
}

// Travel down unobstructed aisles before cutting across into a side lane.
// This avoids getting stuck on a corner even if a target doubles back.
static void steer(UINT8 *px, UINT8 *py, UINT8 tx, UINT8 ty) {
    UINT8 x=*px, y=*py;
    if(x==tx && y==ty) return;
    if(g.room==CROSS) {
        if((x<96 || x>159) && (ty<104 || ty>167)) { tx=128; ty=136; }
        else if((y<104 || y>167) && (tx<96 || tx>159)) { tx=128; ty=136; }
    } else if (g.room!=SANCTUM) {
        // Even numbers are open lanes, odd numbers are obstruction bands.
        UINT8 cx=x<left?0:x<=right?1:x<255-right?2:x<=255-left?3:4;
        UINT8 cy=y<top?0:y<=103?1:y<168?2:y<=bottom?3:4;
        UINT8 ex=tx<left?0:tx<=right?1:tx<255-right?2:tx<=255-left?3:4;
        UINT8 ey=ty<top?0:ty<=103?1:ty<168?2:ty<=bottom?3:4;
        if (cx==ex && !(cx&1)) { /* aligned along the deck */ }
        else if (cy==ey && !(cy&1)) { /* aligned along an aisle */ }
        else if (cx&1) {
            if (cx==ex) tx=128;
            ty=y;
        } else if (cy&1) {
            if (cy==ey) ty=136;
            tx=x;
        } else if (ex&1) {
            if (cy!=ey) tx=x;
        } else if (ey&1) {
            if (cx!=ex) ty=y;
        } else {
            ty=y;
        }
    }
    UINT8 nx=towards(x,tx), ny=towards(y,ty);
    if (open_at(nx,ny)) { *px=nx; *py=ny; }
    else if(open_at(nx,y)) *px=nx;
    else *py=ny;
}
void hunt(Mob *m,UINT8 x,UINT8 y) BANKED {
    steer(&m->x,&m->y,x,y);
}

static UINT8 view(UINT8 pos,UINT8 half,UINT8 limit) {
    if(pos<=half) return 0;
    if(pos-half>=limit) return limit;
    return pos-half;
}
static UINT8 chase(UINT8 v, UINT8 dest) {
    if(v+4<dest) return v+4;
    if(dest+4<v) return v-4;
    return dest;
}
void track(void) BANKED {
    g.camX=chase(g.camX,view(SX,80,96));
    g.camY=chase(g.camY,view(SY,56,128));
}

void place_player(UINT8 x, UINT8 y, UINT8 face) BANKED {
    const Bounds *b=&blocks[g.room];
    left=b->left; right=b->right; top=b->top; bottom=b->bottom;
    SX=x; SY=y; FACING=face;
    g.pilgrimX=x; g.pilgrimY=y+18;
    g.camX=view(x,80,96); g.camY=view(y,56,128);
    g.moving=0;
}

static void walk(void) {
    UINT8 x=SX, y=SY;
    if(keys & J_LEFT) { --x; FACING=WEST; }
    if(keys & J_RIGHT) { ++x; FACING=EAST; }
    if(keys & J_UP) { --y; FACING=NORTH; }
    if(keys & J_DOWN) { ++y; FACING=SOUTH; }
    if(open_at(x,SY)) SX=x;
    if(open_at(SX,y)) SY=y;
}

void step_player(void) BANKED {
    UINT8 ox=SX,oy=SY;
    walk();
    if (g.perk[HASTE] && ((tick&3)<g.perk[HASTE])) walk();
    g.moving=ox!=SX || oy!=SY;
    if(!g.escort || g.room==SANCTUM) return;

    // The psyker walks alongside in aisles too narrow for a vertical offset.
    UINT8 x=SX, y=SY+18;
    if(!open_at(x,y)) y=SY-18;
    if(!open_at(x,y)) {
        y=SY;
        x=open_at(SX+18,y) ? SX+18 : SX-18;
    }
    steer(&g.pilgrimX,&g.pilgrimY,x,y);
}
