// Packs and unpacks measured maps with the worlds' own codec, off to the side so that the page never stutters.
import { coder, wave, level } from './codec.js';
const N = 576, CELL = 45; let A = null, RB = null;
// how high the bumps of each width stand, on the whole (root mean square): 0 the narrowest, about 130 m wide, each next one twice as wide
const bands = (X) => { const Y = X.slice(), R = []; let a = N, b = N; for (let l = 0; l < 8; l++) { level(Y, N, a, b, 0); const lw = a + 1 >> 1, lh = b + 1 >> 1; let e = 0, n = 0; for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) if (x >= lw || y >= lh) { const v = Y[y * N + x]; e += v * v; n++; } R.push(Math.sqrt(e / n)); a = lw; b = lh; } return R; };
onmessage = async ({ data: m }) => {
  if (m.k === 'patch') { const b = await (await fetch(m.url)).arrayBuffer(), h = new DataView(b), q = h.getFloat32(0, true); A = wave(coder(new Uint8Array(b, 8)), N, N, 5, q, .72); RB = bands(A); const o = A.slice(); postMessage({ k: 'patch', A: o, bands: RB }, [o.buffer]); }
  if (m.k === 'squeeze') { const X = A.slice(), bit = coder(); wave(bit, N, N, 5, m.q, .72, X); const n = bit.end().length, B = bands(X); let e = 0; for (let i = 0; i < X.length; i++) e += (X[i] - A[i]) ** 2; postMessage({ k: 'squeeze', id: m.id, q: m.q, n, A: X, bands: B, off: Math.sqrt(e / X.length) }, [X.buffer]); }
  if (m.k === 'bands') postMessage({ k: 'bands', id: m.id, bands: bands(m.A) });
  if (m.k === 'earth') { const b = new Uint8Array(await (await fetch(m.url)).arrayBuffer()), h = new DataView(b.buffer), at = []; let o = 28; for (let i = 0; i < 7; i++) at.push(o), o += h.getUint32(i * 4, true); const E = wave(coder(b, at[0]), 2160, 1080, 5, 34, .8), un = (v) => v > 0 ? 1500 * Math.sinh(v / 1500) : 220 * Math.sinh(v / 220); for (let i = 0; i < E.length; i++) E[i] = un(E[i]);
    const C = [1.1, 1.3, 1.1, .22, .22, .22].map((q, i) => wave(coder(b, at[i + 1]), 720, 360, 4, q, .8)); postMessage({ k: 'earth', E, C }, [E.buffer, ...C.map((c) => c.buffer)]); }
};
