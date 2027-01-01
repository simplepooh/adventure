// Rules only: no drawing, no timers. The balance bot (tools/sim.cjs) plays this same file.
const Eng = (() => {
  const DEFS = [
    { key: 'cleaner', name: '이빨 청소기', hp: 46, m: [[10, 1], [8, 1, 0, 0, 1], [13, 1]] },
    { key: 'drone', name: '택배 드론', hp: 21, m: [[6, 1], [3, 2]] },
    { key: 'kettle', name: '폭주 주전자', hp: 44, m: [[0, 1, 6, 2], [11, 1], [6, 2]] },
    { key: 'heater', name: '심술 난로', hp: 66, m: [[0, 1, 10], [23, 1], [10, 1]] },
    { key: 'vending', name: '화난 자판기', hp: 70, m: [[5, 3], [13, 1], [8, 1, 9]] },
    { key: 'mini', name: '자명종 거미', hp: 24, m: [[6, 1], [8, 1], [0, 1, 5, 1]] },
    { key: 'fan', name: '외눈 선풍기', hp: 68, m: [[4, 4], [11, 1, 0, 0, 1], [0, 1, 0, 3]] },
    { key: 'guard', name: '자물쇠 대장', hp: 106, m: [[14, 1], [7, 2], [0, 1, 12, 3]] },
    { key: 'signal', name: '건널목 차단기', hp: 49, m: [[0, 1, 7, 0, 0, 1], [14, 1]] },
    { key: 'boss', name: '강철 청소부', hp: 156, big: 1, sub: '공장을 갈아엎는 돌격형 기계', m: [[11, 1, 0, 0, 2], [5, 3], [0, 1, 14, 2], [22, 1], [9, 1, 0, 0, 0, 1]] },
    { key: 'welder', name: '용접 로봇', hp: 42, m: [[9, 1], [4, 3], [0, 1, 6, 2]] },
    { key: 'drum', name: '도화선 드럼통', hp: 50, m: [[0, 1, 6], [4, 1, 6], [22, 1]] },
    { key: 'magnet', name: '자석 크레인', hp: 66, m: [[8, 1, 0, 0, 0, 0, { dr: 1 }], [15, 1], [6, 2]] },
    { key: 'repair', name: '공구 상자 로봇', hp: 32, m: [[0, 1, 0, 0, 0, 0, { heal: 7 }], [8, 1]] },
    { key: 'volt', name: '고압 변압기', hp: 88, th: 2, m: [[10, 1], [0, 1, 10, 2], [5, 3]] },
    { key: 'reactor', name: '폭주 발전기', hp: 168, big: 1, sub: '터지기 직전의 심장', m: [[10, 1], [6, 2, 6], [0, 1, 8, 2], [32, 1, 0, 0, 0, 0, { brk: 25 }]] },
    { key: 'carrier', name: '고래 비행선', hp: 118, big: 1, lead: 1, sub: '하늘을 막은 지휘선', m: [[8, 1], [4, 3], [0, 1, 8, 1, 0, 0, { call: 1 }], [15, 1]] },
    { key: 'pod', name: '외눈 호위기', hp: 13, m: [[4, 1], [3, 2]] },
    // act 2
    { key: 'claw', name: '집게손 뽑기통', hp: 94, m: [[9, 1, 0, 0, 0, 0, { grab: 16 }], [19, 1], [7, 2, 8]] },
    { key: 'horse', name: '철갑 목마', hp: 84, ar: 4, m: [[10, 2], [0, 1, 9, 2], [23, 1]] },
    { key: 'bumper', name: '범퍼카 돌격대', hp: 40, m: [[7, 1, 0, 2], [9, 1, 0, 2], [6, 1, 6, 2]] },
    { key: 'cup', name: '뱅뱅 찻잔', hp: 25, m: [[10, 1], [6, 2], [0, 1, 0, 0, 0, 0, { dizzy: 1 }]] },
    { key: 'tin', name: '양철 북치기', hp: 88, beat: 3, m: [[12, 1], [7, 2, 7], [17, 1]] },
    { key: 'firebox', name: '도화선 폭죽 상자', hp: 64, m: [[7, 1], [0, 1, 8], [36, 1, 0, 0, 0, 0, { boom: 1 }]] },
    { key: 'mirror', name: '거꾸로 거울', hp: 80, mir: 1, m: [[20, 1], [11, 1, 6]] },
    { key: 'striker', name: '힘자랑 망치', hp: 126, ar: 5, m: [[16, 1], [0, 1, 10, 2], [36, 1, 0, 0, 0, 0, { brk: 24 }], [8, 2]] },
    { key: 'train', name: '유령 열차', hp: 64, lead: 1, cover: 1, m: [[13, 1], [5, 3], [0, 1, 8, 2], [19, 1]] },
    { key: 'wagon', name: '유령 객차', hp: 26, m: [[6, 1], [0, 1, 0, 0, 0, 0, { heal: 4 }], [4, 2]] },
    { key: 'wheel', name: '대관람차 「밤의 눈」', hp: 258, big: 1, li: 5, sub: '공원을 내려다보는 외눈', m: [[6, 1, 0, 0, 0, 0, { bulbs: 1 }], [20, 1, 8], [7, 1, 0, 0, 0, 0, { bulbs: 1 }], [0, 1, 12, 2, 0, 0, { spin: 4 }]] },
    { key: 'coaster', name: '롤러코스터 「강철 용」', hp: 214, big: 1, sub: '선로를 물어뜯는 열차', m: [[6, 3, 0, 0, 0, 0, { far: 1 }], [0, 1, 9, 2, 0, 0, { far: 1 }], [25, 1, 0, 0, 0, 0, { near: 1 }]] },
  ];
  // things that last for the whole run
  const RELICS = [
    ['lunch', 'C', '비상 도시락', '전투에서 이길 때마다 기운을 4 더 회복'],
    ['ruler', 'C', '계산 자', '전투가 시작되면 계산 6'],
    ['icepack', 'C', '얼음 주머니', '전투가 시작되면 모든 상대에게 냉각 5'],
    ['screen', 'C', '접이식 방패', '첫 턴에 보호막 8'],
    ['cord', 'C', '이음줄', '전투마다 처음 이어받기를 하면 별빛 1'],
    ['metro', 'U', '박자 장치', '매 턴 셋째 카드를 쓰면 보호막 2'],
    ['radio', 'U', '무전기', '이어받기를 할 때마다 보호막 1'],
    ['cell', 'C', '예비 건전지', '첫 턴에 별빛 1'],
    ['lens', 'C', '확대경', '첫 턴에 카드 3장 더 뽑기'],
    ['glove', 'C', '자석 장갑', '전투에서 이길 때마다 부품 14개 더'],
    ['filter', 'C', '진공 필터', '방해 카드를 뽑으면 카드 1장 더 뽑기'],
    ['boots', 'C', '튼튼한 장화', '최대 기운 +10'],
    ['coolant', 'U', '냉매 탱크', '카드로 거는 냉각 +1. 공격을 막고 남은 냉각은 사라지지 않음'],
    ['abacus', 'C', '이중 계산기', '계산을 얻을 때마다 계산 4 더'],
    ['grinder', 'U', '발톱 연마기', '타이의 공격 피해 +2'],
    ['brace', 'U', '배낭 버팀대', '매 턴 처음 쓰는 곰비의 카드에 보호막 2'],
    ['snowpin', 'U', '눈꽃 배지', '매 턴 처음 쓰는 루나의 카드에 모든 상대 냉각 1'],
    ['trio', 'U', '셋이서 배지', '한 턴에 세 친구가 모두 카드를 쓰면 별빛 1'],
    ['spring', 'C', '되감는 태엽', '턴을 끝낼 때 남은 별빛 1마다 보호막 8'],
    ['cutter', 'U', '보호막 절단기', '상대가 얻는 보호막이 절반이 됨'],
    ['siren', 'U', '비상 경보기', '기운이 절반 이하면 매 턴 보호막 3'],
    ['star4', 'R', '깜빡이는 별', '세 턴마다 별빛 1과 카드 1장'],
    ['echo', 'R', '메아리 방패', '내 턴이 시작될 때 보호막이 남음 (최대 12)'],
    ['heart', 'R', '태엽 심장', '한 판에 한 번, 쓰러지는 대신 기운 20으로 버팀'],
    ['pack', 'R', '여섯 칸 배낭', '매 턴 카드 1장 더 뽑기'],
    // opened by experience
    ['marker', 'C', '빨간 색연필', '첫 턴에 모든 상대에게 빈틈 3'],
    ['thermos', 'C', '보온병', '정비하는 곳에 들어갈 때마다 기운 12 회복'],
    ['coupon', 'U', '단골 도장판', '고물상의 카드와 발명품이 40% 싸짐'],
    ['stick', 'U', '응원봉', '팀 카드를 쓸 때마다 보호막 6'],
    ['whistle', 'U', '출발 호루라기', '강적과 보스 전투의 첫 턴에 별빛 1과 카드 1장'],
    ['sand', 'R', '모래시계', '세 턴마다 모든 상대에게 피해 15'],
    ['pass', 'C', '자유 이용권', '사건이 생길 때마다 부품 25개'],
    ['glow', 'U', '야광 막대', '강적을 쓰러뜨리면 무작위 카드 1장 강화'],
    ['gear', 'R', '회전 톱니', '덱을 다시 섞을 때마다 별빛 1'],
    // from the boss of act 1: strong, but each has its price
    ['bstar', 'B', '넷째 별빛', '매 턴 별빛 1 더. 대신 정비하는 곳에서 기운을 회복할 수 없음'],
    ['bbag', 'B', '커다란 배낭', '매 턴 카드 2장 더 뽑기. 대신 전투가 시작될 때 덱에 먼지 1장이 섞임'],
    ['bice', 'B', '휴대용 냉동고', '내 턴이 시작될 때마다 모든 상대에게 냉각 3. 대신 첫 턴에 카드 2장 적게 뽑음'],
    ['bgold', 'B', '황금 톱니', '부품 200개와 최대 기운 +12. 대신 고물상에서 카드를 뺄 수 없음'],
    ['bstamp', 'B', '강화 도장', '무작위 카드 7장을 강화함. 대신 최대 기운 -5'],
    ['brecv', 'B', '신호 수신기', '매 턴 처음 이어받기를 하면 별빛 1. 대신 모든 상대가 힘 1을 갖고 시작함'],
  ].map(([id, r, n, d]) => ({ id, r, n, d }));
  const RL = {}; RELICS.forEach(x => { RL[x.id] = x; });
  const has = (s, id) => s.rel.includes(id);
  const LEVELS = { easy: { n: '쉬움', hp: 0.98, dmg: 1.20 }, normal: { n: '보통', hp: 1.12, dmg: 1.32 }, hard: { n: '어려움', hp: 1.24, dmg: 1.44 } };
  // what each step of experience opens; nothing that was open before is locked
  const STEPS = [
    { need: 110, k: 'cards', ids: ['G15', 'T15', 'L15'] }, { need: 160, k: 'rel', ids: ['marker', 'thermos', 'coupon'] },
    { need: 220, k: 'cards', ids: ['G16', 'T16', 'L16'] }, { need: 280, k: 'gift', ids: [6, 7, 8] },
    { need: 340, k: 'cards', ids: ['G17', 'T17', 'S07'] }, { need: 400, k: 'rel', ids: ['stick', 'whistle', 'sand'] },
    { need: 460, k: 'cards', ids: ['G18', 'T18', 'L17'] }, { need: 520, k: 'cards', ids: ['G19', 'L18', 'S08'] },
    { need: 560, k: 'cards', ids: ['G20', 'T19', 'L20'] }, { need: 600, k: 'rel', ids: ['pass', 'glow', 'gear'] },
    { need: 640, k: 'cards', ids: ['T20', 'L19', 'S09'] }, { need: 700, k: 'cards', ids: ['G21', 'S10'] },
  ];
  const LOCK = {}; STEPS.forEach((x, i) => x.ids.forEach(id => { LOCK[id] = i + 1; }));
  const open_ = (r, id) => (LOCK[id] || 0) <= (r.un || 0);
  const levelOf = xp => { let l = 0; for (const x of STEPS) { if (xp < x.need) break; xp -= x.need; l++; } return { lv: l, xp, need: STEPS[l] ? STEPS[l].need : 0 }; };
  const MAXHP = 72, HAND = 10, ENERGY = 3, DRAW = 5, WINHEAL = 4;
  const BY = {}; CARDS.forEach(c => { BY[c.id] = c; });
  BY.DUST = { id: 'DUST', o: 'X', t: 'X', r: 'X', n: '먼지', b: { c: 0, f: '', ops: [] }, junk: true, no: true };
  BY.WIRE = { id: 'WIRE', o: 'X', t: 'X', r: 'X', n: '엉킨 전선', b: { c: 1, f: 'O', ops: [] }, junk: true };
  BY.DUST.u = BY.DUST.b; BY.WIRE.u = BY.WIRE.b;

  // seeded random numbers; the state is one integer kept in the save, so a reload cannot change the luck
  function rnd(s) { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = s.seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const ri = (s, n) => Math.floor(rnd(s) * n);
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = ri(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const side = c => (c.up ? BY[c.id].u : BY[c.id].b);
  const needsTarget = c => side(c).ops.some(o => ['DMG', 'PCD', 'CHILL', 'MARK', 'STUN', 'SHAT'].includes(o[1]));
  const canPlay = (f, c) => !BY[c.id].no && cost(f, c) <= f.en;
  const cost = (f, c) => (side(c).f.includes('F') && f.used && f.used.length === 3 ? 1 : side(c).c);   // F: cheap once all three friends have moved
  const NONE = { dr: 0, heal: 0, brk: 0, call: 0, grab: 0, dizzy: 0, boom: 0, bulbs: 0, spin: 0, far: 0, near: 0 };
  const move = (f, e) => { const D = DEFS[e.def], m = D.mir ? D.m[f.lt && f.lt !== 'A' ? 1 : 0] : D.m[e.mv % D.m.length]; return { d: m[0], h: m[1] || 1, sh: m[2] || 0, str: m[3] || 0, dust: m[4] || 0, wire: m[5] || 0, ...NONE, ...m[6] }; };
  const need = (f, m) => (m.brk ? Math.round(m.brk * f.hm) : 0);
  function intent(f, e) {
    if (e.stun) return { d: 0, h: 1, sh: 0, str: 0, dust: 0, wire: 0, ...NONE, total: 0, net: 0, stun: true };
    const m = move(f, e), d = m.d ? Math.round(m.d * f.dm) + e.str : 0, h = m.bulbs ? e.li : m.h, total = d * h;
    return { ...m, d, h, total, net: Math.max(0, d - e.ch) * h };   // chill lowers every single hit
  }
  const incoming = f => f.e.reduce((a, e) => a + (e.hp > 0 ? intent(f, e).net : 0), 0);
  const alive = f => f.e.filter(e => e.hp > 0).length;

  function newFight(deck, defs, hp, lv, seed, rel = [], max = MAXHP, rev = false) {
    const L = LEVELS[lv];
    const f = { e: defs.map((d, i) => { const h = Math.round(DEFS[d].hp * L.hp); return { def: d, hp: h, max: h, sh: 0, ch: 0, str: 0, mv: defs.length > 1 && !DEFS[d].big ? i : 0, bk: 0, stun: 0, mk: 0, ar: DEFS[d].ar || 0, held: null, hb: 0, li: DEFS[d].li || 0 }; }),
      hp, max, rel, rev, dm: L.dmg, hm: L.hp, drain: 0, sh: 0, en: 0, calc: 0, played: 0, used: [], last: null, nextR: false, pw: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], lt: null, rl: 0, plans: [], twice: 0, next: [0, 0], lost: 0, hard: defs.some(d => DEFS[d].big || (GROUPS.E.some(g => g.includes(d)) || GROUPS2.E.some(g => g.includes(d)))),
      hand: [], draw: deck.map(c => ({ ...c })), disc: [], out: [], turn: 0, resh: false, seed, over: null, uid: deck.length, stat: { relay: 0, dmg: 0, cards: 0, maxTurn: 0 } };
    if (has(f, 'bbag')) f.draw.push({ id: 'DUST', up: false });
    f.draw.forEach((c, i) => { c.k = i; }); f.uid = f.draw.length; if (has(f, 'brecv')) f.e.forEach(e => { e.str = 1; });
    shuffle(f, f.draw);
    return f;
  }
  function drawCards(f, n, start, ev) {
    while (n-- > 0) {
      if (f.hand.length >= HAND) { ev.push({ t: 'full' }); return; }
      if (!f.draw.length) {
        if (!f.disc.length || (f.resh && !start)) return;
        if (!start) f.resh = true;
        f.draw = shuffle(f, f.disc); f.disc = []; ev.push({ t: 'shuffle' }); if (has(f, 'gear') && f.turn > 1) { f.en++; ev.push({ t: 'rel', id: 'gear' }, { t: 'energy', n: 1 }); }
      }
      const c = f.draw.pop(); f.hand.push(c); ev.push({ t: 'draw', k: c.k });
      if (BY[c.id].junk && has(f, 'filter')) { n++; ev.push({ t: 'rel', id: 'filter' }); }
    }
  }
  const shield = (f, n, ev) => { f.sh += n; ev.push({ t: 'shield', n }); };
  function addCalc(f, n, ev) { if (has(f, 'abacus')) n += 4; f.calc += n; ev.push({ t: 'calc', n }); }
  const chillAll = (f, n, ev) => f.e.forEach((e, i) => { if (e.hp > 0) { e.ch += n; ev.push({ t: 'chill', i, n }); } });
  // an opening: until the opponent acts, every blow of the friends does that much more
  const mark = (f, i, n, ev) => { const e = f.e[i]; if (e.hp > 0) { e.mk = (e.mk || 0) + n; ev.push({ t: 'mark', i, n }); } };
  const markAll = (f, n, ev) => f.e.forEach((e, i) => mark(f, i, n, ev));
  function startTurn(f) {
    const ev = [], first = f.turn === 0, use = id => { if (!has(f, id)) return false; ev.push({ t: 'rel', id }); return true; };
    f.turn++; const keep = Math.max(f.sh > 0 && use('echo') ? Math.min(12, f.sh) : 0, f.pw[11] ? Math.min(f.pw[11], f.sh >> 1) : 0); f.sh = keep; f.en = Math.max(0, ENERGY + (has(f, 'star4') && f.turn % 3 === 0 ? 1 : 0) + (has(f, 'bstar') ? 1 : 0) - f.drain); f.drain = 0; f.played = 0; f.used = []; f.last = null; f.nextR = false; f.resh = false; f.twice = 0; f.lc = null; f.lt = null; f.rl = 0; f.fa = 0; const nx = f.next || [0, 0]; f.next = [0, 0]; if (nx[0]) { f.en += nx[0]; ev.push({ t: 'energy', n: nx[0] }); }
    let n = DRAW + (has(f, 'pack') ? 1 : 0) + (has(f, 'bbag') ? 2 : 0) - (first && has(f, 'bice') ? 2 : 0) + (has(f, 'star4') && f.turn % 3 === 0 ? 1 : 0) + nx[1];
    if (f.turn % 3 === 0 && use('sand')) { f.e.forEach((e, i) => hit(f, i, 15, ev)); if (!alive(f)) { f.over = 'win'; return ev; } }
    if (first && f.hard && use('whistle')) { f.en++; n++; ev.push({ t: 'energy', n: 1 }); }
    if (first) { if (use('marker')) markAll(f, 3, ev); if (use('screen')) shield(f, 8, ev); if (use('ruler')) addCalc(f, 6, ev); if (use('icepack')) chillAll(f, 5, ev); if (use('cell')) { f.en++; ev.push({ t: 'energy', n: 1 }); } if (use('lens')) n += 3; }
    if (f.hp * 2 <= f.max && use('siren')) shield(f, 3, ev);
    if (f.pw[0]) { addCalc(f, f.pw[0], ev); if (f.pw[1]) shield(f, f.pw[1], ev); }
    if (f.pw[5]) chillAll(f, f.pw[5], ev);
    if (use('bice')) chillAll(f, 3, ev);
    drawCards(f, n, true, ev);
    return ev;
  }
  // damage to the team: shield first; the clockwork heart saves it once
  function hurtMe(f, n, ev) {
    const b = Math.min(f.sh, n); f.sh -= b; f.hp -= n - b; f.lost = (f.lost || 0) + n - b;
    if (f.hp <= 0) { if (has(f, 'heart') && !f.rev) { f.rev = true; f.hp = 20; ev.push({ t: 'revive' }); } else { f.hp = 0; f.over = 'lose'; } }
    return b;
  }
  // a card that an opponent holds comes back to the hand
  function free(f, e, i, ev) { const c = e.held; if (!c) return; e.held = null; e.hb = 0; (f.hand.length < HAND ? f.hand : f.disc).push(c); ev.push({ t: 'freed', i, id: c.id }); }
  function hit(f, i, d, ev) {
    const e = f.e[i]; if (e.hp <= 0) return;
    if (e.ar && !(e.ch > 0)) d -= e.ar;   // armour, open while the opponent is chilled
    const D = DEFS[e.def], now = D.m[e.mv % D.m.length][6];
    if (d > 0 && ((D.cover && f.e.some((x, j) => j !== i && x.hp > 0)) || (now && now.far && !e.stun))) d = Math.ceil(d / 2);   // covered by its wagons, or far away on the track
    if (d > 0 && now && now.near) d = Math.floor(d * 1.5);
    if (D.li && d >= 12 && e.li > 0) { e.li--; ev.push({ t: 'bulb', i, n: e.li }); }
    d = Math.max(0, d); const b = Math.min(d, e.sh); e.sh -= b; e.hp -= d - b; f.stat.dmg += d - b;
    ev.push({ t: 'dmg', i, n: d - b, b });
    if (e.held) { e.hb -= d; if (e.hb <= 0 || e.hp <= 0) free(f, e, i, ev); }
    if (e.hp <= 0) { ev.push({ t: 'off', i }); if (DEFS[e.def].lead) f.e.forEach((x, j) => { if (x.hp > 0) { x.hp = 0; ev.push({ t: 'off', i: j }); } }); return; }
    const m = e.stun ? null : move(f, e); if (m && m.brk) { e.bk += d; if (e.bk >= need(f, m)) { e.stun = 1; ev.push({ t: 'stun', i }); } }
  }
  // conditions that would hold if card c were played now
  function cond(f, c, target) {
    const o = BY[c.id].o, friend = 'GTL'.includes(o);
    return { R: friend && ((f.last !== null && f.last !== o) || f.nextR), T: f.played >= 2, C: target != null && f.e[target].hp > 0 && f.e[target].ch > 0, H: target != null && f.e[target].hp > 0 && f.e[target].hp * 2 <= f.e[target].max, F: f.used.length === 3 };
  }
  function play(f, hi, target) {
    let c = f.hand[hi]; const K = BY[c.id], sd = side(c), ev = [];
    if (!needsTarget(c)) target = null;
    f.en -= cost(f, c); f.hand.splice(hi, 1);
    const q = cond(f, c, target), friend = 'GTL'.includes(K.o), from = f.last;
    if (friend) f.nextR = false;
    f.played++; f.stat.cards++;
    const nu = f.used.length; if (friend) { if (!f.used.includes(K.o)) f.used.push(K.o); f.last = K.o; }
    ev.push({ t: 'play', id: c.id, o: K.o, type: K.t, target });
    const cool = has(f, 'coolant') ? 1 : 0, nf = f.used.length, ok = o => o[0] === '-' || q[o[0]];
    if (q.R) { f.stat.relay++; ev.push({ t: 'relay', from, to: K.o }); if (f.pw[6]) f.e.forEach((e, i) => hit(f, i, f.pw[6], ev)); if (has(f, 'radio')) shield(f, 1, ev); if (f.stat.relay === 1 && has(f, 'cord')) { f.en++; ev.push({ t: 'rel', id: 'cord' }, { t: 'energy', n: 1 }); } }
    if (q.R && ++f.rl === 1 && has(f, 'brecv')) { f.en++; ev.push({ t: 'rel', id: 'brecv' }, { t: 'energy', n: 1 }); }
    const att = K.t === 'A', extra = att ? (q.T ? f.pw[3] : 0) + (K.o === 'T' && has(f, 'grinder') ? 2 : 0) : 0;
    if (att && f.pw[12] && !f.fa) { f.fa = 1; if (target != null) mark(f, target, f.pw[12], ev); else markAll(f, f.pw[12], ev); }
    let gain = false, chilled = false, dr = 0;
    const times = att && f.twice ? 2 : 1; if (times > 1) { f.twice--; ev.push({ t: 'twice' }); }
    for (let rep = 0; rep < times; rep++) {
    let bon = c.gr || 0, mult = 1, usedCalc = false;
    for (const o of sd.ops) if (ok(o)) {
      if (o[1] === 'BON') bon += o[2]; else if (o[1] === 'PFDMG') bon += o[2] * nf; else if (o[1] === 'CMULT') mult = o[2]; else if (o[1] === 'CHDMG') bon += o[2] * f.e[target].ch; else if (o[1] === 'SHBON') bon += Math.min(o[2], f.sh >> 1);
    }
    const spend = () => { if (usedCalc) { f.calc = f.pw[7] ? f.calc >> 1 : 0; usedCalc = false; } }, blow = (i, d) => hit(f, i, d + (f.e[i].mk || 0), ev);
    for (const o of sd.ops) if (ok(o)) { const v = o[2], w = o[3]; switch (o[1]) {
      case 'DMG': for (let i = 0; i < (w || 1); i++) blow(target, v + bon + extra + (i === 0 && !usedCalc ? f.calc * mult : 0)); usedCalc = true; break;
      case 'PCD': blow(target, v * f.played + bon + extra + f.calc * mult); usedCalc = true; break;
      case 'ADMG': for (let k = 0; k < (w || 1); k++) f.e.forEach((e, i) => blow(i, v + bon + extra + (k === 0 ? f.calc * mult : 0))); usedCalc = true; break;
      case 'ACALC': f.e.forEach((e, i) => blow(i, v + extra + Math.min(w, f.calc >> 1))); break;
      case 'SHAT': { const e = f.e[target], n = e.ch; e.ch = 0; blow(target, n * v + w + extra + (usedCalc ? 0 : f.calc * mult)); usedCalc = true; break; }
      case 'GROW': c = { ...c, gr: (c.gr || 0) + v }; ev.push({ t: 'grow', id: c.id, n: c.gr }); break;
      case 'UNAR': { const e = f.e[target]; if (e.ar) { e.ar = Math.max(0, e.ar - v); ev.push({ t: 'unar', i: target }); } break; }
      case 'REDRAW': { const n = f.hand.length; f.disc.push(...f.hand); f.hand = []; dr += n + v; break; }
      case 'SH': f.sh += v; ev.push({ t: 'shield', n: v }); break;
      case 'PFSH': if (nf) { f.sh += v * nf; ev.push({ t: 'shield', n: v * nf }); } break;
      case 'CALCSH': { const n = Math.min(v, f.calc); if (n) shield(f, n, ev); break; }
      case 'CHSH': { const n = Math.min(v, f.e.reduce((a, e) => a + (e.hp > 0 ? e.ch : 0), 0)); if (n) shield(f, n, ev); break; }
      case 'DRAW': dr += v; break;
      case 'EN': f.en += v; ev.push({ t: 'energy', n: v }); break;
      case 'NEXTEN': f.next = [(f.next || [0, 0])[0] + v, (f.next || [0, 0])[1] + w]; ev.push({ t: 'next' }); break;
      case 'CALC': spend(); addCalc(f, v, ev); gain = true; break;
      case 'X2CALC': { const a = Math.min(f.calc, v); f.calc += a; ev.push({ t: 'calc', n: a }); break; }
      case 'CHILL': if (f.e[target].hp > 0) { const n = v + cool; f.e[target].ch += n; ev.push({ t: 'chill', i: target, n }); } chilled = true; break;
      case 'ACHILL': chillAll(f, v + cool, ev); chilled = true; break;
      case 'MARK': mark(f, target, v, ev); break;
      case 'STUN': { const e = f.e[target]; if (DEFS[e.def].big) { const n = v + cool; e.ch += n; ev.push({ t: 'chill', i: target, n }); chilled = true; } else { e.stun = 1; ev.push({ t: 'stun', i: target }); } break; }
      case 'BACK': if (f.disc.length && f.hand.length < HAND) { const x = f.disc.pop(); f.hand.push(x); ev.push({ t: 'draw', k: x.k, back: true }); } break;
      case 'TWICE': f.twice = (f.twice || 0) + v; ev.push({ t: 'ready' }); break;
      case 'HEAL': { const a = Math.min(f.max - f.hp, v); f.hp += a; ev.push({ t: 'heal', n: a }); break; }
      case 'NEXTR': f.nextR = true; break;
      case 'POW': f.pw[v] = (f.pw[v] || 0) + w; f.plans.push({ id: c.id, up: c.up }); ev.push({ t: 'plan', id: c.id }); break;
    } }
    spend();
    }
    if (nu === 2 && f.used.length === 3 && f.pw[10]) { f.en++; dr += f.pw[10]; ev.push({ t: 'energy', n: 1 }); }
    if (f.played === 4 && f.pw[8]) f.e.forEach((e, i) => hit(f, i, f.pw[8], ev));
    if (K.o === 'S' && has(f, 'stick')) { ev.push({ t: 'rel', id: 'stick' }); shield(f, 6, ev); }
    if (chilled && f.pw[4]) { f.sh += f.pw[4]; ev.push({ t: 'shield', n: f.pw[4] }); }
    if (f.played === 3 && f.pw[2]) { f.en += f.pw[2]; ev.push({ t: 'energy', n: f.pw[2] }); }
    if (gain && f.pw[1]) { f.sh += f.pw[1]; ev.push({ t: 'shield', n: f.pw[1] }); }
    if (f.played === 3 && has(f, 'metro')) { ev.push({ t: 'rel', id: 'metro' }); shield(f, 2, ev); }
    if (K.o === 'G' && f.used.length > nu && has(f, 'brace')) shield(f, 2, ev);
    if (K.o === 'L' && f.used.length > nu && has(f, 'snowpin')) chillAll(f, 1, ev);
    if (nu === 2 && f.used.length === 3 && has(f, 'trio')) { f.en++; ev.push({ t: 'rel', id: 'trio' }, { t: 'energy', n: 1 }); }
    if (!alive(f)) f.over = 'win';
    else {
      if (att) for (const i of new Set(ev.filter(x => x.t === 'dmg').map(x => x.i))) { const th = DEFS[f.e[i].def].th; if (th && !f.over) { const b = hurtMe(f, th, ev); ev.push({ t: 'thorn', i, n: th - b, b }); } }
      if (f.played >= 4) f.e.forEach((e, i) => { const n = DEFS[e.def].beat; if (n && e.hp > 0 && !f.over) { const b = hurtMe(f, n, ev); ev.push({ t: 'beat', i, n: n - b, b }); } });
      if (dr && !f.over) drawCards(f, dr, false, ev);
    }
    f.lt = K.t;
    if (sd.f.includes('O')) f.out.push(c); else if (K.t !== 'P') { f.disc.push(c); f.lc = c.k; }
    f.stat.maxTurn = Math.max(f.stat.maxTurn, f.played);
    return ev;
  }
  // end of the player's turn: cards leave the hand, then the robots act one after another
  function discardHand(f) {
    const keep = [], ev = [];
    if (f.en > 0 && has(f, 'spring')) { ev.push({ t: 'rel', id: 'spring' }); shield(f, f.en * 8, ev); }
    f.hand.forEach(c => (side(c).f.includes('K') ? keep : f.disc).push(c)); f.hand = keep; return ev;
  }
  function act(f, i) {
    const e = f.e[i], g = [];
    if (e.hp <= 0 || f.hp <= 0) return g;
    const m = intent(f, e); e.sh = 0; e.bk = 0; e.mk = 0;
    g.push({ t: 'act', i, m });
    if (m.stun) { e.stun = 0; e.mv++; g.push({ t: 'wake', i }); return g; }
    if (m.d) { const x = [], cold = m.total - m.net, back = f.pw[9] ? Math.min(cold, f.pw[9]) : 0; e.ch = has(f, 'coolant') ? Math.max(0, e.ch - m.d) : 0; const b = hurtMe(f, m.net, x); g.push({ t: 'hurt', i, n: m.net - b, b, cold }, ...x); if (back && f.hp > 0) { const z = []; hit(f, i, back, z); g.push({ t: 'back', i }, ...z); if (!alive(f)) f.over = 'win'; if (e.hp <= 0) return g; } }
    if (m.sh) { const n = has(f, 'cutter') ? m.sh >> 1 : m.sh; e.sh += n; g.push({ t: 'eshield', i, n }); }
    if (m.heal) f.e.forEach((x, j) => { if (x.hp > 0 && x.hp < x.max) { const n = Math.min(m.heal, x.max - x.hp); x.hp += n; g.push({ t: 'eheal', i: j, n }); } });
    if (m.dr) { f.drain += m.dr; g.push({ t: 'drain', i, n: m.dr }); }
    if (m.spin) { const n = Math.min(m.spin, 8 - e.li); e.li += n; g.push({ t: 'spin', i, n }); }
    if (m.boom && f.hp > 0) { e.hp = 0; g.push({ t: 'boom', i }, { t: 'off', i }); if (!alive(f)) f.over = 'win'; return g; }
    if (m.call) f.e.forEach((x, j) => { if (x.hp <= 0) { x.hp = x.max; x.sh = x.ch = x.str = 0; g.push({ t: 'call', i: j }); } });
    if (m.grab && !e.held && f.lc) {   // takes the card that was played last
      for (const P of [f.disc, f.draw]) { const q = P.findIndex(c => c.k === f.lc); if (q >= 0) { e.held = P.splice(q, 1)[0]; e.hb = Math.round(m.grab * f.hm); g.push({ t: 'grab', i, id: e.held.id }); break; } }
    }
    if (m.str) { e.str += m.str; g.push({ t: 'str', i, n: m.str }); }
    for (let q = 0; q < m.dust; q++) { f.disc.push({ id: 'DUST', k: f.uid++ }); g.push({ t: 'junk', i, id: 'DUST' }); }
    for (let q = 0; q < m.wire; q++) { f.disc.push({ id: 'WIRE', k: f.uid++ }); g.push({ t: 'junk', i, id: 'WIRE' }); }
    e.mv++;
    return g;
  }
  function endTurn(f) { discardHand(f); return f.e.map((e, i) => (f.over ? [] : act(f, i))).filter(g => g.length); }

  // ---------- one act: a map of 11 rows, then the boss ----------
  const ROWS = 11, COLS = 5;
  const GROUPS = { A: [[0], [1, 1], [2], [10], [11]], B: [[3], [4], [5, 5, 5], [6], [12], [13, 10], [2, 1]], E: [[7], [8, 8], [14]], X: [[9], [15], [17, 16, 17]] };
  const GROUPS2 = { A: [[20, 20], [21, 21, 21], [18]], B: [[22], [23, 21], [19], [24], [20, 21, 21], [18, 21]], E: [[25], [27, 26, 27]], X: [[28], [29]] };
  const ACTS = [null, { n: '폭주한 공장', rows: 11, g: GROUPS }, { n: '문 닫은 놀이공원', rows: 10, g: GROUPS2 }], actOf = r => ACTS[r.act || 1], rowsOf = r => r.map.length;
  const START = ['G01', 'G02', 'G02', 'T01', 'T01', 'T02', 'L01', 'L01', 'L02', 'L02'];
  const POOL = CARDS.filter(c => c.r !== 'B');
  const PRICE = { C: 40, U: 65, R: 110 }, RPRICE = { C: 90, U: 120, R: 160 };
  const pick = (r, a) => a[ri(r, a.length)];

  function genMap(r, ROWS = 11) {
    const half = ROWS >> 1;
    for (;;) {
      const g = Array.from({ length: ROWS }, () => Array(COLS).fill(null)), starts = shuffle(r, [0, 1, 2, 3, 4]).slice(0, 3);
      for (let p = 0; p < 5; p++) {
        let c = p < 3 ? starts[p] : pick(r, starts); g[0][c] ??= { t: 'fight', nx: [] };
        for (let y = 0; y < ROWS - 1; y++) {
          const o = [-1, 0, 1].map(d => c + d).filter(n => n >= 0 && n < COLS && !(n !== c && g[y][n]?.nx.includes(c))), n = pick(r, o);
          if (!g[y][c].nx.includes(n)) g[y][c].nx.push(n); g[y + 1][n] ??= { t: null, nx: [] }; c = n;
        }
      }
      const free = [];
      g.forEach((row, y) => row.forEach((n, c) => { if (!n) return; n.nx.sort(); if (y === 0) n.t = 'fight'; else if (y === half) n.t = 'chest'; else if (y === ROWS - 1) { n.t = 'rest'; n.nx = [2]; } else free.push([y, c]); }));
      const N = free.length, bag = [], put = (t, k) => { while (k-- > 0) bag.push(t); };
      put('shop', Math.max(2, Math.round(N * .11))); put('elite', Math.max(2, Math.round(N * .13))); put('rest', Math.max(1, Math.round(N * .09))); put('event', Math.round(N * .22));
      const par = (y, c) => (y ? g[y - 1].filter(n => n && n.nx.includes(c)) : []);
      const okT = (t, y, c) => !(t === 'elite' && y < 3) && !(t === 'rest' && (y < 3 || y === ROWS - 2)) && !(t === 'shop' && y < 2) && (t === 'event' || (!par(y, c).some(n => n.t === t) && !g[y][c].nx.some(x => g[y + 1][x]?.t === t)));
      let ok = true;
      for (const t of bag) { const o = free.filter(([y, c]) => !g[y][c].t && okT(t, y, c)); if (!o.length) { ok = false; break; } const [y, c] = pick(r, o); g[y][c].t = t; }
      if (!ok) continue;
      free.forEach(([y, c]) => { g[y][c].t ??= 'fight'; });
      return g;
    }
  }
  function newRun(lv, seed, un = 0, fresh = []) {
    const r = { v: 3, lv, seed, seed0: seed, hp: MAXHP, max: MAXHP, parts: 60, rel: [], seen: [], rev: false, rmN: 0, deck: START.map(id => ({ id, up: false })), row: -1, col: -1, path: [], stage: 'start', type: '', data: null, en: null, nf: 0, log: [], turns: 0, relay: 0, dmg: 0, un, fresh: fresh.slice(), won: { f: 0, e: 0, b: 0, c: 0 }, t0: Date.now(), ms: 0 };
    r.map = genMap(r); for (const k of 'ABE') r[k] = shuffle(r, GROUPS[k].map(x => x)); r.X = pick(r, GROUPS.X); r.ev = shuffle(r, evOf(1)); r.act = 1;
    r.data = { gifts: shuffle(r, GIFTS.map((_, i) => i).filter(i => open_(r, i))).slice(0, 3) };
    return r;
  }
  const evOf = a => EVENTS.filter(e => (e.act || 1) === a).map(e => e.id);
  // the boss of act 1 is off: part of the health comes back, one of three strong inventions, then a new map
  function between(r) { const heal = healRun(r, Math.ceil((r.max - r.hp) * .6)), p = shuffle(r, RELICS.filter(x => x.r === 'B').map(x => x.id)).slice(0, 3); r.stage = 'between'; r.data = { heal, rel: p }; }
  function nextAct(r, id) {
    if (id) gain(r, id); const G = GROUPS2;
    r.act = 2; r.row = -1; r.col = -1; r.path = []; r.nf = 0; r.map = genMap(r, ACTS[2].rows); for (const k of 'ABE') r[k] = shuffle(r, G[k].map(x => x)); r.X = pick(r, G.X); r.ev = shuffle(r, evOf(2)); r.type = ''; leave(r);
  }
  const nextNodes = r => (r.row < 0 ? r.map[0].map((n, c) => (n ? c : -1)).filter(c => c >= 0) : r.row === rowsOf(r) ? [] : r.map[r.row][r.col].nx);
  const roomType = r => r.type;
  function rarity(r, elite) { const x = ri(r, 100); return elite ? (x < 20 ? 'C' : x < 75 ? 'U' : 'R') : (x < 60 ? 'C' : x < 92 ? 'U' : 'R'); }
  function offer(r, elite, n = 3, own = null) {
    const out = [];
    while (out.length < n) {
      const want = rarity(r, elite), p = POOL.filter(c => open_(r, c.id) && c.r === want && (!own || c.o === own)), c = pick(r, p);
      if (out.includes(c.id) || ((c.r === 'R' || c.t === 'P') && r.deck.some(d => d.id === c.id))) continue;
      out.push(c.id);
    }
    return out;
  }
  // relics never come twice in a run; "seen" also covers those that were offered and left
  function rollRelic(r, want) {
    const O = RELICS.filter(x => x.r !== 'B' && open_(r, x.id) && !r.rel.includes(x.id)); let p = O.filter(x => !r.seen.includes(x.id)); if (!p.length) p = O; if (!p.length) return null;
    const x = ri(r, 100), w = want || (x < 50 ? 'C' : x < 85 ? 'U' : 'R'), q = p.filter(a => a.r === w), z = pick(r, q.length ? q : p); r.seen.push(z.id); return z.id;
  }
  function gain(r, id) { if (!id) return; r.rel.push(id); if (id === 'boots') { r.max += 10; r.hp += 10; } if (id === 'bgold') { r.parts += 200; r.max += 12; r.hp += 12; } if (id === 'bstamp') { r.max -= 5; r.hp = Math.min(r.hp, r.max); const c = r.deck.filter(c => !c.up && !BY[c.id].junk); for (let i = 0; i < 7 && c.length; i++) c.splice(ri(r, c.length), 1)[0].up = true; } }
  const healRun = (r, n) => { const a = Math.max(0, Math.min(r.max - r.hp, n)); r.hp += a; return a; };
  const restHeal = r => has(r, 'bstar') ? 0 : Math.min(r.max - r.hp, Math.floor(r.max * 3 / 10));

  function enter(r, col) {
    r.row++; r.col = col; r.path.push(col); r.pend = null; r.note = '';
    const t = r.type = r.row === rowsOf(r) ? 'boss' : r.map[r.row][col].t;
    if (t === 'fight') { const k = r.nf++ < 2 ? 'A' : 'B'; if (!r[k].length) r[k] = shuffle(r, actOf(r).g[k].map(x => x)); r.en = r[k].shift(); r.stage = 'fight'; }
    else if (t === 'elite') { if (!r.E.length) r.E = shuffle(r, actOf(r).g.E.map(x => x)); r.en = r.E.shift(); r.stage = 'fight'; }
    else if (t === 'boss') { r.en = r.X; r.stage = 'fight'; }
    else if (t === 'chest') { r.stage = 'chest'; r.data = { rel: [rollRelic(r), rollRelic(r)].filter(Boolean) }; }
    else if (t === 'rest') { r.stage = 'rest'; r.data = has(r, 'thermos') ? { warm: healRun(r, 12) } : null; }
    else if (t === 'shop') {
      r.stage = 'shop'; const cards = [...offer(r, false, 4), ...offer(r, true, 1)].filter((x, i, a) => a.indexOf(x) === i), vary = p => Math.round(p * (0.9 + ri(r, 21) / 100) * (has(r, 'coupon') ? .6 : 1));
      r.data = { cards: cards.map(id => ({ id, p: vary(PRICE[BY[id].r]) })), rel: [rollRelic(r), rollRelic(r), rollRelic(r)].filter(Boolean).map(id => ({ id, p: vary(RPRICE[RL[id].r]) })), rm: 45 + 20 * r.rmN, rmd: has(r, 'bgold') };
    } else { if (!r.ev.length) r.ev = shuffle(r, evOf(r.act || 1)); if (has(r, 'pass')) r.parts += 25; r.stage = 'event'; r.data = { id: r.ev.shift() }; }
  }
  const leave = r => { r.stage = 'map'; r.data = null; r.pend = null; r.en = null; };
  // after a won fight: health, parts, card choice, and a relic from strong enemies
  function winFight(r, f) {
    r.hp = f.hp; r.rev = f.rev; const w = r.won ??= { f: 0, e: 0, b: 0, c: 0 }; w[r.type === 'boss' ? 'b' : r.type === 'elite' ? 'e' : 'f']++; if (!f.lost) w.c++; if (r.type === 'boss') { if ((r.act || 1) === 1) between(r); return; }
    const heal = healRun(r, WINHEAL + (has(r, 'lunch') ? 4 : 0)), el = r.type === 'elite', parts = (el ? 28 + ri(r, 9) : 13 + ri(r, 7)) + (has(r, 'glove') ? 14 : 0);
    r.parts += parts; let rel = null; if (el || r.bonus) { rel = rollRelic(r); gain(r, rel); } r.bonus = false; let glow = null; if (el && has(r, 'glow')) { const q = r.deck.filter(c => !c.up && !BY[c.id].junk); if (q.length) { const x = pick(r, q); x.up = true; glow = x.id; } }
    const cards = offer(r, el), nw = r.fresh && r.fresh.shift(); if (nw && !cards.includes(nw)) cards[2] = nw;   // newly opened cards show up early
    r.stage = 'reward'; r.data = { heal, parts, rel, cards, glow };
  }
  function buy(r, kind, i) {
    const d = r.data; if (kind === 'rm') { if (d.rmd || r.parts < d.rm) return false; r.parts -= d.rm; d.rmd = true; r.rmN++; r.pend = ['rm']; return true; }
    const x = d[kind][i]; if (!x || x.sold || r.parts < x.p) return false; r.parts -= x.p; x.sold = true;
    if (kind === 'cards') r.deck.push({ id: x.id, up: false }); else gain(r, x.id); return true;
  }

  // ---------- gifts at the start, events ----------
  // effects: hp (can not end the run), max, parts, rel, cards (choose one of three), up / rm (choose a card), upr (random upgrades), junk, fight, rand
  const GIFTS = [
    { t: '부품 120개', d: '상점에서 쓸 부품을 받습니다', fx: [['parts', 120]] },
    { t: '발명품 하나', d: '일반 발명품 하나를 받습니다', fx: [['rel', 'C']] },
    { t: '카드 강화', d: '덱에서 한 장을 골라 강화합니다. 최대 기운도 3 늘어납니다', fx: [['up'], ['max', 3]] },
    { t: '카드 바꾸기', d: '덱에서 한 장을 빼고, 새 카드 셋 중 하나를 넣습니다', fx: [['rm'], ['cards', '']] },
    { t: '희귀 카드 하나', d: '희귀 카드 셋 중 하나. 대신 기운 10을 잃습니다', fx: [['hp', -10], ['cards', 'R']] },
    { t: '최대 기운 +8', d: '더 오래 버팁니다', fx: [['max', 8]] },
    { t: '세 친구의 추천', d: '곰비, 타이, 루나의 일반 카드를 한 장씩 받습니다. 대신 기운 8을 잃습니다', fx: [['hp', -8], ['each']] },
    { t: '가벼운 배낭', d: '카드 두 장을 골라 덱에서 뺍니다. 대신 기운 4를 잃습니다', fx: [['hp', -4], ['rm'], ['rm']] },
    { t: '수상한 상자', d: '고급 발명품 하나를 받습니다. 덱에 「엉킨 전선」도 한 장 들어갑니다', fx: [['rel', 'U'], ['junk', 'WIRE']] },
  ];
  const EVENTS = [
    { id: 'vending', who: 'T', n: '쓰러진 자판기', img: 'vending', dim: 1, tx: '전원이 나간 자판기가 길을 막고 있다. 안에 삼각김밥이 그대로 남아 있다.', ch: [
      { t: '부품을 넣는다', d: '부품 25개를 내고 기운 20 회복', need: 25, fx: [['parts', -25], ['hp', 20]], r: '철컥. 삼각김밥이 세 개 나왔다. 셋이 하나씩 나눠 먹었다.' },
      { t: '타이가 걷어찬다', d: '절반은 부품 45개, 절반은 기운 7을 잃음', fx: [['rand', [[50, [['parts', 45]], '한 방에 뚜껑이 열렸다. 부품이 쏟아진다.'], [50, [['hp', -7]], '발만 아프다. 자판기는 멀쩡하다.']]]] },
      { t: '지나간다', d: '아무 일도 없음', fx: [], r: '배고픈 채로 다시 걷는다.' }] },
    { id: 'sleeper', who: 'L', n: '잠든 자물쇠 대장', img: 'guard', dim: 1, tx: '자물쇠 대장이 선 채로 코를 곤다. 열쇠를 꼭 쥐고 있다. 깨우면 곤란하다.', ch: [
      { t: '부품을 빼낸다', d: '부품 65개. 기운 8을 잃음', fx: [['parts', 65], ['hp', -8]], r: '마지막 나사에서 로봇이 눈을 떴다. 있는 힘껏 뛰었다.' },
      { t: '움직임을 관찰한다', d: '무작위 카드 1장 강화', fx: [['upr', 1]], r: '팔이 움직이는 순서를 외웠다. 다음엔 막을 수 있다.' }] },
    { id: 'bench', who: 'G', n: '남겨진 작업대', img: 'ev_bench', tx: '공구가 가지런히 놓인 작업대다. 전등이 아직 켜져 있다. 한 가지 일을 할 시간은 있다.', ch: [
      { t: '장비를 손본다', d: '카드 1장을 골라 강화', fx: [['up']], r: '조이고, 닦고, 다시 조였다. 훨씬 낫다.' },
      { t: '짐을 줄인다', d: '카드 1장을 골라 덱에서 빼기', fx: [['rm']], r: '배낭이 가벼워졌다.' }] },
    { id: 'trapped', who: 'G', n: '깔린 작은 로봇', img: 'mini', dim: 1, tx: '철판에 깔린 자명종이 다리를 버둥거린다. 눈썹이 빨갛지 않고 파랗다. 아직 폭주하지 않았다.', ch: [
      { t: '철판을 들어 올린다', d: '기운 10을 잃고 발명품 하나', fx: [['hp', -10], ['rel']], r: '로봇이 몸속에서 무언가를 꺼내 놓고 어둠 속으로 사라졌다.' },
      { t: '떨어진 부품만 챙긴다', d: '부품 35개', fx: [['parts', 35]], r: '뒤에서 버둥거리는 소리가 오래 들렸다.' }] },
    { id: 'lead', who: 'T', n: '누가 앞장설까', img: 'trio', tx: '복도가 세 갈래로 갈라진다. 앞장선 친구의 방식으로 길을 뚫는다.', ch: [
      { t: '곰비가 앞장선다', d: '곰비 카드 셋 중 하나', fx: [['cards', 'G']], r: '벽을 두드려 가장 튼튼한 길을 골랐다.' },
      { t: '타이가 앞장선다', d: '타이 카드 셋 중 하나', fx: [['cards', 'T']], r: '단서는 바닥에 있었다. 가장 빠른 길이다.' },
      { t: '루나가 앞장선다', d: '루나 카드 셋 중 하나', fx: [['cards', 'L']], r: '소리 없이 지나왔다. 아무도 눈치채지 못했다.' }] },
    { id: 'gap', who: 'T', n: '끊어진 다리', img: 'ev_gap', tx: '점검용 다리가 한가운데서 끊어졌다. 건너편 상자에 불빛이 보인다.', ch: [
      { t: '뛰어넘는다', d: '기운 9를 잃고 고급·희귀 카드 셋 중 하나', fx: [['hp', -9], ['cards', 'E']], r: '손끝이 겨우 닿았다. 상자 안은 그럴 만한 가치가 있었다.' },
      { t: '돌아서 내려간다', d: '부품 20개', fx: [['parts', 20]], r: '계단 아래에서 쓸 만한 부품을 주웠다.' }] },
    { id: 'terminal', who: 'G', n: '질문하는 단말기', img: 'ev_terminal', tx: '화면에 글자가 떠 있다. 「낡은 것을 넣으면 새것을 돌려줌.」 곰비가 화면을 한참 들여다본다.', ch: [
      { t: '카드를 넣는다', d: '카드 1장을 빼고, 새 카드 셋 중 하나', fx: [['rm'], ['cards', '']], r: '기계가 조용히 카드를 뱉어 냈다.' },
      { t: '전원을 뜯는다', d: '부품 45개', fx: [['parts', 45]], r: '화면이 꺼지기 직전, 「너무함」이라는 글자가 스쳤다.' }] },
    { id: 'button', who: 'L', n: '빨간 단추', img: 'ev_button', tx: '벽 한가운데 빨간 단추가 있다. 아무 설명이 없다. 타이의 손이 이미 반쯤 가 있다.', ch: [
      { t: '누른다', d: '무슨 일이 생길지 모름', fx: [['rand', [[35, [['rel']], '벽이 열리고 선반이 나왔다. 발명품이다.'], [30, [['parts', 60]], '천장에서 부품이 우르르 떨어졌다.'], [35, [['hp', -10]], '바닥에 전기가 흘렀다. 털이 전부 곤두섰다.']]]] },
      { t: '타이의 손을 잡아 내린다', d: '기운 6 회복', fx: [['hp', 6]], r: '잠깐 쉬었다. 단추는 계속 빛나고 있다.' }] },
    { id: 'pool', who: 'L', n: '김이 오르는 냉각조', img: 'ev_pool', tx: '냉각수가 데워져 온천처럼 김이 오른다. 이곳만은 조용하다.', ch: [
      { t: '몸을 담근다', d: '기운 22 회복', fx: [['hp', 22]], r: '셋 다 말이 없었다. 좋은 침묵이었다.' },
      { t: '물통에 채운다', d: '최대 기운 +6', fx: [['max', 6]], r: '배낭이 묵직해졌다. 오래 버틸 수 있다.' }] },
    { id: 'wires', who: 'G', n: '뒤엉킨 전선 더미', img: 'ev_wires', tx: '값나가는 구리 전선이 산처럼 쌓여 있다. 엉켜 있는 게 문제다.', ch: [
      { t: '통째로 짊어진다', d: '부품 95개. 덱에 「엉킨 전선」 1장이 남음', fx: [['parts', 95], ['junk', 'WIRE']], r: '돈은 된다. 자꾸 발에 걸리는 것만 빼면.' },
      { t: '천천히 푼다', d: '부품 25개', fx: [['parts', 25]], r: '곰비가 매듭 일곱 개를 풀었다.' }] },
    { id: 'spar', who: 'T', n: '훈련장', img: 'mini', tx: '표적 로봇들이 자세를 잡고 있다. 벽의 진열장에 상품이 하나 놓여 있다.', ch: [
      { t: '겨룬다', d: '용접 로봇, 택배 드론과 전투. 이기면 발명품 하나', fx: [['fight', [10, 1]]] },
      { t: '구경만 한다', d: '기운 5 회복', fx: [['hp', 5]], r: '타이가 아쉬운 얼굴로 돌아섰다.' }] },
    { id: 'scrap', who: 'L', n: '떠돌이 고물상', img: 'trader', tx: '등에 상자를 짊어진 기계가 멈춰 섰다. 「교환함. 흥정 안 함.」', ch: [
      { t: '부품을 건넨다', d: '부품 70개를 내고 발명품 하나', need: 70, fx: [['parts', -70], ['rel']], r: '상자에서 하나를 꺼내 주고는 뒤도 돌아보지 않는다.' },
      { t: '카드를 판다', d: '카드 1장을 빼고 부품 30개', fx: [['rm'], ['parts', 30]], r: '고물상이 카드를 비춰 보더니 고개를 끄덕였다.' },
      { t: '보낸다', d: '아무 일도 없음', fx: [], r: '발소리가 멀어진다.' }] },
    // act 2
    { id: 'booth', act: 2, who: 'T', n: '불 꺼진 매표소', img: 'booth', tx: '유리창 너머로 표 뭉치가 보인다. 담장은 낮고, 안쪽에서 낮은 기계 소리가 난다.', ch: [
      { t: '창구에 부품을 밀어 넣는다', d: '부품 60개를 내고 발명품 하나', need: 60, fx: [['parts', -60], ['rel']], r: '서랍이 철컥 열렸다. 표 대신 발명품이 들어 있다.' },
      { t: '담을 넘는다', d: '부품 55개. 기운 9를 잃음', fx: [['parts', 55], ['hp', -9]], r: '철조망에 걸렸다. 그래도 금고는 열려 있었다.' },
      { t: '정문으로 걸어간다', d: '아무 일도 없음', fx: [], r: '문은 처음부터 잠겨 있지 않았다.' }] },
    { id: 'mirrors', act: 2, who: 'L', n: '거울의 방', img: 'mirrors', tx: '사방이 거울이다. 셋이 들어왔는데, 거울 속에는 아홉이 서 있다. 그중 하나가 먼저 움직였다.', ch: [
      { t: '거울에 카드를 비춘다', d: '카드 1장을 골라 한 장 더 만들기. 기운 6을 잃음', fx: [['hp', -6], ['copy']], r: '거울이 깨지면서 똑같은 카드가 떨어졌다.' },
      { t: '눈을 감고 나간다', d: '기운 12 회복', fx: [['hp', 12]], r: '루나가 앞장섰다. 한 번도 부딪히지 않았다.' }] },
    { id: 'darts', act: 2, who: 'G', n: '풍선 다트', img: 'darts', tx: '점수판이 저절로 켜졌다. 「세 발에 부품 30개. 경품 있음.」 곰비가 벌써 각도를 재고 있다.', ch: [
      { t: '던진다', d: '부품 30개. 열에 다섯은 부품 110개, 셋은 발명품, 둘은 꽝', need: 30, fx: [['parts', -30], ['rand', [[50, [['parts', 110]], '세 발 모두 명중. 부품이 쏟아졌다.'], [30, [['rel']], '노란 풍선 속에 발명품이 들어 있었다.'], [20, [], '바람이 불었다. 분명히 바람 탓이다.']]]] },
      { t: '던지는 법만 계산한다', d: '무작위 카드 1장 강화', fx: [['upr', 1]], r: '계산은 맞았다. 써먹을 곳이 따로 있을 것이다.' }] },
    { id: 'carousel', act: 2, who: 'T', n: '멈춘 회전목마', img: 'carousel', tx: '목마 하나만 고개를 돌려 이쪽을 본다. 등에는 먼지가 없다. 누가 방금까지 타고 있었다.', ch: [
      { t: '올라타 본다', d: '철갑 목마와 전투. 이기면 카드와 발명품', fx: [['fight', [19]]] },
      { t: '살금살금 지나간다', d: '부품 20개', fx: [['parts', 20]], r: '바닥에 떨어진 부품만 주워서 지나왔다.' }] },
    { id: 'lost', act: 2, who: 'G', n: '잃어버린 물건 보관소', img: 'lost', tx: '선반마다 이름표가 붙어 있다. 몇 개는 오늘 날짜다.', ch: [
      { t: '하나 맡기고 하나 고른다', d: '가진 발명품 중 무작위 하나를 잃고 고급 발명품 하나', own: 1, fx: [['lose'], ['rel', 'U']], r: '장부에 이름을 적었다. 공평한 거래다.' },
      { t: '가장 반짝이는 것을 집는다', d: '일반 발명품 하나. 덱에 「엉킨 전선」 1장', fx: [['rel', 'C'], ['junk', 'WIRE']], r: '전선이 줄줄이 딸려 나왔다.' },
      { t: '주인을 찾아 준다', d: '최대 기운 +4', fx: [['max', 4]], r: '이름표대로 줄을 맞춰 놓았다. 마음이 가볍다.' }] },
    { id: 'popcorn', act: 2, who: 'L', n: '밤의 팝콘', img: 'popcorn', tx: '아무도 없는 수레에서 팝콘이 튀고 있다. 냄새는 완벽하다.', ch: [
      { t: '셋이 나눠 먹는다', d: '기운 24 회복', fx: [['hp', 24]], r: '타이가 마지막 한 줌을 양보했다. 드문 일이다.' },
      { t: '배낭에 가득 담는다', d: '최대 기운 +7', fx: [['max', 7]], r: '곰비의 배낭에서 바스락 소리가 난다.' }] },
  ];
  const EV = {}; EVENTS.forEach(e => { EV[e.id] = e; });
  // apply effects one after another; stops at a choice (r.pend) and goes on after it
  function run_(r, fx) {
    while (fx.length) {
      const [k, v] = fx.shift();
      if (k === 'hp') { if (v > 0) r.got.push(['hp', healRun(r, v)]); else { const a = Math.min(r.hp - 1, -v); r.hp -= a; r.got.push(['hp', -a]); } }
      else if (k === 'max') { r.max += v; r.hp += v; r.got.push(['max', v]); }
      else if (k === 'parts') { r.parts += v; r.got.push(['parts', v]); }
      else if (k === 'rel') { const id = rollRelic(r, v); gain(r, id); if (id) r.got.push(['rel', id]); }
      else if (k === 'each') { for (const o of 'GTL') { const p = POOL.filter(c => open_(r, c.id) && c.r === 'C' && c.o === o), c = pick(r, p); r.deck.push({ id: c.id, up: false }); r.got.push(['card', c.id]); } }
      else if (k === 'lose') { if (r.rel.length) { const x = r.rel.splice(ri(r, r.rel.length), 1)[0]; if (x === 'boots') { r.max -= 10; r.hp = Math.min(r.hp, r.max); } r.got.push(['lose', x]); } }
      else if (k === 'junk') { r.deck.push({ id: v, up: false }); r.got.push(['card', v]); }
      else if (k === 'upr') { const c = r.deck.filter(c => !c.up && !BY[c.id].junk); for (let i = 0; i < v && c.length; i++) { const x = c.splice(ri(r, c.length), 1)[0]; x.up = true; r.got.push(['up', x.id]); } }
      else if (k === 'fight') { r.en = v; r.bonus = true; r.stage = 'fight'; r.type = 'spar'; r.fx = fx; return; }
      else if (k === 'rand') { let x = ri(r, 100); for (const [p, f2, tx] of v) { if (x < p) { r.note = tx; fx.unshift(...f2); break; } x -= p; } }
      else if (k === 'up' && !r.deck.some(c => !c.up && !BY[c.id].junk)) continue;
      else { r.pend = k === 'cards' ? ['cards', v === 'R' ? cardsOf(r, 'R') : v === 'E' ? offerE(r) : offer(r, false, 3, v || null)] : [k]; r.fx = fx; return; }
    }
    r.fx = null;
  }
  const cardsOf = (r, q) => shuffle(r, POOL.filter(c => open_(r, c.id) && c.r === q && !r.deck.some(d => d.id === c.id)).map(c => c.id)).slice(0, 3);
  function offerE(r) { const p = shuffle(r, POOL.filter(c => open_(r, c.id) && c.r !== 'C' && !((c.r === 'R' || c.t === 'P') && r.deck.some(d => d.id === c.id))).map(c => c.id)); return p.slice(0, 3); }
  const clone = x => JSON.parse(JSON.stringify(x));
  function choose(r, i) {   // a gift or an event answer
    r.got = []; r.note = ''; const st = r.stage, c = st === 'start' ? GIFTS[r.data.gifts[i]] : EV[r.data.id].ch[i];
    if ((c.need && r.parts < c.need) || (c.own && !r.rel.length)) return false;
    r.log.push({ row: r.row, ev: st === 'start' ? 'gift' : r.data.id, ch: st === 'start' ? r.data.gifts[i] : i }); r.note = c.r || ''; r.data = { ...r.data, done: i }; run_(r, clone(c.fx)); return true;
  }
  // answer to r.pend: a card id (cards), an index in the deck (up, rm), or null to skip
  function resolve(r, x) {
    const k = r.pend[0]; r.pend = null; r.got ??= [];
    if (x != null) { if (k === 'cards') { r.deck.push({ id: x, up: false }); r.got.push(['card', x]); } else if (k === 'up') { r.deck[x].up = true; r.got.push(['up', r.deck[x].id]); } else if (k === 'copy') { const c = { ...r.deck[x] }; r.deck.push(c); r.got.push(['card', c.id]); } else { r.got.push(['rm', r.deck[x].id]); r.deck.splice(x, 1); } }
    if (r.fx) run_(r, r.fx);
  }
  // ---------- experience: every run counts, won or lost ----------
  const XM = { easy: 1, normal: 1.2, hard: 1.5 };
  function score(r, win) {
    const w = r.won || { f: 0, e: 0, b: 0, c: 0 }, rooms = Math.max(0, (r.act === 2 ? ACTS[1].rows + 1 : 0) + (win || r.stage === 'between' ? rowsOf(r) + 1 : r.row)), L = [];
    const add = (t, n, each) => { if (n > 0) L.push([t, n, n * each]); };
    add('지나온 방', rooms, 8); add('이긴 전투', w.f, 10); add('쓰러뜨린 강적', w.e, 30); add('멈춘 보스', w.b, 120); add('다치지 않고 이긴 전투', w.c, 12); add('이어받기 열 번마다', Math.floor((r.relay || 0) / 10), 5); add('모은 발명품', r.rel.length, 4);
    const sum = L.reduce((a, x) => a + x[2], 0); return { lines: L, sum, mult: XM[r.lv] || 1, xp: Math.round(sum * (XM[r.lv] || 1)) };
  }
  return { STEPS, LOCK, levelOf, score, gain, DEFS, LEVELS, MAXHP, HAND, WINHEAL, BY, START, POOL, GROUPS, GROUPS2, ACTS, actOf, rowsOf, nextAct, RELICS, RL, EVENTS, EV, GIFTS, ROWS, COLS, side, needsTarget, canPlay, cost, intent, need, incoming, alive, cond, newFight, startTurn, play, endTurn, discardHand, act, newRun, nextNodes, enter, leave, winFight, buy, choose, resolve, restHeal, healRun, offer, has, rnd, ri };
})();
if (typeof module !== 'undefined') module.exports = Eng;
