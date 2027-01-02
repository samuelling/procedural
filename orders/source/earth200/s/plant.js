// Everything that stands on the ground, as meshes grown from a few numbers: trees, ferns, grass, flowers, stones, logs.
// A vertex is 13 numbers: place (3), normal (3), material (1: a card of the leaf sheets, or below 0 a bark or stone),
// uv (2), and how open to the sky it is, how far the wind moves it, its phase, its own shade (4).
import { g } from './gl.js'; import { $vn } from './common.js'; import { CARDS } from './tex.js';
import { sin, cos, abs, min, max, floor, sqrt, pow, PI, add, nrm, cross, dot, len, rng, rot, mix, cl, smooth, atan2 } from './math.js';
export const mesh = () => ({ v: [], i: [], n: 0, c: [], p: [] });            // (c: the cards, folded, p: the same cards flat, which is good enough for their shadows)
export const vert = (M, p, n, m, u, v, w) => (M.v.push(...p, ...n, m, u, v, ...w), M.n++);
const perp = (d) => nrm(abs(d[1]) > .9 ? cross(d, [1, 0, 0]) : cross(d, [0, 1, 0]));
// a tube along points, k-sided
export const tube = (M, P, R, k, mat, sw, ph, flare = 0) => {
  let a = perp(add(P[1], P[0], -1)), l = 0; const b = M.n;
  P.map((p, i) => {
    const d = nrm(add(P[min(i + 1, P.length - 1)], P[max(i - 1, 0)], -1)); a = nrm(add(a, d, -dot(a, d))); const c = cross(d, a); if (i) l += len(add(p, P[i - 1], -1));
    for (let j = 0; j <= k; j++) { const t = j / k * 2 * PI, n = a.map((x, q) => x * cos(t) + c[q] * sin(t)), r = R[i] * (1 + (flare && i < 2 ? flare * (1 - i * .75) * (.5 + .5 * sin(t * 5 + ph * 9)) : 0)); vert(M, add(p, n, r), n, mat, j / k, l, [mix(.55, 1, min(1, i / 3 + !flare)), sw[i] ?? sw, ph, mat < 0 && mat > -20 ? -6.283 * R[0] : .5]); }
    if (i) for (let j = 0; j < k; j++) { const q = b + (i - 1) * (k + 1) + j, s = q + k + 1; M.i.push(q, s, q + 1, q + 1, s, s + 1); }
  });
};
// the bole of a tree: not quite round, spread at its foot into roots (fin: into thin walls so many metres high, as the giants of the rain forest have), with its rings close together there
const bole = (M, P, R, k, mat, sw, ph, seed, fin) => { const r = rng(seed * 13 + 5), R0 = R[0], g_ = pow(R0 / .4, .6), hf = fin || .36 * g_, m = 4 + !!fin + floor(r() * 2.99), A = Array.from({ length: m }, (_, i) => [(i + .6 * (r() - .5)) / m * 2 * PI, .55 + .9 * r(), r() - .5]), e1 = r() * 6.28, e2 = r() * 6.28, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + len(add(P[i], P[i - 1], -1)));
  const at = (l) => { let i = 0; while (i < L.length - 2 && L[i + 1] < l) i++; const f = cl((l - L[i]) / (L[i + 1] - L[i]), 0, 1); return [add(P[i], add(P[i + 1], P[i], -1), f), mix(R[i], R[i + 1], f), mix(sw[i], sw[i + 1], f), nrm(add(P[i + 1], P[i], -1))]; };
  const wide = (y, t, q) => { const b = fin ? pow(max(0, 1 - y / hf), 1.8) : Math.exp(-max(y, 0) / hf); let s = 0; if (b > .004) for (const [a, w, u] of A) s = max(s, w * pow(.5 + .5 * cos(t - a - u * .5 * y / hf), fin ? 24 : 2.4)); return q * (1 + .03 * sin(2 * t + e1) + .025 * sin(3 * t + e2 + y * .3)) + R0 * b * (fin ? 3 * s : .10 + .66 * s); };
  const ls = [0, .25, .33, .45, .62, .85, 1.15, 1.6, 2.2, 3, 4].map((v) => v > .25 ? .25 + (v - .25) * max(.6, fin ? fin / 1.9 : g_) : v).concat(L).filter((v) => v <= L[L.length - 1]).sort((a, b) => a - b).filter((v, i, q) => !i || v - q[i - 1] > .05); let a = perp(at(0)[3]); const b = M.n;
  ls.map((l, i) => { const [c, q, s, d] = at(l), y = c[1]; a = nrm(add(a, d, -dot(a, d))); const e = cross(d, a);
    for (let j = 0; j <= k; j++) { const t = j / k * 2 * PI, u = a.map((x, n) => x * cos(t) + e[n] * sin(t)), v = a.map((x, n) => e[n] * cos(t) - x * sin(t)), w = wide(y, t, q), wt = (wide(y, t + .03, q) - wide(y, t - .03, q)) / .06, wy = (wide(y + .04, t, q) - wide(y - .04, t, q)) / .08; vert(M, add(c, u, w), nrm(add(add(u, v, -wt / w), d, -wy)), mat, j / k, l, [.5 + .5 * smooth(-.15, .8 * g_, y), s, ph, -6.283 * R0]); }
    if (i) for (let j = 0; j < k; j++) { const q = b + (i - 1) * (k + 1) + j, s = q + k + 1; M.i.push(q, s, q + 1, q + 1, s, s + 1); } }); };
// where a branch leaves the trunk (w thick there) it is thicker for a hand's breadth
const collar = (P, Q, S, w) => { const e = add(P[1], P[0], -1), l = len(e), on = (s) => add(P[0], e, s / l); return !w || w * 2.3 > l ? [P, Q, S] : [[P[0], on(w * .8), on(w * 1.25), on(w * 2.1), ...P.slice(1)], [Q[0] * 1.6, Q[0] * 1.5, Q[0] * 1.15, Q[0], ...Q.slice(1)], [S[0], S[0], S[0], S[0], ...S.slice(1)]]; };
// a leafy card from p along d, its width along s. It is folded along its stem, most of them downwards (M.plain: far off it need not be), so that it is never seen quite from its edge
export const fold = (ph) => (ph * 3.7 % 1 > .35 ? .55 : -.4) * (.6 + .8 * (ph * 7.3 % 1));
export const card = (M, p, d, s, L, mat, sw, ph, hue, bend = 0) => {
  const W = L * CARDS[mat][11], n = nrm(cross(s, d)), b = M.n, N = bend ? 5 : 1, C = M.plain ? [-.5, .5] : [-.5, 0, .5], w = C.length, f = M.plain ? 0 : fold(ph) * (n[1] < 0 ? -1 : 1); (M.K ||= []).push([...p, ...d, ...s, L, W, sw, ph, hue, b + w - 2, bend, mat]);
  for (let i = 0; i <= N; i++) { const t = i / N; for (const x of C) vert(M, add(add(add(add(p, d, L * t), s, W * x), n, -abs(x) * W * f), [0, -1, 0], bend * L * t * t), x ? nrm(add(n, s, (x < 0 ? -f : f))) : n, mat, x + .5, t, [1, sw + t * .06 * L, ph, hue]); if (i) for (let j = 1; j < w; j++) { const q = b + i * w + j; (w > 2 ? M.c : M.i).push(q - w - 1, q - 1, q - w, q - w, q - 1, q); if (j > 1) M.p.push(q - w - 2, q - 2, q - w, q - w, q - 2, q); } }
};
// a tree: S holds height, trunk radius, bark, card, card size, cards to a twig, crown (0 round, 1 cone), and for every level
// of branching [children, where they start, angle, length, upward pull, crookedness]
export const tree = (S, seed, lod, age = 1) => {
  const M = mesh(), r = rng(seed), [H, R, bark, leaf, size, per, cone, ...lv] = S, leaves = []; M.plain = lod && H > 4;
  const fin = bark === -13 && H > 30 ? 1.1 + .05 * H : 0, branch = (p, d, L, rad, k, ph, y0, w0 = 0) => {
    const c = lv[k], cr = TIER > 2 && !k && (c[0] > 26 || TIER > 3 && H > 18) ? c[5] * (c[0] > 26 ? .22 : .3) : c[5], n = [14, cone ? 5 : 8, cone ? 4 : 5, 2][k], P = [p], Q = [rad], D = [d], sw = [y0];
    for (let i = 1; i <= n; i++) { if (!k && H > 14) d = [d[0] * .8, d[1], d[2] * .8]; d = nrm([d[0] + (r() - .5) * cr, d[1] + c[4] / n + (r() - .5) * cr * .6, d[2] + (r() - .5) * cr]); p = add(p, d, L / n); P.push(p); D.push(d); Q.push(rad * (k ? 1 - .94 * pow(i / n, .8) : pow(1 - i / n * .97, .75))); sw.push(y0 + (k ? .02 * L * (i / n) ** 2 * k : .012 * H * (i / n) ** 2)); }
    if (k < 3 - lod) k ? tube(M, ...collar(P, Q, sw, lod ? 0 : w0).slice(0, 2), [0, cone ? 5 : 8, cone ? 4 : 5][k] - lod, bark, collar(P, Q, sw, lod ? 0 : w0)[2], ph) : bole(M, P, Q, lod ? 11 : fin ? 54 : 26, bark, sw, ph, seed, fin);
    const at = (f) => { const x = f * n, i = min(floor(x), n - 1); return [add(P[i], add(P[i + 1], P[i], -1), x - i), D[i + 1], mix(Q[i], Q[i + 1], x - i), mix(sw[i], sw[i + 1], x - i)]; };
    const last = k === lv.length - 1;
    for (let i = 0, N = c[0] * (k ? cl(L / (H * lv[0][3]), .3, 1.3) : 1); i < N; i++) {
      const f = c[1] + (1 - c[1]) * (cone && !k ? pow((i + .5) / N, .85) : (i + r() * .8) / N), [q, e, w, s] = at(min(f, .999)), az = (cone && !k ? (floor(i / 5) * .55 + i * 1.257) : i * 2.4) + r() * .7, h = r(), h2 = r(), h3 = r();
      const a0 = perp(e), an = c[2] * (.8 + .4 * h) * (cone && !k ? mix(1.15, .55, f) : 1), t = nrm(add(e.map((x) => x * cos(an)), rot(a0, e, az), sin(an)));
      if (last) {                                       // a card lies flat to the light, more or less
        const side = nrm(cross(t, [h - .5, 1.2, h3 - .5])), z = size * (.7 + .5 * h2) * (cone ? cl(L * .55, .35, 1.2) : 1); leaves.push([q, t, side, z, s, h3]);
      } else { const shape = cone ? pow(1 - (f - c[1]) / (1 - c[1]), .8) + .06 : k ? 1 - .5 * f : .55 + .6 * sin((f - c[1]) / (1 - c[1]) * 2.4 + .5); branch(q, t, (k ? L : H) * c[3] * shape * (.75 + .5 * h2), w * (cone && !k ? .26 : k ? .55 : mix(.34, .54, h2)), k + 1, h3, s, w); }
    }
    if (last || cone && k === 1) leaves.push([P[n - (last ? 1 : 0)], D[n], perp(D[n]), size * (cone ? .8 : 1), sw[n], ph]);
  };
  branch([0, -.25, 0], [0, 1, 0], H, R, 0, r(), 0);
  // the crown's outline, to know how deep in it a leaf sits
  const B = new Float32Array(24); let lo = H; leaves.map(([p]) => { const j = cl(floor(p[1] / H * 22), 0, 23); B[j] = max(B[j], sqrt(p[0] ** 2 + p[2] ** 2)); lo = min(lo, p[1]); });
  const put = (p, t, s, z, sw, ph) => {
    const j = cl(floor(p[1] / H * 22), 1, 22), rad = max(B[j - 1], B[j], B[j + 1], .1), q = sqrt(p[0] ** 2 + p[2] ** 2) / rad, up = (p[1] - lo) / (H - lo), b = M.n;
    card(M, p, t, s, z, leaf, sw, ph, r());
    const o = nrm([p[0], cone ? rad * .5 : (up - .35) * rad * 1.8, p[2]]), ao = cl(.25 + .75 * smooth(.15, 1, max(q, up * 1.1 - .2)));
    for (let k = b; k < M.n; k++) { const e = k * 13; let n = [M.v[e + 3], M.v[e + 4], M.v[e + 5]]; if (dot(n, o) < 0) n = n.map((x) => -x); n = nrm(add(n.map((x) => x * .55), o)); M.v[e + 3] = n[0]; M.v[e + 4] = n[1]; M.v[e + 5] = n[2]; M.v[e + 9] = ao; }
  };
  // (a round crown, seen from near, has two smaller sprays where there was one, and they do not lie the same way)
  leaves.map(([p, t, s, z, sw, ph], i) => { if (cone) { if (lod && i % 2) return; return put(p, t, s, lod ? z * 1.4 : z, sw, ph); } if (lod) return i % 3 ? put(p, t, s, z * 1.16, sw, ph) : 0;
    put(p, t, s, z * .84, sw, ph); const u = nrm(add(t, s, (r() - .5) * 1.7)), v = nrm(cross(u, [r() - .5, 1.2, r() - .5])); put(add(p, t, z * (.15 + .4 * r())), u, v, z * .74, sw, ph); });
  M.h = H; M.r = max(...B); return M;
};
// a fern: a rosette of arching fronds; other cards make shrubs' and herbs' leaves the same way
export const fern = (seed, n, L, mat, up = .9, bend = .55) => { const M = mesh(), r = rng(seed); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + r() * .6, e = up * (.8 + .4 * r()), d = nrm([cos(a), e, sin(a)]), l = L * (.7 + .5 * r()); card(M, [d[0] * .03, 0, d[2] * .03], d, nrm([-d[2], (r() - .5) * .3, d[0]]), l, mat, .01, r(), r(), bend); } M.h = L; return M; };
// grass: tapering blades, their own geometry
export const grass = (seed, n, H, spread, w = .006) => {
  const M = mesh(), r = rng(seed);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, q = sqrt(r()) * spread, b = M.n, h = H * (.5 + .7 * r()), l = .15 + .6 * r(), y = r() * 6.28, hue = r(), ph = r(), s = [cos(y), 0, sin(y)], o = [cos(a) * q, 0, sin(a) * q], f = [-sin(y) * l, 1, cos(y) * l];
    for (let j = 0; j < 4; j++) { const t = j / 3, p = [o[0] + f[0] * h * t * t, h * (t - .22 * l * t * t), o[2] + f[2] * h * t * t], nn = nrm([-f[0] * .9 * t, 1, -f[2] * .9 * t]); for (const x of j < 3 ? [-1, 1] : [0]) vert(M, add(p, s, x * w * (1 - t * .5) * (1 + H)), nn, TIER > 2 ? -19 : -9, x, t, [.35 + .65 * t, .05 * t * t * h * 3, ph, hue]); if (j) { const c = b + j * 2; j < 3 ? M.i.push(c - 2, c, c - 1, c - 1, c, c + 1) : M.i.push(c - 2, c, c - 1); } }
  } M.h = H; return M;
};
// a few flowers held up among the grass
export const flower = (seed, k, H, S, mat) => { const M = mesh(), r = rng(seed); while (k--) card(M, [(r() - .5) * .3, H * (.7 + .5 * r()), (r() - .5) * .3], nrm([r() - .5, .3, r() - .5]), nrm([r() - .5, 0, r() - .5]), S, mat, .05, r(), r()); M.h = H; return M; };
// to the graphics card: 13 numbers a vertex, 8 an instance (place, size | turn, shade, fade, kind)
export const upload = (M) => {
  const a = g.createVertexArray(), B = [0, 1, 2].map(() => g.createBuffer()), b = B[2]; g.bindVertexArray(a);
  g.bindBuffer(34962, B[0]); g.bufferData(34962, new Float32Array(M.v), 35044); let o = 0; [3, 4, 2, 4].map((n, i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, 5126, false, 52, o); o += n * 4; });
  g.bindBuffer(34963, B[1]); g.bufferData(34963, new Uint32Array([...M.c, ...M.i, ...M.p]), 35044); g.bindBuffer(34962, b); [4, 5].map((i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, 5126, false, 32, (i - 4) * 16); g.vertexAttribDivisor(i, 1); });
  let lo = 1e9, hi = -1e9, q = 0; const v = M.v; for (let i = 1; i < v.length; i += 13) lo = min(lo, v[i]), hi = max(hi, v[i]); const mid = (lo + hi) / 2; for (let i = 0; i < v.length; i += 13) q = max(q, v[i] * v[i] + (v[i + 1] - mid) ** 2 + v[i + 2] * v[i + 2]);
  const K = M.K && new Float32Array(M.K.sort((a, b) => a[1] - b[1]).flatMap((k) => { const o = k[14] * 13; k[14] = v[o + 9]; return [...k, v[o + 3], v[o + 4], v[o + 5]]; }));
  return { a, b, B, n: M.c.length + M.i.length, sh: [M.i.length + M.p.length, M.c.length * 4], h: M.h, r: M.r, L: [], k: 0, K, mid, ball: sqrt(q) * 1.03 + .03 * max(hi, 0) };
};
// a place for one more in the list of those that are drawn, which grows as it is needed; and what is no longer drawn is given back
export const more = (m) => { const o = m.k++ * 8; if (o >= m.L.length) { const q = new Float32Array(o * 2 || 512); q.set(m.L); m.L = q; } return o; }, drop = (m) => { m.B.map((b) => g.deleteBuffer(b)); g.deleteVertexArray(m.a); };
export const draw = (m, data, k, sh) => { if (!k) return; g.bindVertexArray(m.a); if (data) g.bindBuffer(34962, m.b), g.bufferData(34962, data, 35048, 0, k * 8); sh ? g.drawElementsInstanced(4, m.sh[0], 5125, m.sh[1], k) : g.drawElementsInstanced(4, m.n, 5125, 0, k); };
