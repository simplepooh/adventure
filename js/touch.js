// On-screen buttons for phones and tablets. They feed the same input names as the keyboard.
//   left  : a slide pad (left / right) - the left thumb never has to leave it
//   right : A = jump, and one button per friend (곰비, 타이, 루나)
//           friend button: already that friend -> ability; on the ground -> swap;
//                          in the air -> swap + signature move in one press (rule lives in game.js)
//   corner: pause, sound, language, fullscreen
import { Input, setTouch, pulse, clearTouch } from './input.js?v=1ec5c5a5';
import { SPR } from './sprites.js?v=1ec5c5a5';
import { T } from './tuning.js?v=1ec5c5a5';

let root = null, pad = null, bar = null, padId = null, onFull = null;
const friends = [], labels = [];
let activeCi = -2, menuOn = null, lastLang = '', lastMode = '';
// label = what one press does now. 루나's own button is her tail spin; from another friend it is swap + jump.
const MOVES = { ko: ['쿵', '돌진', '점프'], en: ['Pound', 'Dash', 'Jump'] };
const LUNA_OWN = { ko: '회전', en: 'Spin' };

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
  pad = el('div', 'tc-pad');
  pad.appendChild(el('span', 'tc-l', '◀')); pad.appendChild(el('span', 'tc-r', '▶'));
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); padId = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ } pad.dataset.dir = ''; padSet(e); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === padId) padSet(e); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(ev, padEnd);
  left.appendChild(pad);

  const right = el('div', 'tc-right');
  T.chars.forEach((c, i) => {
    const b = el('button', 'tc-friend tc-f' + (i + 1));
    const cv = document.createElement('canvas');
    const head = SPR.chars[c.id].head.c;
    cv.width = head.width; cv.height = head.height;
    cv.getContext('2d').drawImage(head, 0, 0);
    const lb = el('span', 'tc-move', '');
    b.appendChild(cv); b.appendChild(lb);
    hold(b, 'f' + (i + 1));
    friends.push(b); labels.push(lb); right.appendChild(b);
  });
  const bA = el('button', 'tc-btn tc-a', 'A');
  hold(bA, 'jump');
  right.appendChild(bA);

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

// Space the picture needs to leave free for the thumbs (CSS pixels).
export const TOUCH_SPACE = { right: 196, left: 58 };

// Small corner buttons: in the left margin when there is one, under the hearts on a tablet,
// under the picture on an upright phone.
export function placeBar(canvasRect, portrait) {
  if (!bar) return;
  const m = canvasRect.left;
  const side = !portrait && m >= 46;
  bar.classList.toggle('tc-row', !side);
  bar.style.left = bar.style.right = bar.style.top = '';
  if (portrait) { bar.style.left = '6px'; bar.style.top = Math.round(canvasRect.bottom + 6) + 'px'; }
  else if (side) { bar.style.left = Math.round(Math.max(4, (m - 38) / 2)) + 'px'; bar.style.top = '6px'; }
  else { bar.style.left = Math.round(m + 6) + 'px'; bar.style.top = Math.round(canvasRect.top + canvasRect.height * 0.1) + 'px'; }
}

export function touchState(ci, playing, lang, muted, names = null) { // names: in the friends' room the buttons choose a friend
  if (!root || root.hidden) return;
  const show = playing ? ci : -1;
  const mode = names ? names.join() : '';
  if (show !== activeCi || lang !== lastLang || mode !== lastMode) {
    activeCi = show; lastMode = mode;
    friends.forEach((b, i) => b.classList.toggle('cur', i === show));
    labels.forEach((lb, i) => { lb.textContent = names ? names[i] : i === 2 && show === 2 ? (LUNA_OWN[lang] || LUNA_OWN.ko) : (MOVES[lang] || MOVES.ko)[i]; });
  }
  if (menuOn !== !playing) { menuOn = !playing; root.classList.toggle('menu', !playing); }
  if (lang !== lastLang) { lastLang = lang; bar.querySelector('.tc-lang').textContent = lang === 'ko' ? 'EN' : '한'; }
  bar.querySelector('.tc-mute').classList.toggle('off', !!muted);
}
export { Input };
