// Synthesised sound (Web Audio): effects and chiptune music written as note data. Original melodies. No audio files.
let ac = null, master = null, mus = null, fxg = null, echo = null, nb = null, muted = false, timer = null;
let track = null, want = null, step = 0, next = 0, heat = 0;
const vol = { music: 3, sfx: 3 }, VOL = [0, 0.35, 0.65, 1, 1.4];
export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.24;
    const cp = ac.createDynamicsCompressor(); master.connect(cp); cp.connect(ac.destination);
    mus = ac.createGain(); fxg = ac.createGain(); mus.connect(master); fxg.connect(master);
    const d = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(); echo = ac.createGain(); d.delayTime.value = 0.24; fb.gain.value = 0.28; wet.gain.value = 0.32; echo.connect(mus); echo.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(mus);
    nb = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate); const b = nb.getChannelData(0); let s = 7; for (let i = 0; i < b.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; b[i] = s / 2147483648 - 1; }
    setVol('music', vol.music); setVol('sfx', vol.sfx);
    if (want) begin(want);
  } catch (e) { ac = null; }
}
export function suspend(on) { try { if (ac) { if (on) ac.suspend(); else ac.resume(); } } catch (e) { /* refused */ } }
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.24; }
export const isMuted = () => muted;
export const getVol = (k) => vol[k];
export function setVol(k, v) { vol[k] = Math.max(0, Math.min(4, v | 0)); if (ac) (k === 'music' ? mus : fxg).gain.value = VOL[vol[k]] * (k === 'music' ? 0.5 : 1); }
function tone(f0, f1, dur, type, v, delay = 0, dest = null, at = null) {
  const t = at !== null ? at : ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(dest || fxg); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, v, fc, delay = 0, dest = null, at = null) {
  const t = at !== null ? at : ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = nb; f.type = 'lowpass'; f.frequency.value = fc; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f); f.connect(g); g.connect(dest || fxg); s.start(t); s.stop(t + dur + 0.02);
}
const lastAt = {}, GAP = { hit: 0.05, off: 0.045, star: 0.05, shoot: 0.07, bounce: 0.06, water: 0.2, wind: 0.2, boom: 0.06, pound: 0.08, spin: 0.1, dash: 0.08 };
let chain = 0, chainAt = 0;
export function sfx(n) {
  if (!ac || muted || ac.state !== 'running') return; const now = ac.currentTime; if (now - (lastAt[n] || -9) < (GAP[n] || 0.02)) return; lastAt[n] = now;
  const arp = (a, d, ty, v) => a.forEach((f, i) => tone(f, f, d * 1.3, ty, v, i * d));
  switch (n) {
    case 'hit': tone(420, 200, 0.05, 'square', 0.07); break;
    case 'off': tone(300, 90, 0.1, 'square', 0.16); noise(0.07, 0.14, 1600); break;
    case 'star': chain = now - chainAt < 0.5 ? Math.min(14, chain + 1) : 0; chainAt = now; { const f = 880 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33][chain] / 12); tone(f, f, 0.07, 'square', 0.1); } break;
    case 'pound': tone(140, 40, 0.22, 'triangle', 0.6); noise(0.16, 0.3, 420); break;
    case 'spin': tone(900, 480, 0.14, 'triangle', 0.2); noise(0.12, 0.1, 3200); break;
    case 'dash': noise(0.13, 0.22, 2600); tone(260, 110, 0.12, 'sawtooth', 0.13); break;
    case 'build': tone(500, 700, 0.06, 'square', 0.15); tone(700, 900, 0.07, 'square', 0.15, 0.07); break;
    case 'throw': tone(420, 760, 0.09, 'triangle', 0.25); break;
    case 'bounce': tone(620, 420, 0.06, 'triangle', 0.18); break;
    case 'shoot': tone(980, 520, 0.05, 'square', 0.06); break;
    case 'boom': noise(0.26, 0.45, 800); tone(170, 50, 0.22, 'square', 0.2); break;
    case 'baton': arp([523, 784, 1047], 0.05, 'square', 0.22); noise(0.2, 0.2, 3000); break;
    case 'swap': tone(660, 880, 0.06, 'square', 0.16); break;
    case 'ready': tone(1320, 1320, 0.06, 'triangle', 0.18); break;
    case 'hurt': tone(400, 110, 0.28, 'sawtooth', 0.35); break;
    case 'shield': tone(900, 300, 0.2, 'triangle', 0.35); break;
    case 'snack': tone(520, 780, 0.1, 'triangle', 0.4); tone(780, 1040, 0.12, 'triangle', 0.4, 0.1); break;
    case 'level': arp([523, 659, 784, 1047], 0.07, 'square', 0.22); break;
    case 'pick': tone(784, 784, 0.06, 'square', 0.2); tone(1175, 1175, 0.12, 'square', 0.2, 0.06); break;
    case 'found': case 'gift': arp([784, 988, 1175, 1568], 0.07, 'triangle', 0.35); break;
    case 'join': arp([523, 659, 784, 1047, 1319], 0.08, 'square', 0.24); break;
    case 'help': arp([880, 660, 880, 660], 0.09, 'triangle', 0.3); break;
    case 'warn': arp([440, 440, 440], 0.12, 'square', 0.18); break;
    case 'bossin': arp([196, 185, 175, 165], 0.18, 'sawtooth', 0.25); break;
    case 'bossdown': noise(0.7, 0.6, 1200); arp([392, 523, 659, 784, 1047, 1319], 0.1, 'square', 0.25); break;
    case 'lose': arp([523, 494, 440, 349], 0.17, 'triangle', 0.35); break;
    case 'laser': tone(1400, 600, 0.18, 'sawtooth', 0.15); break;
    case 'ice': noise(0.14, 0.3, 5200); tone(1800, 900, 0.09, 'triangle', 0.2); break;
    case 'water': noise(0.3, 0.14, 1900); tone(700, 1100, 0.08, 'triangle', 0.1); tone(900, 1300, 0.08, 'triangle', 0.1, 0.09); break;
    case 'wind': noise(0.3, 0.22, 900); tone(180, 260, 0.25, 'sawtooth', 0.08); break;
    case 'chirp': tone(1500, 1900, 0.06, 'triangle', 0.22); tone(1500, 2000, 0.07, 'triangle', 0.22, 0.12); break;
    case 'calm': arp([784, 659, 523, 392], 0.13, 'triangle', 0.4); break;
    case 'warp': tone(300, 1500, 0.18, 'triangle', 0.35); tone(1500, 500, 0.2, 'sine', 0.3, 0.12); break;
    case 'spring': tone(260, 780, 0.18, 'triangle', 0.4); break;
    case 'tick': tone(1100, 1100, 0.03, 'square', 0.12); break;
    case 'menu': tone(880, 880, 0.04, 'square', 0.15); break;
    case 'start': tone(440, 880, 0.15, 'square', 0.22); break;
    default: break;
  }
}
// ---------- music ----------
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function freq(s) { if (!s || s === '-') return 0; const m = /^([A-G])(#|b)?(\d)$/.exec(s); if (!m) throw new Error('note ' + s); return 440 * Math.pow(2, (12 * (+m[3] + 1) + N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) - 69) / 12); }
const CH = (c) => { const m = /^([A-G](?:#|b)?)(m?)$/.exec(c), r = freq(m[1] + '3'); return [r, r * Math.pow(2, (m[2] ? 3 : 4) / 12), r * Math.pow(2, 7 / 12), r * 2]; };
// sections: 4 bars, 8 steps per bar; order = the sections in playing order
export const TRACKS = {
  title: { bpm: 116, lead: 'triangle', lv: 0.5, order: 'ABAC', drums: 'k-h-s-h-', sec: {
    A: ['F C Dm Bb', 'C5 - A4 C5 F5 - E5 D5  E5 - C5 - G4 - - -  F5 - D5 F5 A5 - G5 F5  D5 - F5 - C5 - - -'],
    B: ['Bb C F Dm', 'D5 F5 - D5 Bb4 - D5 -  E5 G5 - E5 C5 - E5 -  A5 - G5 F5 C5 - F5 -  D5 - E5 F5 A4 - - -'],
    C: ['Bb C F F', 'F5 - D5 Bb4 D5 - F5 -  G5 - E5 C5 E5 - G5 -  A5 - C6 - A5 G5 F5 -  F5 - - - - - - -'] } },
  yard: { bpm: 140, lead: 'square', lv: 0.2, order: 'ABACDC', drums: 'k-hhs-hk', sec: {
    A: ['C G Am F', 'E5 - G5 E5 C5 - D5 E5  D5 - B4 G4 B4 - D5 -  C5 - E5 C5 A4 - B4 C5  A4 C5 F5 - E5 - D5 -'],
    B: ['C G F G', 'E5 - G5 E5 C5 - G5 A5  G5 - D5 B4 D5 - G5 -  A5 - F5 A5 C6 - A5 -  B5 A5 G5 - D5 - G5 -'],
    C: ['F G Em Am', 'A5 - C6 A5 F5 - A5 -  G5 - B5 G5 D5 - G5 -  E5 G5 B5 - G5 - E5 -  C5 E5 A5 - E5 - C5 -'],
    D: ['F G C C', 'F5 A5 C6 - A5 F5 A5 -  G5 B5 D6 - B5 G5 B5 -  C6 - G5 E5 G5 - C6 -  E6 - D6 C6 - - G5 -'] } },
  snow: { bpm: 128, lead: 'triangle', lv: 0.5, order: 'ABACDC', drums: 'k-h-s-hh', sec: {
    A: ['Em C G D', 'B4 E5 - G5 F#5 - E5 -  G5 - E5 C5 E5 - G5 -  B5 - A5 G5 D5 - G5 -  F#5 - E5 D5 A4 - D5 -'],
    B: ['Em C D B', 'B4 E5 - G5 B5 - A5 G5  E5 - G5 C6 B5 - G5 -  A5 - F#5 D5 F#5 - A5 -  B5 - F#5 D#5 F#5 - B5 -'],
    C: ['C D Bm Em', 'C6 - B5 G5 E5 - G5 -  D6 - C6 A5 F#5 - A5 -  B5 - F#5 B5 D6 - B5 -  G5 - B5 G5 E5 - - -'],
    D: ['Am Bm C D', 'A5 - E5 A5 C6 - B5 A5  B5 - F#5 B5 D6 - C6 B5  C6 E6 - C6 G5 - C6 -  D6 - A5 - F#5 A5 D6 -'] } },
  factory: { bpm: 148, lead: 'square', lv: 0.18, order: 'ABACDC', drums: 'k-hks-hk', sec: {
    A: ['Am Am F G', 'A4 - A4 C5 E5 - D5 C5  A4 - A4 E5 G5 - E5 -  F5 - C5 F5 A5 - G5 F5  G5 - D5 B4 D5 - G5 -'],
    B: ['Am C F E', 'A4 - A4 C5 E5 - A5 G5  E5 - G5 E5 C5 - E5 G5  A5 - F5 C5 F5 - A5 -  G#5 - E5 B4 E5 - G#5 -'],
    C: ['F G Am Em', 'C6 - A5 F5 A5 - C6 -  B5 - G5 D5 G5 - B5 -  A5 C6 E6 - C6 - A5 -  G5 B5 - G5 E5 - - -'],
    D: ['Dm Em F G', 'D5 F5 A5 - F5 - D5 -  E5 G5 B5 - G5 - E5 -  F5 A5 C6 - A5 - F5 -  G5 B5 D6 - D6 C6 B5 -'] } },
  glass: { bpm: 126, lead: 'triangle', lv: 0.5, order: 'ABACBC', drums: 'k-h-s-hk', sec: {
    A: ['D A Bm G', 'F#5 - A5 F#5 D5 - E5 F#5  E5 - C#5 A4 C#5 - E5 -  D5 - F#5 B5 A5 - F#5 -  G5 - B5 A5 G5 - D5 -'],
    B: ['G A F#m Bm', 'B5 - G5 D5 G5 - B5 -  C#6 - A5 E5 A5 - C#6 -  A5 C#6 F#5 - A5 - F#5 -  B5 - F#5 D5 B4 - - -'],
    C: ['Em A D D', 'G5 - E5 B4 E5 G5 B5 -  A5 - E5 C#5 E5 A5 C#6 -  D6 - A5 F#5 A5 - D6 -  A5 - F#5 - D5 - - -'] } },
  night: { bpm: 114, lead: 'triangle', lv: 0.5, order: 'ABACBC', drums: 'k--hs--h', sec: {
    A: ['Cm Ab Bb Gm', 'C5 - - Eb5 G5 - F5 Eb5  C5 - Eb5 - Ab5 - G5 -  F5 - D5 - Bb4 - D5 F5  G5 - - - D5 - - -'],
    B: ['Fm Cm Ab G', 'Ab5 - F5 C5 F5 - Ab5 -  G5 - Eb5 C5 Eb5 - G5 -  C6 - Ab5 Eb5 Ab5 - C6 -  B5 - G5 D5 B4 - D5 -'],
    C: ['Cm Fm G Cm', 'Eb5 G5 C6 - G5 - Eb5 -  F5 Ab5 C6 - Ab5 - F5 -  D5 G5 B5 - G5 - D5 -  C5 - Eb5 - C5 - - -'] } },
  star: { bpm: 152, lead: 'square', lv: 0.18, order: 'ABACBC', drums: 'k-hhs-hk', sec: {
    A: ['E B C#m A', 'G#5 - E5 B4 E5 - G#5 B5  F#5 - D#5 B4 D#5 - F#5 -  E5 - G#5 C#6 B5 - G#5 -  A5 - C#6 B5 A5 - E5 -'],
    B: ['A B G#m C#m', 'C#6 - A5 E5 A5 - C#6 -  D#6 - B5 F#5 B5 - D#6 -  B5 - G#5 D#5 G#5 - B5 -  C#6 B5 G#5 - E5 - - -'],
    C: ['F#m A B B', 'A5 - F#5 C#5 F#5 A5 C#6 -  E6 - C#6 A5 C#6 - E6 -  D#6 - B5 F#5 B5 - D#6 -  F#6 - D#6 - B5 - - -'] } },
  beach: { bpm: 134, lead: 'triangle', lv: 0.5, order: 'ABACBC', drums: 'k-hhs-hh', sec: {
    A: ['G Em C D', 'D5 - G5 - B5 A5 G5 -  E5 - G5 - B5 - G5 -  C5 - E5 G5 C6 - B5 G5  A5 - F#5 - D5 - - -'],
    B: ['C D Bm Em', 'E5 G5 C6 - G5 - E5 -  F#5 A5 D6 - A5 - F#5 -  D6 - B5 F#5 B5 - D6 -  E6 - B5 - G5 - - -'],
    C: ['C G Am D', 'C6 - C6 B5 G5 - E5 -  B5 - B5 A5 G5 - D5 -  A5 - C6 A5 E5 - A5 -  F#5 - A5 - D6 - - -'] } },
  park: { bpm: 150, lead: 'square', lv: 0.18, order: 'ABACDC', drums: 'k-h-k-hs', sec: {
    A: ['F F Bb C', 'C5 F5 A5 F5 C6 - A5 -  F5 A5 C6 A5 F6 - C6 -  D6 - Bb5 F5 Bb5 - D6 -  C6 Bb5 G5 E5 C5 - - -'],
    B: ['Dm Am Bb C', 'D6 - A5 F5 A5 - D6 -  C6 - A5 E5 A5 - C6 -  Bb5 D6 F6 - D6 - Bb5 -  C6 - G5 - E5 - G5 -'],
    C: ['Bb C Am Dm', 'F6 - D6 Bb5 D6 - F6 -  E6 - C6 G5 C6 - E6 -  C6 E6 - C6 A5 - E5 -  F5 A5 D6 - A5 - - -'],
    D: ['Gm C F F', 'G5 Bb5 D6 - Bb5 G5 - -  E5 G5 C6 - G5 E5 - -  F5 A5 C6 F6 - C6 A5 -  F6 - C6 - F5 - - -'] } },
  space: { bpm: 156, lead: 'square', lv: 0.17, order: 'ABACDC', drums: 'k-hks-hk', sec: {
    A: ['Bm G A F#m', 'B4 D5 F#5 B5 - F#5 D5 -  B4 D5 G5 B5 - G5 D5 -  C#5 E5 A5 C#6 - A5 E5 -  A5 - F#5 C#5 F#5 - - -'],
    B: ['Em F#m G A', 'E5 G5 B5 E6 - B5 G5 -  F#5 A5 C#6 F#6 - C#6 A5 -  G5 B5 D6 G6 - D6 B5 -  A5 C#6 E6 - C#6 - E6 -'],
    C: ['G A Bm Bm', 'D6 - D6 B5 G5 - B5 D6  E6 - E6 C#6 A5 - C#6 E6  F#6 - D6 B5 D6 - F#6 -  F#6 E6 D6 C#6 B5 - - -'],
    D: ['G D Em F#', 'B5 - G5 D5 G5 B5 D6 -  A5 - F#5 D5 F#5 A5 D6 -  G5 - B5 E6 B5 - G5 -  F#5 A#5 C#6 - F#6 - - -'] } },
  boss: { bpm: 164, lead: 'sawtooth', lv: 0.15, order: 'AABACB', drums: 'k-kks-kk', sec: {
    A: ['Dm Dm Bb A', 'D5 - D5 F5 - D5 A5 -  G#5 A5 - F5 D5 - F5 -  D5 F5 Bb5 - A5 G5 F5 -  E5 - C#5 E5 A5 - G5 -'],
    B: ['Gm A Dm Bb', 'Bb5 - A5 G5 D5 - G5 -  A5 - G5 E5 C#5 - E5 -  F5 A5 D6 - C6 - A5 -  Bb5 - F5 D5 F5 - Bb5 -'],
    C: ['F C Gm A', 'C6 - A5 F5 A5 - C6 -  G5 - E5 C5 E5 - G5 -  Bb5 - G5 D5 G5 - Bb5 -  A5 C#6 E6 - C#6 - A5 -'] } },
};
for (const k in TRACKS) { const t = TRACKS[k]; t.steps = []; for (const s of t.order) { const [c, m] = t.sec[s], notes = m.trim().split(/\s+/), ch = c.split(' ').map(CH); if (notes.length !== 32 || ch.length !== 4) throw new Error('music ' + k + s + notes.length); notes.forEach((q, i) => t.steps.push([freq(q), ch[i >> 3], i])); } }
function run() {
  if (!ac || !track || ac.state !== 'running') return; const t = TRACKS[track], d = 60 / t.bpm / 2; if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.2) {
    const [lead, ch, i] = t.steps[step % t.steps.length], q = i % 8;
    if (lead) tone(lead, lead, d * 1.5, t.lead, t.lv, 0, echo, next);
    const bass = ch[[0, 0, 3, 0, 2, 0, 3, 2][q]] / 2; if (q % 2 === 0 || heat > 0 || q === 7) tone(bass, bass, d * 1.4, 'triangle', 0.5, 0, mus, next);
    if (heat > 0 || q % 2) { const a = ch[[0, 2, 1, 3, 2, 1, 3, 2][q]] * 2; tone(a, a, d * 0.7, 'square', heat > 0 ? 0.06 : 0.035, 0, mus, next); }
    const dr = t.drums[q]; if (dr === 'k') tone(150, 45, 0.11, 'sine', 0.7, 0, mus, next); else if (dr === 's') noise(0.1, 0.32, 3500, 0, mus, next); else if (dr === 'h') noise(0.03, 0.1, 8000, 0, mus, next);
    if (heat > 0 && q % 2) noise(0.02, 0.07, 9000, 0, mus, next + d / 2);
    if (i >= 28 && step % 64 >= 60) noise(0.06, 0.25, 2500, 0, mus, next);
    next += d; step++;
  }
}
function begin(n) { track = n; step = 0; if (!ac) return; next = ac.currentTime + 0.08; if (!timer) timer = setInterval(run, 40); }
export function playMusic(n) { want = n; if (track === n) return; if (!n) { track = null; return; } begin(n); }
export function setHeat(h) { heat = h; }
