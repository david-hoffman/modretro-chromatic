#ifndef DECK_H
#define DECK_H
#include <gb/gb.h>
#include <gb/cgb.h>

enum Room { HULL, CHOIR, NAVE, CROSS, CACHE, LIFT, SANCTUM };
enum Mode { TITLE, BRIEF, PLAY, MAP, ROUTE, KIT, DRAFT, LOST, WON };
enum Direction { EAST, WEST, NORTH, SOUTH };
enum Role { BOLT, SAW, FIRE, MEDIC, CANNON, COUNT };
enum Exit { STAY, NEXT, BREACH, EAST_GATE, LIFT_GATE, DETOUR };
enum Perk { DAMAGE, CYCLING, PLATE, LEECH, RELOAD, SENTRY, HASTE, KNOCK, CLEAVE, PERKS };
enum Sound { CLICK, GUN, BURN, CRUSH, HURT, DING, ALARM, SCAN };
enum Pick { NONE, CRYSTAL, PSYKER, SUPPLY };
#define MOBS 4
#define BIT(n) (1u << (n))

typedef struct {
    UINT8 x, y, hp, kind, warn, hit, stagger;
} Mob;
typedef struct {
    UINT8 x, y, ttl, role;
    INT8 dx, dy;
} Shot;

#define SX (g.x)
#define SY (g.y)
#define FACING (g.facing)

typedef struct {
    UINT8 room, cleared, relic, escort, breach, loot, pickup, px, py;
    UINT8 level, xp, need, kills, offer[3], perk[PERKS], mutation;
    UINT8 active, hp[COUNT], ammo[COUNT], alive, maxhp;
    UINT8 x, y, facing, moving, camX, camY;
    UINT8 hurt, cool[COUNT], blade, assist, kits, healing, notice;
    UINT8 pilgrimX, pilgrimY, muzzle;
    Shot shot[2], sentry;
    UINT8 flash, burn, bx, by;
    UINT8 left, wave, pickupHint, sign, boss, time;
    UINT8 acid, ax, ay, interval, bossHP, pack, wasHit;
    Mob mob[MOBS];
} Run;
extern Run g;
extern UINT8 game_mode, sel, tick, keys, tap, serial, best;

void audio(UINT8 id) BANKED;
void scan(void) BANKED;
void place_player(UINT8 x, UINT8 y, UINT8 face) BANKED;
void track(void) BANKED;
void step_player(void) BANKED;
UINT8 passable(UINT8 x, UINT8 y) BANKED;
void hunt(Mob *m, UINT8 x, UINT8 y) BANKED;
void panel(void) BANKED;
void level_up(void) BANKED;
UINT8 exit_action(void) BANKED;
void redraw(void) BANKED;
void sprites(void) BANKED;
void hud(void) BANKED;
void fight(void) BANKED;
void switch_role(void) BANKED;
UINT8 roll(void) BANKED;
void choose_upgrade(void) BANKED;
void award(UINT8 n) BANKED;
#endif
