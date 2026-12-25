// Track shapes and their features. No drawing here: the simulation, the bots and the scene all read the same data.
// Units: metres. A track is a closed smooth curve; t (0..1) is a place along the lap, d a distance to the right of the middle line.
export const STEP = 2;
const P = Math.PI;
// p: control points [x, z, height]; w: half width of the road; sh: shoulder (slow ground) up to the wall
export const TRACKS = [
  { id: 'yard', theme: 'yard', w: 9, sh: 7, music: 'yard',
    p: [[0, 0, 0], [0, 90, 0], [12, 165, 1.5], [62, 212, 4], [130, 208, 7], [172, 158, 7], [168, 98, 4], [214, 58, 2], [284, 66, 1], [322, 16, 0], [296, -52, 0], [222, -76, 2.5], [142, -58, 4], [72, -96, 3], [14, -78, 0.5]],
    pads: [[0.115, 0], [0.47, -4], [0.47, 4], [0.835, 0]], caps: [0.17, 0.42, 0.62, 0.9],
    stars: [[0.05, 0.1, 0, 0], [0.22, 0.3, 5, -5], [0.52, 0.58, -5, 5], [0.7, 0.78, 0, 0]],
    ramps: [], haz: [{ k: 'roller', t: 0.36, a: 6, sp: 1.1 }, { k: 'roller', t: 0.745, a: 6, sp: 0.9 }], dol: [0.655, 13] },
  { id: 'beach', ez: 0.015, sc: 0.95, theme: 'beach', w: 9.5, sh: 7, music: 'beach',
    p: [[0, 0, 0.6], [-14, 84, 0.6], [-66, 142, 0.6], [-58, 212, 0.8], [8, 244, 1.5], [78, 208, 3], [150, 226, 6], [226, 204, 6], [246, 132, 3.5], [186, 88, 1], [186, 22, 0.6], [244, -28, 0.6], [222, -100, 0.6], [138, -112, 0.8], [62, -92, 0.6], [12, -66, 0.6]],
    pads: [[0.13, 3], [0.405, 0], [0.66, -4], [0.93, 0]], caps: [0.09, 0.33, 0.56, 0.8],
    stars: [[0.03, 0.08, -4, 4], [0.24, 0.31, 0, 0], [0.45, 0.52, 5, -5], [0.84, 0.91, 0, 0]],
    ramps: [{ t: 0.425, h: 1.5 }], bridge: [[0.36, 0.52]], gaps: [[0.4345, 0.447]],
    haz: [{ k: 'roller', t: 0.29, a: 6, sp: 1 }, { k: 'wave', t0: 0.62, t1: 0.74, per: 7 }], dol: [0.2, -14] },
  { id: 'snow', ez: 0.042, sc: 0.92, theme: 'snow', w: 8.5, sh: 6, music: 'snow',
    p: [[0, 0, 4], [0, 78, 4], [36, 134, 8], [102, 138, 13], [130, 84, 17], [186, 58, 21], [246, 92, 25], [240, 162, 28], [176, 200, 29], [108, 216, 26], [44, 246, 21], [-30, 232, 16], [-62, 168, 13], [-78, 96, 11], [-134, 52, 9], [-150, -16, 7], [-98, -62, 5], [-34, -70, 4], [-4, -44, 4]],
    pads: [[0.075, 0], [0.4, 0], [0.585, 3.5], [0.97, 0]], caps: [0.13, 0.35, 0.67, 0.9],
    stars: [[0.03, 0.07, 0, 0], [0.2, 0.27, -5, 5], [0.43, 0.48, 0, 0], [0.74, 0.8, 5, -4]],
    ramps: [{ t: 0.5, h: 1.7 }], ice: [[0.165, 0.225], [0.62, 0.72], [0.83, 0.875]], tunnel: [[0.53, 0.6]],
    haz: [{ k: 'ball', t: 0.31, a: 6, sp: 1.1 }, { k: 'ball', t: 0.77, a: 5.5, sp: 1.3 }], dol: [0.44, 11.5] },
  { id: 'park', sc: 0.82, theme: 'park', w: 9, sh: 5, music: 'park',
    p: [[0, 0, 0], [0, 80, 0], [28, 146, 0], [98, 166, 1], [150, 120, 3], [146, 56, 7], [92, 14, 10], [22, -12, 10.5], [-52, -40, 9], [-112, -14, 6], [-146, 46, 3], [-128, 112, 1], [-166, 168, 0], [-232, 156, 0], [-254, 90, 0], [-226, 22, 0], [-222, -50, 0], [-176, -104, 0], [-102, -118, 0], [-34, -108, 0], [-6, -62, 0]],
    pads: [[0.06, 4], [0.06, -4], [0.44, 0], [0.735, 0]], caps: [0.12, 0.36, 0.6, 0.86],
    stars: [[0.15, 0.2, -4, 4], [0.28, 0.33, 0, 0], [0.49, 0.56, 4, -4], [0.9, 0.96, 0, 0]],
    ramps: [], tramp: [[0.655, -4.5], [0.655, 4.5], [0.815, 0]], bridge: [[0.225, 0.43]],
    haz: [{ k: 'car', t: 0.52, a: 6, sp: 1.5 }, { k: 'car', t: 0.775, a: 6, sp: 1.3 }], dol: [0.575, -12.5] },
  { id: 'factory', sc: 0.9, theme: 'factory', w: 9, sh: 4, music: 'factory',
    p: [[0, 0, 0], [0, 96, 0], [16, 142, 0], [62, 158, 0], [118, 156, 2], [160, 176, 4], [176, 222, 6], [214, 262, 6], [262, 246, 6], [276, 198, 6], [268, 128, 3], [240, 84, 1], [184, 72, 0], [146, 40, 0], [152, -10, 0], [204, -34, 0], [252, -62, 0], [246, -114, 0], [194, -134, 1], [120, -128, 3], [52, -134, 3], [10, -108, 1.5], [0, -56, 0]],
    pads: [[0.33, 0], [0.58, 0], [0.83, 4], [0.83, -4]], caps: [0.1, 0.36, 0.63, 0.88],
    stars: [[0.03, 0.08, 4, -4], [0.27, 0.32, 0, 0], [0.47, 0.52, 0, 0], [0.9, 0.96, -4, 4]],
    ramps: [{ t: 0.795, h: 1.4 }], bridge: [[0.215, 0.47]], belts: [[0.125, 0.2, -9, 0, 9], [0.125, 0.2, 0, 9, -7], [0.41, 0.475, 0, 9, 9], [0.41, 0.475, -9, 0, -7]],
    haz: [{ k: 'press', t: 0.235, ds: [-5.5, 0, 5.5], per: 3.2 }, { k: 'press', t: 0.545, ds: [-5.5, 0, 5.5], per: 2.8 }, { k: 'roller', t: 0.7, a: 6, sp: 1.3 }], dol: [0.6, 11] },
  { id: 'space', sc: 0.8, theme: 'space', w: 9.5, sh: 0, music: 'space',
    p: [[0, 0, 20], [0, 92, 20], [-30, 160, 23], [-96, 184, 28], [-158, 150, 31], [-168, 80, 30], [-118, 34, 26], [-110, -34, 21], [-164, -84, 18], [-168, -156, 18], [-104, -204, 21], [-26, -196, 26], [32, -238, 30], [106, -236, 31], [152, -182, 28], [140, -112, 24], [180, -52, 22], [190, 22, 21], [138, 64, 20], [80, 26, 19], [72, -52, 19], [34, -92, 19.5]],
    pads: [[0.075, 0], [0.225, 5], [0.455, 0], [0.7, -4], [0.7, 4]], caps: [0.13, 0.34, 0.55, 0.78],
    stars: [[0.16, 0.2, 0, 0], [0.29, 0.33, -5, 5], [0.5, 0.54, 0, 0], [0.84, 0.92, 4, -4]],
    ramps: [{ t: 0.245, h: 1.7 }, { t: 0.595, h: 2 }], gaps: [[0.2525, 0.268], [0.6025, 0.622]], open: [[0.1, 0.225], [0.4, 0.5], [0.72, 0.86]], low: true, bridge: [[0, 1]],
    haz: [{ k: 'rock', t: 0.375, a: 6, sp: 1 }, { k: 'rock', t: 0.93, a: 6, sp: 1.2 }], dol: [0.655, 7.6] },
];
const cr = (a, b, c, d, t) => { const u = t * t, v = u * t; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * u + (3 * b - a - 3 * c + d) * v); };
const cache = {};
// builds the sampled track: arrays of n places, 2 m apart
export function build(id, mirror = false) {
  const key = id + (mirror ? 'm' : ''); if (cache[key]) return cache[key];
  const D = TRACKS[id], sc = D.sc || 1, m = (mirror ? -1 : 1) * sc, q = D.p, k = q.length, raw = [];
  for (let i = 0; i < k; i++) { const a = q[(i + k - 1) % k], b = q[i], c = q[(i + 1) % k], d = q[(i + 2) % k]; for (let j = 0; j < 40; j++) { const t = j / 40; raw.push([cr(a[0], b[0], c[0], d[0], t) * m, cr(a[1], b[1], c[1], d[1], t) * sc, cr(a[2], b[2], c[2], d[2], t) * (D.ys || 1.4)]); } }
  const L0 = [0]; for (let i = 0; i < raw.length; i++) { const a = raw[i], b = raw[(i + 1) % raw.length]; L0.push(L0[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const len = L0[raw.length], n = Math.round(len / STEP), st = len / n;
  const T = { id, mirror, def: D, n, st, len: n * st, w: D.w, W: D.w + D.sh, x: [], y: [], z: [], tx: [], tz: [], h: [], k: [], bank: [], f: [], line: [] };
  let j = 0; for (let i = 0; i < n; i++) { const s = i * st; while (L0[j + 1] < s) j++; const f = (s - L0[j]) / (L0[j + 1] - L0[j] || 1), a = raw[j], b = raw[(j + 1) % raw.length]; T.x.push(a[0] + (b[0] - a[0]) * f); T.z.push(a[1] + (b[1] - a[1]) * f); T.y.push(a[2] + (b[2] - a[2]) * f); }
  for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n, dx = T.x[b] - T.x[a], dz = T.z[b] - T.z[a], l = Math.hypot(dx, dz); T.tx.push(dx / l); T.tz.push(dz / l); T.h.push(Math.atan2(dx, dz)); }
  for (let i = 0; i < n; i++) { let e = T.h[(i + 2) % n] - T.h[(i + n - 2) % n]; while (e > P) e -= 2 * P; while (e < -P) e += 2 * P; T.k.push(-e / (4 * st)); } // > 0: bends to the right
  const sm = (a, r) => a.map((_, i) => { let s = 0; for (let o = -r; o <= r; o++) s += a[(i + o + n) % n]; return s / (2 * r + 1); });
  const ks = sm(sm(T.k, 8), 8); T.ks = ks; T.bank = ks.map((v) => -Math.max(-0.13, Math.min(0.13, v * 3.2))); // height gained per metre to the right (outside is higher)
  // the line good drivers take: inside in bends, outside before them
  T.line = sm(sm(ks.map((v, i) => Math.max(-1, Math.min(1, v * 40)) * 0.72 - Math.max(-1, Math.min(1, ks[(i + 26) % n] * 40)) * 0.25), 10), 6).map((v) => v * T.w);
  const mm = mirror ? -1 : 1, at = (t) => ((Math.round(t * n) % n) + n) % n, inR = (r, i) => { const t = i / n; return r.some(([a, b]) => t >= a && t <= b); };
  T.at = at;
  for (let i = 0; i < n; i++) T.f.push({ ice: !!D.ice && inR(D.ice, i), bridge: !!D.bridge && inR(D.bridge, i), gap: !!D.gaps && inR(D.gaps, i), open: !!D.open && inR(D.open, i), tunnel: !!D.tunnel && inR(D.tunnel, i) });
  T.pads = D.pads.map(([t, d]) => ({ i: at(t), d: d * mm })); T.caps = D.caps.map((t) => at(t));
  T.stars = []; for (const [a, b, d0, d1] of D.stars) for (let q2 = 0; q2 < 8; q2++) { const f = q2 / 7; T.stars.push({ i: at(a + (b - a) * f), d: (d0 + (d1 - d0) * f) * mm }); }
  T.ramps = D.ramps.map((r) => ({ i: at(r.t), h: r.h })); T.tramp = (D.tramp || []).map(([t, d]) => ({ i: at(t), d: d * mm }));
  T.belts = (D.belts || []).map(([a, b, d0, d1, v]) => ({ i0: at(a), i1: at(b), d0: mm > 0 ? d0 : -d1, d1: mm > 0 ? d1 : -d0, v }));
  T.haz = D.haz.map((h) => ({ ...h, i: h.t !== undefined ? at(h.t) : at(h.t0), i0: h.t0 !== undefined ? at(h.t0) : 0, i1: h.t1 !== undefined ? at(h.t1) : 0, side: mm }));
  T.dol = { i: at(D.dol[0]), d: D.dol[1] * mm };
  cache[key] = T; return T;
}
// a place on the surface: index, metres past it, distance to the right -> x, y, z
export function place(T, i, a, d, o = {}) { const n = T.n; i = ((i % n) + n) % n; const j = (i + 1) % n, f = a / T.st; const tx = T.tx[i] + (T.tx[j] - T.tx[i]) * f, tz = T.tz[i] + (T.tz[j] - T.tz[i]) * f; o.x = T.x[i] + (T.x[j] - T.x[i]) * f - tz * d; o.z = T.z[i] + (T.z[j] - T.z[i]) * f + tx * d; o.y = height(T, i, a, d); o.h = Math.atan2(tx, tz); return o; }
export function height(T, i, a, d) { const j = (i + 1) % T.n, f = a / T.st, lim = Math.max(-T.w, Math.min(T.w, d)); return T.y[i] + (T.y[j] - T.y[i]) * f + (T.bank[i] + (T.bank[j] - T.bank[i]) * f) * lim; }
export const RAMP_LEN = 7;
