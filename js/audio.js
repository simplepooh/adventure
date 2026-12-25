// Synthesised retro sound (Web Audio): effects and chiptune music. No audio files.
// All melodies are original and written as note data.
let ac = null, master = null, musicGain = null, sfxGain = null, muted = false, noiseBuf = null;
let track = null, wantTrack = null, stepIdx = 0, nextTime = 0, timer = null;

export function initAudio() {
  if (ac) { resumeAudio(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = muted ? 0 : 0.22;
    master.connect(ac.destination);
    musicGain = ac.createGain();
    musicGain.connect(master);
    sfxGain = ac.createGain();
    sfxGain.connect(master);
    setVolume('music', vol.music); setVolume('sfx', vol.sfx);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let s = 7;
    for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; }
    if (wantTrack) startTrack(wantTrack);
  } catch (e) { ac = null; }
}
export function resumeAudio() {
  try { if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); } catch (e) { /* refused */ }
}
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.22; }
export function isMuted() { return muted; }
// volume steps 0 (off) to 4; 3 is the original loudness
export const VOL_MAX = 4;
const VOL = [0, 0.35, 0.65, 1, 1.45];
const vol = { music: 3, sfx: 3 };
export function getVolume(kind) { return vol[kind]; }
export function setVolume(kind, step) {
  vol[kind] = Math.max(0, Math.min(VOL_MAX, step | 0));
  if (kind === 'music' && musicGain) musicGain.gain.value = 0.5 * VOL[vol.music];
  if (kind === 'sfx' && sfxGain) sfxGain.gain.value = VOL[vol.sfx];
}

function tone(f0, f1, dur, type = 'square', vol = 0.5, delay = 0, dest = null, at = null) {
  if (!ac) return;
  const t = at !== null ? at : ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(dest || sfxGain || master);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.5, fc = 1200, delay = 0, dest = null, at = null) {
  if (!ac) return;
  const t = at !== null ? at : ac.currentTime + delay;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf;
  f.type = 'lowpass'; f.frequency.value = fc;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || sfxGain || master);
  s.start(t); s.stop(t + dur + 0.02);
}

export function sfx(name) {
  if (!ac || muted) return;
  switch (name) {
    case 'jump': tone(330, 660, 0.13, 'square', 0.35); break;
    case 'jump2': tone(520, 1040, 0.12, 'square', 0.3); break;
    case 'land': noise(0.05, 0.25, 500); break;
    case 'dash': noise(0.16, 0.5, 2600); tone(240, 90, 0.16, 'sawtooth', 0.25); break;
    case 'pound': tone(140, 40, 0.25, 'triangle', 0.9); noise(0.22, 0.6, 420); break;
    case 'spin': tone(900, 500, 0.1, 'triangle', 0.4); noise(0.08, 0.2, 3000); break;
    case 'break': noise(0.22, 0.7, 900); tone(180, 60, 0.15, 'square', 0.3); break;
    case 'swap': tone(660, 660, 0.05, 'square', 0.3); tone(990, 990, 0.07, 'square', 0.3, 0.05); break;
    case 'star': tone(1320, 1320, 0.05, 'square', 0.25); tone(1760, 1760, 0.09, 'square', 0.25, 0.05); break;
    case 'snack': tone(520, 780, 0.1, 'triangle', 0.5); tone(780, 1040, 0.12, 'triangle', 0.5, 0.1); break;
    case 'stomp': tone(300, 120, 0.1, 'square', 0.4); noise(0.08, 0.3, 1500); break;
    case 'hurt': tone(400, 110, 0.28, 'sawtooth', 0.4); break;
    case 'tick': tone(1200, 1200, 0.03, 'square', 0.2); break;
    case 'push': noise(0.07, 0.25, 300); break;
    case 'door': tone(110, 220, 0.25, 'sawtooth', 0.3); noise(0.2, 0.2, 800); break;
    case 'bosshit': tone(520, 130, 0.3, 'square', 0.5); noise(0.25, 0.6, 1800); break;
    case 'cp': [523, 659, 784].forEach((f, i) => tone(f, f, 0.09, 'square', 0.3, i * 0.08)); break;
    case 'found': [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.09, 'triangle', 0.5, i * 0.07)); break;
    case 'clear': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.13, 'square', 0.3, i * 0.12)); break;
    case 'start': tone(440, 880, 0.15, 'square', 0.3); break;
    case 'menu': tone(880, 880, 0.04, 'square', 0.2); break;
    case 'spring': tone(260, 780, 0.16, 'triangle', 0.5); break;
    case 'springBig': tone(200, 1040, 0.24, 'triangle', 0.6); tone(400, 1560, 0.2, 'square', 0.2, 0.04); break;
    case 'ice': noise(0.12, 0.35, 5200); tone(1800, 900, 0.08, 'triangle', 0.25); break;
    case 'laser': tone(1400, 700, 0.14, 'sawtooth', 0.18); break;
    case 'throw': tone(500, 260, 0.12, 'triangle', 0.35); break;
    default: break;
  }
}

// ---------- music ----------
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function freq(n) {
  if (!n || n === '-') return 0;
  const m = /^([A-G])(#?)(\d)$/.exec(n);
  if (!m) return 0;
  const midi = 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] ? 1 : 0);
  return 440 * Math.pow(2, (midi - 69) / 12);
}
const seq = (s) => s.trim().split(/\s+/);

// 8 steps per bar. lead and bass have the same length.
const TRACKS = {
  stage: {
    bpm: 132, lead_: (`
      E5 G5 C6 G5 E5 G5 A5 G5   F5 A5 C6 A5 G5 - E5 -
      D5 F5 A5 F5 D5 F5 G5 F5   E5 G5 B5 G5 C6 - - -
      A5 - A5 G5 F5 - E5 D5     E5 - G5 - C5 - - -
      F5 - F5 E5 D5 - C5 B4     C5 E5 G5 C6 - - - -`),
    bass_: (`
      C3 - G3 - C3 - G3 -   F3 - C4 - C3 - G3 -
      D3 - A3 - G2 - D3 -   C3 - G3 - C3 - - -
      F3 - C4 - F3 - C4 -   C3 - G3 - C3 - G3 -
      D3 - A3 - G2 - B2 -   C3 - G3 - C3 - - -`),
    drums: 'k-h-s-h-', leadType: 'square', leadVol: 0.2,
  },
  title: {
    bpm: 104, lead_: (`
      C5 - E5 - G5 - E5 -   A5 - G5 - E5 - - -
      F5 - A5 - C6 - A5 -   G5 - - - - - - -
      C5 - E5 - G5 - E5 -   A5 - G5 - C6 - - -
      B5 - G5 - D5 - G5 -   C6 - - - - - - -`),
    bass_: (`
      C3 - - - G3 - - -   A2 - - - E3 - - -
      F3 - - - C3 - - -   G2 - - - D3 - - -
      C3 - - - G3 - - -   A2 - - - E3 - - -
      G2 - - - D3 - - -   C3 - - - G3 - - -`),
    drums: 'k---h---', leadType: 'triangle', leadVol: 0.34,
  },
  cave: {
    bpm: 112, lead_: (`
      A4 C5 E5 C5 A4 C5 D5 C5   G4 B4 D5 B4 G4 - - -
      F4 A4 C5 A4 F4 A4 B4 A4   E4 G#4 B4 E5 - - - -
      A4 - E5 - D5 - C5 -       B4 - D5 - G4 - - -
      F4 - A4 - C5 - B4 A4      G#4 - B4 - A4 - - -`),
    bass_: (`
      A2 - E3 - A2 - E3 -   G2 - D3 - G2 - D3 -
      F2 - C3 - F2 - C3 -   E2 - B2 - E2 - - -
      A2 - E3 - A2 - E3 -   G2 - D3 - G2 - D3 -
      F2 - C3 - F2 - C3 -   E2 - B2 - A2 - - -`),
    drums: 'k--hs--h', leadType: 'square', leadVol: 0.17,
  },
  // World 2: bright and bouncy, like sleigh bells
  snow: {
    bpm: 126, lead_: (`
      G5 - B5 D6 B5 - G5 -     A5 - C6 E6 C6 - A5 -
      B5 - D6 G6 D6 - B5 -     A5 B5 A5 G5 F#5 - D5 -
      G5 - B5 D6 B5 - G5 -     C6 - E6 G6 E6 - C6 -
      B5 A5 G5 A5 B5 - D6 -    G5 - - - D5 - G5 -`),
    bass_: (`
      G2 - D3 - G2 - D3 -   A2 - E3 - A2 - E3 -
      G2 - D3 - B2 - D3 -   D3 - A2 - D3 - - -
      G2 - D3 - G2 - D3 -   C3 - G3 - C3 - G3 -
      D3 - A2 - D3 - F#3 -  G2 - D3 - G2 - - -`),
    drums: 'k-hhs-hh', leadType: 'triangle', leadVol: 0.36,
  },
  // World 3: a busy machine room
  factory: {
    bpm: 140, lead_: (`
      D5 - F5 A5 D6 - A5 F5     C5 - E5 G5 C6 - G5 E5
      A#4 - D5 F5 A#5 - F5 D5   A4 C#5 E5 A5 G5 E5 C#5 A4
      D5 D5 - F5 - A5 G5 F5     E5 E5 - G5 - C6 A#5 A5
      F5 - A5 - D6 - C6 A#5     A5 - E5 - C#5 - A4 -`),
    bass_: (`
      D2 D3 D2 D3 D2 D3 D2 D3     C2 C3 C2 C3 C2 C3 C2 C3
      A#1 A#2 A#1 A#2 A#1 A#2 A#1 A#2   A1 A2 A1 A2 A1 A2 C#3 A2
      D2 D3 D2 D3 D2 D3 D2 D3     C2 C3 C2 C3 C2 C3 C2 C3
      A#1 A#2 A#1 A#2 G2 G3 G2 G3  A1 A2 A1 A2 A1 A2 A1 -`),
    drums: 'k-hsk-hs', leadType: 'square', leadVol: 0.16,
  },
  // the last boss
  final: {
    bpm: 172, lead_: (`
      A5 - A5 C6 E6 - D6 C6     G5 - G5 B5 D6 - C6 B5
      F5 - F5 A5 C6 - B5 A5     E5 G#5 B5 E6 D6 B5 G#5 E5
      A5 C6 E6 A6 G6 E6 C6 A5   G5 B5 D6 G6 F6 D6 B5 G5
      F5 A5 C6 F6 E6 C6 A5 F5   E5 - G#5 - B5 - E6 -`),
    bass_: (`
      A2 A2 A3 A2 A2 A2 A3 A2   G2 G2 G3 G2 G2 G2 G3 G2
      F2 F2 F3 F2 F2 F2 F3 F2   E2 E2 E3 E2 E2 E2 E3 E2
      A2 A2 A3 A2 A2 A2 A3 A2   G2 G2 G3 G2 G2 G2 G3 G2
      F2 F2 F3 F2 F2 F2 F3 F2   E2 E2 E3 E2 E3 E3 E3 E3`),
    drums: 'k-skk-s-', leadType: 'square', leadVol: 0.17,
  },
  boss: {
    bpm: 164, lead_: (`
      E5 E5 G5 E5 B5 A5 G5 E5       D5 D5 F#5 D5 A5 G5 F#5 D5
      C5 C5 E5 C5 G5 F#5 E5 C5      B4 D#5 F#5 B5 A5 F#5 D#5 B4
      E5 - B5 - A5 G5 F#5 G5        D5 - A5 - G5 F#5 E5 F#5
      C5 E5 G5 C6 B5 G5 E5 C5       B4 D#5 F#5 A5 B5 - B5 -`),
    bass_: (`
      E2 E2 E3 E2 E2 E2 E3 E2   D2 D2 D3 D2 D2 D2 D3 D2
      C2 C2 C3 C2 C2 C2 C3 C2   B1 B1 B2 B1 B1 B1 B2 B1
      E2 E2 E3 E2 E2 E2 E3 E2   D2 D2 D3 D2 D2 D2 D3 D2
      C2 C2 C3 C2 C2 C2 C3 C2   B1 B1 B2 B1 B2 B2 B2 B2`),
    drums: 'k-s-kks-', leadType: 'square', leadVol: 0.18,
  },
};

// Second and third parts: melody (8 bars) and chords; the bass follows the chords in the pattern of the track
// (R root, r root one octave up, 5 fifth, - rest). Playing order A B, or A B A C when there is a third part.
const MORE = {
  stage: { pat: 'R-5-R-5-', B: ['F G Em Am F G C C', `
      A5 - C6 A5 F5 - G5 A5    B5 - G5 D5 G5 - B5 -    G5 - E5 B4 E5 - G5 -    C6 - A5 E5 A5 - - -
      A5 C6 - A5 F5 A5 - F5    G5 B5 - G5 D5 G5 - D5   E5 G5 C6 - E6 - D6 C6   G5 - - - E5 - G5 -`],
    C: ['Am Em F C Dm G C G', `
      A5 - A5 B5 C6 - B5 A5    G5 - E5 - B4 - E5 -     F5 - A5 C6 A5 - F5 -    E5 - G5 C6 G5 - - -
      D5 - F5 A5 D6 - C6 A5    B5 - G5 B5 D6 - - -     C6 - G5 E5 C5 - E5 G5   B5 - D6 B5 G5 - - -`] },
  title: { pat: 'R---5---', B: ['F C Dm G F C G C', `
      A5 - F5 - C5 - F5 -      G5 - E5 - C5 - - -      F5 - D5 - A4 - D5 -     G5 - - - B4 - D5 -
      A5 - C6 - A5 - F5 -      G5 - C6 - E5 - - -      D5 - G5 - B5 - D6 -     C6 - - - - - - -`] },
  cave: { pat: 'R-5-R-5-', B: ['Dm Am E Am F C Dm E', `
      D5 - F5 A5 F5 - D5 -     C5 - E5 A5 E5 - C5 -    B4 - E5 G#5 E5 - B4 -   A4 C5 E5 - A5 - - -
      F5 - C5 F5 A5 - F5 -     E5 - G5 - C5 - E5 -     F5 D5 A4 - D5 - F5 -    E5 - - - G#4 - B4 -`] },
  snow: { pat: 'R-5-R-5-', B: ['Em C G D Em C D G', `
      B5 - G5 E5 G5 - B5 -     C6 - G5 E5 G5 - C6 -    D6 - B5 G5 B5 - D6 -    A5 - F#5 D5 F#5 - - -
      E6 - D6 B5 G5 - B5 -     C6 - E6 - C6 - G5 -     A5 B5 C6 A5 F#5 - A5 -  G5 - B5 - G5 - - -`],
    C: ['C D Bm Em C D G G', `
      E6 - C6 G5 C6 - E6 -     F#6 - D6 A5 D6 - F#6 -  D6 - B5 F#5 B5 - D6 -   B5 - G5 E5 - - - -
      C6 E6 - C6 G5 - C6 -     D6 F#6 - D6 A5 - D6 -   G6 - D6 B5 G5 - B5 D6   G5 - - - D5 - - -`] },
  factory: { pat: 'RrRrRrRr', B: ['Gm Dm A Dm Gm F A A', `
      A#5 - D6 A#5 G5 - A#5 -  A5 - F5 D5 F5 - A5 -    E5 - A5 C#6 A5 - E5 -   D5 F5 A5 - D6 - - -
      G5 A#5 D6 - A#5 G5 - -   F5 A5 C6 - A5 F5 - -    E5 G5 A5 C#6 - A5 G5 E5  A5 - C#6 - E6 - - -`],
    C: ['F C Gm Dm A# C A A', `
      C6 - A5 F5 A5 C6 F6 -    E6 - C6 G5 C6 E6 - -    D6 - A#5 G5 A#5 D6 - -  A5 - F5 D5 F5 A5 - -
      A#5 D6 F6 - D6 A#5 - F5  C6 E6 G6 - E6 C6 - G5   A5 C#6 E6 C#6 A5 G5 E5 C#5  A5 - - - A4 - - -`] },
  final: { pat: 'RRrRRRrR', B: ['Dm Am E Am Dm Am F E', `
      D6 - D6 F6 A5 - D6 F6    E6 - C6 A5 E5 - A5 C6   B5 - G#5 E5 G#5 B5 E6 -  A5 C6 E6 - C6 A5 - -
      F6 - D6 A5 D6 - F6 -     E6 - C6 A5 C6 - E6 -    C6 A5 F5 A5 C6 F6 E6 C6  B5 - G#5 - E5 - G#5 B5`],
    C: ['F G Am Am F G E E', `
      C6 C6 - A5 F5 - A5 C6    D6 D6 - B5 G5 - B5 D6   E6 - A5 E6 - A5 E6 -    C6 - A5 C6 - A5 C6 -
      F6 - E6 C6 A5 - C6 -     G6 - F6 D6 B5 - D6 -    E6 B5 G#5 E5 B5 G#5 E5 B4  E5 G#5 B5 E6 - - - -`] },
  boss: { pat: 'RRrRRRrR', B: ['Am Em B Em Am Em C B', `
      A5 - C6 E6 C6 - A5 -     G5 - B5 E6 B5 - G5 -    F#5 - B5 D#6 B5 - F#5 -  E5 G5 B5 - E6 - - -
      C6 - A5 E5 A5 C6 - -     B5 - G5 E5 G5 B5 - -    E5 G5 C6 E6 C6 G5 E5 -  D#5 F#5 B5 - D#6 - B5 -`],
    C: ['C D Em Em C D B B', `
      G5 G5 - E5 C5 - E5 G5    A5 A5 - F#5 D5 - F#5 A5  B5 - E5 B5 - E5 B5 -   G5 - E5 G5 - E5 G5 -
      C6 - B5 G5 E5 - G5 -     D6 - C6 A5 F#5 - A5 -   B5 F#5 D#5 B4 F#5 D#5 B4 F#4  B4 D#5 F#5 B5 - - - -`] },
  // story scenes and the special night: written with chords only
  story: { pat: 'R---5---', A: ['F Dm A# C F Dm Gm C', `
      C5 - F5 - A5 - G5 F5     D5 - F5 - A5 - - -      D5 - F5 - A#5 - A5 G5   G5 - E5 - C5 - - -
      C5 - F5 - A5 - C6 -      A5 - F5 - D5 - - -      G5 - A#5 - D5 - G5 -    E5 - G5 - C5 - - -`],
    B: ['A# C Am Dm Gm C F F', `
      D6 - A#5 - F5 - A#5 -    C6 - G5 - E5 - G5 -     A5 - C6 - E5 - A5 -     F5 - - - D5 - - -
      G5 - A#5 - D6 - A#5 -    C6 - E5 - G5 - - -      A5 - F5 - C5 - F5 -     F5 - - - - - - -`] },
  night: { pat: 'R---5---', A: ['D Bm G A D Bm Em A', `
      F#5 - A5 - D6 - - -      D6 - B5 - F#5 - - -     G5 - B5 - D6 - B5 -     A5 - C#5 - E5 - - -
      F#5 - A5 - F#6 - D6 -    B5 - F#5 - D5 - - -     E5 - G5 - B5 - G5 -     A5 - - - E5 - - -`],
    B: ['G A F#m Bm G A D D', `
      B5 - D6 - G5 - B5 -      C#6 - E6 - A5 - - -     A5 - C#6 - F#5 - A5 -   B5 - - - F#5 - - -
      G5 - B5 - D6 - G6 -      F#6 - E6 - C#6 - - -    D6 - A5 - F#5 - A5 -    D5 - - - - - - -`] },
};
TRACKS.story = { bpm: 100, drums: 'h---h---', leadType: 'triangle', leadVol: 0.36, arp: 0.035 };
TRACKS.night = { bpm: 88, drums: '--------', leadType: 'triangle', leadVol: 0.38, arp: 0.045 };
const semi = (f, n) => f * Math.pow(2, n / 12);
function part([chords, lead], pat) {
  const L = seq(lead).map(freq), Q = chords.split(' ').map((c) => ({ r: freq(c.replace('m', '') + '2'), m: c.endsWith('m') }));
  if (L.length !== 64 || Q.length !== 8 || Q.some((c) => !c.r)) throw new Error('music part ' + L.length + ' ' + chords);
  return L.map((f, i) => { const c = Q[i >> 3], p = pat[i % 8]; return { lead: f, bass: p === '-' ? 0 : p === 'r' ? c.r * 2 : p === '5' ? semi(c.r, 7) : c.r, root: c.r, minor: c.m }; });
}
for (const k in TRACKS) {
  const t = TRACKS[k], m = MORE[k], A = m.A ? part(m.A, m.pat) : seq(t.lead_).map((n, i) => ({ lead: freq(n), bass: freq(seq(t.bass_)[i]), root: 0 }));
  const B = part(m.B, m.pat), C = m.C ? part(m.C, m.pat) : null;
  t.steps = C ? [...A, ...B, ...A, ...C] : [...A, ...B];
}
export const trackSeconds = () => Object.fromEntries(Object.entries(TRACKS).map(([k, t]) => [k, Math.round(t.steps.length * 30 / t.bpm)]));

let heat = false; // the last phase of a boss: more drums and a running octave line
export function setHeat(on) { heat = !!on; }
let low = 110;
function schedule() {
  if (!ac || !track) return;
  const tr = TRACKS[track];
  const stepDur = 60 / tr.bpm / 2;
  while (nextTime < ac.currentTime + 0.18) {
    const i = stepIdx % tr.steps.length, q = tr.steps[i], lf = q.lead, bf = q.bass;
    if (bf) low = bf;
    if (tr.arp && q.root) { const f = semi(q.root * 4, [0, 7, 12, q.minor ? 15 : 16, 12, 7, 12, 7][i % 8]); tone(f, f, stepDur * 1.8, 'triangle', tr.arp * 3, 0, musicGain, nextTime); }
    if (heat) { const f = low * (i % 2 ? 4 : 2); tone(f, f, stepDur * 0.7, 'square', 0.09, 0, musicGain, nextTime); noise(0.025, 0.1, 9000, 0, musicGain, nextTime + stepDur / 2); if (i % 16 > 13) noise(0.07, 0.28, 2600, 0, musicGain, nextTime); }
    if (lf) tone(lf, lf, stepDur * 0.9, tr.leadType, tr.leadVol, 0, musicGain, nextTime);
    if (bf) tone(bf, bf, stepDur * 1.6, 'triangle', 0.5, 0, musicGain, nextTime);
    const d = tr.drums[i % tr.drums.length];
    if (d === 'k') tone(150, 45, 0.1, 'sine', 0.7, 0, musicGain, nextTime);
    else if (d === 's') noise(0.09, 0.35, 3500, 0, musicGain, nextTime);
    else if (d === 'h') noise(0.03, 0.12, 8000, 0, musicGain, nextTime);
    nextTime += stepDur;
    stepIdx++;
  }
}

function startTrack(name) {
  track = name; stepIdx = 0;
  if (!ac) return;
  nextTime = ac.currentTime + 0.08;
  if (!timer) timer = setInterval(schedule, 40);
}

export function playMusic(name) {
  wantTrack = name;
  if (track === name) return;
  if (!name) { track = null; return; }
  startTrack(name);
}
