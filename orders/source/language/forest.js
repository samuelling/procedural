// The forest of the 0.2 kB page, drawn from the same numbers on a canvas, so that each of them can be changed.
import { mix, clamp } from './page.js';
// one whorl: down and out to the right, across under the trunk to the left, back to the middle, a step lower
const whorls = (n) => { const p = new Path2D(); let y = -9; p.moveTo(0, y); for (let i = 0; i < n; i++, y++) { p.quadraticCurveTo(0, y + 2, 1, y + 3); p.quadraticCurveTo(0, y + 2, -1, y + 3); p.quadraticCurveTo(0, y + 2, 0, y + 1); } p.closePath(); return p; };
const TREE = Array.from({ length: 9 }, (_, i) => whorls(i));
export const forest = (c, w, h, d, t, k, pick, paint) => {
  // the page's window: x from 1 to 8, y from -3 to 1, the horizon at y = 0
  const s = Math.max(w / 7, h / 4) * d; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#e9eddd'; c.fillRect(0, 0, w * d, h * d);
  const ox = w * d / 2 - 4.5 * s, oy = h * d / 2 + s, n = TREE[clamp(Math.round(mix(1, 8, k.again)), 1, 8)];
  for (let i = 98; i > 9; i--) {
    const q = 9 / i, x = mix(4.5, t * q % 9, k.somewhere), z = mix(.3, q, k.smaller), a = mix(1, q, k.paler) * (i === pick ? 1 : k.many); if (a < .003) continue;
    c.setTransform(s * z, 0, 0, s * z, ox + x * s, oy); if (paint && paint(c, i, q, n)) continue; c.globalAlpha = a; c.fillStyle = '#0b100b'; c.fill(n);
  }
  c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0);
};
