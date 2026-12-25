// Deterministic fixed-step simulation. No drawing, no sound: things to show or play go to g.ev and g.fx.
import { C, SKILL, PASSIVE, CAPE_T, ENEMY, MAPS, FRIENDS, MAX_LV, BOSS_SIZE } from './data.js?v=0627bf66';

const TAU = Math.PI * 2;
export function rnd(g) { g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0; return g.seed / 4294967296; }
const ev = (g, name, x = 0, y = 0) => { if (g.ev.length < 60) g.ev.push({ name, x, y }); };
const fx = (g, o) => { if (g.fx.length < 260) g.fx.push({ t: 0, ...o }); };

export function newGame(o = {}) {
  const map = o.map || 0, start = o.start || 'gombi', easy = !!o.easy;
  const hearts = easy ? C.HEARTS_EASY : C.HEARTS;
  const g = {
    map, M: MAPS[map], endless: !!o.endless, easy, seed: (o.seed || 1) >>> 0, frame: 0, sec: 0, state: 'play',
    hw: o.hw || 190, hh: o.hh || 108,
    p: { x: 0, y: 0, fx: 1, fy: 0, face: 1, moving: false, z: 0, fly: 0, hp: hearts, maxHp: hearts, inv: 0, dist: 0, cape: 0, revive: easy ? 1 : 0 },
    path: [], team: [start], f: {}, pas: {}, baton: 0, xp: 0, lv: 1, need: C.XP0, ups: 0, choices: null, rerolls: C.REROLLS,
    pools: [], en: [], gems: [], items: [], shots: [], esh: [], gad: [], haz: [], fx: [], num: [], ev: [], cage: null, cageN: 0, eliteN: 0, evN: 0,
    boss: null, bossN: 0, off: 0, hits: 0, id: 1, winT: 0, loseT: 0, shake: 0, hazT: 600, dmgBy: {},
    pads: [], padT: 420, cars: [], carT: 1500, gate: null, gateT: 520, tips: {}, dol: null, dolFound: false, calm: 0, lamp: null, lampT: 900, lit: 0, vx: 0, vy: 0, wet: false,
  };
  for (const k in PASSIVE) g.pas[k] = 0;
  g.f[start] = mkFriend(0, 0);
  return g;
}
const mkFriend = (x, y) => ({ lv: 1, cd: 40, x, y, face: 1, act: 0, dash: null, moving: false, dist: 0, moon: 0, z: 0 });
// a hint that is shown once per run, as soon as no other message is on the screen
const tip = (g, k, t = 150) => { if (!g.tips[k] && !g.say) { g.tips[k] = 1; g.say = { k, t }; } };

// ---------- helpers ----------
const areaMul = (g) => 1 + 0.1 * g.pas.lens;
const dmgMul = (g) => 1 + 0.12 * g.pas.notebook;
const cdMul = (g) => 1 - 0.08 * g.pas.battery;
export const batonMax = (g) => Math.round(C.BATON_CD * (1 - 0.18 * g.pas.relay));
export const magnetR = (g) => C.MAGNET * (1 + 0.4 * g.pas.magnet);
function nearest(g, x, y, r, skip) {
  let best = null, bd = r * r;
  for (const e of g.en) { if (e.dead || (skip && skip.includes(e.id))) continue; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d < bd) { bd = d; best = e; } }
  if (g.boss && !g.boss.dead && !(skip && skip.includes(-1))) { const b = g.boss, d = Math.max(0, Math.hypot(b.x - x, b.y - y) - b.r) ** 2; if (d < bd) best = b; }
  return best;
}
function each(g, x, y, r, fn) {
  for (const e of g.en) if (!e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 < (r + e.r) ** 2) fn(e);
  const b = g.boss; if (b && !b.dead && !b.air && (b.x - x) ** 2 + (b.y - y) ** 2 < (r + b.r) ** 2) fn(b);
}
export function hit(g, e, dmg, who, kx = 0, ky = 0) {
  if (e.dead || (e.boss && e.safe)) return;
  if (e.boss && e.stun > 0) dmg *= 1.5;
  e.hp -= dmg; e.fl = 5; g.dmgBy[who] = (g.dmgBy[who] || 0) + dmg;
  if (!e.boss) { const k = e.kind === 'heavy' || e.kind === 'elite' ? 0.25 : 1; e.kx += kx * k; e.ky += ky * k; }
  if (g.num.length < 70) g.num.push({ x: e.x + (rnd(g) - 0.5) * 8, y: e.y - e.h, v: Math.max(1, Math.round(dmg)), t: 0, big: dmg >= 14 });
  ev(g, 'hit', e.x, e.y);
  if (e.hp <= 0) { if (e.boss) bossDown(g, e); else kill(g, e); }
}
function kill(g, e) {
  e.dead = true; g.off++;
  fx(g, { k: 'pop', x: e.x, y: e.y - e.h / 2, big: e.r > 9, life: 22 }); ev(g, 'off', e.x, e.y);
  if (e.kind === 'split') for (let i = 0; i < 2; i++) spawn(g, 'mini', e.x + (i ? 7 : -7), e.y, { kx: i ? 1.5 : -1.5 });
  if (e.kind === 'bomber') { fx(g, { k: 'boom', x: e.x, y: e.y, r: C.BLAST_R, life: 16 }); ev(g, 'boom', e.x, e.y); each(g, e.x, e.y, C.BLAST_R, (o) => { if (o !== e) hit(g, o, 12, 'hazard'); }); } // stopped in time: only robots are caught
  if (e.kind === 'elite') { g.items.push({ k: 'gift', x: e.x, y: e.y, t: 0 }); g.shake = 8; ev(g, 'gift'); }
  gem(g, e.x, e.y, ENEMY[e.kind].xp);
  const r = rnd(g);
  if (e.kind !== 'elite') {
    if (r < 0.0045) g.items.push({ k: 'snack', x: e.x + 6, y: e.y, t: 0 });
    else if (r < 0.0068) g.items.push({ k: 'mag', x: e.x + 6, y: e.y, t: 0 });
    else if (r < 0.0088) g.items.push({ k: 'bomb', x: e.x + 6, y: e.y, t: 0 });
  }
}
function gem(g, x, y, v) {
  if (g.gems.length >= C.MAX_GEM) { // too many: join the farthest one
    let far = 0, fd = -1; g.gems.forEach((q, i) => { const d = (q.x - g.p.x) ** 2 + (q.y - g.p.y) ** 2; if (d > fd) { fd = d; far = i; } });
    v += g.gems[far].v; g.gems.splice(far, 1);
  }
  g.gems.push({ x: x + (rnd(g) - 0.5) * 6, y: y + (rnd(g) - 0.5) * 6, v, t: 0, pull: 0 });
}
const growth = (g) => { const m = g.sec / 60; return (1 + C.HP_GROW * m + (m > 5 ? 1.5 * (m - 5) ** 2.1 : 0)) * g.M.hp * (g.easy ? C.EASY_HP : 1); };
export function spawn(g, kind, x, y, o = {}) {
  if (g.en.length >= C.MAX_EN && kind !== 'elite') return null;
  const d = ENEMY[kind], hp = d.hp * growth(g);
  const e = { id: g.id++, kind, x, y, hp, max: hp, r: d.r, h: d.h, spd: d.spd * (0.92 + rnd(g) * 0.16) * (g.sec > 300 ? Math.min(2.8, 1 + (g.sec - 300) / 520) : 1) * (g.easy ? 0.9 : 1), fl: 0, kx: 0, ky: 0, t: (rnd(g) * 60) | 0, slow: 0, face: 1, ...o };
  g.en.push(e); return e;
}
function edge(g, a) { // a point just outside the view in direction a
  const c = Math.cos(a), s = Math.sin(a), w = g.hw + 22, h = g.hh + 26;
  const k = Math.min(w / Math.max(1e-6, Math.abs(c)), h / Math.max(1e-6, Math.abs(s)));
  return [g.p.x + c * k, g.p.y + s * k];
}

// ---------- update ----------
export function update(g, inp) {
  if (g.state !== 'play') { g.frame++; fxStep(g); if (g.winT) g.winT++; if (g.loseT) g.loseT++; return; }
  if (g.choices) return; // waiting for the player to pick an upgrade
  g.frame++; g.sec = g.frame / 60;
  const p = g.p;
  move(g, inp);
  if (g.baton > 0) { g.baton--; if (g.baton === 0 && g.team.length > 1) ev(g, 'ready'); }
  if (inp.baton) swap(g);
  if (p.inv > 0) p.inv--;
  if (g.pas.cape > 0 && p.cape > 0) { p.cape--; if (p.cape === 0) ev(g, 'ready'); }
  skills(g); shots(g); gadgets(g);
  plan(g); enemies(g); if (g.boss) boss(g);
  enemyShots(g); hazards(g); pickups(g); cage(g); doldori(g); lamps(g); park(g); gates(g); fxStep(g);
  if (g.shake > 0) g.shake--;
  if (g.en.some((e) => e.dead)) g.en = g.en.filter((e) => !e.dead);
  if (g.ups > 0 && !g.choices && g.state === 'play') roll(g);
}

function move(g, inp) {
  const p = g.p; let mx = inp.mx || 0, my = inp.my || 0; const m = Math.hypot(mx, my);
  if (m > 1) { mx /= m; my /= m; }
  const s = C.SPEED * (1 + 0.08 * g.pas.shoes), push2 = m > 0.15, grip = g.wet ? 0.045 : 1; // wet floor: slow to start, slow to stop
  if (p.fly > 0) { // thrown by a trampoline: over everything, lands with a bang
    p.fly--; p.z = Math.sin((1 - p.fly / C.FLY) * Math.PI) * 38; g.vx = p.flx + mx * 0.6; g.vy = p.fly2 + my * 0.6; p.inv = Math.max(p.inv, 8);
    if (p.fly === 0) { p.z = 0; g.vx = g.vy = 0; const r = C.FLY_R * areaMul(g); fx(g, { k: 'pound', x: p.x, y: p.y, r, life: 22 }); ev(g, 'pound'); g.shake = 9; each(g, p.x, p.y, r, (e) => { const a = Math.atan2(e.y - p.y, e.x - p.x); hit(g, e, 16 + g.sec * 0.08, 'hazard', Math.cos(a) * 3.4, Math.sin(a) * 3.4); e.slow = Math.max(e.slow || 0, 70); }); }
  } else { g.vx += ((push2 ? mx * s : 0) - g.vx) * grip; g.vy += ((push2 ? my * s : 0) - g.vy) * grip; }
  const v = Math.hypot(g.vx, g.vy); p.moving = push2 || v > 0.2;
  if (p.moving) {
    p.x += g.vx; p.y += g.vy; p.dist += push2 ? s * Math.min(1, m) : 0;
    if (push2) { p.fx = mx / Math.min(1, m); p.fy = my / Math.min(1, m); } if (push2 && Math.abs(mx) > 0.12) p.face = mx > 0 ? 1 : -1;
    const l = g.path[0];
    if (!l || (l.x - p.x) ** 2 + (l.y - p.y) ** 2 >= 4) { g.path.unshift({ x: p.x, y: p.y, z: p.z }); if (g.path.length > 60) g.path.pop(); }
  }
  g.team.forEach((id, i) => {
    const f = g.f[id]; let tx = p.x, ty = p.y, tz = p.z;
    if (i) { const k = Math.round(i * C.GAP / 2), q = g.path[Math.min(k, g.path.length - 1)]; if (q) { tx = q.x; ty = q.y; tz = q.z && p.moving ? q.z : 0; } }
    f.z = i ? f.z + (tz - f.z) * 0.4 : tz;
    const dx = tx - f.x, dy = ty - f.y, k = i ? 0.22 : 0.45;
    f.moving = Math.abs(dx) + Math.abs(dy) > 0.6;
    f.dist += Math.hypot(dx, dy) * k;
    if (Math.abs(dx) > 0.5) f.face = dx > 0 ? 1 : -1; else if (!i) f.face = p.face;
    f.x += dx * k; f.y += dy * k;
  });
}

function swap(g) {
  if (g.team.length < 2) return;
  g.team.push(g.team.shift());
  const id = g.team[0], f = g.f[id];
  if (g.baton <= 0) { // baton touch: the new leader fires at once, twice as strong
    g.baton = batonMax(g); g.p.inv = Math.max(g.p.inv, C.BATON_INV);
    fire(g, id, C.BATON_POW); f.cd = Math.round(SKILL[id].cd[f.lv - 1] * cdMul(g) * C.LEAD_CD);
    fx(g, { k: 'baton', x: g.p.x, y: g.p.y - 10, life: 26 }); ev(g, 'baton');
  } else ev(g, 'swap');
}

function skills(g) {
  g.team.forEach((id, i) => {
    const f = g.f[id];
    if (f.act > 0) f.act--;
    if (f.dash) dashStep(g, f);
    if (f.lv >= MAX_LV && id === 'luna') moons(g, f);
    if (f.spin > 0) spinStep(g, f);
    if (f.echo > 0 && --f.echo === 0) wave(g, f, f.er * 1.4, f.ed * 0.8);
    if (--f.cd > 0) return;
    if (!fire(g, id, 1)) { f.cd = 8; return; }
    f.cd = Math.round(SKILL[id].cd[f.lv - 1] * cdMul(g) * (i === 0 ? C.LEAD_CD : 1));
  });
}
function wave(g, f, r, d) {
  fx(g, { k: 'pound', x: f.x, y: f.y, r, life: 20 });
  each(g, f.x, f.y, r, (e) => { const a = Math.atan2(e.y - f.y, e.x - f.x); hit(g, e, d, 'gombi', Math.cos(a) * 2.6, Math.sin(a) * 2.6); e.slow = Math.max(e.slow || 0, 26); });
}
function fire(g, id, pow) {
  const f = g.f[id], S = SKILL[id], n = f.lv - 1, lead = g.team[0] === id;
  const d = S.dmg[n] * dmgMul(g) * (lead ? C.LEAD_DMG : 1) * pow, A = areaMul(g) * (lead ? C.LEAD_AREA : 1) * (pow > 1 ? 1.25 : 1);
  if (id === 'gombi') {
    const r = S.r[n] * A; if (pow === 1 && !nearest(g, f.x, f.y, r + 12)) return false;
    f.act = 18; wave(g, f, r, d); if (f.lv >= MAX_LV || pow > 1) { f.echo = 12; f.er = r; f.ed = d; } ev(g, 'pound', f.x, f.y); if (lead) g.shake = Math.max(g.shake, 3);
    return true;
  }
  if (id === 'luna') {
    const r = S.r[n] * A; if (pow === 1 && !nearest(g, f.x, f.y, r + 14)) return false;
    f.spin = 36; f.sr = r; f.sd = d; f.act = 36; ev(g, 'spin', f.x, f.y); return true;
  }
  if (id === 'tai') {
    const len = S.len[n] * A, t = nearest(g, f.x, f.y, len + 34); if (!t && pow === 1) return false;
    const a = t ? Math.atan2(t.y - f.y, t.x - f.x) : Math.atan2(g.p.fy, g.p.fx);
    f.dash = { a, len, d, left: S.n[n] - 1 + (pow > 1 ? 1 : 0), t: 0, x: f.x, y: f.y, got: [] }; f.act = 16; ev(g, 'dash', f.x, f.y); return true;
  }
  if (id === 'pani') {
    const max = S.n[n]; while (g.gad.length >= max) g.gad.shift();
    g.gad.push({ x: f.x, y: f.y, t: 0, life: 400, d, every: Math.round(S.every[n] / (pow > 1 ? 1.6 : 1)), range: 118 * A, rocket: f.lv >= MAX_LV });
    f.act = 20; ev(g, 'build', f.x, f.y); fx(g, { k: 'puff', x: f.x, y: f.y, life: 16 }); return true;
  }
  if (id === 'goldie') {
    const c = S.n[n] + (pow > 1 ? 1 : 0), t = nearest(g, f.x, f.y, 150); if (!t && pow === 1) return false;
    for (let i = 0; i < c; i++) { const a = (t ? Math.atan2(t.y - f.y, t.x - f.x) : rnd(g) * TAU) + (i - (c - 1) / 2) * 0.5; g.shots.push({ k: 'ball', x: f.x, y: f.y - 6, vx: Math.cos(a) * 3.1, vy: Math.sin(a) * 3.1, d, hop: S.hop[n], got: [], life: 130, boom: f.lv >= MAX_LV, A }); }
    f.act = 14; ev(g, 'throw', f.x, f.y); return true;
  }
  return false;
}
function dashStep(g, f) {
  const q = f.dash; q.t++;
  const out = 11, back = 9;
  if (q.t <= out) {
    const u = q.t / out; q.x = f.x + Math.cos(q.a) * q.len * u; q.y = f.y + Math.sin(q.a) * q.len * u;
    each(g, q.x, q.y, 10, (e) => { const id = e.boss ? -1 : e.id; if (q.got.includes(id)) return; q.got.push(id); hit(g, e, q.d, 'tai', Math.cos(q.a) * 2.2, Math.sin(q.a) * 2.2); });
    fx(g, { k: 'trail', x: q.x, y: q.y, life: 10, face: Math.cos(q.a) >= 0 ? 1 : -1 });
  } else if (q.left > 0) { // next dash starts where the last one ended
    q.left--; const t = nearest(g, q.x, q.y, q.len + 20, q.got.length < 40 ? q.got : null) || nearest(g, q.x, q.y, q.len + 20);
    const ox = q.x, oy = q.y; q.a = t ? Math.atan2(t.y - oy, t.x - ox) : q.a + 2.4; q.t = 0; q.got = [];
    q.bx = (q.bx || 0) + ox - f.x; f.x = ox; f.y = oy; ev(g, 'dash', ox, oy);
  } else { const u = (q.t - out) / back; if (u >= 1) f.dash = null; else { q.x += (f.x - q.x) * 0.4; q.y += (f.y - q.y) * 0.4; } }
}
function spinStep(g, f) {
  f.spin--;
  if (f.spin % 9 === 0) each(g, f.x, f.y, f.sr, (e) => { const a = Math.atan2(e.y - f.y, e.x - f.x); hit(g, e, f.sd, 'luna', Math.cos(a) * 1.7, Math.sin(a) * 1.7); e.slow = Math.max(e.slow || 0, 100); });
}
function moons(g, f) {
  f.moon += 0.055; const r = 40 * areaMul(g), d = SKILL.luna.dmg[4] * 1.2 * dmgMul(g);
  if (g.frame % 6) return;
  for (let i = 0; i < 2; i++) { const a = f.moon + i * Math.PI; each(g, f.x + Math.cos(a) * r, f.y - 6 + Math.sin(a) * r, 9, (e) => hit(g, e, d, 'luna', Math.cos(a) * 1.4, Math.sin(a) * 1.4)); }
}
function shots(g) {
  for (const s of g.shots) {
    s.life--; s.x += s.vx; s.y += s.vy;
    if (s.k === 'ball') {
      each(g, s.x, s.y, 5, (e) => {
        const id = e.boss ? -1 : e.id; if (s.dead || s.got[s.got.length - 1] === id) return;
        hit(g, e, s.d, 'goldie', s.vx * 0.5, s.vy * 0.5); s.got.push(id);
        if (s.boom) { fx(g, { k: 'boom', x: s.x, y: s.y, r: 22 * s.A, life: 14 }); each(g, s.x, s.y, 22 * s.A, (o) => { if (o !== e) hit(g, o, s.d * 0.5, 'goldie'); }); }
        if (--s.hop <= 0) { s.dead = true; return; }
        const t = nearest(g, s.x, s.y, 110, s.got.slice(-4)); const a = t ? Math.atan2(t.y - s.y, t.x - s.x) : Math.atan2(-s.vy, -s.vx) + (rnd(g) - 0.5);
        s.vx = Math.cos(a) * 3.3; s.vy = Math.sin(a) * 3.3; ev(g, 'bounce', s.x, s.y);
      });
    } else {
      each(g, s.x, s.y, 4, (e) => {
        if (s.dead) return; s.dead = true; hit(g, e, s.d, 'pani', s.vx * 0.4, s.vy * 0.4);
        if (s.k === 'rocket') { fx(g, { k: 'boom', x: s.x, y: s.y, r: 24, life: 14 }); each(g, s.x, s.y, 24, (o) => { if (o !== e) hit(g, o, s.d * 0.6, 'pani'); }); ev(g, 'boom', s.x, s.y); }
      });
    }
  }
  g.shots = g.shots.filter((s) => s.life > 0 && !s.dead);
}
function gadgets(g) {
  for (const q of g.gad) {
    q.t++;
    if (q.t % q.every === 0) { const t = nearest(g, q.x, q.y, q.range); if (t) { const a = Math.atan2(t.y - t.h / 2 - q.y + 8, t.x - q.x); q.a = a; q.kick = 5; g.shots.push({ k: q.rocket ? 'rocket' : 'bolt', x: q.x + Math.cos(a) * 6, y: q.y - 8 + Math.sin(a) * 6, vx: Math.cos(a) * 3.6, vy: Math.sin(a) * 3.6, d: q.d, life: 60 }); ev(g, 'shoot', q.x, q.y); } }
    if (q.kick > 0) q.kick--;
  }
  g.gad = g.gad.filter((q) => q.t < q.life);
}

// ---------- waves ----------
function plan(g) {
  const s = g.endless ? g.sec : Math.min(g.sec, 300), M = g.M;
  const t = g.endless && s >= 300 ? 200 + (s % 100) : s; // endless: the last part of the plan repeats, stronger
  const calm = g.boss && !g.boss.dead ? 2.4 : 1;
  for (const [a, b, kind, every, n] of M.plan) {
    if (t < a || t >= b) continue;
    if (g.frame % Math.round(every * calm) === 0) { const base = rnd(g) * TAU; for (let i = 0; i < n; i++) { const [x, y] = edge(g, base + (rnd(g) - 0.5) * 1.1); spawn(g, kind, x, y); } }
  }
  const evs = M.events, cyc = g.endless ? Math.floor(g.evN / evs.length) : 0, e = evs[g.evN % evs.length];
  if ((g.endless || g.evN < evs.length) && !(g.boss && !g.boss.dead) && g.sec >= e[0] + cyc * 300) { g.evN++; event(g, e, cyc); }
  const el = C.ELITE_AT[g.eliteN % 3] + Math.floor(g.eliteN / 3) * 240;
  if (g.sec >= el && (g.endless || g.eliteN < 3)) { g.eliteN++; const [x, y] = edge(g, rnd(g) * TAU); spawn(g, 'elite', x, y); ev(g, 'warn'); g.say = { k: 'elite', t: 130 }; }
  const bossAt = g.endless ? 240 * (g.bossN + 1) : 300;
  if (g.sec >= bossAt && !g.boss && (g.endless || g.bossN === 0)) startBoss(g);
}
function event(g, [, what, kind, n], cyc) {
  n += cyc * 4;
  if (what === 'ring') for (let i = 0; i < n; i++) { const a = i / n * TAU, r = Math.min(g.hw, g.hh) + 34; spawn(g, kind, g.p.x + Math.cos(a) * r, g.p.y + Math.sin(a) * r, { born: 50 }); }
  else { const a = rnd(g) * TAU, c = Math.cos(a), s = Math.sin(a), R = Math.max(g.hw, g.hh) + 40; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 17; spawn(g, 'drone', g.p.x - c * (R + Math.abs(o) * 0.6) - s * o, g.p.y - s * (R + Math.abs(o) * 0.6) + c * o, { vx: c, vy: s, life: 620 }); } }
  ev(g, 'warn');
}

function enemies(g) {
  const p = g.p, cell = 18, grid = new Map();
  for (const e of g.en) { const k = ((e.x / cell) | 0) * 4096 + ((e.y / cell) | 0); const a = grid.get(k); if (a) a.push(e); else grid.set(k, [e]); }
  for (const e of g.en) {
    if (e.dead) continue; e.t++; if (e.fl > 0) e.fl--;
    if (e.born > 0) { e.born--; continue; }
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; let s = e.spd; if (e.slow > 0) { e.slow--; s *= 0.5; } if (g.calm > 0) s *= C.CALM;
    let vx = dx / d * s, vy = dy / d * s;
    if (e.kind === 'drone' && e.vx !== undefined) { vx = e.vx * s; vy = e.vy * s; if (--e.life <= 0) { e.dead = true; continue; } }
    else if (e.kind === 'hop') { const c = e.t % 70; if (c < 38) { vx = vy = 0; e.z = 0; } else e.z = Math.sin((c - 38) / 32 * Math.PI) * 10; }
    else if (e.kind === 'shooter') {
      if (d < 96) { vx = -vx * 0.5; vy = -vy * 0.5; } else if (d < 122) { vx = vy = 0; }
      if (e.t % 170 === 0 && d < 190) { eshot(g, e.x, e.y - 8, Math.atan2(p.y - e.y, p.x - e.x), 1.15); e.act = 14; } if (e.act > 0) e.act--;
    }
    else if (e.kind === 'bomber') {
      if (g.sec < 120 || g.map > 5) tip(g, 'bomber');
      if (e.fuse) { vx = vy = 0; } else if (d < 30) { e.fuse = 1; addHaz(g, { k: 'c', x: e.x, y: e.y, r: C.BLAST_R, warn: C.FUSE, on: 4, look: 'blast', src: e }); ev(g, 'tick', e.x, e.y); }
    }
    if (g.pools.length && g.pools.some((h) => (e.x - h.x) ** 2 + (e.y - h.y) ** 2 < h.r * h.r)) { e.sx = (e.sx || 0) + (vx * 1.25 - (e.sx || 0)) * 0.05; e.sy = (e.sy || 0) + (vy * 1.25 - (e.sy || 0)) * 0.05; vx = e.sx; vy = e.sy; e.kx *= 1.12; e.ky *= 1.12; } else if (e.sx) { e.sx = e.sy = 0; }
    e.x += vx + e.kx; e.y += vy + e.ky; e.kx *= 0.8; e.ky *= 0.8; if (Math.abs(vx) > 0.05) e.face = vx > 0 ? 1 : -1;
    if (e.kind !== 'drone') { // keep robots apart
      const cx = (e.x / cell) | 0, cy = (e.y / cell) | 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = grid.get((cx + i) * 4096 + cy + j); if (a) for (const o of a) { if (o.id <= e.id || o.dead) continue; const ox = e.x - o.x, oy = e.y - o.y, m = (e.r + o.r) * 0.85, q = ox * ox + oy * oy; if (q < m * m) { const l = Math.sqrt(q) || 1, u = (m - l) / l * 0.25; e.x += ox * u; e.y += oy * u; o.x -= ox * u; o.y -= oy * u; } } }
      if (Math.abs(dx) > g.hw + 120 || Math.abs(dy) > g.hh + 120) { const [x, y] = edge(g, Math.atan2(p.fy, p.fx) + (rnd(g) - 0.5) * 2.4); e.x = x; e.y = y; }
    }
    if (d < e.r + C.HIT_R - 2 && !(e.z > 6)) hurt(g);
  }
}
function eshot(g, x, y, a, v, k = 'bolt') { if (g.esh.length < 160) g.esh.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, k }); }
function enemyShots(g) {
  const p = g.p;
  const c = g.calm > 0 ? 0.5 : 1;
  for (const s of g.esh) { s.t++; s.x += s.vx * c; s.y += s.vy * c; if ((s.x - p.x) ** 2 + (s.y - p.y + 6) ** 2 < 56) { if (hurt(g)) s.dead = true; } }
  g.esh = g.esh.filter((s) => !s.dead && s.t < 300);
}
export function hurt(g) {
  const p = g.p; if (p.inv > 0 || g.state !== 'play') return false;
  p.inv = C.INV;
  if (g.pas.cape > 0 && p.cape === 0) { p.cape = CAPE_T[g.pas.cape]; fx(g, { k: 'shield', x: p.x, y: p.y - 8, life: 24 }); ev(g, 'shield'); push(g, 40, 3); return true; }
  p.hp--; g.hits++; g.shake = 10; ev(g, 'hurt'); push(g, 34, 3);
  if (p.hp <= 0) {
    if (p.revive > 0) { p.revive--; p.hp = 3; p.inv = 180; clearAll(g, 9999); g.say = { k: 'revive', t: 170 }; ev(g, 'found'); } else { g.state = 'lose'; g.loseT = 1; ev(g, 'lose'); }
  }
  return true;
}
function push(g, r, v) { for (const e of g.en) { const dx = e.x - g.p.x, dy = e.y - g.p.y, d = Math.hypot(dx, dy) || 1; if (d < r) { e.kx += dx / d * v; e.ky += dy / d * v; } } }
function clearAll(g, dmg) { g.shake = 12; g.esh = []; fx(g, { k: 'flash', x: g.p.x, y: g.p.y, life: 20 }); for (const e of [...g.en]) if (!e.dead && Math.abs(e.x - g.p.x) < g.hw + 30 && Math.abs(e.y - g.p.y) < g.hh + 30) hit(g, e, e.kind === 'elite' ? Math.min(dmg, 120) : dmg, 'item'); if (g.boss && !g.boss.dead) hit(g, g.boss, 60, 'item'); }

// ---------- hazards: warned circles and lines hurt robots too ----------
function hazards(g) {
  const kind = g.M.hazard;
  if (kind === 'water' && g.sec > 20 && --g.hazT <= 0) { // sprinklers: wet floor for a while, no damage
    g.hazT = 560; const n = g.sec > 150 ? 3 : 2; for (let i = 0; i < n; i++) addHaz(g, { k: 'c', x: g.p.x + (i ? (rnd(g) - 0.5) * 210 : g.p.fx * 40), y: g.p.y + (i ? (rnd(g) - 0.5) * 190 : g.p.fy * 40), r: 46 + rnd(g) * 16, warn: 60 + i * 14, on: 430, look: 'wet' });
  } else if (kind === 'meteor' && g.sec > 20 && --g.hazT <= 0) { // falling stars: some near the player, the others into the crowd
    g.hazT = g.boss ? 420 : Math.round(250 - Math.min(90, g.sec * 0.3)); const n = g.boss ? 2 : g.sec > 170 ? 4 : 3;
    for (let i = 0; i < n; i++) { const e = i ? g.en[(rnd(g) * g.en.length) | 0] : null, near = e && Math.abs(e.x - g.p.x) < g.hw && Math.abs(e.y - g.p.y) < g.hh; addHaz(g, { k: 'c', x: near ? e.x : g.p.x + g.p.fx * 30 + (rnd(g) - 0.5) * 60, y: near ? e.y : g.p.y + g.p.fy * 30 + (rnd(g) - 0.5) * 60, r: 24, warn: 70 + i * 10, on: 6, look: 'meteor' }); }
  } else if ((kind === 'icicle' || kind === 'laser') && g.sec > 25 && --g.hazT <= 0) {
    g.hazT = Math.round((kind === 'icicle' ? 400 : 450) - Math.min(130, g.sec * 0.4));
    if (kind === 'icicle') { const n = g.sec > 180 ? 3 : 2; for (let i = 0; i < n; i++) addHaz(g, { k: 'c', x: g.p.x + (i ? (rnd(g) - 0.5) * 150 : g.p.fx * 26), y: g.p.y + (i ? (rnd(g) - 0.5) * 130 : g.p.fy * 26), r: 21, warn: 66 + i * 9, on: 8, look: 'ice' }); }
    else { const v = rnd(g) < 0.5, n = g.sec > (g.easy ? 235 : 160) ? 2 : 1; for (let i = 0; i < n; i++) addHaz(g, { k: 'l', x: g.p.x + (i ? 58 : 0), y: g.p.y + (i ? 58 : 0), a: v ? Math.PI / 2 : 0, w: 9, warn: 74, on: 26, look: 'laser' }); }
  }
  if (kind === 'tide' && g.sec > 16 && --g.hazT <= 0) { g.hazT = g.boss ? 900 : 620; tide(g, ((rnd(g) * 4) | 0) * Math.PI / 2); } // a wave from one side
  if (kind === 'space' && g.sec > 30 && --g.hazT <= 0) { g.hazT = g.boss ? 900 : 640; const a = rnd(g) * TAU; addHaz(g, { k: 'c', x: g.p.x + Math.cos(a) * 105, y: g.p.y + Math.sin(a) * 90, r: 96, warn: 70, on: 230, look: 'well' }); }
  for (const h of g.haz) {
    h.t++;
    if (h.look === 'tide') { wave2(g, h); continue; }
    if (h.look === 'well') { well(g, h); continue; }
    if (h.look === 'wet') { if (h.t === 2) ev(g, 'water', h.x, h.y); continue; }
    if (h.look === 'fire') { if ((g.p.x - h.x) ** 2 + (g.p.y - h.y) ** 2 < (h.r + 3) ** 2) hurt(g); continue; }
    if (h.look === 'meteor' && h.t === h.warn) { gem(g, h.x, h.y, 3); g.shake = Math.max(g.shake, 5); }
    if (h.look === 'blast' && h.t === h.warn && h.src && !h.src.dead) { h.src.dead = true; g.off++; gem(g, h.x, h.y, 2); }
    if (h.t === h.warn && !h.soft) { ev(g, h.look === 'ice' ? 'ice' : h.look === 'slam' ? 'pound' : h.look === 'meteor' || h.look === 'blast' ? 'boom' : 'laser', h.x, h.y); if (h.look !== 'laser') fx(g, { k: h.look === 'ice' ? 'shatter' : h.look === 'meteor' || h.look === 'blast' ? 'boom' : 'pound', x: h.x, y: h.y, r: h.r, life: 18 }); }
    if (h.t < h.warn) { if (h.spin) h.a += h.spin * 0.5; continue; }
    if (h.spin) h.a += h.spin;
    if (h.own) { h.x = h.own.x; h.y = h.own.y; }
    const inside = (x, y, r) => { if (h.k === 'c') return (x - h.x) ** 2 + (y - h.y) ** 2 < (h.r + r) ** 2; const dx = x - h.x, dy = y - h.y, c = Math.cos(h.a), s = Math.sin(h.a), al = dx * c + dy * s; return Math.abs(-dx * s + dy * c) < h.w / 2 + r && (!h.half || (al > 0 && al < h.half)); };
    if (h.soft) continue; // only a mark on the floor: the robot itself is the danger
    if (inside(g.p.x, g.p.y, 3)) hurt(g);
    if (!h.boss && h.t === h.warn) for (const e of [...g.en]) if (!e.dead && inside(e.x, e.y, e.r)) hit(g, e, h.look === 'meteor' ? 44 : 26, 'hazard');
  }
  g.haz = g.haz.filter((h) => h.t < h.warn + h.on && !(h.src && h.src.dead && h.t < h.warn) && !(h.own && h.own.dead));
  g.pools = g.haz.filter((h) => h.look === 'wet' && h.t >= h.warn); g.wet = g.pools.some((h) => (g.p.x - h.x) ** 2 + (g.p.y - h.y) ** 2 < h.r * h.r);
}
function addHaz(g, h) { g.haz.push({ t: 0, ...h }); }
// beach: a wave runs over the whole view. It carries everybody along, robots much farther, and hurts nobody but robots
function tide(g, a) { const R = Math.max(g.hw, g.hh) + 70; addHaz(g, { k: 't', x: g.p.x, y: g.p.y, a, R, warn: 80, on: Math.round((R * 2 + 150) / 3), look: 'tide' }); ev(g, 'warn'); }
export const tideAt = (h) => -h.R + (h.t - h.warn) * 3;
function wave2(g, h) {
  tip(g, 'tide'); if (h.t < h.warn) return; const c = Math.cos(h.a), s = Math.sin(h.a), at = tideAt(h), p = g.p, over = (x, y) => Math.abs((x - h.x) * c + (y - h.y) * s - at) < 24;
  if ((h.t - h.warn) % 24 === 1) ev(g, 'water');
  if (p.fly <= 0 && over(p.x, p.y)) { p.x += c * 1.35; p.y += s * 1.35; }
  for (const e of g.en) if (!e.dead && !(e.born > 0) && over(e.x, e.y)) { const k = e.kind === 'heavy' || e.kind === 'elite' ? 1 : 2.5; e.x += c * k; e.y += s * k; e.slow = Math.max(e.slow || 0, 50); if (h.t % 14 === 0) hit(g, e, 3 + g.sec * 0.02, 'hazard'); }
  for (const q of g.gems) if (over(q.x, q.y)) { q.x += c * 1.35; q.y += s * 1.35; }
}
// space station: a black hole pulls everything in; only its middle hurts
function well(g, h) {
  tip(g, 'well'); if (h.t === 2) ev(g, 'warn'); if (h.t < h.warn) return; if (h.t % 26 === 0) ev(g, 'wind');
  const pull = (o, k) => { const dx = h.x - o.x, dy = h.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < h.r) { const u = Math.min(d, k * (0.35 + 0.65 * (1 - d / h.r))); o.x += dx / d * u; o.y += dy / d * u; } return d; };
  if (g.p.fly <= 0 && pull(g.p, 0.82) < 12) hurt(g);
  for (const e of g.en) if (!e.dead && !(e.born > 0) && pull(e, e.kind === 'heavy' || e.kind === 'elite' ? 0.5 : 1.5) < 16 && h.t % 10 === 0) hit(g, e, 7 + g.sec * 0.03, 'hazard');
  for (const q of g.gems) pull(q, 0.7); for (const q of g.esh) pull(q, 0.6);
}
// amusement park: trampolines and bumper cars (the boss of the park calls cars too)
function callCar(g, a, off, wait) { const R = Math.max(g.hw, g.hh) + 40, c = Math.cos(a), s = Math.sin(a), x = g.p.x - c * R - s * off, y = g.p.y - s * R + c * off; addHaz(g, { k: 'l', x, y, a, w: 22, half: R * 2, warn: wait, on: 1, look: 'mark', soft: true }); g.cars.push({ x, y, a, vx: c * C.CAR_V, vy: s * C.CAR_V, wait, life: Math.round(R * 2.1 / C.CAR_V), n: g.cars.length % 3 }); }
function park(g) {
  const p = g.p;
  if (g.M.hazard === 'park') {
    if (g.pads.length < 2 && --g.padT <= 0) { g.padT = C.PAD_EVERY; const a = rnd(g) * TAU; g.pads.push({ x: p.x + Math.cos(a) * 88, y: p.y + Math.sin(a) * 78, t: 0 }); }
    if (!g.boss && --g.carT <= 0) { g.carT = Math.round(640 - Math.min(160, g.sec * 0.5)); const a = ((rnd(g) * 4) | 0) * Math.PI / 2, n = g.sec > 170 ? 2 : 1; for (let i = 0; i < n; i++) callCar(g, a, i ? (rnd(g) < 0.5 ? 54 : -54) : 0, 78 + i * 10); ev(g, 'warn'); }
  }
  for (const q of g.pads) { q.t++; tip(g, 'pad'); if (p.fly <= 0 && (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < 200) { q.t = 1e6; const l = Math.hypot(p.fx, p.fy) || 1; p.fly = C.FLY; p.flx = p.fx / l * C.FLY_V; p.fly2 = p.fy / l * C.FLY_V; ev(g, 'spring'); fx(g, { k: 'puff', x: q.x, y: q.y, life: 16 }); } }
  g.pads = g.pads.filter((q) => q.t < 1100 && Math.hypot(q.x - p.x, q.y - p.y) < 420);
  for (const q of g.cars) {
    if (q.wait > 0) { tip(g, 'car'); if (--q.wait === 0) ev(g, 'dash', q.x, q.y); continue; } q.life--; q.x += q.vx; q.y += q.vy;
    if (p.fly <= 0 && (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < 190) hurt(g);
    for (const e of [...g.en]) if (!e.dead && (e.x - q.x) ** 2 + (e.y - q.y) ** 2 < (e.r + 12) ** 2 && e.car !== q) { e.car = q; hit(g, e, 24 + g.sec * 0.1, 'hazard', q.vx * 0.9 + (rnd(g) - 0.5) * 3, q.vy * 0.9 + (rnd(g) - 0.5) * 3); }
  }
  g.cars = g.cars.filter((q) => q.life > 0);
}
// space station: a pair of doors; stepping into one leads out of the other
function gates(g) {
  if (g.M.hazard !== 'space') return; const p = g.p;
  if (!g.gate) { if (--g.gateT <= 0) { const a = rnd(g) * TAU, b = a + Math.PI + (rnd(g) - 0.5); g.gate = { t: 0, d: [{ x: p.x + Math.cos(a) * 72, y: p.y + Math.sin(a) * 64 }, { x: p.x + Math.cos(b) * 165, y: p.y + Math.sin(b) * 135 }] }; ev(g, 'build'); } return; }
  const q = g.gate; q.t++; tip(g, 'gate');
  if (q.t > 1000) { g.gate = null; g.gateT = 300; return; } if (q.t < 24) return;
  const i = q.d.findIndex((o) => (o.x - p.x) ** 2 + (o.y - p.y) ** 2 < 170); if (i < 0) return;
  const to = q.d[1 - i]; for (const o of q.d) { fx(g, { k: 'warp', x: o.x, y: o.y, life: 26 }); each(g, o.x, o.y, 62, (e) => { const a = Math.atan2(e.y - o.y, e.x - o.x); hit(g, e, 18 + g.sec * 0.08, 'hazard', Math.cos(a) * 4, Math.sin(a) * 4); e.slow = Math.max(e.slow || 0, 60); }); }
  p.x = to.x; p.y = to.y; p.inv = Math.max(p.inv, 50); g.path = []; for (const id of g.team) { g.f[id].x = to.x; g.f[id].y = to.y; g.f[id].dash = null; }
  g.gate = null; g.gateT = C.GATE_EVERY; ev(g, 'warp'); g.shake = 5;
}

// ---------- pickups, rescue, level up ----------
function pickups(g) {
  const p = g.p, R = magnetR(g);
  for (const q of g.gems) {
    q.t++; const dx = p.x - q.x, dy = p.y - 6 - q.y, d = Math.hypot(dx, dy) || 1;
    if (d < R || q.pull) { q.pull = Math.min(5.5, (q.pull || 1) + 0.22); q.x += dx / d * q.pull; q.y += dy / d * q.pull; }
    if (d < 9) { q.dead = true; g.xp += q.v; ev(g, 'star'); while (g.xp >= g.need) { g.xp -= g.need; g.lv++; g.need = Math.round(C.XP0 + C.XP1 * (g.lv - 1) + C.XP2 * (g.lv - 1) ** 2); g.ups++; } }
  }
  g.gems = g.gems.filter((q) => !q.dead);
  for (const q of g.items) {
    q.t++; if ((q.x - p.x) ** 2 + (q.y - p.y) ** 2 > 200) continue; q.dead = true;
    if (q.k === 'snack') { p.hp = Math.min(p.maxHp, p.hp + 2); ev(g, 'snack'); fx(g, { k: 'heal', x: p.x, y: p.y - 14, life: 30 }); }
    if (q.k === 'mag') { for (const s of g.gems) s.pull = 2; ev(g, 'found'); }
    if (q.k === 'bomb') { clearAll(g, 60); ev(g, 'boom'); }
    if (q.k === 'gift') { g.ups += 2; ev(g, 'found'); fx(g, { k: 'baton', x: q.x, y: q.y - 8, life: 26 }); }
  }
  g.items = g.items.filter((q) => !q.dead);
}
function cage(g) {
  const left = FRIENDS.filter((f) => !g.team.includes(f));
  if (!g.cage && left.length && g.cageN < 4 && g.sec >= C.CAGE_AT[g.cageN] && !g.boss) {
    g.cageN++; const a = rnd(g) * TAU, r = 165, x = g.p.x + Math.cos(a) * r, y = g.p.y + Math.sin(a) * r;
    g.cage = { id: left[(rnd(g) * left.length) | 0], x, y, t: 0, q: 0 }; ev(g, 'help'); g.say = { k: 'help', t: 150, id: g.cage.id };
    for (let i = 0; i < 4; i++) spawn(g, 'robot', x + Math.cos(i * 1.57) * 26, y + Math.sin(i * 1.57) * 26);
  }
  const c = g.cage; if (!c) return; c.t++;
  if ((c.x - g.p.x) ** 2 + (c.y - g.p.y) ** 2 < C.CAGE_R ** 2) { c.q++; if (c.q % 12 === 0) ev(g, 'tick'); } else if (c.q > 0) c.q -= 0.25;
  if (c.q >= C.CAGE_T) {
    g.team.push(c.id); g.f[c.id] = mkFriend(c.x, c.y); fx(g, { k: 'baton', x: c.x, y: c.y - 8, life: 30 }); ev(g, 'join'); g.say = { k: 'join', t: 150, id: c.id };
    push(g, 70, 4); g.items.push({ k: 'snack', x: c.x + 12, y: c.y + 6, t: 0 }); g.cage = null;
  }
}
// ---------- 돌도리: hides once per run, then rides on the leader's head and calms every robot ----------
function doldori(g) {
  const p = g.p;
  if (g.calm > 0) g.calm--;
  if (!g.dol) { if (g.sec >= C.DOL_AT && !g.dolFound && !g.boss) { g.dol = { st: 'hide', t: 0 }; place(g, rnd(g) * TAU, 185); g.say = { k: 'dolHint', t: 170 }; ev(g, 'chirp'); } return; }
  const d = g.dol; d.t++;
  if (d.st === 'hide') {
    const q = Math.hypot(d.x - p.x, d.y - p.y);
    if (q > 430) place(g, Math.atan2(p.fy, p.fx) + (rnd(g) - 0.5) * 1.6, 210); // left far behind: he turns up ahead
    if (d.t % 420 === 0) { d.ping = 90; ev(g, 'chirp'); } if (d.ping > 0) d.ping--;
    if (q < C.DOL_R) { d.st = 'out'; d.t = 0; d.x0 = d.x; d.y0 = d.y; g.dolFound = true; g.say = { k: 'dolFound', t: 160 }; ev(g, 'join'); fx(g, { k: 'baton', x: d.x, y: d.y - 4, life: 30 }); }
  } else if (d.st === 'out') { const u = Math.min(1, d.t / 34); d.x = d.x0 + (p.x - d.x0) * u; d.y = d.y0 + (p.y - d.y0) * u; d.z = Math.sin(u * Math.PI) * 26 + u * 24; if (u >= 1) { d.st = 'ride'; d.t = 0; d.cd = 240; } }
  else if (d.cd > 0) d.cd--;
  else { let n = g.boss && !g.boss.dead ? 6 : 0; for (const e of g.en) if (Math.abs(e.x - p.x) < g.hw && Math.abs(e.y - p.y) < g.hh) n++; if (n >= 6) { d.cd = C.DOL_CD; d.act = 60; g.calm = C.DOL_CALM; g.say = { k: 'calm', t: 100 }; ev(g, 'calm'); fx(g, { k: 'calm', x: p.x, y: p.y, life: 40 }); } }
  if (d.act > 0) d.act--;
}
function place(g, a, r) { g.dol.x = g.p.x + Math.cos(a) * r; g.dol.y = g.p.y + Math.sin(a) * r; }
// night map: a lamp switch turns the light on for a while and dazzles the robots
function lamps(g) {
  if (g.M.hazard !== 'dark') return; if (g.lit > 0) g.lit--;
  if (!g.lamp) { if (--g.lampT <= 0) { const a = rnd(g) * TAU; g.lamp = { x: g.p.x + Math.cos(a) * 105, y: g.p.y + Math.sin(a) * 90, t: 0 }; ev(g, 'tick'); } return; }
  const l = g.lamp; l.t++;
  if (Math.hypot(l.x - g.p.x, l.y - g.p.y) > 380) { g.lamp = null; g.lampT = 200; return; }
  if ((l.x - g.p.x) ** 2 + (l.y - g.p.y) ** 2 < 260) { g.lamp = null; g.lampT = C.LAMP_EVERY; g.lit = C.LIT; g.say = { k: 'lamp', t: 110 }; ev(g, 'found'); fx(g, { k: 'flash', x: l.x, y: l.y, life: 14 }); for (const e of g.en) e.slow = Math.max(e.slow || 0, 150); }
}
export function options(g) {
  const pool = [];
  for (const id of g.team) if (g.f[id].lv < MAX_LV) pool.push({ k: 'f', id, lv: g.f[id].lv + 1, w: g.f[id].lv === MAX_LV - 1 ? 4 : 3 });
  for (const id in PASSIVE) if (g.pas[id] < PASSIVE[id].max) pool.push({ k: 'p', id, lv: g.pas[id] + 1, w: id === 'kimbap' && g.p.hp <= 2 ? 4 : 1.7 });
  return pool;
}
function roll(g) {
  const pool = options(g), out = [];
  while (out.length < 3 && pool.length) { let s = pool.reduce((a, o) => a + o.w, 0) * rnd(g), i = 0; while (i < pool.length - 1 && (s -= pool[i].w) > 0) i++; out.push(pool.splice(i, 1)[0]); }
  if (!out.length) out.push({ k: 'x', id: 'heal' });
  g.choices = out; ev(g, 'level');
}
export function reroll(g) { if (g.rerolls > 0 && g.choices) { g.rerolls--; roll(g); return true; } return false; }
export function choose(g, i) {
  const o = g.choices && g.choices[i]; if (!o) return;
  if (o.k === 'f') g.f[o.id].lv = o.lv;
  else if (o.k === 'p') { g.pas[o.id] = o.lv; if (o.id === 'kimbap') { g.p.maxHp++; g.p.hp = Math.min(g.p.maxHp, g.p.hp + 2); } }
  else g.p.hp = Math.min(g.p.maxHp, g.p.hp + 1);
  g.ups--; g.choices = null; g.p.inv = Math.max(g.p.inv, 40);
  if (g.ups > 0) roll(g);
}

// ---------- bosses ----------
function startBoss(g) {
  const kind = g.endless ? g.bossN % BOSS_SIZE.length : g.M.boss, [x, y] = edge(g, -Math.PI / 2);
  const hp = (g.endless ? 5200 * (1 + g.bossN * 0.75) : g.M.bossHp) * (g.easy ? C.EASY_HP : 1);
  g.bossN++; g.boss = { boss: true, kind, x, y, r: BOSS_SIZE[kind][0], h: BOSS_SIZE[kind][1], hp, max: hp, st: 'in', t: 0, fl: 0, stun: 0, n: 0, face: -1, z: 0, safe: true };
  for (const e of g.en) if (e.kind !== 'elite') { e.dead = true; fx(g, { k: 'pop', x: e.x, y: e.y - 6, life: 18 }); gem(g, e.x, e.y, 1); }
  g.esh = []; g.haz = []; g.cars = []; g.say = { k: 'boss', t: 170 }; ev(g, 'bossin'); g.shake = 14;
}
function bossDown(g, b) {
  b.dead = true; g.off++; g.shake = 22; g.esh = []; g.haz = []; g.cars = []; b.fakes = null; b.sink = 0; b.fade = 0; ev(g, 'bossdown');
  for (let i = 0; i < 9; i++) fx(g, { k: 'boom', x: b.x + (rnd(g) - 0.5) * 50, y: b.y - 14 + (rnd(g) - 0.5) * 40, r: 18 + rnd(g) * 16, life: 18, t: -i * 7 });
  if (g.endless) { g.boss = null; g.items.push({ k: 'gift', x: b.x, y: b.y, t: 0 }, { k: 'snack', x: b.x + 18, y: b.y, t: 0 }); for (let i = 0; i < 12; i++) gem(g, b.x + (rnd(g) - 0.5) * 60, b.y + (rnd(g) - 0.5) * 60, 5); return; }
  for (const e of g.en) { e.dead = true; fx(g, { k: 'pop', x: e.x, y: e.y - 6, life: 20 }); }
  g.en = []; g.state = 'win'; g.winT = 1;
}
function boss(g) {
  const b = g.boss, p = g.p; if (b.dead) return;
  b.t++; if (b.fl > 0) b.fl--; if (b.stun > 0) b.stun--;
  const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), rage = b.hp < b.max * 0.5, sp = g.easy ? 0.85 : 1;
  const go = (s) => { b.st = s; b.t = 0; }, walk = (v) => { b.x += dx / d * v; b.y += dy / d * v; b.face = dx > 0 ? 1 : -1; };
  if (b.st === 'in') { walk(1.3); if (b.t > 70 || d < 80) { b.safe = false; go('walk'); } }
  else if (b.kind === 0) { // giant cleaning robot: aim, charge, dizzy
    if (b.st === 'walk') { walk(0.55 * sp); if (b.t > (rage ? 70 : 110)) { b.a = a; go('aim'); addHaz(g, { k: 'l', x: b.x, y: b.y, a, w: 26, half: 250, warn: rage ? 44 : 56, on: 1, look: 'mark', boss: true, soft: true }); ev(g, 'warn'); } }
    else if (b.st === 'aim') { if (b.t > (rage ? 44 : 56)) { go('charge'); ev(g, 'dash'); } }
    else if (b.st === 'charge') { b.x += Math.cos(b.a) * 4.4; b.y += Math.sin(b.a) * 4.4; b.face = Math.cos(b.a) > 0 ? 1 : -1; if (b.t % 3 === 0) fx(g, { k: 'puff', x: b.x, y: b.y, life: 14 }); if (b.t > 52) { b.n++; if (rage && b.n % 2) { b.a = Math.atan2(p.y - b.y, p.x - b.x); go('aim'); addHaz(g, { k: 'l', x: b.x, y: b.y, a: b.a, w: 26, half: 250, warn: 44, on: 1, look: 'mark', boss: true, soft: true }); } else { b.stun = 95; go('dizzy'); for (let i = 0; i < 10; i++) eshot(g, b.x, b.y - 10, i / 10 * TAU, 1.05); ev(g, 'pound'); g.shake = 8; } } }
    else if (b.st === 'dizzy') { if (b.t > 95) { for (let i = 0; i < 4; i++) spawn(g, 'mini', b.x + (i - 1.5) * 14, b.y + 12); go('walk'); } }
  } else if (b.kind === 1) { // snow plow: snowball fans and big jumps
    if (b.st === 'walk') { walk(0.5 * sp); if (b.t > (rage ? 60 : 90)) go(b.n++ % 2 ? 'jump' : 'throw'); }
    else if (b.st === 'throw') { if (b.t % 40 === 24) { const n = rage ? 6 : 4; for (let i = 0; i < n; i++) eshot(g, b.x, b.y - 12, a + (i - (n - 1) / 2) * 0.24, 1.5 * sp, 'snow'); ev(g, 'throw'); } if (b.t > (rage ? 125 : 92)) go('walk'); }
    else if (b.st === 'jump') { if (b.t === 1) { b.x0 = b.x; b.y0 = b.y; b.x1 = p.x + p.fx * 14; b.y1 = p.y + p.fy * 14; b.air = true; addHaz(g, { k: 'c', x: b.x1, y: b.y1, r: 36, warn: 58, on: 6, look: 'slam', boss: true }); ev(g, 'spring'); }
      const u = b.t / 58; b.z = Math.sin(Math.min(1, u) * Math.PI) * 84; b.x = b.x0 + (b.x1 - b.x0) * Math.min(1, u); b.y = b.y0 + (b.y1 - b.y0) * Math.min(1, u);
      if (u >= 1) { b.z = 0; b.air = false; g.shake = 12; const n = rage ? 10 : 8; for (let i = 0; i < n; i++) eshot(g, b.x, b.y - 4, (i + 0.5) / n * TAU, 1.1 * sp, 'snow'); b.j = (b.j || 0) + 1; if (rage && b.j % 2) go('jump'); else { b.stun = 90; go('dizzy'); } } }
    else if (b.st === 'dizzy' && b.t > 90) go('walk');
  } else if (b.kind === 3) { // sprinkler: water spirals, then a slide over the wet floor
    if (b.st === 'walk') { walk(0.5 * sp); if (b.t > (rage ? 55 : 80)) go(b.n++ % 2 ? 'splash' : 'spray'); }
    else if (b.st === 'spray') { if (b.t > 20 && b.t % (rage ? 9 : 11) === 0) { const k = rage ? 4 : 3; for (let i = 0; i < k; i++) eshot(g, b.x, b.y - 16, b.t * 0.045 * (b.n % 4 < 2 ? 1 : -1) + i / k * TAU, 1.12 * sp, 'drop'); if (b.t % 3 === 0) ev(g, 'water'); } if (b.t > 170) go('walk'); }
    else if (b.st === 'splash') { if (b.t === 1) for (let i = 0; i < 3; i++) addHaz(g, { k: 'c', x: p.x + (i ? (rnd(g) - 0.5) * 150 : 0), y: p.y + (i ? (rnd(g) - 0.5) * 130 : 0), r: 48, warn: 34, on: 330, look: 'wet' }); if (b.t === 44) { b.a = a; addHaz(g, { k: 'l', x: b.x, y: b.y, a, w: 26, half: 260, warn: 46, on: 1, look: 'mark', boss: true, soft: true }); ev(g, 'warn'); } if (b.t > 90) { go('slide'); ev(g, 'dash'); } }
    else if (b.st === 'slide') { b.x += Math.cos(b.a) * 4.7; b.y += Math.sin(b.a) * 4.7; b.face = Math.cos(b.a) > 0 ? 1 : -1; if (b.t % 7 === 0) { eshot(g, b.x, b.y - 6, b.a + 1.57, 0.8, 'drop'); eshot(g, b.x, b.y - 6, b.a - 1.57, 0.8, 'drop'); } if (b.t > 54) { b.stun = 105; go('dizzy'); g.shake = 8; ev(g, 'pound'); } }
    else if (b.st === 'dizzy' && b.t > 105) go('walk');
  } else if (b.kind === 4) { // giant vacuum cleaner: pulls everything in, then bursts
    if (b.st === 'walk') { walk(0.62 * sp); if (b.t > (rage ? 70 : 95)) go(b.n++ % 2 ? 'dust' : 'suck'); }
    else if (b.st === 'suck') {
      if (b.t === 1) ev(g, 'warn'); if (b.t % 14 === 0 && b.t > 40) ev(g, 'wind');
      if (b.t > 40) { const f = (g.easy ? 0.6 : 0.74) * Math.min(1, (b.t - 40) / 30); p.x -= dx / d * f; p.y -= dy / d * f; for (const q of g.gems) { q.x += (b.x - q.x) * 0.012; q.y += (b.y - q.y) * 0.012; } for (const e of g.en) if (e.kind !== 'elite') { const ex = b.x - e.x, ey = b.y - e.y, l = Math.hypot(ex, ey) || 1; if (l < 190) { e.x += ex / l * 1.5; e.y += ey / l * 1.5; if (l < 16) { e.dead = true; g.off++; fx(g, { k: 'puff', x: e.x, y: e.y, life: 14 }); gem(g, e.x, e.y, ENEMY[e.kind].xp); } } } }
      if (b.t > 200) { const n = rage ? 16 : 12; for (let i = 0; i < n; i++) eshot(g, b.x, b.y - 10, i / n * TAU, 1.15 * sp, 'dust'); g.shake = 10; ev(g, 'boom'); b.stun = 115; go('dizzy'); }
    } else if (b.st === 'dust') { if (b.t % 34 === 18) { const n = rage ? 6 : 4; for (let i = 0; i < n; i++) eshot(g, b.x, b.y - 10, a + (i - (n - 1) / 2) * 0.27, 1.4 * sp, 'dust'); ev(g, 'throw'); } if (b.t > 110) { if (rage) for (let i = 0; i < 4; i++) spawn(g, 'mini', b.x + (i - 1.5) * 14, b.y + 12); go('walk'); } }
    else if (b.st === 'dizzy' && b.t > 115) go('walk');
  } else if (b.kind === 5) { // broken rocket: jumps, falling stars, flaming rush
    if (b.st === 'walk') { walk(0.55 * sp); if (b.t > (rage ? 50 : 75)) go(['launch', 'rain', 'rush'][b.n++ % 3]); }
    else if (b.st === 'launch') {
      const k = rage ? 4 : 3, gap = 64; if (b.t === 1) { b.air = true; ev(g, 'spring'); }
      for (let i = 0; i < k; i++) if (b.t === 36 + i * gap) { b.x1 = p.x + p.fx * 18; b.y1 = p.y + p.fy * 18; addHaz(g, { k: 'c', x: b.x1, y: b.y1, r: 32, warn: 56, on: 6, look: 'slam', boss: true }); }
      const u = b.t < 36 ? b.t / 36 : 1 - Math.max(0, ((b.t - 36) % gap) - 42) / 14; b.z = 210 * Math.max(0, Math.min(1, u)); if (b.t >= 36) { b.x = b.x1; b.y = b.y1; if ((b.t - 36) % gap === 56) { g.shake = 10; const n = rage ? 7 : 6; for (let i = 0; i < n; i++) eshot(g, b.x, b.y - 4, i / n * TAU + 0.2, 1 * sp); } if ((b.t - 36) % gap > 56) b.z = 0; }
      if (b.t >= 36 + (k - 1) * gap + 58) { b.z = 0; b.air = false; b.stun = 100; go('dizzy'); }
    } else if (b.st === 'rain') { if (b.t === 10) { const n = rage ? 7 : 5; for (let i = 0; i < n; i++) addHaz(g, { k: 'c', x: p.x + (i ? (rnd(g) - 0.5) * 190 : 0), y: p.y + (i ? (rnd(g) - 0.5) * 170 : 0), r: 23, warn: 66 + i * 13, on: 6, look: 'meteor', boss: true }); ev(g, 'warn'); } if (b.t > 140) go('walk'); }
    else if (b.st === 'rush') { if (b.t === 1) { b.a = a; addHaz(g, { k: 'l', x: b.x, y: b.y, a, w: 24, half: 280, warn: 46, on: 1, look: 'mark', boss: true, soft: true }); ev(g, 'warn'); } if (b.t > 46) { b.x += Math.cos(b.a) * 5; b.y += Math.sin(b.a) * 5; if (b.t % 8 === 0) addHaz(g, { k: 'c', x: b.x, y: b.y, r: 9, warn: 0, on: 90, look: 'fire', boss: true }); } if (b.t > 100) { b.stun = 95; go('dizzy'); } }
    else if (b.st === 'dizzy' && b.t > 100) go('walk');
  } else if (b.kind === 6) { // sand castle robot: digs and jumps out below the player, throws sand, calls a wave
    if (b.st === 'walk') { walk(0.52 * sp); if (b.t > (rage ? 58 : 82)) go(['dig', 'throw', 'wave'][b.n++ % 3]); }
    else if (b.st === 'dig') {
      const k = rage ? 3 : 2, L = 118, u = (b.t - 1) % L, i = Math.floor((b.t - 1) / L);
      if (b.t === 1) { b.air = true; ev(g, 'water'); }
      if (i < k) {
        b.sink = u < 18 ? u / 18 : u < 100 ? 1 : Math.max(0, 1 - (u - 100) / 5);
        if (u >= 18 && u < 62) { walk(1.75 * sp); if (u % 6 === 0) fx(g, { k: 'puff', x: b.x, y: b.y, life: 14 }); }
        if (u === 62) { addHaz(g, { k: 'c', x: b.x, y: b.y, r: 35, warn: 40, on: 5, look: 'slam', boss: true }); ev(g, 'warn'); }
        if (u === 102) { g.shake = 11; const n = rage ? 9 : 7; for (let j = 0; j < n; j++) eshot(g, b.x, b.y - 6, (j + i * 0.5) / n * TAU, 1.1 * sp, 'sand'); }
      } else { b.sink = 0; b.air = false; b.stun = 105; go('dizzy'); }
    }
    else if (b.st === 'throw') { if (b.t % 30 === 16) { const n = rage ? 6 : 4; for (let i = 0; i < n; i++) eshot(g, b.x, b.y - 14, a + (i - (n - 1) / 2) * 0.27, 1.4 * sp, 'sand'); ev(g, 'throw'); } if (b.t > (rage ? 118 : 90)) go('walk'); }
    else if (b.st === 'wave') { if (b.t === 1) tide(g, Math.round(a / (Math.PI / 2)) * Math.PI / 2); if (b.t === 74) { const n = rage ? 13 : 10; for (let i = 0; i < n; i++) eshot(g, b.x, b.y - 14, i / n * TAU, 1.15 * sp, 'sand'); ev(g, 'throw'); } if (b.t > 130) go('walk'); }
    else if (b.st === 'dizzy' && b.t > 105) go('walk');
  } else if (b.kind === 7) { // claw machine: the claw follows and drops, prize capsules, bumper cars
    if (b.st === 'walk') { walk(0.5 * sp); if (b.t > (rage ? 55 : 80)) go(['claw', 'caps', 'cars'][b.n++ % 3]); }
    else if (b.st === 'claw') {
      const k = rage ? 4 : 3, L = 80, u = (b.t - 1) % L, i = Math.floor((b.t - 1) / L); if (b.t === 1) { b.cx = b.x; b.cy = b.y; ev(g, 'tick'); }
      if (i < k) {
        if (u < 42) { const ex = p.x + p.fx * 12 - b.cx, ey = p.y + p.fy * 12 - b.cy, l = Math.hypot(ex, ey) || 1, v = Math.min(l, 2.5 * sp); b.cx += ex / l * v; b.cy += ey / l * v; b.cz = 1; }
        if (u === 42) { addHaz(g, { k: 'c', x: b.cx, y: b.cy, r: 29, warn: 30, on: 5, look: 'slam', boss: true }); ev(g, 'warn'); }
        if (u >= 60) b.cz = u < 72 ? 1 - (u - 60) / 12 : Math.min(1, (u - 72) / 8); if (u === 72) g.shake = 9;
      } else { b.cz = 0; b.stun = 105; go('dizzy'); }
    }
    else if (b.st === 'caps') { if (b.t === 20 || b.t === 52 || (rage && b.t === 84)) { const n = rage ? 12 : 10; for (let i = 0; i < n; i++) eshot(g, b.x, b.y - 18, (i + b.t / 64) / n * TAU, (b.t === 52 ? 1.35 : 0.95) * sp, 'cap'); ev(g, 'throw'); } if (b.t > (rage ? 125 : 95)) go('walk'); }
    else if (b.st === 'cars') { if (b.t === 1) { const n = rage ? 4 : 3, q = ((rnd(g) * 4) | 0) * Math.PI / 2; for (let i = 0; i < n; i++) callCar(g, q, (i - (n - 1) / 2) * 60, 74 + i * 12); ev(g, 'warn'); } if (b.t > 135) go('walk'); }
    else if (b.st === 'dizzy' && b.t > 105) { b.cx = undefined; go('walk'); }
  } else if (b.kind === 8) { // space captain: jumps through space, copies itself, opens a black hole
    if (b.st === 'walk') { walk(0.6 * sp); if (b.t > (rage ? 50 : 74)) go(['blink', 'copy', 'hole'][b.n++ % 3]); }
    else if (b.st === 'blink') {
      const k = rage ? 4 : 3, L = 74, u = (b.t - 1) % L, i = Math.floor((b.t - 1) / L); if (b.t === 1) { b.air = true; ev(g, 'warp'); }
      if (i < k) {
        b.fade = u < 14 ? u / 14 : u < 52 ? 1 : Math.max(0, 1 - (u - 52) / 6);
        if (u === 15) { const q = rnd(g) * TAU; b.x = p.x + p.fx * 10 + Math.cos(q) * 34; b.y = p.y + p.fy * 10 + Math.sin(q) * 30; addHaz(g, { k: 'c', x: b.x, y: b.y, r: 30, warn: 40, on: 5, look: 'slam', boss: true }); ev(g, 'tick'); }
        if (u === 55) { g.shake = 9; ev(g, 'warp'); const n = rage ? 9 : 7; for (let j = 0; j < n; j++) eshot(g, b.x, b.y - 8, (j + i * 0.5) / n * TAU, 1.12 * sp); }
      } else { b.fade = 0; b.air = false; b.stun = 100; go('dizzy'); }
    }
    else if (b.st === 'copy') {
      const k = rage ? 3 : 2;
      if (b.t === 1) { b.air = true; ev(g, 'warp'); } if (b.t < 16) b.fade = b.t / 16;
      if (b.t === 16) { const q = rnd(g) * TAU, at = (i) => ({ x: p.x + Math.cos(q + i * 2.094) * 92, y: p.y + Math.sin(q + i * 2.094) * 80 }), m = at(0); b.x = m.x; b.y = m.y; b.fakes = [at(1), at(2)]; }
      if (b.t > 16 && b.t <= 30) { b.fade = Math.max(0, 1 - (b.t - 16) / 14); if (b.t === 30) b.air = false; }
      for (let i = 0; i < k; i++) if (b.t === 44 + i * 84) { for (const o of [b, ...(b.fakes || [])]) addHaz(g, { k: 'l', x: o.x, y: o.y - 6, a: Math.atan2(p.y - o.y + 6, p.x - o.x), w: 9, half: 280, warn: 56, on: 14, look: 'laser', boss: true }); ev(g, 'warn'); }
      if (b.t > 44 + k * 84) { for (const o of b.fakes || []) fx(g, { k: 'puff', x: o.x, y: o.y - 10, life: 18 }); b.fakes = null; b.stun = 95; go('dizzy'); }
    }
    else if (b.st === 'hole') { if (b.t === 1) addHaz(g, { k: 'c', x: p.x + Math.cos(a) * 60, y: p.y + Math.sin(a) * 60, r: 100, warn: 66, on: 170, look: 'well' }); if (b.t > 70 && b.t % 44 === 0) { const n = rage ? 11 : 8; for (let i = 0; i < n; i++) eshot(g, b.x, b.y - 14, (i + b.t / 88) / n * TAU, 1.1 * sp); ev(g, 'laser'); } if (b.t > 225) go('walk'); }
    else if (b.st === 'dizzy' && b.t > 100) go('walk');
  } else { // runaway star machine: turning beams, bolt rings, helpers
    if (b.st === 'walk') { if (d > 70) walk(0.45 * sp); if (b.t > (rage ? 60 : 85)) go(['beam', 'ring', 'call'][b.n++ % 3]); }
    else if (b.st === 'beam') { const on = 230; if (b.t === 1) { const k = rage ? 3 : 2, s = (b.n % 2 ? 1 : -1) * (rage ? 0.0098 : 0.0085) * sp; for (let i = 0; i < k; i++) addHaz(g, { k: 'l', x: b.x, y: b.y, a: a + 0.9 + i / k * TAU, w: 8, half: 260, warn: 62, on, spin: s, look: 'laser', boss: true, own: b }); } if (b.t > 62 + on) { b.stun = 90; go('dizzy'); } }
    else if (b.st === 'ring') { if (b.t % 30 === 16) { const n = rage ? 14 : 11; for (let i = 0; i < n; i++) eshot(g, b.x, b.y - 14, (i + (b.t > 40 ? 0.5 : 0)) / n * TAU, 1.2 * sp); ev(g, 'laser'); } if (b.t > (rage ? 110 : 80)) go('walk'); }
    else if (b.st === 'call') { if (b.t === 20) { const k = rage ? 7 : 5; for (let i = 0; i < k; i++) spawn(g, i % 2 ? 'mini' : 'hop', b.x + Math.cos(i / k * TAU) * 34, b.y + Math.sin(i / k * TAU) * 34, { born: 30 }); ev(g, 'build'); } if (b.t > 60) go('walk'); }
    else if (b.st === 'dizzy' && b.t > 90) go('walk');
  }
  if (!b.air && b.st !== 'in' && b.stun <= 0 && d < b.r + 4) hurt(g);
}

function fxStep(g) {
  for (const q of g.fx) q.t++;
  g.fx = g.fx.filter((q) => q.t < q.life);
  for (const q of g.num) q.t++;
  g.num = g.num.filter((q) => q.t < 34);
  if (g.say && --g.say.t <= 0) g.say = null;
}
