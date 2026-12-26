#pragma bank 255
#include "deck.h"

static UINT8 gap(UINT8 a, UINT8 b) { return a>b ? a-b : b-a; }
// A full-room Manhattan sum can exceed 255. Use the longer axis here.
static UINT8 distance(Mob *m, UINT8 x, UINT8 y) {
    UINT8 dx=gap(m->x,x), dy=gap(m->y,y);
    return dx>dy ? dx : dy;
}

// Crosswalk vents and the optional southern breach are actual spawn lanes.
static void spawn(Mob *m, UINT8 big) {
    UINT8 r=roll();
    UINT8 side=r&3;
    if (g.room==SANCTUM) side=g.breach ? r%3 : r&1;
    UINT8 p=roll();
    switch (side) {
        case 0: m->x=20; m->y=g.room==CROSS ? 136 : 56+(p%158); break;
        case 1: m->x=235; m->y=g.room==CROSS ? 136 : 56+(p%158); break;
        default: m->x=g.room==CROSS ? 128 : 25+(p%206);
                 m->y=side==2 ? 220 : 52; break;
    }
    if (g.room==SANCTUM && side==2) m->x=128;
    m->kind=big ? 2 : (g.room>=NAVE && p<(g.mutation==2 ? 104 : 58));
    m->hp=big ? 58 : m->kind ? 9 : (g.room>=NAVE ? 5 : 3);
    if (big) g.bossHP=m->hp;
    m->warn=big ? 56 : 30;
    m->hit=m->stagger=0;
    if (big) audio(ALARM);
}

static UINT8 forward(Mob *m) {
    UINT8 x=gap(m->x,SX), y=gap(m->y,SY);
    // Reject enemies behind the muzzle and outside the aiming cone.
    if (FACING<=WEST) {
        if ((FACING==EAST) != (m->x>=SX)) return 0;
        return y<=x+5;
    }
    if ((FACING==SOUTH) != (m->y>=SY)) return 0;
    return x<=y+5;
}

static Mob *target(UINT8 x, UINT8 y, UINT8 range, UINT8 aiming) {
    Mob *found=0;
    UINT8 bestScore=255;
    for (UINT8 i=0;i<MOBS;i++) {
        Mob *m=&g.mob[i];
        if (!m->hp || m->warn) continue;
        UINT8 d=distance(m,x,y);
        if (d>range) continue;
        if (aiming && d>18 && !forward(m)) continue;
        if (d<bestScore) { bestScore=d; found=m; }
    }
    return found;
}

static UINT8 earned;
static void damage(Mob *m, UINT8 n) {
    if (m->hp>n) {
        m->hp-=n; m->hit=5;
        if(m->kind==2) g.bossHP=m->hp;
        if (m->kind!=2) m->stagger=3+g.perk[KNOCK]*5;
        return;
    }
    m->hp=0;
    ++g.kills;
    earned+=2+m->kind;
    if (m->kind==2) {
        g.boss=2; g.bossHP=0;
        if (g.sign<100) audio(DING);
    }
    if (g.perk[LEECH] && (g.kills%(6-g.perk[LEECH]*2)==0) &&
        g.hp[g.active]<g.maxhp) ++g.hp[g.active];
}

static void impact(Shot *b, Mob *m) {
    if(b->role==FIRE) {
        g.burn=69; g.bx=b->x; g.by=b->y;
        for (UINT8 i=0;i<MOBS;i++) {
            Mob *q=&g.mob[i];
            if(q->hp && !q->warn && distance(q,b->x,b->y)<34)
                damage(q,6+g.perk[DAMAGE]);
        }
    } else if (m) damage(m,(b->role==CANNON ? 4 : 2)+g.perk[DAMAGE]);
    b->ttl=0;
}

static void advance(Shot *b) {
    if (!b->ttl) return;
    UINT8 x=b->x+b->dx,y=b->y+b->dy;
    if (!passable(x,y)) { impact(b,0); return; }
    b->x=x; b->y=y;
    for (UINT8 i=0;i<MOBS;i++) {
        Mob *m=&g.mob[i];
        if (m->hp && !m->warn && distance(m,x,y)<=10) {
            impact(b,m);
            return;
        }
    }
    if(!--b->ttl) impact(b,0);
}

// Round to the nearest pixel per tick. Truncating the minor axis can
// miss a stationary contact by 15 pixels over a 16-tick flight.
static INT8 aim_step(INT16 delta, UINT8 d) {
    INT16 half=d>>1;
    return (delta*6 + (delta<0 ? -half : half)) / d;
}

static void shoot(void) {
    UINT8 a=g.active;
    Mob *m=target(SX,SY,95,1);
    if (!g.ammo[a] || (m && distance(m,SX,SY)<=18)) {
        audio(CRUSH);
        g.blade=8; g.cool[a]=(a==SAW ? 14 : 22)-g.perk[CYCLING]*2;
        for (UINT8 i=0;i<MOBS;i++) {
            Mob *q=&g.mob[i];
            if (q->hp && !q->warn && distance(q,SX,SY)<22+g.perk[CLEAVE]*7)
                damage(q,(a==SAW ? 7 : 4)+g.perk[DAMAGE]);
        }
        return;
    }
    Shot *b=g.shot[0].ttl ? &g.shot[1] : &g.shot[0];
    if(b->ttl) return;
    --g.ammo[a];
    b->role=a; b->x=SX; b->y=SY;
    b->ttl=(a==FIRE ? 10 : 16);
    // Empty lanes still take a real round. Bias towards a contact only on fire.
    if (m) {
        UINT8 d=distance(m,SX,SY);
        b->dx=aim_step((INT16)m->x-SX,d);
        b->dy=aim_step((INT16)m->y-SY,d);
    } else {
        b->dx=FACING==EAST ? 6 : FACING==WEST ? -6 : 0;
        b->dy=FACING==SOUTH ? 6 : FACING==NORTH ? -6 : 0;
    }
    g.flash=4; g.muzzle=FACING;
    g.cool[a]=(a==FIRE ? 29 : a==CANNON ? 10 : 15)-g.perk[CYCLING]*2;
    audio(a==FIRE ? BURN : GUN);
}

// Overwatch is mounted on the deployed suit. It uses its own timer and
// fires one real bolt from the player, even when the main weapon is dry.
static void overwatch(void) {
    Mob *m=target(SX,SY,84,0);
    if (!m) { g.assist=4; return; }
    UINT8 d=distance(m,SX,SY);
    if (!d) d=1;
    g.assist=g.perk[SENTRY]==1 ? 36 : 20;
    g.sentry.role=BOLT;
    g.sentry.x=SX; g.sentry.y=SY;
    g.sentry.dx=aim_step((INT16)m->x-SX,d);
    g.sentry.dy=aim_step((INT16)m->y-SY,d);
    g.sentry.ttl=16;
}

static void wound(void) {
    if (g.hurt) return;
    g.hurt=44; g.wasHit=20;
    audio(HURT);
    if (--g.hp[g.active]==0) {
        if (--g.alive==0) { game_mode=LOST; panel(); return; }
        switch_role();
    }
}

// The floor locks on to the current position. Escape before the ring closes.
static void acid(void) {
    if (g.acid) {
        --g.acid;
        if(g.acid==12) {
            audio(BURN);
            if(gap(SX,g.ax)<16 && gap(SY,g.ay)<16) wound();
        }
    } else if (g.interval) {
        --g.interval;
    } else if (!(g.cleared&BIT(g.room)) && g.room!=HULL) {
        g.ax=SX; g.ay=SY;
        g.acid=68;
        g.interval=g.boss==1 ? 26 : g.mutation==1 ? 54 : 109;
        audio(ALARM);
    }
}

// Either the transmission or the Alpha kill can be the last objective.
static UINT8 victory(void) {
    if (g.sign!=100 || g.boss!=2) return 0;
    game_mode=WON;
    audio(DING);
    panel();
    return 1;
}

static void pursue(Mob *m, UINT8 i) {
    if (m->warn) { --m->warn; return; }
    if (m->hit) --m->hit;
    if (g.burn && !(tick&15) && distance(m,g.bx,g.by)<33) {
        damage(m,2);
        if(!m->hp) { victory(); return; }
    }
    if(m->stagger) { --m->stagger; return; }
    // Two lanes in the Sanctum also threaten the astropath directly.
    UINT8 x=SX,y=SY;
    if (g.room==SANCTUM && i&1) { x=128; y=74; }
    if (distance(m,x,y)<14 || distance(m,SX,SY)<15) {
        if (!g.hurt) { m->stagger=18; wound(); }
        return;
    }
    UINT8 step=tick+i;
    if (m->kind && (step&1)) return;
    if (!m->kind && (g.mutation==0 ? (step&3)==3 : (step&1))) return;
    hunt(m,x,y);
}

static void siege_clock(void) {
    if (++g.time<14) return;
    g.time=0;
    if (g.sign<100) ++g.sign;
    if(g.sign<100 && g.left<3 && g.sign%(g.breach ? 5 : 6)==0)
        g.left+=(g.sign%3==0 ? 3 : 2);
}

void fight(void) BANKED {
    earned=0;
    if(g.wasHit) --g.wasHit;
    for(UINT8 i=0;i<COUNT;i++) if(g.cool[i]) --g.cool[i];
    if(g.blade) --g.blade;
    if(g.flash) --g.flash;
    if(g.hurt) --g.hurt;
    if(g.assist) --g.assist;
    if(g.burn) --g.burn;
    if(g.wave) --g.wave;
    if (g.notice) --g.notice;
    step_player();
    g.pickupHint=g.pickup && gap(SX,g.px)<24 && gap(SY,g.py)<24;
    if (g.room==SANCTUM) {
        siege_clock();
        if (victory()) return;
    }
    acid();
    if(game_mode!=PLAY) return;
    if ((keys&J_A) && !g.cool[g.active]) shoot();
    advance(&g.shot[0]); advance(&g.shot[1]);
    if (g.perk[SENTRY]) {
        if (!g.assist) overwatch();
        advance(&g.sentry);
    }
    if (victory()) return;

    UINT8 living=0;
    for(UINT8 i=0; i<MOBS; i++) {
        Mob *m=&g.mob[i];
        if (m->hp) {
            pursue(m,i);
            if(game_mode!=PLAY) return;
        } else if(g.room==SANCTUM && !g.boss && g.sign>=62) {
            spawn(m,1); g.boss=1;
        } else if (g.left && !g.wave) {
            spawn(m,0);
            --g.left;
            if (!g.pack) g.pack=g.room==HULL ? 2 : 3;
            if (--g.pack) g.wave=10;
            else g.wave=g.room==SANCTUM ? 26 : 89+(roll()&31);
        }
        if(m->hp) ++living;
    }
    if(!living && !g.left && g.room!=SANCTUM) {
        g.cleared |= BIT(g.room);
        g.acid=0;
    }
    if(earned) award(earned);
}
