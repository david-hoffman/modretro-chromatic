#pragma bank 255
#include "deck.h"
#include "interrupts.h"
#include <string.h>

Run g;
UINT8 mode, sel, tick, keys, tap, serial, best;
static UINT16 seed;
static UINT8 prev;
static const UINT8 capacity[COUNT] = {38, 26, 9, 30, 21};
static const UINT8 counts[] = {4, 5, 7, 7, 4, 5, 0};

UINT8 roll(void) BANKED {
    seed ^= seed << 7;
    seed ^= seed >> 9;
    seed ^= seed << 8;
    return (UINT8)seed;
}

// One-shot sound effects on separate pulse and noise channels.
void audio(UINT8 id) BANKED {
    if (id == CLICK || id == DING || id == SCAN) {
        NR21_REG=0x81; NR22_REG=(id==CLICK ? 0x82 : 0xb3);
        NR23_REG=id==DING ? 0xdb : 0x87;
        NR24_REG=id==SCAN ? 0x86 : 0x87;
    } else {
        NR41_REG=0;
        NR42_REG=id==BURN ? 0xc6 : id==HURT ? 0xf3 : 0xb1;
        NR43_REG=id==BURN ? 0x51 : id==GUN ? 0x31 : id==ALARM ? 0x64 : 0x47;
        NR44_REG=0x80;
    }
}

static void refill(UINT8 full) {
    for (UINT8 i=0;i<COUNT;i++) {
        UINT8 n = capacity[i];
        if (!g.hp[i]) continue;
        if (full) g.ammo[i]=n;
        else {
            UINT8 more = (n >> 3) + 1 + g.perk[RELOAD];
            g.ammo[i] = (g.ammo[i]+more>n) ? n : g.ammo[i]+more;
        }
    }
}

void switch_role(void) BANKED {
    if (!g.alive) return;
    do {
        ++g.active;
        if (g.active>=COUNT) g.active=0;
    } while (!g.hp[g.active]);
    g.cool=6;
    audio(CLICK);
}

void begin_room(UINT8 dest, UINT8 x, UINT8 y) BANKED {
    g.room=dest; g.x=x; g.y=y; g.left=0; g.wave=12;
    g.guard=g.flash=g.burn=g.tracer=g.pickup=g.pickupHint=g.hurt=g.blade=0;
    g.entry=68;
    memset(g.mob,0,sizeof g.mob);
    if (!(g.cleared & BIT(dest))) g.left=counts[dest];
    if (dest==SANCTUM) {
        g.sign=g.pulse=g.time=0;
        g.boss=0;
        g.left=2;
    }
    if (dest==HULL && !g.relic) {
        g.pickup=CRYSTAL; g.px=111; g.py=75;
    } else if (dest==CHOIR && !g.escort) {
        g.pickup=PSYKER; g.px=78; g.py=64;
    } else if (dest==CACHE && !g.loot) {
        g.pickup=SUPPLY; g.px=80; g.py=90;
    }
    redraw();
}

static void start_run(void) {
    memset(&g,0,sizeof g);
    serial=serial==99 ? 1 : serial+1;
    seed ^= (UINT16)DIV_REG << 8;
    if(!seed) seed=0x14e9;
    g.mutation=roll()%3;
    g.alive=5; g.maxhp=4;
    for (UINT8 i=0;i<COUNT;i++) g.hp[i]=g.maxhp;
    g.level=1; g.need=6;
    refill(1);
    mode=BRIEF;
    panel();
}

void award(UINT8 n) BANKED {
    g.xp+=n;
    if (g.xp<g.need || mode!=PLAY) return;
    g.xp-=g.need;
    g.need+=4; ++g.level;
    for (UINT8 i=0;i<3;i++) {
        UINT8 v;
        do v=roll()%PERKS;
        while ((i && v==g.offer[0]) || (i==2 && v==g.offer[1]) || g.perk[v]>=2);
        g.offer[i]=v;
    }
    mode=DRAFT; sel=0;
    audio(DING); panel();
}

void choose_upgrade(void) BANKED {
    UINT8 id=g.offer[sel];
    ++g.perk[id];
    if (id==PLATE) {
        ++g.maxhp;
        for (UINT8 i=0;i<COUNT;i++) if(g.hp[i]) ++g.hp[i];
    }
    if (id==RELOAD) refill(1);
    g.hurt=35;
    mode=PLAY;
    redraw();
    audio(DING);
}

static void enter(UINT8 dest, UINT8 x, UINT8 y, UINT8 face) {
    g.face=face;
    audio(SCAN);
    begin_room(dest,x,y);
}

// Room exits are explicit so a breach is permanent and the cache is optional.
static void interact(void) {
    if (g.pickup && g.pickupHint) {
        if (g.pickup==CRYSTAL) g.relic=1;
        if (g.pickup==PSYKER) g.escort=1;
        if (g.pickup==SUPPLY) {
            g.loot=1; refill(1);
            for (UINT8 i=0;i<COUNT;i++) if(g.hp[i]) g.hp[i]=g.maxhp;
        }
        g.pickup=g.pickupHint=0;
        audio(DING);
        award(2);
        return;
    }
    if (g.room!=SANCTUM && (g.cleared & BIT(g.room)) && !g.pickup) {
        // The linear rooms accept B anywhere. Route decisions use position.
        switch (g.room) {
            case HULL: enter(CHOIR,26,80,EAST); return;
            case CHOIR: enter(NAVE,80,109,NORTH); return;
            case NAVE:
                if (g.x>=112) { enter(CROSS,22,80,EAST); return; }
                if (g.y<=68) { g.breach=1; enter(SANCTUM,80,108,NORTH); return; }
                break;
            case CROSS:
                if (g.y>=96 && !g.loot) { enter(CACHE,80,52,SOUTH); return; }
                if (g.y<=66) { enter(LIFT,80,105,NORTH); return; }
                break;
            case CACHE: enter(CROSS,80,104,NORTH); return;
            case LIFT: enter(SANCTUM,133,80,WEST); return;
        }
    }
    g.guard=!g.guard; g.gx=g.x; g.gy=g.y;
    g.assist=1;
    audio(CLICK);
}

static void play(void) {
    if (tap & J_START) { mode=MAP; panel(); return; }
    if (tap & J_SELECT) switch_role();
    if (tap & J_B) { interact(); return; }
    UINT8 wasClear=g.cleared;
    fight();
    if (g.kills>best) best=g.kills;
    if (mode!=PLAY) return;
    if (wasClear!=g.cleared) {
        refill(0);
        if (g.hp[MEDIC] && g.hp[g.active]<g.maxhp) ++g.hp[g.active];
        audio(DING);
    }
    sprites();
    hud();
}

static void update(void) {
    if (mode==PLAY) { play(); return; }
    if (!tap) return;
    if (mode==TITLE || mode==LOST || mode==WON) {
        if (tap&(J_A|J_START)) { audio(SCAN); start_run(); }
    } else if (mode==BRIEF) {
        if (tap&(J_A|J_START)) {
            mode=PLAY;
            enter(HULL,38,82,EAST);
        }
    } else if (mode==DRAFT) {
        if (tap&(J_UP|J_LEFT|J_DOWN|J_RIGHT)) {
            sel=(sel+((tap&(J_UP|J_LEFT)) ? 2 : 1))%3;
            audio(CLICK); panel();
        } else if (tap&(J_A|J_START)) choose_upgrade();
    } else if (mode==MAP || mode==KIT) {
        if (tap&(J_SELECT|J_RIGHT|J_LEFT)) {
            mode=mode==KIT ? MAP : KIT; panel();
        } else if (tap&(J_A|J_B|J_START)) {
            mode=PLAY; redraw();
        }
    }
}

// Called once by the GB Studio boot event. This mode owns the display until reset.
void dw_main(void) OLDCALL BANKED {
    display_off();
    disable_interrupts();
    IE_REG=VBL_IFLAG;
    remove_VBL(VBL_isr);
    ENABLE_OAM_DMA;
    SCX_REG=SCY_REG=0;
    LCDC_REG=LCDCF_BG8000|LCDCF_OBJ16|LCDCF_OBJON|LCDCF_BGON;
    enable_interrupts();
    NR52_REG=0x80; NR50_REG=0x77; NR51_REG=0xff;
    mode=TITLE;
    seed=0x639b;
    panel();
    while(1) {
        vsync();
        ++tick;
        keys=joypad();
        tap=keys & ~prev;
        prev=keys;
        if (mode==TITLE || mode==WON || mode==LOST) ++seed;
        update();
    }
}
