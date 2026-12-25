// Deterministic fixed-step simulation (plan T1): update(g, input) only.
import { T } from './tuning.js?v=a17fdd08';
import { buildLevel } from './levels.js?v=a17fdd08';
import { sfx } from './audio.js?v=a17fdd08';

const EPS = 0.001;
const TS = T.TILE;
const B = T.BOSS;

function rnd(g) {
  g.seed = (g.seed * 1664525 + 1013904223) >>> 0;
  return g.seed / 4294967296;
}

export function newGame(stage = 0, assist = false) {
  const L = buildLevel(stage);
  const g = {
    L, stage, theme: L.theme, seed: 12345, frame: 0, time: 0, state: 'play', paused: false, shake: 0,
    cam: { x: 0 }, parts: [], trail: [], bolts: [], solids: [], hint: -1,
    stars: 0, starTotal: L.ents.filter((e) => e.type === 'star').length,
    dol: false, dolTotal: L.ents.filter((e) => e.type === 'dol').length, retries: 0,
    toast: null, toastT: 0, banner: null, bannerT: 0, clearT: 0,
    cp: { x: L.start.x, y: L.start.y }, safe: { x: L.start.x, y: L.start.y },
    boss: L.ents.find((e) => e.type === 'boss') || null,
    assist, maxHp: assist ? 5 : T.HP,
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
    if (e.type === 'boss') { e.w = B.w; e.h = B.h; e.hp = B.hp; }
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
  if (p.hp <= 0) { p.deadT = 40; g.retries++; }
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
  dust(g, p.x - 8, p.y, 5); dust(g, p.x + 8, p.y, 5);
  for (const e of L.ents) {
    if ((e.type === 'robot' || e.type === 'drone') && e.alive && Math.abs(e.x - p.x) < T.POUND_R && Math.abs(e.y - p.y) < 14) killEnemy(g, e);
    if (e.type === 'button' && Math.abs(e.x - p.x) < 14 && Math.abs(e.y - p.y) < 6) pressButton(g, e);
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
    const a = p.onGround ? (dir ? T.ACC : T.DEC) : T.AIRACC;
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
  }
  if (p.pound === 1 && p.vy >= 0) { p.pound = 2; p.vy = T.POUND_V; }

  moveX(g);
  moveY(g);
  if (p.onGround) p.runDist += Math.abs(p.vx);

  // last safe ground: both feet over plain solid tiles
  if (p.onGround && !p.ride && p.hurtT <= 0 && p.dashT <= 0) {
    const ty = Math.floor((p.y + 1) / TS);
    const a = L.at(Math.floor((p.x - T.HW) / TS), ty), b = L.at(Math.floor((p.x + T.HW - EPS) / TS), ty);
    const above = L.at(Math.floor(p.x / TS), ty - 1);
    if ((a === '#' || a === '=') && (b === '#' || b === '=') && above !== '^') { g.safe.x = p.x; g.safe.y = p.y; }
  }

  // spikes
  const sx0 = Math.floor((p.x - T.HW + 2) / TS), sx1 = Math.floor((p.x + T.HW - 2) / TS);
  const sy = Math.floor((p.y - 4) / TS);
  for (let tx = sx0; tx <= sx1; tx++) if (L.at(tx, sy) === '^') { hurt(g, p.face); break; }

  // pit
  if (p.y > L.h * TS + 40 && p.deadT <= 0) {
    if (!g.assist) p.hp--;
    sfx('hurt'); g.shake = 6;
    if (p.hp <= 0) { p.deadT = 30; g.retries++; }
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
          e.on = true; e.onT = 50; g.cp.x = e.x; g.cp.y = e.y; toast(g, 'cp', 90); sfx('cp');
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
      if (e.y <= B.hoverY) { e.y = B.hoverY; e.st = 'hover'; e.t = 0; e.ph = Math.asin(Math.max(-1, Math.min(1, (e.x - mid) / B.hoverAmp))); }
      break;
    case 'hover': {
      harmful = true;
      e.x = mid + Math.sin(e.ph + e.t / 75) * B.hoverAmp;
      e.y = B.hoverY + Math.sin(e.t / 23) * 3;
      if (e.t % B.bolt === 40) { g.bolts.push({ x: e.x, y: e.y, vy: 0.5 }); sfx('tick'); }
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
    if (p.deadT === 0) { if (g.boss) resetBoss(g); respawn(g, true); }
  } else {
    playerUpdate(g, inp);
  }
  entitiesUpdate(g);
  bossUpdate(g);
  cameraUpdate(g);
  partsUpdate(g);
}
