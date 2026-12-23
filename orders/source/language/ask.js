// 2 kB: a world is a question. The page's own distance function (2kb/g8.glsl), cut level three metres up, trees only:
// from here, how far can I go and be sure to hit nothing?
import { $, sheet, drag, clamp, AMBER, INK, LICHEN, still } from './page.js';
const { sin, cos, abs, max, min, floor, sqrt, hypot, atan2, exp, PI } = Math, fract = (x) => x - floor(x), mod = (x, y) => x - y * floor(x / y);
const R = (a, b) => fract(sin(a * 13 + b * 78) * 4e4);
const N = (x, y, z) => { let s = 0, a = .5; for (let j = 0; j < 4; j++, a *= .5) { s += a * abs(sin(x) * cos(z * 1.3) + sin(y) * cos(x * 1.3) + sin(z) * cos(y * 1.3)); x = x * 2.1 + 3; y = y * 2.1 + 3; z = z * 2.1 + 3; const u = .8 * x + .6 * z; z = -.6 * x + .8 * z; x = u; } return s; };
const Y = 3.1, g = 7;                                                        // how high the cut lies; how wide a square is
export const M = (px, pz) => {
  const n = N(px * .7, Y * .7, pz * .7), ix = floor(px / g), iz = floor(pz / g), cx = g * (ix + .35 + .3 * R(ix + g, iz + g)), cz = g * (iz + .35 + .3 * R(ix + 7, iz + 7)), qx = px - cx, qz = pz - cz, l = hypot(qx, qz), H = g * (1.8 + R(ix + 3, iz + 3));
  let y = Y * 2.2 + l * 1.3 + R(ix, iz), a = floor(y); const k = (1 - Y / H) * g * (.3 + .08 * cos(a * 5 + ix)); y = (fract(y) - .5 + .8 * (n - .3)) / 2.2;
  let d = l - g * .045 * (1 - Y / H) - .12 * exp(-Y * 2) - .05 * n; a = mod(atan2(qz, qx) + a * 2.4, .8) - .4; const x = l * cos(a), w = abs(l * sin(a)), e = max(max(abs(y) - .01 * g, w - (k - x) * .36 * (.1 + .9 * abs(sin((x - w * .9) * 24)))), x - k) * .5; d = min(d, e);
  return min(d, max(min(g * .55 - abs(px - (ix + .5) * g), g * .55 - abs(pz - (iz + .5) * g)), .03));
};
const cv = $('#ask'), W = 30; let aim = -1.2, touched = false, run = false, last = 0, back = null, bw = 0, bh = 0; const X0 = 10.4, eye = [4.4, 9.2]; { let b = 0; for (let x = X0 - 7; x < X0 - 2.5; x += .1) for (let z = 7; z < 12; z += .1) { const d = M(x, z); if (d > b) b = d, eye[0] = x, eye[1] = z; } }
const paint = (w, h) => {                                                      // the answer everywhere: dark is far from everything, bright is close, solid is wood
  const s = Math.min(2, 760 / w) , bW = Math.round(w * s), bH = Math.round(h * s); if (back && bw === bW && bh === bH) return; bw = bW; bh = bH; back = document.createElement('canvas'); back.width = bW; back.height = bH; const c = back.getContext('2d'), I = c.createImageData(bW, bH), D = I.data, u = W / bW;
  for (let y = 0; y < bH; y++) for (let x = 0; x < bW; x++) { const d = M(x * u + X0 - W / 2, (y - bH / 2) * u + 9), o = (y * bW + x) * 4; let r, G, b; if (d < .012) r = 168, G = 201, b = 154; else { const f = exp(-d * .75), t = abs(fract(d * 2) - .5) * 2, l = t > .86 ? 1 : 0, q = 1 + l * (.35 + .4 * f); r = (12 + 40 * f) * q; G = (18 + 62 * f) * q; b = (14 + 44 * f) * q; } D[o] = r; D[o + 1] = G; D[o + 2] = b; D[o + 3] = 255; }
  c.putImageData(I, 0, 0);
};
const ask = sheet(cv, (cv, w, h, d) => {
  paint(w, h); const c = cv.getContext('2d'), s = w * d / W, at = (x, z) => [(x - X0 + W / 2) * s, (z - 9) * s + h * d / 2]; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(back, 0, 0, w * d, h * d);
  let [x, z] = eye, t = 0, n = 0, hit = false; const dx = sin(aim), dz = cos(aim), P = []; while (n < 160) { const r = M(x, z); if (r < .02) { hit = true; break; } P.push([x, z, r]); n++; x += dx * r; z += dz * r; t += r; const [a, b] = at(x, z); if (a < -30 || b < -30 || a > w * d + 30 || b > h * d + 30) break; }
  c.lineWidth = 1.2 * d; for (const [a, b, r] of P) { const [u, v] = at(a, b); c.beginPath(); c.arc(u, v, r * s, 0, 7); c.fillStyle = 'rgba(238,240,226,.07)'; c.fill(); c.strokeStyle = 'rgba(238,240,226,.62)'; c.stroke(); }
  const [ex, ez] = at(...eye), [hx, hz] = at(x, z); c.beginPath(); c.moveTo(ex, ez); c.lineTo(hx, hz); c.strokeStyle = AMBER; c.lineWidth = 2 * d; c.stroke(); for (const [a, b] of P) { c.beginPath(); c.arc(...at(a, b), 2.2 * d, 0, 7); c.fillStyle = AMBER; c.fill(); }
  c.beginPath(); c.arc(ex, ez, 10 * d, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(ex + dx * 4 * d, ez + dz * 4 * d, 4.6 * d, 0, 7); c.fillStyle = '#0b100b'; c.fill(); if (hit) { c.beginPath(); c.arc(hx, hz, 6 * d, 0, 7); c.fillStyle = AMBER; c.fill(); }
  const s0 = hit ? `Asked ${n} times. A tree, ${t.toFixed(1)} m away.` : `Asked ${n} times. Nothing yet, after ${t.toFixed(0)} m.`; const o = $('#ask-n'); if (o.textContent !== s0) o.textContent = s0;
});
const loop = (n) => { if (!run) return; const dt = min(.05, (n - last) / 1e3); last = n; aim = -1.2 + .95 * sin((n / 1e3) * .23) + 2.0; ask(); requestAnimationFrame(loop); };
cv.addEventListener('seen', (e) => { if (e.detail && !still && !touched) { if (!run) run = true, last = performance.now(), requestAnimationFrame(loop); } else run = false; });
drag(cv, (x, y) => { touched = true; run = false; const r = cv.getBoundingClientRect(), wx = X0 - W / 2 + x * W, wz = 9 + (y - .5) * W * r.height / r.width; if (hypot(wx - eye[0], wz - eye[1]) > .3) aim = atan2(wx - eye[0], wz - eye[1]); ask(); });
cv.addEventListener('keydown', (e) => { const k = { ArrowLeft: .04, ArrowRight: -.04 }[e.key]; if (k) touched = true, run = false, aim += k, ask(), e.preventDefault(); });
