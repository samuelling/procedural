// Who lives in the valley and what they do all day.
import { gh, gw, sx } from './land20.js'; import { quad, bird, fish, kindsB, place, clearBeasts, sendBones, poseQuad, poseBird, poseFish } from './beast.js'; import { SPQ, SPB, SPF } from './species20.js'; import { trunk } from './world.js';
import { sin, cos, abs, min, max, floor, hypot, atan2, PI, hash, mix, cl } from './math.js';
kindsB.push(...SPQ.map(quad), ...SPB.map(bird), ...SPF.map(fish));
export const all = new Map(), Q = 55;                               // one party to a stretch of valley
const PARTY = [[0, 1, 1, 1, 1], [3, 3, 3, 3], [2], [5, 5], [4], [1, 1, 1]], SPEED = [6, 6, 5, 5, 5, 6];
export const life = (dt, C, t, day) => {
  const n = floor(C[2] / Q); for (let j = n - 2; j < n + 3; j++) if (!all.has(j)) { const g = PARTY[floor(hash(j, 5) * 6)], s = hash(j, 6) > .5 ? 1 : -1, z = (j + .5) * Q; all.set(j, g.map((k, i) => ({ k, z: z + 7 * hash(j, i, 1), x: sx(z) + s * (7 + 9 * hash(j, i, 2)), dir: 6 * hash(j, i, 3), s: .85 + .25 * hash(j, i, 4), t: 0, m: 0, v: 0, ph: hash(j, i), f: 0, L: 0, to: 0 }))); }
  for (const j of all.keys()) if (abs(j - n) > 4) all.delete(j);
  clearBeasts();
  for (const G of all.values()) for (const a of G) {
    const k = kindsB[a.k], dx = C[0] - a.x, dz = C[2] - a.z, d = hypot(dx, dz), R = Math.random;
    if ((a.t -= dt) < 0) { const r = R(), b = G[0]; a.m = r < .5 ? 0 : r < .85 ? 1 : 2; a.t = 2 + 5 * R(); a.to = d > 60 || hypot(b.x - a.x, b.z - a.z) > 9 ? atan2(b.x - a.x, b.z - a.z) : a.dir + (R() - .5) * 2.4; }
    if (d < 9 && C[1] - gh(C[0], C[2]) < 5 && a.m < 3) a.m = d < 6 ? 3 : 2, a.t = 2 + R(), a.to = atan2(-dx, -dz);
    const go = [0, .55, 0, SPEED[a.k]][a.m] * (a.m === 1 ? k.H : 1); a.v += (go - a.v) * min(1, dt * 2);
    let e = (a.to - a.dir) % (2 * PI); e -= e > PI ? 2 * PI : e < -PI ? -2 * PI : 0; if (a.m & 1) a.dir += e * min(1, dt * (a.m > 1 ? 4 : 1.2));
    const p = [a.x + sin(a.dir) * a.v * dt, 0, a.z + cos(a.dir) * a.v * dt]; if (abs(p[0] - sx(p[2])) < 3.4 && a.m < 3) a.to = a.dir + 2.5; trunk(p, .3 * k.H); a.x = p[0]; a.z = p[2];
    a.ph += dt * a.v / (k.stride * (a.v > 2 ? 3.4 : 1.65)); a.f += ((a.m === 0 && a.k !== 2) - a.f) * min(1, dt * 1.6); a.L += ((a.m === 2 ? cl((atan2(dx, dz) - a.dir + 9 * PI) % (2 * PI) - PI, -1.3, 1.3) : 0) - a.L) * min(1, dt * 3);
    const l = .4 * k.H, h1 = gh(a.x + sin(a.dir) * l, a.z + cos(a.dir) * l), h0 = gh(a.x - sin(a.dir) * l, a.z - cos(a.dir) * l), v = a.v / k.H * 1.4; d < 130 && place(k, a.x, (h0 + h1) / 2 - .02, a.z, a.s, a.dir, atan2(h0 - h1, 2 * l), poseQuad(k, a.ph, v > 2 ? 1 + v * .25 : v, a.f, a.L, t + a.s * 99));
  }
  const S = SPQ.length; if (day > .1) for (let i = 0; i < 14; i++) { const r = hash(i, 9), b = i % 3 > 1, w = b ? .23 : .6, a = t * w * (.8 + .4 * r) + r * 40, q = b ? 14 + 9 * r : 5 + 6 * r, cz = floor(C[2] / 80 + r) * 80 + 30 * hash(i, 2), x = sx(cz) + cos(a) * q * 1.6, z = cz + sin(a) * q; place(kindsB[S + !b], x, gw(cz) + (b ? 26 + 9 * r : 3 + 7 * r) + sin(a * 3.1) * (b ? 2 : 1), z, 1, atan2(-sin(a) * 1.6, cos(a)), -.1, poseBird(t * (b ? 11 : 32) + r * 9, b ? cl(sin(t * .5 + r * 60) * 3) : cl(sin(t * 5 + r * 60) * 2 - 1))); }
  for (let i = 0; i < 12; i++) { const z = (floor(C[2] / 4) - 6 + i) * 4, r = hash(z, 3), x = sx(z) + (r - .5) * 3.4 + .25 * sin(t * .4 + r * 50), y = gw(z); r > .4 && place(kindsB[S + 2], x, y - (y - gh(x, z)) * .62, z + 1.5 * r + .4 * sin(t * .23 + r * 90), .7 + .6 * r, PI + .5 * sin(t * .3 + r * 30), 0, poseFish(t * 7 + r * 60, .55)); }
  sendBones();
};
