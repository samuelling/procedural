// Hands on the controls, as in Betamax. With a mouse: click, and moving it looks round; W A S D walk, Shift runs, Space jumps, C ducks.
// On glass: a stick comes up under the left thumb and follows it, pushed past its rim it runs; the right thumb looks, finely when
// slow and quickly in a flick.
import { cv } from './gl.js'; import { abs, min, max, hypot, cl } from './math.js'; import { el } from './ui.js';
export const K = {}, H = { x: 0, z: 0, run: 0, jump: 0, duck: 0, s: null, glass: matchMedia('(pointer:coarse)').matches }; let D;
export const locked = () => document.pointerLockElement === cv, free = () => locked() && document.exitPointerLock();
const turn = (a, b) => { const q = D.fov * 3.55e-5; D.yaw += a * q; D.pitch = cl(D.pitch - b * q, -1.5, 1.5); }, look = new Map();
export const hands = (state) => {
  D = state; onblur = () => { for (const k in K) K[k] = 0; };
  onkeydown = onkeyup = (e) => { if (e.target.tagName === 'INPUT') return; const d = e.type === 'keydown'; if (d && !e.repeat) { if (e.code === 'Space') H.jump = .15; if (e.code === 'KeyC') H.duck ^= 1; } if (e.code === 'Space') e.preventDefault(); K[e.code] = d; };
  cv.onpointerdown = (e) => { const x = e.clientX, y = e.clientY; if (e.pointerType === 'mouse') { try { const p = cv.requestPointerLock({ unadjustedMovement: true }); if (p) p.catch(() => cv.requestPointerLock()); } catch (e) {} } else cv.setPointerCapture(e.pointerId); if (e.pointerType !== 'mouse' && x < innerWidth * .42 && !H.s) H.s = { i: e.pointerId, x, y, a: 0, b: 0 }; else look.set(e.pointerId, [x, y]); };
  cv.onpointerup = cv.onpointercancel = (e) => { look.delete(e.pointerId); if (H.s && H.s.i === e.pointerId) H.s = null, H.x = H.z = H.run = 0; };
  onmousemove = (e) => { const a = e.movementX, b = e.movementY; if (locked() && abs(a) < 350 && abs(b) < 350) turn(a, b); };
  cv.onpointermove = (e) => { const s = H.s, j = look.get(e.pointerId); if (s && s.i === e.pointerId) { let a = e.clientX - s.x, b = e.clientY - s.y, d = hypot(a, b) || 1; const o = max(0, d - 69) / d, m = min(d, 55) / d, g = max(0, m * d - 6) / 49 / d; s.x += a * o; s.y += b * o; s.a = a * m; s.b = b * m; H.x = a * g; H.z = -b * g; H.run = d > 58 && -b / d > .7; }
    else if (j && !locked()) { const k = (v) => v * (1 + min(abs(v), 30) * .044); turn(k(e.clientX - j[0]), k(e.clientY - j[1])); j[0] = e.clientX; j[1] = e.clientY; } };
};
// two round buttons for the right thumb; what they say depends on whether you walk or fly
export const pads = () => { const B = ['Jump', 'Duck'].map((t, i) => { const b = el('button', { className: 'tb', type: 'button', style: `bottom:${i ? 118 : 184}px;right:${i ? 78 : 16}px` }, t), k = i ? 'KeyC' : 'Space'; b.onpointerdown = () => { K[k] = 1; i ? H.duck ^= 1 : H.jump = .15; }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => K[k] = 0; document.body.append(b); return b; }); return () => B.map((b, i) => { b.textContent = D.fly ? ['Up', 'Down'][i] : ['Jump', 'Duck'][i]; b.ariaPressed = !!(i && H.duck && !D.fly); }); };
// one step: what the hands ask for, as a speed forward and a speed sideways
let vf = 0, vs = 0, vy = 0, low = 0; export const stride = (dt) => {
  const k = (a, b) => K['Key' + a] || K['Arrow' + b] ? 1 : 0; let f = cl(k('W', 'Up') - k('S', 'Down') + H.z, -1, 1), s = cl(k('D', 'Right') - k('A', 'Left') + H.x, -1, 1); const l = max(1, hypot(f, s)), run = K.ShiftLeft || K.ShiftRight || H.run, fly = D.fly; if (fly) H.duck = 0;
  const sp = D.dive ? run ? 9 : 2.6 : fly ? (5 + D.y * .5) * (run ? 4 : 1) : (run && f > .3 && !H.duck ? 6.6 : 4.2) * (1 - .45 * low), e = min(1, dt * (fly ? 5 : f || s ? 16 : 22)); vf += (f / l * sp - vf) * e; vs += (s / l * sp - vs) * e; low += (H.duck - low) * min(1, dt * 10);
  H.jump = max(0, H.jump - dt); if (H.jump && !fly && !D.j) vy = 4.8, H.jump = 0; vy -= 18 * (D.gv || 1) * dt; D.j = fly ? 0 : max(0, D.j + vy * dt); if (!D.j) vy = max(vy, 0) * !!D.j; D.eye = 1.62 - .55 * low + D.j; return [vf, vs, ((K.Space || 0) - (K.KeyC || 0)) * sp];
};
// the stick, drawn on the overlay: c its canvas, h how high the window is; and in the middle a dot, when the mouse is held
export const drawHands = (c, w, h) => { const s = H.s, x = s ? s.x : 100, y = s ? s.y : h - 130; if (H.glass) { c.globalAlpha = s ? .9 : .32; c.strokeStyle = '#fff9'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 58, 0, 7); c.stroke(); c.fillStyle = '#fff7'; c.beginPath(); c.arc(x + (s ? s.a : 0), y + (s ? s.b : 0), 25, 0, 7); c.fill(); c.lineWidth = 1; } if (locked()) { c.globalAlpha = .7; c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, 2, 0, 7); c.fill(); } c.globalAlpha = 1; };
