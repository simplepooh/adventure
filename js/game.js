// Deterministic fixed-step simulation (plan T1): update(g, input) only.
import { T } from './tuning.js?v=1ec5c5a5';
import { buildLevel } from './levels.js?v=1ec5c5a5';
import { sfx } from './audio.js?v=1ec5c5a5';

const EPS = 0.001;
const TS = T.TILE;
const B = T.BOSS, B2 = T.BOSS2, B3 = T.BOSS3;

function rnd(g) {
  g.seed = (g.seed * 1664525 + 1013904223) >>> 0;
  return g.seed / 4294967296;
}

// had = the star pieces of this stage that were collected in an earlier run (their numbers)
export function newGame(stage = 0, assist = false, had = []) {
  const L = buildLevel(stage);
  let si = 0; const old = new Set(had);
  for (const e of L.ents) if (e.type === 'star') { e.si = si++; e.old = old.has(e.si); }
  const g = {
    L, stage, theme: L.theme, seed: 12345, frame: 0, time: 0, state: 'play', paused: false, shake: 0,
    cam: { x: 0 }, parts: [], trail: [], bolts: [], shots: [], waves: [], sweep: null, solids: [], hint: -1,
    stars: 0, starTotal: L.ents.filter((e) => e.type === 'star').length,
    dol: false, dolTotal: L.ents.filter((e) => e.type === 'dol').length, retries: 0,
    toast: null, toastT: 0, banner: null, bannerT: 0, clearT: 0,
    cp: { x: L.start.x, y: L.start.y }, safe: { x: L.start.x, y: L.start.y },
    boss: L.ents.find((e) => e.type === 'boss') || null,
    saved: false, news: [], union: 0, assist, maxHp: assist ? 5 : T.HP, fails: 0, offer: false, offered: false,
  };
  g.p = {
    x: L.start.x, y: L.start.y, vx: 0, vy: 0, face: 1, ci: 0,
    onGround: false, coyote: 0, jbuf: 0, usedAir: false, airDash: 1,
    dashT: 0, dashCd: 0, pound: 0, spinT: 0, gliding: false, pushing: false, ride: null,
    inv: 0, hurtT: 0, hp: g.maxHp, swapT: 0, landT: 0, runDist: 0, noCut: false, deadT: 0, hangT: 0, hangUsed: false, fJump: 0,
  };
  for (const e of L.ents) {
    if (e.type === 'robot') { e.dir = -1; e.offT = 0; }
    if (e.type === 'drone') { e.bx = e.x; e.by = e.y; e.offT = 0; }
    if (e.type === 'crate') { e.hx = e.x; e.hy = e.y; e.vy = 0; }
    if (e.type === 'hopper') { e.offT = 0; e.hx = e.x; e.onG = true; }
    if (e.type === 'boss') { e.kind = e.kind || 0; if (e.kind === 1) { e.w = B2.w; e.h = B2.h; e.hp = B2.hp; e.sink = 0; e.n = 0; } else if (e.kind === 2) { e.w = 80; e.h = 44; e.hp = B3.hp; e.x = L.w * TS / 2; e.y = 60; e.ex = e.x; e.ey = 60; e.sw = 0; e.bt = 0; e.rt = 0; e.side = 0; e.cool = 0; } else { e.w = B.w; e.h = B.h; e.hp = B.hp; } }
  }
  g.cam.x = Math.max(0, Math.min(L.w * TS - T.W, g.p.x - T.W / 2));
  return g;
}

function burst(g, x, y, n, cols, spd = 2, life = 24, grav = 0.15) {
  for (let i = 0; i < n; i++) {
    const a = rnd(g) * Math.PI * 2, s = spd * (0.4 + rnd(g) * 0.6);
    g.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.5, life: life * (0.6 + rnd(g) * 0.4), col: cols[(rnd(g) * cols.length) | 0], grav, size: rnd(g) > 0.6 ? 2 : 1 });
  }
}
function dust(g, x, y, n = 4) {
  for (let i = 0; i < n; i++) g.parts.push({ x: x + (rnd(g) - 0.5) * 8, y: y - 1, vx: (rnd(g) - 0.5) * 1.2, vy: -rnd(g) * 0.6, life: 12 + rnd(g) * 8, col: '#e8dcc8', grav: 0, size: 2 });
}
function toast(g, key, t = 120) { g.toast = key; g.toastT = t; }
function banner(g, key, t = 200) { g.banner = key; g.bannerT = t; }

function breakTile(g, tx, ty) {
  const ch = g.L.at(tx, ty);
  g.L.set(tx, ty, '.');
  burst(g, tx * TS + 8, ty * TS + 8, 10, ch === 'X' ? ['#b9a79a', '#7d6a5e', '#d2c3b8'] : ['#b08968', '#8a6a4c', '#d0aa84'], 2.6, 30, 0.2);
  g.shake = Math.max(g.shake, 5);
  sfx('break');
}

function swapTo(g, ci) {
  const p = g.p;
  if (ci === p.ci || p.deadT > 0) return;
  p.ci = ci; p.swapT = T.SWAP_T;
  p.dashT = 0; p.pound = 0; p.spinT = 0; p.gliding = false;
  if (!p.onGround && !p.hangUsed) { p.hangT = T.SWAP_HANG; p.hangUsed = true; } // float after a mid-air swap
  burst(g, p.x, p.y - 12, 8, ['#ffffff', '#ffe37a'], 1.6, 14, 0);
  sfx('swap');
}

function hurt(g, dir) {
  const p = g.p;
  if (p.inv > 0 || p.deadT > 0 || g.state !== 'play') return;
  p.hp--; p.inv = T.INVULN; p.hurtT = T.HURT_T;
  p.vx = -dir * 2.2; p.vy = -3; p.noCut = true;
  p.dashT = 0; p.pound = 0; p.spinT = 0; p.hangT = 0;
  g.shake = Math.max(g.shake, 6);
  sfx('hurt');
  if (p.hp <= 0) { p.deadT = 40; g.retries++; g.fails++; }
}

// Where to stand after a fall: on the ground the player left, at least SAFE_EDGE tiles from a pit, spikes
// or a moving floor. On a small island: its middle.
function safeX(g, x, ty) {
  const L = g.L, tx = Math.floor(x / TS), M = Math.ceil(T.SAFE_EDGE) + 1;
  const floor = (cx) => { const c = L.at(cx, ty); return (c === '#' || c === '=' || c === 'I') && L.at(cx, ty - 1) !== '^'; };
  const side = (d) => { // distance to the edge in tiles; a wall is not an edge
    for (let k = 1; k <= M; k++) { if (L.solid(tx + d * k, ty - 1)) return { n: k, wall: true }; if (!floor(tx + d * k)) return { n: k, wall: false }; }
    return { n: 99, wall: true };
  };
  const l = side(-1), r = side(1), need = T.SAFE_EDGE * TS;
  let lo = l.wall ? -Infinity : (tx - l.n + 1) * TS + need, hi = r.wall ? Infinity : (tx + r.n) * TS - need;
  if (lo > hi) { // too narrow for both margins
    const a = (tx - l.n + 1) * TS, b = (tx + r.n) * TS;
    return (a + b) / 2;
  }
  if (l.n < 99 && l.wall) lo = Math.max(lo, (tx - l.n + 1) * TS + T.HW + 1);
  if (r.n < 99 && r.wall) hi = Math.min(hi, (tx + r.n) * TS - T.HW - 1);
  if (lo > hi) return l.wall ? lo : hi; // between a wall and an edge: beside the wall
  return Math.max(lo, Math.min(hi, x));
}

// Falling twice into the same wide gap: a helper platform appears there and stays.
function pitFall(g, x) {
  for (const e of g.L.ents) {
    if (e.type !== 'aid' || e.on || x < e.from * TS - 8 || x > (e.to + 1) * TS + 8) continue;
    if (++e.n < T.AID_FALLS) continue;
    e.on = true;
    for (let i = 0; i < e.w; i++) { g.L.set(e.tx + i, e.ty, '='); burst(g, (e.tx + i) * TS + 8, e.ty * TS + 4, 5, ['#ffe37a', '#ffffff'], 1.8, 26, 0); }
    toast(g, 'aidOn', 170); sfx('found');
  }
}

function resetPuzzle(g) {
  for (const e of g.L.ents) {
    if (e.type === 'crate') { e.x = e.hx; e.y = e.hy; e.vy = 0; }
    if (e.type === 'door' && !(e.latch && e.open >= 1)) { e.open = 0; e.timer = 0; }
  }
}

function respawn(g, full) {
  const p = g.p, at = full ? g.cp : g.safe;
  p.x = at.x; p.y = at.y; p.vx = 0; p.vy = 0;
  p.dashT = 0; p.pound = 0; p.spinT = 0; p.hurtT = 0; p.deadT = 0; p.ride = null;
  p.inv = T.INVULN;
  if (full) { p.hp = g.maxHp; resetPuzzle(g); }
  burst(g, p.x, p.y - 12, 10, ['#ffffff', '#bfe3ff'], 1.6, 16, 0);
}

// R key / pause menu: back to the checkpoint, puzzle pieces reset (soft-lock escape, LD5)
export function setAssist(g, on) {
  g.assist = on; g.maxHp = on ? 5 : T.HP;
  g.p.hp = on ? g.maxHp : Math.min(g.p.hp, g.maxHp);
}

export function retryFromCheckpoint(g) {
  if (g.state !== 'play') return;
  g.retries++;
  if (g.boss) resetBoss(g);
  respawn(g, true);
  sfx('swap');
}

function startAbility(g) {
  const p = g.p, C = T.chars[p.ci];
  if (p.hurtT > 0) return;
  if (C.id === 'tai') {
    if (p.dashCd <= 0 && (p.onGround || p.airDash > 0)) {
      if (!p.onGround) p.airDash--;
      p.dashT = C.dashT; p.dashCd = C.dashCd; p.vy = 0;
      sfx('dash');
    }
  } else if (C.id === 'gombi') {
    if (!p.pound) {
      if (p.onGround) { p.vy = -T.POUND_HOP; p.pound = 1; p.noCut = true; p.onGround = false; p.coyote = 0; p.ride = null; }
      else { p.pound = 2; p.vy = T.POUND_V; }
    }
  } else if (C.id === 'luna') {
    if (p.spinT <= 0) { p.spinT = T.SPIN_T; sfx('spin'); }
  }
}

function killEnemy(g, e) {
  e.alive = false; e.offT = 50;
  burst(g, e.x, e.y - 6, 8, ['#ffe37a', '#ffffff', '#9aa3b2'], 2, 18, 0.1);
  sfx('stomp');
}

function landPound(g, ty) {
  const p = g.p, L = g.L;
  let broke = false;
  if (ty !== undefined) {
    const x0 = Math.floor((p.x - 12) / TS), x1 = Math.floor((p.x + 12) / TS);
    for (let tx = x0; tx <= x1; tx++) if (L.at(tx, ty) === 'V') { breakTile(g, tx, ty); broke = true; }
  }
  g.shake = Math.max(g.shake, 7);
  sfx('pound');
  p.poundAt = g.frame;
  dust(g, p.x - 8, p.y, 5); dust(g, p.x + 8, p.y, 5);
  for (const e of L.ents) {
    if ((e.type === 'robot' || e.type === 'drone') && e.alive && Math.abs(e.x - p.x) < T.POUND_R && Math.abs(e.y - p.y) < 14) killEnemy(g, e);
    if (e.type === 'hopper' && e.alive && Math.abs(e.x - p.x) < T.POUND_R && Math.abs(e.y - p.y) < 14) killEnemy(g, e);
    if (e.type === 'button' && Math.abs(e.x - p.x) < 14 && Math.abs(e.y - p.y) < 6) pressButton(g, e);
    if (e.type === 'bbutton' && !e.used && e.up >= 1 && Math.abs(e.x - p.x) < 15 && Math.abs(e.y - p.y) < 6 && g.boss && g.boss.phase === 2) { e.used = true; e.shotT = 24; sfx('cp'); boss3Damage(g, g.boss); }
    if (e.type === 'icicle' && (e.st === 'idle' || e.st === 'wobble') && (g.boss || Math.abs(e.x - p.x) < T.POUND_SHAKE)) { e.st = 'fall'; e.vy = 0; }
  }
  const bo = g.boss;
  if (bo && bo.st === 'shell' && Math.abs(bo.x - p.x) < B.reach && Math.abs(bo.y - p.y) < 20) bossDamage(g, bo);
  return broke;
}

function pressButton(g, e) {
  e.downT = 30;
  sfx('cp');
  for (const o of g.L.ents) {
    if (o.id !== e.id) continue;
    if (e.target === 'door' && o.type === 'door') { o.timer = e.time; o.tmax = e.time; }
    if (e.target === 'plat' && o.type === 'plat' && !o.active) { o.active = true; toast(g, 'platOn', 100); }
    if (e.target === 'fan' && o.type === 'fan' && o.off) { o.off = false; toast(g, 'fanOn', 100); }
  }
}

// ---------- dynamic solids: crates and closed doors ----------
function doorBox(e) {
  const bottom = e.y - e.h * e.open;
  return { x0: e.x - 8, x1: e.x + 8, y0: e.y - e.h, y1: bottom, e };
}
function crateBox(e) { return { x0: e.x - 8, x1: e.x + 8, y0: e.y - 16, y1: e.y, e }; }

function rebuildSolids(g) {
  g.solids = [];
  for (const e of g.L.ents) {
    if (e.type === 'door' && e.open < 0.98) g.solids.push(doorBox(e));
    else if (e.type === 'crate') g.solids.push(crateBox(e));
  }
}
function solidAtPoint(g, x, y, skip) {
  for (const s of g.solids) if (s.e !== skip && x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1) return s;
  return null;
}

function pushCrate(g, c, dx) {
  const L = g.L, nx = c.x + dx, dir = Math.sign(dx);
  const edge = nx + dir * 8 - dir * EPS;
  const r0 = Math.floor((c.y - 16) / TS), r1 = Math.floor((c.y - EPS) / TS);
  for (let ty = r0; ty <= r1; ty++) if (L.solid(Math.floor(edge / TS), ty)) return false;
  for (const s of g.solids) {
    if (s.e === c) continue;
    if (nx + 8 > s.x0 && nx - 8 < s.x1 && c.y > s.y0 && c.y - 16 < s.y1) return false;
  }
  c.x = nx;
  return true;
}

function puzzleUpdate(g) {
  const L = g.L, p = g.p;
  // plates and doors
  for (const e of L.ents) {
    if (e.type === 'plate') {
      e.pressed = false;
      for (const c of L.ents) if (c.type === 'crate' && Math.abs(c.x - e.x) < 9 && Math.abs(c.y - e.y) < 3) e.pressed = true;
    } else if (e.type === 'button') {
      if (e.downT > 0) e.downT--;
    }
  }
  for (const e of L.ents) {
    if (e.type !== 'door') continue;
    let want = e.timer > 0;
    if (e.timer > 0) { e.timer--; if (e.timer % 30 === 0 && e.timer > 0) sfx('tick'); }
    for (const pl of L.ents) if (pl.type === 'plate' && pl.id === e.id && pl.pressed) want = true;
    if (e.latch && e.open >= 1) want = true;
    const before = e.open;
    if (want) e.open = Math.min(1, e.open + 1 / 20); else e.open = Math.max(0, e.open - 1 / 30);
    if (before === 0 && e.open > 0) sfx('door');
    if (before < 1 && e.open >= 1 && e.latch) toast(g, 'doorOpen', 90);
  }
  rebuildSolids(g);
  // crates: gravity
  for (const c of L.ents) {
    if (c.type !== 'crate') continue;
    c.vy = Math.min(T.MAXFALL, c.vy + T.GRAV);
    c.y += c.vy;
    const ty = Math.floor((c.y - EPS) / TS);
    let rest = null;
    if (L.solid(Math.floor((c.x - 8) / TS), ty) || L.solid(Math.floor((c.x + 8 - EPS) / TS), ty)) rest = ty * TS;
    for (const s of g.solids) {
      if (s.e === c) continue;
      if (c.x + 8 > s.x0 && c.x - 8 < s.x1 && c.y > s.y0 && c.y - c.vy <= s.y0 + 1) rest = rest === null ? s.y0 : Math.min(rest, s.y0);
    }
    if (rest !== null) { if (c.vy > 2) { sfx('land'); dust(g, c.x, rest, 3); } c.y = rest; c.vy = 0; }
    if (c.y > L.h * TS + 60) { c.x = c.hx; c.y = c.hy; c.vy = 0; burst(g, c.x, c.y - 8, 8, ['#ffffff', '#c98a4a'], 1.5, 16, 0); }
    for (const e of L.ents) {
      if ((e.type === 'robot') && e.alive && Math.abs(e.x - c.x) < 12 && e.y > c.y - 14 && e.y - 12 < c.y && c.y >= e.y - 2) killEnemy(g, e);
    }
  }
  rebuildSolids(g);
  void p;
}

function platsUpdate(g) {
  const p = g.p;
  for (const e of g.L.ents) {
    if (e.type !== 'plat') continue;
    let nx = e.bx, ny = e.by;
    if (e.active && (e.ax || e.ay)) {
      e.t++;
      const u = ((e.t / e.period + e.phase) % 1 + 1) % 1;
      const tri = u < 0.5 ? u * 2 : 2 - u * 2;
      const s = tri * tri * (3 - 2 * tri);
      nx = e.bx + e.ax * s; ny = e.by + e.ay * s;
    }
    e.dx = nx - e.x; e.dy = ny - e.y;
    e.x = nx; e.y = ny;
    if (p.ride === e && p.deadT <= 0) { p.x += e.dx; p.y += e.dy; }
  }
}

// ---------- player ----------
function moveX(g) {
  const p = g.p, L = g.L;
  p.x += p.vx;
  if (p.x < T.HW) { p.x = T.HW; p.vx = 0; }
  const y0 = Math.floor((p.y - T.HH) / TS), y1 = Math.floor((p.y - EPS) / TS);
  if (p.vx > 0) {
    const tx = Math.floor((p.x + T.HW - EPS) / TS);
    let hit = false;
    for (let ty = y0; ty <= y1; ty++) {
      if (!L.solid(tx, ty)) continue;
      if (p.dashT > 0 && L.at(tx, ty) === 'X') { breakTile(g, tx, ty); continue; }
      hit = true;
    }
    if (hit) { p.x = tx * TS - T.HW; p.vx = 0; p.dashT = 0; }
  } else if (p.vx < 0) {
    const tx = Math.floor((p.x - T.HW) / TS);
    let hit = false;
    for (let ty = y0; ty <= y1; ty++) {
      if (!L.solid(tx, ty)) continue;
      if (p.dashT > 0 && L.at(tx, ty) === 'X') { breakTile(g, tx, ty); continue; }
      hit = true;
    }
    if (hit) { p.x = (tx + 1) * TS + T.HW; p.vx = 0; p.dashT = 0; }
  }
  p.pushing = false;
  for (const s of g.solids) {
    if (!(p.x + T.HW > s.x0 && p.x - T.HW < s.x1 && p.y > s.y0 + 0.01 && p.y - T.HH < s.y1 - 0.01)) continue;
    const dirTo = (s.x0 + s.x1) / 2 > p.x ? 1 : -1;
    if (s.e.type === 'crate' && T.chars[p.ci].id === 'gombi' && p.onGround && !p.pound && Math.sign(p.vx) === dirTo) {
      const pen = dirTo > 0 ? p.x + T.HW - s.x0 : s.x1 - (p.x - T.HW);
      if (pushCrate(g, s.e, dirTo * pen)) {
        s.x0 = s.e.x - 8; s.x1 = s.e.x + 8;
        p.pushing = true;
        if (g.frame % 14 === 0) { dust(g, s.e.x - dirTo * 8, s.e.y, 1); sfx('push'); }
        continue;
      }
    }
    if (dirTo > 0) p.x = s.x0 - T.HW; else p.x = s.x1 + T.HW;
    if (Math.sign(p.vx) === dirTo) p.vx = 0;
    p.dashT = 0;
  }
}

function moveY(g) {
  const p = g.p, L = g.L;
  const wasGround = p.onGround;
  const prevFeet = p.y;
  p.onGround = false; p.ride = null;
  p.y += p.vy;
  const x0 = Math.floor((p.x - T.HW) / TS), x1 = Math.floor((p.x + T.HW - EPS) / TS);
  if (p.vy >= 0) {
    let sup = null;
    const ty = Math.floor((p.y - EPS) / TS);
    for (let tx = x0; tx <= x1; tx++) if (L.solid(tx, ty)) sup = { y: ty * TS, ty };
    for (const s of g.solids) {
      if (p.x + T.HW > s.x0 && p.x - T.HW < s.x1 && p.y > s.y0 && prevFeet <= s.y0 + 1.01 && s.y1 - s.y0 > 2) {
        if (!sup || s.y0 < sup.y) sup = { y: s.y0 };
      }
    }
    for (const e of L.ents) {
      if (e.type !== 'plat') continue;
      if (p.x + T.HW > e.x && p.x - T.HW < e.x + e.w && p.y >= e.y && prevFeet <= e.y - e.dy + 1.01) {
        if (!sup || e.y < sup.y) sup = { y: e.y, plat: e };
      }
    }
    if (sup) {
      p.y = sup.y;
      if (p.pound === 2) {
        const broke = landPound(g, sup.ty);
        if (broke) {
          let still = false;
          for (let tx = x0; tx <= x1; tx++) if (L.solid(tx, sup.ty)) still = true;
          if (!still) { p.vy = T.POUND_V * 0.6; return; }
        }
        p.pound = 0; p.landT = 8;
      } else if (!wasGround && p.vy > 1.5) {
        p.landT = 5; dust(g, p.x, p.y, 3); sfx('land');
      }
      p.vy = 0; p.onGround = true; p.noCut = false; p.ride = sup.plat || null;
    }
  } else {
    const ty = Math.floor((p.y - T.HH) / TS);
    let hit = false;
    for (let tx = x0; tx <= x1; tx++) if (L.solid(tx, ty)) hit = true;
    if (hit) { p.y = (ty + 1) * TS + T.HH; p.vy = 0; }
    for (const s of g.solids) {
      if (p.x + T.HW > s.x0 && p.x - T.HW < s.x1 && p.y - T.HH < s.y1 && p.y - T.HH > s.y1 - 8 && p.y > s.y1) { p.y = s.y1 + T.HH; p.vy = 0; }
    }
  }
}

function playerUpdate(g, inp) {
  const p = g.p, L = g.L;
  if (inp.pressed.swap) swapTo(g, (p.ci + 1) % 3);
  else if (inp.pressed.swapPrev) swapTo(g, (p.ci + 2) % 3);
  else if (inp.pressed.c1) swapTo(g, 0);
  else if (inp.pressed.c2) swapTo(g, 1);
  else if (inp.pressed.c3) swapTo(g, 2);
  // Friend buttons (touch): one button per friend.
  //   already that friend  -> ability
  //   on the ground        -> swap only
  //   in the air           -> swap and the friend's signature move at once (타이 dash, 루나 jump, 곰비 pound)
  let actNow = inp.pressed.act;
  const fb = inp.pressed.f1 ? 0 : inp.pressed.f2 ? 1 : inp.pressed.f3 ? 2 : -1;
  if (fb >= 0 && p.deadT <= 0) {
    if (fb === p.ci) actNow = true;
    else {
      const air = !p.onGround;
      swapTo(g, fb);
      if (air && p.ci === fb) {
        if (fb === 2) { p.jbuf = T.JBUF + 1; p.fJump = 2; } // 2 = jump requested, 1 = button still held after the jump
        else actNow = true;
      }
    }
  }
  if (p.fJump && !inp['f' + (p.ci + 1)]) p.fJump = 0; // friend button released
  const jumpHeld = inp.jump || p.fJump > 0;
  const C = T.chars[p.ci];

  if (p.swapT > 0) p.swapT--;
  if (p.inv > 0) p.inv--;
  if (p.landT > 0) p.landT--;
  if (p.dashCd > 0) p.dashCd--;
  if (p.spinT > 0) p.spinT--;

  if (p.hangT > 0) { p.hangT--; if (p.hangT % 6 === 0) burst(g, p.x, p.y - 2, 2, ['#ffffff', '#ffe37a'], 0.8, 10, 0); }
  if (actNow) { p.hangT = 0; startAbility(g); }

  const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  // what the friend stands on
  const surf = p.onGround && !p.ride ? L.at(Math.floor(p.x / TS), Math.floor((p.y + 1) / TS)) : '.';
  const icy = surf === 'I' && C.id !== 'gombi';
  p.onIce = icy;
  const belt = surf === '>' ? T.BELT : surf === '<' ? -T.BELT : 0;
  if (p.dashT > 0) {
    p.vx = p.face * C.dashSpd; p.vy = 0; p.dashT--;
    if (g.frame % 2 === 0) g.trail.push({ x: p.x, y: p.y, face: p.face, ci: p.ci, life: 8 });
    if (p.dashT === 0) p.vx = p.face * C.speed;
  } else if (p.pound) {
    p.vx = 0;
  } else if (p.hurtT > 0) {
    p.hurtT--;
  } else {
    const target = dir * (p.pushing ? T.PUSH_SPD : C.speed);
    const a = p.onGround ? (icy ? (dir ? T.ICE_ACC : T.ICE_DEC) : (dir ? T.ACC : T.DEC)) : T.AIRACC;
    if (p.hangT > 0 && !dir) { /* floating after a swap: keep the speed while the thumb is away from the pad */ }
    else if (p.vx < target) p.vx = Math.min(target, p.vx + a);
    else if (p.vx > target) p.vx = Math.max(target, p.vx - a);
    if (dir) p.face = dir;
  }

  if (inp.pressed.jump) p.jbuf = T.JBUF; else if (p.jbuf > 0) p.jbuf--;
  if (p.onGround) { p.coyote = T.COYOTE; p.usedAir = false; p.airDash = 1; p.hangUsed = false; p.hangT = 0; if (p.fJump === 1) p.fJump = 0; }
  else if (p.coyote > 0) p.coyote--;
  if (p.jbuf > 0 && !p.pound && p.dashT <= 0 && p.hurtT <= 0) {
    if (p.coyote > 0) {
      p.vy = -C.jump; p.jbuf = 0; p.coyote = 0; p.onGround = false; p.noCut = p.fJump === 2; p.ride = null;
      dust(g, p.x, p.y, 3); sfx('jump');
    } else if (C.jump2 && !p.usedAir) {
      p.vy = -C.jump2; p.usedAir = true; p.jbuf = 0; p.noCut = p.fJump === 2; p.hangT = 0; // a friend-button jump is always full height
      burst(g, p.x, p.y, 6, ['#ffffff', '#d9c8ff'], 1.2, 12, 0); sfx('jump2');
    }
  }
  if (p.fJump === 2) p.fJump = 1;
  if (!jumpHeld && !p.noCut && p.vy < -T.JUMP_CUT) p.vy = -T.JUMP_CUT;

  p.gliding = false;
  if (p.dashT <= 0) {
    p.vy += T.GRAV;
    let cap = T.MAXFALL;
    if (C.glide && jumpHeld && p.vy > 0 && !p.onGround && !p.pound) { cap = C.glide; p.gliding = true; }
    if (p.pound === 2) cap = T.POUND_V;
    else if (p.hangT > 0 && !p.pound) cap = Math.min(cap, T.HANG_FALL);
    if (p.vy > cap) p.vy = cap;
    // updraft: lifts 타이 and 루나; 곰비 is too heavy; a dash is not affected (this block is skipped while dashing)
    p.inFan = false;
    if (C.id !== 'gombi' && !p.pound) {
      for (const e of L.ents) {
        if (e.type !== 'fan' || e.off) continue;
        if (Math.abs(p.x - e.x) < e.w / 2 && p.y <= e.y + 1 && p.y > e.y - e.h * TS) {
          p.vy = Math.max(-T.FAN_UP, p.vy - T.FAN_ACC);
          p.noCut = true; p.inFan = true;
          break;
        }
      }
    }
  }
  if (p.pound === 1 && p.vy >= 0) { p.pound = 2; p.vy = T.POUND_V; }

  if (belt) { const pre = p.vx; p.vx = pre + belt; moveX(g); p.vx = p.vx === 0 && pre + belt !== 0 ? 0 : pre; }
  else moveX(g);
  moveY(g);
  if (p.onGround) p.runDist += Math.abs(p.vx);

  // last safe ground: both feet over plain solid tiles
  if (p.onGround && !p.ride && p.hurtT <= 0 && p.dashT <= 0) {
    const ty = Math.floor((p.y + 1) / TS);
    const a = L.at(Math.floor((p.x - T.HW) / TS), ty), b = L.at(Math.floor((p.x + T.HW - EPS) / TS), ty);
    const above = L.at(Math.floor(p.x / TS), ty - 1);
    if ((a === '#' || a === '=' || a === 'I') && (b === '#' || b === '=' || b === 'I') && above !== '^') { g.safe.x = safeX(g, p.x, ty); g.safe.y = p.y; }
  }

  // spikes
  const sx0 = Math.floor((p.x - T.HW + 2) / TS), sx1 = Math.floor((p.x + T.HW - 2) / TS);
  const sy = Math.floor((p.y - 4) / TS);
  for (let tx = sx0; tx <= sx1; tx++) if (L.at(tx, sy) === '^') { hurt(g, p.face); break; }
  const hy = Math.floor((p.y - T.HH + 3) / TS); // ceiling spikes
  for (let tx = sx0; tx <= sx1; tx++) if (L.at(tx, hy) === 'v') { hurt(g, p.face); if (p.vy < 0) p.vy = 1; break; }

  // pit
  if (p.y > L.h * TS + 40 && p.deadT <= 0) {
    if (!g.assist) p.hp--;
    sfx('hurt'); g.shake = 6;
    pitFall(g, p.x);
    if (p.hp <= 0) { p.deadT = 30; g.retries++; g.fails++; }
    else respawn(g, false);
  }
}

function overlap(p, ex, ey, hw, hh) {
  return Math.abs(p.x - ex) < T.HW + hw && p.y > ey - hh && p.y - T.HH < ey;
}

function enemyTouch(g, e, hw, hh) {
  const p = g.p;
  if (p.deadT > 0) return;
  if (p.spinT > 0 && Math.abs(e.x - p.x) < T.SPIN_R + hw && Math.abs(e.y - hh / 2 - (p.y - 10)) < 18) { killEnemy(g, e); return; }
  if (!overlap(p, e.x, e.y, hw, hh)) return;
  if (p.dashT > 0) { killEnemy(g, e); return; }
  if (p.pound === 2 || (p.vy > 0 && p.y - p.vy <= e.y - hh + 5)) {
    killEnemy(g, e);
    if (p.pound !== 2) { p.vy = -T.STOMP_V; p.noCut = true; p.airDash = 1; p.usedAir = false; }
    return;
  }
  hurt(g, Math.sign(e.x - p.x) || 1);
}

function entitiesUpdate(g) {
  const p = g.p, L = g.L;
  g.hint = -1;
  for (const e of L.ents) {
    switch (e.type) {
      case 'robot': {
        if (!e.alive) { if (e.offT > 0) e.offT--; break; }
        if (Math.abs(e.x - p.x) > 260) break;
        const nx = e.x + e.dir * T.ROBOT_SPD;
        const fx = nx + e.dir * 7;
        const ty = Math.floor((e.y - 1) / TS);
        const ftx = Math.floor(fx / TS);
        if (L.solid(ftx, ty) || !L.solid(ftx, ty + 1) || L.at(ftx, ty) === '^' || solidAtPoint(g, fx, e.y - 6)) e.dir = -e.dir;
        else e.x = nx;
        { const s2 = L.at(Math.floor(e.x / TS), ty + 1); if (s2 === '>' || s2 === '<') { const bx = e.x + (s2 === '>' ? T.BELT : -T.BELT); if (!L.solid(Math.floor((bx + Math.sign(bx - e.x) * 7) / TS), ty)) e.x = bx; } }
        enemyTouch(g, e, 7, 12);
        break;
      }
      case 'drone': {
        if (!e.alive) { if (e.offT > 0) { e.offT--; e.y += 2; } break; }
        const a = (g.time / e.period) * Math.PI * 2;
        e.x = e.bx + Math.sin(a) * e.ax; e.y = e.by + Math.sin(a) * e.ay;
        enemyTouch(g, e, 6, 10);
        break;
      }
      case 'hopper': {
        if (!e.alive) { if (e.offT > 0) e.offT--; break; }
        if (Math.abs(e.x - p.x) > 280) break;
        e.t++;
        const ty = Math.floor((e.y + 1) / TS);
        if (e.onG) {
          if (e.t >= T.HOP_EVERY) {
            // look where the hop would land (about 2 tiles ahead); turn if there is a wall or no floor
            const ahead = Math.floor((e.x + e.dir * 30) / TS), wall = Math.floor((e.x + e.dir * 12) / TS);
            if (L.solid(wall, ty - 1) || L.solid(ahead, ty - 1) || !L.solid(ahead, ty) || L.at(ahead, ty - 1) === '^') e.dir = -e.dir;
            e.vy = -T.HOP_V; e.onG = false; e.t = 0;
          }
        } else {
          e.vy += T.GRAV; e.y += e.vy;
          const nx = e.x + e.dir * T.HOP_SPD;
          if (!L.solid(Math.floor((nx + e.dir * 7) / TS), Math.floor((e.y - 6) / TS))) e.x = nx;
          if (e.vy > 0 && L.solid(Math.floor(e.x / TS), Math.floor(e.y / TS))) { e.y = Math.floor(e.y / TS) * TS; e.vy = 0; e.onG = true; e.t = 0; }
          if (e.y > L.h * TS + 40) { e.alive = false; e.offT = 0; }
        }
        enemyTouch(g, e, 7, 13);
        break;
      }
      case 'spring': {
        if (e.t > 0) e.t--;
        if (p.deadT > 0 || p.vy < 0 || p.dashT > 0) break;
        if (Math.abs(p.x - e.x) < 10 && p.y > e.y - 8 && p.y <= e.y + 1) {
          const big = p.poundAt === g.frame || p.pound === 2;
          p.vy = -(big ? T.SPRING_POUND : T.SPRING_V);
          p.onGround = false; p.coyote = 0; p.noCut = true; p.pound = 0; p.usedAir = false; p.airDash = 1; p.ride = null; p.hangT = 0;
          p.y = e.y - 8;
          e.t = 14; e.big = big;
          sfx(big ? 'springBig' : 'spring');
          burst(g, e.x, e.y - 6, big ? 12 : 6, ['#ffffff', '#ffe37a', '#ff8aa0'], big ? 2.6 : 1.6, 16, 0.05);
          if (big) g.shake = Math.max(g.shake, 5);
        }
        break;
      }
      case 'icicle': {
        e.t++;
        const near = Math.abs(p.x - e.x) < T.HW + 4 && p.y > e.y - 14 && p.y - T.HH < e.y;
        const shatter = () => { e.st = 'gone'; e.t = 0; sfx('ice'); burst(g, e.x, e.y - 4, 9, ['#ffffff', '#bfe9ff', '#8fd0ff'], 2, 22, 0.15); };
        if (e.st === 'idle') {
          if (p.deadT <= 0 && Math.abs(p.x - e.x) < 22 && p.y > e.y && p.y - e.y < 150) { e.st = 'wobble'; e.t = 0; sfx('tick'); }
        } else if (e.st === 'wobble') {
          if (e.t > T.ICICLE_WARN) { e.st = 'fall'; e.vy = 0; }
        } else if (e.st === 'fall') {
          e.vy = Math.min(5, e.vy + 0.25); e.y += e.vy;
          if (L.solid(Math.floor(e.x / TS), Math.floor(e.y / TS)) || e.y > L.h * TS + 20 || solidAtPoint(g, e.x, e.y)) shatter();
          else if (p.deadT <= 0 && near) { if (p.dashT > 0) shatter(); else { hurt(g, p.face); shatter(); } }
          else for (const o of L.ents) if ((o.type === 'robot' || o.type === 'hopper') && o.alive && Math.abs(o.x - e.x) < 10 && e.y > o.y - 12 && e.y - 14 < o.y) { killEnemy(g, o); shatter(); break; }
        } else if (e.st === 'gone') {
          if (e.t > T.ICICLE_BACK && Math.abs(p.x - e.x) > 40) { e.st = 'idle'; e.y = e.hy; e.t = 0; }
        }
        // 루나's tail spin breaks a hanging or falling icicle
        if (e.st !== 'gone' && p.spinT > 0 && Math.abs(e.x - p.x) < T.SPIN_R + 6 && Math.abs(e.y - 7 - (p.y - 10)) < 22) shatter();
        break;
      }
      case 'laser': {
        const period = e.on + e.off;
        const u = ((g.time + e.phase) % period + period) % period;
        e.state = e.stop ? 0 : u < e.off - 30 ? 0 : u < e.off ? 1 : 2; // 0 off, 1 warning, 2 on
        if (e.state === 2 && u === e.off && Math.abs(e.x - p.x) < 220) sfx('laser');
        if (e.state === 2 && p.deadT <= 0 && Math.abs(p.x - e.x) < T.HW + 2 && p.y > e.y0 + 2 && p.y - T.HH < e.y1 - 2) hurt(g, Math.sign(e.x - p.x) || 1);
        break;
      }
      case 'fan':
        if (!e.off && g.frame % 5 === 0 && Math.abs(e.x - p.x) < 240) g.parts.push({ x: e.x + (rnd(g) - 0.5) * (e.w - 6), y: e.y - 4, vx: 0, vy: -2.2 - rnd(g), life: (e.h * TS) / 3.2, col: rnd(g) > 0.5 ? '#ffffff' : '#bfe9ff', grav: 0, size: 1 });
        break;
      case 'star':
        if (e.alive && overlap(p, e.x, e.y - 2, 5, 12)) { e.alive = false; g.stars++; burst(g, e.x, e.y - 8, 5, ['#ffd84a', '#ffffff'], 1.4, 14, 0); sfx('star'); }
        break;
      case 'snack':
        if (e.alive && p.hp < g.maxHp && overlap(p, e.x, e.y, 5, 10)) { e.alive = false; p.hp++; sfx('snack'); burst(g, e.x, e.y - 6, 6, ['#ffffff', '#ff8aa0'], 1.4, 16, 0); }
        break;
      case 'dol':
        if (e.alive && overlap(p, e.x, e.y, 8, 10)) { e.alive = false; g.dol = true; toast(g, 'found', 150); sfx('found'); burst(g, e.x, e.y - 4, 12, ['#ffd84a', '#ffffff', '#e2a85a'], 2, 24, 0.05); }
        break;
      case 'flag':
        if (!e.on && overlap(p, e.x, e.y, 6, 20)) {
          e.on = true; e.onT = 50; g.cp.x = e.x; g.cp.y = e.y; g.safe.x = e.x; g.safe.y = e.y; g.fails = 0; toast(g, 'cp', 90); sfx('cp');
          burst(g, e.x, e.y - 16, 8, ['#f6d34a', '#ffffff'], 1.6, 18, 0);
        }
        if (e.onT > 0) e.onT--;
        break;
      case 'sign':
        if (Math.abs(p.x - e.x) < 26 && Math.abs(p.y - e.y) < 40) g.hint = e.hint;
        break;
      case 'goal':
        if (overlap(p, e.x, e.y, 10, 24) && g.state === 'play') { g.state = 'clear'; g.clearT = 0; sfx('clear'); burst(g, e.x, e.y - 20, 24, ['#ffd84a', '#ffffff', '#ff8aa0', '#8fe36a'], 3, 50, 0.08); }
        break;
      default: break;
    }
  }
}

// ---------- boss: one phase per friend ----------
function resetBoss(g) {
  const e = g.boss;
  if (e.kind === 1) return resetBoss2(g);
  if (e.kind === 2) return resetBoss3(g);
  e.x = 19 * TS + 8; e.y = 11 * TS; e.st = 'intro'; e.t = 0; e.dir = -1; e.hp = B.hp; e.phase = 1; e.flash = 0;
  g.bolts = [];
  g.L.ents = g.L.ents.filter((o) => o.type !== 'snack');
}

function dropSnack(g) {
  const L = g.L;
  for (const o of L.ents) if (o.type === 'snack' && o.alive) return;
  L.ents.push({ type: 'snack', x: L.w * TS / 2, y: 11 * TS, alive: true });
  burst(g, L.w * TS / 2, 11 * TS - 8, 8, ['#ffffff', '#ffe37a'], 1.6, 18, 0);
}

function bossDamage(g, e) {
  if (e.flash > 0 || e.st === 'dead') return;
  e.hp--; e.flash = 50;
  g.shake = Math.max(g.shake, 10);
  sfx('bosshit');
  burst(g, e.x, e.y - e.h / 2, 18, ['#ffe37a', '#ffffff', '#ff8a5a'], 3, 30, 0.1);
  if (e.hp <= 0) { e.st = 'dead'; e.t = 0; g.bolts = []; return; }
  if (e.hp === 4) { e.phase = 2; e.st = 'rise'; e.t = 0; banner(g, 'boss2'); dropSnack(g); }
  else if (e.hp === 2) { e.phase = 3; e.st = 'drop'; e.t = 0; banner(g, 'boss3'); dropSnack(g); }
  else if (e.phase === 1) { e.st = 'recoil'; e.t = 0; }
  else if (e.phase === 3) { e.st = 'flip'; e.t = 0; }
}

function bossUpdate(g) {
  const e = g.boss, p = g.p, L = g.L;
  if (!e) return;
  if (e.kind === 1) return boss2Update(g);
  if (e.kind === 2) return boss3Update(g);
  e.t++;
  if (e.flash > 0) e.flash--;
  const left = TS + e.w / 2 + 1, right = (L.w - 1) * TS - e.w / 2 - 1, floor = 11 * TS, mid = L.w * TS / 2;
  let harmful = false;
  switch (e.st) {
    case 'intro':
      if (e.t === 2) banner(g, 'boss1', 220);
      if (e.t > 90) { e.st = 'aim'; e.t = 0; }
      break;
    case 'aim':
      if (e.t === 1) e.dir = p.x < e.x ? -1 : 1;
      harmful = true;
      if (e.t > B.aim) { e.st = 'charge'; e.t = 0; sfx('dash'); }
      break;
    case 'charge':
      harmful = true;
      e.x += e.dir * B.charge;
      if (g.frame % 3 === 0) dust(g, e.x - e.dir * 18, e.y, 1);
      if (e.x <= left || e.x >= right) {
        e.x = Math.max(left, Math.min(right, e.x));
        e.st = 'stun'; e.t = 0; g.shake = 10; sfx('pound');
        burst(g, e.x + e.dir * 20, e.y - 14, 10, ['#ffffff', '#cfd6e3'], 2.5, 20, 0.1);
      }
      break;
    case 'stun':
      if (p.dashT > 0 && overlap(p, e.x, e.y, e.w / 2, e.h)) bossDamage(g, e);
      else if (e.t > B.stun) { e.st = 'aim'; e.t = 0; }
      break;
    case 'recoil':
      if (e.t > 40) { e.st = 'aim'; e.t = 0; }
      break;
    case 'rise':
      e.y -= 1.2;
      if (e.y <= B.hoverY) { e.y = B.hoverY; e.st = 'hover'; e.t = 0; e.mt = 0; e.rest = 0; e.rested = false; e.ph = Math.asin(Math.max(-1, Math.min(1, (e.x - mid) / B.hoverAmp))); }
      break;
    case 'hover': {
      // It sweeps between the two platforms and rests at each end: then it cannot hurt and is easy to reach.
      const s = Math.sin(e.ph + e.mt / 75);
      if (e.rest > 0) e.rest--;
      else { e.mt++; if (Math.abs(s) > 0.985 && !e.rested && Math.abs(mid + s * B.hoverAmp - e.x) < 8) { e.rest = B.rest; e.rested = true; } else if (Math.abs(s) < 0.8) e.rested = false; }
      harmful = e.rest <= 0;
      e.x += (mid + s * B.hoverAmp - e.x) * 0.12;
      e.y += (B.hoverY + (e.rest > 0 ? 8 : Math.sin(e.t / 23) * 3) - e.y) * 0.2;
      if (e.t % B.bolt === 40 && e.rest <= 0) { g.bolts.push({ x: e.x, y: e.y, vy: 0.5 }); sfx('tick'); }
      // stomp on the top
      const top = e.y - e.h;
      if (p.deadT <= 0 && Math.abs(p.x - e.x) < e.w / 2 + T.HW - 2 && p.vy > 0 && p.y >= top && p.y - p.vy <= top + 6) {
        p.vy = -T.STOMP_V - 0.6; p.noCut = true; p.usedAir = false; p.airDash = 1; p.pound = 0;
        bossDamage(g, e);
        harmful = false;
      }
      break;
    }
    case 'drop':
      e.y = Math.min(floor, e.y + 3);
      if (e.y >= floor) { e.st = 'shell'; e.t = 0; g.shake = 8; sfx('pound'); }
      break;
    case 'shell':
      harmful = true;
      if (e.t > 40) e.x = Math.max(left, Math.min(right, e.x + Math.sign(p.x - e.x) * B.shell));
      break;
    case 'flip':
      if (e.t > B.flip) { e.st = 'shell'; e.t = 0; }
      break;
    case 'dead':
      if (e.t % 8 === 0 && e.t < 90) { burst(g, e.x + (rnd(g) - 0.5) * 36, e.y - rnd(g) * 28, 10, ['#ffe37a', '#ffffff', '#ff8a5a', '#9aa3b2'], 3, 30, 0.1); sfx('break'); g.shake = 6; }
      if (e.t > 110 && g.state === 'play') {
        g.state = 'clear'; g.clearT = 0; sfx('clear');
        e.gone = true;
        for (let i = 0; i < 6; i++) L.ents.push({ type: 'star', x: e.x - 40 + i * 16, y: floor - 20 - (i % 2) * 10, alive: true });
      }
      break;
    default: break;
  }
  if (harmful && e.flash <= 0 && p.deadT <= 0 && overlap(p, e.x, e.y, e.w / 2 - 3, e.h - 2)) hurt(g, Math.sign(e.x - p.x) || 1);
  for (const b of g.bolts) {
    b.vy = Math.min(3.2, b.vy + 0.12); b.y += b.vy;
    if (b.y >= floor) { b.dead = true; burst(g, b.x, floor - 2, 5, ['#cfd6e3', '#ffffff'], 1.5, 12, 0.1); }
    else if (overlap(p, b.x, b.y, 3, 6)) { b.dead = true; hurt(g, p.face); }
  }
  g.bolts = g.bolts.filter((b) => !b.dead);
}

// shared ending of a boss fight
function bossDead(g, e, floor) {
  if (e.t % 8 === 0 && e.t < 90) { burst(g, e.x + (rnd(g) - 0.5) * e.w * 0.9, e.y - rnd(g) * e.h * 0.9, 10, ['#ffe37a', '#ffffff', '#ff8a5a', '#9aa3b2'], 3, 30, 0.1); sfx('break'); g.shake = 6; }
  if (e.t > 110 && g.state === 'play') {
    g.state = 'clear'; g.clearT = 0; sfx('clear');
    e.gone = true;
    for (let i = 0; i < 6; i++) g.L.ents.push({ type: 'star', x: g.L.w * TS / 2 - 40 + i * 16, y: floor - 20 - (i % 2) * 10, alive: true });
  }
}
function bossFx(g, e, x, y) {
  g.shake = Math.max(g.shake, 10);
  sfx('bosshit');
  burst(g, x, y, 18, ['#ffe37a', '#ffffff', '#ff8a5a'], 3, 30, 0.1);
}
// a non-harmful boss body still pushes the friend out sideways
function pushOut(p, e) {
  if (p.deadT > 0 || !overlap(p, e.x, e.y, e.w / 2 - 2, e.h - 4)) return;
  p.x = p.x < e.x ? e.x - e.w / 2 - T.HW + 2 : e.x + e.w / 2 + T.HW - 2;
  p.dashT = 0;
}

// ---------- boss 2: the giant snow plow robot (곰비 -> 타이 -> 루나) ----------
function resetBoss2(g) {
  const e = g.boss;
  e.x = 19 * TS + 8; e.y = 11 * TS; e.st = 'intro'; e.t = 0; e.dir = -1; e.hp = B2.hp; e.phase = 1; e.flash = 0; e.sink = 0; e.n = 0;
  g.shots = []; g.waves = [];
  for (const o of g.L.ents) if (o.type === 'icicle') { o.st = 'idle'; o.y = o.hy; o.t = 0; }
  g.L.ents = g.L.ents.filter((o) => o.type !== 'snack');
}
function boss2Damage(g, e) {
  if (e.flash > 0 || e.st === 'dead') return;
  e.hp--; e.flash = 50;
  bossFx(g, e, e.x, e.y - e.h / 2);
  if (e.hp <= 0) { e.st = 'dead'; e.t = 0; g.shots = []; g.waves = []; return; }
  if (e.hp === 4) { e.phase = 2; e.st = 'dive'; e.t = 0; banner(g, 'b2p2', 240); dropSnack(g); }
  else if (e.hp === 2) { e.phase = 3; e.st = 'leap'; e.t = 0; banner(g, 'b2p3', 240); dropSnack(g); g.shots = []; }
  else if (e.phase === 1) { e.st = 'dizzy'; e.t = 0; }
  else if (e.phase === 2) { e.st = 'dive'; e.t = 0; }
  else { e.st = 'leap'; e.t = 0; }
}
function boss2Update(g) {
  const e = g.boss, p = g.p, L = g.L;
  e.t++;
  if (e.flash > 0) e.flash--;
  const left = TS + e.w / 2 + 1, right = (L.w - 1) * TS - e.w / 2 - 1, floor = 11 * TS, hoverY = floor - 92;
  const clampX = (x) => Math.max(left, Math.min(right, x));
  let harmful = false;
  switch (e.st) {
    case 'intro':
      if (e.t === 2) banner(g, 'b2p1', 240);
      if (e.t > 100) { e.st = 'roll'; e.t = 0; }
      break;
    case 'roll': // phase 1: rolls after the friend; a falling icicle is the only thing that hurts it
      harmful = true;
      e.dir = p.x < e.x ? -1 : 1;
      if (Math.abs(p.x - e.x) > 6) e.x = clampX(e.x + e.dir * B2.roll);
      if (g.frame % 6 === 0) dust(g, e.x - e.dir * 20, e.y, 1);
      for (const o of L.ents) {
        if (o.type === 'icicle' && o.st === 'fall' && Math.abs(o.x - e.x) < e.w / 2 + 2 && o.y >= e.y - e.h - 2) {
          o.st = 'gone'; o.t = 0; sfx('ice');
          burst(g, o.x, o.y - 6, 14, ['#ffffff', '#bfe9ff', '#8fd0ff'], 2.6, 26, 0.15);
          boss2Damage(g, e);
          break;
        }
      }
      break;
    case 'dizzy':
      pushOut(p, e);
      if (e.t > B2.stun) { e.st = 'roll'; e.t = 0; }
      break;
    case 'dive': // sinks into the snow and comes up on the far side
      if (e.t <= 36) e.sink = e.t / 36;
      if (e.t === 40) { e.x = p.x < L.w * TS / 2 ? right : left; e.dir = e.x > p.x ? -1 : 1; }
      if (e.t > 40) e.sink = Math.max(0, 1 - (e.t - 40) / 36);
      if (g.frame % 4 === 0) dust(g, e.x + (rnd(g) - 0.5) * 30, e.y, 1);
      if (e.t > 78) { e.sink = 0; e.st = 'throw'; e.t = 0; e.n = 0; }
      break;
    case 'throw': // phase 2: three snowballs, then it is out of breath
      harmful = true;
      e.dir = p.x < e.x ? -1 : 1;
      if (e.t % B2.throwEvery === B2.throwEvery - 1) {
        const x0 = e.x + e.dir * 12, y0 = e.y - e.h, tt = 64;
        g.shots.push({ x: x0, y: y0, vx: Math.max(-3.2, Math.min(3.2, (p.x - x0) / tt)), vy: (floor - 8 - y0 - 0.06 * tt * tt) / tt });
        sfx('throw');
        e.n++;
        if (e.n >= B2.throws) { e.st = 'tired'; e.t = 0; }
      }
      break;
    case 'tired':
      if (p.dashT > 0 && overlap(p, e.x, e.y, e.w / 2, e.h)) boss2Damage(g, e);
      else { pushOut(p, e); if (e.t > B2.tired) { e.st = 'dive'; e.t = 0; } }
      if (g.frame % 5 === 0) g.parts.push({ x: e.x + (rnd(g) - 0.5) * 24, y: e.y - e.h, vx: 0, vy: -0.8, life: 22, col: '#ffffff', grav: 0, size: 2 });
      break;
    case 'leap': // phase 3: jumps up, hangs over the friend, slams down
      harmful = true;
      e.y = Math.max(hoverY, e.y - 3.2);
      e.x = clampX(e.x + Math.sign(p.x - e.x) * Math.min(1.6, Math.abs(p.x - e.x)));
      if (e.y <= hoverY && e.t > 30) { e.st = 'aim'; e.t = 0; }
      break;
    case 'aim':
      harmful = true;
      if (e.t < B2.slamWarn - 14) e.x = clampX(e.x + Math.sign(p.x - e.x) * Math.min(1.1, Math.abs(p.x - e.x)));
      e.y = hoverY + Math.sin(e.t / 5) * 2;
      if (e.t > B2.slamWarn) { e.st = 'slam'; e.t = 0; }
      break;
    case 'slam':
      harmful = true;
      e.y = Math.min(floor, e.y + 6.5);
      if (e.y >= floor) {
        e.st = 'stuck'; e.t = 0; g.shake = 12; sfx('pound');
        g.waves.push({ x: e.x - e.w / 2, dir: -1 }, { x: e.x + e.w / 2, dir: 1 });
        dust(g, e.x - 20, floor, 6); dust(g, e.x + 20, floor, 6);
      }
      break;
    case 'stuck': { // head stuck out of the snow: 루나 can land on the crown
      const top = e.y - B2.crown;
      if (p.deadT <= 0 && Math.abs(p.x - e.x) < e.w / 2 + T.HW - 4 && p.vy > 0 && p.y >= top && p.y - p.vy <= top + 7) {
        p.vy = -T.STOMP_V - 0.6; p.noCut = true; p.usedAir = false; p.airDash = 1; p.pound = 0;
        boss2Damage(g, e);
      } else {
        pushOut(p, e);
        if (e.t > B2.stuck) { e.st = 'leap'; e.t = 0; }
      }
      break;
    }
    case 'dead':
      bossDead(g, e, floor);
      break;
    default: break;
  }
  if (harmful && e.flash <= 0 && p.deadT <= 0 && overlap(p, e.x, e.y, e.w / 2 - 3, e.h - 2)) hurt(g, Math.sign(e.x - p.x) || 1);
  // snowballs: a dash or a tail spin breaks them
  for (const q of g.shots) {
    q.vy += 0.12; q.x += q.vx; q.y += q.vy;
    if (q.y >= floor - 2 || q.x < TS || q.x > (L.w - 1) * TS) { q.dead = true; burst(g, q.x, Math.min(q.y, floor - 2), 6, ['#ffffff', '#dfefff'], 1.6, 14, 0.1); }
    else if (p.deadT <= 0 && overlap(p, q.x, q.y + 4, 4, 8)) {
      q.dead = true; burst(g, q.x, q.y, 6, ['#ffffff', '#dfefff'], 1.8, 14, 0.1);
      if (p.dashT > 0 || p.spinT > 0) sfx('ice'); else hurt(g, Math.sign(q.vx) || 1);
    } else if (p.spinT > 0 && Math.abs(q.x - p.x) < T.SPIN_R + 4 && Math.abs(q.y - (p.y - 10)) < 18) { q.dead = true; sfx('ice'); burst(g, q.x, q.y, 6, ['#ffffff', '#dfefff'], 1.8, 14, 0.1); }
  }
  g.shots = g.shots.filter((q) => !q.dead);
  // shock waves run along the floor: jump over them
  for (const w of g.waves) {
    w.x += w.dir * B2.wave;
    if (w.x < TS + 2 || w.x > (L.w - 1) * TS - 2) w.dead = true;
    else if (p.deadT <= 0 && p.y > floor - 9 && Math.abs(p.x - w.x) < 7) hurt(g, w.dir);
    if (g.frame % 3 === 0) dust(g, w.x, floor, 1);
  }
  g.waves = g.waves.filter((w) => !w.dead);
}

// ---------- boss 3: the runaway star machine (타이 -> 곰비 -> 루나) ----------
function resetBoss3(g) {
  const e = g.boss, L = g.L;
  e.st = 'intro'; e.t = 0; e.hp = B3.hp; e.phase = 1; e.flash = 0; e.sw = 0; e.bt = 0; e.rt = 0; e.side = 0; e.cool = 0;
  e.x = L.w * TS / 2; e.y = 60; e.ex = e.x; e.ey = 60;
  g.bolts = []; g.sweep = null;
  L.ents = L.ents.filter((o) => o.type !== 'snack' && !o.spawned);
  for (const o of L.ents) {
    if (o.type === 'pylon') o.alive = true;
    if (o.type === 'bbutton') { o.used = false; o.up = 0; o.shotT = 0; }
    if (o.type === 'fan') o.off = true;
  }
}
function boss3Damage(g, e) {
  if (e.st === 'dead') return;
  e.hp--; e.flash = 50;
  bossFx(g, e, e.phase === 3 ? e.ex : e.x, e.phase === 3 ? e.ey : e.y - 10);
  if (e.hp <= 0) { e.st = 'dead'; e.t = 0; g.bolts = []; g.sweep = null; for (const o of g.L.ents) if (o.spawned && o.alive) killEnemy(g, o); return; }
  // the machine hits back after every blow: its weak point closes for a moment and a floor beam starts at once
  e.cool = B3.cool; e.sw = B3.sweepEvery;
  if (e.hp === 4) { e.phase = 2; banner(g, 'b3p2', 240); dropSnack(g); e.rt = 0; }
  else if (e.hp === 2) {
    e.phase = 3; banner(g, 'b3p3', 170); dropSnack(g); e.side = g.p.x < g.L.w * TS / 2 ? 0 : 1;
    for (const o of g.L.ents) { if (o.type === 'fan') o.off = false; if (o.spawned && o.alive) killEnemy(g, o); }
  } else if (e.phase === 3) e.side ^= 1;
}
function boss3Update(g) {
  const e = g.boss, p = g.p, L = g.L;
  e.t++;
  if (e.flash > 0) e.flash--;
  const floor = 11 * TS, mid = L.w * TS / 2;
  if (e.st === 'fight' && e.cool > 0) {
    e.cool--;
    // a volley of three bolts across the room in the middle of the counter-attack
    if (e.cool === (B3.cool >> 1)) for (const u of [0.36, 0.5, 0.64]) { const bx = TS + (L.w - 2) * TS * u + (g.frame % 3 - 1) * 8; g.bolts.push({ x: bx, y: Math.abs(bx - mid) < 44 ? e.y + 2 : 22, vy: 0, wait: 44 }); }
    if (e.cool === 0) sfx('tick');
  }
  for (const o of L.ents) if (o.type === 'bbutton') { if (o.shotT > 0) o.shotT--; o.up = e.phase === 2 && !o.used && e.st === 'fight' && e.cool <= 0 ? Math.min(1, o.up + 1 / 30) : Math.max(0, o.up - 1 / 20); }
  if (e.st === 'intro') {
    if (e.t === 2) banner(g, 'b3p1', 240);
    if (e.t > 110) { e.st = 'fight'; e.t = 0; }
  } else if (e.st === 'dead') {
    const fake = { x: e.x, y: e.y + 6, w: e.w, h: e.h, t: e.t };
    bossDead(g, fake, floor);
    if (fake.gone) e.gone = true;
  } else {
    // floor sweep: a beam runs along the floor from the far wall; jump over it
    e.sw++;
    if (!g.sweep && e.sw > B3.sweepEvery - (e.phase - 1) * 20) {
      const dir = p.x < mid ? -1 : 1;
      g.sweep = { x: dir < 0 ? (L.w - 1) * TS - 3 : TS + 3, dir, warn: B3.sweepWarn };
      e.sw = 0; sfx('tick');
    }
    if (g.sweep) {
      const s = g.sweep;
      if (s.warn > 0) { s.warn--; if (s.warn === 0) sfx('laser'); }
      else {
        s.x += s.dir * B3.sweep;
        if (p.deadT <= 0 && p.y > floor - 10 && Math.abs(p.x - s.x) < 6) hurt(g, s.dir);
        if (s.x < TS || s.x > (L.w - 1) * TS) g.sweep = null;
      }
    }
    // bolts from the ceiling, with a warning light first
    e.bt++;
    if (e.bt > (e.phase === 2 ? B3.bolt * 1.3 : e.phase === 3 ? B3.bolt * 0.85 : B3.bolt)) {
      e.bt = 0;
      let bx = Math.max(TS + 10, Math.min((L.w - 1) * TS - 10, p.x + p.vx * 20));
      // the updrafts stay safe: a bolt aimed into one lands beside it
      if (e.phase === 3) for (const o of L.ents) if (o.type === 'fan' && !o.off && Math.abs(bx - o.x) < 24) bx = o.x + (o.x < mid ? -30 : 30);
      g.bolts.push({ x: bx, y: e.phase === 3 && Math.abs(bx - e.ex) < 16 ? e.ey + 14 : Math.abs(bx - mid) < 44 ? e.y + 2 : 22, vy: 0, wait: 34 });
    }
    if (e.phase === 1) {
      // shield pylons: 타이's dash breaks them
      for (const o of L.ents) {
        if (o.type === 'pylon' && o.alive && e.cool <= 0 && p.dashT > 0 && overlap(p, o.x, o.y, 8, 32)) {
          o.alive = false; sfx('break');
          burst(g, o.x, o.y - 16, 16, ['#8fe6ff', '#ffffff', '#f08a24'], 2.8, 28, 0.15);
          boss3Damage(g, e);
        }
      }
    } else if (e.phase === 2) {
      // small robots come out of the side hatches (two at most)
      e.rt++;
      if (e.rt > B3.robotEvery) {
        e.rt = 0;
        if (L.ents.filter((o) => o.spawned && o.alive).length < 2) {
          const side = p.x < mid ? 1 : -1;
          const rx = side > 0 ? (L.w - 3) * TS : 3 * TS;
          L.ents.push({ type: 'robot', x: rx, y: floor, alive: true, dir: -side, offT: 0, spawned: true });
          burst(g, rx, floor - 8, 8, ['#cfd6e3', '#ffffff'], 1.8, 16, 0); sfx('door');
        }
      }
    } else {
      // the eye comes down next to an updraft: land on it, spin or dash into it
      const tx = e.side === 0 ? 8 * TS : (L.w - 8) * TS;
      e.ex += (tx - e.ex) * 0.06; e.ey += ((e.cool > 0 ? B3.eyeUp : B3.eyeY) - e.ey) * 0.06;
      if (e.flash <= 0 && e.cool <= 0 && p.deadT <= 0 && Math.abs(e.ey - B3.eyeY) < 6) {
        const top = e.ey - 10;
        const stomp = Math.abs(p.x - e.ex) < 12 + T.HW && p.vy > 0 && p.y >= top && p.y - p.vy <= top + 7;
        const spin = p.spinT > 0 && Math.abs(p.x - e.ex) < T.SPIN_R + 10 && Math.abs(p.y - 10 - e.ey) < 22;
        const dash = p.dashT > 0 && overlap(p, e.ex, e.ey + 10, 10, 20);
        if (stomp || spin || dash) {
          if (stomp) { p.vy = -T.STOMP_V - 0.6; p.noCut = true; p.usedAir = false; p.airDash = 1; }
          boss3Damage(g, e);
        }
      }
    }
  }
  for (const b of g.bolts) {
    if (b.wait > 0) { b.wait--; continue; }
    b.vy = Math.min(3.4, b.vy + 0.13); b.y += b.vy;
    if (b.y >= floor) { b.dead = true; burst(g, b.x, floor - 2, 5, ['#cfd6e3', '#ffffff'], 1.5, 12, 0.1); }
    else if (overlap(p, b.x, b.y, 3, 6)) { b.dead = true; hurt(g, p.face); }
  }
  g.bolts = g.bolts.filter((b) => !b.dead);
}

function partsUpdate(g) {
  for (const q of g.parts) { q.x += q.vx; q.y += q.vy; q.vy += q.grav; q.life--; }
  g.parts = g.parts.filter((q) => q.life > 0);
  for (const t of g.trail) t.life--;
  g.trail = g.trail.filter((t) => t.life > 0);
  if (g.shake > 0) g.shake--;
  if (g.toastT > 0) g.toastT--;
  if (g.bannerT > 0) g.bannerT--;
}

function cameraUpdate(g) {
  const p = g.p, maxX = g.L.w * TS - T.W;
  const target = Math.max(0, Math.min(maxX, p.x + p.face * 28 - T.W / 2));
  g.cam.x += (target - g.cam.x) * 0.1;
}

export function update(g, inp) {
  if (g.state === 'clear') { g.clearT++; g.frame++; partsUpdate(g); return; }
  if (g.state !== 'play' || g.paused) return;
  g.frame++; g.time++;
  const p = g.p;
  platsUpdate(g);
  puzzleUpdate(g);
  if (p.deadT > 0) {
    p.deadT--;
    if (p.deadT === 0) {
      if (g.boss) resetBoss(g);
      respawn(g, true);
      if (g.fails >= T.OFFER_FAILS && !g.assist && !g.offered) { g.offered = true; g.offer = true; g.paused = true; } // main.js shows the question
    }
  } else {
    playerUpdate(g, inp);
  }
  entitiesUpdate(g);
  bossUpdate(g);
  cameraUpdate(g);
  partsUpdate(g);
}
