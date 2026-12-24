// On-screen buttons for phones and tablets. They feed the same input names as the keyboard,
// so the game rules are identical on every device.
//   left side : a slide pad (left / right) and three face buttons (pick a friend directly)
//   right side: A = jump, B = ability
//   corner    : pause, sound, language, fullscreen
import { Input, setTouch, pulse, clearTouch } from './input.js';
import { SPR } from './sprites.js';
import { T } from './tuning.js';

let root = null, pad = null, bar = null, padId = null, onFull = null;
const faces = [];
let activeCi = -1, faceOn = null;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  if (tag === 'button') e.type = 'button';
  return e;
}

function hold(btn, name) {
  const down = (e) => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ } setTouch(name, true); btn.classList.add('on'); };
  const up = (e) => { e.preventDefault(); setTouch(name, false); btn.classList.remove('on'); };
  btn.addEventListener('pointerdown', down);
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(ev, up);
}
function tap(btn, fn) {
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.classList.add('on'); fn(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) btn.addEventListener(ev, () => btn.classList.remove('on'));
}

function padSet(e) {
  const r = pad.getBoundingClientRect();
  const x = e.clientX - (r.left + r.width / 2);
  if (Math.abs(x) < r.width * 0.05 && pad.dataset.dir) return; // small dead zone in the middle keeps the last direction
  const left = x < 0;
  setTouch('left', left); setTouch('right', !left);
  pad.dataset.dir = left ? 'l' : 'r';
}
function padEnd(e) {
  if (padId === null || (e && e.pointerId !== padId)) return;
  padId = null; setTouch('left', false); setTouch('right', false); pad.dataset.dir = '';
}

export function initTouch(opts) {
  if (root) return;
  onFull = opts && opts.onFull;
  root = el('div'); root.id = 'touch'; root.hidden = true;

  const left = el('div', 'tc-left');
  const row = el('div', 'tc-faces');
  T.chars.forEach((c, i) => {
    const b = el('button', 'tc-face');
    const cv = document.createElement('canvas');
    const head = SPR.chars[c.id].head.c;
    cv.width = head.width; cv.height = head.height;
    cv.getContext('2d').drawImage(head, 0, 0);
    b.appendChild(cv);
    tap(b, () => pulse('c' + (i + 1)));
    faces.push(b); row.appendChild(b);
  });
  pad = el('div', 'tc-pad');
  pad.appendChild(el('span', 'tc-l', '◀')); pad.appendChild(el('span', 'tc-r', '▶'));
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); padId = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ } pad.dataset.dir = ''; padSet(e); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === padId) padSet(e); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(ev, padEnd);
  left.appendChild(row); left.appendChild(pad);

  const right = el('div', 'tc-right');
  const bB = el('button', 'tc-btn tc-b', 'B'), bA = el('button', 'tc-btn tc-a', 'A');
  hold(bB, 'act'); hold(bA, 'jump');
  right.appendChild(bB); right.appendChild(bA);

  bar = el('div', 'tc-bar');
  const mk = (cls, text, fn, label) => { const b = el('button', 'tc-mini ' + cls, text); b.setAttribute('aria-label', label); tap(b, fn); bar.appendChild(b); return b; };
  mk('tc-pause', 'II', () => pulse('pause'), 'pause');
  mk('tc-mute', '♪', () => pulse('mute'), 'sound');
  mk('tc-lang', 'EN', () => pulse('lang'), 'language');
  const canFull = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  if (canFull) mk('tc-full', '⛶', () => { if (onFull) onFull(); }, 'fullscreen');

  root.appendChild(left); root.appendChild(right); root.appendChild(bar);
  document.getElementById('wrap').appendChild(root);
  // no page zoom, scroll or text selection while playing
  for (const ev of ['gesturestart', 'dblclick', 'contextmenu']) root.addEventListener(ev, (e) => e.preventDefault());
  addEventListener('blur', () => { padEnd(); clearTouch(); for (const b of root.querySelectorAll('.on')) b.classList.remove('on'); });
}

export function showTouch(on) {
  if (!root) return;
  root.hidden = !on;
  document.body.classList.toggle('touch', on);
  if (!on) { padEnd(); clearTouch(); }
}
export function touchShown() { return !!root && !root.hidden; }

// Layout follows the free space around the picture:
//   wide phone held sideways: face buttons stack in the left margin, small buttons in the right margin
//   no side margin (tablet) : small buttons sit under the hearts
//   upright phone           : everything sits under the picture
export function placeBar(canvasRect, portrait) {
  if (!bar) return;
  const m = canvasRect.left;
  const side = !portrait && m >= 56;
  root.classList.toggle('side', side);
  bar.classList.toggle('tc-row', !side);
  bar.style.left = bar.style.right = bar.style.top = '';
  if (portrait) { bar.style.left = '6px'; bar.style.top = Math.round(canvasRect.bottom + 6) + 'px'; }
  else if (side) { bar.style.right = Math.round(Math.max(6, (m - 38) / 2)) + 'px'; bar.style.top = Math.round(canvasRect.top + canvasRect.height * 0.22) + 'px'; }
  else { bar.style.left = Math.round(m + 6) + 'px'; bar.style.top = Math.round(canvasRect.top + canvasRect.height * 0.1) + 'px'; }
}

export function touchState(ci, playing, lang, muted) {
  if (!root || root.hidden) return;
  const show = playing ? ci : -1;
  if (show !== activeCi) { activeCi = show; faces.forEach((b, i) => b.classList.toggle('cur', i === show)); }
  if (faceOn !== playing) { faceOn = playing; root.classList.toggle('menu', !playing); }
  const lb = bar.querySelector('.tc-lang'), mb = bar.querySelector('.tc-mute');
  const lt = lang === 'ko' ? 'EN' : '한';
  if (lb.textContent !== lt) lb.textContent = lt;
  mb.classList.toggle('off', !!muted);
}
export { Input };
