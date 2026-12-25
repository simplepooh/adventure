// All art is code-defined pixel data (art method 2: parts + code animation).
// Each character is drawn once as parts (head, torso, arm, leg, tail) and
// animated by moving the parts by whole pixels.

function mk(rows, pal) {
  const h = rows.length, w = rows[0].length;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  rows.forEach((r, j) => {
    if (r.length !== w) throw new Error('sprite row width: "' + r + '"');
    for (let i = 0; i < w; i++) {
      const ch = r[i];
      if (ch === '.') continue;
      if (!pal[ch]) throw new Error('sprite colour missing: ' + ch);
      x.fillStyle = pal[ch];
      x.fillRect(i, j, 1, 1);
    }
  });
  const f = document.createElement('canvas');
  f.width = w; f.height = h;
  const fx = f.getContext('2d');
  fx.translate(w, 0); fx.scale(-1, 1); fx.drawImage(c, 0, 0);
  return { c, f, w, h };
}

// Colours and outfits follow claude/character-design-final.md:
//   타이: blue headband, star badge, blue sneakers, silver-grey head fur, dark brows
//   곰비: red neckerchief, star badge, yellow backpack, round navy glasses, front teeth
//   루나: purple cape with moon clasp, black head marking, black ear and tail tips
//   골디: teal cap worn backwards, denim overalls
// Heights: 타이 24 px, 루나 24 px, 곰비 23 px (under-10 % rule).
const PAL = {
  tai: { o: '#3a2414', b: '#f08a24', s: '#d06f14', d: '#3a2414', l: '#fff3df', e: '#1c1c28', h: '#ffffff', n: '#e0607a', v: '#c9ced6', B: '#2f6fd6', y: '#ffd84a' },
  gombi: { o: '#2e1d12', b: '#a8693a', s: '#8a5229', l: '#e9c79a', e: '#1c1c28', g: '#1f2a4a', w: '#ffffff', n: '#3a2414', r: '#e03a3a', R: '#b52a2a', y: '#f6c21c', Y: '#d9a514', p: '#f2a0a0' },
  luna: { o: '#3b4a66', b: '#f4f8ff', s: '#c7d6ee', p: '#f2a6b8', e: '#2a2230', k: '#8a5a2a', n: '#2a3350', c: '#8a5fd0', C: '#6f47b3', m: '#f6d34a', K: '#2a2a36' },
  pani: { o: '#3a1c10', b: '#c8552a', s: '#a3421f', l: '#fff3e6', d: '#4a241a', e: '#1c1c28', h: '#ffffff', n: '#2a1410', y: '#d9a514', w: '#bfe9ff', G: '#3fae5a', H: '#2f8a45' },
  goldie: { o: '#4a2f12', b: '#e8b04a', s: '#c98a2e', l: '#fff0d0', e: '#1c1c28', h: '#ffffff', n: '#3a2414', r: '#e0607a', t: '#2fb5a8', T: '#23958a', D: '#4a7fd0', E: '#3a66ad', y: '#ffd84a' },
};

const ARM = ['.oo.', 'obbo', 'obbo', 'obbo', 'obbo', 'obbo', '.oo.'];
const TAIL_FLUFFY = ['..oooo....', '.obbbbo...', 'obbbbbbo..', 'obbbbbbo..', 'osbbbbbbo.', 'osbbbbbbo.', '.osbbbbbbo', '..ossbbbbo', '...oossbo.', '.....ooo..'];

const DEF = {
  tai: {
    head: [
      '....oo......oo....',
      '...obbo....obbo...',
      '..obllboooobllbo..',
      '..obvvvvvvvvvvbo..',
      '.oBBBBBBByBBBBBBo.',
      '.obbbdbbddbbdbbbo.',
      'obbbdddbbbbdddbbbo',
      'obdbbehbbbbbehbdbo',
      'obbbbeebbbbbeebbbo',
      'osdbllllllllllbdso',
      '.oslllllnnlllllso.',
      '..osllllloolllso..',
      '...oooooooooooo...',
    ],
    torso: ['.oooooooo.', 'osbbllbbbo', 'osbllllbbo', 'osbllllbbo', 'ossllllbbo', 'osssllbbbo', '.oooooooo.'],
    arm: ['.oo.', 'obbo', 'obbo', 'oddo', 'obbo', 'obbo', '.oo.'],
    leg: ['obbo..', 'obbo..', 'obbo..', 'oBBBo.', 'oBBBBo', 'oooooo'],
    tail: ['.ooo....', 'obbbo...', 'oddbo...', '.obbo...', '.obddo..', '..obbo..', '...obbo.', '...oddbo', '....ooo.'],
    tailAt: [-11, -15],
  },
  gombi: {
    head: [
      '..ooo........ooo..',
      '.obbbo......obbbo.',
      '.oblbboooooobblbo.',
      '..obbbbbbbbbbbbo..',
      '.obbbbbbbbbbbbbbo.',
      'obbbbbbbbbbbbbbbbo',
      'obbggggbbbbggggbbo',
      'obgwwewggggwewwgbo',
      'obgwwewgbbgwewwgbo',
      'obbggggllllggggbbo',
      '.ospllllnnllllpso.',
      '..osblllwwlllbso..',
      '...oooooooooooo...',
    ],
    torso: ['.oooooooo.', 'orrrrrrrro', 'osbRrrbbbo', 'osblyllbbo', 'ossllllbbo', 'osssllbbbo', '.oooooooo.'],
    arm: ARM,
    leg: ['obbo..', 'obbo..', 'obbbo.', 'obbbbo', 'oooooo'],
    tail: ['.oo.', 'obbo', 'obbo', '.oo.'],
    tailAt: [-8, -9],
    pack: ['.oooo.', 'oyyyyo', 'oyyyyo', 'oyYYyo', 'oyYYyo', 'oyyyyo', 'oyyyyo', '.oooo.'],
    packAt: [-10, -14],
  },
  luna: {
    head: [
      '..KK..........KK..',
      '.oKKo........oKKo.',
      '.obpbo......obpbo.',
      '.obppboKKKKobppbo.',
      '.obbKKKKKKKKKKbbo.',
      'obbbbKKKKKKKKbbbbo',
      'obbKbbbbbbbbbbKbbo',
      'obbbbekbbbbbekbbbo',
      'osbbbeebbbbbeebbso',
      'ossbbbbbbbbbbbbsso',
      '.ossbbbbnnbbbbsso.',
      '..oosbbbbbbbbsoo..',
      '....oooooooooo....',
    ],
    torso: ['.oooooooo.', 'occcmmccco', 'osbbccbbbo', 'osbbbbbbbo', 'ossbbbbbbo', 'osssbbbbbo', '.oooooooo.'],
    arm: ARM,
    leg: ['obbo..', 'obbo..', 'obbo..', 'obbbo.', 'obbbbo', 'oooooo'],
    tail: ['..oooo....', '.oKKKKo...', 'oKKKbbbo..', 'obbbbbbo..', 'osbbbbbbo.', 'osbbbbbbo.', '.osbbbbbbo', '..ossbbbbo', '...oossbo.', '.....ooo..'],
    tailAt: [-14, -16],
    pack: ['..oooooo', '.occcccc', '.occcccc', 'occccccc', 'oCcccccc', 'oCcccccc', 'oCCccccc', 'oCCCcccc', '.ooCCccc', '...ooooo'],
    packAt: [-9, -13],
  },
  pani: {
    head: [
      '..ooo........ooo..',
      '.olllo......olllo.',
      '.oldlboooooobldlo.',
      '..obyyyyyyyyyybo..',
      '.obywwybbbbywwybo.',
      'obbbyyybbbbyyybbbo',
      'obbbbbbbbbbbbbbbbo',
      'oblllehbbbbehlllbo',
      'obllleebbbbeelllbo',
      'osbllllllllllllbso',
      '.oslllllnnlllllso.',
      '..osdlllllllldso..',
      '...oooooooooooo...',
    ],
    torso: ['.oooooooo.', 'oGGddddGGo', 'oGGdyddGGo', 'oGGddddGGo', 'oGGddddGGo', 'oHGddddGGo', '.oooooooo.'],
    arm: ['.oo.', 'oddo', 'oddo', 'oddo', 'oddo', 'oddo', '.oo.'],
    leg: ['oddo..', 'odddo.', 'oddddo', 'oooooo'],
    tail: ['..oooo....', '.obbbbo...', 'ollllllo..', 'obbbbbbo..', 'ollllllbo.', 'obbbbbbbo.', '.ollllllbo', '..obbbbbbo', '...oollbo.', '.....ooo..'],
    tailAt: [-13, -16],
  },
  goldie: {
    head: [
      '....oooooooooo....',
      '..oottttttttttoo..',
      '.osTtttttyttttTso.',
      'ossbbbbbbbbbbbbsso',
      'ossbbbbbbbbbbbbsso',
      'ossbbehbbbbehbbsso',
      'ossbbeebbbbeebbsso',
      'ossbllllllllllbsso',
      'ossllllnnnnllllsso',
      '.oolllllrrllllloo.',
      '...ollllrrllllo...',
      '....oooooooooo....',
    ],
    torso: ['.oooooooo.', 'obDbbbbDbo', 'obDDDDDDbo', 'oEDDyDDDDo', 'oEDDDDDDDo', 'oEEDDDDDDo', '.oooooooo.'],
    arm: ARM,
    leg: ['oDDo..', 'oDDo..', 'oDDo..', 'obbbo.', 'obbbbo', 'oooooo'],
    tail: TAIL_FLUFFY,
    tailAt: [-13, -16],
  },
};

const ITEM_PAL = {
  o: '#2a2f3a', g: '#9aa3b2', w: '#ffffff', e: '#1c1c28', h: '#6b7385', k: '#3a4050', r: '#ff5a5a',
  y: '#ffd84a', Y: '#f0a020', n: '#2c3a2c', d: '#5a3a1c', t: '#d9a066', a: '#e2a85a', R: '#e0445a', x: '#4a4f5c',
  f: '#9aa3b2', F: '#f6d34a', G: '#4fc24a', O: '#ffb02e', u: '#2f6fd6', q: '#1c3a1c', L: '#3fa64a', c: '#8fe6ff', C: '#4fa6c9', p: '#ff9ab8',
};
const ITEMS = {
  robotA: ['.......rr.......', '.......oo.......', '...oooooooooo...', '..oggggggggggo..', '.oggwwwggwwwggo.', '.oggwewggwewggo.', '.oggggggggggggo.', '.oghhhhhhhhhhgo.', '.oggggggggggggo.', '..oooooooooooo..', '..okko....okko..', '...oo......oo...'],
  robotB: ['.......rr.......', '.......oo.......', '...oooooooooo...', '..oggggggggggo..', '.oggwwwggwwwggo.', '.oggewwggewwggo.', '.oggggggggggggo.', '.oghhhhhhhhhhgo.', '.oggggggggggggo.', '..oooooooooooo..', '..okoo....okoo..', '...oo......oo...'],
  robotOff: ['.......hh.......', '.......oo.......', '...oooooooooo...', '..oggggggggggo..', '.oggggggggggggo.', '.oggeeeggeeeggo.', '.oggggggggggggo.', '.oghhhhhhhhhhgo.', '.oggggggggggggo.', '..oooooooooooo..', '..okko....okko..', '...oo......oo...'],
  star: ['....y....', '....y....', '...yyy...', 'yyyywyyyy', '.yywwwyy.', '..yywyy..', '..yyyyy..', '.yyY.Yyy.', '.Y.....Y.'],
  snack: ['....oo....', '...owwo...', '...owwo...', '..owwwwo..', '..owwwwo..', '.ownnnnwo.', '.ownnnnwo.', 'owwnnnnwwo', 'oooooooooo'],
  heart: ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'],
  heartOff: ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'],
  sign: ['.dddddddddd.', 'dttttttttttd', 'dttttddttttd', 'dttttddttttd', 'dttttttttttd', 'dttttddttttd', 'dttttttttttd', '.dddddddddd.', '.....dd.....', '.....dd.....', '.....dd.....', '.....dd.....', '.....dd.....', '.....dd.....'],
  flagOff: ['.h........', '.hffffff..', '.hfffffff.', '.hffffffff', '.hfffffff.', '.hffffff..', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', 'hhh.......'],
  flagOn: ['.h........', '.hFFFFFF..', '.hFFFFFFF.', '.hFFFFFFFF', '.hFFFFFFF.', '.hFFFFFF..', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', '.h........', 'hhh.......'],
  dol: ['..ddd.......', '.daead......', '.daaaaddddd.', '..daaaaaaadd', '..dadaadad..'],
  parrot: ['...qqq....', '..qGGGq...', '.qGweGOO..', '.qGGGGOq..', '.qGRRGGq..', '.qGRRRGq..', '..qGRRGq..', '...qGGq...', '...quuq...', '....qq....'],
  droneA: ['..hhhhhhhhhhhh..', '.......oo.......', '....oooooooo....', '...oggggggggo...', '..oggwwggwwggo..', '..oggweggweggo..', '..oggggggggggo..', '...ohhhhhhhho...', '....oooooooo....', '.......rr.......'],
  droneB: ['.....hhhhhh.....', '.......oo.......', '....oooooooo....', '...oggggggggo...', '..oggwwggwwggo..', '..oggewggewggo..', '..oggggggggggo..', '...ohhhhhhhho...', '....oooooooo....', '.......rr.......'],
  droneOff: ['................', '.......oo.......', '....oooooooo....', '...oggggggggo...', '..oggggggggggo..', '..oggeeggeeggo..', '..oggggggggggo..', '...ohhhhhhhho...', '....oooooooo....', '.......hh.......'],
  bolt: ['.oooo.', 'oggggo', 'oghhgo', 'oghhgo', 'oggggo', '.oooo.'],
  plateUp: ['..oooooooooooo..', '.oRRRRRRRRRRRRo.', 'oggggggggggggggo', 'oooooooooooooooo'],
  plateDown: ['................', '................', 'oGGGGGGGGGGGGGGo', 'oooooooooooooooo'],
  buttonUp: ['....oooooooo....', '...oRRRRRRRRo...', '..oRRwRRRRRRRo..', '..oRRRRRRRRRRo..', '.oggggggggggggo.', 'oooooooooooooooo'],
  buttonDown: ['................', '................', '....oooooooo....', '..ooGGGGGGGGoo..', '.oggggggggggggo.', 'oooooooooooooooo'],
  tuft: ['L...L..', 'LL.LL.L', '.LLLLLL'],
  flower: ['.w.w.', 'wYYYw', '.w.w.', '..L..', '.LL..', '..L..'],
  flowerP: ['.p.p.', 'pYYYp', '.p.p.', '..L..', '..LL.', '..L..'],
  crystal: ['..c..', '.cCc.', '.cCc.', 'ccCcc', 'ccCcc'],
  ball: ['.oooo.', 'oRRRRo', 'oRwRRo', 'oRRRRo', 'oRRRRo', '.oooo.'],
};

export const SPR = { chars: {}, items: {}, tiles: {} };

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function tile(draw) {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 16;
  draw(c.getContext('2d'));
  return c;
}
function px(x, col, i, j, w = 1, h = 1) { x.fillStyle = col; x.fillRect(i, j, w, h); }

function dirt(x, r) {
  px(x, '#7a4a2a', 0, 0, 16, 16);
  for (let i = 0; i < 10; i++) px(x, '#643a20', (r() * 15) | 0, (r() * 15) | 0, 2, 1);
  for (let i = 0; i < 6; i++) px(x, '#8c5a34', (r() * 16) | 0, (r() * 16) | 0);
}
function brick(x, base, hi, mortar) {
  px(x, base, 0, 0, 16, 16);
  px(x, hi, 0, 0, 16, 1); px(x, hi, 0, 8, 16, 1);
  px(x, mortar, 0, 7, 16, 1); px(x, mortar, 0, 15, 16, 1);
  px(x, mortar, 7, 0, 1, 7); px(x, mortar, 15, 0, 1, 7);
  px(x, mortar, 3, 8, 1, 7); px(x, mortar, 11, 8, 1, 7);
}

function buildTiles() {
  const r = rng(99);
  SPR.tiles.dirt = [0, 1, 2].map(() => tile((x) => dirt(x, r)));
  SPR.tiles.grass = [0, 1].map(() => tile((x) => {
    dirt(x, r);
    px(x, '#4fb348', 0, 0, 16, 3);
    px(x, '#8fe36a', 0, 0, 16, 1);
    for (let i = 0; i < 16; i++) px(x, '#2f8a3a', i, 3 + (r() > 0.55 ? 1 : 0));
  }));
  // theme ground sets: { top: [..], body: [..] }
  SPR.tiles.rockBody = [0, 1, 2].map(() => tile((x) => {
    px(x, '#4b4160', 0, 0, 16, 16);
    for (let i = 0; i < 9; i++) px(x, '#3c3350', (r() * 15) | 0, (r() * 15) | 0, 2, 1);
    for (let i = 0; i < 5; i++) px(x, '#5c5176', (r() * 16) | 0, (r() * 16) | 0);
  }));
  SPR.tiles.rockTop = [0, 1].map(() => tile((x) => {
    px(x, '#4b4160', 0, 0, 16, 16);
    for (let i = 0; i < 7; i++) px(x, '#3c3350', (r() * 15) | 0, 4 + ((r() * 11) | 0), 2, 1);
    px(x, '#7a6b9c', 0, 0, 16, 2);
    px(x, '#a595c9', 0, 0, 16, 1);
    for (let i = 0; i < 16; i++) if (r() > 0.6) px(x, '#7a6b9c', i, 2);
  }));
  SPR.tiles.rockBack = tile((x) => {
    px(x, '#2c2440', 0, 0, 16, 16);
    for (let i = 0; i < 8; i++) px(x, '#241d36', (r() * 15) | 0, (r() * 15) | 0, 2, 1);
    for (let i = 0; i < 3; i++) px(x, '#372e4f', (r() * 16) | 0, (r() * 16) | 0);
  });
  SPR.tiles.metal = tile((x) => {
    px(x, '#55627a', 0, 0, 16, 16);
    px(x, '#74829c', 0, 0, 16, 1); px(x, '#74829c', 0, 0, 1, 16);
    px(x, '#3d475a', 0, 15, 16, 1); px(x, '#3d475a', 15, 0, 1, 16);
    [[3, 3], [12, 3], [3, 12], [12, 12]].forEach(([i, j]) => { px(x, '#8fa0bd', i, j); px(x, '#3d475a', i + 1, j + 1); });
  });
  SPR.tiles.crate = tile((x) => {
    px(x, '#c98a4a', 0, 0, 16, 16);
    px(x, '#6b3f1f', 0, 0, 16, 1); px(x, '#6b3f1f', 0, 15, 16, 1); px(x, '#6b3f1f', 0, 0, 1, 16); px(x, '#6b3f1f', 15, 0, 1, 16);
    px(x, '#e0a868', 1, 1, 14, 1); px(x, '#a8703a', 1, 14, 14, 1);
    for (let i = 2; i < 14; i++) { px(x, '#8a5a2c', i, i); px(x, '#8a5a2c', 15 - i, i); }
    px(x, '#8a5a2c', 1, 5, 14, 1); px(x, '#8a5a2c', 1, 10, 14, 1);
  });
  SPR.tiles.cave = tile((x) => {
    px(x, '#4a2c1a', 0, 0, 16, 16);
    for (let i = 0; i < 8; i++) px(x, '#3d2415', (r() * 15) | 0, (r() * 15) | 0, 2, 1);
    for (let i = 0; i < 3; i++) px(x, '#573420', (r() * 16) | 0, (r() * 16) | 0);
  });
  SPR.tiles.brick = tile((x) => brick(x, '#8d99ae', '#a9b4c6', '#5c677d'));
  // cracked wall: opened by 타이's dash (orange chevron)
  SPR.tiles.crackWall = tile((x) => {
    brick(x, '#b9a79a', '#d2c3b8', '#7d6a5e');
    const c = '#3a2414';
    [[8, 0], [7, 1], [7, 2], [8, 3], [9, 4], [9, 5], [8, 6], [7, 7], [6, 8], [6, 9], [7, 10], [8, 11], [9, 12], [9, 13], [8, 14], [8, 15], [10, 5], [11, 6], [5, 9], [4, 10]].forEach(([i, j]) => px(x, c, i, j));
    const o = '#f08a24';
    [[2, 5], [3, 6], [4, 7], [3, 8], [2, 9], [12, 5], [13, 6], [14, 7], [13, 8], [12, 9]].forEach(([i, j]) => px(x, o, i, j));
  });
  // cracked floor: opened by 곰비's ground pound (brown chevron)
  SPR.tiles.crackFloor = tile((x) => {
    px(x, '#b08968', 0, 0, 16, 16);
    px(x, '#d0aa84', 0, 0, 16, 2);
    px(x, '#8a6a4c', 0, 14, 16, 2);
    const c = '#3a2414';
    [[0, 6], [1, 6], [2, 7], [3, 8], [4, 8], [5, 7], [6, 6], [7, 6], [8, 7], [9, 8], [10, 8], [11, 7], [12, 6], [13, 6], [14, 7], [15, 8], [6, 5], [6, 4], [10, 9], [10, 10]].forEach(([i, j]) => px(x, c, i, j));
    const b = '#6b3f1f';
    [[5, 10], [6, 11], [7, 12], [8, 12], [9, 11], [10, 10]].forEach(([i, j]) => px(x, b, i, j + 1));
  });
  SPR.tiles.spike = tile((x) => {
    for (let k = 0; k < 4; k++) {
      for (let j = 6; j < 16; j++) {
        const w = j < 9 ? 1 : j < 12 ? 2 : 4;
        px(x, '#cfd6e3', k * 4 + (w === 4 ? 0 : 1), j, w, 1);
      }
      px(x, '#ffffff', k * 4 + 1, 6, 1, 3);
      px(x, '#7a869c', k * 4 + 3, 12, 1, 4);
    }
  });
  // ---- World 2: snow and ice ----
  const snowBody = (x) => {
    px(x, '#5b6f8f', 0, 0, 16, 16);
    for (let i = 0; i < 9; i++) px(x, '#4b5d7c', (r() * 15) | 0, (r() * 15) | 0, 2, 1);
    for (let i = 0; i < 5; i++) px(x, '#7387a8', (r() * 16) | 0, (r() * 16) | 0);
  };
  SPR.tiles.snowBody = [0, 1, 2].map(() => tile(snowBody));
  SPR.tiles.snowTop = [0, 1].map(() => tile((x) => {
    snowBody(x);
    px(x, '#ffffff', 0, 0, 16, 4);
    px(x, '#dfefff', 0, 4, 16, 1);
    for (let i = 0; i < 16; i++) { const d = r() > 0.5 ? 1 : 0; px(x, '#ffffff', i, 4, 1, d); px(x, '#c4dcf5', i, 4 + d); }
    px(x, '#eef7ff', 2, 1, 3, 1); px(x, '#eef7ff', 10, 2, 2, 1);
  }));
  SPR.tiles.ice = [0, 1].map((k) => tile((x) => {
    px(x, '#8fd4f7', 0, 0, 16, 16);
    px(x, '#c9efff', 0, 0, 16, 2); px(x, '#ffffff', 0, 0, 16, 1);
    px(x, '#6fbde8', 0, 13, 16, 3);
    // glints
    px(x, '#e9faff', 2 + k * 5, 4, 1, 1); px(x, '#e9faff', 3 + k * 5, 5, 1, 1); px(x, '#e9faff', 4 + k * 5, 6, 1, 1);
    px(x, '#b5e6fb', 10 - k * 4, 8, 3, 1); px(x, '#b5e6fb', 11 - k * 4, 9, 2, 1);
  }));
  SPR.tiles.frostBrick = tile((x) => brick(x, '#a9cfe8', '#d6eefc', '#6f9fc0'));
  const iceRock = (x) => {
    px(x, '#3f5f86', 0, 0, 16, 16);
    for (let i = 0; i < 9; i++) px(x, '#334f72', (r() * 15) | 0, (r() * 15) | 0, 2, 1);
    for (let i = 0; i < 5; i++) px(x, '#5278a6', (r() * 16) | 0, (r() * 16) | 0);
  };
  SPR.tiles.iceRockBody = [0, 1, 2].map(() => tile(iceRock));
  SPR.tiles.iceRockTop = [0, 1].map(() => tile((x) => {
    iceRock(x);
    px(x, '#bfe9ff', 0, 0, 16, 2); px(x, '#ffffff', 0, 0, 16, 1);
    for (let i = 0; i < 16; i++) if (r() > 0.55) px(x, '#8fd4f7', i, 2);
  }));
  SPR.tiles.iceBack = tile((x) => {
    px(x, '#22344f', 0, 0, 16, 16);
    for (let i = 0; i < 8; i++) px(x, '#1b2a41', (r() * 15) | 0, (r() * 15) | 0, 2, 1);
    for (let i = 0; i < 3; i++) px(x, '#2e456a', (r() * 16) | 0, (r() * 16) | 0);
  });
  // ---- World 3: the star factory ----
  SPR.tiles.factBody = [0, 1, 2].map((k) => tile((x) => {
    px(x, '#3b4358', 0, 0, 16, 16);
    px(x, '#30374a', 0, 15, 16, 1); px(x, '#30374a', 15, 0, 1, 16);
    px(x, '#4a5470', 0, 0, 16, 1); px(x, '#4a5470', 0, 0, 1, 16);
    if (k === 1) { px(x, '#2a3040', 4, 6, 8, 1); px(x, '#2a3040', 4, 9, 8, 1); }
    if (k === 2) { px(x, '#566182', 3, 3); px(x, '#566182', 12, 12); }
  }));
  SPR.tiles.factTop = [0, 1].map((k) => tile((x) => {
    px(x, '#4a5470', 0, 0, 16, 16);
    px(x, '#8793b3', 0, 0, 16, 1); px(x, '#6a7697', 0, 1, 16, 2);
    px(x, '#30374a', 0, 15, 16, 1);
    for (let i = 0; i < 4; i++) px(x, i % 2 === k ? '#f6c21c' : '#2a2f3a', i * 4, 3, 4, 2); // hazard stripe
    px(x, '#566182', 3, 9); px(x, '#566182', 12, 9);
  }));
  SPR.tiles.factBack = tile((x) => {
    px(x, '#232a3b', 0, 0, 16, 16);
    px(x, '#1b2130', 0, 0, 16, 1); px(x, '#1b2130', 0, 0, 1, 16);
    px(x, '#2c3549', 3, 3, 10, 1); px(x, '#2c3549', 3, 12, 10, 1);
  });
  // conveyor belt, 4 frames, moving right (the left belt is the mirror image)
  const beltTile = (k, dir) => tile((x) => {
    px(x, '#2a2f3a', 0, 0, 16, 16);
    px(x, '#55627a', 0, 1, 16, 7);
    px(x, '#8793b3', 0, 0, 16, 1);
    // big chevrons that show the direction
    for (let i = -8; i < 24; i += 8) {
      const a = i + (dir > 0 ? k * 2 : 6 - k * 2);
      for (let j = 0; j < 5; j++) { const off = dir > 0 ? 2 - Math.abs(j - 2) : Math.abs(j - 2); px(x, '#ffd84a', a + off, 2 + j, 2, 1); }
    }
    px(x, '#3b4358', 0, 8, 16, 8);
    for (let i = 0; i < 2; i++) { const cx = 2 + i * 8; px(x, '#1b2130', cx, 10, 4, 4); px(x, '#8793b3', cx + 1 + (k % 2), 11 + ((k >> 1) % 2), 1, 1); }
  });
  SPR.tiles.belt = [0, 1, 2, 3].map((k) => beltTile(k, 1));
  SPR.tiles.beltL = [0, 1, 2, 3].map((k) => beltTile(k, -1));
  SPR.tiles.spikeDown = tile((x) => {
    for (let k = 0; k < 4; k++) {
      for (let j = 0; j < 10; j++) {
        const w = j > 6 ? 1 : j > 3 ? 2 : 4;
        px(x, '#cfd6e3', k * 4 + (w === 4 ? 0 : 1), j, w, 1);
      }
      px(x, '#ffffff', k * 4 + 1, 7, 1, 3);
      px(x, '#7a869c', k * 4 + 3, 0, 1, 4);
    }
  });
  // "루나 can climb here" marker
  SPR.tiles.markUp = tile((x) => {
    const c = '#b79cf0';
    [[7, 3], [8, 3], [6, 4], [9, 4], [5, 5], [10, 5], [7, 9], [8, 9], [6, 10], [9, 10], [5, 11], [10, 11]].forEach(([i, j]) => px(x, c, i, j));
  });
}

// ---------- outfits (rewards) ----------
// dx, dy = where the picture sits, measured from the top left corner of the head (facing right)
const OPAL = { o: '#2a2030', r: '#e0445a', R: '#b02c44', w: '#ffffff', W: '#d9dfea', t: '#e8c66a', T: '#c79a3c', b: '#3f7fe0', B: '#2a5bb0', y: '#ffd84a', Y: '#e0a020', p: '#ff9ab8', c: '#8fe6ff', g: '#8a6a4c', G: '#6a4d34', l: '#a88460', m: '#a678ec', k: '#3a4050', n: '#4fc24a',
  a: 'rgba(160,225,255,0.26)', A: 'rgba(255,255,255,0.75)', s: '#9fb0d0' };
const DOLPAL = { o: '#4a2f12', a: '#e0ad66', l: '#fff0d0', e: '#1c1c28', y: '#ffd84a', g: '#7d8f3a', s: '#b97f3f' };
const OUTFIT_ART = {
  scarf: { dx: 1, dy: 11, rows: ['.oooooooooooooo.', 'orrwwrrrrrrwwrro', 'oRrwwrrrrrrwwrRo', '.ooooorroorrooo.', '.....orRoorRo...', '.....owwoowwo...', '.....oooooooo...'] },
  straw: { dx: -3, dy: -3, rows: ['.......oooooooooo.......', '......ottttttttttTo.....', '......otttttttttTTo.....', '......orrrrrrrrrrRo.....', '.oooooorrrrrrrrrrRooooo.', 'ottttttttttttttttttttTTo', '.oooooooooooooooooooooo.'] },
  party: { dx: 4, dy: -9, rows: ['....yy....', '...yyyy...', '....oo....', '...obbo...', '...oywo...', '..obbbbo..', '..owwbbo..', '..obbwwo..', '.obbbbbbo.', '.oyybbyyo.', 'obbbyybbbo', 'oooooooooo'] },
  beanie: { dx: 1, dy: -5, rows: ['......owwo......', '.....owwwwo.....', '......owwo......', '....oooooooo....', '...ommmmmmmmo...', '..ommwmmmmwmmo..', '..owwwmmmmwwwo..', '.owWwWwWwWwWwWo.', '.owWwWwWwWwWwWo.', '..oooooooooooo..'] },
  detective: { dx: -1, dy: -4, rows: ['.......oooooo.......', '.....oogllgggoo.....', '....ogglgggglggo....', '...oglggGglggggGo...', '...ogggglgggglgGo...', '..oGGGGGGGGGGGGGGo..', '.oggglgggggglggggGo.', 'oGGGGGoooooooooGGGGo', '.oooooo.......ooooo.'] },
  chef: { dx: 2, dy: -7, rows: ['...ooo..ooo...', '.oowwwoowwwoo.', 'owwwwwwwwwwwWo', 'owwwwwwwwwwwWo', 'owwwwwwwwwwWWo', '.owwwwwwwwwWo.', '..owwwwwwwWo..', '..owWwWwWwWo..', '..owwwwwwwWo..', '..oooooooooo..'] },
  crown: { dx: 2, dy: -4, rows: ['.o....oo....o.', 'oyo..oyyo..oyo', 'oyyooyyyyooyyo', 'oyyyyyrryyyyyo', 'oyyyyyrryyyyYo', 'oycyyyyyyyycYo', 'oYYYYYYYYYYYYo', '.oooooooooooo.'] },
  helmet: { dx: -3, dy: -4, rows: ['........ssssssss........', '.....sssaaaaaaaasss.....', '....saaaaaaaaaaaaaas....', '...saaAAaaaaaaaaaaaas...', '..saaAAaaaaaaaaaaaaaas..', '..saAAaaaaaaaaaaaaaaas..', '.saaAaaaaaaaaaaaaaaaaas.', '.saaAaaaaaaaaaaaaaaaaas.', '.saaaaaaaaaaaaaaaaaaaas.', '.saaaaaaaaaaaaaaaaaaaas.', '.saaaaaaaaaaaaaaaaaaaas.', '.saaaaaaaaaaaaaaaaaaaas.', '..saaaaaaaaaaaaaaaaaas..', '..saaaaaaaaaaaaaaaaaas..', '...saaaaaaaaaaaaaaaas...', '....saaaaaaaaaaaaaas....', '...okkkkkkkkkkkkkkkko...', '...owwwwwwryywwwwwwwo...', '....oooooooooooooooo....'] },
  dol: { dx: -1, dy: -7, pal: DOLPAL, rows: ['...............o.o..', '..oo.........ooaoao.', '.oaao.......oaaaeyao', 'oaao.ao.oooogaaaeeao', 'oa...ooaaaaggaaaallo', 'oaoooaaasasagaaoooo.', '.oaaaaaaoaaaooooao..', '..oooooao..oao..oo..', '......oo....oo......'] },
};
// what each friend wears now; set by main.js from the save data
export const WEAR = { gombi: null, tai: null, luna: null };

export function initSprites() {
  SPR.outfits = {};
  for (const k in OUTFIT_ART) { const d = OUTFIT_ART[k]; SPR.outfits[k] = { ...mk(d.rows, d.pal || OPAL), dx: d.dx, dy: d.dy }; }
  for (const id in DEF) {
    const d = DEF[id], pal = PAL[id];
    const o = { tailAt: d.tailAt, packAt: d.packAt };
    for (const part of ['head', 'torso', 'arm', 'leg', 'tail', 'pack']) if (d[part]) o[part] = mk(d[part], pal);
    // blink frame: the upper eye row is painted over with the colour next to it
    const rows = d.head.slice();
    const i = rows.findIndex((r) => /[ehk]/.test(r));
    if (i >= 0) rows[i] = rows[i].replace(/[ehk]+/g, (m, at, str) => { const f = /w/.test(str) ? 'w' : (str[at - 1] === 'l' ? 'l' : 'b'); return f.repeat(m.length); });
    o.headB = mk(rows, pal);
    SPR.chars[id] = o;
  }
  for (const k in ITEMS) SPR.items[k] = mk(ITEMS[k], ITEM_PAL);
  SPR.items.parrot = mk(ITEMS.parrot, { ...ITEM_PAL, R: '#e03a3a' });
  // hopping robot: the same body in green, drawn on spring legs by render.js
  const hopPal = { ...ITEM_PAL, g: '#8fd66a', h: '#4f9a3f', r: '#ffe37a' };
  SPR.items.hopA = mk(ITEMS.robotA.slice(0, 10), hopPal);
  SPR.items.hopB = mk(ITEMS.robotB.slice(0, 10), hopPal);
  SPR.items.hopOff = mk(ITEMS.robotOff.slice(0, 10), hopPal);
  buildTiles();
}

const ZERO = [0, 0];
// pose: per-part [dx, dy] offsets in pixels (facing right)
export function poseOf(s) {
  const o = { head: [0, 0], torso: [0, 0], armF: [0, 0], armB: [0, 0], legF: [0, 0], legB: [0, 0], tail: [0, 0] };
  if (s.dash) {
    o.head = [2, 0]; o.torso = [1, 0]; o.armF = [-3, 1]; o.armB = [-2, 1]; o.legF = [-2, 0]; o.legB = [-3, 0]; o.tail = [-2, 1];
  } else if (s.pound === 2) {
    o.armF = [1, -5]; o.armB = [-1, -5]; o.legF = [0, -1]; o.legB = [0, -1]; o.head = [0, -1];
  } else if (!s.onGround) {
    if (s.gliding) {
      o.armF = [3, -3]; o.armB = [-3, -3]; o.tail = [0, -4]; o.legF = [-1, 0]; o.legB = [-2, 0];
    } else if (s.vy < 0) {
      o.armF = [2, -3]; o.armB = [-2, -3]; o.legF = [1, -1]; o.legB = [-1, 0];
    } else {
      o.armF = [3, -4]; o.armB = [-3, -4]; o.legF = [2, 0]; o.legB = [-2, 0]; o.tail = [0, -2];
    }
  } else if (Math.abs(s.vx) > 0.3) {
    const ph = Math.floor(s.runDist / 6) % 4;
    if (ph === 0) { o.legF = [2, -1]; o.legB = [-2, 0]; o.armF = [-1, 0]; o.armB = [1, 0]; }
    else if (ph === 2) { o.legF = [-2, 0]; o.legB = [2, -1]; o.armF = [1, 0]; o.armB = [-1, 0]; }
    else { o.head = [0, -1]; o.torso = [0, -1]; o.armF = [0, -1]; o.armB = [0, -1]; o.tail = [0, -1]; }
  } else {
    if (Math.floor(s.frame / 32) % 2) { o.head = [0, 1]; o.armF = [0, 1]; o.armB = [0, 1]; }
    if (Math.floor(s.frame / 22) % 2) o.tail = [-1, 0];
  }
  if (s.frame !== undefined && Math.floor(s.frame / 5) % 44 === 0) o.blink = true;
  if (s.landT > 0) { o.head[1] += 2; o.torso[1] += 1; o.armF[0] += 1; o.armB[0] -= 1; o.armF[1] += 1; o.armB[1] += 1; }
  return o;
}

function put(ctx, part, fx, fy, face, lx, ly) {
  const x = face > 0 ? fx + lx : fx - lx - part.w;
  ctx.drawImage(face > 0 ? part.c : part.f, Math.round(x), Math.round(fy + ly));
}

// fx, fy = feet centre in buffer pixels. A shorter leg makes a shorter character.
export function drawChar(ctx, id, fx, fy, face, pose) {
  const ch = SPR.chars[id], p = pose || {};
  const g = (k) => p[k] || ZERO;
  const up = 6 - ch.leg.h; // 0 for a 6-px leg, 1 for a 5-px leg
  const body = -ch.leg.h - 6;
  put(ctx, ch.tail, fx, fy, face, ch.tailAt[0] + g('tail')[0], ch.tailAt[1] + up + g('tail')[1]);
  if (ch.pack) put(ctx, ch.pack, fx, fy, face, ch.packAt[0] + g('torso')[0] + (id === 'luna' ? g('tail')[0] : 0), ch.packAt[1] + up + g('torso')[1]);
  put(ctx, ch.arm, fx, fy, face, -7 + g('armB')[0], body + g('armB')[1]);
  put(ctx, ch.leg, fx, fy, face, -5 + g('legB')[0], -ch.leg.h + g('legB')[1]);
  put(ctx, ch.leg, fx, fy, face, -1 + g('legF')[0], -ch.leg.h + g('legF')[1]);
  put(ctx, ch.torso, fx, fy, face, -5 + g('torso')[0], body + g('torso')[1]);
  put(ctx, p.blink ? ch.headB : ch.head, fx, fy, face, -9 + g('head')[0], body + 1 - ch.head.h + g('head')[1]);
  const wear = SPR.outfits[WEAR[id]];
  if (wear) put(ctx, wear, fx, fy, face, -9 + g('head')[0] + wear.dx, body + 1 - ch.head.h + g('head')[1] + wear.dy);
  put(ctx, ch.arm, fx, fy, face, 2 + g('armF')[0], body + g('armF')[1]);
}
