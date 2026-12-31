// Screens, input and effects. All rules live in engine.js.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = $('#view'), fx = $('#fx'), top_ = $('#top'), app = $('#app'), vig = $('#vig');
const NAME = { G: '곰비', T: '타이', L: '루나', S: '함께', X: '방해' }, IMG = { G: 'gombi', T: 'tai', L: 'luna' }, HUE = { G: '#ffb648', T: '#ff7a22', L: '#8fdcff', S: '#4fc3d6' };
const EYES = {"cleaner": [0.492, 0.217], "drone": [0.389, 0.153], "kettle": [0.371, 0.341], "heater": [0.461, 0.457], "vending": [0.511, 0.144], "mini": [0.385, 0.407], "fan": [0.52, 0.362], "guard": [0.453, 0.284], "signal": [0.502, 0.234], "boss": [0.532, 0.251], "pod": [0.389, 0.153], "welder": [0.539, 0.146], "drum": [0.437, 0.31], "magnet": [0.212, 0.346], "repair": [0.575, 0.428], "volt": [0.547, 0.251], "reactor": [0.42, 0.16], "carrier": [0.456, 0.41], "trader": [0.443, 0.285]};
const KIND = { A: '공격', K: '기술', P: '작전', X: '방해' }, RAR = { B: '기본', C: '일반', U: '고급', R: '희귀', X: '' };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('bbcard_' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('bbcard_' + k, JSON.stringify(v)); } catch { /* no storage: play on without saving */ } } };
const opt = store.get('opt', { sound: true, music: true });
let run = null, f = null, sel = null, tgt = 0, busy = false, undo = [], scr = 'title', prac = null, timers = [];
const quick = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, quick ? 0 : ms));

// ---------- icons ----------
const P = {
  hit: '<path d="M12 1l2.6 6 6-2.4-2.4 6 5.8 2.4-6 2.3 2.4 6-6-2.3L12 23l-2.4-4-6 2.3 2.4-6L0 13l5.8-2.4-2.4-6 6 2.4z" fill="#ff5a4d" stroke="#7d1410" stroke-width="1.2"/>',
  all: '<g transform="scale(.6)"><path id="b" d="M12 1l2.6 6 6-2.4-2.4 6 5.8 2.4-6 2.3 2.4 6-6-2.3L12 23l-2.4-4-6 2.3 2.4-6L0 13l5.8-2.4-2.4-6 6 2.4z" fill="#ff5a4d" stroke="#7d1410" stroke-width="1.4"/></g><g transform="translate(9 9) scale(.6)"><path d="M12 1l2.6 6 6-2.4-2.4 6 5.8 2.4-6 2.3 2.4 6-6-2.3L12 23l-2.4-4-6 2.3 2.4-6L0 13l5.8-2.4-2.4-6 6 2.4z" fill="#ff8a3d" stroke="#7d1410" stroke-width="1.4"/></g>',
  shield: '<path d="M12 1l9 3v7c0 6-4 10-9 12C7 21 3 17 3 11V4z" fill="#4aa3f0" stroke="#123f70" stroke-width="1.4"/><path d="M12 4l6 2v5c0 4-2.600 7-6 8.600z" fill="#a9d6ff"/>',
  cold: '<g stroke="#e9fbff" stroke-width="2.600" stroke-linecap="round"><circle cx="12" cy="12" r="11" fill="#2f8fc4" stroke="#0f4a70" stroke-width="1.400"/><path d="M12 4v16M5 8l14 8M19 8L5 16"/></g>',
  calc: '<rect x="3" y="1" width="18" height="22" rx="4" fill="#ffcf3f" stroke="#7a5600" stroke-width="1.400"/><rect x="6" y="4" width="12" height="5" rx="1.500" fill="#26474f"/><g fill="#7a5600"><circle cx="8" cy="13" r="1.600"/><circle cx="12" cy="13" r="1.600"/><circle cx="16" cy="13" r="1.600"/><circle cx="8" cy="18" r="1.600"/><circle cx="12" cy="18" r="1.600"/><circle cx="16" cy="18" r="1.600"/></g>',
  draw: '<g stroke="#23211d" stroke-width="1.300"><rect x="2" y="5" width="12" height="16" rx="2.500" fill="#cfe3ff" transform="rotate(-10 8 13)"/><rect x="9" y="4" width="12" height="16" rx="2.500" fill="#fff" transform="rotate(8 15 12)"/></g><path d="M15 8v8M11 12h8" stroke="#17847c" stroke-width="2.600" stroke-linecap="round" transform="rotate(8 15 12)"/>',
  star: '<path d="M12 1l3.300 7 7.700 1-5.600 5.400 1.400 7.600L12 18.300 5.200 22l1.400-7.600L1 9l7.700-1z" fill="#ffcf3f" stroke="#a06a00" stroke-width="1.200" stroke-linejoin="round"/>',
  heal: '<path d="M12 2q2.500 0 4 2.800l6 11.200q2 5-3 5H5q-5 0-3-5L8 4.800Q9.500 2 12 2z" fill="#fff" stroke="#2c3b34" stroke-width="1.300"/><path d="M8 14h8v7H8z" fill="#1d3a2c"/>',
  plan: '<path d="M12 1l2 3 3.500-1 .5 3.500L21.500 8 20 11l2 3-3 2-.2 3.500-3.500 0L13 22.500l-3-2-3.500 1L6 18l-3.500-1.500L4 13 2 10l3-2 .2-3.500 3.500.2z" fill="#8ee0b0" stroke="#1c5a3c" stroke-width="1.300"/><circle cx="12" cy="12" r="4" fill="#1c5a3c"/>',
  up: '<path d="M12 2l9 10h-5v10H8V12H3z" fill="#ff9a3c" stroke="#8a4300" stroke-width="1.400" stroke-linejoin="round"/>',
  junk: '<path d="M5 18a5 5 0 0 1 0-9 6 6 0 0 1 11-2 5.500 5.500 0 0 1 3 11z" fill="#a59c8c" stroke="#5a5146" stroke-width="1.400"/>',
  gear: '<path d="M10.300 1h3.400l.6 3 2.300 1 2.600-1.700 2.400 2.400L19.900 8.300l1 2.300 3 .6v3.400l-3 .6-1 2.300 1.700 2.600-2.400 2.400-2.600-1.700-2.300 1-.6 3h-3.400l-.6-3-2.300-1-2.600 1.700-2.400-2.400 1.700-2.600-1-2.300-3-.6v-3.400l3-.6 1-2.300L2.400 5.700l2.400-2.400L7.400 5l2.300-1z" transform="translate(.6 .2) scale(.95)" fill="#d9a441" stroke="#5a3a08" stroke-width="1.300"/><circle cx="12" cy="12.300" r="3.800" fill="#3a2606"/>',
  drain: '<path d="M13 1L4 14h6l-1 9 10-14h-6z" fill="#ffcf3f" stroke="#7a4a00" stroke-width="1.300"/><path d="M3 3l18 18" stroke="#ff4030" stroke-width="3"/>',
  thorn: '<path d="M13 1L4 14h6l-1 9 10-14h-6z" fill="#7cc8ff" stroke="#0f4a70" stroke-width="1.300"/>',
  wrench: '<path d="M15 2.500a5.500 5.500 0 0 0-4.700 8L3 17.800 6.200 21l7.300-7.300a5.500 5.500 0 0 0 7.300-6.800L17.500 10 14 9.500 13.600 6z" fill="#7dffb0" stroke="#0d3a26" stroke-width="1.300"/>',
  call: '<path d="M12 2l9 8h-6v5H9v-5H3z" fill="#ff9a8c" stroke="#7d1410" stroke-width="1.300"/><path d="M4 18h16v4H4z" fill="#ff9a8c" stroke="#7d1410" stroke-width="1.300"/>',
  mark: '<circle cx="12" cy="12" r="9.500" fill="#fff" stroke="#7d1410" stroke-width="1.400"/><circle cx="12" cy="12" r="6" fill="#ff5a4d"/><circle cx="12" cy="12" r="2.600" fill="#fff"/><path d="M12 0v5M12 19v5M0 12h5M19 12h5" stroke="#7d1410" stroke-width="2"/>',
  heart: '<path d="M12 21C2 14 1 9 3 6c2.500-4 7-3 9 0 2-3 6.500-4 9 0 2 3 1 8-9 15z" fill="#ff6a5c" stroke="#7d1410" stroke-width="1.200"/>',
};
const ic = (k, c = '') => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${P[k]}</svg>`;
const mainIcon = K => { const a = K.b.ops.map(o => o[1]); return K.t === 'P' ? 'plan' : a.includes('ADMG') ? 'all' : K.t === 'A' ? 'hit' : a.includes('HEAL') ? 'heal' : a.includes('EN') && a[0] === 'EN' ? 'star' : a.includes('CALC') && a[0] === 'CALC' ? 'calc' : a[0] === 'DRAW' ? 'draw' : a.some(x => /CHILL/.test(x)) && a[0] !== 'SH' ? 'cold' : a.length ? 'shield' : 'junk'; };

// ---------- card ----------
function lines(c, q, lv) {
  const s = Eng.side(c), L = s.ops.filter(o => o[4]).map(o => { const V = o[0] === '-' && lv && lv[o[1]]; if (V && V.hi && V.one !== null && ['DMG', 'ADMG', 'SH', 'CHILL', 'ACHILL'].includes(o[1])) return `<li>${o[4].replace(/[0-9]+/, `<i class="hi">${V.one ?? V.t}</i>`)}</li>`; const m = o[4].match(/^(이어받기|셋째|냉각된 상대|기운이 절반 이하인 상대|세 친구가 모두 움직인 턴): (.*)$/); return m ? `<li class="${q && q[o[0]] ? 'on' : ''}"><b>${m[1]}</b> ${m[2]}</li>` : `<li>${o[4]}</li>`; });
  if (c.id === 'DUST') L.push('<li>쓸 수 없는 카드</li>'); if (c.id === 'WIRE') L.push('<li>쓰면 사라집니다</li>');
  if (s.f.includes('K')) L.push('<li><b>남기기</b></li>'); if (s.f.includes('O') && c.id !== 'WIRE') L.push('<li><b>한 번만</b></li>');
  return L;
}
const FXK = { DMG: 'atk', ADMG: 'atk', PCD: 'atk', SH: 'grd', PFSH: 'grd', CHILL: 'cold', ACHILL: 'cold', CALC: 'calc', X2CALC: 'calc', DRAW: 'draw', HEAL: 'heal', EN: 'nrg', MARK: 'atk', TWICE: 'atk', STUN: 'cold' };
const fxOf = K => (K.junk ? 'junk' : K.t === 'P' ? 'plan' : K.t === 'A' ? 'atk' : FXK[K.b.ops[0][1]] || 'junk');
const NUM = { DMG: 'hit', ADMG: 'all', PCD: 'hit', SH: 'shield', CHILL: 'cold', ACHILL: 'cold', CALC: 'calc', DRAW: 'draw', HEAL: 'heal', EN: 'star', MARK: 'mark' };
// the numbers that always happen, big enough to read while the cards overlap
const nums = (K, s, lv) => { const o = s.ops.filter(x => x[0] === '-' && NUM[x[1]]).slice(0, 3); return (K.t === 'P' ? `<b class="pl">${ic('plan')}</b>` : '') + o.map(x => lv && lv[x[1]] ? `<b class="q-${FXK[x[1]]} ${lv[x[1]].hi ? 'hi' : ''}">${ic(NUM[x[1]])}${lv[x[1]].t}${lv[x[1]].x ? `<small>${lv[x[1]].x}</small>` : ''}</b>` : `<b class="q-${FXK[x[1]]}">${ic(NUM[x[1]])}${x[1] === 'PCD' ? x[2] + '<small>×장</small>' : x[2] + (x[3] && x[1] === 'DMG' ? `<small>×${x[3]}</small>` : '')}</b>`).join(''); };
function cardHTML(c, { q, lv, cls = '', extra = '', tag = 'div' } = {}) {
  const K = Eng.BY[c.id], s = Eng.side(c), L = lines(c, q, lv), len = L.join('').replace(/<[^>]+>/g, '').length, face = o => `<img src="pic/${IMG[o]}_front.webp" alt="" draggable="false">`;
  const who = K.o === 'S' ? `` : "";
  return `<${tag} class="card o-${K.o} k-${K.t} r-${K.r} f-${fxOf(K)} ${c.up ? 'up' : ''} ${cls}" data-id="${c.id}"><span class="cost">${K.no ? '×' : s.c}</span><div class="art"><img src="pic/cards/${c.id}.webp" alt="" draggable="false"></div><div class="nums">${nums(K, s, lv)}</div>${who}<h3>${K.n}${c.up ? '+' : ''}</h3><ul class="${len > 23 || L.length > 3 ? 'long' : L.length > 2 || len > 17 ? 'mid' : ''}">${L.join('')}</ul><div class="kind">${NAME[K.o]} · ${KIND[K.t]}${RAR[K.r] ? ' · ' + RAR[K.r] : ''}</div>${extra}</${tag}>`;
}
const WORDS = { '이어받기': '이번 턴 바로 앞의 친구 카드가 다른 친구의 것이면 더해지는 효과', '셋째': '이번 턴에 세 번째 이후로 쓰면 더해지는 효과', '계산': '다음 공격의 첫 타격에 그만큼 피해를 더하고 사라짐', '냉각': '상대의 다음 공격을 한 대마다 그만큼 약하게 하고 사라짐. 8×4 공격에 냉각 7이면 1×4', '빈틈': '상대가 움직일 때까지, 내 공격이 한 대마다 그만큼 더 아픔', '남기기': '턴이 끝나도 손에 남음', '한 번만': '쓰면 이번 전투에서 빠짐', '작전': '전투가 끝날 때까지 효과가 이어짐', '보호막': '받을 피해를 막음. 다음 내 턴이 시작되면 사라짐', '정지': '큰 공격을 준비하는 상대에게 그 턴 안에 정해진 피해를 주면 공격이 취소됨', '반격 전류': '공격 카드로 때릴 때마다 피해를 돌려받음' };
const words = c => { const t = lines(c).join(' ') + (Eng.BY[c.id].t === 'P' ? '작전' : ''); return Object.keys(WORDS).filter(w => t.includes(w)); };

// ---------- background ----------
const EMB = { yard: ['#fff3cc', 3], store: ['#f3e2ff', 3], core: ['#ffd08a', 9], den: ['#fff3cc', 3] };
function bg(k) { const b = $('#bg'); if (b.dataset.k === k) return; b.dataset.k = k; b.style.backgroundImage = `url(pic/bg_${k}.webp)`; FX.embers(...EMB[k]); }

// ---------- saving ----------
const save = () => { if (run && !run.done) store.set('run3', { run, f: scr === 'fight' ? f : null, scr }); };
const clearSave = () => store.set('run3', null);

// ---------- helpers for screens ----------
const click = (el, fn) => { el?.addEventListener('click', e => { Snd.resumeAudio(); fn(e); }); };
function show(html, name) { scr = name; view.innerHTML = html; fx.innerHTML = ''; hideTip(); sel = null; app.dataset.s = name; }
function overlay(html, close = true) { top_.innerHTML = `<div class="pane">${html}${close ? '<button id="cls">닫기</button>' : ''}</div>`; top_.scrollTop = 0; if (close) click($('#cls'), closeTop); }
const closeTop = () => { top_.innerHTML = ''; };
const sorted = a => [...a].sort((x, y) => 'GTLSX'.indexOf(Eng.BY[x.id].o) - 'GTLSX'.indexOf(Eng.BY[y.id].o) || x.id.localeCompare(y.id));
const showCards = (t, a, note = '') => { overlay(`<h2>${t} ${a.length}장</h2>${note ? `<p>${note}</p>` : ''}<div class="gridc">${sorted(a).map(c => cardHTML(c)).join('') || '<p>카드가 없습니다.</p>'}</div>`); Snd.play('pick', .6); };
const RARN = { C: '일반', U: '고급', R: '희귀' };
const relIcon = id => `<img class="ri r-${Eng.RL[id].r}" src="pic/r_${id}.webp" alt="${Eng.RL[id].n}" data-rel="${id}" data-tip="${Eng.RL[id].n}: ${Eng.RL[id].d}" draggable="false">`;
const relTile = (id, extra = '', tag = 'button') => { const R = Eng.RL[id]; return `<${tag} class="rt r-${R.r}" data-id="${id}"><img src="pic/r_${id}.webp" alt=""><span><b>${R.n}</b><em>${RARN[R.r]}</em>${R.d}</span>${extra}</${tag}>`; };
const partsHTML = n => `<span class="pt" data-tip="부품: 상점에서 쓰는 돈">${ic('gear')}<b>${n}</b></span>`;
// the bar on top of every screen of a run
const barBtns = (map, n) => `${map ? `<button id="bmap" class="ib" aria-label="지도" data-tip="지도">${uic('mapi')}</button>` : ''}<button id="deck" class="ib" aria-label="내 덱" data-tip="내 덱">${uic('deck')}<b>${n}</b></button><button id="men" class="ib" aria-label="메뉴" data-tip="메뉴">${uic('gear')}</button>`;
const runBar = (name, map = true) => `<div class="bar"><span class="hpv" data-tip="기운: 0이 되면 집니다">${uic('heart')}<b>${run.hp}/${run.max}</b></span>${partsHTML(run.parts)}<span class="rn">${name}${map && run.row >= 0 ? `<small>${run.row + 1}/${Eng.ROWS + 1}</small>` : ''}</span><span class="sp"></span>${barBtns(map, run.deck.length)}<span class="rels">${run.rel.map(relIcon).join('')}</span></div>`;
function bindBar() { click($('#deck'), () => showCards('내 덱', run.deck)); click($('#men'), menu); click($('#bmap'), () => { overlay('<div class="mapv"></div>'); drawMap($('.mapv', top_), false); }); }
const screenOf = (name, body, cls = '') => `<div class="rs ${cls}">${runBar(name)}<div class="body">${body}</div></div>`;

function menu() {
  overlay(`<h2>잠깐 멈춤</h2><div class="row"><button class="q" id="m1">효과음 ${opt.sound ? '켜짐' : '꺼짐'}</button><button class="q" id="m2">음악 ${opt.music ? '켜짐' : '꺼짐'}</button><button class="q" id="m3">도움말</button></div><div class="row"><button class="q" id="m4">첫 화면으로 (저장됨)</button></div>${opt.music && Snd.music.now() ? `<p class="now">지금 나오는 곡: ${Snd.music.now()}</p>` : ""}`);
  click($('#m1'), () => { opt.sound = !opt.sound; applyOpt(); menu(); }); click($('#m2'), () => { opt.music = !opt.music; applyOpt(); menu(); }); click($('#m3'), help); click($('#m4'), () => { closeTop(); save(); title(); });
}
function applyOpt() { store.set('opt', opt); Snd.setVolume('sfx', opt.sound ? 4 : 0); Snd.music.enable(opt.music); }
function help() {
  overlay(`<h2>놀이 방법</h2><div class="hlp"><p>지도에서 길을 골라 맨 끝의 보스를 멈추면 이깁니다. 기운이 0이 되면 처음부터 다시 시작합니다.</p><div class="lg">${Object.keys(NODE).map(k => `<span class="n-${k}">${nodeIcon(k)}${NODE[k][0]}</span>`).join('')}</div><p><b>카드 쓰기</b> 카드를 고르고 한 번 더 누릅니다. 위로 끌어 올려도 됩니다. 매 턴 별빛 3과 카드 5장을 받고, 남은 카드는 버려집니다.</p><p><b>상대 머리 위</b> 칼과 숫자는 이번에 들어올 피해입니다. 보호막으로 막으세요.</p><p><b>큰 공격</b> 상대 위에 막대가 보이면, 그 턴에 막대가 다 찰 만큼 때려 공격을 멈출 수 있습니다.</p><p><b>발명품</b> 이번 판 내내 이어지는 효과입니다. 화면 위에 모입니다.</p><p><b>경험치</b> 이기든 지든 한 판이 끝나면 받습니다. 모이면 새 카드, 발명품, 출발 선물이 열려 다음 판부터 나옵니다.</p>${Object.entries(WORDS).map(([k, v]) => `<p><b>${k}</b> ${v}</p>`).join('')}<p><b>키보드</b> 숫자 카드, 엔터 쓰기, E 턴 끝내기, Z 되돌리기</p><p class="crd"><b>음악</b> 드럼 연주: Groove MIDI Dataset, Google LLC (CC BY 4.0), 일부 편집. 악기 녹음: Karoryfer Lecolds, Versilian Studios (CC0).</p></div>`);
}

// ---------- experience: every run adds to it, won or lost; it opens new cards, inventions and gifts ----------
const KN = { cards: ['카드', '장'], rel: ['발명품', '개'], gift: ['출발 선물', '가지'] }, stepName = x => `${KN[x.k][0]} ${x.ids.length}${KN[x.k][1]}`;
function getExp() {
  let x = store.get('exp', null); if (x) return x;
  const old = store.get('hist3', []), xp = Math.min(770, old.reduce((a, h) => a + Math.round((((h.win ? 12 : h.row || 0)) * 8 + Math.floor((h.win ? 12 : h.row || 0) * .55) * 10 + (h.win ? 120 : 0) + (h.rel?.length || 0) * 4) * ({ normal: 1.2, hard: 1.5 }[h.lv] || 1)), 0));   // runs played before this existed count too
  x = { xp, seen: 0, fresh: [], old: xp > 0 }; store.set('exp', x); return x;
}
function bank(R, win) { const x = getExp(), s = Eng.score(R, win), a = x.xp; x.xp += s.xp; store.set('exp', x); return { ...s, a, b: x.xp }; }
const newRun = lv => { const x = getExp(), a = x.fresh.splice(0, 2); store.set('exp', x); const r = Eng.newRun(lv, seed(), Eng.levelOf(x.xp).lv, a); r.tag = a; return r; };
const newTag = id => (run?.tag?.includes(id) ? '<span class="nw">새 카드</span>' : '');
const xpHTML = v => { const l = Eng.levelOf(v), st = Eng.STEPS[l.lv]; return `<span class="xph">${uic('xp')}<b>해금 ${l.lv}/${Eng.STEPS.length}</b><em>${st ? `다음 ${stepName(st)}까지 경험치 ${l.need - l.xp}` : '모두 열었습니다'}</em></span><span class="xpb"><i style="width:${st ? (l.xp / l.need * 100).toFixed(1) : 100}%"></i></span>`; };
// shows what has just been opened, one step after another
function reveal(done, note = '') {
  const x = getExp(), l = Eng.levelOf(x.xp).lv; if (x.seen >= l) return done && done(); const st = Eng.STEPS[x.seen], n = ++x.seen; if (st.k === 'cards') x.fresh.push(...st.ids); store.set('exp', x);
  overlay(`<h2 class="opn">${stepName(st)}${josa2(KN[st.k][1])} 새로 열렸습니다</h2><p>${note || `해금 ${n}단계. 다음 판부터 나옵니다.`}</p>${st.k === 'cards' ? `<div class="pick rv">${st.ids.map(id => cardHTML({ id })).join('')}</div>` : st.k === 'rel' ? `<div class="rgrid rv">${st.ids.map(id => relTile(id, '', 'div')).join('')}</div>` : `<div class="chs rv">${st.ids.map(i => `<div class="gf"><b>${Eng.GIFTS[i].t}</b><small>${Eng.GIFTS[i].d}</small></div>`).join('')}</div>`}<div class="row"><button id="okv" class="p">좋아</button></div>`, false);
  Snd.play('chest', .9); Snd.play('cheer', .6); [...$('.rv', top_).children].forEach((e, i) => { e.animate([{ opacity: 0, transform: 'translateY(60px) scale(.6) rotate(-8deg)' }, { opacity: 1, transform: 'translateY(-10px) scale(1.06) rotate(2deg)', offset: .7 }, { transform: 'none' }], { duration: quick ? 1 : 460, delay: quick ? 0 : 160 + i * 170, fill: 'backwards', easing: 'ease-out' }); if (!quick) setTimeout(() => Snd.play('power', .6, 1 + i * .15), 180 + i * 170); });
  click($('#okv'), () => { closeTop(); reveal(done); });
}
const josa2 = u => (u === '장' ? '이' : '가');
function steps() {
  const x = getExp(), l = Eng.levelOf(x.xp).lv;
  overlay(`<h2>해금 목록</h2><p>한 판이 끝날 때마다 경험치를 받습니다. 져도 받습니다.</p><div class="xpw">${xpHTML(x.xp)}</div><div class="stl">${Eng.STEPS.map((s, i) => `<div class="stp ${i < l ? 'on' : i === l ? 'cur' : ''}"><b>${i + 1}</b><span>${stepName(s)}</span><div>${s.ids.map(id => (i < l ? (s.k === 'cards' ? `<i data-tip="${Eng.BY[id].n}: ${Eng.side({ id }).ops.map(o => o[4]).filter(Boolean).join('. ')}"><img src="pic/cards/${id}.webp" alt=""><em>${Eng.BY[id].n}</em></i>` : s.k === 'rel' ? `<i class="sq" data-tip="${Eng.RL[id].d}"><img src="pic/r_${id}.webp" alt=""><em>${Eng.RL[id].n}</em></i>` : `<i class="gfs" data-tip="${Eng.GIFTS[id].d}"><em>${Eng.GIFTS[id].t}</em></i>`) : `<i class="lk">${uic('lock')}</i>`)).join('')}</div></div>`).join('')}</div>`);
}

// ---------- title ----------
const seed = () => (Date.now() ^ Math.random() * 1e9) | 0;
function title() {
  run = null; f = null; bg('yard'); vig.className = ''; Snd.music.set('title'); const sv = store.get('run3', null), best = store.get('hist3', []), wins = best.filter(h => h.win).length, hard = store.get('hard', false), foe = ['boss', 'reactor', 'carrier'][best.length % 3];
  show(`<div class="scr first ttl"><h1><span>별별</span> 카드 배틀</h1><div class="stagey">${three_('idle')}<b class="vs">VS</b>${still(foe, 'idle')}</div>${sv ? '<div class="row"><button id="cont" class="p">이어서 하기</button></div>' : ''}<div class="row lv">${['easy', 'normal', 'hard'].map((k, i) => `<button data-lv="${k}" id="lv_${k}" class="${sv ? '' : ['p', 'p b', 'p v'][i]}" ${k === 'hard' && !hard ? 'disabled' : ''}>${Eng.LEVELS[k].n}${k === 'hard' && !hard ? '<small>보통을 이기면 열림</small>' : ''}</button>`).join('')}</div><div class="row sm"><button id="hlp" class="q">놀이 방법</button><button id="prac" class="q">카드 연습장</button><button id="dex" class="q">발명품 도감</button></div><button id="xps" class="xpw" aria-label="해금 목록">${xpHTML(getExp().xp)}</button>${best.length ? `<p class="rec">지금까지 ${best.length}판, ${wins}번 성공</p>` : ''}</div>`, 'title');
  if (sv) click($('#cont'), () => resume(sv));
  const start = lv => { const go = () => { closeTop(); if (sv) { bank(sv.run, false); clearSave(); } reveal(() => { run = newRun(lv); enterRoom(); }); }; if (!sv) return go(); overlay(`<h2>하던 판이 있습니다</h2><p>${Eng.score(sv.run, false).xp ? `새로 시작하면 하던 판은 끝나고, 지금까지의 경험치 ${nl(Eng.score(sv.run, false).xp)} 받습니다.` : '새로 시작하면 하던 판은 사라집니다.'}</p><div class="row"><button id="y" class="p">새로 시작</button><button class="q" id="n">그만두기</button></div>`, false); click($('#y'), go); click($('#n'), closeTop); };
  $$('[data-lv]').forEach(b => click(b, () => start(b.dataset.lv))); click($('#prac'), practice); click($('#hlp'), help); click($('#dex'), dex); click($('#xps'), steps);
  const x = getExp(); if (x.old) { x.old = false; store.set('exp', x); reveal(null, `지금까지 한 판의 기록으로 경험치 ${nl(x.xp)} 받았습니다.`); } else if (x.seen < Eng.levelOf(x.xp).lv) reveal();
}
function dex() { const s = store.get('dex', {}); overlay(`<h2>발명품 도감 ${Object.keys(s).length}/${Eng.RELICS.length}</h2><p>한 번이라도 손에 넣은 발명품이 기록됩니다.</p><div class="rgrid">${Eng.RELICS.map(R => (s[R.id] ? relTile(R.id, '', 'div') : `<div class="rt un"><img src="pic/r_${R.id}.webp" alt=""><span><b>???</b><em>${RARN[R.r]}</em>${Eng.LOCK[R.id] > Eng.levelOf(getExp().xp).lv ? `해금 ${Eng.LOCK[R.id]}단계에서 열립니다` : '아직 찾지 못했습니다'}</span></div>`)).join('')}</div>`); }
const learn = () => { const s = store.get('dex', {}); run.rel.forEach(r => { s[r] = 1; }); store.set('dex', s); };
const sceneOf = () => (run.type === 'boss' ? 'core' : run.row < 5 ? 'yard' : 'store');
function resume(sv) { run = sv.run; run.t0 = Date.now(); if (sv.scr === 'fight' && sv.f) { f = sv.f; bg(sceneOf()); fightScreen(); } else enterRoom(); }

// ---------- rooms ----------
const NODE = { fight: ['전투', '이기면 부품과 카드 한 장'], elite: ['강적', '훨씬 세지만 이기면 발명품을 줍니다'], event: ['사건', '무슨 일이 생길지 고르는 곳'], shop: ['고물상', '부품으로 카드와 발명품을 삽니다'], chest: ['보물', '발명품 둘 중 하나를 가집니다'], rest: ['정비', '기운을 회복하거나 카드를 강화합니다'], boss: ['보스', '이 구역의 마지막 상대'] };
const roomName = () => (run.type === 'spar' ? '훈련' : NODE[run.type]?.[0] || '출발');
function enterRoom() {
  if (run.pend) return pending(enterRoom);
  switch (run.stage) {
    case 'start': return gifts(); case 'map': return mapScreen(); case 'reward': return reward(); case 'rest': return rest(); case 'shop': return shop(); case 'chest': return chest(); case 'event': return event();
  }
  bg(sceneOf()); beginFight(run.en, run.deck, run.hp, run.lv, Eng.ri(run, 1e9), run.rel, run.max, run.rev);
}
function beginFight(en, deck, hp, lv, seed, rel, max, rev) { preFoes(en); ['G', 'T', 'L'].forEach(o => { REST[o] = 'idle'; }); FREST.length = 0; f = Eng.newFight(deck, en, hp, lv, seed, rel, max, rev); f.hp0 = hp; f.t0 = Date.now(); fightScreen(true); }
const leave = () => { Eng.leave(run); save(); wipe(enterRoom); };
// a steel shutter closes and opens between rooms
let wiping = false;
function wipe(fn) { if (quick) return fn(); if (wiping) return; wiping = true; const w = document.createElement('div'); w.className = 'wipe'; w.innerHTML = '<i></i><i></i>'; app.append(w); setTimeout(() => { wiping = false; fn(); w.classList.add('o'); setTimeout(() => w.remove(), 320); }, 260); }

const NI = {
  fight: '<path d="M6 8h12l2 4v6l-3 3H7l-3-3v-6z"/><path class="k" d="M7 12l4 1.600v2L7 14zM17 12l-4 1.600v2l4-1.600z"/><path d="M11 3h2v4h-2z"/>', elite: '<path d="M2 2l6 5h8l6-5-2 9v7l-4 4H8l-4-4v-7z"/><path class="k" d="M6.500 11l4.500 2.400v2.400l-4.500-2zM17.500 11L13 13.400v2.400l4.500-2z"/>',
  event: '<path d="M7 8.500C7 5 9 3 12.200 3 15.500 3 17.500 5 17.500 7.800c0 2.200-1 3.400-2.600 4.500-1.200.9-1.500 1.400-1.500 2.700h-3c0-2.300.6-3.300 2.200-4.500 1.200-.9 1.700-1.500 1.700-2.600 0-1.200-.8-2-2.100-2-1.400 0-2.200.9-2.200 2.600z"/><path d="M10.300 17.500h3.300v3.500h-3.300z"/>', shop: '<path d="M10.500 2h3l.6 2.800 2 .9 2.500-1.500 2.100 2.100-1.500 2.500.9 2 2.800.6v3l-2.800.6-.9 2 1.500 2.500-2.100 2.100-2.500-1.500-2 .9-.6 2.800h-3l-.6-2.800-2-.9-2.500 1.500-2.100-2.100 1.500-2.500-.9-2L1.100 14.400v-3l2.800-.6.9-2-1.500-2.500 2.100-2.100 2.500 1.500 2-.9z" transform="translate(.4 -.4) scale(.97)"/><circle class="k" cx="12" cy="12.300" r="3.600"/>',
  chest: '<path d="M3 11V8q0-4 4-4h10q4 0 4 4v3z"/><path d="M3 12.500h7V15h4v-2.500h7V20H3z"/>', rest: '<path d="M15 2.500a5.500 5.500 0 0 0-4.700 8L3 17.800 6.200 21l7.300-7.300a5.500 5.500 0 0 0 7.300-6.800L17.500 10 14 9.500 13.600 6z"/>', boss: '<path d="M1 3l7 4h8l7-4-3 9 1 6-6 4H9l-6-4 1-6z"/>',
};
const nodeIcon = k => `<svg viewBox="0 0 24 24" class="ni">${NI[k]}</svg>`;
const bossKey = () => Eng.DEFS[run.X.find(d => Eng.DEFS[d].big)];
function mapPos(y, c, land) { const j = ((y * 7 + c * 13 + (run.seed0 & 15)) % 9 - 4) / 100, u = y === Eng.ROWS ? .945 : .04 + y * .0795, v = y === Eng.ROWS ? .5 : .11 + c * .195 + j * .7; return land ? [u * 100, v * 100] : [v * 100, (1 - u) * 100]; }
function drawMap(el, live) {
  const r = el.getBoundingClientRect(), land = r.width > r.height, next = live ? Eng.nextNodes(run) : [], P_ = (y, c) => mapPos(y, c, land), L = [], seen = (y, c) => run.path[y] === c;
  run.map.forEach((row, y) => row.forEach((n, c) => { if (n) n.nx.forEach(x => { const last = y === Eng.ROWS - 1, a = P_(y, c), b = P_(y + 1, x), on = seen(y, c) && (last ? run.row === Eng.ROWS : seen(y + 1, x)), go = live && y === run.row && c === run.col; L.push(`<path class="${on ? 'on' : go ? 'go' : ''}" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`); }); }));
  const B = bossKey(), b = P_(Eng.ROWS, 0), here = run.row >= 0 ? P_(run.row, run.col) : null;
  el.classList.toggle('land', land);
  el.innerHTML = `<svg class="ln" viewBox="0 0 100 100" preserveAspectRatio="none">${L.sort((x, y) => x.includes('"on"') - y.includes('"on"')).join('')}</svg>` + run.map.map((row, y) => row.map((n, c) => { if (!n) return ''; const p = P_(y, c), ok = live && y === run.row + 1 && next.includes(c), st = seen(y, c) ? 'd' : ok ? 'ok' : y <= run.row ? 'x' : ''; return `<button class="nd n-${n.t} ${st}" style="left:${p[0]}%;top:${p[1]}%" ${ok ? '' : 'tabindex="-1"'} data-c="${c}" data-y="${y}" data-tip="${NODE[n.t][0]}: ${NODE[n.t][1]}">${nodeIcon(n.t)}</button>`; }).join('')).join('') +
    `<button class="nd bossn ${live && run.row === Eng.ROWS - 1 ? 'ok' : ''}" style="left:${b[0]}%;top:${b[1]}%" data-c="2" data-y="${Eng.ROWS}" data-tip="보스: ${B.name}"><img src="pic/e/${B.key}_idle.webp" alt=""><b>${B.name}</b></button>` + (here ? `<div class="me" style="left:${here[0]}%;top:${here[1]}%"><img src="pic/tai_three.webp" alt=""></div>` : '');
  if (live) $$('.nd.ok', el).forEach(n => click(n, () => { if (wiping || el.dataset.go) return; el.dataset.go = 1; const c = +n.dataset.c, y = +n.dataset.y; Snd.play('step', .9); const m = $('.me', el), p = [n.style.left, n.style.top]; if (m) { m.style.left = p[0]; m.style.top = p[1]; } n.classList.add('hitn'); setTimeout(() => { Eng.enter(run, y === Eng.ROWS ? 2 : c); save(); wipe(enterRoom); }, quick ? 0 : 330); }));
}
function mapScreen() {
  bg('yard'); Snd.music.set('road'); const B = bossKey();
  show(`<div class="rs map">${runBar(`1막 ${run.row + 1}/${Eng.ROWS + 1}`, false)}<div class="mapw"><div class="mapv"></div><div class="lg">${Object.keys(NODE).filter(k => k !== 'boss').map(k => `<span class="n-${k}">${nodeIcon(k)}${NODE[k][0]}</span>`).join('')}</div></div></div>`, 'map');
  bindBar(); drawMap($('.mapv'), true); save();
  if (run.row < 0 && !tipsSeen.map) { tipsSeen.map = 1; store.set('tips', tipsSeen); speak('T', `빛나는 곳을 눌러 길을 골라. 끝에는 ${B.name}, 그 전에 강해져야 해.`); }
}
function speak(o, t) { const e = document.createElement('div'); e.className = `say o-${o} mapsay`; e.innerHTML = `<img src="pic/${IMG[o]}_three.webp" alt=""><span><b>${NAME[o]}</b>${t}</span>`; e.addEventListener('click', () => e.remove()); view.firstChild.append(e); setTimeout(() => e.remove(), 7000); }
addEventListener('resize', () => { if (scr === 'map') drawMap($('.mapv'), true); });

// what an answer brought
const gotHTML = g => `<div class="got">${(g || []).map(([k, v]) => (k === 'hp' ? `<span class="${v < 0 ? 'bad' : 'good'}">${ic('heart')}기운 ${v > 0 ? '+' : ''}${v}</span>` : k === 'max' ? `<span class="good">${ic('heart')}최대 기운 +${v}</span>` : k === 'parts' ? `<span class="${v < 0 ? 'bad' : ''}">${ic('gear')}부품 ${v > 0 ? '+' : ''}${v}</span>` : k === 'rel' ? relTile(v, '', 'div') : k === 'up' ? `<span class="good">${ic('up')}${Eng.BY[v].n} 강화</span>` : k === 'rm' ? `<span>${ic('junk')}${Eng.BY[v].n} 빠짐</span>` : `<span>${ic('draw')}${Eng.BY[v].n} 추가</span>`)).join('')}</div>`;
// choices that need a card
function pending(back) {
  const [k, c] = run.pend, done = x => { closeTop(); Eng.resolve(run, x); Snd.play(x == null ? 'pick' : k === 'rm' ? 'junk' : 'plan', .9); save(); back(); };
  if (scr !== 'event' && scr !== 'shop' && scr !== 'start') { bg('den'); show(screenOf(roomName(), ''), 'event'); bindBar(); }
  if (k === 'cards') { overlay(`<h2>카드 한 장을 고르세요</h2><div class="pick">${c.map(id => cardHTML({ id }, { tag: 'button' })).join('')}</div><div class="row"><button class="q" id="skip">넣지 않기</button></div>`, false); $$('.pick .card', top_).forEach((e, i) => click(e, () => done(c[i]))); return click($('#skip'), () => done(null)); }
  chooseCard(k, done, null);
}
// pick a card of the deck to upgrade ("up") or to take out ("rm"); shows the result before it happens
function chooseCard(k, done, cancel) {
  const a = sorted(run.deck.filter(c => (k === 'up' ? !c.up && !Eng.BY[c.id].junk : true)));
  const list = () => { overlay(`<h2>${k === 'up' ? '강화할 카드를 고르세요' : '뺄 카드를 고르세요'}</h2><div class="gridc">${a.map(c => cardHTML(c)).join('')}</div>${cancel ? '<div class="row"><button class="q" id="cn">그만두기</button></div>' : ''}`, false); click($('#cn'), () => { closeTop(); cancel(); });
    $$('.gridc .card', top_).forEach((el, i) => click(el, () => { const c = a[i]; overlay(k === 'up' ? `<h2>이렇게 바뀝니다</h2><div class="pick arrow" style="--pf:19px">${cardHTML(c)}${cardHTML({ ...c, up: true })}</div><div class="row"><button id="y" class="p">강화하기</button><button class="q" id="n">다시 고르기</button></div>` : `<h2>이 카드를 덱에서 뺄까요?</h2><div class="pick" style="--pf:19px">${cardHTML(c)}</div><div class="row"><button id="y" class="p">빼기</button><button class="q" id="n">다시 고르기</button></div>`, false); click($('#n'), list); click($('#y'), () => done(run.deck.indexOf(c))); })); };
  list();
}
function gifts() {
  bg('yard'); Snd.music.set('road'); const d = run.data;
  if (d.done != null) return after('출발 준비 끝', '공장 문이 열린다. 돌아올 때는 전부 조용해져 있을 것이다.', 'ev_lead');
  show(screenOf('출발', `<div class="ev">${evImg({ img: 'start' })}<div class="tx"><h2>무엇을 챙겨 갈까</h2><p>공장 전체가 폭주했다. 문이 열리기 전에 하나만 챙길 수 있다.</p><div class="chs">${d.gifts.map((g, i) => `<button data-i="${i}">${Eng.GIFTS[g].t}<small>${Eng.GIFTS[g].d}</small></button>`).join('')}</div></div></div>`), 'start');
  bindBar(); save(); $$('.chs button').forEach(b => click(b, () => { Eng.choose(run, +b.dataset.i); Snd.play('power', .8); save(); enterRoom(); }));
}
function after(t, tx, img, dim) {   // the result of an answer
  show(screenOf(roomName(), `<div class="ev">${evImg({ img, dim })}<div class="tx"><h2>${t}</h2><p>${tx}</p>${gotHTML(run.got)}<div class="row l"><button id="go" class="p">계속</button></div></div></div>`), 'event'); bindBar(); learn(); save();
  const g = run.got || []; if (g.some(x => x[0] === 'rel')) { Snd.play('chest', .9); FX.sparks(app.clientWidth * .62, app.clientHeight * .5, 40, ['#ffd76a', '#fff'], 700); } else if (g.some(x => x[0] === 'hp' && x[1] < 0)) { Snd.play('hit2', .9); FX.shake(14); vig.classList.add('hit'); setTimeout(() => vig.classList.remove('hit'), 500); } else if (g.some(x => x[0] === 'hp' || x[0] === 'max')) Snd.play('heal', .8); else if (g.some(x => x[0] === 'parts')) Snd.play('coin', .9);
  click($('#go'), leave);
}
function event() {
  const e = Eng.EV[run.data.id]; bg(run.row < 5 ? 'store' : 'den'); Snd.music.set('road');
  if (run.data.done != null) return after(e.n, run.note || e.ch[run.data.done].r || '', e.img, e.dim);
  show(screenOf('사건', `<div class="ev">${evImg(e)}<div class="tx"><h2>${e.n}</h2><p>${e.tx}</p><div class="chs">${e.ch.map((c, i) => `<button data-i="${i}" ${c.need > run.parts ? 'disabled' : ''}>${c.t}<small>${c.d}</small></button>`).join('')}</div></div></div>`), 'event');
  bindBar(); save(); $$('.chs button').forEach(b => click(b, () => { if (!Eng.choose(run, +b.dataset.i)) return; Snd.play('pick', .8); save(); run.stage === 'fight' ? wipe(enterRoom) : enterRoom(); }));
}
function rest() {
  bg('den'); Snd.music.set('calm'); const h = Eng.restHeal(run);
  show(screenOf('정비', `<div class="ev"><div class="pic"><img src="pic/v/rest.webp" alt=""></div><div class="tx"><h2>잠깐 숨을 고른다</h2><p>${run.row === Eng.ROWS - 1 ? `다음은 ${bossKey().name}. 마지막 정비다.` : '문을 잠그고 불을 켰다. 한 가지 일만 할 수 있다.'}</p>${run.data?.warm ? `<div class="got"><span class="good">${ic('heart')}보온병: 기운 +${run.data.warm}</span></div>` : ''}<div class="chs"><button id="r1" class="${run.hp < run.max * .6 ? 'p' : ''}">삼각김밥으로 회복<small>기운 ${h} 회복 (${run.hp} → ${run.hp + h})</small></button><button id="r2" class="${run.hp < run.max * .6 ? '' : 'p'}">카드 강화<small>카드 한 장을 더 좋게 만듭니다</small></button></div></div></div>`), 'rest');
  bindBar(); save();
  click($('#r1'), () => { if (wiping) return; run.log.push({ row: run.row, rest: 'heal', n: h }); Eng.healRun(run, h); Snd.play('heal', .9); FX.pillar(app.clientWidth * .28, app.clientHeight, 420, app.clientHeight * .7, '#5dff9a', 1); setTimeout(leave, quick ? 0 : 420); });
  click($('#r2'), () => chooseCard('up', i => { closeTop(); run.deck[i].up = true; run.log.push({ row: run.row, rest: 'up', id: run.deck[i].id }); Snd.play('plan', .9); leave(); }, () => {}));
}
function chest() {
  bg('store'); Snd.music.set('road');
  const opened = () => { show(screenOf('보물', `<div class="ev"><div class="pic"><img src="pic/v/chest_open.webp" alt=""></div><div class="tx"><h2>하나만 가질 수 있다</h2><div class="chs rl">${run.data.rel.map(id => relTile(id)).join('')}</div></div></div>`), 'chest'); bindBar(); save(); $$('.rt').forEach(b => click(b, () => { if (wiping) return; Eng.gain(run, b.dataset.id); run.log.push({ row: run.row, chest: run.data.rel, pick: b.dataset.id }); learn(); Snd.play('power', .9); leave(); })); };
  if (run.data.open) return opened();
  show(screenOf('보물', `<div class="ev"><button class="pic chestb" id="op" aria-label="상자 열기"><img src="pic/v/chest.webp" alt=""></button><div class="tx"><h2>잠긴 보관함</h2><p>전원이 아직 살아 있다. 안에서 낮게 웅웅거리는 소리가 난다.</p><div class="row l"><button class="p" id="op2">연다</button></div></div></div>`), 'chest'); bindBar(); save();
  const go = async () => { if (run.data.open) return; run.data.open = true; save(); Snd.play('chest', 1); const im = $('.pic img'); im.animate([{ transform: 'none' }, { transform: 'rotate(-2deg) scale(1.03)' }, { transform: 'rotate(2deg) scale(1.05)' }, { transform: 'none' }], { duration: 160, iterations: 2 }); await wait(330); opened(); const p = mid($('.pic img'), .5); FX.shake(12); FX.pillar(p[0], p[1] + 60, 240, app.clientHeight * .7, '#ffb02e', 1.2); FX.sparks(...p, 60, ['#ffd76a', '#fff', '#ff9a3c'], 900); FX.flash(...p, 160, '#ffd890', .3); $$('.rt').forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateX(-60px) scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: quick ? 1 : 320, delay: quick ? 0 : 120 + i * 110, fill: 'both', easing: 'cubic-bezier(.2,1.4,.4,1)' })); };
  click($('#op'), go); click($('#op2'), go);
}
let shopSay = '';
function shop(keep) {
  bg('den'); Snd.music.set('shop'); const d = run.data, y = keep ? $('.body')?.scrollTop : 0, tag = (p, sold) => `<span class="price ${sold ? 'sold' : p > run.parts ? 'poor' : ''}">${sold ? '팔림' : `${ic('gear')}${p}`}</span>`;
  if (!keep) shopSay = ['「좋은 물건. 비싼 값.」', '「폭주한 녀석들 부품이면 다 받음.」', '「구경 무료. 만지면 유료.」'][run.row % 3];
  show(screenOf('고물상', `<div class="shop"><div class="pic"><p class="bub">${shopSay}</p><img src="pic/v/shop.webp" alt="고물상 로봇"></div><div class="goods"><div class="cds">${d.cards.map((c, i) => `<div class="it ${c.sold ? 'so' : ''}" data-k="cards" data-i="${i}">${cardHTML({ id: c.id }, { tag: 'button', extra: newTag(c.id) })}${tag(c.p, c.sold)}</div>`).join('')}</div><div class="rls">${d.rel.map((c, i) => `<div class="it ${c.sold ? 'so' : ''}" data-k="rel" data-i="${i}">${relTile(c.id)}${tag(c.p, c.sold)}</div>`).join('')}<div class="it ${d.rmd ? 'so' : ''}" data-k="rm" data-i="0"><button class="rt"><i class="rmi">${ic('junk')}</i><span><b>카드 빼기</b><em>한 번</em>덱에서 카드 1장을 뺍니다</span></button>${tag(d.rm, d.rmd)}</div></div><div class="row"><button id="out" class="p">나가기</button></div></div></div>`), 'shop');
  $('.body').scrollTop = y; bindBar(); save();
  $$('.it').forEach(el => click($('button', el), () => { const k = el.dataset.k, i = +el.dataset.i; if (el.classList.contains('so')) return;
    const p = k === 'rm' ? d.rm : d[k][i].p; if (p > run.parts) { shopSay = '「부품 모자람.」'; $('.bub').textContent = shopSay; Snd.play('deny', .8); el.classList.add('shakec'); return setTimeout(() => el.classList.remove('shakec'), 320); }
    if (k === 'rm') return chooseCard('rm', x => { closeTop(); Eng.buy(run, 'rm'); run.log.push({ row: run.row, rm: run.deck[x].id }); Eng.resolve(run, x); Snd.play('buy', .9); shopSay = '「이건 고철로 씀.」'; shop(true); }, () => {});
    const c = mid(el); Eng.buy(run, k, i); run.log.push({ row: run.row, buy: d[k][i].id, p }); learn(); Snd.play('buy', 1); shopSay = ['「거래 성립.」', '「안목 있음.」', '「환불 없음.」'][run.parts % 3]; shop(true); FX.sparks(...c, 26, ['#ffd76a', '#fff'], 480); }));
  click($('#out'), () => { if (!wiping) leave(); });
}
function reward() {
  const d = run.data; Snd.music.set('road'); bg(sceneOf());
  show(screenOf('승리', `<div class="pane rw"><h2>${d.rel ? '발명품을 손에 넣었다' : '덱에 넣을 카드를 고르세요'}</h2><div class="got"><span>${ic('gear')}부품 +${d.parts}</span>${d.heal ? `<span class="good">${ic('heart')}기운 +${d.heal}</span>` : ''}${d.rel ? relTile(d.rel, '', 'div') : ''}</div><div class="pick">${d.cards.map(id => cardHTML({ id }, { tag: 'button', extra: newTag(id) })).join('')}</div><div class="row"><button class="q" id="skip">넣지 않기</button></div></div>`), 'reward');
  bindBar(); learn(); save(); if (!d.shown) { d.shown = 1; Snd.play('coin', .8); if (d.rel) { Snd.play('chest', .9); setTimeout(() => { const e = $('.got .rt'); if (e) { const p = mid(e); FX.sparks(...p, 46, ['#ffd76a', '#fff'], 700); FX.flash(...p, 90, '#ffd890', .25); } }, 60); } }
  const take = id => { if (wiping) return; run.log.push({ row: run.row, offer: d.cards, pick: id }); if (id) run.deck.push({ id, up: false }); Snd.play(id ? 'power' : 'pick', .9); leave(); };
  $$('.pick .card').forEach((c, i) => click(c, () => take(d.cards[i]))); click($('#skip'), () => take(null));
}
function finish(win) {
  run.done = true; run.ms += Date.now() - run.t0; clearSave(); learn();
  const B = bossKey(), h = store.get('hist3', []), rec = { v: "0.6", d: new Date().toISOString(), win, lv: run.lv, row: run.row, room: run.type, boss: B.name, lost: win ? null : f.e.map(e => Eng.DEFS[e.def].name), hp: win ? f.hp : 0, min: +(run.ms / 60000).toFixed(1), turns: run.turns, relay: run.relay, dmg: run.dmg, rel: run.rel, deck: run.deck.map(c => c.id + (c.up ? '+' : '')), log: run.log, seed: run.seed0 };
  const open = win && run.lv === 'normal' && !store.get('hard', false); if (open) store.set('hard', true);
  const X = bank(run, win); rec.xp = X.xp; h.push(rec); store.set('hist3', h.slice(-40)); Snd.music.set('calm'); vig.className = ''; const R = run;
  show(`<div class="scr"><div class="pane"><h1>${win ? '폭주 정지' : '작전 실패'}</h1><p>${win ? `${B.name}을(를) 멈췄다. 공장이 조용해졌다.`.replace('을(를)', josa(B.name)) : `${run.row + 1}번째 방, ${run.type === 'boss' ? B.name : Eng.DEFS[f.e[0].def].name} 앞에서 멈췄다. 보스까지 ${Eng.ROWS - run.row}칸 남았다.`}</p>${open ? '<p class="new">새 난이도 「어려움」이 열렸습니다</p>' : ''}<div class="stagey">${three_(win ? 'win' : 'hurt')}</div><div class="xpp"><div class="xpl">${X.lines.map(([t, n, v]) => `<span><em>${t}${n > 1 || /열 번|방|발명품/.test(t) ? ` ${n}` : ''}</em><b>+${v}</b></span>`).join('')}${X.mult > 1 ? `<span><em>${Eng.LEVELS[R.lv].n}</em><b>×${X.mult}</b></span>` : ''}<span class="sum"><em>경험치</em><b>+${X.xp}</b></span></div><div class="xpw" id="xpw">${xpHTML(X.a)}</div></div><div class="stat"><div><b>${rec.min}분</b>걸린 시간</div><div><b>${rec.turns}</b>턴</div><div><b>${rec.relay}</b>이어받기</div><div><b>${rec.dmg}</b>준 피해</div></div>${run.rel.length ? `<div class="rels big">${run.rel.map(relIcon).join('')}</div>` : ''}<div class="row"><button id="ag" class="p">한 판 더</button><button class="q" id="dk">이번 덱 보기</button><button class="q" id="hm">첫 화면</button></div></div></div>`, 'end');
  click($('#ag'), () => reveal(() => { run = newRun(R.lv); enterRoom(); })); gainXP(X); click($('#dk'), () => showCards('이번 덱', R.deck)); click($('#hm'), title);
}
// the lines appear one after another, then the bar fills; a full bar opens the next step
async function gainXP(X) {
  const me = $('#xpw'), L = $$('.xpl span'), ok = () => scr === 'end' && $('#xpw') === me; L.forEach(e => { e.style.opacity = 0; }); await wait(500);
  for (const [i, e] of L.entries()) { if (!ok()) return; e.style.opacity = 1; e.animate([{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], { duration: quick ? 1 : 180 }); Snd.play(e.classList.contains('sum') ? 'power' : 'calc', .6, 1 + i * .07); await wait(e.classList.contains('sum') ? 360 : 170); }
  let v = X.a; const N = quick ? 1 : 46, st = X.xp / N; let l = Eng.levelOf(v).lv;
  for (let i = 0; i < N; i++) { if (!ok()) return; v = i === N - 1 ? X.b : v + st; me.innerHTML = xpHTML(Math.round(v)); const q = Eng.levelOf(Math.round(v)).lv; if (q > l) { l = q; me.animate([{ transform: 'scale(1.08)', filter: 'brightness(1.5)' }, { transform: 'none' }], { duration: quick ? 1 : 420 }); Snd.play('chime', .9); const p = mid(me); FX.sparks(...p, 40, ['#ffd34d', '#fff', '#ff8a3c'], 700); await wait(420); } else if (i % 6 === 0) Snd.play('coin', .25, 1 + i / N * .6); await wait(20); }
  await wait(350); if (ok() && !top_.innerHTML) reveal();
}
const josa = w => ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '을' : '를');

// ---------- practice ----------
const PG = [...Eng.GROUPS.A, ...Eng.GROUPS.B, ...Eng.GROUPS.E, ...Eng.GROUPS.X];
const groupName = g => { const lead = g.find(d => Eng.DEFS[d].lead); if (lead) return Eng.DEFS[lead].name; const u = [...new Set(g)]; return u.length > 1 ? u.map(d => Eng.DEFS[d].name).join(' + ') : Eng.DEFS[u[0]].name + (g.length > 1 ? ` ×${g.length}` : ''); };
function practice() {
  const p = store.get('prac3', { add: {}, en: 0, lv: 'easy', rel: [] });
  const n = () => Object.values(p.add).reduce((a, b) => a + b, 0), keep = () => store.set('prac3', p);
  const lv0 = Eng.levelOf(getExp().xp).lv, shut = id => (Eng.LOCK[id] || 0) > lv0; for (const id in p.add) if (shut(id)) delete p.add[id]; p.rel = p.rel.filter(id => !shut(id));
  const draw = () => {
    const y = $('.scr')?.scrollTop || 0;
    show(`<div class="scr"><div class="pane"><h2>카드 연습장</h2><p>상대를 고르고, 처음 덱 10장에 넣을 카드와 발명품을 누르세요.</p><div class="row sm">${PG.map((g, i) => `<button data-e="${i}" class="${i === p.en ? 'p' : 'q'}">${groupName(g)}</button>`).join('')}</div><div class="row"><button id="lv" class="q">${Eng.LEVELS[p.lv].n}</button><button id="go" class="p">전투 시작 (${10 + n()}장)</button><button id="cl" class="q">모두 비우기</button><button id="hm" class="q">첫 화면</button></div><div class="rels big pr">${Eng.RELICS.filter(R => !shut(R.id)).map(R => `<span class="${p.rel.includes(R.id) ? 'on' : ''}">${relIcon(R.id)}</span>`).join('')}</div><div class="gridc">${sorted(Eng.POOL).map(c => cardHTML({ id: c.id }, { cls: shut(c.id) ? 'shut' : '', extra: shut(c.id) ? `<span class="lk">${uic('lock')}해금 ${Eng.LOCK[c.id]}단계</span>` : p.add[c.id] ? `<span class="n">${p.add[c.id]}</span>` : '' })).join('')}</div></div></div>`, 'prac'); $('.scr').scrollTop = y;
    $$('[data-e]').forEach(b => click(b, () => { p.en = +b.dataset.e; keep(); draw(); }));
    $$('.pr .ri').forEach(b => click(b, () => { const id = b.dataset.rel; p.rel = p.rel.includes(id) ? p.rel.filter(x => x !== id) : [...p.rel, id]; keep(); Snd.play('pick', .6); draw(); }));
    $$('.gridc .card:not(.shut)').forEach(c => click(c, () => { const id = c.dataset.id, K = Eng.BY[id], max = K.r === 'R' || K.t === 'P' ? 1 : 3; p.add[id] = ((p.add[id] || 0) + 1) % (max + 1); keep(); Snd.play('pick', .6); draw(); }));
    click($('#lv'), () => { p.lv = { easy: 'normal', normal: 'hard', hard: 'easy' }[p.lv]; keep(); draw(); }); click($('#cl'), () => { p.add = {}; p.rel = []; keep(); draw(); }); click($('#hm'), title);
    click($('#go'), () => { prac = p; bg(PG[p.en].some(d => Eng.DEFS[d].big) ? 'core' : 'store'); const deck = Eng.START.map(id => ({ id })), max = Eng.MAXHP + (p.rel.includes('boots') ? 10 : 0); for (const id in p.add) for (let i = 0; i < p.add[id]; i++) deck.push({ id }); beginFight(PG[p.en], deck, max, p.lv, (Math.random() * 1e9) | 0, p.rel, max, false); });
  };
  run = null; bg('store'); draw();
}

// ---------- battle ----------
const pal = o => $('.p-' + o);
const DF = e => Eng.DEFS[e.def], IK = e => DF(e).key;
const BIG = e => DF(e).big ? 'big' : f.e.length === 1 ? 'one' : '';
function fightScreen(fresh) {
  const boss = f.e.some(e => DF(e).big), elite = !boss && f.e.some(e => [7, 8, 14].includes(e.def)); Snd.music.set(boss ? 'boss' : elite || (run && run.row >= 5) ? 'battle2' : 'battle'); undo = []; busy = false; tgt = f.e.findIndex(e => e.hp > 0); FX.clear(); vig.className = '';
  const hud = (id = '') => `<div class="hud" ${id ? `id="${id}"` : ''}><div class="hpr"><div class="hp"><i class="tr"></i><i class="pv"></i><i class="rl"></i><span></span></div><div class="blk">${uic('shield')}<b></b></div>${id ? '<div id="inc"></div>' : ''}</div><div class="sts" ${id ? 'id="tch"' : ''}></div></div>`;
  show(`<div class="bt">${run ? runBar(roomName()) : `<div class="bar"><span class="rn">연습</span><span class="sp"></span>${barBtns(false, f.hand.length + f.draw.length + f.disc.length)}<span class="rels">${f.rel.map(relIcon).join('')}</span></div>`}
  <div class="field"><div class="team"><div class="pals">${['G', 'T', 'L'].map(o => `<div class="pal o-${o} p-${o}" role="img" aria-label="${NAME[o]}" style="aspect-ratio:${META[WHO[o]].ar}">${figHTML(WHO[o], 'p')}</div>`).join('')}</div>${hud('thud')}</div><div id="combo"></div>
  <div class="foes n${f.e.length} ${boss ? 'hb' : ''}">${f.e.map((e, i) => `<div class="foe ${BIG(e)}" data-i="${i}"><div class="int"></div><div class="im" role="img" aria-label="${DF(e).name}" style="aspect-ratio:${META[IK(e)].ar}">${figHTML(IK(e), 'e')}</div>${hud()}</div>`).join('')}</div></div>
  <div class="low"><div class="hint" id="hint"></div><div class="hand" id="hand"></div><div id="kw"></div><div class="nrg" data-tip="별빛: 카드를 쓰는 힘. 매 턴 3으로 다시 찹니다."><b></b></div><button id="pd" class="pl" aria-label="뽑을 카드" data-tip="뽑을 카드">${uic('pile')}<b></b></button><button id="px" class="pl" aria-label="버린 카드" data-tip="버린 카드. 뽑을 카드가 떨어지면 섞여서 돌아옵니다">${uic('disc')}<b></b></button><button id="po" class="pl" aria-label="이번 전투에서 빠진 카드" data-tip="이번 전투에서 빠진 카드" hidden>${uic('out')}<b></b></button><div class="end"><button id="un">되돌리기</button><button class="go p" id="et">턴 끝내기</button></div></div><svg id="arw"></svg><div id="info"></div></div>`, 'fight');
  if (run) bindBar(); else { click($('#deck'), () => showCards('내 덱', [...f.hand, ...f.draw, ...f.disc, ...f.out, ...f.plans].filter(c => !Eng.BY[c.id].junk))); click($('#men'), menu); }
  click($('#pd'), () => showCards('뽑을 카드', f.draw, '나올 순서는 알 수 없습니다.')); click($('#px'), () => showCards('버린 카드', f.disc)); click($('#po'), () => showCards('빠진 카드', f.out, '이번 전투에는 다시 나오지 않습니다.')); look = ptr = null; click($('#et'), endTurn); click($('#un'), doUndo);
  $$('.foe').forEach(el => el.addEventListener('click', e => { const i = +el.dataset.i; if (busy || f.e[i].hp <= 0) return; tgt = i; if (sel != null) use(sel, i); else { render(); if (touched) inspect(look === i ? null : i); } }));
  $$('.foe,.team').forEach(el => { const w = el.dataset.i == null ? 'team' : +el.dataset.i; el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && sel == null && look !== w && !e.buttons && performance.now() > mute) inspect(w); }); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && look === w) inspect(null); }); }); $('.team').addEventListener('click', () => { if (sel == null && touched && !busy) inspect(look === 'team' ? null : 'team'); });
  $('.bt').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; ptr = [e.clientX, e.clientY]; if (sel == null || busy) return; const c = f.hand.find(c => c.k === sel); if (!c || !Eng.needsTarget(c)) return; const i = foeAt(...ptr); if (i >= 0 && i !== tgt) { tgt = i; render(); } else aim(); });
  $('.bt').addEventListener('pointerdown', e => { touched = e.pointerType !== 'mouse'; if (touched) ptr = null; if (look != null && !e.target.closest('.foe,.team')) inspect(null); }, true);
  $('.field').addEventListener('click', e => { if (sel != null && !e.target.closest('.foe,.say') && !busy) { const c = f.hand.find(c => c.k === sel); if (c && !Eng.needsTarget(c)) use(sel); else { sel = null; render(); } } });
  if (fresh || f.turn === 0) intro(boss, elite); else render();
}
let touched = false;
async function intro(boss, elite) {
  const me = f, lead = f.e.find(e => DF(e).big) || f.e[0], n = groupName(f.e.map(e => e.def)); busy = true; render(); const foes = $('.foes'), pals = $('.pals');
  move_(pals, [{ transform: 'translateX(-60cqw)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.1,.9,.2,1)' });
  if (boss) {
    foes.style.opacity = 0; const bars = [0, 1].map(i => { const b = document.createElement('div'); b.className = 'lb'; b.style[i ? 'bottom' : 'top'] = 0; fx.append(b); return b; });
    Snd.play('alarm', .7); vig.className = 'low'; await wait(900); if (f !== me) return; Snd.play('braam', 1); foes.style.opacity = 1; const c = mid($('.foe.big .im')); FX.punch(1.16, 1500, ...c); FX.shake(26); FX.boom(c[0], c[1] + 110, 90, mid($('.foe.big .hp'))[1]); FX.smoke(c[0], c[1] + 120, 26, 70, '#2a1a18');
    strip(n, DF(lead).sub, '#ff4030', 1900); await wait(1700); bars.forEach(b => b.remove()); vig.className = '';
  } else { move_(foes, [{ transform: 'translateX(60cqw)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.1,.9,.2,1)' }); Snd.play('whoosh', .8); await wait(300); Snd.play(elite ? 'braam' : 'turn', elite ? .8 : .9); FX.shake(elite ? 16 : 8); strip(n, elite ? '강적 출현' : '', elite ? '#ff4030' : '#ffb02e', elite ? 1200 : 750); await wait(elite ? 900 : 450); }
  if (f !== me || scr !== 'fight') return; busy = false; startTurn();
}
function strip(t, sub, col, ms) { const b = document.createElement('div'); b.className = 'strip'; b.style.setProperty('--q', col); b.innerHTML = t + (sub ? `<small>${sub}</small>` : ''); fx.append(b); move_(b, [{ opacity: 0, transform: 'scaleY(.05) skewX(-10deg)' }, { opacity: 1, transform: 'skewX(-10deg)', offset: .13 }, { opacity: 1, transform: 'translateX(12px) skewX(-10deg)', offset: .85 }, { opacity: 0, transform: 'translateX(60px) scaleY(.2) skewX(-10deg)' }], { duration: quick ? 250 : ms }).onfinish = () => b.remove(); }
function startTurn() { const ev = Eng.startTurn(f); poseAll('idle'); setTimeout(() => { if (scr === 'fight' && !f.over) restFoes(); }, quick ? 0 : 60); undo = []; sel = null; if (!(f.e[tgt]?.hp > 0)) tgt = f.e.findIndex(e => e.hp > 0); save(); Snd.play('card', .8); render(); play(ev); if (f.over) return over(500); if (f.turn > 1) { strip('내 턴', '', '#ffb02e', 480); Snd.play('turn', .5); } tips(); }

// what a card would do right now: the real rules, run on a copy
function peek(c, t) {
  const z = JSON.parse(JSON.stringify(f)), i = z.hand.findIndex(x => x.k === c.k); if (!Eng.canPlay(z, z.hand[i])) return null;
  const a = z.e.map(e => e.hp), s0 = z.sh, h0 = z.hp, ev = Eng.play(z, i, t); return { st: ev.some(e => e.t === 'stun'), th: ev.filter(e => e.t === 'thorn').reduce((q, e) => q + e.n + e.b, 0), d: z.e.map((e, j) => a[j] - Math.max(0, e.hp)), sh: z.sh - s0, off: z.e.map((e, j) => a[j] > 0 && e.hp <= 0), inc: Eng.incoming(z), left: Math.max(0, Eng.incoming(z) - z.sh) };
}
// ---------- battle interface: intents above, life bar with the shield badge, one row of state icons below ----------
const port = () => matchMedia('(orientation:portrait),(max-width:640px)').matches;
const nl = n => n + ('2459'.includes(('' + n).slice(-1)) ? '를' : '을'), ni = n => n + ('2459'.includes(('' + n).slice(-1)) ? '가' : '이');
const uic = (k, c = '') => `<span class="u ${c}" style="background-image:url(pic/${k.includes('/') ? k : 'ui/' + k}.webp)"></span>`;
const els = new Map(); let hov = null, foeWait = 0, ptr = null, look = null, mute = 0;
// what is on the team now: [key, picture, number, name, text, good or bad]
function teamStates() {
  const A = [], P = new Map();
  if (f.calc) A.push(['calc', 'calc', f.calc, '계산', `다음 공격의 첫 타격에 피해 ${nl(f.calc)} 더하고 사라집니다.`, 'good']);
  if (f.nextR) A.push(['next', 'fx/baton', '', '바통 준비', '다음 친구 카드는 반드시 이어받기가 됩니다.', 'good']);
  if (f.twice) A.push(['twice', 'twice', f.twice > 1 ? f.twice : '', '한 번 더', '이번 턴 다음 공격 카드의 효과가 두 번 나옵니다.', 'good']);
  if (f.next && f.next[0]) A.push(['rest', 'bagz', f.next[0], '겨울잠 준비', `다음 턴에 별빛 ${f.next[0]}, 카드 ${f.next[1]}장을 더 받습니다.`, 'good']);
  if (f.drain) A.push(['drain', 'drain', f.drain, '별빛 빼앗김', `다음 내 턴의 별빛이 ${f.drain} 줄어듭니다.`, 'bad']);
  f.plans.forEach(p => { const o = Eng.side(p).ops.filter(x => x[1] === 'POW'), e = P.get(p.id); if (e) e.n = e.n === '' ? '' : e.n + (o[0]?.[3] || 0); else P.set(p.id, { n: [7, 10].includes(o[0]?.[2]) ? '' : o[0]?.[3] || 0, t: o.map(x => x[4]).join('. ') }); });
  P.forEach((v, id) => A.push(['p' + id, 'cards/' + id, v.n, Eng.BY[id].n, v.t + '. 전투가 끝날 때까지 이어집니다.', 'good plan']));
  return A;
}
function foeStates(e) {
  const A = [], D = DF(e); if (e.hp <= 0) return A;
  if (D.th) A.push(['thorn', 'thorn', D.th, '반격 전류', `공격 카드로 때릴 때마다 피해 ${nl(D.th)} 돌려받습니다.`, 'bad']);
  if (D.lead) A.push(['lead', 'lead', '', '지휘선', '이 상대가 멈추면 호위 드론도 모두 떨어집니다.', 'info']);
  if (e.ch) A.push(['cold', 'cold', e.ch, '냉각', `다음 공격이 한 대마다 ${e.ch}씩 약해지고, 공격한 뒤 사라집니다.`, 'good']);
  if (e.mk) A.push(['mark', 'mark', e.mk, '빈틈', `이 상대가 움직일 때까지, 공격이 한 대마다 ${e.mk}씩 더 아픕니다.`, 'good']);
  if (e.str) A.push(['str', 'up', e.str, '공격력 상승', `공격 한 번마다 피해가 ${e.str} 늘어납니다.`, 'bad']);
  return A;
}
// what the opponent is about to do: [picture, number, text, class]
const tier = n => (n >= 20 ? 'atk3' : n >= 10 ? 'atk2' : 'atk1');
function intents(e, m) {
  if (m.stun) return [['stun', '정지', '이번 턴에는 아무것도 하지 못합니다.', 'st']];
  const A = [];
  if (m.d) A.push([tier(m.net), m.h > 1 ? `${m.net / m.h}<small>×${m.h}</small>` : m.net, `공격해서 피해 ${nl(m.net)} 주려고 합니다.` + (m.h > 1 ? ` (${m.net / m.h} × ${m.h}번)` : '') + (m.net < m.total ? ` 냉각: ${m.h > 1 ? '한 대마다 ' : ''}${m.d} → ${m.net / m.h}` : ''), (m.net < m.total ? 'less ' : '') + (m.net >= 20 ? 'hv' : '')]);
  if (m.sh) A.push(['shield', m.sh, `보호막 ${nl(m.sh)} 얻으려고 합니다.`, 'sh']);
  if (m.str) A.push(['up', m.str, `힘을 모아 공격력을 ${m.str} 올리려고 합니다.`, 'up']);
  if (m.heal) A.push(['mend', m.heal, `상대 모두의 체력을 ${m.heal} 고치려고 합니다.`, 'he']);
  if (m.dr) A.push(['drain', m.dr, `다음 내 턴의 별빛을 ${m.dr} 빼앗으려고 합니다.`, 'ju']);
  if (m.call) A.push(['call', '', '떨어진 호위 드론을 다시 띄우려고 합니다.', '']);
  if (m.dust || m.wire) A.push(['junk', m.dust || m.wire, m.dust ? `쓸 수 없는 「먼지」 카드 ${m.dust}장을 내 카드에 섞으려고 합니다.` : '「엉킨 전선」 카드 1장을 내 카드에 섞으려고 합니다.', 'ju']);
  return A;
}
// keep the same element for the same state, so that a change can be seen: it jumps when the number grows
function states(el, A) {
  const old = new Map([...el.children].map(x => [x.dataset.k, x]));
  A.forEach(([k, p, n, name, , c], i) => {
    let x = old.get(k); old.delete(k); const nw = !x;
    if (nw) { x = document.createElement('span'); x.className = 'si ' + c; x.dataset.k = k; x.innerHTML = uic(p) + '<b></b>'; x.setAttribute('aria-label', name); }
    if (el.children[i] !== x) el.insertBefore(x, el.children[i] || null);
    const a = +x.dataset.n || 0; if (nw || x.dataset.n != n) { x.dataset.n = n; $('b', x).textContent = n; if (nw || n > a) move_(x, [{ transform: 'scale(2.3)', filter: 'brightness(2.4)' }, { transform: 'scale(.9)', offset: .7 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' }); else move_(x, [{ filter: 'brightness(2)' }, { filter: 'none' }], { duration: 260 }); }
  });
  old.forEach(x => x.remove());
}
function bar(el, v, max, sh, gh) {
  const p = x => Math.max(0, x) / max * 100 + '%', h = $('.hp', el), b = $('.blk', el), a = +b.dataset.n || 0; h.classList.toggle('sh', !!sh); $('.tr', h).style.width = p(v); $('.pv', h).style.width = gh ? p(v) : '0%'; $('.rl', h).style.width = p(v - (gh || 0)); $('span', h).textContent = `${v}/${max}`;
  if (a === sh) return; b.dataset.n = sh; b.classList.toggle('on', !!sh); if (sh) $('b', b).textContent = sh;
  if (sh > a) move_(b, [{ transform: 'scale(2.2)', filter: 'brightness(2.2)' }, { transform: 'scale(.92)', offset: .65 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); else if (sh) move_(b, [{ transform: 'none' }, { transform: 'translateX(-7px) rotate(-7deg)' }, { transform: 'translateX(5px) rotate(5deg)' }, { transform: 'none' }], { duration: 260 });
}
// the number a card really does now, by the real rules run on a copy: the hand always shows the final value
function live(c) {
  const K = Eng.BY[c.id], s = Eng.side(c); if (K.junk || f.over || tgt < 0) return null; const tg = Eng.needsTarget(c) && tgt >= 0 ? tgt : null, q = Eng.cond(f, c, tg), ok = o => o[0] === '-' || q[o[0]], r = {};
  if (K.t === 'A') {
    const z = JSON.parse(JSON.stringify(f)); z.pw[6] = 0; z.pw[8] = 0; z.en = 9; z.e.forEach(e => { if (e.hp > 0) { e.hp = 1e6; e.sh = 0; } }); const i = z.hand.findIndex(x => x.k === c.k), first = z.e.findIndex(e => e.hp > 0), H = Eng.play(z, i, tg).filter(e => e.t === 'dmg' && e.i === (tg ?? first)).map(e => e.n);
    if (H.length) { const o = s.ops.find(o => ['DMG', 'ADMG', 'PCD'].includes(o[1])), same = H.every(x => x === H[0]), base = o[2]; r[o[1]] = { t: same ? H[0] : H.reduce((a, b) => a + b, 0), x: H.length > 1 ? (same ? `×${H.length}` : '합') : '', hi: f.twice > 0 || H[0] > base, one: f.twice && H.length === 2 && o[1] !== 'ADMG' ? `${H[0]}+${H[1]}` : same ? H[0] : null }; }
  }
  const sh = s.ops.filter(o => ok(o) && o[1] === 'SH').reduce((a, o) => a + o[2], 0), pf = s.ops.find(o => o[1] === 'PFSH'), b0 = s.ops.find(o => o[0] === '-' && o[1] === 'SH'); if (b0) { const n = new Set([...f.used, ...('GTL'.includes(K.o) ? [K.o] : [])]).size, t = sh + (pf ? pf[2] * n : 0); const more = s.ops.reduce((a, o) => a + (o[1] === 'CALCSH' ? Math.min(o[2], f.calc) : o[1] === 'CHSH' ? Math.min(o[2], f.e.reduce((q, e) => q + (e.hp > 0 ? e.ch : 0), 0) + s.ops.filter(x => x[1] === 'CHILL').reduce((q, x) => q + x[2] + (f.rel.includes('coolant') ? 1 : 0), 0)) : 0), 0); r.SH = more ? { t: t + more, x: '', hi: true, one: null } : { t, x: '', hi: t > b0[2] }; }
  for (const k of ['CHILL', 'ACHILL']) { const o = s.ops.find(o => o[0] === '-' && o[1] === k); if (o) { const t = s.ops.filter(x => ok(x) && x[1] === k).reduce((a, x) => a + x[2] + (f.rel.includes('coolant') ? 1 : 0), 0); r[k] = { t, x: '', hi: t > o[2] }; } }
  return r;
}
function layout() {
  const H = $('#hand'); if (!H) return; const n = f.hand.length, W = H.clientWidth, P = W < 640 || innerHeight > innerWidth, fs = parseFloat(getComputedStyle($('.card', H) || H).fontSize) || 12, cw = fs * 10, side = P ? 8 : Math.max(W < 1000 ? 190 : 250, W * .16), drop = P ? 0 : cw * .13;
  const room = W - side * 2 - cw, gap = n > 1 ? Math.min(cw * (P ? .94 : .92), room / (n - 1)) : 0, x0 = (W - cw - gap * (n - 1)) / 2, big = parseFloat(getComputedStyle(app).getPropertyValue('--big')); layout.at = layout.sel = null;
  f.hand.forEach((c, i) => {
    const el = els.get(c.k); if (!el || el.classList.contains('drag')) return; const m = i - (n - 1) / 2, s = sel === c.k, h = hov === c.k && !P; let x = x0 + gap * i; const r = P ? m : m * 1.8;
    if (s || h) x = Math.max(cw * (big - 1) / 2 + 12, Math.min(W - cw - cw * (big - 1) / 2 - 12, x));   // the others stay where they are, so the pointer never loses its card
    if (s || h) { const q = { x: x + cw / 2, w: cw * big, h: cw * 1.44 * big }; if (s) layout.sel = q; if (h || !layout.at) layout.at = q; }
    el.style.zIndex = s ? 29 : h ? 28 : i + 1; el.style.transform = s ? `translate(${x}px,${P ? -30 : -5}px) scale(${big})` : h ? `translate(${x}px,2px) rotate(${r}deg) scale(${big})` : `translate(${x}px,${Math.abs(m) * m * m * .25 + 4 + drop}px) rotate(${r}deg)`;
  });
  aim();
}
function keywords() {
  const c = f.hand.find(x => x.k === (hov ?? sel)), e = $('#kw'); if (!e) return; const w = c && !busy ? words(c) : []; e.innerHTML = w.map(w => `<p><b>${w}</b>${WORDS[w]}</p>`).join(''); const a = layout.at;
  if (w.length && a) { const W = $('#hand').clientWidth, r = a.x + a.w / 2 + 12, k = e.offsetWidth; e.style.left = (r + k < W - 8 ? r : a.x - a.w / 2 - 12 - k) + 'px'; }
}
// the arrow from the chosen card to its target
const ARN = 15;
function aim() {
  const g = $('#arw'); if (!g) return; const c = !busy && f.hand.find(x => x.k === sel), el = c && els.get(c.k); if (!c || !Eng.needsTarget(c) || !Eng.canPlay(f, c) || !layout.sel || el.classList.contains('drag')) { g.classList.remove('on'); return; }
  const a = app.getBoundingClientRect(), H = $('#hand').getBoundingClientRect(); let x0 = layout.sel.x + H.left - a.left, y0 = H.bottom - a.top - layout.sel.h - (port() ? 26 : 2); const F = $(`.foe[data-i="${tgt}"] .im`); if (!F) return; const top = H.top - a.top + 20, over = ptr && ptr[1] - a.top < top;
  const i = over ? foeAt(...ptr) : -1, c0 = mid(F, .55), x1 = over && i < 0 && Eng.alive(f) > 1 ? ptr[0] - a.left : over && i >= 0 ? ptr[0] - a.left : c0[0], y1 = over && (i >= 0 || Eng.alive(f) > 1) ? ptr[1] - a.top : c0[1], hot = !over || i >= 0 || Eng.alive(f) === 1;
  if (y0 < y1 + 70) { x0 += Math.sign(x1 - x0 || 1) * layout.sel.w * .46; y0 += layout.sel.h * .3; }   // low screen: leave the card at its side
  if (!g.childElementCount) g.innerHTML = Array.from({ length: ARN }, (_, i) => `<path d="${i === ARN - 1 ? 'M0 -34L32 16L10 8L0 26L-10 8L-32 16z' : 'M0 -11L15 5L15 14L0 0L-15 14L-15 5z'}"/>`).join('');
  g.classList.add('on'); g.classList.toggle('hot', hot); const cx = x0 + (x1 - x0) * Math.min(.62, .08 + Math.max(0, Math.abs(y1 - y0) / (Math.abs(x1 - x0) + 1) - .8) * .3), cy = Math.min(y0, y1) - Math.abs(y0 - y1) * .22, B = t => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1];
  [...g.children].forEach((p, i) => { const t = (i + .6) / (ARN - .4), q = B(t), z = B(Math.max(0, t - .02)), an = Math.atan2(q[1] - z[1], q[0] - z[0]) * 57.3 + 90; p.setAttribute('transform', `translate(${q[0].toFixed(1)} ${q[1].toFixed(1)}) rotate(${an.toFixed(1)}) scale(${i === ARN - 1 ? (port() ? .62 : 1) : (.5 + t * .55).toFixed(2)})`); });
}
// everything about one side, next to it, while the pointer rests on it (or after a tap)
function inspect(w) { if (w != null && touched && performance.now() - usedAt < 600) return;
  look = w; const e = $('#info'); if (!e) return; if (w == null || busy || sel != null) { look = null; e.innerHTML = ''; return; }
  const row = (p, t, d, c = '') => `<div class="${c}">${uic(p)}<span><b>${t}</b>${d}</span></div>`, st = A => A.map(([, p, n, name, d, c]) => row(p, name + (n !== '' ? ` ${n}` : ''), d, c)).join(''); let h, el;
  if (w === 'team') { const inc = Eng.incoming(f), l = Math.max(0, inc - f.sh); el = $('.pals'); h = `<h4>곰비 · 타이 · 루나</h4>` + (inc ? row(tier(l), l ? `맞을 피해 ${l}` : '모두 막음', `지금 턴을 끝내면 피해 ${ni(inc)} 들어오고 보호막이 ${nl(Math.min(f.sh, inc))} 막습니다.`, l ? 'bad' : 'good') : '') + (f.sh ? row('shield', `보호막 ${f.sh}`, '받을 피해를 먼저 막습니다. 다음 내 턴이 시작되면 사라집니다.', 'good') : '') + st(teamStates()); if (!inc && !f.sh && !teamStates().length) h += row('heart', `기운 ${f.hp}/${f.max}`, '0이 되면 집니다.'); }
  else { const x = f.e[w], m = Eng.intent(f, x); if (x.hp <= 0) return inspect(null); el = $(`.foe[data-i="${w}"] .im`); const nd = m.brk && !m.stun ? Eng.need(f, m) : 0; h = `<h4>${DF(x).name}</h4>` + intents(x, m).map(([p, , d]) => row(p, '다음 행동', d, 'int_')).join('') + (nd ? row('stun', '정지시키기', `이번 턴에 피해 ${nl(Math.max(0, nd - x.bk))} 더 주면 이 공격이 취소됩니다.`, 'good') : '') + (x.sh ? row('shield', `보호막 ${x.sh}`, '피해를 먼저 막습니다. 상대의 차례가 오면 사라집니다.', 'bad') : '') + st(foeStates(x)); }
  e.innerHTML = h; const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(), k = e.offsetWidth, W = a.width; let x = w === 'team' ? r.right - a.left + 8 : r.left - a.left - k - 8; if (w !== 'team' && x < 8) x = r.right - a.left + 8; if (port()) x = (W - k) / 2; e.style.left = Math.max(8, Math.min(W - k - 8, x)) + 'px';
  const y = port() ? (w === 'team' ? r.top - a.top - e.offsetHeight - 6 : r.bottom - a.top + 34) : r.top - a.top + 10; e.style.top = Math.max(56, Math.min(a.height - e.offsetHeight - 10, y)) + 'px';
}
function render() {
  if (scr !== 'fight') return; const H = $('#hand'); if (!H) return; if (H.childElementCount === 0) els.clear();
  const c = f.hand.find(x => x.k === sel); if (!c) sel = null; if (f.e[tgt]?.hp <= 0) tgt = f.e.findIndex(e => e.hp > 0);
  const nt = c && Eng.needsTarget(c), pk = c ? peek(c, tgt) : null; $('.bt').classList.toggle('pick_', !!c); if (c || busy) inspect(null); else if (look != null) inspect(look);
  // hand
  const on = new Set(f.hand.map(x => x.k)); for (const [k, el] of els) if (!on.has(k)) { el.remove(); els.delete(k); }
  f.hand.forEach((h, i) => {
    let el = els.get(h.k); const q = Eng.cond(f, h, Eng.needsTarget(h) && tgt >= 0 ? tgt : null), lv = busy ? null : live(h), sig = busy && el ? el.dataset.sig : h.id + h.up + q.R + q.T + q.C + JSON.stringify(lv);
    if (!el || el.dataset.sig !== sig) { const t = document.createElement('div'); t.innerHTML = cardHTML(h, { q, lv, extra: '<span class="now"></span>' }); const nw = t.firstChild; nw.dataset.sig = sig; nw.dataset.k = h.k; if (el) { el.innerHTML = nw.innerHTML; el.dataset.sig = sig; } else { nw.style.transform = `translate(0px,60px) rotate(-20deg) scale(.4)`; H.append(nw); nw.getBoundingClientRect(); bind(nw, h.k); els.set(h.k, nw); el = nw; } }
    const ok = !busy && Eng.canPlay(f, h), cd = q.R && Eng.side(h).ops.some(o => o[0] === 'R') || q.T && Eng.side(h).ops.some(o => o[0] === 'T') || q.C && Eng.side(h).ops.some(o => o[0] === 'C'); el.classList.toggle('no', !Eng.canPlay(f, h)); el.classList.toggle('can', ok); el.classList.toggle('ok', ok && cd); el.classList.toggle('sel', sel === h.k);
    el.setAttribute('aria-label', `${i + 1}번 카드 ${Eng.BY[h.id].n}`);
    if (sel === h.k) { const n = $('.now', el), lf = Math.max(0, Eng.incoming(f) - f.sh), d = pk ? pk.d.reduce((a, b) => a + b, 0) : 0; n.textContent = !pk ? '별빛이 모자라요' : [pk.st ? '정지!' : '', d ? `피해 ${d}` : '', pk.th ? `반격 ${pk.th}` : '', d || pk.st ? '' : pk.left < lf ? `맞을 피해 ${lf}→${pk.left}` : pk.sh > 0 ? `보호막 ${pk.sh}` : ''].filter(Boolean).join(' · ') || '사용할 수 있어요'; }
  });
  layout();
  // team: life, shield, what will get through, states
  const inc = Eng.incoming(f), left = Math.max(0, inc - f.sh), aft = pk ? pk.left : left, foeTurn = $('.bt').classList.contains('foeturn');
  bar($('#thud'), f.hp, f.max, f.sh, foeTurn ? 0 : Math.min(f.hp, aft)); const hv = $('.hpv b'); if (hv) hv.textContent = `${f.hp}/${f.max}`; const low = f.hp > 0 && f.hp / f.max < .3; if (vig.classList.contains('low') !== low) { vig.className = low ? 'low' : ''; if (low) Snd.play('heart', .9); }
  barrier();
  const ie = $('#inc'); ie.className = foeTurn || !inc ? '' : aft >= f.hp ? 'on bad die' : aft ? 'on bad' : 'on ok'; ie.innerHTML = aft ? `<small>${aft >= f.hp ? '위험' : '맞을 피해'}</small><b>${aft < left ? `<s>${left}</s>` : ''}${aft}</b>` : '<small>모두</small><b>막음</b>';
  states($('#tch'), teamStates());
  ['G', 'T', 'L'].forEach(o => pal(o).classList.toggle('hold', f.last === o));
  if (!foeWait) foes(c, nt, pk);
  combo();
  const N = $('.nrg'), was = +N.dataset.n; $('b', N).innerHTML = `${f.en}<small>/3</small>`; N.dataset.n = f.en; N.classList.toggle('z', !f.en); if (f.en < was) move_(N, [{ transform: 'scale(.86)' }, { transform: 'none' }], { duration: 200 }); else if (f.en > was) move_(N, [{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 260 });
  const pile = (id, n) => { const e = $(id), b = $('b', e); if (b.textContent !== '' + n) { b.textContent = n; move_(e, [{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 180 }); } e.classList.toggle('mt', !n); }; pile('#pd', f.draw.length); pile('#px', f.disc.length); pile('#po', f.out.length); $('#po').hidden = !f.out.length;
  const any = f.hand.some(h => Eng.canPlay(f, h)); $('#et').classList.toggle('glow', !busy && !any); $('#et').disabled = busy; $('#et').innerHTML = foeTurn ? '상대 턴' : `턴 끝내기<small>${f.turn || 1}번째 턴</small>`; $('#un').disabled = busy || !undo.length;
  $('#hint').textContent = busy ? '' : c ? (!Eng.canPlay(f, c) ? (Eng.BY[c.id].no ? '이 카드는 쓸 수 없습니다. 턴이 끝나면 버려집니다.' : `별빛이 ${Eng.cost(f, c) - f.en} 모자랍니다`) : !run || run.row < 1 ? (nt && Eng.alive(f) > 1 ? '때릴 상대를 누르세요' : '한 번 더 누르거나 위로 끌면 사용') : '') : '';
  if (port() && c) $('#hint').textContent = '';
  keywords();
}
function foes(c, nt, pk) {
  f.e.forEach((e, i) => {
    const el = $(`.foe[data-i="${i}"]`), m = Eng.intent(f, e); el.classList.toggle('dead', e.hp <= 0); el.classList.toggle('cold', e.hp > 0 && e.ch > 0); el.classList.toggle('tg', !!(c && nt && i === tgt && pk)); el.classList.toggle('kill', !!(pk && pk.off[i]));
    el.classList.toggle('stun', !!m.stun && e.hp > 0); el.classList.toggle('hasb', !!m.brk); const nd = m.brk && !m.stun ? Eng.need(f, m) : 0, I = $('.int', el);
    const html = (nd ? `<span class="brk"><i style="width:${Math.min(100, e.bk / nd * 100)}%"></i><b>피해 ${Math.max(0, nd - e.bk)} 더 주면 정지</b></span>` : '') + intents(e, m).map(([p, n, , k]) => `<span class="it_ ${k}">${uic(p)}${n !== '' ? `<b>${n}</b>` : ''}</span>`).join('');
    if (I.dataset.h !== html) { I.dataset.h = html; I.innerHTML = html; }
    bar($('.hud', el), Math.max(0, e.hp), e.max, e.hp > 0 ? e.sh : 0, pk ? Math.min(pk.d[i], Math.max(0, e.hp)) : 0); states($('.sts', el), foeStates(e));
  });
}
function barrier() { const t = $('.pals'); if (!t || !f.sh) return FX.barrier(null); const [x, y] = mid(t), r = t.getBoundingClientRect(); FX.barrier({ x: x + r.width * .04, y: y - r.height * .065, rx: r.width * .56, ry: r.height * .545, n: f.sh, keep: true }); }
function combo() { const e = $('#combo'), n = f.played; if (!e) return; if (n < 2) { e.innerHTML = ''; e.dataset.n = 0; return; } if (+e.dataset.n === n) return; e.dataset.n = n; const r = f.stat.relay - (f.r0 ?? 0); e.innerHTML = `<b>${n}</b> 연속${r ? `<small>이어받기 ×${r}</small>` : ''}`; move_(e, [{ transform: 'skewX(-10deg) scale(1.8)', opacity: 0 }, { transform: 'skewX(-10deg) scale(1)', opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.2,1.6,.4,1)' }); }

// ---------- input: tap, tap again = use; or drag upwards ----------
function bind(el, k) {
  let sx, sy, id = null, drag = false;
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !busy && !e.buttons) { hov = k; layout(); keywords(); } }); el.addEventListener('pointerleave', () => { if (hov === k) { hov = null; layout(); keywords(); } });
  el.addEventListener('pointerdown', e => { if (busy || e.button) return; Snd.resumeAudio(); id = e.pointerId; sx = e.clientX; sy = e.clientY; drag = false; try { el.setPointerCapture(id); } catch { /* pointer already gone */ } });
  el.addEventListener('pointermove', e => {
    if (id !== e.pointerId || busy) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!drag && Math.hypot(dx, dy) > 12) { drag = true; if (sel !== k) { sel = k; render(); } el.classList.add('drag'); }
    if (drag) { const H = $('#hand').getBoundingClientRect(), hc = f.hand.find(x => x.k === k), far = e.clientY < H.top + 20; if (hc && far && Eng.needsTarget(hc) && Eng.canPlay(f, hc)) { ptr = [e.clientX, e.clientY]; const i = foeAt(...ptr); if (el.classList.contains('drag')) { el.classList.remove('drag'); layout(); } if (i >= 0 && i !== tgt) { tgt = i; render(); } else aim(); return; } el.classList.add('drag'); aim(); const w = el.offsetWidth, h = el.offsetHeight; el.style.transform = `translate(${e.clientX - H.left - w / 2}px,${e.clientY - H.bottom + h * .55}px) scale(1.08)`; const i = foeAt(e.clientX, e.clientY); if (i >= 0 && i !== tgt) { tgt = i; render(); } }
  });
  const up = e => {
    if (id !== e.pointerId) return; id = null; if (e.pointerType !== 'mouse') ptr = null;
    if (drag) { drag = false; el.classList.remove('drag'); const c = f.hand.find(x => x.k === k), hi = e.clientY < $('#hand').getBoundingClientRect().top + 20; if (e.type === 'pointerup' && hi && c) { if (Eng.needsTarget(c) && Eng.alive(f) > 1 && foeAt(e.clientX, e.clientY) < 0) { render(); return; } use(k, tgt); } else { sel = null; render(); } return; }
    if (e.type !== 'pointerup' || busy) return; tap(k);
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
function tap(k) { if (sel === k) return use(k, tgt); sel = k; Snd.play('pick', .45); render(); }
const foeAt = (x, y) => { let b = -1; $$('.foe').forEach(el => { const r = el.getBoundingClientRect(), i = +el.dataset.i; if (f.e[i].hp > 0 && x > r.left - 12 && x < r.right + 12 && y > r.top - 12 && y < r.bottom + 12) b = i; }); return b; };
let usedAt = 0;
function use(k, t) { usedAt = performance.now(); if (look != null) inspect(null);
  const i = f.hand.findIndex(c => c.k === k); if (i < 0 || busy || f.over) return; const c = f.hand[i];
  if (!Eng.canPlay(f, c)) { Snd.play('deny', .7); const el = els.get(k); el.classList.remove('shakec'); el.offsetWidth; el.classList.add('shakec'); setTimeout(() => el.classList.remove('shakec'), 320); if (sel !== k) { sel = k; } render(); return; }
  if (Eng.needsTarget(c)) { if (t == null || f.e[t]?.hp <= 0) t = f.e.findIndex(e => e.hp > 0); tgt = t; } else t = null;
  const snap = JSON.stringify(f), rc = els.get(k)?.getBoundingClientRect(), ev = Eng.play(f, i, t);
  if (ev.some(e => e.t === 'draw' || e.t === 'shuffle') || f.over) undo = []; else undo.push(snap);
  sel = null; hov = null; mute = performance.now() + 1100; save(); const att = ev.some(e => e.t === 'dmg'), ms = att && !quick ? CFX[c.id]?.hit || 200 : 0; if (ms) { foeWait++; const me = f; setTimeout(() => { foeWait--; if (f === me || !foeWait) render(); }, ms); } render(); play(ev); if (f.over) return over(ms); tips();
}
function doUndo() { if (busy || !undo.length) return; f = JSON.parse(undo.pop()); sel = null; Snd.play('pick', .6); save(); render(); }
let rush = false; const pace = ms => wait(rush ? ms * .4 : ms);
async function endTurn() {
  if (busy || f.over || scr !== 'fight') return; busy = true; sel = null; undo = []; rush = false; hideSay(); const me = f, ok = () => f === me && scr === 'fight';
  $('.bt').classList.add('foeturn'); const de = Eng.discardHand(f); render(); play(de); $('#combo').innerHTML = ''; strip('상대 턴', '', '#ff4030', 520); Snd.play('turn', .7); await pace(430);
  for (let i = 0; i < f.e.length; i++) {
    if (!ok()) return; if (f.e[i].hp <= 0) continue; const el = $(`.foe[data-i="${i}"]`), key = Eng.DEFS[f.e[i].def].key, m = Eng.intent(f, f.e[i]), heavy = m.net >= 15;
    const im = $('.fig', el), eye = muzzle(i);
    // wind-up
    if (m.d) { Snd.play('charge', heavy ? .8 : .45, heavy ? .8 : 1.2); FX.focus(...mid(im), im.clientWidth * .55, heavy ? 420 : 200, heavy ? '#ffb08a' : undefined); fpose(i, m.brk ? 'charge' : 'attack', 1600); move_(im, [{ transform: 'none' }, { transform: `translateX(${heavy ? 9 : 5}%) scale(${heavy ? 1.07 : 1.03})`, filter: 'brightness(1.35)' }], { duration: heavy ? 520 : 240, fill: 'forwards', easing: 'ease-out' }); if (heavy) FX.punch(1.06, 700, ...eye); await pace(heavy ? 520 : 230); if (!ok()) return; }
    el.classList.add('acted'); const g = Eng.act(f, i), hurt = g.find(e => e.t === 'hurt');
    if (hurt) await strike(i, key, m, hurt, ok); else { Snd.play('charge', .5); FX.ring(...mid(im), 110, m.str ? '#ffb02e' : '#7cc8ff', 8); move_(im, [{ transform: 'none' }, { transform: 'scale(1.07)', filter: 'brightness(1.6)' }, { transform: 'none' }], { duration: 380 }); }
    if (!ok()) return; render(); play(g.filter(e => e.t !== 'hurt'), m.d); await pace(g.some(e => e.t === 'revive') ? 1100 : m.d ? 300 : 460); if (!ok()) return; if (f.over) return over(0);
  }
  busy = false; $('.bt').classList.remove('foeturn'); $$('.foe').forEach(e => e.classList.remove('acted')); if (run) run.turns++; f.r0 = f.stat.relay; startTurn();
}
const eyeOf = i => { const im = $(`.foe[data-i="${i}"] .fig`), r = im.getBoundingClientRect(), a = app.getBoundingClientRect(), e = EYES[Eng.DEFS[f.e[i].def].key]; return [r.left - a.left + r.width * e[0], r.top - a.top + r.height * e[1]]; };
// how each robot hits: ram, blade, laser, missile, fire, bolt
const STYLE = { welder: 'laser', drum: 'burst', magnet: 'ram', repair: 'laser', volt: 'bolt', reactor: 'core', carrier: 'missile', pod: 'laser', cleaner: 'blade', drone: 'laser', kettle: 'fire', heater: 'fire', vending: 'missile', mini: 'ram', fan: 'blade', guard: 'ram', signal: 'bolt', boss: 'boss' };

function barrierHit() { const t = $('.pals'), [x, y] = mid(t), r = t.getBoundingClientRect(); FX.barrier({ x: x + r.width * .04, y: y - r.height * .065, rx: r.width * .56, ry: r.height * .545, n: Math.max(8, f.sh), hit: true }); }
async function over(ms) {
  busy = true; const me = f, win = f.over === 'win'; hideSay(); if (!win) { render(); FX.slow(900); Snd.play('hit3', 1); }
  await wait((ms || 0) + (win ? 1500 : 800)); if (f !== me) return; FX.barrier(null); vig.className = '';
  Snd.music.sting(win ? 'win' : 'lose'); poseAll(win ? 'win' : 'hurt'); strip(win ? '이겼다!' : '아이고…', '', win ? '#ffb02e' : '#ff4030', 1500); if (win) { const w = app.clientWidth, h = app.clientHeight; FX.confetti(w / 2, h * .4, 60, ['#ffd34d', '#f4604a', '#3f9be8', '#fffaf0']); ['G', 'T', 'L'].forEach((o, i) => setTimeout(() => { if (scr === 'fight') hop(o, 14, 420); }, i * 130)); } await wait(1700); if (f !== me || scr !== 'fight') return;
  if (!run) { return practice(); }
  run.log.push({ row: run.row, t: run.type, en: f.e.map(e => e.def), turns: f.turn, hp: [f.hp0, f.hp], sec: Math.round((Date.now() - f.t0) / 1000), win, relay: f.stat.relay }); run.relay += f.stat.relay; run.dmg += f.stat.dmg; run.turns++;
  if (!win) return finish(false); const last = run.type === 'boss'; Eng.winFight(run, f); if (last) return finish(true); save(); enterRoom();
}

// ---------- effects ----------
const mid = (el, dy = .5) => { const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left + r.width / 2 - a.left, r.top + r.height * dy - a.top]; };
const move_ = (el, k, o) => { const old = el.getAnimations().filter(a => !(a instanceof CSSAnimation) && !(a instanceof CSSTransition)), n = el.animate(k, quick ? { ...o, duration: 1 } : o); old.forEach(a => a.cancel()); return n; };   // a new move replaces the old one, so nobody stays out of place
function dmg(xy, t, col, size = 40) { const e = document.createElement('div'); e.className = 'dn'; e.textContent = t; e.style.cssText = `left:${xy[0]}px;top:${xy[1]}px;color:${col};font-size:${size}px`; fx.append(e); const x = (Math.random() - .5) * 60; e.animate([{ opacity: 0, transform: 'translate(-50%,-50%) skewX(-10deg) scale(2.6)' }, { opacity: 1, transform: 'translate(-50%,-50%) skewX(-10deg) scale(1)', offset: .13 }, { opacity: 1, transform: `translate(calc(-50% + ${x * .5}px),-105%) skewX(-10deg) scale(1)`, offset: .68 }, { opacity: 0, transform: `translate(calc(-50% + ${x}px),-150%) skewX(-10deg) scale(.8)` }], { duration: 900, fill: 'both' }).onfinish = () => e.remove(); }
// one friend attacks: the body moves, then the hits land
function lunge(o, to, two) {
  const el = $('.fig', pal(o)), a = mid(el), dx = to[0] - a[0], dy = to[1] - a[1], w = el.clientWidth;
  if (o === 'T') { FX.speed(14); Snd.play('whoosh', .7, 1.25); for (let z = 1; z < 4; z++) { const g = el.cloneNode(); g.style.cssText = `position:absolute;left:${a[0] - w / 2}px;top:${a[1] - el.clientHeight / 2}px;height:${el.clientHeight}px;opacity:.35;filter:brightness(2) sepia(1) saturate(4) hue-rotate(-20deg);animation:none`; fx.append(g); g.animate([{ transform: 'none', opacity: .4 }, { transform: `translate(${dx - w * .8}px,${dy * .8}px)`, opacity: 0 }], { duration: 170 + z * 45, delay: z * 22, fill: 'both' }).onfinish = () => g.remove(); }
    move_(el, [{ transform: 'none' }, { transform: `translate(${dx - w * .85}px,${dy * .8}px) rotate(9deg) scale(1.06)`, offset: .32, easing: 'linear' }, { transform: `translate(${dx - w * .7}px,${dy * .8}px) rotate(4deg) scale(1.06)`, offset: .62 }, { transform: 'none' }], { duration: 470, easing: 'cubic-bezier(.6,0,.9,.5)' }); }
  else if (o === 'G') { Snd.play('whoosh', .7, .75); move_(el, [{ transform: 'none' }, { transform: `translate(${dx * .55}px,${dy - (two ? 230 : 130)}px) rotate(-8deg)`, offset: .3, easing: 'cubic-bezier(.5,0,1,.4)' }, { transform: `translate(${dx - w * .8}px,${dy * .6}px) rotate(12deg) scale(1.1)`, offset: .5 }, { transform: `translate(${dx - w * .8}px,${dy * .6}px) rotate(6deg) scale(1.08)`, offset: .7 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); }
  else { move_(el, [{ transform: 'none' }, { transform: 'translateX(-9%) rotate(-5deg)', offset: .25 }, { transform: 'translateX(20%) rotate(6deg) scale(1.05)', filter: 'brightness(1.7) drop-shadow(0 0 20px #7fe0ff)', offset: .45 }, { transform: 'none' }], { duration: 480 }); }
}
function impact(o, i, e, k, big, floor, FXC, cx) {
  const im = $(`.foe[data-i="${i}"] .fig`); if (!im) return; const c = mid(im), x = c[0] + (k ? (Math.random() - .5) * 70 : 0), y = c[1] + (k ? (Math.random() - .5) * 70 : 0), n = e.n, S = Math.min(1.7, .7 + n / 26), w = im.clientWidth;
  if (FXC && FXC.imp) IMP[FXC.imp](x, y, { x: c[0], y: c[1], w, h: im.clientHeight, fl: mid(im, .97)[1], im }, S, k, cx); else { FX.ring(x, floor, w * .7, HUE[o] || '#ffc060', 10, .4, .25); FX.slash(x, y, w * .5, -.5, '#ffd08a', '#ff8a14'); Snd.play('slash', .6); }
  if (n) { Snd.play(n >= 20 ? 'hit3' : n >= 9 ? 'hit2' : 'hit1', Math.min(1, .7 + n / 60)); FX.sparks(x, y, 14 + n, ['#ffd76a', '#ffffff', HUE[o]], 480 + n * 14); FX.flash(x, y, 26 + n * 1.3, '#ffe2b0'); FX.shake(4 + n * .75); FX.stop(Math.min(130, 28 + n * 4)); if (n >= 18) FX.punch(1.07, 180, x, y); dmg([x, y - w * .14], String(n), n >= 20 ? '#ffcf3a' : '#ffffff', Math.min(110, 40 + n * 2)); }
  else { Snd.play('clang', .8); FX.sparks(x, y, 22, ['#a8dcff', '#ffffff'], 560); FX.ring(x, y, w * .4, '#a8dcff', 6); dmg([x, y - 40], `방어 ${e.b}`, '#a8dcff', 30); }
  if (n) fpose(i, 'hurt', 380); move_(im, [{ transform: 'none', filter: 'brightness(4) saturate(0)' }, { transform: `translateX(${4 + Math.min(16, n * .7)}%) rotate(${1 + n * .15}deg)`, filter: 'brightness(1.5)', offset: .25 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
}

// ---------- what each card looks like when it is played ----------
// hit: ms until the first damage lands; gap: ms between hits; imp: how the hit looks; go(c): the show itself
const deg = Math.PI / 180, rnd = (a, b) => a + Math.random() * (b - a);
function stage(P0, ev) {   // places of everybody, in one object
  const p = o => mid(pal(o), .42), T = $('.pals'), tr = T.getBoundingClientRect(), u = Math.min(app.clientHeight / 720, app.clientWidth / 760), live = f.e.map((e, i) => i).filter(i => f.e[i].hp > 0 || ev.some(e => (e.t === 'dmg' || e.t === 'chill') && e.i === i));
  const F = i => { const m = $(`.foe[data-i="${i}"] .fig`), a = mid(m); return { x: a[0], y: a[1], w: m.clientWidth, h: m.clientHeight, fl: mid(m, .97)[1], im: m }; }, t = P0.target ?? ev.find(e => e.t === 'dmg' || e.t === 'chill')?.i ?? tgt, m = mid(T);
  return { u, G: p('G'), T: p('T'), L: p('L'), m, w: tr.width, h: tr.height, fr: [m[0] + tr.width * .3, m[1] + 10 * u], fl: mid(T, .98)[1], all: live.map(F), foe: F(t >= 0 && f.e[t] ? t : 0), n: f.played, up: P0.up, W: app.clientWidth, H: app.clientHeight, dmg: ev.filter(e => e.t === 'dmg').reduce((a, e) => a + e.n + e.b, 0), third: ev.length && f.played >= 3 };
}
// building blocks
const O = (...a) => FX.obj(...a), snd = (n, v = .8, r = 1, d = 0) => (d ? setTimeout(() => { if (scr === 'fight') Snd.play(n, v, r); }, quick ? 0 : d) : Snd.play(n, v, r)), at_ = (ms, fn) => { const me = f; setTimeout(() => { if (scr === 'fight' && f === me) fn(); }, quick ? 0 : ms); };
const body = (o, k, ms, ease = 'ease-out') => move_($('.fig', pal(o)), k, { duration: ms, easing: ease });
const hop = (o, h = 7, ms = 320) => body(o, [{ transform: 'none' }, { transform: `translateY(-${h}%)`, offset: .4 }, { transform: 'none' }], ms);
const lit = (o, col = HUE[o]) => body(o, [{ transform: 'none' }, { transform: 'translateY(-3%) scale(1.04)', filter: `brightness(1.6) drop-shadow(0 0 24px ${col})`, offset: .35 }, { transform: 'none' }], 420);
const toss = o => body(o, [{ transform: 'none' }, { transform: 'translateX(-10%) rotate(-7deg)', offset: .3 }, { transform: 'translateX(16%) rotate(8deg)', offset: .5 }, { transform: 'none' }], 460);
// an object that appears in front of the team, stays a moment and goes
const guard_ = (c, n, s, r = 0, o = {}) => { const [x, y] = c.fr; O(n, o.ms || 760, [[0, x + (o.dx || 0), y - 190 * c.u, s * .8, r - 14, 0], [.2, x + (o.dx || 0), y, s, r, 1, 'i'], [.28, x + (o.dx || 0), y - 12 * c.u, s * 1.03, r, 1], [.72, x + (o.dx || 0), y, s, r, 1], [1, x + (o.dx || 0), y, s * 1.14, r, 0]], { glow: '#7cc8ff', ...o }); at_(150, () => { snd('bonk', .5, .9); FX.ring(x, y, s * .62, '#7cc8ff', 9, .4); FX.shake(5); FX.sparks(x, y, 16, ['#a8dcff', '#fff'], 380); }); };
// an object that rises over a friend
const show_ = (c, p, n, s, o = {}) => { const x = Math.max(s * .6, p[0] + (o.dx || 0) * c.u), y = Math.max(s * .56 + 50, p[1] - (o.up || 150) * c.u); O(n, o.ms || 820, [[0, p[0], p[1] - 40 * c.u, s * .3, -20, 0], [.18, x, y, s * 1.12, 5, 1, 'o'], [.28, x, y, s, 0, 1], [.74, x, y - 6, s, 0, 1], [1, x, y - 36, s * .9, 0, 0]], o); };
const IMP = {   // x, y, target, size factor, number of the hit
  bump: (x, y, F, S) => { FX.ring(x, y, F.w * .5 * S, '#fff0c0', 12, .32); FX.smoke(x, y, 8, 30, '#6a5a44'); FX.debris(x, y, 7, F.fl, ['#8a7a3a', '#5a4a24', '#c8b070']); snd('bonk', .9); },
  slam: (x, y, F, S) => { FX.crack(x, F.fl, F.w * .8 * S, 8, '#4a3a34'); FX.ring(x, F.fl, F.w * 1.1 * S, '#ffc060', 18, .55, .24); FX.ring(x, F.fl, F.w * .7 * S, '#fff0c0', 10, .4, .24); FX.debris(x, F.fl - 10, 26, F.fl); FX.smoke(x, F.fl, 18, 42, '#4a4036'); FX.punch(1.09, 260, x, y); snd('slam', 1); },
  pierce: (x, y, F) => { FX.beam([x - F.w * .7, y + F.w * .32], [x + F.w * .75, y - F.w * .34], '#ffe08a', 13, .24); FX.sparks(x + F.w * .3, y - F.w * .14, 26, ['#ffcf5a', '#fff', '#c8843a'], 720, { dx: 320 }); FX.debris(x, y, 6, F.fl, ['#ffcf3a', '#e8b070', '#222']); snd('slash', .6, 1.4); },
  stamp: (x, y, F, S) => { for (let i = 0; i < 12; i++) FX.path([[x + Math.cos(i * 30 * deg) * F.w * .28, y + Math.sin(i * 30 * deg) * F.w * .28], [x + Math.cos(i * 30 * deg) * F.w * .85, y + Math.sin(i * 30 * deg) * F.w * .85]], '#ffd84a', 9, 340, 0, 5); FX.ring(x, y, F.w * .85 * S, '#ffe27a', 16, .5); FX.tint('#ffcf4a', .35, 260); FX.punch(1.12, 320, x, y); snd('slam', .9); snd('spark', .9, 1, 60); },
  claw: (x, y, F, S) => { FX.claws(x + 20, y, F.w * .36 * S, '#ffb050', '#ff6a14'); snd('slash', .85); },
  nick: (x, y, F) => { FX.slash(x, y, F.w * .5, -.5, '#ffe0a0', '#ff8a2a', 0, .1); FX.flash(x, y, 40, '#fff'); snd('slash', .7, 1.5); },
  cross: (x, y, F, S, k) => { FX.slash(x, y, F.w * .62, k % 2 ? 2.5 : -.65, '#ffc070', '#ff6a14', 0, .17); FX.ring(x, y, F.w * .35, '#ffd08a', 6, .25); snd('slash', .85, 1 + k * .18); },
  bang: (x, y, F, S) => { for (let i = 1; i < 4; i++) at_(i * 55, () => FX.ring(x, y, F.w * (.3 + .28 * i), '#ff9a3c', 13 - i * 2, .34)); FX.shake(12); snd('bonk', 1, .8); },
  burn: (x, y, F) => { FX.flames(x, F.fl - 10, F.w * .6, F.w * .6, 26, 200); FX.ring(x, y, F.w * .5, '#ff9a3c', 9, .3); FX.sparks(x, y, 26, ['#ffcf5a', '#ff7a1c'], 700, { dx: 260 }); snd('fire', .6, 1.3); snd('hit2', .5); },
  cards: (x, y, F) => { FX.sparks(x, y, 18, ['#f4ecd8', '#ff5a40'], 560); FX.ring(x, y, F.w * .45, '#ff7a5a', 8, .3); snd('paper', .9); },
  bolt: (x, y, F, S, k) => { FX.bolt([x + rnd(-60, 60), -20], [x, y], '#ffd23a', 13, .3, 40); FX.bolt([x + rnd(-90, 90), -20], [x, F.fl], '#fff2b0', 6, .22, 50); if (!k) FX.tint('#ffe9a0', .22, 260); FX.ring(x, F.fl, F.w * .7, '#ffd23a', 10, .35, .25); FX.sparks(x, F.fl, 20, ['#ffe27a', '#fff'], 640, { up: 220 }); snd('thunder', .85, rnd(.95, 1.15)); },
  gavel: (x, y, F, S) => { FX.ring(x, y - F.h * .2, F.w * .9 * S, '#fff0c0', 18, .5); FX.crack(x, F.fl, F.w * .8, 7, '#4a3a34'); FX.debris(x, y, 16, F.fl, ['#8a5a2a', '#d9a441', '#3a2a18']); FX.punch(1.13, 300, x, y); snd('gavel', 1); },
  whip: (x, y, F) => { FX.slash(x, y, F.w * .66, -1.0, '#e8ecff', '#a78bff', 0, .15); FX.smoke(x, y, 5, 16, '#cfd4e4'); FX.ring(x, y, F.w * .3, '#d8d0ff', 7, .25); snd('slash', .7, 1.2); snd('hit1', .5, 1.3); },
  icearc: (x, y, F) => { FX.slash(x, y, F.w * .75, -.3, '#d8f8ff', '#4fc3ff', 0, .22); FX.ice(x, y, 16); snd('slash', .7, .8); snd('ice', .8); },
  snow: (x, y, F) => { FX.smoke(x, y, 16, 34, '#e8f4ff'); for (let i = 0; i < 14; i++) FX.fly([x, y], [x + rnd(-130, 130), F.fl + rnd(-6, 6)], '#f4fbff', rnd(260, 520), rnd(30, 110), rnd(5, 11)); FX.ring(x, y, F.w * .4, '#ffffff', 8, .3); snd('hit1', .7, .8); snd('ice', .4, 1.4); },
  skate: (x, y, F) => { FX.slash(x, y + F.w * .1, F.w * .7, -.2, '#ffffff', '#4fc3ff', 0, .12); FX.ice(x, y + F.h * .15, 18); FX.sparks(x, F.fl, 22, ['#dff8ff', '#7fe0ff'], 720, { dx: 300, up: 160 }); snd('slash', .8, 1.35); },
  spikes: (x, y, F) => { FX.ice(x, F.fl - F.h * .2, 20); FX.ring(x, F.fl, F.w * .8, '#9fe8ff', 12, .45, .25); snd('ice', .8, .85); },
  shatter: (x, y, F, S, k, c) => { const n = 26 + Math.min(40, c?.dmg || 0); FX.ice(x, y, n); FX.ice(x - F.w * .15, y + F.h * .2, 14); FX.ring(x, y, F.w * .8, '#dff8ff', 14, .45); FX.tint('#cfefff', .3, 180); FX.punch(1.08, 220, x, y); snd('shatter', 1); },
  trio: (x, y, F, S) => { FX.claws(x, y, F.w * .42, '#ffd36a', '#ff8a14'); FX.ice(x, y, 22); FX.crack(x, F.fl, F.w * 1.1, 9); FX.ring(x, F.fl, F.w * 1.1, '#ffc060', 18, .55, .24); FX.ring(x, y, F.w * .95, '#c8b0ff', 12, .5); FX.debris(x, F.fl, 18, F.fl); FX.tint('#fff0d0', .4, 240); FX.punch(1.14, 380, x, y); snd('slam', .9); snd('slash', .8); snd('ice', .7); },
  quake: (x, y, F, S) => { FX.crack(x, F.fl, F.w * .9, 7); FX.debris(x, F.fl, 16, F.fl, ['#6a5444', '#3a2e26', '#8a6a4a']); FX.smoke(x, F.fl, 8, 34, '#6a5a4a'); },
};
const CFX = {
  // ---- 곰비
  G01: { hit: 300, imp: 'bump', go(c) { const F = c.foe, G = c.G; lunge('G', [F.x, F.y], false); O('pack', 470, [[0, G[0], G[1], 90 * c.u, -20, 0], [.12, G[0] + 20, G[1] - 20, 130 * c.u, -30, 1], [.64, F.x - F.w * .2, F.y, 230 * c.u, 14, 1, 'i'], [.74, F.x - F.w * .3, F.y - 14, 210 * c.u, -6, 1], [1, F.x - F.w * .7, F.y - 60, 150 * c.u, -60, 0]], { gh: 4 }); snd('whoosh', .8, .8); } },
  G02: { go(c) { lit('G'); guard_(c, 'pack', 230 * c.u); } },
  G03: { go(c) { hop('G'); show_(c, c.G, 'calc', 150 * c.u, { glow: '#ffcf4a', dx: 74, up: 110 }); for (let i = 0; i < 3; i++) at_(190 + i * 100, () => { snd('calc', .5, 1 + i * .15); FX.glyphs(c.G[0], c.G[1] - 130 * c.u, 9, '#ffd36a'); }); } },
  G04: { hit: 480, imp: 'slam', go(c) { const F = c.foe, im = $('img', pal('G')), a = mid(im), dx = F.x - a[0], h = -(a[1] + im.clientHeight); snd('whoosh', .8, .6); move_(im, [{ transform: 'none' }, { transform: 'translateY(6%) scaleY(.9)', offset: .1 }, { transform: `translate(${dx * .5}px,${h}px)`, offset: .36, easing: 'linear' }, { transform: `translate(${dx}px,${h}px) scale(1.15)`, offset: .46, easing: 'cubic-bezier(.6,0,1,.5)' }, { transform: `translate(${dx}px,${F.y - a[1] - F.h * .1}px) scale(1.2)`, offset: .56 }, { transform: `translate(${dx - F.w * .1}px,${F.y - a[1] - F.h * .25}px) scale(1.12) rotate(-8deg)`, offset: .7 }, { transform: 'none' }], { duration: 860 }); at_(300, () => { FX.ring(F.x, F.fl, F.w * .5, '#8c7462', 14, .2, .22); snd('whoosh', .9, .5); FX.speed(10); }); } },
  G05: { go(c) { lit('G'); guard_(c, 'book', 250 * c.u, 0, { glow: '#ffcf4a' }); at_(220, () => FX.glyphs(c.fr[0], c.fr[1], 12, '#ffd36a')); snd('paper', .7); } },
  G06: { hit: 250, imp: 'pierce', go(c) { const F = c.foe, G = c.G, r = Math.atan2(F.y - G[1], F.x - G[0]) / deg + 27; toss('G'); O('pencil', 340, [[0, G[0], G[1] - 20, 110 * c.u, r, 0], [.12, G[0] + 30, G[1] - 26, 170 * c.u, r, 1], [.74, F.x, F.y, 230 * c.u, r, 1, 'i'], [1, F.x + F.w * .5, F.y - 8, 230 * c.u, r, 0]], { gh: 5, gd: .035 }); snd('whoosh', .8, 1.5); } },
  G07: { go(c) { hop('G'); ['G', 'T', 'L'].forEach((o, i) => { const p = c[o], y = p[1] - 30 * c.u; O('rice', 620, [[0, c.G[0], c.G[1], 40 * c.u, 0, 0], [.1, c.G[0], c.G[1] - 60 * c.u, 80 * c.u, -20, 1], [.4, (c.G[0] + p[0]) / 2, Math.max(70 * c.u, c.G[1] - 120 * c.u), 86 * c.u, 160, 1, 'o'], [.7, p[0], y, 78 * c.u, 360, 1, 'i'], [1, p[0], y - 14, 20, 360, 0]], { d: i * 70 }); at_(440 + i * 70, () => { snd('pop', .7, 1 + i * .15); FX.sparks(p[0], y, 10, ['#fff', '#8fd0ff'], 260); if (o !== 'G') hop(o, 4, 240); }); }); } },
  G08: { go(c) { body('G', [{ transform: 'none' }, { transform: 'translateX(35%) scale(1.22)', offset: .3 }, { transform: 'translateX(35%) scale(1.2)', offset: .7 }, { transform: 'none' }], 760); guard_(c, 'arms', 290 * c.u, 0, { glow: '#ffb648' }); at_(170, () => { snd('slam', .5, 1.2); FX.ring(c.fr[0], c.fl, 210 * c.u, '#8fd0ff', 13, .5, .25); }); } },
  G09: { go(c) { lit('G'); const x = c.G[0] + 20 * c.u, k = c.u * 1.25, y = Math.max(110, c.G[1] - 100 * c.u); [0, 1].forEach(i => at_(i * 170, () => { const o = i * 74 * k - 40 * k; FX.path([[x + o - 24 * k, y], [x + o - 6 * k, y + 22 * k], [x + o + 34 * k, y - 34 * k]], '#6dff7a', 13 * k, 620, 0, 6); snd('spark', .7, 1 + i * .25); FX.sparks(x + o, y, 9, ['#9dffa0', '#fff'], 280); })); at_(300, () => { dmg([x, y - 50 * k], '×2', '#ffd36a', 46); FX.glyphs(x, y + 60, 14, '#ffd36a'); }); } },
  G10: { go(c) { const [x, y] = c.m; O('rice', 1000, [[0, x, y + 60 * c.u, 60 * c.u, 0, 0], [.2, x, y - 40 * c.u, 220 * c.u, -8, 1, 'o'], [.6, x, y - 60 * c.u, 210 * c.u, 6, 1], [1, x, y - 60 * c.u, 420 * c.u, 0, 0]], { glow: '#baff9a' }); ['G', 'T', 'L'].forEach((o, i) => at_(i * 90, () => lit(o, '#7dffb0'))); for (let i = 0; i < 16; i++) FX.fly([x + rnd(-c.w / 2, c.w / 2), c.fl], [x + rnd(-c.w / 2, c.w / 2), y - rnd(60, 180)], '#9dffb0', rnd(500, 1000), 0, rnd(5, 11), '', rnd(0, 300)); } },
  G11: { hit: 430, imp: 'quake', go(c) { hop('G', 16, 340); at_(190, () => { snd('slam', 1, .8); FX.shake(24); FX.crack(c.G[0], c.fl, 150 * c.u, 8, '#ffb050', 800); const x1 = Math.max(...c.all.map(F => F.x)), y1 = c.all[0].fl; FX.path(Array.from({ length: 14 }, (_, i) => [c.G[0] + (x1 - c.G[0]) * i / 13, c.fl + (y1 - c.fl) * i / 13 + rnd(-9, 9)]), '#ff9a3c', 16, 700, 0, 5); for (let i = 1; i < 6; i++) at_(i * 38, () => { const x = c.G[0] + (x1 - c.G[0]) * i / 6, y = c.fl + (y1 - c.fl) * i / 6; FX.debris(x, y, 5, y + 20, ['#6a5444', '#3a2e26']); FX.smoke(x, y, 3, 22, '#6a5a4a'); }); }); c.all.forEach(F => O('rocks', 620, [[0, F.x, F.fl + 70 * c.u, 210 * c.u, 0, 0], [.16, F.x, F.fl - 30 * c.u, F.w * 1.02, 0, 1, 'o'], [.6, F.x, F.fl - 26 * c.u, F.w, 0, 1], [1, F.x, F.fl + 70 * c.u, F.w * .9, 0, 0]], { d: 380 })); } },
  G12: { go(c) { show_(c, c.G, 'board', 290 * c.u, { ms: 1300, up: 100, dx: 70, glow: '#d9a0ff' }); for (let i = 0; i < 4; i++) at_(200 + i * 130, () => { snd('calc', .4, .8 + i * .12); FX.glyphs(c.G[0], c.G[1] - 110 * c.u, 8, '#fff'); }); at_(620, () => ['G', 'T', 'L'].forEach(o => FX.ring(...c[o], 70 * c.u, '#ffd36a', 6, .4))); } },
  G13: { hit: 420, imp: 'stamp', go(c) { const F = c.foe; toss('G'); FX.glyphs(c.G[0], c.G[1], 12, '#ffd36a'); for (let i = 0; i < 14; i++) FX.fly([c.G[0] + rnd(-60, 60), c.G[1] + rnd(-60, 60)], [F.x, F.y], '#ffd36a', 360, rnd(-120, 120), 8, '', i * 8); O('hundred', 780, [[0, F.x, F.y - 40, 900 * c.u, -24, 0], [.54, F.x, F.y - 10, 230 * c.u, -10, 1, 'i'], [.6, F.x, F.y - 10, 270 * c.u, -10, 1], [.86, F.x, F.y - 14, 262 * c.u, -10, 1], [1, F.x, F.y - 60, 300 * c.u, -10, 0]], { glow: '#ffcf3a' }); snd('charge', .5, 1.5); } },
  G14: { go(c) { const [x, y] = c.G; show_(c, c.G, 'secret', 210 * c.u, { ms: 1200, up: 90, dx: 30, glow: '#c98aff' }); snd('chime', .6, .8); at_(320, () => { FX.pillar(x, y - 60 * c.u, 170 * c.u, 420 * c.u, '#a85aff', .9); FX.glyphs(x, y - 150 * c.u, 26, '#ffcf6a'); FX.sparks(x, y - 150 * c.u, 26, ['#ffe08a', '#d9a0ff'], 460); snd('spark', .7); }); } },
  // ---- 타이
  T01: { hit: 160, imp: 'claw', go(c) { const F = c.foe; lunge('T', [F.x, F.y]); O('paw', 330, [[0, F.x - F.w * .9, F.y - F.h * .5, 300 * c.u, 25, 0], [.36, F.x - F.w * .28, F.y - F.h * .12, 330 * c.u, 40, 1, 'i'], [.62, F.x - F.w * .1, F.y + F.h * .2, 330 * c.u, 78, .9], [1, F.x - F.w * .3, F.y + F.h * .4, 300 * c.u, 95, 0]], { gh: 3 }); } },
  T02: { go(c) { body('T', [{ transform: 'none' }, { transform: 'translateX(-42%) rotate(-6deg)', offset: .25 }, { transform: 'translateX(38%) rotate(6deg)', offset: .6 }, { transform: 'none' }], 460); const [x] = c.T; [-1, 1].forEach((s, i) => { O('boot', 420, [[0, x, c.fl - 30 * c.u, 70 * c.u, 0, 0], [.3, x + s * 70 * c.u, c.fl - 34 * c.u, 104 * c.u, 0, .95, 'o'], [1, x + s * 130 * c.u, c.fl - 30 * c.u, 104 * c.u, 0, 0]], { d: i * 130, gh: 3, flip: s < 0 }); at_(i * 130, () => FX.smoke(x, c.fl, 6, 18, '#9ab4cc')); }); FX.speed(12); snd('whoosh', .7, 1.4); snd('whoosh', .5, 1.6, 140); } },
  T03: { hit: 80, imp: 'nick', go(c) { const F = c.foe; FX.beam(c.T, [F.x + F.w * .4, F.y], '#ffb050', 7, .16); FX.speed(10); O('paw2', 200, [[0, F.x - F.w * 1.0, F.y, 280 * c.u, 0, .3], [.4, F.x - F.w * .22, F.y, 300 * c.u, 0, 1, 'i'], [1, F.x - F.w * .9, F.y, 260 * c.u, 0, 0]], { gh: 4 }); body('T', [{ transform: 'none' }, { transform: 'translateX(26%)', offset: .3 }, { transform: 'none' }], 200); snd('whoosh', .6, 1.8); } },
  T04: { hit: 150, gap: 150, imp: 'cross', go(c) { const F = c.foe; lunge('T', [F.x, F.y]); [0, 1].forEach(i => { O('paw', 280, [[0, F.x - F.w * .8, F.y + (i ? 1 : -1) * F.h * .5, 280 * c.u, i ? -10 : 40, 0], [.45, F.x - F.w * .2, F.y, 320 * c.u, i ? 5 : 45, 1, 'i'], [1, F.x + F.w * .15, F.y - (i ? 1 : -1) * F.h * .4, 290 * c.u, i ? 0 : 70, 0]], { d: 40 + i * 150, gh: 3 }); at_(120 + i * 150, () => dmg([F.x + (i ? 80 : -80) * c.u, F.y - F.h * .42], i ? '둘!' : '하나', '#ffb050', 32 + i * 10)); }); } },
  T05: { hit: 270, imp: 'bang', go(c) { const F = c.foe, T = c.T; body('T', [{ transform: 'none' }, { transform: 'translateX(9%) scale(1.06)', offset: .3 }, { transform: 'none' }], 380); O('bang', 560, [[0, T[0] + 40, T[1] - 70 * c.u, 40 * c.u, -20, 0], [.14, T[0] + 60 * c.u, T[1] - 90 * c.u, 140 * c.u, -8, 1, 'o'], [.48, F.x, F.y - 10, 260 * c.u, 0, 1, 'i'], [.6, F.x, F.y - 10, 330 * c.u, 6, 1], [1, F.x, F.y - 20, 420 * c.u, 4, 0]], { glow: '#ff9a3c' }); snd('pop', .8, .8); } },
  T06: { go(c) { body('T', [{ transform: 'none' }, { transform: 'translate(-70%,-9%) rotate(-9deg)', offset: .34 }, { transform: 'translateX(-60%)', offset: .62 }, { transform: 'none' }], 560); const [x] = c.T; for (let i = 0; i < 4; i++) at_(i * 55, () => { FX.smoke(x - i * 34 * c.u, c.fl, 3, 16, '#9ab4cc'); O('pawmark', 520, [[0, x - i * 44 * c.u, c.fl - 4, 34 * c.u, -90, 0], [.12, x - i * 44 * c.u, c.fl - 4, 34 * c.u, -90, .9], [1, x - i * 44 * c.u, c.fl - 4, 34 * c.u, -90, 0]], { glow: '#5fb4ff' }); }); const m = c.fr; FX.path(Array.from({ length: 12 }, (_, i) => { const t = (70 - i * 24) * deg; return [m[0] - 20 * c.u + Math.cos(t) * 100 * c.u, m[1] + Math.sin(t) * 74 * c.u]; }).reverse(), '#5fb4ff', 14, 520, 60, 3); snd('whoosh', .8, 1.3); } },
  T07: { go(c) { const y = c.fl - 60 * c.u, x = c.m[0]; O('lens', 760, [[0, x - c.w * .5, y - 30, 130 * c.u, -20, 0], [.15, x - c.w * .4, y, 160 * c.u, -10, 1], [.55, x + c.w * .32, y + 8, 160 * c.u, 10, 1], [.7, x + c.w * .3, y - 60 * c.u, 210 * c.u, 0, 1, 'o'], [1, x + c.w * .3, y - 90 * c.u, 220 * c.u, 0, 0]], { glow: '#ffe08a' }); at_(470, () => { FX.flash(x + c.w * .32, y - 20, 70, '#ffe9a0', .3); FX.sparks(x + c.w * .32, y - 20, 22, ['#ffe08a', '#fff'], 380); snd('spark', .8); }); hop('T', 4); } },
  T08: { hit: 190, imp: 'burn', go(c) { const F = c.foe, T = c.T; lunge('T', [F.x, F.y]); O('baton', 380, [[0, T[0], T[1], 110 * c.u, 20, 0], [.12, T[0] + 20, T[1], 150 * c.u, 24, 1], [.5, F.x, F.y, 210 * c.u, 24, 1, 'i'], [1, F.x + F.w, F.y - 20, 200 * c.u, 24, 0]], { gh: 5, gd: .04, glow: '#ff8a1c' }); for (let i = 0; i < 7; i++) at_(i * 24, () => FX.flames(T[0] + (F.x - T[0]) * i / 7, T[1] + (F.y - T[1]) * i / 7 + 20, 60, 70, 7, 60)); } },
  T09: { hit: 330, imp: 'cards', go(c) { const F = c.foe, n = Math.min(12, c.n), C = ['#e0a23a', '#ff7a22', '#a78bff', '#4fc3d6', '#e04a3a'], pts = []; toss('T'); for (let i = 0; i < n; i++) { const a = (-90 + (i - (n - 1) / 2) * Math.min(26, 150 / n)) * deg, x = F.x + Math.cos(a) * F.w * .85, y = F.y + Math.sin(a) * F.h * .62 - 10; pts.push([x, y]); O(C[i % 5], 560, [[0, c.T[0], c.T[1], 30 * c.u, -40, 0], [.3, x, y, 66 * c.u, rnd(-10, 10), 1, 'o'], [.42, x, y, 66 * c.u, 0, 1], [.62, F.x, F.y, 50 * c.u, 200, 1, 'i'], [1, F.x + rnd(-150, 150), F.y + 160, 40 * c.u, 420, 0]], { d: i * 12 }); at_(20 + i * 16, () => snd('card', .5, 1 + i * .06)); } at_(170, () => { if (pts.length > 1) FX.path(pts, '#ff3a2a', 5, 300, 0, 5); }); } },
  T10: { go(c) { ['첫째', '둘째', '셋째'].forEach((t, i) => at_(i * 120, () => { const x = c.m[0] + (i - 1) * 110 * c.u, y = c.m[1] - 20 * c.u - i * 24 * c.u; dmg([x, y], t, ['#ffcf5a', '#e8f0f4', '#ff9a3c'][i], 34 + i * 8); FX.ring(x, y + 10, 46 * c.u, '#58ffe0', 6, .3); snd('pop', .7, .9 + i * .22); })); hop('T', 5); snd('paper', .6, 1, 360); } },
  T11: { hit: 190, gap: 150, imp: 'bolt', go(c) { lunge('T', [c.foe.x, c.foe.y]); FX.tint('#0a1020', .45, 700, true); lit('T', '#ffd23a'); snd('charge', .5, 1.6); } },
  T12: { go(c) { const [x, y] = mid(pal('T'), .06); O('hat', 1150, [[0, x, y - 220 * c.u, 150 * c.u, -40, 0], [.22, x, y - 4 * c.u, 172 * c.u, 4, 1, 'i'], [.28, x, y - 16 * c.u, 172 * c.u, -4, 1], [.34, x, y - 2 * c.u, 172 * c.u, 0, 1], [.82, x, y - 2 * c.u, 172 * c.u, 0, 1], [1, x, y - 40 * c.u, 172 * c.u, 0, 0]]); at_(250, () => { snd('bonk', .4, 1.5); }); at_(480, () => { const bx = x + 80 * c.u, by = y - 50 * c.u; FX.flash(bx, by, 90, '#ffe08a', .5); for (let i = 0; i < 8; i++) FX.path([[bx + Math.cos(i * 45 * deg) * 26, by + Math.sin(i * 45 * deg) * 26], [bx + Math.cos(i * 45 * deg) * 62, by + Math.sin(i * 45 * deg) * 62]], '#ffe27a', 6, 380, 0, 6); dmg([bx, by], '!', '#ffe27a', 60); snd('spark', 1); }); } },
  T13: { go(c) { const [x, y] = c.T; snd('roar', .95); FX.flames(x, c.fl, 190 * c.u, 330 * c.u, 80, 700); O('pawmark', 1000, [[0, x, y, 60 * c.u, 0, 0], [.2, x, y - 10 * c.u, 190 * c.u, 0, .85, 'o'], [.45, x, y - 14 * c.u, 180 * c.u, 0, .8], [1, x, y - 30 * c.u, 460 * c.u, 0, 0]], { glow: '#ff6a14' }); body('T', [{ transform: 'none' }, { transform: 'scale(1.16)', filter: 'brightness(1.8) saturate(1.6) drop-shadow(0 0 30px #ff6a14)', offset: .3 }, { transform: 'scale(1.14)', filter: 'brightness(1.5) saturate(1.5) drop-shadow(0 0 30px #ff6a14)', offset: .7 }, { transform: 'none' }], 1000); at_(160, () => { FX.shake(18); FX.ring(x, y, 330 * c.u, '#ff8a2a', 16, .6); }); } },
  T14: { hit: 430, imp: 'gavel', go(c) { const F = c.foe, big = c.dmg >= 36; body('T', [{ transform: 'none' }, { transform: 'translateX(-6%) rotate(-6deg)', offset: .4 }, { transform: 'translateX(12%) rotate(9deg)', offset: .55 }, { transform: 'none' }], 760); const s = (big ? 400 : 310) * c.u; O('gavel', 860, [[0, F.x - F.w * .2, F.y - F.h * .9, s * .8, -70, 0], [.22, F.x - F.w * .28, F.y - F.h * .85, s, -88, 1, 'o'], [.38, F.x - F.w * .3, F.y - F.h * .87, s, -94, 1], [.5, F.x - F.w * .22, F.y - F.h * .22, s, 6, 1, 'i'], [.56, F.x - F.w * .24, F.y - F.h * .28, s, -4, 1], [.8, F.x - F.w * .22, F.y - F.h * .24, s, 0, 1], [1, F.x - F.w * .22, F.y - F.h * .24, s, 0, 0]], { gh: 2 }); snd('charge', .5, .9); snd('whoosh', .9, .7, 330); if (big) { FX.tint('#0a0604', .5, 620, true); at_(450, () => { strip('사건 해결!', '', '#ffb02e', 900); FX.slow(260); }); } } },
  // ---- 루나
  L01: { hit: 210, imp: 'whip', go(c) { const F = c.foe; body('L', [{ transform: 'none' }, { transform: 'rotate(-8deg)', offset: .25 }, { transform: 'translateX(18%) rotate(9deg)', offset: .5 }, { transform: 'none' }], 430); O('tail', 400, [[0, F.x - F.w * 1.0, F.y + F.h * .3, 280 * c.u, 50, 0], [.5, F.x - F.w * .28, F.y + F.h * .06, 330 * c.u, 0, 1, 'i'], [.66, F.x - F.w * .22, F.y - F.h * .06, 330 * c.u, -22, 1], [1, F.x - F.w * .4, F.y - F.h * .2, 280 * c.u, -60, 0]], { gh: 3 }); snd('whoosh', .7, 1.2); } },
  L02: { go(c) { const F = c.foe, e = document.createElement('div'); if (!quick) { e.className = 'eyecut'; fx.append(e); e.animate([{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(1)', opacity: 1, offset: .18 }, { transform: 'scaleY(1)', opacity: 1, offset: .72 }, { transform: 'scaleY(0)', opacity: 0 }], { duration: 620 }).onfinish = () => e.remove(); } snd('ice', .7, .6); at_(300, () => { FX.beam(mid(pal('L'), .12), [F.x, F.y - F.h * .1], '#7fe0ff', 15, .34); FX.ice(F.x, F.y, 14); FX.ring(F.x, F.y, F.w * .6, '#9fe8ff', 11, .45); snd('ice', .8); }); } },
  L03: { go(c) { const x1 = Math.max(...c.all.map(F => F.x + F.w * .7)); toss('L'); snd('wind', 1); FX.streams(16, c.L[0], c.L[1] - 130 * c.u, x1, c.L[1] + 120 * c.u, '#a8ecff', 520); FX.storm(46, c.L[0], c.L[1] - 150 * c.u, x1, c.L[1] + 140 * c.u, 760, 1000); c.all.forEach(F => at_(260, () => { FX.ring(F.x, F.y, F.w * .55, '#9fe8ff', 8, .4); move_(F.im, [{ transform: 'none' }, { transform: 'translateX(4%) rotate(2deg)', offset: .4 }, { transform: 'none' }], { duration: 360 }); })); } },
  L04: { hit: 250, imp: 'icearc', go(c) { const F = c.foe; lunge('L', [F.x, F.y]); body('L', [{ transform: 'none' }, { transform: 'translateX(20%) scaleX(-1)', offset: .35 }, { transform: 'translateX(26%) scaleX(1)', offset: .6 }, { transform: 'none' }], 480); FX.slash(F.x - F.w * .3, F.y, F.w * 1.0, .4, '#c8f4ff', '#4fc3ff', .12, .2); O('tail', 420, [[0, F.x - F.w * .9, F.y - F.h * .4, 300 * c.u, 90, 0], [.55, F.x - F.w * .2, F.y + F.h * .16, 350 * c.u, 10, 1, 'i'], [1, F.x + F.w * .2, F.y - F.h * .35, 300 * c.u, -70, 0]], { gh: 4, glow: '#7fe0ff' }); snd('wind', .5, 1.5); } },
  L05: { hit: 260, imp: 'snow', go(c) { const F = c.foe, L = c.L; toss('L'); FX.fly([L[0] + 20, L[1] - 30 * c.u], [F.x, F.y], '#ffffff', 260, 80 * c.u, 24 * c.u, '', 0); for (let i = 0; i < 6; i++) FX.fly([L[0] + 20, L[1] - 30 * c.u], [F.x, F.y], '#dff2ff', 300, 80 * c.u + i * 6, 9, '', 16 + i * 14); snd('whoosh', .6, 1.3); } },
  L06: { go(c) { const F = c.foe, x = c.L[0] + 90 * c.u, y = Math.max(150 * c.u, c.L[1] - 90 * c.u); O('icebub', 640, [[0, x - 40, y + 40, 30 * c.u, -20, 0], [.2, x, y, 180 * c.u, 4, 1, 'o'], [.7, x, y, 170 * c.u, 0, 1], [1, x, y - 20, 170 * c.u, 0, 0]], { glow: '#7fe0ff' }); snd('pop', .7, .7); for (let i = 0; i < 4; i++) FX.fly([x + 20, y + 30], [F.x + rnd(-40, 40), F.y + rnd(-50, 40)], '#7fe0ff', 210, 20, 11, 'ice', 200 + i * 40); at_(430, () => { FX.ice(F.x, F.y, 9); snd('ice', .6, 1.2); }); } },
  L07: { go(c) { hop('L', 10, 420); guard_(c, 'icestep', 300 * c.u, 0, { ms: 860, glow: '#7fe0ff' }); snd('ice', .7, .9); at_(160, () => { FX.ice(c.fr[0], c.fr[1] + 40 * c.u, 12); FX.ring(c.fr[0], c.fl, 190 * c.u, '#9fe8ff', 10, .5, .25); }); } },
  L08: { hit: 310, imp: 'skate', go(c) { const F = c.foe, im = $('img', pal('L')), a = mid(im), dx = F.x - a[0] - im.clientWidth * .55, dy = F.fl - mid(im, .98)[1]; move_(im, [{ transform: 'none' }, { transform: 'translateX(-14%) rotate(-10deg)', offset: .2, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translate(${dx}px,${dy}px) rotate(-24deg)`, offset: .46 }, { transform: `translate(${dx}px,${dy}px) rotate(-14deg)`, offset: .62 }, { transform: 'none' }], { duration: 760 }); FX.path(Array.from({ length: 9 }, (_, i) => [a[0] + (F.x - a[0]) * i / 8, c.fl + (F.fl - c.fl) * i / 8 + 4]), '#bff0ff', 13, 900, 130, 4.6); for (let i = 0; i < 6; i++) at_(140 + i * 28, () => FX.sparks(a[0] + (F.x - a[0]) * i / 6, c.fl + (F.fl - c.fl) * i / 6, 6, ['#dff8ff', '#7fe0ff'], 340, { up: 160 })); O('skate', 420, [[0, F.x - F.w * 1.1, F.fl - 50 * c.u, 130 * c.u, 0, 0], [.5, F.x - F.w * .35, F.fl - 70 * c.u, 170 * c.u, -14, 1, 'i'], [1, F.x + F.w * .1, F.fl - 130 * c.u, 180 * c.u, -40, 0]], { d: 130, gh: 4 }); snd('whoosh', .8, 1.5); snd('ice', .5, 1.6, 120); } },
  L09: { hit: 430, imp: 'spikes', go(c) { toss('L'); FX.frost(1100); FX.tint('#0a2840', .4, 900, true); snd('wind', 1, .8); FX.storm(100, c.L[0] - 200, 0, c.W + 200, c.fl, 1000, 1300, 10); FX.streams(12, 0, 40, c.W, c.fl, '#c8f4ff', 600); c.all.forEach((F, i) => O('crystals', 760, [[0, F.x, F.fl + 80 * c.u, F.w * .8, 0, 0], [.14, F.x, F.fl - F.w * .32, F.w * 1.16, 0, 1, 'o'], [.66, F.x, F.fl - F.w * .3, F.w * 1.1, 0, 1], [1, F.x, F.fl - F.w * .3, F.w * 1.2, 0, 0]], { d: 380 + i * 40, glow: '#7fe0ff' })); } },
  L10: { hit: 360, imp: 'shatter', go(c) { const F = c.foe; toss('L'); FX.ring(F.x, F.y, F.w * .8, '#9fe8ff', 10, .3); move_(F.im, [{ filter: 'none' }, { filter: 'saturate(.1) brightness(1.7) sepia(.3) hue-rotate(160deg)', offset: .25 }, { filter: 'saturate(.1) brightness(1.7) sepia(.3) hue-rotate(160deg)' }], { duration: 350 }); snd('ice', .7, .7); O('iceblock', 400, [[0, F.x, F.fl - F.h * .45, F.w * .7, 0, 0], [.25, F.x, F.fl - F.h * .5, F.h * 1.12, 0, .62, 'o'], [.86, F.x, F.fl - F.h * .5, F.h * 1.12, 0, .72], [1, F.x, F.fl - F.h * .5, F.h * 1.2, 0, 0]]); O('pick', 520, [[0, F.x + F.w * .1, F.y - F.h * .8, 220 * c.u, 40, 0], [.34, F.x + F.w * .02, F.y - F.h * .78, 260 * c.u, 62, 1, 'o'], [.68, F.x - F.w * .18, F.y - F.h * .2, 270 * c.u, -34, 1, 'i'], [1, F.x - F.w * .2, F.y - F.h * .3, 250 * c.u, -10, 0]], { gh: 2 }); } },
  L11: { go(c) { const [x, y] = c.m; body('L', [{ transform: 'none' }, { transform: 'translateX(-12%)', offset: .4 }, { transform: 'none' }], 420); body('G', [{ transform: 'none' }, { transform: 'translateX(12%)', offset: .4 }, { transform: 'none' }], 420); O('fist', 720, [[0, x, y - 40 * c.u, 520 * c.u, 0, 0], [.26, x, y - 40 * c.u, 300 * c.u, 0, 1, 'i'], [.34, x, y - 40 * c.u, 330 * c.u, 0, 1], [.72, x, y - 40 * c.u, 310 * c.u, 0, 1], [1, x, y - 50 * c.u, 330 * c.u, 0, 0]]); at_(190, () => { snd('bonk', .8, 1.3); snd('spark', .8, 1, 40); FX.ring(x, y - 40 * c.u, 150 * c.u, '#58ffe0', 12, .45); FX.sparks(x, y - 40 * c.u, 34, ['#58ffe0', '#fff', '#ffcf5a'], 520); FX.shake(6); }); } },
  L12: { go(c) { const [x, y] = c.L; O('cloak', 1100, [[0, x, y - 260 * c.u, 330 * c.u, -20, 0], [.26, x, y + 10 * c.u, 250 * c.u, 0, 1, 'i'], [.36, x, y + 2 * c.u, 262 * c.u, 0, 1], [.78, x, y + 6 * c.u, 250 * c.u, 0, 1], [1, x, y + 6 * c.u, 300 * c.u, 0, 0]], { glow: '#8fd8ff' }); snd('whoosh', .7, .7); at_(290, () => { FX.ring(x, c.fl, 200 * c.u, '#9fe8ff', 12, .6, .25); FX.ice(x, y, 16); FX.storm(20, x - 120, y - 120, x + 160, y + 120, 700, 260, 8); snd('ice', .8, .8); }); } },
  L13: { go(c) { const F = c.foe; FX.tint('#dff6ff', .55, 520); FX.frost(1700); FX.stop(140); snd('shatter', .5, .5); snd('ice', 1, .5); O('zero', 1500, [[0, F.x, F.fl + 60, F.w * .6, 0, 0], [.12, F.x, F.y + 10, F.w * 1.45, 0, .95, 'o'], [.78, F.x, F.y + 10, F.w * 1.4, 0, .95], [1, F.x, F.y + 10, F.w * 1.5, 0, 0]], { glow: '#5fd0ff' }); FX.storm(30, F.x - F.w, F.y - F.h * .6, F.x + F.w, F.fl, 1200, 90, 9); FX.punch(1.1, 500, F.x, F.y); at_(120, () => { FX.ring(F.x, F.y, F.w * 1.3, '#dff8ff', 20, .7); FX.shake(14); dmg([F.x, F.y - F.h * .55], '절대영도', '#dff8ff', 50); }); } },
  L14: { go(c) { lit('L', '#7dffb0'); FX.aurora(2400); FX.tint('#061018', .4, 1600, true); snd('chime', 1); for (let i = 0; i < 26; i++) FX.fly([rnd(0, c.W), rnd(20, c.H * .25)], [rnd(0, c.W), c.fl], ['#7dff9a', '#58ffe0', '#ff8ad8'][i % 3], rnd(900, 1700), 0, rnd(4, 9), '', rnd(0, 600)); } },
  // ---- 함께
  S01: { go(c) { const L = ['T', 'L', 'G'], P = L.map(o => [c[o][0], c[o][1] - 40 * c.u]), s = 100 * c.u; O('baton', 620, [[0, ...P[0], s * .6, 0, 0], [.1, ...P[0], s, 0, 1], [.36, (P[0][0] + P[1][0]) / 2, P[0][1] - 80 * c.u, s, 200, 1, 'o'], [.52, ...P[1], s, 360, 1, 'i'], [.76, (P[1][0] + P[2][0]) / 2, P[1][1] - 110 * c.u, s, 600, 1, 'o'], [1, ...P[2], s, 760, 1, 'i']], { gh: 4, glow: '#ffcf3a' }); L.forEach((o, i) => at_(i * 290, () => { hop(o, 6, 260); snd('relay', .5, 1 + i * .18); FX.sparks(...P[i], 12, ['#ffcf3a', '#fff'], 300); })); } },
  S02: { go(c) { const [x, y] = c.m; O('horn', 900, [[0, x - 60 * c.u, y, 60 * c.u, -20, 0], [.16, x, y - 60 * c.u, 220 * c.u, 0, 1, 'o'], [.3, x + 6, y - 60 * c.u, 236 * c.u, 5, 1], [.44, x, y - 60 * c.u, 218 * c.u, -3, 1], [.58, x + 6, y - 60 * c.u, 236 * c.u, 5, 1], [.78, x, y - 60 * c.u, 220 * c.u, 0, 1], [1, x, y - 80 * c.u, 220 * c.u, 0, 0]]); ['G', 'T', 'L'].forEach((o, i) => at_(80 + i * 100, () => hop(o, 12, 340))); snd('cheer', .9); [0, 130, 260].forEach(d => at_(140 + d, () => FX.ring(x + 90 * c.u, y - 90 * c.u, 170 * c.u, '#bfe6ff', 9, .45))); FX.confetti(x, y - 60 * c.u, 40, ['#ffb648', '#ff7a22', '#a78bff', '#4fc3d6', '#fff']); } },
  S03: { hit: 330, imp: 'trio', go(c) { const F = c.foe, t = [F.x, F.y]; lunge('G', t, true); at_(60, () => lunge('L', t)); at_(150, () => lunge('T', t)); [['G', '#ffb648', -190], ['T', '#ff7a22', 10], ['L', '#a78bff', 170]].forEach(([o, col, h]) => { for (let i = 0; i < 7; i++) FX.fly(c[o], t, col, 330, h * c.u, (22 - i * 2) * Math.max(.55, Math.min(1, c.u)), '', i * 12); }); FX.speed(26); FX.tint('#0a0808', .35, 420, true); snd('charge', .6, 1.3); } },
  S04: { go(c) { const [x, y] = c.fr, s = 330 * c.u; O('map', 1000, [[0, x, y + 60 * c.u, s * .6, 0, 0], [.18, x, y + 10 * c.u, s, 0, .95, 'o'], [.76, x, y + 4 * c.u, s, 0, .95], [1, x, y - 20 * c.u, s * 1.05, 0, 0]], { glow: '#58d0ff' }); const p = [[x - 95 * c.u, y - 10 * c.u], [x - 5 * c.u, y + 18 * c.u], [x + 105 * c.u, y - 40 * c.u]]; at_(260, () => { FX.path(p, '#58ffe0', 6, 620, 0, 2.6); p.forEach((q, i) => at_(i * 100, () => { FX.ring(...q, 34 * c.u, [HUE.G, HUE.T, HUE.L][i], 6, .4); snd('calc', .4, 1 + i * .2); })); }); snd('paper', .8); ['G', 'T', 'L'].forEach(o => hop(o, 3, 300)); } },
  S05: { go(c) { const P = ['G', 'T', 'L', 'G'].map(o => [c[o][0], c[o][1] - 50 * c.u]); O('orbit', 1500, [[0, c.m[0], c.m[1] - 30 * c.u, 120 * c.u, -90, 0], [.2, c.m[0], c.m[1] - 40 * c.u, 330 * c.u, 0, .95, 'o'], [.75, c.m[0], c.m[1] - 40 * c.u, 330 * c.u, 220, .95], [1, c.m[0], c.m[1] - 40 * c.u, 620 * c.u, 300, 0]], { glow: '#ffcf3a' }); for (let i = 0; i < 3; i++) { FX.path([P[i], P[i + 1]], '#ffcf3a', 8, 900, 200 + i * 170, 4); at_(200 + i * 170, () => { lit(['G', 'T', 'L'][i], '#ffcf3a'); FX.sparks(...P[i], 18, ['#ffe27a', '#fff'], 420); snd('relay', .6, 1 + i * .2); }); } snd('chime', .7, 1.2); } },
  S06: { go(c) { const e = mid($('.nrg')), x = e[0] + 40 * c.u, y = e[1] - 200 * c.u; O('cell', 900, [[0, x, y - 80, 80 * c.u, -40, 0], [.2, x, y, 210 * c.u, 0, 1, 'o'], [.7, x, y, 200 * c.u, 6, 1], [1, e[0], e[1], 40 * c.u, 40, 0, 'i']], { glow: '#ffcf3a' }); for (let i = 0; i < 5; i++) at_(180 + i * 70, () => { FX.bolt([x, y], [e[0] + rnd(-30, 30), e[1]], '#ffe27a', 6, .2, 22); FX.sparks(e[0], e[1], 9, ['#ffe27a', '#fff'], 360); }); snd('charge', .6, 1.7); snd('power', .8, 1, 240); } },
  WIRE: { go(c) { FX.sparks(...c.m, 24, ['#8fd0ff', '#fff'], 420); snd('thorn', .6); } },
};
function play(ev) {
  { const S = ev.filter(e => e.t === 'shield'); if (S.length > 1) { const n = S.reduce((a, e) => a + e.n, 0); ev = ev.filter(e => e.t !== 'shield' || e === S[0]).map(e => (e === S[0] ? { ...e, n } : e)); } }   // one number for all shield of a card
  if (scr !== 'fight') return; const me = f, T = $('.team'), later = (ms, fn) => setTimeout(() => { if (scr === 'fight' && f === me) fn(); }, quick ? 0 : ms), Tm = mid($('.pals')), first = ev.find(e => e.t === 'dmg'), P0 = ev[0]?.t === 'play' ? ev[0] : null, o = P0?.o; let d = 0, hits = 0;
  const floor = mid($('.pals'), .98)[1], hitN = ev.filter(e => e.t === 'dmg').length, nT = Math.max(1, new Set(ev.filter(e => e.t === 'dmg').map(e => e.i)).size), two = P0 && Eng.BY[P0.id].b.c >= 2, FXC = P0 && CFX[P0.id], cx = P0 ? stage(P0, ev) : null, gap = FXC?.gap || 85;
  if (P0) { Snd.play('card', .7); if (P0.type === 'A' && first) d = FXC?.hit || 200; if (FXC) FXC.go(cx); else if (IMG[o]) lit(o); }
  for (const e of ev) switch (e.t) {
    case 'relay': { if (e.from && e.from !== e.to) { const a = mid(pal(e.from), .3), b = mid(pal(e.to), .3); FX.bolt(a, b, '#ffcf3a', 6, .3, 18); FX.bolt(a, b, '#ffffff', 3, .22, 26); } const p = mid(pal(e.to), .3); FX.flash(...p, 70, '#ffcf3a', .25); FX.sparks(...p, 16, ['#ffcf3a', '#fff'], 380); dmg([p[0], p[1] - 70], '이어받기!', '#ffcf3a', 32); Snd.play('relay', .8, 1 + Math.min(.6, (f.stat.relay - (f.r0 || 0)) * .12)); break; }
    case 'dmg': { const k = hits++; later(d + (P0 && P0.target == null ? Math.floor(k / nT) * (FXC?.round || 0) : k * gap), () => impact(o || 'S', e.i, e, P0?.target != null ? k : 0, two, floor, FXC, cx)); break; }
    case 'off': later(d + (P0?.target == null ? 0 : hits * gap) + 40, () => explode(e.i)); break;
    case 'shield': later(P0 && d ? d : P0 ? 170 : 40, () => { Snd.play('shield', .6); barrier(); const t = $('.pals'), r = t.getBoundingClientRect(); if (f.sh) FX.barrier({ x: Tm[0] + r.width * .04, y: Tm[1] - r.height * .065, rx: r.width * .56, ry: r.height * .545, n: f.sh }); FX.ring(Tm[0], Tm[1], r.width * .55, '#7cc8ff', 8, .4); dmg([Tm[0], Tm[1] - 30], `보호막 +${e.n}`, '#a8dcff', 34); }); break;
    case 'calc': if (e.n) later(d + (P0 && P0.type !== 'A' ? 260 : 60), () => { const p = mid(pal('G'), .35); FX.glyphs(...p, 16, '#ffc85a'); FX.ring(...p, 70, '#ffc85a', 5); Snd.play('calc', .7); dmg([p[0], p[1] - 50], `계산 +${e.n}`, '#ffd36a', 32); }); break;
    case 'chill': later(d + (P0 && P0.type !== 'A' ? 330 : 70), () => { const im = $(`.foe[data-i="${e.i}"] .fig`); if (!im) return; const p = mid(im, .7); if (!P0) { FX.ice(...p, 12); Snd.play('ice', .7); } else FX.ring(...p, 80, '#7fe0ff', 6); dmg([p[0], p[1] + 10], `냉각 +${e.n}`, '#9fe8ff', 34); }); break;
    case 'mark': later(d + (P0 ? 240 : 80), () => { const im = $(`.foe[data-i="${e.i}"] .fig`); if (!im) return; const p = mid(im, .45); if (!P0 || P0.id !== 'T15') O('ringm', 620, [[0, ...p, im.clientWidth * 1.3, -30, 0], [.25, ...p, im.clientWidth * .6, 0, 1, 'i'], [.75, ...p, im.clientWidth * .62, 0, 1], [1, ...p, im.clientWidth * .7, 0, 0]]); dmg([p[0], p[1] - im.clientHeight * .2], `빈틈 +${e.n}`, '#ffb3a3', 36); Snd.play('spark', .6, 1.2); }); break;
    case 'twice': later(40, () => { const p = mid(pal(o && IMG[o] && o !== 'S' ? o : 'T'), .1); O('x2', 520, [[0, p[0], p[1], 40, -30, 0], [.25, p[0], p[1] - 20, 150 * Math.min(1, app.clientHeight / 720), -6, 1, 'o'], [.7, p[0], p[1] - 24, 140 * Math.min(1, app.clientHeight / 720), -6, 1], [1, p[0], p[1] - 60, 150, -6, 0]]); Snd.play('relay', .8, 1.3); }); break;
    case 'ready': case 'next': break;
    case 'back': { const im = $(`.foe[data-i="${e.i}"] .fig`); if (!im) break; const a = mid(pal('L'), .35), b = mid(im); lit('L'); FX.beam(a, b, '#8fd6f5', 26, .3); FX.beam(a, b, '#ffffff', 10, .26); FX.ice(...b, 16); Snd.play('ice', .9, 1.1); dmg([a[0], a[1] - 90], '돌려준다!', '#9fe8ff', 36); break; }
    case 'energy': { const p = mid($('.nrg')); FX.ring(...p, 90, '#ffb02e', 9); FX.sparks(...p, 26, ['#ffb02e', '#fff'], 420); Snd.play('power', .7); dmg([p[0] + 30, p[1] - 60], `별빛 +${e.n}`, '#ffcf3a', 32); break; }
    case 'heal': FX.pillar(Tm[0], floor + 10, 300, 360, '#5dff9a', 1); Snd.play('heal', .9); dmg([Tm[0], Tm[1] - 40], `기운 +${e.n}`, '#7dffb0', 40); break;
    case 'plan': FX.ring(Tm[0], floor, 260, HUE[o] || '#ffb02e', 12, .6, .25); FX.shake(6); Snd.play('plan', .6); dmg([Tm[0], Tm[1] + $('.pals').clientHeight * .33], Eng.BY[e.id].n, '#ffffff', 40); break;
    case 'rel': { const el = $(`.bar .ri[data-rel="${e.id}"]`); if (el) { const p = mid(el); FX.flash(...p, 34, '#ffd76a', .3); FX.ring(...p, 46, '#ffd76a', 5); el.animate([{ transform: 'scale(1.9)', filter: 'brightness(2)' }, { transform: 'none' }], { duration: quick ? 1 : 420, easing: 'ease-out' }); } if (['cord', 'trio', 'metro', 'spring', 'echo', 'stick', 'whistle', 'marker', 'sand'].includes(e.id)) dmg([Tm[0] - 40, Tm[1] - 130], Eng.RL[e.id].n, '#ffd76a', 26); break; }
    case 'stun': later(d + (P0?.target == null ? 0 : hits * gap) + 60, () => { const im = $(`.foe[data-i="${e.i}"] .fig`); if (!im) return; const p = mid(im); Snd.play('stun', 1); FX.stop(160); FX.slow(500); FX.shake(28); FX.punch(1.12, 600, ...p); for (let q = 0; q < 6; q++) FX.bolt(p, [p[0] + (Math.random() - .5) * 460, p[1] + (Math.random() - .5) * 360], q % 2 ? '#7cc8ff' : '#ffffff', 6, .45, 40); FX.ring(...p, im.clientWidth * .9, '#7cc8ff', 18, .6); FX.smoke(...p, 14, 50); strip('정지', P0?.id === 'L18' ? '다음 행동이 멈췄다' : '큰 공격을 막아냈다', '#7cc8ff', 1000); }); break;
    case 'thorn': later(d + (P0?.target == null ? 0 : hits * gap) + 90, () => { const a = mid($(`.foe[data-i="${e.i}"] .fig`)); FX.bolt(a, Tm, '#7cc8ff', 6, .3, 34); Snd.play('thorn', .8); FX.shake(6); dmg([Tm[0], Tm[1] - 70], e.n ? `-${e.n}` : `방어 ${e.b}`, e.n ? '#ff5a40' : '#a8dcff', 36); render(); }); break;
    case 'revive': later(120, () => { Snd.play('plan', 1); Snd.play('heal', 1); FX.pillar(Tm[0], floor + 10, 380, app.clientHeight, '#ff7a5c', 1.4); FX.sparks(...Tm, 80, ['#ffd76a', '#ff7a5c', '#fff'], 900); strip('태엽 심장', '아직 끝나지 않았다', '#ff7a5c', 1100); }); break;
    case 'eheal': { const p = mid($(`.foe[data-i="${e.i}"] .fig`)); FX.pillar(p[0], p[1] + 110, 130, 240, '#5dff9a', .7); Snd.play('heal', .5, .8); dmg([p[0], p[1] - 30], `수리 +${e.n}`, '#7dffb0', 32); break; }
    case 'drain': { const a = mid($(`.foe[data-i="${e.i}"] .fig`)), b = mid($('.nrg')); for (let q = 0; q < 10; q++) FX.fly(b, a, '#ffcf3a', 420, 90 + q * 9, 9, '', q * 26); Snd.play('charge', .6, .7); dmg([b[0] + 60, b[1] - 70], `다음 턴 별빛 -${e.n}`, '#ffb02e', 26); break; }
    case 'call': { const im = $(`.foe[data-i="${e.i}"] .fig`), p = mid(im); move_(im, [{ transform: 'translateY(-70cqh)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.1)' }); FX.ring(p[0], p[1] + 60, 120, '#ff7a4a', 8, .5, .3); Snd.play('whoosh', .8, .8); dmg([p[0], p[1] - 60], '다시 출격', '#ff9a8c', 30); break; }
    case 'wake': break;
    case 'full': dmg([app.clientWidth / 2, app.clientHeight * .62], '손이 가득 찼습니다', '#fff', 26); break;
    case 'shuffle': break; case 'draw': if (e.back) later(260, () => { const p = mid($('#px')), q = [app.clientWidth / 2, app.clientHeight * .8]; FX.path([p, [(p[0] + q[0]) / 2, p[1] - 120], q], '#8ee0b0', 9, 420, 0, 5); Snd.play('card', .8, 1.2); }); break;
    case 'eshield': { const im = $(`.foe[data-i="${e.i}"] .fig`), p = mid(im); FX.ring(...p, im.clientWidth * .5, '#7cc8ff', 9); Snd.play('shield', .5); dmg(p, `보호막 +${e.n}`, '#a8dcff', 30); break; }
    case 'str': { const im = $(`.foe[data-i="${e.i}"] .fig`), p = mid(im); FX.pillar(p[0], mid(im, 1)[1], 180, 360, '#ff5a20', .8); FX.embers; Snd.play('plan', .5, .7); dmg([p[0], p[1] - 40], `공격력 +${e.n}`, '#ffb02e', 34); break; }
    case 'junk': FX.fly(mid($(`.foe[data-i="${e.i}"] .fig`)), mid($('#px')), '#a59c8c', 420, 120, 14); Snd.play('junk', .7); break;
  }
}

const META = {"gombi": {"ar": 0.6923, "l": -9.52, "t": -2.75, "w": 126.72, "h": 102.75, "poses": ["idle", "attack", "guard", "stomp", "think", "hurt", "win"]}, "tai": {"ar": 0.6088, "l": -27.42, "t": -2.7, "w": 144.88, "h": 102.7, "poses": ["idle", "attack", "claw", "guard", "dodge", "hurt", "win"]}, "luna": {"ar": 1.1111, "l": 0.0, "t": -1.79, "w": 103.55, "h": 101.79, "poses": ["idle", "attack", "cast", "guard", "hurt", "win"]}, "kettle": {"ar": 1.2935, "l": 0.0, "t": -9.03, "w": 100.0, "h": 109.03, "poses": ["idle", "charge", "fire", "guard", "hurt", "dead"], "muzzle": [0.044, 0.194]}, "cleaner": {"ar": 1.2811, "l": -29.41, "t": -0.2, "w": 129.41, "h": 100.2, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.05, 0.2]}, "drone": {"ar": 1.3319, "l": -4.1, "t": -5.24, "w": 117.7, "h": 131.44, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.35, 0.62]}, "heater": {"ar": 0.8424, "l": -8.19, "t": 0.0, "w": 123.98, "h": 104.43, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.35, 0.72]}, "vending": {"ar": 0.8705, "l": -13.94, "t": -1.48, "w": 114.12, "h": 103.93, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.3, 0.8]}, "mini": {"ar": 1.0415, "l": -13.0, "t": 0.0, "w": 115.94, "h": 115.52, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.42, 0.5]}, "fan": {"ar": 0.7095, "l": -6.45, "t": -0.18, "w": 107.69, "h": 100.18, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.38, 0.4]}, "guard": {"ar": 0.9183, "l": -15.67, "t": -5.68, "w": 117.99, "h": 109.24, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.05, 0.3]}, "signal": {"ar": 0.7626, "l": -29.64, "t": 0.0, "w": 129.64, "h": 113.98, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.05, 0.5]}, "boss": {"ar": 1.1827, "l": -3.34, "t": -2.82, "w": 103.66, "h": 110.17, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.1, 0.85]}, "welder": {"ar": 0.6124, "l": -30.35, "t": -1.06, "w": 130.35, "h": 101.06, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.03, 0.55]}, "drum": {"ar": 0.917, "l": 0.0, "t": -0.4, "w": 100.0, "h": 102.37, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.32, 0.65]}, "magnet": {"ar": 0.9542, "l": -27.83, "t": 0.0, "w": 127.83, "h": 100.0, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.15, 0.45]}, "repair": {"ar": 1.0289, "l": -9.84, "t": -5.61, "w": 109.84, "h": 107.05, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.1, 0.15]}, "volt": {"ar": 0.8133, "l": -15.18, "t": -1.42, "w": 116.15, "h": 102.69, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.05, 0.35]}, "reactor": {"ar": 1.0968, "l": -3.37, "t": 0.0, "w": 104.17, "h": 102.29, "poses": ["idle", "attack", "hurt", "dead", "charge"], "muzzle": [0.38, 0.48]}, "carrier": {"ar": 1.302, "l": -6.7, "t": -0.89, "w": 108.25, "h": 115.88, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.2, 0.55]}, "pod": {"ar": 0.8667, "l": -4.57, "t": 0.0, "w": 120.79, "h": 122.88, "poses": ["idle", "attack", "hurt", "dead"], "muzzle": [0.3, 0.5]}};
// ---------- figures: one drawing per pose, laid over each other ----------
const WHO = { G: 'gombi', T: 'tai', L: 'luna' }, fig = o => $('.fig', pal(o)), foeFig = i => $(`.foe[data-i="${i}"] .fig`), pt_ = {}, REST = { G: 'idle', T: 'idle', L: 'idle' }, FREST = ['idle'];
const figHTML = (n, dir) => { const m = META[n]; return `<div class="fig" style="left:${m.l}%;top:${m.t}%;width:${m.w}%;height:${m.h}%">${m.poses.map(p => `<img class="q-${p}${p === 'idle' ? ' on' : ''}" src="pic/${dir}/${n}_${p}.webp" alt="" draggable="false">`).join('')}</div>`; };
const wear = (F, p) => { if (!F || F.dataset.p === p) return; F.dataset.p = p; for (const im of F.children) im.classList.toggle('on', im.classList.contains('q-' + p)); };
function pose(o, p, ms) { clearTimeout(pt_[o]); const F = fig(o); wear(F, p); if (ms) pt_[o] = setTimeout(() => wear(F, REST[o]), quick ? 0 : ms); else REST[o] = p; }
const poseAll = (p, ms) => ['G', 'T', 'L'].forEach(o => pose(o, p, ms));
const fit = (i, p) => { const P_ = META[IK(f.e[i])].poses; return P_.includes(p) ? p : p === 'fire' || p === 'charge' ? 'attack' : p === 'attack' && P_.includes('fire') ? 'fire' : 'idle'; };
function fpose(i, p, ms) { if (!f.e[i]) return; p = fit(i, p); clearTimeout(pt_['f' + i]); const F = foeFig(i); wear(F, p); if (ms) pt_['f' + i] = setTimeout(() => wear(F, FREST[i] || 'idle'), quick ? 0 : ms); else FREST[i] = p; }
// what the machine is about to do can be read from its body
function foeRest(i) { const e = f.e[i]; if (e.hp <= 0) return 'dead'; if (e.stun) return 'hurt'; const m = Eng.intent(f, e); return m.brk ? 'charge' : m.sh && !m.d ? 'guard' : m.d * m.h >= 20 ? 'attack' : 'idle'; }
function restFoes() { f.e.forEach((e, i) => { if (e.hp > 0) { const p = foeRest(i), was = FREST[i]; fpose(i, p); $(`.foe[data-i="${i}"]`).classList.toggle('angry', p === 'charge'); if (p === 'charge' && was !== fit(i, 'charge')) { Snd.play('whistle', .55); const c = mid(foeFig(i), .1); FX.word(c[0] - 60, c[1] + 10, '삐이익!', '#ff5a3c', 54 * Math.min(1, app.clientWidth / 900), -.1, 900); } } }); }
const word = (x, y, t, col, s = 88, r = -.12, d = 0, ms = 620) => FX.word(app.clientWidth < 640 && x > app.clientWidth * .55 ? Math.min(x + 46, app.clientWidth - 62) : x, y, t, col, s * Math.max(.5, Math.min(1.25, Math.min(app.clientHeight / 720, app.clientWidth / 760))), r, ms, d);
// a comic panel that shoots across the screen
function cut(ids, ms = 620, cls = '') { if (quick) return; const e = document.createElement('div'); e.className = 'cut ' + cls; e.innerHTML = ids.map(x => `<i style="background-image:url(pic/cards/${x}_b.webp);background-position:50% ${{ L02: 72, G11: 18, G13: 42, T14: 52, T13: 58, L13: 42, L14: 57, S06: 50, L09: 52 }[x] ?? 40}%"></i>`).join(''); fx.append(e); e.animate([{ clipPath: 'polygon(0 50%,100% 50%,100% 50%,0 50%)' }, { clipPath: 'polygon(0 6%,100% -6%,100% 94%,0 106%)', offset: .16 }, { clipPath: 'polygon(0 6%,100% -6%,100% 94%,0 106%)', offset: .8 }, { clipPath: 'polygon(0 50%,100% 50%,100% 50%,0 50%)' }], { duration: ms, easing: 'ease-out' }).onfinish = () => e.remove(); [...e.children].forEach((c, i) => c.animate([{ transform: `translateX(${i % 2 ? 12 : -12}%) scale(1.12)` }, { transform: 'translateX(0) scale(1.02)' }], { duration: ms, easing: 'cubic-bezier(.1,.8,.2,1)' })); }
const three = ms => { if (quick) return; const e = document.createElement('div'); e.className = 'cut three'; fx.append(e); ['S3G', 'S3T', 'S3L'].forEach((n, i) => { const p = document.createElement('i'); p.style.cssText = `--n:${i};background-image:url(pic/cards/${n}.webp);background-position:${[26, 44, 72][i]}% 50%`; e.append(p); const d = i % 2 ? 110 : -110; p.animate([{ transform: `translateX(${d}%)` }, { transform: 'none', offset: .2 }, { transform: `translateX(${-d * .02}%)`, offset: .82 }, { transform: `translateX(${-d}%)` }], { duration: ms, delay: i * 90, fill: 'both', easing: 'cubic-bezier(.2,.9,.3,1)' }); at_(i * 90 + 40, () => snd('slap', .6, 1 + i * .12)); }); setTimeout(() => e.remove(), ms + 260); };
// runs up to the opponent, holds the blow, comes back
function dash(o, p, F, o_ = {}) { const el = fig(o), a = mid(pal(o)), dx = F.x - F.w * (o_.gap ?? .52) - a[0], dy = (F.fl - mid(pal(o), .98)[1]) * .8, t1 = o_.t1 || 150, hold = o_.hold || 170, all = t1 + hold + 230; pose(o, p, t1 + hold + 40); pal(o).style.zIndex = 5; setTimeout(() => { const e = pal(o); if (e) e.style.zIndex = ''; }, all);
  move_(el, [{ transform: 'none', easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: `translate(${dx}px,${dy - (o_.up || 0)}px) scale(1.08)`, offset: t1 / all, easing: 'ease-out' }, { transform: `translate(${dx + 16}px,${dy}px) scale(1.08)`, offset: (t1 + hold) / all, easing: 'ease-in-out' }, { transform: 'none' }], { duration: all }); FX.speed(12); const c = mid(pal(o), .98); FX.smoke(c[0], c[1], 5, 15, '#fff'); }
// ---------- hits and card shows of this battle ----------
Object.assign(IMP, {
  bump: (x, y, F, S) => { FX.focus(x, y, F.w * .5, 240); FX.debris(x, y, 9, F.fl, ['#c8402f', '#e0a63a', '#3a3f4d']); word(x + side_(F), y - F.h * .24, '쿵!', '#ffb02e', 104, .1); snd('bonk', .9); },
  claw: (x, y, F) => { FX.focus(x, y, F.w * .5, 200); word(x + side_(F), y - F.h * .24, '퍽!', '#ff6a3c', 92, .14); },
  cross: (x, y, F, S, k) => { word(x + F.w * (k ? .36 : -.34), y - F.h * (k ? .26 : .3), k ? '둘!' : '하나', k ? '#ffd34d' : '#ff8a3c', k ? 104 : 72, k ? .14 : -.14); if (k) FX.focus(x, y, F.w * .5, 220); snd('slash', .5, 1 + k * .2); },
  whip: (x, y, F) => { FX.slash(x, y, F.w * .6, -1.0, '#e6d4ff', '#a77be0', 0, .14); word(x + side_(F), y - F.h * .24, '찰싹!', '#b98bff', 84, .1); snd('slap', .9); },
  icearc: (x, y, F) => { FX.slash(x, y, F.w * .75, -.3, '#dff4ff', '#5fb4f5', 0, .2); FX.ice(x, y, 16); word(x + side_(F), y - F.h * .24, '휘익!', '#5fc4ff', 88, .1); snd('slap', .7, .85); snd('ice', .6); },
  quake: (x, y, F) => { FX.focus(x, y, F.w * .55, 280); FX.crack(x, F.fl, F.w * .8, 7, '#4a3a34'); FX.debris(x, F.fl, 18, F.fl, ['#d8d2c6', '#9d93a6', '#c9b98f']); FX.smoke(x, F.fl, 8, 30, '#fff'); word(x + side_(F), y - F.h * .3, '우르릉!', '#ffb02e', 92, .1); },
  trio: (x, y, F) => { FX.focus(x, y, F.w * .46, 460); FX.flash(x, y, F.w * .42, '#ffd34d', .42); FX.debris(x, y, 24, F.fl, ['#c8402f', '#e0a63a', '#3a3f4d']); FX.ice(x, y, 14); FX.crack(x, F.fl, F.w, 8, '#4a3a34'); FX.punch(1.14, 380, x, y); word(x + F.w * .3, y - F.h * .22, '콰앙!', '#ff5a3c', 136, .1, 0, 900); snd('slam', 1); snd('boom', .7, 1.2); },
});
const side_ = F => Math.max(F.w * .36, 118 * Math.min(1, app.clientWidth / 900));
const LAY = {
  G01: { hit: 200, imp: 'bump', go(c) { dash('G', 'attack', c.foe, { t1: 200, hold: 180, up: 26 }); snd('whoosh', .8, .8); } },
  G02: { go(c) { pose('G', 'guard', 900); const [x, y] = c.fr; at_(110, () => { word(x, c.G[1] - 130 * c.u, '턱!', '#5fb4f5', 86, -.1); snd('bonk', .5, .9); FX.shake(5); FX.smoke(c.G[0], c.fl, 6, 16, '#fff'); }); } },
  G03: { go(c) { pose('G', 'think', 1000); for (let i = 0; i < 3; i++) at_(80 + i * 120, () => { snd('calc', .8, 1 + i * .12); FX.glyphs(c.G[0] + 20, c.G[1] - 110 * c.u, 6, ['#ffd34d', '#8fe0c4', '#fffaf0'][i]); }); word(c.G[0] + 60 * c.u, c.G[1] - 170 * c.u, '탁탁탁', '#ffd34d', 54, -.1, 60); } },
  G11: { hit: 470, imp: 'quake', go(c) { cut(['G11'], 560); pose('G', 'stomp', 430); body('G', [{ transform: 'none' }, { transform: 'translateY(-34%)', offset: .5, easing: 'cubic-bezier(.7,0,1,.5)' }, { transform: 'translateY(2%) scaleY(.94)', offset: .8 }, { transform: 'none' }], 560); at_(430, () => { snd('slam', 1, .85); FX.shake(26); FX.smoke(c.G[0], c.fl, 12, 30, '#fff'); FX.ring(c.G[0], c.fl, 320 * c.u, '#f0a332', 14, .5, .2); pose('G', 'attack', 260); const x1 = c.foe.x; for (let i = 1; i < 6; i++) at_(i * 22, () => { const x = c.G[0] + (x1 - c.G[0]) * i / 6; FX.debris(x, c.fl, 5, c.fl + 16, ['#d8d2c6', '#9d93a6', '#c9b98f']); FX.smoke(x, c.fl, 2, 18, '#fff'); }); }); } },
  T01: { hit: 150, imp: 'claw', go(c) { dash('T', 'attack', c.foe, { t1: 140, hold: 150 }); snd('whoosh', .8, 1.2); } },
  T02: { go(c) { pose('T', 'dodge', 620); body('T', [{ transform: 'none' }, { transform: 'translateX(-46%)', offset: .35 }, { transform: 'translateX(-40%)', offset: .7 }, { transform: 'none' }], 640); FX.speed(10); snd('whoosh', .7, 1.4); word(c.T[0], c.T[1] - 150 * c.u, '슉', '#5fb4f5', 74, -.1); FX.smoke(c.T[0], c.fl, 6, 15, '#fff'); } },
  T04: { hit: 150, gap: 190, imp: 'cross', go(c) { dash('T', 'attack', c.foe, { t1: 140, hold: 330 }); at_(300, () => pose('T', 'claw', 190)); snd('whoosh', .8, 1.2); } },
  T06: { go(c) { pose('T', 'dodge', 700); body('T', [{ transform: 'none' }, { transform: 'translate(-60%,-16%) rotate(-8deg)', offset: .35 }, { transform: 'translateX(-54%)', offset: .7 }, { transform: 'none' }], 720); FX.speed(14); FX.smoke(c.T[0], c.fl, 9, 18, '#fff'); word(c.T[0] - 10, c.T[1] - 160 * c.u, '파밧!', '#5fc4a6', 78, -.12); snd('whoosh', .8, 1.3); snd('step', .7, 1, 90); snd('step', .6, 1.1, 190); } },
  L01: { hit: 190, imp: 'whip', go(c) { dash('L', 'attack', c.foe, { t1: 180, hold: 170, gap: .74 }); snd('whoosh', .7, 1.2); } },
  L02: { go(c) { const F = c.foe; pose('L', 'cast', 900); cut(['L02'], 640); snd('ice', .6, .8); at_(330, () => { FX.beam(mid(pal('L'), .2), [F.x, F.y], '#7fd0f5', 14, .3); FX.ice(F.x, F.y, 16); word(F.x + F.w * .3, F.y - F.h * .26, '오싹!', '#5fc4ff', 92, .1); snd('ice', .9); fpose(Math.max(0, tgt), 'hurt', 420); }); } },
  L04: { hit: 260, imp: 'icearc', go(c) { const F = c.foe; dash('L', 'attack', F, { t1: 240, hold: 200, gap: .72 }); FX.slash(F.x - F.w * .4, F.y, F.w * 1.0, .4, '#dff4ff', '#5fb4f5', .16, .18); snd('whoosh', .8, .9); } },
  S03: { hit: 900, imp: 'trio', go(c) { three(760); at_(640, () => { const F = c.foe; dash('G', 'attack', F, { t1: 260, hold: 220, up: 60, gap: .5 }); dash('L', 'attack', F, { t1: 260, hold: 200, gap: .95 }); at_(60, () => dash('T', 'attack', F, { t1: 200, hold: 220, gap: .7 })); snd('whoosh', 1, .8); }); } },
};
Object.assign(LAY, {
  G15: { hit: 330, imp: 'slam', go(c) { const F = c.foe, s = 230 * c.u, x = F.x - F.w * .42, y = F.y - F.h * .1; dash('G', 'attack', F, { t1: 230, hold: 210, gap: .62 }); O('pack', 620, [[0, c.G[0] - 40 * c.u, c.G[1] - 20 * c.u, s * .6, -40, 0], [.2, c.G[0] + 10 * c.u, c.G[1] - 90 * c.u, s * .9, -110, 1, 'o'], [.52, x, y, s * 1.2, 40, 1, 'i'], [.62, x - 8, y, s * 1.12, 30, 1], [1, x - 60 * c.u, y - 30 * c.u, s * .8, 0, 0]], { gh: 5, gd: .035, glow: '#ffb02e' }); snd('whoosh', .9, .7); at_(330, () => word(F.x + side_(F), F.y - F.h * .3, '퍼억!', '#ffb02e', 110, .1)); } },
  G16: { go(c) { guard_(c, 'proof', 300 * c.u, 0, { ms: 900, glow: '#ffd36a' }); at_(180, () => { FX.glyphs(c.fr[0], c.fr[1], 16, '#ffd36a'); snd('chime', .7, 1.1); }); snd('calc', .7); } },
  G17: { go(c) { const x = c.G[0] + 30 * c.u, y = Math.max(130 * c.u, c.G[1] - 150 * c.u), s = 170 * c.u; O('pack', 900, [[0, c.G[0], c.G[1], s * .5, 0, 0], [.2, x, y, s, 0, 1, 'o'], [.36, x, y, s, 190, 1, 'o'], [.44, x, y - 10, s, 172, 1], [.52, x, y + 8, s, 190, 1], [.8, x, y, s, 180, 1], [1, x, y - 30, s * .8, 180, 0]], { glow: '#8ee0b0' }); ['rice', 'lens', 'pencil', 'book'].forEach((n, i) => at_(300 + i * 60, () => { O(n, 520, [[0, x, y + 50 * c.u, 40 * c.u, 0, 1], [.7, x + (i - 1.5) * 80 * c.u, c.fl - 30 * c.u, 74 * c.u, i % 2 ? 160 : -160, 1, 'i'], [1, x + (i - 1.5) * 92 * c.u, c.fl - 34 * c.u, 74 * c.u, i % 2 ? 180 : -180, 0]]); snd('pop', .5, .9 + i * .12); })); snd('paper', .8); } },
  G18: { go(c) { const [x, y] = [c.m[0], c.m[1] - 70 * c.u], s = 420 * c.u; O('inf', 1200, [[0, x, y, s * .3, -40, 0], [.2, x, y, s, 0, 1, 'o'], [.75, x, y - 6, s * .96, 0, 1], [1, x, y - 10, s * 1.5, 0, 0]], { glow: '#ffcf4a' }); for (let i = 0; i < 6; i++) at_(120 + i * 110, () => { FX.glyphs(x + Math.cos(i) * 150 * c.u, y + Math.sin(i * 2) * 60 * c.u, 8, i % 2 ? '#ffd36a' : '#8fd6f5'); snd('calc', .5, 1 + i * .1); }); snd('charge', .5, 1.3); } },
  G19: { go(c) { const x = c.m[0], y = Math.max(110 * c.u, c.m[1] - 170 * c.u); FX.tint('#14234a', .5, 1300, true); O('moon', 1300, [[0, x + 160 * c.u, y + 120 * c.u, 90 * c.u, 0, 0], [.3, x + 90 * c.u, y, 150 * c.u, 0, 1, 'o'], [.8, x + 70 * c.u, y - 10, 150 * c.u, 0, 1], [1, x + 60 * c.u, y - 30, 150 * c.u, 0, 0]], { glow: '#fff4c4' }); [0, 1, 2].forEach(i => at_(200 + i * 200, () => word(c.G[0] + (50 + i * 34) * c.u, c.G[1] - (110 + i * 44) * c.u, 'Z', '#cfe0ff', 50 + i * 16, .1, 0, 700))); snd('chime', .7, .7); snd('wind', .4, .7); at_(240, () => FX.ring(c.fr[0], c.fl, 210 * c.u, '#8fd0ff', 12, .5, .25)); } },
  T15: { go(c) { const F = c.foe, s = Math.max(F.w * .62, 120 * c.u); hop('T', 8, 300); O('marker', 520, [[0, c.T[0], c.T[1], 90 * c.u, 0, 0], [.3, F.x - s * .5, F.y - s * .3, 150 * c.u, -20, 1, 'o'], [.55, F.x + s * .5, F.y + s * .2, 150 * c.u, 20, 1], [.8, F.x - s * .2, F.y + s * .5, 150 * c.u, 0, 1], [1, F.x - s * .4, F.y + s * .8, 130 * c.u, -10, 0]]); at_(170, () => O('ringm', 900, [[0, F.x, F.y, s * .5, -160, 0], [.25, F.x, F.y, s, 0, 1, 'o'], [.8, F.x, F.y, s * 1.02, 4, 1], [1, F.x, F.y, s * 1.2, 4, 0]])); at_(300, () => word(F.x + side_(F), F.y - F.h * .3, '여기!', '#ff5a3c', 88, .12)); snd('paper', .8, 1.3); snd('slash', .4, 1.7, 140); } },
  T16: { hit: 260, imp: 'claw', go(c) { const F = c.foe; if (c.dmg >= 16) { FX.tint('#1a0c10', .55, 620, true); snd('roar', .8, 1.1); at_(270, () => word(F.x + side_(F), F.y - F.h * .34, '끝이다!', '#ff5a3c', 104, .1)); } dash('T', 'claw', F, { t1: 230, hold: 190 }); snd('whoosh', .8, 1.1); } },
  T17: { go(c) { const x = c.m[0], y = Math.max(90 * c.u, c.m[1] - 190 * c.u), s = 420 * c.u; O('flag', 1150, [[0, x - 300 * c.u, y - 40, s * .7, -16, 0], [.22, x, y, s, -3, 1, 'o'], [.5, x, y + 5, s, 3, 1], [.8, x, y, s, -2, 1], [1, x + 80 * c.u, y - 40, s, 6, 0]], { glow: '#ffcf4a' }); body('T', [{ transform: 'none' }, { transform: 'translateX(60%)', offset: .4 }, { transform: 'translateX(54%)', offset: .7 }, { transform: 'none' }], 760); FX.speed(18); snd('cheer', .8); snd('whoosh', .8, 1.3); at_(200, () => FX.sparks(x, y, 34, ['#ffd34d', '#e2503a', '#8fd6f5'], 700)); } },
  T18: { go(c) { const [x, y] = c.T; snd('roar', .7, 1.2); O('x2', 980, [[0, x, y, 60 * c.u, -40, 0], [.2, x + 30 * c.u, y - 70 * c.u, 250 * c.u, 4, 1, 'o'], [.3, x + 30 * c.u, y - 70 * c.u, 220 * c.u, -6, 1], [.75, x + 30 * c.u, y - 74 * c.u, 224 * c.u, -4, 1], [1, x + 30 * c.u, y - 110 * c.u, 330 * c.u, 0, 0]], { glow: '#ff8a1c' }); FX.flames(x, c.fl, 150 * c.u, 220 * c.u, 40, 420); at_(150, () => { FX.shake(12); FX.ring(x, y, 260 * c.u, '#ff8a2a', 14, .5); }); } },
  L15: { hit: 430, round: 170, imp: 'spikes', go(c) { toss('L'); snd('wind', .7, 1.1); FX.tint('#0a2840', .35, 700, true); c.all.forEach((F, j) => { for (let i = 0; i < 5; i++) at_(60 + i * 65 + j * 30, () => { const x = F.x + (i - 2) * F.w * .2; O('icicle', 380, [[0, x, -120, 120 * c.u, 0, 1], [.92, x, F.y + (i % 2) * 40 * c.u, 150 * c.u, 0, 1, 'i'], [1, x, F.y + 20, 150 * c.u, 0, 0]], { gh: 3 }); at_(350, () => { FX.ice(x, F.y + 20, 5); if (i % 2) snd('ice', .5, 1.1 + i * .1); }); }); }); } },
  L16: { go(c) { guard_(c, 'mirror', 310 * c.u, 0, { ms: 900, glow: '#9fe8ff' }); snd('ice', .7, 1.2); at_(230, () => { const F = c.foe; FX.beam(c.fr, [F.x, F.y], '#8fd6f5', 16, .3); FX.ice(F.x, F.y, 12); FX.flash(...c.fr, 90 * c.u, '#ffffff', .3); snd('spark', .6, 1.4); }); } },
  L17: { go(c) { const [x, y] = c.fr; guard_(c, 'mirror', 260 * c.u, 0, { ms: 1100, glow: '#7fe0ff' }); FX.storm(40, x - 200 * c.u, y - 160 * c.u, x + 200 * c.u, c.fl, 1000, 300, 9); [0, 1, 2].forEach(i => at_(260 + i * 130, () => { FX.path([[c.W * .86, y - (60 - i * 60) * c.u], [x + 60 * c.u, y - 10 * c.u]], '#ff8a3c', 11, 240, 0, 5); at_(150, () => { FX.path([[x + 60 * c.u, y - 10 * c.u], [c.W * .86, y + (i * 60 - 20) * c.u]], '#8fd6f5', 13, 280, 0, 5); FX.ice(x + 50 * c.u, y, 5); snd('clang', .5, 1.3 + i * .15); }); })); snd('wind', .8, .9); } },
  L18: { go(c) { const F = c.foe, s = Math.max(F.w * .5, 130 * c.u); FX.frost(1300); FX.tint('#cfefff', .4, 420); FX.stop(120); snd('ice', 1, .6); O('iceblock', 1200, [[0, F.x, F.fl, F.w * .7, 0, 0], [.14, F.x, F.fl - F.h * .5, F.h * 1.15, 0, .8, 'o'], [.85, F.x, F.fl - F.h * .5, F.h * 1.15, 0, .8], [1, F.x, F.fl - F.h * .5, F.h * 1.2, 0, 0]]); O('pause', 1200, [[0, F.x, F.y, s * 2.4, 0, 0], [.2, F.x, F.y, s, 0, 1, 'i'], [.28, F.x, F.y, s * 1.1, 0, 1], [.85, F.x, F.y, s * 1.04, 0, 1], [1, F.x, F.y, s * 1.4, 0, 0]], { glow: '#ffffff' }); at_(240, () => { word(F.x + side_(F), F.y - F.h * .34, '그대로!', '#5fc4ff', 96, .1); FX.shake(12); snd('shatter', .5, .6); }); } },
  S07: { hit: 520, imp: 'bang', go(c) { const x = c.m[0] + 40 * c.u, y = Math.max(150 * c.u, c.m[1] - 100 * c.u), F = c.foe; O('paws', 760, [[0, x, y + 120 * c.u, 160 * c.u, 0, 0], [.3, x, y, 400 * c.u, 0, 1, 'i'], [.36, x, y, 440 * c.u, 0, 1], [.75, x, y, 410 * c.u, 0, 1], [1, x, y - 20, 420 * c.u, 0, 0]]); at_(230, () => { snd('slap', 1, .9); snd('cheer', .7); FX.flash(x, y, 120 * c.u, '#ffd34d', .3); FX.ring(x, y, 260 * c.u, '#ffd34d', 14, .5); FX.shake(9); word(x + 120 * c.u, y - 60 * c.u, '짝!', '#ffd34d', 110, .1); for (let i = 0; i < 12; i++) FX.fly([x, y], [F.x + rnd(-40, 40), F.y + rnd(-50, 50)], ['#ffb02e', '#ff8a3c', '#8fd6f5'][i % 3], 250, rnd(20, 110), 13, '', 40 + i * 5); }); } },
  S08: { go(c) { const [x, y] = [c.m[0] + 20 * c.u, c.m[1] - 40 * c.u], s = 360 * c.u, P = [[x - 90 * c.u, y - 40 * c.u], [x + 90 * c.u, y - 40 * c.u], [x, y + 70 * c.u]]; O('map', 1200, [[0, x, y + 80 * c.u, s * .5, 0, 0], [.18, x, y, s, 0, .95, 'o'], [.8, x, y - 4, s, 0, .95], [1, x, y - 30, s, 0, 0]], { glow: '#58d0ff' }); at_(260, () => { FX.path([...P, P[0]], '#ffd34d', 9, 760, 0, 3); P.forEach((q, i) => at_(i * 130, () => { FX.ring(...q, 44 * c.u, [HUE.G, HUE.L, HUE.T][i], 8, .45); hop(['G', 'L', 'T'][i], 10, 320); snd('relay', .6, 1 + i * .2); })); }); snd('paper', .8); } },
});
Object.assign(CFX, LAY);
// ---------- how every machine attacks: way of attacking, sound, shout, colours of what it throws ----------
const ATK = {
  cleaner: ['ram', 's_cleaner', '와그작!', '#ff8a3c'], drone: ['dive', 's_drone', '슈웅!', '#ffd34d'], pod: ['dive', 's_pod', '위이잉!', '#ffd34d'], heater: ['fire', 's_heater', '화르륵!', '#ff8a3c'], vending: ['throw', 's_vending', '탕탕!', '#e2503a', 'can'],
  mini: ['ring', 's_mini', '따르르릉!', '#ffd34d'], fan: ['wind', 's_fan', '휘이잉!', '#8fd6f5'], guard: ['ram', 's_guard', '쾅!', '#ffd34d'], signal: ['ram', 's_signal', '땡땡땡!', '#ff5a3c'], boss: ['ram', 's_boss', '부아앙!', '#ff8a3c'],
  welder: ['spark', 's_welder', '지지직!', '#8fd6f5'], drum: ['burst', 's_drum', '펑!', '#ff8a3c'], magnet: ['throw', 's_magnet', '철컥철컥!', '#aab4c0', 'nut'], repair: ['throw', 's_repair', '챙그랑!', '#aab4c0', 'nut'], volt: ['bolt', 's_volt', '파지직!', '#ffe45c'], reactor: ['beam', 's_reactor', '쿠오오!', '#ff8a3c'], carrier: ['throw', 's_carrier', '슈슈슝!', '#ffd34d', 'nut'], kettle: ['steam', 'steam', '앗, 뜨거!', '#8fd6f5'],
};
const muzzle = i => { const m = META[IK(f.e[i])].muzzle, p = $(`.foe[data-i="${i}"] .im`).getBoundingClientRect(), a = app.getBoundingClientRect(); return [p.left - a.left + p.width * m[0], p.top - a.top + p.height * m[1]]; };
async function strike(i, key, m, h, ok) {
  key = IK(f.e[i]); const F = foeFig(i), T = $('.pals'), t = mid(T, .55), from = muzzle(i), c0 = mid(F), n = m.h, per = m.net / n, big = !!m.brk, heavy = big || per >= 14, floor = mid(T, .98)[1], all = m.net > 0 && !h.n, [st, sn, shout, col, ob] = ATK[key], S_ = Math.min(1, app.clientWidth / 760), W_ = F.clientWidth; if (f.sh + h.b > 0) poseAll('guard', 900 + n * 200);
  fpose(i, big ? 'charge' : 'attack', 700 + n * 220);
  if (big) { Snd.play('alarm', .9); word(from[0] + 100 * S_, from[1] - 60, key === 'kettle' ? '삐이이익!!' : '우우우웅!!', '#ff5a3c', 90, -.08, 0, 900); FX.focus(...c0, 260, 620, '#ffb08a'); move_(F, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(q => ({ transform: `translate(${q % 2 ? 7 : -7}px,${q % 3 ? -5 : 4}px) scale(${1 + q * .012})` })), { duration: 620 }); await pace(620); if (!ok()) return; fpose(i, 'fire', 900); }
  const melee = !big && (st === 'ram' || st === 'dive'), dx = t[0] - c0[0] + W_ * .42, dy = (t[1] - c0[1]) * .8;
  for (let q = 0; q < n; q++) {
    const p = [t[0] + (n > 1 ? (Math.random() - .5) * 150 * S_ : 10), t[1] + (n > 1 ? (Math.random() - .5) * 90 * S_ : 0)];
    if (big) { move_(F, [{ transform: 'none' }, { transform: 'translateX(9%) rotate(5deg)', offset: .25 }, { transform: 'none' }], { duration: 520 }); Snd.play('boom', .9); FX.smoke(from[0] - 14, from[1], 14, 34, '#fff'); for (let z = 0; z < 3; z++) FX.beam([from[0], from[1] + (z - 1) * 16], [p[0], p[1] + (z - 1) * 70], ['#ff8a3c', '#fffaf0', '#ffd34d'][z], 54 - z * 12, .5); for (let z = 0; z < 20; z++) FX.fly(from, [t[0] + (Math.random() - .5) * 260, t[1] + (Math.random() - .5) * 220], z % 3 ? '#ffffff' : '#ff8a3c', 240 + Math.random() * 120, 20 + Math.random() * 40, 12 + Math.random() * 14, '', z * 9); FX.punch(1.1, 420, ...t); await pace(230); }
    else if (melee) { Snd.play(sn, .9, 1 + q * .05); if (!q) FX.speed(heavy ? 22 : 12); const s = q ? .62 : 0, up = st === 'dive' ? -60 * S_ : 0; move_(F, [{ transform: q ? `translate(${dx * .55}px,${dy * .55 + up}px) scale(1.06)` : 'none' }, { transform: q ? 'none' : 'translateX(9%) rotate(3deg)', offset: q ? .01 : .3, ...(q ? { transform: `translate(${dx * .55}px,${dy * .55 + up}px) scale(1.06)` } : {}) }, { transform: `translate(${dx}px,${dy}px) scale(1.12) rotate(${st === 'dive' ? -9 : -4}deg)` }], { duration: q ? 140 : heavy ? 330 : 240, fill: 'forwards', easing: 'cubic-bezier(.6,0,1,.6)' }); await pace(q ? 130 : heavy ? 320 : 230); if (key === 'boss' && !q) FX.smoke(t[0] + W_ * .3, floor, 10, 30, '#fff'); }
    else {
      move_(F, [{ transform: 'none' }, { transform: 'translateX(5%) rotate(2.5deg)', offset: .25 }, { transform: 'none' }], { duration: 240 }); Snd.play(sn, .85, 1 + q * .06);
      if (st === 'steam') { FX.smoke(from[0] - 14, from[1], 5, 17, '#fff'); for (let z = 0; z < (n > 1 ? 5 : 12); z++) FX.fly(from, [p[0] + (Math.random() - .5) * 70, p[1] + (Math.random() - .5) * 80], z % 3 ? '#8fd6f5' : '#ffffff', 210 + Math.random() * 60, 50 + Math.random() * 40, (n > 1 ? 13 : 9) + Math.random() * 8, '', z * 10); await pace(230); }
      else if (st === 'fire') { for (let z = 0; z < 22; z++) FX.fly(from, [p[0] + (Math.random() - .5) * 150 * S_, p[1] + (Math.random() - .5) * 130 * S_], ['#ff5a2a', '#ffb02e', '#ffe45c'][z % 3], 220 + Math.random() * 80, 10 + Math.random() * 50, (12 + Math.random() * 16) * Math.max(.7, S_), '', z * 8); await pace(260); FX.flames(p[0], floor, 200 * S_, 130 * S_, 22, 200); }
      else if (st === 'throw') { const s = (n > 1 ? 70 : 92) * Math.max(.6, S_); O(ob, 330, [[0, from[0], from[1], s * .6, 0, 1], [.6, (from[0] + p[0]) / 2, Math.min(from[1], p[1]) - 70 * S_, s, -300, 1, 'o'], [.98, p[0], p[1], s, -700, 1, 'i'], [1, p[0], p[1], s, -700, 0]]); FX.flash(from[0], from[1], 26, col, .12); await pace(n > 1 ? 200 : 315); }
      else if (st === 'ring') { for (let z = 0; z < 4; z++) at_(z * 45, () => FX.ring(from[0] - z * 40 * S_, from[1], (70 + z * 34) * S_, col, 11, .3)); FX.path([from, [(from[0] + p[0]) / 2, from[1] - 40], p], col, 12, 260, 0, 5); await pace(210); }
      else if (st === 'wind') { FX.streams(11, from[0], from[1] - 120 * S_, p[0] - 160 * S_, p[1] + 120 * S_, '#dff4ff', 360); FX.slash(p[0], p[1], 130 * S_, Math.PI + (q % 2 ? .5 : -.5), '#ffffff', col, .1, .2); await pace(n > 1 ? 150 : 240); }
      else if (st === 'spark' || st === 'bolt') { for (let z = 0; z < 3; z++) FX.bolt(from, [p[0] + z * 12, p[1] + z * 9], z ? '#ffffff' : col, 13 - z * 4, .3, 36); FX.sparks(...from, 12, [col, '#fff'], 420); await pace(60); }
      else if (st === 'burst') { for (let z = 0; z < 14; z++) FX.fly(from, [p[0] + (Math.random() - .5) * 190 * S_, p[1] + (Math.random() - .5) * 150 * S_], z % 2 ? '#ff8a3c' : '#3a3f4d', 240, 60 + Math.random() * 60, 12 + Math.random() * 10, '', z * 5); FX.boom(from[0], from[1], 70 * S_, mid(F, .97)[1]); await pace(220); }
      else { FX.beam(from, p, col, 34, .34); FX.beam(from, p, '#fffaf0', 15, .3); FX.smoke(from[0], from[1], 6, 18, '#fff'); await pace(80); }
    }
    if (!ok()) return;
    if (all) { Snd.play('clang', .8, .9 + q * .05); FX.sparks(...p, 14, ['#8fd6f5', '#ffffff'], 560); FX.shake(5 + per * .3); barrierHit(); if (!q) word(p[0], p[1] - 110 * S_, '막았다!', '#5fb4f5', 84, -.1); }
    else { Snd.play(heavy ? 'hit3' : per > 6 ? 'hit2' : 'hit1', .95); FX.flash(...p, 40 + per * 3, '#ff8a3c', .22); FX.smoke(...p, heavy ? 12 : 5, heavy ? 28 : 18, '#fff'); if (heavy) { FX.debris(...p, 14, floor, ['#d8d2c6', '#9d93a6', '#ffb02e']); FX.focus(...t, 200 * S_, 360); } if (big) word(t[0] + 60 * S_, t[1] + 70 * S_, '콰아앙!', '#ff5a3c', 130, -.1, 0, 900); else if (!q) word(t[0] + 110 * S_, t[1] + 60 * S_, shout, col === '#aab4c0' ? '#ffb02e' : col, heavy ? 104 : 80, -.1); FX.shake(6 + per * .95); FX.stop(big ? 120 : heavy ? 90 : 45); vig.classList.remove('hit'); void vig.offsetWidth; vig.classList.add('hit'); setTimeout(() => vig.classList.remove('hit'), 260); poseAll('hurt', big ? 760 : 460); $$('.pal .fig').forEach((e, z) => move_(e, [{ transform: 'none' }, { transform: `translateX(-${8 + per}%) rotate(-${3 + per * .25}deg)`, offset: .3 }, { transform: 'none' }], { duration: 340 + z * 40, easing: 'ease-out' })); }
    if (n > 1) await pace(110); if (!ok()) return;
  }
  if (melee) move_(F, [{ transform: `translate(${dx}px,${dy}px) scale(1.12)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' });
  if (h.cold) dmg([t[0] + 90 * S_, t[1] - 130 * S_], `냉각 -${h.cold}`, '#8fe0ff', 28); if (h.b) dmg([t[0] - 90 * S_, t[1] - 60], `방어 ${h.b}`, '#8fd0ff', 34); if (h.n) dmg([t[0], t[1] - 60], `-${h.n}`, '#ff5a40', 56 + Math.min(50, h.n * 2));
}
function explode(i) { const F = foeFig(i); if (!F) return; const c = mid(F), fl = mid(F, .96)[1], w = F.clientWidth; Snd.play('boom', 1); Snd.play('kill', .9); fpose(i, 'dead'); FX.focus(...c, w * .4, 700); FX.boom(c[0], c[1], w * .3, fl); FX.shake(Eng.alive(f) ? 18 : 30); if (!Eng.alive(f)) { FX.stop(150); FX.slow(700); FX.punch(1.13, 900, ...c); } word(c[0], c[1] - F.clientHeight * .28, '펑!!', '#ffb02e', 170, -.1, 0, 1100); const last_ = !Eng.alive(f); if (!last_) { FX.clear; } move_(F, [{ transform: 'none' }, { transform: 'translateY(-14%) rotate(-7deg)', offset: .3 }, { transform: 'translateY(2%) rotate(5deg)', offset: .62 }, { transform: 'rotate(3deg)' }], { duration: 900, fill: 'forwards', easing: 'ease-out' }); for (let q = 1; q < 4; q++) setTimeout(() => { if (scr === 'fight') { FX.smoke(c[0] + (Math.random() - .5) * w * .6, c[1], 6, 26, '#fff'); FX.debris(c[0], c[1], 6, fl, ['#c8402f', '#e0a63a', '#3a3f4d']); } }, q * 160); }
// ---------- the other cards: the pose of the friend, a shout, and the show ----------
const SAY = { slam: ['쿠웅!', '#ffb02e', 120], pierce: ['푹!', '#ffd34d', 92], stamp: ['정답!', '#ff5a3c', 120], nick: ['슥!', '#ff8a3c', 80], bang: ['쾅!', '#ff5a3c', 104], burn: ['화악!', '#ff8a3c', 96], cards: ['촤라락!', '#ff5a3c', 92], bolt: ['번쩍!', '#ffe45c', 96], gavel: ['해결!', '#ff5a3c', 130], snow: ['퍽!', '#8fd6f5', 88], skate: ['쌔앵!', '#5fc4ff', 92], spikes: ['쩌저적!', '#5fc4ff', 104], shatter: ['와장창!', '#5fc4ff', 116] };
let lastWord = 0;
for (const [k, [t, col, s]] of Object.entries(SAY)) { const old = IMP[k]; IMP[k] = (x, y, F, S, q, c) => { old(x, y, F, S, q, c); if (!q && performance.now() - lastWord > 90) { lastWord = performance.now(); FX.focus(x, y, F.w * .5, 240); word(x + side_(F), y - F.h * .24, t, col, s, .1); } }; }
const POSES = { G04: ['G', 'stomp', 760], G05: ['G', 'guard', 900, '탁!'], G06: ['G', 'attack', 420], G07: ['G', 'win', 900, '자, 여기!'], G08: ['G', 'guard', 1000, '든든!'], G09: ['G', 'think', 900], G10: ['*', 'win', 1000, '냠냠'], G12: ['G', 'think', 1300], G13: ['G', 'attack', 620], G14: ['G', 'think', 1200, '비밀!'],
  T03: ['T', 'attack', 260], T05: ['T', 'attack', 520], T07: ['T', 'dodge', 760, '찾았다!'], T08: ['T', 'claw', 520], T09: ['T', 'claw', 560], T10: ['T', 'win', 700], T11: ['T', 'attack', 620], T12: ['T', 'win', 1150, '감이 왔어!'], T13: ['T', 'win', 1000, '어흥!'], T14: ['T', 'claw', 800],
  L03: ['L', 'cast', 900, '휘이잉!'], L05: ['L', 'cast', 460], L06: ['L', 'cast', 640], L07: ['L', 'guard', 900, '쩍!'], L08: ['L', 'attack', 700], L09: ['L', 'cast', 1000], L10: ['L', 'attack', 640], L11: ['L', 'idle', 10], L12: ['L', 'win', 1100, '사르르'], L13: ['L', 'cast', 1100], L14: ['L', 'win', 1600],
  G15: ['G', 'attack', 520], G16: ['G', 'guard', 900, '증명 끝!'], G17: ['G', 'think', 900, '어디 있더라'], G18: ['G', 'think', 1200, '끝이 없어!'], G19: ['G', 'win', 1200, '음냐'],
  T15: ['T', 'attack', 520], T16: ['T', 'claw', 520], T17: ['T', 'win', 1100, '일등!'], T18: ['T', 'win', 1000, '한 번 더!'],
  L15: ['L', 'cast', 800, '와르르!'], L16: ['L', 'cast', 800, '반짝'], L17: ['L', 'guard', 1100, '돌려줄게'], L18: ['L', 'cast', 1100], S07: ['*', 'win', 700], S08: ['*', 'win', 1100, '이렇게 가자!'],
  S01: ['*', 'idle', 10, '받아!'], S02: ['*', 'win', 900, '으쌰!'], S04: ['G', 'think', 1000, '모여봐'], S05: ['*', 'win', 1300], S06: ['*', 'win', 800, '충전!'] };
const CUTS = ['G13', 'T13', 'T14', 'L13', 'L14', 'S06', 'L09', 'G18', 'G19', 'T18', 'L17', 'L18', 'S08'];
for (const [k, [o, p, ms, say]] of Object.entries(POSES)) { const X = CFX[k], old = X.go; X.go = c => { if (o === '*') poseAll(p, ms); else pose(o, p, ms); if (CUTS.includes(k)) cut([k], 560); old(c); if (say) { const q = o === '*' ? [c.m[0], c.m[1]] : c[o]; word(Math.max(90 * c.u, q[0] + 40 * c.u), Math.max(96 * c.u, q[1] - 150 * c.u), say, { G: '#ffb02e', T: '#ff8a3c', L: '#5fc4ff', '*': '#ffd34d' }[o], 72, -.1, 120); } }; }
CFX.S02.go = c => { const [x, y] = [c.fr[0] + 10 * c.u, c.m[1] - 100 * c.u], s = 170 * c.u; poseAll('win', 900); O('horn', 900, [[0, x - 40, y + 30, s * .4, -20, 0], [.16, x, y, s, 0, 1, 'o'], [.3, x + 6, y, s * 1.1, 5, 1], [.44, x, y, s, -3, 1], [.58, x + 6, y, s * 1.1, 5, 1], [.78, x, y, s, 0, 1], [1, x, y - 20, s, 0, 0]]); ['G', 'T', 'L'].forEach((o, i) => at_(80 + i * 100, () => hop(o, 12, 340))); snd('cheer', .9); [0, 130, 260].forEach(d => at_(140 + d, () => FX.ring(x - 40 * c.u, y, 120 * c.u, '#ffd34d', 9, .45))); FX.confetti(c.m[0], c.m[1] - 60 * c.u, 40, ['#ffd34d', '#f4604a', '#9a5fd0', '#3f9be8', '#fffaf0']); word(c.m[0] - 60 * c.u, c.m[1] - 150 * c.u, '으쌰!', '#ffd34d', 72, -.1, 120); };
CFX.T03.go = c => { dash('T', 'attack', c.foe, { t1: 70, hold: 70 }); FX.slash(c.foe.x, c.foe.y, c.foe.w * .5, -.6, '#fffaf0', '#ff8a3c', .06, .14); snd('whoosh', .7, 1.6); };
CFX.L05.go = c => { const F = c.foe, L = c.L; toss('L'); O('snowball', 270, [[0, L[0] + 20, L[1] - 30 * c.u, 50 * c.u, 0, 1], [.5, (L[0] + F.x) / 2, Math.min(L[1], F.y) - 90 * c.u, 84 * c.u, 200, 1, 'o'], [.98, F.x, F.y, 96 * c.u, 420, 1, 'i'], [1, F.x, F.y, 96 * c.u, 420, 0]]); snd('whoosh', .6, 1.3); };
CFX.L08.go = c => { const F = c.foe; dash('L', 'attack', F, { t1: 290, hold: 170, gap: .7 }); for (let i = 0; i < 6; i++) at_(60 + i * 36, () => { FX.smoke(c.L[0] + (F.x - c.L[0]) * i / 6, c.fl, 2, 13, '#dff4ff'); FX.debris(c.L[0] + (F.x - c.L[0]) * i / 6, c.fl, 3, c.fl + 10, ['#8fd6f5', '#ffffff']); }); snd('whoosh', .8, 1.5); snd('ice', .5, 1.6, 120); };
CFX.L10.go = c => { const F = c.foe; O('iceblock', 380, [[0, F.x, F.fl - F.h * .45, F.w * .7, 0, 0], [.2, F.x, F.fl - F.h * .5, F.h * 1.12, 0, .8, 'o'], [.9, F.x, F.fl - F.h * .5, F.h * 1.12, 0, .8], [1, F.x, F.fl - F.h * .5, F.h * 1.2, 0, 0]]); snd('ice', .7, .7); at_(110, () => dash('L', 'attack', F, { t1: 240, hold: 160, gap: .7 })); };
// ---------- first and last screen ----------
const still = (n, p) => { const m = META[n], d = m.poses.includes('cast') || n === 'gombi' || n === 'tai' ? 'p' : 'e'; return `<div class="pal s-${n}" style="aspect-ratio:${m.ar}"><div class="fig" style="left:${m.l}%;top:${m.t}%;width:${m.w}%;height:${m.h}%"><img class="on" src="pic/${d}/${n}_${p}.webp" alt=""></div></div>`; };
const three_ = p => still('gombi', p) + still('tai', p) + still('luna', p);
const evImg = e => `<div class="pic"><img src="pic/v/${e.img}.webp" alt=""></div>`;
Eng.EVENTS.forEach(e => { e.img = 'ev_' + e.id; e.dim = 0; });

// ---------- first-time tips, one at a time, at the moment they matter ----------
let tipsSeen = store.get('tips', {}), saying = null;
const TIPS = [
  ['use', 'T', () => f.turn === 1 && !f.played, '카드를 고르고 한 번 더 누르면 써. 위로 끌어도 되고.'],
  ['int', 'G', () => f.turn === 1 && f.played === 1 && Eng.incoming(f) > 0, () => '잠깐, 계산해 보면… 상대 머리 위 칼과 숫자가 이번에 들어올 피해야. 보호막으로 막자!'],
  ['relay', 'L', () => f.hand.some(c => Eng.canPlay(f, c) && Eng.cond(f, c, null).R && Eng.side(c).ops.some(o => o[0] === 'R')), () => `방금 ${NAME[f.last]} 차례였지? 다른 친구가 이어받으면 노란 줄 효과까지 나와.`],
  ['third', 'T', () => f.hand.some(c => Eng.canPlay(f, c) && f.played >= 2 && Eng.side(c).ops.some(o => o[0] === 'T')), '첫째, 둘째… 셋째! 세 번째로 쓰면 더 세지는 카드가 있어.'],
  ['calc', 'G', () => f.calc > 0, '계산은 모아 두면 다음 공격에 한꺼번에 더해져. 턴이 바뀌어도 안 없어져!'],
  ['chill', 'L', () => f.e.some(e => e.hp > 0 && e.ch), '냉각을 걸면 상대의 다음 공격이 한 대마다 그만큼 약해져. 여러 번 때리는 공격에 특히 좋아. 공격을 안 하면 그대로 남고.'],
  ['mark', 'T', () => f.e.some(e => e.hp > 0 && e.mk), '빈틈이 보여! 저 녀석이 움직이기 전까지, 때릴 때마다 그만큼 더 아파. 여러 번 때리는 카드가 좋아.'],
  ['idle', 'T', () => !Eng.incoming(f) && f.e.every(e => e.hp <= 0 || !Eng.intent(f, e).d), '이번엔 공격이 안 와. 막지 말고 몰아칠 때다.'],
  ['brk', 'T', () => f.e.some(e => e.hp > 0 && !e.stun && Eng.intent(f, e).brk), '저건 막기 어려워! 이번 턴에 막대가 다 찰 만큼 때리면 공격을 멈출 수 있어!'],
  ['thorn', 'L', () => f.e.some(e => e.hp > 0 && DF(e).th), '때릴 때마다 전기가 되돌아와. 여러 번보다 한 번에 세게.'],
  ['heal', 'G', () => f.e.some(e => e.hp > 0 && Eng.intent(f, e).heal), '작은 녀석이 계속 고치고 있어. 저 녀석부터 끄자.'],
  ['lead', 'T', () => f.e.some(e => e.hp > 0 && DF(e).lead), '호위 드론은 계속 다시 떠. 모함을 끄면 전부 떨어진다.'],
  ['multi', 'G', () => Eng.alive(f) > 1 && f.turn === 1, '상대가 여럿이면 카드를 고른 다음 때릴 상대를 눌러.'],
  ['junk', 'L', () => f.hand.some(c => Eng.BY[c.id].junk), '먼지나 전선은 로봇이 섞어 넣은 방해 카드야. 이번 전투가 끝나면 없어져.'],
  ['info', 'G', () => f.turn > 1 && f.e.some(e => e.hp > 0 && foeStates(e).length), () => `막대 아래 작은 그림이 뭔지 궁금하면 상대나 우리를 ${touched ? '눌러' : '마우스로 가리켜'} 봐. 설명이 다 나와.`],
  ['end', 'T', () => !f.hand.some(c => Eng.canPlay(f, c)), '할 일은 다 했다. 「턴 끝내기」를 눌러.'],
];
function hideSay() { saying?.remove(); saying = null; }
function tips() {
  if (saying && saying.dataset.p != f.turn + '-' + f.played) { if (+saying.dataset.n >= 1) hideSay(); else saying.dataset.n = 1; } if (saying) return;
  const t = TIPS.find(t => !tipsSeen[t[0]] && t[2]()); if (!t) return; tipsSeen[t[0]] = 1; store.set('tips', tipsSeen);
  const e = document.createElement('div'); e.className = `say o-${t[1]}`; e.dataset.n = 0; e.dataset.p = f.turn + '-' + f.played; e.innerHTML = `<img src="pic/${IMG[t[1]]}_three.webp" alt=""><span><b>${NAME[t[1]]}</b>${typeof t[3] === 'function' ? t[3]() : t[3]}</span>`; e.addEventListener('click', ev => { ev.stopPropagation(); hideSay(); }); $('.bt').append(e); saying = e;
}

// ---------- tooltips ----------
let tipEl = null; const hideTip = () => { tipEl?.remove(); tipEl = null; };
function showTip(el) { hideTip(); const t = document.createElement('div'); t.className = 'tip'; t.textContent = el.dataset.tip; app.append(t); const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(); t.style.left = Math.max(8, Math.min(a.width - t.offsetWidth - 8, r.left + r.width / 2 - t.offsetWidth / 2 - a.left)) + 'px'; const y = r.top - a.top - t.offsetHeight - 8; t.style.top = (y < 6 ? r.bottom - a.top + 8 : y) + 'px'; tipEl = t; }
app.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const t = e.target.closest('[data-tip]'); if (t) showTip(t); else hideTip(); });
app.addEventListener('pointerdown', e => { const t = e.target.closest('[data-tip]'); if (e.pointerType !== 'mouse' && t && sel == null) showTip(t); else hideTip(); });

// ---------- keyboard ----------
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (top_.innerHTML) { if ($('#cls')) closeTop(); } else if (scr === 'fight') { if (sel != null) { sel = null; render(); } else menu(); } return; }
  if (scr !== 'fight' || top_.innerHTML || busy || e.ctrlKey || e.metaKey || e.altKey) return; Snd.resumeAudio();
  if (/^Digit[0-9]$/.test(e.code)) { const n = (+e.code[5] + 9) % 10, c = f.hand[n]; if (c) tap(c.k); }
  else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { const s = e.code === 'ArrowLeft' ? -1 : 1; for (let j = 1; j <= f.e.length; j++) { const i = (tgt + s * j + f.e.length * 3) % f.e.length; if (f.e[i].hp > 0) { tgt = i; break; } } render(); e.preventDefault(); }
  else if ((e.code === 'Enter' || e.code === 'Space') && sel != null) { use(sel, tgt); e.preventDefault(); }
  else if (e.code === 'KeyE' && !e.repeat) endTurn(); else if (e.code === 'KeyZ') doUndo();
});
addEventListener('resize', () => { if (scr === 'fight') layout(); });
addEventListener('contextmenu', e => { if (scr === 'fight') { e.preventDefault(); if (sel != null) { sel = null; render(); } } });

app.addEventListener('pointerdown', () => { if (busy) rush = true; });
FX.init($('#cv'), $('#cam')); 
const pre = a => a.map(n => { const i = new Image(); i.src = `pic/${n}.webp`; i.decode?.().catch(() => {}); return i; }); window.__pre = pre(['bg_yard', 'bg_core', ...'atk1 atk2 atk3 mark lock xp twice bagz calc cold deck disc drain gear heart junk lead mapi mend out pile shield stun thorn up call'.split(' ').map(n => 'ui/' + n), ...['gombi', 'tai', 'luna'].flatMap(n => [n + '_three', ...META[n].poses.map(p => `p/${n}_${p}`)])]); addEventListener('load', () => setTimeout(() => window.__pre.push(...pre([...Object.keys(Eng.BY).map(n => 'cards/' + n), ...['S3G', 'S3T', 'S3L', 'L02_b', 'G11_b', ...CUTS.map(n => n + '_b')].map(n => 'cards/' + n), ...Eng.RELICS.map(r => 'r_' + r.id), 'bg_store', 'bg_den'])), 300)); const preFoes = L => { window.__foe = pre(L.flatMap(d => { const n = Eng.DEFS[d].key; return META[n].poses.map(p => `e/${n}_${p}`); })); };
const boot = d => { Snd.preloadAudio(); applyOpt(); if (d && d.run) resume(d); else title(); };
window.claude?.hot?.snapshot?.(() => ({ run: run && !run.done ? run : null, f: scr === 'fight' ? f : null, scr }));
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data);
window.__t = { get f() { return f; }, get run() { return run; }, get scr() { return scr; }, get busy() { return busy; }, set f(v) { f = v; }, render, Eng };
}
