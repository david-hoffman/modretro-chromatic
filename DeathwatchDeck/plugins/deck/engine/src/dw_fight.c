#pragma bank 255
#include "deck.h"

static UINT8 gap(UINT8 a, UINT8 b) { return a>b ? a-b : b-a; }
static UINT8 distance(Mob *m, UINT8 x, UINT8 y) {
    return gap(m->x,x)+gap(m->y,y);
}
static UINT8 walkable(UINT8 x, UINT8 y) {
    if (x<18 || x>142 || y<50 || y>117) return 0;
    return g.room!=CROSS || gap(x,80)<15 || gap(y,80)<18;
}

static void walk(void) {
    UINT8 nx=g.x, ny=g.y;
    if(keys & J_LEFT) { --nx; g.face=WEST; }
    if(keys & J_RIGHT) { ++nx; g.face=EAST; }
    if(keys & J_UP) { --ny; g.face=NORTH; }
    if(keys & J_DOWN) { ++ny; g.face=SOUTH; }
    if(walkable(nx,g.y)) g.x=nx;
    if(walkable(g.x,ny)) g.y=ny;
}

// Crosswalk vents and the optional southern breach are actual spawn lanes.
static void spawn(Mob *m, UINT8 big) {
    UINT8 r=roll();
    UINT8 side=r&3;
    if (g.room==SANCTUM) side=g.breach ? r%3 : r&1;
    UINT8 p=roll();
    switch (side) {
        case 0: m->x=16; m->y=g.room==CROSS ? 80 : 54+(p&55); break;
        case 1: m->x=144; m->y=g.room==CROSS ? 80 : 54+(p&55); break;
        default: m->x=g.room==CROSS ? 80 : 24+(p%112);
                 m->y=side==2 ? 117 : 49; break;
    }
    if (g.room==SANCTUM && side==2) m->x=80;
    m->kind=big ? 2 : (g.room>=NAVE && p<(g.mutation==2 ? 104 : 58));
    m->hp=big ? 44 : m->kind ? 7 : (g.room>=NAVE ? 4 : 3);
    m->warn=big ? 56 : 30;
    m->hit=m->stagger=0;
    if (big) audio(ALARM);
}

static UINT8 forward(Mob *m) {
    switch (g.face) {
        case EAST:return m->x>=g.x;
        case WEST:return m->x<=g.x;
        case NORTH:return m->y<=g.y;
        default:return m->y>=g.y;
    }
}

static Mob *target(UINT8 x, UINT8 y, UINT8 range, UINT8 aiming) {
    Mob *found=0;
    UINT8 bestScore=255;
    for (UINT8 i=0;i<MOBS;i++) {
        Mob *m=&g.mob[i];
        if (!m->hp || m->warn) continue;
        UINT8 d=distance(m,x,y);
        if (d>range) continue;
        if (aiming && d>19 && !forward(m)) d+=28;
        if (d<bestScore) { bestScore=d; found=m; }
    }
    return found;
}

static UINT8 earned;
static void damage(Mob *m, UINT8 n) {
    if (m->hp>n) {
        m->hp-=n; m->hit=5;
        if (m->kind!=2) m->stagger=3+g.perk[KNOCK]*5;
        return;
    }
    m->hp=0;
    ++g.kills;
    earned+=2+m->kind;
    if (m->kind==2) { g.boss=2; audio(DING); }
    if (g.perk[LEECH] && (g.kills%(6-g.perk[LEECH]*2)==0) &&
        g.hp[g.active]<g.maxhp) ++g.hp[g.active];
}

static void shoot(void) {
    UINT8 a=g.active, n, i;
    Mob *m=target(g.x,g.y,160,1);
    if (!m) return; // Hold to cover an approach without wasting ammunition.
    UINT8 d=distance(m,g.x,g.y);
    if (d<=21 || !g.ammo[a]) {
        if (d>24) return;
        audio(CRUSH);
        g.blade=9; g.cool=17-g.perk[CYCLING]*2;
        n=(a==SAW ? 7 : 4)+g.perk[DAMAGE];
        for (i=0;i<MOBS;i++) {
            Mob *q=&g.mob[i];
            if (q->hp && !q->warn && distance(q,g.x,g.y)<25+g.perk[CLEAVE]*8)
                damage(q,n);
        }
        return;
    }
    --g.ammo[a];
    g.face=m->x<g.x ? WEST : EAST;
    g.fx=m->x; g.fy=m->y; g.flash=6;
    if (a==FIRE) {
        g.burn=94; g.bx=m->x; g.by=m->y;
        g.cool=33-g.perk[CYCLING]*4;
        for (i=0;i<MOBS;i++) {
            Mob *q=&g.mob[i];
            if(q->hp && !q->warn && distance(q,g.bx,g.by)<43)
                damage(q,6+g.perk[DAMAGE]);
        }
        audio(BURN);
    } else {
        g.cool=(a==CANNON ? 10 : 15)-g.perk[CYCLING]*2;
        n=(a==CANNON ? 4 : 2)+g.perk[DAMAGE];
        damage(m,n);
        audio(GUN);
    }
}

static void cover(void) {
    if(g.alive<2) return;
    UINT8 x=g.guard ? g.gx : g.x, y=g.guard ? g.gy : g.y;
    Mob *m=target(x,y,g.guard ? 106 : 62,0);
    if (!m) return;
    g.assist=(g.guard ? 44 : 70)-g.perk[SENTRY]*10;
    g.tracer=5; g.tx=m->x; g.ty=m->y;
    g.fromx=x; g.fromy=y;
    damage(m,1+g.perk[SENTRY]);
}

static void contact(Mob *m) {
    if (g.hurt) return;
    g.hurt=55;
    audio(HURT);
    m->stagger=18;
    if (--g.hp[g.active]==0) {
        if (--g.alive==0) { mode=LOST; panel(); return; }
        switch_role();
    }
}

static void pursue(Mob *m, UINT8 i) {
    if (m->warn) { --m->warn; return; }
    if (m->hit) --m->hit;
    if (g.burn && !(tick&15) && distance(m,g.bx,g.by)<33) {
        damage(m,2);
        if(!m->hp) return;
    }
    if(m->stagger) { --m->stagger; return; }
    // Two lanes in the Sanctum also threaten the astropath directly.
    UINT8 x=g.x,y=g.y;
    if (g.room==SANCTUM && i&1) { x=80; y=64; }
    if (distance(m,x,y)<14 || distance(m,g.x,g.y)<15) { contact(m); return; }
    UINT8 step=tick+i;
    if (m->kind && (step&1)) return;
    if (!m->kind && (g.mutation==0 ? (step&3)==3 : (step&1))) return;
    if (g.room==CROSS) {
        if(gap(m->x,80)>14 && gap(y,80)>17) { x=80; y=80; }
        if(gap(m->y,80)>17 && gap(x,80)>14) { x=80; y=80; }
    }
    if (m->x!=x && (m->y==y || gap(m->x,x)>gap(m->y,y))) {
        if(m->x<x) ++m->x; else --m->x;
    } else if(m->y!=y) {
        if(m->y<y) ++m->y; else --m->y;
    }
}

static void siege_clock(void) {
    if (++g.time<10) return;
    g.time=0;
    if (g.sign<100) ++g.sign;
    if (g.sign==100 && g.boss==2) { mode=WON; audio(DING); panel(); return; }
    if(g.sign<100 && g.left<2 && g.sign%(g.breach ? 5 : 7)==0) ++g.left;
}

void fight(void) BANKED {
    earned=0;
    if(g.entry) --g.entry;
    if(g.cool) --g.cool;
    if(g.blade) --g.blade;
    if(g.flash) --g.flash;
    if(g.hurt) --g.hurt;
    if(g.assist) --g.assist;
    if(g.burn) --g.burn;
    if(g.tracer) --g.tracer;
    if(g.wave) --g.wave;
    g.walking=(keys&15)!=0;
    walk();
    if (g.perk[HASTE] && ((tick&3)<g.perk[HASTE])) walk();
    g.pickupHint=g.pickup && gap(g.x,g.px)<24 && gap(g.y,g.py)<24;
    if (g.room==SANCTUM) {
        siege_clock();
        if (mode!=PLAY) return;
    }
    if ((keys&J_A) && !g.cool) shoot();
    if (!g.assist) cover();

    UINT8 living=0;
    for(UINT8 i=0; i<MOBS; i++) {
        Mob *m=&g.mob[i];
        if (m->hp) {
            pursue(m,i);
            if(mode!=PLAY) return;
        } else if(g.room==SANCTUM && !g.boss && g.sign>=62) {
            spawn(m,1); g.boss=1;
        } else if (g.left && !g.wave) {
            spawn(m,0);
            --g.left;
            g.wave=g.room==HULL ? 57 : 32+(roll()&15);
        }
        if(m->hp) ++living;
    }
    if(!living && !g.left && g.room!=SANCTUM) g.cleared |= BIT(g.room);
    if(earned) award(earned);
}
