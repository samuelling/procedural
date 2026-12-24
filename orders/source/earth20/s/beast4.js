// Animals. Each is a list of tapering capsules hung on bones; the capsules are melted into one skin (a mesh taken from
// their joint distance field), every point of the skin remembers its two nearest bones, and the bones walk.
import { g, G, U, prog, use, tex } from './gl.js'; import { mesh, tube, upload, draw, more } from './plant.js'; import { face } from './fauna4.js'; import { INS, PF, LOD_ } from './world.js';
import { sin, cos, abs, min, max, floor, sqrt, PI, cl, mix, smooth, add, nrm, dot, rng } from './math.js';
// a capsule: bone, one end (3), other end (3), radius there and there, how much thinner sideways, and up and down
const field = (C, p, out, on = -1) => {                             // on: which capsules can matter here, a bit for each
  let d = 9; for (let i = 0; i < C.length; i++) {
    if (!(on >> (i & 31) & 1)) continue; const c = C[i], sx = c[9] || 1, sy = c[10] || 1, sz = c[11] || 1, bx = (c[4] - c[1]) * sx, by = (c[5] - c[2]) * sy, bz = (c[6] - c[3]) * sz, x = (p[0] - c[1]) * sx, y = (p[1] - c[2]) * sy, z = (p[2] - c[3]) * sz;
    const h = cl((x * bx + y * by + z * bz) / (bx * bx + by * by + bz * bz + 1e-9)), r = c[7] + (c[8] - c[7]) * h, q = x - bx * h, w = y - by * h, e = z - bz * h, f = (sqrt(q * q + w * w + e * e) - r) / max(1, min(sx * sy * sz, 3)), k = .5 * r + .004, m = max(k - abs(d - f), 0) / k;
    if (out) out[c[0]] = min(out[c[0]] ?? 9, f); d = min(d, f) - m * m * k * .25;
  } return d;
};
const grad = (C, p, e, on) => { const f = field(C, p, 0, on), a = field(C, [p[0] + e, p[1], p[2]], 0, on) - f, b = field(C, [p[0], p[1] + e, p[2]], 0, on) - f, c = field(C, [p[0], p[1], p[2] + e], 0, on) - f; return nrm([a, b, c]); };
export const skin = (C, cell, col, mat = -20) => {
  const M = mesh(), lo = [9, 9, 9], hi = [-9, -9, -9]; C.map((c) => { for (let k = 0; k < 3; k++) { const s = c[9 + k] || 1; lo[k] = min(lo[k], c[1 + k] - c[7] / s, c[4 + k] - c[8] / s); hi[k] = max(hi[k], c[1 + k] + c[7] / s, c[4 + k] + c[8] / s); } });
  const n = lo.map((l, k) => floor((hi[k] - l) / cell) + 5);
  const T0 = DEV && performance.now(); // each capsule is asked only in the cells that it can reach, and they are remembered: a body takes a twentieth of the time so
  const F = new Float32Array(n[0] * n[1] * n[2]).fill(9), ON = new Int32Array(F.length), I = new Int32Array(F.length), at = (i, j, k) => [lo[0] + (i - 2) * cell, lo[1] + (j - 2) * cell, lo[2] + (k - 2) * cell], sx = [1, n[0], n[0] * n[1]];
  C.map((c, ci) => { const a = [], b = [], R = max(c[7], c[8]); for (let k = 0; k < 3; k++) { const e = (R * 1.5 + .004 + 2.5 * cell * (c[9 + k] || 1)) / (c[9 + k] || 1) + cell; a[k] = max(0, floor((min(c[1 + k], c[4 + k]) - e - lo[k]) / cell + 2)); b[k] = min(n[k] - 1, floor((max(c[1 + k], c[4 + k]) + e - lo[k]) / cell + 3)); }
    const u = c[9] || 1, v = c[10] || 1, w = c[11] || 1, ex = (c[4] - c[1]) * u, ey = (c[5] - c[2]) * v, ez = (c[6] - c[3]) * w, L = ex * ex + ey * ey + ez * ez + 1e-9, S = max(1, min(u * v * w, 3)), rr = c[8] - c[7];
    for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) { const y = (lo[1] + (j - 2) * cell - c[2]) * v, z = (lo[2] + (k - 2) * cell - c[3]) * w; let q = a[0] + j * sx[1] + k * sx[2]; for (let i = a[0]; i <= b[0]; i++, q++) { const x = (lo[0] + (i - 2) * cell - c[1]) * u; let t = (x * ex + y * ey + z * ez) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; const r = c[7] + rr * t, X = x - ex * t, Y = y - ey * t, Z = z - ez * t, f = (sqrt(X * X + Y * Y + Z * Z) - r) / S, h = .5 * r + .004, d = F[q], m = h - (d > f ? d - f : f - d); F[q] = (d < f ? d : f) - (m > 0 ? m * m / h * .25 : 0); ON[q] |= 1 << (ci & 31); } } }); const T1 = DEV && performance.now();
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const q = i + j * sx[1] + k * sx[2]; let s = 0; for (let e = 0; e < 8; e++) s += F[q + (e & 1) + (e >> 1 & 1) * sx[1] + (e >> 2) * sx[2]] < 0; if (!s || s > 7) continue;
    let on = ON[q], X = 0, Y = 0, Z = 0, w = 0; for (let e = 0; e < 8; e++) { const a = F[q + (e & 1) + (e >> 1 & 1) * sx[1] + (e >> 2) * sx[2]]; on |= ON[q + (e & 1) + (e >> 1 & 1) * sx[1] + (e >> 2) * sx[2]]; for (let r = 0; r < 3; r++) if (!(e >> r & 1)) { const b = F[q + (e & 1) + (e >> 1 & 1) * sx[1] + (e >> 2) * sx[2] + sx[r]]; if (a < 0 !== b < 0) { const t = a / (a - b); X += (e & 1) + (r ? 0 : t); Y += (e >> 1 & 1) + (r === 1 ? t : 0); Z += (e >> 2) + (r > 1 ? t : 0); w++; } } }
    let p = at(i + X / w, j + Y / w, k + Z / w), m = grad(C, p, cell * .5, on); p = add(p, m, -field(C, p, 0, on) * .9);
    const D = []; field(C, p, D, on); let a = 0, b = 0; D.map((d, e) => { if (d < (D[a] ?? 9)) a = e; }); b = a; D.map((d, e) => { if (e !== a && (b === a || d < D[b])) b = e; });
    const g_ = b === a ? 1 : .5 + .5 * cl((D[b] - D[a]) / (cell * 4 + .001)); I[q] = M.n; M.v.push(...p, ...m, mat, a, b, g_, ...col(p, m, a)); M.n++;
  }
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) for (let e = 0; e < 3; e++) { const q = i + j * sx[1] + k * sx[2], u = sx[(e + 1) % 3], v = sx[(e + 2) % 3]; if (F[q] < 0 !== F[q + sx[e]] < 0) { const a = I[q - u - v], b = I[q - v], c = I[q], d = I[q - u]; M.i.push(a, b, c, a, c, d); } }
  if (DEV) (window.SK ||= []).push([n.join('x'), C.length, M.n, Math.round(T1 - T0), Math.round(performance.now() - T1)]);
  M.h = 1; return M;
};
// ---- a four-legged animal from a row of numbers:
// 0 length of the trunk, 1 height at the shoulder, 2 rump over shoulder, 3 depth of chest, 4 of belly, 5 neck length, 6 its angle, 7 thickness at the
// shoulder, 8 head length, 9 its thickness, 10 muzzle, 11 ears, 12 tail length, 13 its thickness, 14 leg thickness, 15 foot, 16 horns, 17 back, 18 belly, 19 legs, 20 pattern
export const quad = (P, seed = 1) => {
  const [L, H, hr, ch, be, nl, na, nt, hl, ht, mu, ear, tl, tt, lt, ft, horn, cb, cl_, cf, pat, o] = P, R = H * hr, C = [], piv = [], par = [], r = rng(seed), arms = o.hop && L > .3 * H && H > .2 ? .42 : 1, td = o.out ? [-.13, -1] : o.up ? [.8, -.45] : [-.75, -.6];
  const cap = (...a) => C.push(a), y0 = H - ch * 1.02, y1 = R - be * 1.05, z = L * .4, N = [0, H - ch * .75, z + ch * .35], hd = [0, N[1] + sin(na) * nl, N[2] + cos(na) * nl], hp = [0, hd[1] - hl * .42, hd[2] + hl * .9];
  piv[0] = [0, y1, 0]; piv[1] = [0, y0, 0]; piv[2] = N; piv[3] = hd; piv[4] = [0, R - be * .5, -z - be * .6]; par.push(-1, 0, 1, 2, 0);
  cap(0, 0, y1, -z, 0, (y0 + y1) / 2 - be * .05, 0, be * .95, be, 1.25); cap(1, 0, (y0 + y1) / 2, 0, 0, y0, z * .8, be, ch, 1.35);
  cap(2, ...N, ...hd, nt, mix(nt, ht, .75), 1.25); cap(3, ...hd, 0, hd[1] - hl * .12, hd[2] + hl * .4, ht * .95, ht * .85, 1.15); cap(3, 0, hd[1] - hl * .15, hd[2] + hl * .4, ...hp, ht * .7, mu);
  tl && cap(4, ...piv[4], 0, piv[4][1] + tl * td[0], piv[4][2] + tl * td[1], o.out ? tt * 1.15 : tt * .6, o.out ? tt * .08 : tt);
  o.x.map((f) => f(cap, { hd, hp, N, y0, y1, z, H, ear: o.ear })); face([0, hd[1], hd[2], ht, hl], [0, piv[4][1] + tl * td[0], piv[4][2] + tl * td[1], tl]);
  for (const s of [-1, 1]) {
    if (ear && !o.tr) cap(3, s * ht * .55, hd[1] + ht * .6, hd[2] - ht * .1, s * (ht * .7 + ear * .5), hd[1] + ht * .6 + ear * .7, hd[2] - ear * .15, ear * .24, ear * .12, 1, 1, 2.6);
    for (const f of [0, 1]) {                         // f: the front legs
      const b = piv.length, x = s * (f ? ch : be) * .5, q = f ? H : R, zz = f ? z * .92 : -z, k = f ? [[q * .62, 0], [q * .33, -.01 * L], [q * .06, .0]] : [[q * .66, .05 * L], [q * .36, -.13 * L], [q * .06, -.07 * L]];
      const up = (v) => f ? q - (q - v) * arms : v, A = [x, up(k[0][0]), zz + k[0][1]], B = [x, up(k[1][0]), zz + k[1][1] + (f && arms < 1 ? .08 * H : 0)], D = [x, up(k[2][0]), zz + k[2][1] + (f && arms < 1 ? .13 * H : 0)];
      piv.push([x, q * .8, zz], A, B); par.push(f, b, b + 1); if (f) piv[b + 1] = [x, q * .55, zz - .01 * L];
      cap(b, x * .9, q * (f ? .76 : .8), zz + (f ? 0 : .04 * L), ...A, (f ? ch * .56 : be * .74), lt * 1.8, f ? 1.7 : 2); cap(b + 1, ...A, ...B, lt * 1.7, lt * 1.05); cap(b + 2, ...B, ...D, lt, lt * .85); cap(b + 2, ...D, x, f && arms < 1 ? D[1] - ft : ft * .7, D[2] + ft * (o.hop && !f ? 2.6 : 1.1), ft * .9, ft);
    }
  }
  const top = max(H, R), M = skin(C, cl(top * .021, L > 3 * H ? H * .06 : min(.006, H * .06), .05), (p, n, b) => {
    const u = cl((p[1] - (y0 - ch * .9)) / (ch * 1.7)), leg = b > 4 ? smooth(H * .55, H * .3, p[1]) : 0, f = $n(p, 9 / top), q = b === 3 ? smooth(hp[2] - hl * .28, hp[2], p[2]) : 0; let c = [0, 1, 2].map((i) => mix(mix(cl_[i], cb[i], smooth(.05, .5, max(u, (b > 4) * .4) + f * .25)), cf[i], max(leg, q * .8)));
    if (pat) c = pat(p, c, b, u, n, top); if (b === 4) c = c.map((x, i) => mix(x, cb[i], .5)); return c.map((x) => sqrt(x * (TIER > 2 ? .51 + .22 * f : .82 + .36 * f)));
  });
  const eye = (x, y, z, q) => { const b = M.n, e = skin([[3, x, y, z, x, y, z, q, q]], q * .45, () => [0, 0, 0], -21); M.v.push(...e.v); M.i.push(...e.i.map((q) => q + b)); M.n += e.n; };
  if (!o.tr) eye(0, hp[1] + mu * .35, hp[2] + mu * .55, mu * .62);
  for (const s of [-1, 1]) {
    eye(s * ht * .72, hd[1] - hl * .02, hd[2] + hl * .3, ht * .13); if (!horn) continue; const b = M.v.length, o = [s * ht * .35, hd[1] + ht * .75, hd[2] + ht * .1], T = (Q, w) => tube(M, Q, Q.map((_, i) => w * (1 - i / Q.length * .75)), 6, -22, 0, r()), a = abs(horn);
    if (horn > 0) { const m = [o]; for (let i = 1; i < 6; i++) { const t = i / 5; m.push([o[0] + s * a * (.38 * sin(t * 2.2)), o[1] + a * t * .8, o[2] - a * (.38 * sin(t * 2.6) - .25 * t * t)]); if (i < 5) T([m[i], add(m[i], [s * a * .05, a * .10, a * .13]), add(m[i], [s * a * .07, a * .24, a * .2 * (1 - t * .8)])], .011 * H); } T(m, .018 * H); }      // antlers
    else { const m = []; for (let i = 0; i < 8; i++) { const t = i / 7; m.push([o[0] + s * a * (.1 + .8 * sin(t * 1.5)) * t, o[1] + a * (sin(t * 2.6) * .55), o[2] - a * .5 * t * (1 - .8 * t)]); } T(m, .032 * H); }   // horns
    for (let i = b; i < M.v.length; i += 13) M.v[i + 7] = M.v[i + 8] = 3, M.v[i + 9] = 1;
  }
  if (o.tk) for (const s of [-1, 1]) { const b = M.v.length, a = abs(o.tk) * H, p = o.tk < 0 ? [s * mu * .6, hp[1] - mu * .3, hp[2] - mu * .3] : [s * ht * .55, hd[1] - hl * .45, hd[2] + hl * .45], T = []; for (let i = 0; i < 8; i++) { const t = i / 7; T.push(o.tk < 0 ? [p[0], p[1] - a * t, p[2] - a * .25 * t * t] : [p[0] + s * a * .30 * sin(t * 2.6), p[1] - a * .34 * sin(t * 2.4) + a * .10 * t, p[2] + a * .85 * sin(t * 1.9)]); } tube(M, T, T.map((_, i) => (o.tk < 0 ? .014 : .030) * H * (1 - i / 8 * .75)), 6, -22, 0, .9); for (let i = b; i < M.v.length; i += 13) M.v[i + 7] = M.v[i + 8] = 3, M.v[i + 9] = 1; }
  const down = na + Math.asin(cl((N[1] - hl * .75) / nl, 0, .97));
  return { ...upload(M), piv, par, down, H, stride: H * .62, quad: 1, hop: o.hop };
};
import { $vn } from './common.js'; const $n = (p, f) => .6 * $vn(p[0] * f + p[1] * f * .7 + 50, p[2] * f + p[1] * f * .5) + .4 * $vn(p[0] * f * 3 + p[1] * f * 2, p[2] * f * 3 + 20);
// a stone, five lumps melted together
export const stone = (seed) => { const r = rng(seed), q = (a) => (r() - .5) * a; return upload(skin([1, 2, 3, 4, 5].map((_, i) => { const x = q(.9), y = q(.35), z = q(1); return [0, x, y, z, x + q(.6), y + q(.2), z + q(.6), .3 + .2 * r(), .3 + .2 * r()]; }), .09, () => [0, .5, .5], TIER > 2 ? -25 : -8)); };
// a bird that walks, on the same bones as a four-legged animal, its forelegs left out
export const walker = ([H, L, D, nk, nt, hr, bi, lt, tl, cb, cl_, cf, cn, key]) => {
  const C = [], cap = (...a) => C.push(a), y = H - D, z = L * .5, up = key === 'penguin', N = up ? [0, H * 1.15, z * .1] : [0, y + D * .35, z * .72], hd = up ? [0, H * 1.45, z * .15] : [0, N[1] + nk * .92, N[2] + nk * .32], hp = [0, hd[1] - hr * .3, hd[2] + hr + bi], piv = [[0, y, 0], [0, y, 0], N, hd, [0, y, -z * .7]], par = [-1, 0, 1, 2, 0];
  if (up) { cap(0, 0, H * .42, -z * .05, 0, H * .95, z * .02, D * 1.05, D * .8); cap(1, 0, H * .9, 0, ...N, D * .8, nt * 1.3); for (const s of [-1, 1]) cap(1, s * D * .85, H * 1.02, 0, s * D * 1.35, H * .55, -D * .1, .035, .02, 1, 1, .5); } else { cap(0, 0, y, -z * .55, 0, y + D * .05, z * .4, D * .8, D, 1.15); cap(1, 0, y + D * .02, z * .3, ...N, D * .75, nt * 1.7, 1.15); for (const s of [-1, 1]) cap(0, s * D * .72, y + D * .18, z * .3, s * D * .55, y, -z * .8, D * .55, D * .22, 2.2); }
  const q = [0, mix(N[1], hd[1], .5), mix(N[2], hd[2], .5) - nk * .10]; cap(2, ...N, ...q, nt * 1.35, nt); cap(2, ...q, ...hd, nt, nt * .85); const th = /rex|allo/.test(key); cap(3, ...hd, 0, hd[1] - hr * .1, hd[2] + hr * .5, hr * .8, hr * .72, th ? 1.35 : 1); if (th) { cap(3, 0, hd[1] + hr * .06, hd[2] + hr * .7, 0, hp[1] + hr * .22, hp[2], hr * .56, hr * .34, 1.5); cap(3, 0, hd[1] - hr * .55, hd[2] + hr * .4, 0, hp[1] - hr * .22, hp[2] - hr * .15, hr * .34, hr * .20, 1.4); for (const s of [-1, 1]) cap(1, s * D * .55, y - D * .25, z * .75, s * D * .6, y - D * .75, z * .75 + D * .2, D * .11, D * .06); } else cap(3, 0, hd[1] - hr * .15, hd[2] + hr * .7, ...hp, hr * .34, hr * (key === 'gastor' ? .22 : .1), 1, key === 'gastor' ? .6 : 1); if (key === 'cassowary') cap(3, 0, hd[1] + hr * .5, hd[2], 0, hd[1] + hr * 1.9, hd[2] - hr * .3, hr * .45, hr * .3, 2.4);
  if (tl && th) cap(4, 0, y + D * .12, -z * .6, 0, y + D * .35, -z * .6 - tl, D * .66, D * .05, 1.15); else if (tl) cap(4, 0, up ? H * .3 : y + D * .25, -z * .7, 0, up ? H * .12 : y + D * (tl > .3 ? .1 : .3) - tl * (tl > .3 ? .28 : .05), -z * .7 - tl, D * .5, D * (tl > .3 ? .5 : .35), tl > .3 ? .8 : .9, 3);
  for (const s of [-1, 1]) { const x = s * D * .5, hip = [x, up ? H * .3 : y - D * .3, 0], k = [x, up ? H * .16 : H * .46 - D * .2, up ? .02 : z * .10 - H * .04], f = [x, lt * 1.6, 0], b = piv.length; piv.push(hip, k, f); par.push(0, b, b + 1); cap(b, ...hip, ...k, up ? D * .4 : D * .42, lt * 1.6); cap(b + 1, ...k, ...f, lt * 1.15, lt * .9); cap(b + 2, x, lt * .8, -lt, x, lt * .7, lt * 5, lt * .8, lt * .6, .5, 1.4); piv.push([0, y, 0], [0, y, 0], [0, y, 0]); par.push(0, 0, 0); }
  const T = H + nk, M = skin(C, max(.0045, min(.035, T * .017)), (p, n, b) => { const u = smooth(y - D * .7, y + D * .3, p[1]), leg = b > 5 && p[1] < H * .5 || b === 3 && p[2] > hd[2] + hr * .75, f = $n(p, 11 / T); let c = leg ? cf : b === 2 || b === 3 ? (up && p[2] > hd[2] - .02 && p[1] < hd[1] - hr * .4 ? cl_ : cn) : up ? (p[2] > D * .35 ? cl_ : cb) : [0, 1, 2].map((i) => mix(cl_[i], cb[i], u)); if (key === 'peafowl' && b === 4 && f > .56) c = [.03, .12, .30]; if (key === 'penguin' && b === 2 && p[2] > hd[2] - .01) c = [.75, .45, .08]; return c.map((x) => sqrt(x * (.6 + .3 * f))); });
  for (const s of [-1, 1]) { const b = M.n, e = skin([[3, s * hr * .62, hd[1] + hr * .1, hd[2] + hr * .5, s * hr * .62, hd[1] + hr * .1, hd[2] + hr * .5, hr * .16, hr * .16]], hr * .08, () => [0, 0, 0], -21); M.v.push(...e.v); M.i.push(...e.i.map((q) => q + b)); M.n += e.n; }
  return { ...upload(M), piv, par, down: th ? .5 : 1.25 + Math.asin(cl((N[1] - hr) / max(nk, .01), 0, .97)), H, stride: H * .8, quad: 1 };
};
// a bird: 0 body length, 1 depth, 2 wing length, 3 wing width, 4 neck, 5 bill, 6 tail, 7 back, 8 belly, 9 wing tip
export const bird = ([L, D, W, w, nk, bi, tl, cb, cl_, ct]) => {
  const C = [[0, 0, 0, -L * .3, 0, 0, L * .25, D * .7, D], [1, 0, D * .3, L * .25, 0, D * .8, L * .3 + nk, D * .8, D * .62], [1, 0, D * .8, L * .32 + nk, 0, D * .7, L * .32 + nk + bi, D * .3, D * .07], [6, 0, 0, -L * .3, 0, 0, -L * .3 - tl, D * .5, D * .8, 1, 5]], piv = [[0, 0, 0], [0, D * .3, L * .25]], par = [-1, 0];
  for (const s of [-1, 1]) { const b = piv.length, m = W * .42; piv.push([s * D * .5, D * .4, L * .12], [s * m, D * .4, L * .16]); par.push(0, b); C.push([b, s * D * .4, D * .4, L * .06, s * m, D * .4, L * .10, w * .55, w * .5, 1, 7], [b + 1, s * m, D * .4, L * .10, s * W, D * .4, -L * .02, w * .5, w * .16, 1, 9]); }
  piv.push([0, 0, -L * .3]); par.push(0);
  return { ...upload(skin(C, L * .045, (p, n, b) => { const t = b === 3 || b === 5 ? smooth(W * .6, W * .85, abs(p[0])) : 0, u = smooth(-.3, .4, n[1]); return [0, 1, 2].map((i) => sqrt(mix(mix(cl_[i], cb[i], u), ct[i], b === 1 && p[2] > L * .36 + nk ? 1 : t))); })), piv, par, bird: 1, H: L, stride: 1 };
};
// a snake: twelve lengths in a row
export const snake = ([L, r, a, b]) => { const n = 12, C = [], piv = [], par = [], X = (s) => { const h = parseInt(s, 16); return [h >> 16, h >> 8 & 255, h & 255].map((x) => (x / 255) ** 2.2); }, cb = X(a), cy = X(b), w = (i) => r * min(1, .35 + i * .3) * min(1, .25 + (n - i) * .16) + .001; for (let i = 0; i < n; i++) { const z = (.5 - i / n) * L; piv.push([0, r, z]); par.push(i - 1); C.push([i, 0, r, z, 0, r, z - L / n, w(i), w(i + 1), 1, 1.25]); } C.push([0, 0, r * 1.1, L * .5, 0, r, L * .5 + r * 2.2, r * .8, r * .45, 1, 1.6]);
  return { ...upload(skin(C, r * .30, (p) => { const u = smooth(.3, 1.4, p[1] / r), s = sin(p[2] * 58) * cos(p[0] * 60) > .25; return [0, 1, 2].map((i) => sqrt(mix(cy[i], cb[i], u) * (s && u > .4 ? .45 : 1))); })), piv, par, H: .1, stride: .5 }; };
export const poseSnake = (ph, amp) => Array.from({ length: 12 }, (_, i) => [0, amp * 1.6 * sin(ph - i * .95) * (i ? 1 : .4)]);
// six legs or eight: how big, 0 an ant, 1 a beetle, 2 a spider, and its colour
export const crawler = ([s, kind, ...col]) => { const C = [], piv = [], par = [], cap = (b, ...a) => C.push([b, ...a.map((v, i) => i < 8 ? v * s : v)]), P = (p, q) => { piv.push(p.map((v) => v * s)); par.push(q); return piv.length - 1; }, N = kind > 1 ? 4 : 3; P([0, 1, 0], -1);
  if (kind > 1) cap(0, 0, 1.1, .5, 0, 1.1, .2, .75, .6), cap(0, 0, 1.5, -1, 0, 1.4, -1.6, 1.15, .9); else if (kind) cap(0, 0, 1, -1.3, 0, 1.05, .1, .95, .85, 1, 1.25), cap(0, 0, 1, .6, 0, 1, .7, .62, .6), cap(0, 0, .9, 1.4, 0, .9, 1.5, .42, .4); else cap(0, 0, 1.1, -.5, 0, 1.05, .4, .26, .34), cap(0, 0, 1.15, -1.0, 0, 1.15, -1.0, .2, .2), cap(0, 0, 1.2, -1.6, 0, 1.15, -2.3, .55, .5), cap(0, 0, 1.15, .95, 0, 1.05, 1.35, .48, .36);
  if (kind < 2) for (const d of [-1, 1]) { const e = [d * (kind ? .5 : .75), 1.5, kind ? 2.1 : 1.95]; cap(0, d * .2, 1.1, kind ? 1.7 : 1.45, ...e, .06, .05); cap(0, ...e, e[0] * 1.4, 1.1, e[2] + .8, .05, .04); }
  for (let i = 0; i < N; i++) for (const d of [-1, 1]) { const z = N > 3 ? .7 - i * .35 : .35 - i * .38, a = (N > 3 ? [.95, .3, -.35, -.95] : [.8, -.05, -.8])[i], l = kind > 1 ? 2.1 : kind ? 1.3 : 1.45, h = [d * .3, 1, z], k = [d * (.3 + l * .62 * cos(a)), kind > 1 ? 2.2 : 1.45, z + l * .62 * sin(a)], f = [d * (.3 + l * 1.35 * cos(a)), .05, z + l * 1.35 * sin(a)], b = P(h, 0); P(k, b); cap(b, ...h, ...k, kind ? .16 : .11, .10); cap(b + 1, ...k, ...f, .10, .05); }
  return { ...upload(skin(C, s * .13, (p, n) => col.map((v) => sqrt(v * (.7 + .6 * max(0, n[1])))))), piv, par, H: s * 2.4, stride: s * 3, six: N }; };
export const poseSix = (k, ph) => { const A = [[]]; for (let i = 0; i < k.six; i++) for (const d of [0, 1]) { const p = (ph + ((i + d) % 2) * .5) * 2 * PI; A.push([0, .32 * sin(p) * (d ? -1 : 1), max(0, cos(p)) * (d ? .3 : -.3)], []); } return A; };
// a fish: 0 length, 1 depth, 2 width, 3 back, 4 belly
export const fish = ([L, D, W, cb, cl_]) => {
  const k = D / W, C = [], piv = [], par = []; for (let i = 0; i < 4; i++) { const z = (.5 - i * .25) * L, r = [.6, 1, .8, .35, .2]; piv.push([0, 0, z]); par.push(i - 1); C.push([i, 0, 0, z, 0, 0, z - L * .25, D * r[i], D * r[i + 1], k]); }
  C.push([3, 0, 0, -L * .5, 0, D * 1.1, -L * .66, D * .25, D * .2, 6], [3, 0, 0, -L * .5, 0, -D * 1.1, -L * .66, D * .25, D * .2, 6]);
  return { ...upload(skin(C, L * .022, (p) => { const u = smooth(-.7, .6, p[1] / D), s = $vn(p[2] * 60 / L * .6 + 9, p[1] * 60 / L * .6) > .72; return [0, 1, 2].map((i) => sqrt(mix(cl_[i], cb[i], u) * (s && u > .3 ? .35 : 1))); })), piv, par, fish: 1, H: L, stride: 1 };
};
// ---- the bones: one row of a texture per animal, three texels to a bone
const BW = 64, BH = 512, B = new Float32Array(BW * BH * 4); U.$bo = tex(BW, BH, 34836, 0, 1, 1, 1); let row = 0;
const VB = INS + G`
layout(location=0)in vec3 a;layout(location=1)in vec4 n;layout(location=2)in vec2 u;layout(location=3)in vec4 w;
uniform sampler2D $bo;out vec3 vP,vN,vO;out vec2 vU;flat out vec4 vM;out float vA;out vec3 vC;
mat4 bm(float b){int i=int(b)*3,j=int(e.w);return transpose(mat4(texelFetch($bo,ivec2(i,j),0),texelFetch($bo,ivec2(i+1,j),0),texelFetch($bo,ivec2(i+2,j),0),vec4(0,0,0,1)));}
void main(){mat4 M=bm(u.x)*w.x;if(w.x<1.)M+=bm(u.y)*(1.-w.x);vec3 p=(M*vec4(a,1)).xyz;vN=mat3(M)*n.xyz;vP=p+q.xyz-$cam;vO=a;vU=u;vM=vec4(n.w,.5,e.yz);vA=e.x;vC=w.yzw;gl_Position=$vp*vec4(vP,1);}`;
const pV = prog(VB, PF(1));
const pVS = prog(VB, G`void main(){}`);
const m34 = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) o.push(a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j > 2 ? a[i * 4 + 3] : 0)); return o; };
const turn = (x, y, z) => { const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z); return [c * e + d * b * f, d * b * e - c * f, d * a, 0, a * f, a * e, -b, 0, c * b * f - d * e, d * f + c * b * e, c * a, 0]; };   // y, then x, then z
export const herd = [];                                            // what is drawn: { k: kind, x, y, z, s: size, dir, tilt, A: [angles by bone] }
export const clearBeasts = () => { row = 0; for (const k of kindsB) k.k = 0; };
export const kindsB = [];
export const place = (k, x, y, z, s, dir, tilt, A, lift = 0) => {
  if (row >= BH) return; const M = []; k.piv.map((p, i) => {
    const [ax = 0, ay = 0, az = 0] = A[i] || []; let R = turn(ax, ay, az); for (let j = 0; j < 3; j++) R[j * 4 + 3] = p[j] - R[j * 4] * p[0] - R[j * 4 + 1] * p[1] - R[j * 4 + 2] * p[2];
    if (i) R = m34(M[k.par[i]], R); else { const W = turn(tilt, dir, 0).map((v) => v * s); W[7] = lift; R = m34(W, R); } M.push(R); B.set(R, (row * BW + i * 3) * 4);
  });
  const o = more(k); k.L.set([x, y, z, s, 1.4 / k.H, .5, 1, row++], o);
};
export const sendBones = () => { if (row) g.bindTexture(3553, U.$bo.x), g.texSubImage2D(3553, 0, 0, 0, BW, row, 6408, 5126, B); };
export const beasts = (shadow) => { if (!row) return; g.disable(2884); use(shadow ? pVS : pV); for (const k of kindsB) draw(k, k.L, k.k); };
// how a four-legged animal holds itself: f how far down the head is, ph where in its stride, v how fast (0 still, 1 walk, 2 and more run), look: turn of the head
export const poseQuad = (k, ph, v, f, look, t) => {
  const A = [], run = smooth(1.3, 2.2, v), w = min(v, 1), a = (.38 + .30 * run) * w; A.push([.05 * run * sin(ph * 2 * PI)], [-.10 * run * sin(ph * 2 * PI)], [k.down * f + .05 * w * sin(ph * 4 * PI) + .25 * run, look * .5], [-k.down * f * .42 + .12 * f * abs(sin(t * 5)) * (1 - w), look * .6], [.15 * sin(t * 2.1), .35 * sin(t * 3.3)]);
  for (let i = 0; i < 4; i++) { const front = i % 2, side = i >> 1, p = (ph + mix([.0, .25, .5, .75][i], [.0, .55, .1, .65][i], run)) * 2 * PI, s = sin(p), c = cos(p), fl = max(0, c) * w, b = 5 + i * 3; A[b] = [-a * s]; A[b + 1] = [front ? fl * .55 : -fl * .25]; A[b + 2] = [fl * .8]; }
  return A;
};
export const poseBird = (ph, glide, fold = 0) => { const a = sin(ph) * (1 - glide) * .85 + .12, b = sin(ph - 1.1) * (1 - glide) * .7; return [[], [], [0, 0, -a], [0, 0, -b], [0, 0, a], [0, 0, b]]; };
export const poseFish = (ph, amp) => [0, 1, 2, 3].map((i) => [0, amp * (.25 + i * .28) * sin(ph - i * 1.1)]);
