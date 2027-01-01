const Snd = (() => {
// Sound: sampled music and effects from js/snd_bank.js (rendered by tools/make_audio.py), played with Web Audio.

let ctx = null, master = null, sfxBus = null, musicBus = null, on = true, musicOn = true, ducked = false;
const vol = { music: 3, sfx: 4 };               // 0..5, 4 = the level the mix was made for
const musicGain = () => (musicOn ? 0.75 * vol.music / 4 * (ducked ? 0.4 : 1) : 0);
const sfxGain = () => 0.8 * vol.sfx / 4;
const buf = {};          // decoded sounds
let loading = null;
const mus = { name: '', src: null, gain: null };

function b64ToArrayBuffer(s) {
  const bin = atob(s), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u.buffer;
}
function init() {
  if (ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = on ? 1 : 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = sfxGain(); sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = musicGain(); musicBus.connect(master);
    loading = Promise.all(Object.keys(BANK).map(k => ctx.decodeAudioData(b64ToArrayBuffer(BANK[k])).then(b => { buf[k] = b; }, () => {})));
    if (mus.name) startTrack(mus.name);
  } catch (e) { ctx = null; return false; }
  return true;
}
function preloadAudio() { init(); return loading || Promise.resolve(); }
function resumeAudio() { if (init() && ctx.state === 'suspended') ctx.resume(); }
function setSound(v) { on = v; if (master) master.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.03); }

const last = {};   // never the same take twice in a row
function play(name, vol = 1, rate = 1, when = 0) {
  let n = 1; while (buf[name + '_' + n]) n++; if (n > 1) { let k = Math.floor(Math.random() * n); if (k === last[name]) k = (k + 1) % n; last[name] = k; if (k) name += '_' + k; }
  if (!ctx || !on || !buf[name] || ctx.state !== 'running') return;
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = buf[name]; src.playbackRate.value = rate; g.gain.value = vol;
  src.connect(g); g.connect(sfxBus); src.start(ctx.currentTime + when);
}
// ---------- music: one file per piece, fetched when it is needed; at most two pieces stay unpacked ----------
const DIR = (document.currentScript && document.currentScript.src || 'js/audio.js').replace(/audio\.js.*$/, '');
const raw = {}, got = {}, use = [];
let sting = null, wait = 0;
function fetchTrack(n) {
  return got[n] = got[n] || new Promise(ok => { const s = document.createElement('script'); s.src = DIR + 'mus_' + n + '.js?v=8dcd1a52'; s.onload = () => ok(raw[n]); s.onerror = () => { got[n] = null; s.remove(); ok(null); }; document.head.appendChild(s); });
}
async function unpack(n) {
  const r = await fetchTrack(n); if (!r || !ctx) return null;
  if (!r.buf) r.buf = ctx.decodeAudioData(b64ToArrayBuffer(r.b)).catch(() => null);
  const i = use.indexOf(n); if (i >= 0) use.splice(i, 1); use.push(n);
  while (use.length > 2) { const o = use.shift(); if (o !== mus.name && raw[o]) raw[o].buf = null; }
  return r.buf;
}
function fadeOut(m, t = 0.25) { if (!m) return; m.gain.gain.cancelScheduledValues(ctx.currentTime); m.gain.gain.setTargetAtTime(0, ctx.currentTime, t); setTimeout(() => { try { m.src.stop(); } catch (e) { /* already stopped */ } }, t * 6000); }
async function startTrack(name) {
  if (!ctx) return;
  if (mus.src) { fadeOut({ src: mus.src, gain: mus.gain }, name.startsWith('battle') || name.startsWith('boss') ? 0.12 : 0.3); mus.src = null; }
  if (!name) return;
  const b = await unpack(name);
  if (!b || mus.name !== name || mus.src) return;
  const src = ctx.createBufferSource(), g = ctx.createGain(), L = raw[name].loop, quick = name.startsWith('battle') || name.startsWith('boss');
  src.buffer = b; src.loop = true; src.loopStart = L[0]; src.loopEnd = L[1]; g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, quick ? 0.008 : 0.35);
  src.connect(g); g.connect(musicBus); src.start(0, L[0] + (quick ? 0.1 : 0)); mus.src = src; mus.gain = g;
  // the pieces that can come next are fetched while this one plays
  setTimeout(() => ({ title: ['road'], road: ['battle', 'win', 'battle2', 'shop', 'calm'], battle: ['win', 'lose'], battle2: ['boss', 'win'], calm: ['boss'], road2: ['battle3', 'win', 'shop', 'calm'], battle3: ['boss2', 'win'], boss2: ['win', 'lose'] }[name] || []).reduce((p, n) => p.then(() => fetchTrack(n)), Promise.resolve()), 1500);
}
function hide(h) { if (!ctx) return; if (h) ctx.suspend(); else ctx.resume(); }
const music = {
  add(n, loop, b) { raw[n] = { loop, b, buf: null }; },
  set(name) {
    if (name === mus.name) return; clearTimeout(wait); mus.name = name;
    if (sting) { const rest = sting.end - ctx.currentTime; if (rest > 0.2 && !/^(battle|boss)/.test(name)) { if (mus.src) startTrack(''); wait = setTimeout(() => { if (mus.name === name) startTrack(name); }, Math.max(0, rest * 1000)); return; } fadeOut(sting, 0.1); sting = null; }
    startTrack(name);
  },
  async sting(n) {      // the short call after a fight; the next piece waits for it
    clearTimeout(wait); mus.name = ''; if (!ctx) return; startTrack(''); sting = { end: ctx.currentTime + (n === 'win' ? 3.4 : 5.2), src: { stop() {} }, gain: ctx.createGain() }; const me = sting, b = await unpack(n);
    if (!b || sting !== me || !on) return; const s = ctx.createBufferSource(); s.buffer = b; s.connect(me.gain); me.gain.gain.value = 1.15; me.gain.connect(musicOn && vol.music ? musicBus : sfxBus); s.start(); me.src = s;
  },
  enable(v) { musicOn = v; if (musicBus) musicBus.gain.setTargetAtTime(musicGain(), ctx.currentTime, 0.1); },
  duck(v) { ducked = v; if (musicBus) musicBus.gain.setTargetAtTime(musicGain(), ctx.currentTime, 0.15); },
  now: () => mus.src ? { title: '공장 앞에서', road: '어디로 갈까', battle: '고철 난투', battle2: '전력 질주', boss: '폭주의 심장', shop: '고물상', calm: '숨 고르기', road2: '불 꺼진 놀이공원', battle3: '네온 난투', boss2: '한밤의 박동' }[mus.name] : '',
  state: () => ({ name: mus.name, playing: !!mus.src, on: musicOn, loaded: Object.keys(buf).length, tracks: Object.keys(raw), unpacked: use.slice(), sting: !!sting, ctx: ctx ? ctx.state : 'none' }),
};

function setVolume(kind, v) {
  vol[kind] = Math.max(0, Math.min(5, v));
  const bus = kind === 'music' ? musicBus : sfxBus;
  if (bus) bus.gain.setTargetAtTime(kind === 'music' ? musicGain() : sfxGain(), ctx.currentTime, 0.05);
  return vol[kind];
}
const volumeState = () => ({ ...vol, musicGain: musicBus ? musicBus.gain.value : musicGain(), sfxGain: sfxBus ? sfxBus.gain.value : sfxGain() });

return { hide, preloadAudio, resumeAudio, setSound, play, music, setVolume, volumeState, vol };
})();

document.addEventListener('visibilitychange', () => Snd.hide(document.hidden));
