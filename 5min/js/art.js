// Extra art for this game: robots in map colours, items, gadgets, icons, ground and props. All drawn in code.
import { SPR, initSprites } from './sprites.js?v=a74afdca';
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
];
const ITEMS = {
  gem1: ['..y..', '.yyy.', 'yywyy', '.yyy.', 'yY.Yy'], gem2: ['...c...', '...c...', 'ccccccc', '.ccwcc.', '..ccc..', '.cc.cc.', '.C...C.'], gem3: ['....m....', '....m....', '...mmm...', 'mmmmmmmmm', '.mmmwmmm.', '..mmmmm..', '..mmmmm..', '.mmR.Rmm.', '.R.....R.'],
  mag: ['.ooo..ooo.', 'oRRRooRRRo', 'oRmRooRRRo', 'oRmRooRRRo', 'oRmRooRRRo', 'oRmRRRRRRo', '.oRRRRRRo.', 'ogggoogggo', '.ooo..ooo.'],
  bomb: ['......yy..', '.....oy...', '...oooo...', '..obbbbo..', '.obwbbbbo.', '.obbyybbo.', '.obyyyybo.', '..obyybo..', '...oooo...'],
  gift: ['...rr..rr...', '..r.rrrr.r..', 'oooooooooooo', 'oyyyyrryyyyo', 'oooooooooooo', '.obbbrrbbbo.', '.obbbrrbbbo.', '.obbbrrbbbo.', '.obbbrrbbbo.', '.oooooooooo.'],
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
    const mp = { ...pal, g: ['#ff9f6b', '#c79bff', '#ff7f8f'][i], h: ['#c4683a', '#8a5fd0', '#b8455c'][i] }, hp = { ...pal, g: '#8fd66a', h: '#4f9a3f', r: '#ffe37a' }, dp = { ...pal, g: '#6fcad6', h: '#3f8a98' }, sp = { ...pal, g: '#e78bb0', h: '#a94f77' }, xp = { ...pal, g: '#b9a3e8', h: '#7a62b4' };
    ART.en[i] = {
      robot: two(ROBOT), mini: two(MINI).map((s) => s), drone: null, heavy: [set(big(pal, 1)), set(big(pal, 0))], elite: [set(big({ ...pal, g: '#ffcf5a', h: '#c98a1e', H: '#fff0b0' }, 1, true)), set(big({ ...pal, g: '#ffcf5a', h: '#c98a1e', H: '#fff0b0' }, 0, true))],
    };
    const T2 = (fn, pl) => [set(mk(fn(1), pl)), set(mk(fn(0), pl))];
    ART.en[i].mini = T2(MINI, mp); ART.en[i].hop = T2((a) => ROBOT(a).slice(0, 10), hp); ART.en[i].drone = T2(DRONE, dp); ART.en[i].shooter = T2(SHOOT, sp); ART.en[i].split = T2(SPLIT, xp);
    ART.ground[i] = ground(i); ART.props[i] = props(i);
  });
  for (const k in ITEMS) ART.items[k] = mk(ITEMS[k]);
  ART.items.snack = SPR.items.snack.c;
  for (const k in ICON) ART.icon[k] = mk(ICON[k]);
  ART.dig = { w: digits('#ffffff'), y: digits('#ffe37a') };
  ART.heart = SPR.items.heart.c; ART.heartOff = SPR.items.heartOff.c;
  for (const id in SPR.chars) ART.icon[id] = SPR.chars[id].head.c;
}
