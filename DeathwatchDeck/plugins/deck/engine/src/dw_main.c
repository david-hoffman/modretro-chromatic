#pragma bank 255
#include "deck.h"
#include "interrupts.h"
#include <string.h>

Run g;
UINT8 game_mode, sel, tick, keys, tap, serial, best;
static UINT16 seed;
static UINT8 prev;
static const UINT8 capacity[COUNT] = {42, 30, 13, 36, 32};
static const UINT8 counts[] = {6, 8, 12, 11, 5, 8, 0};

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
            UINT8 more = (n >> 2) + 1 + g.perk[RELOAD];
            g.ammo[i] = (g.ammo[i]+more>n) ? n : g.ammo[i]+more;
        }
    }
}

void switch_role(void) BANKED {
    if (!g.alive || (g.alive==1 && g.hp[g.active])) return;
    do {
        ++g.active;
        if (g.active>=COUNT) g.active=0;
    } while (!g.hp[g.active]);
    // One world position, one facing. The incoming Marine brings his own
    // armour, weapon, ammo and cooldown. Rounds already fired keep travelling.
    g.blade=g.flash=g.notice=g.wasHit=0;
    audio(CLICK);
}

static void enter(UINT8 dest, UINT8 x, UINT8 y, UINT8 face) {
    audio(SCAN);
    g.room=dest; g.left=0; g.wave=26;
    place_player(x,y,face);
    g.notice=g.healing=g.assist=g.sentry.ttl=0;
    memset(g.cool,0,sizeof g.cool);
    memset(g.shot,0,sizeof g.shot);
    g.flash=g.burn=g.pickup=g.pickupHint=g.hurt=g.blade=0;
    g.pack=g.acid=g.wasHit=0;
    g.interval=dest==HULL ? 190 : 110;
    memset(g.mob,0,sizeof g.mob);
    if (!(g.cleared & BIT(dest))) g.left=counts[dest];
    if (dest==SANCTUM) {
        g.sign=g.time=0;
        g.boss=g.bossHP=0;
        g.left=2;
    }
    if (dest==HULL && !g.relic) {
        g.pickup=CRYSTAL; g.px=191; g.py=136;
    } else if (dest==CHOIR && !g.escort) {
        g.pickup=PSYKER; g.px=128; g.py=82;
    } else if (dest==CACHE && !g.loot) {
        g.pickup=SUPPLY; g.px=128; g.py=179;
    }
    redraw();
}

static void start_run(void) {
    memset(&g,0,sizeof g);
    serial=serial==99 ? 1 : serial+1;
    seed ^= (UINT16)DIV_REG << 8;
    if(!seed) seed=0x14e9;
    g.mutation=roll()%3;
    g.alive=5; g.maxhp=4; g.kits=3;
    for (UINT8 i=0;i<COUNT;i++) g.hp[i]=g.maxhp;
    g.level=1; g.need=6;
    refill(1);
    game_mode=BRIEF;
    panel();
}

void award(UINT8 n) BANKED {
    g.xp+=n;
    if (g.xp<g.need || game_mode!=PLAY) return;
    g.xp-=g.need;
    g.need+=4; ++g.level;
    for (UINT8 i=0;i<3;i++) {
        UINT8 v;
        do v=roll()%PERKS;
        while ((i && v==g.offer[0]) || (i==2 && v==g.offer[1]) || g.perk[v]>=2);
        g.offer[i]=v;
    }
    game_mode=DRAFT; sel=0;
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
    game_mode=PLAY;
    redraw();
    audio(DING);
}

// All entrances are centered on a lit chevron. Keep the prompt and trigger paired.
UINT8 exit_action(void) BANKED {
    if (g.pickup || !(g.cleared&BIT(g.room))) return STAY;
    UINT8 across=SY>=106 && SY<=166;
    UINT8 center=SX>=98 && SX<=158;
    switch (g.room) {
        case HULL: return SX>=212 && across ? NEXT : STAY;
        case NAVE:
            if (SX>=212 && across) return EAST_GATE;
            if (SY<=76 && center) return BREACH;
            return STAY;
        case CROSS:
            if (SY>=197 && !g.loot) return DETOUR;
            return SY<=76 ? LIFT_GATE : STAY;
        case LIFT: return SX<=44 && across ? NEXT : STAY;
        default: return SY<=76 && center ? NEXT : STAY;
    }
}

static void field_dressing(void) {
    g.notice=68; g.healing=0;
    if (!g.kits) { audio(CLICK); return; }
    for (UINT8 i=0; i<COUNT; ++i) {
        if (!g.hp[i] || g.hp[i]==g.maxhp) continue;
        g.hp[i]+=2;
        if (g.hp[i]>g.maxhp) g.hp[i]=g.maxhp;
        g.healing=1;
    }
    if (g.healing) { --g.kits; audio(DING); }
    else audio(CLICK);
}

static void interact(void) {
    if (g.pickup && g.pickupHint) {
        if (g.pickup==CRYSTAL) g.relic=1;
        if (g.pickup==PSYKER) {
            // Keep her at the rescue point when the Marine picks her up.
            g.pilgrimX=g.px; g.pilgrimY=g.py;
            g.escort=1;
        }
        if (g.pickup==SUPPLY) {
            g.loot=1; refill(1); g.kits=3;
            for (UINT8 i=0;i<COUNT;i++) if(g.hp[i]) g.hp[i]=g.maxhp;
        }
        g.pickup=g.pickupHint=0;
        audio(DING);
        award(2);
        return;
    }
    UINT8 action=exit_action();
    if (action!=STAY) {
        switch (g.room) {
            case HULL: enter(CHOIR,46,136,EAST); return;
            case CHOIR: enter(NAVE,128,198,NORTH); return;
            case NAVE:
                if (action==EAST_GATE) { enter(CROSS,46,136,EAST); return; }
                if (action==BREACH) { g.breach=1; enter(SANCTUM,128,176,NORTH); return; }
                break;
            case CROSS:
                if (action==DETOUR) { enter(CACHE,128,73,SOUTH); return; }
                if (action==LIFT_GATE) { enter(LIFT,128,197,NORTH); return; }
                break;
            case CACHE: enter(CROSS,128,197,NORTH); return;
            case LIFT: enter(SANCTUM,208,136,WEST); return;
        }
    }
    if(g.active==MEDIC) field_dressing();
}

static void play(void) {
    if (tap & J_START) { game_mode=MAP; audio(SCAN); panel(); return; }
    if (tap & J_SELECT) switch_role();
    if ((tap & (J_B|J_SELECT))==J_B && (g.pickupHint || g.active==MEDIC || exit_action())) {
        interact();
        if(game_mode==PLAY) { sprites(); hud(); }
        return;
    }
    UINT8 wasClear=g.cleared;
    fight();
    if (g.kills>best) best=g.kills;
    if (wasClear!=g.cleared) {
        refill(0);
        if (g.hp[MEDIC] && g.hp[g.active]<g.maxhp) ++g.hp[g.active];
        audio(DING);
    }
    if (game_mode!=PLAY) return;
    track();
    sprites();
    hud();
}

static void update(void) {
    if (game_mode==PLAY) { play(); return; }
    if (!tap) return;
    if (game_mode==TITLE || game_mode==LOST || game_mode==WON) {
        if (tap&(J_A|J_START)) { audio(SCAN); start_run(); }
    } else if (game_mode==BRIEF) {
        if (tap&(J_A|J_START)) {
            game_mode=PLAY;
            enter(HULL,50,136,EAST);
        }
    } else if (game_mode==DRAFT) {
        if (tap&(J_A|J_START)) choose_upgrade();
        else if (tap&(J_UP|J_LEFT|J_DOWN|J_RIGHT)) {
            sel=(sel+((tap&(J_UP|J_LEFT)) ? 2 : 1))%3;
            audio(CLICK); level_up();
        }
    } else if (game_mode==MAP || game_mode==ROUTE || game_mode==KIT) {
        if (tap&(J_SELECT|J_RIGHT|J_LEFT)) {
            if (tap&J_LEFT) game_mode=game_mode==MAP ? KIT : game_mode-1;
            else game_mode=game_mode==KIT ? MAP : game_mode+1;
            audio(CLICK);
            panel();
        } else if (tap&(J_A|J_B|J_START)) {
            game_mode=PLAY; redraw();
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
    LCDC_REG=LCDCF_WIN9C00|LCDCF_BG8000|LCDCF_OBJ16|LCDCF_OBJON|LCDCF_BGON;
    enable_interrupts();
    NR52_REG=0x80; NR50_REG=0x77; NR51_REG=0xff;
    game_mode=TITLE;
    seed=0x639b;
    panel();
    while(1) {
        vsync();
        // The default VBlank handler just copied the matching sprite list.
        if (game_mode==PLAY) { SCX_REG=g.camX; SCY_REG=g.camY; }
        ++tick;
        keys=joypad();
        tap=keys & ~prev;
        prev=keys;
        if (game_mode==TITLE || game_mode==WON || game_mode==LOST) ++seed;
        update();
    }
}
