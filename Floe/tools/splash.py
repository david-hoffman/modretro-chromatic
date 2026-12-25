"""Original native background art for Floe. Each 8x8 cell selects one palette."""
from random import Random


def splash(win=False):
    sky, ice, snow, aurora, red, gold, coral = range(7)
    pals = [
        ["FFFBEE", "AD9CED", "554DB2", "1D2052"],
        ["FFFBEE", "83EAFA", "4489DC", "171B48"],
        ["FFFBEE", "B0C6FF", "676EDB", "171B48"],
        ["FFFBEE", "55EDDB", "4563C0", "171B48"],
        ["FFFBEE", "FF8280", "ED3860", "171B48"],
        ["FFFBEE", "FFDB64", "FF873A", "171B48"],
        ["FFFBEE", "B0C6FF", "FF5063", "171B48"],
    ]
    rng = Random(72 if win else 30)
    rows = [[3]*160 for _ in range(144)]
    attrs = [[sky if y < 7 else snow if y < 11 else ice for _ in range(20)]
             for y in range(18)]

    def dot(x, y, c, pal=None):
        if 0 <= x < 160 and 0 <= y < 144:
            rows[y][x] = c
            if pal is not None:
                attrs[y//8][x//8] = pal

    def rect(x, y, w, h, c, pal=None):
        for j in range(y, y+h):
            for i in range(x, x+w):
                dot(i, j, c, pal)

    def poly(points, c, pal=None):
        # Scan at pixel centers with half-open edges.
        for y in range(min(p[1] for p in points), max(p[1] for p in points)):
            xs = []
            for (a, b), (u, v) in zip(points, points[1:]+points[:1]):
                if min(b, v) <= y < max(b, v):
                    xs.append(round(a + (u-a)*(y+0.5-b)/(v-b)))
            xs.sort()
            for i, j in zip(xs[::2], xs[1::2]):
                rect(i, y, j-i, 1, c, pal)

    def star(x, y, n, c=0, pal=None):
        rect(x-n, y, 2*n+1, 1, c, pal)
        rect(x, y-n, 1, 2*n+1, c, pal)
        if n >= 3:
            rect(x-1, y-1, 3, 3, c, pal)

    def rounded(x, y, w, h, r, c, pal=None):
        for v in range(h):
            inset = max(0, r-min(v, h-v-1))
            rect(x+inset, y+v, w-inset*2, 1, c, pal)

    # Aurora ribbons and stars
    for x in range(160):
        band = (x*2//3 + 9) % 54
        horizon = 32 + abs(band-27)//2
        rect(x, horizon-rng.randrange(9), 1, 90-horizon, 2)
        rect(x, horizon+10-rng.randrange(6), 1, 72-horizon, 1, aurora)
        if x % 4 == 0:
            rect(x, horizon+6-rng.randrange(4), 1, 5, 1)
    for _ in range(93):
        x, y = rng.randrange(160), rng.randrange(56)
        dot(x, y, rng.choice([0, 1, 2]))
    for x, y, n in [(10,18,2),(143,9,2),(151,39,3),(35,50,2),(56,4,1),
                    (104,7,1),(119,54,1),(8,48,1),(132,23,1)]:
        star(x, y, n)
    for x,y in [(3,7),(66,51),(155,22),(123,3),(22,37)]:
        rect(x, y, 2, 2, 1)

    # Far and near ranges with sunlit faces
    rect(0, 69, 160, 19, 1, snow)
    for x,y,w in [(2,68,24),(81,66,31),(26,60,33),(102,61,30),
                  (132,66,25),(154,56,30),(-2,58,30),(49,66,31)]:
        h = 86-y
        poly([(x-w,86),(x-5,y+7),(x,y),(x+4,y+4),(x+w,86)], 0, snow)
        poly([(x,y+1),(x+5,y+6),(x+w,86),(x-8,86),(x+1,y+8),
              (x-3,y+10)], 2)
        poly([(x-10,86),(x-1,y+11),(x-5,y+13),(x-9,y+8),(x-w,86)], 1)
        poly([(x+3,y+5),(x+6,y+8),(x+w,86),(x+8,y+15),(x+6,y+10)], 1)
    for x in range(160):
        h = 5+abs(x%30-15)//3+rng.randrange(4)
        rect(x, 88-h, 1, h, 2)
        h = 2+abs((x+13)%30-15)//4+rng.randrange(2)
        rect(x, 88-h, 1, h, 3)
    # Water with clusters of broken reflections
    rect(0, 88, 160, 12, 2, ice)
    rect(0, 88, 160, 2, 1)
    for _ in range(105):
        x, y = rng.randrange(160), rng.randrange(88,143)
        c = rng.choice([0,1,1,3]) if y < 100 else rng.choice([2,2,1])
        rect(x, y, rng.randrange(2,11), 1, c)
    for x,y in [(7,103),(22,133),(36,118),(94,114),(141,125),(117,100)]:
        star(x, y, 1)

    # Chunky beveled lettering, slanted a few pixels at the top.
    glyphs = {
        'F': ('11111','11111','11000','11110','11000','11000','11000'),
        'L': ('11000','11000','11000','11000','11000','11111','11111'),
        'O': ('011110','110011','110011','110011','110011','110011','011110'),
        'E': ('11111','11111','11000','11110','11000','11111','11111'),
        'W': ('110011','110011','110011','110011','110011','111111','011110'),
        'I': ('1111','1111','0110','0110','0110','1111','1111'),
        'N': ('1100011','1110011','1110011','1101011','1100111','1100111','1100011'),
        '!': ('11','11','11','11','11','00','11')
    }
    logo = 'WIN!' if win else 'FLOE'
    step = 5
    left = (160-sum(len(glyphs[ch][0])*step+5 for ch in logo))//2
    face = set()
    for ch in logo:
        g = glyphs[ch]
        for v in range(28):
            for u in range(len(g[0])*step):
                yes = g[v//4][u//step] == '1'
                # Round exterior corners of the O.
                if ch == 'O':
                    d = min(u, len(g[0])*step-u-1)
                    a = min(v, 27-v)
                    if d < 6 and a < 5:
                        yes = a+d >= 5
                if ch == 'N':
                    yes = u<9 or u>25 or 2+v*23//28 <= u <= 11+v*23//28
                if ch == 'W':
                    yes = ((u < 9 or u > 20 or (12 <= u <= 17 and v >= 11))
                           and v<22) or (v>=20 and 2 <= u <= 27 and (v<24 or u<13 or u>16))
                if yes:
                    face.add((left+u+(27-v)//5,12+v))
        left += len(g[0])*step+5
    for x,y in face:
        rect(x-2,y-2,5,10,3,ice)
    for x,y in face:
        dot(x-1,y+4,2)
    for x,y in face:
        dot(x-1,y+3,2)
    for x,y in face:
        c = 0 if y < 21 else 1
        if c == 1 and (x+y)%31 in [0,1,2,5]:
            c = 0
        if (x-1,y) not in face or (x,y-1) not in face:
            c = 0
        if (x+1,y) not in face or (x,y+1) not in face:
            c = 2
        dot(x,y,c)
    for x in range(160):
        if (x,12) in face and (x+2,12) in face:
            h = rng.choice([0,1,1,1,2])
            rect(x,12-h,2,h+1,0)
        if (x,21) in face and (x-1,21) in face and (x+1,21) in face:
            h = rng.choice([0,0,0,0,1,1,3])
            rect(x,21,1,h,0)
    for x,y in ([(31,10),(69,33),(124,16)] if win else [(27,10),(57,31),(107,17),(132,32)]):
        star(x,y,3)
    for x in (26,54,68,91,106,126):
        if (x,39) in face and (x+2,39) in face:
            h = rng.randrange(4,8)
            rect(x-1,43,4,h,3)
            rect(x,41,2,h,1)
            dot(x,41+h,2)
    if win:
        for x,y in [(8,21),(148,19),(45,5),(132,5)]:
            star(x,y,3,1,gold)
            star(x,y,1,0)
        for x,y,c in ((18,9,red),(35,4,gold),(3,26,red),(151,26,red),
                      (112,4,red),(84,5,gold),(58,4,red),(145,8,gold)):
            rect(x,y,2,2,2,c)
            rect(x+1,y+2,2,1,1,c)

    # Floating ice slab
    rounded(19,99,92,15,6,3,ice)
    rounded(22,99,86,13,4,2)
    for x in [26,28,36,42,61,62,63,68,89,95,97,98]:
        rect(x,104,1,7,1)
    rounded(19,94,92,13,6,3)
    rounded(21,95,88,11,5,0)
    rounded(28,97,73,7,3,1)
    rect(37,101,18,1,0)
    rect(30,99,7,1,1)
    rect(92,104,6,1,0)
    rect(48,114,40,1,2)
    rect(38,116,20,1,2)

    # Scarf tails streaming to the left.
    rect(24,80,24,5,3)
    poly([(52,84),(46,86),(37,84),(27,84),(22,89),(26,89),(23,95),
          (37,92),(46,95),(52,91)],3)
    poly([(51,85),(46,87),(37,85),(28,85),(25,88),(29,88),(26,93),
          (37,90),(46,94),(51,90)],2,coral)
    rect(32,85,2,6,0)
    rect(35,85,1,6,0)

    def feet():
        for x in (56,74):
            rounded(x,96,14,7,2,3)
            rounded(x+1,97,12,5,2,2,gold)
            rect(x+3,97,7,2,1)
    # Head and body
    rounded(49,53,40,34,10,3,snow)
    rounded(48,77,41,23,7,3,snow)
    rounded(52,55,32,27,9,2)
    rounded(51,58,36,29,9,3)
    rect(58,57,6,1,1)
    rounded(60,64,16,17,5,0)
    rounded(76,64,11,17,4,0)
    rect(64,71,21,10,0)
    rounded(60,84,25,15,5,0)
    rect(64,97,16,2,1,snow)
    feet()
    # Eyes, cheeks and beak
    if win:
        for x in (66,79):
            rect(x,69,6,2,3)
            rect(x+1,68,4,1,3)
            rect(x+2,67,2,1,3)
            rect(x+1,70,4,1,0)
    else:
        for x in (67,80):
            rounded(x,68,4,6,1,3)
            dot(x+1,69,0)
    rect(63,75,5,2,2,coral)
    rect(83,74,3,2,2,coral)
    rounded(71,73,9,6,2,3)
    rounded(72,74,7,4,1,2,gold)
    rect(73,74,5,2,1)
    # Flippers, scarf and knot
    if win:
        poly([(51,82),(40,73),(36,73),(38,81),(51,93)],3)
        poly([(86,83),(96,72),(100,72),(98,81),(85,93)],3)
        rect(39,76,2,4,2)
    else:
        rounded(82,83,12,12,4,3)
        rounded(44,82,17,14,5,3)
        rounded(47,85,10,8,3,2,ice)
        rounded(49,84,10,8,3,3)
    rounded(48,79,43,10,3,3)
    rounded(49,80,41,8,2,2,red)
    rect(51,81,36,2,1)
    for x in (65,69,84):
        rect(x,80,2,8,0)
    rounded(48,79,11,10,3,3)
    rounded(49,80,9,8,2,2)
    rect(51,81,3,3,1)

    # Restore the scarf edges after drawing the penguin.
    attrs[10][5] = attrs[11][5] = coral
    rect(40,80,7,5,3)
    rect(44,86,4,6,2)
    rect(46,85,2,1,2)
    rect(46,92,2,2,3)
    if not win:
        rect(48,88,2,3,1,ice)
    # Leaping fish and splash
    fish = (
        '....#######.............',
        '..##wwwwwww##...........',
        '.#wwrrrrrrrrr##.........',
        '#ww###rrrwrrrrr#........',
        '#ww#w#rrrwrrrrrr#.......',
        '#ww###rrrwrrrrrr#..####.',
        '.#wwrrrrrwrrrrrr###rr#..',
        '..#wwwwrrwrrrrrrrwrw#...',
        '...##wwwwwwrrrrrrwr#....',
        '.....##wwwwwwrr###rr#...',
        '.......########...#rr#..',
        '...................#r#..',
        '....................##..')
    rect(112,72,24,16,1)
    poly([(112,73),(116,72),(117,72),(112,78)],0)
    poly([(135,76),(131,74),(132,73),(129,72),(132,72),(136,75)],0)
    poly([(112,82),(116,85),(122,86),(127,87),(133,86),(136,83),(136,88),(112,88)],3)
    for y,line in enumerate(fish):
        for x,ch in enumerate(line):
            if ch != '.':
                dot(112+x,73+y,{'#':3,'r':2,'w':0}[ch],coral)
    for x,y in [(139,82),(135,90),(133,88),(124,93)]:
        rect(x,y,2,3,0)
    star(108,71,2)
    star(140,69,1)
    rect(128,97,16,1,0)
    rect(133,96,6,1,0)
    rect(135,99,7,1,1)
    if win:
        for x,y in [(102,59),(17,78),(127,60),(101,92),(38,67),(110,108)]:
            star(x,y,2,0)

    # Bottom prompt
    font = {
        'A': (14,17,17,31,17,17,17),
        'P': (30,17,17,30,16,16,16),
        'L': (16,16,16,16,16,16,31),
        'Y': (17,17,17,10,4,4,4),
        'R': (30,17,17,30,20,18,17),
        'E': (31,16,16,30,16,16,31),
    }

    def label(x, y, txt, c, pal=None):
        for ch in txt:
            for j,row in enumerate(font[ch]):
                for i in range(5):
                    if row & (16>>i):
                        rect(x+i,y+j,2,1,c,pal)
            x += 8
    x = 40 if win else 48
    rounded(x-3,118,166-x*2,21,6,3,ice)
    rounded(x-2,119,164-x*2,19,5,2)
    rounded(x-2,119,164-x*2,17,5,1)
    rounded(x-1,120,162-x*2,15,4,3)
    rounded(x+8,121,14,13,4,1,gold)
    label(x+12,124,'A',3)
    rect(x+8,120,16,1,3)
    rect(x+8,135,16,1,3)
    label(x+27,124,'REPLAY' if win else 'PLAY',0)
    return rows, attrs, pals
