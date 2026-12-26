#pragma bank 255
#include "deck.h"
#include "dw_radar.h"
#include <string.h>

// With the display off, use tiles 0..167 as a 112 x 96 drawing surface.
// One pixel covers two world pixels. No WRAM framebuffer or sprites are needed.
#define WIDTH 14
#define CELLS (WIDTH * 12)
#define GOLD 64
enum Mark { PLAYER, HOSTILE, GOAL, BAR };
static const char *const sector[] = {"HULL","CHOIR","NAVE","CROSS","CACHE","LIFT","VAULT"};
static const char *const route[] = {
    "EAST TO CHOIR", "NORTH TO NAVE", "N CUT / E REACTOR",
    "N LIFT / S CACHE", "NORTH TO CROSS", "WEST TO VAULT"
};
static const palette_color_t colors[] = {
    RGB(1,2,4), RGB(3,8,10), RGB(7,25,25), RGB(31,7,7),
    RGB(1,2,4), RGB(3,8,10), RGB(31,24,7), RGB(31,7,7),
    RGB(1,2,4), RGB(3,8,10), RGB(21,13,31), RGB(31,7,7),
};
static const UINT8 glyph[][7] = {
    {8,28,28,62,62,119,65},
    {0,28,62,62,62,28,0},
    {8,20,34,73,34,20,8},
    {0,0,0,255,0,0,0}
};
static const UINT8 tones[] = {1,0,2};
static const UINT8 legendX[] = {1,8,14};
static const char *const legendText[] = {"YOU","FOE","GOAL"};

static void label(UINT8 x, UINT8 y, const char *s, UINT8 tone) {
    UINT16 off = (UINT16)y * 32 + x;
    while (*s) _SCRN0[off++] = *s++ - 32 + tone;
}

static void dot(UINT8 x, UINT8 y, UINT8 color) {
    if (x >= 112 || y >= 96) return;
    UINT16 addr = ((UINT16)(y >> 3) * WIDTH + (x >> 3)) * 16 + 2 * (y & 7);
    static const UINT8 masks[]={128,64,32,16,8,4,2,1};
    UINT8 mask=masks[x&7];
    if (color & 1) _VRAM[addr] |= mask;
    else _VRAM[addr] &= ~mask;
    if (color & 2) _VRAM[addr+1] |= mask;
    else _VRAM[addr+1] &= ~mask;
}

static void mark(UINT8 x, UINT8 y, UINT8 type) {
    // Clip markers that touch the entry perimeter.
    x=x<22 ? 3 : x>232 ? 108 : (x>>1)-8;
    y=y<46 ? 3 : y>224 ? 92 : (y>>1)-20;
    for (UINT8 j=0; j<7; ++j) {
        for (UINT8 i=0; i<7; ++i) {
            if (!(glyph[type][j] & (64u>>i))) continue;
            UINT8 u=x+i-3, v=y+j-3;
            dot(u,v,type==HOSTILE ? 3 : 2);
            if (tones[type]) {
                VBK_REG=1;
                _SCRN0[(UINT16)(2+(v>>3))*32 + 3+(u>>3)] = tones[type];
                VBK_REG=0;
            }
        }
    }
}

static void plot(void) {

    for (UINT8 i=0; i<4; ++i) {
        // Short corner brackets show which slice of the room is on screen.
        UINT8 x=g.camX>>1, y=g.camY>>1;
        if (i&1) x=x>40 ? 111 : x+71;
        else x=x<8 ? 0 : x-8;
        if (i&2) y=y>60 ? 95 : y+35;
        else y=y<20 ? 0 : y-20;
        for (UINT8 j=0; j<6; ++j) {
            dot(i&1 ? x-j : x+j,y,2);
            dot(x,i&2 ? y-j : y+j,2);
        }
    }
    // Four red bars bracket the impending acid impact.
    if (g.acid>12) {
        UINT8 x=(g.ax>>1)-8, y=(g.ay>>1)-20;
        for (UINT8 j=0; j<3; ++j) {
            dot(x+j-1,y-6,3); dot(x+j-1,y+6,3);
            dot(x-6,y+j-1,3); dot(x+6,y+j-1,3);
        }
    }
    if (g.pickup) mark(g.px,g.py,GOAL);
    if (g.room==SANCTUM) mark(128,74,GOAL);
    for (UINT8 i=0; i<MOBS; ++i) {
        Mob *m=&g.mob[i];
        if (m->hp) {
            mark(m->x,m->y,HOSTILE);
            // Hollow contacts are still emerging.
            if (m->warn) dot((m->x>>1)-8,(m->y>>1)-20,0);
            if (m->kind==2) mark(m->x,m->y,GOAL);
        }
    }
    // Draw last so the Marine stays visible at contact range.
    mark(SX,SY,PLAYER);
}

static const char *objective(void) {
    if (g.acid>12) return "ACID LOCK - MOVE";
    if (g.pickup==CRYSTAL) return "TAKE THE CRYSTAL";
    if (g.pickup==PSYKER) return "RESCUE THE PSYKER";
    if (g.pickup==SUPPLY) return "TAKE SUPPLIES";
    if (g.room==SANCTUM) return g.boss==1 ? "KILL THE ALPHA" : "DEFEND THE PSYKER";
    if (!(g.cleared & BIT(g.room))) return "CLEAR HOSTILES";
    if (g.room==CROSS && g.loot) return "NORTH TO LIFT";
    return route[g.room];
}

void scan(void) BANKED {
    VBK_REG=0;
    set_bkg_palette(0,3,colors);
    fill_bkg_rect(0,0,20,18,0);
    VBK_REG=1;
    fill_bkg_rect(0,0,20,18,15);
    fill_bkg_rect(3,2,WIDTH,12,0);
    VBK_REG=0;
    const UINT8 *map=radar[g.room==CROSS && g.loot ? 7 : g.room];
    UINT8 *dest=(UINT8 *)_VRAM;
    for(UINT8 i=0;i<CELLS;i++,dest+=16) memcpy(dest,grid[map[i]],16);
    memset(dest,0,(BAR+1)*16);
    UINT8 tile=0;
    for (UINT8 y=2; y<14; ++y)
        for (UINT8 x=3; x<17; ++x) _SCRN0[(UINT16)y*32+x]=tile++;
    plot();
    for (UINT8 i=0; i<=BAR; ++i) {
        UINT16 pos=(UINT16)(CELLS+i)*16;
        for (UINT8 j=0; j<7; ++j) {
            if (i==HOSTILE || i==BAR) _VRAM[pos]=glyph[i][j];
            if (i!=BAR) _VRAM[pos+1]=glyph[i][j];
            pos+=2;
        }
        if (i==BAR) break;
        UINT16 legend=14*32 + legendX[i];
        _SCRN0[legend] = CELLS+i;
        VBK_REG=1;
        _SCRN0[legend] = tones[i];
        VBK_REG=0;
        label(legendX[i]+1,14,legendText[i],i==PLAYER ? GOLD : 0);
    }
    for (UINT8 y=1; y<=16; y+=15) {
        fill_bkg_rect(0,y,20,1,CELLS+BAR);
        VBK_REG=1;
        fill_bkg_rect(0,y,20,1,0);
        VBK_REG=0;
    }
    label(0,0,"AUSPEX",GOLD);
    label(8,0,sector[g.room],0);
    label(17,0,"1/3",GOLD);
    const char *s=objective();
    UINT8 len=0;
    while (s[len]) ++len;
    label((20-len)>>1,15,s,GOLD);
    label(0,17,"SELECT NEXT START GO",0);
}
