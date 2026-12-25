"""Hand-authored Game Boy pixel grids. Generate the PNGs and palette maps."""
import json
import random
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BG = ['e0f8cf','86c06c','306850','071821']
OBJ = ['65ff00','e0f8cf','86c06c','071821']
PENGUIN = ['FFFEF1','FFA035','8050A0','181639']
FISH = ['FFFFDB','FF585A','AA3355','761638']

def png(path, rows, colors):
    def chunk(tag, payload):
        return struct.pack('>I', len(payload)) + tag + payload + struct.pack('>I', zlib.crc32(tag+payload))
    rgb = list(map(bytes.fromhex, colors))
    raw = b''.join(b'\0'+b''.join(rgb[p] for p in row) for row in rows)
    header = struct.pack('>IIBBBBB',len(rows[0]),len(rows),8,2,0,0,0)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',header)+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b''))

# Pixel alphabet. Five-bit rows, seven rows per glyph.
GLYPHS = {
'A':[14,17,17,31,17,17,17], 'B':[30,17,17,30,17,17,30],
'C':[15,16,16,16,16,16,15], 'D':[30,17,17,17,17,17,30],
'E':[31,16,16,30,16,16,31], 'F':[31,16,16,30,16,16,16],
'G':[15,16,16,23,17,17,15], 'H':[17,17,17,31,17,17,17],
'I':[14,4,4,4,4,4,14], 'J':[7,2,2,2,2,18,12],
'K':[17,18,20,24,20,18,17], 'L':[16,16,16,16,16,16,31],
'M':[17,27,21,21,17,17,17], 'N':[17,25,25,21,19,19,17],
'O':[14,17,17,17,17,17,14], 'P':[30,17,17,30,16,16,16],
'Q':[14,17,17,17,21,18,13], 'R':[30,17,17,30,20,18,17],
'S':[15,16,16,14,1,1,30], 'T':[31,4,4,4,4,4,4],
'U':[17,17,17,17,17,17,14], 'V':[17,17,17,17,10,10,4],
'W':[17,17,17,21,21,27,17], 'X':[17,17,10,4,10,17,17],
'Y':[17,17,10,4,4,4,4], 'Z':[31,1,2,4,8,16,31],
'0':[14,17,19,21,25,17,14], '1':[4,12,4,4,4,4,14],
'2':[14,17,1,2,4,8,31], '3':[30,1,1,14,1,1,30],
'4':[2,6,10,18,31,2,2], '5':[31,16,16,30,1,1,30],
'6':[14,16,16,30,17,17,14], '7':[31,1,2,4,8,8,8],
'8':[14,17,17,14,17,17,14], '9':[14,17,17,15,1,1,14],
' ':[0]*7, '/':[1,1,2,4,8,16,16], '!':[4,4,4,4,4,0,4]
}

def rect(rows, x, y, w, h, c):
    for row in rows[y:y+h]:
        row[x:x+w] = [c]*w

def label(rows, x, y, s, c):
    for i,ch in enumerate(s):
        for j,bits in enumerate(GLYPHS[ch]):
            for k in range(5):
                if bits & (16 >> k):
                    rows[y+j][x+i*6+k] = c

def stamp(rows, x, y, data):
    for j,line in enumerate(data.split()):
        for i,p in enumerate(line):
            if p != '.':
                rows[y+j][x+i] = int(p)

def button(rows, x, y, ch):
    rect(rows,x+2,y,7,11,1)
    rect(rows,x,y+2,11,7,1)
    rect(rows,x+1,y+1,9,9,1)
    label(rows,x+3,y+2,ch,3)

# Transparent, cream, tangerine, ink. Two frames per heading.
DOWN = """
.....333333.....
....33333333....
...3333333333...
..333113311333..
..331111111133..
..331331133133..
..331331133133..
..331112211133..
...3311111133...
..332222222233..
.33331111113333.
.33311111111333.
..331111111133..
...3311111133...
...3223333223...
...3333..3333..."""
UP = """
.....333333.....
....33333333....
...3333333333...
..333333333333..
..333333333333..
..333333333333..
..333333333333..
..333333333333..
...3333333333...
..332222222233..
.33223333333333.
.33322333333333.
..333333333333..
...3333333333...
...3223333223...
...3333..3333..."""
SIDE = """
.....333333.....
....33333333....
...3333331333...
...3333311113...
..33333111313...
..333331113133..
..3333311113223.
...33333111333..
..33222222223...
.322333331113...
.3333333311113..
..333333111113..
...33331111113..
....333111113...
....322333223...
....3333.3333..."""
TROUT = """
................
..........1.....
.....3333..1....
....3211233.....
...332222223..33
..32211122223323
.321122212222223
.32213222122223.
.32223222122223.
.322222212222223
..32111112223323
...331111233..33
.....33333......
................
................
................"""

def sprites():
    sheets = []
    for data in [DOWN,UP,SIDE]:
        rows = [[0]*16 for _ in range(16)]
        stamp(rows,0,0,data)
        glide = [[0]*16] + [row[:] for row in rows[:15]]
        if data == SIDE:
            stamp(glide,0,10,'333333333. 333333332. .333332... ..333.....')
        else:
            stamp(glide,0,10,'3333........3333 3333........3333 003..........300')
        sheets += [rows,glide]
    png(ROOT/'assets/sprites/pip.png',[sum(line,[]) for line in zip(*sheets)],OBJ)
    fish = [[0]*16 for _ in range(16)]
    stamp(fish,0,0,TROUT)
    png(ROOT/'assets/sprites/trout.png',fish,OBJ)

CRAG = """
.....33333......
....30000033....
...3000111003...
..300111110003..
..301111112103..
.30011221112103.
.30102222122013.
.31022221222213.
.32222122222323.
.31222122223323.
.32122222233323.
.32222232333333.
.3323333333333..
..33333333333...
...222222222....
................"""
FLAG = """
....333.........
...30033333.....
....31211113333.
....31001111113.
....3122001113..
....31112200113.
....33331112003.
....30.33333333.
....30..........
....30..........
....30..........
...3333.........
..31111333......
.33000000033....
..333333333.....
................"""
# Two boards per color region. Each 8x8 cell has one hardware palette.
REGIONS = [
    ['FFFFFF','C2F4FF','96DCF6','6BBBED'],
    ['FFFFFF','B8FFF0','87E7E0','56C4D9'],
    ['FFFFFF','E0E5FF','BBCCFF','9AABEB'],
    ['FFFFFF','C3F5FF','87DEEA','60BACD'],
]
SEA = [
    ['B5FCFF','4EC9F0','3160B6','19316B'],
    ['CCFFF3','41D6CB','168FA2','144978'],
    ['EAE9FF','928FEE','624BB7','292061'],
    ['CEFFEF','45DFC6','126F99','1C2365'],
]
UI = ['F8FDFF','FFCD4C','4E77BC','151A45']
ROCK = ['F9FFFF','8BC6EF','485993','202354']
GOAL = ['FFFFFF','FFDF41','F77429','882438']

def board(n, level):
    rng = random.Random(707+n)
    region = (n-1)//2
    pals = [REGIONS[region],SEA[region],UI,ROCK,GOAL]
    rows = [[3]*160 for _ in range(144)]
    attrs = [[1]*20 for _ in range(18)]
    rect(attrs,0,0,20,2,2)
    rect(attrs,1,3,18,14,0)
    for _ in range(145):
        x,y = rng.randrange(158),rng.randrange(16,144)
        rect(rows,x,y,rng.randint(1,3),1,rng.choice([1,2,2]))
    for x in range(0,160,16):
        stamp(rows,x,17,'..22..... ..1101... ....22...')
        stamp(rows,x,140,'...011.... ..11..11.. ......22..')
    # A pale shelf above the deep water, with ripples under the lip.
    rect(rows,9,23,142,115,1)
    rect(rows,8,24,144,112,1)
    rect(rows,9,137,142,2,2)
    for x in range(10,149):
        if rng.randrange(3):
            rows[137][x]=1
    for y in range(26,134):
        rows[y][7]=rows[y][152]=1
        if y%7 < 4:
            rows[y][6]=rows[y][153]=2
    for x in range(9,151):
        rows[24][x]=0
        rows[135][x]=3
    for y in range(25,135):
        rows[y][8]=0
        rows[y][151]=2
    # Very slight bevels give the ice a grid without heavy outlines.
    for j,row in enumerate(level['rows']):
        for i,tile in enumerate(row):
            x,y = 8+16*i,24+16*j
            if j<6:
                rect(rows,x+1,y+15,15,1,2)
            if i<8:
                rect(rows,x+15,y+1,1,15,2)
            if rng.randrange(3)==0:
                stamp(rows,x+2,y+3,'.....00....0 ...00....00. ..0....00... .....00..... ...00....... ..0.........')
            elif rng.randrange(3)==0:
                stamp(rows,x+4,y+5,'..0.... ..0.... 00000.. ..0...0 ..0....')
            else:
                stamp(rows,x+3,y+10,'.....00 ...00..')
            if tile=='#':
                rect(attrs,x//8,y//8,2,2,3)
                rect(rows,x,y,16,16,1)
                stamp(rows,x,y,CRAG)
            if tile=='G':
                rect(attrs,x//8,y//8,2,2,4)
                rect(rows,x,y,16,16,0)
                stamp(rows,x,y,FLAG)
    label(rows,4,4,f'{n}/8',1)
    rect(rows,26,3,1,9,2)
    label(rows,31,4,level['name'],0)
    button(rows,75,2,'A')
    label(rows,89,4,'UNDO',0)
    button(rows,116,2,'B')
    label(rows,130,4,'RESET',0)
    return rows,attrs,pals

def guide():
    rows = [[3]*160 for _ in range(144)]
    attrs = [[0]*20 for _ in range(18)]
    pals = [UI, ['FFFCEE','FF6764','EE3252','171A44'], ['FFFCE0','FFDB55','FA7725','171A44']]
    rng = random.Random(92)
    for _ in range(100):
        rows[rng.randrange(144)][rng.randrange(160)] = rng.choice([0,2,2])
    rect(rows,22,5,116,20,3)
    label(rows,42,10,'HOW TO SLIDE',1)
    for y in [13,109]:
        for x in [14,145]:
            stamp(rows,x-3,y-3,'...1... ...1... ..101.. 1100011 ..101.. ...1... ...1...')
    for i,line in enumerate(['SLIDE UNTIL BLOCKED','CATCH EVERY FISH','STOP ON THE FLAG']):
        y = i*24+32
        rect(rows,6,y-4,148,22,3)
        rect(rows,10,y-4,140,1,2)
        label(rows,37,y+4,line,0)
    rect(rows,13,32,6,16,0)
    rect(rows,8,37,16,6,0)
    rect(rows,14,38,4,4,2)
    rect(attrs,1,7,2,2,1)
    rect(attrs,1,10,2,2,2)
    stamp(rows,8,56,TROUT.translate(str.maketrans('321','.10')))
    stamp(rows,8,80,FLAG)
    rect(rows,24,103,112,16,3)
    label(rows,33,106,'A UNDO   B RESET',1)
    rect(rows,48,121,64,15,2)
    rect(rows,46,123,68,11,2)
    button(rows,54,123,'A')
    label(rows,72,125,'START',0)
    return rows,attrs,pals

def export(name, artwork):
    rows,attrs,pals = artwork
    assert len(rows)==144 and all(len(line)==160 for line in rows)
    assert len(attrs)==18 and all(len(line)==20 for line in attrs)
    assert len(pals)<=7
    png(ROOT/('assets/backgrounds/'+name+'.png'),rows,BG)
    edits=[]
    for y,line in enumerate(attrs):
        for x,s in enumerate(line):
            if s == 0:
                continue
            if edits and edits[-1]['slot']==s and edits[-1]['y']==y and edits[-1]['x']+edits[-1]['width']==x:
                edits[-1]['width']+=1
            else:
                edits.append(dict(x=x,y=y,slot=s,width=1))
    return dict(pals=pals,edits=edits)

if __name__ == '__main__':
    levels = json.loads((ROOT/'tools/levels.json').read_text())
    sprites()
    maps = {f'ice{i}':export(f'ice{i}',board(i,l)) for i,l in enumerate(levels,1)}
    maps['guide'] = export('guide', guide())
    if (ROOT/'tools/splash.py').exists():
        from splash import splash
        for win,key in enumerate(['floe','home']):
            maps[key] = export(key,splash(bool(win)))
    (ROOT/'tools/palettes.json').write_text(json.dumps(dict(maps=maps,sprites=[PENGUIN,FISH])))
