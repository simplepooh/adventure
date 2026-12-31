// Draws the ground pixel by pixel: every material has its own grain, edges run on without tile seams.
export const CELL = 40, CH = 8;
const P = 160, hx = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
let sd = 1; const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
const h2 = (x, y, s = 0) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vor(n, seed, ax = 1) { sd = seed; const pts = []; for (let i = 0; i < n; i++) pts.push([rnd() * P, rnd() * P, rnd()]); const id = new Uint16Array(P * P), e = new Float32Array(P * P), dx = new Float32Array(P * P), dy = new Float32Array(P * P); for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { let a = 1e9, b = 1e9, k = 0, ux = 0, uy = 0; for (let i = 0; i < n; i++) { let X = Math.abs(x - pts[i][0]), Y = Math.abs(y - pts[i][1]); const sx = X > P / 2 ? (X = P - X, -1) : 1, sy = Y > P / 2 ? (Y = P - Y, -1) : 1, d = X * X * ax + Y * Y; if (d < a) { b = a; a = d; k = i; ux = (x - pts[i][0]) * sx; uy = (y - pts[i][1]) * sy; } else if (d < b) b = d; } const q = y * P + x; id[q] = k; e[q] = Math.sqrt(b) - Math.sqrt(a); dx[q] = ux; dy[q] = uy; } return { id, e, dx, dy, r: pts.map((p) => p[2]) }; }
// tone 0..5 and slope for each material
const M = {};
function make(name, f) { const t = new Uint8Array(P * P), nx = new Int8Array(P * P), ny = new Int8Array(P * P); for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const q = y * P + x, [a, b, c] = f(x, y, q); t[q] = a; nx[q] = Math.max(-90, Math.min(90, b)); ny[q] = Math.max(-90, Math.min(90, c)); } M[name] = { t, nx, ny }; }
let ready = false;
export function initTerrain() {
  if (ready) return; ready = true; const a = vor(190, 5, .55), b = vor(70, 9, .6), c = vor(34, 21, .7), d = vor(420, 33);
  const clump = (v, x, y, q, k = 1) => { const e = v.e[q], s = -v.dx[q] * .5 - v.dy[q] * .9, r = v.r[v.id[q]]; let t = 2 + (r > .72 ? 1 : r < .22 ? -1 : 0); if (e < 1.1) t = Math.max(0, t - 2); else if (e < 2.4) t += s > 1.5 ? 1 : s < -2 ? -1 : 0; return [Math.max(0, Math.min(5, t)), v.dx[q] * 7 * k, -v.dy[q] * 7 * k]; };
  const nn = (x, y, s) => { const f = (u, v) => h2(((u % s) + s) % s, ((v % s) + s) % s, s), X = x * s / P, Y = y * s / P, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, U = u * u * (3 - 2 * u), V = v * v * (3 - 2 * v); return (f(i, j) * (1 - U) + f(i + 1, j) * U) * (1 - V) + (f(i, j + 1) * (1 - U) + f(i + 1, j + 1) * U) * V; }, hs = (x, y) => nn(x, y, 10) * .5 + nn(x, y, 23) * .32 + nn(x, y, 57) * .18;
  make('soft', (x, y, q) => { const v = hs(x, y), k = v + (h2(x, y, 6) - .5) * .05; let t = k < .33 ? 1 : k < .6 ? 2 : 3, nx = -(hs(x + 1, y) - hs(x - 1, y)) * 420, ny = (hs(x, y + 1) - hs(x, y - 1)) * 420; const r = d.r[d.id[q]]; if (r > .86) { const e = d.e[q]; if (e > 1.6) { t = -d.dx[q] - d.dy[q] * 1.5 > 1 ? 4 : 3; nx = d.dx[q] * 16; ny = -d.dy[q] * 16; } else if (e > .6) t = 0; } else if (r < .05 && d.e[q] > 1.5) t = 0; if (h2(x, y, 12) > .985) t = Math.max(0, t - 1); return [t, nx, ny]; });
  make('hard', (x, y, q) => { const o = clump(b, x, y, q); if (h2(x, y, 3) > .965) o[0] = Math.max(0, o[0] - 1); return o; });
  make('stone', (x, y, q) => { const o = clump(c, x, y, q, .8); if (d.e[q] < .5 && c.e[q] > 5 && d.r[d.id[q]] > .55) o[0] = Math.max(0, o[0] - 1); return o; });
  make('bed', (x, y, q) => { const o = clump(b, y, x, x * P + y, 1.2); return o; });
  make('brick', (x, y) => { const r = y / 10 | 0, X = (x + (r & 1) * 10) % P, i = X / 20 | 0, u = X % 20, v = y % 10, k = h2(i, r, 7); let t = 2 + (k > .7 ? 1 : k < .25 ? -1 : 0), nx = 0, ny = 0; if (u === 0 || v === 0) t = 0; else { if (v === 1 || u === 1) { t++; ny = v === 1 ? 50 : 0; nx = u === 1 ? -50 : 0; } if (v === 9 || u === 19) { t--; ny = v === 9 ? -50 : 0; nx = u === 19 ? 50 : 0; } if (h2(x, y, 5) > .96) t--; } return [Math.max(0, Math.min(5, t)), nx, ny]; });
  make('root', (x, y) => { const w = Math.sin(x / P * 6.2832 * 3) * 3 + Math.sin(x / P * 6.2832 * 7) * 1.5, v = ((y + w) % 10 + 10) % 10, k = h2((y + w) / 10 | 0, 1); let t = v < 1 ? 0 : v < 3 ? 4 : v < 6 ? 3 : 2; if (h2(x >> 2, (y + w) | 0, 2) > .9) t--; return [Math.max(0, t + (k > .7 ? 1 : 0)), 0, (4.5 - v) * 16]; });
  make('bone', (x, y, q) => { const o = clump(b, y, x * .5 | 0, (x % P) * P + y % P, .9), e = d.e[q]; o[0] = Math.max(1, o[0]); if (d.r[d.id[q]] > .8 && e > 1.2) o[0] = 1; return o; });
  make('back', (x, y, q) => { const o = clump(c, x, y, q, .5); o[0] = b.e[q] < .9 ? 1 : o[0]; return o; });
}
// colours: six tones from dark to light; the layer changes its earth as you go down
const TH = [
  { soft: ['#4a2a24', '#6b3d2c', '#8a5236', '#a56a42', '#c08653', '#dba66a'], hard: ['#3c2628', '#563533', '#6f463d', '#875a49', '#a0725a', '#bb8d6e'], back: ['#1f1722', '#291d28', '#33242d', '#3b2a32', '#443138', '#4d3a3e'], rim: ['#2c5a35', '#4a9448', '#86cc5e'] },
  { soft: ['#432839', '#5f3a48', '#7c4f54', '#976660', '#b28272', '#cfa389'], hard: ['#34253a', '#4b344c', '#64485d', '#7c5d6c', '#96767e', '#b19394'], back: ['#1a1628', '#231c33', '#2b233d', '#332a46', '#3c3250', '#463c5a'], rim: ['#23606a', '#3fa7a0', '#8be6cf'] },
  { soft: ['#2d2c3e', '#40404f', '#565860', '#6f7370', '#8b9083', '#a9ad98'], hard: ['#262a40', '#363d55', '#4a536b', '#606b80', '#7a8694', '#98a3a8'], back: ['#131629', '#1a1e35', '#212740', '#28304a', '#313a55', '#3b4560'], rim: ['#3b4a78', '#6478b0', '#a3b8e4'] },
  { soft: ['#3a2230', '#56303a', '#744247', '#925753', '#ae7262', '#ca9378'], hard: ['#2c2030', '#423042', '#5a4354', '#735866', '#8d7079', '#a88c8f'], back: ['#17111f', '#20182a', '#291f34', '#32273e', '#3c3048', '#473a53'], rim: ['#7a4a2c', '#b8783c', '#f0b860'] },
  { soft: ['#5a2f2a', '#7e4634', '#a3623f', '#c0804f', '#d9a066', '#efc286'], hard: ['#4a2832', '#683c40', '#87524c', '#a26b5a', '#bd886c', '#d8a884'], back: ['#26131f', '#321a28', '#3e2230', '#4a2a38', '#553240', '#613c48'], rim: ['#8a5a34', '#d09a52', '#f7d88c'] },
  { soft: ['#4f2636', '#713a45', '#935254', '#b06d63', '#cb8c78', '#e4b094'], hard: ['#3f2338', '#5b374a', '#784e5c', '#93676e', '#ae8584', '#caa59e'], back: ['#211226', '#2c1932', '#38213c', '#432947', '#4e3252', '#5a3c5d'], rim: ['#8a4a48', '#c67a5e', '#f3b98a'] },
  { soft: ['#5c3a24', '#82572e', '#a8773b', '#c4954e', '#dcb468', '#f1d38c'], hard: ['#4b3030', '#69483c', '#88624b', '#a57e5e', '#bf9b76', '#d9ba94'], back: ['#271820', '#342128', '#412a30', '#4d3438', '#583f41', '#644a4a'], rim: ['#7a6a34', '#bca44e', '#f0dc8a'] },
  { soft: ['#4a1f2c', '#6c3036', '#8f4842', '#ac6250', '#c78262', '#e1a57c'], hard: ['#38202f', '#53323f', '#6e4850', '#886061', '#a47d78', '#c09c92'], back: ['#1f0f1c', '#2a1626', '#361e30', '#41273a', '#4c3044', '#57394e'], rim: ['#93532e', '#d88a40', '#ffcd72'] },
  { soft: ['#241f4e', '#35306a', '#4a4488', '#635ea4', '#7f7cbd', '#a09ed4'], hard: ['#1f2348', '#2e3563', '#404b7e', '#566498', '#7080b0', '#90a0c8'], back: ['#0f0d28', '#161435', '#1d1a42', '#25214e', '#2d295b', '#363268'], rim: ['#1f6a86', '#3fb4c8', '#9af4f4'] },
  { soft: ['#331d50', '#4a2c6c', '#643f88', '#7f58a2', '#9b76ba', '#b998d2'], hard: ['#2a2148', '#3e3262', '#55467c', '#6d5d94', '#887aac', '#a69ac4'], back: ['#140b2a', '#1d1138', '#261846', '#302053', '#3a2960', '#45336d'], rim: ['#6a2f86', '#b45ccc', '#f4aef8'] },
  { soft: ['#1c2450', '#28376e', '#384e8c', '#4d69a6', '#6888be', '#8caad4'], hard: ['#1a2546', '#273760', '#374d7a', '#4c6692', '#6782a8', '#88a0be'], back: ['#0b1028', '#111837', '#172145', '#1e2b53', '#263660', '#2f426d'], rim: ['#2a5aa8', '#5c9cea', '#c0e4ff'] },
  { soft: ['#3a1c4a', '#542b62', '#70407c', '#8c5894', '#a977ab', '#c79ac2'], hard: ['#2f1f44', '#46305c', '#5f4574', '#795d8c', '#947aa4', '#b09abc'], back: ['#160a26', '#201034', '#2b1742', '#361f4f', '#41285c', '#4c326a'], rim: ['#8a3a78', '#dc6cae', '#ffc0e4'] },
], CO = { bone: ['#6b5340', '#94785a', '#bda27c', '#d9c49c', '#ece0c0', '#fbf6e2'],  stone: ['#333546', '#4a4d61', '#64687c', '#7f8494', '#9da2ac', '#c0c4c6'], bed: ['#17142a', '#211d38', '#2c2747', '#393356', '#494267', '#5c547a'], brick: ['#2c2336', '#4a3a4e', '#665263', '#806a76', '#9c868b', '#bba7a4'], root: ['#38221c', '#573525', '#7a4d30', '#9a673f', '#b98654', '#d6a972'] };
for (const t of TH) for (const k in t) t[k] = t[k].map(hx); for (const k in CO) CO[k] = CO[k].map(hx);
const NM = [, 'soft', 'hard', 'stone', 'bed', 'root', 'brick', 'bone'];
export const MATCOL = (m, th) => (CO[NM[m]] || TH[th][NM[m]] || TH[th].soft);
const smooth = (() => { const S = 64, g = new Float32Array(S * S); for (let i = 0; i < S * S; i++) g[i] = h2(i % S, i / S | 0, 11); return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = (i, j) => g[((Y + j) & 63) * 64 + ((X + i) & 63)], U = u * u * (3 - 2 * u), V = v * v * (3 - 2 * v); return (a(0, 0) * (1 - U) + a(1, 0) * U) * (1 - V) + (a(0, 1) * (1 - U) + a(1, 1) * U) * V; }; })();
// noise at every pixel, kept in tables that repeat
let T1, T2, TX, TY; const tab = (n, f) => { const t = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) t[y * n + x] = f(x, y); return t; }, md = (a, n) => ((a % n) + n) % n;
const CB = new Uint8Array(CELL * CELL * 4), NB = new Uint8Array(CELL * CELL * 4);
// w: {at(x,y): material, 0 = open; deep(x,y): open to the far background; theme(y)}
export function bakeCell(w, cx, cy) {
  if (!T1) { T1 = tab(576, (x, y) => smooth(x / 9, y / 9) - .5); T2 = tab(192, (x, y) => smooth(x / 3 + 20, y / 3) - .5); TX = tab(384, (x, y) => (smooth(x / 6 + 7, y / 6 + 3) - .5) * 22); TY = tab(384, (x, y) => (smooth(x / 6 + 31, y / 6 + 17) - .5) * 22); }
  const nb = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) nb.push(w.at(cx + i, cy + j)); const me = nb[4], dn = [], isDeep = !me && w.deep(cx, cy); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dn.push(!nb[(j + 1) * 3 + i + 1] && w.deep(cx + i, cy + j));
  const X0 = cx * CELL, Y0 = cy * CELL, surf = cy <= w.grass; let k = 0;
  const L = nb[3], R = nb[5], U = nb[1], D = nb[7], tA = w.theme(cy - .8), tB = w.theme(cy + 1.79), th0 = tA === tB ? TH[tA] : null, plain = me && nb.every((v) => v === me);
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++, k += 4) {
    const X = X0 + x, Y = Y0 + y, th = th0 || TH[w.theme(cy + y / CELL + (h2(X >> 1, Y >> 1, 4) - .5) * 1.6)], q = md(Y, P) * P + md(X, P);
    if (plain) { const T = M[NM[me]], c = (CO[NM[me]] || th[NM[me]])[T.t[q]]; CB[k] = c[0]; CB[k + 1] = c[1]; CB[k + 2] = c[2]; CB[k + 3] = 255; NB[k] = 128 + T.nx[q]; NB[k + 1] = 128 + T.ny[q]; NB[k + 2] = 0; NB[k + 3] = 255; continue; }
    const n1 = T1[md(Y, 576) * 576 + md(X, 576)], n2 = T2[md(Y, 192) * 192 + md(X, 192)]; let col, nx = 128, ny = 128, al = 255, gw = 0;
    if (me) {
      // distance to the nearest open side, with rounded outer corners
      const dl = L ? 99 : x + .5, dr = R ? 99 : CELL - x - .5, du = U ? 99 : y + .5, dd = D ? 99 : CELL - y - .5; let dx = Math.min(dl, dr), dy = Math.min(du, dd), d = Math.min(dx, dy), gx = dl < dr ? -1 : 1, gy = du < dd ? 1 : -1; const RR = me === 6 || me === 4 ? 4 : 11; if (dx < RR && dy < RR) { const a = RR - dx, b = RR - dy, l = Math.hypot(a, b); d = RR - l; gx *= a / l; gy *= b / l; } else if (dx < dy) gy = 0; else gx = 0;
      if (d > 20) for (const [i, j, a, b] of [[0, 0, x, y], [2, 0, CELL - x, y], [0, 2, x, CELL - y], [2, 2, CELL - x, CELL - y]]) if (!nb[j * 3 + i]) { const l = Math.hypot(a, b); if (l < d) { d = l; gx = (i ? 1 : -1) * a / l * .7; gy = (j ? -1 : 1) * b / l * .7; } }
      const wob = me === 6 || me === 4 ? n2 * 1.2 : n1 * 6 + n2 * 2.6; d += wob - 1.2;
      // neighbouring materials run into each other
      let m = me; const jq = md(Y, 384) * 384 + md(X, 384), jx = TX[jq], jy = TY[jq], ox = x + jx < 0 ? -1 : x + jx >= CELL ? 1 : 0, oy = y + jy < 0 ? -1 : y + jy >= CELL ? 1 : 0; if (ox || oy) { const o = nb[(oy + 1) * 3 + ox + 1]; if (o && o !== 6 && me !== 6 && o !== 4 && me !== 4) m = o; }
      const T = M[NM[m]], pal = CO[NM[m]] || th[NM[m]]; let t = T.t[q];
      if (d < 0) { al = 0; } else {
        nx = 128 + T.nx[q]; ny = 128 + T.ny[q]; const top = gy > .5 && d < 13;
        if (d < 1.4) { col = pal[0]; col = [col[0] * .5, col[1] * .45, col[2] * .6]; } else if (top && surf) { const g = 6 + n2 * 7 + h2(X >> 1, cy, 8) * 4; col = d < 3.4 ? [168, 224, 104] : d < g ? [98, 178, 78] : d < g + 1.6 ? [46, 104, 58] : pal[t]; }
        else if (top && m < 3 && d < 4.6 + n2 * 4) { col = d < 2.8 ? th.rim[2] : d < 4 ? th.rim[1] : th.rim[0]; } else { if (d < 3.2) t = Math.min(5, t + (gy > -.2 ? 2 : 0)); else if (d < 6.5) t = Math.min(5, t + (gy > .1 ? 1 : 0)); else if (d < 9 && gy < -.3) t = Math.max(0, t - 1); col = pal[t]; }
        if (d < 10) { const f = (1 - d / 10) * 105; nx = Math.max(10, Math.min(245, nx * .5 + 64 + gx * f)); ny = Math.max(10, Math.min(245, ny * .5 + 64 + gy * f)); }
      }
    }
    if (!me || !al) { // the wall behind
      const T = M.back; let t = T.t[q], hole = isDeep; if (me) { const s = (x < CELL / 2 ? dn[3] : dn[5]), v = (y < CELL / 2 ? dn[1] : dn[7]); hole = s || v; } al = 255;
      if (!me && cy < w.grass) { hole = true; al = 0; } else if (!me) {
        let e = 99; const S = (i, a) => { if (!isDeep ? dn[i] : (!dn[i])) e = Math.min(e, a); }; S(3, x); S(5, CELL - x); S(1, y); S(7, CELL - y); S(0, Math.hypot(x, y)); S(2, Math.hypot(CELL - x, y)); S(6, Math.hypot(x, CELL - y)); S(8, Math.hypot(CELL - x, CELL - y)); const lim = 7 + n1 * 12 + n2 * 4;
        if (isDeep) { let real = 99; const Q = (i, a) => { if (!dn[i] && !nb[i]) real = Math.min(real, a); }; Q(3, x); Q(5, CELL - x); Q(1, y); Q(7, CELL - y); hole = !(real < lim); if (hole && real < lim + 1.5) { hole = false; t = -1; } } else if (e < 1 + n1 * 3) t = -1;
      } else if (me && hole) al = 0; else if (me && cy <= w.grass && (!U && y < 20)) al = 0;
      if (hole) al = 0; if (al) { const pal = th.back; let s = 0; if (!me) { if (U) s = Math.max(s, 9 - y); if (L) s = Math.max(s, 6 - x); if (R) s = Math.max(s, 6 - CELL + x); } else s = 8; if (s + n2 * 5 > 3) t = Math.max(0, t - 1 - (s > 6 ? 1 : 0)); col = t < 0 ? [12, 9, 18] : pal[t]; nx = 128 + T.nx[q] * .7; ny = 128 + T.ny[q] * .7; }
    }
    if (al) { CB[k] = col[0]; CB[k + 1] = col[1]; CB[k + 2] = col[2]; } CB[k + 3] = al; NB[k] = nx; NB[k + 1] = ny; NB[k + 2] = gw; NB[k + 3] = al;
  }
}
export class Terrain {
  constructor(g, w) { this.g = g; this.w = w; this.c = new Map(); this.pool = []; this.age = 0; }
  key(x, y) { return x + y * 1000; }
  // a chunk is painted cell by cell; one that is on the screen is finished at once, the ones around it in the spare time of each frame
  chunk(X, Y, sync, until = 0) { const k = this.key(X, Y); let c = this.c.get(k); if (!c) { const tx = this.pool.pop() || (this.c.size > 40 ? this.evict() : this.g.blank(CELL * CH, CELL * CH)); c = { tx, X, Y, u: this.age, n: 0 }; this.c.set(k, c); } while (c.n < CH * CH && (sync || performance.now() < until)) { this.cell(c, X * CH + c.n % CH, Y * CH + (c.n / CH | 0)); c.n++; } if (sync) c.u = ++this.age; return c; }
  evict() { let o = null; for (const [k, c] of this.c) if (!o || c.u < o[1].u) o = [k, c]; this.c.delete(o[0]); return o[1].tx; }
  cell(c, x, y) { bakeCell(this.w, x, y); this.g.sub(c.tx, (x - c.X * CH) * CELL, (y - c.Y * CH) * CELL, CELL, CELL, CB, NB); }
  dirty(x, y) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = Math.floor((x + i) / CH), Y = Math.floor((y + j) / CH), c = this.c.get(this.key(X, Y)); if (c && ((y + j - Y * CH) * CH + (x + i - X * CH)) < c.n) this.cell(c, x + i, y + j); } }
  clear() { for (const c of this.c.values()) this.pool.push(c.tx); this.c.clear(); }
  draw(ahead = 0) { const g = this.g, S = CELL * CH, x0 = Math.floor(g.cx / S), x1 = Math.floor((g.cx + g.w) / S), y0 = Math.floor(g.cy / S), y1 = Math.floor((g.cy + g.h) / S); for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) { const c = this.chunk(X, Y, true); g.quad(c.tx, X * S - g.cx, Y * S - g.cy, S, S, 0, 0, S, S); } const until = performance.now() + 2.4, order = ahead < 0 ? [y0 - 1, y1 + 1] : [y1 + 1, y0 - 1]; for (const Y of order) for (let X = x0; X <= x1; X++) if (performance.now() < until) this.chunk(X, Y, false, until); for (const X of [x0 - 1, x1 + 1]) if (X >= 0 && X * CH < 28) for (let Y = y0; Y <= y1; Y++) if (performance.now() < until) this.chunk(X, Y, false, until); }
}
