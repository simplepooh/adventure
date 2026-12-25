// Keyboard, gamepad and one-finger touch. poll() gives the move direction and "baton" once per simulation step.
export const Input = { device: 'key', stick: null, gesture: null };
const keys = {}; let baton = false, pid = null, sx = 0, sy = 0, st = 0, moved = 0;
const DIR = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
export function initInput(stage, o) {
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter' && !e.isComposing) e.target.blur(); return; } Input.device = 'key'; if (Input.gesture) Input.gesture();
    if (o.menuKey(e)) { e.preventDefault(); return; }
    if (DIR[e.code]) { keys[e.code] = true; e.preventDefault(); }
    if (['Space', 'KeyZ', 'KeyX', 'Enter'].includes(e.code)) { if (!e.repeat) baton = true; e.preventDefault(); }
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', clear);
  stage.addEventListener('pointerdown', (e) => {
    if (Input.gesture) Input.gesture(); e.preventDefault(); if (e.pointerType !== 'mouse') Input.device = 'touch';
    if (pid !== null) { baton = true; return; } // a second finger
    pid = e.pointerId; sx = e.clientX; sy = e.clientY; st = performance.now(); moved = 0; Input.stick = { x: sx, y: sy, dx: 0, dy: 0, on: false };
    try { stage.setPointerCapture(pid); } catch (x) { /* old browser */ }
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid || !Input.stick) return; const R = 42; let dx = e.clientX - sx, dy = e.clientY - sy; const d = Math.hypot(dx, dy); moved = Math.max(moved, d);
    if (d > R) { sx += dx / d * (d - R); sy += dy / d * (d - R); dx = dx / d * R; dy = dy / d * R; } // the stick follows the thumb
    Input.stick = { x: sx, y: sy, dx, dy, on: moved > 7 };
  });
  const up = (e) => { if (e.pointerId !== pid) return; if (moved < 9 && performance.now() - st < 260) baton = true; pid = null; Input.stick = null; };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(ev, up);
  for (const ev of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(ev, (e) => e.preventDefault());
}
export function clear() { for (const k in keys) keys[k] = false; baton = false; pid = null; Input.stick = null; }
export function pressBaton() { baton = true; }
let padPrev = {};
export function pad() { // edges for menus and play
  let gp = null; try { for (const q of navigator.getGamepads ? navigator.getGamepads() : []) if (q && q.connected) { gp = q; break; } } catch (e) { return null; } if (!gp) return null;
  const B = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  const s = { left: B(14) || ax < -0.55, right: B(15) || ax > 0.55, up: B(12) || ay < -0.55, down: B(13) || ay > 0.55, ok: B(0), back: B(1), pause: B(9) }, e = {};
  for (const k in s) e[k] = s[k] && !padPrev[k]; padPrev = s; const any = Object.values(e).some(Boolean) || Math.hypot(ax, ay) > 0.4; if (any) Input.device = 'pad';
  return { s, e, mx: Math.abs(ax) + Math.abs(ay) > 0.25 ? ax : (B(15) ? 1 : 0) - (B(14) ? 1 : 0), my: Math.abs(ax) + Math.abs(ay) > 0.25 ? ay : (B(13) ? 1 : 0) - (B(12) ? 1 : 0) };
}
export function poll(p) {
  let mx = 0, my = 0; for (const k in DIR) if (keys[k]) { mx += DIR[k][0]; my += DIR[k][1]; } mx = Math.sign(mx); my = Math.sign(my);
  const s = Input.stick; if (s && s.on) { const d = Math.hypot(s.dx, s.dy); if (d > 5) { mx = s.dx / d; my = s.dy / d; } else { mx = my = 0; } }
  if (p && Math.hypot(p.mx, p.my) > 0.25) { mx = p.mx; my = p.my; }
  const out = { mx, my, baton: baton || !!(p && p.e.ok) }; baton = false; return out;
}
