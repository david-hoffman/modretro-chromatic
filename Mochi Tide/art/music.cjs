// Original music for Mochi Tide. Each score line is a chord and eight
// eighth notes. A dot leaves space, a slash splits an eighth into two.
const writeSong = require('./tracker.cjs')
const assert = require('node:assert/strict')
const chords = {
  C:'C4 E4 G4 B4', C6:'C4 E4 G4 A4', Dm:'D4 F4 A4 C5',
  D:'D4 F#4 A4 B4', D7:'D4 F#4 A4 C5', Em:'E4 G4 B4 D5',
  E:'E4 G#4 B4 D5', F:'F4 A4 C5 E5', F6:'F4 A4 C5 D5',
  G:'G3 B3 D4 G4', G7:'G3 B3 D4 F4', G6:'G3 B3 D4 E4',
  Gm:'G3 Bb3 D4 F4', Am:'A3 C4 E4 G4', A7:'A3 C#4 E4 G4',
  Bb:'Bb3 D4 F4 A4', Bm:'B3 D4 F#4 A4', C7:'C4 E4 G4 Bb4'
}
function note(s) {
  const [,letter,accidental,octave] = /^([A-G])([#b]?)([3-7])$/.exec(s) || []
  const n = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[letter] +
    {'#':1,'':0,b:-1}[accidental] + 12*(octave-3)
  assert(n>=0 && n<=71, 'Invalid pitch '+s)
  return n
}
// Offbeat harmony, bass and drums. Each loop has a different step pattern.
// p1=lead, p2=chords, wave=bass, noise=percussion. Effects borrow p2/noise.
const styles = {
  sail:   ['..1...2..3....2.', '0.....2.0..2....','k...b..t..t.b...'],
  skip:   ['..2..1.3..2...1.', '0..0..2.0..2..0.','k.t.b.t.k.t.b..t'],
  lantern:['0..2..1.3..2..1.', '0.....2.0.....2.','k.....t.b.....t.'],
  snow:   ['....2..3......1.', '0.......2.......','....s.........t.'],
  sandy:  ['..1..2..3..1..2.', '0.....2...0..2..','k..t..b.k..t..b.'],
  house:  ['..2...1...3...2.', '0.......2.......','......t.......t.'],
  parade: ['..1.2..3..1.2..3', '0...2..00...2.0.','k.t.b.t.k..tb.t.']
}
const drum = {k:[20,1],b:[39,2],t:[51,3],s:[44,4]}
function score(key, title, speed, style, text) {
  const gentle = ['lantern','snow','house'].includes(style)
  const bars = text.trim().split('\n').map((line, bar)=>{
    const [chord,...tune] = line.trim().split(/\s+/)
    assert.equal(tune.length,8,line)
    const harmony = chords[chord].split(' ').map(note)
    const rows = Array.from({length:4},()=>Array(16).fill(null))
    const [lead,pulse,bass,drums] = rows
    for (const [beat,pair] of tune.entries()) {
      pair.split('/').forEach((s,i)=>{
        if(s==='.')return
        const legato = tune[beat+1]==='.' && !pair.includes('/')
        lead[beat*2+i] = [note(s), (gentle?3:1) + Number(legato)]
      })
    }
    const [arp,bottom,kit] = styles[style]
    for(let r=0;r<16;r++){
      if(arp[r]!=='.'){
        const voice = Number(arp[r])
        const pitch = harmony[voice]
        pulse[r]=[pitch, gentle ? 6 : style==='sandy' ? 7 : 5]
      }
      if(bottom[r]!=='.'){
        // A 32-sample wave plays an octave below the tracker pulse pitch.
        bass[r]=[harmony[Number(bottom[r])], gentle?3:bottom[r+3] && bottom[r+3]!=='.'?2:1]
      }
      if(kit[r]!=='.')drums[r]=drum[kit[r]]
    }
    // Turnaround: lift the drums and let the second voice answer the lead.
    if(bar%4===3){
      if(!gentle)drums[15]=drum.t
      if(!lead[14] && !lead[15])pulse[14]=[harmony[1]+12,6]
      if(bar%8===7)bass[12]=[harmony[0]+12,2]
    }
    return rows
  })
  writeSong(key,title,speed,bars)
}

// The title flows straight into the open sea.
score('pearl_skiff','Pearl Skiff',8,'sail',`
C6 E5 . G5 A5 . G5 D5 E5
G6 B4 D5 . . G4 . A4 B4
Am C5 . E5 . A5 G5 . E5
F D5 E5 C5 . . A4/C5 D5 .
Dm F5 . A5 G5 F5 . D5 F5
Em G5 . E5 . . D5 B4 .
F C5 . A4 G4 A4 C5 . E5
G7 D5 . . G4 G5 . D5/F5 E5
C6 E5 . G5 A5 . C6 B5 G5
G6 D5 . B4 G4 . D5 E5 G5
Am A5 E5 . C5 . E5 A5 .
F G5 F5 E5 C5 . . C5 A4
Dm D5 A4 . F5 E5 D5 . C5
G7 B4 . D5 G5 . F5 E5 D5
C6 C5 . . G4 A4 C5 E5 .
G7 D5 . B4 . . G4 D5 .
`)

score('kite_day','Kite Day',7,'skip',`
F A4 C5 . F5 A5 . G5 F5
C7 E5 . G5 E5 . C5 D5/E5 G5
Dm F5 . F5 E5 D5 A4 . C5
Bb D5 F5 . A5 . F5 . C5
Gm Bb4 D5 . G5 . A5 G5 F5
C7 E5 G5 . C6 Bb5 . G5 E5
F F5 . C5 A4 . C5 . A5
C7 G5 . E5 . D5 C5 . G4
Dm A4 . D5 F5 . E5 F5 A5
Am G5 E5 . . A4 C5 E5 .
Bb F5 . D5 . F5 A5 . Bb5
F A5 G5 F5 C5 . A4 G4 A4
Gm Bb4 . D5 . G5 F5 D5 .
Am C5 E5 . A5 . G5 E5 C5
Bb D5 . F5 G5 A5 . F5 .
C7 E5 G5 . E5 D5 . C5 .
`)

score('paper_moon','Paper Moon',9,'lantern',`
Am A4 . . C5 E5 . G5 A5
Em B5 . G5 . E5 . . D5
F C5 . A4 . C5 D5 E5 .
C G4 . . . B4 C5 . G5
Dm F5 . E5 D5 . . A4 D5
Am C5 E5 . G5 A5 . . E5
Bm D5 . B4 . D5 F#5 . A5
E G#5 . . E5 B4 . . .
Am C5 E5 . A5 C6 . B5 A5
G6 G5 . B4 D5 . E5 G5 .
F A5 . . C6 A5 G5 E5 .
Em B4 D5 E5 . . G5 B5 .
Dm A5 F5 . E5 D5 . F5 .
Am E5 . . C5 A4 C5 . E5
F F5 A5 . G5 E5 . D5 C5
E B4 . E5 G#5 . E5 . B4
`)

score('glass_cave','Glass Cave',11,'snow',`
Dm D5 . . A5 . . E5 F5
G B4 . D5 . . . . A4
C E5 . . G5 B5 . . G5
Am A5 . E5 . . C5 . .
Dm D5 F5 . . A5 . . C6
G B5 . . G5 . D5 E5 .
Em G5 . B4 . E5 . D5 .
A7 C#5 . . E5 A4 . . .
`)

score('lemonade','Lemonade',8,'sandy',`
G B4 . D5 . G5 F#5 . D5
D . A4 F#4 A4 . D5 . F#5
Em E5 B4 . D5 E5 . G5 .
C . E5 . C5 A4 G4 . E4
Am A4 C5 . E5 . G5 A5 .
Bm F#5 . D5 B4 . D5 . A4
C G4 . C5 . E5 G5 . A5
D7 F#5 E5 . D5 . . A4 D5
G B4 D5 . G5 . A5 B5 .
D A5 . F#5 D5 . F#5 . A5
Em G5 . E5 F#5 . B4 D5 E5
C . G5 E5 C5 . . E4 G4
Am C5 . E5 . A5 G5 . E5
D D5 . A4 . F#4 A4 . D5
G6 B4 . . G5 E5 D5 . B4
D7 A4 . C5 . D5 . . A4
`)

score('warm_socks','Warm Socks',10,'house',`
F6 A4 . . F5 E5 . C5 .
Am A4 . C5 . E5 . . G5
Bb F5 D5 . C5 D5 . . A4
C7 G4 . . C5 E5 . . .
Dm A4 . D5 F5 . . E5 D5
Gm Bb4 . . G4 A4 Bb4 D5 .
C7 E5 . C5 . G4 . Bb4 .
F6 A4 . . C5 F5 . . .
Bb D5 . . F5 A5 . G5 .
Am E5 C5 . . A4 C5 . E5
Gm D5 . Bb4 . D5 . F5 .
F6 C5 . A4 . . . G4 A4
Bb Bb4 . D5 . F5 A5 . F5
C7 E5 . . G5 C6 . Bb5 .
F A5 G5 F5 . . C5 A4 .
C7 G4 . . Bb4 G4 . E4 .
`)

score('star_parade','Star Parade',7,'parade',`
C E5 G5 A5 . C6 . B5 G5
F A5 . C6 A5 . G5 A5 .
Dm F5 D5 . A4 D5 F5 A5 .
G7 G5 . . D5 B4 . D5/F5 G5
C6 E5 . G5 A5 . C6 E6 .
F D6 C6 A5 . G5 . E5 F5
G7 G5 . B5 D6 . B5 G5 .
C6 C6 . . G5 E5 G5 . .
`)
