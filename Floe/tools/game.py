"""Generate native GB Studio events for each board's On Init script.

All runtime state is on the scene's VM stack. No shared RAM, per-frame
actor scripts or engine patch. Emit JSON for the Chromatic scene tools.
"""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
LEVELS = json.loads((ROOT/'tools/levels.json').read_text())
SCENES = {}
for p in (ROOT/'project/scenes').glob('*/scene.gbsres'):
    s = json.loads(p.read_text())
    SCENES[s['_index']] = s['id']


def event(command, **args):
    return dict(command='EVENT_'+command,args=args)


def gbvm(code):
    return event('GBVM_SCRIPT',script=code.strip(),references=[])


def tone(freq, duration):
    return event('SOUND_PLAY_EFFECT',type='tone',frequency=freq,
                 duration=duration,wait=False,priority='medium')


def jump(index):
    return event('SWITCH_SCENE',sceneId=SCENES[index],direction='down',
                 fadeSpeed='1',x=dict(type='number',value=1),y=dict(type='number',value=16))


def still(target):
    # Hide Pip before fading. Either A or Start confirms.
    return [gbvm('VM_PUSH_CONST 0\nVM_ACTOR_SET_HIDDEN -1, 1\nVM_POP 1'),
            event('FADE_IN', speed='1'),gbvm('VM_INPUT_WAIT 144'),
            tone(780,0.08),jump(target)]


# A cell is 16*y+x. Out-of-bounds columns have a low nibble of 9 or 15.
# 16 x 16 pixel art with an 8 px left and 24 px top margin.
def positions(rows, symbol):
    return [16*y+x for y,row in enumerate(rows) for x,tile in enumerate(row) if tile==symbol]


def board_script(index, rows):
    start, = positions(rows,'P')
    goal, = positions(rows,'G')
    rocks = positions(rows,'#')
    fish = positions(rows,'F')
    # -1 cell, -2 direction, -3 keys, -4 collected mask, -5 test, -6 moving,
    # -10..-7 actor/move structure. -11..-26 previous 16 positions + masks.
    events, lines = [], []
    def emit(code):
        lines.extend(s.strip() for s in code.strip().splitlines())
    def flush(*more):
        events.extend([gbvm('\n'.join(lines)), *more])
        lines.clear()
    def calc(dest,*tokens):
        emit('VM_RPN')
        for t in tokens:
            if type(t)==int:
                emit(f'.R_INT16 {t}')
            elif t.startswith('-'):
                emit('.R_REF '+t)
            else:
                emit('.R_OPERATOR .'+t)
        emit(f'.R_REF_SET {dest}\n.R_STOP')
    def coords():
        # GB Studio 4.3 uses 32 subpixels per pixel and a lower-tile origin.
        calc(-9,'-1',15,'B_AND',512,'MUL',256,'ADD')
        calc(-8,'-1',16,'DIV',512,'MUL',1024,'ADD')
    emit('''VM_RESERVE 26
        VM_SET_CONST -6, -1
        VM_SET_CONST -10, 0
        VM_SET_CONST -7, 0
        VM_ACTOR_SET_HIDDEN -10, 0
        VM_ACTOR_SET_MOVE_SPEED -10, 96
        VM_ACTOR_SET_ANIM_TICK -10, 5''')
    # Position player and clear history at entry or after a reset.
    emit(f'''800$:
        VM_SET_CONST -1, {start}
        VM_SET_CONST -4, 0''')
    for i in range(11,27):
        emit(f'VM_SET_CONST -{i}, 0')
    emit('VM_JUMP 820$')
    # Undo restores the state BEFORE the slide, including all pickups.
    emit('''810$:
        VM_IF_CONST .EQ, -11, 0, 830$, 0''')
    calc(-1,'-11',255,'B_AND',1,'SUB')
    calc(-4,'-11',8,'SHR')
    for i in range(11,26):
        emit(f'VM_SET -{i}, -{i+1}')
    emit('VM_SET_CONST -26, 0')
    emit('820$:')
    coords()
    emit('VM_ACTOR_SET_POS -10\nVM_ACTOR_SET_DIR -10, .DIR_DOWN')
    for j in range(len(fish)):
        calc(-5,'-4',1<<j,'B_AND')
        emit(f'''VM_SET_CONST -3, {j+1}
            VM_ACTOR_SET_HIDDEN -3, 0
            VM_IF_CONST .EQ, -5, 0, {821+j}$, 0
            VM_ACTOR_SET_HIDDEN -3, 1
            {821+j}$:''')
    # Skip the initial fade on undo / reset. The flag is set at entry below.
    emit('VM_IF_CONST .NE, -6, -1, 830$, 0')
    emit('VM_SET_CONST -6, 0')
    flush(event('FADE_IN',speed='1'))
    # Do not carry the winning move into the next room. After each slide
    # the player may already be holding the next direction.
    emit('''830$:
        VM_IDLE
        VM_INPUT_GET -3, .JOY0''')
    emit('''VM_IF_CONST .NE, -3, 0, 830$, 0
        840$:
        VM_IDLE
        VM_INPUT_GET -3, .JOY0
        VM_SWITCH -3, 6, 0
        .CASE 1, 841$
        .CASE 2, 842$
        .CASE 4, 843$
        .CASE 8, 844$
        .CASE 16, 810$
        .CASE 32, 800$
        VM_JUMP 840$''')
    for j,d in enumerate([1,-1,-16,16]):
        emit(f'{841+j}$:\nVM_SET_CONST -2, {d}\nVM_JUMP 845$')
    emit('845$:\nVM_SET_CONST -6, 0\n850$:')
    calc(-5,'-1','-2','ADD')
    emit('''VM_IF_CONST .LT, -5, 0, 880$, 0
        VM_IF_CONST .GT, -5, 104, 880$, 0''')
    calc(-3,'-5',15,'B_AND')
    emit(f'''VM_IF_CONST .GT, -3, 8, 880$, 0
        VM_SWITCH -5, {len(rocks)}, 0''')
    for r in rocks:
        emit(f'.CASE {r}, 880$')
    # Never overwrite undo history when pushing against a wall.
    emit('VM_IF_CONST .NE, -6, 0, 851$, 0')
    for i in range(26,11,-1):
        emit(f'VM_SET -{i}, -{i-1}')
    calc(-11,'-4',8,'SHL','-1','ADD',1,'ADD')
    emit('VM_SET_CONST -6, 1\n851$:\nVM_SET -1, -5')
    coords()
    emit(f'VM_ACTOR_MOVE_TO -10\nVM_SWITCH -1, {len(fish)}, 0')
    for j,f in enumerate(fish):
        emit(f'.CASE {f}, {860+j}$')
    emit('VM_JUMP 850$')
    for j,f in enumerate(fish):
        emit(f'{860+j}$:')
        calc(-5,'-4',1<<j,'B_AND')
        emit('VM_IF_CONST .NE, -5, 0, 850$, 0')
        calc(-4,'-4',1<<j,'B_OR')
        emit(f'VM_SET_CONST -3, {j+1}\nVM_ACTOR_SET_HIDDEN -3, 1\nVM_JUMP 870$')
    emit('870$:')
    flush(tone(1180,0.065))
    emit(f'''VM_JUMP 850$
        880$:
        VM_IF_CONST .NE, -1, {goal}, 840$, 0
        VM_IF_CONST .NE, -4, {(1<<len(fish))-1}, 840$, 0
        VM_ACTOR_SET_DIR -10, .DIR_DOWN
        VM_POP 26''')
    flush(tone(860,0.14),gbvm('VM_IDLE\n'*13),jump(index+1 if index!=8 else 10))
    return events


if __name__=='__main__':
    scripts = {0:still(9),9:still(1),10:still(1)}
    for i,level in enumerate(LEVELS,1):
        scripts[i] = board_script(i,level['rows'])
    print(json.dumps(scripts))
