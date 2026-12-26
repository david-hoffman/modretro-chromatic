// Clothes drawn in 24 x 24 cells. A, B and C are fabric from three
// 8-pixel columns. The cut of each outfit stays the same across the trio.
// The face is left open to show the original eyes, whiskers and nose.
const outfits = [
  { // Strawberry shortcake. Seeds on the cap and scalloped cream trim.
    top: [
      '..........##..##........',
      '.........#ww##ww#.......',
      '.......###wwww###.......',
      '.....##ppp####ppp##.....',
      '....#pwwppppppppppp#....',
      '...#pwppppwppppwpppp#...',
      '...#pppwpppppwppppwp#...',
      '...#ppppppwppppppppp#...',
      '....#p##pppppppp##p#....',
      '....##ww########ww##....',
      '...#wwwwwwwwwwwwwwww#...'
    ],
    hem: [
      '...#pppp#wwwwww#pppp#...',
      '..#pwwppp######pppwwp#..',
      '.#wwwww#pppwwppp#wwwww#.',
      '.#wwww#pwppppppwp#wwww#.',
      '..###ppppppwwpppppp###..',
      '...#wwpwwpwwwwpwwpww#...',
      '....################....'
    ],
    dyes:['cpv','vpc','spc']
  },
  { // Sea dragon hoodie, buttoned belly and tiny fangs.
    top: [
      '...........##...........',
      '...##.....#ww#.....##...',
      '..#ww#...#wwww#...#ww#..',
      '..#www###pppppp###www#..',
      '...##pppppppppppppp##...',
      '...#ppp#pppppppp#ppp#...',
      '..#ppp##ppwppwpp##ppp#..',
      '..#pppppppppppppppppp#..',
      '..#ppp############ppp#..',
      '..#pp#wwwwwwwwwwww#pp#..',
      '..#p#ww#wwwwwwww#ww#p#..'
    ],
    hem: [
      '..##pppp##wwww##pppp##..',
      '.#pppppp#p####p#pppppp#.',
      '#pwpppp#ppwwwwpp#ppppwp#',
      '#wwppp#ppww##wwpp#pppww#',
      '.#pp##pppwwwwwwppp##pp#.',
      '..##.#pppww##wwppp#.##..',
      '......############......'
    ],
    dyes:['ggg','ccc','ttt']
  },
  { // Midnight witch. The crescent brooch sits on the brim.
    top: [
      '............######......',
      '..........##ppp###......',
      '.........#pppp#.........',
      '........#pppppp#........',
      '.......#pppppppp#.......',
      '......#wwwwwwwwww#......',
      '.....#pppppppppppp###...',
      '..###pppppppppppppwwp#..',
      '.#ppppppppppppppppwppp#.',
      '..####################..',
      '...#wwwwwwwwwwwwwwww#...'
    ],
    hem: [
      '...#pppp########pppp#...',
      '..#pppp#pp#ww#pp#pppp#..',
      '.#ppppp#pp#ww#pp#ppppp#.',
      '.#pwww#p##p##p##p#wwwp#.',
      '#pwww#pppwppppwppp#wwwp#',
      '#p###ppwwppwwppwwpp###p#',
      '.#####..########..#####.'
    ],
    dyes:['vvv','vsv','svs']
  },
  { // Summer festival robe, striped obi and side flowers.
    top: [
      '........................',
      '....###..........###....',
      '...#pwp#........#pwp#...',
      '..#ppppp#......#ppppp#..',
      '.#wpwppp########pppwpw#.',
      '.#ppppwwppppppppwwpppp#.',
      '..#pppppwwwwwwwwppppp#..',
      '...###pp########pp###...',
      '.....###wwwwwwww###.....',
      '....#wwwwwwwwwwwwww#....',
      '...#wwwwwwwwwwwwwwww#...'
    ],
    hem: [
      '...#pppp#wwwwww#pppp#...',
      '..#pppppp#wwww#pppppp#..',
      '.#ppwwpppw#ww#wpppwwpp#.',
      '#ppwwwwpppw##wpppwwwwpp#',
      '#pppwwpp########ppwwppp#',
      '#wwpppp#pppwwppp#ppppww#',
      '.######################.'
    ],
    dyes:['pgp','pvp','psp']
  }
];

function tailored(base, design, friend) {
  const {top,hem,dyes} = outfits[design];
  const rows = [...top,...base.slice(11,17),...hem];
  return rows.map((line,y) => {
    if(line.length!==24) throw new Error('Row '+y+' of outfit '+design+' has width '+line.length);
    // Every hardware object gets one color, including blush on the lower row.
    return line.replace(/p/g,(_,x)=>dyes[friend][x>>3]);
  });
}
module.exports = {outfits,tailored};
