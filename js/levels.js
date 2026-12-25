// Stage data (plan T3). Every gap and ledge is built from the frozen movement metrics:
//   every character: 2-tile step, 2-tile gap          루나 only: 4-tile ledge
//   타이 (jump + dash) or 루나 (double jump + glide): up to 7-tile gap
//   루나 glide (158 px) then 타이 dash in the air (222 px in total): 11-tile gap (176 px)
//   타이 dash then 루나 double jump in the air: 6-tile gap onto a 4-tile ledge
// Tiles: '.' empty, '#' ground, '=' block, 'X' cracked wall (타이), 'V' cracked floor (곰비),
//        '^' spikes, ',' back wall (not solid)
const SOLID = { '#': 1, '=': 1, X: 1, V: 1 };
const TS = 16;

function builder(W, H) {
  const grid = [];
  for (let y = 0; y < H; y++) grid.push(new Array(W).fill('.'));
  const b = {
    W, H, grid, ents: [], decals: [], start: { x: 2 * TS + 8, y: 11 * TS },
    fill(x0, x1, y0, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) grid[y][x] = ch; },
    set(x, y, ch) { grid[y][x] = ch; },
    // entity position = bottom centre of the tile (feet)
    E(type, tx, ty, extra = {}) { const e = { type, x: tx * TS + 8, y: (ty + 1) * TS, alive: true, ...extra }; b.ents.push(e); return e; },
    stars(x0, x1, ty) { for (let x = x0; x <= x1; x++) b.E('star', x, ty); },
    arc(x0, ty, n) { for (let i = 0; i < n; i++) b.E('star', x0 + i, ty - Math.round(Math.sin((i / (n - 1)) * Math.PI) * 1.6)); },
    // platform: x = left edge, y = top edge
    plat(tx, ty, wTiles, o = {}) { const e = { type: 'plat', x: tx * TS, y: ty * TS, w: wTiles * TS, bx: tx * TS, by: ty * TS, ax: 0, ay: 0, period: 200, phase: 0, t: 0, dx: 0, dy: 0, active: !o.id, alive: true, ...o }; b.ents.push(e); return e; },
    mark(tx, y0, y1) { for (let y = y0; y <= y1; y++) b.decals.push({ tx, ty: y, kind: 'markUp' }); },
  };
  return b;
}

export const STAGES = [
  {
    id: '1-1', w: 128, theme: 'field', music: 'stage',
    name: { ko: '연구소 뒷마당', en: 'Behind the Lab' },
    hints: {
      ko: ['{M} 이동, {J} 점프.\n길게 누르면 더 높이 뛴다.', '{S} 친구 교대!\n금 간 벽은 타이의 {A} 돌진으로 부순다.', '높은 절벽은 루나 차례.\n{J} 두 번, 길게 누르면 활공.', '금 간 바닥은 곰비 차례.\n{A} 내려찍기로 부순다.'],
      en: ['{M} to move, {J} to jump.\nHold longer to jump higher.', '{S} swaps friends!\nTai\'s {A} dash breaks cracked walls.', 'High cliffs are Luna\'s job.\nPress {J} twice; hold to glide.', 'Cracked floors are Gombi\'s job.\nBreak them with {A}.'],
    },
    // wording for the on-screen friend buttons (index = hint number; missing = same text as above)
    hintsTouch: {
      ko: { 1: '친구 버튼을 누르면 그 친구로 교대!\n금 간 벽은 타이 버튼을 한 번 더 눌러 돌진으로 부순다.', 3: '금 간 바닥은 곰비 차례.\n곰비 버튼을 한 번 더 눌러 내려찍기!' },
      en: { 1: 'Tap a friend button to swap!\nTap Tai once more to dash through cracked walls.', 3: 'Cracked floors are Gombi\'s job.\nTap Gombi once more to pound!' },
    },
    build(b) {
      b.fill(0, 51, 11, 12, '#');
      b.E('sign', 4, 10, { hint: 0 });
      b.stars(6, 8, 10);
      b.fill(10, 12, 9, 10, '#');
      b.stars(10, 12, 8);
      b.E('robot', 17, 10);
      b.arc(19, 9, 3);
      b.E('sign', 23, 10, { hint: 1 });
      b.fill(27, 28, 0, 7, '=');
      b.fill(27, 28, 8, 10, 'X');
      b.stars(30, 32, 10);
      b.E('robot', 35, 10);
      b.fill(38, 41, 9, 9, '=');
      b.stars(38, 41, 8);
      b.E('robot', 44, 10);
      b.E('sign', 47, 10, { hint: 2 });
      b.fill(52, 62, 7, 12, '#');
      b.mark(52, 8, 10);
      b.E('flag', 54, 6);
      b.stars(56, 57, 6);
      b.E('robot', 58, 6);
      b.E('snack', 61, 6);
      b.arc(64, 5, 4);
      b.fill(69, 90, 7, 12, '#');
      b.E('sign', 73, 6, { hint: 3 });
      b.stars(75, 76, 6);
      b.fill(77, 90, 8, 10, ',');
      b.set(79, 7, 'V'); b.set(80, 7, 'V');
      b.fill(84, 85, 0, 6, '=');
      b.stars(82, 83, 10);
      b.E('robot', 87, 10);
      b.stars(88, 89, 10);
      b.E('dol', 88, 6);
      b.fill(91, 127, 11, 12, '#');
      b.mark(95, 9, 10);
      b.E('flag', 93, 10);
      b.E('snack', 95, 10);
      b.fill(96, 99, 8, 8, '=');
      b.stars(96, 99, 7);
      b.arc(91, 5, 4);
      b.E('robot', 98, 10);
      b.E('robot', 102, 10);
      b.set(105, 10, '^'); b.set(106, 10, '^');
      b.stars(105, 106, 8);
      b.fill(110, 111, 0, 7, '=');
      b.fill(110, 111, 8, 10, 'X');
      b.E('robot', 115, 10);
      b.stars(116, 118, 10);
      b.E('goal', 122, 10);
      b.fill(127, 127, 0, 10, '=');
    },
  },
  {
    id: '1-2', w: 128, theme: 'sky', music: 'stage',
    name: { ko: '구름 위 지름길', en: 'Shortcut above the Clouds' },
    hints: {
      ko: ['움직이는 발판은 타이밍!\n떨어져도 가까운 땅에서 다시 시작한다.', '빨간 버튼은 곰비의 {A} 내려찍기로 누른다.\n멈춰 있던 발판이 움직인다.', '아주 넓은 틈: 루나로 활공하다가\n공중에서 {T} 타이로 교대, {A} 돌진!'],
      en: ['Time your jump onto moving platforms!\nIf you fall, you restart on the nearest ground.', 'Press the red button with Gombi\'s {A} pound.\nThe sleeping platform starts to move.', 'A very wide gap: glide as Luna, then swap\nto Tai in mid-air with {T} and dash with {A}!'],
    },
    hintsTouch: {
      ko: { 1: '빨간 버튼은 곰비의 내려찍기로 누른다 (곰비 버튼 한 번 더).\n멈춰 있던 발판이 움직인다.', 2: '아주 넓은 틈: 루나로 활공하다가 공중에서 타이 버튼!\n교대와 돌진이 한 번에 나간다.' },
      en: { 1: 'Press the red button with Gombi\'s pound (tap Gombi once more).\nThe sleeping platform starts to move.', 2: 'A very wide gap: glide as Luna, then tap Tai in mid-air!\nThe swap and the dash happen at once.' },
    },
    build(b) {
      b.fill(0, 13, 11, 12, '#');
      b.E('sign', 4, 10, { hint: 0 });
      b.stars(7, 9, 10);
      b.plat(14, 11, 3, { ax: 80, period: 210 });
      b.arc(16, 8, 4);
      b.fill(22, 30, 11, 12, '#');
      b.stars(23, 24, 10);
      b.E('drone', 27, 8, { ax: 34, ay: 0, period: 170 });
      b.fill(25, 26, 8, 8, '=');
      b.mark(24, 9, 10);
      b.E('dol', 26, 7);
      b.plat(32, 6, 3, { ay: 80, period: 250 });
      b.stars(33, 33, 4);
      b.fill(37, 46, 6, 7, '#');
      b.E('flag', 39, 5);
      b.stars(40, 42, 5);
      b.fill(44, 44, 0, 2, '=');
      b.fill(44, 44, 3, 5, 'X');
      b.arc(47, 4, 5);
      b.fill(53, 62, 6, 7, '#');
      b.E('drone', 57, 4, { ax: 0, ay: 14, period: 150 });
      b.E('snack', 60, 5);
      b.stars(58, 59, 5);
      b.fill(66, 76, 11, 12, '#');
      b.stars(63, 64, 8);
      b.E('sign', 68, 10, { hint: 1 });
      b.E('button', 72, 10, { id: 1, target: 'plat' });
      b.E('robot', 75, 10);
      b.plat(77, 11, 3, { ax: 144, period: 330, id: 1 });
      b.stars(80, 86, 9);
      b.fill(89, 98, 11, 12, '#');
      b.E('flag', 90, 10);
      b.E('snack', 92, 10);
      b.E('sign', 94, 10, { hint: 2 });
      b.arc(100, 7, 5); b.arc(105, 6, 4);
      b.fill(110, 127, 11, 12, '#');
      b.E('drone', 114, 8, { ax: 26, ay: 0, period: 160 });
      b.stars(116, 119, 10);
      b.E('goal', 122, 10);
      b.fill(127, 127, 0, 10, '=');
    },
  },
  {
    id: '1-3', w: 112, theme: 'cave', music: 'cave',
    name: { ko: '지하 창고', en: 'The Underground Storeroom' },
    hints: {
      ko: ['상자는 곰비만 밀 수 있다. 상자를 딛고 루나로 뛰어오르자.\n막히면 {R}: 체크포인트부터 다시.', '상자를 무거운 발판 위로 밀면 문이 열린다.', '곰비가 버튼을 쿵! 문이 닫히기 전에\n{S} 타이로 교대해 돌진으로 달려라.', '타이로 뛰어 돌진한 뒤,\n공중에서 {S} 루나로 교대해 한 번 더 점프!'],
      en: ['Only Gombi can push crates. Climb the crate, then jump as Luna.\nStuck? {R} restarts from the checkpoint.', 'Push the crate onto the heavy plate to open the door.', 'Pound the button as Gombi, then swap to Tai\nwith {S} and dash before the door closes.', 'Jump and dash as Tai, then swap to Luna\nin mid-air with {S} and jump once more!'],
    },
    hintsTouch: {
      ko: { 2: '곰비가 버튼을 쿵! 문이 닫히기 전에\n타이 버튼을 두 번 눌러 교대하고 돌진!', 3: '타이로 뛰어 돌진한 뒤, 공중에서 루나 버튼!\n교대와 점프가 한 번에 나간다.' },
      en: { 2: 'Pound the button as Gombi, then tap Tai twice:\nswap and dash before the door closes.', 3: 'Jump and dash as Tai, then tap Luna in mid-air!\nThe swap and the jump happen at once.' },
    },
    build(b) {
      b.fill(0, 111, 0, 1, '#');
      b.fill(0, 111, 11, 12, '#');
      b.E('sign', 4, 10, { hint: 0 });
      b.E('crate', 8, 10);
      // 5-tile block: crate (곰비) + double jump (루나). Secret pocket inside it.
      b.fill(14, 24, 6, 10, '#');
      b.fill(21, 23, 7, 10, ',');
      b.set(22, 6, 'V');
      b.fill(24, 24, 9, 10, 'X');
      b.E('dol', 22, 10);
      b.stars(21, 23, 8);
      b.stars(15, 17, 5);
      b.E('robot', 18, 5);
      b.stars(26, 27, 10);
      b.E('sign', 27, 10, { hint: 1 });
      b.E('crate', 31, 10);
      b.E('robot', 35, 10);
      b.E('plate', 39, 10, { id: 1 });
      b.E('door', 40, 10, { id: 1, h: 64, latch: true, open: 0, timer: 0 });
      b.fill(40, 40, 2, 6, '=');
      b.E('flag', 43, 10);
      b.E('sign', 45, 10, { hint: 2 });
      b.E('button', 48, 10, { id: 2, target: 'door', time: 170 });
      b.stars(52, 54, 10);
      b.E('robot', 58, 10);
      b.stars(61, 63, 10);
      b.E('door', 67, 10, { id: 2, h: 64, open: 0, timer: 0 });
      b.fill(67, 67, 2, 6, '=');
      b.E('flag', 69, 10);
      b.E('sign', 71, 10, { hint: 3 });
      b.fill(72, 77, 11, 12, '.');
      b.arc(72, 8, 6);
      b.fill(78, 90, 7, 10, '#');
      b.stars(80, 82, 6);
      b.E('robot', 84, 6);
      b.E('snack', 87, 6);
      b.fill(96, 96, 2, 7, '=');
      b.fill(96, 96, 8, 10, 'X');
      b.stars(92, 94, 10);
      b.E('robot', 100, 10);
      b.stars(101, 103, 10);
      b.E('goal', 106, 10);
      b.fill(111, 111, 2, 10, '#');
    },
  },
  {
    id: 'BOSS', w: 24, theme: 'lab', music: 'boss', boss: true,
    name: { ko: '고장 난 대왕 청소 로봇', en: 'The Broken Giant Cleaning Robot' },
    hints: { ko: [], en: [] },
    build(b) {
      b.fill(0, 23, 0, 0, '=');
      b.fill(0, 0, 0, 10, '=');
      b.fill(23, 23, 0, 10, '=');
      b.fill(0, 23, 11, 12, '=');
      b.plat(4, 9, 3);
      b.plat(17, 9, 3);
      b.start = { x: 3 * TS + 8, y: 11 * TS };
      b.E('boss', 19, 10, { st: 'intro', t: 0, dir: -1, hp: 6, phase: 1, flash: 0 });
    },
  },
];

export function buildLevel(index) {
  const st = STAGES[index];
  const b = builder(st.w, 13);
  st.build(b);
  const L = {
    w: b.W, h: b.H, grid: b.grid, ents: b.ents, decals: b.decals, start: b.start,
    theme: st.theme, stage: st,
    at(tx, ty) {
      if (tx < 0 || tx >= L.w) return '=';
      if (ty < 0 || ty >= L.h) return '.';
      return L.grid[ty][tx];
    },
    solid(tx, ty) { return !!SOLID[L.at(tx, ty)]; },
    set(tx, ty, ch) { if (tx >= 0 && tx < L.w && ty >= 0 && ty < L.h) L.grid[ty][tx] = ch; },
  };
  return L;
}
