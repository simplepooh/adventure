// Race rules. Deterministic: 60 steps a second, own random numbers. No drawing, no sound (events go to g.ev).
import { build, place, height, RAMP_LEN } from './track.js?v=74bcb47e';
export const DT = 1 / 60, LAPS = 3, PI2 = Math.PI * 2, COUNT = 210;
export const FRIENDS = ['gombi', 'tai', 'luna', 'pani', 'goldie'], ROBOTS = ['sweep', 'hard', 'buzz'];
// sp: top speed, ac: how fast it gets there, tn: steering, wt: weight
export const CHARS = {
  gombi: { sp: 1.012, ac: 0.9, tn: 0.97, wt: 1.3 }, tai: { sp: 1.02, ac: 0.94, tn: 0.94, wt: 1.1 }, luna: { sp: 0.995, ac: 1.02, tn: 1.1, wt: 0.85 }, pani: { sp: 0.99, ac: 1.14, tn: 1.04, wt: 0.85 }, goldie: { sp: 1.005, ac: 1.06, tn: 0.99, wt: 1 },
  sweep: { sp: 1, ac: 1, tn: 1, wt: 1 }, hard: { sp: 1.015, ac: 0.88, tn: 0.94, wt: 1.4 }, buzz: { sp: 0.99, ac: 1.12, tn: 1.08, wt: 0.75 } };
export const LEVELS = { easy: { v: 25.5, ai: 0.865, band: 0.09, foe: 0.45 }, normal: { v: 29, ai: 0.905, band: 0.08, foe: 0.8 }, fast: { v: 32, ai: 0.957, band: 0.06, foe: 1.1 } };
export const ITEMS = ['boost', 'kim', 'ball', 'bubble', 'suds', 'rope', 'dol'];
export const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrap = (a) => { while (a > Math.PI) a -= PI2; while (a < -Math.PI) a += PI2; return a; };
export const isBot = (c) => ROBOTS.includes(c);
export function newRace(o) { // o: track, mirror, level, mode 'race' | 'time', humans [{c, assist}], cast?, seed, laps
  const T = build(o.track, o.mirror), g = { T, o, mode: o.mode || 'race', lv: LEVELS[o.level || 'normal'], t: 0, rs: (o.seed || 1) >>> 0, ev: [], k: [], shots: [], drops: [], pads: [], laps: o.laps || LAPS, over: 0, calm: 0, calmBy: null, order: [] };
  const hum = o.humans || [], rest = [...FRIENDS, ...ROBOTS].filter((c) => !hum.some((h) => h.c === c)); let grid = hum.map((h) => ({ ...h, human: true }));
  if (g.mode === 'race') { for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rnd(g) * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; } grid = [...rest.slice(0, 8 - hum.length).map((c) => ({ c })), ...grid]; if (hum.length && o.front) grid.reverse(); }
  grid.forEach((q, i) => { const back = 6 + i * 3.4, idx = (T.n - Math.ceil(back / T.st)) % T.n, d = g.mode === 'time' ? 0 : i % 2 ? 3.4 : -3.4, a = place(T, idx, 0, d), st = CHARS[q.c];
    g.k.push({ id: i, c: q.c, st, human: !!q.human, assist: !!q.assist, bot: isBot(q.c), x: a.x, y: a.y, z: a.z, vy: 0, air: false, h: a.h, vh: a.h, v: 0, i: idx, a: 0, d, lap: 0, far: 0, prog: idx * T.st - T.len, steer: 0, dr: 0, drT: 0, drL: 0, hop: 0, turnT: 0, boost: 0, bp: 0, spin: 0, spinK: '', inv: 0, shield: 0, slot: [], uses: 0, use: 0, stars: 0, sp: 0, spK: '', rope: null, ropeT: 0, tow: 0, fall: 0, off: false, wrong: 0, fin: 0, place: i + 1, best: 0, lapT: 0, laps: [], dol: 0, trick: 0, air0: 0, roll: 0, wall: 0, startB: 0, start: 0, squash: 0, hits: 0, passed: 0, drifts: 0,
      ai: { n: rnd(g) * 100, off: (rnd(g) - 0.5) * 5, skill: 0.985 + rnd(g) * 0.03, wait: 0, lane: 0, slot: grid.length - i }, warn: 0, capT: 0, ghostT: 0 }); });
  g.stars = T.stars.map((s) => ({ ...place(T, s.i, 0, s.d), i: s.i, d: s.d, off: 0 })); g.caps = [];
  if (g.mode === 'race') for (const i of T.caps) { const c = Math.floor(T.w * 0.75 / 1.5); for (let j = -2; j <= 2; j++) g.caps.push({ ...place(T, i, 0, j * (T.w * 0.75) / 2), i, d: j * T.w * 0.75 / 2, off: 0 }); }
  g.dol = { ...place(T, T.dol.i, 0, T.dol.d), i: T.dol.i, d: T.dol.d, got: false };
  if (g.mode === 'time') for (const k of g.k) k.slot = [{ k: 'kim', n: 3 }];
  g.haz = T.haz.map((h) => ({ ...h, d: 0, down: 0 })); hazards(g); rank(g); return g;
}
export function rnd(g) { g.rs = (g.rs + 0x6D2B79F5) >>> 0; let t = g.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const emit = (g, k, o, x = {}) => { if (g.ev.length < 200) g.ev.push({ k, id: o ? o.id : -1, x: o ? o.x : 0, y: o ? o.y : 0, z: o ? o.z : 0, ...x }); };
export const raceTime = (g) => Math.max(0, g.t - COUNT) / 60;
function hazards(g) {
  const s = g.t / 60;
  for (const h of g.haz) {
    if (h.k === 'press') { const u = (s % h.per) / h.per; h.st = h.ds.map((d, j) => { const q = (u + j / h.ds.length) % 1; return { d: d * h.side, y: q < 0.5 ? 1 : q < 0.62 ? 1 - (q - 0.5) / 0.12 * 0.12 - 0 : q < 0.66 ? 0.88 * (1 - (q - 0.62) / 0.04) : q < 0.8 ? 0 : (q - 0.8) / 0.2, hot: q > 0.64 && q < 0.8, mark: q > 0.42 && q < 0.66 }; }); }
    else if (h.k === 'wave') { const u = (s % h.per) / h.per; h.lv = Math.max(0, Math.sin(u * PI2)) ** 0.8; h.d = g.T.w * (1.35 - 1.25 * h.lv); } // water covers everything to the right of h.d
    else { h.d = Math.sin(s * h.sp + h.t * 40) * h.a * h.side; h.vd = Math.cos(s * h.sp + h.t * 40) * h.a * h.sp * h.side; Object.assign(h, place(g.T, h.i, 0, h.d, h)); if (h.flip > 0) h.flip--; }
  }
}
// ---------- one step ----------
export function update(g, inp) { // inp[id] = { steer -1..1, drift, item, sp, brake }
  g.t++; hazards(g); if (g.calm > 0) g.calm--;
  for (const s of g.stars) if (s.off > 0) s.off--; for (const s of g.caps) if (s.off > 0) s.off--;
  for (const p of g.pads) p.t--; g.pads = g.pads.filter((p) => p.t > 0);
  if (g.t <= COUNT) { if (g.t === COUNT - 180 || g.t === COUNT - 120 || g.t === COUNT - 60) emit(g, 'count', null, { n: (COUNT - g.t) / 60 }); if (g.t === COUNT) emit(g, 'go', null); }
  for (const k of g.k) step(g, k, k.fin ? drive(g, k) : k.human && inp[k.id] ? inp[k.id] : drive(g, k));
  bump(g); shots(g); drops(g); rank(g);
  if (g.over > 0) { if (g.over < 1e6) g.over++; } else if (g.k.filter((k) => k.human).every((k) => k.fin) && g.k.some((k) => k.human)) { g.over = 1; finishRest(g); emit(g, 'over', null); }
  else if (!g.k.some((k) => k.human) && g.k.every((k) => k.fin)) g.over = 1;
}
function boost(g, k, n, p = 0.34, why = '') { if (n > k.boost || p > k.bp) { k.boost = Math.max(k.boost, n); k.bp = Math.max(k.bp, p); } k.v = Math.max(k.v, g.lv.v * 0.8); emit(g, 'boost', k, { why }); }
export function spinOut(g, k, kind, by) {
  if (k.fin || k.fall || k.inv > 0 || k.spin > 0) return false;
  if (k.shield > 0) { k.shield = 0; k.inv = 50; emit(g, 'pop', k); return false; }
  if (k.sp > 0 && k.spK !== 'pani') return false;
  k.spin = k.bot ? 82 : 56; k.spinK = kind; k.inv = k.spin + 75; k.v *= 0.45; k.dr = 0; k.drT = 0; k.boost = 0; k.bp = 0; k.rope = null; k.stars = Math.max(0, k.stars - 2); k.hits++; if (kind === 'press') k.squash = 60; emit(g, 'hit', k, { kind, by: by === undefined ? -1 : by }); return true;
}
function step(g, k, c) {
  const T = g.T, L = g.lv; k.steer += clamp(clamp(c.steer || 0, -1, 1) - k.steer, -0.16, 0.16);
  if (g.t <= COUNT) { // start boost: press when the light turns green
    if (k.human) { if ((c.drift && !k.pd) || (c.item && !k.pi)) k.startB = g.t; } else if (g.t === COUNT) k.start = rnd(g) < 0.5 ? 1 : 0;
    if (k.human && g.t === COUNT && k.startB >= COUNT - 24) k.start = 1; if (g.t === COUNT && k.start) { boost(g, k, 55, 0.3, 'start'); } k.pd = c.drift; k.pi = c.item; return;
  }
  if (k.human && !k.fin && !k.start && g.t <= COUNT + 14 && ((c.drift && !k.pd) || (c.item && !k.pi))) { k.start = 1; boost(g, k, 55, 0.3, 'start'); }
  for (const n of ['inv', 'shield', 'sp', 'warn', 'use', 'squash', 'wall', 'trick', 'capT']) if (k[n] > 0) k[n]--;
  if (k.fall) { k.fall++; k.vy -= 30 * DT; k.y += k.vy * DT; k.x += Math.sin(k.vh) * k.v * DT; k.z += Math.cos(k.vh) * k.v * DT; k.v *= 0.985; if (k.fall > 62) rescue(g, k); lapClock(g, k); return; }
  const slow = g.calm > 0 && k.id !== g.calmBy ? 0.62 : 1;
  // ---- steering and drifting
  let st = k.steer; const f = T.f[k.i], sp01 = clamp(k.v / 12, 0, 1), want = c.drift && !k.pd;
  if (k.assist && !k.air && !k.spin) { const j = (k.i + Math.round((5 + k.v * 0.36) / T.st)) % T.n, dl = clamp(k.d, -T.w * 0.62, T.w * 0.62), q = place(T, j, 0, dl), e = wrap(Math.atan2(q.x - k.x, q.z - k.z) - k.vh), n = clamp(-e * 2.6, -1, 1), out = Math.abs(k.d) > T.w * 0.62; st = clamp(st * 0.8 + n * (out ? 0.9 : 0.62), -1, 1); }
  let held = c.drift; if (k.assist && !k.dr && Math.abs(k.steer) > 0.75 && !c.drift) { k.turnT++; if (k.turnT > 26) held = true; } else if (!k.dr) k.turnT = 0; if (k.assist && k.dr && k.turnT > 26 && k.steer * k.dr > 0.3) held = true;
  if (k.spin > 0) { k.spin--; k.v *= 0.972; k.dr = 0; }
  else {
    if (want && !k.air) { k.hop = 10; k.vyh = 0; emit(g, 'hop', k); }
    if (want && k.air && k.trick === 0 && k.airT > 2 && k.airBig) { k.trick = 40; k.trickOk = true; emit(g, 'trick', k); }
    if (k.hop > 0) k.hop--;
    if (held && !k.dr && !k.air && k.v > L.v * 0.45 && Math.abs(k.steer) > 0.3 && k.hop < 6) { k.dr = Math.sign(k.steer); k.drT = 0; k.drL = 0; k.drifts++; emit(g, 'drift', k); }
    if (k.dr) {
      if (!held || k.v < L.v * 0.4) { const lv = k.drL; k.dr = 0; k.turnT = 0; if (lv) { boost(g, k, [0, 36, 62, 96][lv], [0, 0.26, 0.32, 0.36][lv], 'drift' + lv); } k.drL = 0; k.drT = 0; }
      else if (!k.air) { k.drT += 0.75 + 0.5 * Math.max(0, k.steer * k.dr); const n = k.drT > 150 ? 3 : k.drT > 88 ? 2 : k.drT > 40 ? 1 : 0; if (n > k.drL) { k.drL = n; emit(g, 'charge', k, { n }); } }
    }
    const base = 1.18 * k.st.tn * sp01, turn = k.dr ? k.dr * (0.86 + 0.62 * clamp(st * k.dr, -1, 1)) * k.st.tn : st * base * (k.v > L.v * 1.12 ? 0.86 : 1);
    k.h = wrap(k.h - turn * (k.air ? 0.35 : 1) * DT * (L.v / 29) ** 0.5);
  }
  const grip = k.air ? 0.04 : f.ice && k.sp <= 0 ? 0.045 : k.dr ? 0.13 : 0.3; k.vh = wrap(k.vh + wrap(k.h - k.vh) * grip);
  // ---- speed
  if (k.boost > 0) k.boost--; else k.bp = 0; const off = !k.air && Math.abs(k.d) > T.w + 0.4; k.off = off;
  let top = L.v * k.st.sp * slow; if (!k.human || k.fin) top *= k.aiTop || 1; if (off && k.boost <= 0 && k.sp <= 0) top *= 0.52; if (k.sp > 0 && k.spK === 'luna') top *= 1.12;
  if (k.dr) top *= 0.985; if (c.brake) top = 0; if (k.fin) top *= 0.82; if (k.boost > 0) top *= 1 + k.bp; if (k.tow > 60) top *= 1.07; if (k.wet) top *= 0.62;
  const acc = 13.5 * k.st.ac; if (!k.spin) { if (k.v < top) k.v = Math.min(top, k.v + (acc * clamp(1.25 - k.v / top, 0.22, 1) + (k.boost > 0 ? 34 : 0)) * DT); else k.v += (top - k.v) * (c.brake ? 0.035 : off ? 0.055 : 0.03); }
  if (k.rope) { const t = k.rope, dp = t.prog - k.prog; k.ropeT--; if (k.ropeT <= 0 || dp < 5 || t.fall) { k.rope = null; boost(g, k, 30, 0.3, 'rope'); } else k.v = Math.max(k.v, Math.min(L.v * 1.65, k.v + 44 * DT)); }
  // ---- moving over the track
  let mx = Math.sin(k.vh) * k.v, mz = Math.cos(k.vh) * k.v; if (!k.air) for (const b of T.belts) if (within(T, k.i, b.i0, b.i1) && k.d > b.d0 && k.d < b.d1) { mx += T.tx[k.i] * b.v; mz += T.tz[k.i] * b.v; k.belt = b.v; }
  k.x += mx * DT; k.z += mz * DT; locate(g, k);
  const wall = T.W - 1.1, op = T.f[k.i].open || (g.T.f[k.i].gap && k.y < height(T, k.i, k.a, 0) - 0.4);
  if (Math.abs(k.d) > wall && !(T.f[k.i].open && !k.assist)) {
    const s = Math.sign(k.d), ov = Math.abs(k.d) - wall; k.x += T.tz[k.i] * s * ov; k.z -= T.tx[k.i] * s * ov; k.d = s * wall; const e = wrap(k.vh - T.h[k.i]); // e > 0 = towards the left
    if (e * s < 0) { const hit = Math.abs(Math.sin(e)); k.vh = wrap(T.h[k.i] + e * -0.25 * 0 + s * 0.05); k.h = wrap(k.h + wrap(k.vh - k.h) * 0.5); if (k.wall === 0 && hit > 0.18) { k.v *= 1 - hit * 0.5; emit(g, 'wall', k, { p: hit }); } else k.v *= 0.996; k.wall = 14; if (hit > 0.35) { k.dr = 0; k.drL = 0; } }
  }
  // ---- height: ground, ramps, jumps, falling
  const gy = height(T, k.i, k.a, k.d), hole = T.f[k.i].gap || (T.f[k.i].open && Math.abs(k.d) > T.w + 0.9);
  let ry = 0, onR = null; for (const r of T.ramps) { const u = ((k.i - r.i + T.n) % T.n) * T.st + k.a; if (u < RAMP_LEN && Math.abs(k.d) <= T.w) { ry = r.h * (u / RAMP_LEN) ** 1.4; onR = r; } }
  const grav = T.def.low ? 17 : 26;
  if (k.air) { k.airT++; k.vy -= grav * DT; k.y += k.vy * DT; if (k.y <= gy + ry && k.vy <= 0 && !hole) { const big = k.airBig, fallV = -k.vy; k.y = gy + ry; k.air = false; k.vy = 0; emit(g, 'land', k, { big: fallV }); if (k.spQ === 'gombi') { k.spQ = ''; pound(g, k); } if (k.trickOk) { k.trickOk = false; boost(g, k, 44, 0.3, 'trick'); } else if (big) k.v *= 0.99; k.airBig = false; } else if (hole && k.y < gy - 1.6) drop(g, k); }
  else if (hole) { if (T.f[k.i].gap || Math.abs(k.d) > T.w + 0.9) drop(g, k); }
  else if (k.ramp && !onR) { jump(g, k, 8.6 * (T.def.low ? 1.08 : 1) + k.ramp.h * 0.6); k.ramp = null; k.y = Math.max(k.y, gy + 0.3); }
  else { k.y = gy + ry; k.ramp = onR && k.v > 5 ? onR : null; }
  if (!k.air && !k.fall) for (const p of T.tramp) if (Math.abs(k.d - p.d) < 2.7 && near(T, k, p.i, 2.6)) { jump(g, k, 12.5); emit(g, 'spring', k); boost(g, k, 30, 0.25, 'spring'); }
  // ---- things on the road
  if (!k.air) { for (const p of T.pads) if (Math.abs(k.d - p.d) < 2.6 && near(T, k, p.i, 3) && k.boost < 40) boost(g, k, 58, 0.36, 'pad'); for (const p of g.pads) if (Math.abs(k.d - p.d) < 2.8 && near(T, k, p.i, 3)) { if (k.bot) spinOut(g, k, 'pad', p.by); else if (k.boost < 40) boost(g, k, 58, 0.36, 'pad'); } }
  k.wet = false; for (const h of g.haz) {
    if (h.k === 'wave') { if (within(T, k.i, h.i0, h.i1) && h.lv > 0.05 && !k.air) { const s = h.side, dd = k.d * s; if (dd > h.d) { k.wet = k.boost <= 0 && k.sp <= 0; const pu = -s * 2.2 * h.lv * DT; k.x -= T.tz[k.i] * pu; k.z += T.tx[k.i] * pu; } } continue; }
    const di = ((h.i - k.i + T.n + 20) % T.n) - 20; if (Math.abs(di) > 6) continue; const al = di * T.st - k.a;
    if (h.k === 'press') { for (const p of h.st) if (p.hot && Math.abs(k.d - p.d) < 2.9 && Math.abs(al) < 2.4 && !k.air) spinOut(g, k, 'press'); }
    else if (!(h.flip > 0) && Math.hypot(k.d - h.d, al) < 2.3 && k.y < h.y + 2.2) { if (k.boost > 0 && k.bp > 0.3 || k.sp > 0 || k.shield > 0) { h.flip = 240; emit(g, 'flip', h, { hk: h.k }); if (k.shield > 0 && k.sp <= 0 && k.boost <= 0) { k.shield = 0; emit(g, 'pop', k); } } else if (spinOut(g, k, 'haz')) h.flip = 60; } }
  for (const s of g.stars) if (!s.off && Math.abs(s.i - k.i) < 5 && k.y < s.y + 3 && (k.x - s.x) ** 2 + (k.z - s.z) ** 2 < 4.4) { s.off = 60 * 7; if (k.stars < 10) { k.stars++; if (k.stars === 10) emit(g, 'ready', k); } emit(g, 'star', k); }
  for (const s of g.caps) if (!s.off && Math.abs(s.i - k.i) < 5 && k.y < s.y + 3 && (k.x - s.x) ** 2 + (k.z - s.z) ** 2 < 4.8 && k.capT === 0) { s.off = 60 * 4; k.capT = 40; if (k.slot.length < 2 && !k.fin) { const it = roll(g, k); k.slot.push(it); k.roll = 45; emit(g, 'item', k, { it: it.k }); } else emit(g, 'cap', k); }
  if (k.roll > 0) k.roll--;
  if (k.human && !g.dol.got && !k.fin && Math.abs(g.dol.i - k.i) < 5 && (k.x - g.dol.x) ** 2 + (k.z - g.dol.z) ** 2 < 9) { g.dol.got = true; k.dolGot = true; calm(g, k); emit(g, 'dol', k, { found: true }); }
  if (c.item && !k.pi && k.slot.length && k.roll <= 0 && !k.spin && !k.fin && k.use === 0) useItem(g, k); if (c.sp && !k.ps && k.stars >= 10 && !k.spin && !k.fin && !k.air) special(g, k); k.pd = c.drift; k.pi = c.item; k.ps = c.sp;
  if (k.sp > 0 && k.spK === 'tai') { k.boost = Math.max(k.boost, 2); k.bp = 0.42; }
  // ---- driving close behind another one
  let tow = false; if (k.v > L.v * 0.7) for (const o of g.k) if (o !== k && !o.fall) { const dx = o.x - k.x, dz = o.z - k.z, al = dx * Math.sin(k.vh) + dz * Math.cos(k.vh); if (al > 2 && al < 12 && Math.abs(dx * Math.cos(k.vh) - dz * Math.sin(k.vh)) < 1.6) { tow = true; break; } } k.tow = tow ? Math.min(100, k.tow + 1) : Math.max(0, k.tow - 3); if (k.tow === 60 && tow) emit(g, 'tow', k);
  if (!k.fin && k.human) { const e = Math.abs(wrap(k.vh - T.h[k.i])); k.wrong = e > 2 && k.v > 4 ? k.wrong + 1 : 0; if (k.wrong > 150) { k.wrong = 0; rescue(g, k); } }
  lapClock(g, k);
}
const near = (T, k, i, m) => Math.abs((((k.i - i + T.n + 30) % T.n) - 30) * T.st + k.a) < m;
const within = (T, i, a, b) => (a <= b ? i >= a && i <= b : i >= a || i <= b);
function jump(g, k, v) { k.air = true; k.airT = 0; k.airBig = true; k.vy = v; k.hop = 0; emit(g, 'jump', k); }
function drop(g, k) { if (k.sp > 0 && k.spK === 'luna') { k.vy = 9; k.air = true; k.airT = 0; return; } k.fall = 1; k.air = false; k.dr = 0; k.drL = 0; k.vy = Math.min(k.vy, 0); k.rope = null; emit(g, 'fall', k); }
function rescue(g, k) { const T = g.T; let i = k.i; while (T.f[i].gap || T.f[(i + 3) % T.n].gap) i = (i + 1) % T.n; if (k.fall && T.f[k.i].gap) i = (i + 2) % T.n; const d = clamp(k.d, -T.w * 0.4, T.w * 0.4), q = place(T, i, 0, d); const back = (((k.i - i + T.n * 1.5) % T.n) - T.n / 2); k.i = i; k.a = 0; k.d = d; Object.assign(k, { x: q.x, y: q.y, z: q.z, h: q.h, vh: q.h, v: g.lv.v * 0.35, vy: 0, fall: 0, air: false, airBig: false, trickOk: false, inv: 110, spin: 0, wrong: 0 }); if (back > T.n / 4) k.lap++; progress(g, k); emit(g, 'rescue', k); }
function locate(g, k) { const T = g.T; for (let q = 0; q < 12; q++) { const dx = k.x - T.x[k.i], dz = k.z - T.z[k.i], al = dx * T.tx[k.i] + dz * T.tz[k.i]; if (al >= T.st) { const j = (k.i + 1) % T.n, bx = k.x - T.x[j], bz = k.z - T.z[j]; if (bx * T.tx[j] + bz * T.tz[j] < 0) { k.a = T.st * 0.999; k.d = -dx * T.tz[k.i] + dz * T.tx[k.i]; return; } k.i = j; if (j === 0) k.lap++; } else if (al < 0) { if (k.i === 0) k.lap--; k.i = (k.i + T.n - 1) % T.n; if (q > 8) break; } else { k.a = al; k.d = -dx * T.tz[k.i] + dz * T.tx[k.i]; return; } } const dx = k.x - T.x[k.i], dz = k.z - T.z[k.i]; k.a = clamp(dx * T.tx[k.i] + dz * T.tz[k.i], 0, T.st * 0.999); k.d = -dx * T.tz[k.i] + dz * T.tx[k.i]; }
const progress = (g, k) => { k.prog = (k.lap - 1) * g.T.len + k.i * g.T.st + k.a; };
function lapClock(g, k) {
  progress(g, k); const done = Math.floor(k.prog / g.T.len); if (!k.fin && done > k.far) { k.far = done; const t = raceTime(g), l = t - k.lapT; k.laps.push(l); k.lapT = t; if (!k.best || l < k.best) k.best = l; if (done >= g.laps) { k.fin = t; k.finP = 1 + g.k.filter((o) => o !== k && o.fin).length; k.slot = []; emit(g, 'fin', k, { p: k.finP }); } else emit(g, 'lap', k, { n: done + 1 }); }
}
function finishRest(g) { const now = raceTime(g), rest = g.k.filter((k) => !k.fin).sort((a, b) => b.prog - a.prog); let last = now; for (const k of rest) { const left = g.laps * g.T.len - k.prog; last = Math.max(last + 0.12, now + left / (g.lv.v * 0.93)); k.fin = last; k.finP = 1 + g.k.filter((o) => o !== k && o.fin && o.finP).length; k.est = true; } }
function rank(g) { g.order = [...g.k].sort((a, b) => (a.fin && b.fin ? a.finP - b.finP : a.fin ? -1 : b.fin ? 1 : b.prog - a.prog)); g.order.forEach((k, i) => { if (k.place > i + 1 && !k.fin) k.passed++; k.place = i + 1; }); }
// ---------- karts touching ----------
function bump(g) {
  const a = g.k; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const p = a[i], q = a[j]; if (p.fall || q.fall || Math.abs(p.y - q.y) > 2) continue; const dx = q.x - p.x, dz = q.z - p.z, d2 = dx * dx + dz * dz; if (d2 > 5.3 || d2 < 1e-6) continue;
    const d = Math.sqrt(d2), ov = 2.3 - d, nx = dx / d, nz = dz / d, wp = p.st.wt * (p.sp > 0 ? 4 : 1), wq = q.st.wt * (q.sp > 0 ? 4 : 1), s = wp + wq; p.x -= nx * ov * wq / s; p.z -= nz * ov * wq / s; q.x += nx * ov * wp / s; q.z += nz * ov * wp / s; locate(g, p); locate(g, q);
    if (p.sp > 0 && p.spK !== 'pani' && q.bot) spinOut(g, q, 'special', p.id); if (q.sp > 0 && q.spK !== 'pani' && p.bot) spinOut(g, p, 'special', q.id);
    if (!p.bumpT || g.t - p.bumpT > 20) { p.bumpT = g.t; emit(g, 'bump', p, { o: q.id }); } } }
// ---------- items ----------
function roll(g, k) {
  const r = k.place / g.k.length, bots = g.k.filter((o) => o.bot && !o.fin), ahead = bots.some((o) => o.prog > k.prog && o.prog < k.prog + 90), behind = bots.some((o) => o.prog < k.prog && o.prog > k.prog - 90);
  if (k.bot) { const u = rnd(g); return u < 0.34 * g.lv.foe ? { k: 'broom', n: 1 } : u < 0.62 ? { k: 'oil', n: 1 } : u < 0.82 ? { k: 'boost', n: 1 } : { k: 'bubble', n: 1 }; }
  const w = r <= 0.26 ? { bubble: 4, suds: behind ? 4 : 0, boost: 2, ball: ahead ? 3 : 0, kim: 0.5 } : r <= 0.63 ? { boost: 4, ball: ahead ? 4 : 0, rope: 2.5, bubble: 2, suds: behind ? 1.5 : 0, kim: 2 } : { boost: 2.5, kim: 4, rope: 3, ball: ahead ? 2 : 0, dol: k.place >= 5 ? 2.4 : 0 };
  let s = 0; for (const n in w) s += w[n]; let u = rnd(g) * s; for (const n in w) { u -= w[n]; if (u <= 0) return { k: n, n: n === 'kim' ? 3 : 1 }; } return { k: 'boost', n: 1 };
}
function calm(g, k) { g.calm = 210; g.calmBy = k.id; boost(g, k, 40, 0.2, 'dol'); }
const aim = (g, k) => g.k.filter((o) => o !== k && !o.fin && !o.fall && o.prog > k.prog + 6 && o.prog < k.prog + 95).sort((a, b) => a.prog - b.prog)[0] || null;
function useItem(g, k) {
  const it = k.slot[0]; k.use = 12; if (it.k !== 'dol') emit(g, 'use', k, { it: it.k });
  switch (it.k) {
    case 'boost': boost(g, k, 84, 0.38, 'item'); break; case 'kim': boost(g, k, 50, 0.33, 'kim'); break; case 'bubble': k.shield = 60 * 9; break;
    case 'ball': throwBall(g, k, 0); break; case 'suds': case 'oil': { const b = place(g.T, k.i, k.a, k.d); g.drops.push({ k: it.k, i: k.i, d: k.d, x: b.x - Math.sin(k.vh) * 3.4, y: b.y, z: b.z - Math.cos(k.vh) * 3.4, by: k.id, bot: k.bot, t: 60 * 26, arm: 18 }); if (g.drops.length > 14) g.drops.shift(); break; }
    case 'rope': { const t = aim(g, k); if (t) { k.rope = t; k.ropeT = 110; } else boost(g, k, 70, 0.36, 'item'); break; } case 'dol': calm(g, k); emit(g, 'dol', k, {}); break;
    case 'broom': { const t = aim(g, k); g.shots.push({ k: 'broom', x: k.x, y: k.y + 1, z: k.z, i: k.i, a: k.a, d: k.d, by: k.id, bot: true, to: t ? t.id : -1, v: g.lv.v * 1.55, t: 60 * 6, h: k.vh }); break; } default: break;
  }
  if (--it.n <= 0) k.slot.shift();
}
function throwBall(g, k, off) { g.shots.push({ k: 'ball', x: k.x, y: k.y + 0.9, z: k.z, i: k.i, a: k.a, d: k.d, dd: off * 9, by: k.id, bot: k.bot, to: -1, v: Math.max(k.v, g.lv.v) + 21, t: 60 * 5, h: k.vh }); }
function pound(g, k) { emit(g, 'pound', k); boost(g, k, 60, 0.36, 'special'); for (const o of g.k) if (o.bot && (o.x - k.x) ** 2 + (o.z - k.z) ** 2 < 18 * 18 && !o.air) spinOut(g, o, 'pound', k.id); for (const h of g.haz) if (h.x !== undefined && (h.x - k.x) ** 2 + (h.z - k.z) ** 2 < 18 * 18) h.flip = 240; g.shots = g.shots.filter((s) => !(s.bot && (s.x - k.x) ** 2 + (s.z - k.z) ** 2 < 20 * 20)); }
function special(g, k) {
  k.stars = 0; k.spK = k.c; k.used = (k.used || 0) + 1; emit(g, 'special', k);
  switch (k.c) { case 'gombi': k.sp = 80; jump(g, k, 13); k.airBig = false; k.spQ = 'gombi'; k.v = Math.max(k.v, g.lv.v); break; case 'tai': k.sp = 150; break; case 'luna': k.sp = 270; k.boost = Math.max(k.boost, 40); k.bp = 0.3; break;
    case 'pani': k.sp = 20; for (let q = 1; q <= 4; q++) { const i = (k.i + Math.round((6 + q * 17) / g.T.st)) % g.T.n; if (!g.T.f[i].gap) g.pads.push({ i, d: clamp(g.T.line[i] * 0.7 + k.d * 0.3, -g.T.w + 2.5, g.T.w - 2.5), t: 60 * 14, by: k.id }); } boost(g, k, 40, 0.3, 'special'); break;
    case 'goldie': k.sp = 30; for (const o of [-1, -0.5, 0, 0.5, 1]) throwBall(g, k, o); boost(g, k, 95, 0.36, 'special'); break; default: break; }
}
function shots(g) {
  const T = g.T; for (const s of g.shots) { s.t--; const to = s.to >= 0 ? g.k[s.to] : null; if (to && (to.fin || to.fall)) s.to = -1;
    if (s.k === 'broom' && to) { const gap = to.prog - ((s.lapP = s.lapP === undefined ? g.k[s.by].prog : s.lapP)); s.d += clamp(to.d - s.d, -7 * DT, 7 * DT); if (to.human && gap < 50) to.warn = 3; } else if (s.k === 'ball') { let b = null, bd = 30; for (const o of g.k) if (o.bot !== s.bot && !o.fin) { const al = (((o.i - s.i + T.n) % T.n)) * T.st; if (al < bd) { bd = al; b = o; } } s.d += b ? clamp(b.d - s.d, -9 * DT, 9 * DT) : (s.dd || 0) * DT; }
    s.d = clamp(s.d, -T.W + 1, T.W - 1); s.a += s.v * DT; if (s.lapP !== undefined) s.lapP += s.v * DT; while (s.a >= T.st) { s.a -= T.st; s.i = (s.i + 1) % T.n; } const p = place(T, s.i, s.a, s.d); s.h = p.h; s.x = p.x; s.z = p.z; s.y = p.y + (s.k === 'ball' ? 0.8 + Math.abs(Math.sin(s.t * 0.17)) * 1.5 : 1);
    for (const o of g.k) if (o.id !== s.by && s.t > 0 && !o.fall && (o.x - s.x) ** 2 + (o.z - s.z) ** 2 < 5 && Math.abs(o.y - s.y) < 3.4) { if (s.k === 'ball' ? o.bot !== s.bot : !o.bot) { spinOut(g, o, s.k, s.by); s.t = 0; } }
    for (const h of g.haz) if (s.t > 0 && h.x !== undefined && !(h.flip > 0) && (h.x - s.x) ** 2 + (h.z - s.z) ** 2 < 6) { h.flip = 240; s.t = 0; emit(g, 'flip', h, { hk: h.k }); }
    if (s.t <= 0) emit(g, 'puff', null, { x: s.x, y: s.y, z: s.z }); }
  g.shots = g.shots.filter((s) => s.t > 0);
}
function drops(g) { for (const s of g.drops) { s.t--; if (s.arm > 0) s.arm--; else for (const o of g.k) if (s.t > 0 && !o.air && !o.fall && (s.bot ? !o.bot : o.bot) && (o.x - s.x) ** 2 + (o.z - s.z) ** 2 < 4.6 && Math.abs(o.y - s.y) < 2) { spinOut(g, o, s.k, s.by); s.t = 0; } } g.drops = g.drops.filter((s) => s.t > 0); }
// ---------- computer drivers ----------
export function drive(g, k, o = {}) {
  const T = g.T, A = k.ai, look = 7 + k.v * 0.5, j = (k.i + Math.round(look / T.st)) % T.n, out = { steer: 0, drift: false, item: false, sp: false, brake: false };
  if (g.t <= COUNT) return out; const s = g.t / 60 + A.n;
  let want = T.line[j] * (o.line === undefined ? 0.85 : o.line) + A.off * 0.55 + Math.sin(s * 0.5) * 1.1;
  // hop aside for things ahead
  const see = (i, d, r) => { const al = ((i - k.i + T.n) % T.n) * T.st; if (al > 2 && al < 34 && Math.abs(want - d) < r) want = d + (want >= d ? r : -r) * (Math.abs(d) > T.w * 0.5 ? (d > 0 ? (want >= d ? -1 : 1) : (want >= d ? 1 : -1)) : 1); };
  if (!o.blind) { for (const h of g.haz) { if (h.k === 'press') { const al = ((h.i - k.i + T.n) % T.n) * T.st, eta = al / Math.max(8, k.v); if (al < 45 && al > 1) { let b = 0, bs = -9; h.st.forEach((p, q) => { const u = (((g.t / 60 + eta) % h.per) / h.per + q / 3) % 1, sc = u < 0.55 ? 1 - u : u > 0.86 ? 0.4 : -1; const v = sc - Math.abs(p.d - k.d) * 0.03; if (v > bs) { bs = v; b = p.d; } }); want = b; } } else if (h.k === 'wave') { if (within(T, j, h.i0, h.i1)) want = Math.min(want * h.side, 1) * h.side - h.side * 3; } else if (!(h.flip > 0)) { const al = ((h.i - k.i + T.n) % T.n) * T.st; if (al < 40 && al > 1) { const eta = al / Math.max(8, k.v), fd = Math.sin((g.t / 60 + eta) * h.sp + h.t * 40) * h.a * h.side; if (Math.abs(want - fd) < 3.6) want = fd + (fd > 0 ? -4.2 : 4.2); } } }
    for (const q of g.drops) if (q.bot !== k.bot) see(q.i, q.d, 2.8); }
  let bestP = null; if (!o.noPads) for (const p of [...T.pads, ...(k.bot ? [] : g.pads)]) { const al = ((p.i - k.i + T.n) % T.n) * T.st; if (al < 45 && al > 3 && Math.abs(p.d - k.d) < 6 && (!bestP || al < bestP)) { bestP = al; want = p.d; } }
  if (k.slot.length < 2 && !bestP) for (const c of g.caps) if (!c.off) { const al = ((c.i - k.i + T.n) % T.n) * T.st; if (al < 40 && al > 4 && Math.abs(c.d - want) < 2.4) { want = c.d; break; } }
  const lim = T.w - 1.6; want = clamp(want, -lim, lim); const q = place(T, j, 0, want), e = wrap(Math.atan2(q.x - k.x, q.z - k.z) - k.vh); out.steer = clamp(-e * 2.7, -1, 1) ;
  // drifting in long bends
  const kk = T.ks[(k.i + Math.round((4 + k.v * 0.25) / T.st)) % T.n], good = o.drift === undefined ? 0.021 : o.drift; if (k.dr) out.drift = kk * k.dr > 0.007 && k.drT < 156 && !(out.steer * k.dr < -0.75) && Math.abs(k.d) < T.w - 0.5; else out.drift = Math.abs(kk) > good && Math.sign(kk) === Math.sign(out.steer) && Math.abs(out.steer) > 0.32 && Math.abs(k.d) < T.w - 1.5 && !k.pd;
  if (k.air && k.airBig && !k.trickOk && (A.wait & 7) === 0) out.drift = !k.pd;
  // items
  if (--A.wait <= 0 && k.slot.length && !k.pi) { const it = k.slot[0].k, straight = Math.abs(kk) < 0.012; let go = false; if (it === 'boost' || it === 'kim') go = straight && k.boost <= 0; else if (it === 'ball') go = g.k.some((x) => x.bot !== k.bot && x.prog > k.prog + 4 && x.prog < k.prog + 60) && straight || rnd(g) < 0.05; else if (it === 'suds' || it === 'oil') go = g.k.some((x) => x.bot !== k.bot && x.prog < k.prog - 3 && x.prog > k.prog - 35); else if (it === 'broom') go = !!aim(g, k) && rnd(g) < 0.5; else go = true; A.wait = go ? 90 + rnd(g) * 200 : 12; out.item = go; }
  if (k.stars >= 10 && Math.abs(kk) < 0.015) out.sp = true;
  // staying near the people who play
  if (!o.fair) { const hs = g.k.filter((x) => x.human && !x.fin); let top = (g.lv.ai - (T.def.ez || 0)) * A.skill * (k.bot ? 1.004 : 1); if (hs.length) { const lead = Math.max(...hs.map((x) => x.prog)), last = Math.min(...hs.map((x) => x.prog)), ref = hs.length > 1 ? (lead + last) / 2 : lead, dp = k.prog - ref - (A.slot - 4) * 7; top *= 1 - clamp(dp / 130, -1, 1) * g.lv.band; } k.aiTop = top; } else k.aiTop = 1;
  return out;
}
