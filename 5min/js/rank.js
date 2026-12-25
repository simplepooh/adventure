// Records of finished games, kept only in this browser: the best 10 of every map and of Endless.
const KEY = 'bb5min.rank.v1', TOP = 10, NAME_MAX = 8;
export { TOP, NAME_MAX };
let R = { v: 1, name: '', boards: {} };
const num = (x) => (Number.isFinite(x) ? Math.max(0, Math.floor(x)) : 0);
export const clean = (s) => [...String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g, '').replace(/\s+/g, ' ').trimStart()].slice(0, NAME_MAX).join('');
export function loadRank() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!d || d.v !== 1) return;
    R.name = clean(d.name); const B = d.boards && typeof d.boards === 'object' ? d.boards : {};
    for (const k of Object.keys(B)) if (/^(\d|e)$/.test(k) && Array.isArray(B[k])) R.boards[k] = B[k].filter((q) => q && typeof q === 'object').slice(0, TOP).map((q) => ({ n: clean(q.n), s: num(q.s), t: num(q.t), o: num(q.o), l: num(q.l), w: q.w ? 1 : 0, e: q.e ? 1 : 0, d: q.d ? 1 : 0, f: String(q.f || 'gombi'), at: num(q.at), m: num(q.m) }));
  } catch (e) { /* no storage */ }
}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(R)); return true; } catch (e) { return false; } };
export function score(g) {
  const win = g.state === 'win', sec = Math.floor(g.sec);
  let s = g.off * 10 + (g.endless ? sec : Math.min(sec, 300)) * 10 + g.lv * 50 + (g.team.length - 1) * 100 + (g.dolFound ? 500 : 0);
  if (win) s += 5000 + Math.max(0, 420 - sec) * 25 + (g.hits <= 3 ? 1000 : 0);
  return Math.round(s * (g.easy ? 1 : 1.5));
}
export const boardOf = (g) => (g.endless ? 'e' : String(g.map));
export const list = (k) => R.boards[k] || [];
export const lastName = () => R.name;
const better = (k) => (a, b) => (k === 'e' ? b.t - a.t || b.s - a.s : b.s - a.s || a.t - b.t);
// saves the record at once under the last name; the name can be changed afterwards. Returns { k, place (0 = first, -1 = not in the list), rec }
export function add(g, name) {
  const k = boardOf(g), rec = { n: clean(R.name || name), s: score(g), t: Math.floor(g.sec), o: g.off, l: g.lv, w: g.state === 'win' ? 1 : 0, e: g.easy ? 1 : 0, d: g.dolFound ? 1 : 0, f: g.team[0], at: Date.now(), m: g.map };
  const a = [...list(k), rec].sort(better(k)).slice(0, TOP); R.boards[k] = a; const ok = store();
  return { k, place: a.indexOf(rec), rec, ok };
}
export function rename(rec, name) { rec.n = clean(name).trimEnd(); if (rec.n) R.name = rec.n; store(); }
