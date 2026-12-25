// Records, kept only in this browser: the best 10 times of every track (races and time trials apart), and the best run of each track as a ghost.
const KEY = 'bbrace.rank.v1', GKEY = 'bbrace.ghost.v1'; export const TOP = 10, NAME_MAX = 8;
let R = { v: 1, name: '', b: {} }, GH = {}; const num = (x) => (Number.isFinite(x) ? Math.max(0, Math.floor(x)) : 0);
export const clean = (s) => [...String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g, '').replace(/\s+/g, ' ').trimStart()].slice(0, NAME_MAX).join('');
export const boardOf = (track, mirror, mode) => track + (mirror ? 'm' : '') + (mode === 'time' ? 't' : 'r');
export function loadRank() {
  try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.v === 1) { R.name = clean(d.name); for (const k of Object.keys(d.b || {})) if (/^\dm?[tr]$/.test(k) && Array.isArray(d.b[k])) R.b[k] = d.b[k].filter((q) => q && num(q.t) > 0).slice(0, TOP).map((q) => ({ n: clean(q.n), t: num(q.t), l: num(q.l), f: String(q.f || 'gombi').slice(0, 8), p: num(q.p), v: ['easy', 'normal', 'fast'].includes(q.v) ? q.v : 'normal', at: num(q.at) })); } } catch (e) { /* none */ }
  try { const d = JSON.parse(localStorage.getItem(GKEY) || 'null'); if (d && typeof d === 'object') for (const k of Object.keys(d)) if (/^\dm?$/.test(k) && typeof d[k] === 'string') GH[k] = d[k]; } catch (e) { /* none */ }
}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(R)); } catch (e) { /* no storage */ } };
export const list = (k) => R.b[k] || [], lastName = () => R.name;
export function add(k, rec) { rec.n = clean(rec.n || R.name); rec.at = Date.now(); const a = [...list(k), rec].sort((x, y) => x.t - y.t || x.at - y.at).slice(0, TOP); R.b[k] = a; store(); return a.indexOf(rec); }
export function rename(rec, n) { rec.n = clean(n).trimEnd(); if (rec.n) R.name = rec.n; store(); }
export const ghost = (track, mirror) => { const s = GH[track + (mirror ? 'm' : '')]; return s ? decode(s) : null; };
export function saveGhost(track, mirror, s) { GH[track + (mirror ? 'm' : '')] = s; try { localStorage.setItem(GKEY, JSON.stringify(GH)); } catch (e) { /* no storage */ } }
// ---- a run as text: who, where, time, name and the path (every 0.4 s: metres gained and place across the road)
export const EVERY = 24, CHS = ['gombi', 'tai', 'luna', 'pani', 'goldie'];
const sum = (a, n) => { let s = 17; for (let i = 0; i < n; i++) s = (s * 31 + a[i]) & 0xffff; return s; };
export function encode(r) { // { track, mirror, c, t (ms), n, path: [[prog, d], ...] }
  const nm = new TextEncoder().encode(clean(r.n)), a = [1, r.track | (r.mirror ? 16 : 0), CHS.indexOf(r.c), r.t & 255, (r.t >> 8) & 255, (r.t >> 16) & 255, nm.length, ...nm]; let last = r.path.length ? r.path[0][0] : 0; const q0 = Math.round((last + 60) * 10); a.push(q0 & 255, (q0 >> 8) & 255, r.path.length & 255, (r.path.length >> 8) & 255); let acc = Math.round(last * 5);
  for (const [p, d] of r.path) { const v = Math.max(0, Math.min(255, Math.round(p * 5) - acc)); acc += v; a.push(v, (Math.max(-127, Math.min(127, Math.round(d * 7))) + 256) & 255); } const c = sum(a, a.length); a.push(c & 255, c >> 8); let s = ''; for (const v of a) s += String.fromCharCode(v); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decode(s) {
  try { if (typeof s !== 'string' || s.length > 6000 || !/^[\w-]+$/.test(s)) return null; const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')), a = [...b].map((c) => c.charCodeAt(0)), n = a.length - 2; if (n < 12 || a[0] !== 1 || sum(a, n) !== (a[n] | (a[n + 1] << 8))) return null; const track = a[1] & 15, mirror = !!(a[1] & 16), c = CHS[a[2]], t = a[3] | (a[4] << 8) | (a[5] << 16), L = a[6]; if (track > 5 || !c || t < 20000 || t > 1200000 || L > 40) return null;
    const nm = clean(new TextDecoder().decode(new Uint8Array(a.slice(7, 7 + L)))); let i = 7 + L, p0 = (a[i] | (a[i + 1] << 8)) / 10 - 60, len = a[i + 2] | (a[i + 3] << 8); i += 4; if (len * 2 !== n - i) return null; const path = []; let acc = Math.round(p0 * 5); for (let q = 0; q < len; q++) { acc += a[i + q * 2]; const d = a[i + q * 2 + 1]; path.push([acc / 5, (d > 127 ? d - 256 : d) / 7]); } return { track, mirror, c, t, n: nm, path, code: s }; } catch (e) { return null; }
}
export function ghostAt(gh, sec) { const u = sec * 60 / EVERY, i = Math.floor(u), f = u - i, A = gh.path[Math.min(i, gh.path.length - 1)], B = gh.path[Math.min(i + 1, gh.path.length - 1)]; return A && B ? [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, i < gh.path.length] : null; }
