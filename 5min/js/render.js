// Draws one frame of the world into the game canvas (1 canvas pixel = 1 game pixel). All texts are HTML (ui.js).
import { SPR, drawChar, poseOf } from './sprites.js?v=0627bf66';
import { ART } from './art.js?v=0627bf66';
import { C } from './data.js?v=0627bf66';
import { magnetR, tideAt } from './sim.js?v=0627bf66';
const COL = { gombi: '#f6c21c', tai: '#f08a24', luna: '#a678ec', pani: '#4fc24a', goldie: '#2fb5a8' };
export { COL };
const TAU = Math.PI * 2;
const rect = (b, k, x, y, w, h) => { b.fillStyle = k; b.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function ring(b, x, y, r, k, w = 1, sq = 0.62) { b.strokeStyle = k; b.lineWidth = w; b.beginPath(); b.ellipse(x, y, Math.max(0.1, r), Math.max(0.1, r * sq), 0, 0, TAU); b.stroke(); }
function disc(b, x, y, r, k, sq = 0.62) { b.fillStyle = k; b.beginPath(); b.ellipse(x, y, Math.max(0.1, r), Math.max(0.1, r * sq), 0, 0, TAU); b.fill(); }
const shadow = (b, x, y, r) => disc(b, x, y, r, 'rgba(20,28,50,0.24)', 0.42);
const hash = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };

export function render(b, g, W, H) {
  const p = g.p, sh = g.shake > 0 ? Math.min(3, g.shake / 4) : 0;
  const cx = Math.round(p.x - W / 2 + (sh ? Math.sin(g.frame * 2.3) * sh : 0)), cy = Math.round(p.y - H / 2 - 6 + (sh ? Math.cos(g.frame * 2.9) * sh : 0));
  const X = (x) => Math.round(x - cx), Y = (y) => Math.round(y - cy), seen = (x, y, m = 24) => x > cx - m && x < cx + W + m && y > cy - m && y < cy + H + m + 14;
  // ground and props
  const G = ART.ground[g.map]; const ox = ((cx % 192) + 192) % 192, oy = ((cy % 192) + 192) % 192;
  for (let i = -ox; i < W; i += 192) for (let j = -oy; j < H; j += 192) b.drawImage(G, i, j);
  const tall = [], PR = ART.props[g.map], cs = 56;
  for (let i = Math.floor((cx - 40) / cs); i <= (cx + W + 40) / cs; i++) for (let j = Math.floor((cy - 40) / cs); j <= (cy + H + 60) / cs; j++) {
    const h = hash(i + g.map * 99, j); if (h % 100 > 44) continue; const q = PR[(h >>> 8) % PR.length], x = i * cs + ((h >>> 12) % 40), y = j * cs + ((h >>> 18) % 40);
    if (q.height > 11) tall.push({ y, q, x }); else b.drawImage(q, X(x), Y(y - q.height));
  }
  // danger marks on the floor
  for (const h of g.haz) {
    const warn = h.t < h.warn, u = Math.min(1, h.t / h.warn);
    if (h.look === 'wet') { const X0 = X(h.x), Y0 = Y(h.y); if (warn) { ring(b, X0, Y0, h.r * u, '#5fb6f0', 1, 0.8); if ((h.t >> 2) % 2) ring(b, X0, Y0, h.r, '#8fd8ff', 1, 0.8); } else { const o = Math.min(1, (h.warn + h.on - h.t) / 50); b.globalAlpha = o; disc(b, X0, Y0, h.r, 'rgba(70,150,225,0.38)', 0.8); disc(b, X0 - 3, Y0 - 3, h.r - 7, 'rgba(150,215,255,0.36)', 0.8); ring(b, X0, Y0, h.r, 'rgba(230,248,255,0.8)', 1, 0.8); for (let i = 0; i < 5; i++) { const a = i * 1.26 + h.x, w = (g.frame / 30 + i * 0.3) % 1; rect(b, '#ffffff', X0 + Math.cos(a) * h.r * 0.6 - 4, Y0 + Math.sin(a) * h.r * 0.45, 4 + w * 5, 1); } b.globalAlpha = 1; } continue; }
    if (h.look === 'tide') {
      const vx = Math.cos(h.a), vy = Math.sin(h.a);
      if (warn) { const dd = Math.abs(vx) * W / 2 + Math.abs(vy) * H / 2 - 30, sl = (h.t * 1.5) % 22, px = -vy, py = vx; for (let i = -3; i <= 3; i++) for (let j = 0; j < 2; j++) { const x = W / 2 - vx * (dd - sl - j * 14) + px * i * 34, y = H / 2 - vy * (dd - sl - j * 14) + py * i * 34; b.fillStyle = (h.t >> 3) % 2 ? '#3f9be8' : '#ffffff'; b.beginPath(); b.moveTo(x + vx * 7, y + vy * 7); b.lineTo(x + px * 6 - vx * 3, y + py * 6 - vy * 3); b.lineTo(x - px * 6 - vx * 3, y - py * 6 - vy * 3); b.fill(); } continue; }
      const s = tideAt(h); b.save(); b.translate(X(h.x), Y(h.y)); b.rotate(h.a); const N = 420;
      b.fillStyle = 'rgba(120,200,240,0.28)'; b.fillRect(s - 90, -N, 70, N * 2); b.fillStyle = 'rgba(63,155,232,0.62)'; b.fillRect(s - 26, -N, 44, N * 2); b.fillStyle = 'rgba(150,215,255,0.6)'; b.fillRect(s - 4, -N, 18, N * 2);
      for (let i = -N; i < N; i += 6) { const q = Math.sin(i * 0.09 + g.frame * 0.12) * 4; b.fillStyle = '#ffffff'; b.fillRect(Math.round(s + 14 + q), i, 7, 6); b.fillStyle = 'rgba(255,255,255,0.7)'; b.fillRect(Math.round(s - 24 - q), i, 3, 6); if (i % 18 === 0) b.fillRect(Math.round(s - 10 + q * 2), i, 6, 2); }
      b.restore(); continue;
    }
    if (h.look === 'well') {
      const X0 = X(h.x), Y0 = Y(h.y), k = warn ? u : Math.min(1, (h.warn + h.on - h.t) / 24), R0 = h.r * k; disc(b, X0, Y0, R0, warn ? 'rgba(160,90,240,0.14)' : 'rgba(90,40,170,0.30)', 0.85); disc(b, X0, Y0, R0 * 0.6, 'rgba(50,20,110,0.34)', 0.85); b.lineWidth = 2;
      for (let i = 0; i < 5; i++) { const a = -g.frame * 0.06 + i * 1.257; for (let j = 0; j < 9; j++) { const q = 1 - j / 9, x = X0 + Math.cos(a + j * 0.28) * R0 * q, y = Y0 + Math.sin(a + j * 0.28) * R0 * q * 0.85; rect(b, j % 2 ? '#c79bff' : '#ffffff', x, y, 2, 2); } }
      disc(b, X0, Y0, 13 * k, '#0a0620', 0.85); ring(b, X0, Y0, 14 * k, (g.frame >> 3) % 2 ? '#ff9ae0' : '#ffffff', 2, 0.85); continue;
    }
    if (h.look === 'fire') { const X0 = X(h.x), Y0 = Y(h.y), q = (g.frame + (h.x | 0)) >> 2 & 1, k = h.on - h.t < 30 ? 0.5 : 1; disc(b, X0, Y0, h.r * k, 'rgba(255,90,60,0.5)', 0.7); rect(b, '#ff8a3a', X0 - 5 * k, Y0 - 7 * k - q, 10 * k, 8 * k); rect(b, '#ffe37a', X0 - 3 * k, Y0 - 4 * k - q, 6 * k, 5 * k); continue; }
    if (h.k === 'c') { if (warn) { disc(b, X(h.x), Y(h.y), h.r, 'rgba(255,70,90,0.20)', 0.8); disc(b, X(h.x), Y(h.y), h.r * u, 'rgba(255,70,90,0.30)', 0.8); ring(b, X(h.x), Y(h.y), h.r, (h.t >> 2) % 2 ? '#ff5a6e' : '#ffffff', 1, 0.8); } }
    else {
      b.save(); b.translate(X(h.x), Y(h.y)); b.rotate(h.a); const L = h.half || 420, x0 = h.half ? 0 : -L, len = h.half ? L : L * 2;
      if (warn) { b.fillStyle = h.look === 'mark' ? 'rgba(255,70,90,0.20)' : 'rgba(255,70,90,0.16)'; b.fillRect(x0, -h.w / 2, len, h.w); b.fillStyle = (h.t >> 2) % 2 ? '#ff5a6e' : '#ffffff'; for (let i = x0; i < x0 + len; i += 12) b.fillRect(i, h.look === 'mark' ? -h.w / 2 : -0.5, 6, 1), h.look === 'mark' && b.fillRect(i, h.w / 2, 6, 1); if (h.look === 'mark') { b.fillStyle = 'rgba(255,70,90,0.28)'; b.fillRect(x0, -h.w / 2, len * u, h.w); } }
      else if (h.look === 'laser') { b.fillStyle = 'rgba(255,60,90,0.35)'; b.fillRect(x0, -h.w / 2 - 2, len, h.w + 4); b.fillStyle = '#ff4a6a'; b.fillRect(x0, -h.w / 2, len, h.w); b.fillStyle = '#ffffff'; b.fillRect(x0, -1.5 - (g.frame >> 1) % 2, len, 3 + (g.frame >> 1) % 2); }
      b.restore();
    }
  }
  // rescue spot
  const c = g.cage;
  if (c && seen(c.x, c.y, 60)) { disc(b, X(c.x), Y(c.y), C.CAGE_R, 'rgba(255,227,122,0.28)', 0.9); ring(b, X(c.x), Y(c.y), C.CAGE_R, '#ffe37a', 1, 0.9); b.strokeStyle = '#ffffff'; b.lineWidth = 3; b.beginPath(); b.ellipse(X(c.x), Y(c.y), C.CAGE_R - 3, (C.CAGE_R - 3) * 0.9, 0, -TAU / 4, -TAU / 4 + TAU * Math.max(0, c.q) / C.CAGE_T); b.stroke(); }
  if (g.lamp && seen(g.lamp.x, g.lamp.y, 40)) disc(b, X(g.lamp.x), Y(g.lamp.y), 16, 'rgba(255,240,170,0.4)', 0.7);
  if (g.pas.magnet && g.state === 'play') ring(b, X(p.x), Y(p.y), magnetR(g), 'rgba(255,255,255,0.13)', 1, 0.9);
  if (g.state === 'play') { const k = COL[g.team[0]]; disc(b, X(p.x), Y(p.y), 9, 'rgba(255,255,255,0.35)', 0.5); ring(b, X(p.x), Y(p.y), 10 + (g.frame >> 4) % 2, k, 2, 0.5); } // where the player really stands
  // star pieces and items
  for (const q of g.gems) { if (!seen(q.x, q.y)) continue; const s = q.v >= 8 ? ART.items.gem3 : q.v >= 2 ? ART.items.gem2 : ART.items.gem1; b.drawImage(s, X(q.x) - (s.width >> 1), Y(q.y) - (s.height >> 1) - ((g.frame + (q.x | 0)) >> 4) % 2); }
  for (const q of g.items) { const s = ART.items[q.k]; if (!seen(q.x, q.y)) continue; const bob = Math.round(Math.sin(g.frame / 9) * 2); disc(b, X(q.x), Y(q.y) + 2, 9, 'rgba(255,255,255,0.35)', 0.5); b.drawImage(s, X(q.x) - (s.width >> 1), Y(q.y) - s.height + bob - 1); }
  // everything that stands on the floor, sorted by depth
  const list = tall.map((q) => ({ y: q.y, f: () => b.drawImage(q.q, X(q.x), Y(q.y) - q.q.height) }));
  for (const q of g.gad) list.push({ y: q.y, f: () => gadget(b, g, q, X(q.x), Y(q.y)) });
  if (c) list.push({ y: c.y, f: () => bubble(b, g, c, X(c.x), Y(c.y)) });
  for (const e of g.en) if (seen(e.x, e.y)) list.push({ y: e.y, f: () => enemy(b, g, e, X(e.x), Y(e.y)) });
  if (g.dol && g.dol.st === 'hide' && seen(g.dol.x, g.dol.y, 40)) list.push({ y: g.dol.y, f: () => hiding(b, g, g.dol, X(g.dol.x), Y(g.dol.y)) });
  if (g.lamp) list.push({ y: g.lamp.y, f: () => lampStand(b, g, X(g.lamp.x), Y(g.lamp.y)) });
  for (const q of g.pads) if (seen(q.x, q.y)) pad(b, g, q, X(q.x), Y(q.y));
  if (g.gate) g.gate.d.forEach((q, i) => list.push({ y: q.y, f: () => door(b, g, X(q.x), Y(q.y), g.gate, i) }));
  for (const q of g.cars) if (q.wait <= 0 && seen(q.x, q.y)) list.push({ y: q.y, f: () => car(b, g, q, X(q.x), Y(q.y)) });
  const blink = !g.demo && !(p.fly > 0) && p.inv > 0 && g.state === 'play' && g.frame % 6 < 3 && p.inv < C.INV;
  g.team.forEach((id, i) => { const f = g.f[id]; const x = f.dash ? f.dash.x : f.x, y = f.dash ? f.dash.y : f.y; list.push({ y: y + 0.1 * (i ? 0 : 1), f: () => friend(b, g, id, f, i, X(x), Y(y), blink) }); });
  if (g.boss && !(g.boss.dead && g.winT > 40)) list.push({ y: g.boss.y + 2, f: () => bossDraw(b, g, g.boss, X(g.boss.x), Y(g.boss.y)) });
  if (g.boss && g.boss.fakes) for (const q of g.boss.fakes) list.push({ y: q.y + 2, f: () => { b.globalAlpha = 0.82 * (1 - (g.boss.fade || 0)); boss(b, g, { ...g.boss, x: q.x, y: q.y, fl: 0, stun: 0, face: g.p.x > q.x ? 1 : -1 }, X(q.x), Y(q.y), true); b.globalAlpha = 1; } });
  list.sort((a, d) => a.y - d.y); for (const q of list) q.f();
  // projectiles
  for (const s of g.shots) { const k = s.k === 'ball' ? 'ball' : s.k === 'rocket' ? 'rocket' : 'pbolt', im = ART.items[k]; if (s.k === 'rocket') { b.save(); b.translate(X(s.x), Y(s.y)); b.rotate(Math.atan2(s.vy, s.vx)); b.drawImage(im, -3, -2); b.fillStyle = '#ffd84a'; b.fillRect(-6 - g.frame % 2, -1, 3, 2); b.restore(); } else b.drawImage(im, X(s.x) - (im.width >> 1), Y(s.y) - (im.height >> 1)); }
  for (const s of g.esh) { const im = ART.items[s.k] || ART.items.bolt; if (seen(s.x, s.y)) { shadow(b, X(s.x), Y(s.y) + 5, 3); b.drawImage(im, X(s.x) - 3, Y(s.y) - 3); } }
  for (const h of g.haz) if (h.look === 'meteor' && h.t < h.warn) { const v = 1 - h.t / h.warn, x = X(h.x) + v * 80, y = Y(h.y) - v * 190; if (h.warn - h.t < 46) { for (let i = 1; i < 6; i++) disc(b, x + i * 5, y - i * 11, 5 - i * 0.8, i % 2 ? 'rgba(255,216,74,0.55)' : 'rgba(255,255,255,0.5)', 1); b.drawImage(ART.items.star, Math.round(x) - 5, Math.round(y) - 6); } }
  if (g.dol && g.dol.st === 'out') { const s = ART.dol[(g.frame >> 2) % 2]; b.drawImage(g.dol.x0 > g.p.x ? s.c : s.f, X(g.dol.x) - 10, Math.round(Y(g.dol.y) - 9 - g.dol.z)); }
  if (g.boss && !g.boss.dead && g.boss.cx !== undefined && (g.boss.st === 'claw' || g.boss.st === 'dizzy')) { if (g.boss.cz > 0) disc(b, X(g.boss.cx), Y(g.boss.cy), 15, 'rgba(20,28,50,0.35)', 0.6); claw(b, g, g.boss, X(g.boss.cx), Y(g.boss.cy)); }
  effects(b, g, X, Y, W, H); if (g.map === 4 && !g.demo) night(b, g, X, Y, seen, W, H);
  if (g.calm > 0) { b.fillStyle = 'rgba(143,230,255,' + 0.13 * Math.min(1, g.calm / 30) + ')'; b.fillRect(0, 0, W, H); }
  for (const n of g.num) { const s = String(n.v), D = n.big ? ART.dig.y : ART.dig.w, y = Y(n.y) - n.t * 0.45; b.globalAlpha = n.t > 24 ? (34 - n.t) / 10 : 1; for (let i = 0; i < s.length; i++) b.drawImage(D[+s[i]], X(n.x) - s.length * 2 + i * 4, Math.round(y)); } b.globalAlpha = 1;
  if (g.map === 3) { b.fillStyle = 'rgba(255,255,220,0.09)'; for (let i = 0; i < 4; i++) { const x = (((i * 130 - cx * 0.6) % (W + 160)) + W + 160) % (W + 160) - 80; b.beginPath(); b.moveTo(x, 0); b.lineTo(x + 34, 0); b.lineTo(x - 30, H); b.lineTo(x - 64, H); b.fill(); } }
  if (g.map === 1) { b.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const x = ((i * 97 + g.frame * (0.35 + (i % 3) * 0.2) - cx * 0.9) % (W + 20) + W + 20) % (W + 20) - 10, y = ((i * 61 + g.frame * (0.6 + (i % 4) * 0.15) - cy * 0.9) % (H + 20) + H + 20) % (H + 20) - 10; b.fillRect(x | 0, y | 0, 1 + (i % 2), 1 + (i % 2)); } }
  // arrows to things outside the view
  const arrow = (x, y, col, im) => { const dx = x - p.x, dy = y - p.y; if (Math.abs(dx) < W / 2 - 12 && Math.abs(dy) < H / 2 - 16) return; const k = Math.min((W / 2 - 18) / Math.max(1, Math.abs(dx)), (H / 2 - 34) / Math.max(1, Math.abs(dy))), ax = W / 2 + dx * k, ay = H / 2 + 6 + dy * k, a = Math.atan2(dy, dx), pu = (g.frame >> 3) % 2; b.fillStyle = '#141828'; b.beginPath(); b.arc(ax, ay, 12 + pu, 0, TAU); b.fill(); b.fillStyle = col; b.beginPath(); b.arc(ax, ay, 10 + pu, 0, TAU); b.fill(); b.save(); b.translate(ax, ay); b.rotate(a); b.beginPath(); b.moveTo(18 + pu, 0); b.lineTo(12, -5); b.lineTo(12, 5); b.fill(); b.restore(); b.drawImage(im, Math.round(ax - im.width / 2), Math.round(ay - im.height / 2)); };
  if (c) arrow(c.x, c.y, '#ffe37a', ART.icon[c.id]);
  if (g.dol && g.dol.st === 'hide' && g.dol.ping > 0) arrow(g.dol.x, g.dol.y, '#a8d86a', ART.icon.dol); if (g.lamp && !g.lit) arrow(g.lamp.x, g.lamp.y, '#fff0a8', ART.icon.lens);
  for (const q of g.items) if (q.k === 'gift') arrow(q.x, q.y, '#8fd3ff', ART.items.gift);
  if (g.gate && g.gate.t > 24) for (const q of g.gate.d) if (Math.abs(q.x - p.x) < W / 2 - 12 && Math.abs(q.y - p.y) < H / 2 - 16) { const o = g.gate.d[g.gate.d[0] === q ? 1 : 0]; arrow(o.x, o.y, '#ff9a4a', ART.items.star); break; }
  if (g.boss && !g.boss.dead && !(g.boss.fade >= 1)) arrow(g.boss.x, g.boss.y, '#ff6a7a', ART.en[g.map].robot[0].c);
}

function friend(b, g, id, f, i, x, y, blink) {
  shadow(b, x, y, 8 - Math.min(4, (f.z || 0) / 9));
  if (blink && i === 0) return;
  let z = 0, face = f.face, pose;
  if (g.state === 'win') { z = Math.abs(Math.sin(g.frame / 9 + i)) * 7; pose = poseOf(z > 2 ? { onGround: false, vy: 1 } : { onGround: true, vx: 0, frame: g.frame }); }
  else if (g.state === 'lose') pose = poseOf({ onGround: true, vx: 0, frame: 30, landT: 3 });
  else if (f.dash) { pose = poseOf({ dash: true }); face = Math.cos(f.dash.a) >= 0 ? 1 : -1; }
  else if (id === 'gombi' && f.act > 0) { const u = 1 - f.act / 18; z = u < 0.5 ? 0 : 0; pose = poseOf({ onGround: false, pound: 2 }); }
  else if (id === 'luna' && f.spin > 0) { face = (f.spin >> 2) % 2 ? 1 : -1; pose = poseOf({ onGround: false, gliding: true, vy: 1 }); z = 2; }
  else if (f.act > 0) pose = poseOf({ onGround: false, vy: -1 });
  else pose = poseOf({ onGround: true, vx: f.moving ? 1 : 0, runDist: f.dist * 0.9, frame: g.frame + i * 17 });
  if (f.z > 1) { z += f.z; pose = poseOf({ onGround: false, vy: g.p.fly > C.FLY / 2 ? -1 : 1 }); }
  drawChar(b, id, x, Math.round(y - z), face, pose);
  if (i === 0 && g.dol && g.dol.st === 'ride') { const d = g.dol, s = ART.dol[d.act > 0 ? (g.frame >> 3) % 2 : 0], up = 32 + z + (f.moving ? (g.frame >> 3) % 2 : 0) + (d.act > 0 ? 2 : 0); b.drawImage(face > 0 ? s.f : s.c, x - 10, Math.round(y - up)); }
  if (id === 'luna' && f.spin > 0) { const r = f.sr, a = g.frame * 0.5; b.lineWidth = 3; b.strokeStyle = 'rgba(214,240,255,0.9)'; b.beginPath(); b.ellipse(x, y - 5, r, r * 0.8, 0, a, a + 1.5); b.stroke(); b.strokeStyle = 'rgba(166,120,236,0.75)'; b.beginPath(); b.ellipse(x, y - 5, r - 4, (r - 4) * 0.8, 0, a + 3.1, a + 4.6); b.stroke(); ring(b, x, y - 5, r, 'rgba(255,255,255,0.35)', 1, 0.8); }
  if (id === 'luna' && f.lv >= 5) for (let k = 0; k < 2; k++) { const r = 40 * (1 + 0.1 * g.pas.lens), a = f.moon + k * Math.PI, mx = x + Math.cos(a) * r, my = y - 6 + Math.sin(a) * r; b.fillStyle = '#ffffff'; b.beginPath(); b.arc(mx, my, 6, 0, TAU); b.fill(); b.fillStyle = '#c79bff'; b.beginPath(); b.arc(mx + 2, my - 1, 5, 0, TAU); b.fill(); }
  if (i === 0 && g.pas.cape > 0 && g.p.cape === 0) { b.strokeStyle = 'rgba(199,155,255,' + (0.6 + 0.25 * Math.sin(g.frame / 10)) + ')'; b.lineWidth = 2; b.beginPath(); b.ellipse(x, y - 11, 15, 17, 0, 0, TAU); b.stroke(); }
}
function hiding(b, g, d, x, y) { // only the tail shows; it wags now and then
  const q = ART.hide[g.map], w = d.t % 90 < 24 ? (g.frame >> 2) % 2 : 0; shadow(b, x, y, 11); b.drawImage(ART.tail.c, x + (q.width >> 1) - 5 + w, y - 12 - w); b.drawImage(q, x - (q.width >> 1), y - q.height + 1);
  if (d.ping > 0 && (g.frame >> 3) % 2) { const t = y - q.height - 14; rect(b, '#141828', x - 3, t, 6, 11); rect(b, '#c8f08a', x - 2, t + 1, 4, 5); rect(b, '#c8f08a', x - 2, t + 8, 4, 2); }
}
function lampStand(b, g, x, y) { const q = (g.frame >> 4) % 2; shadow(b, x, y, 6); rect(b, '#1f2433', x - 5, y - 3, 10, 4); rect(b, '#1f2433', x - 1, y - 18, 3, 16); rect(b, '#1f2433', x - 8, y - 27, 17, 10); rect(b, q ? '#fff3b8' : '#ffd84a', x - 7, y - 26, 15, 8); rect(b, '#ffffff', x - 5, y - 25, 4, 2); }
let dark = null, soft = null; // the night map: a dark sheet with soft holes where there is light
function night(b, g, X, Y, seen, W, H) {
  if (!dark || dark.width !== W || dark.height !== H) { dark = document.createElement('canvas'); dark.width = W; dark.height = H; } const c = dark.getContext('2d'), p = g.p, on = Math.min(1, g.lit / 40), a = 0.84 * (1 - on * 0.88) * (g.state === 'win' ? 0.2 : 1);
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(8,10,34,' + a + ')'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-out';
  if (!soft) { soft = document.createElement('canvas'); soft.width = soft.height = 64; const q = soft.getContext('2d'), k = q.createRadialGradient(32, 32, 11, 32, 32, 32); k.addColorStop(0, '#000'); k.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = k; q.fillRect(0, 0, 64, 64); }
  const hole = (x, y, r, k = 1) => { c.globalAlpha = k; c.drawImage(soft, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
  hole(X(p.x), Y(p.y) - 8, 104 + 8 * g.pas.lens); if (g.cage) hole(X(g.cage.x), Y(g.cage.y) - 8, 54, 0.9); if (g.lamp) hole(X(g.lamp.x), Y(g.lamp.y) - 18, 46, 0.9); if (g.boss) hole(X(g.boss.x), Y(g.boss.y) - 16, 78, 0.85); for (const q of g.items) hole(X(q.x), Y(q.y) - 5, 24, 0.8); for (const q of g.gad) hole(X(q.x), Y(q.y) - 8, 30, 0.6); if (g.dol && g.dol.st === 'hide') hole(X(g.dol.x), Y(g.dol.y) - 6, 34, 0.7);
  b.drawImage(dark, 0, 0); if (a < 0.4) return;
  for (const e of g.en) if (seen(e.x, e.y) && !(e.born > 0)) { const h = ART.en[4][e.kind][0].c.height, y = Y(e.y) - Math.round(h * 0.6) - Math.round(e.z || 0) - (e.kind === 'drone' ? 8 : 0), x = X(e.x); rect(b, '#ff6a6a', x - 4, y, 2, 2); rect(b, '#ff6a6a', x + 2, y, 2, 2); }
  for (const q of g.gems) if (seen(q.x, q.y)) rect(b, '#ffe37a', X(q.x), Y(q.y) - 1, 2, 2);
  for (const s of g.esh) if (seen(s.x, s.y)) b.drawImage(ART.items[s.k] || ART.items.bolt, X(s.x) - 3, Y(s.y) - 3);
}
function gadget(b, g, q, x, y) {
  const end = q.life - q.t < 60 && (q.t >> 2) % 2; shadow(b, x, y, 7); if (end) return;
  rect(b, '#1f2433', x - 6, y - 5, 12, 6); rect(b, '#8a5a2c', x - 5, y - 4, 10, 4); rect(b, '#1f2433', x - 5, y - 13, 10, 9); rect(b, q.rocket ? '#e0445a' : '#3fae5a', x - 4, y - 12, 8, 7); rect(b, '#fff0b0', x - 2, y - 10, 4, 3);
  const a = q.a || 0, k = q.kick > 0 ? 2 : 0; b.save(); b.translate(x, y - 9); b.rotate(a); b.fillStyle = '#1f2433'; b.fillRect(2 - k, -3, 9, 6); b.fillStyle = '#cfd6e3'; b.fillRect(3 - k, -2, 7, 4); b.restore();
}
function bubble(b, g, c, x, y) {
  const z = 4 + Math.sin(g.frame / 14) * 2; shadow(b, x, y, 9); drawChar(b, c.id, x, Math.round(y - z), 1, poseOf({ onGround: false, vy: 1 }));
  b.fillStyle = 'rgba(143,230,255,0.28)'; b.strokeStyle = '#d9f7ff'; b.lineWidth = 1; b.beginPath(); b.arc(x, y - 12 - z, 18, 0, TAU); b.fill(); b.stroke(); rect(b, '#ffffff', x - 11, y - 24 - z, 4, 2); rect(b, '#ffffff', x - 12, y - 22 - z, 2, 3);
  if ((g.frame >> 4) % 2) { rect(b, '#141828', x - 3, y - 45 - z, 6, 12); rect(b, '#ffe37a', x - 2, y - 44 - z, 4, 6); rect(b, '#ffe37a', x - 2, y - 36 - z, 4, 2); }
}
function enemy(b, g, e, x, y) {
  if (e.born > 0) { ring(b, x, y, 4 + e.born / 6, 'rgba(255,90,110,0.8)', 1); return; }
  const s = ART.en[g.map][e.kind][((e.t / (e.kind === 'drone' ? 3 : 9)) | 0) % 2], im = e.fl > 0 || (e.fuse && (g.frame >> 2) % 2) ? s.w : e.face > 0 ? s.f : s.c, z = e.z || 0, w = s.c.width, h = s.c.height, fly = e.kind === 'drone' ? 8 + Math.round(Math.sin(e.t / 8) * 2) : 0;
  shadow(b, x, y, e.r); const legs = e.kind === 'hop' ? (z > 0 ? 6 : e.t % 70 > 30 ? 2 : 4) : 0;
  if (legs) for (const l of [-4, 3]) for (let j = 0; j < legs; j++) rect(b, j % 2 ? '#1f2433' : '#cfd6e3', x + l + (j % 2), y - legs - z + j, 2, 1);
  b.drawImage(im, x - (w >> 1), Math.round(y - h - z - fly - legs));
  if (g.calm > 0 && e.fl <= 0) { const q = ((g.frame + e.t) >> 4) % 2; rect(b, '#d6f4ff', x - 1, y - h - 6 - z - fly - q, 4, 1); rect(b, '#8fe6ff', x + 1, y - h - 5 - z - fly - q, 1, 1); rect(b, '#d6f4ff', x - 1, y - h - 4 - z - fly - q, 4, 1); }
  if (e.slow > 0 && e.fl <= 0 && (e.t >> 3) % 2) { rect(b, '#d6f4ff', x - 5, y - h - 1, 2, 2); rect(b, '#d6f4ff', x + 4, y - 5, 2, 2); }
  if (e.kind === 'elite' || (e.kind === 'heavy' && e.hp < e.max)) { const u = Math.max(0, e.hp / e.max), ww = e.kind === 'elite' ? 28 : 20; rect(b, '#141828', x - ww / 2 - 1, y + 3, ww + 2, 4); rect(b, e.kind === 'elite' ? '#ffd84a' : '#ff8a5a', x - ww / 2, y + 4, ww * u, 2); }
  if (e.kind === 'shooter' && e.act > 0) disc(b, x, y - 12, 5, 'rgba(255,255,255,0.8)', 1);
}
const CARC = ['#ff6a7a', '#4fb0f0', '#ffc83a'];
function car(b, g, q, x, y) {
  const v = Math.abs(q.vx) > Math.abs(q.vy), O = '#1f2433', k = CARC[q.n], w = v ? 28 : 20, h = 15, s = q.vx > 0 ? 1 : -1, bob = (g.frame >> 2) % 2; shadow(b, x, y + 1, 14);
  rect(b, O, x - w / 2 - 2, y - 7, w + 4, 8); rect(b, '#3a4050', x - w / 2 - 1, y - 6, w + 2, 6); rect(b, O, x - w / 2, y - h - bob, w, 12); rect(b, k, x - w / 2 + 1, y - h + 1 - bob, w - 2, 10); rect(b, '#ffffff', x - w / 2 + 1, y - h + 1 - bob, w - 2, 2); rect(b, '#ffe37a', v ? x + s * (w / 2 - 3) - 1 : x - 7, y - 8 - bob, 3, 3); if (!v) rect(b, '#ffe37a', x + 4, y - 8 - bob, 3, 3);
  const im = ART.en[g.map].mini[bob]; b.drawImage(s > 0 ? im.f : im.c, x - 5, y - h - 7 - bob); rect(b, O, x + (v ? -s * (w / 2 - 2) : 0), y - h - 18, 1, 18); rect(b, '#ffe37a', x + (v ? -s * (w / 2 - 2) : 0) - 1, y - h - 19, 3, 2);
}
function pad(b, g, q, x, y) { const u = (g.frame >> 3) % 2; if (q.t > 960 && (g.frame >> 2) % 2) return; disc(b, x, y + 1, 15, '#1f2433', 0.5); disc(b, x, y - 1, 14, '#ff6fa8', 0.5); disc(b, x, y - 2, 11, '#ffffff', 0.5); disc(b, x, y - 2, 9, u ? '#6fd0f8' : '#a8e6ff', 0.5); for (let i = 0; i < 2; i++) { const j = y - 12 - i * 5 - u * 2; rect(b, '#ff4f8a', x - 1, j, 2, 2); rect(b, '#ff4f8a', x - 3, j + 2, 2, 2); rect(b, '#ff4f8a', x + 1, j + 2, 2, 2); } }
function door(b, g, x, y, q, i) {
  const u = Math.min(1, q.t / 24), blink = q.t > 880 && (g.frame >> 2) % 2; if (blink) return; const w = 13 * u, h = 19 * u, c = i ? '#ff9a4a' : '#5fd8ff', k = g.frame / 9; disc(b, x, y + 1, 15 * u, 'rgba(160,220,255,0.35)', 0.4);
  b.fillStyle = '#0c1030'; b.beginPath(); b.ellipse(x, y - 17, w, h, 0, 0, TAU); b.fill(); b.lineWidth = 3; b.strokeStyle = c; b.stroke(); b.lineWidth = 1; b.strokeStyle = '#ffffff'; b.beginPath(); b.ellipse(x, y - 17, w - 3 > 0 ? w - 3 : 0.1, h - 4 > 0 ? h - 4 : 0.1, 0, k, k + 2); b.stroke(); b.beginPath(); b.ellipse(x, y - 17, Math.max(0.1, w - 7), Math.max(0.1, h - 10), 0, -k, -k + 2.4); b.strokeStyle = c; b.stroke();
}
function bossDraw(b, g, e, x, y) { // digging, fading, copies
  if (e.sink > 0) { const m = (s) => { disc(b, x, y + 1, 24, '#a87a3c', 0.42); disc(b, x, y - 1 - ((g.frame >> 2) % 2) * s, 21, '#ecc878', 0.42); disc(b, x - 4, y - 4, 10, '#fae6ae', 0.35); }; if (e.sink >= 1) { m(1); return; } b.save(); b.beginPath(); b.rect(x - 60, y - 90, 120, 94); b.clip(); boss(b, g, e, x, y + Math.round(e.sink * 50)); b.restore(); m(0); return; }
  if (e.fade >= 1) return; if (e.fade > 0) b.globalAlpha = 1 - e.fade; boss(b, g, e, x, y); b.globalAlpha = 1;
}
function claw(b, g, e, x, y) { const h = Math.round(6 + e.cz * 62), O = '#1f2433', open = e.cz > 0.5 ? 4 : 1; rect(b, O, x - 1, y - 190 - h, 3, 170); rect(b, '#cfd6e3', x, y - 190 - h, 1, 170); rect(b, O, x - 8, y - 26 - h, 17, 9); rect(b, '#ffd84a', x - 7, y - 25 - h, 15, 7); for (const s of [-1, 1]) { rect(b, O, x + s * (8 + open) - 2, y - 18 - h, 5, 12); rect(b, '#cfd6e3', x + s * (8 + open) - 1, y - 17 - h, 3, 10); rect(b, O, x + s * (5 + open) - 2, y - 8 - h, 5, 4); } }
function boss(b, g, e, x, y, fake = false) {
  const z = Math.round(e.z || 0), O = '#161b2c', fl = e.fl > 0 && (g.frame >> 1) % 2, R = (k, i, j, w, h) => rect(b, fl ? '#ffffff' : k, x + i, y - z + j, w, h), dz = e.stun > 0, t = g.frame, red = e.hp < e.max * 0.5;
  shadow(b, x, y, e.r + 6 - z / 14);
  const eye = (i, j, w = 9) => { R(O, i - 1, j - 1, w + 2, 9); R('#ffffff', i, j, w, 7); if (dz) { R(O, i + 1, j + 1, 2, 2); R(O, i + w - 3, j + 1, 2, 2); R(O, i + (w >> 1) - 1, j + 3, 2, 2); R(O, i + 1, j + 5, 2, 1); R(O, i + w - 3, j + 5, 2, 1); } else R('#e03a3a', i + (e.face > 0 ? w - 4 : 1), j + 2, 3, 5); };
  if (e.kind === 0) {
    const s = e.st === 'aim' ? ((t % 4) < 2 ? 1 : -1) : 0; x += s;
    R(O, -22, -30, 44, 28); R(O, -25, -24, 50, 18); R('#9aa6ba', -21, -29, 42, 26); R('#9aa6ba', -24, -23, 48, 16); R('#d3dae6', -19, -29, 36, 3); R(red ? '#d0344e' : '#5f6b84', -24, -12, 48, 4);
    R(O, -22, -4, 44, 6); for (let i = 0; i < 11; i++) R('#f6c21c', -20 + i * 4 + ((t >> 2) % 2), -2, 2, 4); eye(-15, -23); eye(6, -23); if (!dz) { R(O, -16, -26, 11, 2); R(O, 5, -26, 11, 2); } R(O, -7, -14, 14, 2);
    R(O, -4, -36, 8, 7); R((t >> 3) % 2 ? '#ff5a5a' : '#ffe37a', -3, -35, 6, 5);
  } else if (e.kind === 1) {
    R(O, -20, -32, 40, 32); R(O, -24, -20, 48, 18); R('#ffffff', -19, -31, 38, 30); R('#ffffff', -23, -19, 46, 16); R('#c9dff2', -19, -8, 38, 7); R('#c9dff2', -23, -8, 46, 4); R('#e0445a', -19, -31, 38, 5); R('#ffffff', -4, -36, 8, 6); R(O, -4, -37, 8, 1);
    eye(-14, -23); eye(5, -23); R('#f08a24', -4, -15, 8, 4); const s = e.face; R(O, s > 0 ? 20 : -30, -14, 10, 16); R('#f6c21c', s > 0 ? 21 : -29, -13, 8, 14); for (let i = 0; i < 3; i++) R(O, s > 0 ? 21 : -29, -10 + i * 4, 8, 1);
    if (red) { R('#ff5a5a', -19, -26, 38, 1); }
  } else if (e.kind === 3) { // giant watering robot
    const s = e.face, f = e.st === 'spray' ? Math.round(Math.sin(t / 2)) : 0; x += f;
    R(O, -20, -30, 40, 28); R(O, -23, -24, 46, 20); R('#3fa9a0', -19, -29, 38, 26); R('#3fa9a0', -22, -23, 44, 18); R('#8fe0d6', -18, -29, 36, 3); R('#2a7f78', -22, -9, 44, 4); R(red ? '#d0344e' : '#ffd84a', -22, -13, 44, 2);
    R(O, s > 0 ? 20 : -34, -20, 14, 7); R('#5fc4ba', s > 0 ? 21 : -33, -19, 12, 5); R(O, s > 0 ? 31 : -39, -25, 8, 16); R('#c3cedd', s > 0 ? 32 : -38, -24, 6, 14); for (let i = 0; i < 4; i++) R('#2f5fb8', s > 0 ? 36 : -37, -22 + i * 3, 1, 1);
    R(O, s > 0 ? -31 : 21, -25, 10, 18); R('#ead9b4', s > 0 ? -30 : 22, -24, 8, 16); R(O, s > 0 ? -27 : 21, -20, 6, 9);
    eye(-14, -24); eye(5, -24); R(O, -5, -12, 10, 2); R(O, -2, -37, 4, 7); const a = t * (e.st === 'spray' ? 0.5 : 0.1); for (let k = 0; k < 2; k++) { const i = Math.round(Math.cos(a + k * Math.PI) * 11); R(O, i - 3, -41, 6, 5); R('#8fe6ff', i - 2, -40, 4, 3); } R('#c3cedd', -9, -39, 18, 1);
    R(O, -17, -4, 12, 5); R(O, 5, -4, 12, 5); R('#5b6680', -16, -3, 10, 3); R('#5b6680', 6, -3, 10, 3);
  } else if (e.kind === 4) { // giant vacuum cleaner
    const s = e.face, suck = e.st === 'suck' && e.t > 40, q = suck ? (t >> 1) % 2 : 0; x += q;
    if (suck && !fl) for (let i = 0; i < 18; i++) { const a = i * 0.349 + (i % 3) * 0.1, r = 30 + ((i * 37 - t * 4) % 150 + 150) % 150; b.strokeStyle = 'rgba(255,255,255,' + (0.65 - r / 340) + ')'; b.lineWidth = 2; b.beginPath(); b.moveTo(x + Math.cos(a) * r, y - 8 + Math.sin(a) * r * 0.8); b.lineTo(x + Math.cos(a + 0.12) * (r + 16), y - 8 + Math.sin(a + 0.12) * (r + 16) * 0.8); b.stroke(); }
    R(O, -21, -29, 42, 27); R(O, -24, -22, 48, 17); R('#c2476a', -20, -28, 40, 25); R('#c2476a', -23, -21, 46, 15); R('#f08aa4', -18, -28, 34, 3); R('#8a2c4a', -23, -9, 46, 5); R(red ? '#ffd84a' : '#ffffff', -20, -12, 40, 2);
    R(O, s > 0 ? 18 : -30, -25, 12, 6); R('#6b7385', s > 0 ? 19 : -29, -24, 10, 4); for (let i = 0; i < 3; i++) R(O, s > 0 ? 21 + i * 3 : -28 + i * 3, -24, 1, 4); const w = suck ? 3 : 0; R(O, s > 0 ? 28 : -40, -30 - w, 12, 26 + w * 2); R('#3a4050', s > 0 ? 29 : -39, -29 - w, 10, 24 + w * 2); R('#0b1124', s > 0 ? 35 : -39, -27 - w, 4, 20 + w * 2);
    eye(-15, -24); eye(5, -24); R(O, -6, -14, 12, 2); R(O, -8, -35, 16, 7); R('#ffd84a', -7, -34, 14, 5); R(O, -1, -34, 2, 5);
    for (const i of [-18, 8]) { R(O, i, -6, 11, 8); R('#5b6680', i + 2, -4, 7, 4); R('#cfd6e3', i + 4 + ((t >> 3) % 2), -3, 2, 2); }
  } else if (e.kind === 5) { // broken rocket
    const f = z > 0 || e.st === 'rush' && e.t > 46 ? 1 : 0, k = f ? 10 + (t % 4) * 2 : (t >> 3) % 2 ? 2 : 0;
    if (k) { R('#ff8a3a', -7, 0, 14, k); R('#ffe37a', -4, 0, 8, Math.max(1, k - 3)); }
    R(O, -13, -40, 26, 38); R(O, -10, -46, 20, 8); R(O, -6, -51, 12, 6); R(O, -2, -54, 4, 4); R('#f2f0ff', -12, -39, 24, 36); R('#c9c4ea', 7, -39, 5, 36); R('#ff6a7a', -9, -45, 18, 7); R('#ff6a7a', -5, -50, 10, 6); R('#ffb0b8', -6, -46, 3, 5); R(red ? '#ffd84a' : '#6f7ad8', -12, -12, 24, 3);
    for (const s of [-1, 1]) { R(O, s > 0 ? 12 : -22, -17, 10, 19); R('#ff6a7a', s > 0 ? 13 : -21, -16, 8, 16); R('#c03a55', s > 0 ? 13 : -21, -4, 8, 4); }
    R('#ffe0b0', -11, -20, 9, 3); R('#ffe0b0', -8, -23, 3, 9); eye(-11, -35, 8); eye(3, -35, 8); R(O, -4, -25, 8, 2); R(O, -8, -4, 16, 4);
    if ((t >> 4) % 2 && !f) { disc(b, x + 14, y - 50 - z - (t % 16) / 2, 4, 'rgba(120,120,150,0.6)', 1); }
  } else if (e.kind === 6) { // sand castle robot
    const s = e.face, S = '#ecc878', L = '#fae6ae', D = '#c2944a', o = '#6b4a1e';
    R(o, -22, -26, 44, 27); R(S, -21, -25, 42, 25); R(L, -21, -25, 42, 3); R(D, -21, -7, 42, 7); R(red ? '#d0344e' : '#5fb6e6', -21, -9, 42, 2);
    for (const i of [-22, -6, 10]) { R(o, i, -36, 12, 12); R(S, i + 1, -35, 10, 11); R(L, i + 1, -35, 10, 1); R(o, i, -39, 4, 4); R(o, i + 8, -39, 4, 4); R(S, i + 1, -38, 2, 3); R(S, i + 9, -38, 2, 3); }
    R(o, 0, -48, 2, 10); R('#e0445a', 2, -48 + ((t >> 3) % 2), 10, 6); R('#ffffff', 5, -46 + ((t >> 3) % 2), 2, 2);
    eye(-15, -22); eye(5, -22); R(o, -6, -12, 12, 3); R('#ff9ab8', -19, -11, 4, 3); R('#ff9ab8', 15, -11, 4, 3);
    R(o, s > 0 ? 21 : -30, -18, 9, 4); R(o, s > 0 ? 27 : -37, -26, 10, 14); R('#e0445a', s > 0 ? 28 : -36, -25, 8, 11); R('#ff9aa8', s > 0 ? 28 : -36, -25, 8, 2);
  } else if (e.kind === 7) { // claw machine
    R(O, -20, -44, 40, 45); R('#d94a72', -19, -43, 38, 43); R('#ff8fae', -19, -43, 38, 3); R('#a02c50', -19, -8, 38, 8);
    R(O, -22, -50, 44, 8); for (let i = 0; i < 7; i++) R(((t >> 3) + i) % 2 ? '#ffd84a' : '#fff6d0', -20 + i * 6, -48, 4, 4);
    R(O, -16, -39, 32, 24); R('#bfeaff', -15, -38, 30, 22); R('#8fd0f0', -15, -20, 30, 4); for (let i = 0; i < 6; i++) { R(['#ffd84a', '#7fd08a', '#c79bff'][i % 3], -14 + i * 5, -20 - (i % 2) * 2, 4, 4); } R('#ffffff', -13, -36, 2, 9);
    eye(-13, -34, 8); eye(5, -34, 8); R(O, -4, -24, 8, 2);
    R(O, -12, -13, 24, 5); R(red ? '#ff5a5a' : '#ffe37a', -11, -12, 22, 3); R(O, e.face > 0 ? 13 : -16, -18, 3, 8); R('#ff5a5a', e.face > 0 ? 12 : -17, -21, 5, 5);
    R(O, -17, -2, 11, 4); R(O, 6, -2, 11, 4);
  } else if (e.kind === 8) { // space captain
    const f = Math.round(Math.sin(t / 14) * 2) - 5, C2 = fake ? '#9aa3b8' : '#ffd84a'; const Q = (k, i, j, w, h) => R(k, i, j + f, w, h);
    Q(O, -23, -24, 46, 21); for (const s of [-1, 1]) { Q(O, s > 0 ? 16 : -24, -22, 8, 19); Q('#7a4ac8', s > 0 ? 17 : -23, -21, 6, 17); }
    Q(O, -17, -28, 34, 28); Q('#eef2ff', -16, -27, 32, 26); Q('#b8c2e0', -16, -8, 32, 7); Q('#ffffff', -16, -27, 32, 2); Q(red ? '#ff5a6e' : '#4f8fe8', -16, -11, 32, 3);
    Q(O, -15, -44, 30, 18); Q('#1a2350', -14, -43, 28, 16); Q('rgba(160,220,255,0.35)', -14, -43, 28, 5); Q('#ffffff', -12, -41, 3, 6);
    y += f; eye(-11, -39, 8); eye(3, -39, 8); y -= f;
    Q(O, -1, -51, 3, 8); Q(C2, -4, -55, 9, 3); Q(C2, -2, -57, 5, 7); Q('#ffffff', 0, -54, 1, 1);
    Q(O, -5, -21, 10, 9); Q(C2, -4, -20, 8, 7); Q('#ffffff', -1, -18, 2, 3);
    for (const s of [-1, 1]) Q((t >> 2) % 2 ? '#8fe6ff' : '#ffffff', s * 9 - 2, 0, 4, 3 + t % 3);
  } else {
    const f = Math.round(Math.sin(t / 16) * 2) - 6; const Q = (k, i, j, w, h) => R(k, i, j + f, w, h);
    Q(O, -26, -38, 52, 38); Q(O, -31, -30, 62, 20); Q('#55627a', -25, -37, 50, 36); Q('#55627a', -30, -29, 60, 18); Q('#8793b3', -25, -37, 50, 3); Q(red ? '#d0344e' : '#3b4358', -30, -14, 60, 4); for (let i = 0; i < 8; i++) Q(i % 2 ? '#f6c21c' : '#2a2f3a', -24 + i * 6, -4, 6, 3);
    Q(O, -10, -34, 20, 20); Q('#0b1124', -9, -33, 18, 18); const k = dz ? '#9aa3b2' : (t >> 2) % 2 ? '#ffe37a' : '#fff3b8'; Q(k, -2, -31, 4, 14); Q(k, -7, -26, 14, 4); Q('#ffffff', -1, -25, 2, 2);
    y += f; eye(-23, -30, 8); eye(15, -30, 8); y -= f;
    for (const s of [-1, 1]) Q((t >> 2) % 2 ? '#8fe6ff' : '#ffffff', s * 18 - 2, 0, 4, 4 + t % 3);
  }
  if (dz) for (let i = 0; i < 3; i++) { const a = t / 9 + i * 2.1; b.drawImage(ART.items.gem1, Math.round(x + Math.cos(a) * 20) - 2, Math.round(y - 42 - z + Math.sin(a) * 5)); }
}
function effects(b, g, X, Y, W, H) {
  for (const q of g.fx) {
    if (q.t < 0) continue; const u = q.t / q.life, x = X(q.x), y = Y(q.y); b.globalAlpha = 1;
    if (q.k === 'pop') { const n = q.big ? 9 : 5, r = (q.big ? 20 : 12) * Math.sqrt(u); for (let i = 0; i < n; i++) { const a = i / n * TAU + q.x; rect(b, i % 3 ? '#ffffff' : '#ffd84a', x + Math.cos(a) * r - 1, y + Math.sin(a) * r * 0.8 + u * u * 8, u < 0.6 ? 2 : 1, u < 0.6 ? 2 : 1); } }
    else if (q.k === 'pound') { b.globalAlpha = 1 - u; const r = q.r * (0.35 + 0.65 * Math.min(1, u * 1.7)); disc(b, x, y, r, 'rgba(255,227,122,0.28)', 0.8); ring(b, x, y, r, '#fff3b8', 3, 0.8); ring(b, x, y, r - 4, '#f6c21c', 1, 0.8); }
    else if (q.k === 'shatter') { b.globalAlpha = 1 - u; disc(b, x, y, q.r, 'rgba(143,230,255,0.5)', 0.8); for (let i = 0; i < 8; i++) { const a = i * 0.79; rect(b, '#ffffff', x + Math.cos(a) * q.r * u, y - 10 * Math.sin(u * 3) + Math.sin(a) * q.r * u * 0.7, 2, 4); } if (u < 0.3) rect(b, '#d6f4ff', x - 4, y - 26, 8, 26); }
    else if (q.k === 'boom') { b.globalAlpha = 1 - u; b.fillStyle = u < 0.4 ? '#ffffff' : '#ffb02e'; b.beginPath(); b.arc(x, y, q.r * (0.4 + 0.6 * u), 0, TAU); b.fill(); }
    else if (q.k === 'trail') { b.globalAlpha = 0.4 * (1 - u); drawChar(b, 'tai', x, y, q.face, poseOf({ dash: true })); }
    else if (q.k === 'baton') { b.globalAlpha = 1 - u; b.lineWidth = 2; b.strokeStyle = '#ffffff'; b.beginPath(); b.arc(x, y, 8 + 34 * u, 0, TAU); b.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + u; b.drawImage(ART.items.gem1, Math.round(x + Math.cos(a) * (10 + 26 * u)) - 2, Math.round(y + Math.sin(a) * (10 + 26 * u)) - 2); } }
    else if (q.k === 'warp') { b.globalAlpha = 1 - u; for (let i = 0; i < 3; i++) { b.lineWidth = 3 - i; b.strokeStyle = ['#ffffff', '#5fd8ff', '#ff9a4a'][i]; b.beginPath(); b.ellipse(x, y - 12, 10 + 50 * u + i * 6, 14 + 44 * u + i * 5, 0, 0, TAU); b.stroke(); } }
    else if (q.k === 'calm') { for (let i = 0; i < 3; i++) { const v = u - i * 0.16; if (v > 0) { b.globalAlpha = 0.8 * (1 - u); ring(b, x, y, 20 + v * 200, i % 2 ? '#ffffff' : '#8fe6ff', 3, 0.75); } } }
    else if (q.k === 'puff') { b.globalAlpha = 0.7 * (1 - u); disc(b, x - 4, y - 2, 4 + 5 * u, '#ffffff', 0.8); disc(b, x + 4, y - 3, 3 + 5 * u, '#e8eef8', 0.8); }
    else if (q.k === 'shield') { b.globalAlpha = 1 - u; b.strokeStyle = '#c79bff'; b.lineWidth = 3; b.beginPath(); b.arc(x, y, 14 + 20 * u, 0, TAU); b.stroke(); }
    else if (q.k === 'heal') { b.globalAlpha = 1 - u; b.drawImage(ART.heart, x - 3, Math.round(y - 14 - 16 * u)); }
    else if (q.k === 'flash') { b.globalAlpha = 0.8 * (1 - u); b.fillStyle = '#ffffff'; b.fillRect(0, 0, W, H); }
  }
  b.globalAlpha = 1;
  if (g.p.inv > C.INV - 10 && g.state === 'play' && g.hits) { b.fillStyle = 'rgba(255,60,80,0.22)'; b.fillRect(0, 0, W, H); }
}
