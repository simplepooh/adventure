import { newGame, update, choose, reroll } from './sim.js?v=0627bf66';
import { FRIENDS } from './data.js?v=0627bf66';
import { initArt } from './art.js?v=0627bf66';
import { render } from './render.js?v=0627bf66';
import { Input, initInput, poll, pad, clear, pressBaton } from './input.js?v=0627bf66';
import * as A from './audio.js?v=0627bf66';
import * as UI from './ui.js?v=0627bf66';
import * as K from './rank.js?v=0627bf66';

const cv = document.getElementById('game'), b = cv.getContext('2d'), stage = document.getElementById('stage'), knob = document.getElementById('stick');
const KEY = 'bb5min.save.v1', SONG = ['yard', 'snow', 'factory', 'glass', 'night', 'star', 'beach', 'park', 'space'], LAST = SONG.length - 1; // older saves have 3 maps: the lists are filled up on loading
const save = { v: 1, clear: Array(9).fill(0), medal: Array(9).fill(0), dol: Array(9).fill(0), endless: 0, lang: (navigator.language || 'ko').startsWith('ko') ? 'ko' : 'en', muted: false, music: 3, sfx: 3, easy: true, start: 'gombi', played: 0, baton: 0 };
let W = 360, H = 216, g = null, demo = null, scene = 'title', paused = false, manual = false, opt = { map: 0, endless: false, start: 'gombi', easy: true }, lockT = 0, seed = 1, res = null, tut = null;
try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.v === 1) for (const k in save) if (typeof d[k] === typeof save[k] && Array.isArray(d[k]) === Array.isArray(save[k])) save[k] = Array.isArray(save[k]) ? save[k].map((z, i) => d[k][i] | 0) : d[k]; } catch (e) { /* no storage */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* no storage */ } };

function resize() {
  const w = innerWidth, h = innerHeight, S = Math.min(w, h) > 620 ? 236 : 216; // short side of the view in game pixels
  if (w < h) { W = S; H = Math.min(500, Math.round(S * h / w)); } else { H = S; W = Math.min(500, Math.round(S * w / h)); }
  cv.width = W; cv.height = H; const k = Math.max(w / W, h / H); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; cv.style.left = (w - W * k) / 2 + 'px'; cv.style.top = (h - H * k) / 2 + 'px';
  for (const q of [g, demo]) if (q) { q.hw = W / 2; q.hh = H / 2; }
  if (manual) draw();
}
function newDemo() { demo = newGame({ map: [0, 1, 2, 3, 5, 6, 7, 8][Math.floor(Math.random() * 8)], start: 'tai', seed: (Math.random() * 1e9) | 0, hw: W / 2, hh: H / 2 }); for (const id of FRIENDS) if (id !== 'tai') { demo.team.push(id); demo.f[id] = { ...demo.f.tai, x: 0, y: 0 }; } for (const id of FRIENDS) demo.f[id].lv = 3; demo.sec = 60; demo.frame = 3600; demo.cageN = 9; demo.eliteN = 9; demo.demo = true; demo.dolFound = true; demo.dol = { st: 'ride', t: 0, cd: 200, act: 0 }; }
function begin() {
  seed = (Math.random() * 4294967295) >>> 0; g = newGame({ ...opt, seed, hw: W / 2, hh: H / 2 }); scene = 'play'; paused = false; tut = save.played < 2 ? { baton: !!save.baton } : null; clear();
  UI.hudInit(g); UI.show(''); A.setHeat(0); A.playMusic(SONG[g.map]); save.start = opt.start; save.easy = opt.easy; save.played++; store();
}
function home() { scene = 'title'; g = null; paused = false; res = null; newDemo(); UI.title(save); UI.show('title'); A.setHeat(0); A.playMusic('title'); }
function setup() { scene = 'setup'; const open = (i) => i === 0 || save.clear[i - 1]; if (!open(opt.map)) opt.map = 0; const sc = document.querySelector('#setup .scroll'), y = scene === 'setup' && sc ? sc.scrollTop : 0; UI.setup(opt, save); UI.show('setup'); document.querySelector('#setup .scroll').scrollTop = y; }
function finish() {
  const win = g.state === 'win', t = UI.tx(), un = []; if (g.dolFound && !g.endless) save.dol[g.map] = 1; res = { medal: 0, best: false, top: save.endless, unlock: un, tip: g.off % t.loseTip.length };
  if (g.endless) { if (g.sec > save.endless) { save.endless = Math.floor(g.sec); res.best = true; } res.top = save.endless; }
  else if (win) { res.medal = 1 | (g.team.length === 5 ? 2 : 0) | (g.hits <= 3 ? 4 : 0); if (!save.clear[g.map]) { if (g.map === 0) un.push(t.maps[1], t.names.pani, t.endless); if (g.map === 1) un.push(t.maps[2], t.names.goldie); if (g.map > 1 && g.map < LAST) un.push(t.maps[g.map + 1]); } save.clear[g.map] = 1; save.medal[g.map] |= res.medal; }
  res.rank = K.add(g, t.nameDef); store(); scene = 'result'; UI.result(g, res); UI.show('result'); A.setHeat(0); A.playMusic('title');
}
function setPause(on) { if (scene !== 'play' || g.state !== 'play') return; paused = on; clear(); if (on) { UI.pause({ music: A.getVol('music'), sfx: A.getVol('sfx') }, A.isMuted()); UI.show('pause'); } else if (g.choices) { UI.level(g); UI.show('level'); } else UI.show(''); }
UI.onAction((name, v) => {
  A.initAudio(); if (name === 'moved') { A.sfx('menu'); return; }
  if (name === 'baton') { pressBaton(); return; }
  if (name === 'choose' || name === 'reroll') { if (lockT > performance.now() || !g || !g.choices) return; if (name === 'reroll') { if (reroll(g)) { A.sfx('swap'); UI.level(g); UI.show('level'); lock(); } return; } choose(g, v); A.sfx('pick'); if (g.choices) { UI.level(g); UI.show('level'); lock(); } else { clear(); UI.show(''); } return; }
  A.sfx('menu');
  switch (name) {
    case 'play': opt = { map: Math.max(0, SONG.map((z, i) => i).filter((i) => i === 0 || save.clear[i - 1]).pop()), endless: false, start: save.start, easy: save.easy }; setup(); break;
    case 'endless': opt = { map: 0, endless: true, start: save.start, easy: save.easy }; setup(); break;
    case 'map': opt.map = v; setup(); focusSel('.map.sel'); break; case 'start': opt.start = v; setup(); focusSel('.friend.sel'); break; case 'easy': opt.easy = v; setup(); focusSel('.chip.sel'); break;
    case 'go': case 'retry': A.sfx('start'); begin(); break;
    case 'next': opt.map = Math.min(LAST, g.map + 1); opt.endless = false; A.sfx('start'); begin(); break;
    case 'quit': if (g && g.endless && g.sec > 30) { paused = false; g.state = 'lose'; g.loseT = 200; finish(); } else home(); break; // a long run is not lost
    case 'home': home(); break;
    case 'rank': board(String(opt.map), 'title'); break;
    case 'rankres': board(res.rank.k, 'result'); break;
    case 'board': board(v, rankFrom); focusSel('.tab.sel', '#rank '); break;
    case 'rankback': if (rankFrom === 'result') { scene = 'result'; UI.result(g, res); UI.show('result'); } else home(); break;
    case 'pause': setPause(true); break; case 'resume': setPause(false); break;
    case 'vol': A.setVol(v[0], A.getVol(v[0]) + v[1]); save[v[0]] = A.getVol(v[0]); store(); UI.pause({ music: A.getVol('music'), sfx: A.getVol('sfx') }, A.isMuted()); UI.show('pause'); A.sfx('star'); break;
    case 'mute': mute(); break;
    case 'lang': save.lang = save.lang === 'ko' ? 'en' : 'ko'; store(); UI.setText(save.lang); home(); break;
    case 'copy': copy(); break; default: break;
  }
});
let rankFrom = 'title';
function board(k, from) { rankFrom = from; scene = 'rank'; UI.rank(k, res && res.rank && from === 'result' ? res.rank.rec : null); UI.show('rank'); }
const focusSel = (q, at = '#setup ') => { const e = document.querySelector(at + q); if (e) e.focus({ preventScroll: true }); };
const lock = () => { lockT = performance.now() + 380; };
function mute() { A.setMuted(!A.isMuted()); save.muted = A.isMuted(); store(); if (scene === 'title') { UI.title(save); UI.show('title'); } if (paused) { UI.pause({ music: A.getVol('music'), sfx: A.getVol('sfx') }, A.isMuted()); UI.show('pause'); } }
function copy() {
  const t = UI.tx(), s = t.share(t.maps[g.map] + (g.endless ? ' ' + t.endName : ''), UI.mmss(g.sec), g.off, g.lv, g.state === 'win') + '\n' + location.href.split(/[?#]/)[0], done = () => { const e = document.querySelector('#result .copy'); if (e) e.textContent = t.copied; };
  const old = () => { const a = document.createElement('textarea'); a.value = s; document.body.append(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) { /* refused */ } a.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(done, old); else old();
}
initInput(stage, { menuKey(e) {
  const c = e.code; if (c === 'KeyM') { mute(); return true; }
  if (scene === 'play' && !paused && !(g && g.choices)) { if (c === 'KeyP' || c === 'Escape') { setPause(true); return true; } return false; }
  if (c === 'Escape' || c === 'KeyP') { if (paused) setPause(false); else if (scene === 'rank') UI.act('rankback'); else if (scene === 'setup' || scene === 'result') home(); return true; }
  const d = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[c]; if (d) { UI.navigate(...d); return true; }
  if (g && g.choices && /^Digit[123]$/.test(c)) { const q = document.querySelectorAll('#level .card')[+c[5] - 1]; if (q) q.click(); return true; }
  if (c === 'KeyR' && g && g.choices) { const q = document.querySelector('#level .mid'); if (q && !q.disabled) q.click(); return true; }
  if (['Enter', 'Space', 'KeyZ'].includes(c)) { if (!e.repeat) UI.press(); return true; } return false;
} });
Input.gesture = A.initAudio;

function step(inp) {
  if (scene === 'title' || scene === 'setup' || (scene === 'rank' && !g)) { demo.p.inv = 9; const a = demo.frame / 210; if (demo.choices) choose(demo, 0); update(demo, { mx: Math.cos(a), my: Math.sin(a * 1.7) * 0.8, baton: demo.frame % 420 === 0 }); demo.ev.length = 0; if (demo.sec > 230) newDemo(); return; }
  if (!g) return;
  if (scene === 'result' || scene === 'rank') { update(g, {}); return; }
  if (paused || g.choices) return;
  if (inp.baton && g.team.length > 1 && !save.baton) { save.baton = 1; if (tut) tut.baton = true; }
  update(g, inp);
  for (const e of g.ev) A.sfx(e.name); g.ev.length = 0;
  A.setHeat(g.sec > 180 || g.endless && g.sec > 120 ? 1 : 0); if (g.boss && !g.boss.dead) A.playMusic('boss'); else if (g.state === 'play') A.playMusic(SONG[g.map]); else if (g.winT === 2 || g.loseT === 2) A.playMusic(null);
  if (g.choices) { clear(); UI.level(g); UI.show('level'); lock(); }
  if (g.winT > 130 || g.loseT > 80) finish();
}
function draw() {
  const q = scene === 'title' || scene === 'setup' || (scene === 'rank' && !g) ? demo : g; if (!q) return; render(b, q, W, H); if (scene === 'play') UI.hud(g, Input.device, tut);
  const s = Input.stick; if (s && s.on && scene === 'play' && !paused) { knob.hidden = false; knob.style.transform = `translate(${s.x}px,${s.y}px)`; knob.firstElementChild.style.transform = `translate(${s.dx}px,${s.dy}px)`; } else if (!knob.hidden) knob.hidden = true;
}
let last = 0, acc = 0;
function frame(now) {
  requestAnimationFrame(frame); let dt = now - last; last = now; if (dt > 120) dt = 120; if (manual) return; acc += dt; let n = 0; const P = pad();
  if (P) menuPad(P); let used = false;
  while (acc >= 1000 / 60 && n < 6) { acc -= 1000 / 60; n++; const i = poll(used ? null : P); if (used && P) { i.mx = i.mx || (Math.hypot(P.mx, P.my) > 0.25 ? P.mx : 0); i.my = i.my || (Math.hypot(P.mx, P.my) > 0.25 ? P.my : 0); } used = true; step(i); }
  draw();
}
function menuPad(P) { const menu = scene !== 'play' || paused || (g && g.choices); if (!menu) { if (P.e.pause) setPause(true); return; } if (P.e.left) UI.navigate(-1, 0); if (P.e.right) UI.navigate(1, 0); if (P.e.up) UI.navigate(0, -1); if (P.e.down) UI.navigate(0, 1); if (P.e.ok) { A.initAudio(); UI.press(); } if (P.e.pause && paused) setPause(false); if (P.e.back) { if (paused) setPause(false); else if (scene === 'rank') UI.act('rankback'); else if (scene === 'setup') home(); } P.e.ok = false; }

K.loadRank(); initArt(); A.setMuted(save.muted); A.setVol('music', save.music); A.setVol('sfx', save.sfx); UI.setText(save.lang);
try { if (matchMedia('(hover: none) and (pointer: coarse)').matches) Input.device = 'touch'; } catch (e) { /* old browser */ }
resize(); home(); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
document.addEventListener('visibilitychange', () => { A.suspend(document.hidden); if (document.hidden && scene === 'play') setPause(true); });
addEventListener('blur', () => { if (scene === 'play' && !manual && !g.choices) setPause(true); });
requestAnimationFrame((t) => { last = t; frame(t); });
// test hooks
window.__g5 = { get g() { return g; }, get scene() { return scene; }, get paused() { return paused; }, save, get opt() { return opt; }, setManual(v) { manual = v; }, step, draw, begin(o) { opt = { ...opt, ...o }; begin(); }, get view() { return [W, H]; }, UI };
