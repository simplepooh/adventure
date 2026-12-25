// Stage data (plan T3). Every gap and ledge is built from the frozen movement metrics:
//   every character: 2-tile step, 2-tile gap          루나 only: 4-tile ledge
//   타이 (jump + dash) or 루나 (double jump + glide): up to 7-tile gap
//   루나 glide (158 px) then 타이 dash in the air (222 px in total): 11-tile gap (176 px)
//   타이 dash then 루나 double jump in the air: 6-tile gap onto a 4-tile ledge
// Tiles: '.' empty, '#' ground, '=' block, 'X' cracked wall (타이), 'V' cracked floor (곰비),
//        '^' spikes, ',' back wall (not solid)
//        'I' ice (타이 and 루나 slide, 곰비 does not), '>' '<' conveyor belts, 'v' ceiling spikes
// World 2 and 3 metrics: spring +5 tiles, 곰비's pound on a spring +8 tiles; an updraft lifts 타이 and 루나.
const SOLID = { '#': 1, '=': 1, X: 1, V: 1, I: 1, '>': 1, '<': 1 };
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
    // helper platform (w tiles at tx, ty): appears after two falls between columns from and to
    aid(tx, ty, w, from, to) { b.ents.push({ type: 'aid', x: tx * TS, y: ty * TS, tx, ty, w, from, to, n: 0, on: false, alive: true }); },
    spring(tx, ty) { return b.E('spring', tx, ty, { t: 0 }); },
    // icicle hanging under the solid tile at (tx, ty - 1); it falls when a friend walks below
    icicle(tx, ty, o = {}) { const e = { type: 'icicle', x: tx * TS + 8, y: ty * TS + 14, hy: ty * TS + 14, st: 'idle', t: 0, vy: 0, alive: true, ...o }; b.ents.push(e); return e; },
    hopper(tx, ty, o = {}) { return b.E('hopper', tx, ty, { dir: -1, vy: 0, t: 0, ...o }); },
    // vertical laser gate in column tx from row y0 to row y1; off for `off` frames, then on for `on` frames
    laser(tx, y0, y1, o = {}) { const e = { type: 'laser', x: tx * TS + 8, y0: y0 * TS, y1: (y1 + 1) * TS, y: (y1 + 1) * TS, on: 70, off: 110, phase: 0, alive: true, ...o }; b.ents.push(e); return e; },
    // updraft: 2 tiles wide, standing on the floor at row ty, h tiles tall
    fan(tx, ty, h) { const e = { type: 'fan', x: (tx + 1) * TS, y: (ty + 1) * TS, w: 2 * TS, h, alive: true }; b.ents.push(e); return e; },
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
      b.aid(65, 7, 2, 63, 68);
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
      b.aid(49, 6, 2, 47, 52);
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
      b.aid(101, 11, 7, 99, 109);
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
      b.aid(74, 9, 3, 72, 77);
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
  // ======================= World 2: the snow mountain =======================
  {
    id: '2-1', w: 152, theme: 'snow', music: 'snow',
    name: { ko: '눈 내리는 언덕', en: 'The Snowy Hill' },
    hints: {
      ko: ['얼음 위에서는 미끄러진다!\n곰비는 무거워서 미끄러지지 않는다.', '스프링을 밟으면 높이 튀어 오른다.', '더 높은 벽: 곰비로 스프링에서 튀어 오른 뒤\n공중에서 {A} 내려찍기! 훨씬 높이 튄다.', '절벽 위로 루나의 2단 점프! 그다음 멀리 뛰어\n{J}를 길게 눌러 끝까지 활공하자.'],
      en: ['Ice is slippery!\nGombi is heavy and does not slide.', 'Step on a spring to bounce high.', 'A higher wall: bounce on the spring as Gombi,\nthen pound with {A} in the air. You fly much higher.', 'Up the cliff with Luna\'s double jump! Then leap\nand hold {J} to glide all the way.'],
    },
    hintsTouch: {
      ko: { 2: '더 높은 벽: 곰비로 스프링에서 튀어 오른 뒤\n공중에서 곰비 버튼을 한 번 더! 훨씬 높이 튄다.' },
      en: { 2: 'A higher wall: bounce on the spring as Gombi,\nthen tap Gombi again in the air. You fly much higher.' },
    },
    build(b) {
      b.fill(0, 32, 11, 12, '#');
      b.E('sign', 4, 10, { hint: 0 });
      b.stars(7, 9, 10);
      b.fill(13, 22, 11, 11, 'I');
      b.E('robot', 18, 10);
      b.stars(14, 16, 10); b.stars(20, 21, 10);
      b.set(26, 10, '^');
      b.stars(25, 27, 8);
      b.E('sign', 28, 10, { hint: 1 });
      b.spring(31, 10);
      b.stars(31, 31, 7); b.stars(31, 31, 5);
      b.fill(33, 44, 6, 12, '#');
      b.E('flag', 35, 5);
      b.stars(36, 38, 5);
      b.E('robot', 40, 5);
      b.E('snack', 43, 5);
      b.arc(45, 4, 7);
      b.aid(47, 6, 3, 45, 51);
      b.fill(52, 66, 6, 12, '#');
      b.fill(55, 62, 6, 6, 'I');
      b.stars(56, 57, 5); b.stars(60, 61, 5);
      b.hopper(59, 5);
      b.fill(64, 65, 2, 2, '=');
      b.mark(63, 3, 5);
      b.E('dol', 65, 1);
      b.fill(67, 151, 11, 12, '#');
      b.E('flag', 69, 10);
      b.E('sign', 71, 10, { hint: 2 });
      b.spring(74, 10);
      b.stars(74, 74, 6); b.stars(74, 74, 3);
      b.fill(76, 86, 3, 10, '#');
      b.stars(77, 79, 2);
      b.hopper(82, 2);
      b.E('snack', 85, 2);
      b.fill(90, 97, 11, 11, 'I');
      b.E('robot', 92, 10);
      b.hopper(95, 10);
      b.stars(91, 93, 9); b.stars(96, 97, 9);
      b.set(99, 10, '^'); b.set(100, 10, '^');
      b.E('flag', 102, 10);
      b.fill(105, 106, 0, 7, '=');
      b.fill(105, 106, 8, 10, 'X');
      b.E('robot', 109, 10);
      b.E('flag', 112, 10);
      b.E('sign', 114, 10, { hint: 3 });
      b.fill(118, 122, 7, 12, '#'); // 루나: 4-tile cliff, then a long glide down over the clouds
      b.mark(117, 8, 10);
      b.stars(119, 121, 6);
      b.fill(123, 132, 11, 12, '.');
      b.E('star', 124, 4); b.E('star', 126, 4); b.E('star', 128, 5); b.E('star', 130, 6); b.E('star', 132, 8);
      b.aid(125, 10, 5, 123, 132);
      b.E('robot', 140, 10);
      b.stars(141, 143, 10);
      b.E('goal', 146, 10);
      b.fill(151, 151, 0, 10, '=');
    },
  },
  {
    id: '2-2', w: 150, theme: 'icecave', music: 'cave',
    name: { ko: '고드름 동굴', en: 'The Icicle Cave' },
    hints: {
      ko: ['고드름 밑에 오래 있으면 떨어진다!\n곰비의 쿵이나 루나의 회전으로 미리 떨어뜨릴 수 있다.', '선반이 높다. 곰비로 스프링에서 튄 뒤 공중에서 쿵!', '타이로 뛰어 돌진한 뒤,\n공중에서 {S} 루나로 교대해 한 번 더 점프!', '얼음 계단은 루나의 2단 점프로 오르자.\n꼭대기에서 {J}를 길게 눌러 가시밭을 활공!'],
      en: ['Icicles fall if you wait under them!\nGombi\'s pound or Luna\'s spin drops them early.', 'A high shelf. Bounce on the spring as Gombi, then pound in the air!', 'Jump and dash as Tai, then swap to Luna\nin mid-air with {S} and jump once more!', 'Climb the ice steps with Luna\'s double jump.\nFrom the top, hold {J} and glide over the spikes!'],
    },
    hintsTouch: {
      ko: { 2: '타이로 뛰어 돌진한 뒤, 공중에서 루나 버튼!\n교대와 점프가 한 번에 나간다.' },
      en: { 2: 'Jump and dash as Tai, then tap Luna in mid-air!\nThe swap and the jump happen at once.' },
    },
    build(b) {
      b.fill(0, 149, 0, 1, '#');
      b.fill(0, 149, 11, 12, '#');
      b.E('sign', 3, 10, { hint: 0 });
      b.fill(7, 15, 2, 5, '#');
      b.icicle(9, 6); b.icicle(12, 6); b.icicle(14, 6);
      b.E('robot', 12, 10);
      b.stars(9, 10, 10); b.stars(13, 14, 10);
      b.stars(17, 19, 10);
      b.icicle(20, 2); b.icicle(22, 2);
      for (let x = 23; x <= 31; x++) b.set(x, 10, '^');
      b.plat(23, 9, 3, { ax: 96, period: 260 });
      b.arc(25, 7, 5);
      b.E('flag', 34, 10);
      b.E('sign', 37, 10, { hint: 1 });
      b.spring(41, 10);
      b.stars(41, 41, 7); b.stars(41, 41, 4);
      b.fill(43, 56, 5, 10, '#');
      b.stars(44, 46, 4);
      b.hopper(49, 4);
      b.fill(51, 55, 6, 9, ',');
      b.set(52, 5, 'V'); b.set(53, 5, 'V');
      b.fill(56, 56, 8, 9, 'X');
      b.E('dol', 54, 9);
      b.stars(51, 52, 9);
      b.E('snack', 55, 4);
      b.E('flag', 59, 10);
      b.fill(60, 72, 2, 4, '#');
      b.icicle(63, 5); b.icicle(66, 5); b.icicle(69, 5);
      b.E('robot', 64, 10); b.E('robot', 68, 10);
      b.stars(62, 62, 10); b.stars(65, 67, 10); b.stars(70, 70, 10);
      b.fill(74, 83, 11, 11, 'I');
      b.hopper(78, 10);
      b.E('robot', 81, 10);
      b.stars(75, 77, 9);
      b.fill(86, 87, 2, 7, '#');
      b.fill(86, 87, 8, 10, 'X');
      b.E('flag', 90, 10);
      b.E('sign', 92, 10, { hint: 2 });
      b.fill(95, 100, 11, 12, '.');
      b.arc(95, 8, 6);
      b.aid(97, 9, 3, 95, 100);
      b.fill(101, 115, 7, 10, '#');
      b.stars(103, 105, 6);
      b.E('robot', 107, 6);
      b.E('snack', 110, 6);
      b.E('flag', 112, 6);
      b.E('sign', 114, 6, { hint: 3 });
      b.fill(121, 126, 7, 10, '#'); // 루나: two high steps, then a glide under the low ceiling over the spikes
      b.mark(120, 8, 10);
      b.stars(121, 123, 6);
      b.mark(126, 5, 6);
      b.fill(127, 130, 4, 10, '#');
      b.stars(128, 129, 3);
      for (let x = 131; x <= 138; x++) b.set(x, 10, '^');
      b.E('star', 132, 4); b.E('star', 134, 6); b.E('star', 136, 7); b.E('star', 138, 8);
      b.E('robot', 143, 10);
      b.E('goal', 145, 10);
      b.fill(149, 149, 2, 10, '#');
    },
  },
  {
    id: '2-3', w: 128, theme: 'snow', music: 'snow',
    name: { ko: '얼음 징검다리', en: 'The Ice Stepping Stones' },
    hints: {
      ko: ['얼음 징검다리! 타이와 루나는 미끄러진다.\n자신 없으면 곰비로 건너자.', '아주 넓은 틈: 루나로 활공하다가\n공중에서 {T} 타이로 교대, {A} 돌진!', '곰비가 빨간 버튼을 쿵! 발판이 움직인다.', '버튼을 쿵! 문이 닫히기 전에 타이로 달리자.\n얼음이라 미끄럽다!'],
      en: ['Ice stepping stones! Tai and Luna slide.\nIf you are not sure, cross as Gombi.', 'A very wide gap: glide as Luna, then swap\nto Tai in mid-air with {T} and dash with {A}!', 'Pound the red button as Gombi. The platform starts to move.', 'Pound the button, then run as Tai before the door closes.\nThe ice is slippery!'],
    },
    hintsTouch: {
      ko: { 1: '아주 넓은 틈: 루나로 활공하다가 공중에서 타이 버튼!\n교대와 돌진이 한 번에 나간다.' },
      en: { 1: 'A very wide gap: glide as Luna, then tap Tai in mid-air!\nThe swap and the dash happen at once.' },
    },
    build(b) {
      b.fill(0, 8, 11, 12, '#');
      b.E('sign', 3, 10, { hint: 0 });
      b.stars(5, 7, 10);
      b.fill(11, 14, 10, 10, 'I'); b.stars(12, 13, 9);
      b.fill(17, 20, 9, 9, 'I'); b.stars(18, 19, 8);
      b.fill(23, 26, 10, 10, 'I'); b.stars(24, 25, 9);
      b.fill(29, 50, 11, 12, '#');
      b.E('flag', 31, 10);
      b.fill(32, 33, 3, 3, '=');
      b.E('dol', 32, 2);
      b.spring(35, 10);
      b.stars(35, 35, 7); b.stars(35, 35, 5);
      b.fill(37, 50, 6, 10, '#');
      b.stars(38, 39, 5);
      b.hopper(42, 5);
      b.stars(43, 44, 5);
      b.E('flag', 46, 5);
      b.E('sign', 48, 5, { hint: 1 });
      b.arc(51, 4, 6); b.arc(57, 3, 5);
      b.aid(53, 6, 7, 51, 61);
      b.fill(62, 75, 6, 12, '#');
      b.fill(65, 72, 6, 6, 'I');
      b.E('drone', 68, 3, { ax: 30, ay: 0, period: 170 });
      b.stars(66, 67, 5); b.stars(70, 71, 5);
      b.E('snack', 74, 5);
      b.fill(76, 127, 11, 12, '#');
      b.E('flag', 78, 10);
      b.E('sign', 80, 10, { hint: 2 });
      b.E('button', 82, 10, { id: 1, target: 'plat' });
      for (let x = 86; x <= 95; x++) b.set(x, 10, '^');
      b.plat(83, 9, 3, { ax: 160, period: 340, id: 1 });
      b.stars(87, 93, 7);
      b.E('flag', 97, 10);
      b.E('sign', 98, 10, { hint: 3 });
      b.E('button', 100, 10, { id: 2, target: 'door', time: 200 });
      b.fill(102, 109, 11, 11, 'I');
      b.stars(104, 108, 10);
      b.E('door', 112, 10, { id: 2, h: 64, open: 0, timer: 0 });
      b.fill(112, 112, 2, 6, '=');
      b.E('robot', 115, 10);
      b.stars(116, 118, 10);
      b.E('goal', 122, 10);
      b.fill(127, 127, 0, 10, '=');
    },
  },
  {
    id: 'BOSS 2', w: 24, theme: 'icecave', music: 'boss', boss: true,
    name: { ko: '대왕 제설 로봇', en: 'The Giant Snow Plow Robot' },
    hints: { ko: [], en: [] },
    build(b) {
      b.fill(0, 23, 0, 0, '=');
      b.fill(0, 0, 0, 10, '=');
      b.fill(23, 23, 0, 10, '=');
      b.fill(0, 23, 11, 12, '=');
      for (const tx of [5, 9, 14, 18]) b.icicle(tx, 1, { big: true, quiet: true });
      b.start = { x: 3 * TS + 8, y: 11 * TS };
      b.E('boss', 19, 10, { kind: 1, st: 'intro', t: 0, dir: -1, hp: 6, phase: 1, flash: 0, order: ['gombi', 'tai', 'luna'] });
    },
  },
  // ======================= World 3: the star factory =======================
  {
    id: '3-1', w: 150, theme: 'factory', music: 'factory',
    name: { ko: '별 공장 입구', en: 'The Star Factory Gate' },
    hints: {
      ko: ['움직이는 바닥! 화살표 방향으로 밀려 간다.', '빨간 빛은 뜨겁다!\n깜빡이다가 꺼졌을 때 지나가자.', '곰비가 버튼을 쿵! 문이 닫히기 전에 타이로 달리자.\n바닥이 반대로 움직이니 돌진을 쓰자.', '루나로 높은 곳에 오르자. 빨간 빛이 꺼지면\n멀리 뛰어 {J}를 길게 눌러 활공!'],
      en: ['A moving floor! It carries you along the arrows.', 'The red beam is hot!\nPass when it blinks and goes out.', 'Pound the button, then run as Tai before the door closes.\nThe floor moves against you, so use the dash.', 'Climb up as Luna. When the red beam goes out,\nleap and hold {J} to glide across!'],
    },
    build(b) {
      b.fill(0, 149, 0, 0, '=');
      b.fill(0, 65, 11, 12, '#');
      b.E('sign', 3, 10, { hint: 0 });
      b.stars(6, 8, 10);
      b.fill(11, 20, 11, 11, '>');
      b.E('robot', 17, 10);
      b.stars(12, 15, 9);
      b.fill(21, 23, 11, 12, '.'); b.arc(21, 8, 3); // the belt runs towards a pit
      b.fill(25, 34, 11, 11, '<');
      b.E('robot', 28, 10); b.E('robot', 33, 10);
      b.fill(29, 31, 7, 7, '=');
      b.mark(28, 8, 10);
      b.E('dol', 30, 6);
      b.stars(26, 27, 9);
      b.E('flag', 36, 10);
      b.E('sign', 38, 10, { hint: 1 });
      b.laser(41, 1, 10, { phase: 0 });
      b.fill(43, 44, 11, 12, '.'); b.stars(43, 44, 8); // a pit between two laser gates
      b.laser(47, 1, 10, { phase: 60 });
      b.fill(49, 58, 11, 11, '>');
      b.laser(54, 1, 10, { phase: 20 });
      b.stars(50, 52, 9); b.stars(56, 57, 9);
      b.E('flag', 61, 10);
      b.E('snack', 63, 10);
      b.plat(66, 11, 3, { ax: 96, period: 250 });
      b.arc(67, 8, 7);
      b.fill(75, 149, 11, 12, '#');
      b.fill(78, 88, 11, 11, '<');
      b.hopper(81, 10); b.hopper(86, 10);
      b.stars(79, 80, 9); b.stars(83, 84, 9);
      b.fill(90, 91, 1, 7, '=');
      b.fill(90, 91, 8, 10, 'X');
      b.E('flag', 93, 10);
      b.E('sign', 95, 10, { hint: 2 });
      b.E('button', 97, 10, { id: 1, target: 'door', time: 210 });
      b.fill(99, 107, 11, 11, '<');
      b.stars(101, 105, 10);
      b.E('door', 109, 10, { id: 1, h: 64, open: 0, timer: 0 });
      b.fill(109, 109, 1, 6, '=');
      b.stars(111, 112, 10);
      b.E('flag', 113, 10);
      b.E('sign', 115, 10, { hint: 3 });
      b.fill(119, 123, 7, 12, '#'); // 루나: 4-tile cliff, then a glide through the laser gate while it is off
      b.mark(118, 8, 10);
      b.stars(120, 122, 6);
      b.fill(124, 132, 11, 12, '.');
      b.laser(128, 1, 10, { phase: 0, on: 60, off: 130 });
      b.E('star', 125, 4); b.E('star', 127, 5); b.E('star', 130, 6); b.E('star', 132, 8);
      b.aid(126, 10, 5, 124, 132);
      b.hopper(139, 10);
      b.stars(140, 142, 10);
      b.E('goal', 144, 10);
      b.fill(149, 149, 1, 10, '=');
    },
  },
  {
    id: '3-2', w: 124, theme: 'factory', music: 'factory',
    name: { ko: '바람 통로', en: 'The Wind Tunnel' },
    hints: {
      ko: ['바람을 타면 위로 떠오른다!\n곰비는 무거워서 뜨지 않는다.', '바람 위에 가시가 있다!\n뜨지 않는 곰비로 걸어서 지나가자.', '아주 높은 벽은 바람을 타고 넘자.\n타이나 루나로 바꿔야 뜬다.', '곰비가 버튼을 쿵! 바람이 켜진다.'],
      en: ['An updraft lifts you up!\nGombi is too heavy to be lifted.', 'Spikes above the wind!\nWalk through as Gombi, who is not lifted.', 'Ride the wind over the very high wall.\nOnly Tai and Luna are lifted.', 'Pound the button as Gombi. The wind turns on.'],
    },
    build(b) {
      b.fill(0, 123, 11, 12, '#');
      b.E('sign', 3, 10, { hint: 0 });
      b.fill(7, 8, 3, 3, '=');
      b.E('dol', 7, 2);
      b.stars(9, 9, 3);
      b.fan(10, 10, 9);
      b.stars(10, 11, 7); b.stars(10, 11, 4);
      b.fill(13, 24, 4, 10, '#');
      b.stars(14, 16, 3);
      b.E('robot', 19, 3);
      b.stars(21, 23, 3);
      b.E('flag', 27, 10);
      b.E('sign', 28, 10, { hint: 1 });
      b.fill(30, 37, 3, 4, '=');
      for (let x = 30; x <= 37; x++) b.set(x, 5, 'v');
      b.fan(31, 10, 6); b.fan(33, 10, 6); b.fan(35, 10, 6);
      b.stars(32, 35, 10);
      b.fill(39, 40, 11, 12, '.');
      b.E('robot', 42, 10);
      b.hopper(44, 10);
      b.E('flag', 46, 10);
      b.E('sign', 47, 10, { hint: 2 });
      b.fan(49, 10, 10);
      b.fill(51, 57, 2, 10, '#');
      b.stars(49, 50, 6); b.stars(49, 50, 3);
      b.stars(52, 54, 1);
      b.E('snack', 56, 1);
      b.fan(60, 10, 7); b.fan(64, 10, 7);
      b.stars(60, 61, 6); b.stars(64, 65, 5);
      b.fill(62, 63, 11, 12, '.'); b.fill(67, 79, 11, 12, '.'); // only the wind leads on
      b.fill(67, 80, 5, 5, '=');
      b.stars(68, 70, 4);
      b.E('drone', 74, 1, { ax: 0, ay: 12, period: 150 });
      b.stars(77, 79, 4);
      b.laser(77, 1, 4, { phase: 30 });
      b.E('flag', 83, 10);
      b.fill(85, 93, 11, 11, '>');
      b.fill(92, 97, 3, 4, '=');
      for (let x = 92; x <= 97; x++) b.set(x, 5, 'v');
      b.fan(94, 10, 6);
      b.stars(87, 90, 9);
      b.E('flag', 99, 10);
      b.E('sign', 100, 10, { hint: 3 });
      b.E('button', 102, 10, { id: 1, target: 'fan' });
      b.fan(105, 10, 9).off = true;
      b.ents[b.ents.length - 1].id = 1;
      b.fill(107, 123, 3, 10, '#');
      b.stars(105, 106, 6); b.stars(105, 106, 3);
      b.stars(109, 111, 2);
      b.hopper(112, 2); b.E('robot', 115, 2);
      b.E('goal', 118, 2);
      b.fill(123, 123, 0, 2, '=');
    },
  },
  {
    id: '3-3', w: 140, theme: 'core', music: 'factory',
    name: { ko: '별 기계로 가는 길', en: 'The Road to the Star Machine' },
    hints: {
      ko: ['마지막 길! 세 친구의 힘을 모두 쓰자.', '아주 넓은 틈: 루나로 활공하다가\n공중에서 {T} 타이로 교대, {A} 돌진!', '바람 위에 가시! 곰비로 지나가서,\n스프링에서 튄 뒤 공중에서 {A} 쿵!'],
      en: ['The last road! Use the power of all three friends.', 'A very wide gap: glide as Luna, then swap\nto Tai in mid-air with {T} and dash with {A}!', 'Spikes above the wind! Walk through as Gombi,\nthen bounce on the spring and pound with {A} in the air.'],
    },
    hintsTouch: {
      ko: { 1: '아주 넓은 틈: 루나로 활공하다가 공중에서 타이 버튼!\n교대와 돌진이 한 번에 나간다.', 2: '바람 위에 가시! 곰비로 지나가서,\n스프링에서 튄 뒤 공중에서 곰비 버튼을 한 번 더!' },
      en: { 1: 'A very wide gap: glide as Luna, then tap Tai in mid-air!\nThe swap and the dash happen at once.', 2: 'Spikes above the wind! Walk through as Gombi,\nthen bounce on the spring and tap Gombi again in the air.' },
    },
    build(b) {
      b.fill(0, 139, 0, 0, '=');
      b.fill(0, 24, 11, 12, '#');
      b.E('sign', 3, 10, { hint: 0 });
      b.stars(5, 7, 10);
      b.fill(9, 18, 11, 11, '>');
      b.laser(13, 1, 10, { phase: 0 });
      b.laser(17, 1, 10, { phase: 0 });
      b.stars(10, 11, 9); b.stars(15, 15, 9);
      b.E('flag', 21, 10);
      b.arc(25, 7, 7);
      b.aid(27, 11, 3, 25, 31);
      b.fill(32, 76, 11, 12, '#');
      b.fill(36, 37, 1, 7, '=');
      b.fill(36, 37, 8, 10, 'X');
      b.hopper(40, 10); b.hopper(43, 10);
      b.stars(39, 42, 9);
      b.fill(43, 44, 3, 3, '=');
      b.E('dol', 43, 2);
      b.stars(45, 45, 3);
      b.fan(46, 10, 9);
      b.stars(46, 47, 7); b.stars(46, 47, 4);
      b.fill(49, 60, 4, 10, '#');
      b.fill(52, 58, 4, 4, 'I');
      b.E('robot', 55, 3);
      b.stars(50, 51, 3); b.stars(56, 58, 3);
      b.E('snack', 59, 3);
      b.E('flag', 63, 10);
      b.E('robot', 67, 10);
      b.stars(68, 70, 10);
      b.E('flag', 73, 10);
      b.E('sign', 74, 10, { hint: 1 });
      b.arc(77, 8, 6); b.arc(83, 7, 5);
      b.aid(79, 11, 7, 77, 87);
      b.fill(88, 139, 11, 12, '#');
      b.hopper(91, 10);
      b.E('snack', 93, 10);
      b.E('drone', 96, 8, { ax: 26, ay: 0, period: 160 });
      b.E('flag', 99, 10);
      b.E('sign', 100, 10, { hint: 2 });
      b.fill(102, 109, 3, 4, '=');
      for (let x = 102; x <= 109; x++) b.set(x, 5, 'v');
      b.fan(103, 10, 6); b.fan(105, 10, 6); b.fan(107, 10, 6);
      b.stars(104, 107, 10);
      b.spring(112, 10);
      b.stars(112, 112, 6); b.stars(112, 112, 3);
      b.fill(114, 139, 3, 10, '#');
      b.stars(115, 117, 2);
      b.laser(120, 1, 2, { phase: 0, on: 60, off: 100 });
      b.stars(121, 123, 2);
      b.laser(125, 1, 2, { phase: 80, on: 60, off: 100 });
      b.E('robot', 128, 2);
      b.E('goal', 133, 2);
      b.fill(139, 139, 1, 2, '=');
    },
  },
  {
    id: 'BOSS 3', w: 24, theme: 'core', music: 'final', boss: true,
    name: { ko: '폭주하는 별 기계', en: 'The Runaway Star Machine' },
    hints: { ko: [], en: [] },
    build(b) {
      b.fill(0, 23, 0, 0, '=');
      b.fill(0, 0, 0, 10, '=');
      b.fill(23, 23, 0, 10, '=');
      b.fill(0, 23, 11, 12, '=');
      b.E('pylon', 2, 10, { n: 0 });
      b.E('pylon', 21, 10, { n: 1 });
      b.E('bbutton', 7, 10, { n: 0, up: 0, used: false });
      b.E('bbutton', 16, 10, { n: 1, up: 0, used: false });
      b.fan(4, 10, 9).off = true;
      b.fan(18, 10, 9).off = true;
      b.start = { x: 11 * TS + 8, y: 11 * TS };
      b.E('boss', 11, 2, { kind: 2, st: 'intro', t: 0, dir: 1, hp: 6, phase: 1, flash: 0, order: ['tai', 'gombi', 'luna'] });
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
