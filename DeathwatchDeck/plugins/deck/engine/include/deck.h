#ifndef DECK_H
#define DECK_H
#include <gb/gb.h>
#include <gb/cgb.h>

enum Room { HULL, CHOIR, NAVE, CROSS, CACHE, LIFT, SANCTUM };
enum Mode { TITLE, BRIEF, PLAY, MAP, DRAFT, LOST, WON, KIT };
enum Direction { EAST, WEST, NORTH, SOUTH };
enum Role { BOLT, SAW, FIRE, MEDIC, CANNON, COUNT };
enum Perk { DAMAGE, CYCLING, PLATE, LEECH, RELOAD, SENTRY, HASTE, KNOCK, CLEAVE, PERKS };
enum Sound { CLICK, GUN, BURN, CRUSH, HURT, DING, ALARM, SCAN };
enum Pick { NONE, CRYSTAL, PSYKER, SUPPLY };
#define MOBS 4
#define BIT(n) (1u << (n))

typedef struct {
    UINT8 x, y, hp, kind, warn, hit, stagger;
} Mob;
typedef struct {
    UINT8 room, cleared, relic, escort, breach, loot, pickup, px, py;
    UINT8 level, xp, need, kills, offer[3], perk[PERKS], mutation;
    UINT8 active, hp[COUNT], ammo[COUNT], alive, maxhp;
    UINT8 x, y, face, walking, hurt, cool, blade, guard, gx, gy, assist;
    UINT8 flash, fx, fy, burn, bx, by, tracer, tx, ty, fromx, fromy;
    UINT8 left, wave, pickupHint, sign, pulse, boss, time, entry;
    Mob mob[MOBS];
} Run;
extern Run g;
extern UINT8 mode, sel, tick, keys, tap, serial, best;

void audio(UINT8 id) BANKED;
void panel(void) BANKED;
void redraw(void) BANKED;
void sprites(void) BANKED;
void hud(void) BANKED;
void fight(void) BANKED;
void begin_room(UINT8 dest, UINT8 x, UINT8 y) BANKED;
void switch_role(void) BANKED;
UINT8 roll(void) BANKED;
void choose_upgrade(void) BANKED;
void award(UINT8 n) BANKED;
#endif
