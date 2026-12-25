import { T } from './tuning.js?v=acb04122';
import { Input, poll } from './input.js?v=acb04122';
import { initTouch, showTouch, touchShown, placeBar, touchState, TOUCH_SPACE } from './touch.js?v=acb04122';
import { initAudio, sfx, setMuted, isMuted, playMusic } from './audio.js?v=acb04122';
import { initSprites } from './sprites.js?v=acb04122';
import { newGame, update, retryFromCheckpoint, setAssist } from './game.js?v=acb04122';
import { renderGame, renderTitle, renderCard, renderIntro, renderEnding } from './render.js?v=acb04122';
import { STAGES, buildLevel } from './levels.js?v=acb04122';

// All visible text is data (plan T3), Korean and English (D6).
const STR = {
  ko: {
    title1: '별별모험가', title2: '어드벤처', sub: '세 친구의 별조각 대모험',
    worlds: ['월드 1 · 연구소 주변', '월드 2 · 눈 덮인 산', '월드 3 · 별 공장'],
    start: '← → 스테이지 선택   Z 또는 Enter 시작', startPad: '십자키로 선택   A 버튼 시작',
    locked: '잠김', done: '클리어', fresh: '도전!',
    names: ['곰비', '타이', '루나'], abil: ['쿵! 내려찍기 · 밀기', '돌진', '2단 점프 · 활공'],
    glyph: { key: { M: '← →', J: 'Z', A: 'X', S: 'C', T: '숫자 2', R: 'R' }, pad: { M: '십자키', J: 'A', A: 'X', S: 'RB', T: 'LB', R: 'Back' }, touch: { M: '◀ ▶', J: 'A', A: '친구 버튼', S: '친구 버튼으로', T: '친구 버튼으로', R: 'II 메뉴' } },
    startTouch: '◀ ▶ 스테이지 선택   A 버튼 시작', nextTouch: 'A 버튼: 다음으로', skipTouch: 'A: 넘기기', toTitleTouch: 'A 버튼: 처음 화면으로', pauseHelpTouch: '◀ ▶ 선택   A 결정   II 닫기',
    clear: '스테이지 클리어!', stars: '별조각', dol: '돌도리', time: '시간', retries: '다시 도전',
    next: 'Z 또는 Enter: 다음으로', nextPad: 'A 버튼: 다음으로',
    paused: '일시 정지', pauseMenu: ['계속하기', '체크포인트부터', '스테이지 처음부터', '스테이지 선택으로'],
    assistOn: '도움 모드: 켜짐 (하트 5개)', assistOff: '도움 모드: 꺼짐', pauseHelp: '↑ ↓ 선택   Z 결정   P 닫기', pauseHelpPad: '십자키 선택   A 결정',
    clickFirst: '키가 듣지 않으면 게임 화면을 한 번 클릭하세요',
    found: '돌도리 발견!', cp: '체크포인트!', platOn: '발판이 움직이기 시작했다!', doorOpen: '문이 열렸다!',
    boss1: '타이 차례!\n벽에 부딪혀 어질어질할 때 돌진으로 들이받자.',
    boss2: '루나 차례!\n발판에서 2단 점프로 올라가 머리 위를 밟자.',
    boss3: '곰비 차례!\n가까이 다가올 때 바로 옆에서 쿵!',
    b2p1: '곰비 차례!\n대왕 로봇이 고드름 밑에 왔을 때 쿵!',
    b2p2: '타이 차례!\n눈덩이를 피하고, 지쳐서 김이 날 때 돌진!',
    b2p3: '루나 차례! 충격파는 점프로 피하고,\n눈에 박혔을 때 2단 점프로 머리 위를 밟자.',
    b3p1: '타이 차례! 바닥의 빛은 점프로 피하고,\n양쪽 기둥을 돌진으로 부수자.',
    b3p2: '곰비 차례!\n올라온 빨간 버튼 두 개를 쿵!',
    b3p3: '루나 차례!\n바람을 타고 올라가 눈알을 밟자.',
    fanOn: '바람이 켜졌다!',
    intro1: '골디가 공을 쫓다가 별삐의 별 기계를 건드려 버렸다!', intro2: '흩어진 별조각을 찾으러, 세 친구 출발!',
    skip: 'Z: 넘기기', skipPad: 'A: 넘기기',
    end1: '별조각을 모두 되찾았다!', end2: '별 기계가 다시 반짝입니다. 플레이해 주셔서 고맙습니다!',
    credit1: '기획 · 제작  별별모험가 채널', credit2: '글꼴  Galmuri (SIL Open Font License)',
    toTitle: 'Z 또는 Enter: 처음 화면으로', toTitlePad: 'A 버튼: 처음 화면으로',
    help: '이동 ← →   점프 Z   능력 X   교대 C (1·2·3)   체크포인트부터 R   일시정지 P   소리 M   English L',
    helpPad: '이동 십자키   점프 A   능력 X   교대 RB (이전 LB)   체크포인트부터 Back   일시정지 Start   (키보드: 소리 M, English L)',
    full: '전체 화면',
  },
  en: {
    title1: 'Byeolbyeol', title2: 'ADVENTURE', sub: 'Three friends and the lost star pieces',
    worlds: ['World 1 · Around the Lab', 'World 2 · The Snow Mountain', 'World 3 · The Star Factory'],
    start: '← → choose a stage   Z or Enter to start', startPad: 'D-pad to choose   A to start',
    locked: 'Locked', done: 'Clear', fresh: 'Go!',
    names: ['Gombi', 'Tai', 'Luna'], abil: ['Ground pound · push', 'Dash', 'Double jump · glide'],
    glyph: { key: { M: '← →', J: 'Z', A: 'X', S: 'C', T: 'key 2', R: 'R' }, pad: { M: 'D-pad', J: 'A', A: 'X', S: 'RB', T: 'LB', R: 'Back' }, touch: { M: '◀ ▶', J: 'A', A: 'the friend button', S: 'a friend button', T: 'the friend button', R: 'The II menu' } },
    startTouch: '◀ ▶ choose a stage   A to start', nextTouch: 'A: continue', skipTouch: 'A: skip', toTitleTouch: 'A: back to the title', pauseHelpTouch: '◀ ▶ choose   A select   II close',
    clear: 'Stage clear!', stars: 'Star pieces', dol: 'Doldori', time: 'Time', retries: 'Retries',
    next: 'Z or Enter: continue', nextPad: 'A: continue',
    paused: 'Paused', pauseMenu: ['Resume', 'From the checkpoint', 'Restart the stage', 'Stage select'],
    assistOn: 'Assist mode: on (5 hearts)', assistOff: 'Assist mode: off', pauseHelp: '↑ ↓ choose   Z select   P close', pauseHelpPad: 'D-pad choose   A select',
    clickFirst: 'If keys do not respond, click the game once',
    found: 'You found Doldori!', cp: 'Checkpoint!', platOn: 'The platform started to move!', doorOpen: 'The door is open!',
    boss1: 'Tai\'s turn!\nWhen it hits the wall and gets dizzy, dash into it.',
    boss2: 'Luna\'s turn!\nDouble jump from a platform and land on its head.',
    boss3: 'Gombi\'s turn!\nWhen it comes close, pound right next to it!',
    b2p1: 'Gombi\'s turn!\nPound when the robot is under an icicle!',
    b2p2: 'Tai\'s turn!\nDodge the snowballs. Dash when it is out of breath!',
    b2p3: 'Luna\'s turn! Jump over the shock waves.\nWhen it is stuck, double jump onto its head.',
    b3p1: 'Tai\'s turn! Jump over the beam on the floor,\nand break both pylons with a dash.',
    b3p2: 'Gombi\'s turn!\nPound the two red buttons that came up!',
    b3p3: 'Luna\'s turn!\nRide the wind up and land on the eye.',
    fanOn: 'The wind is on!',
    intro1: 'Goldie chased a ball right into Byeolppi\'s star machine!', intro2: 'The star pieces flew away. Three friends set off!',
    skip: 'Z: skip', skipPad: 'A: skip',
    end1: 'All the star pieces are back!', end2: 'The star machine shines again. Thank you for playing!',
    credit1: 'Made by the Star Adventurers channel', credit2: 'Font: Galmuri (SIL Open Font License)',
    toTitle: 'Z or Enter: back to the title', toTitlePad: 'A: back to the title',
    help: 'Move ← →   Jump Z   Ability X   Swap C (1·2·3)   Checkpoint R   Pause P   Sound M   한국어 L',
    helpPad: 'Move D-pad   Jump A   Ability X   Swap RB (back LB)   Checkpoint Back   Pause Start   (keyboard: Sound M, 한국어 L)',
    full: 'Fullscreen',
  },
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const helpEl = document.getElementById('help-text');
const fullBtn = document.getElementById('full');
const buf = document.createElement('canvas');
buf.width = T.W; buf.height = T.H;
const b = buf.getContext('2d');

const SAVE_KEY = 'bbadv.save.v1';
let save = { v: 1, unlocked: 0, best: STAGES.map(() => null), seenIntro: false, lang: 'ko', muted: false, assist: false };
let S = 3, lang = 'ko', g = null, manual = false;
let scene = 'title', sceneT = 0, sel = 0, pauseSel = 0, stage = 0;

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d && d.v === 1) {
      save.unlocked = Math.max(0, Math.min(STAGES.length - 1, d.unlocked | 0));
      if (Array.isArray(d.best)) save.best = STAGES.map((_, i) => d.best[i] || null);
      save.seenIntro = !!d.seenIntro; save.lang = d.lang === 'en' ? 'en' : 'ko'; save.muted = !!d.muted; save.assist = !!d.assist;
    }
  } catch (e) { /* storage unavailable: play without saving */ }
  // a save from the 4-stage version: every stage after the last cleared one is open
  let top = -1;
  save.best.forEach((bst, i) => { if (bst) top = i; });
  save.unlocked = Math.min(STAGES.length - 1, Math.max(save.unlocked, top + 1));
}
function storeSave() {
  save.lang = lang; save.muted = isMuted();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* storage unavailable */ }
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const touch = touchShown();
  const vw = window.innerWidth, vh = window.innerHeight;
  const bar = touch ? 0 : document.getElementById('help').offsetHeight + 8;
  const fit = Math.min(vw / T.W, Math.max(100, vh - bar) / T.H); // CSS pixels per game pixel that fills the screen
  let css = fit, dx = 0, dy = 0;
  if (!touch) {
    S = Math.max(1, Math.floor(fit * dpr)); css = S / dpr; // whole-number scale: crisp pixels on a monitor
  } else {
    const whole = Math.floor(fit * dpr) / dpr;
    if (whole / fit >= 0.86) css = whole;
    if (vw > vh && 4 + T.H * css <= vh - 150) {
      dy = -Math.max(0, (vh - T.H * css) / 2 - 4); // tablet: the picture sits at the top, the thumbs are below it
    } else if (vw > vh) {
      // Held sideways: keep the picture clear of the right thumb (the way ahead is on the right).
      // The picture may shrink by up to 15 % for that, and it moves towards the left.
      const need = TOUCH_SPACE.right + TOUCH_SPACE.left;
      const room = (vw - need) / T.W;
      if (room < css) css = Math.max(room, css * 0.85);
      const free = vw - T.W * css;
      const leftM = Math.max(0, Math.min(TOUCH_SPACE.left, free - TOUCH_SPACE.right, free));
      dx = leftM - free / 2;
      dy = -Math.max(0, (vh - T.H * css) / 2 - 4); // sit at the top: the thumbs are at the bottom
    }
    S = Math.max(1, Math.ceil(css * dpr - 0.001));
  }
  canvas.width = T.W * S; canvas.height = T.H * S;
  canvas.style.width = (T.W * css) + 'px';
  canvas.style.height = (T.H * css) + 'px';
  canvas.style.transform = dx || dy ? 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px)' : '';
  if (touch) placeBar(canvas.getBoundingClientRect(), vh > vw);
}

function setLang(l) {
  lang = l;
  document.documentElement.lang = l;
  helpEl.textContent = Input.device === 'pad' ? STR[l].helpPad : STR[l].help;
  canvas.setAttribute('aria-label', l === 'ko' ? '별별모험가 게임 화면' : 'Byeolbyeol Adventure game screen');
  fullBtn.textContent = STR[l].full;
}

function ui() {
  const base = STR[lang], dev = Input.device;
  const gl = base.glyph[dev] || base.glyph.key;
  let t = base;
  if (dev === 'pad') t = { ...base, pauseHelp: base.pauseHelpPad };
  else if (dev === 'touch') t = { ...base, start: base.startTouch, next: base.nextTouch, skip: base.skipTouch, toTitle: base.toTitleTouch, pauseHelp: base.pauseHelpTouch, clickFirst: '' };
  return {
    t, device: dev, pauseSel,
    pauseItems: [...base.pauseMenu, save.assist ? base.assistOn : base.assistOff],
    hint: (i) => ((g && ((dev === 'touch' && g.L.stage.hintsTouch && g.L.stage.hintsTouch[lang][i]) || g.L.stage.hints[lang][i])) || '').replace(/\{(\w)\}/g, (_, k) => gl[k] || k).replace(/^[a-z]/, (c) => c.toUpperCase()),
    stageName: (i) => STAGES[i].name[lang],
  };
}

function drawTexts(texts) {
  for (const t of texts) {
    const px = Math.max(11, Math.round(t.size * S / 11) * 11);
    const o = Math.max(1, Math.round(px / 11));
    ctx.font = px + 'px Galmuri11, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
    ctx.textAlign = t.align; ctx.textBaseline = 'top';
    const x = Math.round(t.x * S), y = Math.round(t.y * S);
    if (!t.plain) {
      ctx.fillStyle = '#141828';
      for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, -o], [-o, o], [o, o]]) ctx.fillText(t.s, x + dx, y + dy);
    }
    ctx.fillStyle = t.col;
    ctx.fillText(t.s, x, y);
  }
}

function draw() {
  let texts;
  const u = ui();
  if (scene === 'title') texts = renderTitle(b, sceneT, u, save, sel);
  else if (scene === 'intro') texts = renderIntro(b, sceneT, u);
  else if (scene === 'card') texts = renderCard(b, stage, sceneT, u);
  else if (scene === 'ending') texts = renderEnding(b, sceneT, u, save);
  else texts = renderGame(b, g, u);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(buf, 0, 0, T.W * S, T.H * S);
  drawTexts(texts);
  touchState(g ? g.p.ci : 0, scene === 'play' && !!g && !g.paused && g.state === 'play', lang, isMuted());
  if (sceneT < 14) { ctx.fillStyle = 'rgba(16,19,31,' + (1 - sceneT / 14).toFixed(2) + ')'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
}

function go(name) { scene = name; sceneT = 0; }

function startStage(i, withCard = true) {
  stage = i;
  g = newGame(i, save.assist);
  pauseSel = 0;
  if (withCard) { go('card'); playMusic(null); } else { go('play'); playMusic(STAGES[i].music); }
}

function finishStage() {
  const prev = save.best[stage];
  const rec = { stars: g.stars, total: g.starTotal, dol: g.dol, time: g.time };
  if (!prev || rec.stars > prev.stars || (rec.stars === prev.stars && rec.time < prev.time)) save.best[stage] = { ...rec, dol: rec.dol || (prev && prev.dol) || false };
  else if (rec.dol) prev.dol = true;
  if (stage + 1 < STAGES.length) save.unlocked = Math.max(save.unlocked, stage + 1);
  storeSave();
  if (stage + 1 < STAGES.length) startStage(stage + 1);
  else { go('ending'); playMusic('title'); }
}

let lastDevice = 'key';
function tick(inp) {
  const P = inp.pressed;
  if (Input.device !== lastDevice) { lastDevice = Input.device; showTouch(Input.device === 'touch'); setLang(lang); resize(); }
  if (P.mute) { setMuted(!isMuted()); storeSave(); }
  if (P.lang) { setLang(lang === 'ko' ? 'en' : 'ko'); storeSave(); }
  sceneT++;
  const ok = P.start || P.jump;
  switch (scene) {
    case 'title':
      playMusic('title');
      if (P.left && sel > 0) { sel--; sfx('menu'); }
      if (P.right && sel < STAGES.length - 1) { sel++; sfx('menu'); }
      if (ok) {
        initAudio();
        if (sel > save.unlocked) { sfx('hurt'); break; }
        sfx('start');
        if (sel === 0 && !save.seenIntro) go('intro'); else startStage(sel);
      }
      break;
    case 'intro':
      if ((ok && sceneT > 40) || sceneT > 480) { save.seenIntro = true; storeSave(); startStage(0); }
      break;
    case 'card':
      if (sceneT > 110 || (ok && sceneT > 20)) { go('play'); playMusic(STAGES[stage].music); }
      break;
    case 'ending':
      if (ok && sceneT > 90) { sel = 0; go('title'); }
      break;
    default: // play
      if (g.state === 'clear') {
        playMusic(null);
        update(g, inp);
        if (g.clearT > 70 && ok) finishStage();
        break;
      }
      if (g.paused) {
        const tch = Input.device === 'touch'; // the touch pad has no up and down: left and right move the cursor
        if ((P.up || (tch && P.left)) && pauseSel > 0) { pauseSel--; sfx('menu'); }
        if ((P.down || (tch && P.right)) && pauseSel < 4) { pauseSel++; sfx('menu'); }
        if (P.pause) g.paused = false;
        else if (P.jump || (P.start && Input.device !== 'pad')) {
          if (pauseSel === 4) { save.assist = !save.assist; setAssist(g, save.assist); storeSave(); sfx('cp'); break; }
          g.paused = false;
          if (pauseSel === 1) retryFromCheckpoint(g);
          else if (pauseSel === 2) startStage(stage, false);
          else if (pauseSel === 3) { sel = stage; go('title'); }
        }
        break;
      }
      if (P.pause) { g.paused = true; pauseSel = 0; sfx('menu'); break; }
      if (P.retry) { retryFromCheckpoint(g); break; }
      update(g, inp);
      break;
  }
}

let acc = 0, last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = now - last; last = now;
  if (dt > 100) dt = 100;
  acc += dt;
  let n = 0;
  while (acc >= T.STEP_MS && n < 5) {
    acc -= T.STEP_MS; n++;
    if (!manual) tick(poll());
  }
  draw();
}

function start(saved) {
  initSprites();
  STAGES.forEach((st, i) => {
    const L = buildLevel(i);
    st.starTotal = L.ents.filter((e) => e.type === 'star').length;
    st.dolTotal = L.ents.filter((e) => e.type === 'dol').length;
  });
  loadSave();
  setLang(saved && saved.lang ? (saved.lang === 'en' ? 'en' : 'ko') : save.lang);
  setMuted(saved && typeof saved.muted === 'boolean' ? saved.muted : save.muted);
  sel = Math.min(save.unlocked, STAGES.length - 1);
  g = newGame(0, save.assist);
  if (saved && saved.scene === 'play' && saved.stage >= 0 && saved.stage < STAGES.length && saved.cp) {
    startStage(saved.stage, false);
    g.cp = { x: saved.cp.x, y: saved.cp.y }; g.safe = { x: saved.cp.x, y: saved.cp.y };
    g.p.x = saved.cp.x; g.p.y = saved.cp.y;
    if (saved.ci >= 0 && saved.ci < 3) g.p.ci = saved.ci;
    g.cam.x = Math.max(0, Math.min(g.L.w * T.TILE - T.W, g.p.x - T.W / 2));
  }
  const toggleFull = () => {
    try {
      const el = document.getElementById('wrap');
      const cur = document.fullscreenElement || document.webkitFullscreenElement;
      const r = cur ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
      if (r && r.then) r.then(() => { try { if (!cur && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* not supported */ } }).catch(() => {});
    } catch (e) { /* refused by the frame */ }
  };
  initTouch({ onFull: toggleFull });
  // a phone or tablet without a mouse starts with the on-screen buttons; a key or gamepad press hides them
  let coarse = false;
  try { coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches; } catch (e) { /* old browser */ }
  if (coarse) { Input.device = 'touch'; lastDevice = 'touch'; showTouch(true); setLang(lang); }
  canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && Input.device !== 'touch') Input.device = 'touch'; });
  resize();
  addEventListener('resize', resize);
  addEventListener('orientationchange', () => setTimeout(resize, 250));
  Input.onFirstGesture = initAudio;
  addEventListener('blur', () => { if (scene === 'play' && g && g.state === 'play' && !manual) { g.paused = true; pauseSel = 0; } });
  fullBtn.addEventListener('click', () => { toggleFull(); fullBtn.blur(); });
  try { if (document.fonts && document.fonts.load) document.fonts.load('11px Galmuri11').catch(() => {}); } catch (e) { /* no font API */ }
  last = performance.now();
  requestAnimationFrame(frame);
}

// test hooks (replay bot, unit tests)
window.__game = {
  T, Input, STAGES,
  get g() { return g; },
  get scene() { return scene; },
  get save() { return save; },
  setManual(m) { manual = m; },
  tick, draw,
  startStage(i) { startStage(i, false); return g; },
  go,
};

// keep light state across a republish of the page
const hot = window.claude && window.claude.hot;
try {
  if (hot && hot.snapshot) hot.snapshot(() => ({ lang, muted: isMuted(), scene: scene === 'play' ? 'play' : 'title', stage, cp: g ? g.cp : null, ci: g ? g.p.ci : 0 }));
} catch (e) { /* no hot state */ }
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
