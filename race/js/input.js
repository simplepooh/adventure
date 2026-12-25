// Keyboard (one or two players), gamepads and touch. read(p, two) gives the wheel and buttons of player p.
const down = {}, touch = { steer: 0, drift: false, item: false, sp: false, on: false }; export const Input = { device: 'key', gesture: null };
const SETS = [{ l: ['KeyA'], r: ['KeyD'], b: ['KeyS'], d: ['Space', 'ShiftLeft'], i: ['KeyF', 'KeyE'], s: ['KeyR', 'KeyQ'] }, { l: ['ArrowLeft'], r: ['ArrowRight'], b: ['ArrowDown'], d: ['ShiftRight', 'Slash', 'Numpad0'], i: ['Period', 'Enter', 'Numpad1'], s: ['Comma', 'Numpad2'] }];
const ONE = { l: ['KeyA', 'ArrowLeft'], r: ['KeyD', 'ArrowRight'], b: ['KeyS', 'ArrowDown'], d: ['Space', 'ShiftLeft', 'ShiftRight'], i: ['KeyX', 'KeyF', 'Enter', 'ControlLeft', 'ControlRight'], s: ['KeyC', 'KeyV', 'KeyR'] };
const any = (a) => a.some((k) => down[k]); let live = () => false;
export function initInput(o) {
  live = o.live; const G = () => { if (Input.gesture) Input.gesture(); };
  addEventListener('keydown', (e) => { if (e.metaKey || e.altKey || (e.ctrlKey && !/^Control/.test(e.code))) return; if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter' && !e.isComposing) e.target.blur(); return; } Input.device = 'key'; G(); if (o.key(e)) { e.preventDefault(); return; } if (live()) { down[e.code] = true; if (/^(Arrow|Space|Slash|Period|Comma|Enter|Shift|Key[A-Z]$)/.test(e.code)) e.preventDefault(); } });
  addEventListener('keyup', (e) => { down[e.code] = false; }); addEventListener('blur', clear);
  // left side of the screen: wheel (slide the thumb). right side: buttons
  const pad = o.wheel, knob = o.knob; let id = null, x0 = 0; const R = 58; pad.hidden = false;
  const set = (e) => { let dx = e.clientX - x0; if (Math.abs(dx) > R) { x0 += dx - Math.sign(dx) * R; dx = Math.sign(dx) * R; } touch.steer = Math.abs(dx) < 6 ? 0 : dx / R; knob.style.transform = `translate(${x0 + dx}px, ${touch.y}px)`; o.base.style.transform = `translate(${x0}px, ${touch.y}px)`; };
  pad.addEventListener('pointerdown', (e) => { G(); if (e.pointerType !== 'mouse') Input.device = 'touch'; e.preventDefault(); if (id !== null) return; id = e.pointerId; x0 = e.clientX; touch.y = e.clientY; touch.on = true; try { pad.setPointerCapture(id); } catch (q) { /* old */ } o.base.hidden = knob.hidden = false; set(e); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e); }); const up = (e) => { if (e.pointerId !== id) return; id = null; touch.steer = 0; touch.on = false; o.base.hidden = knob.hidden = true; }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, up);
  addEventListener('pointerdown', G); for (const n of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(n, (e) => e.preventDefault());
}
export function bindButton(el, k) { const ids = new Set(); el.addEventListener('pointerdown', (e) => { if (Input.gesture) Input.gesture(); if (e.pointerType !== 'mouse') Input.device = 'touch'; e.preventDefault(); ids.add(e.pointerId); touch[k] = true; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (q) { /* old */ } }); const f = (e) => { ids.delete(e.pointerId); if (!ids.size) { touch[k] = false; el.classList.remove('on'); } }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, f); }
export function clear() { for (const k in down) down[k] = false; touch.steer = 0; touch.drift = touch.item = touch.sp = false; }
export function pads() { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter((p) => p && p.connected); } catch (e) { return []; } }
const B = (g, i) => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.4));
export function read(p, two) {
  const S = two ? SETS[p] : ONE, o = { steer: (any(S.r) ? 1 : 0) - (any(S.l) ? 1 : 0), brake: any(S.b), drift: any(S.d), item: any(S.i), sp: any(S.s) };
  if (!two && (touch.on || touch.drift || touch.item || touch.sp)) { if (touch.steer) o.steer = touch.steer; o.drift = o.drift || touch.drift; o.item = o.item || touch.item; o.sp = o.sp || touch.sp; }
  const gs = pads(), g = two ? (gs.length > 1 ? gs[p] : p === 1 ? gs[0] : null) : gs[0]; if (g) { const ax = g.axes[0] || 0, dx = (B(g, 15) ? 1 : 0) - (B(g, 14) ? 1 : 0); if (Math.abs(ax) > 0.16) o.steer = Math.sign(ax) * Math.min(1, (Math.abs(ax) - 0.16) / 0.74); if (dx) o.steer = dx; o.drift = o.drift || B(g, 0) || B(g, 5) || B(g, 7); o.item = o.item || B(g, 2) || B(g, 4) || B(g, 6); o.sp = o.sp || B(g, 3); o.brake = o.brake || B(g, 1); } return o;
}
let prev = {}; export function menuPad() { const g = pads()[0]; if (!g) return null; const ax = g.axes[0] || 0, ay = g.axes[1] || 0, s = { ArrowLeft: B(g, 14) || ax < -0.6, ArrowRight: B(g, 15) || ax > 0.6, ArrowUp: B(g, 12) || ay < -0.6, ArrowDown: B(g, 13) || ay > 0.6, Enter: B(g, 0), Escape: B(g, 1), Pause: B(g, 9) }, e = []; for (const k in s) if (s[k] && !prev[k]) e.push(k); prev = s; if (e.length) Input.device = 'pad'; return e; }
