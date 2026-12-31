export const { sin, cos, tan, abs, min, max, floor, exp, sqrt, pow, PI, atan2, asin, acos, sign, round, hypot, log2, ceil, imul, log, random } = Math;
export const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => (x = cl((x - a) / (b - a)), x * x * (3 - 2 * x));
export const add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => sqrt(dot(a, a)), nrm = (a) => { const l = len(a) || 1; return a.map((x) => x / l); };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const mul = (a, b) => { const o = []; for (let i = 0; i < 16; i++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + i % 4] * b[(i >> 2) * 4 + k]; o.push(s); } return o; };
// a stream of random numbers from a seed
export const rng = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = imul(s ^ s >>> 15, 1 | s); t = t + imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const hash = (a, b = 0, c = 0) => { let h = imul(a, 374761393) + imul(b, 668265263) + imul(c, 1274126177) | 0; h = imul(h ^ h >>> 13, 1103515245); h = imul(h ^ h >>> 16, 2654435769 | 0); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
// rotate v about the unit axis k by a
export const rot = (v, k, a) => { const c = cos(a), s = sin(a), d = dot(v, k) * (1 - c), x = cross(k, v); return v.map((q, i) => q * c + x[i] * s + k[i] * d); };
