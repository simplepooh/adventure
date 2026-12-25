// Draws into the 384x216 buffer. Text is returned as a list and drawn by main.js
// at full resolution, so Korean stays sharp.
import { T } from './tuning.js?v=1ec5c5a5';
import { SPR, WEAR, drawChar, poseOf } from './sprites.js?v=1ec5c5a5';
import { STAGES } from './levels.js?v=1ec5c5a5';

const TS = T.TILE;
const PHASE_COL = ['#f08a24', '#8a5fd0', '#f6c21c'];
const FRIEND_COL = { gombi: '#f6c21c', tai: '#f08a24', luna: '#8a5fd0' };
// tile sets per theme: [body, top]
const GROUND = { field: ['dirt', 'grass'], sky: ['dirt', 'grass'], lab: ['dirt', 'grass'], cave: ['rockBody', 'rockTop'], snow: ['snowBody', 'snowTop'], icecave: ['iceRockBody', 'iceRockTop'], factory: ['factBody', 'factTop'], core: ['factBody', 'factTop'] };
const BACK = { cave: 'rockBack', snow: 'iceBack', icecave: 'iceBack', factory: 'factBack', core: 'factBack' };
const BLOCK = { lab: 'metal', factory: 'metal', core: 'metal', snow: 'frostBrick', icecave: 'frostBrick' };
const METAL = { lab: 1, factory: 1, core: 1 }, ICY = { snow: 1, icecave: 1 };
const PIT = {
  field: ['rgba(24,48,90,0.18)', 'rgba(24,48,90,0.34)', 'rgba(24,48,90,0.5)', 'rgba(20,36,70,0.66)'],
  snow: ['rgba(40,80,140,0.22)', 'rgba(36,70,130,0.4)', 'rgba(30,60,118,0.58)', 'rgba(24,46,96,0.74)'],
  cave: ['rgba(8,6,16,0.3)', 'rgba(8,6,16,0.5)', 'rgba(8,6,16,0.68)', 'rgba(6,4,12,0.84)'],
  icecave: ['rgba(6,12,28,0.3)', 'rgba(6,12,28,0.5)', 'rgba(6,12,28,0.68)', 'rgba(4,8,20,0.84)'],
  factory: ['rgba(6,8,16,0.35)', 'rgba(6,8,16,0.55)', 'rgba(6,8,16,0.72)', 'rgba(4,6,12,0.86)'],
  core: ['rgba(4,6,18,0.35)', 'rgba(4,6,18,0.55)', 'rgba(4,6,18,0.72)', 'rgba(2,4,12,0.86)'],
};

export function rect(b, col, x, y, w, h) { b.fillStyle = col; b.fillRect(Math.round(x), Math.round(y), w, h); }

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
  } else if (theme === 'snow') {
    rect(b, '#9fcdf2', 0, 0, T.W, 64); rect(b, '#c3e2f8', 0, 64, T.W, 56); rect(b, '#e3f2fd', 0, 120, T.W, 96);
    for (let i = 0; i < 4; i++) cloud(b, Math.round(((i * 181 - cam * 0.08) % 660 + 660) % 660 - 40), 14 + (i * 31) % 40, '#f4faff', '#dcecfa');
    // far mountains with snow caps
    for (let x = 0; x < T.W; x++) {
      const wx = x + cam * 0.15;
      const h = 70 + Math.abs(((wx * 0.9) % 120) - 60) * 0.9 + Math.sin(wx * 0.05) * 6;
      const top = Math.round(T.H - 30 - h);
      b.fillStyle = '#b4cfe8'; b.fillRect(x, top, 1, 220);
      b.fillStyle = '#ffffff'; b.fillRect(x, top, 1, Math.max(3, Math.round(h * 0.22)));
    }
    hills(b, cam, 0.4, 24, 10, 0.03, 0.08, '#f2f9ff');
    // pine trees on the near hill
    for (let i = 0; i < 9; i++) {
      const x = Math.round(((i * 83 - cam * 0.4) % 560 + 560) % 560 - 30), y = T.H - 44 - (i * 7) % 12;
      rect(b, '#5a4632', x + 5, y + 12, 2, 5);
      for (let k = 0; k < 3; k++) { rect(b, '#3f7a63', x + 3 - k * 1.5, y + k * 4, 6 + k * 3, 4); rect(b, '#ffffff', x + 3 - k * 1.5, y + k * 4, 6 + k * 3, 1); }
    }
    b.fillStyle = '#ffffff';
    for (let i = 0; i < 46; i++) {
      const x = ((i * 53 + frame * (0.25 + (i % 3) * 0.12) - cam * 0.5) % T.W + T.W) % T.W;
      const y = (i * 37 + frame * (0.5 + (i % 4) * 0.18)) % T.H;
      b.fillRect(Math.round(x), Math.round(y), i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
    }
  } else if (theme === 'icecave') {
    rect(b, '#0f1c33', 0, 0, T.W, 80); rect(b, '#14274a', 0, 80, T.W, 70); rect(b, '#1b3460', 0, 150, T.W, 66);
    b.fillStyle = '#1f3f72';
    for (let x = 0; x < T.W; x += 2) {
      const wx = Math.floor((x + cam * 0.2) / 2);
      const h = 12 + ((wx * 41) % 29) + Math.sin(wx * 0.33) * 7;
      b.fillRect(x, 0, 2, Math.round(h));
    }
    b.fillStyle = '#28508c';
    for (let x = 0; x < T.W; x += 2) {
      const wx = Math.floor((x + cam * 0.45) / 2);
      const h = 16 + ((wx * 47) % 19) + Math.sin(wx * 0.19 + 2) * 9;
      b.fillRect(x, Math.round(T.H - 28 - h), 2, 200);
    }
    for (let i = 0; i < 12; i++) {
      const x = ((i * 91 - cam * 0.3) % 540 + 540) % 540 - 20, y = 30 + (i * 47) % 120;
      rect(b, (frame + i * 13) % 70 < 35 ? '#ffffff' : '#8fd4f7', x, y, 2, 2);
      if ((frame + i * 13) % 70 < 12) { rect(b, '#ffffff', x - 2, y, 6, 2); rect(b, '#ffffff', x, y - 2, 2, 6); }
    }
  } else if (theme === 'factory') {
    rect(b, '#1c2333', 0, 0, T.W, T.H);
    for (let x = -((cam * 0.2) % 64); x < T.W; x += 64) { rect(b, '#242d42', x, 0, 60, T.H); rect(b, '#2c3750', x + 4, 20, 52, 2); rect(b, '#2c3750', x + 4, 120, 52, 2); }
    // windows to the night sky
    for (let i = 0; i < 4; i++) {
      const x = Math.round(((i * 150 - cam * 0.3) % 600 + 600) % 600 - 60);
      rect(b, '#0b1124', x, 40, 46, 34); rect(b, '#55627a', x - 1, 39, 48, 1); rect(b, '#55627a', x - 1, 74, 48, 1); rect(b, '#55627a', x + 22, 40, 2, 34);
      rect(b, '#ffffff', x + 7 + i * 3, 48, 1, 1); rect(b, '#ffe37a', x + 34 - i * 2, 62, 1, 1); rect(b, '#bfe9ff', x + 15, 66 - i * 3, 1, 1);
    }
    // turning gears
    for (let i = 0; i < 3; i++) {
      const cx = Math.round(((i * 210 + 90 - cam * 0.45) % 630 + 630) % 630 - 40), cy = 128 + (i % 2) * 14, R = 16 + (i % 2) * 5;
      rect(b, '#2f3a55', cx - R, cy - 3, R * 2, 6); rect(b, '#2f3a55', cx - 3, cy - R, 6, R * 2);
      const a = frame * 0.03 * (i % 2 ? -1 : 1);
      for (let k = 0; k < 4; k++) { const an = a + k * Math.PI / 2 + Math.PI / 4; rect(b, '#2f3a55', cx + Math.cos(an) * (R - 3) - 3, cy + Math.sin(an) * (R - 3) - 3, 6, 6); }
      rect(b, '#3d4a6b', cx - R + 5, cy - R + 5, R * 2 - 10, R * 2 - 10); rect(b, '#1c2333', cx - 3, cy - 3, 6, 6);
    }
    for (let x = 0; x < T.W; x += 12) rect(b, (Math.floor((x + cam * 0.6) / 12) % 2) ? '#f6c21c' : '#2a2f3a', x, 8, 12, 3);
  } else if (theme === 'core') {
    rect(b, '#0a0f24', 0, 0, T.W, 90); rect(b, '#111a3a', 0, 90, T.W, 70); rect(b, '#182452', 0, 160, T.W, 56);
    for (let i = 0; i < 60; i++) {
      const x = ((i * 71 - cam * (0.05 + (i % 3) * 0.05)) % T.W + T.W) % T.W, y = (i * 43) % 170;
      const tw = (frame + i * 19) % 90;
      rect(b, tw < 45 ? '#ffffff' : i % 4 === 0 ? '#ffe37a' : '#8fa6e8', x, y, tw < 8 && i % 6 === 0 ? 2 : 1, tw < 8 && i % 6 === 0 ? 2 : 1);
    }
    // a big ringed planet and the glow of the star machine
    const px0 = Math.round(280 - cam * 0.08);
    for (let j = -22; j <= 22; j++) { const w = Math.round(Math.sqrt(22 * 22 - j * j)); rect(b, j < -6 ? '#6f7fd0' : j < 8 ? '#5566b8' : '#42509a', px0 - w, 56 + j, w * 2, 1); }
    rect(b, '#c9d3ff', px0 - 34, 58, 68, 2); rect(b, '#8fa6e8', px0 - 30, 60, 60, 1);
    b.fillStyle = 'rgba(255,227,122,' + (0.018 + 0.008 * Math.sin(frame / 20)).toFixed(3) + ')';
    for (let k = 0; k < 4; k++) b.fillRect(T.W / 2 - 50 - k * 26, 0, 100 + k * 52, T.H);
    for (let x = -((cam * 0.5) % 48); x < T.W + 48; x += 48) rect(b, '#1f2c5e', x, 172, 2, 44);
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
        const body = up === '#' || up === 'V' || up === ',' || up === '=' || up === 'I' || ty === 0;
        const set = GROUND[th] || GROUND.field;
        img = body ? SPR.tiles[set[0]][(tx * 7 + ty * 3) % 3] : SPR.tiles[set[1]][tx % 2];
      } else if (ch === ',') img = SPR.tiles[BACK[th] || 'cave'];
      else if (ch === '=') img = SPR.tiles[BLOCK[th] || 'brick'];
      else if (ch === 'X') img = SPR.tiles.crackWall;
      else if (ch === 'V') img = SPR.tiles.crackFloor;
      else if (ch === '^') img = SPR.tiles.spike;
      else if (ch === 'v') img = SPR.tiles.spikeDown;
      else if (ch === 'I') img = SPR.tiles.ice[(tx + ty) % 2];
      else if (ch === '>') img = SPR.tiles.belt[(g.frame >> 2) % 4];
      else if (ch === '<') img = SPR.tiles.beltL[(g.frame >> 2) % 4];
      if (img) b.drawImage(img, tx * TS - camX, ty * TS + OY);
      // decoration on open ground tops (no gameplay effect)
      if (ch === '#' && L.at(tx, ty - 1) === '.' && ty > 0) {
        const hsh = (tx * 2654435761) >>> 0, k = hsh % 9, I = SPR.items;
        const dx = tx * TS - camX + 3 + (hsh >> 8) % 6, dy = ty * TS + OY;
        if (th === 'cave' || th === 'icecave') { if (k === 2) b.drawImage(I.crystal.c, dx, dy - 5); }
        else if (th === 'snow') { if (k === 1 || k === 6) { rect(b, '#ffffff', dx, dy - 2, 5, 2); rect(b, '#ffffff', dx + 1, dy - 3, 3, 1); } }
        else if (th === 'factory' || th === 'core' || th === 'lab') { /* no plants on metal floors */ }
        else if (k === 1 || k === 5) b.drawImage(I.tuft.c, dx, dy - 3);
        else if (k === 3) b.drawImage(I.flower.c, dx, dy - 6);
        else if (k === 7) b.drawImage(I.flowerP.c, dx, dy - 6);
      }
    }
  }
  // a bottomless pit is shaded so that it never looks like ground in front of a bright background
  if (!g.boss) {
    const pit = PIT[th] || PIT.field, y0 = 11 * TS + OY;
    for (let tx = x0; tx <= x1; tx++) {
      if (L.solid(tx, 11) || L.solid(tx, 12) || tx >= L.w) continue;
      const px0 = tx * TS - camX;
      for (let k = 0; k < 4; k++) { b.fillStyle = pit[k]; b.fillRect(px0, y0 + 2 + k * 7, TS, k === 3 ? 40 : 7); }
    }
  }
  for (const d of L.decals) b.drawImage(SPR.tiles[d.kind], d.tx * TS - camX, d.ty * TS + OY);
}

export function item(b, spr, x, y) { b.drawImage(spr.c, Math.round(x - spr.w / 2), Math.round(y - spr.h)); }

export function drawBoss(b, g, e, camX, OY) {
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
  const dizzy = (e.st === 'hover' && e.rest > 0) || e.st === 'stun' || e.st === 'flip' || e.st === 'dead' || e.st === 'recoil';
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

// boss 2: a round snow plow robot with a plow blade and a woolly hat
export function drawBoss2(b, g, e, camX, OY) {
  if (e.gone) return;
  if (e.flash > 0 && Math.floor(e.flash / 3) % 2) return;
  const x = Math.round(e.x - camX), floor = 11 * TS + OY;
  const sink = Math.round((e.sink || 0) * 30);
  const y = Math.round(e.y + OY) + sink;
  const O = '#22304a', W = '#eef6ff', S = '#c9dcf2', D = '#8fa9c9';
  const top = y - 34, bx = x - 22;
  const shakeX = e.st === 'aim' ? ((e.t % 4) < 2 ? 1 : -1) : 0;
  // shadow on the floor while it hangs in the air
  if (e.st === 'aim' || e.st === 'leap' || e.st === 'slam') { const w = e.st === 'aim' ? 30 + ((e.t >> 2) % 2) * 4 : 26; rect(b, 'rgba(10,20,40,0.45)', x - w / 2, floor - 2, w, 3); }
  b.save();
  b.beginPath(); b.rect(0, 0, T.W, floor); b.clip(); // sinking into the snow
  // body: two snow balls
  rect(b, O, bx + 2 + shakeX, top + 12, 40, 22); rect(b, O, bx + shakeX, top + 16, 44, 14);
  rect(b, W, bx + 3 + shakeX, top + 13, 38, 20); rect(b, W, bx + 1 + shakeX, top + 17, 42, 12);
  rect(b, S, bx + 3 + shakeX, top + 28, 38, 5);
  rect(b, O, bx + 8 + shakeX, top, 28, 16); rect(b, W, bx + 9 + shakeX, top + 1, 26, 14); rect(b, S, bx + 9 + shakeX, top + 12, 26, 3);
  // hat (and the ice crown in phase 3)
  rect(b, O, bx + 10 + shakeX, top - 5, 24, 6); rect(b, '#e0445a', bx + 11 + shakeX, top - 4, 22, 4); rect(b, '#ffffff', bx + 11 + shakeX, top - 1, 22, 1);
  if (e.phase === 3) for (let i = 0; i < 3; i++) { const cx = bx + 13 + i * 8 + shakeX; rect(b, '#8fd4f7', cx, top - 13, 4, 8); rect(b, '#ffffff', cx, top - 13, 1, 8); rect(b, '#8fd4f7', cx + 1, top - 15, 2, 2); }
  // face
  const dizzy = e.st === 'dizzy' || e.st === 'tired' || e.st === 'stuck' || e.st === 'dead';
  const angry = e.st === 'roll' || e.st === 'throw' || e.st === 'aim' || e.st === 'slam' || e.st === 'leap';
  for (const ex of [bx + 13, bx + 25]) {
    rect(b, O, ex - 1 + shakeX, top + 3, 8, 8); rect(b, '#ffffff', ex + shakeX, top + 4, 6, 6);
    if (dizzy) { rect(b, O, ex + 1 + shakeX, top + 5, 1, 1); rect(b, O, ex + 4 + shakeX, top + 5, 1, 1); rect(b, O, ex + 2 + shakeX, top + 6, 2, 2); rect(b, O, ex + 1 + shakeX, top + 8, 1, 1); rect(b, O, ex + 4 + shakeX, top + 8, 1, 1); }
    else rect(b, angry ? '#e03a3a' : O, ex + (e.dir > 0 ? 3 : 1) + shakeX, top + 5, 2, 4);
  }
  if (angry) { rect(b, O, bx + 12 + shakeX, top + 2, 8, 1); rect(b, O, bx + 24 + shakeX, top + 2, 8, 1); }
  rect(b, '#f08a24', x - 2 + e.dir * 2 + shakeX, top + 9, 4, 3); // carrot nose
  // plow blade
  const fx = e.dir > 0 ? bx + 38 : bx - 4;
  rect(b, O, fx + shakeX, top + 18, 10, 16); rect(b, '#f6c21c', fx + 1 + shakeX, top + 19, 8, 14);
  for (let i = 0; i < 3; i++) rect(b, O, fx + 1 + shakeX, top + 21 + i * 4, 8, 1);
  // lamp: which friend can hurt it now
  const col = FRIEND_COL[e.order[e.phase - 1]];
  rect(b, O, x - 3 + shakeX, top - 9, 6, 4); rect(b, (g.frame >> 3) % 2 ? col : '#ffffff', x - 2 + shakeX, top - 8, 4, 2);
  if (dizzy && e.st !== 'dead') for (let k = 0; k < 3; k++) { const a = g.frame * 0.15 + k * 2.09; rect(b, '#ffe37a', x + Math.cos(a) * 16, top - 12 + Math.sin(a) * 3, 2, 2); }
  if (e.st === 'tired') { for (let i = 0; i < 3; i++) { rect(b, col, x - 26 - i * 2, top + 14 + i * 2, 2, 2); rect(b, col, x - 26 - i * 2, top + 24 - i * 2, 2, 2); rect(b, col, x + 24 + i * 2, top + 14 + i * 2, 2, 2); rect(b, col, x + 24 + i * 2, top + 24 - i * 2, 2, 2); } }
  if (e.st === 'stuck') for (let i = 0; i < 3; i++) { rect(b, col, x - 6 + i * 2, top - 24 + i * 2, 2, 2); rect(b, col, x + 4 - i * 2, top - 24 + i * 2, 2, 2); }
  b.restore();
  if (sink > 2) for (let i = 0; i < 5; i++) rect(b, '#ffffff', x - 22 + i * 10 + ((g.frame >> 2) % 3), floor - 3, 6, 3);
}

// boss 3: the star machine hangs from the ceiling; its eye comes down in the last phase
export function drawBoss3(b, g, e, camX, OY) {
  if (e.gone) return;
  const x = Math.round(e.x - camX), y = Math.round(e.y + OY), floor = 11 * TS + OY;
  const O = '#161b33', M = '#55627a', H = '#8793b3', D = '#3b4358';
  const blink = e.flash > 0 && Math.floor(e.flash / 3) % 2;
  const col = FRIEND_COL[e.order[Math.min(2, e.phase - 1)]];
  // shield links from the pylons (phase 1)
  for (const o of g.L.ents) {
    if (o.type !== 'pylon') continue;
    const px = Math.round(o.x - camX), py = Math.round(o.y + OY);
    if (o.alive) {
      if (e.phase === 1 && e.st !== 'dead') for (let k = 0; k < 9; k++) { const u = k / 8; rect(b, (g.frame + k) % 6 < 3 ? '#8fe6ff' : '#ffffff', px + (x - px) * u + ((g.frame >> 1) % 2), py - 34 + (y - 14 - (py - 34)) * u, 2, 2); }
      rect(b, O, px - 8, py - 32, 16, 32); rect(b, '#74829c', px - 7, py - 31, 14, 30); rect(b, '#a9b4c6', px - 7, py - 31, 14, 1);
      for (let j = 0; j < 3; j++) rect(b, (g.frame >> 2) % 3 === j ? '#ffffff' : '#8fe6ff', px - 4, py - 26 + j * 8, 8, 4);
      rect(b, O, px - 5, py - 37, 10, 5); rect(b, (g.frame >> 3) % 2 ? FRIEND_COL.tai : '#ffffff', px - 3, py - 36, 6, 3);
      // while the machine hits back, the pylon is closed inside a bubble
      if (e.cool > 0 && e.st === 'fight') { const c = (g.frame >> 2) % 2 ? '#ffffff' : '#8fe6ff'; rect(b, c, px - 11, py - 40, 22, 1); rect(b, c, px - 12, py - 39, 1, 39); rect(b, c, px + 11, py - 39, 1, 39); b.fillStyle = 'rgba(143,230,255,0.22)'; b.fillRect(px - 11, py - 39, 22, 39); }
      // orange chevrons: 타이's dash
      else for (let i = 0; i < 3; i++) { rect(b, FRIEND_COL.tai, px - 12 - i * 2, py - 18 + i * 2, 2, 2); rect(b, FRIEND_COL.tai, px - 12 - i * 2, py - 10 - i * 2, 2, 2); rect(b, FRIEND_COL.tai, px + 10 + i * 2, py - 18 + i * 2, 2, 2); rect(b, FRIEND_COL.tai, px + 10 + i * 2, py - 10 - i * 2, 2, 2); }
    } else { rect(b, O, px - 8, py - 6, 16, 6); rect(b, '#5c677d', px - 7, py - 5, 14, 5); }
  }
  // buttons (phase 2)
  for (const o of g.L.ents) {
    if (o.type !== 'bbutton') continue;
    const px = Math.round(o.x - camX), py = Math.round(o.y + OY), up = Math.round(o.up * 6);
    rect(b, O, px - 9, py - 2, 18, 2);
    if (up > 0) { rect(b, O, px - 7, py - 2 - up, 14, up); rect(b, '#e0445a', px - 6, py - 1 - up, 12, Math.max(1, up - 1)); rect(b, '#ff9ab8', px - 5, py - 1 - up, 4, 1); if ((g.frame >> 3) % 2) for (let i = 0; i < 3; i++) { rect(b, FRIEND_COL.gombi, px - 4 + i * 2, py - 16 - up + i * 2, 2, 2); rect(b, FRIEND_COL.gombi, px + 4 - i * 2, py - 16 - up + i * 2, 2, 2); } }
    if (o.shotT > 0) { const u = 1 - o.shotT / 24; rect(b, '#ffe37a', px - 2, py - 8 - (py - 8 - y) * u, 4, 10); rect(b, '#ffffff', px - 1, py - 8 - (py - 8 - y) * u, 2, 10); }
  }
  if (!blink) {
    // machine body
    rect(b, O, x - 42, y - 46, 84, 46); rect(b, M, x - 40, y - 44, 80, 42); rect(b, H, x - 40, y - 44, 80, 2); rect(b, D, x - 40, y - 8, 80, 6);
    rect(b, O, x - 50, y - 36, 10, 22); rect(b, D, x - 48, y - 34, 8, 18); rect(b, O, x + 40, y - 36, 10, 22); rect(b, D, x + 40, y - 34, 8, 18);
    for (let i = 0; i < 7; i++) rect(b, i % 2 ? '#f6c21c' : '#2a2f3a', x - 40 + i * 12, y - 2, 12, 2);
    // window with the star inside
    rect(b, O, x - 16, y - 36, 32, 24); rect(b, '#0b1124', x - 14, y - 34, 28, 20);
    const sy = y - 24 + Math.round(Math.sin(g.frame / 9) * 2);
    const sc = e.st === 'dead' ? '#9aa3b2' : (g.frame >> 2) % 2 ? '#ffe37a' : '#fff3b8';
    rect(b, sc, x - 2, sy - 6, 4, 12); rect(b, sc, x - 6, sy - 2, 12, 4); rect(b, '#ffffff', x - 1, sy - 1, 2, 2);
    // lamps
    for (let i = 0; i < 3; i++) { rect(b, O, x - 34 + i * 6, y - 40, 5, 4); rect(b, i < Math.ceil(e.hp / 2) ? col : '#3a4050', x - 33 + i * 6, y - 39, 3, 2); }
    rect(b, O, x + 20, y - 40, 14, 4); rect(b, e.cool > 0 && e.st === 'fight' ? ((g.frame >> 1) % 2 ? '#e03a3a' : '#ffffff') : (g.frame >> 3) % 2 ? col : '#ffffff', x + 21, y - 39, 12, 2);
    // angry eyes on the side panels
    for (const ex of [x - 32, x + 22]) { rect(b, O, ex, y - 30, 10, 9); rect(b, '#ffffff', ex + 1, y - 29, 8, 7); if (e.st === 'dead') { rect(b, O, ex + 2, y - 28, 2, 2); rect(b, O, ex + 6, y - 28, 2, 2); rect(b, O, ex + 4, y - 26, 2, 2); } else rect(b, '#e03a3a', ex + (g.p.x > e.x ? 5 : 2), y - 28, 3, 5); }
  }
  // the eye on its arm (phase 3)
  if (e.phase === 3 && e.st !== 'dead') {
    const ex = Math.round(e.ex - camX), ey = Math.round(e.ey + OY);
    for (let k = 0; k < 6; k++) { const u = k / 6; rect(b, D, x + (ex - x) * u - 1, y + (ey - 12 - y) * u, 3, 3); }
    if (!blink) {
      rect(b, O, ex - 12, ey - 10, 24, 20); rect(b, O, ex - 10, ey - 12, 20, 24);
      rect(b, H, ex - 10, ey - 10, 20, 20); rect(b, '#ffffff', ex - 7, ey - 7, 14, 14);
      if (e.cool > 0) { rect(b, H, ex - 7, ey - 7, 14, 14); rect(b, O, ex - 7, ey - 1, 14, 2); } // eyelid shut
      else {
        rect(b, '#e03a3a', ex - 3 + Math.sign(g.p.x - e.ex) * 2, ey - 3 + (g.p.y - 10 > e.ey ? 2 : -1), 6, 6); rect(b, O, ex - 1 + Math.sign(g.p.x - e.ex) * 2, ey - 1 + (g.p.y - 10 > e.ey ? 2 : -1), 2, 2);
        for (let i = 0; i < 3; i++) { rect(b, col, ex - 6 + i * 2, ey - 24 + i * 2, 2, 2); rect(b, col, ex + 4 - i * 2, ey - 24 + i * 2, 2, 2); }
      }
    }
  }
  // floor sweep
  if (g.sweep) {
    const s = g.sweep, sx = Math.round(s.x - camX);
    if (s.warn > 0) { if ((s.warn >> 2) % 2) { rect(b, '#ff5a8a', sx - 3, floor - 12, 6, 12); for (let k = 1; k < 6; k++) rect(b, '#ff5a8a', sx + s.dir * k * 14, floor - 3, 6, 2); } }
    else { rect(b, '#ff5a8a', sx - 4, floor - 11, 8, 11); rect(b, '#ffffff', sx - 1, floor - 11, 2, 11); rect(b, 'rgba(255,90,138,0.35)', sx - s.dir * 18, floor - 6, 18, 5); }
  }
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
      rect(b, METAL[g.theme] ? '#74829c' : dim ? '#8f8a84' : ICY[g.theme] ? '#8fd4f7' : '#c98a4a', px + 1, py + 1, e.w - 2, 5);
      rect(b, METAL[g.theme] ? '#a9b4c6' : dim ? '#b5b0a9' : ICY[g.theme] ? '#e9faff' : '#f0bd7e', px + 1, py + 1, e.w - 2, 1);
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
      case 'star': if (e.alive) { if (e.old) b.globalAlpha = 0.45; item(b, I.star, x, y - 3 + Math.round(Math.sin(g.frame / 12 + e.x * 0.05) * 2)); b.globalAlpha = 1; } break; // pale = already in the collection
      case 'snack': if (e.alive) item(b, I.snack, x, y - 1 + Math.round(Math.sin(g.frame / 15) * 1)); break;
      case 'dol': if (e.alive && !Object.values(WEAR).includes('dol')) item(b, I.dol, x, y); break;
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
      case 'hopper':
        if (e.alive) {
          const sp = e.onG ? (e.t > T.HOP_EVERY - 12 ? 2 : 4) : 6; // spring legs: squash before the hop, stretch in the air
          const sI = Math.floor(g.frame / 10) % 2 ? I.hopA : I.hopB;
          b.drawImage(e.dir > 0 ? sI.f : sI.c, Math.round(x - 8), Math.round(y - 10 - sp));
          for (const lx of [-4, 3]) for (let j = 0; j < sp; j++) rect(b, j % 2 ? '#2a2f3a' : '#cfd6e3', x + lx + (j % 2), y - sp + j, 2, 1);
          rect(b, '#2a2f3a', x - 6, y - 1, 5, 1); rect(b, '#2a2f3a', x + 2, y - 1, 5, 1);
        } else if (e.offT > 0 && (e.offT > 16 || e.offT % 4 < 2)) b.drawImage(I.hopOff.c, Math.round(x - 8), Math.round(y - 10));
        break;
      case 'spring': {
        const up = e.t > 8 ? 9 : e.t > 0 ? 12 : 6; // height of the top plate
        rect(b, '#2a2f3a', x - 8, y - 2, 16, 2);
        for (let j = 2; j < up - 2; j++) rect(b, j % 2 ? '#cfd6e3' : '#7a869c', x - 4 + (j % 2 ? 0 : 2), y - j - 1, 6, 1);
        rect(b, '#2a2f3a', x - 8, y - up - 1, 16, 3); rect(b, '#ff5a5a', x - 7, y - up, 14, 1); rect(b, '#ffb0b0', x - 6, y - up, 4, 1);
        break;
      }
      case 'icicle':
        if (e.st !== 'gone') {
          const wob = e.st === 'wobble' ? ((e.t >> 1) % 2 ? 1 : -1) : 0;
          const sc = e.big ? 2 : 1, top = y - 14 * sc;
          for (let j = 0; j < 14 * sc; j++) {
            const w = Math.max(1, Math.round((4 - (j / sc) * 0.27) * sc));
            rect(b, '#bfe9ff', x - w + wob, top + j, w * 2, 1);
            rect(b, '#ffffff', x - w + wob, top + j, Math.max(1, Math.round(w * 0.6)), 1);
            if (j % (3 * sc) === 0) rect(b, '#8fd4f7', x + w - 1 + wob, top + j, 1, 1);
          }
        }
        break;
      case 'laser': {
        const top = e.y0 + OY, bot = e.y1 + OY;
        if (e.state === 2) {
          rect(b, '#ff5a8a', x - 3, top, 6, bot - top); rect(b, '#ffffff', x - 1, top, 2, bot - top);
          if ((g.frame >> 1) % 2) { rect(b, '#ffd0de', x - 4, top, 1, bot - top); rect(b, '#ffd0de', x + 3, top, 1, bot - top); }
        } else if (e.state === 1) {
          for (let j = top + ((g.frame >> 1) % 4); j < bot; j += 4) rect(b, '#ff5a8a', x - 1, j, 2, 2);
        } else {
          for (let j = top + 2; j < bot; j += 8) rect(b, 'rgba(255,90,138,0.25)', x, j, 1, 2);
        }
        for (const yy of [top - 4, bot]) { rect(b, '#2a2f3a', x - 6, yy, 12, 4); rect(b, e.state === 2 ? '#ff5a8a' : e.state === 1 ? ((g.frame >> 2) % 2 ? '#ffe37a' : '#ff5a8a') : '#4fc24a', x - 2, yy + 1, 4, 2); }
        break;
      }
      case 'fan': {
        rect(b, '#2a2f3a', x - 16, y - 5, 32, 5); rect(b, '#55627a', x - 15, y - 4, 30, 2);
        if (!e.off) {
          const k = (g.frame >> 1) % 4;
          for (let i = 0; i < 4; i++) rect(b, '#cfd6e3', x - 14 + i * 8 + (k * 2) % 8, y - 6, 4, 1);
          b.fillStyle = 'rgba(190,233,255,0.10)';
          b.fillRect(Math.round(x - 14), Math.round(y - e.h * TS), 28, e.h * TS - 5);
          // arrows that climb the column
          const hgt = e.h * TS - 10;
          for (let j = 0; j < hgt; j += 22) {
            const ay = y - 8 - ((j + g.frame * 1.2) % hgt);
            b.fillStyle = 'rgba(233,250,255,0.55)';
            b.fillRect(Math.round(x - 1), Math.round(ay), 2, 1); b.fillRect(Math.round(x - 3), Math.round(ay + 1), 2, 1); b.fillRect(Math.round(x + 1), Math.round(ay + 1), 2, 1); b.fillRect(Math.round(x - 5), Math.round(ay + 2), 2, 1); b.fillRect(Math.round(x + 3), Math.round(ay + 2), 2, 1);
          }
        }
        break;
      }
      case 'goal': {
        const happy = g.state === 'clear';
        const hop = happy ? Math.round(Math.abs(Math.sin(g.clearT / 7)) * 7) : 0;
        drawChar(b, 'goldie', Math.round(x), Math.round(y - hop), -1, poseOf({ onGround: !happy, vx: 0, vy: -1, frame: g.frame, runDist: 0 }));
        item(b, I.ball, x - 18, y);
        break;
      }
      case 'boss': if (e.kind === 1) drawBoss2(b, g, e, camX, OY); else if (e.kind === 2) drawBoss3(b, g, e, camX, OY); else drawBoss(b, g, e, camX, OY); break;
      default: break;
    }
  }
  for (const q of g.bolts) {
    if (q.wait > 0) { if ((q.wait >> 2) % 2) { rect(b, '#ff5a8a', q.x - camX - 3, q.y + OY - 6, 6, 3); for (let j = q.y + 4; j < 11 * TS; j += 10) rect(b, 'rgba(255,90,138,0.5)', q.x - camX, j + OY, 1, 4); } }
    else item(b, I.bolt, q.x - camX, q.y + OY);
  }
  for (const q of g.shots) { const sx = Math.round(q.x - camX), sy = Math.round(q.y + OY); rect(b, '#22304a', sx - 4, sy - 3, 8, 8); rect(b, '#22304a', sx - 3, sy - 4, 6, 10); rect(b, '#ffffff', sx - 3, sy - 3, 6, 8); rect(b, '#c9dcf2', sx - 1, sy + 2, 4, 3); }
  for (const w of g.waves) { const wx = Math.round(w.x - camX), fy = 11 * TS + OY; const k = (g.frame >> 1) % 2; rect(b, '#ffffff', wx - 4, fy - 8 - k, 8, 8 + k); rect(b, '#bfe9ff', wx - 6, fy - 4, 12, 4); rect(b, '#8fd4f7', wx - w.dir * 6, fy - 3, 4, 3); }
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
      const col = i < bo.hp ? (bo.order ? FRIEND_COL[bo.order[2 - Math.floor(i / 2)]] : PHASE_COL[2 - Math.floor(i / 2)]) : '#3a4050';
      rect(b, '#141828', 150 + i * 14, 6, 12, 7); rect(b, col, 151 + i * 14, 7, 10, 5);
    }
  }
  if (g.paused) { /* a menu is open: no message panels behind it */ } else if (g.hint >= 0 && g.state === 'play') {
    panel(b, 32, 38, 320, 30);
    const lines = ui.hint(g.hint).split('\n');
    lines.forEach((s, i) => texts.push({ s, x: T.W / 2, y: 43 + i * 11 + (lines.length === 1 ? 5 : 0), size: 8, col: '#ffffff', align: 'center' }));
  } else if (g.bannerT > 0 && g.banner) {
    const by = g.boss && g.boss.kind === 2 ? 78 : 38; // the star machine hangs at the top: its banner sits lower
    panel(b, 42, by, 300, 30);
    const lines = ui.t[g.banner].split('\n');
    lines.forEach((s, i) => texts.push({ s, x: T.W / 2, y: by + 5 + i * 11 + (lines.length === 1 ? 5 : 0), size: 8, col: i === 0 ? '#ffe37a' : '#ffffff', align: 'center' }));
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
    if (g.union > g.stars) texts.push({ s: ui.t.unionLine.replace('#', g.union + ' / ' + g.starTotal), x: T.W / 2, y: 120, size: 8, col: '#8fe6ff', align: 'center' });
    if (g.news.length) { // new outfits
      panel(b, 62, 164, 260, 34); g.news.slice(0, 3).forEach((id, i) => { const s = SPR.outfits[id]; b.drawImage(s.c, 82 + i * 26 - (s.w >> 1), 181 - (s.h >> 1)); });
      texts.push({ s: ui.t.newOutfit + ui.outfitName(g.news[0]) + (g.news.length > 1 ? ' +' + (g.news.length - 1) : ''), x: 214, y: 169, size: 8, col: '#ffe37a', align: 'center' }, { s: ui.t.newWhere, x: 214, y: 182, size: 8, col: '#ffffff', align: 'center' });
    }
    texts.push({ s: ui.t.time + '  ' + tm + '     ' + ui.t.retries + '  ' + g.retries, x: T.W / 2, y: 108, size: 8, col: '#ffffff', align: 'center' });
    if (g.clearT > 70 && Math.floor(g.clearT / 30) % 2 === 0) texts.push({ s: ui.device === 'pad' ? ui.t.nextPad : ui.t.next, x: T.W / 2, y: 132, size: 8, col: '#ffe37a', align: 'center' });
  }
  if (g.offer || g.paused) texts.length = 0; // only the menu text while a menu is open
  if (g.offer) {
    b.fillStyle = 'rgba(16,20,40,0.55)'; b.fillRect(0, 0, T.W, T.H);
    panel(b, 82, 48, 220, 104);
    texts.push({ s: ui.t.offer1, x: T.W / 2, y: 56, size: 12, col: '#ffe37a', align: 'center' });
    ui.t.offer2.split('\n').forEach((s, i) => texts.push({ s, x: T.W / 2, y: 78 + i * 11, size: 8, col: '#ffffff', align: 'center' }));
    ui.t.offerItems.forEach((s, i) => texts.push({ s: (i === ui.pauseSel ? '▶ ' : '   ') + s, x: 134, y: 108 + i * 14, size: 8, col: i === ui.pauseSel ? '#ffffff' : '#9fb0d0', align: 'left' }));
    texts.push({ s: ui.t.pauseHelp, x: T.W / 2, y: 138, size: 8, col: '#9fb0d0', align: 'center' });
  } else if (g.paused) {
    b.fillStyle = 'rgba(16,20,40,0.55)'; b.fillRect(0, 0, T.W, T.H);
    panel(b, 102, 30, 180, 146);
    texts.push({ s: ui.t.paused, x: T.W / 2, y: 38, size: 12, col: '#ffe37a', align: 'center' });
    ui.pauseItems.forEach((s, i) => texts.push({ s: (i === ui.pauseSel ? '▶ ' : '   ') + s, x: 122, y: 60 + i * 14, size: 8, col: i === ui.pauseSel ? '#ffffff' : '#9fb0d0', align: 'left' }));
    texts.push({ s: ui.t.pauseHelp, x: T.W / 2, y: 162, size: 8, col: '#9fb0d0', align: 'center' });
  }
  return texts;
}

export function ground(b, y, th = 'field') {
  const G = GROUND[th] || GROUND.field;
  for (let x = 0; x < T.W; x += 16) { b.drawImage(SPR.tiles[G[1]][(x / 16) % 2], x, y); for (let j = y + 16; j < T.H; j += 16) b.drawImage(SPR.tiles[G[0]][(x / 16 + j) % 3], x, j); }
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
  texts.push({ s: ui.t.sub, x: T.W / 2, y: 62, size: 8, col: '#17324d', align: 'center', plain: true });
  // one world per page: 3 stages and the boss
  const per = 4, pages = Math.ceil(STAGES.length / per), page = Math.max(0, Math.floor(sel / per));
  const bw = 62, gap = 8, x0 = (T.W - (per * bw + (per - 1) * gap)) / 2;
  texts.push({ s: '◀  ' + ui.t.worlds[page] + (page < pages - 1 ? '  ▶' : '    '), x: T.W / 2, y: 76, size: 8, col: '#17324d', align: 'center', plain: true });
  for (let k = 0; k < per; k++) {
    const i = page * per + k;
    if (i >= STAGES.length) break;
    const x = x0 + k * (bw + gap), y = 90, open = i <= save.unlocked, cur = i === sel;
    rect(b, cur ? '#ffe37a' : '#141828', x - 1, y - 1, bw + 2, 44);
    rect(b, open ? (STAGES[i].boss ? '#5a2f4a' : '#27406a') : '#3a4050', x, y, bw, 42);
    texts.push({ s: STAGES[i].boss ? 'BOSS' : STAGES[i].id, x: x + bw / 2, y: y + 4, size: 10, col: open ? '#ffffff' : '#8a93a6', align: 'center' });
    const best = save.best[i];
    if (!open) texts.push({ s: ui.t.locked, x: x + bw / 2, y: y + 24, size: 8, col: '#8a93a6', align: 'center' });
    else if (best) {
      if (STAGES[i].starTotal) b.drawImage(SPR.items.star.c, x + 6, y + 21);
      if (STAGES[i].starTotal) texts.push({ s: ui.starsOf(i) + '/' + STAGES[i].starTotal, x: x + 18, y: y + 21, size: 8, col: '#ffe37a', align: 'left' });
      if (best.dol) b.drawImage(SPR.items.dol.c, x + 44, y + 25);
      texts.push({ s: ui.t.done, x: x + bw / 2, y: y + 32, size: 8, col: '#8fe36a', align: 'center' });
    } else texts.push({ s: ui.t.fresh, x: x + bw / 2, y: y + 24, size: 8, col: '#cfe0ff', align: 'center' });
    if (cur) rect(b, '#ffe37a', x + bw / 2 - 2, y + 46 + (Math.floor(tf / 15) % 2), 4, 3);
  }
  if (page === 0) { // the friends' room, left of the first stage
    const cur = sel < 0, x = 7, y = 90, tw = 42; rect(b, cur ? '#ffe37a' : '#141828', x - 1, y - 1, tw + 2, 44); rect(b, '#6b3f7a', x, y, tw, 42); rect(b, '#5a3468', x, y + 30, tw, 12);
    const s = SPR.outfits.straw; b.drawImage(s.c, x + 21 - (s.w >> 1), y + 6); b.drawImage(SPR.outfits.dol.c, x + 11, y + 18);
    texts.push({ s: ui.t.roomShort, x: x + tw / 2, y: y + 31, size: 8, col: '#ffffff', align: 'center' });
    if (ui.fresh) { rect(b, '#e0445a', x + tw - 9, y - 4, 12, 11); rect(b, '#ffffff', x + tw - 4, y - 2, 2, 5); rect(b, '#ffffff', x + tw - 4, y + 4, 2, 2); }
    if (cur) rect(b, '#ffe37a', x + tw / 2 - 2, y + 46 + (Math.floor(tf / 15) % 2), 4, 3);
  }
  for (let k = 0; k < pages; k++) rect(b, k === page ? '#ffe37a' : '#17324d', T.W / 2 - pages * 5 + k * 10 + 2, 141, 6, 3);
  if (Math.floor(tf / 30) % 2 === 0) texts.push({ s: sel < 0 ? ui.t.roomEnter : ui.device === 'pad' ? ui.t.startPad : ui.t.start, x: T.W / 2, y: 149, size: 8, col: '#ffffff', align: 'center' });
  texts.push({ s: ui.t.clickFirst, x: T.W / 2, y: 204, size: 8, col: '#ffe9c9', align: 'center' });
  return texts;
}

export function renderCard(b, stage, t, ui) {
  const texts = [];
  background(b, STAGES[stage].theme, 0, t);
  b.fillStyle = 'rgba(16,20,40,0.6)'; b.fillRect(0, 0, T.W, T.H);
  panel(b, 72, 70, 240, 70);
  texts.push({ s: STAGES[stage].boss ? 'WORLD ' + (Math.floor(stage / 4) + 1) + ' BOSS' : 'STAGE ' + STAGES[stage].id, x: T.W / 2, y: 80, size: 12, col: '#ffe37a', align: 'center' });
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
