#pragma bank 255
#include "deck.h"
#include "dw_rooms.h"
#include "dw_title.h"
#include "dw_units.h"
#include "dw_type.h"
#include <string.h>

#define ICE 0
#define GOLD 64
#define RED 64
#define UI 15
static const palette_color_t ui[] = {RGB(31,8,6),RGB(19,29,31),RGB(31,23,8),RGB(1,1,3)};
static const char *const names[] = {"VOSS","KERN","PYRE","VALE","GRYM"};
static const char *const roles[] = {"BOLT","SAW","FLAME","MEDIC","HEAVY"};
static const char *const rooms[] = {"HULL","CHOIR","NAVE","CROSS","CACHE","LIFT","VAULT"};
static const char *const upgrade[] = {
    "PIERCING ROUNDS","RAPID CYCLER","CERAMITE","BLOOD OATH",
    "MUNITIONS","OVERWATCH","SERVO STRIDE","CONCUSSION","WIDE ARC"
};
static const char *const effects[] = {
    "+1 SHOT DAMAGE","FIRE FASTER","+1 HP EACH","HEAL ON KILLS",
    "REFILL / MORE AMMO","AUTO FIRE AT FOES","MOVE FASTER","STUN ON HIT","WIDER FIST SWING"
};
static const char *const mutations[] = {"FAST BROOD","ACID RAIN","IRON BROOD"};
static UINT8 row[20], last[4][20];

static void clear(void) { memset(row,0,20); }
static void say(UINT8 x,const char *s,UINT8 c) {
    while (*s && x<20) row[x++]=*s++-32+c;
}
static void num(UINT8 x,UINT8 n,UINT8 c) {
    row[x]=n/10+16+c;
    row[x+1]=n%10+16+c;
}
static void send(UINT8 y) {
    set_bkg_tiles(0,y,20,1,row);
    clear();
}
static void line(UINT8 y, const char *s,UINT8 c) {
    UINT8 n=strlen(s);
    say(n>=20 ? 0 : (20-n)/2,s,c); send(y);
}
static void rule(UINT8 y) { line(y,"---*----------*---",GOLD); }
static void push(UINT8 i) {
    if (memcmp(last[i],row,20)) {
        memcpy(last[i],row,20);
        set_win_tiles(0,i,20,1,row);
    }
    clear();
}
// The spare dollar glyph is a downward arrow in the cartridge font.
static void goal(void) {
    UINT8 dx=SX<g.px ? g.px-SX : SX-g.px;
    UINT8 dy=SY<g.py ? g.py-SY : SY-g.py;
    say(0,dx>=dy ? (SX<g.px ? ">" : "<") : (SY<g.py ? "$" : "^"),GOLD);
    if (g.pickup==CRYSTAL) say(2,"CRYSTAL",ICE);
    else if (g.pickup==PSYKER) say(2,"PSYKER",ICE);
    else say(2,"SUPPLY",ICE);
    say(10,"START SCAN",GOLD);
}

static void prompt(UINT8 action) {
    if (g.acid>12) { say(0,"! ACID LOCK - MOVE !",RED); return; }
    if (g.notice && !g.pickupHint && !action) {
        if(g.healing) say(1,"SQUAD HEALED  +2",ICE);
        else if(!g.kits) say(1,"NO MEDKITS LEFT",GOLD);
        else say(1,"SQUAD FULL HEALTH",ICE);
        return;
    }
    if (g.wasHit && !g.pickupHint && !action) { say(3,"ARMOUR HIT!",RED); return; }
    if (g.pickupHint) {
        if (g.pickup==PSYKER) say(2,"B  RESCUE PSYKER",GOLD);
        else if(g.pickup==CRYSTAL) say(2,"B  TAKE CRYSTAL",GOLD);
        else say(2,"B  RESUPPLY ALL",GOLD);
    } else if (g.pickup) {
        goal();
    } else if (g.room==SANCTUM) {
        if (g.boss==1) { say(1,"ALPHA",RED);num(7,g.bossHP,RED);say(10,"HP",ICE);say(14,"KILL!",GOLD); }
        else say(1,"DEFEND THE PSYKER",GOLD);
    } else if (g.cleared & BIT(g.room)) {
        if(action==STAY) {
            if(g.room==NAVE) say(0,"^ BREACH   REACTOR >",ICE);
            else if(g.room==CROSS && !g.loot) say(1,"^ LIFT     $ CACHE",ICE);
            else if(g.room==HULL) say(1,"REACH EAST EXIT >",GOLD);
            else if(g.room==LIFT) say(1,"< REACH WEST EXIT",GOLD);
            else say(1,"^ REACH NORTH EXIT",GOLD);
            return;
        }
        switch(g.room) {
            case HULL:say(1,"B  ENTER CHOIR >",GOLD);break;
            case CHOIR:say(1,"B  ENTER NAVE ^",GOLD);break;
            case NAVE:
                if(action==EAST_GATE) say(1,"B  TAKE REACTOR >",GOLD);
                else say(1,"B  CUT NORTH GATE",RED);
                break;
            case CROSS:
                if(action==DETOUR) say(1,"B  ENTER CACHE",GOLD);
                else say(1,"B  ENTER LIFT ^",GOLD);
                break;
            case CACHE:say(1,"B  RETURN NORTH ^",GOLD);break;
            case LIFT:say(1,"B  TO THE VAULT <",RED);break;
        }
    } else if(!g.ammo[g.active]) say(0,"MELEE / SELECT SWAP",RED);
    else if (g.active==MEDIC) say(0,g.kits ? "+2 TEAM   START SCAN" : "NO KITS   START SCAN",GOLD);
    else say(0,"A FIRE    START SCAN",ICE);
}

void hud(void) BANKED {
    clear();
    UINT8 a=g.active;
    say(0,names[a],GOLD);
    for (UINT8 i=0;i<g.maxhp;i++)
        row[5+i]=(i<g.hp[a])?('#'-32+RED):('-'-32+ICE);
    say(12,roles[a],ICE); num(18,g.ammo[a],GOLD); push(0);
    say(0,"LV",ICE); num(2,g.level,GOLD);
    say(5,"XP",ICE); num(7,g.xp,ICE); say(9,"/",ICE); num(10,g.need,ICE);
    if (g.active==MEDIC) { say(14,"KITS",ICE); row[19]=16+g.kits+GOLD; }
    else { say(14,"TEAM",ICE); row[19]=16+g.alive+GOLD; }
    push(1);
    say(0,rooms[g.room],GOLD);
    UINT8 action=exit_action();
    if (g.room==SANCTUM) {
        say(6,"TX",ICE);
        if(g.sign==100) say(9,"100%",GOLD);
        else { num(10,g.sign,GOLD); say(12,"%",GOLD); }
    } else if (g.cleared & BIT(g.room)) {
        say(7,"CLEAR",ICE);
    } else {
        UINT8 n=g.left;
        for(UINT8 i=0;i<MOBS;i++) if (g.mob[i].hp) ++n;
        say(6,"FOES",ICE);num(11,n,GOLD);
    }
    if(g.pickupHint || action) say(14,"B USE",GOLD);
    else if(a==MEDIC) say(14,g.kits ? "B HEAL" : "EMPTY",GOLD);
    else if(g.alive>1) {
        UINT8 next=a;
        do { if (++next==COUNT) next=0; } while (!g.hp[next]);
        say(14,">",GOLD); say(16,names[next],ICE);
    }
    push(2); prompt(action); push(3);
}

static void setup(void) {
    if(LCDC_REG&LCDCF_ON) display_off();
    for(UINT8 i=0;i<40;i++) hide_sprite(i);
    HIDE_WIN;
    VBK_REG=0;
    SCX_REG=SCY_REG=0;
}

static void text_area(UINT8 y, UINT8 h) {
    VBK_REG=1;
    fill_bkg_rect(0,y,20,h,UI);
    VBK_REG=0;
    fill_bkg_rect(0,y,20,h,0);
}

void redraw(void) BANKED {
    setup();
    switch(g.room) {
        case HULL: dw_room_0(); break;
        case CHOIR: dw_room_1(); break;
        case NAVE: dw_room_2(); break;
        case CROSS: dw_room_3(); break;
        case CACHE: dw_room_4(); break;
        case LIFT: dw_room_5(); break;
        case SANCTUM: dw_room_6(); break;
    }
    // Dedicated window map at 9C00 keeps all readouts stationary as the world scrolls.
    VBK_REG=1;
    fill_win_rect(0,0,20,4,UI|0x80);
    VBK_REG=0;
    fill_win_rect(0,0,20,4,0);
    move_win(7,112);
    SHOW_WIN;
    SCX_REG=g.camX; SCY_REG=g.camY;
    memset(last,255,sizeof last);
    hud(); sprites();
    DISPLAY_ON;
}

static void briefing(void) {
    line(0,"DECK 01",GOLD);rule(1);
    line(3,"SECURE THE CRYSTAL",ICE);
    line(4,"RESCUE THE PSYKER",ICE);
    line(5,"SEND THE SIGNAL",ICE);
    say(2,"RUN",ICE);num(6,serial,GOLD);say(9,mutations[g.mutation],RED);send(7);
    rule(8);
    say(1,"HOLD A",GOLD);say(9,"FIRE / FIST",ICE);send(9);
    say(1,"B",GOLD);say(9,"USE / HEAL",ICE);send(10);
    say(1,"SELECT",GOLD);say(9,"SWAP MARINE",ICE);send(11);
    say(1,"START",GOLD);say(9,"AUSPEX MAP",ICE);send(12);
    line(13,"VALE + B HEALS TEAM",GOLD);
    line(14,"RED ARROWS MARK FOES",ICE);
    line(16,"A  DEPLOY",GOLD);
}
void level_up(void) BANKED {
    say(3,"RANK UP",GOLD);say(12,"LV",ICE);num(15,g.level,GOLD);send(0);rule(1);
    for(UINT8 i=0;i<3;i++) {
        UINT8 v=g.offer[i], y=3+(i<<2);
        if (i==sel) say(0,">",GOLD);
        say(2,upgrade[v],i==sel?GOLD:ICE);
        if(g.perk[v]) say(18,"+",RED);
        send(y);
        say(2,effects[v],ICE);send(y+1);
    }
    rule(14);line(16,"UP / DOWN    A PICK",GOLD);
}

static void map_room(UINT8 x,UINT8 y,UINT8 id) {
    if(id==g.room) say(x-1,">",GOLD);
    say(x,rooms[id],id==g.room ? GOLD : ICE);
    if(g.cleared&BIT(id)) say(x+strlen(rooms[id]),"+",GOLD);
    send(y);
}

static void deck_map(void) {
    line(0,"DECK 01         2/3",GOLD);rule(1);
    // Each '+' is a cleared chamber. Current chamber has a gold pointer.
    say(1,"VAULT",g.room==SANCTUM?GOLD:ICE);say(7,"------",ICE);
    say(14,"LIFT",g.room==LIFT?GOLD:ICE);
    if(g.room==SANCTUM) say(0,">",GOLD);
    if(g.room==LIFT) say(13,">",GOLD);
    if(g.cleared&BIT(LIFT)) say(18,"+",ICE);
    send(3);
    say(3,g.breach?"[":"X",RED);say(16,"[",ICE);send(4);
    say(1,"NAVE",g.room==NAVE?GOLD:ICE);say(7,"------",ICE);
    say(14,"CROSS",g.room==CROSS?GOLD:ICE);
    if(g.room==NAVE) say(0,">",GOLD);
    if(g.room==CROSS) say(13,">",GOLD);
    if(g.cleared&BIT(NAVE)) say(5,"+",ICE);
    if(g.cleared&BIT(CROSS)) say(19,"+",ICE);
    send(5);
    say(3,"[",ICE);say(16,"[",ICE);send(6);
    say(1,"CHOIR",g.room==CHOIR?GOLD:ICE);say(14,"CACHE",g.room==CACHE?GOLD:ICE);
    if(g.cleared&BIT(CHOIR)) say(6,"+",ICE);
    if(g.cleared&BIT(CACHE)) say(19,"+",ICE);
    if(g.room==CHOIR) say(0,">",GOLD);
    if(g.room==CACHE) say(13,">",GOLD);
    send(7);
    say(3,"[",ICE);send(8);map_room(1,9,HULL);
    rule(10);
    if(g.room==NAVE) {
        line(11,"CUT FOR SHORTCUT",RED);line(12,"MORE FOES IN VAULT",ICE);
    } else {
        say(1,"CRYSTAL",ICE);say(14,g.relic?"YES":"NO",GOLD);send(11);
        say(1,"PSYKER",ICE);say(14,g.escort?"SAFE":"FIND",GOLD);send(12);
    }
    say(1,"KILLS",ICE);num(7,g.kills,GOLD);say(11,"BEST",ICE);num(16,best,GOLD);send(13);
    line(15,"SELECT  SQUAD",GOLD);line(17,"START  RESUME",ICE);
}
static void squad(void) {
    line(0,"TEAM  HP / AMMO  3/3",GOLD);rule(1);
    for(UINT8 i=0;i<COUNT;i++) {
        if(g.active==i) say(0,">",GOLD);
        say(1,names[i],g.active==i?GOLD:ICE);
        say(6,roles[i],ICE);
        if(g.hp[i]) { num(12,g.hp[i],RED);say(14,"HP",RED);num(17,g.ammo[i],GOLD); }
        else say(12,"FALLEN",RED);
        send(2+i);
    }
    rule(7);
    UINT8 y=8;
    for(UINT8 i=0;i<PERKS;i++) if(g.perk[i]) {
        say(1,upgrade[i],GOLD);
        row[18]=16+g.perk[i];send(y++);
    }
    if(y==8) line(10,"NO UPGRADES YET",ICE);
    if(y<16 && g.hp[MEDIC]) {
        say(0,"VALE B HEAL",GOLD); say(13,"KITS",ICE);
        row[18]=16+g.kits+GOLD; send(15);
    }
    if(y<17) line(16,"SELECT  AUSPEX",ICE);
    line(17,"START  RESUME",ICE);
}

void panel(void) BANKED {
    setup();
    clear();
    if (game_mode==TITLE) {
        dw_title();
        dw_units();
        VBK_REG=1;set_bkg_data(0,128,letters);VBK_REG=0;
        set_bkg_palette(7,1,ui);
        text_area(15,3);
        line(16,"A / START   DEPLOY",GOLD);
    } else if (game_mode==MAP) {
        scan();
    } else {
        text_area(0,18);
        if (game_mode==BRIEF) briefing();
        else if(game_mode==ROUTE) deck_map();
        else if(game_mode==KIT) squad();
        else if(game_mode==DRAFT) level_up();
        else {
            rule(2);
            line(4,game_mode==WON ? "SIGNAL SENT" : "SQUAD LOST",game_mode==WON ? GOLD : RED);
            line(6,game_mode==WON ? "DECK 01 COMPLETE" : "TRANSMISSION LOST",ICE);
            say(3,"KILLS",ICE);num(14,g.kills,GOLD);send(9);
            say(3,"RANK",ICE);num(14,g.level,GOLD);send(10);
            say(3,"SURVIVORS",ICE);num(14,g.alive,GOLD);send(11);
            rule(13);
            line(15,"A  NEW RUN",GOLD);
        }
    }
    DISPLAY_ON;
}
