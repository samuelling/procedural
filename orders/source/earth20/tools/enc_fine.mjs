// how strongly every third of a degree of land is cut by ridges and ravines (e/g_fine.f4, from fine/fine.py), packed in the place of the older map of roughness: node tools/enc_fine.mjs [step]
import fs from 'fs'; import { coder, wave } from '../s/codec.js';
const b = fs.readFileSync('e/g_fine.f4'), A = new Float32Array(b.buffer, b.byteOffset, b.length / 4).slice(), q = +(process.argv[2] || .7);
const bit = coder(), B = A.slice(); wave(bit, 1080, 540, 4, q, 1, A); const o = bit.end(); let e = 0, n = 0; for (let i = 0; i < A.length; i++) if (B[i] > 3) e += (A[i] - B[i]) ** 2, n++;
console.log('step', q, o.length, 'B, rms', Math.sqrt(e / n).toFixed(3)); fs.writeFileSync('data/over/rough.bin', o);
