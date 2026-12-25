// HTML screens above the canvas. Every button has class "nav" so keyboard and gamepad can move between them.
import { TEXT } from './text.js?v=0627bf66';
import { ART } from './art.js?v=0627bf66';
import { FRIENDS, MAX_LV, PASSIVE, C } from './data.js?v=0627bf66';
import { COL } from './render.js?v=0627bf66';
import { batonMax } from './sim.js?v=0627bf66';
import * as K from './rank.js?v=0627bf66';
const $ = (id) => document.getElementById(id);
let T = TEXT.ko, fnAct = null, screen = '';
export const act = (n, v) => { if (fnAct) fnAct(n, v); };
export function setText(l) { T = TEXT[l]; document.documentElement.lang = l; document.title = T.brand + ': ' + T.title; }
export const tx = () => T;
export function onAction(fn) { fnAct = fn; }
export function el(tag, cls, ...kids) { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids) if (k !== null && k !== undefined) e.append(k); return e; }
export function img(c, s, cls = 'px') { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; q.getContext('2d').drawImage(c, 0, 0); q.className = cls; q.style.width = c.width * s + 'px'; q.style.height = c.height * s + 'px'; q.setAttribute('aria-hidden', 'true'); return q; }
export function btn(cls, name, val, ...kids) { const b = el('button', 'nav ' + cls, ...kids); b.type = 'button'; b.addEventListener('click', () => act(name, val)); return b; }
export function show(name) {
  screen = name; for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== name; $('hud').hidden = !['', 'level', 'pause'].includes(name); $('hud').classList.toggle('dim', name !== '');
  if (name) { const f = $(name).querySelector('.first') || $(name).querySelector('.nav:not([disabled])'); if (f) f.focus({ preventScroll: true }); } else if (document.activeElement) document.activeElement.blur();
}
export const current = () => screen;
export function navigate(dx, dy) { // move the focus to the closest button in that direction
  const list = [...$(screen).querySelectorAll('.nav:not([disabled])')].filter((e) => e.offsetParent); if (!list.length) return; const cur = list.includes(document.activeElement) ? document.activeElement : null; if (!cur) { list[0].focus(); return; }
  const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9;
  for (const e of list) { if (e === cur) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, f = x * dx + y * dy, side = Math.abs(x * dy) + Math.abs(y * dx); if (f < 4) continue; const s = f + side * 2.2; if (s < bs) { bs = s; best = e; } }
  if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); act('moved'); }
}
export function press() { const e = document.activeElement; if (e && e.classList.contains('nav') && !e.disabled) e.click(); }

export function title(save) {
  const s = $('title'); s.textContent = '';
  const logo = el('div', 'logo', el('div', 'brand', T.brand), el('h1', '', T.title), el('p', 'sub', T.sub)), row = el('div', 'heads'); for (const id of FRIENDS) row.append(img(ART.icon[id], 2));
  const open = !!save.clear[0];
  const end = btn('big alt', 'endless', null, T.endless, el('small', '', open ? (save.endless ? T.best + ' ' + mmss(save.endless) : '') : T.lockEndless)); end.disabled = !open;
  const a = el('a', 'nav link', T.other); a.href = '../'; const foot = el('div', 'foot', btn('mini', 'lang', null, T.lang), btn('mini' + (save.muted ? ' off' : ''), 'mute', null, '♪ ' + T.mute), a);
  s.append(logo, row, el('div', 'col', btn('big first', 'play', null, T.play), end, btn('mid', 'rank', null, '★ ' + T.rank)), foot, el('p', 'made', T.made));
}
export const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export function setup(o, save) {
  const s = $('setup'); s.textContent = '';
  const maps = el('div', 'maps');
  T.maps.forEach((n, i) => {
    const open = o.endless ? !!save.clear[0] && (i === 0 || !!save.clear[i - 1]) : i === 0 || !!save.clear[i - 1], th = document.createElement('canvas'); th.width = 88; th.height = 44; const x = th.getContext('2d'); x.drawImage(ART.ground[i], -20, -64); ART.props[i].slice(0, 3).forEach((q, k) => x.drawImage(q, 6 + k * 26, 38 - q.height)); const r = ART.en[i].robot[0]; x.drawImage(r.c, 66, 8); th.className = 'px thumb';
    const m = save.medal[i] || 0, md = el('span', 'medals'); if (!o.endless) { for (let k = 0; k < 3; k++) md.append(el('i', m & (1 << k) ? 'on' : '', '★')); const d = img(ART.icon.dol, 1.5, 'px dolm' + (save.dol[i] ? ' on' : '')); md.append(d); }
    const b = btn('map' + (o.map === i ? ' sel' : ''), 'map', i, th, el('b', '', n), el('small', '', open ? T.mapTip[i] : T.locked[i]), md); b.disabled = !open; maps.append(b);
  });
  const who = el('div', 'who');
  for (const id of FRIENDS) { const open = (id !== 'pani' || save.clear[0]) && (id !== 'goldie' || save.clear[1]); const b = btn('friend' + (o.start === id ? ' sel' : ''), 'start', id, img(ART.icon[id], 2), el('b', '', T.names[id]), el('small', '', open ? T.skill[id] : T.lockF[id])); b.disabled = !open; b.style.setProperty('--c', COL[id]); who.append(b); }
  const diff = el('div', 'diff', btn('chip' + (o.easy ? ' sel' : ''), 'easy', true, T.easy), btn('chip' + (o.easy ? '' : ' sel'), 'easy', false, T.normal), el('small', '', o.easy ? T.easyTip : T.normalTip));
  s.append(el('div', 'scroll', el('h2', '', o.endless ? T.endless + ' · ' + T.where : T.where), maps, el('p', 'line mtip', el('b', '', T.maps[o.map]), ' · ' + T.mapTip[o.map]), el('h2', '', T.who), el('p', 'line', T.desc[o.start][0]), who, diff), el('div', 'bar', btn('mid', 'home', null, T.back), btn('big first', 'go', null, T.go)));
}

// ---------- in-game display ----------
let H = null, last = {};
export function hudInit(g) {
  const h = $('hud'); h.textContent = ''; last = {};
  H = { xp: el('i'), hearts: el('div', 'hearts'), time: el('div', 'time'), off: el('div', 'off'), team: el('div', 'team'), say: el('div', 'say'), dol: el('div', 'tm dolrow'), dolI: el('i'), boss: el('div', 'boss'), bossI: el('i'), how: el('div', 'how') };
  const p = btn('pausebtn', 'pause', null, 'II'); p.classList.remove('nav'); p.setAttribute('aria-label', T.pauseAria);
  H.baton = el('button', 'baton'); H.baton.type = 'button'; H.baton.tabIndex = -1; H.baton.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); act('baton'); });
  H.boss.append(el('b', '', T.boss[0]), el('span', '', H.bossI)); H.boss.hidden = true;
  H.dol.append(img(ART.icon.dol, 1.5), el('span', 'dbar', H.dolI)); H.offT = el('span'); H.off.append(img(ART.en[g.map].robot[0].c, 1), H.offT);
  h.append(el('div', 'xp', H.xp), el('div', 'top', el('div', 'tl', H.hearts, H.off), H.time, p), H.boss, H.team, H.say, H.how, H.baton);
}
const put = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };
export function hud(g, device, tut) {
  if (!H) return; const p = g.p;
  put('xp', Math.round(g.xp / g.need * 100), (v) => { H.xp.style.width = v + '%'; });
  put('hp', p.hp + '/' + p.maxHp, () => { H.hearts.textContent = ''; for (let i = 0; i < p.maxHp; i++) H.hearts.append(img(i < p.hp ? ART.heart : ART.heartOff, 2)); });
  put('time', mmss(g.endless ? g.sec : Math.max(0, 300 - g.sec)), (v) => { H.time.textContent = v; });
  put('off', g.off, (v) => { H.offT.textContent = ' ' + v + '  Lv ' + g.lv; });
  put('team', g.team.map((id) => id + g.f[id].lv).join(), () => { H.team.textContent = ''; g.team.forEach((id, i) => { const d = el('div', 'tm' + (i ? '' : ' lead'), img(ART.icon[id], i ? 1 : 1.5), el('span', 'pips', '●'.repeat(g.f[id].lv) + '○'.repeat(MAX_LV - g.f[id].lv))); d.style.setProperty('--c', COL[id]); H.team.append(d); }); H.team.append(H.dol); });
  const d = g.dol && g.dol.st === 'ride' ? g.dol : null; put('dol', !!d, (v) => { H.dol.hidden = !v; }); if (d) { put('dolc', g.calm > 0, (v) => { H.dol.classList.toggle('now', v); }); put('dolp', Math.round((g.calm > 0 ? g.calm / C.DOL_CALM : 1 - d.cd / C.DOL_CD) * 20), (v) => { H.dolI.style.width = v * 5 + '%'; }); }
  put('btn', g.team.length > 1 ? g.team[1] : '', (id) => { H.baton.hidden = !id; if (id) { H.baton.textContent = ''; H.baton.append(img(ART.icon[id], 2), el('small', '', T.baton)); H.baton.style.setProperty('--c', COL[id]); } });
  put('cd', Math.round((1 - g.baton / batonMax(g)) * 40), (v) => { H.baton.style.setProperty('--p', v * 9 + 'deg'); H.baton.classList.toggle('ready', v >= 40); });
  const b = g.boss && !g.boss.dead ? g.boss : null; put('boss', b ? b.kind : -1, (v) => { H.boss.hidden = v < 0; if (v >= 0) H.boss.firstChild.textContent = T.boss[v]; }); if (b) put('bhp', Math.round(b.hp / b.max * 200), (v) => { H.bossI.style.width = v / 2 + '%'; });
  const s = g.say; let m = ''; if (s) m = s.k === 'help' ? T.help(T.names[s.id]) : s.k === 'join' ? T.join(T.names[s.id]) : s.k === 'elite' ? T.elite : s.k === 'boss' ? T.boss[g.boss ? g.boss.kind : 0] : T[s.k]; else if (b && b.stun > 40) m = T.dizzy; else if (b && b.st === 'suck') m = T.suck;
  put('say', m, (v) => { H.say.textContent = v; H.say.hidden = !v; });
  const di = device === 'touch' ? 0 : device === 'pad' ? 2 : 1; let w = ''; if (tut) { if (g.sec < 6) w = T.how[di]; else if (g.sec < 12) w = T.how2; } if (tut && g.team.length > 1 && !tut.baton) w = T.how3[di];
  put('how', w, (v) => { H.how.textContent = v; H.how.hidden = !v; });
}
function card(o, i) {
  const f = o.k === 'f', c = f ? COL[o.id] : '#8fd3ff', name = f ? T.names[o.id] + ' · ' + T.skill[o.id] : T.pas[o.id][0], desc = f ? T.desc[o.id][o.lv - 1] : T.pas[o.id][1], max = f ? MAX_LV : o.k === 'p' ? PASSIVE[o.id].max : 0;
  const star = f && o.lv === MAX_LV, b = btn('card' + (star ? ' star' : '') + (i ? '' : ' first'), 'choose', i, el('span', 'ic', img(ART.icon[o.id], f ? 2 : 3)), el('span', 'tx', el('b', '', name), el('span', 'ds', desc), max ? el('span', 'pips', '●'.repeat(o.lv) + '○'.repeat(max - o.lv), star ? ' ' + T.max : o.lv === 1 ? ' ' + T.fresh : '') : null)); b.style.setProperty('--c', c); return b;
}
export function level(g) {
  const s = $('level'); s.textContent = ''; const list = el('div', 'cards'); g.choices.forEach((o, i) => list.append(card(o, i)));
  const r = btn('mid', 'reroll', null, T.reroll + ' (' + g.rerolls + ')'); r.disabled = g.rerolls <= 0; s.append(el('h2', '', T.level), list, r);
}
export function pause(vol, muted) {
  const s = $('pause'); s.textContent = ''; const v = (k, n) => el('div', 'vol', el('span', '', n), btn('mini', 'vol', [k, -1], '−'), el('span', 'pips', '●'.repeat(vol[k]) + '○'.repeat(4 - vol[k])), btn('mini', 'vol', [k, 1], '+'));
  s.append(el('h2', '', T.pause), el('div', 'col', btn('big first', 'resume', null, T.resume), v('music', T.music), v('sfx', T.sfx), btn('mid' + (muted ? ' off' : ''), 'mute', null, '♪ ' + T.mute), btn('mid', 'quit', null, T.quit)));
}
// the best 10 of one map, or of Endless ('e')
export function rank(k, hot) {
  const s = $('rank'); s.textContent = ''; const tabs = el('div', 'tabs'), table = el('div', 'ranks'), a = K.list(k);
  for (const q of ['e', ...T.maps.map((_, i) => String(i))]) { const b = btn('tab' + (q === k ? ' sel' : ''), 'board', q, q === 'e' ? T.endShort : T.maps[+q]); tabs.append(b); }
  a.forEach((q, i) => {
    const me = hot && q === hot, face = ART.icon[q.f] || ART.icon.gombi;
    table.append(el('div', 'rk' + (i < 3 ? ' top' + i : '') + (me ? ' me' : ''), el('b', 'no', String(i + 1)), img(face, 1.5), el('span', 'nm', q.n || T.nameDef), el('span', 'sub2', (q.w ? '★ ' + T.clearMark : mmss(q.t)) + ' · ' + (q.e ? T.easyS : T.normalS)), k === 'e' ? el('b', 'sc', mmss(q.t)) : el('b', 'sc', q.s.toLocaleString() + T.unit)));
  });
  if (!a.length) table.append(el('p', 'line none', T.rankNone));
  s.append(el('div', 'scroll', el('h2', '', T.rank + ' · ' + (k === 'e' ? T.endName : T.maps[+k])), tabs, table, el('p', 'line dimmed', T.rankTip + (k === 'e' ? ' · ' + T.rankEnd : ''))), el('div', 'bar', btn('big first', 'rankback', null, T.back)));
}
function namer(r) { // saved already; typing only changes the name on the record
  if (!r.rank) return null; if (r.rank.place < 0) return el('p', 'line', T.out);
  const f = document.createElement('input'); f.type = 'text'; f.className = 'nav name'; f.value = r.rank.rec.n; f.maxLength = 16; f.placeholder = T.nameDef; f.setAttribute('aria-label', T.placeTip); f.autocomplete = 'off'; f.spellcheck = false; f.enterKeyHint = 'done';
  f.addEventListener('input', () => K.rename(r.rank.rec, f.value)); f.addEventListener('blur', () => { f.value = r.rank.rec.n; });
  return el('div', 'namer', el('b', 'place', (r.rank.k === 'e' ? T.endShort : T.maps[+r.rank.k]) + ' ' + T.place(r.rank.place + 1)), el('label', '', el('small', '', T.placeTip), f), el('small', 'ok', r.rank.ok ? T.saved : T.noStore));
}
export function result(g, r) {
  const s = $('result'); s.textContent = ''; const win = g.state === 'win', heads = el('div', 'heads'); for (const id of g.team) heads.append(img(ART.icon[id], 2));
  const st = (a, b, hot) => el('div', 'st' + (hot ? ' hot' : ''), el('span', '', a), el('b', '', b));
  const medal = el('div', 'medalrow'); if (!g.endless) T.medal.forEach((m, k) => medal.append(el('span', r.medal & (1 << k) ? 'on' : '', '★ ' + m)));
  s.append(el('div', 'scroll', el('h1', win ? 'ok' : '', win ? T.win : g.endless ? T.endName : T.lose), heads, win && g.map === T.maps.length - 1 && !g.endless ? el('p', 'line', T.end) : !win && !g.endless ? el('p', 'line', T.loseTip[r.tip]) : null, namer(r), medal, el('div', 'dolres' + (g.dolFound ? ' on' : ''), img(ART.dol[0].c, 2), el('span', '', g.dolFound ? T.dolStamp : T.dolMiss)), el('div', 'stats', r.rank ? st(T.score, r.rank.rec.s.toLocaleString(), r.rank.place === 0) : null, st(T.time, mmss(g.sec), r.best), st(T.off, String(g.off)), st(T.lv, String(g.lv))), r.best ? el('p', 'hotline', T.newBest) : g.endless ? el('p', 'line', T.best + ' ' + mmss(r.top)) : null, ...r.unlock.map((u) => el('p', 'hotline', T.unlock + u)), el('div', 'foot', btn('mid', 'rankres', null, '★ ' + T.rankAll), btn('mid copy', 'copy', null, T.copy))),
    el('div', 'bar', btn('mid', 'home', null, T.home), win && g.map < T.maps.length - 1 && !g.endless ? btn('big first', 'next', null, T.nextMap) : btn('big first', 'retry', null, T.retry)));
}
