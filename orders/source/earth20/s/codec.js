// Measured maps, packed: a wavelet transform whose numbers are coded bit by bit, each bit predicted from the numbers
// round it (beside, above, the coarser level, the sister band) by several small models whose votes are weighed as it goes.
// The same function writes and reads: give coder() no bytes and it collects them.
import { abs, min, floor, exp, log, round } from './math.js';
const ST = new Int16Array(4096), SQ = new Uint16Array(4096); for (let i = 0; i < 4096; i++) ST[i] = round(log((i + .5) / (4095.5 - i)) * 256), SQ[i] = min(65500, max(35, round(65536 / (1 + exp((2048 - i) / 170)))));
import { max } from './math.js';
export const coder = (src, pos = 0) => {
  const T = new Uint16Array(1 << 22).fill(32768), W = new Float64Array(4096).fill(.3), h = new Int32Array(8), s = new Float64Array(8), out = src ? 0 : []; let a = 0, b = 4294967295, x = 0;
  if (src) for (let i = 0; i < 4; i++) x = x * 256 + src[pos++];
  const bit = (cx, n, ws, y) => {                                     // cx: n numbers saying what is known; ws: which weights; y: the bit, when writing
    let t = 0; for (let i = 0; i < n; i++) { let q = Math.imul(cx[i] + i * 0x7F4A7C15, 0x9E3779B1); q = Math.imul(q ^ q >>> 15, 0x85EBCA6B) >>> 10; h[i] = q; t += W[ws * 8 + i] * (s[i] = ST[T[q] >> 4]); }
    t = floor(t * .6640625) + 2048; const p = SQ[t < 0 ? 0 : t > 4095 ? 4095 : t], m = a + floor((b - a) / 65536) * p;
    if (src) y = x <= m ? 1 : 0; if (y) b = m; else a = m + 1;
    while (((a ^ b) & 0xff000000) === 0) { if (out) out.push(b >>> 24); else x = (x * 256 >>> 0) + (src[pos++] | 0); a = a * 256 >>> 0; b = (b * 256 >>> 0) + 255; }
    const e = (y * 65536 - p) * 9e-10; for (let i = 0; i < n; i++) W[ws * 8 + i] += e * s[i], T[h[i]] += (y * 65535 - T[h[i]]) / 24;
    return y;
  };
  bit.end = () => (out.push(b >>> 24, 0, 0, 0), Uint8Array.from(out)); bit.pos = () => pos; bit.len = () => out.length; return bit;
};
const one = new Int32Array(8);
// a whole number of n bits, plainly
export const num = (bit, n, v) => { let r = 0; for (let i = n; i--;) { one[0] = 1e6 + n * 64 + i; r += bit(one, 1, 500, v >> i & 1) << i; } return r; };
// one wavelet picture. w, h: size; lv: levels; q: step, times g for each coarser level; roi: [x, y, w, h, levels] keeps only a window for the finest levels
// writing: A holds the numbers (they become what the reader will see); reading: A is made here
const N = new Int32Array(8);
export const bands = (bit, Q, A, S, w0, h0, l, q, wr, far, hide) => {   // far: [x, y, w, h, how many times coarser outside]           // the three detail bands of a level, S numbers to a row
  const lw = w0 + 1 >> 1, lh = h0 + 1 >> 1, L3 = min(l, 3), ab = abs, P = bands.P;
  for (let bd = 0; bd < 3; bd++) {
    const x0 = bd !== 1 ? lw : 0, y0 = bd ? lh : 0, x1 = bd !== 1 ? w0 : lw, y1 = bd ? h0 : lh, q0 = bd > 1 ? q * 1.3 : q;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * S + x; if (hide && hide[(y - y0) * lw + x - x0]) { A[i] = 0; continue; } const n1 = x > x0 ? ab(Q[i - 1]) : 0, n5 = x > x0 + 1 ? ab(Q[i - 2]) : 0, n2 = y > y0 ? ab(Q[i - S]) : 0, n3 = y > y0 && x > x0 ? ab(Q[i - S - 1]) : 0, n4 = y > y0 && x + 1 < x1 ? ab(Q[i - S + 1]) : 0, n6 = y > y0 + 1 ? ab(Q[i - S * 2]) : 0;
      const u = 2 << l, X0 = (x - x0) * u, Y0 = (y - y0) * u, qq = far && (X0 < far[0] - u * 2 || Y0 < far[1] - u * 2 || X0 > far[0] + far[2] + u * 2 || Y0 > far[1] + far[3] + u * 2) ? q0 * far[4] : q0;
      let px = 0, pn = 0, co = 0;
      if (P) { const X = x - x0 + P.x >> 1, Y = y - y0 + P.y >> 1, k = P.o[bd] + Y * P.S + X; px = ab(P.Q[k] | 0); pn = px * 2 + ab(P.Q[k + 1] | 0) + ab(P.Q[k + P.S] | 0) + ab(P.Q[k - 1] | 0) + ab(P.Q[k - P.S] | 0); }
      if (bd === 1) { if (x + lw < w0) co = ab(Q[i - lh * S + lw]); } else if (bd) co = ab(Q[i - lh * S]) + ab(Q[i - lw]);
      const sm = 2 * (n1 + n2) + n3 + n4 + n5 + n6, sq = sm < 6 ? sm : sm < 12 ? 3 + (sm >> 1) : sm < 40 ? 7 + (sm >> 3) : 12 + min(6, sm / 80 | 0), pq = pn < 4 ? pn : pn < 16 ? 3 + (pn >> 2) : 6 + min(5, pn >> 4);
      let m = 0, v = 0, s = 0; if (wr) v = A[i], s = v < 0 ? 1 : 0, v = floor(ab(v) / qq + .38);
      for (let k = 0; k < 18; k++) {
        const K = k * 16777216; N[0] = K + L3 * 1048576 + bd * 262144 + sq * 256 + min(co, 3); N[1] = K + 4194304 + pq * 4096 + bd * 1024 + sq; N[2] = K + 8388608 + min(n1, 7) * 4096 + min(n2, 7) * 256 + min(px, 7) * 16 + bd;
        N[3] = K + 12582912 + min(n1 + n5, 15) * 4096 + min(n2 + n6, 15) * 64 + min(n3 + n4, 15); N[4] = K + 5242880 + min(co, 15) * 256 + min(px, 15) * 16 + L3; N[5] = K + 7340032 + min(sm + pn + 2 * co, 63) * 16 + bd;
        if (!bit(N, 6, k ? 16 + min(k, 6) : bd * 4 + L3, v > k ? 1 : 0)) break; m++;
      }
      if (m === 18) { let k = 0; const r = v - 18; while (num(bit, 1, r + 1 >> k + 1 ? 1 : 0)) k++; m += (1 << k) - 1 + (k ? num(bit, k, r - (1 << k) + 1) : 0); }
      if (m) { one[0] = 2e6 + bd * 9 + (x > x0 ? Math.sign(Q[i - 1]) + 1 : 1) * 3 + (y > y0 ? Math.sign(Q[i - S]) + 1 : 1); s = bit(one, 1, 501, s); }
      Q[i] = s ? -m : m; A[i] = (s ? -1 : 1) * (m && m - (m < 2 ? .06 : .02)) * qq;
    }
  }
};
// undo one level of the transform: rows then columns of the lifting steps, backwards
export const lift = (x, o, n, st, b, inv) => {
  const h = n + 1 >> 1, K = 1.230174105, L = (c, s) => { for (let i = s; i < n; i += 2) b[i] += c * (b[i ? i - 1 : 1] + b[i + 1 < n ? i + 1 : n - 2]); };
  if (inv) { for (let i = 0; i < n; i++) b[i] = x[o + (i & 1 ? h + (i >> 1) : i >> 1) * st] * (i & 1 ? 1 / K : K); L(-.4435068522, 0); L(-.8829110762, 1); L(.05298011854, 0); L(1.586134342, 1); for (let i = 0; i < n; i++) x[o + i * st] = b[i]; }
  else { for (let i = 0; i < n; i++) b[i] = x[o + i * st]; L(-1.586134342, 1); L(-.05298011854, 0); L(.8829110762, 1); L(.4435068522, 0); for (let i = 0; i < n; i++) x[o + (i & 1 ? h + (i >> 1) : i >> 1) * st] = b[i] * (i & 1 ? K : 1 / K); }
};
const buf = new Float32Array(16384);
export const level = (A, S, w, h, inv) => { if (inv) for (let x = 0; x < w; x++) lift(A, x, h, S, buf, 1); for (let y = 0; y < h; y++) lift(A, y * S, w, 1, buf, inv); if (!inv) for (let x = 0; x < w; x++) lift(A, x, h, S, buf, 0); };
// the smallest picture, number by number
export const base = (bit, A, S, w, h, q, wr) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * S + x, p = x && y ? A[i - 1] + A[i - S] - A[i - S - 1] : x ? A[i - 1] : y ? A[i - S] : 0; let v = wr ? round((A[i] - p) / q) : 0, s = v < 0 ? 1 : 0; v = abs(v); let k = 0; while (num(bit, 1, v + 1 >> k + 1 ? 1 : 0)) k++; v = (1 << k) - 1 + (k ? num(bit, k, v + 1 - (1 << k)) : 0); if (v) s = num(bit, 1, s); A[i] = p + (s ? -v : v) * q; } };
// the whole of a picture: lv levels over all of it
export const wave = (bit, w, h, lv, q, g, A, far) => {
  const wr = !!A, W = [], H = []; A ||= new Float32Array(w * h); const Q = new Int32Array(w * h); let a = w, b = h; for (let l = 0; l < lv; l++) { W[l] = a; H[l] = b; if (wr) level(A, w, a, b, 0); a = a + 1 >> 1; b = b + 1 >> 1; }
  base(bit, A, w, a, b, q * g ** lv * .5, wr); bands.P = 0;
  for (let l = lv; l--;) { bands(bit, Q, A, w, W[l], H[l], l, q * g ** l, wr, far); const lw = W[l] + 1 >> 1, lh = H[l] + 1 >> 1; bands.P = { Q, S: w, x: 0, y: 0, o: [lw, lh * w, lh * w + lw] }; }
  bands.P = 0; for (let l = lv; l--;) level(A, w, W[l], H[l], 1); return A;
};
// finer levels over a window of what is already known: C (cw to a row) is the coarse picture, x0, y0, w, h the window in its cells
export const finer = (bit, C, cw, x0, y0, w, h, lv, q, g, D, veil) => {     // veil(A, w, h): which cells of the coarser picture need no finer detail
       // D, when writing: the detail wanted, as [level] of pictures already transformed
  let A = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) A[y * w + x] = C[(y + y0) * cw + x + x0]; bands.P = 0;
  for (let l = lv; l--;) { const W = w * 2, H = h * 2, B = D ? D[l] : new Float32Array(W * H), Q = new Int32Array(W * H); bands(bit, Q, B, W, W, H, l, q * g ** l, !!D, 0, veil && veil(A, w, h)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) B[y * W + x] = A[y * w + x]; level(B, W, W, H, 1); bands.P = { Q, S: W, x: 0, y: 0, o: [w, h * W, h * W + w] }; A = B; w = W; h = H; }
  return A;
};
// single trees: which cells of the 4 m map below lim hold one, and how tall (steps of 2.5 m). H: heights, CV: cover, cw by ch, four times coarser
export const stand = (bit, w, h, H, CV, cw, ch, lim, G) => {
  const wr = !!G; G ||= new Uint8Array(w * h); for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
    const i = y * w + x; if (H[i] > lim) { if (wr) G[i] = 0; continue; } const u = min(cw - 1.01, max(0, x / 4 - .375)), v0 = min(ch - 1.01, max(0, y / 4 - .375)), o = floor(v0) * cw + floor(u), c = (CV[o] * (1 - u % 1) + CV[o + 1] * (u % 1)) * (1 - v0 % 1) + (CV[o + cw] * (1 - u % 1) + CV[o + cw + 1] * (u % 1)) * (v0 % 1); if (c < .03) { if (wr) G[i] = 0; continue; }
    const a = G[i - 1], b = G[i - w], d = G[i - w - 1], e = G[i - w + 1], f = G[i - 2], g = G[i - 2 * w], q = min(31, c * 32 | 0), n = (a > 0) + 2 * (b > 0) + 4 * (d > 0) + 8 * (e > 0), m = (G[i - 2 * w - 1] > 0) + (G[i - 2 * w + 1] > 0) + (G[i - w - 2] > 0) + (G[i - w + 2] > 0) + (G[i - 3] > 0) + (G[i - 3 * w] > 0) + (f > 0) + (g > 0), s = min(9, abs(H[i + 1] - H[i - 1]) + abs(H[i + w] - H[i - w]) | 0);
    N[0] = 3e8 + n * 32 + q; N[1] = 31e7 + m * 32 + q; N[2] = 32e7 + n * 16 + m; N[3] = 33e7 + s * 32 + q; N[4] = 34e7 + (H[i] >> 4) * 32 + (q >> 1); N[5] = 35e7 + (n * 2 + (f > 0)) * 4 + (g > 0) * 2;
    let v = wr ? G[i] : 0; if (!bit(N, 6, 502, v ? 1 : 0)) continue; let k = 0, t = 0; for (const u of [a, b, d, e, f, g, G[i - w - 2], G[i - w + 2], G[i - 2 * w - 1], G[i - 2 * w + 1], G[i - 3], G[i - 3 * w]]) if (u) t += u, k++; const p = k ? t / k + .5 | 0 : 0;
    let z = 1; for (let l = 3; l >= 0; l--) { N[0] = 36e7 + p * 16 + z; N[1] = 37e7 + (q >> 1) * 16 + z; N[2] = 38e7 + (H[i] >> 5) * 16 + z; N[3] = 39e7 + min(k, 4) * 256 + p * 16 + z; z = z * 2 + bit(N, 4, 503, v - 1 >> l & 1); } G[i] = z - 15;
  } return G;
};

// the lakes of a place, cell by cell: how high each one's level is, the box it lies in, and which cells of it are water. A: the heights as the reader knows them
export const ponds = (bit, w, A, K, lv) => {
  const wr = !!K, n = num(bit, 4, wr ? lv.length : 0); K ||= new Uint8Array(w * w); lv ||= []; const cel = (v) => min(9, max(0, floor(v / 2.5) + 3));
  for (let q = 1; q <= n; q++) { const b = [w, w, 0, 0]; if (wr) K.forEach((v, i) => { if (v === q) { const x = i % w, y = i / w | 0; b[0] = min(b[0], x); b[1] = min(b[1], y); b[2] = max(b[2], x); b[3] = max(b[3], y); } }); const l = lv[q - 1] = num(bit, 14, wr ? lv[q - 1] * 2 : 0) / 2; for (let k = 0; k < 4; k++) b[k] = num(bit, 10, b[k]);
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) { const i = y * w + x; if (K[i] && K[i] < q) continue; const is = (o) => K[i - o] === q ? 1 : 0, a = is(1), c = is(w), e = is(w + 1) + 2 * is(w - 1), f = is(2) + 2 * is(2 * w), d = cel(A[i] - l), g = cel(A[i + 1] - l), h = cel(A[i + w] - l), m = a + 2 * c + 4 * e;
      N[0] = 7e7 + m * 16 + d; N[1] = 7.1e7 + (m * 4 + f) * 4; N[2] = 7.2e7 + (a + c) * 4096 + d * 256 + g * 16 + h; N[3] = 7.3e7 + m * 256 + g * 16 + h; const v = bit(N, 4, 505, wr && K[i] === q ? 1 : 0); if (!wr && v) K[i] = q; } }
  return [K, lv]; };

// words: each letter told from the three before it. A: the alphabet; s: the word, when writing
export const txt = (bit, A, s) => { let r = '', a = 0, b = 0, c = 0; for (let i = 0; ; i++) { const v = s === undefined ? 0 : i < s.length ? A.indexOf(s[i]) + 1 : 0; let n = 1; for (let k = 8; k--;) { N[0] = 5e7 + n; N[1] = 5.1e7 + a * 256 + n; N[2] = 6e7 + (a * 256 + b) * 256 + n; N[3] = 1e8 + Math.imul(a * 65536 + b * 256 + c, 2654435 ) * 256 + n | 0; N[4] = 5.2e7 + (min(i, 15) * 256 + n) * 2; n = n * 2 + bit(N, 5, 480 + min(3, i), v >> k & 1); } if (n === 256) return r; r += A[n - 257]; c = b; b = a; a = n - 256; } };
// the alphabet a list of words is written in
export const words = (bit) => Array.from({ length: num(bit, 8) }, () => String.fromCodePoint(num(bit, 14)));
