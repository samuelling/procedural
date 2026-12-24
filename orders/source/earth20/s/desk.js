// The hands beside the picture: a few workers that unpack what is asked of them, each having learnt first what such maps look like.
import { unpacker } from './unpack.js'; import { WASM } from './wasm64.js'; import { need, has } from './store.js'; import { lite } from './gl.js';
const wasm = Uint8Array.from(atob(WASM), (c) => c.charCodeAt(0)), url = URL.createObjectURL(new Blob([`(${unpacker})()`], { type: 'text/javascript' })), many = lite ? 1 : Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 4) >> 1)), hands = []; let id = 0; const wait = new Map();
export const took = {};
for (let i = 0; i < many; i++) { const w = new Worker(url); w.n = 0; w.onmessage = ({ data: d }) => { w.n--; const f = wait.get(d.id); wait.delete(d.id); if (d.fail) console.error('unpacking', d.fail); if (f) d.fail ? f[2](d.fail) : f[0](d); }; w.onerror = (e) => { console.error('unpacking', e.message); for (const [k, f] of wait) if (f[1] === w) wait.delete(k), f[2](e); w.n = 0; }; w.postMessage({ wasm, lite }); hands.push(w); }
const send = (w, d) => new Promise((ok, no) => { d.id = ++id; w.n++; wait.set(d.id, [ok, w, no]); w.postMessage(d); });
// every hand learns before its first piece of a kind
const learnt = new Map(), LESSON = { place: ['p_yosemite', { job: 'learn', c: 8 }] };
export const unpack = async (key, d) => { const b = await need(key), w = hands.reduce((a, b) => b.n < a.n ? b : a), l = LESSON[d.job]; if (l && !learnt.has(w)) { learnt.set(w, 1); const q = await need(l[0]); send(w, { ...l[1], b: q.slice() }); } const r = await send(w, { ...d, first: l && key === l[0], b: b.slice() }); took[key] = r.ms | 0; return r; };
// the whole Earth is one hand's own affair: it keeps what it has unpacked of it
export const earth = async (job, keys, more = {}) => { const P = {}; await Promise.all(keys.filter(has).map(async (k) => { P[k] = (await need(k)).slice(); })); const r = await send(hands[0], { job, P, ...more }); took[job] = r.ms | 0; return r; };
