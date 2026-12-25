// Draws one frame of the world into the game canvas (1 canvas pixel = 1 game pixel). All texts are HTML (ui.js).
import { SPR, drawChar, poseOf } from './sprites.js?v=a74afdca';
import { ART } from './art.js?v=a74afdca';
import { C } from './data.js?v=a74afdca';
import { magnetR } from './sim.js?v=a74afdca';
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
  const blink = !g.demo && p.inv > 0 && g.state === 'play' && g.frame % 6 < 3 && p.inv < C.INV;
  g.team.forEach((id, i) => { const f = g.f[id]; const x = f.dash ? f.dash.x : f.x, y = f.dash ? f.dash.y : f.y; list.push({ y: y + 0.1 * (i ? 0 : 1), f: () => friend(b, g, id, f, i, X(x), Y(y), blink) }); });
  if (g.boss && !(g.boss.dead && g.winT > 40)) list.push({ y: g.boss.y + 2, f: () => boss(b, g, g.boss, X(g.boss.x), Y(g.boss.y)) });
  list.sort((a, d) => a.y - d.y); for (const q of list) q.f();
  // projectiles
  for (const s of g.shots) { const k = s.k === 'ball' ? 'ball' : s.k === 'rocket' ? 'rocket' : 'pbolt', im = ART.items[k]; if (s.k === 'rocket') { b.save(); b.translate(X(s.x), Y(s.y)); b.rotate(Math.atan2(s.vy, s.vx)); b.drawImage(im, -3, -2); b.fillStyle = '#ffd84a'; b.fillRect(-6 - g.frame % 2, -1, 3, 2); b.restore(); } else b.drawImage(im, X(s.x) - (im.width >> 1), Y(s.y) - (im.height >> 1)); }
  for (const s of g.esh) { const im = ART.items[s.k === 'snow' ? 'snow' : 'bolt']; if (seen(s.x, s.y)) { shadow(b, X(s.x), Y(s.y) + 5, 3); b.drawImage(im, X(s.x) - 3, Y(s.y) - 3); } }
  effects(b, g, X, Y, W, H);
  for (const n of g.num) { const s = String(n.v), D = n.big ? ART.dig.y : ART.dig.w, y = Y(n.y) - n.t * 0.45; b.globalAlpha = n.t > 24 ? (34 - n.t) / 10 : 1; for (let i = 0; i < s.length; i++) b.drawImage(D[+s[i]], X(n.x) - s.length * 2 + i * 4, Math.round(y)); } b.globalAlpha = 1;
  if (g.map === 1) { b.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const x = ((i * 97 + g.frame * (0.35 + (i % 3) * 0.2) - cx * 0.9) % (W + 20) + W + 20) % (W + 20) - 10, y = ((i * 61 + g.frame * (0.6 + (i % 4) * 0.15) - cy * 0.9) % (H + 20) + H + 20) % (H + 20) - 10; b.fillRect(x | 0, y | 0, 1 + (i % 2), 1 + (i % 2)); } }
  // arrows to things outside the view
  const arrow = (x, y, col, im) => { const dx = x - p.x, dy = y - p.y; if (Math.abs(dx) < W / 2 - 12 && Math.abs(dy) < H / 2 - 16) return; const k = Math.min((W / 2 - 18) / Math.max(1, Math.abs(dx)), (H / 2 - 34) / Math.max(1, Math.abs(dy))), ax = W / 2 + dx * k, ay = H / 2 + 6 + dy * k, a = Math.atan2(dy, dx), pu = (g.frame >> 3) % 2; b.fillStyle = '#141828'; b.beginPath(); b.arc(ax, ay, 12 + pu, 0, TAU); b.fill(); b.fillStyle = col; b.beginPath(); b.arc(ax, ay, 10 + pu, 0, TAU); b.fill(); b.save(); b.translate(ax, ay); b.rotate(a); b.beginPath(); b.moveTo(18 + pu, 0); b.lineTo(12, -5); b.lineTo(12, 5); b.fill(); b.restore(); b.drawImage(im, Math.round(ax - im.width / 2), Math.round(ay - im.height / 2)); };
  if (c) arrow(c.x, c.y, '#ffe37a', ART.icon[c.id]);
  for (const q of g.items) if (q.k === 'gift') arrow(q.x, q.y, '#8fd3ff', ART.items.gift);
  if (g.boss && !g.boss.dead) arrow(g.boss.x, g.boss.y, '#ff6a7a', ART.en[g.map].robot[0].c);
}

function friend(b, g, id, f, i, x, y, blink) {
  shadow(b, x, y, 8);
  if (blink && i === 0) return;
  let z = 0, face = f.face, pose;
  if (g.state === 'win') { z = Math.abs(Math.sin(g.frame / 9 + i)) * 7; pose = poseOf(z > 2 ? { onGround: false, vy: 1 } : { onGround: true, vx: 0, frame: g.frame }); }
  else if (g.state === 'lose') pose = poseOf({ onGround: true, vx: 0, frame: 30, landT: 3 });
  else if (f.dash) { pose = poseOf({ dash: true }); face = Math.cos(f.dash.a) >= 0 ? 1 : -1; }
  else if (id === 'gombi' && f.act > 0) { const u = 1 - f.act / 18; z = u < 0.5 ? 0 : 0; pose = poseOf({ onGround: false, pound: 2 }); }
  else if (id === 'luna' && f.spin > 0) { face = (f.spin >> 2) % 2 ? 1 : -1; pose = poseOf({ onGround: false, gliding: true, vy: 1 }); z = 2; }
  else if (f.act > 0) pose = poseOf({ onGround: false, vy: -1 });
  else pose = poseOf({ onGround: true, vx: f.moving ? 1 : 0, runDist: f.dist * 0.9, frame: g.frame + i * 17 });
  drawChar(b, id, x, y - z, face, pose);
  if (id === 'luna' && f.spin > 0) { const r = f.sr, a = g.frame * 0.5; b.lineWidth = 3; b.strokeStyle = 'rgba(214,240,255,0.9)'; b.beginPath(); b.ellipse(x, y - 5, r, r * 0.8, 0, a, a + 1.5); b.stroke(); b.strokeStyle = 'rgba(166,120,236,0.75)'; b.beginPath(); b.ellipse(x, y - 5, r - 4, (r - 4) * 0.8, 0, a + 3.1, a + 4.6); b.stroke(); ring(b, x, y - 5, r, 'rgba(255,255,255,0.35)', 1, 0.8); }
  if (id === 'luna' && f.lv >= 5) for (let k = 0; k < 2; k++) { const r = 40 * (1 + 0.1 * g.pas.lens), a = f.moon + k * Math.PI, mx = x + Math.cos(a) * r, my = y - 6 + Math.sin(a) * r; b.fillStyle = '#ffffff'; b.beginPath(); b.arc(mx, my, 6, 0, TAU); b.fill(); b.fillStyle = '#c79bff'; b.beginPath(); b.arc(mx + 2, my - 1, 5, 0, TAU); b.fill(); }
  if (i === 0 && g.pas.cape > 0 && g.p.cape === 0) { b.strokeStyle = 'rgba(199,155,255,' + (0.6 + 0.25 * Math.sin(g.frame / 10)) + ')'; b.lineWidth = 2; b.beginPath(); b.ellipse(x, y - 11, 15, 17, 0, 0, TAU); b.stroke(); }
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
  const s = ART.en[g.map][e.kind][((e.t / (e.kind === 'drone' ? 3 : 9)) | 0) % 2], im = e.fl > 0 ? s.w : e.face > 0 ? s.f : s.c, z = e.z || 0, w = s.c.width, h = s.c.height, fly = e.kind === 'drone' ? 8 + Math.round(Math.sin(e.t / 8) * 2) : 0;
  shadow(b, x, y, e.r); const legs = e.kind === 'hop' ? (z > 0 ? 6 : e.t % 70 > 30 ? 2 : 4) : 0;
  if (legs) for (const l of [-4, 3]) for (let j = 0; j < legs; j++) rect(b, j % 2 ? '#1f2433' : '#cfd6e3', x + l + (j % 2), y - legs - z + j, 2, 1);
  b.drawImage(im, x - (w >> 1), Math.round(y - h - z - fly - legs));
  if (e.slow > 0 && e.fl <= 0 && (e.t >> 3) % 2) { rect(b, '#d6f4ff', x - 5, y - h - 1, 2, 2); rect(b, '#d6f4ff', x + 4, y - 5, 2, 2); }
  if (e.kind === 'elite' || (e.kind === 'heavy' && e.hp < e.max)) { const u = Math.max(0, e.hp / e.max), ww = e.kind === 'elite' ? 28 : 20; rect(b, '#141828', x - ww / 2 - 1, y + 3, ww + 2, 4); rect(b, e.kind === 'elite' ? '#ffd84a' : '#ff8a5a', x - ww / 2, y + 4, ww * u, 2); }
  if (e.kind === 'shooter' && e.act > 0) disc(b, x, y - 12, 5, 'rgba(255,255,255,0.8)', 1);
}
function boss(b, g, e, x, y) {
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
    else if (q.k === 'puff') { b.globalAlpha = 0.7 * (1 - u); disc(b, x - 4, y - 2, 4 + 5 * u, '#ffffff', 0.8); disc(b, x + 4, y - 3, 3 + 5 * u, '#e8eef8', 0.8); }
    else if (q.k === 'shield') { b.globalAlpha = 1 - u; b.strokeStyle = '#c79bff'; b.lineWidth = 3; b.beginPath(); b.arc(x, y, 14 + 20 * u, 0, TAU); b.stroke(); }
    else if (q.k === 'heal') { b.globalAlpha = 1 - u; b.drawImage(ART.heart, x - 3, Math.round(y - 14 - 16 * u)); }
    else if (q.k === 'flash') { b.globalAlpha = 0.8 * (1 - u); b.fillStyle = '#ffffff'; b.fillRect(0, 0, W, H); }
  }
  b.globalAlpha = 1;
  if (g.p.inv > C.INV - 10 && g.state === 'play' && g.hits) { b.fillStyle = 'rgba(255,60,80,0.22)'; b.fillRect(0, 0, W, H); }
}
