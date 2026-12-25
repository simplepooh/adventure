// Keyboard + gamepad + on-screen touch buttons. poll() is called once per simulation step and returns
// held buttons plus "pressed" edges. A key tapped between two steps is latched.
const KEYMAP = {
  ArrowLeft: ['left'], KeyA: ['left'], ArrowRight: ['right'], KeyD: ['right'],
  ArrowUp: ['jump', 'up'], KeyW: ['jump', 'up'], ArrowDown: ['down'], KeyS: ['down'],
  KeyZ: ['jump'], Space: ['jump'],
  KeyX: ['act'], KeyJ: ['act'],
  KeyC: ['swap'], KeyK: ['swap'], ShiftLeft: ['swap'], ShiftRight: ['swap'],
  Digit1: ['c1'], Digit2: ['c2'], Digit3: ['c3'],
  Enter: ['start'], KeyP: ['pause'], Escape: ['pause'],
  KeyM: ['mute'], KeyL: ['lang'], KeyR: ['retry'],
};
// f1 f2 f3 are the on-screen friend buttons (곰비, 타이, 루나): swap, and in the air swap + signature move.
export const NAMES = ['left', 'right', 'up', 'down', 'jump', 'act', 'swap', 'swapPrev', 'c1', 'c2', 'c3', 'f1', 'f2', 'f3', 'start', 'pause', 'mute', 'lang', 'retry'];

const keys = {};
const touch = {}; // on-screen buttons held down
const latch = {};
let prev = {};
export const Input = { device: 'key', override: null, onFirstGesture: null }; // device: 'key' | 'pad' | 'touch'

// On-screen buttons (touch.js). A hold is kept until released; a pulse is one press.
export function setTouch(name, on) {
  if (on && !touch[name]) latch[name] = true;
  touch[name] = !!on;
  if (on) Input.device = 'touch';
}
export function pulse(name) { latch[name] = true; Input.device = 'touch'; }
export function clearTouch() { for (const k in touch) touch[k] = false; }

function gesture() {
  if (Input.onFirstGesture) Input.onFirstGesture();
}

addEventListener('keydown', (e) => {
  const ks = KEYMAP[e.code];
  if (!ks) return;
  e.preventDefault();
  if (!e.repeat) { for (const k of ks) { keys[k] = true; latch[k] = true; } Input.device = 'key'; }
  gesture();
});
addEventListener('keyup', (e) => {
  const ks = KEYMAP[e.code];
  if (ks) { for (const k of ks) keys[k] = false; e.preventDefault(); }
});
addEventListener('blur', () => { for (const k in keys) keys[k] = false; clearTouch(); });
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(ev, gesture, { passive: true }); // sound may only start inside a user gesture

function readPad() {
  let pads = [];
  try { pads = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { return null; }
  for (const gp of pads) {
    if (!gp || !gp.connected) continue;
    const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const s = {
      left: b(14) || ax < -0.35, right: b(15) || ax > 0.35, up: b(12) || ay < -0.6, down: b(13) || ay > 0.6,
      jump: b(0), act: b(2) || b(1), swap: b(5) || b(3), swapPrev: b(4),
      start: b(9), pause: b(9), retry: b(8),
    };
    if (Object.values(s).some(Boolean)) Input.device = 'pad';
    return s;
  }
  return null;
}

export function poll() {
  const now = {};
  if (Input.override) {
    for (const n of NAMES) now[n] = !!Input.override[n];
  } else {
    const pad = readPad();
    for (const n of NAMES) now[n] = !!keys[n] || !!touch[n] || !!latch[n] || !!(pad && pad[n]);
  }
  const pressed = {};
  for (const n of NAMES) pressed[n] = now[n] && !prev[n];
  for (const n in latch) { if (latch[n]) pressed[n] = true; latch[n] = false; }
  prev = now;
  return { ...now, pressed };
}
