// Extra art for this game: robots in map colours, items, gadgets, icons, ground and props. All drawn in code.
import { SPR, initSprites } from './sprites.js?v=0627bf66';
export const ART = { en: [], items: {}, icon: {}, ground: [], props: [], dig: {} };
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const P = { o: '#1f2433', w: '#ffffff', y: '#ffd84a', Y: '#f0a020', r: '#ff5a5a', R: '#d0344e', g: '#9aa3b2', h: '#6b7385', k: '#3a4050', G: '#4fc24a', L: '#2f8a3a', b: '#4a8fe8', B: '#2f5fb8', c: '#8fe6ff', C: '#4fa6c9', p: '#a678ec', q: '#6f47b3', n: '#2c3a2c', t: '#d9a066', d: '#6b3f1f', e: '#1c1c28', s: '#ffe9b0', m: '#ff9ab8' };
function mk(rows, pal = P) { const c = cv(rows[0].length, rows.length), x = c.getContext('2d'); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { x.fillStyle = pal[r[i]] || '#f0f'; x.fillRect(i, j, 1, 1); } }); return c; }
function flip(c) { const f = cv(c.width, c.height), x = f.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return f; }
function white(c) { const f = cv(c.width, c.height), x = f.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, f.width, f.height); return f; }
const set = (c) => ({ c, f: flip(c), w: white(c) });

const ROBOT = (a) => ['.......rr.......', '.......oo.......', '...oooooooooo...', '..oggggggggggo..', '.oggwwwggwwwggo.', a ? '.oggwewggwewggo.' : '.oggewwggewwggo.', '.oggggggggggggo.', '.oghhhhhhhhhhgo.', '.oggggggggggggo.', '..oooooooooooo..', a ? '..okko....okko..' : '..okoo....okoo..', '...oo......oo...'];
const MINI = (a) => ['....rr....', '..oooooo..', '.oggggggo.', a ? 'ogwegwegoo' : 'ogewgewgoo', 'oggggggggo', '.ohhhhhho.', a ? '.oko..oko.' : '..oko.oko.'];
const DRONE = (a) => [a ? '..hhhhhhhhhhhh..' : '.....hhhhhh.....', '.......oo.......', '....oooooooo....', '...oggggggggo...', '..oggwwggwwggo..', '..oggweggweggo..', '..oggggggggggo..', '...ohhhhhhhho...', '....oooooooo....', '.......rr.......'];
const SHOOT = (a) => ['......oooo......', '.....ohrrho.....', '.....oorroo.....', '...oooooooooo...', '..oggggggggggo..', '.oggwwwggwwwggo.', a ? '.oggwewggwewggo.' : '.oggewwggewwggo.', '.oggggggggggggo.', '.ohhhhhhhhhhhho.', '..oooooooooooo..', a ? '..okko....okko..' : '..okoo....okoo..', '...oo......oo...'];
const SPLIT = (a) => ['....rr....rr....', '....oo....oo....', '..ooooooooooooo.', '.ogggggoggggggo.', '.ogwwggogwwgggo.', a ? '.ogweggogwegggo.' : '.ogewggogewgggo.', '.ogggggoggggggo.', '.oyyyyyoyyyyyyo.', '.ohhhhhohhhhhho.', '..ooooooooooooo.', a ? '..okko....okko..' : '..okoo....okoo..', '...oo......oo...'];
const BOMBER = (a) => ['.........' + (a ? 'yy' : 'rr') + '.....', '........ow......', '.......oo.......', '....oooooooo....', '...okkkkkkkko...', '..okwkkkkkkkko..', '..okkwwkkwwkko..', '..okkwrkkwrkko..', '..okkkkkkkkkko..', '..orrrrrrrrrro..', '...okkkkkkkko...', '....oooooooo....', a ? '...oo.....oo....' : '....oo...oo.....'];
function big(pal, a, crown) { // heavy and elite robots
  const c = cv(30, 28), x = c.getContext('2d'), r = (k, i, j, w, h) => { x.fillStyle = pal[k] || k; x.fillRect(i, j, w, h); };
  r('o', 3, 6, 24, 18); r('o', 1, 9, 28, 12); r('g', 4, 7, 22, 16); r('g', 2, 10, 26, 10); r('H', 5, 7, 20, 2); r('h', 2, 17, 26, 3);
  for (const i of [6, 17]) { r('o', i, 10, 7, 6); r('w', i + 1, 11, 5, 4); r('r', i + (a ? 3 : 2), 11, 2, 4); } r('o', 6, 9, 7, 1); r('o', 17, 9, 7, 1);
  for (const i of [3, 11, 19]) { r('o', i, 23, 8, 5); r('k', i + 1, 24, 6, 3); r('H', i + (a ? 2 : 4), 25, 2, 1); }
  if (crown) { for (const i of [8, 14, 20]) { r('o', i - 1, 0, 4, 7); r('y', i, 1, 2, 6); } r('o', 7, 4, 17, 4); r('y', 8, 4, 15, 3); r('r', 14, 5, 2, 2); } else { r('o', 13, 3, 4, 4); r('y', 14, a ? 3 : 4, 2, 2); }
  return c;
}
const PALS = [
  { g: '#a9b2c1', h: '#727b8e', H: '#d3dae6' }, { g: '#86b4e6', h: '#4f7cb4', H: '#c4e0fb' }, { g: '#e0a06a', h: '#a9683c', H: '#f7cda0' },
  { g: '#8fa8dc', h: '#5a70a8', H: '#c4d4f7' }, { g: '#c3cbe0', h: '#8590b0', H: '#e8edfa' }, { g: '#f0c074', h: '#b98238', H: '#ffe6b0' },
  { g: '#6fa8dc', h: '#3f74ab', H: '#b8dcf7' }, { g: '#a98fdc', h: '#7257ab', H: '#d8c8f7' }, { g: '#e8edf7', h: '#94a3c4', H: '#ffffff' },
];
// 돌도리 (crested gecko): small, on four legs, olive bandana, cream belly, brown dashes, curled tail
const DP = { o: '#4a2f12', a: '#e0ad66', l: '#fff0d0', e: '#1c1c28', y: '#ffd84a', g: '#7d8f3a', s: '#b97f3f' };
const DOL = (a) => ['..o.o...............', '.oaoaoo.........oo..', 'oayeaaao.......oaao.', 'oaeeaaaogoooo.oa.oao', 'ollaaaaggaaaaoo...ao', '.ooooaagasasaaaoooao', '...oaoooaaaoaaaaaao.', a ? '...oo..oao..oaooooo.' : '....oaooao.oaoooooo.', a ? '.......oo...oo......' : '....oo..oo..oo......'];
const TAIL = ['....ooo.', '...oaaao', '..oao.oa', '..oao..o', '...oao..', '...oaao.', '....oaao', '...osaso', '...oaaao'];
const ITEMS = {
  gem1: ['..y..', '.yyy.', 'yywyy', '.yyy.', 'yY.Yy'], gem2: ['...c...', '...c...', 'ccccccc', '.ccwcc.', '..ccc..', '.cc.cc.', '.C...C.'], gem3: ['....m....', '....m....', '...mmm...', 'mmmmmmmmm', '.mmmwmmm.', '..mmmmm..', '..mmmmm..', '.mmR.Rmm.', '.R.....R.'],
  mag: ['.ooo..ooo.', 'oRRRooRRRo', 'oRmRooRRRo', 'oRmRooRRRo', 'oRmRooRRRo', 'oRmRRRRRRo', '.oRRRRRRo.', 'ogggoogggo', '.ooo..ooo.'],
  bomb: ['......yy..', '.....oy...', '...oooo...', '..obbbbo..', '.obwbbbbo.', '.obbyybbo.', '.obyyyybo.', '..obyybo..', '...oooo...'],
  gift: ['...rr..rr...', '..r.rrrr.r..', 'oooooooooooo', 'oyyyyrryyyyo', 'oooooooooooo', '.obbbrrbbbo.', '.obbbrrbbbo.', '.obbbrrbbbo.', '.obbbrrbbbo.', '.oooooooooo.'],
  drop: ['..oo..', '.obbo.', 'obccbo', 'obwcbo', 'obbbbo', '.oooo.'], dust: ['.oooo.', 'ohgggo', 'oggkgo', 'okgggo', 'oghgho', '.oooo.'],
  sand: ['..oo..', '.otto.', 'otstto', 'otttdo', '.otdo.', '..oo..'], cap: ['.oooo.', 'ommmmo', 'omwmmo', 'oooooo', 'owwwwo', '.oooo.'],
  star: ['....oo....', '....oyo...', '...oyyo...', 'oooyyyyooo', 'oyyywwyyyo', '.oyywwyyo.', '..oyyyyo..', '..oyyyyyo.', '.oyyooyyo.', '.ooo..ooo.'],
  bolt: ['.oooo.', 'orrrro', 'orwwro', 'orwwro', 'orrrro', '.oooo.'], snow: ['.oooo.', 'owwwwo', 'owwwco', 'owwcco', 'owccco', '.oooo.'],
  pbolt: ['.yy.', 'ywwy', 'ywwy', '.yy.'], rocket: ['.oooo.', 'oGGwwo', 'oGGwwo', '.oooo.'],
  ball: ['.oooo.', 'oyyyyo', 'oywwyo', 'owwyYo', 'oyyYYo', '.oooo.'],
};
const ICON = {
  kimbap: ['.....oo.....', '....owwo....', '....owwo....', '...owwwwo...', '...owwwwo...', '..owwwwwwo..', '..owwnnwwo..', '.owwnnnnwwo.', '.owwnnnnwwo.', 'owwwnnnnwwwo', 'owwwnnnnwwwo', 'oooooooooooo'],
  shoes: ['............', '..oooo......', '..obbo......', '..obbo......', '..obbooo....', '..obbbbboo..', '.oobwbwbbbo.', 'obbbbbbbbbbo', 'owwwwwwwwwwo', '.oooooooooo.', '..yy..yy....', '............'],
  battery: ['....oooo....', '...ohhhho...', '..oooooooo..', '..oGGGGGGo..', '..oGGwGGGo..', '..oGwwGGGo..', '..oGwwwwGo..', '..oGGGwwGo..', '..oGGGwGGo..', '..okkkkkko..', '..okkkkkko..', '..oooooooo..'],
  notebook: ['.ooooooooo..', '.obbbbbbbbo.', '.obwwwwwwbo.', '.obwkkkkwbo.', '.obwwwwwwbo.', '.obbbbbbbbo.', '.obbyybbbbo.', '.obbyybbbbo.', '.obbbbbbbbo.', '.owwwwwwwwo.', '.oBBBBBBBBo.', '..ooooooooo.'],
  lens: ['...oooo.....', '..occcco....', '.occwcCCo...', '.ocwcccCo...', '.occcccCo...', '.oCcccCCo...', '..oCCCCo....', '...oooodo...', '.......oddo.', '........oddo', '.........oo.', '............'],
  magnet: ['.oooo..oooo.', 'oRRRRooRRRRo', 'oRmRRooRRRRo', 'oRmRRooRRRRo', 'oRmRRooRRRRo', 'oRmRRooRRRRo', 'oRRmRRRRRRRo', '.oRRRRRRRRo.', '..oRRRRRRo..', '............', 'gggg....gggg', 'oooo....oooo'],
  cape: ['...oooooo...', '..oppyyppo..', '.oppppppppo.', '.oppppppppo.', '.opwppppppo.', 'oppwpppppppo', 'oppwpppppppo', 'opppppppppqo', 'opppppppqqqo', 'oqppppqqqqqo', '.oqqoqqqoqo.', '..oo.ooo.o..'],
  relay: ['.........oo.', '........oyyo', '.......oyyyo', '......oryyo.', '.....orrro..', '....orwro...', '...orwro....', '..orrro.....', '.oyyro......', 'oyyyo.......', 'oyyo........', '.oo.........'],
  heal: ['............', '..RR....RR..', '.RRRR..RRRR.', 'RRmmRRRRRRRR', 'RRmRRRRRRRRR', 'RRRRRRRRRRRR', '.RRRRRRRRRR.', '..RRRRRRRR..', '...RRRRRR...', '....RRRR....', '.....RR.....', '............'],
};
const DIG = ['###|#.#|#.#|#.#|###', '.#.|##.|.#.|.#.|###', '###|..#|###|#..|###', '###|..#|.##|..#|###', '#.#|#.#|###|..#|..#', '###|#..|###|..#|###', '###|#..|###|#.#|###', '###|..#|..#|.#.|.#.', '###|#.#|###|#.#|###', '###|#.#|###|..#|###'];
function digits(col) { return DIG.map((d) => { const c = cv(5, 7), x = c.getContext('2d'), rows = d.split('|'); x.fillStyle = '#141828'; rows.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') x.fillRect(i, j, 3, 3); })); x.fillStyle = col; rows.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') x.fillRect(i + 1, j + 1, 1, 1); })); return c; }); }

function rng(s) { return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function ground(map) {
  const c = cv(192, 192), x = c.getContext('2d'), r = rng(77 + map), R = (k, i, j, w = 1, h = 1) => { x.fillStyle = k; x.fillRect(((i % 192) + 192) % 192, ((j % 192) + 192) % 192, w, h); };
  if (map === 0) {
    R('#86cf5f', 0, 0, 192, 192);
    for (let n = 0; n < 9; n++) { const cx = r() * 192, cy = r() * 192, a = 14 + r() * 18; for (let i = -a; i < a; i++) for (let j = -a * 0.6; j < a * 0.6; j++) if ((i / a) ** 2 + (j / (a * 0.6)) ** 2 < 1 - 0.12 * Math.sin(i * 0.7)) R('#7cc557', (cx + i) | 0, (cy + j) | 0); }
    for (let n = 0; n < 150; n++) { const i = (r() * 190) | 0, j = (r() * 188) | 0; R('#5fae45', i, j + 1, 1, 2); R('#5fae45', i + 2, j, 1, 3); R('#a5e27c', i + 1, j + 1, 1, 1); }
  } else if (map === 1) {
    R('#e6f1fb', 0, 0, 192, 192);
    for (let n = 0; n < 10; n++) { const cx = r() * 192, cy = r() * 192, a = 12 + r() * 20; for (let i = -a; i < a; i++) for (let j = -a * 0.45; j < a * 0.45; j++) if ((i / a) ** 2 + (j / (a * 0.45)) ** 2 < 1) R('#d8e8f7', (cx + i) | 0, (cy + j) | 0); }
    for (let n = 0; n < 90; n++) { const i = (r() * 190) | 0, j = (r() * 190) | 0; R('#c3daf0', i, j, 2 + ((r() * 3) | 0), 1); R('#ffffff', i + 1, j - 1, 2, 1); }
  } else if (map === 3) { // greenhouse: warm stone tiles with moss between them
    R('#7fb36a', 0, 0, 192, 192);
    const R2 = (k, i, j, w, h) => { R(k, i, j, w, h); const q = ((i % 192) + 192) % 192 + w - 192; if (q > 0) R(k, i + w - q, j, q, h); };
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const X = i * 32 + (j % 2) * 16, Y = j * 32, k = ['#ead9b4', '#e4d0a8', '#efe0c0'][(r() * 3) | 0]; for (let y = 0; y < 30; y++) R2(k, X + 1 + (y < 1 || y > 28 ? 1 : 0), Y + 1 + y, 30 - (y < 1 || y > 28 ? 2 : 0), 1); R2('#f8ecd2', X + 3, Y + 2, 26, 1); R2('#cdb78c', X + 2, Y + 29, 28, 1); for (let n = 0; n < 5; n++) R2('#d8c398', X + 4 + r() * 24 | 0, Y + 5 + r() * 21 | 0, 2, 1); }
    for (let n = 0; n < 70; n++) { const i = ((r() * 12) | 0) * 16 + ((r() * 3) | 0), j = (r() * 190) | 0; if (r() < 0.5) { R('#5f9a4c', i, j, 1, 2); R('#a5d988', i + 1, j, 1, 1); } }
  } else if (map === 4) { // the lab at night: wooden floor, moonlight from the windows
    R('#5d6790', 0, 0, 192, 192);
    for (let j = 0; j < 12; j++) { R(j % 2 ? '#626d98' : '#596389', 0, j * 16, 192, 15); R('#454e72', 0, j * 16 + 15, 192, 1); for (let n = 0; n < 2; n++) R('#454e72', ((j * 57 + n * 96) % 192), j * 16, 1, 15); for (let n = 0; n < 5; n++) R('#6d78a4', r() * 180 | 0, j * 16 + 3 + r() * 10 | 0, 6 + r() * 14 | 0, 1); }
    for (const [i, j] of [[24, 30], [120, 118]]) for (let y = 0; y < 44; y++) if (y !== 21 && y !== 22) { R('#7c88b8', i + (y >> 1), j + y, 20, 1); R('#7c88b8', i + 23 + (y >> 1), j + y, 20, 1); }
  } else if (map === 5) { // star hill: dusk meadow with glowing dots and star marks
    R('#5a5aa8', 0, 0, 192, 192);
    for (let n = 0; n < 10; n++) { const cx = r() * 192, cy = r() * 192, a = 14 + r() * 22; for (let i = -a; i < a; i++) for (let j = -a * 0.5; j < a * 0.5; j++) if ((i / a) ** 2 + (j / (a * 0.5)) ** 2 < 1) R('#6464b6', (cx + i) | 0, (cy + j) | 0); }
    for (let n = 0; n < 130; n++) { const i = (r() * 190) | 0, j = (r() * 188) | 0; R('#47478e', i, j + 1, 1, 2); R('#47478e', i + 2, j, 1, 3); R('#8484d6', i + 1, j + 1, 1, 1); }
    for (let n = 0; n < 26; n++) { const i = (r() * 188) | 0, j = (r() * 188) | 0; R(n % 3 ? '#ffe9a0' : '#ffb8e0', i, j); if (n % 4 === 0) { R('#c8b8f0', i - 1, j); R('#c8b8f0', i + 1, j); R('#c8b8f0', i, j - 1); R('#c8b8f0', i, j + 1); } }
  } else if (map === 6) { // beach: warm sand with ripples, wet sand and small shells
    R('#f3dfa8', 0, 0, 192, 192);
    for (let n = 0; n < 9; n++) { const cx = r() * 192, cy = r() * 192, a = 16 + r() * 20; for (let i = -a; i < a; i++) for (let j = -a * 0.45; j < a * 0.45; j++) if ((i / a) ** 2 + (j / (a * 0.45)) ** 2 < 1) R('#eed596', (cx + i) | 0, (cy + j) | 0); }
    for (let j = 6; j < 192; j += 16) for (let i = 0; i < 192; i++) { const y = j + Math.round(Math.sin((i + j * 3) * Math.PI / 32) * 2); if ((i + j) % 48 < 30) { R('#e3c67f', i, y); R('#fbeec4', i, y + 1); } }
    for (let n = 0; n < 40; n++) { const i = (r() * 190) | 0, j = (r() * 190) | 0; R(['#ffffff', '#ffb8a8', '#d9b468'][n % 3], i, j, 1 + (n % 2), 1); }
  } else if (map === 7) { // amusement park: cream and pink tiles with confetti
    R('#fbe9d2', 0, 0, 192, 192);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { if ((i + j) % 2) R('#f6cfd2', i * 32, j * 32, 32, 32); R('#ecb9bd', i * 32, j * 32 + 31, 32, 1); R('#fff6e6', i * 32, j * 32, 32, 1); if ((i * 3 + j * 5) % 7 === 0) { R('#f0a8b4', i * 32 + 14, j * 32 + 10, 4, 12); R('#f0a8b4', i * 32 + 10, j * 32 + 14, 12, 4); } }
    for (let n = 0; n < 60; n++) R(['#7fc8e8', '#f2b830', '#8fd07a', '#c79bff', '#ff8fa8'][n % 5], (r() * 190) | 0, (r() * 190) | 0, 2, 1 + (n % 2));
  } else if (map === 8) { // space station: dark panels, light strips and windows to the stars
    R('#343c68', 0, 0, 192, 192);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const X = i * 48, Y = j * 48; R((i + j) % 2 ? '#39426f' : '#303861', X, Y, 48, 48); R('#4b5690', X, Y, 48, 1); R('#4b5690', X, Y, 1, 48); R('#252b4d', X, Y + 47, 48, 1); R('#252b4d', X + 47, Y, 1, 48);
      if ((i + j * 2) % 5 === 0) { R('#56619c', X + 9, Y + 9, 30, 30); R('#0f1330', X + 11, Y + 11, 26, 26); for (let n = 0; n < 9; n++) R(n % 3 ? '#c9d6ff' : '#ffe37a', X + 12 + (r() * 24) | 0, Y + 12 + (r() * 24) | 0); R('rgba(255,255,255,0.12)', X + 13, Y + 13, 9, 2); }
      else { R('#5fd8e8', X + 20, Y + 4, 8, 1); for (const [a, b] of [[4, 4], [42, 4], [4, 42], [42, 42]]) R('#5b67a4', X + a, Y + b, 2, 2); if (r() < 0.35) for (let k = 0; k < 4; k++) R('#2a315a', X + 14, Y + 18 + k * 4, 20, 2); } }
    for (let i = 0; i < 192; i += 16) { R('#45c8d8', i, 95, 8, 2); }
  } else {
    R('#46516d', 0, 0, 192, 192);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const X = i * 48, Y = j * 48; R((i + j) % 2 ? '#4b5775' : '#434e69', X, Y, 48, 48); R('#5c698a', X, Y, 48, 1); R('#5c698a', X, Y, 1, 48); R('#363f56', X, Y + 47, 48, 1); R('#363f56', X + 47, Y, 1, 48); for (const [a, b] of [[4, 4], [42, 4], [4, 42], [42, 42]]) { R('#7583a6', X + a, Y + b, 2, 2); R('#2f374b', X + a + 1, Y + b + 1); } if (r() < 0.4) for (let k = 0; k < 5; k++) R('#3a435b', X + 13, Y + 14 + k * 4, 22, 2); }
    for (let i = 0; i < 192; i += 12) { R('#d9a92a', i, 94, 6, 3); R('#2a3042', i + 6, 94, 6, 3); }
  }
  return c;
}
function prop(w, h, fn) { const c = cv(w, h), x = c.getContext('2d'); fn((k, i, j, a = 1, b = 1) => { x.fillStyle = k; x.fillRect(i, j, a, b); }); return c; }
function props(map) {
  const oval = (R, k, cx, cy, a, b) => { for (let j = -b; j <= b; j++) { const w = Math.round(a * Math.sqrt(1 - (j / b) ** 2)); R(k, cx - w, cy + j, w * 2, 1); } };
  if (map === 0) return [
    prop(26, 20, (R) => { oval(R, '#2f7a38', 13, 12, 12, 7); oval(R, '#3f9a45', 13, 10, 11, 6); oval(R, '#62bd55', 10, 7, 6, 3); for (const [i, j] of [[6, 10], [14, 8], [19, 12]]) { R('#ff9ab8', i, j, 2, 2); R('#fff', i, j); } }),
    prop(9, 10, (R) => { R('#3fa64a', 4, 5, 1, 5); R('#3fa64a', 2, 7, 2, 1); for (const [i, j] of [[3, 1], [1, 3], [5, 3], [3, 5]]) R('#ffffff', i, j, 3, 2); R('#f0a020', 3, 3, 3, 2); }),
    prop(9, 10, (R) => { R('#3fa64a', 4, 5, 1, 5); R('#3fa64a', 5, 7, 2, 1); for (const [i, j] of [[3, 1], [1, 3], [5, 3], [3, 5]]) R('#c79bff', i, j, 3, 2); R('#ffd84a', 3, 3, 3, 2); }),
    prop(18, 12, (R) => { oval(R, '#6f7a8c', 9, 7, 8, 4); oval(R, '#9aa6b8', 8, 5, 6, 3); R('#c3cedd', 5, 3, 4, 1); }),
    prop(16, 6, (R) => { for (const i of [1, 5, 8, 12]) { R('#4a9a3c', i, 2, 1, 4); R('#4a9a3c', i + 2, 0, 1, 6); R('#a5e27c', i + 1, 3, 1, 2); } }),
  ];
  if (map === 1) return [
    prop(26, 34, (R) => { R('#6b4a30', 11, 28, 4, 6); for (let k = 0; k < 3; k++) for (let j = 0; j < 11; j++) { const w = 4 + j + k * 1.5 | 0; R(j > 8 ? '#1f5a48' : '#2f7a5c', 13 - w, 2 + k * 8 + j, w * 2, 1); if (j < 5) R('#ffffff', 13 - w, 2 + k * 8 + j, w * 2, 1); } }),
    prop(18, 12, (R) => { oval(R, '#6d88ab', 9, 7, 8, 4); oval(R, '#93aecf', 8, 6, 6, 3); oval(R, '#ffffff', 8, 4, 6, 2); }),
    prop(34, 14, (R) => { oval(R, '#9fd0ee', 17, 7, 16, 6); oval(R, '#bfe6fa', 17, 6, 14, 5); R('#ffffff', 9, 4, 6, 1); R('#ffffff', 12, 5, 4, 1); R('#ffffff', 22, 8, 5, 1); }),
    prop(10, 12, (R) => { for (const [i, h] of [[1, 7], [4, 11], [7, 6]]) { R('#5fb6e6', i, 12 - h, 3, h); R('#d6f4ff', i, 12 - h, 1, h - 1); } }),
  ];
  if (map === 3) return [
    prop(20, 26, (R) => { R('#5a2f1c', 4, 16, 12, 10); R('#c96f45', 5, 17, 10, 8); R('#e58c5c', 4, 15, 12, 3); for (const [i, j, w] of [[8, 1, 4], [2, 5, 5], [13, 4, 5], [5, 8, 10], [1, 10, 6], [13, 10, 6]]) { R('#2c6e34', i, j, w, 5); R('#58b050', i, j, w, 3); R('#9be07e', i + 1, j, 1, 2); } }),
    prop(28, 16, (R) => { R('#5a3a1c', 0, 7, 28, 9); R('#a8713c', 1, 8, 26, 7); R('#c98d52', 1, 8, 26, 2); R('#4a2f1c', 2, 6, 24, 3); for (const i of [4, 11, 18, 24]) { R('#3f8f3c', i - 2, 2, 5, 5); R('#6fc75c', i - 1, 1, 3, 3); R('#ff5a4a', i, 4, 3, 3); R('#ffc0b0', i, 4); } }),
    prop(14, 12, (R) => { R('#3b6b2f', 6, 5, 2, 7); for (const [i, j] of [[1, 2], [8, 2], [4, 0], [4, 5]]) { R('#ffffff', i, j, 5, 3); R('#ffd0e4', i, j + 2, 5, 1); } R('#ffd84a', 5, 2, 4, 3); }),
    prop(18, 10, (R) => { for (const [i, h] of [[1, 6], [5, 9], [9, 7], [13, 10]]) { R('#3f8f3c', i, 10 - h, 3, h); R('#8fdc78', i, 10 - h, 1, h - 1); } }),
  ];
  if (map === 4) return [
    prop(34, 24, (R) => { R('#1d2238', 0, 6, 34, 5); R('#a37a52', 1, 7, 32, 3); R('#1d2238', 2, 11, 5, 13); R('#7a5636', 3, 11, 3, 12); R('#1d2238', 27, 11, 5, 13); R('#7a5636', 28, 11, 3, 12); R('#d6f4ff', 6, 1, 4, 5); R('#5fd08a', 6, 3, 4, 3); R('#d6f4ff', 13, 0, 3, 6); R('#ff9ab8', 13, 3, 3, 3); R('#e8edfa', 20, 3, 9, 3); R('#8590b0', 20, 5, 9, 1); }),
    prop(22, 34, (R) => { R('#1d2238', 0, 0, 22, 34); R('#7a5636', 1, 1, 20, 32); for (let k = 0; k < 3; k++) { R('#3a2a20', 2, 3 + k * 10, 18, 8); for (let i = 0; i < 6; i++) R(['#e0605a', '#5fa0e0', '#f0c050', '#62b86a', '#b088e0', '#e8edfa'][(i + k * 2) % 6], 3 + i * 3, 4 + k * 10 + (i % 2), 2, 7 - (i % 2)); } }),
    prop(12, 9, (R) => { R('#e8edfa', 0, 2, 9, 7); R('#b8c2dc', 1, 4, 6, 1); R('#b8c2dc', 1, 6, 5, 1); R('#ffffff', 4, 0, 8, 6); R('#b8c2dc', 5, 2, 5, 1); }),
    prop(16, 20, (R) => { R('#1d2238', 3, 12, 10, 8); R('#7f8fc0', 4, 13, 8, 6); for (const [i, j] of [[6, 1], [2, 4], [10, 4], [5, 7]]) { R('#2f6e58', i, j, 4, 6); R('#58ac86', i, j, 2, 4); } }),
  ];
  if (map === 5) return [
    prop(24, 18, (R) => { oval(R, '#33335f', 12, 11, 11, 6); oval(R, '#7c78a8', 11, 9, 10, 6); oval(R, '#a29dcc', 9, 6, 6, 3); R('#5f5b8c', 13, 9, 5, 3); R('#5f5b8c', 6, 11, 3, 2); }),
    prop(20, 28, (R) => { R('#2a2a52', 9, 14, 3, 5); R('#2a2a52', 3, 18, 14, 2); for (let k = 0; k < 9; k++) { R('#2a2a52', 9 - k * 0.7 | 0, 19 + k, 2, 1); R('#2a2a52', 10 + k * 0.7 | 0, 19 + k, 2, 1); } for (let k = 0; k < 14; k++) { R('#2a2a52', 2 + k, 15 - k, 6, 2); R('#e8e4ff', 3 + k, 14 - k, 4, 1); } R('#ffd84a', 15, 0, 5, 4); }),
    prop(11, 14, (R) => { R('#3f8f7a', 5, 6, 1, 8); R('#3f8f7a', 3, 9, 2, 1); R('#ffe37a', 4, 0, 3, 7); R('#ffe37a', 2, 2, 7, 3); R('#ffffff', 5, 3); R('#ffb8e0', 1, 3, 1, 1); R('#ffb8e0', 9, 3, 1, 1); }),
    prop(18, 7, (R) => { for (const i of [1, 5, 9, 14]) { R('#3a3a78', i, 2, 1, 5); R('#3a3a78', i + 2, 0, 1, 7); R('#8f8fe0', i + 1, 3, 1, 2); } }),
  ];
  if (map === 6) return [
    prop(24, 18, (R) => { R('#a87a3c', 1, 8, 22, 10); R('#e0bc6c', 2, 9, 20, 8); R('#f2d890', 2, 9, 20, 2); for (const i of [2, 9, 16]) { R('#a87a3c', i, 2, 6, 8); R('#e0bc6c', i + 1, 3, 4, 7); R('#a87a3c', i, 1, 2, 2); R('#a87a3c', i + 4, 1, 2, 2); } R('#7a5426', 10, 12, 4, 5); R('#e0445a', 12, 0, 5, 2); }),
    prop(30, 40, (R) => { for (let j = 0; j < 24; j++) { R('#6b4527', 14 + ((j * j) >> 8), 14 + j, 5, 2); R(j % 5 ? '#b07a45' : '#8a5a30', 15 + ((j * j) >> 8), 14 + j, 3, 1); } for (const [i, j, w] of [[2, 6, 13], [15, 5, 13], [5, 1, 10], [15, 1, 10], [0, 11, 9], [21, 11, 9]]) { R('#226b3c', i, j, w, 4); R('#3fa555', i, j, w, 2); R('#86d57a', i + 2, j, w - 5, 1); } R('#8a5a30', 13, 11, 3, 3); R('#8a5a30', 18, 12, 3, 3); }),
    prop(26, 30, (R) => { R('#8a93a6', 12, 10, 2, 20); for (let j = 0; j < 9; j++) { const w = 5 + j; for (let i = -w; i < w; i++) R(((i + 26) >> 2) % 2 ? '#ffffff' : '#ff6f7f', 13 + i, 1 + j); } R('#b03a50', 0, 10, 26, 1); }),
    prop(11, 10, (R) => { for (const [i, j, w, h] of [[4, 0, 3, 10], [0, 3, 11, 3], [1, 7, 3, 3], [7, 7, 3, 3]]) R('#ff9a5a', i, j, w, h); R('#ffd0a0', 5, 3, 1, 4); }),
    prop(9, 7, (R) => { oval(R, '#d98fa0', 4, 4, 4, 3); R('#ffd8e0', 2, 2, 1, 4); R('#ffd8e0', 4, 1, 1, 5); R('#ffd8e0', 6, 2, 1, 4); }),
  ];
  if (map === 7) return [
    prop(26, 28, (R) => { for (let i = 0; i < 13; i++) R(i % 2 ? '#ffffff' : '#ff6a7a', i * 2, 1, 2, 6); R('#7a2c40', 0, 7, 26, 1); R('#7a2c40', 2, 8, 2, 8); R('#7a2c40', 22, 8, 2, 8); R('#7a2c40', 1, 14, 24, 11); R('#e8546a', 2, 15, 22, 9); R('#ffd84a', 6, 17, 14, 4); for (let i = 0; i < 6; i++) R('#fff6d8', 6 + i * 2, 11 + (i % 2), 3, 3); R('#3a4050', 4, 24, 5, 4); R('#3a4050', 17, 24, 5, 4); }),
    prop(20, 36, (R) => { R('#8a93a6', 9, 20, 1, 16); for (const [i, j, c, l] of [[1, 6, '#ff7f8f', '#ffc0c8'], [11, 4, '#6fb8f0', '#c0e4ff'], [6, 0, '#ffd84a', '#fff3b8']]) { R(c, i + 1, j, 6, 10); R(c, i, j + 2, 8, 6); R(l, i + 2, j + 2, 2, 3); R('#8a93a6', i + 4, j + 10, 1, 8); } }),
    prop(12, 30, (R) => { R('#5a4a8a', 5, 6, 3, 24); R('#8a78c8', 5, 6, 1, 24); R('#5a4a8a', 3, 28, 7, 2); R('#fff3b8', 3, 0, 7, 7); R('#ffffff', 4, 1, 3, 3); }),
    prop(14, 10, (R) => { R('#b8456a', 0, 2, 14, 8); R('#ff8fb0', 1, 3, 12, 6); R('#ffffff', 6, 0, 2, 9); R('#ffffff', 3, 0, 8, 2); }),
  ];
  if (map === 8) return [
    prop(20, 26, (R) => { R('#1a2044', 2, 0, 16, 26); R('#8fa0d8', 3, 1, 14, 24); R('#1f8f7a', 5, 4, 10, 16); R('#4fe0b8', 6, 5, 8, 14); R('#c8fff0', 7, 6, 2, 8); R('#5a69a8', 3, 21, 14, 3); R('#ffe37a', 9, 22, 2, 1); }),
    prop(24, 26, (R) => { R('#1a2044', 11, 12, 3, 12); R('#1a2044', 6, 23, 13, 3); for (let k = 0; k < 9; k++) { R('#1a2044', 2 + k, 11 - k, 13, 2); R('#dfe6ff', 3 + k, 10 - k, 11, 1); } R('#ff6a7a', 17, 1, 3, 3); }),
    prop(20, 18, (R) => { R('#1a2044', 0, 0, 20, 18); R('#5868b0', 1, 1, 18, 16); R('#8090d8', 1, 1, 18, 2); R('#5fe8f8', 4, 6, 12, 2); R('#5fe8f8', 4, 11, 12, 2); }),
    prop(26, 8, (R) => { R('#1a2044', 0, 0, 26, 8); for (let i = 0; i < 6; i++) R(i % 2 ? '#1a2044' : '#f2b830', 1 + i * 4, 1, 4, 6); }),
  ];
  return [
    prop(18, 18, (R) => { R('#20263a', 0, 0, 18, 18); R('#c98a4a', 1, 1, 16, 16); R('#e0a868', 1, 1, 16, 3); R('#8a5a2c', 1, 8, 16, 1); R('#8a5a2c', 8, 4, 1, 13); }),
    prop(12, 22, (R) => { R('#20263a', 3, 5, 6, 17); R('#74829c', 4, 6, 4, 15); R('#20263a', 1, 0, 10, 7); R('#ffe37a', 2, 1, 8, 5); R('#ffffff', 3, 2, 3, 2); }),
    prop(30, 10, (R) => { R('#20263a', 0, 1, 30, 8); R('#5f8fb0', 0, 2, 30, 6); R('#9fc6dd', 0, 3, 30, 1); for (const i of [4, 14, 24]) { R('#20263a', i, 0, 4, 10); R('#8fa0bd', i + 1, 1, 2, 8); } }),
    prop(20, 12, (R) => { R('#2a3145', 0, 0, 20, 12); for (let i = 0; i < 5; i++) R('#59657f', 2, 1 + i * 2, 16, 1); }),
  ];
}
export function initArt() {
  initSprites();
  PALS.forEach((q, i) => {
    const pal = { ...P, ...q };
    const two = (fn) => [set(mk(fn(1), pal)), set(mk(fn(0), pal))];
    const mp = { ...pal, g: ['#ff9f6b', '#c79bff', '#ff7f8f', '#ff8f7a', '#ffc861', '#ff9fc6', '#ff8a5a', '#4fc8b0', '#ffb04a'][i], h: ['#c4683a', '#8a5fd0', '#b8455c', '#bf5248', '#c08a28', '#c05f8c', '#c0562c', '#2c8a78', '#c07820'][i] }, hp = { ...pal, g: '#8fd66a', h: '#4f9a3f', r: '#ffe37a' }, dp = { ...pal, g: '#6fcad6', h: '#3f8a98' }, sp = { ...pal, g: '#e78bb0', h: '#a94f77' }, xp = { ...pal, g: '#b9a3e8', h: '#7a62b4' };
    ART.en[i] = {
      robot: two(ROBOT), mini: two(MINI).map((s) => s), drone: null, heavy: [set(big(pal, 1)), set(big(pal, 0))], elite: [set(big({ ...pal, g: '#ffcf5a', h: '#c98a1e', H: '#fff0b0' }, 1, true)), set(big({ ...pal, g: '#ffcf5a', h: '#c98a1e', H: '#fff0b0' }, 0, true))],
    };
    const T2 = (fn, pl) => [set(mk(fn(1), pl)), set(mk(fn(0), pl))];
    ART.en[i].mini = T2(MINI, mp); ART.en[i].hop = T2((a) => ROBOT(a).slice(0, 10), hp); ART.en[i].drone = T2(DRONE, dp); ART.en[i].shooter = T2(SHOOT, sp); ART.en[i].split = T2(SPLIT, xp); ART.en[i].bomber = T2(BOMBER, pal);
    ART.ground[i] = ground(i); ART.props[i] = props(i);
  });
  for (const k in ITEMS) ART.items[k] = mk(ITEMS[k]);
  ART.items.snack = SPR.items.snack.c;
  ART.dol = [set(mk(DOL(1), DP)), set(mk(DOL(0), DP))]; ART.tail = set(mk(TAIL, DP)); ART.icon.dol = mk(DOL(1).slice(0, 7).map((q) => q.slice(0, 12)), DP);
  ART.hide = [ART.props[0][0], ART.props[1][1], ART.props[2][0], ART.props[3][1], ART.props[4][0], ART.props[5][0], ART.props[6][0], ART.props[7][0], ART.props[8][0]]; // where 돌도리 hides on each map
  for (const k in ICON) ART.icon[k] = mk(ICON[k]);
  ART.dig = { w: digits('#ffffff'), y: digits('#ffe37a') };
  ART.heart = SPR.items.heart.c; ART.heartOff = SPR.items.heartOff.c;
  for (const id in SPR.chars) ART.icon[id] = SPR.chars[id].head.c;
}
