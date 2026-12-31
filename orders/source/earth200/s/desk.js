// The hands beside the picture: a few workers that unpack what is asked of them, each having learnt first what such maps look like.
import { unpacker } from './unpack.js'; import { WASM } from './wasm64.js'; import { need, has } from './store.js'; import { lite } from './gl.js';
const wasm = Uint8Array.from(atob(WASM), (c) => c.charCodeAt(0)), url = URL.createObjectURL(new Blob([`(${unpacker})()`], { type: 'text/javascript' })), many = lite ? 1 : Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 4) >> 1));
export const took = {};
// Each works in order: Q is what waits for it, K what it has learnt, n how much has been promised to it. Once in a while a hand stops in the middle of its work and never says
// a word again (seen in Chrome on a Mac; there is no error). So its time is taken, in seconds with somebody looking: whoever needs far longer than the whole Earth took is let go,
// and another takes his place, is told what he had learnt and what still waits. If he falls silent too, the wait is given up, and the journey ends with the coarse maps
let slow = 99; const hire = (h) => { const w = h.w = new Worker(url); let k = h.K.length; h.t = 0;
  w.onmessage = ({ data: d }) => { h.t = 0; if (k) { k--; return; } const q = h.Q.shift(); h.m = 1; if (d.fail) { console.error('unpacking', d.fail); q.no(d.fail); return; } if (q.d.stay) h.K.push(q.d); q.ok(d); };
  w.onerror = w.onmessageerror = () => { h.t = 1e9; }; for (const d of [{ wasm, lite }, ...h.K, ...h.Q.map((q) => q.d)]) w.postMessage(d); };
const hands = Array.from({ length: many }, () => ({ K: [], Q: [], n: 0, m: 1 })); hands.forEach(hire);
setInterval(() => { if (!document.hidden) for (const h of hands) if (h.Q.length && h.t++ > slow * h.m) { h.w.terminate(); h.m *= 2; if (h.m > 2) for (const q of h.Q.splice(0)) q.no('no answer'); hire(h); } }, 1e3);
const give = (h, d) => new Promise((ok, no) => { h.Q.push({ ok, no, d }); h.w.postMessage(d); }), work = async (h, f) => { h.n++; try { return await f(); } finally { h.n--; } };
if (DEV) self.DK = () => hands.map((h, i) => i + ': n ' + h.Q.length + ' ' + h.Q.map(({ d }) => d.job + ' ' + (d.la || d.x || '')).join(', ')).join(' | ');
// every hand learns before its first piece of a kind; whoever has least to do is asked
const LESSON = { place: ['p_yosemite', { job: 'learn', c: 8, stay: 1 }] };
export const unpack = (key, d) => { const h = hands.reduce((a, b) => b.n <= a.n ? b : a), l = LESSON[d.job]; return work(h, async () => { const b = await need(key); if (l) await (h.l ||= need(l[0]).then((q) => { give(h, { ...l[1], b: q.slice() }).catch(() => { h.l = 0; }); })); const r = await give(h, { ...d, first: l && key === l[0], b: b.slice() }); took[key] = r.ms | 0; return r; }); };
// the whole Earth is one hand's own affair: it keeps what it has unpacked of it
export const earth = (job, keys, more = {}) => work(hands[0], async () => { const P = {}; await Promise.all(keys.filter(has).map(async (k) => { P[k] = (await need(k)).slice(); })); const r = await give(hands[0], { job, P, stay: job === 'world', ...more }); took[job] = r.ms | 0; if (job === 'world') slow = 6 + r.ms / 250; return r; });
