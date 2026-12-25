// Draws into the 384x216 buffer. Text is returned as a list and drawn by main.js
// at full resolution, so Korean stays sharp.
import { T } from './tuning.js?v=a17fdd08';
import { SPR, drawChar, poseOf } from './sprites.js?v=a17fdd08';
import { STAGES } from './levels.js?v=a17fdd08';

const TS = T.TILE;
const PHASE_COL = ['#f08a24', '#8a5fd0', '#f6c21c'];

function rect(b, col, x, y, w, h) { b.fillStyle = col; b.fillRect(Math.round(x), Math.round(y), w, h); }

function cloud(b, x, y, col = '#ffffff', sh = '#e4f3ff') {
  b.fillStyle = col;
  b.fillRect(x + 6, y, 16, 4); b.fillRect(x, y + 4, 30, 6); b.fillRect(x + 4, y + 10, 20, 2);
  b.fillStyle = sh;
  b.fillRect(x + 2, y + 9, 26, 1);
}
function hills(b, cam, par, base, amp, f1, f2, col) {
  b.fillStyle = col;
  for (let x = 0; x < T.W; x++) {
    const wx = x + cam * par;
    const h = base + Math.sin(wx * f1 + par * 9) * amp + Math.sin(wx * f2) * amp * 0.35;
    b.fillRect(x, Math.round(T.H - 28 - h), 1, 220);
  }
}

export function background(b, theme, cam, frame = 0) {
  if (theme === 'field') {
    rect(b, '#6ec3ff', 0, 0, T.W, 70); rect(b, '#8fd3ff', 0, 70, T.W, 50); rect(b, '#b9e6ff', 0, 120, T.W, 96);
    for (let i = 0; i < 6; i++) cloud(b, Math.round(((i * 137 - cam * 0.1) % 620 + 620) % 620 - 40), 16 + (i * 29) % 50);
    hills(b, cam, 0.2, 46, 18, 0.021, 0.057, '#a9dba6');
    hills(b, cam, 0.45, 22, 12, 0.034, 0.09, '#7fc67e');
  } else if (theme === 'sky') {
    rect(b, '#3f9be8', 0, 0, T.W, 60); rect(b, '#62b6f5', 0, 60, T.W, 60); rect(b, '#8fd0ff', 0, 120, T.W, 96);
    for (let i = 0; i < 5; i++) cloud(b, Math.round(((i * 173 - cam * 0.06) % 700 + 700) % 700 - 40), 26 + (i * 37) % 70, '#cfeaff', '#b9defa');
    for (let i = 0; i < 7; i++) cloud(b, Math.round(((i * 119 - cam * 0.16) % 640 + 640) % 640 - 40), 60 + (i * 41) % 90);
    hills(b, cam, 0.25, -6, 7, 0.05, 0.13, '#dff1ff');
    hills(b, cam, 0.5, -16, 6, 0.07, 0.17, '#ffffff');
  } else if (theme === 'cave') {
    rect(b, '#171222', 0, 0, T.W, 80); rect(b, '#1e182d', 0, 80, T.W, 70); rect(b, '#261f3a', 0, 150, T.W, 66);
    b.fillStyle = '#2b2342';
    for (let x = 0; x < T.W; x += 2) {
      const wx = Math.floor((x + cam * 0.2) / 2);
      const h = 14 + ((wx * 37) % 23) + Math.sin(wx * 0.3) * 8;
      b.fillRect(x, 0, 2, Math.round(h));
    }
    b.fillStyle = '#342a50';
    for (let x = 0; x < T.W; x += 2) {
      const wx = Math.floor((x + cam * 0.45) / 2);
      const h = 18 + ((wx * 53) % 17) + Math.sin(wx * 0.21 + 1) * 10;
      b.fillRect(x, Math.round(T.H - 28 - h), 2, 200);
    }
    for (let i = 0; i < 9; i++) {
      const x = ((i * 97 - cam * 0.3) % 520 + 520) % 520 - 20, y = 40 + (i * 53) % 110;
      rect(b, (frame + i * 17) % 80 < 40 ? '#8fe6ff' : '#4fa6c9', x, y, 2, 2);
    }
  } else {
    rect(b, '#2b3a4d', 0, 0, T.W, T.H);
    rect(b, '#35485f', 0, 56, T.W, 4); rect(b, '#35485f', 0, 150, T.W, 2);
    for (let x = 0; x < T.W + 48; x += 48) rect(b, '#243142', x - (cam * 0.5) % 48, 0, 2, T.H);
    for (let i = 0; i < 3; i++) {
      const x = 60 + i * 110;
      rect(b, '#16233a', x, 76, 44, 30); rect(b, '#4a6a8f', x - 1, 75, 46, 1); rect(b, '#4a6a8f', x - 1, 106, 46, 1);
      rect(b, '#ffffff', x + 8 + i * 5, 84, 1, 1); rect(b, '#ffe37a', x + 30 - i * 4, 96, 1, 1); rect(b, '#ffffff', x + 20, 90 + i * 3, 1, 1);
    }
    for (let x = 0; x < T.W; x += 12) rect(b, (Math.floor(x / 12) % 2) ? '#f6c21c' : '#2a2f3a', x, 22, 12, 3);
  }
}

function tiles(b, g, camX, OY) {
  const L = g.L, th = g.theme;
  const x0 = Math.floor(camX / TS), x1 = Math.floor((camX + T.W) / TS);
  for (let ty = 0; ty < L.h; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const ch = L.at(tx, ty);
      if (ch === '.') continue;
      let img = null;
      if (ch === '#') {
        const up = L.at(tx, ty - 1);
        const body = up === '#' || up === 'V' || up === ',' || up === '=' || ty === 0;
        if (th === 'cave') img = body ? SPR.tiles.rockBody[(tx * 7 + ty * 3) % 3] : SPR.tiles.rockTop[tx % 2];
        else img = body ? SPR.tiles.dirt[(tx * 7 + ty * 3) % 3] : SPR.tiles.grass[tx % 2];
      } else if (ch === ',') img = th === 'cave' ? SPR.tiles.rockBack : SPR.tiles.cave;
      else if (ch === '=') img = th === 'lab' ? SPR.tiles.metal : SPR.tiles.brick;
      else if (ch === 'X') img = SPR.tiles.crackWall;
      else if (ch === 'V') img = SPR.tiles.crackFloor;
      else if (ch === '^') img = SPR.tiles.spike;
      if (img) b.drawImage(img, tx * TS - camX, ty * TS + OY);
      // decoration on open ground tops (no gameplay effect)
      if (ch === '#' && L.at(tx, ty - 1) === '.' && ty > 0) {
        const hsh = (tx * 2654435761) >>> 0, k = hsh % 9, I = SPR.items;
        const dx = tx * TS - camX + 3 + (hsh >> 8) % 6, dy = ty * TS + OY;
        if (th === 'cave') { if (k === 2) b.drawImage(I.crystal.c, dx, dy - 5); }
        else if (k === 1 || k === 5) b.drawImage(I.tuft.c, dx, dy - 3);
        else if (k === 3) b.drawImage(I.flower.c, dx, dy - 6);
        else if (k === 7) b.drawImage(I.flowerP.c, dx, dy - 6);
      }
    }
  }
  for (const d of L.decals) b.drawImage(SPR.tiles[d.kind], d.tx * TS - camX, d.ty * TS + OY);
}

function item(b, spr, x, y) { b.drawImage(spr.c, Math.round(x - spr.w / 2), Math.round(y - spr.h)); }

function drawBoss(b, g, e, camX, OY) {
  if (e.gone) return;
  if (e.flash > 0 && Math.floor(e.flash / 3) % 2) return;
  const x = Math.round(e.x - camX), y = Math.round(e.y + OY);
  const flipped = e.st === 'flip';
  const shakeX = e.st === 'aim' ? ((e.t % 4) < 2 ? 1 : -1) : 0;
  const bx = x - 20 + shakeX, top = y - 30;
  const O = '#2a2f3a', G = '#9aa3b2', H = '#c3cbd8', D = '#6b7385';
  // propeller in the air
  if (e.st === 'hover' || e.st === 'rise') {
    rect(b, O, x - 1, top - 6, 2, 6);
    const w = (e.t % 6) < 3 ? 34 : 14;
    rect(b, '#dfe6f2', x - w / 2, top - 8, w, 2);
  }
  // body
  rect(b, O, bx + 2, top, 36, 30); rect(b, O, bx, top + 4, 40, 22);
  rect(b, G, bx + 3, top + 1, 34, 28); rect(b, G, bx + 1, top + 5, 38, 20);
  rect(b, H, bx + 4, top + 2, 30, 2);
  rect(b, D, bx + 1, top + 20, 38, 5);
  // brush / wheels
  if (!flipped) {
    rect(b, O, bx + 2, y - 5, 36, 5);
    for (let i = 0; i < 9; i++) rect(b, '#f6c21c', bx + 4 + i * 4 + ((g.frame >> 2) % 2), y - 3, 2, 3);
  } else {
    for (let i = 0; i < 4; i++) rect(b, O, bx + 5 + i * 9, top - 3 + ((g.frame >> 2) % 2), 4, 4);
  }
  // face
  const ey = flipped ? top + 16 : top + 8;
  const angry = e.st === 'aim' || e.st === 'charge' || e.st === 'shell';
  const dizzy = e.st === 'stun' || e.st === 'flip' || e.st === 'dead' || e.st === 'recoil';
  for (const ex of [bx + 8, bx + 24]) {
    rect(b, O, ex - 1, ey - 1, 10, 9); rect(b, '#ffffff', ex, ey, 8, 7);
    if (dizzy) { rect(b, O, ex + 1, ey + 1, 2, 2); rect(b, O, ex + 5, ey + 1, 2, 2); rect(b, O, ex + 3, ey + 3, 2, 2); rect(b, O, ex + 1, ey + 5, 2, 1); rect(b, O, ex + 5, ey + 5, 2, 1); }
    else { const look = e.dir > 0 || (e.st === 'shell' && g.p.x > e.x) ? 4 : 1; rect(b, angry ? '#e03a3a' : O, ex + look, ey + 2, 3, 4); }
  }
  if (angry && !flipped) { rect(b, O, bx + 7, ey - 3, 10, 2); rect(b, O, bx + 23, ey - 3, 10, 2); }
  rect(b, O, bx + 14, flipped ? top + 8 : top + 18, 12, 2);
  // which friend can hurt it now: lamp + mark
  const col = PHASE_COL[e.phase - 1];
  rect(b, O, x - 3, flipped ? y - 4 : top - 4, 6, 4); rect(b, (g.frame >> 3) % 2 ? col : '#ffffff', x - 2, flipped ? y - 3 : top - 3, 4, 2);
  if (e.phase === 1) {
    for (let i = 0; i < 5; i++) { rect(b, '#ffffff', bx + 4 + i * 7, top - 3, 2, 3); rect(b, '#cfd6e3', bx + 3 + i * 7, top - 1, 4, 1); }
    if (e.st === 'stun') { const fx = e.dir > 0 ? bx + 2 : bx + 32; for (let i = 0; i < 3; i++) rect(b, col, fx + (e.dir > 0 ? 2 - i : i) + 1, top + 10 + i * 2, 2, 2), rect(b, col, fx + (e.dir > 0 ? 2 - i : i) + 1, top + 18 - i * 2, 2, 2); }
  } else if (e.phase === 2 && e.st === 'hover') {
    for (let i = 0; i < 3; i++) { rect(b, col, x - 6 + i * 2, top - 14 + i * 2, 2, 2); rect(b, col, x + 4 - i * 2, top - 14 + i * 2, 2, 2); }
  } else if (e.phase === 3 && e.st === 'shell') {
    for (let i = 0; i < 6; i++) { rect(b, '#ffffff', bx + 2 + i * 7, top - 3, 2, 3); }
    for (let i = 0; i < 3; i++) { rect(b, '#ffffff', bx - 3, top + 6 + i * 7, 3, 2); rect(b, '#ffffff', bx + 40, top + 6 + i * 7, 3, 2); }
  }
  if (dizzy && e.st !== 'dead') for (let k = 0; k < 3; k++) { const a = g.frame * 0.15 + k * 2.09; rect(b, '#ffe37a', x + Math.cos(a) * 16, (flipped ? top - 8 : top - 10) + Math.sin(a) * 3, 2, 2); }
}

function entities(b, g, camX, OY) {
  const I = SPR.items;
  for (const e of g.L.ents) {
    const x = e.x - camX, y = e.y + OY;
    if (e.type === 'plat') {
      const px = Math.round(e.x - camX), py = Math.round(e.y + OY);
      if (px > T.W + 10 || px + e.w < -10) continue;
      const dim = e.id && !e.active;
      rect(b, '#3a2414', px, py, e.w, 7);
      rect(b, g.theme === 'lab' ? '#74829c' : dim ? '#8f8a84' : '#c98a4a', px + 1, py + 1, e.w - 2, 5);
      rect(b, g.theme === 'lab' ? '#a9b4c6' : dim ? '#b5b0a9' : '#f0bd7e', px + 1, py + 1, e.w - 2, 1);
      for (let i = 8; i < e.w - 4; i += 12) rect(b, '#3a2414', px + i, py + 3, 2, 2);
      if (dim) { rect(b, '#e03a3a', px + e.w / 2 - 2, py - 4, 4, 3); }
      continue;
    }
    if (x < -50 || x > T.W + 50) continue;
    switch (e.type) {
      case 'sign': item(b, I.sign, x, y); item(b, I.parrot, x + 1, y - 13 + (Math.floor(g.frame / 40) % 2)); break;
      case 'flag': {
        item(b, e.on ? I.flagOn : I.flagOff, x + 3, y);
        const startled = e.onT > 0;
        drawChar(b, 'pani', Math.round(x + 18), Math.round(y - (startled ? 2 : 0)), -1, poseOf(startled ? { onGround: false, vy: -1 } : { onGround: true, vx: 0, frame: g.frame + 11 }));
        break;
      }
      case 'star': if (e.alive) item(b, I.star, x, y - 3 + Math.round(Math.sin(g.frame / 12 + e.x * 0.05) * 2)); break;
      case 'snack': if (e.alive) item(b, I.snack, x, y - 1 + Math.round(Math.sin(g.frame / 15) * 1)); break;
      case 'dol': if (e.alive) item(b, I.dol, x, y); break;
      case 'crate': b.drawImage(SPR.tiles.crate, Math.round(x - 8), Math.round(y - 16)); break;
      case 'plate':
        item(b, e.pressed ? I.plateDown : I.plateUp, x, y);
        if (!e.pressed) { const bob = Math.floor(g.frame / 20) % 2; rect(b, '#6b3f1f', x - 4, y - 18 + bob, 8, 8); rect(b, '#c98a4a', x - 3, y - 17 + bob, 6, 6); rect(b, '#ffffff', x - 1, y - 8 + bob, 2, 2); }
        break;
      case 'button': item(b, e.downT > 0 ? I.buttonDown : I.buttonUp, x, y); break;
      case 'door': {
        const topY = Math.round(y - e.h), h = Math.round(e.h * (1 - e.open));
        rect(b, '#2a2f3a', x - 9, topY - 3, 18, 3);
        rect(b, e.open > 0.4 ? '#4fc24a' : '#e03a3a', x - 2, topY - 2, 4, 1);
        if (h > 0) {
          rect(b, '#2a2f3a', x - 8, topY, 16, h);
          rect(b, '#7a869c', x - 7, topY, 14, h - 1);
          for (let j = 2; j < h - 3; j += 4) rect(b, '#5c677d', x - 7, topY + j, 14, 1);
          if (h > 4) for (let i = 0; i < 4; i++) rect(b, i % 2 ? '#2a2f3a' : '#f6c21c', x - 7 + i * 4, topY + h - 4, i === 3 ? 2 : 4, 3);
        }
        if (e.timer > 0) { rect(b, '#2a2f3a', x - 10, topY - 9, 20, 4); rect(b, e.timer < 50 && (g.frame >> 2) % 2 ? '#e03a3a' : '#ffe37a', x - 9, topY - 8, Math.round(18 * e.timer / (e.tmax || 150)), 2); }
        break;
      }
      case 'robot':
        if (e.alive) {
          const s = Math.floor(g.frame / 10) % 2 ? I.robotA : I.robotB;
          b.drawImage(e.dir > 0 ? s.f : s.c, Math.round(x - 8), Math.round(y - 12));
        } else if (e.offT > 0 && (e.offT > 16 || e.offT % 4 < 2)) b.drawImage(I.robotOff.c, Math.round(x - 8), Math.round(y - 11));
        break;
      case 'drone':
        if (e.alive) b.drawImage((Math.floor(g.frame / 3) % 2 ? I.droneA : I.droneB).c, Math.round(x - 8), Math.round(y - 10));
        else if (e.offT > 0 && e.offT % 4 < 2) b.drawImage(I.droneOff.c, Math.round(x - 8), Math.round(y - 10));
        break;
      case 'goal': {
        const happy = g.state === 'clear';
        const hop = happy ? Math.round(Math.abs(Math.sin(g.clearT / 7)) * 7) : 0;
        drawChar(b, 'goldie', Math.round(x), Math.round(y - hop), -1, poseOf({ onGround: !happy, vx: 0, vy: -1, frame: g.frame, runDist: 0 }));
        item(b, I.ball, x - 18, y);
        break;
      }
      case 'boss': drawBoss(b, g, e, camX, OY); break;
      default: break;
    }
  }
  for (const q of g.bolts) item(b, I.bolt, q.x - camX, q.y + OY);
}

function player(b, g, camX, OY) {
  const p = g.p;
  for (const t of g.trail) {
    b.globalAlpha = 0.12 + t.life * 0.04;
    drawChar(b, T.chars[t.ci].id, Math.round(t.x - camX), Math.round(t.y + OY), t.face, poseOf({ dash: true }));
  }
  b.globalAlpha = 1;
  if (p.deadT > 0) return;
  if (p.inv > 0 && g.frame % 4 < 2 && g.state === 'play') return;
  let face = p.face;
  if (p.spinT > 0 && Math.floor(p.spinT / 3) % 2) face = -face;
  const pose = poseOf({ dash: p.dashT > 0, pound: p.pound, onGround: p.onGround, gliding: p.gliding, vx: p.vx, vy: p.vy, runDist: p.runDist, frame: g.frame, landT: p.landT, pushing: p.pushing });
  const x = Math.round(p.x - camX), y = Math.round(p.y + OY);
  drawChar(b, T.chars[p.ci].id, x, y, face, pose);
  if (p.spinT > 0) {
    b.fillStyle = '#ffffff';
    for (let k = 0; k < 3; k++) {
      const a = p.spinT * 0.9 + k * 2.09;
      b.fillRect(Math.round(x + Math.cos(a) * 15), Math.round(y - 9 + Math.sin(a) * 5), 2, 2);
    }
  }
  if (p.swapT > 0) {
    b.globalAlpha = p.swapT / T.SWAP_T * 0.7;
    b.fillStyle = '#ffffff';
    b.fillRect(x - 10, y - 25, 20, 26);
    b.globalAlpha = 1;
  }
}

export function panel(b, x, y, w, h) {
  b.fillStyle = 'rgba(20,24,40,0.86)'; b.fillRect(x, y, w, h);
  b.fillStyle = '#ffe37a';
  b.fillRect(x, y, w, 1); b.fillRect(x, y + h - 1, w, 1); b.fillRect(x, y, 1, h); b.fillRect(x + w - 1, y, 1, h);
}

function hud(b, g, texts, ui) {
  const I = SPR.items, p = g.p;
  for (let i = 0; i < g.maxHp; i++) b.drawImage((i < p.hp ? I.heart : I.heartOff).c, 6 + i * 9, 6);
  if (g.starTotal > 0) {
    const sx = 12 + g.maxHp * 9;
    b.drawImage(I.star.c, sx, 4);
    texts.push({ s: g.stars + '/' + g.starTotal, x: sx + 12, y: 4, size: 8, col: '#ffffff', align: 'left' });
  }
  for (let i = 0; i < 3; i++) {
    const bx = T.W - 6 - (3 - i) * 24, by = 4, cur = i === p.ci;
    b.fillStyle = cur ? '#ffe37a' : 'rgba(20,24,40,0.55)';
    b.fillRect(bx, by, 22, 17);
    b.fillStyle = cur ? '#fff8d8' : 'rgba(255,255,255,0.25)';
    b.fillRect(bx + 1, by + 1, 20, 15);
    b.globalAlpha = cur ? 1 : 0.55;
    b.drawImage(SPR.chars[T.chars[i].id].head.c, bx + 2, by + 2);
    b.globalAlpha = 1;
  }
  texts.push({ s: ui.t.names[p.ci] + ' · ' + ui.t.abil[p.ci], x: T.W - 6, y: 24, size: 8, col: '#ffffff', align: 'right' });
  const bo = g.boss;
  if (bo && !bo.gone) {
    for (let i = 0; i < 6; i++) {
      const col = i < bo.hp ? PHASE_COL[2 - Math.floor(i / 2)] : '#3a4050';
      rect(b, '#141828', 150 + i * 14, 6, 12, 7); rect(b, col, 151 + i * 14, 7, 10, 5);
    }
  }
  if (g.hint >= 0 && g.state === 'play') {
    panel(b, 32, 38, 320, 30);
    const lines = ui.hint(g.hint).split('\n');
    lines.forEach((s, i) => texts.push({ s, x: T.W / 2, y: 43 + i * 11 + (lines.length === 1 ? 5 : 0), size: 8, col: '#ffffff', align: 'center' }));
  } else if (g.bannerT > 0 && g.banner) {
    panel(b, 42, 38, 300, 30);
    const lines = ui.t[g.banner].split('\n');
    lines.forEach((s, i) => texts.push({ s, x: T.W / 2, y: 43 + i * 11 + (lines.length === 1 ? 5 : 0), size: 8, col: i === 0 ? '#ffe37a' : '#ffffff', align: 'center' }));
  }
  if (g.toastT > 0 && g.toast) texts.push({ s: ui.t[g.toast], x: T.W / 2, y: 78, size: 10, col: '#ffe37a', align: 'center' });
}

export function renderGame(b, g, ui) {
  const texts = [];
  const OY = T.H - g.L.h * TS;
  const sh = g.shake > 0 ? ((g.frame * 7) % 3 - 1) * Math.min(2, Math.ceil(g.shake / 3)) : 0;
  const camX = Math.round(g.cam.x) + sh;
  background(b, g.theme, g.cam.x, g.frame);
  tiles(b, g, camX, OY);
  entities(b, g, camX, OY);
  player(b, g, camX, OY);
  for (const q of g.parts) { b.fillStyle = q.col; b.fillRect(Math.round(q.x - camX), Math.round(q.y + OY), q.size, q.size); }
  hud(b, g, texts, ui);

  if (g.state === 'clear' && g.clearT > 40) {
    panel(b, 82, 46, 220, 112);
    texts.push({ s: ui.t.clear, x: T.W / 2, y: 55, size: 14, col: '#ffe37a', align: 'center' });
    const sec = Math.floor(g.time / 60);
    const tm = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    texts.push({ s: ui.stageName(g.stage), x: T.W / 2, y: 78, size: 8, col: '#cfe0ff', align: 'center' });
    texts.push({ s: ui.t.stars + '  ' + g.stars + ' / ' + g.starTotal + (g.dolTotal ? '     ' + ui.t.dol + '  ' + (g.dol ? 1 : 0) + ' / ' + g.dolTotal : ''), x: T.W / 2, y: 94, size: 8, col: '#ffffff', align: 'center' });
    texts.push({ s: ui.t.time + '  ' + tm + '     ' + ui.t.retries + '  ' + g.retries, x: T.W / 2, y: 108, size: 8, col: '#ffffff', align: 'center' });
    if (g.clearT > 70 && Math.floor(g.clearT / 30) % 2 === 0) texts.push({ s: ui.device === 'pad' ? ui.t.nextPad : ui.t.next, x: T.W / 2, y: 132, size: 8, col: '#ffe37a', align: 'center' });
  }
  if (g.paused) {
    b.fillStyle = 'rgba(16,20,40,0.55)'; b.fillRect(0, 0, T.W, T.H);
    panel(b, 102, 44, 180, 118);
    texts.push({ s: ui.t.paused, x: T.W / 2, y: 52, size: 12, col: '#ffe37a', align: 'center' });
    ui.pauseItems.forEach((s, i) => texts.push({ s: (i === ui.pauseSel ? '▶ ' : '   ') + s, x: 122, y: 76 + i * 14, size: 8, col: i === ui.pauseSel ? '#ffffff' : '#9fb0d0', align: 'left' }));
    texts.push({ s: ui.t.pauseHelp, x: T.W / 2, y: 148, size: 8, col: '#9fb0d0', align: 'center' });
  }
  return texts;
}

function ground(b, y) {
  for (let x = 0; x < T.W; x += 16) { b.drawImage(SPR.tiles.grass[(x / 16) % 2], x, y); for (let j = y + 16; j < T.H; j += 16) b.drawImage(SPR.tiles.dirt[(x / 16 + j) % 3], x, j); }
}

export function renderTitle(b, tf, ui, save, sel) {
  const texts = [];
  background(b, 'field', tf * 0.3, tf);
  ground(b, 184);
  const idle = (o) => poseOf({ onGround: true, vx: 0, frame: tf + o });
  drawChar(b, 'pani', 96, 184, 1, idle(7));
  drawChar(b, 'gombi', 146, 184, 1, idle(0));
  drawChar(b, 'tai', 192, 184 - Math.round(Math.abs(Math.sin(tf / 14)) * 4), 1, poseOf({ onGround: false, vy: -1 }));
  drawChar(b, 'luna', 238, 184, -1, idle(15));
  drawChar(b, 'goldie', 290, 184, -1, idle(22));
  item(b, SPR.items.ball, 268, 184);
  texts.push({ s: ui.t.title1, x: T.W / 2, y: 16, size: 22, col: '#ffe37a', align: 'center' });
  texts.push({ s: ui.t.title2, x: T.W / 2, y: 44, size: 14, col: '#ffffff', align: 'center' });
  texts.push({ s: ui.t.sub, x: T.W / 2, y: 66, size: 8, col: '#17324d', align: 'center', plain: true });
  const n = STAGES.length, bw = 62, gap = 8, x0 = (T.W - (n * bw + (n - 1) * gap)) / 2;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (bw + gap), y = 86, open = i <= save.unlocked, cur = i === sel;
    rect(b, cur ? '#ffe37a' : '#141828', x - 1, y - 1, bw + 2, 44);
    rect(b, open ? '#27406a' : '#3a4050', x, y, bw, 42);
    texts.push({ s: STAGES[i].id, x: x + bw / 2, y: y + 4, size: 10, col: open ? '#ffffff' : '#8a93a6', align: 'center' });
    const best = save.best[i];
    if (!open) texts.push({ s: ui.t.locked, x: x + bw / 2, y: y + 24, size: 8, col: '#8a93a6', align: 'center' });
    else if (best) {
      b.drawImage(SPR.items.star.c, x + 6, y + 21);
      texts.push({ s: best.stars + '/' + best.total, x: x + 18, y: y + 21, size: 8, col: '#ffe37a', align: 'left' });
      if (best.dol) b.drawImage(SPR.items.dol.c, x + 44, y + 25);
      texts.push({ s: ui.t.done, x: x + bw / 2, y: y + 32, size: 8, col: '#8fe36a', align: 'center' });
    } else texts.push({ s: ui.t.fresh, x: x + bw / 2, y: y + 24, size: 8, col: '#cfe0ff', align: 'center' });
    if (cur) rect(b, '#ffe37a', x + bw / 2 - 2, y + 46 + (Math.floor(tf / 15) % 2), 4, 3);
  }
  if (Math.floor(tf / 30) % 2 === 0) texts.push({ s: ui.device === 'pad' ? ui.t.startPad : ui.t.start, x: T.W / 2, y: 142, size: 8, col: '#ffffff', align: 'center' });
  texts.push({ s: ui.t.clickFirst, x: T.W / 2, y: 204, size: 8, col: '#ffe9c9', align: 'center' });
  return texts;
}

export function renderCard(b, stage, t, ui) {
  const texts = [];
  background(b, STAGES[stage].theme, 0, t);
  b.fillStyle = 'rgba(16,20,40,0.6)'; b.fillRect(0, 0, T.W, T.H);
  panel(b, 72, 70, 240, 70);
  texts.push({ s: STAGES[stage].boss ? 'BOSS' : 'STAGE ' + STAGES[stage].id, x: T.W / 2, y: 80, size: 12, col: '#ffe37a', align: 'center' });
  texts.push({ s: ui.stageName(stage), x: T.W / 2, y: 104, size: 10, col: '#ffffff', align: 'center' });
  const ids = ['gombi', 'tai', 'luna'];
  ids.forEach((id, i) => drawChar(b, id, 160 + i * 32, 132 + 30, 1, poseOf({ onGround: true, vx: 2, runDist: t * 1.5 + i * 6, frame: t })));
  return texts;
}

// wordless-ish opening: 골디 chases the ball into 별삐's star machine
export function renderIntro(b, t, ui) {
  const texts = [];
  background(b, 'field', 0, t);
  ground(b, 184);
  const mx = 220, bump = 96;
  const shake = t >= bump && t < bump + 12 ? ((t % 4) < 2 ? 2 : -2) : 0;
  // machine
  rect(b, '#2a2f3a', mx - 15 + shake, 150, 30, 34); rect(b, '#74829c', mx - 14 + shake, 151, 28, 32);
  rect(b, '#16233a', mx - 9 + shake, 156, 18, 14);
  if (t < bump) item(b, SPR.items.star, mx + shake, 168);
  rect(b, t < bump ? '#4fc24a' : '#e03a3a', mx - 9 + shake, 174, 4, 3); rect(b, '#f6c21c', mx + 5 + shake, 174, 4, 3);
  rect(b, '#2a2f3a', mx - 1 + shake, 144, 2, 6); rect(b, (t >> 3) % 2 ? '#ffe37a' : '#ffffff', mx - 2 + shake, 141, 4, 3);
  // ball + 골디
  const bx = Math.min(mx - 22, 20 + t * 2.1);
  item(b, SPR.items.ball, t < bump ? bx : mx - 22 - Math.min(30, (t - bump) * 1.2), 184);
  const gx = Math.min(mx - 44, -20 + t * 2.1);
  if (t < bump) drawChar(b, 'goldie', Math.round(gx), 184, 1, poseOf({ onGround: true, vx: 2, runDist: t * 2.1, frame: t }));
  else drawChar(b, 'goldie', mx - 60, 184 - (t < bump + 30 ? Math.round(Math.abs(Math.sin((t - bump) / 5)) * 5) : 0), 1, poseOf(t < bump + 60 ? { onGround: false, vy: 1 } : { onGround: true, vx: 0, frame: t }));
  // stars fly away
  if (t >= bump) {
    const u = t - bump;
    for (let k = 0; k < 14; k++) {
      const a = -Math.PI + (k / 13) * Math.PI + Math.sin(k * 7) * 0.2, sp = 1.6 + (k % 4) * 0.5;
      const sx = mx + Math.cos(a) * sp * u, sy = 158 + Math.sin(a) * sp * u * 0.8;
      if (sx > -10 && sx < T.W + 10 && sy > -10) item(b, SPR.items.star, sx, sy);
    }
    if (u < 6) { b.fillStyle = 'rgba(255,255,255,' + (0.8 - u * 0.13) + ')'; b.fillRect(0, 0, T.W, T.H); }
  }
  // the three friends arrive
  if (t > 190) {
    const u = t - 190;
    const xs = [60, 92, 124], ids = ['luna', 'tai', 'gombi'];
    ids.forEach((id, i) => {
      const tx = xs[i], x = Math.min(tx, -30 - i * 26 + u * 2.2), moving = x < tx;
      drawChar(b, id, Math.round(x), 184, 1, poseOf(moving ? { onGround: true, vx: 2, runDist: u * 2.2, frame: t } : { onGround: true, vx: 0, frame: t + i * 9 }));
    });
  }
  panel(b, 32, 14, 320, 34);
  if (t > 20) texts.push({ s: ui.t.intro1, x: T.W / 2, y: 20, size: 8, col: '#ffffff', align: 'center' });
  if (t > 200) texts.push({ s: ui.t.intro2, x: T.W / 2, y: 33, size: 8, col: '#ffe37a', align: 'center' });
  if (t > 40 && Math.floor(t / 30) % 2 === 0) texts.push({ s: ui.device === 'pad' ? ui.t.skipPad : ui.t.skip, x: T.W - 8, y: 204, size: 8, col: '#ffffff', align: 'right' });
  return texts;
}

export function renderEnding(b, t, ui, save) {
  const texts = [];
  background(b, 'field', t * 0.4, t);
  ground(b, 184);
  for (let k = 0; k < 16; k++) {
    const x = (k * 53 + 20) % T.W, y = 190 - ((t * (0.6 + (k % 5) * 0.2) + k * 40) % 220);
    item(b, SPR.items.star, x, y);
  }
  const ids = ['pani', 'gombi', 'tai', 'luna', 'goldie'];
  ids.forEach((id, i) => {
    const hop = Math.round(Math.abs(Math.sin(t / 9 + i * 0.8)) * 8);
    drawChar(b, id, 104 + i * 44, 184 - hop, i < 3 ? 1 : -1, poseOf(hop > 1 ? { onGround: false, vy: -1 } : { onGround: true, vx: 0, frame: t }));
  });
  panel(b, 52, 18, 280, 96);
  texts.push({ s: ui.t.end1, x: T.W / 2, y: 26, size: 16, col: '#ffe37a', align: 'center' });
  let st = 0, tot = 0, dl = 0, dt = 0;
  save.best.forEach((bst, i) => { if (bst) { st += bst.stars; dl += bst.dol ? 1 : 0; } tot += STAGES[i].starTotal || 0; dt += STAGES[i].dolTotal || 0; });
  texts.push({ s: ui.t.stars + '  ' + st + ' / ' + tot + '     ' + ui.t.dol + '  ' + dl + ' / ' + dt, x: T.W / 2, y: 52, size: 8, col: '#ffffff', align: 'center' });
  texts.push({ s: ui.t.end2, x: T.W / 2, y: 68, size: 8, col: '#ffffff', align: 'center' });
  texts.push({ s: ui.t.credit1, x: T.W / 2, y: 86, size: 8, col: '#9fb0d0', align: 'center' });
  texts.push({ s: ui.t.credit2, x: T.W / 2, y: 98, size: 8, col: '#9fb0d0', align: 'center' });
  if (t > 90 && Math.floor(t / 30) % 2 === 0) texts.push({ s: ui.device === 'pad' ? ui.t.toTitlePad : ui.t.toTitle, x: T.W / 2, y: 124, size: 8, col: '#ffffff', align: 'center' });
  return texts;
}
